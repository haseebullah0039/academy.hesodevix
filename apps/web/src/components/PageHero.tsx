export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (<section className="relative overflow-hidden bg-brand-violet pb-16 pt-32 text-white sm:pb-20 sm:pt-36"><div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-purple/40 blur-[100px]" />
    <div className="container-x relative"><p className="eyebrow !text-brand-orange">{eyebrow}</p><h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>{children && <p className="mt-4 max-w-2xl text-lg text-white/70">{children}</p>}</div></section>);
}
export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="container-x max-w-3xl py-14 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_p]:mt-4 [&_p]:leading-relaxed [&_p]:text-brand-violet/75 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ul]:text-brand-violet/75 [&_a]:text-brand-purple [&_a]:underline">{children}</div>;
}
