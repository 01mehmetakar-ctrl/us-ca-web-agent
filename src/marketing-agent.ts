import fs from "fs";
import path from "path";
import { execSync } from "child_process";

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

function classifyAngle(title: string, region: string): "health" | "policy" | "regional" { {
  const low = title.toLowerCase();
  if (/\b(health|reproductive|tear gas|mystery illness|cough|aches|hospital|medical)\b/.test(low)) return "health";
  if (/\b(sighting|unusual|regional|local|provincial|housing|grid|energy)\b/.test(low)) return "regional";
  return region === "CA" ? "regional" : "policy";
}

function pickSourceChannel(angle: string, region: string, leads: any[]): string {
  if (angle === "health") return region === "CA" ? "reddit-canada-health-and-provincial" : "reddit-us-health-policy";
  if (angle === "regional") return region === "CA" ? "reddit-canada-provincial" : "reddit-regional-sightings";
  const found = leads.find((l: any) => String(l?.region || "US").toUpperCase() === region && String(l?.channel || "").includes("policy"));
  return found?.channel || (region === "CA" ? "reddit-canada-provincial" : "reddit-us-local-policy");
}

function buildDrafts(title: string, region: string, pageUrl: string, angle: "health" | "policy" | "regional", idx: number) {
  if (angle === "health") {
    const d1 = idx % 2 === 0
      ? `Looking past short alerts on "${title}", comparing past exposure records with clinical and counter-evidence clarifies what is documented vs. unsettled: ${pageUrl}`
      : `For anyone tracking "${title}", we lined up earlier regional cases, documented findings, and skeptical caveats so claims are easier to weigh: ${pageUrl}`;
    const d2 = `Second-pass check on "${title}": how earlier regional baselines and follow-up indicators frame the open questions right now: ${pageUrl}`;
    return { threadValueReply: d1, cycle2FollowUpReply: d2, shortSocialNote: `[${region} Health & Evidence] "${title}" — precedents & caveats: ${pageUrl}` };
  }
  if (angle === "regional") {
    const d1 = idx % 2 === 0
      ? `"${title}" reads differently when placed beside earlier ${region} records and prior local cycles—full comparison & evidence notes here: ${pageUrl}`
      : `Added past ${region} precedents, documented records, and counter-explanations around "${title}" to test where today's claims repeat old patterns: ${pageUrl}`;
    const d2 = `Follow-up angle on "${title}": what prior regional cases and next-step indicators suggest to watch next: ${pageUrl}`;
    return { threadValueReply: d1, cycle2FollowUpReply: d2, shortSocialNote: `[${region} Precedent] "${title}" — past cases & evidence: ${pageUrl}` };
  }
  const d1 = idx % 2 === 0
    ? `On "${title}", earlier institutional precedents and competing arguments show what is genuinely new versus routine posturing: ${pageUrl}`
    : `We put "${title}" alongside historical benchmarks and documented counterpoints so readers can separate incentives from hard facts: ${pageUrl}`;
  const d2 = `Second-cycle check on "${title}": key follow-up markers and historical parallels worth tracking as debates evolve: ${pageUrl}`;
  return { threadValueReply: d1, cycle2FollowUpReply: d2, shortSocialNote: `[${region} Brief] "${title}" — historical context & counterpoints: ${pageUrl}` };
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
  const angle = classifyAngle(title, region);
  const sourceChannel = pickSourceChannel(angle, region, leads);
  const matchedLead = leads.find((l: any) => String(l?.region || "US").toUpperCase() === region) || leads[0] || {};
  const isMineCandidate = i < 4 || distScore >= 100;
  const drafts = buildDrafts(title, region, pageUrl, angle, i);

  return {
    rank: i + 1,
    region,
    distScore,
    angle,
    title,
    pageUrl,
    loopStage: "find-bring-enrich-send-watch-read",
    nicheSignalSource: sourceChannel,
    depthLoops: {
      cycle1_initialBrief: `Initial brief & core context for "${title}" (${region}, ${angle}).`,
      cycle2_precedentAndEvidence: matchedLead.historicalAngle || `Cross-check "${title}" against earlier regional records, prior cycles, and documented counter-evidence.`,
      cycle3_mineDoubleDown: isMineCandidate
        ? `High-traction candidate: escalate with 2nd/3rd-cycle sub-angles, follow-up indicators, and targeted return notes on ${sourceChannel}.`
        : `Monitor initial dwell & click signal before escalating to a 3rd-wave expansion.`
    },
    okxFreeAgentTask: {
      budgetMode: "free-only-zero-spend",
      targetUrl: pageUrl,
      taskType: "free-discovery-and-brief-indexing"
    },
    returnDrafts: drafts,
    gradualLevel: i < 4 ? "level-1-gradual-core" : i < 8 ? "level-2-gradual-expanded" : "level-3-gradual-tail"
  };
});

const plan = {
  generatedAt: new Date().toISOString(),
  agent: "marketing-growth-agent",
  costPolicy: "zero-spend-free-okx-only",
  loopModel: "find-bring-enrich-send-watch-read",
  escalationPolicy: "double-down-on-high-traction-topics-via-2nd-and-3rd-cycles",
  antiClicheMode: "topic-varied-evidence-and-precedent-first",
  geoTargets: ["US", "CA"],
  pacingPolicy: {
    style: "gradual-stepwise-organic",
    rule: "Scale gradually across tiers, double down with 2nd/3rd cycles where engagement/dwell rises, and keep US/CA geo consistency without artificial click spikes."
  },
  trackedKeywords: Array.isArray(audit?.results) ? audit.results.length : 0,
  nicheLeadsCount: leads.length,
  campaigns
};

fs.writeFileSync(planOutPath, JSON.stringify(plan, null, 2), "utf8");
fs.writeFileSync(pubOutPath, JSON.stringify({ generatedAt: plan.generatedAt, count: campaigns.length, campaigns }, null, 2), "utf8");
console.log(`Generated ${campaigns.length} topic-varied campaigns -> data/marketing-plan.json`);

if (process.env.RUN_BUILD_AFTER_MARKETING === "1") {
  execSync("npx tsx src/build-site.ts", { stdio: "inherit" });
}