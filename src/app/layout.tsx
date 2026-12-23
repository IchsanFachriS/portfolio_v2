import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ichsanfachri.my.id";
const TITLE = "Ichsan Fachri Siroj — Solution Architect & WebGIS Developer";
const DESC =
  "Portfolio of Ichsan Fachri Siroj — Solution Architect, Full-Stack & WebGIS Developer. Geodesy and Geomatics Engineering graduate, ITB.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: "%s | Ichsan Fachri Siroj" },
  description: DESC,
  applicationName: "Ichsan Fachri Siroj",
  authors: [{ name: "Ichsan Fachri Siroj", url: SITE }],
  creator: "Ichsan Fachri Siroj",
  keywords: [
    "Ichsan Fachri Siroj", "Solution Architect", "WebGIS Developer", "GIS Developer",
    "Full-Stack Developer", "Geomatics Engineering", "ITB", "Portfolio",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: { type: "website", url: SITE, title: TITLE, description: DESC, siteName: "Ichsan Fachri Siroj", locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
