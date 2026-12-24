import { NextResponse, type NextRequest } from 'next/server'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { loadAgreement, fmtStamp } from '@/lib/esign/agreements'
import { validToken } from '@/lib/esign/db'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * The signed agreement as a PDF: agreement text with the client's initials, both signatures and the
 * signature certificate. Same content as /sign/[token]/copy. AgencyOS files this link on the opportunity card.
 */

const PAGE_W = 612, PAGE_H = 792, M = 54, LINE = 1.35
const INK = rgb(0.1, 0.1, 0.094), MUTED = rgb(0.29, 0.29, 0.28), EMBER = rgb(1, 0.54, 0.24)

// Standard PDF fonts only cover Windows-1252; swap the rest for close ASCII so nothing breaks. The bullet is in it.
function clean(s: string): string {
  return String(s ?? '')
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...').replace(/[\u00A0\u2009\u202F]/g, ' ').replace(/\u2122/g, '(TM)')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A1-\u00FF\u2022]/g, '')
}

class Writer {
  doc: PDFDocument; page!: PDFPage; y = 0
  constructor(doc: PDFDocument, public reg: PDFFont, public bold: PDFFont, public ital: PDFFont, public footer: string) { this.doc = doc; this.newPage() }
  newPage() {
    this.page = this.doc.addPage([PAGE_W, PAGE_H])
    this.y = PAGE_H - M
    const n = this.doc.getPageCount()
    this.page.drawText(clean(this.footer), { x: M, y: 28, size: 8, font: this.reg, color: MUTED })
    this.page.drawText(`Page ${n}`, { x: PAGE_W - M - 40, y: 28, size: 8, font: this.reg, color: MUTED })
  }
  need(h: number) { if (this.y - h < M + 10) this.newPage() }
  wrap(text: string, font: PDFFont, size: number, width: number): string[] {
    const out: string[] = []
    for (const para of clean(text).split('\n')) {
      let line = ''
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const t = line ? line + ' ' + word : word
        if (font.widthOfTextAtSize(t, size) <= width) { line = t; continue }
        if (line) out.push(line)
        if (font.widthOfTextAtSize(word, size) <= width) { line = word; continue }
        let chunk = ''
        for (const ch of word) { if (font.widthOfTextAtSize(chunk + ch, size) > width) { out.push(chunk); chunk = ch } else chunk += ch }
        line = chunk
      }
      out.push(line)
    }
    return out
  }
  text(s: string, o: { size?: number; font?: PDFFont; indent?: number; color?: any; gap?: number } = {}) {
    const size = o.size ?? 10.5, font = o.font ?? this.reg, x = M + (o.indent ?? 0)
    for (const l of this.wrap(s, font, size, PAGE_W - M - x)) {
      this.need(size * LINE)
      this.y -= size * LINE
      if (l) this.page.drawText(l, { x, y: this.y, size, font, color: o.color ?? INK })
    }
    this.y -= o.gap ?? 4
  }
  rule() { this.need(14); this.y -= 8; this.page.drawLine({ start: { x: M, y: this.y }, end: { x: PAGE_W - M, y: this.y }, thickness: 0.6, color: rgb(0.85, 0.83, 0.8) }); this.y -= 8 }
}

function plain(s: string) { return s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)') }

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!validToken(token)) return NextResponse.json({ error: 'This link is not valid.' }, { status: 400 })
  const a = await loadAgreement(token).catch(() => null)
  if (!a) return NextResponse.json({ error: 'We could not find this agreement.' }, { status: 404 })
  if (a.status !== 'signed' || !a.signature) return NextResponse.json({ error: 'This agreement is not signed yet.' }, { status: 409 })

  const s = a.signature, ev = a.evidence || {}, cs = a.countersignature || {}
  const body = a.body_md.replace(/\[\[initials:([a-z0-9_-]+)(?:\|([^\]]+))?\]\]/gi, (_m: string, k: string, label: string) =>
    `**${label || 'Initials'}: ${(s.initials && s.initials[String(k).toLowerCase()]) || ''}**`)

  const doc = await PDFDocument.create()
  doc.setTitle(clean(a.title)); doc.setAuthor('ShiFt'); doc.setSubject(`Signed agreement ${a.id}`); doc.setCreator('Consent Vault')
  const reg = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const ital = await doc.embedFont(StandardFonts.HelveticaOblique)
  const w = new Writer(doc, reg, bold, ital, `${a.title} · Agreement ID ${a.id}`)

  w.page.drawText('ShiFt', { x: M, y: w.y - 14, size: 16, font: bold, color: INK })
  w.page.drawText('Signed copy', { x: PAGE_W - M - bold.widthOfTextAtSize('Signed copy', 10), y: w.y - 12, size: 10, font: bold, color: EMBER })
  w.y -= 26
  w.rule()

  let firstH1 = true
  for (const raw of body.split('\n')) {
    const line = raw.trimEnd()
    if (!line.trim()) { w.y -= 3; continue }
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h) {
      const lvl = h[1].length
      if (lvl === 1 && firstH1) { firstH1 = false; w.text(plain(h[2]), { size: 17, font: bold, gap: 8 }); continue }
      w.y -= 6
      w.need(40)
      w.text(plain(h[2]), { size: lvl <= 2 ? 13 : 11.5, font: bold, gap: 3 })
      continue
    }
    const li = /^\s*([-*]|\d+\.)\s+(.*)$/.exec(line)
    if (li) { w.text((li[1].endsWith('.') ? li[1] : '•') + '  ' + plain(li[2]), { indent: 12 }); continue }
    const isBold = /^\*\*[^*]+\*\*/.test(line.trim()) && plain(line).length < 140 && /^\*\*.*\*\*$/.test(line.trim())
    w.text(plain(line), { font: isBold ? bold : reg })
  }

  // signatures
  w.rule()
  // The drawn block is at most 105 points high: a 60-point signature image and three lines of text.
  w.need(105)
  const colW = (PAGE_W - 2 * M - 24) / 2, top = w.y
  let leftY = top
  if (typeof s.image === 'string' && s.image.startsWith('data:image/')) {
    try {
      const b64 = s.image.split(',')[1] || ''
      const bytes = Buffer.from(b64, 'base64')
      const img = s.image.startsWith('data:image/png') ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
      const scale = Math.min(colW / img.width, 60 / img.height, 1)
      leftY -= img.height * scale
      w.page.drawImage(img, { x: M, y: leftY, width: img.width * scale, height: img.height * scale })
    } catch { leftY -= 20; w.page.drawText(clean(s.signer_name || ''), { x: M, y: leftY, size: 20, font: ital, color: INK }) }
  } else { leftY -= 24; w.page.drawText(clean(s.signer_name || ''), { x: M, y: leftY, size: 20, font: ital, color: INK }) }
  const lines = (arr: string[], x: number, y: number) => { for (const [i, t] of arr.entries()) w.page.drawText(clean(t), { x, y: y - 14 - i * 13, size: i === 0 ? 10.5 : 9.5, font: i === 0 ? bold : reg, color: i === 0 ? INK : MUTED }); return y - 14 - arr.length * 13 }
  const l1 = lines([s.signer_name || '', [s.title, s.business_name].filter(Boolean).join(', '), `Signed ${fmtStamp(a.signed_at)}`], M, leftY)
  const rx = M + colW + 24
  let rightY = top - 32
  w.page.drawText(clean(cs.signer_name || ''), { x: rx, y: rightY, size: 22, font: ital, color: INK })
  const r1 = lines([cs.signer_name || '', [cs.title, cs.company].filter(Boolean).join(', '), `Countersigned ${fmtStamp(a.countersigned_at)}`], rx, rightY)
  w.y = Math.min(l1, r1) - 10

  // certificate
  w.rule()
  w.text('Signature certificate', { size: 13, font: bold, gap: 6 })
  const loc = [ev.city, ev.region, ev.country].filter(Boolean).join(', ')
  const kv: [string, string][] = [
    ['Agreement ID', a.id],
    ['Signer', `${s.signer_name || ''}${a.signer_email ? ` (${a.signer_email})` : ''}`],
    ['Method', `${s.method === 'draw' ? 'Drawn signature' : 'Typed signature'}, electronic consent accepted`],
    ['Opened', fmtStamp(a.viewed_at) || 'Not recorded'],
    ['Signed', fmtStamp(a.signed_at)],
    ['IP address', `${ev.ip || 'Not recorded'}${loc ? ` (${loc})` : ''}`],
    ['Browser', ev.user_agent || 'Not recorded'],
    ['Time zone', ev.tz || 'Not recorded'],
    ...(ev.cv_session_id ? [['Consent Vault session', String(ev.cv_session_id)] as [string, string]] : []),
    ['Agreement text SHA-256', a.body_sha256],
    ['Record SHA-256', a.record_sha256 || ''],
  ]
  for (const [k, v] of kv) { w.text(k, { size: 9, font: bold, color: MUTED, gap: 0 }); w.text(v, { size: 9.5, gap: 5 }) }

  const bytes = await doc.save()
  const name = clean(`Signed agreement - ${a.company || s.business_name || 'ShiFt'}.pdf`).replace(/[\\/:*?"<>|]/g, '')
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${name}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
