import { getPublishedNews } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { escapeXml } from "@/lib/security";

export const revalidate = 300;

export async function GET() {
  const articles = await getPublishedNews({ limit: 50 });
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const lastBuildDate = articles[0]
    ? new Date(articles[0].createdAt).toUTCString()
    : new Date().toUTCString();

  const itemsXml = articles
    .map((item) => {
      const link = `${baseUrl}/haberler/${item.slug}`;
      const pubDate = new Date(item.createdAt).toUTCString();
      const imageUrl = item.imageUrl.startsWith("http")
        ? item.imageUrl
        : `${baseUrl}${item.imageUrl.startsWith("/") ? "" : "/"}${item.imageUrl}`;

      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description>${escapeXml(item.summary)}</description>
      <category>${escapeXml(item.category)}</category>
      <author>${escapeXml(siteConfig.contact.email)} (${escapeXml(item.author.name)})</author>
      <pubDate>${pubDate}</pubDate>
      <enclosure url="${escapeXml(imageUrl)}" type="image/jpeg" />
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)} — Son Dakika &amp; Gündem</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>tr-TR</language>
    <copyright>© ${new Date().getFullYear()} ${escapeXml(siteConfig.name)}</copyright>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
