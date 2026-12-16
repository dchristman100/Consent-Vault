import { NextResponse, type NextRequest } from 'next/server'
import { randomBytes, timingSafeEqual } from 'crypto'
import { q } from '@/lib/esign/db'
import { sha256, DEFAULT_INPUTS } from '@/lib/esign/agreements'
import { QA_V11_KEY, QA_V11_TITLE, fillQaV11 } from '@/lib/esign/templates/qa-v1-1'

export const dynamic = 'force-dynamic'

/**
 * Creates a ShiFt Qualified Appointments Program Agreement (v1.1) from a rep's Order Summary answers
 * and returns the client's signing link. Called by the rep's presenter page during or after a sales call.
 * Guarded by a presenter key sent as a Bearer token; only its SHA-256 is stored on the server, and the key is never in page source.
 * The existing signing page then collects the client's signature and applies ShiFt's automatic countersignature.
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Max-Age': '600',
}
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: CORS })
const clean = (v: unknown, n = 300) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '')

// SHA-256 of the presenter key issued Dec 16, 2026. Only the hash is stored here; set ESIGN_CREATE_KEY_SHA256 in Vercel to rotate it.
const DEFAULT_KEY_SHA256 = 'a2fa1d2bc522be4598acb15321baa71a1033a38d3d76f83f86aa6c1f4c8c6f84'

function authorized(req: NextRequest): boolean | null {
  const want = (process.env.ESIGN_CREATE_KEY_SHA256 || DEFAULT_KEY_SHA256).toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(want)) return null
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim()
  if (got.length < 24) return false
  const a = Buffer.from(sha256(got), 'hex'), b = Buffer.from(want, 'hex')
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

export async function POST(request: NextRequest) {
  const ok = authorized(request)
  if (ok === null) return json({ error: 'Agreement creation is not configured on the server.' }, 503)
  if (!ok) return json({ error: 'Not authorized. Check the Consent Vault key in Presenter setup.' }, 401)

  let b: any
  try {
    b = await request.json()
  } catch {
    return json({ error: 'Bad request.' }, 400)
  }
  const company = clean(b?.company, 160)
  const trades = clean(b?.trades)
  const serviceArea = clean(b?.service_area, 500)
  const capacity = clean(b?.capacity, 80)
  const signerName = clean(b?.signer_name, 120)
  const signerEmail = clean(b?.signer_email, 200).toLowerCase()
  const phone = clean(b?.phone, 40)
  const oppRef = clean(b?.opportunity_id, 80)
  const paymentUrl = clean(b?.payment_url, 500)
  const promo = clean(b?.promo, 300)
  const callDesk = b?.call_desk === true || b?.call_desk === 'yes'
  const activationCents = Math.round(Number(b?.activation_usd ?? 1500) * 100)

  const missing = [!company && 'business name', !trades && 'trades and services', !serviceArea && 'service area', !capacity && 'weekly capacity'].filter(Boolean)
  if (missing.length) return json({ error: `Fill in: ${missing.join(', ')}.` }, 400)
  if (!(activationCents >= 50000 && activationCents <= 1000000)) return json({ error: 'The one-time activation must be between $500 and $10,000.' }, 400)
  if (signerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signerEmail)) return json({ error: 'That email address does not look right.' }, 400)
  if (paymentUrl && !/^https:\/\/[^\s"<>]+$/i.test(paymentUrl)) return json({ error: 'The checkout link must start with https://' }, 400)

  const body = fillQaV11({ company, trades, service_area: serviceArea, capacity, call_desk: callDesk, activation_cents: activationCents, promo })
  const token = randomBytes(24).toString('base64url')
  const terms = {
    template: QA_V11_KEY,
    client: company,
    trades,
    service_area: serviceArea,
    weekly_capacity: capacity,
    call_desk: callDesk ? 'Yes' : 'No',
    activation: activationCents / 100,
    reserve_at_signing: 500,
    show_price: 297,
    pack: '10 Show Credits for $2,970',
    promo: promo || 'None',
    phone,
    provider_legal: 'eWorkForce Technologies, Inc. d/b/a ShiFt',
  }
  const provider = { company: 'ShiFt', legal_name: 'eWorkForce Technologies, Inc. d/b/a ShiFt', signer_name: 'David Christman', signer_title: 'Founder' }
  const inputs = DEFAULT_INPUTS.map((i) => ({ ...i }))

  try {
    const rows = await q<{ token: string }>(
      `insert into esign.agreements
         (token, status, template_key, title, body_md, body_sha256, terms, client_inputs, provider,
          signer_name, signer_email, company, opp_ref, payment_url, amount_cents, created_by, sent_at, expires_at)
       values ($1, 'sent', $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb,
               nullif($9,''), nullif($10,''), $11, nullif($12,''), nullif($13,''), 50000, 'presenter-page', now(), now() + interval '30 days')
       returning token`,
      [token, QA_V11_KEY, QA_V11_TITLE, body, sha256(body), JSON.stringify(terms), JSON.stringify(inputs), JSON.stringify(provider),
       signerName, signerEmail, company, oppRef, paymentUrl],
    )
    if (!rows[0]) return json({ error: 'Could not create the agreement.' }, 500)
    const origin = process.env.ESIGN_PUBLIC_ORIGIN || request.nextUrl.origin
    return json({ ok: true, token, url: `${origin}/sign/${token}`, copy_url: `${origin}/sign/${token}/copy` })
  } catch (e) {
    console.error('[esign] create failed', e)
    return json({ error: 'Could not create the agreement. Please try again.' }, 500)
  }
}
