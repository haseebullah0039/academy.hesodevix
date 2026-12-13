export type Topic = { title: string; blurb: string };
export type TopicGroup = { key: string; label: string; intro: string; img: string; alt: string; topics: Topic[] };

/** Course topics taught at the academy (from the real category list). Fees and start dates are never shown here: they appear on published courses and batches. */
export const TOPIC_GROUPS: TopicGroup[] = [
  { key: "web", label: "Web & Software Development", img: "/images/cat-code.webp", alt: "Laptop showing code on a clean desk",
    intro: "Learn to build websites, web applications and apps the way professional developers do — with real projects from the first week.",
    topics: [
      { title: "Web Development", blurb: "HTML, CSS and JavaScript fundamentals through to complete, responsive websites." },
      { title: "Frontend Development", blurb: "Build fast, accessible user interfaces with modern JavaScript tooling." },
      { title: "Backend Development", blurb: "Servers, APIs and databases that power real applications." },
      { title: "Full-Stack Development", blurb: "Front end, back end and database together — ship complete web applications." },
      { title: "WordPress Development", blurb: "Create and customise professional business websites efficiently." },
      { title: "Software Development", blurb: "Programming foundations, problem solving and building working software." },
      { title: "Mobile App Development", blurb: "Design and build apps for phones using modern cross-platform tools." },
      { title: "Desktop Application Development", blurb: "Build installable desktop software for Windows and beyond." },
      { title: "Game Development", blurb: "Learn the basics of making playable games from idea to prototype." },
    ] },
  { key: "design", label: "Design & Creative", img: "/images/cat-design.webp", alt: "Colour swatches and interface sketches on a designer's desk",
    intro: "Turn ideas into polished visuals, interfaces and videos using industry-standard workflows.",
    topics: [
      { title: "Graphic Designing", blurb: "Logos, social posts and branding — design principles and professional software workflow." },
      { title: "UI/UX Designing", blurb: "Research, wireframe and design clean interfaces that people enjoy using." },
      { title: "Video Editing", blurb: "Cut, colour and finish videos for YouTube, ads and client projects." },
      { title: "Motion Graphics", blurb: "Bring titles, logos and explainers to life with animation." },
    ] },
  { key: "marketing", label: "Marketing & Growth", img: "/images/cat-marketing.webp", alt: "Laptop displaying an analytics dashboard",
    intro: "Get found online, grow audiences and win clients — skills for businesses and freelancers alike.",
    topics: [
      { title: "Digital Marketing", blurb: "Plan and run online campaigns that bring real customers to a business." },
      { title: "SEO", blurb: "The complete foundation for ranking websites on search engines." },
      { title: "On-Page SEO", blurb: "Optimise content, titles, structure and internal links for search." },
      { title: "Off-Page SEO", blurb: "Build authority and visibility beyond your own website." },
      { title: "Technical SEO", blurb: "Speed, crawling, indexing and site health that search engines reward." },
      { title: "Social Media Marketing", blurb: "Grow audiences and run content and ad campaigns across social platforms." },
      { title: "YouTube Automation", blurb: "Build and manage a YouTube channel with a repeatable workflow." },
      { title: "Facebook Automation", blurb: "Streamline page management and content workflows on Facebook." },
      { title: "Freelancing", blurb: "Set up your profile, find clients and deliver projects as a freelancer." },
    ] },
  { key: "essentials", label: "Computer Essentials", img: "/images/cat-essentials.webp", alt: "A student typing on a laptop",
    intro: "Start with confident everyday computer skills for study, office work and business.",
    topics: [
      { title: "Basic Computer", blurb: "Files, typing, internet and email — everyday computer use made easy." },
      { title: "CIT", blurb: "Certificate-level IT fundamentals for study and entry-level work." },
      { title: "Microsoft Office", blurb: "Word, Excel and PowerPoint for study, office work and business." },
      { title: "Office Automation", blurb: "Work faster with office tools, documents and everyday automation." },
    ] },
];
export const TOPIC_COUNT = TOPIC_GROUPS.reduce((n, g) => n + g.topics.length, 0);
