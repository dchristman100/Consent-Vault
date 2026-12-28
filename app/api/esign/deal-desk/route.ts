import { NextResponse, type NextRequest } from 'next/server'
import { randomBytes } from 'crypto'
import { q } from '@/lib/esign/db'
import { sha256 } from '@/lib/esign/agreements'
import { dealDeskAllowed, readDetails } from '@/lib/esign/deal-desk'
import { QA_V112_KEY, QA_V112_TITLE } from '@/lib/esign/templates/qa-v1-12'

export const dynamic = 'force-dynamic'

/**
 * Server to server only: the ShiFt Deal Desk creates, reads, edits and voids its own agreements here.
 * It never sees or changes an agreement it didn't create. No CORS headers, so no web page can call it.
 */
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const PROVIDER = { company: 'ShiFt', legal_name: 'eWorkForce Technologies, Inc. d/b/a ShiFt', signer_name: 'David Christman', signer_title: 'Founder' }
const FIELDS = 'id, token, status, title, template_key, created_at, viewed_at, signed_at, countersigned_at, void_at, expires_at'
const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i

function shape(r: any, request: NextRequest) {
  const url = `${process.env.ESIGN_PUBLIC_ORIGIN || request.nextUrl.origin}/sign/${r.token}`, { token: _token, ...rest } = r
  return { ...rest, url, copy_url: `${url}/copy`, pdf_url: r.status === 'signed' ? `${url}/pdf` : null }
}
const event = (id: string, kind: string, detail: object) => q('insert into esign.events (agreement_id, kind, detail) values ($1, $2, $3::jsonb)', [id, kind, JSON.stringify(detail)])

async function handle(request: NextRequest, run: () => Promise<Response>) {
  const ok = dealDeskAllowed(request.headers)
  if (ok === null) return json({ error: 'Consent Vault does not have the Deal Desk key yet.' }, 503)
  if (!ok) return json({ error: 'Consent Vault does not accept this Deal Desk key.' }, 401)
  try {
    return await run()
  } catch (e) {
    console.error('[esign] deal desk', (e as Error).message)
    return json({ error: 'Consent Vault could not do that. Nothing was changed.' }, 500)
  }
}

export const GET = (request: NextRequest) => handle(request, async () => {
  const id = request.nextUrl.searchParams.get('id') || ''
  if (!id) return json({ ok: true })
  const rows = UUID.test(id) ? await q(`select ${FIELDS} from esign.agreements where id = $1 and created_by = 'deal-desk'`, [id]) : []
  return rows[0] ? json(shape(rows[0], request)) : json({ error: 'That agreement is not here.' }, 404)
})

export const POST = (request: NextRequest) => handle(request, async () => {
  const d = readDetails(await request.json().catch(() => null))
  if (d.error !== undefined) return json({ error: d.error }, 400)
  // A repeated request for the same deal returns the agreement that is already open. It never makes a second one.
  const open = await q(`select ${FIELDS} from esign.agreements where opp_ref = $1 and created_by = 'deal-desk' and status in ('sent','viewed','signed') order by created_at desc limit 1`, [d.ref])
  if (open[0]) return json({ ...shape(open[0], request), already: true })
  const rows = await q(
    `insert into esign.agreements (token, status, template_key, title, body_md, body_sha256, terms, client_inputs, provider, signer_name, signer_email, company, opp_ref, payment_url, amount_cents, created_by, expires_at)
     values ($1, 'sent', $2, $3, $4, $5, $6::jsonb, '[]'::jsonb, $7::jsonb, $8, $9, $10, $11, $12, $13, 'deal-desk', now() + interval '30 days') returning ${FIELDS}`,
    [randomBytes(24).toString('base64url'), QA_V112_KEY, QA_V112_TITLE, d.body, sha256(d.body), JSON.stringify(d.terms), JSON.stringify(PROVIDER), d.signer_name, d.signer_email, d.company, d.ref, d.payment_url, d.funding],
  )
  await event(rows[0].id, 'created', { by: 'deal-desk' })
  return json(shape(rows[0], request))
})

/** An edit clears "viewed", because the client hasn't seen the new text, and gives a fresh 30 days. */
export const PUT = (request: NextRequest) => handle(request, async () => {
  const b = await request.json().catch(() => null), d = readDetails(b)
  if (d.error !== undefined) return json({ error: d.error }, 400)
  const rows = UUID.test(b?.id || '') ? await q(
    `update esign.agreements set status = 'sent', viewed_at = null, body_md = $3, body_sha256 = $4, terms = $5::jsonb, signer_name = $6, signer_email = $7, company = $8, payment_url = $9, amount_cents = $10,
            title = $11, template_key = $12, expires_at = now() + interval '30 days', updated_at = now()
      where id = $1 and opp_ref = $2 and created_by = 'deal-desk' and status in ('sent','viewed') returning ${FIELDS}`,
    [b.id, d.ref, d.body, sha256(d.body), JSON.stringify(d.terms), d.signer_name, d.signer_email, d.company, d.payment_url, d.funding, QA_V112_TITLE, QA_V112_KEY],
  ) : []
  if (!rows[0]) return json({ error: 'A signed or voided agreement cannot be changed.' }, 409)
  await event(rows[0].id, 'edited', { by: 'deal-desk', body_sha256: sha256(d.body) })
  return json(shape(rows[0], request))
})

export const DELETE = (request: NextRequest) => handle(request, async () => {
  const id = request.nextUrl.searchParams.get('id') || ''
  const rows = UUID.test(id) ? await q(`update esign.agreements set status = 'void', void_at = now(), updated_at = now() where id = $1 and created_by = 'deal-desk' and status in ('sent','viewed') returning ${FIELDS}`, [id]) : []
  if (!rows[0]) return json({ error: 'A signed agreement cannot be voided here.' }, 409)
  await event(id, 'voided', { by: 'deal-desk' })
  return json(shape(rows[0], request))
})
