import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

export const enviarCorreo = async ({ destinatario, asunto, mensaje }) => {
  return await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: destinatario,
    subject: asunto,
    text: mensaje,
    html: `<div style="font-family: Arial, sans-serif; color: #202A32;">
      <h2 style="color: #7CFF6B;">GamePulse AI</h2>
      <p>${mensaje}</p>
    </div>`
  })
}
