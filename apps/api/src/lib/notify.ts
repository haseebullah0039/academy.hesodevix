import { prisma } from "../db";
import { sendMail } from "./mailer";

export async function notify(userId: string, title: string, body: string, link?: string, email = false) {
  const n = await prisma.notification.create({ data: { userId, title, body, link } });
  if (email) {
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
    if (u) await sendMail(u.email, title, `<p>${body.replace(/</g, "&lt;")}</p>`);
  }
  return n;
}
