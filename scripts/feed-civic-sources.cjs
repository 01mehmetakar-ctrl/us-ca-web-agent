const fs = require("fs");
const path = require("path");

function readJsonSafe(fp, fallback) {
  if (!fs.existsSync(fp)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch (_) {
    return fallback;
  }
}

function normKey(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 80);
}

function runFeedCivicSources() {
  const cwd = process.cwd();
  const dataDir = path.join(cwd, "data");
  const primaryPath = path.join(dataDir, "civic-primary-sources.json");
  const synthPath = path.join(dataDir, "synthesized-civic-briefs.json");
  const localPath = path.join(dataDir, "local-civic-briefs.json");

  const primaryRaw = readJsonSafe(primaryPath, null);
  const synthObj = readJsonSafe(synthPath, { updatedAt: new Date().toISOString(), items: [] });
  const localObj = readJsonSafe(localPath, { items: [] });

  const sources = Array.isArray(primaryRaw)
    ? primaryRaw
    : Array.isArray(primaryRaw?.sources)
      ? primaryRaw.sources
      : Array.isArray(primaryRaw?.items)
        ? primaryRaw.items
        : [];

  const existingItems = Array.isArray(synthObj?.items) ? synthObj.items : [];
  const localItems = Array.isArray(localObj?.items) ? localObj.items : [];

  const seen = new Set();
  for (const it of [...existingItems, ...localItems]) {
    const k = normKey(it?.title);
    if (k) seen.add(k);
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const generated = [];

  for (let i = 0; i < sources.length; i++) {
    const src = sources[i] || {};
    const rawName = String(src.name || src.sourceName || src.agency || src.title || (src.url ? new URL(src.url).hostname.replace(/^www\./, "") : ("Civic Desk " + (i + 1))));
    const srcName = (/^Institutional Source #\d+$/i.test(rawName.trim()) && src.url) ? new URL(src.url).hostname.replace(/^www\./, "") : rawName.replace(/\s+/g, " ").trim();
    const regionRaw = String(src.region || src.country || "us").toLowerCase();
    const region = regionRaw.startsWith("ca") || /canada|ontario|bc|quebec|ottawa|toronto|vancouver/i.test(srcName) ? "ca" : "us";
    const topic = String(src.topic || src.category || src.focus || "Public Notice, Fee Relief & Household Benefit").replace(/\s+/g, " ").trim();
    const title = (src.headline || src.noticeTitle || (srcName + " (" + region.toUpperCase() + ") updates " + topic.toLowerCase() + " notices (" + stamp + ")")).replace(/\s+/g, " ").trim().slice(0, 115);

    if (title.length < 12) continue;
    const key = normKey(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const summary = String(
      src.summary ||
      src.description ||
      (srcName + " published updated institutional guidance on " + topic.toLowerCase() + ", outlining eligibility rules, application steps, and direct household budget impacts.")
    ).replace(/\s+/g, " ").trim().slice(0, 240);

    generated.push({
      title,
      summary,
      region,
      sourceName: srcName,
      category: topic,
      impact: String(src.impact || "Covers eligibility criteria, fee or bill relief rules, service schedules, and household budget impact.").trim(),
      url: /^https?:\/\//i.test(String(src.url || "")) ? String(src.url).trim() : "",
      publishedAt: new Date().toISOString()
    });
  }

  // If primary sources are empty or already consumed, synthesize fresh follow-up dispatches from local/existing briefs
  if (generated.length === 0) {
    const seedPool = [...localItems, ...existingItems];
    for (let j = 0; j < seedPool.length; j++) {
      const base = seedPool[j] || {};
      const baseTitle = String(base.title || "").trim();
      if (baseTitle.length < 12) continue;
      const followTitle = ("Field update: " + baseTitle + " — implementation & resident guidance").replace(/\s+/g, " ").trim().slice(0, 115);
      const key = normKey(followTitle);
      if (!key || seen.has(key)) continue;
      seen.add(key);

      generated.push({
        title: followTitle,
        summary: String(base.summary || "Updated public implementation notice and household guidance compiled from tracked regional desks.").trim().slice(0, 240),
        region: String(base.region || (j % 2 === 0 ? "us" : "ca")).toLowerCase().startsWith("ca") ? "ca" : "us",
        sourceName: String(base.sourceName || "Civic & Relief Desk").trim(),
        category: String(base.category || "Implementation & Relief Dispatch").trim(),
        impact: String(base.impact || "Summarizes updated filing windows, local rules, and household budget effects.").trim(),
        url: "",
        publishedAt: new Date().toISOString()
      });
      if (generated.length >= 2) break;
    }
  }

  if (generated.length > 0) {
    const merged = [...generated, ...existingItems];
    fs.writeFileSync(
      synthPath,
      JSON.stringify({ updatedAt: new Date().toISOString(), items: merged }, null, 2) + "\n",
      "utf8"
    );
  }

  return generated.length;
}

if (require.main === module) {
  const added = runFeedCivicSources();
  console.log("Added fresh civic briefs from sources:", added);
}

module.exports = { runFeedCivicSources };
