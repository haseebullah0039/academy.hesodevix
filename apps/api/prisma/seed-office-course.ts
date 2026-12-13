/** Idempotent: creates/updates "Office Automation & Digital Productivity". Run: npm run db:seed:office-course
 *  Fees: Physical PKR 15,000 / Online PKR 20,000. No instructor, batches or dates are invented — add them in Admin. */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const SLUG = "office-automation-digital-productivity";

const MODULES: { title: string; description: string; outcomes: string[]; lessons: string[] }[] = [
  { title: "Module 1: Computer Fundamentals", description: "Get comfortable with computers, files and the internet — the base for every other office skill.",
    outcomes: ["Use a computer and operating system confidently", "Organize files and folders", "Browse safely and store files in the cloud"],
    lessons: ["Computer basics", "Operating system fundamentals", "File and folder management", "Internet and browser skills", "Google Drive and OneDrive"] },
  { title: "Module 2: Microsoft Word", description: "Create professional documents, from CVs to reports.",
    outcomes: ["Format professional documents", "Create a CV and resume", "Export documents to PDF"],
    lessons: ["Document creation and formatting", "Professional CV and resume", "Letters and reports", "Tables and templates", "PDF export"] },
  { title: "Module 3: Microsoft Excel", description: "Work with data: formulas, sorting, charts and practical office reports.",
    outcomes: ["Enter and format data correctly", "Use essential formulas and functions", "Build charts and basic dashboards"],
    lessons: ["Data entry and formatting", "Formulas and functions", "Sorting and filtering", "Charts and basic dashboards", "Practical office reports"] },
  { title: "Module 4: Microsoft PowerPoint", description: "Design and deliver clear, professional presentations.",
    outcomes: ["Create well-designed slides", "Use animations and transitions effectively", "Deliver a presentation professionally"],
    lessons: ["Presentation creation", "Slide design", "Animations and transitions", "Professional presentation delivery"] },
  { title: "Module 5: Email and Online Communication", description: "Communicate professionally by email and run online meetings.",
    outcomes: ["Write and organize professional emails", "Host and join online meetings"],
    lessons: ["Gmail", "Google Workspace", "Professional email writing", "Email attachments and organization", "Zoom meetings", "Google Meet", "Online meeting management"] },
  { title: "Module 6: AI and Modern Office Technologies", description: "Use AI tools to work faster and automate routine office tasks.",
    outcomes: ["Use AI assistants for everyday office work", "Create documents and presentations with AI help", "Set up basic workflow automation"],
    lessons: ["ChatGPT for office productivity", "Microsoft Copilot fundamentals", "AI-assisted document creation", "AI-assisted presentation creation", "AI productivity tools", "Basic workflow automation"] },
  { title: "Module 7: Digital Skills and Freelancing Introduction", description: "Design with Canva, create content and take your first steps towards freelancing. No clients or earnings are guaranteed.",
    outcomes: ["Create simple designs and content", "Understand how Fiverr and Upwork work", "Handle clients and digital communication professionally"],
    lessons: ["Canva fundamentals", "Social media basics", "Content creation", "Introduction to Fiverr", "Introduction to Upwork", "Digital communication and client handling"] },
];

async function main() {
  const category = await prisma.category.findFirst({ where: { name: { in: ["Essential Computers", "Office Automation"] } }, orderBy: { name: "asc" } });
  if (!category) throw new Error("Run the main seed first (Office Automation category missing).");
  const data = {
    title: "Office Automation & Digital Productivity",
    subtitle: "Master Word, Excel, PowerPoint, email, AI tools and Canva in one practical month.",
    description: "A practical, hands-on one-month course that gives you the digital skills used in almost every workplace: computer fundamentals, Microsoft Word, Excel and PowerPoint, Google Workspace, professional email and online meetings, AI tools for office productivity, and an introduction to Canva, content creation and freelancing.\n\nClasses run six days a week for one hour a day (approximately 24–26 classes, depending on the monthly schedule). Every module is taught through hands-on exercises, so you finish able to prepare documents, spreadsheets and presentations on your own.\n\nThe freelancing introduction covers how Fiverr and Upwork work; the academy does not guarantee clients, jobs or earnings.",
    outcomes: ["Use a computer, files and the internet confidently", "Create professional documents, a CV and reports in Word", "Work with data, formulas, charts and reports in Excel", "Design and deliver professional presentations in PowerPoint", "Communicate by professional email and run online meetings", "Use ChatGPT, Copilot and other AI tools to work faster", "Create designs with Canva and understand the basics of freelancing"],
    requirements: ["No prior computer experience needed", "Willingness to practise during class"],
    audience: "Students, job seekers, office workers, business owners and anyone who wants practical computer and office skills. Beginners are welcome.",
    tools: ["Windows and file management", "Internet and browsing", "Microsoft Word, Excel and PowerPoint", "Google Workspace", "Gmail", "Google Drive and OneDrive", "Zoom and Google Meet", "ChatGPT and Microsoft Copilot", "Canva"],
    highlights: ["1 month", "6 classes per week · 1 hour each", "Approx. 24–26 classes", "Practical hands-on training", "Beginner friendly", "Physical or live online"],
    faqs: [
      { question: "How long is the course and how often are classes?", answer: "One month, six days a week, one hour per day — approximately 24–26 classes depending on the monthly schedule." },
      { question: "What is the course fee?", answer: "Physical classes: PKR 15,000. Online classes: PKR 20,000." },
      { question: "Do I need computer experience?", answer: "No. The course starts from computer fundamentals, so beginners are welcome." },
      { question: "Will I learn AI tools?", answer: "Yes. Module 6 covers ChatGPT, Microsoft Copilot, AI-assisted documents and presentations, and basic workflow automation." },
      { question: "Do you guarantee freelancing work?", answer: "No. The course introduces Fiverr, Upwork and client handling, but clients and earnings are not guaranteed." },
      { question: "Can I apply without an account?", answer: "Yes. Use the apply form on this page — no login needed. We will contact you with batch details." },
    ],
    level: "BEGINNER" as const, mode: "HYBRID" as const, durationWeeks: 4, totalDays: 24, classesPerWeek: 6, classMinutes: 60,
    onlinePriceCents: 2000000, physicalPriceCents: 1500000, currency: "PKR", isFree: false,
    thumbnailUrl: "/images/cat-essentials.webp", categoryId: category.id, status: "PUBLISHED" as const, admissionsOpen: true, isProgram: true,
    seoTitle: "Office Automation & Digital Productivity Course in Chakdara & Online | HesoDevix Academy",
    seoDescription: "1-month practical course: Word, Excel, PowerPoint, email, Zoom, AI tools like ChatGPT and Copilot, Canva and freelancing basics. Physical PKR 15,000 / Online PKR 20,000.",
  };
  const c = await prisma.course.upsert({ where: { slug: SLUG }, update: data, create: { ...data, slug: SLUG } });
  if (await prisma.enrollment.count({ where: { courseId: c.id } })) { console.log("Course has enrollments — curriculum left untouched."); return; }
  await prisma.module.deleteMany({ where: { courseId: c.id } });
  for (const [i, m] of MODULES.entries())
    await prisma.module.create({ data: { courseId: c.id, title: m.title, description: m.description, outcomes: m.outcomes, sortOrder: i, lessons: { create: m.lessons.map((t, j) => ({ title: t, type: "TEXT" as const, sortOrder: j })) } } });
  console.log("Course ready:", c.slug, c.id);
}
main().finally(() => prisma.$disconnect());
