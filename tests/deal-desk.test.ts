import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const m = vi.hoisted(() => ({ q: vi.fn(), after: vi.fn() }))
vi.mock('@/lib/esign/db', async (orig) => ({ ...(await orig<typeof import('@/lib/esign/db')>()), q: m.q }))
vi.mock('next/server', async (orig) => ({ ...(await orig<typeof import('next/server')>()), after: m.after }))
import { NextRequest } from 'next/server'
import { sha256 } from '@/lib/esign/agreements'
import { DELETE, GET, POST, PUT } from '@/app/api/esign/deal-desk/route'
import { POST as preview } from '@/app/api/esign/deal-desk/preview/route'
import { POST as sign } from '@/app/api/esign/[token]/sign/route'
import { readDetails, tellDealDesk } from '@/lib/esign/deal-desk'
import { QA_V112_BODY } from '@/lib/esign/templates/qa-v1-12'

const KEY = 'k'.repeat(48), ID = '11111111-1111-1111-1111-111111111111'
const details = (o: object = {}) => ({ deal_id: 'deal-1', company: 'Acme Test Co', signer_name: 'Pat Test', signer_email: 'pat@example.com', trades: [{ name: 'Siding', organic: 29700, paid: null, unit: 'appointment' }], activation: 150000, due_today: 50000, initial_funding: 200000, min_balance: 50000, auto_recharge: 200000, organic: ['Prosper', 'Celina'], reservation: 50000, custom: [], call_desk: false, hours: '', payment_url: 'https://buy.stripe.com/test_x', ...o })
const req = (method: string, body?: object, qs = '', key = KEY) => new NextRequest('https://v.test/api/esign/deal-desk' + qs, { method, headers: { authorization: `Bearer ${key}` }, body: body && JSON.stringify(body) })
let row: any
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv('DEAL_DESK_KEY_SHA256', sha256(KEY)); row = null
  m.q.mockImplementation(async (s: string, p: any[]) => {
    if (/^select/.test(s)) return row && (row.id === p[0] || row.opp_ref === p[0]) ? [row] : []
    if (/insert into esign.agreements/.test(s)) { row = { id: ID, token: p[0], status: 'sent', body_md: p[3], body_sha256: p[4], opp_ref: p[10] }; return [row] }
    if (/update esign.agreements/.test(s)) { if (!row || !['sent', 'viewed'].includes(row.status)) return []; Object.assign(row, /'void'/.test(s) ? { status: 'void' } : { status: 'sent', body_md: p[2], body_sha256: p[3] }); return [row] }
    return []
  })
})
afterEach(() => vi.unstubAllEnvs())
const body = (o?: object) => (readDetails(details(o)) as any).body as string

describe('the Deal Desk door', () => {
  it('stays shut without a key, and with the wrong one', async () => { expect((await POST(req('POST', details(), '', 'x'.repeat(48)))).status).toBe(401); vi.stubEnv('DEAL_DESK_KEY_SHA256', ''); expect((await POST(req('POST', details()))).status).toBe(503); expect(m.q).not.toHaveBeenCalled() })
  it('creates one agreement per deal, not marked as sent to the client', async () => {
    const a: any = await (await POST(req('POST', details()))).json(); expect(a.url).toMatch(/\/sign\/[\w-]{32}$/); expect(a.token).toBeUndefined(); expect(m.q.mock.calls[1][0]).not.toContain('sent_at')
    expect(((await (await POST(req('POST', details()))).json()) as any).already).toBe(true); expect(row.body_sha256).toBe(sha256(row.body_md))
  })
  it('edits until it is signed, then refuses edits and voids', async () => {
    await POST(req('POST', details())); const before = row.body_sha256; expect((await PUT(req('PUT', { ...details({ company: 'New Name' }), id: ID }))).status).toBe(200); expect(row.body_sha256).not.toBe(before); expect(row.body_sha256).toBe(sha256(row.body_md))
    row.status = 'signed'; expect((await PUT(req('PUT', { ...details(), id: ID }))).status).toBe(409); expect((await DELETE(req('DELETE', undefined, `?id=${ID}`))).status).toBe(409)
    expect(((await (await GET(req('GET', undefined, `?id=${ID}`))).json()) as any).pdf_url).toMatch(/\/pdf$/)
  })
})
describe('reading and editing the text', () => {
  const mine = (t: string) => ({ ...details(), body_md: t }), long = '# Mine\r\n\n' + 'Words David changed. '.repeat(20)
  it('previews without a link and saves nothing', async () => { const r = await preview(req('POST', details({ payment_url: '' }))); expect(((await r.json()) as any).body_md).toContain('Acme Test Co'); expect(m.q).not.toHaveBeenCalled(); expect((await preview(req('POST', details(), '', 'x'.repeat(48)))).status).toBe(401) })
  it('keeps an edited text exactly, and the standard text comes back without one', async () => {
    await POST(req('POST', mine(long))); expect(row.body_md).toBe(long.replace('\r\n', '\n')); expect(row.body_sha256).toBe(sha256(row.body_md)); await PUT(req('PUT', { ...details(), id: ID })); expect(row.body_md).toBe(body()); await PUT(req('PUT', { ...mine(long), id: ID })); expect(row.body_md).toContain('# Mine')
    for (const bad of ['', 'short', long + '{{company}}', 'x'.repeat(200_001)]) expect((await PUT(req('PUT', { ...mine(bad), id: ID }))).status).toBe(400); row.status = 'signed'; expect((await PUT(req('PUT', { ...mine(long), id: ID }))).status).toBe(409)
  })
})
describe('the text', () => {
  it('matches v1.12 word for word outside the filled blanks', () => {
    const parts = QA_V112_BODY.replace(/- Custom Qualification:\n\{\{custom\}\}\n[^\n]*\n/, '').replace('- Operating hours for live transfers: {{hours}}\n', '').split(/\{\{\w+\}\}/); let at = 0; const t = body()
    for (const p of parts) { const i = t.indexOf(p, at); expect(i).toBeGreaterThanOrEqual(at); at = i + p.length }
    expect(t).not.toContain('{{'); expect(t).toContain('- One-time activation: $1,500, paid as $500 up front and $1,000 at the launch call'); expect(t).toContain('- Trades and price: Siding ($297 per appointment)')
  })
  it('leaves out the Reservation Fee without organic cities, and never cuts a clause short', () => { const t = body({ organic: [] }); expect(t).not.toContain('4.11'); expect(t).not.toContain('Reservation Fee:'); expect(body()).toContain('**4.11'); expect(body({ due_today: 150000 })).toContain('paid in full up front') })
  it('takes a city package only when its text shows the same company and amounts', () => {
    const text = 'Acme Co. $2,750 $750 $1,250 $2,000 $4,750 '.padEnd(300, 'x'), p = (o: object = {}) => readDetails({ package: 'appointment', deal_id: 'd1', company: 'Acme Co', signer_name: 'Pat', signer_email: 'pat@example.com', activation: 275000, reservation: 75000, system: 125000, payment_url: 'https://buy.stripe.com/abc', body_md: text, ...o }) as any
    expect(p()).toMatchObject({ key: 'shift-city-appointment-v1', funding: 475000, body: text })
    expect(p({ activation: 300000 }).error).toContain('$3,000'); expect(p({ company: 'Other Co' }).error).toContain('Other Co'); expect(p({ body_md: undefined }).error).toContain('missing')
    expect(p({ package: 'call' }).error).toContain('amounts'); expect(p({ package: 'x' }).error).toContain('not known'); expect(p({ payment_url: 'https://example.com' }).error).toContain('Stripe')
    expect(p({ payment_url: '' })).toMatchObject({ payment_url: '', funding: 0 })
  })
  it('refuses amounts the text does not say', () => { expect((readDetails(details({ reservation: 40000 })) as any).error).toContain('$500'); expect((readDetails(details({ payment_url: 'https://evil.example/x' })) as any).error).toBeTruthy(); expect((readDetails(details({ trades: [{ name: 'Siding', organic: 0 }] })) as any).error).toBeTruthy() })
  it('keeps a client name from filling another blank', () => { expect(body({ company: 'Acme {{organic}} $& Co' })).toContain('Client business name: Acme {{organic}} $& Co') })
})
describe('signing', () => {
  const PNG = 'data:image/png;base64,iVBORw0KGgo=', T = 'tok_abcdefghijklmnopqrstuv'
  const go = (hash?: string) => sign(new NextRequest('https://v.test', { method: 'POST', body: JSON.stringify({ body_sha256: hash, inputs: { signer_name: 'P' }, method: 'type', typed_name: 'Pat', image: PNG, consent: { accepted: true } }) }), { params: Promise.resolve({ token: T }) })
  it('refuses text the client never saw', async () => { const t = 'New text'; m.q.mockImplementation(async (s: string) => (/^\s*select/.test(s) ? [{ id: ID, token: T, status: 'viewed', body_md: t, body_sha256: sha256(t), client_inputs: [{ key: 'signer_name', label: 'n' }], provider: {} }] : /update/.test(s) ? [{ id: ID }] : [])); expect((await go(sha256('Old text'))).status).toBe(409); expect((await go(sha256(t))).status).toBe(200); expect((await go()).status).toBe(200) })
  it('nudges the Deal Desk without any details, and never fails signing', async () => { const f = vi.fn().mockRejectedValue(new Error('down')); vi.stubGlobal('fetch', f); await tellDealDesk(ID); expect(f).not.toHaveBeenCalled(); vi.stubEnv('DEAL_DESK_NOTIFY_URL', 'https://d.test/n'); await tellDealDesk(ID); expect(f.mock.calls[0][1].body).toBe(JSON.stringify({ id: ID })); vi.unstubAllGlobals() })
})
