import type { NextRequest } from 'next/server'
import { readDetails } from '@/lib/esign/deal-desk'
import { handle, json } from '@/lib/esign/deal-desk-door'
import { QA_V112_TITLE } from '@/lib/esign/templates/qa-v1-12'

export const dynamic = 'force-dynamic'

/** The text as it would be, for David to read first. Saves nothing and makes no signing link. */
export const POST = (request: NextRequest) => handle(request, async () => {
  const d = readDetails(await request.json().catch(() => null), true)
  return d.error !== undefined ? json({ error: d.error }, 400) : json({ title: QA_V112_TITLE, body_md: d.body })
})
