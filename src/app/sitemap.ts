import { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import {
  getPublishedNews,
  getColumnistsWithColumns,
  getPhotoGalleries,
  getVideoNews,
} from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  const [news, columnists, galleries, videos] = await Promise.all([
    getPublishedNews({ limit: 200 }),
    getColumnistsWithColumns(),
    getPhotoGalleries(),
    getVideoNews(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "always", priority: 1.0 },
    { url: `${baseUrl}/haberler`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/yazarlar`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/galeri`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/video`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/ecza`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.8 },
    { url: `${baseUrl}/taziyeler`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/rehber`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/kunye`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = siteConfig.categories.map((c) => ({
    url: `${baseUrl}/kategori/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "hourly",
    priority: 0.85,
  }));

  const newsRoutes: MetadataRoute.Sitemap = news.map((n) => ({
    url: `${baseUrl}/haberler/${n.slug}`,
    lastModified: new Date(n.updatedAt || n.createdAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const columnistRoutes: MetadataRoute.Sitemap = columnists.flatMap((c) => [
    {
      url: `${baseUrl}/yazarlar/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...c.columns.map((col) => ({
      url: `${baseUrl}/kose-yazilari/${col.slug}`,
      lastModified: new Date(col.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ]);

  const galleryRoutes: MetadataRoute.Sitemap = galleries.map((g) => ({
    url: `${baseUrl}/galeri/${g.slug}`,
    lastModified: new Date(g.createdAt),
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  const videoRoutes: MetadataRoute.Sitemap = videos.map((v) => ({
    url: `${baseUrl}/video/${v.slug}`,
    lastModified: new Date(v.createdAt),
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...newsRoutes,
    ...columnistRoutes,
    ...galleryRoutes,
    ...videoRoutes,
  ];
}
