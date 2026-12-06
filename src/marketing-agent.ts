import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const publicDir = path.join(process.cwd(), "public");
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const statePath = path.join(dataDir, "state.json");
const auditPath = path.join(publicDir, "keyword-audit.json");
const nicheLeadsPath = path.join(dataDir, "niche-leads.json");
const planOutPath = path.join(dataDir, "marketing-plan.json");
const pubOutPath = path.join(publicDir, "marketing-queue.json");

const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, "utf8")) : { topics: [] };
const audit = fs.existsSync(auditPath) ? JSON.parse(fs.readFileSync(auditPath, "utf8")) : { results: [] };
const topics = Array.isArray(state.topics) ? state.topics : [];

const defaultLeads = [
  {
    id: "niche-us-regional-sightings-archive",
    region: "US",
    channel: "reddit-regional-sightings",
    topicSeed: "Unusual regional sightings in US states & historical local accounts",
    historicalAngle: "Compares current local reports with prior documented incidents, archival records, and regional folklore vs. eyewitness explanations",
    evidenceFocus: "Past regional sighting timelines, witness consistency, and documented alternative explanations",
    returnLoop: "Bring historical context and evidence comparison back to the regional discussion thread"
  },
  {
    id: "niche-ca-provincial-precedents",
    region: "CA",
    channel: "reddit-canada-regional",
    topicSeed: "Canadian provincial policy, cost & infrastructure debates with past precedents",
    historicalAngle: "Connects active provincial debates to earlier policy rollouts, budget outcomes, and documented regional data",
    evidenceFocus: "Prior provincial benchmarks, cost trade-offs, and public feedback",
    returnLoop: "Share structured historical comparison in relevant Canadian discussion threads"
  }
];

let leads = defaultLeads;
if (fs.existsSync(nicheLeadsPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(nicheLeadsPath, "utf8"));
    if (Array.isArray(parsed?.leads) && parsed.leads.length > 0) {
      leads = parsed.leads;
    }
  } catch {}
}
fs.writeFileSync(nicheLeadsPath, JSON.stringify({ updatedAt: new Date().toISOString(), leads }, null, 2), "utf8");

function scoreTopic(t: any, idx: number): number {
  let score = 100 - idx;
  const title = String(t?.title || "");
  if (/\b(bill|policy|economy|housing|immigration|trade|court|senate|election|health|grid|energy|sighting|mystery|report|record|precedent)\b/i.test(title)) {
    score += 20;
  }
  if (/\b(eurovision|pizzagate|streamer|disneyland|celebrity|golfers|wheelchair rugby|billie holiday)\b/i.test(title)) {
    score -= 40;
  }
  return score;
}

const ranked = topics
  .map((t: any, idx: number) => ({ t, idx, distScore: scoreTopic(t, idx) }))
  .sort((a: any, b: any) => b.distScore - a.distScore)
  .slice(0, 12);

const baseUrl = "https://us-ca-agenda.pages.dev";

const campaigns = ranked.map(({ t, distScore }: any, i: number) => {
  const region = String(t?.region || "us").toUpperCase() === "CA" ? "CA" : "US";
  const slug = String(t?.slug || t?.id || "").replace(/^\/+|\/+$/g, "");
  const pageUrl = slug ? `${baseUrl}/${region.toLowerCase()}/${slug}/` : `${baseUrl}/${region.toLowerCase()}/`;
  const title = String(t?.title || "").trim();

  return {
    rank: i + 1,
    region,
    distScore,
    title,
    pageUrl,
    loopStage: "find-bring-enrich-send-watch-read",
    enrichment: {
      mode: "historical-precedents-and-evidence",
      instruction: `Link "${title}" to earlier regional cases, past articles, and documented evidence before sharing back.`
    },
    okxAgentTask: {
      budgetMode: "free-only-zero-spend",
      targetUrl: pageUrl,
      taskType: "free-discovery-and-brief-indexing"
    },
    returnDrafts: {
      threadValueReply: `For anyone following "${title}", we added earlier regional cases, background articles, and documented context alongside current claims here: ${pageUrl}`,
      shortSocialNote: `[${region}] Past regional context + current debate on "${title}" — full brief: ${pageUrl}`,
      communityDigestNote: `Added historical precedents and evidence points around "${title}" so readers can compare past patterns with today's discussion: ${pageUrl}`
    },
    gradualLevel: i < 4 ? "level-1-gradual-core" : i < 8 ? "level-2-gradual-expanded" : "level-3-gradual-tail"
  };
});

const plan = {
  generatedAt: new Date().toISOString(),
  agent: "marketing-growth-agent",
  costPolicy: "zero-spend-free-okx-only",
  loopModel: "find-bring-enrich-send-watch-read",
  geoTargets: ["US", "CA"],
  pacingPolicy: {
    style: "gradual-stepwise-organic",
    rule: "Ramp gradually in small levels with natural dwell focus; avoid sudden bot click spikes that harm GA4 quality or ad network standing."
  },
  trackedKeywords: Array.isArray(audit?.results) ? audit.results.length : 0,
  nicheLeadsCount: leads.length,
  campaigns
};

fs.writeFileSync(planOutPath, JSON.stringify(plan, null, 2), "utf8");
fs.writeFileSync(pubOutPath, JSON.stringify({ generatedAt: plan.generatedAt, count: campaigns.length, campaigns }, null, 2), "utf8");
console.log(`Marketing agent generated ${campaigns.length} campaigns -> data/marketing-plan.json`);
