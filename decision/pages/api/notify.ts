import type { NextApiRequest, NextApiResponse } from 'next'

// Import server-only SDKs here (will not be bundled to the browser)
import sgMail from '@sendgrid/mail'
import twilio from 'twilio'

type EmailPayload = {
  to: string
  subject: string
  text: string
  html?: string
}

type SmsPayload = {
  to: string
  body: string
}

type RequestBody = {
  email?: EmailPayload
  sms?: SmsPayload
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { email, sms } = (req.body || {}) as RequestBody

  try {
    // Send Email via SendGrid if configured and requested
    if (email) {
      const sendgridApiKey = process.env.SENDGRID_API_KEY
      if (sendgridApiKey) {
        sgMail.setApiKey(sendgridApiKey)
        await sgMail.send({
          to: email.to,
          from: process.env.SENDGRID_FROM_EMAIL || 'noreply@healthcare-app.com',
          subject: email.subject,
          text: email.text,
          html: email.html || email.text
        })
      }
    }

    // Send SMS via Twilio if configured and requested
    if (sms) {
      const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env
      if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER) {
        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        await client.messages.create({
          body: sms.body,
          from: TWILIO_PHONE_NUMBER,
          to: sms.to
        })
      }
    }

    return res.status(200).json({ ok: true })
  } catch (error: any) {
    // Do not fail the booking flow if notifications fail; just report error
    return res.status(200).json({ ok: false, error: error?.message || 'Notification error' })
  }
}



