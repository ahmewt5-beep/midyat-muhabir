import { getPublishedNews } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { escapeXml } from "@/lib/security";

export const revalidate = 300;

export async function GET() {
  const allNews = await getPublishedNews({ limit: 100 });
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const cutoffMs = Date.now() - 48 * 60 * 60 * 1000;

  // Google News Sitemap öncelikli olarak son 48 saatteki haberleri içerir;
  // son 48 saatte haber yoksa indeksin boş kalmaması için en güncel 20 haberi sunar.
  const recent = allNews.filter((n) => new Date(n.createdAt).getTime() >= cutoffMs);
  const feedItems = recent.length > 0 ? recent : allNews.slice(0, 20);

  const urlNodes = feedItems
    .map((item) => {
      const loc = `${baseUrl}/haberler/${item.slug}`;
      const pubIso = new Date(item.createdAt).toISOString();
      const keywords = [...new Set([item.category, "Midyat", ...item.tags])].slice(0, 8).join(", ");
      const imageUrl = item.imageUrl.startsWith("http")
        ? item.imageUrl
        : `${baseUrl}${item.imageUrl.startsWith("/") ? "" : "/"}${item.imageUrl}`;

      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(siteConfig.name)}</news:name>
        <news:language>tr</news:language>
      </news:publication>
      <news:publication_date>${pubIso}</news:publication_date>
      <news:title>${escapeXml(item.title)}</news:title>
      <news:keywords>${escapeXml(keywords)}</news:keywords>
    </news:news>
    <image:image>
      <image:loc>${escapeXml(imageUrl)}</image:loc>
      <image:title>${escapeXml(item.title)}</image:title>
    </image:image>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${urlNodes}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
