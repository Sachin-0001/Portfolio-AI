import Link from 'next/link';
import { portfolio } from '@/lib/portfolio';
import SiteNav from '@/components/SiteNav';
import AgentTrace from '@/components/AgentTrace';
import AskBar from '@/components/AskBar';
import { ArrowRight, ArrowUpRight, Download, GitHub, Npm, SocialIcon } from '@/components/Icons';

const { profile, education, experience, projects, skill_groups, achievements, socials } = portfolio;

const featured = projects.filter(p => p.featured);
const more = projects.filter(p => !p.featured);

const STATS = [
  { value: '50', label: 'parameters in the CapScore credit-scoring engine at Capmob' },
  { value: '299', label: 'tests gating UnBind in CI' },
  { value: '6', label: 'tools in a from-scratch agent runtime' },
  { value: education[0]?.cgpa.split(' ')[0] ?? '', label: 'CGPA, B.E. Computer Science, DSCE' },
];

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="display mb-8 text-4xl text-fg sm:text-5xl md:mb-10 md:text-6xl">{children}</h2>;
}

function ProjectLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 rounded border border-line-strong px-4 text-sm text-fg transition-colors hover:border-accent hover:text-accent"
    >
      {children}
    </a>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(t => (
        <li key={t} className="chip">
          {t}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteNav resumeUrl={profile.resume_url} />

      {/* ───────────── Hero ───────────── */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8 md:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <p className="text-lg text-accent">{profile.status}</p>
            <h1 className="display mt-3 text-5xl text-fg max-[359px]:text-4xl sm:text-7xl">
              I build <span className="text-accent">agentic</span> AI systems that ship to production.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              {profile.name}, an {profile.title} working on LLM agents, RAG pipelines and ML-driven decision systems, from
              the model loop down to the cloud infrastructure that runs it.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/chatbot"
                className="inline-flex min-h-12 items-center gap-2 rounded bg-accent px-5 text-base text-accent-ink transition-colors hover:bg-fg"
              >
                Chat with my portfolio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={profile.resume_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded border border-line-strong px-5 text-base text-fg transition-colors hover:border-accent hover:text-accent"
              >
                <Download className="h-4 w-4" />
                Résumé
              </a>
            </div>
            <div className="-ml-3 mt-4 flex items-center">
              {socials.map(s => (
                <a
                  key={s.platform}
                  href={s.link}
                  target={s.link.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={s.platform}
                  title={s.platform}
                  className="flex h-11 w-11 items-center justify-center rounded text-muted transition-colors hover:text-accent"
                >
                  <SocialIcon platform={s.platform} className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <AgentTrace />
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-line-strong pt-8 md:grid-cols-4">
          {STATS.map(s => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm text-muted">{s.label}</dt>
              <dd className="font-display text-5xl text-fg">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* ───────────── Experience ───────────── */}
        <section id="experience" className="py-14 md:py-20">
          <SectionHeading>Experience</SectionHeading>
          <ol>
            {experience.map(exp => (
              <li key={exp.company} className="grid gap-5 border-t border-line-strong py-8 md:grid-cols-[17rem_1fr] md:gap-10">
                <div>
                  <h3 className="text-2xl text-fg">{exp.role}</h3>
                  <p className="mt-1 text-lg text-accent">
                    {exp.link ? (
                      <a href={exp.link} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                        {exp.company} <ArrowUpRight className="inline h-4 w-4" />
                      </a>
                    ) : (
                      exp.company
                    )}
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    {exp.start_date} – {exp.end_date ?? 'Present'}
                    {exp.mode && <>, {exp.mode.toLowerCase()}</>}
                  </p>
                </div>
                <div>
                  <ul className="max-w-3xl list-disc space-y-3 pl-5 text-fg/80 marker:text-accent">
                    {(exp.highlights ?? [exp.description]).map(h => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  {exp.tags && (
                    <div className="mt-6">
                      <Tags items={exp.tags} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ───────────── Projects ───────────── */}
        <section id="projects" className="py-14 md:py-20">
          <SectionHeading>Projects</SectionHeading>
          <div className="grid gap-6 lg:grid-cols-2">
            {featured.map(p => (
              <article key={p.id} className="card flex flex-col p-6 md:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-4xl text-fg">{p.name}</h3>
                  <span className="text-sm text-muted">{p.date}</span>
                </div>
                <p className="mt-1 text-xl text-accent">{p.tagline}</p>
                <p className="mt-4 text-fg/80">{p.description}</p>

                {p.highlights && (
                  <ul className="mt-5 list-disc space-y-3 pl-5 text-base text-fg/75 marker:text-accent">
                    {p.highlights.map(h => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}

                <div className="mt-6">
                  <Tags items={p.tags} />
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-7">
                  {p.link && p.link !== p.github && (
                    <ProjectLink href={p.link}>
                      <ArrowUpRight className="h-4 w-4" /> Live
                    </ProjectLink>
                  )}
                  {p.github && (
                    <ProjectLink href={p.github}>
                      <GitHub className="h-4 w-4" /> Source
                    </ProjectLink>
                  )}
                  {p.npm && (
                    <ProjectLink href={p.npm}>
                      <Npm className="h-4 w-4" /> npm
                    </ProjectLink>
                  )}
                </div>
              </article>
            ))}
          </div>

          <h3 className="mt-14 text-3xl text-fg">More projects</h3>
          <ul className="mt-5 border-b border-line">
            {more.map(p => {
              const body = (
                <>
                  <h4 className={`text-xl text-fg ${p.link ? 'group-hover:text-accent' : ''}`}>
                    {p.name}
                    {p.link && <ArrowUpRight className="ml-1.5 inline h-4 w-4 text-muted group-hover:text-accent" />}
                  </h4>
                  <div>
                    <p className="text-fg/80">{p.description}</p>
                    <p className="mt-1.5 text-sm text-muted">{p.tags.slice(0, 4).join(', ')}</p>
                  </div>
                </>
              );
              const row = 'grid gap-x-10 gap-y-1 py-5 md:grid-cols-[17rem_1fr]';
              return (
                <li key={p.id} className="border-t border-line">
                  {p.link ? (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className={`group ${row}`}>
                      {body}
                    </a>
                  ) : (
                    <div className={row}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* ───────────── Stack ───────────── */}
        <section id="stack" className="py-14 md:py-20">
          <SectionHeading>Stack</SectionHeading>
          <dl className="border-b border-line">
            {skill_groups.map(g => (
              <div key={g.category} className="grid gap-x-10 gap-y-1 border-t border-line py-4 md:grid-cols-[17rem_1fr]">
                <dt className="text-xl text-accent">{g.category}</dt>
                <dd className="text-lg text-fg">{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ───────────── Achievements & Education ───────────── */}
        <section id="achievements" className="py-14 md:py-20">
          <SectionHeading>Open source, achievements & education</SectionHeading>
          <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
            <ul className="border-b border-line">
              {achievements.map(a => (
                <li key={a.title} className="grid gap-x-6 gap-y-1 border-t border-line py-5 sm:grid-cols-[8rem_1fr]">
                  <span className="text-sm text-muted sm:pt-1">{a.date}</span>
                  <div>
                    <h3 className="text-xl text-fg">
                      {a.link ? (
                        <a href={a.link} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-accent hover:underline">
                          {a.title} <ArrowUpRight className="inline h-4 w-4" />
                        </a>
                      ) : (
                        a.title
                      )}
                    </h3>
                    <p className="mt-1 text-muted">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            {education.map(e => (
              <div key={e.institution} className="card self-start p-6 md:p-8">
                <h3 className="text-2xl text-fg">{e.institution}</h3>
                <p className="mt-2 text-fg/80">{e.degree}</p>
                <p className="mt-1 text-sm text-muted">
                  {e.start_date} – {e.end_date}, {e.location}
                </p>
                <p className="font-display mt-6 text-5xl text-accent">
                  {e.cgpa.split(' ')[0]} <span className="text-lg text-muted">CGPA out of 10</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────── Duel teaser ───────────── */}
        <section id="duel" className="pt-14 md:pt-20">
          <Link
            href="/duel"
            className="card card-hover group flex flex-col gap-8 p-6 md:flex-row md:items-center md:justify-between md:p-10"
          >
            <div className="max-w-xl">
              <h2 className="display text-4xl text-fg sm:text-5xl">
                Think you can <span className="text-accent">out-build</span> me?
              </h2>
              <p className="mt-4 text-muted">
                Upload your résumé. I’ll pull your GitHub and an AI panel judges us blind, round by round.
              </p>
              <p className="mt-5 inline-flex items-center gap-2 text-lg text-accent">
                Start a duel <ArrowRight className="h-4 w-4" />
              </p>
            </div>
            <div aria-hidden className="flex items-center gap-4 text-2xl uppercase">
              <span className="flex h-20 w-20 items-center justify-center rounded bg-signal text-bg">you</span>
              <span className="text-fg">vs</span>
              <span className="flex h-20 w-20 items-center justify-center rounded bg-accent text-accent-ink">me</span>
            </div>
          </Link>
        </section>

        {/* ───────────── Ask ───────────── */}
        <section id="ask" className="max-w-3xl py-20 md:py-28">
          <h2 className="display text-4xl text-fg sm:text-5xl md:text-6xl">
            Don’t skim. <span className="text-accent">Ask.</span>
          </h2>
          <p className="mt-4 text-lg text-muted">
            This portfolio runs its own retrieval-augmented assistant over everything on this page. Ask it what you’d ask
            me in an interview.
          </p>
          <div className="mt-7">
            <AskBar />
          </div>
          <Link href="/about" className="mt-6 inline-flex min-h-11 items-center gap-2 text-muted transition-colors hover:text-accent">
            How the assistant works <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      {/* ───────────── Footer ───────────── */}
      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <a href={`mailto:${profile.email}`} className="text-2xl text-fg transition-colors [overflow-wrap:anywhere] hover:text-accent">
              {profile.email}
            </a>
            <div className="flex flex-wrap items-center gap-x-6">
              {socials
                .filter(s => !s.link.startsWith('mailto:'))
                .map(s => (
                  <a
                    key={s.platform}
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-accent"
                  >
                    {s.platform}
                  </a>
                ))}
            </div>
          </div>
          <p className="mt-6 text-sm text-muted">
            © {new Date().getFullYear()} {profile.name}, {profile.location}
          </p>
        </div>
      </footer>
    </div>
  );
}
