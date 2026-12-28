import { NextResponse, type NextRequest } from 'next/server'
import { auth } from '@/lib/auth'
import { loadAgreement } from '@/lib/esign/agreements'
import { validToken } from '@/lib/esign/db'
import { sendSignedCopy, validEmail } from '@/lib/esign/signed-copy'

export const dynamic = 'force-dynamic'

/** Staff resend of the signed copy, to the signer or to an optional `to` address in the JSON body. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  if (request.headers.get('sec-fetch-site') === 'cross-site') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { token } = await params
  if (!validToken(token)) return NextResponse.json({ error: 'This link is not valid.' }, { status: 400 })

  let body: any = null
  try {
    const raw = await request.text()
    if (raw.trim()) body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Bad request.' }, { status: 400 })
  }
  let to: string | undefined
  if (body?.to !== undefined && body.to !== null) {
    to = typeof body.to === 'string' ? body.to.trim() : ''
    if (!validEmail(to)) return NextResponse.json({ error: 'That email address does not look right.' }, { status: 400 })
  }

  try {
    const a = await loadAgreement(token)
    if (!a) return NextResponse.json({ error: 'We could not find this agreement.' }, { status: 404 })
    if (a.status !== 'signed' || !a.signature) return NextResponse.json({ error: 'This agreement is not signed yet.' }, { status: 409 })
    const result = await sendSignedCopy(a, { to, resend: true })
    return result.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: result.error }, { status: 502 })
  } catch (e) {
    console.error('[esign] send-copy failed', e)
    return NextResponse.json({ error: 'Could not send the signed copy. Please try again.' }, { status: 500 })
  }
}
