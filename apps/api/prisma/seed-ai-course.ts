/** Idempotent: creates/updates the flagship course "AI-Powered Web Development with Freelancing". Run: npx tsx prisma/seed-ai-course.ts
 *  Published but with admissionsOpen=false and no fees/instructor/batches — enable admissions + set fees in Admin → Courses once confirmed. */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const SLUG = "ai-powered-web-development-with-freelancing";

const MODULES: { title: string; description: string; outcomes: string[]; lessons: string[] }[] = [
  { title: "Module 1: AI-Powered Development", description: "Learn how to build software faster and smarter with AI assistants, and how to stay in control of the code you ship.",
    outcomes: ["Use AI coding assistants responsibly in a professional workflow", "Write effective prompts for development tasks", "Debug and review AI-generated code"],
    lessons: ["Introduction to AI-powered web development", "AI coding assistants and tools", "Prompt engineering for development", "AI-assisted coding and debugging", "Professional development workflows"] },
  { title: "Module 2: Frontend Development", description: "Build modern, responsive user interfaces from scratch, from HTML and CSS through JavaScript and React.",
    outcomes: ["Build responsive layouts that work on every screen", "Write interactive JavaScript", "Create modern frontend interfaces with React"],
    lessons: ["HTML5", "CSS3", "JavaScript", "Responsive web design", "Modern UI/UX", "React and modern frontend development"] },
  { title: "Module 3: Backend Development", description: "Understand how servers work and build the logic and APIs that power real applications.",
    outcomes: ["Build server-side applications and APIs", "Protect applications with authentication and authorization"],
    lessons: ["Backend fundamentals", "Server-side programming", "API development", "Authentication and authorization", "Application logic"] },
  { title: "Module 4: Database Development", description: "Design, build and connect databases that store and manage application data reliably.",
    outcomes: ["Design a database with proper relationships", "Connect an application to a database and manage its data"],
    lessons: ["Database fundamentals", "Database design and relationships", "CRUD operations", "Database integration", "Data management"] },
  { title: "Module 5: Real-World Website & Application Development", description: "Apply everything by building complete websites and applications across the course's 10 real-world web development projects.",
    outcomes: ["Build and present a professional portfolio", "Deliver complete websites and web applications"],
    lessons: ["Business websites", "Personal portfolios", "E-commerce stores", "Web applications"] },
  { title: "Module 6: Freelancing & Online Earning", description: "Practical freelancing training: build your Fiverr and Upwork profiles and gigs, find clients on LinkedIn, write proposals, and handle communication, pricing and negotiation. No earnings or clients are guaranteed.",
    outcomes: ["Create professional freelancing profiles", "Research the market and approach potential clients", "Communicate, price and deliver projects professionally"],
    lessons: ["Fiverr profile and gig creation", "Upwork profile optimization", "Upwork proposals and bidding", "LinkedIn professional branding", "LinkedIn client hunting", "Client communication", "Project pricing and negotiation", "Freelancing market research", "Finding and approaching potential clients", "Project delivery and client management"] },
];

async function main() {
  const category = await prisma.category.findFirst({ where: { name: "Web Development" } });
  if (!category) throw new Error("Run the main seed first (Web Development category missing).");
  const data = {
    title: "AI-Powered Web Development with Freelancing",
    subtitle: "Build real websites and web apps with AI-assisted workflows, then learn how to find and serve freelance clients.",
    description: "A practical, project-based 3-month course that takes you through AI-powered development, frontend, backend and database skills, then builds real websites and applications — business sites, portfolios, e-commerce stores and web apps.\n\nThe course also includes dedicated freelancing training: Fiverr and Upwork profiles and proposals, LinkedIn branding and client hunting, pricing, communication and project delivery.\n\nYou will complete 10 real-world web development projects per student, based on current market demand, real client requirements and practical workflows. Freelancing results depend on your own effort and the market; the academy does not guarantee clients or earnings.",
    outcomes: ["Build modern websites and web applications using frontend, backend and database skills", "Use AI coding assistants and prompt engineering in a professional workflow", "Complete 10 real-world, market-oriented web development projects for your portfolio", "Create Fiverr, Upwork and LinkedIn profiles and practise approaching clients", "Price, communicate and deliver client projects professionally"],
    requirements: ["Basic computer skills", "A laptop or computer with an internet connection", "Willingness to practise between classes"],
    audience: "Students, beginners and career-switchers who want to learn web development with AI tools, and anyone who wants practical training to start freelancing.",
    tools: ["Laptop or computer", "Modern web browser", "Code editor", "Internet connection"],
    highlights: ["3 months · 36 classes", "3 classes per week · 2 hours each", "72 learning hours", "10 real-world web development projects", "Fiverr, Upwork & LinkedIn freelancing training", "Physical or live online"],
    faqs: [
      { question: "How long is the course?", answer: "3 months: 36 classes, 3 classes per week, 2 hours each — 72 learning hours in total." },
      { question: "Are the projects practical?", answer: "Yes. You will complete 10 real-world web development projects per student, based on current market demand, real client requirements and practical workflows." },
      { question: "Will I get clients or guaranteed earnings?", answer: "No. We teach you how to build your profiles, find and approach clients and deliver work professionally. Results depend on your own effort and the market." },
      { question: "Can I apply without an account?", answer: "Yes. Use the apply form on this page — no login is needed. We will contact you with batch and fee details." },
      { question: "Is it available physically and online?", answer: "The course supports both physical classes in Chakdara and live online classes. Physical classes cost PKR 25,000 and online classes PKR 30,000. Batches are confirmed when you apply." },
    ],
    onlinePriceCents: 3000000, physicalPriceCents: 2500000, currency: "PKR", isFree: false,
    level: "BEGINNER" as const, mode: "HYBRID" as const, durationWeeks: 12, totalDays: 36, classesPerWeek: 3, classMinutes: 120,
    thumbnailUrl: "/images/cat-code.webp", categoryId: category.id, status: "PUBLISHED" as const, admissionsOpen: false, isProgram: true,
    seoTitle: "AI-Powered Web Development with Freelancing Course in Chakdara & Online | HesoDevix Academy",
    seoDescription: "3-month practical course (Physical PKR 25,000 / Online PKR 30,000): AI-assisted web development (frontend, backend, databases), 10 real-world projects and freelancing training for Fiverr, Upwork and LinkedIn. Physical in Chakdara or live online.",
  };
  const c = await prisma.course.upsert({ where: { slug: SLUG }, update: data, create: { ...data, slug: SLUG } });
  if (await prisma.enrollment.count({ where: { courseId: c.id } })) { console.log("Course has enrollments — curriculum left untouched."); return; }
  await prisma.module.deleteMany({ where: { courseId: c.id } });
  for (const [i, m] of MODULES.entries())
    await prisma.module.create({ data: { courseId: c.id, title: m.title, description: m.description, outcomes: m.outcomes, sortOrder: i, lessons: { create: m.lessons.map((t, j) => ({ title: t, type: "TEXT" as const, sortOrder: j })) } } });
  console.log("Course ready:", c.slug, "status", c.status, "admissionsOpen", c.admissionsOpen);
}
main().finally(() => prisma.$disconnect());
