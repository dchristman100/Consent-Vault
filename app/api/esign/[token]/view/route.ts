import { after, NextResponse, type NextRequest } from 'next/server'
import { q, clientIp, validToken } from '@/lib/esign/db'
import { tellDealDesk } from '@/lib/esign/deal-desk'
import { whoOpened } from '@/lib/esign/viewer'

export const dynamic = 'force-dynamic'

/**
 * Every open of an unsigned agreement. A client open moves sent -> viewed and is counted. A ShiFt preview only
 * leaves an audit event, under its own kind, because AgencyOS reads every `viewed` event as the client's.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!validToken(token)) return NextResponse.json({ error: 'Invalid link' }, { status: 400 })
  const b: any = await request.json().catch(() => null)
  try {
    const who = await whoOpened(token, request.headers, b?.preview, b?.by)
    const open = `where token = $1 and status in ('sent','viewed') and (expires_at is null or expires_at > now())`
    const rows = await q<{ id: string }>(
      who.preview
        ? `select id from esign.agreements ${open}`
        : `update esign.agreements set status = 'viewed', viewed_at = coalesce(client_first_viewed_at, now()), client_first_viewed_at = coalesce(client_first_viewed_at, now()),
                  client_last_viewed_at = now(), client_view_count = client_view_count + 1, updated_at = now() ${open} returning id`,
      [token],
    )
    if (rows[0]) {
      const id = rows[0].id
      await q(`insert into esign.events (agreement_id, kind, ip, user_agent, detail) values ($1, $2, $3, $4, $5::jsonb)`, [
        id,
        who.preview ? 'previewed' : 'viewed',
        clientIp(request.headers),
        (request.headers.get('user-agent') || '').slice(0, 400),
        JSON.stringify(who.preview ? { viewer: 'preview', ...(who.by ? { by: who.by } : {}) } : { viewer: 'client' }),
      ])
      after(() => tellDealDesk(id))
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not record the view' }, { status: 500 })
  }
}
