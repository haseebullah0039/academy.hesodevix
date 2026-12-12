import type { Metadata } from "next";
import { PageHero, Prose } from "@/components/PageHero";
export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };
export default function Terms() {
  return (<><PageHero eyebrow="Legal" title="Terms and Conditions" /><Prose>
    <p>By creating an account at HesoDevix Academy (operated by HesoDevix Studio) you agree to these terms.</p>
    <h2>Accounts</h2><p>Provide accurate information and keep your password private. Accounts are personal and must not be shared.</p>
    <h2>Course content</h2><p>Lectures, materials and live classes are for enrolled students only. You may not copy, record, redistribute or resell them.</p>
    <h2>Enrollment and payments</h2><p>Paid courses are activated after the academy verifies your payment. Refund requests are reviewed by the academy; refund eligibility is decided by the academy and shown on your payment record.</p>
    <h2>Conduct</h2><p>Be respectful in live classes and chat. The academy may suspend accounts that abuse the platform or other users.</p>
    <h2>Certificates</h2><p>Certificates are issued when course completion requirements are met and can be revoked in cases of misconduct.</p>
    <h2>Contact</h2><p>contact@hesodevixstudio.com</p>
    <p><em>These terms are a draft template and should be reviewed by the academy before launch.</em></p></Prose></>);
}
