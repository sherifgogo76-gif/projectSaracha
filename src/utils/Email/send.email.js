import nodemailer from "nodemailer";

export async function sendEmail({
  from = process.env.APP_EMAIL,
  to = [],
  cc = [],
  bcc = [],
  subject = "",
  text = "",
  html = "",
  attachments = [],
} = {}) {
  // send email > nodeMailer
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.APP_EMAIL,
      pass: process.env.APP_PASSWORD,
    },
  });

  (async () => {
    const info = await transporter.sendMail({
      from: `"Saraha Route 😉😎" <${from}>`,
      to,
      cc,
      bcc,
      subject,
      text,
      html,

      attachments,
    });

    console.log("Message sent:", info.messageId);
  })();
}
