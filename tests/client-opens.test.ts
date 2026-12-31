import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHmac } from 'crypto'
import { Pool } from 'pg'
const m = vi.hoisted(() => ({ q: vi.fn(), getSession: vi.fn(), after: vi.fn() }))
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: m.getSession } } }))
vi.mock('@/lib/esign/db', async (orig) => ({ ...(await orig<typeof import('@/lib/esign/db')>()), q: m.q }))
vi.mock('next/server', async (orig) => ({ ...(await orig<typeof import('next/server')>()), after: m.after }))
import { NextRequest } from 'next/server'
import { sha256 } from '@/lib/esign/agreements'
import { previewCode, whoOpened } from '@/lib/esign/viewer'
import { POST as view } from '@/app/api/esign/[token]/view/route'
import { DELETE, GET, PUT } from '@/app/api/esign/deal-desk/route'
import { POST as link } from '@/app/api/esign/deal-desk/link/route'

const KEY = 'k'.repeat(48), T = 'tok_abcdefghijklmnopqrstuv'
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv('DEAL_DESK_KEY_SHA256', sha256(KEY)); m.getSession.mockResolvedValue(null) })

describe('who opened it', () => {
  it('knows a Preview link by its code, and the name can not be changed', async () => {
    const code = previewCode(T, 'Jorge')!, h = new Headers()
    // The Deal Desk works the code out from its own key like this.
    expect(code).toBe(createHmac('sha256', sha256(KEY)).update(`preview\n${T}\nJorge`).digest('hex'))
    expect(await whoOpened(T, h, code, 'Jorge')).toEqual({ preview: true, by: 'Jorge', link: true })
    for (const [t, c, by] of [[T, code, 'David'], [T + 'x', code, 'Jorge'], [T, 'f'.repeat(64), 'Jorge'], [T, 'bad', 'Jorge'], [T, undefined, undefined], [T, [code], 'Jorge']] as const) expect((await whoOpened(t, h, c, by)).preview).toBe(false)
    vi.stubEnv('DEAL_DESK_KEY_SHA256', ''); expect((await whoOpened(T, h, code, 'Jorge')).preview).toBe(false)
  })
  it('counts a signed-in user as a preview, but leaves signing on', async () => { m.getSession.mockResolvedValue({ user: { name: 'David', email: 'd@x.co' } }); expect(await whoOpened(T, new Headers(), undefined, undefined)).toEqual({ preview: true, by: 'David', link: false }) })
})

// Runs the real SQL. Set TEST_DATABASE_URL to an empty test database.
describe.skipIf(!process.env.TEST_DATABASE_URL)('against Postgres', () => {
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL }), sql = async (s: string, p: unknown[] = []) => (await pool.query(s, p)).rows
  beforeAll(async () => {
    await sql('drop schema if exists esign cascade'); await sql('create schema esign')
    await sql(`create table esign.agreements (id uuid primary key default gen_random_uuid(), token text unique, status text default 'sent', template_key text, title text default 'T', body_md text default 'B', body_sha256 text, terms jsonb default '{}', client_inputs jsonb, provider jsonb, signer_name text, signer_email text, company text, opp_ref text, payment_url text, amount_cents int, created_by text, created_at timestamptz default now(), sent_at timestamptz, viewed_at timestamptz, signed_at timestamptz, countersigned_at timestamptz, void_at timestamptz, expires_at timestamptz, updated_at timestamptz default now(), client_first_viewed_at timestamptz, client_last_viewed_at timestamptz, client_view_count int not null default 0)`)
    await sql(`create table esign.events (id bigserial primary key, agreement_id uuid, kind text, at timestamptz default now(), ip text, user_agent text, detail jsonb not null default '{}')`)
  })
  beforeEach(async () => { m.q.mockImplementation(sql); await sql('truncate esign.agreements, esign.events') })
  afterAll(() => pool.end())
  const add = async (o: Record<string, unknown> = {}) => { const r = { token: T, created_by: 'deal-desk', company: 'Acme Co', signer_email: 'Pat@Example.com', ...o }, k = Object.keys(r); return (await sql(`insert into esign.agreements (${k}) values (${k.map((_, i) => '$' + (i + 1))}) returning id`, Object.values(r)))[0].id as string }
  const open = (b?: object) => view(new NextRequest('https://v.test', { method: 'POST', body: b && JSON.stringify(b) }), { params: Promise.resolve({ token: T }) })
  const one = async () => (await sql('select * from esign.agreements'))[0]
  const req = (method: string, body?: object, qs = '') => new NextRequest('https://v.test/api' + qs, { method, headers: { authorization: `Bearer ${KEY}` }, body: body && JSON.stringify(body) })
  const ask = async (b: object) => { const r = await link(req('POST', b)); return { status: r.status, ...((await r.json()) as any) } }

  it('leaves everything alone on a preview, then counts the client', async () => {
    const id = await add(), code = previewCode(T, 'Jorge')
    await open({ preview: code, by: 'Jorge' }); m.getSession.mockResolvedValueOnce({ user: { name: 'David', email: '' } }); await open()
    expect(await one()).toMatchObject({ status: 'sent', viewed_at: null, client_first_viewed_at: null, client_last_viewed_at: null, client_view_count: 0 })
    await open({ preview: code, by: 'Someone' }); const a = await one(); expect([a.status, a.client_view_count]).toEqual(['viewed', 1]); expect([a.viewed_at, a.client_last_viewed_at]).toEqual([a.client_first_viewed_at, a.client_first_viewed_at])
    await open(); const b = await one(); expect([b.client_view_count, b.viewed_at, b.client_first_viewed_at]).toEqual([2, a.viewed_at, a.client_first_viewed_at]); expect(+b.client_last_viewed_at).toBeGreaterThan(+a.client_last_viewed_at)
    expect((await sql('select kind, detail from esign.events order by id')).map((e) => [e.kind, e.detail.viewer, e.detail.by])).toEqual([['previewed', 'preview', 'Jorge'], ['previewed', 'preview', 'David'], ['viewed', 'client', undefined], ['viewed', 'client', undefined]]); expect(m.after).toHaveBeenCalledTimes(4)
    const r: any = await (await GET(req('GET', undefined, `?id=${id}`))).json(); expect(r).toMatchObject({ client_view_count: 2, last_preview: { by: 'David' } }); expect(r.client_first_viewed_at).toBeTruthy()
  })
  it('counts nothing once signed, voided or expired', async () => { await add({ status: 'signed' }); await open(); await sql("update esign.agreements set status = 'void'"); await open(); await sql("update esign.agreements set status = 'sent', expires_at = now() - interval '1 day'"); await open(); expect((await one()).client_view_count).toBe(0); expect(await sql('select 1 from esign.events')).toHaveLength(0) })
  it('starts the client opens again when the text changes', async () => {
    const id = await add({ opp_ref: 'd1' }); await open(); const body = 'Acme Co $2,750 $750 $1,250 $2,000 $4,750 '.padEnd(300, 'x')
    expect((await PUT(req('PUT', { id, package: 'appointment', deal_id: 'd1', company: 'Acme Co', signer_name: 'Pat', signer_email: 'pat@example.com', activation: 275000, reservation: 75000, system: 125000, payment_url: '', body_md: body }))).status).toBe(200)
    expect(await one()).toMatchObject({ status: 'sent', viewed_at: null, client_first_viewed_at: null, client_last_viewed_at: null, client_view_count: 0 })
  })
  it('links an open agreement made elsewhere, without touching it', async () => {
    const id = await add({ created_by: 'presentation', sent_at: new Date() }), before = await one(), who = { deal_id: 'deal-1', email: 'pat@example.com', company: '' }
    expect((await GET(req('GET', undefined, `?id=${id}`))).status).toBe(404)
    expect((await ask(who)).agreements.map((a: any) => a.id)).toEqual([id]); expect((await ask({ deal_id: 'deal-1', email: '', company: 'acme co' })).agreements).toHaveLength(1); expect((await ask({ deal_id: 'deal-1', email: '', company: '' })).agreements).toHaveLength(0)
    expect((await ask({ ...who, email: 'other@example.com', id })).status).toBe(409); expect((await ask({ ...who, id })).status).toBe(200)
    const a = await one(); expect(a.terms).toEqual({ deal_desk_id: 'deal-1' }); expect([a.opp_ref, a.status, a.body_md, a.sent_at]).toEqual([null, before.status, before.body_md, before.sent_at])
    expect((await ask({ ...who, deal_id: 'deal-2' })).agreements).toHaveLength(0); expect((await ask({ ...who, deal_id: 'deal-2', id })).status).toBe(409)
    expect((await GET(req('GET', undefined, `?id=${id}`))).status).toBe(200); expect((await DELETE(req('DELETE', undefined, `?id=${id}`))).status).toBe(409)
    await ask({ deal_id: 'deal-2', id, unlink: true }); expect((await one()).terms.deal_desk_id).toBe('deal-1'); await ask({ deal_id: 'deal-1', id, unlink: true }); expect((await one()).terms).toEqual({})
  })
  it('keeps the link door shut without the key', async () => { expect((await link(new NextRequest('https://v.test', { method: 'POST', body: '{}' }))).status).toBe(401) })
})
