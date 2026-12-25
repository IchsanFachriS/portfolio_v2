import "server-only";
import { unstable_cache } from "next/cache";

export type ContributionDay = { date: string; level: number; row: number; col: number; label: string };
export type Contributions = { total: string; days: ContributionDay[] };

export function githubUsername(url: string | null | undefined) {
  return url?.match(/github\.com\/([a-z\d-]+)\/?(?:[?#].*)?$/i)?.[1] ?? null;
}

/** Reads the public contribution calendar from a GitHub profile, so no token is needed. */
async function fetchContributions(username: string): Promise<Contributions> {
  const res = await fetch(`https://github.com/users/${username}/contributions`, {
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
  const html = await res.text();

  const labels = new Map<string, string>();
  for (const m of html.matchAll(/<tool-tip[^>]*\sfor="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)</g)) labels.set(m[1], m[2].trim());

  const days: ContributionDay[] = [];
  for (const [td] of html.matchAll(/<td[^>]*data-date="[^>]*>/g)) {
    const id = td.match(/id="(contribution-day-component-(\d+)-(\d+))"/);
    const date = td.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const level = td.match(/data-level="([0-4])"/)?.[1];
    if (id && date && level) days.push({ date, level: Number(level), row: Number(id[2]), col: Number(id[3]), label: labels.get(id[1]) ?? date });
  }
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
  // Throwing keeps a failed or unexpected response out of the cache.
  if (!days.length || !total) throw new Error("Unexpected GitHub contributions markup");
  return { total, days };
}

const cached = unstable_cache(fetchContributions, ["github-contributions"], { revalidate: 60 * 60 * 6 });

export async function getContributions(username: string): Promise<Contributions | null> {
  try {
    return await cached(username);
  } catch (e) {
    console.error("GitHub contributions unavailable:", e);
    return null;
  }
}
