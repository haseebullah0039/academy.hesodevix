/** Idempotent seed: safe to re-run. Creates only structural data — no fake students, reviews, prices or statistics. */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const MAIN_CATEGORIES = ["Web Development", "Digital Marketing", "Graphic Designing", "Essential Computers"];
const OTHER_CATEGORIES = ["Graphic Designing", "UI/UX Designing", "Video Editing", "Motion Graphics", "Web Development", "Frontend Development",
  "Backend Development", "Full-Stack Development", "WordPress Development", "Software Development", "Desktop Application Development",
  "Mobile Application Development", "Game Development", "Python Programming", "Digital Marketing", "SEO", "On-Page SEO", "Off-Page SEO",
  "Technical SEO", "Social Media Marketing", "YouTube Automation", "Facebook Automation", "Freelancing", "Basic Computer", "CIT",
  "Office Automation", "Microsoft Office"].filter((n) => !MAIN_CATEGORIES.includes(n));
const CATEGORIES = [...MAIN_CATEGORIES, ...OTHER_CATEGORIES];

const GALLERY_CATEGORIES = ["Academy Events", "Workshops & Seminars", "Classroom Activities", "Student Projects", "Graduation Ceremonies", "Training Sessions", "Videos"];

async function main() {
  // Category names only — no gallery items are created; admins upload real media.
  for (const [i, name] of GALLERY_CATEGORIES.entries())
    await prisma.galleryCategory.upsert({ where: { slug: slugify(name) }, update: {}, create: { name, slug: slugify(name), sortOrder: i } });
  for (const [i, name] of CATEGORIES.entries())
    await prisma.category.upsert({ where: { slug: slugify(name) }, update: { sortOrder: i }, create: { name, slug: slugify(name), sortOrder: i } });

  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase(), pw = process.env.SEED_ADMIN_PASSWORD;
  if (email && pw) {
    if (pw.length < 10) throw new Error("SEED_ADMIN_PASSWORD must be at least 10 characters");
    const admin = await prisma.user.upsert({ where: { email }, update: {}, create: { email, fullName: "Haseebullah", role: "SUPER_ADMIN",
      status: "ACTIVE", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(pw, 12) } });
    // Current (and only) instructor profile — additional instructors are added later through the admin panel
    await prisma.instructorProfile.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id, slug: "haseebullah",
      designation: "Founder, CEO & Lead Instructor — HesoDevix Academy",
      bio: "Haseebullah is a software developer and the founder of HesoDevix Studio, a remote software house based in Pakistan. He works across web, mobile and desktop software, digital marketing and graphic design.",
      expertise: ["Software Development", "Web Development", "Digital Marketing", "SEO", "Graphic Designing", "Video Editing"],
      portfolioUrl: "https://haseebullah.pro" } });
    console.log(`Super Admin ready: ${email}`);
  } else console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — skipped Super Admin creation");

  const settings: Record<string, unknown> = {
    "academy.name": "HesoDevix Academy", "academy.tagline": "Digital skills, taught the practical way.",
    "academy.contactEmail": "contact@hesodevixstudio.com", "affiliate.enabled": false, "affiliate.commissionBps": 0 };
  for (const [key, value] of Object.entries(settings))
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value: value as any } });

  // Payment methods exist as inactive slots; the admin enters real account details in the panel
  for (const [i, [code, label]] of ([["easypaisa", "Easypaisa"], ["jazzcash", "JazzCash"], ["bank", "Bank Transfer"], ["cash", "Cash at Academy"]] as const).entries())
    await prisma.paymentMethod.upsert({ where: { code }, update: {}, create: { code, label, instructions: "Configure payment instructions in Admin → Payments.", isActive: false, sortOrder: i } });

  if (!(await prisma.certificateTemplate.findFirst()))
    await prisma.certificateTemplate.create({ data: { name: "Default", isDefault: true, bodyText: "has successfully completed the course {{course}} at HesoDevix Academy on {{date}}." } });
}
main().finally(() => prisma.$disconnect());
