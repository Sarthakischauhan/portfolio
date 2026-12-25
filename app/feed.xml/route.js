import { publicBlogPosts } from "../lib/publicBlogPosts";
import { siteDescription, siteName, siteUrl } from "../lib/site";

export const dynamic = "force-static";

function xml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function GET() {
  const items = [...publicBlogPosts]
    .sort((a, b) => b.date_posted.localeCompare(a.date_posted))
    .map((post) => {
      const url = xml(`${siteUrl}/blog/${post.slug}`);
      return `    <item>
      <title>${xml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.date_posted).toUTCString()}</pubDate>
      <description>${xml(post.desc)}</description>
    </item>`;
    });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(siteName)} | Engineering notes</title>
    <link>${siteUrl}/blog</link>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${xml(siteDescription)}</description>
    <language>en-us</language>
${items.join("\n")}
  </channel>
</rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
