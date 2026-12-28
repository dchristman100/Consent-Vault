import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Agreement } from '@/lib/esign/agreements'

const m = vi.hoisted(() => ({ q: vi.fn(), sendMail: vi.fn(), getSession: vi.fn(), after: vi.fn() }))
vi.mock('nodemailer', () => ({ default: { createTransport: () => ({ sendMail: m.sendMail }) } }))
vi.mock('@/lib/esign/db', async (orig) => ({ ...(await orig<typeof import('@/lib/esign/db')>()), q: m.q }))
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: m.getSession } } }))
vi.mock('next/server', async (orig) => ({ ...(await orig<typeof import('next/server')>()), after: m.after }))

import { NextRequest } from 'next/server'
import { buildSignedCopyEmail, copyEmailedAt, sendSignedCopy, sendSignedCopyOnce } from '@/lib/esign/signed-copy'
import { buildSignedPdf } from '@/lib/esign/pdf'
import { sha256 } from '@/lib/esign/agreements'
import { GET as getPdf } from '@/app/sign/[token]/pdf/route'
import { POST as sendCopy } from '@/app/api/esign/[token]/send-copy/route'
import { POST as sign } from '@/app/api/esign/[token]/sign/route'

const TOKEN = 'tok_abcdefghijklmnopqrstuv'
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const BODY = '# Program Agreement\n\nTerms & conditions.\n\n- One item'

const agreement = (over: Partial<Agreement> = {}): Agreement => ({
  id: '11111111-1111-1111-1111-111111111111', token: TOKEN, status: 'signed', title: 'Program Agreement', body_md: BODY, body_sha256: sha256(BODY),
  terms: {}, client_inputs: [{ key: 'signer_name', label: 'Your full name' }],
  provider: { company: 'ShiFt', signer_name: 'Pat Provider', signer_title: 'Founder', legal_name: 'Provider, Inc.' },
  signer_name: 'Casey Client', signer_email: 'casey@example.com', company: 'Acme/Roofing & "Sons" Co.', payment_url: 'https://pay.example.com/x',
  amount_cents: 50000, created_at: '2026-12-01T00:00:00Z', viewed_at: '2026-12-28T17:00:00Z', signed_at: '2026-12-28T18:30:00Z', void_at: null, expires_at: null,
  signature: { signer_name: 'Casey Client', title: 'Owner', business_name: 'Acme', method: 'draw', image: PNG, initials: {} }, evidence: { ip: '192.0.2.1' },
  countersigned_at: '2026-12-28T18:30:00Z', countersignature: { signer_name: 'Pat Provider', title: 'Founder', company: 'Provider, Inc.' }, record_sha256: 'abc', ...over,
})

type Ev = { kind: string; detail: any }
let row: Agreement, events: Ev[]

beforeEach(() => {
  vi.resetAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  for (const k of ['SMTP_FROM', 'SMTP_PASS', 'ESIGN_COPY_TO', 'ESIGN_REPLY_TO']) vi.stubEnv(k, '')
  vi.stubEnv('SMTP_HOST', 'smtp.example.com'); vi.stubEnv('SMTP_USER', 'user'); vi.stubEnv('SMTP_PASSWORD', 'pw')
  vi.stubEnv('SMTP_FROM_EMAIL', 'agreements@example.com'); vi.stubEnv('BETTER_AUTH_URL', 'https://vault.example.com')
  row = agreement(); events = []
  m.sendMail.mockResolvedValue({ messageId: '<id@example.com>', rejected: [] })
  m.q.mockImplementation(async (sql: string, p: any[]) => {
    if (/^\s*select 1 from esign.events/.test(sql)) return events.filter((e) => e.kind === 'copy_emailed')
    if (/from esign.agreements/.test(sql)) return [{ ...row }]
    if (/update esign.agreements/.test(sql)) {
      if (row.status === 'signed') return []
      Object.assign(row, { status: 'signed', signed_at: p[1], countersigned_at: p[1], signature: JSON.parse(p[2]), evidence: JSON.parse(p[3]), countersignature: JSON.parse(p[4]) })
      return [{ id: row.id }]
    }
    if (/insert into esign.events/.test(sql) && /values \(\$1, \$2, \$3::jsonb\)/.test(sql)) events.push({ kind: p[1], detail: JSON.parse(p[2]) })
    return []
  })
})
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks() })

describe('buildSignedCopyEmail', () => {
  const build = (a = agreement()) => buildSignedCopyEmail(a, { to: 'casey@example.com', baseUrl: 'https://vault.example.com/', pdf: new Uint8Array([1]) })

  it('sets subject, sender, recipients, attachment name and the same words in both bodies', () => {
    vi.stubEnv('ESIGN_COPY_TO', 'a@example.com, b@example.com,')
    vi.stubEnv('ESIGN_REPLY_TO', 'reply@example.com')
    const e = build()
    expect(e.subject).toBe('Your signed agreement: Program Agreement')
    expect(e.from).toEqual({ name: 'ShiFt', address: 'agreements@example.com' })
    expect(e.to).toBe('casey@example.com')
    expect(e.bcc).toEqual(['a@example.com', 'b@example.com'])
    expect(e.replyTo).toBe('reply@example.com')
    expect(e.attachments?.[0].filename).toBe('Signed agreement - AcmeRoofing Sons Co..pdf')
    for (const part of [e.text, e.html]) {
      expect(part).toContain('Hi Casey,')
      expect(part).toContain('countersigned by Pat Provider, Founder, Provider, Inc.')
      expect(part).not.toContain('Inc..')
      expect(part).toContain('December 28, 2026 at 1:30:00 PM EST')
      expect(part).toContain(`https://vault.example.com/sign/${TOKEN}/copy`)
      expect(part).toContain('attached')
    }
  })

  it('omits BCC and Reply-To when unset, falls back to SMTP_FROM, and escapes HTML', () => {
    vi.stubEnv('SMTP_FROM_EMAIL', ''); vi.stubEnv('SMTP_FROM', 'Vault <from@example.com>')
    const e = build(agreement({ title: '<b>x</b>' }))
    expect(e.bcc).toEqual([])
    expect(e).not.toHaveProperty('replyTo')
    expect(e.from).toEqual({ name: 'ShiFt', address: 'from@example.com' })
    expect(e.html).toContain('&lt;b&gt;x&lt;/b&gt;')
  })
})

describe('sending', () => {
  it('attaches exactly what the PDF route serves, even when built later', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T18:31:00Z') })
    await sendSignedCopyOnce(TOKEN)
    vi.setSystemTime(new Date('2027-03-01T00:00:00Z'))
    const res = await getPdf(new NextRequest('https://x.test'), { params: Promise.resolve({ token: TOKEN }) })
    vi.useRealTimers()
    const served = Buffer.from(await res.arrayBuffer())
    expect(served.subarray(0, 5).toString()).toBe('%PDF-')
    expect(served.equals(m.sendMail.mock.calls[0][0].attachments[0].content)).toBe(true)
  })

  it('sends automatically only once', async () => {
    await sendSignedCopyOnce(TOKEN)
    await sendSignedCopyOnce(TOKEN)
    expect(m.sendMail).toHaveBeenCalledTimes(1)
    expect(events).toEqual([{ kind: 'copy_emailed', detail: { to: 'casey@example.com', bcc_count: 0, message_id: '<id@example.com>' } }])
  })

  it('records failures: missing settings, transport errors, and a refused client address', async () => {
    m.sendMail.mockRejectedValueOnce(new Error('connect timeout'))
    await sendSignedCopy(row)
    m.sendMail.mockResolvedValueOnce({ messageId: 'x', rejected: ['casey@example.com'] })
    await sendSignedCopy(row)
    vi.stubEnv('SMTP_HOST', '')
    await sendSignedCopy(row)
    expect(events.map((e) => e.kind)).toEqual(Array(3).fill('copy_email_failed'))
    expect(events[0].detail).toEqual({ to: 'casey@example.com', error: 'connect timeout' })
    expect(events[1].detail.error).toContain('refused')
    expect(events[2].detail.error).toContain('SMTP_HOST')
  })

  it('looks up only copies sent to the signer for the copy page', async () => {
    m.q.mockResolvedValueOnce([{ at: '2026-12-28T18:31:00Z' }])
    expect(await copyEmailedAt(row)).toBe('2026-12-28T18:31:00Z')
    expect(m.q.mock.calls[0][1]).toEqual([row.id, 'casey@example.com'])
  })
})

describe('POST sign', () => {
  const post = () => sign(new NextRequest('https://x.test', { method: 'POST', body: JSON.stringify({ inputs: { signer_name: 'Casey Client' }, method: 'type', typed_name: 'Casey Client', image: PNG, consent: { accepted: true } }) }), { params: Promise.resolve({ token: TOKEN }) })

  it('responds as before without waiting for email; a second signature schedules nothing', async () => {
    row = agreement({ status: 'viewed', signature: null, signed_at: null })
    const res = await post()
    expect(await res.json()).toEqual({ ok: true, signed_at: row.signed_at, payment_url: 'https://pay.example.com/x' })
    expect(m.sendMail).not.toHaveBeenCalled()
    expect((await post()).status).toBe(409)
    expect(m.after).toHaveBeenCalledTimes(1)
    await m.after.mock.calls[0][0]()
    expect(events.map((e) => e.kind)).toEqual(['copy_emailed'])
  })
})

describe('POST send-copy', () => {
  const post = (body?: string) => sendCopy(new NextRequest('https://x.test', { method: 'POST', body }), { params: Promise.resolve({ token: TOKEN }) })

  it('returns 401 when signed out and 409 when unsigned', async () => {
    expect((await post()).status).toBe(401)
    m.getSession.mockResolvedValue({ user: { id: 'u' } })
    row = agreement({ status: 'viewed', signature: null })
    expect((await post()).status).toBe(409)
    expect(m.sendMail).not.toHaveBeenCalled()
  })

  it('resends to the signer or a valid override and rejects a bad address', async () => {
    m.getSession.mockResolvedValue({ user: { id: 'u' } })
    events.push({ kind: 'copy_emailed', detail: {} })
    expect(await (await post()).json()).toEqual({ ok: true })
    expect((await post('{"to":"other@example.com"}')).status).toBe(200)
    for (const bad of ['{"to":"a@b.co, c@d.co"}', '{"to":""}', '{"to":5}', '{oops']) expect((await post(bad)).status).toBe(400)
    expect(m.sendMail.mock.calls.map((c) => c[0].to)).toEqual(['casey@example.com', 'other@example.com'])
    expect(events[1].detail.resend).toBe(true)
    m.sendMail.mockRejectedValueOnce(new Error('down'))
    const failed = await post()
    expect(failed.status).toBe(502)
    expect(await failed.json()).toEqual({ error: 'down' })
  })
})

it('buildSignedPdf is deterministic', async () => {
  expect(Buffer.from(await buildSignedPdf(row)).equals(Buffer.from(await buildSignedPdf(row)))).toBe(true)
})
