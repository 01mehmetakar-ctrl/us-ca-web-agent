const fs = require("fs");
const path = require("path");

function runPrependCivicCards() {
  const cwd = process.cwd();
  const civicHtmlPath = path.join(cwd, "public", "civic-briefs", "index.html");
  const synthPath = path.join(cwd, "data", "synthesized-civic-briefs.json");
  const localPath = path.join(cwd, "data", "local-civic-briefs.json");

  let items = [];
  for (const fp of [synthPath, localPath]) {
    if (!fs.existsSync(fp)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(fp, "utf8"));
      if (Array.isArray(parsed?.items)) items.push(...parsed.items);
    } catch (_) {}
  }

  const normTitle = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 80);
  const esc = (s) => String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const freshItems = [];
  const seen = new Set();
  for (const it of items) {
    const title = String(it?.title || "").replace(/\s+/g, " ").trim();
    const summary = String(it?.summary || "").replace(/\s+/g, " ").trim();
    if (!title || title.length < 12) continue;
    const key = normTitle(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    freshItems.push({
      title: title.slice(0, 110),
      summary: (summary || "Regional institutional notice, rule, or public relief update.").slice(0, 190),
      url: /^https?:\/\//i.test(String(it?.url || "")) ? String(it.url).trim() : "#"
    });
  }

  if (!fs.existsSync(civicHtmlPath) || freshItems.length === 0) return 0;

  let html = fs.readFileSync(civicHtmlPath, "utf8");
  html = html.replace(/<!-- PREPENDED_CIVIC_CARDS_START -->[\s\S]*?<!-- PREPENDED_CIVIC_CARDS_END -->\s*/g, "");

  const firstArticleMatch = html.match(/<article\b[^>]*>[\s\S]*?<\/article>/i);
  if (!firstArticleMatch) return 0;

  const templateArticle = firstArticleMatch[0];
  const existingArticles = [...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)].map((m) => m[0]);
  const existingKeys = new Set(
    existingArticles.map((art) => {
      const h = art.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      return normTitle(h ? h[1].replace(/<[^>]+>/g, " ") : "");
    }).filter(Boolean)
  );

  const newCardsToPrepend = freshItems.filter((it) => !existingKeys.has(normTitle(it.title)));
  if (newCardsToPrepend.length === 0) return 0;

  const renderedNewCards = newCardsToPrepend.map((it) => {
    let card = templateArticle;
    card = card.replace(/(<a\b[^>]*\bhref=")[^"]*(")/i, `$1${esc(it.url)}$2`);
    card = card.replace(/(<h[1-4]\b[^>]*>)([\s\S]*?)(<\/h[1-4]>)/i, `$1${esc(it.title)}$3`);
    card = card.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i, `$1${esc(it.summary)}$3`);
    return card;
  }).join("\n");

  const block = `<!-- PREPENDED_CIVIC_CARDS_START -->\n${renderedNewCards}\n<!-- PREPENDED_CIVIC_CARDS_END -->\n`;
  html = html.replace(templateArticle, `${block}${templateArticle}`);
  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return newCardsToPrepend.length;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Prepended new civic cards:", added);
}

module.exports = { runPrependCivicCards };
