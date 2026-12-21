"use server";

import { lookup } from "node:dns/promises";
import net from "node:net";

import { decode } from "he";

export type MediumPostMeta = {
  title: string;
  description: string;
  imageUrl: string;
  publishedAt: string;
};

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

const INVALID_LINK_ERROR = "Please enter a valid link before fetching details.";
const MAX_REDIRECTS = 5;

// Blocks loopback/private/link-local addresses to prevent SSRF via a pasted link.
function isDisallowedIp(address: string): boolean {
  if (net.isIPv4(address)) {
    const [a, b] = address.split(".").map(Number);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 169 && b === 254) return true;
    return false;
  }

  if (net.isIPv6(address)) {
    const lower = address.toLowerCase();
    if (lower === "::1" || lower === "::") return true;
    if (lower.startsWith("fe80:")) return true;
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
    if (lower.startsWith("::ffff:")) {
      const mapped = lower.slice("::ffff:".length);
      return net.isIPv4(mapped) ? isDisallowedIp(mapped) : false;
    }
    return false;
  }

  return true;
}

async function assertSafePublicUrl(target: URL): Promise<void> {
  if (target.protocol !== "https:") {
    throw new Error(INVALID_LINK_ERROR);
  }

  if (target.hostname.toLowerCase() === "localhost") {
    throw new Error(INVALID_LINK_ERROR);
  }

  let addresses: string[];
  try {
    addresses = (await lookup(target.hostname, { all: true })).map((entry) => entry.address);
  } catch {
    throw new Error(INVALID_LINK_ERROR);
  }

  if (addresses.length === 0 || addresses.some(isDisallowedIp)) {
    throw new Error(INVALID_LINK_ERROR);
  }
}

async function fetchFollowingSafeRedirects(initialUrl: URL): Promise<Response> {
  let currentUrl = initialUrl;

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
    await assertSafePublicUrl(currentUrl);

    const res = await fetch(currentUrl.toString(), {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      redirect: "manual",
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) return res;
      currentUrl = new URL(location, currentUrl);
      continue;
    }

    return res;
  }

  throw new Error("Couldn't retrieve post details. Please check the link and try again.");
}

export type MediumPostMetaResult =
  { ok: true; meta: MediumPostMeta } | { ok: false; error: string };

const NOT_FOUND_ERROR =
  "Medium only shares details for an author's 10 most recent posts, and this isn't one of them. Please fill in the details manually.";

// Medium blocks scraping post pages, so look the post up in the author's or publication's RSS feed.
function resolveFeed(postUrl: URL): { feedUrl: URL; postId: string } | null {
  const segments = postUrl.pathname.split("/").filter(Boolean);
  const postId = segments.at(-1)?.match(/(?:^|-)([0-9a-f]{8,16})$/i)?.[1];
  if (!postId) return null;

  const host = postUrl.hostname.toLowerCase();
  if (host === "medium.com" || host === "www.medium.com") {
    const owner = segments[0];
    if (!owner || owner === "p") return null;
    return { feedUrl: new URL(`https://medium.com/feed/${owner}`), postId };
  }
  if (host.endsWith(".medium.com")) {
    return { feedUrl: new URL(`https://medium.com/feed/@${host.split(".")[0]}`), postId };
  }
  return { feedUrl: new URL(`https://${host}/feed`), postId };
}

function authorFeedUrl(profileUrl: string | undefined): URL | null {
  if (!profileUrl) return null;
  try {
    const url = new URL(/^https?:\/\//.test(profileUrl) ? profileUrl : `https://${profileUrl}`);
    const host = url.hostname.toLowerCase();
    const handle = host.endsWith(".medium.com")
      ? host.split(".")[0]
      : url.pathname.match(/^\/@([^/]+)/)?.[1];
    return handle ? new URL(`https://medium.com/feed/@${handle}`) : null;
  } catch {
    return null;
  }
}

async function findFeedItem(feedUrl: URL, postId: string): Promise<string | undefined> {
  const res = await fetchFollowingSafeRedirects(feedUrl);
  if (!res.ok) return undefined;
  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    .map((match) => match[1])
    .find((entry) => tagContent(entry, "guid").endsWith(`/p/${postId}`));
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

function toDateInputValue(rawDate: string): string {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

export async function fetchMediumPostMeta(
  url: string,
  authorProfileUrl?: string,
): Promise<MediumPostMetaResult> {
  let postUrl: URL;
  try {
    postUrl = new URL(url);
  } catch {
    return { ok: false, error: INVALID_LINK_ERROR };
  }

  const feed = resolveFeed(postUrl);
  if (!feed) {
    return { ok: false, error: "Please paste the full Medium post link (including the author)." };
  }

  try {
    const authorFeed = authorFeedUrl(authorProfileUrl);
    const item =
      (await findFeedItem(feed.feedUrl, feed.postId)) ??
      (authorFeed && authorFeed.href !== feed.feedUrl.href
        ? await findFeedItem(authorFeed, feed.postId)
        : undefined);
    if (!item) return { ok: false, error: NOT_FOUND_ERROR };

    const content = tagContent(item, "content:encoded") || tagContent(item, "description");
    return {
      ok: true,
      meta: {
        title: decode(tagContent(item, "title")),
        description: firstParagraphText(content).slice(0, 220),
        imageUrl: content.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? "",
        publishedAt: toDateInputValue(tagContent(item, "pubDate")),
      },
    };
  } catch (error) {
    console.error("Failed to fetch Medium feed:", error);
    return { ok: false, error: error instanceof Error ? error.message : NOT_FOUND_ERROR };
  }
}
