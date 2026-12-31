import type { NextRequest } from 'next/server'
import { q } from '@/lib/esign/db'
import { handle, json } from '@/lib/esign/deal-desk-door'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i
const text = (v: unknown) => (typeof v === 'string' ? v.trim().slice(0, 200) : '')

/**
 * Lets a deal follow an agreement made somewhere else, such as in a presentation. With only the client's email and company it
 * lists the open ones that match; with an id it links that one, or unlinks it.
 * The deal is kept in terms.deal_desk_id, never in opp_ref: AgencyOS emails signing reminders for open agreements that have an opp_ref.
 * Linking changes no text and no status, and sends nothing.
 */
export const POST = (request: NextRequest) => handle(request, async () => {
  const b: any = await request.json().catch(() => null), deal = text(b?.deal_id), email = text(b?.email).toLowerCase(), company = text(b?.company).toLowerCase()
  if (!deal) return json({ error: 'The deal is required.' }, 400)
  if (b?.unlink === true) {
    const rows = UUID.test(b?.id || '') ? await q(`update esign.agreements set terms = terms - 'deal_desk_id', updated_at = now() where id = $1 and terms->>'deal_desk_id' = $2 returning id`, [b.id, deal]) : []
    if (rows[0]) await q('insert into esign.events (agreement_id, kind, detail) values ($1, $2, $3::jsonb)', [rows[0].id, 'unlinked', JSON.stringify({ by: 'deal-desk', deal })])
    return json({ ok: true })
  }
  const open = `coalesce(created_by, '') <> 'deal-desk' and status in ('sent','viewed') and signed_at is null and void_at is null and (expires_at is null or expires_at > now())
       and (($2 <> '' and lower(signer_email) = $2) or ($3 <> '' and lower(trim(company)) = $3)) and coalesce(terms->>'deal_desk_id', $1) = $1`
  if (b?.id === undefined) {
    return json({ agreements: await q(`select id, title, company, signer_name, signer_email, created_at, sent_at from esign.agreements where ${open} order by created_at desc limit 20`, [deal, email, company]) })
  }
  const rows = UUID.test(b.id || '') ? await q(`update esign.agreements set terms = terms || jsonb_build_object('deal_desk_id', $1::text), updated_at = now() where id = $4 and ${open} returning id`, [deal, email, company, b.id]) : []
  if (!rows[0]) return json({ error: 'That agreement can no longer be linked to this deal.' }, 409)
  await q('insert into esign.events (agreement_id, kind, detail) values ($1, $2, $3::jsonb)', [rows[0].id, 'linked', JSON.stringify({ by: 'deal-desk', deal })])
  return json({ ok: true, id: rows[0].id })
})
