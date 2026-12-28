import type { Metadata } from "next";
import Link from "next/link";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ArrowLeft } from "lucide-react";
import { Flipbook } from "@/components/flipbook";
import { ThemeToggle } from "@/components/theme-toggle";

const description = "Flip through the portfolio of Ichsan Fachri Siroj: 23 projects in WebGIS, remote sensing, hydrography and spatial modelling.";

export const metadata: Metadata = {
  title: "Portfolio",
  description,
  alternates: { canonical: "/portfolio" },
  openGraph: { type: "website", url: "/portfolio", title: "Portfolio | Ichsan Fachri Siroj", description, images: ["/flipbook/01-1000.webp"] },
};

export default function PortfolioPage() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="-ml-3 inline-flex items-center gap-2 px-3 py-2.5 text-sm text-muted transition-colors hover:text-fg">
            <ArrowLeft size={16} aria-hidden /> Home
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-6xl overflow-x-clip px-4 py-8 sm:px-6">
        <h1 className="display mb-6 text-3xl sm:text-4xl">Portfolio</h1>
        <Flipbook />
      </main>
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
    </>
  );
}
