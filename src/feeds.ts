export interface FeedTopicCandidate {
  id: string;
  region: "us" | "ca";
  slug: string;
  title: string;
  summary: string;
  imageUrl?: string;
  perspectives: string[];
  tags: string[];
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
}

interface FeedSource {
  name: string;
  region: "us" | "ca";
  channel: "news" | "x-debate";
  url: string;
}

const FEED_SOURCES: FeedSource[] = [
  { name: "NPR Politics", region: "us", channel: "news", url: "https://feeds.npr.org/1014/rss.xml" },
  { name: "PBS NewsHour Politics", region: "us", channel: "news", url: "https://www.pbs.org/newshour/feeds/rss/politics" },
  {
    name: "US X/Twitter Debate Wire",
    region: "us",
    channel: "x-debate",
    url: "https://news.google.com/rss/search?q=(US+OR+America)+(debate+OR+backlash+OR+controversy)+when:2d&hl=en-US&gl=US&ceid=US:en"
  },
  {
    name: "US Viral & X Policy Threads",
    region: "us",
    channel: "x-debate",
    url: "https://news.google.com/rss/search?q=site:x.com+(US+OR+Congress+OR+economy+OR+AI)+when:3d&hl=en-US&gl=US&ceid=US:en"
  },
  { name: "CBC Top Stories", region: "ca", channel: "news", url: "https://www.cbc.ca/webfeed/rss/rss-topstories" },
  { name: "CBC Politics", region: "ca", channel: "news", url: "https://www.cbc.ca/webfeed/rss/rss-politics" },
  { name: "Global News Canada", region: "ca", channel: "news", url: "https://globalnews.ca/canada/feed/" },
  { name: "Global News Politics", region: "ca", channel: "news", url: "https://globalnews.ca/politics/feed/" },
  { name: "iPolitics Canada", region: "ca", channel: "news", url: "https://ipolitics.ca/feed" },
  { name: "Angus Reid Public Opinion", region: "ca", channel: "news", url: "https://angusreid.org/feed" },
  {
    name: "Canada X/Twitter Debate Wire",
    region: "ca",
    channel: "x-debate",
    url: "https://news.google.com/rss/search?q=(Canada+OR+Ottawa+OR+provinces)+(debate+OR+backlash+OR+affordability)+when:2d&hl=en-CA&gl=CA&ceid=CA:en"
  },
  {
    name: "Canada X Policy & Public Threads",
    region: "ca",
    channel: "x-debate",
    url: "https://news.google.com/rss/search?q=site:x.com+(Canada+OR+Ottawa+OR+Trudeau+OR+Carney+OR+housing)+when:3d&hl=en-CA&gl=CA&ceid=CA:en"
  }
];

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripCdataAndTags(raw: string): string {
  const withoutCdata = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const withoutTags = withoutCdata.replace(/<[^>]+>/g, " ");
  return decodeEntities(withoutTags).replace(/\s+/g, " ").trim();
}

function extractTag(block: string, tagName: string): string {
  const openTag = "<" + tagName + "[^>]*>";
  const closeTag = "</" + tagName + ">";
  const regex = new RegExp(openTag + "([\\s\\S]*?)" + closeTag, "i");
  const match = block.match(regex);
  return match ? stripCdataAndTags(match[1]) : "";
}

function extractImageUrl(itemXml: string): string | undefined {
  const mediaRegex = /<(?:media:content|media:thumbnail|enclosure)[^>]*\burl=["']([^"']+)["'][^>]*>/i;
  const mediaMatch = itemXml.match(mediaRegex);
  if (mediaMatch && mediaMatch[1]) {
    const url = decodeEntities(mediaMatch[1]).trim();
    if (/^https?:\/\//i.test(url)) return url;
  }

  const cdataMatch = itemXml.match(/<!\[CDATA\[([\s\S]*?)\]\]>/i);
  const rawContent = cdataMatch ? cdataMatch[1] : itemXml;
  const imgRegex = /<img[^>]*\bsrc=["']([^"']+)["'][^>]*>/i;
  const imgMatch = rawContent.match(imgRegex);
  if (imgMatch && imgMatch[1]) {
    const url = decodeEntities(imgMatch[1]).trim();
    if (/^https?:\/\//i.test(url)) return url;
  }

  return undefined;
}

async function fetchOgImage(pageUrl: string): Promise<string | undefined> {
  if (!pageUrl || pageUrl.includes("news.google.com") || pageUrl.includes("x.com/")) {
    return undefined;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(pageUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; AgendaBriefBot/1.0)"
      }
    });
    if (!res.ok) return undefined;
    const html = (await res.text()).slice(0, 60000);
    const ogMatch = html.match(/<meta[^>]+(?:property=["']og:image["']|name=["']twitter:image["'])[^>]*\bcontent=["']([^"']+)["'][^>]*>/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property=["']og:image["']|name=["']twitter:image["'])[^>]*>/i);
    if (ogMatch && ogMatch[1]) {
      const candidate = decodeEntities(ogMatch[1]).trim();
      if (/^https?:\/\//i.test(candidate)) return candidate;
    }
    return undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64)
    .replace(/^-|-$/g, "");
}

function extractKeywords(title: string, region: "us" | "ca", channel: "news" | "x-debate"): string[] {
  const stopWords = new Set([
    "the", "and", "for", "with", "from", "that", "this", "into", "over", "after",
    "amid", "says", "say", "are", "was", "were", "will", "how", "why", "what",
    "debate", "news", "canada", "canadian", "united", "states"
  ]);
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  const unique = [...new Set(words)].slice(0, 4);
  const baseTags = [
    region === "us" ? "US public debate" : "Canada public debate",
    channel === "x-debate" ? "X/Twitter discussion trends" : "policy & agenda analysis"
  ];
  return [...baseTags, ...unique];
}

function buildPerspectives(
  region: "us" | "ca",
  channel: "news" | "x-debate",
  title: string,
  summary: string
): string[] {
  const scope = region === "us" ? "U.S. federal, state, and local" : "Canadian federal, provincial, and municipal";
  const conversationNote =
    channel === "x-debate"
      ? "Social & X/Twitter discourse angle: Online commentators and policy voices are actively contesting framing, accountability, and real-world impact."
      : "Public policy angle: Analysts and lawmakers are weighing near-term relief against long-term structural trade-offs.";

  return [
    "Core brief: " + summary,
    conversationNote,
    "Stakeholder tension across " + scope + " contexts: Proponents argue for decisive action and clear benchmarks, while critics warn about fiscal costs, execution risks, and unintended consequences for households and businesses."
  ];
}

async function fetchSingleFeed(source: FeedSource, limitPerFeed = 3): Promise<FeedTopicCandidate[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8"
      }
    });
    if (!res.ok) {
      console.warn("[Feed skip] " + source.name + " returned HTTP " + res.status);
      return [];
    }

    const xml = await res.text();
    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const results: FeedTopicCandidate[] = [];

    for (const itemXml of itemMatches.slice(0, limitPerFeed)) {
      const rawTitle = extractTag(itemXml, "title");
      const title = rawTitle.replace(/\s+-\s+[^-]+$/, "").trim();
      const link = extractTag(itemXml, "link");
      const rawDesc = extractTag(itemXml, "description");
      const pubDateRaw = extractTag(itemXml, "pubDate");
      let imageUrl = extractImageUrl(itemXml);

      if (!title || title.length < 15 || !link) continue;

      if (!imageUrl) {
        imageUrl = await fetchOgImage(link);
      }

      const slug = toSlug(title);
      if (!slug) continue;

      const publishedAt = pubDateRaw && !Number.isNaN(Date.parse(pubDateRaw))
        ? new Date(pubDateRaw).toISOString()
        : new Date().toISOString();

      const summary = rawDesc && rawDesc.length > 25
        ? rawDesc.slice(0, 260)
        : "Ongoing " + (source.region === "us" ? "U.S." : "Canadian") + " discussion and debate around: " + title + ".";

      results.push({
        id: source.region + "-" + slug,
        region: source.region,
        slug,
        title,
        summary,
        imageUrl,
        perspectives: buildPerspectives(source.region, source.channel, title, summary),
        tags: extractKeywords(title, source.region, source.channel),
        sourceName: source.name,
        sourceUrl: link,
        publishedAt
      });
    }

    return results;
  } catch (err) {
    console.warn("[Feed error] " + source.name + ": " + (err as Error).message);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLiveAgendaCandidates(maxNewPerCycle = 8): Promise<FeedTopicCandidate[]> {
  const settled = await Promise.all(FEED_SOURCES.map((src) => fetchSingleFeed(src, 3)));
  const usItems = settled.filter((_, i) => FEED_SOURCES[i].region === "us").flat();
  const caItems = settled.filter((_, i) => FEED_SOURCES[i].region === "ca").flat();

  const balanced: FeedTopicCandidate[] = [];
  const half = Math.ceil(maxNewPerCycle / 2);
  balanced.push(...usItems.slice(0, half), ...caItems.slice(0, half));
  return balanced.slice(0, maxNewPerCycle);
}
