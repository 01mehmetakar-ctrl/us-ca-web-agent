import fs from "node:fs";
import path from "node:path";

interface TopicItem {
  id: string;
  region: "us" | "ca";
  slug: string;
  title: string;
  summary: string;
  tags?: string[];
  updatedAt?: string;
}

const DEFAULT_QUERIES = [
  "US housing affordability 2026",
  "Canada immigration policy updates",
  "US Canada trade relations",
  "Canadian cost of living",
  "US federal policy changes"
];

const dataFile = fs.existsSync("data/state.json") ? "data/state.json" : "data/topics.json";
if (!fs.existsSync(dataFile)) {
  console.error("No state/topics JSON found in data/");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const topics: TopicItem[] = Array.isArray(raw.topics) ? raw.topics : Array.isArray(raw) ? raw : [];
const queries = process.argv.slice(2).length > 0 ? process.argv.slice(2) : DEFAULT_QUERIES;

const report = queries.map((q) => {
  const tokens = q
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !/^20\d{2}$/.test(w));

  const scored = topics
    .map((t) => {
      const title = String(t.title || "").toLowerCase();
      const summary = String(t.summary || "").toLowerCase();
      const tags = (t.tags || []).join(" ").toLowerCase();
      let score = 0;
      const matched: string[] = [];

      for (const tok of tokens) {
        let hit = false;
        if (title.includes(tok)) { score += 5; hit = true; }
        if (tags.includes(tok)) { score += 4; hit = true; }
        if (summary.includes(tok)) { score += 2; hit = true; }
        if (hit) matched.push(tok);
      }

      return { id: t.id, region: t.region, slug: t.slug, title: t.title, score, matched };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    query: q,
    tokens,
    topMatches: scored,
    coverageGap: scored.length === 0
  };
});

fs.mkdirSync("public", { recursive: true });
const outPath = path.join("public", "keyword-audit.json");
fs.writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), totalTopics: topics.length, report }, null, 2), "utf8");

for (const item of report) {
  const top = item.topMatches[0];
  console.log(
    `[${item.coverageGap ? "GAP" : "OK "}] "${item.query}" -> matches=${item.topMatches.length} | top=${top ? `${top.title} (score:${top.score})` : "none"}`
  );
}
console.log("Saved " + outPath);
