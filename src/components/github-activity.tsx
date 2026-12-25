import { ArrowRight } from "lucide-react";
import { getContributions } from "@/lib/github";

const CELL = 13;
const TOP = 20;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Contribution calendar. Renders nothing when GitHub cannot be reached. */
export async function GithubActivity({ username }: { username: string }) {
  const data = await getContributions(username);
  if (!data) return null;

  const columns = Math.max(...data.days.map((d) => d.col)) + 1;
  // Label a month at the first full week in it; skip labels that would collide or be cut off.
  const months: { col: number; name: string }[] = [];
  let previous = -1;
  for (const d of data.days.filter((d) => d.row === 0).sort((a, b) => a.col - b.col)) {
    const month = Number(d.date.slice(5, 7)) - 1;
    if (month === previous) continue;
    previous = month;
    const last = months.at(-1);
    if (last && d.col - last.col < 3) months.pop();
    if (d.col <= columns - 3) months.push({ col: d.col, name: MONTHS[month] });
  }

  return (
    <section id="github" className="scroll-mt-16 py-16 md:py-24">
      <h2 className="display mb-10 text-4xl sm:text-5xl md:mb-14 md:text-[56px]">GitHub activity</h2>
      <div className="rounded-md border border-border p-4 sm:p-6 md:p-8">
        {/* rtl on the scroller opens it at the most recent weeks on small screens. */}
        <div dir="rtl" tabIndex={0} role="group" aria-label="Contribution calendar" className="no-scrollbar overflow-x-auto">
          <svg
            style={{ direction: "ltr" }}
            viewBox={`0 0 ${columns * CELL - 3} ${TOP + 7 * CELL - 3}`}
            className="block w-full min-w-[720px]"
            role="img"
            aria-label={`${data.total} GitHub contributions in the last year`}
          >
            {months.map((m) => (
              <text key={m.col} x={m.col * CELL} y={10} fontSize={10} fill="var(--muted)">{m.name}</text>
            ))}
            {data.days.map((d) => (
              <rect key={d.date} x={d.col * CELL} y={TOP + d.row * CELL} width={10} height={10} rx={2} fill={`var(--gh-${d.level})`}>
                <title>{d.label}</title>
              </rect>
            ))}
          </svg>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted">
          <p><span className="font-medium text-fg">{data.total} contributions</span> in the last year</p>
          <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 font-medium text-fg">
            @{username} <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
