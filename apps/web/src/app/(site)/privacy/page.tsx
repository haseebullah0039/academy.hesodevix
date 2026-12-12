import type { Metadata } from "next";
import { PageHero, Prose } from "@/components/PageHero";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  return (<><PageHero eyebrow="Legal" title="Privacy Policy" /><Prose>
    <p>HesoDevix Academy, operated by HesoDevix Studio, respects your privacy. This policy explains what we collect and why. Contact: contact@hesodevixstudio.com.</p>
    <h2>Information we collect</h2><ul><li>Account details: name, email, phone, education, city and learning preference.</li><li>Learning data: enrollments, progress, attendance, assignment submissions, quiz results and certificates.</li><li>Payment records: amount, method, reference and proof you upload.</li><li>Messages you send to instructors and support.</li><li>Technical data such as IP address for security and audit logs.</li></ul>
    <h2>How we use it</h2><p>To provide courses and live classes, verify payments, issue certificates, communicate with you, and keep the platform secure. We do not sell your personal information.</p>
    <h2>Who can see it</h2><p>Your data is visible to you and to authorised academy staff and your instructors where needed. Certificate verification pages show only the certificate holder&apos;s name, course and issue date.</p>
    <h2>Retention and your rights</h2><p>You can request a copy, correction or deletion of your data by emailing contact@hesodevixstudio.com. Some records (e.g. payments and certificates) may be retained as required for accounting and verification.</p>
    <h2>Security</h2><p>Passwords are stored hashed, sessions use secure cookies, and course content is only served to authorised enrolled students.</p>
    <p><em>This policy is a draft template and should be reviewed by the academy before launch.</em></p></Prose></>);
}
