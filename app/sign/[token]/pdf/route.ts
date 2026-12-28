import { NextResponse, type NextRequest } from 'next/server'
import { loadAgreement } from '@/lib/esign/agreements'
import { validToken } from '@/lib/esign/db'
import { buildSignedPdf, clean } from '@/lib/esign/pdf'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Serves the signed agreement PDF. AgencyOS files this link on the opportunity card. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!validToken(token)) return NextResponse.json({ error: 'This link is not valid.' }, { status: 400 })
  const a = await loadAgreement(token).catch(() => null)
  if (!a) return NextResponse.json({ error: 'We could not find this agreement.' }, { status: 404 })
  if (a.status !== 'signed' || !a.signature) return NextResponse.json({ error: 'This agreement is not signed yet.' }, { status: 409 })

  const bytes = await buildSignedPdf(a)
  const name = clean(`Signed agreement - ${a.company || a.signature.business_name || 'ShiFt'}.pdf`).replace(/[\\/:*?"<>|]/g, '')
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${name}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
