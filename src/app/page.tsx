import { asc, eq } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { ThemeToggle } from "@/components/theme-toggle";
import { Reveal } from "@/components/reveal";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import {
  ArrowUpRight, Download, Hand, Handshake,
  Mail, MapPin, Sparkles, Wrench,
} from "lucide-react";

export const dynamic = "force-dynamic";

const nav = [
  ["#about", "About"],
  ["#experience", "Experience"],
  ["#projects", "Projects"],
  ["#skills", "Skills"],
  ["#awards", "Awards"],
  ["#contact", "Contact"],
];

const split = (s: string, sep: string | RegExp) =>
  s.split(sep).map((x) => x.trim()).filter(Boolean);

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.3 1.9 1.3 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}
function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.1 20.5H3.5V9h3.6v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z" />
    </svg>
  );
}

const tints = ["bg-pop-yellow", "bg-pop-pink", "bg-pop-mint", "bg-pop-sky"];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 py-12 md:py-16">
      <Reveal>
        <h2 className="mb-8 text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
      </Reveal>
      {children}
    </section>
  );
}

export default async function Home() {
  const [profile, experiences, projects, awards, skills] = await Promise.all([
    db.query.profile.findFirst({ where: eq(t.profile.id, "main") }),
    db.select().from(t.experience).where(eq(t.experience.published, true)).orderBy(asc(t.experience.order)),
    db.select().from(t.project).where(eq(t.project.published, true)).orderBy(asc(t.project.order)),
    db.select().from(t.award).where(eq(t.award.published, true)).orderBy(asc(t.award.order)),
    db.select().from(t.skillGroup).orderBy(asc(t.skillGroup.order)),
  ]);

  if (!profile) {
    return (
      <main className="grid min-h-screen place-items-center p-8 text-center text-muted">
        No content yet. Run <code className="font-mono">npm run db:seed</code>.
      </main>
    );
  }

  const initials = profile.name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  const allSkills = skills.flatMap((s) => split(s.items, ","));

  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://ichsanfachri.my.id";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: site,
    jobTitle: profile.headline,
    description: profile.summary,
    ...(profile.avatarUrl ? { image: profile.avatarUrl } : {}),
    sameAs: [profile.linkedin, profile.github].filter(Boolean),
    knowsAbout: allSkills.slice(0, 20),
    alumniOf: { "@type": "CollegeOrUniversity", name: "Institut Teknologi Bandung" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so profile text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass-blur mx-auto max-w-5xl rounded-[28px]">
          <div className="flex h-14 items-center gap-2 px-3 sm:px-4">
            <nav className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto text-sm font-semibold md:justify-center md:pl-10">
              {nav.map(([href, label]) => (
                <a key={href} href={href} className="shrink-0 rounded-full px-3 py-1.5 transition hover:bg-accent-soft hover:text-accent">{label}</a>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Hero */}
        <section className="relative flex flex-col-reverse items-start gap-10 py-14 md:flex-row md:items-center md:justify-between md:py-24">
          <div className="hero-in max-w-2xl">
            {profile.location && (
              <p className="chip mb-5 inline-flex items-center gap-1.5 bg-pop-mint text-[#16122b]">
                <MapPin size={13} aria-hidden /> {profile.location}
              </p>
            )}
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              Hi, I&apos;m <Hand aria-hidden className="wiggle ml-1 inline-block align-[-0.1em] text-pop-pink" size={40} strokeWidth={2.5} />
              <br />
              <span className="relative inline-block text-accent">
                {profile.name}
                <span aria-hidden className="absolute -bottom-1 left-0 -z-10 h-3 w-full rounded-full bg-accent-soft" />
              </span>
            </h1>
            <p className="mt-5 text-lg font-semibold sm:text-xl">{profile.headline}</p>
            <p className="mt-4 leading-relaxed text-muted">{profile.summary.split(/(?<=\.)\s/)[0]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <GlassButton asChild material="tinted" size="lg" className="bg-[#1947b1] text-white">
                <a href={`mailto:${profile.email}`}><Mail size={16} /> Get in touch</a>
              </GlassButton>
              {profile.cvUrl && (
                <GlassButton asChild size="lg">
                  <a href={profile.cvUrl} target="_blank"><Download size={16} /> Download CV</a>
                </GlassButton>
              )}
              {profile.github && (
                <GlassButton asChild size="lg" className="w-12 !px-0">
                  <a href={profile.github} target="_blank" aria-label="GitHub"><GithubIcon /></a>
                </GlassButton>
              )}
              {profile.linkedin && (
                <GlassButton asChild size="lg" className="w-12 !px-0">
                  <a href={profile.linkedin} target="_blank" aria-label="LinkedIn"><LinkedinIcon /></a>
                </GlassButton>
              )}
            </div>
          </div>
          <div className="relative mx-auto shrink-0 md:mx-0">
            <div className="float absolute -left-8 -top-8 h-24 w-24 rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffd1e6,#ff6fae)]" />
            <div className="float absolute -bottom-7 -right-7 h-20 w-20 rounded-full bg-[radial-gradient(circle_at_30%_30%,#d4f1ff,#3db8f5)]" style={{ animationDelay: "1s" }} />
            <GlassCard className="!rounded-[40px] p-3">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatarUrl} alt={profile.name} className="relative h-44 w-44 rounded-[30px] object-cover md:h-56 md:w-56" />
              ) : (
                <div className="relative grid h-44 w-44 place-items-center rounded-[30px] bg-[linear-gradient(135deg,#137ce1,#1947b1)] text-6xl font-extrabold text-white md:h-56 md:w-56">
                  {initials}
                </div>
              )}
            </GlassCard>
          </div>
        </section>

        {allSkills.length > 0 && (
          <div className="marquee glass my-4 overflow-hidden rounded-full py-3 text-fg">
            <div className="marquee-track gap-8 font-mono text-sm font-bold uppercase tracking-wider">
              {[...allSkills, ...allSkills].map((s, i) => (
                <span key={i} className="flex items-center gap-8 whitespace-nowrap">{s} <Sparkles size={16} aria-hidden /></span>
              ))}
            </div>
          </div>
        )}

        <Section id="about" title="About">
          <Reveal>
            <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
              <p className="card p-6 leading-relaxed text-muted">{profile.summary}</p>
              {profile.education && (
                <div className="card p-6">
                  <p className="mb-2 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">Education</p>
                  {split(profile.education, "\n").map((l, i) => (
                    <p key={i} className={i === 0 ? "text-lg font-extrabold" : "text-sm opacity-80"}>{l}</p>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </Section>

        <Section id="experience" title="Experience">
          <ol className="relative space-y-6 border-l-2 border-accent/30 pl-6 md:pl-8">
            {experiences.map((e, i) => (
              <Reveal key={e.id} delay={i * 60}>
                <li className="relative">
                  <span className={`absolute -left-[34px] top-6 h-4 w-4 rounded-full border-2 border-white/80 shadow-md md:-left-[42px] ${tints[i % tints.length]}`} />
                  <div className="card card-hover p-5 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold">{e.role}</h3>
                        <p className="text-sm font-semibold text-accent">{e.company}{e.location ? ` · ${e.location}` : ""}</p>
                      </div>
                      <span className={`chip ${tints[i % tints.length]} text-[#16122b]`}>{e.period}</span>
                    </div>
                    <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-accent">
                      {split(e.bullets, "\n").map((b, j) => <li key={j}>{b}</li>)}
                    </ul>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </Section>

        <Section id="projects" title="Projects">
          <div className="grid gap-6 sm:grid-cols-2">
            {projects.map((p, i) => (
              <Reveal key={p.id} delay={(i % 2) * 80} className="h-full">
                <article className="card card-hover group flex h-full flex-col overflow-hidden">
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt={p.title} className="aspect-video w-full border-b border-border object-cover" />
                  ) : (
                    <div className={`grid aspect-video place-items-center text-[#16122b] ${tints[i % tints.length]}`}><Wrench size={44} aria-hidden /></div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-extrabold">{p.title}</h3>
                      {(p.link || p.repo) && (
                        <a href={p.link || p.repo!} target="_blank" aria-label="Open project" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition group-hover:rotate-45">
                          <ArrowUpRight size={16} />
                        </a>
                      )}
                    </div>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {split(p.techStack, ",").map((s) => (
                        <span key={s} className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">{s}</span>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="skills" title="Skills">
          <div className="grid gap-6 md:grid-cols-2">
            {skills.map((s, i) => (
              <Reveal key={s.id} delay={(i % 2) * 80}>
                <div className="card h-full p-5">
                  <h3 className={`chip mb-3 text-[#16122b] ${tints[i % tints.length]}`}>{s.name}</h3>
                  <div className="flex flex-wrap gap-2">
                    {split(s.items, ",").map((x) => (
                      <span key={x} className="rounded-full border border-border bg-surface/50 px-2.5 py-1 text-xs font-medium transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">{x}</span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="awards" title="Awards & Publications">
          <div className="grid gap-4">
            {awards.map((a, i) => (
              <Reveal key={a.id} delay={i * 50}>
                <div className="card card-hover flex flex-col gap-2 p-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <div>
                      <p className="font-extrabold">{a.title}</p>
                      <p className="text-sm text-muted">{a.issuer}{a.note ? ` — ${a.note}` : ""}</p>
                    </div>
                  </div>
                  <p className="chip shrink-0 self-start font-mono md:self-center">{a.date}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="contact" title="Contact">
          <Reveal>
            <div className="relative overflow-hidden rounded-[36px] bg-[linear-gradient(160deg,#1947b1,#0e2484)] p-8 text-white shadow-[0_24px_60px_var(--shadow)] md:p-12">
              <div className="float absolute -right-6 -top-6 h-28 w-28 rounded-full bg-pop-yellow/90" />
              <div className="float absolute -bottom-8 right-24 h-20 w-20 rotate-12 rounded-2xl bg-pop-pink/90" style={{ animationDelay: "1.5s" }} />
              <h3 className="relative flex items-center gap-3 text-3xl font-extrabold md:text-4xl">Let&apos;s work together <Handshake aria-hidden size={34} className="shrink-0" /></h3>
              <p className="relative mt-3 max-w-xl opacity-90">
                Open to GIS / WebGIS Developer, Full-Stack, and Solution Architecture opportunities.
              </p>
              <div className="relative mt-6 flex flex-wrap gap-3">
                <GlassButton asChild material="tinted" className="max-w-full bg-white text-[#16122b]">
                  <a href={`mailto:${profile.email}`}><Mail size={16} /> {profile.email}</a>
                </GlassButton>
                {profile.linkedin && (
                  <GlassButton asChild material="tinted" className="bg-pop-yellow text-[#16122b]">
                    <a href={profile.linkedin} target="_blank"><LinkedinIcon /> LinkedIn</a>
                  </GlassButton>
                )}
              </div>
            </div>
          </Reveal>
        </Section>
      </main>

      <footer className="mt-8 border-t border-border py-8 text-center text-sm font-medium text-muted">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </>
  );
}
