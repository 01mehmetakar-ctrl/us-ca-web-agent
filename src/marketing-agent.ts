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
const nicheRaw = fs.existsSync(nicheLeadsPath) ? JSON.parse(fs.readFileSync(nicheLeadsPath, "utf8")) : { leads: [] };
const leads = Array.isArray(nicheRaw?.leads) ? nicheRaw.leads : [];
const topics = Array.isArray(state.topics) ? state.topics : [];

function scoreTopic(t: any, idx: number): number {
  let score = 100 - idx;
  const title = String(t?.title || "");
  if (/\b(bill|policy|economy|housing|immigration|trade|court|senate|election|health|grid|energy|sighting|mystery|report|record|precedent)\b/i.test(title)) {
    score += 22;
  }
  if (/\b(eurovision|pizzagate|streamer|disneyland|celebrity|golfers|wheelchair rugby|billie holiday)\b/i.test(title)) {
    score -= 45;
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
  const matchedLead = leads.find((l: any) => String(l?.region || "US").toUpperCase() === region) || leads[0] || {};

  return {
    rank: i + 1,
    region,
    distScore,
    title,
    pageUrl,
    loopStage: "find-bring-enrich-send-watch-read",
    nicheSignalSource: matchedLead.channel || "regional-community-thread",
    historicalEvidenceAngle: {
      precedentFocus: matchedLead.historicalAngle || "Earlier regional records and prior cycles",
      evidenceCheck: matchedLead.evidenceFocus || "Documented facts vs. competing explanations"
    },
    okxFreeAgentTask: {
      budgetMode: "free-only-zero-spend",
      targetUrl: pageUrl,
      taskType: "free-discovery-and-brief-indexing"
    },
    returnDrafts: {
      threadValueReply: `Comparing "${title}" against earlier regional records and documented trade-offs changes what stands out—full historical & evidence breakdown here: ${pageUrl}`,
      shortSocialNote: `[${region}] Not just today's headline on "${title}"—see past regional precedents & evidence here: ${pageUrl}`,
      communityDigestNote: `Mapped earlier regional cases, documented counterpoints, and current claims for "${title}" so you can judge what repeats vs. what is new: ${pageUrl}`
    },
    gradualLevel: i < 4 ? "level-1-gradual-core" : i < 8 ? "level-2-gradual-expanded" : "level-3-gradual-tail"
  };
});

const plan = {
  generatedAt: new Date().toISOString(),
  agent: "marketing-growth-agent",
  costPolicy: "zero-spend-free-okx-only",
  loopModel: "find-bring-enrich-send-watch-read",
  antiClicheMode: "evidence-and-precedent-first",
  geoTargets: ["US", "CA"],
  pacingPolicy: {
    style: "gradual-stepwise-organic",
    rule: "Increase reach gradually across tiers, prioritize real dwell and multi-section reading over raw bot clicks, and maintain US/CA geo consistency."
  },
  trackedKeywords: Array.isArray(audit?.results) ? audit.results.length : 0,
  nicheLeadsCount: leads.length,
  campaigns
};

fs.writeFileSync(planOutPath, JSON.stringify(plan, null, 2), "utf8");
fs.writeFileSync(pubOutPath, JSON.stringify({ generatedAt: plan.generatedAt, count: campaigns.length, campaigns }, null, 2), "utf8");
console.log(`Generated ${campaigns.length} evidence-first campaigns -> data/marketing-plan.json`);