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

async function main() {
  const now = new Date().toISOString();
  const state: AgentState = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
  const metrics = readMetrics();
  const incoming = metrics.topicMetrics || {};

  const candidates = await fetchLiveAgendaCandidates(8);
  let addedCount = 0;

  for (const item of candidates) {
    const alreadyExists = state.topics.some(
      (t) =>
        t.id === item.id ||
        (t.region === item.region && t.slug === item.slug) ||
        (item.sourceUrl && t.sourceUrl === item.sourceUrl)
    );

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
          (item.sourceUrl && t.sourceUrl === item.sourceUrl)
      );
      if (existing && !existing.imageUrl && item.imageUrl) {
        existing.imageUrl = item.imageUrl;
      }
    }
  }

  let refreshedCount = 0;
  let totalViews = 0;
  let totalClicks = 0;
  let totalRevenue = 0;

  for (const topic of state.topics) {
    const m = incoming[topic.id] || incoming[topic.slug];
    if (m) {
      if (typeof m.views === "number") topic.views = Math.max(topic.views, m.views);
      if (typeof m.clicks === "number") topic.clicks = Math.max(topic.clicks, m.clicks);
      if (typeof m.adRevenueUsd === "number") {
        topic.adRevenueUsd = Number(Math.max(topic.adRevenueUsd, m.adRevenueUsd).toFixed(4));
      }
    }

    const ctr = topic.views > 0 ? topic.clicks / topic.views : 0;
    const rpmUsd = topic.views > 0 ? (topic.adRevenueUsd / topic.views) * 1000 : 0;
    topic.ctr = Number((ctr * 100).toFixed(2));
    topic.rpmUsd = Number(rpmUsd.toFixed(4));

    if (topic.views === 0 || ctr < 0.02) {
      topic.updatedAt = now;
      refreshedCount++;
      if (!topic.perspectives.some((p) => p.startsWith("Refresh note:"))) {
        topic.perspectives.push(
          `Refresh note (${now.slice(0, 10)}): Updated search angle and debate framing for ${topic.region.toUpperCase()} readers.`
        );
      }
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

  fs.writeFileSync(DATA_PATH, JSON.stringify(state, null, 2), "utf8");
  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    try {
      const reportLines = [
        "US & CA Agenda Agent — Cycle Report",
        `Time: ${now}`,
        `Added: ${addedCount} | Refreshed: ${refreshedCount}`,
        `Total topics: ${state.summary.totalTopics}`,
        `Views: ${state.summary.totalViews} | Clicks: ${state.summary.totalClicks} | CTR: ${state.summary.avgCtr}%`,
        `Revenue: $${state.summary.totalAdRevenueUsd}`
      ];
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
    `Cycle done at ${now} | Added: ${addedCount} | Refreshed: ${refreshedCount} | Total topics: ${state.topics.length} | Revenue: $${state.summary.totalAdRevenueUsd}`
  );
}

main();
