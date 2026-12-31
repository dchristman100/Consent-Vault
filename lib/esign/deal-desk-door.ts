import { NextResponse, type NextRequest } from 'next/server'
import { dealDeskAllowed } from './deal-desk'

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** Every Deal Desk address goes through here: the right key, or nothing. */
export async function handle(request: NextRequest, run: () => Promise<Response>) {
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
