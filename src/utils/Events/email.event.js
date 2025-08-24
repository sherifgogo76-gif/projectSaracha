import EventEmitter from "node:events";
import { sendEmail } from "../Email/send.email.js";
import { emailTemplate } from "../Email/email.template.js";

export const emailEvent = new EventEmitter();

emailEvent.on(
  "sendConfirmEmail",
  async ({ email, subject = "Confirm-Email", otp = "", title = "" } = {}) => {
    const html = await emailTemplate({ otp, title });
    await sendEmail({
      to: [email],
      subject,
      html,
    });
  }
);

emailEvent.on(
  "sendForgotPassword",
  async ({ email, subject = "forgot-Password", otp = "", title = "" } = {}) => {
    const html = await emailTemplate({ otp, title });
    await sendEmail({
      to: [email],
      subject,
      html,
    });
  }
);
