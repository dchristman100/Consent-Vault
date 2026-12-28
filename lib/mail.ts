import nodemailer from 'nodemailer'

/** Public base URL of this app. */
export function appBaseUrl(): string | undefined {
  return (
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL)
  )
}

export function smtpTransport(timeouts: { connectionTimeout?: number; greetingTimeout?: number; socketTimeout?: number } = {}) {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
    auth: { user: process.env.SMTP_USER || process.env.SMTP_FROM_EMAIL, pass: process.env.SMTP_PASSWORD || process.env.SMTP_PASS },
    ...timeouts,
  })
}
