import type { SendMailOptions } from 'nodemailer'
import { appBaseUrl, smtpTransport } from '@/lib/mail'
import { fmtStamp, loadAgreement, type Agreement } from './agreements'
import { q } from './db'
import { buildSignedPdf } from './pdf'

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/
export const validEmail = (v: unknown): v is string => typeof v === 'string' && v.length <= 254 && EMAIL.test(v)

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Accepts a plain address or the "Name <address>" form. */
const bareAddress = (v: string) => (/<([^<>]+)>/.exec(v)?.[1] ?? v).trim()

const copyRecipients = () => (process.env.ESIGN_COPY_TO || '').split(',').map((s) => s.trim()).filter(Boolean)

export function attachmentName(a: Agreement): string {
  const company = (a.company || a.signature?.business_name || '').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim()
  return `Signed agreement - ${company || 'ShiFt'}.pdf`
}

/** Builds the signed-copy email. Pure apart from the sender, Reply-To and BCC settings in the environment. */
export function buildSignedCopyEmail(a: Agreement, o: { to: string; baseUrl: string; pdf: Uint8Array }): SendMailOptions & { bcc: string[] } {
  const p = a.provider || {}
  const signer = String(a.signature?.signer_name || a.signer_name || '').trim()
  const first = signer.split(/\s+/)[0] || 'there'
  const by = [p.signer_name, p.signer_title, p.legal_name || p.company].filter(Boolean).join(', ')
  const link = `${o.baseUrl.replace(/\/+$/, '')}/sign/${a.token}/copy`
  const paragraphs = [
    `Hi ${first},`,
    `Your agreement "${a.title}" is signed by ${signer || 'you'}${by ? ` and countersigned by ${by}` : ''}`.replace(/\.?$/, '.'),
    `Signed: ${fmtStamp(a.signed_at)}`,
  ]
  const closing = 'The signed PDF is attached. Please keep it for your records.'
  const replyTo = process.env.ESIGN_REPLY_TO?.trim()
  return {
    from: { name: p.company || 'ShiFt', address: bareAddress(process.env.SMTP_FROM_EMAIL || process.env.SMTP_FROM || '') },
    to: o.to,
    bcc: copyRecipients(),
    ...(replyTo ? { replyTo } : {}),
    subject: `Your signed agreement: ${a.title}`,
    text: [...paragraphs, `View your signed copy: ${link}`, closing].join('\n\n') + '\n',
    html: [...paragraphs.map(esc), `View your signed copy: <a href="${esc(link)}">${esc(link)}</a>`, closing].map((t) => `<p>${t}</p>`).join('\n'),
    attachments: [{ filename: attachmentName(a), content: Buffer.from(o.pdf), contentType: 'application/pdf' }],
  }
}

function missingSettings(): string[] {
  const e = process.env
  return [
    !e.SMTP_HOST && 'SMTP_HOST',
    !(e.SMTP_FROM_EMAIL || e.SMTP_FROM) && 'SMTP_FROM_EMAIL',
    !(e.SMTP_USER || e.SMTP_FROM_EMAIL) && 'SMTP_USER',
    !(e.SMTP_PASSWORD || e.SMTP_PASS) && 'SMTP_PASSWORD',
  ].filter((v): v is string => Boolean(v))
}

async function record(agreementId: string, kind: 'copy_emailed' | 'copy_email_failed', detail: Record<string, unknown>) {
  try {
    await q(`insert into esign.events (agreement_id, kind, detail) values ($1, $2, $3::jsonb)`, [agreementId, kind, JSON.stringify(detail)])
  } catch (e) {
    console.error(`[esign] could not record ${kind} for agreement ${agreementId}`, e)
  }
}

export type SendResult = { ok: true } | { ok: false; error: string }

/** Emails the signed copy and records the outcome in esign.events. Never throws. */
export async function sendSignedCopy(a: Agreement, o: { to?: string; resend?: boolean } = {}): Promise<SendResult> {
  const to = o.to || a.signer_email || ''
  const extra = o.resend ? { resend: true } : {}
  let detail: Record<string, unknown>
  try {
    if (a.status !== 'signed' || !a.signature) throw new Error('The agreement is not signed.')
    if (!to) throw new Error('The agreement has no signer email address.')
    const missing = missingSettings()
    if (missing.length) throw new Error(`Email is not configured. Missing: ${missing.join(', ')}.`)
    const baseUrl = appBaseUrl()
    if (!baseUrl) throw new Error('The app base URL is not configured (BETTER_AUTH_URL).')

    const mail = buildSignedCopyEmail(a, { to, baseUrl, pdf: await buildSignedPdf(a) })
    const info = await smtpTransport({ connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000 }).sendMail(mail)
    // The send resolves if any recipient was accepted, so a good BCC can hide a refused client address.
    const refused = (info.rejected || []).map((r) => (typeof r === 'string' ? r : r.address).toLowerCase())
    if (refused.includes(to.toLowerCase())) throw new Error('The mail server refused the recipient address.')
    detail = { to, bcc_count: mail.bcc.length, message_id: info.messageId, ...extra }
  } catch (e) {
    const error = (e instanceof Error ? e.message : String(e)).slice(0, 500)
    console.error(`[esign] signed copy email failed for agreement ${a.id}: ${error}`)
    await record(a.id, 'copy_email_failed', { to, error, ...extra })
    return { ok: false, error }
  }
  await record(a.id, 'copy_emailed', detail)
  return { ok: true }
}

/** The automatic email after signing: at most one per agreement. Never throws. */
export async function sendSignedCopyOnce(token: string): Promise<void> {
  try {
    // Reload so the PDF is built from the stored record, exactly as the download route builds it.
    const a = await loadAgreement(token)
    if (!a) return
    const sent = await q(`select 1 from esign.events where agreement_id = $1 and kind = 'copy_emailed' limit 1`, [a.id])
    if (sent.length) return
    await sendSignedCopy(a)
  } catch (e) {
    console.error('[esign] signed copy email could not start', e)
  }
}

/** When a copy last went to the signer's own address; resends to another address do not count. */
export async function copyEmailedAt(a: Agreement): Promise<string | null> {
  if (!a.signer_email) return null
  const rows = await q<{ at: string }>(
    `select at from esign.events where agreement_id = $1 and kind = 'copy_emailed' and lower(detail->>'to') = lower($2) order by at desc limit 1`,
    [a.id, a.signer_email],
  )
  return rows[0]?.at || null
}
