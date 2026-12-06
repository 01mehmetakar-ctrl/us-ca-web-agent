
function buildCinematicInlineAsset(item: any, index = 0): {
  id: string;
  slug: string;
  region: string;
  mood: string;
  fxEffect: string;
  scenePrompt: string;
  caption: string;
  palette: { bgStart: string; bgEnd: string; glow: string; accent: string };
} {
  const title = String(item?.title || "News Dossier").trim();
  const slug = String(item?.slug || item?.id || ("topic-" + index)).trim();
  const region = String(item?.region || "us").toUpperCase();
  const combined = (title + " " + String(item?.summary || "") + " " + String(item?.excerpt || "")).toLowerCase();

  let mood = "Cinematic Editorial Atmosphere";
  let fxEffect = "Soft Volumetric Light + Subtle Film Vignette";
  let scenePrompt = `Cinematic wide editorial frame depicting ${title} in ${region}, subtle atmospheric lighting, depth of field, light bloom and filmic contrast, no text`;
  let caption = "Sahne canlandırması: Olayın geçtiği ortam ve atmosfer sinematik ışık/derinlik efektiyle kurgulandı.";
  let palette = { bgStart: "#0f172a", bgEnd: "#1e293b", glow: "rgba(56,189,248,0.28)", accent: "#38bdf8" };

  if (/(fire|emergency|evacuation|cafeteria|canteen|blaze|smoke)/i.test(combined)) {
    mood = "Urgent Dusk & Amber Glow";
    fxEffect = "Warm Ember Glow + Atmospheric Haze + Vignette";
    scenePrompt = `Cinematic low-key scene of a campus or building corridor at twilight with warm amber light beams, drifting light particles and soft haze, dramatic editorial mood, no text`;
    caption = "Sahne canlandırması: Acil durum ve müdahale anındaki ışık/duman atmosferi sinematik alan derinliğiyle yansıtıldı.";
    palette = { bgStart: "#1f120d", bgEnd: "#3b1d14", glow: "rgba(251,146,60,0.34)", accent: "#fb923c" };
  } else if (/(street|ave|avenue|road|cat|park|neighborhood|local|campus|university)/i.test(combined)) {
    mood = "Golden Hour Street & Canopy";
    fxEffect = "Sunbeam Rays + Leaf Bokeh + Soft Contrast";
    scenePrompt = `Cinematic street-level view along a tree-lined neighborhood street and campus path with dappled sunlight, soft bokeh and gentle mist, editorial film grain, no text`;
    caption = "Sahne canlandırması: Mahalle veya kampüs dokusundaki gündelik ortam, gün ışığı huzmeleri ve yumuşak bokeh efektiyle canlandırıldı.";
    palette = { bgStart: "#0f241c", bgEnd: "#18362b", glow: "rgba(52,211,153,0.28)", accent: "#34d399" };
  } else if (/(grid|power|energy|data center|oil|pipeline|economy|jobs|trade|tariff)/i.test(combined)) {
    mood = "Night Infrastructure & Rim Light";
    fxEffect = "Neon Rim Highlight + Depth Mist + Motion Streak";
    scenePrompt = `Cinematic night wide view of modern infrastructure and urban skyline with subtle light trails, atmospheric fog and crisp rim lighting, editorial style, no text`;
    caption = "Sahne canlandırması: Altyapı, enerji veya ekonomik hareketliliğin gece/alacakaranlık silüeti ışık izleriyle görselleştirildi.";
    palette = { bgStart: "#0b132b", bgEnd: "#1c2541", glow: "rgba(129,140,248,0.32)", accent: "#818cf8" };
  }

  return {
    id: item?.id || slug,
    slug,
    region,
    mood,
    fxEffect,
    scenePrompt,
    caption,
    palette
  };
}

function syncCinematicInlineAssetsPool(items: any[]): void {
  const list = Array.isArray(items) ? items : [];
  const assets = list.map((item: any, idx: number) => buildCinematicInlineAsset(item, idx));
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(
    path.join(dataDir, "cinematic-inline-assets.json"),
    JSON.stringify({ updatedAt: new Date().toISOString(), count: assets.length, items: assets }, null, 2),
    "utf8"
  );
}


function evaluateLocalImportance(item: any): {
  importanceScore: number;
  passedThreshold: boolean;
  priorityTier: "high" | "medium" | "filtered";
  reasons: string[];
} {
  const title = String(item?.title || "").trim();
  const body = String(item?.summary || item?.excerpt || item?.description || "").trim();
  const combined = (title + " " + body).toLowerCase();
  const reasons: string[] = [];
  let score = 20;

  if (title.length >= 24) {
    score += 10;
    reasons.push("descriptive-title");
  }
  if (body.length >= 60) {
    score += 12;
    reasons.push("substantive-context");
  }
  if (/\b(fire|emergency|evacuation|outage|grid|water|transit|strike|court|hearing|policy|bill|health|hospital|outbreak|campus|university|college|cafeteria|canteen|municipal|mayor|council|county|provincial)\b/i.test(combined)) {
    score += 24;
    reasons.push("high-impact-civic-or-campus");
  }
  if (/\b(\d+(st|nd|rd|th)\s+(street|st|avenue|ave|road|rd|blvd)|wisconsin|ontario|quebec|british columbia|alberta|manitoba|toronto|vancouver|montreal|chicago|houston|seattle|boston)\b/i.test(combined)) {
    score += 14;
    reasons.push("specific-locale");
  }
  if (/\b(rumor|unverified|clickbait|sponsored|promo|ad)\b/i.test(combined)) {
    score -= 25;
    reasons.push("low-trust-penalty");
  }
  if (title.length < 12 && body.length < 25) {
    score -= 20;
    reasons.push("thin-content-penalty");
  }

  const importanceScore = Math.max(0, Math.min(100, score));
  const passedThreshold = importanceScore >= 42;
  const priorityTier: "high" | "medium" | "filtered" =
    importanceScore >= 68 ? "high" : passedThreshold ? "medium" : "filtered";

  return { importanceScore, passedThreshold, priorityTier, reasons };
}

function syncLocalDispatchesPool(items: any[]): void {
  const list = Array.isArray(items) ? items : [];
  const scored = list
    .map((item: any, idx: number) => {
      const local = typeof scoreHyperlocalSignal === "function"
        ? scoreHyperlocalSignal(item)
        : { isHyperlocal: false, localScope: "broader-agenda", demandBoost: 0 };
      const imp = evaluateLocalImportance(item);
      const totalPriority = imp.importanceScore + Number(local.demandBoost || 0);
      return {
        id: item?.id || item?.slug || ("item-" + idx),
        slug: item?.slug || "",
        region: String(item?.region || "us").toUpperCase(),
        title: String(item?.title || "").trim(),
        isHyperlocal: local.isHyperlocal,
        localScope: local.localScope,
        importanceScore: imp.importanceScore,
        demandBoost: local.demandBoost,
        totalPriority,
        priorityTier: imp.priorityTier,
        passedThreshold: imp.passedThreshold,
        reasons: imp.reasons
      };
    })
    .filter((x: any) => x.title && x.passedThreshold)
    .sort((a: any, b: any) => b.totalPriority - a.totalPriority)
    .slice(0, 40);

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(
    path.join(dataDir, "local-dispatches.json"),
    JSON.stringify({ updatedAt: new Date().toISOString(), count: scored.length, items: scored }, null, 2),
    "utf8"
  );
}


function scoreHyperlocalSignal(item: any): { isHyperlocal: boolean; localScope: string; demandBoost: number } {
  const title = String(item?.title || "").trim();
  const text = (title + " " + String(item?.summary || "") + " " + String(item?.excerpt || "")).toLowerCase();
  const hasHyperlocalCue = /\b(street|ave|avenue|road|blvd|campus|university|college|cafeteria|canteen|county|township|borough|ward|neighborhood|local|municipal|fire|cat|park|clinic|school|transit|precinct|wisconsin|ontario|quebec|bc|alberta)\b/i.test(text);
  const hasSpecificPlace = /\b\d+(st|nd|rd|th)\s+(street|st|avenue|ave|road|rd|blvd)\b/i.test(text);
  const isHyperlocal = Boolean(hasHyperlocalCue || hasSpecificPlace);
  const localScope = hasSpecificPlace ? "street-level" : (hasHyperlocalCue ? "hyperlocal-community" : "broader-agenda");
  const demandBoost = isHyperlocal ? (hasSpecificPlace ? 22 : 14) : 0;
  return { isHyperlocal, localScope, demandBoost };
}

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

function classifyAngle(title: string, region: string): "health" | "policy" | "regional" {
  const low = title.toLowerCase();
  if (/\b(health|reproductive|tear gas|mystery illness|cough|aches|hospital|medical|clinical)\b/.test(low)) return "health";
  if (/\b(sighting|unusual|regional|local|provincial|housing|grid|energy|municipal)\b/.test(low)) return "regional";
  return region === "CA" ? "regional" : "policy";
}

function pickChannelSet(angle: "health" | "policy" | "regional", region: string, leads: any[], idx: number) {
  const exact = leads.find((l: any) => String(l?.region || "US").toUpperCase() === region && String(l?.angle || "") === angle);
  const fallback = leads.find((l: any) => String(l?.region || "US").toUpperCase() === region) || leads[0] || {};
  const pool = Array.isArray(exact?.channels) && exact.channels.length > 0
    ? exact.channels
    : Array.isArray(fallback?.channels) && fallback.channels.length > 0
      ? fallback.channels
      : ["regional-forums", "social-and-digest-threads", "public-records-log", "topic-communities"];
  const primary = pool[idx % pool.length];
  const secondary = pool[(idx + 1) % pool.length];
  return { primary, secondary, pool, lead: exact || fallback };
}

function buildDrafts(title: string, region: string, pageUrl: string, angle: "health" | "policy" | "regional", idx: number, primaryChannel: string, secondaryChannel: string) {
  if (angle === "health") {
    const d1 = idx % 2 === 0
      ? `Looking past short alerts on "${title}", comparing earlier regional records with clinical findings and caveats clarifies what is documented vs. open: ${pageUrl}`
      : `For readers following "${title}", we grouped prior regional cases, documented evidence, and counter-caveats to make claims easier to weigh: ${pageUrl}`;
    const d2 = `Cycle 2 follow-up on "${title}" (${primaryChannel} / ${secondaryChannel}): key baselines and follow-up signals to watch next: ${pageUrl}`;
    return { threadValueReply: d1, cycle2FollowUpReply: d2, shortSocialNote: `[${region} Health] "${title}" — evidence & caveats: ${pageUrl}` };
  }
  if (angle === "regional") {
    const d1 = idx % 2 === 0
      ? `"${title}" reads differently beside earlier ${region} records and prior local cycles—comparison & evidence notes here: ${pageUrl}`
      : `Placed past ${region} precedents, documented records, and alternative explanations alongside "${title}" to test recurring patterns: ${pageUrl}`;
    const d2 = `Cycle 2 follow-up on "${title}" (${primaryChannel} / ${secondaryChannel}): what earlier ${region} cases and upcoming indicators suggest: ${pageUrl}`;
    return { threadValueReply: d1, cycle2FollowUpReply: d2, shortSocialNote: `[${region} Regional] "${title}" — precedents & evidence: ${pageUrl}` };
  }
  const d1 = idx % 2 === 0
    ? `On "${title}", earlier institutional precedents and documented counterarguments show what is genuinely new vs. routine framing: ${pageUrl}`
    : `We compared "${title}" against historical benchmarks and competing arguments so readers can weigh incentives against documented facts: ${pageUrl}`;
  const d2 = `Cycle 2 follow-up on "${title}" (${primaryChannel} / ${secondaryChannel}): follow-up markers and historical parallels worth tracking next: ${pageUrl}`;
  return { threadValueReply: d1, cycle2FollowUpReply: d2, shortSocialNote: `[${region} Policy] "${title}" — precedents & counterpoints: ${pageUrl}` };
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
  const ch = pickChannelSet(angle, region, leads, i);
  const isMineCandidate = i < 4 || distScore >= 100;
  const drafts = buildDrafts(title, region, pageUrl, angle, i, ch.primary, ch.secondary);

  return {
    rank: i + 1,
    region,
    distScore,
    angle,
    title,
    slug,
    pageUrl,
    loopStage: "find-bring-enrich-send-watch-read",
    nicheSignalSource: ch.primary,
    multiPlatformChannels: ch.pool,
    depthLoops: {
      cycle1_initialBrief: `Initial brief & core context for "${title}" (${region}, ${angle}).`,
      cycle2_precedentAndEvidence: ch.lead?.historicalAngle || `Cross-check "${title}" against earlier regional records, prior cycles, and documented counter-evidence.`,
      cycle3_mineDoubleDown: isMineCandidate
        ? `High-traction candidate: escalate across ${ch.primary} and ${ch.secondary} with 2nd/3rd-cycle sub-angles, follow-up indicators, and evidence comparisons.`
        : `Monitor initial dwell & click signal before escalating across ${ch.primary} and ${ch.secondary}.`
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
  channelStrategy: "multi-platform-forums-communities-social-digests-and-records",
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
console.log(`Generated ${campaigns.length} multi-platform campaigns -> data/marketing-plan.json`);

if (process.env.RUN_BUILD_AFTER_MARKETING === "1") {
  execSync("npx tsx src/build-site.ts", { stdio: "inherit" });
}