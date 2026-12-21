import { decode } from "he";

import type { MediumPost } from "@/app/home/actions/getWebsiteData";

const CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

const cache = new Map<string, { posts: MediumPost[]; expiresAt: number }>();

function feedUrlFor(profileUrl: string): string | null {
  try {
    const url = new URL(/^https?:\/\//.test(profileUrl) ? profileUrl : `https://${profileUrl}`);
    const host = url.hostname.toLowerCase();
    const handle = host.endsWith(".medium.com")
      ? host.split(".")[0]
      : host === "medium.com" || host === "www.medium.com"
        ? url.pathname.match(/^\/@([^/]+)/)?.[1]
        : undefined;
    return handle ? `https://medium.com/feed/@${encodeURIComponent(handle)}` : null;
  } catch {
    return null;
  }
}

function tagContent(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match?.[1]?.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1").trim() ?? "";
}

function firstParagraphText(html: string): string {
  for (const match of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = decode(match[1].replace(/<[^>]*>/g, ""))
      .replace(/\s+/g, " ")
      .trim();
    if (text) return text;
  }
  return "";
}

function toPost(item: string): MediumPost {
  const html = tagContent(item, "content:encoded") || tagContent(item, "description");
  const link = tagContent(item, "link");
  const publishedAt = new Date(tagContent(item, "pubDate"));
  return {
    title: decode(tagContent(item, "title")),
    link: link.split("?")[0],
    description: firstParagraphText(html).slice(0, 220),
    imageUrl: html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? "",
    publishedAt: Number.isNaN(publishedAt.getTime()) ? "" : publishedAt.toISOString().slice(0, 10),
  };
}

export async function getLatestMediumPosts(
  profileUrl: string | null | undefined,
  count: number,
): Promise<MediumPost[]> {
  const feedUrl = profileUrl ? feedUrlFor(profileUrl) : null;
  if (!feedUrl) return [];

  const cached = cache.get(feedUrl);
  if (cached && cached.expiresAt > Date.now()) return cached.posts.slice(0, count);

  try {
    const res = await fetch(feedUrl, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml" },
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Medium feed returned ${res.status}`);

    const xml = await res.text();
    const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
      .map((match) => toPost(match[1]))
      .filter((post) => post.title && post.link);

    cache.set(feedUrl, { posts, expiresAt: Date.now() + CACHE_TTL_MS });
    return posts.slice(0, count);
  } catch (error) {
    console.error("Failed to load Medium posts:", error);
    return cached?.posts.slice(0, count) ?? [];
  }
}
