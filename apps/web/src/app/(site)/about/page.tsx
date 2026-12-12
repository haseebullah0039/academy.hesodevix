import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Prose } from "@/components/PageHero";
import { BRAND } from "@/lib/brand";
export const metadata: Metadata = { title: "About the Academy", description: "HesoDevix Academy is the learning arm of HesoDevix Studio, teaching practical digital skills online and in person.", alternates: { canonical: "/about" } };
export default function About() {
  return (<><PageHero eyebrow="About" title="Practical digital skills, from a working software house.">HesoDevix Academy is run by HesoDevix Studio.</PageHero>
    <Prose>
      <h2>Our story</h2>
      <p>HesoDevix Studio is a software house based in Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan, that builds web apps, mobile apps, branding and business software. HesoDevix Academy exists so that the skills we use every day can be taught properly — with real projects, direct feedback and a clear path to getting started.</p>
      <h2>What we teach</h2>
      <p>Web and software development, UI/UX and graphic design, video editing and motion graphics, digital marketing and SEO, freelancing, and computer essentials such as Microsoft Office.</p>
      <h2>How we teach</h2>
      <ul><li>Online courses with live classes and recorded lectures</li><li>Physical batches with fixed schedules</li><li>Assignments and quizzes with instructor feedback</li><li>Verifiable certificates on completion</li></ul>
      <h2>Led by</h2>
      <p>Founder and lead instructor <Link href="/instructor">Haseebullah</Link>. The academy is an initiative of <a href={BRAND.companyUrl} target="_blank" rel="noopener noreferrer">HesoDevix Studio</a>.</p>
    </Prose></>);
}
