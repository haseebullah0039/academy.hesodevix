import { Briefcase, Code2, Linkedin, ShieldAlert, Store, UserSearch } from "lucide-react";

export const FLAGSHIP_SLUG = "ai-powered-web-development-with-freelancing";

/** Extra landing-page content for the flagship course. Uses only the course brief — no fees, dates, names or statistics. */
export function FlagshipExtras() {
  const platforms = [
    { icon: Store, t: "Fiverr", pts: ["Profile setup", "Gig creation"] },
    { icon: Briefcase, t: "Upwork", pts: ["Profile optimization", "Proposals and bidding"] },
    { icon: Linkedin, t: "LinkedIn", pts: ["Professional branding", "Client hunting"] },
  ];
  return (
    <div className="space-y-14">
      <section aria-labelledby="split-heading">
        <p className="eyebrow">Project-based learning</p>
        <h2 id="split-heading" className="display mt-3 text-2xl sm:text-4xl">10 real-world projects <em className="font-normal text-brand-purple">for every student.</em></h2>
        <div className="mt-6 grid gap-5 md:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-3xl bg-brand-ink p-7 text-white"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-brand-orange"><Code2 size={22} /></span>
            <p className="mt-5 font-display text-6xl text-brand-orange">10</p><h3 className="mt-1 text-xl font-bold">Real-world web development projects</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">Completed by each student during the course.</p></div>
          <div className="rounded-3xl border border-brand-violet/10 bg-white p-7"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><UserSearch size={22} /></span>
            <h3 className="mt-5 text-xl font-bold">Market-oriented and practical</h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-violet/70">Projects are based on current industry demand, real client requirements and practical workflows — business and portfolio websites, e-commerce stores and web applications — so you build skills you can use in the professional market.</p></div>
        </div>
      </section>
      <section aria-labelledby="free-heading">
        <p className="eyebrow">Freelancing training</p>
        <h2 id="free-heading" className="display mt-3 text-2xl sm:text-4xl">Fiverr, Upwork and LinkedIn — <em className="font-normal text-brand-purple">learn each platform.</em></h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">{platforms.map((p) => (
          <div key={p.t} className="rounded-3xl border border-brand-violet/10 bg-white p-6"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple/10 text-brand-purple"><p.icon size={22} /></span>
            <h3 className="mt-4 text-lg font-bold">{p.t}</h3><ul className="mt-2 space-y-1 text-sm text-brand-violet/70">{p.pts.map((x) => <li key={x}>• {x}</li>)}</ul></div>))}</div>
        <p className="mt-5 text-sm leading-relaxed text-brand-violet/70">You will also practise client communication, project pricing and negotiation, freelancing market research, finding and approaching potential clients, and project delivery and client management.</p>
        <p className="mt-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><ShieldAlert size={18} className="mt-0.5 shrink-0" />HesoDevix Academy teaches you how to find and serve clients. We do not guarantee paid clients, jobs or earnings — results depend on your effort and the market.</p>
      </section>
    </div>
  );
}
