// Notification service for email and SMS
import sgMail from '@sendgrid/mail'
import twilio from 'twilio'

// Initialize SendGrid (you'll need to set SENDGRID_API_KEY in your environment)
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
}

// Initialize Twilio (you'll need to set these in your environment)
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN 
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null

export interface EmailData {
  to: string
  subject: string
  text: string
  html?: string
}

export interface SmsData {
  to: string
  body: string
}

export async function sendEmail({ to, subject, text, html }: EmailData): Promise<void> {
  try {
    // If SendGrid is not configured, just log the email
    if (!process.env.SENDGRID_API_KEY) {
      console.log('📧 Email would be sent:', { to, subject, text })
      return
    }

    const msg = {
      to,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@healthcare-app.com',
      subject,
      text,
      html: html || text
    }

    await sgMail.send(msg)
    console.log('📧 Email sent successfully to:', to)
  } catch (error) {
    console.error('❌ Email send failed:', error)
    throw error
  }
}

export async function sendSms({ to, body }: SmsData): Promise<void> {
  try {
    // If Twilio is not configured, just log the SMS
    if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
      console.log('📱 SMS would be sent:', { to, body })
      return
    }

    const message = await twilioClient.messages.create({
      body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    })

    console.log('📱 SMS sent successfully to:', to, 'Message SID:', message.sid)
  } catch (error) {
    console.error('❌ SMS send failed:', error)
    throw error
  }
}

// WhatsApp notification (using Twilio WhatsApp API)
export async function sendWhatsApp({ to, body }: SmsData): Promise<void> {
  try {
    if (!twilioClient || !process.env.TWILIO_WHATSAPP_NUMBER) {
      console.log('💬 WhatsApp message would be sent:', { to, body })
      return
    }

    const message = await twilioClient.messages.create({
      body,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${to}`
    })

    console.log('💬 WhatsApp message sent successfully to:', to, 'Message SID:', message.sid)
  } catch (error) {
    console.error('❌ WhatsApp send failed:', error)
    throw error
  }
}

// Hospital notification (could be email to hospital admin)
export async function notifyHospital({ doctorName, hospitalEmail, patientName, appointmentDate, appointmentTime, reason }: {
  doctorName: string
  hospitalEmail: string
  patientName: string
  appointmentDate: string
  appointmentTime: string
  reason: string
}): Promise<void> {
  try {
    const subject = `New Appointment Booking - ${doctorName}`
    const text = `
New appointment has been booked:

Doctor: ${doctorName}
Patient: ${patientName}
Date: ${appointmentDate}
Time: ${appointmentTime}
Reason: ${reason}

Please ensure the appointment is confirmed in your system.
    `.trim()

    await sendEmail({
      to: hospitalEmail,
      subject,
      text
    })

    console.log('🏥 Hospital notification sent to:', hospitalEmail)
  } catch (error) {
    console.error('❌ Hospital notification failed:', error)
    throw error
  }
}
