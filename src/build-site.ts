import fs from "node:fs";
import path from "node:path";

interface Topic {
  id: string;
  region: "us" | "ca";
  slug: string;
  title: string;
  summary: string;
  perspectives: string[];
  tags?: string[];
  sourceName?: string;
  sourceUrl?: string;
  views: number;
  clicks: number;
  adRevenueUsd: number;
  ctr?: number;
  rpmUsd?: number;
  updatedAt: string;
}

interface AgentState {
  lastRun: string | null;
  topics: Topic[];
}

const BASE_URL = process.env.SITE_BASE_URL || "https://us-ca-agenda-hub.pages.dev";
const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, "data", "state.json");
const PUBLIC_DIR = path.join(ROOT, "public");

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderAdSlot(slotName: string): string {
  const showAds = process.env.ENABLE_AD_SLOTS === "true";
  if (!showAds) return "";
  const customSnippet = process.env.AD_SCRIPT_HTML?.trim();
  if (customSnippet) {
    return `<aside class="ad-slot" data-slot="${escapeHtml(slotName)}">${customSnippet}</aside>`;
  }
  return `
    <aside class="ad-slot" data-slot="${escapeHtml(slotName)}">
      <span>Sponsored / Partner Slot (${escapeHtml(slotName)})</span>
    </aside>
  `;
}

function buildJsonLd(topic: Topic, canonicalUrl: string, regionLabel: string): string {
  const faqEntities = topic.perspectives.slice(0, 2).map((p, idx) => ({
    "@type": "Question",
    name: idx === 0
      ? `What is the core debate around "${topic.title}" in ${regionLabel}?`
      : `What are the competing viewpoints on "${topic.title}"?`,
    acceptedAnswer: {
      "@type": "Answer",
      text: p
    }
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: topic.title,
        description: topic.summary,
        dateModified: topic.updatedAt,
        mainEntityOfPage: canonicalUrl,
        keywords: (topic.tags || []).join(", ")
      },
      {
        "@type": "FAQPage",
        mainEntity: faqEntities
      }
    ]
  };

  return `<script type="application/ld+json">${JSON.stringify(graph)}</script>`;
}

function renderTopicPage(topic: Topic, baseUrl: string, relatedTopics: Topic[]): string {
  const regionLabel = topic.region === "us" ? "United States" : "Canada";
  const canonicalUrl = `${baseUrl}/${topic.region}/${topic.slug}/`;
  const listItems = topic.perspectives
    .map((p) => `<li>${escapeHtml(p)}</li>`)
    .join("\n");

  const tagChips = (topic.tags || [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join(" ");

  const relatedHtml = relatedTopics.length > 0
    ? `<h2>Related ${regionLabel} Debates</h2><ul>${relatedTopics
        .map((r) => `<li><a href="/${r.region}/${r.slug}/">${escapeHtml(r.title)}</a></li>`)
        .join("\n")}</ul>`
    : "";

  const sourceBlock = topic.sourceUrl
    ? `<p class="source-ref">Reference wire: <a href="${escapeHtml(topic.sourceUrl)}" rel="nofollow noopener noreferrer" target="_blank">${escapeHtml(topic.sourceName || "Original Report")}</a></p>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(topic.title)} | ${regionLabel} Debate Brief</title>
  <meta name="description" content="${escapeHtml(topic.summary)}" />
  <meta name="keywords" content="${escapeHtml((topic.tags || []).join(", "))}" />
  <link rel="canonical" href="${canonicalUrl}" />
  ${buildJsonLd(topic, canonicalUrl, regionLabel)}
  <style>
    body { font-family: system-ui, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; color: #111827; }
    .badge { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 999px; background: #e5e7eb; font-size: 0.8rem; font-weight: 600; }
    .tag { display: inline-block; padding: 0.15rem 0.5rem; margin: 0.2rem 0.25rem 0 0; border-radius: 6px; background: #f3f4f6; font-size: 0.78rem; color: #374151; }
    .ad-slot { border: 1px dashed #9ca3af; padding: 0.75rem; margin: 1.25rem 0; text-align: center; color: #4b5563; font-size: 0.875rem; }
    .source-ref { font-size: 0.9rem; color: #4b5563; margin-top: 1.5rem; }
    nav a { margin-right: 1rem; }
  </style>
</head>
<body>
  <nav>
    <a href="/">Home</a>
    <a href="/us/">US Debates</a>
    <a href="/ca/">Canada Debates</a>
  </nav>
  <p><span class="badge">${regionLabel}</span> · Updated: ${escapeHtml(topic.updatedAt)}</p>
  <h1>${escapeHtml(topic.title)}</h1>
  <p>${escapeHtml(topic.summary)}</p>
  <div>${tagChips}</div>
  ${renderAdSlot("top-banner")}
  <h2>Key Perspectives</h2>
  <ul>
    ${listItems}
  </ul>
  ${sourceBlock}
  ${renderAdSlot("mid-content")}
  ${relatedHtml}
</body>
</html>`;
}

function renderIndexPage(topics: Topic[], baseUrl: string): string {
  const items = topics
    .map((t) => {
      const href = `/${t.region}/${t.slug}/`;
      return `<li><a href="${href}">[${t.region.toUpperCase()}] ${escapeHtml(t.title)}</a> — ${escapeHtml(t.summary)}</li>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>US &amp; Canada Public Debate &amp; Agenda Index</title>
  <meta name="description" content="Structured summaries and ongoing public debate briefs across the United States and Canada." />
  <link rel="canonical" href="${baseUrl}/" />
  <style>
    body { font-family: system-ui, sans-serif; max-width: 820px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; color: #111827; }
    li { margin-bottom: 0.9rem; }
  </style>
</head>
<body>
  <h1>US &amp; Canada Debate &amp; Agenda Briefs</h1>
  <p>Regional topic hubs for <a href="/us/">United States (/us)</a> and <a href="/ca/">Canada (/ca)</a>. Total briefs: ${topics.length}</p>
  ${renderAdSlot("home-top")}
  <ul>
    ${items}
  </ul>
</body>
</html>`;
}

function main() {
  const raw = fs.readFileSync(DATA_PATH, "utf8");
  const state: AgentState = JSON.parse(raw);
  ensureDir(PUBLIC_DIR);

  const sortedTopics = [...state.topics].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
  );

  const urls: string[] = [`${BASE_URL}/`, `${BASE_URL}/us/`, `${BASE_URL}/ca/`];

  for (const topic of sortedTopics) {
    const related = sortedTopics
      .filter((t) => t.region === topic.region && t.id !== topic.id)
      .slice(0, 3);
    const dir = path.join(PUBLIC_DIR, topic.region, topic.slug);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, "index.html"), renderTopicPage(topic, BASE_URL, related), "utf8");
    urls.push(`${BASE_URL}/${topic.region}/${topic.slug}/`);
  }

  for (const region of ["us", "ca"] as const) {
    const filtered = sortedTopics.filter((t) => t.region === region);
    const regionDir = path.join(PUBLIC_DIR, region);
    ensureDir(regionDir);
    fs.writeFileSync(path.join(regionDir, "index.html"), renderIndexPage(filtered, BASE_URL), "utf8");
  }

  fs.writeFileSync(path.join(PUBLIC_DIR, "index.html"), renderIndexPage(sortedTopics, BASE_URL), "utf8");

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf8");

  const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}/sitemap.xml\n`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), robotsTxt, "utf8");

  console.log(`Built ${sortedTopics.length} topic pages + JSON-LD + sitemap.xml + robots.txt`);
}

main();
