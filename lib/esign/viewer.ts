import { createHmac, timingSafeEqual } from 'crypto'
import { auth } from '@/lib/auth'

export type Viewer = { preview: boolean; by: string; link: boolean }
const CLIENT: Viewer = { preview: false, by: '', link: false }
const name = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80) : '')

/**
 * The Deal Desk signs its Preview links. Consent Vault only holds the fingerprint of the Deal Desk key, which both
 * sides can work out, so the fingerprint is what signs. The viewer's name is signed too.
 */
export function previewCode(token: string, by: string): string | null {
  const k = (process.env.DEAL_DESK_KEY_SHA256 || '').trim().toLowerCase()
  return /^[0-9a-f]{64}$/.test(k) ? createHmac('sha256', k).update(`preview\n${token}\n${by}`).digest('hex') : null
}
function goodPreview(token: string, code: unknown, by: string): boolean {
  const want = previewCode(token, by)
  return !!want && typeof code === 'string' && /^[0-9a-f]{64}$/.test(code) && timingSafeEqual(Buffer.from(code, 'hex'), Buffer.from(want, 'hex'))
}

/**
 * Who opened the signing page. A good Preview link or a signed-in Consent Vault user is a ShiFt preview; everyone else is the client.
 * Only a Preview link (`link`) takes the signature away: a client can still sign in person on a ShiFt computer.
 */
export async function whoOpened(token: string, headers: Headers, code: unknown, by: unknown): Promise<Viewer> {
  if (goodPreview(token, code, name(by))) return { preview: true, by: name(by), link: true }
  const s = await auth.api.getSession({ headers }).catch(() => null)
  return s ? { preview: true, by: name(s.user.name) || name(s.user.email), link: false } : CLIENT
}
