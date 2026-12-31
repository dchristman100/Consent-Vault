import { timingSafeEqual } from 'crypto'
import { sha256 } from './agreements'
import { fillQaV112, QA_V112_KEY, QA_V112_RESERVATION, QA_V112_TITLE } from './templates/qa-v1-12'

/** Only the hash of the Deal Desk server's key is stored (DEAL_DESK_KEY_SHA256). With no hash set, this door stays shut. */
export function dealDeskAllowed(headers: Headers): boolean | null {
  const want = (process.env.DEAL_DESK_KEY_SHA256 || '').trim().toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(want)) return null
  const got = (headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim()
  return got.length >= 32 && timingSafeEqual(Buffer.from(sha256(got), 'hex'), Buffer.from(want, 'hex'))
}

/** A nudge with no details in it. The Deal Desk server then reads the real status with its key, so a forged nudge does nothing. */
export async function tellDealDesk(agreementId: string): Promise<void> {
  const url = process.env.DEAL_DESK_NOTIFY_URL
  if (!url || !process.env.DEAL_DESK_KEY_SHA256) return
  await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: agreementId }), signal: AbortSignal.timeout(5000) }).catch(() => {})
}

const line = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '')
const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => line(x, 5000)).filter(Boolean) : [])
const cents = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 && (v as number) <= 10_000_000 ? (v as number) : 0)

/** Text David edited for one deal. Kept exactly as he wrote it. Null means the standard text. */
export function editedText(v: unknown): { error: string } | { error?: undefined; text: string | null } {
  if (v === undefined || v === null) return { text: null }
  const text = typeof v === 'string' ? v.replace(/\r\n?/g, '\n') : ''
  if (text.trim().length < 200) return { error: "The agreement text can't be empty." }
  if (text.length > 200_000) return { error: 'The agreement text is too long.' }
  if (/\{\{\w+\}\}/.test(text)) return { error: 'The agreement still has a blank to fill in.' }
  return { text }
}

export type Details = { error: string } | { error?: undefined; body: string; terms: Record<string, unknown>; company: string; signer_name: string; signer_email: string; payment_url: string; funding: number; ref: string; key: string; title: string }
const PACKAGES: Record<string, { key: string; title: string }> = {
  call: { key: 'shift-city-call-v1', title: 'ShiFt City Call Package Agreement' },
  appointment: { key: 'shift-city-appointment-v1', title: 'ShiFt City Appointment Package Agreement' },
}
/**
 * A city package. The Deal Desk holds the approved wording and sends the finished text, so the text is required here.
 * The amounts are checked against that text, because this is what a client signs.
 */
function readPackage(b: any): Details {
  const p = PACKAGES[String(b?.package)], company = line(b?.company, 160), signer_name = line(b?.signer_name, 120), signer_email = line(b?.signer_email, 200).toLowerCase(), ref = line(b?.deal_id, 80), payment_url = line(b?.payment_url, 500)
  const activation = cents(b?.activation), reservation = cents(b?.reservation), system = cents(b?.system), e = editedText(b?.body_md)
  if (!p) return { error: 'That package is not known here.' }
  if (!company || !signer_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signer_email) || !ref) return { error: 'The company, signer name, signer email and deal are required.' }
  if (!activation || !reservation || (b.package === 'appointment' ? !system : b?.system)) return { error: 'Check the amounts.' }
  // No link means the client has already paid.
  if (payment_url && !/^https:\/\/buy\.stripe\.com\/[^\s"<>]+$/i.test(payment_url)) return { error: 'The payment link has to be a real Stripe link.' }
  if (e.error !== undefined) return { error: e.error }
  if (!e.text) return { error: 'The agreement text is missing.' }
  const monthly = reservation + system, d = (c: number) => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0 })
  const miss = [company, d(activation), d(reservation), d(monthly), d(activation + monthly)].find((x) => !e.text!.includes(x))
  if (miss) return { error: `The agreement text does not show ${miss}, which this deal charges or names.` }
  return {
    company, signer_name, signer_email, payment_url, ref, funding: payment_url ? activation + monthly : 0, body: e.text, ...p,
    terms: { template: p.key, client: company, package: b.package, city: line(b?.city, 100), city_area: list(b?.city_area), trade: line(b?.trade, 200), activation: activation / 100, city_reservation_monthly: reservation / 100, appointment_system_monthly: system / 100, monthly: monthly / 100, charge_at_signing: (activation + monthly) / 100, phone: line(b?.phone, 40), deal_id: ref, source: 'deal-desk', provider_legal: 'eWorkForce Technologies, Inc. d/b/a ShiFt' },
  }
}
/** Checks everything again here, because this is what a client signs. */
export function readDetails(b: any, preview = false): Details {
  if (b?.package !== undefined) return readPackage(b)
  const company = line(b?.company, 160), signer_name = line(b?.signer_name, 120), signer_email = line(b?.signer_email, 200).toLowerCase(), ref = line(b?.deal_id, 80), payment_url = line(b?.payment_url, 500), hours = line(b?.hours, 5000)
  const trades = (Array.isArray(b?.trades) ? b.trades : []).map((t: any) => ({ name: line(t?.name, 200), organic: cents(t?.organic), paid: cents(t?.paid), unit: t?.unit === 'call' ? 'call' : 'appointment' }))
  const m = { activation: cents(b?.activation), due_today: cents(b?.due_today), initial_funding: cents(b?.initial_funding), min_balance: cents(b?.min_balance), auto_recharge: cents(b?.auto_recharge) }
  const organic = list(b?.organic), custom = list(b?.custom), call_desk = b?.call_desk === true
  if (!company || !signer_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signer_email) || !ref) return { error: 'The company, signer name, signer email and deal are required.' }
  // Never cut contract words short without saying so.
  if (hours.length > 500 || organic.length > 20 || organic.some((x) => x.length > 100) || custom.length > 50 || custom.some((x) => x.length > 1000) || trades.length > 30) return { error: 'Something on this deal is too long for the agreement. Shorten it first.' }
  if (!trades.length || trades.some((t: any) => !t.name || !(t.organic || t.paid))) return { error: 'Every trade needs a name and a price.' }
  if (Object.values(m).some((x) => !x) || m.due_today > m.activation) return { error: 'Check the amounts.' }
  if (call_desk && !hours) return { error: 'Add the operating hours for live transfers.' }
  if (organic.length && b?.reservation !== QA_V112_RESERVATION) return { error: 'Agreement v1.12 says the Reservation Fee is $500. This deal uses another amount, so the agreement text has to change first.' }
  if (!preview && !/^https:\/\/buy\.stripe\.com\/[^\s"<>]+$/i.test(payment_url)) return { error: 'The launch funding link has to be a real Stripe link.' }
  const d = (c: number) => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0 })
  // One price reads exactly as today. Two prices only happen on a deal with organic and paid cities.
  const text = trades.map((t: any) => (t.organic && t.paid && t.organic !== t.paid ? `${t.name} (organic ${d(t.organic)}, paid ${d(t.paid)} per ${t.unit})` : `${t.name} (${d(t.organic || t.paid)} per ${t.unit})`)).join(', ')
  return {
    company, signer_name, signer_email, payment_url, ref, funding: m.initial_funding, key: QA_V112_KEY, title: QA_V112_TITLE,
    body: fillQaV112({ company, trades: text, ...m, call_desk, hours, organic, custom }),
    terms: { template: 'shift-qa-v1.12', client: company, trades: text, trade_prices: trades, call_desk: call_desk ? 'Yes' : 'No', transfer_hours: call_desk ? hours : '', organic_cities: organic, custom_qualification: custom, activation: m.activation / 100, charge_at_signing: m.due_today / 100, balance_at_launch: (m.activation - m.due_today) / 100, initial_funding: m.initial_funding / 100, min_balance: m.min_balance / 100, auto_recharge: m.auto_recharge / 100, phone: line(b?.phone, 40), deal_id: ref, source: 'deal-desk', provider_legal: 'eWorkForce Technologies, Inc. d/b/a ShiFt' },
  }
}
