/** Static, factual academy copy. No statistics, prices, reviews or student numbers appear here. */
export const CATEGORY_GROUPS = [
  { title: "Design & Creative", items: ["Graphic Designing", "UI/UX Designing", "Video Editing", "Motion Graphics"] },
  { title: "Web & Software", items: ["Web Development", "Frontend Development", "Backend Development", "Full-Stack Development", "WordPress Development", "Software Development", "Desktop Application Development", "Mobile Application Development", "Game Development", "Python Programming"] },
  { title: "Marketing & Growth", items: ["Digital Marketing", "SEO", "On-Page SEO", "Off-Page SEO", "Technical SEO", "Social Media Marketing", "YouTube Automation", "Facebook Automation", "Freelancing"] },
  { title: "Computer Essentials", items: ["Basic Computer", "CIT", "Office Automation", "Microsoft Office"] },
] as const;

export const DEFAULT_FAQS = [
  { question: "Who runs HesoDevix Academy?", answer: "HesoDevix Academy is run by HesoDevix Studio, a software house based in Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan. Classes run both in person at our Chakdara campus and live online. The founder and lead instructor is Haseebullah." },
  { question: "Can I learn online, in person, or both?", answer: "Both. Many courses are offered online with live classes and recorded lectures, and in physical batches. Each course page shows which modes are available." },
  { question: "How do I enroll?", answer: "Submit the admission application — no account is needed. Our team contacts you with batch details and next steps. After admission you receive access details for the student portal." },
  { question: "How can I pay?", answer: "Available payment methods and their instructions are shown at checkout once you apply for a paid course. Payments are verified manually by the academy team." },
  { question: "Will I get a certificate?", answer: "Yes. When you meet the course completion requirements you can generate a PDF certificate with a unique ID that anyone can verify on this website." },
  { question: "What if I need help?", answer: "Message your instructor or the support team from your dashboard, or email contact@hesodevixstudio.com." },
];

export const METHOD = [
  { t: "Learn the concept", d: "Short, focused video lectures and notes explain each idea clearly." },
  { t: "Build real things", d: "Assignments are practical mini-projects, not memorisation drills." },
  { t: "Get direct feedback", d: "Your instructor reviews your work and answers questions in the live classroom or chat." },
  { t: "Prove your skill", d: "Complete the course to earn a verifiable certificate and a portfolio of work." },
];


export const ADMISSION_STEPS = [
  ["Apply online", "Fill in the short admission form with your name, phone or WhatsApp number and the course you want. No account or login is needed to apply."],
  ["We contact you", "The academy team calls or messages you with batch days, class timings, course fees and answers to your questions about physical or online classes."],
  ["Confirm your admission", "Choose your batch, confirm your seat and, for paid courses, complete the fee payment. Every payment is verified manually by the academy."],
  ["Receive your access details", "Admitted students receive their student portal login and batch details directly from the academy."],
  ["Start learning", "Attend classes at our Chakdara academy or join live online, then use the student portal for lectures, materials, assignments and your certificate."],
] as const;

export const BENEFITS = [
  "Live classes with video, audio and screen sharing",
  "Recorded lectures you can rewatch any time",
  "Downloadable study materials",
  "Assignments with instructor feedback",
  "Private chat with your instructor",
  "Progress and attendance tracking",
  "Verifiable PDF certificate on completion",
  "Online or in-person learning",
];

export const WHY = [
  ["Taught by a working developer", "Your instructor, Haseebullah, builds websites, apps and business software for real clients at HesoDevix Studio. You learn the tools, workflow and standards used on live projects — not outdated textbook theory."],
  ["Project-based learning", "Every module ends with something you build. By the end of a course you have practical web development, design or marketing projects to add to your portfolio and CV."],
  ["Physical and online classes", "Study in person at our academy in Chakdara, Lower Dir, or join the same course in a live online classroom. Both formats have fixed batch timings and direct access to your instructor."],
  ["Direct instructor access", "Ask questions in class or message your instructor directly. Small batches mean real feedback on your work, not a recorded video and silence."],
  ["Beginner-friendly, career-focused", "Courses start from the basics and move step by step, covering web development, graphic design, video editing, digital marketing and SEO skills that employers and freelance clients look for."],
  ["Certificate you can verify", "Complete a course and receive a certificate with a unique ID and QR code. Employers and clients can confirm it is genuine on our public verification page."],
] as const;

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
