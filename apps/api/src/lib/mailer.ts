import nodemailer from "nodemailer";
import { config } from "../config";

const transporter = config.SMTP_HOST
  ? nodemailer.createTransport({
      host: config.SMTP_HOST, port: config.SMTP_PORT, secure: config.SMTP_PORT === 465,
      auth: config.SMTP_USER ? { user: config.SMTP_USER, pass: config.SMTP_PASS } : undefined,
    })
  : null;

/** Sends via SMTP when configured; otherwise logs (development only). Returns whether it was really sent. */
export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  if (!transporter) {
    console.warn(`[mail:not-configured] to=${to} subject=${subject}`);
    return false;
  }
  try {
    await transporter.sendMail({ from: config.MAIL_FROM, to, subject: `${subject} — HesoDevix Academy`, html });
    return true;
  } catch (e) {
    console.error("[mail:failed]", (e as Error).message); // never fail a request because SMTP is down
    return false;
  }
}
