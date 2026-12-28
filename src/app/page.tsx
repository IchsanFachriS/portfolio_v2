import { Suspense } from "react";
import Link from "next/link";
import { GoogleAnalytics } from "@next/third-parties/google";
import { asc, eq } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { ThemeToggle } from "@/components/theme-toggle";
import { Reveal } from "@/components/reveal";
import { Contours } from "@/components/contours";
import { GithubActivity } from "@/components/github-activity";
import { githubUsername } from "@/lib/github";
import { CopyEmail } from "@/components/copy-email";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";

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

// Links typed in the admin without a scheme would otherwise resolve as relative paths.
const absoluteUrl = (url: string | null) =>
  !url || /^https?:\/\//i.test(url) ? url : `https://${url}`;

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

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 py-16 md:py-24">
      <Reveal>
        <h2 className="display mb-10 text-4xl sm:text-5xl md:mb-14 md:text-[56px]">{title}</h2>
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

  const featured = projects.filter((p) => p.featured);
  // Newest year first, projects without a year last.
  const byYear = new Map<string, typeof projects>();
  for (const p of projects.filter((p) => !p.featured)) {
    const year = p.year || "Other";
    byYear.set(year, [...(byYear.get(year) ?? []), p]);
  }
  const moreProjects = [...byYear].sort(([a], [b]) => (a === "Other" ? 1 : b === "Other" ? -1 : b.localeCompare(a)));

  const allSkills = skills.flatMap((s) => split(s.items, ","));

  const github = githubUsername(profile.github);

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
      <header className="sticky top-0 z-40 border-b border-border bg-bg">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <nav aria-label="Sections" className="no-scrollbar -ml-3 flex min-w-0 flex-1 overflow-x-auto text-sm text-muted">
            {nav.map(([href, label]) => (
              <a key={href} href={href} className="shrink-0 px-3 py-2.5 transition-colors hover:text-fg">{label}</a>
            ))}
          </nav>
          {profile.github && (
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hidden h-10 w-10 place-items-center transition-opacity hover:opacity-70 sm:grid"><GithubIcon /></a>
          )}
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hidden h-10 w-10 place-items-center transition-opacity hover:opacity-70 sm:grid"><LinkedinIcon /></a>
          )}
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="flex flex-col items-center py-16 text-center md:py-24">
          <svg viewBox="0 0 800 190" className="outline-word w-full max-w-4xl" aria-hidden>
            <defs>
              <linearGradient id="outline-fade" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="180">
                <stop offset="0" stopColor="var(--accent)" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path pathLength={1} d="M10 10H44V78H116V10H150V180H116V110H44V180H10Z" />
            <path pathLength={1} d="M190 10H310V42H224V79H302V111H224V148H310V180H190Z" />
            <path pathLength={1} d="M345 10H379V148H455V180H345Z" />
            <path pathLength={1} d="M485 10H519V148H595V180H485Z" />
            <ellipse pathLength={1} cx="700" cy="95" rx="90" ry="87" />
            <ellipse pathLength={1} cx="700" cy="95" rx="55" ry="54" />
          </svg>
          <div className="hero-in -mt-2 flex max-w-full flex-col items-center md:-mt-6">
            <h1 className="display text-[44px] sm:text-6xl md:text-7xl">I&apos;m {profile.name}</h1>
            <p className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted md:text-xl">
              {split(profile.headline, "|").join(", ")}
            </p>
            <div className="mt-10 flex max-w-full flex-wrap justify-center gap-3">
              <a href={`mailto:${profile.email}`} className="btn h-12 px-6">Get in touch</a>
              <Link href="/portfolio" className="btn-ghost h-12 px-6">View portfolio</Link>
              {profile.cvUrl && (
                <a href={profile.cvUrl} target="_blank" rel="noreferrer" className="btn-ghost h-12 px-6"><Download size={16} aria-hidden /> Download CV</a>
              )}
            </div>
            <div className="mt-6 max-w-full"><CopyEmail email={profile.email} /></div>
          </div>
        </section>

        <Section id="about" title="About">
          <Reveal>
            <div className={`grid gap-10 md:gap-14 ${profile.avatarUrl ? "md:grid-cols-[320px_1fr]" : ""}`}>
              {profile.avatarUrl && (
                <div className="grid-lines grid place-items-center self-start rounded-md border border-border p-10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={profile.avatarUrl} alt={profile.name} className="aspect-square w-full max-w-60 rounded-md border border-border object-cover" />
                </div>
              )}
              <div>
                <p className="max-w-3xl text-lg leading-relaxed text-muted md:text-xl md:leading-relaxed">{profile.summary}</p>
                <dl className="mt-10 grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
                  {profile.education && (
                    <div>
                      <dt className="text-sm text-muted">Education</dt>
                      {split(profile.education, "\n").map((l, i) => (
                        <dd key={i} className={i === 0 ? "mt-2 font-medium" : "mt-1 text-sm text-muted"}>{l}</dd>
                      ))}
                    </div>
                  )}
                  {profile.location && (
                    <div>
                      <dt className="text-sm text-muted">Location</dt>
                      <dd className="mt-2 font-medium">{profile.location}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </Reveal>
        </Section>

        <Section id="experience" title="Experience">
          <ol className="border-b border-border">
            {experiences.map((e) => (
              <li key={e.id} className="border-t border-border py-8 md:py-10">
                <Reveal className="grid gap-4 md:grid-cols-[1fr_2fr] md:gap-14">
                  <div>
                    <h3 className="text-lg font-medium">{e.role}</h3>
                    <p className="mt-1 text-muted">{e.company}{e.location ? `, ${e.location}` : ""}</p>
                    <p className="mt-3 font-mono text-xs text-accent">{e.period}</p>
                  </div>
                  <ul className="list-disc space-y-2 pl-5 leading-relaxed text-muted marker:text-border-strong">
                    {split(e.bullets, "\n").map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="projects" title="Projects">
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => {
              const href = absoluteUrl(p.link || p.repo);
              return (
                <Reveal key={p.id} delay={(i % 3) * 60}>
                  <article className="group relative">
                    <div className="aspect-video overflow-hidden rounded-md border border-border transition-colors group-hover:border-border-strong">
                      {p.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid-lines h-full"><Contours seed={i + 1} /></div>
                      )}
                    </div>
                    <h3 className="mt-6 font-medium">
                      {href ? (
                        <a href={href} target="_blank" rel="noreferrer" className="after:absolute after:inset-0">
                          {p.title} <ArrowRight size={16} aria-hidden className="ml-1 inline transition-transform group-hover:translate-x-1" />
                        </a>
                      ) : p.title}
                    </h3>
                    <p className="mt-3 leading-relaxed text-muted">{p.description}</p>
                    <p className="mt-4 font-mono text-xs leading-relaxed text-muted">{split(p.techStack, ",").join(", ")}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {moreProjects.length > 0 && (
            <div className="mt-20 md:mt-28">
              <Reveal>
                <h3 className="text-2xl font-medium tracking-tight">More projects</h3>
              </Reveal>
              {moreProjects.map(([year, items]) => (
                <div key={year} className="mt-8 grid gap-6 border-t border-border pt-6 lg:grid-cols-[8rem_1fr]">
                  <h4 className="text-lg font-medium text-muted">{year}</h4>
                  <ul className="grid gap-x-8 gap-y-8 md:grid-cols-2">
                    {items.map((p) => {
                      const href = absoluteUrl(p.link || p.repo);
                      return (
                        <li key={p.id} className="group relative flex items-start gap-4">
                          {p.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.imageUrl} alt="" loading="lazy" width={112} height={84} className="h-[66px] w-22 shrink-0 rounded border border-border object-cover sm:h-21 sm:w-28" />
                          )}
                          <div className="min-w-0">
                            <h5 className="font-medium leading-snug">
                              {href ? (
                                <a href={href} target="_blank" rel="noreferrer" className="after:absolute after:inset-0">
                                  {p.title} <ArrowRight size={14} aria-hidden className="ml-0.5 inline transition-transform group-hover:translate-x-1" />
                                </a>
                              ) : p.title}
                            </h5>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.description}</p>
                            <p className="mt-2 font-mono text-xs leading-relaxed text-muted">{split(p.techStack, ",").join(", ")}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Section>

        {github && (
          <Suspense fallback={null}>
            <GithubActivity username={github} />
          </Suspense>
        )}

        <Section id="skills" title="Skills">
          <Reveal>
            <dl className="grid gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-2">
              {skills.map((s, i) => (
                <div key={s.id} className={`bg-bg p-6 md:p-8 ${skills.length % 2 && i === skills.length - 1 ? "md:col-span-2" : ""}`}>
                  <dt className="font-medium">{s.name}</dt>
                  <dd className="mt-3 leading-relaxed text-muted">{split(s.items, ",").join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Section>

        <Section id="awards" title="Awards & Publications">
          <ul className="border-b border-border">
            {awards.map((a) => (
              <li key={a.id} className="border-t border-border py-6">
                <Reveal className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between md:gap-10">
                  <div>
                    <h3 className="font-medium">{a.title}</h3>
                    <p className="mt-1 text-muted">{a.issuer}{a.note ? `. ${a.note}` : ""}</p>
                  </div>
                  <p className="shrink-0 font-mono text-xs text-accent">{a.date}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <section id="contact" className="scroll-mt-16 py-16 md:py-24">
          <Reveal>
            <div className="rounded-md bg-blue p-8 text-white md:p-14">
              <h2 className="display text-4xl sm:text-5xl md:text-[64px]">Let&apos;s work together</h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed">
                Open to GIS / WebGIS Developer, Full-Stack, and Solution Architecture opportunities.
              </p>
              <div className="mt-16 flex flex-wrap gap-x-8 gap-y-2 md:mt-28">
                <a href={`mailto:${profile.email}`} className="inline-flex min-h-11 min-w-0 items-center gap-1.5 break-all font-medium underline-offset-4 outline-white hover:underline">{profile.email}</a>
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium underline-offset-4 outline-white hover:underline">LinkedIn <ArrowUpRight size={16} aria-hidden /></a>
                )}
                {profile.github && (
                  <a href={profile.github} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium underline-offset-4 outline-white hover:underline">GitHub <ArrowUpRight size={16} aria-hidden /></a>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted sm:px-6">© {new Date().getFullYear()} {profile.name}</p>
      </footer>

      {/* Public page only, so admin visits are not counted. */}
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
    </>
  );
}
