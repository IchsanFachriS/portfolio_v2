import { requireSession } from "@/lib/auth";
import { logout } from "../actions";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  ["/", "Profile"],
  ["/experience", "Experience"],
  ["/projects", "Projects"],
  ["/skills", "Skills"],
  ["/awards", "Awards"],
  ["/media", "Media"],
  ["/account", "Account"],
];

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://ichsanfachri.my.id";
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="glass m-3 rounded-[28px] p-4 md:sticky md:top-3 md:mr-0 md:h-[calc(100vh-1.5rem)] md:p-5">
        <div className="mb-4 flex items-center justify-between md:mb-6">
          <span className="font-mono text-sm font-bold">admin.panel</span>
          <ThemeToggle />
        </div>
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="shrink-0 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-accent-soft hover:text-accent">{label}</a>
          ))}
        </nav>
        <div className="mt-3 flex items-center gap-3 border-t border-border pt-3 text-sm md:mt-6 md:block md:space-y-2 md:pt-4">
          <a href={site} target="_blank" className="block px-3 font-semibold text-accent hover:underline">View website ↗</a>
          <form action={logout}><button className="px-3 font-semibold text-muted hover:text-fg">Sign out</button></form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-4xl p-4 sm:p-6 md:p-10">{children}</main>
    </div>
  );
}
