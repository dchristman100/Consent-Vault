import type { NextRequest } from 'next/server'
import { randomBytes } from 'crypto'
import { q } from '@/lib/esign/db'
import { sha256 } from '@/lib/esign/agreements'
import { editedText, readDetails } from '@/lib/esign/deal-desk'
import { handle, json } from '@/lib/esign/deal-desk-door'

export const dynamic = 'force-dynamic'

/**
 * Server to server only: the ShiFt Deal Desk creates, reads, edits and voids its own agreements here.
 * It can also read an agreement that was linked to one of its deals (./link), but it only changes the ones it created. No CORS headers, so no web page can call it.
 */
const PROVIDER = { company: 'ShiFt', legal_name: 'eWorkForce Technologies, Inc. d/b/a ShiFt', signer_name: 'David Christman', signer_title: 'Founder' }
const FIELDS = 'id, token, status, title, template_key, created_at, viewed_at, signed_at, countersigned_at, void_at, expires_at, body_sha256, client_first_viewed_at, client_last_viewed_at, client_view_count'
/** The last time someone at ShiFt looked at it. */
const PREVIEW = `(select json_build_object('at', e.at, 'by', e.detail->>'by') from esign.events e where e.agreement_id = esign.agreements.id and e.detail->>'viewer' = 'preview' order by e.id desc limit 1) as last_preview`
const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i

function shape(r: any, request: NextRequest) {
  const url = `${process.env.ESIGN_PUBLIC_ORIGIN || request.nextUrl.origin}/sign/${r.token}`, { token: _token, ...rest } = r
  return { ...rest, url, copy_url: `${url}/copy`, pdf_url: r.status === 'signed' ? `${url}/pdf` : null }
}
const event = (id: string, kind: string, detail: object) => q('insert into esign.events (agreement_id, kind, detail) values ($1, $2, $3::jsonb)', [id, kind, JSON.stringify(detail)])

export const GET = (request: NextRequest) => handle(request, async () => {
  const id = request.nextUrl.searchParams.get('id') || ''
  if (!id) return json({ ok: true })
  const rows = UUID.test(id) ? await q(`select ${FIELDS}, ${PREVIEW}, body_md, signer_name, signer_email from esign.agreements where id = $1 and (created_by = 'deal-desk' or terms->>'deal_desk_id' is not null)`, [id]) : []
  return rows[0] ? json(shape(rows[0], request)) : json({ error: 'That agreement is not here.' }, 404)
})

export const POST = (request: NextRequest) => handle(request, async () => {
  const b = await request.json().catch(() => null), d = readDetails(b), e = editedText(b?.body_md)
  if (d.error !== undefined) return json({ error: d.error }, 400)
  if (e.error !== undefined) return json({ error: e.error }, 400)
  const body = e.text ?? d.body, terms = JSON.stringify({ ...d.terms, text_edited: body !== d.body })
  // A repeated request for the same deal returns the agreement that is already open. It never makes a second one.
  const open = await q(`select ${FIELDS} from esign.agreements where opp_ref = $1 and created_by = 'deal-desk' and status in ('sent','viewed','signed') order by created_at desc limit 1`, [d.ref])
  if (open[0]) return json({ ...shape(open[0], request), already: true })
  const rows = await q(
    `insert into esign.agreements (token, status, template_key, title, body_md, body_sha256, terms, client_inputs, provider, signer_name, signer_email, company, opp_ref, payment_url, amount_cents, created_by, expires_at)
     values ($1, 'sent', $2, $3, $4, $5, $6::jsonb, '[]'::jsonb, $7::jsonb, $8, $9, $10, $11, $12, $13, 'deal-desk', now() + interval '30 days') returning ${FIELDS}`,
    [randomBytes(24).toString('base64url'), d.key, d.title, body, sha256(body), terms, JSON.stringify(PROVIDER), d.signer_name, d.signer_email, d.company, d.ref, d.payment_url || null, d.funding],
  )
  await event(rows[0].id, 'created', { by: 'deal-desk' })
  return json(shape(rows[0], request))
})

/** An edit clears "viewed" and the client opens, because the client hasn't seen the new text, and gives a fresh 30 days. */
export const PUT = (request: NextRequest) => handle(request, async () => {
  const b = await request.json().catch(() => null), d = readDetails(b), e = editedText(b?.body_md)
  if (d.error !== undefined) return json({ error: d.error }, 400)
  if (e.error !== undefined) return json({ error: e.error }, 400)
  const body = e.text ?? d.body, terms = JSON.stringify({ ...d.terms, text_edited: body !== d.body })
  const rows = UUID.test(b?.id || '') ? await q(
    `update esign.agreements set status = 'sent', viewed_at = null, client_first_viewed_at = null, client_last_viewed_at = null, client_view_count = 0, body_md = $3, body_sha256 = $4, terms = $5::jsonb, signer_name = $6, signer_email = $7, company = $8, payment_url = $9, amount_cents = $10,
            title = $11, template_key = $12, expires_at = now() + interval '30 days', updated_at = now()
      where id = $1 and opp_ref = $2 and created_by = 'deal-desk' and status in ('sent','viewed') returning ${FIELDS}`,
    [b.id, d.ref, body, sha256(body), terms, d.signer_name, d.signer_email, d.company, d.payment_url || null, d.funding, d.title, d.key],
  ) : []
  if (!rows[0]) return json({ error: 'A signed or voided agreement cannot be changed.' }, 409)
  await event(rows[0].id, 'edited', { by: 'deal-desk', body_sha256: sha256(body), text_edited: body !== d.body })
  return json(shape(rows[0], request))
})

export const DELETE = (request: NextRequest) => handle(request, async () => {
  const id = request.nextUrl.searchParams.get('id') || ''
  const rows = UUID.test(id) ? await q(`update esign.agreements set status = 'void', void_at = now(), updated_at = now() where id = $1 and created_by = 'deal-desk' and status in ('sent','viewed') returning ${FIELDS}`, [id]) : []
  if (!rows[0]) return json({ error: 'A signed agreement cannot be voided here.' }, 409)
  await event(id, 'voided', { by: 'deal-desk' })
  return json(shape(rows[0], request))
})
