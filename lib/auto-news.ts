import { createClient } from "@supabase/supabase-js";

type Feed = { url: string; category: string };
type Candidate = {
  title: string;
  link: string;
  description: string;
  source: string;
  publishedAt: Date;
  category: string;
  image: string | null;
};

const feeds: Feed[] = [
  { url: "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml", category: "India" },
  { url: "https://feeds.bbci.co.uk/news/world/asia/rss.xml", category: "World" },
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", category: "World" },
  { url: "https://feeds.bbci.co.uk/news/business/rss.xml", category: "Business" },
  { url: "https://feeds.bbci.co.uk/news/technology/rss.xml", category: "Technology" },
];

function decodeXml(value: string) {
  return value
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function tagValue(xml: string, tag: string) {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = xml.match(new RegExp(`<${escaped}\\b[^>]*>([\\s\\S]*?)<\\/${escaped}>`, "i"));
  return match?.[1]?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim() || "";
}

function cleanText(value: string) {
  return decodeXml(value.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function feedSource(link: string, item: string) {
  const explicit = cleanText(tagValue(item, "source"));
  if (explicit) return explicit;
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return "BBC News";
  }
}

async function readFeed(feed: Feed): Promise<Candidate[]> {
  const response = await fetch(feed.url, {
    headers: { "user-agent": "KartikNewsBot/1.0 (RSS headline attribution)" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`RSS request failed (${response.status}): ${feed.url}`);

  const xml = await response.text();
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].flatMap((match) => {
    const item = match[1];
    const title = cleanText(tagValue(item, "title"));
    const rawLink = cleanText(tagValue(item, "link"));
    const link = rawLink ? new URL(rawLink).toString() : "";
    const publishedAt = new Date(cleanText(tagValue(item, "pubDate")));
    if (!title || !link || Number.isNaN(publishedAt.getTime())) return [];
    const age = Date.now() - publishedAt.getTime();
    if (age < -5 * 60_000 || age > 36 * 60 * 60_000) return [];

    const description = cleanText(tagValue(item, "description")).slice(0, 700);
    const media = item.match(/<(?:media:thumbnail|enclosure)\b[^>]*\burl=["']([^"']+)["'][^>]*>/i)?.[1];
    return [{
      title,
      link,
      description,
      source: feedSource(link, item),
      publishedAt,
      category: feed.category,
      image: media ? decodeXml(media) : null,
    }];
  });
}

function slugFor(candidate: Candidate) {
  const base = candidate.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
  let hash = 2166136261;
  for (const char of candidate.link) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return `${base || "news"}-${(hash >>> 0).toString(36)}`;
}

function indiaDayBounds(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
  const start = new Date(`${part("year")}-${part("month")}-${part("day")}T00:00:00+05:30`);
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

export async function publishDailyNews() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) throw new Error("Missing Supabase server credentials.");

  const db = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { start, end } = indiaDayBounds();
  const { data: today, error: todayError } = await db
    .from("articles")
    .select("id")
    .eq("author", "Kartik News Automation")
    .eq("status", "published")
    .gte("published_at", start.toISOString())
    .lt("published_at", end.toISOString());
  if (todayError) throw todayError;

  const remaining = Math.max(0, 5 - (today?.length || 0));
  if (!remaining) return { created: 0, alreadyPublishedToday: today?.length || 0 };

  const results = await Promise.allSettled(feeds.map(readFeed));
  const candidates = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const unique = [...new Map(candidates.map((item) => [item.link, item])).values()]
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  const rows = [];
  for (const candidate of unique) {
    if (rows.length >= remaining) break;
    const slug = slugFor(candidate);
    const { data: existing, error: lookupError } = await db
      .from("articles")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) continue;

    const summary = candidate.description || `A ${candidate.category.toLowerCase()} report from ${candidate.source}. Open the original report for full details.`;
    rows.push({
      title: candidate.title,
      slug,
      summary,
      content: `${summary}\n\nThis short article uses the publisher's RSS summary. For the complete report and latest updates, visit ${candidate.source}.`,
      category: candidate.category,
      featured_image: candidate.image,
      source_url: candidate.link,
      author: "Kartik News Automation",
      status: "published",
      published_at: new Date().toISOString(),
    });
  }

  if (!rows.length) return { created: 0, alreadyPublishedToday: today?.length || 0, reason: "No new RSS stories were available." };
  const { error: insertError } = await db.from("articles").insert(rows);
  if (insertError) throw insertError;
  return { created: rows.length, alreadyPublishedToday: (today?.length || 0) + rows.length };
}
