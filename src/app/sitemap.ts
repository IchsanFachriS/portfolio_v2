import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://ichsanfachri.my.id";
  return [
    { url: site, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${site}/portfolio`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  ];
}
