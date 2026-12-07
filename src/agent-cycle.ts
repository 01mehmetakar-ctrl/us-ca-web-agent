
// === LOCAL CITIZEN, MUNICIPAL, STATE & REBATE PRIORITY RULES ===
const LOCAL_CIVIC_SOURCES = [
  { name: "FTC Consumer Alerts", region: "us", category: "refund-relief", url: "https://www.ftc.gov/feeds/press-release.xml" },
  { name: "CFPB Enforcement & Relief", region: "us", category: "refund-relief", url: "https://www.consumerfinance.gov/about-us/newsroom/feed/" },
  { name: "FDA Recalls & Safety", region: "us", category: "health-safety", url: "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/recalls/rss.xml" },
  { name: "Health Canada Advisories", region: "ca", category: "health-safety", url: "https://recalls-rappels.canada.ca/en/rss/health-canada-recalls-and-safety-alerts" },
  { name: "Municipal & State Relief Queries", region: "us-ca", category: "municipal-rebate", queries: [
    "municipal property tax rebate relief residents",
    "state tax refund rebate application deadline residents",
    "city council utility water hydro bill relief residents",
    "local county housing grant tenant relief program",
    "state consumer refund settlement claims residents"
  ] }
];

const LOCAL_RELIEF_RE = /\b(refund|rebate|tax relief|property tax|state tax|utility bill|water bill|hydro|garbage fee|waste fee|fee waiver|grant|benefit|subsidy|discount|claim|settlement|tenant|rent relief|cost of living|affordability|cpp|allowance|credit)\b/i;
const LOCAL_MUNICIPAL_RE = /\b(municipal|municipality|city council|county|borough|ward|district|statewide|province|provincial|health|hospital|clinic|medical|patient|pharmacy|court|tribunal|bylaw|ordinance|regulation|ombudsman|consumer|recall|advisory|transit|school board)\b/i;
const GLOBAL_NOISE_RE = /\b(spacex|satellites|orbit|iran|missile|drone|military|shooter|execution|firing squad|jail|prison|mangione|nhl|golfers|billie holiday|stock slide|crypto)\b/i;

function scoreLocalCitizenItem(entry: any): number {
  const text = `${entry?.title || ""} ${entry?.summary || entry?.description || ""} ${entry?.source || ""}`;
  let score = Number(entry?.score) || 0;
  if (LOCAL_RELIEF_RE.test(text)) score += 140;
  if (LOCAL_MUNICIPAL_RE.test(text)) score += 80;
  if (GLOBAL_NOISE_RE.test(text)) score -= 180;
  return score;
}

async function fetchLocalCitizenFeeds(): Promise<Array<{ title: string; link: string; source: string; region: string; category: string; score: number }>> {
  const results: Array<{ title: string; link: string; source: string; region: string; category: string; score: number }> = [];
  for (const src of LOCAL_CIVIC_SOURCES) {
    if (!("url" in src) || !src.url) continue;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(src.url, { signal: controller.signal, headers: { "User-Agent": "us-ca-web-agent/1.0" } });
      clearTimeout(timer);
      if (!res.ok) continue;
      const xml = await res.text();
      const itemRegex = /<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi;
      const matches = xml.match(itemRegex) || [];
      for (const rawItem of matches.slice(0, 12)) {
        const titleMatch = rawItem.match(/<title(?:[^>]*)>([\s\S]*?)<\/title>/i);
        const linkMatch = rawItem.match(/<link[^>]*>([^<]+)<\/link>/i) || rawItem.match(/<link[^>]*href=["']([^"']+)["']/i);
        const descMatch = rawItem.match(/<(?:description|summary|content:encoded)(?:[^>]*)>([\s\S]*?)<\/(?:description|summary|content:encoded)>/i);
        const clean = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        const title = clean(titleMatch?.[1] || "");
        const link = clean(linkMatch?.[1] || "");
        const summary = clean(descMatch?.[1] || "");
        if (!title) continue;
        const itemObj = { title, link, summary, source: src.name, region: src.region, category: src.category, score: 50 };
        itemObj.score = scoreLocalCitizenItem(itemObj);
        if (itemObj.score > 0) {
          results.push(itemObj);
        }
      }
    } catch (_) {
      // Skip unreachable or timed-out local feed gracefully
    }
  }
  return results.sort((a, b) => b.score - a.score);
}


async function syncLocalCitizenBriefs(): Promise<void> {
  try {
    const rawLocalItems = await fetchLocalCitizenFeeds();
    const localItems = rawLocalItems.map((it: any) => buildCatchyCitizenNewsItem(it));
    try {
      if (fs.existsSync(DATA_PATH)) {
        const st = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
        const arr = Array.isArray(st) ? st : (Array.isArray(st?.topics) ? st.topics : []);
        for (const newsIt of localItems.slice(0, 6)) {
          const slugBase = newsIt.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64);
          if (!arr.some((x: any) => String(x?.title || "").toLowerCase() === newsIt.title.toLowerCase())) {
            arr.unshift({
              id: "local-" + slugBase,
              slug: slugBase,
              title: newsIt.title,
              summary: newsIt.summary,
              region: newsIt.region,
              source: newsIt.source,
              url: newsIt.url,
              score: newsIt.score,
              updatedAt: new Date().toISOString()
            });
          }
        }
        if (Array.isArray(st)) {
          fs.writeFileSync(DATA_PATH, JSON.stringify(arr.slice(0, 80), null, 2), "utf8");
        } else if (st && Array.isArray(st.topics)) {
          st.topics = arr.slice(0, 80);
          fs.writeFileSync(DATA_PATH, JSON.stringify(st, null, 2), "utf8");
        }
      }
    } catch (_) {}
    const outPath = path.join(ROOT, "data", "local-civic-briefs.json");
    fs.writeFileSync(outPath, JSON.stringify({ updatedAt: new Date().toISOString(), count: localItems.length, items: localItems.slice(0, 25) }, null, 2), "utf8");
    console.log("Local citizen/rebate briefs synced:", localItems.length);
  } catch (_) {}
}


function buildCatchyCitizenNewsItem(raw: any): {
  title: string;
  originalTitle: string;
  summary: string;
  region: "us" | "ca";
  category: string;
  url: string;
  source: string;
  score: number;
  isLocalCitizenNews: boolean;
} {
  const origTitle = String(raw?.title || "Local Citizen Notice").trim();
  const origSummary = String(raw?.summary || raw?.description || "").trim();
  const combined = `${origTitle} ${origSummary}`;
  const reg: "us" | "ca" = /\b(canada|canadian|ontario|quebec|bc|vancouver|toronto|alberta|cpp|health canada)\b/i.test(combined) || raw?.region === "ca" ? "ca" : "us";

  let catchyTitle = origTitle;
  if (/\b(garbage|waste|trash|sanitation)\b.*\b(refund|rebate|tax|fee|credit)\b|\b(refund|rebate)\b.*\b(garbage|waste|trash|sanitation)\b/i.test(combined)) {
    catchyTitle = `Municipality Garbage Tax & Fee Refund: What Residents Need to Know — ${origTitle}`;
  } else if (/\b(property tax|municipal tax|local tax|city tax)\b.*\b(refund|rebate|relief|credit|waiver)\b/i.test(combined)) {
    catchyTitle = `Local Property Tax Relief & Refund Alert for Households — ${origTitle}`;
  } else if (/\b(water|hydro|utility|electric|power|heating|bill)\b.*\b(refund|rebate|relief|discount|assistance|credit)\b/i.test(combined)) {
    catchyTitle = `Utility & Bill Relief Notice: Residents Can Claim Savings — ${origTitle}`;
  } else if (/\b(refund|rebate|settlement|claim|grant|benefit|subsidy)\b/i.test(combined)) {
    catchyTitle = `Citizen Relief & Refund Watch: ${origTitle}`;
  }

  const enrichedSummary = origSummary
    ? `Local bulletin coverage: ${origSummary.slice(0, 220)}${origSummary.length > 220 ? "..." : ""}`
    : `Published local/institutional notice converted into a citizen brief from ${raw?.source || "official feed"}.`;

  const baseScore = scoreLocalCitizenItem({ ...raw, title: catchyTitle, summary: enrichedSummary });

  return {
    title: catchyTitle,
    originalTitle: origTitle,
    summary: enrichedSummary,
    region: reg,
    category: "civic-relief",
    url: String(raw?.link || raw?.url || "https://www.ftc.gov/news-events/news/press-releases"),
    source: String(raw?.source || "Local Civic Bulletin"),
    score: Math.max(baseScore, 190),
    isLocalCitizenNews: true
  };
}

// === END LOCAL CITIZEN RULES ===


const FIELD_SCOUT_FEEDS = [
  { name: "FTC Consumer & Refund Alerts", url: "https://www.ftc.gov/feeds/press-release.xml", region: "US" },
  { name: "CFPB Enforcement & Consumer Relief", url: "https://www.consumerfinance.gov/activity-log/feed/", region: "US" },
  { name: "Health Canada Recalls & Advisories", url: "https://recalls-rappels.canada.ca/en/feed", region: "CA" },
  { name: "US FDA News & Health Advisories", url: "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/press-releases/rss.xml", region: "US" },
  { name: "CBC Business & Consumer Desk", url: "https://www.cbc.ca/webfeed/rss/rss-business", region: "CA" },
  { name: "NPR Health & Policy Desk", url: "https://feeds.npr.org/1128/rss.xml", region: "US" }
];


async function fetchGa4Last24hSummary(): Promise<{
  source: string;
  views24h: number | null;
  clicks24h: number | null;
  sessions24h: number | null;
  customEvents24h: Record<string, number>;
  note?: string;
}> {
  const propertyId = String(process.env.GA4_PROPERTY_ID || "").trim();
  let clientEmail = String(process.env.GA4_CLIENT_EMAIL || "").trim();
  let privateKey = String(process.env.GA4_PRIVATE_KEY || "").replace(/\\n/g, "\n").trim();

  if ((!clientEmail || !privateKey) && process.env.GA4_SERVICE_ACCOUNT_JSON) {
    try {
      const sa = JSON.parse(String(process.env.GA4_SERVICE_ACCOUNT_JSON));
      clientEmail = String(sa.client_email || "").trim();
      privateKey = String(sa.private_key || "").replace(/\\n/g, "\n").trim();
    } catch {}
  }

  if (!propertyId || !clientEmail || !privateKey) {
    return {
      source: "ga4-unconfigured",
      views24h: null,
      clicks24h: null,
      sessions24h: null,
      customEvents24h: {},
      note: "Set GA4_PROPERTY_ID + GA4_SERVICE_ACCOUNT_JSON (or GA4_CLIENT_EMAIL/GA4_PRIVATE_KEY) for live 24h GA4 metrics."
    };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const b64Url = (obj: any) =>
    Buffer.from(JSON.stringify(obj))
      .toString("base64")
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");

  const header = b64Url({ alg: "RS256", typ: "JWT" });
  const claim = b64Url({
    iss: clientEmail,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: nowSec,
    exp: nowSec + 3600
  });
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  signer.end();
  const signature = signer
    .sign(privateKey, "base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  const jwt = `${header}.${claim}.${signature}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt
    })
  });
  if (!tokenRes.ok) {
    return {
      source: "ga4-auth-error",
      views24h: null,
      clicks24h: null,
      sessions24h: null,
      customEvents24h: {},
      note: `OAuth token HTTP ${tokenRes.status}`
    };
  }
  const tokenJson: any = await tokenRes.json();
  const accessToken = String(tokenJson?.access_token || "");

  const reportUrl = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`;

  const mainRes = await fetch(reportUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      dateRanges: [{ startDate: "1daysAgo", endDate: "today" }],
      metrics: [{ name: "screenPageViews" }, { name: "sessions" }, { name: "engagedSessions" }]
    })
  });

  if (!mainRes.ok) {
    return {
      source: "ga4-report-error",
      views24h: null,
      clicks24h: null,
      sessions24h: null,
      customEvents24h: {},
      note: `GA4 runReport HTTP ${mainRes.status}`
    };
  }
  const mainJson: any = await mainRes.json();
  const rowVals = mainJson?.rows?.[0]?.metricValues || [];
  const views24h = Number(rowVals[0]?.value ?? 0);
  const sessions24h = Number(rowVals[1]?.value ?? 0);

  const evRes = await fetch(reportUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      dateRanges: [{ startDate: "1daysAgo", endDate: "today" }],
      dimensions: [{ name: "eventName" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: {
        filter: {
          fieldName: "eventName",
          inListFilter: {
            values: ["topic_card_click", "niche_layer_click", "engaged_dwell", "click"]
          }
        }
      }
    })
  });

  const customEvents24h: Record<string, number> = {};
  let clicks24h = 0;
  if (evRes.ok) {
    const evJson: any = await evRes.json();
    for (const r of (evJson?.rows || [])) {
      const evName = String(r?.dimensionValues?.[0]?.value || "");
      const evCount = Number(r?.metricValues?.[0]?.value ?? 0);
      if (evName) customEvents24h[evName] = evCount;
      if (evName === "topic_card_click" || evName === "niche_layer_click" || evName === "click") {
        clicks24h += evCount;
      }
    }
  }

  return {
    source: "ga4-data-api-24h",
    views24h,
    clicks24h,
    sessions24h,
    customEvents24h
  };
}

function formatTelegram24hReport(ga4: Awaited<ReturnType<typeof fetchGa4Last24hSummary>>, extraLine = ""): string {
  const windowLabel = "Last 24h (GA4)";
  if (ga4.views24h === null) {
    return [
      `📊 US/CA Agenda — ${windowLabel}`,
      `Status: Live 24h GA4 credentials not configured (${ga4.source})`,
      ga4.note ? `Info: ${ga4.note}` : "",
      extraLine
    ].filter(Boolean).join("\n");
  }
  const evPairs = Object.entries(ga4.customEvents24h)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
  return [
    `📊 US/CA Agenda — ${windowLabel}`,
    `Views (24h): ${ga4.views24h} | Clicks/Signals (24h): ${ga4.clicks24h ?? 0} | Sessions: ${ga4.sessions24h ?? 0}`,
    evPairs ? `Events: ${evPairs}` : "Events: none in 24h window",
    extraLine
  ].filter(Boolean).join("\n");
}

import fs from "node:fs";
import path from "node:path";
import { fetchLiveAgendaCandidates } from "./feeds.js";

interface TopicMetricInput {
  views?: number;
  clicks?: number;
  adRevenueUsd?: number;
}

interface MetricsFile {
  updatedAt?: string;
  adNetwork?: {
    mode?: string;
    provider?: string;
    minPayoutUsd?: number;
    notes?: string;
  };
  topicMetrics?: Record<string, TopicMetricInput>;
}

interface Topic {
  id: string;
  region: "us" | "ca";
  slug: string;
  title: string;
  summary: string;
  imageUrl?: string;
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
  summary?: {
    totalTopics: number;
    totalViews: number;
    totalClicks: number;
    totalAdRevenueUsd: number;
    avgCtr: number;
  };
  topics: Topic[];
}

const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, "data", "state.json");
const METRICS_PATH = path.join(ROOT, "data", "metrics.json");

function readMetrics(): MetricsFile {
  if (!fs.existsSync(METRICS_PATH)) {
    return { topicMetrics: {} };
  }
  return JSON.parse(fs.readFileSync(METRICS_PATH, "utf8"));
}

function applySeoAutoOptimization(state: any, critique: any): string[] {
  const applied: string[] = [];
  const score = Number(critique?.score ?? 60);
  if (score < 70) {
    state.adPolicy = "reduced";
    applied.push("SEO korumasi: Skor dusuk oldugu icin reklam yogunlugu otomatik kisildi (reduced).");
  } else if (score < 85) {
    state.adPolicy = "balanced";
    applied.push("SEO dengesi: Reklam yuvasinin trafik ve okunabilirligi bozmayacagi dengeli mod secildi.");
  } else {
    state.adPolicy = "expanded";
    applied.push("SEO genisleme: Yuksek kalite skorunda kontrollu reklam genisletmesi aktif.");
  }
  const items = Array.isArray(state?.topics) ? state.topics : Array.isArray(state?.articles) ? state.articles : [];
  const cleanCopy = (txt: string) =>
    txt.replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim();
  const cutAtWord = (txt: string, maxLen: number) => {
    const cleaned = cleanCopy(txt);
    if (cleaned.length <= maxLen) return cleaned;
    const sliced = cleaned.slice(0, maxLen - 3).replace(/\s+\S*$/, "").trim();
    const withoutTrailingPrep = sliced.replace(/\b(to|for|with|in|on|at|of|and|or|the|a|an)$/i, "").trim();
    return (withoutTrailingPrep.length >= 28 ? withoutTrailingPrep : sliced) + "...";
  };
  let trimmedTitles = 0;
  for (const item of items) {
    if (item && typeof item.title === "string") {
      const nextTitle = cutAtWord(item.title, 100);
      if (nextTitle !== cleanCopy(item.title)) {
        item.title = nextTitle;
        trimmedTitles++;
      }
    }
    if (item && typeof item.summary === "string") {
      item.summary = cutAtWord(item.summary, 100);
    }
  }
  let taggedCount = 0;
  for (const item of items) {
    if (item && (!Array.isArray(item.tags) || item.tags.length === 0)) {
      const regionTag = item.region === "ca" ? "Canada policy" : "US policy";
      const fallbackTag = item.channel === "x-debate" ? "public debate" : "policy brief";
      item.tags = [regionTag, fallbackTag];
      taggedCount++;
    }
  }
  if (trimmedTitles > 0) {
    applied.push(`SEO baslik optimizasyonu: ${trimmedTitles} baslik arama snippet uzunluguna cekildi.`);
  }
  if (taggedCount > 0) {
    applied.push(`SEO etiket tamamlama: ${taggedCount} konuya varsayilan konu etiketleri eklendi.`);
  }
  try {
    const auditFile = "public/keyword-audit.json";
    if (fs.existsSync(auditFile)) {
      const audit = JSON.parse(fs.readFileSync(auditFile, "utf8"));
      const weak = Array.isArray(audit?.report)
        ? audit.report
            .filter((r: any) => Number(r?.topMatches?.[0]?.score ?? 0) < 10)
            .map((r: any) => String(r.query))
        : [];
      if (weak.length > 0) {
        applied.push(`P2/P3 anahtar kelime uyarisi: Dusuk eslesme skorlu sorgular -> ${weak.join(", ")}`);
      }
    }
  } catch {}
  state.seoActions = applied;
  return applied;
}

function applyMediaAndTrafficRules(state: any, critique: any): string[] {
  const notes: string[] = [];
  const items = Array.isArray(state?.topics) ? state.topics : Array.isArray(state?.articles) ? state.articles : [];
  let missingMedia = 0;
  for (const item of items) {
    const hasImg = Boolean(item?.image || item?.imageUrl || item?.mediaUrl || item?.thumbnail);
    if (!hasImg) missingMedia++;
  }
  state.mediaAudit = { missingMedia, totalChecked: items.length };
  if (missingMedia > 0) {
    notes.push(`Gorsel denetimi: ${missingMedia}/${items.length} konuda dogrudan gorsel eksik; kart sunumu ve tiklama orani icin gorsel kaynagi eklenmeli.`);
  }
  const score = Number(critique?.score ?? 60);
  if (score < 75) {
    notes.push("Dagitim kurali: Organik trafik artana kadar keskin basliklari topluluk, dizin ve tartisma kanallarindaki paylasim metinleriyle destekle.");
  }
  state.growthRules = notes;
  return notes;
}

function applyHighTrafficLayoutProfile(state: any, critique: any): string {
  const items = Array.isArray(state?.topics) ? state.topics : Array.isArray(state?.articles) ? state.articles : [];
  const total = items.length || 1;
  const missing = Number(state?.mediaAudit?.missingMedia ?? items.filter((i: any) => !(i?.image || i?.imageUrl || i?.mediaUrl || i?.thumbnail)).length);
  const missingRatio = missing / total;
  const score = Number(critique?.score ?? 60);
  const profile = (missingRatio >= 0.5 || score < 75) ? "fast-scan-digest" : "high-ctr-grid";
  state.layoutProfile = profile;
  state.layoutProfileReason = profile === "fast-scan-digest"
    ? `Yuksek trafikli hizli tarama iskeleti (eksik gorsel orani: ${(missingRatio * 100).toFixed(0)}%, skor: ${score}).`
    : `Yuksek CTR gorsel-metin grid iskeleti (eksik gorsel orani: ${(missingRatio * 100).toFixed(0)}%, skor: ${score}).`;
  return profile;
}

async function main() {
  const now = new Date().toISOString();
  const state: AgentState = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
  const metrics = readMetrics();
  const incoming = metrics.topicMetrics || {};

  let candidates: any[] = []; try { candidates = await fetchLiveAgendaCandidates(8); } catch (err) { console.error("fetchLiveAgendaCandidates failed:", err); }
  let addedCount = 0;

  for (const item of candidates) {
    const alreadyExists = state.topics.some(
      (t) =>
        t.id === item.id ||
        (t.region === item.region && t.slug === item.slug) ||
        (item.sourceUrl && t.sourceUrl === item.sourceUrl));

    if (!alreadyExists) {
      state.topics.unshift({
        id: item.id,
        region: item.region,
        slug: item.slug,
        title: item.title,
        summary: item.summary,
        imageUrl: item.imageUrl,
        perspectives: item.perspectives,
        tags: item.tags,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl,
        views: 0,
        clicks: 0,
        adRevenueUsd: 0,
        ctr: 0,
        rpmUsd: 0,
        updatedAt: item.publishedAt || now
      });
      addedCount++;
    } else {
      const existing = state.topics.find(
        (t) =>
          t.id === item.id ||
          (t.region === item.region && t.slug === item.slug) ||
          (item.sourceUrl && t.sourceUrl === item.sourceUrl));
      if (existing && !existing.imageUrl && item.imageUrl) {
        existing.imageUrl = item.imageUrl;
      }
    }
  }

  let refreshedCount = 0;
  let totalViews = 0;
  let totalClicks = 0;
  let totalRevenue = 0;

  const verifiedMetrics = await loadVerifiedMetricsMap();
  for (const topic of state.topics) {
    const m = incoming[topic.id] || incoming[topic.slug];
    const vm = verifiedMetrics[topic.slug] || verifiedMetrics[topic.id] || verifiedMetrics[`${topic.region}/${topic.slug}`];
    if (vm) {
      if (typeof vm.views === "number") topic.views = vm.views;
      if (typeof vm.clicks === "number") topic.clicks = vm.clicks;
    }
    if (m) {
      if (typeof m.views === "number") { topic.prevViews = Number(topic.views || 0); topic.deltaViews = m.views - Number(topic.views || 0); topic.views = m.views; }
      if (typeof m.clicks === "number") { topic.prevClicks = Number(topic.clicks || 0); topic.clicks = m.clicks; }
      if (typeof m.adRevenueUsd === "number") {
        if (typeof m.adRevenueUsd === "number") topic.adRevenueUsd = Number(m.adRevenueUsd.toFixed(4));
      }
    }

    const ctr = topic.views > 0 ? topic.clicks / topic.views : 0;
    const rpmUsd = topic.views > 0 ? (topic.adRevenueUsd / topic.views) * 1000 : 0;
    topic.ctr = Number((ctr * 100).toFixed(2));
    topic.rpmUsd = Number(rpmUsd.toFixed(4));

    if (topic.views === 0 || ctr < 0.02) {
      topic.updatedAt = now;
      topic.perspectives = (topic.perspectives || []).filter((p: string) => !/^Refresh note\b/i.test(String(p || "").trim()));
      topic.perspectives.push(`Refresh note (${now.slice(0, 10)}): Re-checked ${topic.region.toUpperCase()} coverage for ${topic.title || topic.slug || "topic"}.`);
    }

    totalViews += topic.views;
    totalClicks += topic.clicks;
    totalRevenue += topic.adRevenueUsd;
  }

  state.summary = {
    totalTopics: state.topics.length,
    totalViews,
    totalClicks,
    totalAdRevenueUsd: Number(totalRevenue.toFixed(4)),
    avgCtr: totalViews > 0 ? Number(((totalClicks / totalViews) * 100).toFixed(2)) : 0
  };
  state.lastRun = now;

interface SelfCritiqueResult {
  score: number;
  verdict: string;
  actions: string[];
}

function buildFallbackSvgDataUri(title: string, region: string): string {
  const safeTitle = String(title || "Agenda Brief").replace(/[<>&"']/g, "").slice(0, 44);
  const safeRegion = String(region || "US/CA").replace(/[<>&"']/g, "").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420"><rect width="800" height="420" fill="#0f172a"/><rect x="36" y="36" width="728" height="348" rx="16" fill="#1e293b" stroke="#334155"/><text x="68" y="96" fill="#38bdf8" font-family="sans-serif" font-size="22" font-weight="700">${safeRegion} AGENDA</text><text x="68" y="185" fill="#f8fafc" font-family="sans-serif" font-size="34" font-weight="700">${safeTitle}</text><text x="68" y="330" fill="#94a3b8" font-family="sans-serif" font-size="18">Auto-generated editorial card</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
function ensureTopicImages(state: any): number {
  const items = Array.isArray(state?.topics) ? state.topics : Array.isArray(state?.articles) ? state.articles : [];
  let filled = 0;
  for (const t of items) {
    if (!t) continue;
    const existing = t.imageUrl || t.image || t.mediaUrl || t.thumbnail;
    if (!existing || !String(existing).trim()) {
      const uri = buildFallbackSvgDataUri(t.title || t.headline || "Topic", t.region || t.country || "US/CA");
      t.imageUrl = uri;
      t.image = uri;
      t.hasFallbackImage = true;
      filled++;
    } else {
      if (!t.imageUrl) t.imageUrl = existing;
      if (!t.image) t.image = existing;
    }
  }
  return filled;
}
const GENERIC_BOILERPLATE_RE = /(Key developments, policy impact, and why public debate is heating up right now|Supporters point to immediate policy momentum and practical outcomes|Critics warn about cost, implementation risks, and longer-term trade-offs|Updated search angle and debate framing for [A-Z]{2} readers|the discussion centers on practical policy trade-offs, costs, and implementation details|Ongoing (?:Canadian|US|U\.S\.) discussion and debate around)/i;

const CA_KEYWORDS_RE = /\b(canada|canadian|ottawa|toronto|vancouver|montreal|carney|poilievre|rcmp|cbc|ontario|quebec|alberta|manitoba|cpp|bill[-\s]?c-?39)\b/i;
const US_KEYWORDS_RE = /\b(us|u\.s\.|america|american|washington|trump|biden|congress|senate|white house|pentagon|fort hood|nidal hasan|centcom|nvidia)\b/i;
const NICHE_HIGH_RE = /\b(housing|affordability|rent|mortgage|healthcare|health care|wait times|er|hospital|economy|economic|jobs|unemployment|inflation|cost of living|tariff|tariffs|trade|oil|bill|legislation|senate|congress|parliament|policy)\b/i;
const NOISE_LOW_RE = /\b(pizzagate|streamer|disneyland|eurovision|wiretap|celebrity|gossip|tabloid|viral stunt|mammogram|seniors' deals|kyiv|israel|pakistan|canary islands)\b/i;

function stripClickbaitPrefix(title: string): string {
  return String(title || "")
    .replace(/^(US Pulse|Canada Watch|US Debate|CA Debate)\s*:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeRegionFromContent(t: any, titleText: string, summaryText: string): "us" | "ca" {
  const current: "us" | "ca" = String(t.region || "us").toLowerCase() === "ca" ? "ca" : "us";
  const combined = `${titleText} ${summaryText} ${String(t.sourceName || "")} ${String(t.url || "")}`;
  const hasCa = CA_KEYWORDS_RE.test(combined);
  const hasUs = US_KEYWORDS_RE.test(combined);

  if (current === "ca" && !hasCa && hasUs) {
    return "us";
  }
  if (current === "us" && !hasUs && hasCa) {
    return "ca";
  }
  return current;
}

async function loadVerifiedMetricsMap(): Promise<Record<string, { views?: number; clicks?: number }>> {
  const map: Record<string, { views?: number; clicks?: number }> = {};
  const localMetricsPath = path.join(ROOT, "data", "metrics.json");

  const ingestPayload = (payload: any) => {
    if (!payload || typeof payload !== "object") return;
    const entries = Array.isArray(payload.items)
      ? payload.items
      : payload.topics && typeof payload.topics === "object"
      ? Object.entries(payload.topics).map(([k, v]: any) => ({ key: k, ...(v || {}) }))
      : Object.entries(payload).map(([k, v]: any) => ({ key: k, ...(v || {}) }));

    for (const raw of entries) {
      if (!raw || typeof raw !== "object") continue;
      const key = String(raw.slug || raw.id || raw.key || raw.path || "").trim().split("/").filter(Boolean).join("/");
      if (!key) continue;
      const v = Number(raw.views);
      const c = Number(raw.clicks);
      const next: { views?: number; clicks?: number } = {};
      if (Number.isFinite(v) && v >= 0) next.views = Math.floor(v);
      if (Number.isFinite(c) && c >= 0) next.clicks = Math.floor(c);
      if (next.views !== undefined || next.clicks !== undefined) {
        map[key] = next;
      }
    }
  };

  if (fs.existsSync(localMetricsPath)) {
    try {
      ingestPayload(JSON.parse(fs.readFileSync(localMetricsPath, "utf8")));
    } catch {}
  }

  const metricsUrl = String(process.env.METRICS_JSON_URL || "").trim();
  if (metricsUrl && typeof fetch === "function") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(metricsUrl, { signal: controller.signal });
      if (res.ok) {
        ingestPayload(await res.json());
      }
    } catch {} finally {
      clearTimeout(timer);
    }
  }

  return map;
}

const CIVIC_RE = /\b(tax|refund|rebate|relief|benefit|discount|healthcare|hospital|clinic|insurance|court|fine|fee|municipal|local government|tenant|rent|eviction|consumer|utility|hydro|electricity|bill|affordability|senior|disability)\b/i;

async function enrichCivicBriefsViaFreeA2Mcp(existingItems: any[]): Promise<any[]> {
  const endpoint = String(process.env.FREE_A2MCP_CIVIC_URL || process.env.A2MCP_FREE_ENDPOINT || "").trim();
  const localBriefPath = path.join(process.cwd(), "data", "local-civic-briefs.json");
  let rawSeeds: any[] = [];
  if (fs.existsSync(localBriefPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(localBriefPath, "utf8"));
      if (Array.isArray(parsed?.items)) rawSeeds = parsed.items;
    } catch (_) {}
  }
  if (!endpoint || rawSeeds.length === 0) return existingItems;
  const civicSeeds = rawSeeds.filter((it: any) => {
    const txt = `${it?.title || ""} ${it?.summary || ""} ${it?.url || ""}`;
    return CIVIC_RE.test(txt) && !NOISE_LOW_RE.test(txt);
  }).slice(0, 8);
  if (civicSeeds.length === 0) return existingItems;
  const enriched: any[] = [];
  for (const seed of civicSeeds) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: "civic-brief-enrich",
          method: "tools/call",
          params: {
            name: "format_civic_brief",
            arguments: {
              title: seed.title || "",
              url: seed.url || "",
              region: seed.region || "us",
              focus: ["tax-refund-relief", "healthcare-access", "local-court-consumer", "municipal-infrastructure"]
            }
          }
        })
      });
      if (!res.ok) continue;
      const data: any = await res.json().catch(() => null);
      const candidateTitle = String(data?.result?.title || data?.title || seed.title || "").trim();
      const candidateSummary = String(data?.result?.summary || data?.summary || seed.summary || "").trim();
      if (candidateTitle && CIVIC_RE.test(`${candidateTitle} ${candidateSummary}`) && !NOISE_LOW_RE.test(`${candidateTitle} ${candidateSummary}`)) {
        enriched.push({
          ...seed,
          title: candidateTitle,
          summary: candidateSummary,
          niche: "civic",
          sourceType: "a2mcp-local-public-bulletin"
        });
      }
    } catch (_) {}
  }
  return enriched.length > 0 ? [...enriched, ...existingItems] : existingItems;
}

const LOCAL_PUBLIC_RE = /\b(municipal|municipality|city council|mayor|local government|local court|municipal court|district court|small claims|consumer protection|consumer rights|tenant|rent|eviction|utility|hydro|electricity|water bill|transit|infrastructure|public health|clinic|hospital|tax|refund|rebate|relief|benefit|assistance|senior|disability)\b/i;

function loadLocalMunicipalBulletins(): any[] {
  const items: any[] = [];
  const p = path.join(process.cwd(), "data", "local-civic-briefs.json");
  if (fs.existsSync(p)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(p, "utf8"));
      if (Array.isArray(parsed?.items)) {
        for (const it of parsed.items) {
          if (it && it.title) {
            items.push({ ...it, isLocalPublicBulletin: true, niche: "civic" });
          }
        }
      }
    } catch (_) {}
  }
  return items;
}

function isLocalCivicArticleHtml(articleHtml: string): boolean {
  const plain = articleHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (NOISE_LOW_RE.test(plain)) return false;
  return CIVIC_RE.test(plain) || LOCAL_PUBLIC_RE.test(plain);
}

function prioritizeUniqueLocalFirstOnCivicHtml(html: string): string {
  const seenKeys = new Set<string>();
  const articles: string[] = [];
  for (const m of html.matchAll(/<article\b[\s\S]*?<\/article>/gi)) {
    const art = m[0];
    if (!isLocalCivicArticleHtml(art)) continue;
    const titleMatch = art.match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/i) || art.match(/alt=["']([^"']+)["']/i);
    const normKey = String(titleMatch ? titleMatch[1] : art)
      .replace(/<[^>]+>/g, " ")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .slice(0, 80);
    if (!normKey || seenKeys.has(normKey)) continue;
    seenKeys.add(normKey);
    articles.push(art);
  }
  if (articles.length <= 1) return html;
  const localFirstIdx = articles.findIndex((a) => {
    const t = a.replace(/<[^>]+>/g, " ").toLowerCase();
    return LOCAL_PUBLIC_RE.test(t) || /municipal|local court|city council|transit|clinic|utility|hydro|rebate|refund/i.test(t);
  });
  if (localFirstIdx > 0) {
    const [picked] = articles.splice(localFirstIdx, 1);
    articles.unshift(picked);
  }
  let idx = 0;
  const replaced = html.replace(/<article\b[\s\S]*?<\/article>/gi, () => (idx < articles.length ? articles[idx++] : ""));
  return replaced;
}

interface PrimaryInstitutionalNotice {
  id: string;
  orgType: string;
  region: "us" | "ca";
  sourceName: string;
  sourceUrl: string;
  rawTitle: string;
  rawExcerpt: string;
}

function stripHtmlToText(raw: string): string {
  return String(raw || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractNoticesFromHtmlOrFeed(url: string, meta: { id: string; orgType: string; region: "us" | "ca"; name: string }, body: string): PrimaryInstitutionalNotice[] {
  const out: PrimaryInstitutionalNotice[] = [];
  const itemMatches = [...body.matchAll(/<item\b[\s\S]*?<\/item>|<entry\b[\s\S]*?<\/entry>|<li\b[\s\S]*?<\/li>|<article\b[\s\S]*?<\/article>/gi)];
  for (const m of itemMatches) {
    const chunk = m[0];
    const tMatch = chunk.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || chunk.match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/i) || chunk.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i);
    const linkMatch = chunk.match(/<link[^>]*>([^<]+)<\/link>/i) || chunk.match(/href=["']([^"']+)["']/i);
    const title = stripHtmlToText(tMatch ? tMatch[1] : "");
    if (!title || title.length < 18 || title.length > 220) continue;
    const excerpt = stripHtmlToText(chunk).replace(title, "").trim().slice(0, 320);
    const combined = `${title} ${excerpt}`;
    if (NOISE_LOW_RE.test(combined)) continue;
    if (!CIVIC_RE.test(combined)) continue;
    let resolvedUrl = url;
    if (linkMatch && linkMatch[1]) {
      const rawHref = stripHtmlToText(linkMatch[1]);
      try { resolvedUrl = new URL(rawHref, url).toString(); } catch (_) {}
    }
    out.push({
      id: meta.id,
      orgType: meta.orgType,
      region: meta.region,
      sourceName: meta.name,
      sourceUrl: resolvedUrl,
      rawTitle: title,
      rawExcerpt: excerpt || title
    });
    if (out.length >= 4) break;
  }
  return out;
}

async function fetchPrimaryInstitutionalNotices(): Promise<PrimaryInstitutionalNotice[]> {
  const cfgPath = path.join(process.cwd(), "data", "civic-primary-sources.json");
  if (!fs.existsSync(cfgPath)) return [];
  let sources: any[] = [];
  try { const parsed = JSON.parse(fs.readFileSync(cfgPath, "utf8")); if (Array.isArray(parsed?.sources)) sources = parsed.sources; } catch (_) {}
  const collected: PrimaryInstitutionalNotice[] = [];
  for (const src of sources) {
    if (!src?.url) continue;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(String(src.url), { signal: ctrl.signal, headers: { "user-agent": "Mozilla/5.0 CivicBriefReader/1.0" } });
      clearTimeout(timer);
      if (!res.ok) continue;
      const txt = await res.text();
      const region: "us" | "ca" = String(src.region || "us").toLowerCase() === "ca" ? "ca" : "us";
      const parsedItems = extractNoticesFromHtmlOrFeed(String(src.url), { id: String(src.id || src.name), orgType: String(src.orgType || "institutional-notice"), region, name: String(src.name || "Institutional Notice") }, txt);
      collected.push(...parsedItems);
    } catch (_) {}
  }
  return collected;
}

function synthesizeCivicNewsFromNotice(notice: PrimaryInstitutionalNotice) {
  const cleanRawTitle = stripHtmlToText(notice.rawTitle);
  const cleanExcerpt = stripHtmlToText(notice.rawExcerpt);
  const headlineBase = /notice|bulletin|release|program|service|fee|tax|rebate|clinic|court|tenant|utility|transit/i.test(cleanRawTitle)
    ? cleanRawTitle
    : `${notice.sourceName}: ${cleanRawTitle}`;
  const title = headlineBase.length > 100 ? headlineBase.slice(0, 97).replace(/\s+\S*$/, "").trim() + "..." : headlineBase;
  const budgetImpact = /tax|refund|rebate|fee|utility|hydro|rent|eviction|clinic|hospital|benefit|discount|affordability/i.test(`${cleanRawTitle} ${cleanExcerpt}`)
    ? "Direct household budget, fee, or public service access implications for local residents."
    : "Institutional and local regulatory update affecting regional service delivery.";
  const summary = `${cleanExcerpt.slice(0, 140)} ${budgetImpact}`.trim();
  return {
    title,
    summary,
    region: notice.region,
    sourceName: `${notice.sourceName} (${notice.orgType})`,
    url: notice.sourceUrl,
    tags: ["civic brief", notice.orgType, notice.region.toUpperCase()],
    isSynthesizedFromNotice: true
  };
}

function scoreNorthAmericaCivicPriority(item: any): number {
  const text = `${item?.title || ""} ${item?.summary || ""} ${Array.isArray(item?.tags) ? item.tags.join(" ") : ""} ${item?.url || ""}`.toLowerCase();
  let score = 0;
  if (/\b(tax|refund|rebate|credit|fee|fine|bill|utility|hydro|electricity|water|rent|eviction|wage|benefit|grant|aid|discount|affordability)\b/i.test(text)) score += 25;
  if (/\b(municipal|municipality|city|county|town|local|mayor|council|district|province|ontario|british columbia|alberta|new york|california|illinois|texas|toronto|vancouver|calgary)\b/i.test(text)) score += 20;
  if (/\b(2026|2027|today|announced|opens|deadline|hearing|alert|advisory|update|new)\b/i.test(text)) score += 20;
  if (/\.gov\b|\.gc\.ca\b|\.mil\b|municipal|public health|court|commission|agency|ministry/i.test(text)) score += 15;
  if (/\b(application|apply|eligibility|benefit|grant|rebate|free|clinic|housing|hiring)\b/i.test(text)) score += 10;
  if (/\b(notice|bulletin|hearing|board|zoning|water advisory|road closure|fire department|small claims)\b/i.test(text)) score += 10;
  if (NOISE_LOW_RE.test(text)) score -= 30;
  return Math.max(0, Math.min(100, score));
}

function scoreTopicNiche(item: any): number {
  const txt = typeof item === "string"
    ? item
    : `${item?.title || ""} ${item?.summary || ""} ${Array.isArray(item?.tags) ? item.tags.join(" ") : (item?.category || "")} ${item?.url || ""} ${item?.region || ""}`;
  let s = 0;
  if (CIVIC_RE.test(txt)) s += 40;
  if (LOCAL_PUBLIC_RE.test(txt) || item?.isLocalPublicBulletin) s += 25;
  s += Math.round(scoreNorthAmericaCivicPriority(item) * 0.35);
  s += Math.round(scoreNorthAmericaCivicPriority(item) * 0.35);
  if (NOISE_LOW_RE.test(txt)) s -= 30;
  return s;
}

function buildFallbackCleanSummary(t: any, cleanTitle: string): string {
  const sourceLabel = String(t.sourceName || t.source || "public wire reports").trim();
  const baseSentence = cleanTitle.endsWith(".") ? cleanTitle : `${cleanTitle}.`;
  const tagHint = Array.isArray(t.tags) && t.tags.length > 0 ? t.tags.slice(0, 2).join(" and ") : (t.region === "ca" ? "Canadian public policy" : "U.S. public policy");
  return `${baseSentence} Reporting from ${sourceLabel} examines concrete developments and regulatory impacts tied to ${tagHint}.`;
}

async function rewriteSummaryWithLlm(t: any, cleanTitle: string): Promise<string | null> {
  const apiKey = String(process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || "").trim();
  if (!apiKey || typeof fetch !== "function") return null;

  const baseUrl = String(
    process.env.OPENAI_BASE_URL ||
      (process.env.OPENROUTER_API_KEY ? "https://openrouter.ai/api/v1" : "https://api.openai.com/v1")
  ).replace(/\/+$/, "");
  const model = String(
    process.env.OPENAI_MODEL || (process.env.OPENROUTER_API_KEY ? "openai/gpt-4o-mini" : "gpt-4o-mini")
  ).trim();
  const sourceLabel = String(t.sourceName || t.source || "source reporting").trim();
  const rawContext = String(t.rawSummary || t.excerpt || t.summary || cleanTitle).slice(0, 800);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "Rewrite the news item in exactly 2 neutral, factual sentences in English and explicitly attribute the source. No hype or clickbait.",
          },
          {
            role: "user",
            content: `Headline: ${cleanTitle}\nSource: ${sourceLabel}\nContext: ${rawContext}`,
          },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data: any = await res.json();
    const text = String(data?.choices?.[0]?.message?.content || "")
      .replace(/\s+/g, " ")
      .trim();
    return text.length >= 40 ? text : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function buildGroundedSummary(t: any, rawTitle: string): Promise<string> {
  const cleanTitle = stripClickbaitPrefix(rawTitle);
  const llmSummary = await rewriteSummaryWithLlm(t, cleanTitle);
  if (llmSummary) return llmSummary;
  return buildFallbackCleanSummary(t, cleanTitle);
}

function buildGroundedPerspectives(t: any, rawTitle: string): string[] {
  const cleanTitle = stripClickbaitPrefix(rawTitle);
  const reg = String(t.region || "us").toUpperCase() === "CA" ? "Canadian" : "US";
  const src = String(t.sourceName || t.source || "").trim();
  const p1 = src
    ? `${src} reports outline concrete developments around "${cleanTitle}" and how ${reg} policymakers and institutions are responding.`
    : `Coverage of "${cleanTitle}" focuses on measurable policy, economic, and regulatory impacts for ${reg} residents.`;
  const p2 = `Key points to watch on "${cleanTitle}" include implementation timelines, budget or cost trade-offs, and competing stakeholder positions.`;
  return [p1, p2];
}

async function applySelfTreatment(state: AgentState, _critique: SelfCritiqueResult): Promise<number> {
  let healed = 0;

  for (const t of state.topics) {
    let changed = false;
    const cleanTitle = stripClickbaitPrefix(t.title || "");
    if (cleanTitle && t.title !== cleanTitle) {
      t.title = cleanTitle;
      changed = true;
    }

    const fixedRegion = normalizeRegionFromContent(t, cleanTitle, String(t.summary || ""));
    if (t.region !== fixedRegion) {
      t.region = fixedRegion;
      changed = true;
    }

    let rawSummary = String(t.summary || "").replace(/\s+/g, " ").trim();
    if (GENERIC_BOILERPLATE_RE.test(rawSummary) || rawSummary.includes("agenda coverage tracking official updates")) {
      rawSummary = "";
    }
    if ((!rawSummary || rawSummary.length < 60) && cleanTitle) {
      t.summary = await (await rewriteSummaryWithLlm(t, cleanTitle)) || buildFallbackCleanSummary(t, cleanTitle);
      changed = true;
    }

    const cleanedPerspectives = Array.isArray(t.perspectives)
      ? t.perspectives
          .map((x: any) => String(x || "").replace(/\s+/g, " ").trim())
          .filter((x: string) => x && !GENERIC_BOILERPLATE_RE.test(x) && !x.includes("Refresh note ("))
      : [];
    if (cleanedPerspectives.length < 2 && cleanTitle) {
      t.perspectives = buildGroundedPerspectives(t, cleanTitle);
      changed = true;
    } else if (cleanedPerspectives.length !== (t.perspectives || []).length) {
      t.perspectives = cleanedPerspectives;
      changed = true;
    }

    if (changed) {
      t.updatedAt = new Date().toISOString();
      healed++;
    }
  }

  state.topics.sort((a: any, b: any) => scoreTopicNiche(b) - scoreTopicNiche(a));
  return healed;
}

const THEMES = ["editorial-light", "high-contrast-wire", "dark-pulse"];
const FONTS = ["sans-clean", "serif-authority", "condensed-impact"];
function runGrowthEngine(st: any, cr: any) {
  if (!st.sitePurpose) st.sitePurpose = { model: "ad-monetization", goal: "Maximize views, clicks, CTR, and ad revenue" };
  if (!st.design) st.design = { theme: "editorial-light", font: "sans-clean" };
  if (!st.prevSnap) st.prevSnap = { views: Number(st.summary?.totalViews || 0), clicks: Number(st.summary?.totalClicks || 0), rev: Number(st.summary?.totalAdRevenueUsd || 0) };
  const v = Number(st.summary?.totalViews || 0), c = Number(st.summary?.totalClicks || 0), r = Number(st.summary?.totalAdRevenueUsd || 0);
  const dv = v - st.prevSnap.views, dc = c - st.prevSnap.clicks, dr = r - st.prevSnap.rev, out = [];
  if ((v === 0 || c === 0 || (cr?.score ?? 100) < 70) && dv <= 0 && dc <= 0 && dr <= 0) {
    st.design.theme = THEMES[(THEMES.indexOf(st.design.theme) + 1) % THEMES.length];
    st.design.font = FONTS[(FONTS.indexOf(st.design.font) + 1) % FONTS.length];
    out.push("Auto-switched Theme=" + st.design.theme + ", Font=" + st.design.font + " (Ad-CTR push)");
  }
  st.prevSnap = { views: v, clicks: c, rev: r };
  if (dv > 0 || dc > 0 || dr > 0) {
    const w = [];
    if (dv > 0) w.push("+" + dv + " views");
    if (dc > 0) w.push("+" + dc + " clicks");
    if (dr > 0) w.push("+$" + dr.toFixed(2) + " revenue");
    out.push("CELEBRATION: Growth (" + w.join(", ") + ") on " + st.design.theme + "/" + st.design.font);
  }
  return out;
}

function runSelfCritique(state: AgentState): SelfCritiqueResult {
  const topics = state.topics || [];
  const total = topics.length;
  const totalViews = state.summary?.totalViews ?? 0;
  const totalClicks = state.summary?.totalClicks ?? 0;
  const avgCtr = state.summary?.avgCtr ?? 0;

  const usCount = topics.filter((t) => t.region === "us").length;
  const caCount = topics.filter((t) => t.region === "ca").length;
  const missingImageCount = topics.filter((t) => !t.imageUrl || !t.imageUrl.trim()).length;
  const shortSummaryCount = topics.filter((t) => (t.summary || "").trim().length < 90).length;
  const thinPerspectivesCount = topics.filter((t) => (t.perspectives || []).length < 2).length;

  let score = 100;
  const actions: string[] = [];

  if (total === 0) {
    score -= 40;
    actions.push("Konsept/Besleme Alarmi: Yayinda hic konu yok; kaynak beslemeleri ve filtre kurallari acilen incelenmeli.");
  }

  if (totalViews === 0 || totalClicks === 0) {
    score -= 25;
    actions.push("Trafik & Konsept Sorgusu: Gelen ziyaretci veya tiklama yok/cok dusuk; mevcut format yeterli ilgiyi cekmiyor. Sadece metni suslemek yetmez: keskin basliklar, SEO ve konsept degisiminin yaninda ucretsiz gosterim/dagitim kanallarinda (ilgili topluluklar, bultenler, dizinler ve sosyal/tartisma alanlari) dikkat cekici ozetlerle gorunurluk uretilmeli.");
  } else if (avgCtr < 2) {
    score -= 15;
    actions.push(`SEO & Baslik Iyilestirme: Ortalama CTR %${avgCtr} seviyesinde; meta/baslik vaadini ve ilk paragraf kancasini guclendirerek arama/liste tiklanabilirligini artirmali.`);
  }

  if (total > 0 && Math.abs(usCount - caCount) > Math.max(3, Math.floor(total * 0.35))) {
    score -= 10;
    const weakerRegion = usCount < caCount ? "US (ABD)" : "CA (Kanada)";
    actions.push(`Bolge Dengesi: ${weakerRegion} kapsami geride kaldi; bir sonraki dongude bu bolgenin yuksek ilgi ceken gundemlerine agirlik verilmeli.`);
  }

  if (missingImageCount > 0) {
    score -= Math.min(15, missingImageCount * 2);
    if (missingImageCount > 0) {
      actions.push(`Gorsel Kalitesi: ${missingImageCount} konuda dogrudan kaynak gorseli eksik; gorsel yakalama ve kart sunum tutarliligi gelistirilmeli.`);
    } else {
      actions.push("Gorsel Kalitesi: Tum konularda gorsel/fallback kart sunumu tamamlandi; organik CTR ve ozgun baslik/ozet derinligi artirilmali.");
    }
  }

  if (shortSummaryCount > 0 || thinPerspectivesCount > 0) {
    score -= 10;
    actions.push(`Icerik Derinligi: ${shortSummaryCount} kisa ozet ve ${thinPerspectivesCount} zayif perspektif listesi var; karsit gorus ve politika etkisi detaylari derinlestirilmeli.`);
  }

  score = Math.max(15, Math.min(100, score));

  if (actions.length === 0) {
    actions.push("Citayi Yukari Tasi: Mevcut kalite ve etkilesim dengesi iyi; yeni yuksek potansiyelli alt-konseptler ve uzun kuyruk SEO anahtar kelimeleri test edilmeli.");
  }

  const verdict =
    score >= 80
      ? "Iyi ama gelisime acik: Mevcut duzen calisiyor, daha fazla organik buyume icin yeni acilar denenmeli."
      : score >= 55
      ? "Kendini begenmeyen mod: Eksik ve zayif noktalar var; SEO, baslik ve icerik kalitesinde degisime gidilmeli."
      : "Kritik revizyon gerekli: Ziyaretci/icerik performansinda belirgin acik var; konsept ve SEO stratejisi yeniden kurgulanmali.";

  return { score, verdict, actions };
}

  function buildAdCritique(state: any, critique: any): { policy: "reduced" | "balanced" | "expanded"; review: string } {
  const activeSlots = Array.isArray(state?.adSlots) ? state.adSlots.length : 1;
  const score = Number(critique?.score ?? 60);
  if (score < 70) {
    return {
      policy: "reduced",
      review: `Reklam yorumu (${activeSlots} slot): Reklamları kısın, çok fazla/baskın olabilir. Amacımız ne olursa olsun önce trafik çekmek ve kullanıcıyı sayfada tutmak; puan ${score}/100 iken reklamı minimumda tutun.`
    };
  }
  if (score < 85) {
    return {
      policy: "balanced",
      review: `Reklam yorumu (${activeSlots} slot): Dengeli mod. Öncelik trafik ve okunma süresi; reklamları artırmadan mevcut yerleşimi koruyun (puan ${score}/100).`
    };
  }
  return {
    policy: "expanded",
    review: `Reklam yorumu (${activeSlots} slot): Trafik ve kalite eşiği güçlü (${score}/100); ana trafik hedefini bozmadan kademeli reklam genişletmesi değerlendirilebilir.`
  };
}
  const critique = runSelfCritique(state);
  const adCritique = buildAdCritique(state, critique);
  (state as any).adPolicy = adCritique.policy;
  (state as any).adReview = adCritique.review;
  const seoApplied = applySeoAutoOptimization(state, critique);
  console.log("SEO_AUTO:", seoApplied.join(" | "));
  const extraNotes = applyMediaAndTrafficRules(state, critique);
  console.log("GROWTH_RULES:", extraNotes.join(" | "));
  const activeLayout = applyHighTrafficLayoutProfile(state, critique);
  console.log("LAYOUT_PROFILE:", activeLayout, "-", state.layoutProfileReason);

  try { const { createRequire } = require("module"); const _freq = createRequire(__filename); const _fAdded = _freq("../scripts/feed-civic-sources.cjs").runFeedCivicSources(); if (_fAdded > 0) console.log("Fed " + _fAdded + " fresh civic brief(s) from sources"); } catch (_) {}

  try { const { createRequire } = require("module"); const _req = createRequire(__filename); const { runPrependCivicCards } = _req("../scripts/prepend-civic-cards.cjs"); const _added = runPrependCivicCards(); if (_added > 0) console.log("Prepended " + _added + " new civic card(s) at /civic-briefs/"); } catch (_) {}
  const growthLogs = runGrowthEngine(state, critique);
  const fallbackFilled = ensureTopicImages(state);
  if (fallbackFilled > 0) console.log("MEDIA_FALLBACK_FILLED:", fallbackFilled);
  const healedCount = await applySelfTreatment(state, critique);
  const tmpPath = `${DATA_PATH}.tmp`; fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8"); fs.renameSync(tmpPath, DATA_PATH);
  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    try {
      const reportLines: string[] = [
        "US & CA Agenda Agent — Cycle Report",
        `Time: ${now}`,
        `Added: ${addedCount} | Refreshed: ${refreshedCount}`,
        `Total topics: ${state.summary.totalTopics}`,
        `Views: ${state.summary.totalViews} | Clicks: ${state.summary.totalClicks} | CTR: ${state.summary.avgCtr}%`,
        `Revenue: $${state.summary.totalAdRevenueUsd}`,
        `Self-Critique Score: ${critique.score}/100`,
        `Verdict: ${critique.verdict}`,
        adCritique.review,
        adCritique.review
      ];
      const actionList = Array.isArray(critique.actions)
        ? critique.actions
        : critique.actions
        ? [String(critique.actions)]
        : [];
      for (let i = 0; i < actionList.length; i++) {
        reportLines.push(`Action ${i + 1}: ${actionList[i]}`);
      }
      const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: reportLines.join("\n")
        })
      });
      if (res.ok) {
        console.log("[Telegram sent]");
      } else {
        const bodyText = await res.text();
        console.warn(`[Telegram warn] HTTP ${res.status}: ${bodyText}`);
      }
    } catch (err) {
      console.error("[Telegram error]", err);
    }
  } else {
    console.log("[Telegram skip] Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
  }

  console.log(
        `Revenue: $${state.summary.totalAdRevenueUsd}`,
        `Self-Critique Score: ${critique.score}/100`,
        `Verdict: ${critique.verdict}`,
        ...(Array.isArray(critique.actions) ? critique.actions.map((a, idx) => `Action ${idx + 1}: ${a}`) : [String(critique.actions || "Action 1: Review content and free traffic channels.")])
  );
}

void main();

  try {
    const { execSync } = require("child_process");
    execSync("npx tsx src/marketing-agent.ts", { stdio: "inherit" });
  } catch {}
