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
      title: title.slice(0, 115),
      summary: (summary || "Regional institutional notice synthesized into a civic news brief.").slice(0, 220),
      sourceName: String(it?.sourceName || "Civic News Desk").replace(/\s+/g, " ").trim()
    });
  }

  if (!fs.existsSync(civicHtmlPath)) return 0;

  let html = fs.readFileSync(civicHtmlPath, "utf8");
  html = html.replace(/<!-- PREPENDED_CIVIC_CARDS_START -->[\s\S]*?<!-- PREPENDED_CIVIC_CARDS_END -->\s*/g, "");

  // Convert existing external links on civic cards so they stay on-site as news cards instead of redirecting outside
  html = html.replace(
    /(<article\b[^>]*>[\s\S]*?)<a\b([^>]*)\bhref="https?:\/\/[^"]*"([^>]*)>([\s\S]*?)<\/a>([\s\S]*?<\/article>)/gi,
    (_, before, a1, a2, inner, after) => {
      const cleanInner = String(inner).replace(/Read Field Brief[^<]*/gi, "News Brief");
      return `${before}<span${a1} role="button" tabindex="0"${a2}>${cleanInner}</span>${after}`;
    }
  );

  // Make every <article> card clickable and expand/highlight its news brief on click without leaving the site
  if (!html.includes("CIVIC_NEWS_CARD_INTERACTION")) {
    const helperScript = `<script id="CIVIC_NEWS_CARD_INTERACTION">
(function () {
  if (window.__civicNewsCardBound) return;
  window.__civicNewsCardBound = true;
  document.addEventListener("click", function (ev) {
    const card = ev.target && ev.target.closest ? ev.target.closest("article") : null;
    if (!card) return;
    const linkEl = ev.target.closest("a");
    if (linkEl && linkEl.getAttribute("href") && !linkEl.getAttribute("href").startsWith("http")) return;
    ev.preventDefault();
    document.querySelectorAll("article[data-news-open='true']").forEach(function (el) {
      if (el !== card) el.removeAttribute("data-news-open");
    });
    const isOpen = card.getAttribute("data-news-open") === "true";
    if (isOpen) {
      card.removeAttribute("data-news-open");
    } else {
      card.setAttribute("data-news-open", "true");
    }
    const p = card.querySelector("p");
    if (p) {
      p.style.display = "block";
      p.style.webkitLineClamp = isOpen ? "" : "unset";
      p.style.maxHeight = isOpen ? "" : "none";
    }
  });
})();
</script>`;
    html = html.includes("</body>") ? html.replace("</body>", helperScript + "\n</body>") : html + helperScript;
  }

  const firstArticleMatch = html.match(/<article\b[^>]*>[\s\S]*?<\/article>/i);
  if (firstArticleMatch && freshItems.length > 0) {
    const templateArticle = firstArticleMatch[0];
    const existingArticles = [...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)].map((m) => m[0]);
    const existingKeys = new Set(
      existingArticles.map((art) => {
        const h = art.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
        return normTitle(h ? h[1].replace(/<[^>]+>/g, " ") : "");
      }).filter(Boolean)
    );

    const newCardsToPrepend = freshItems.filter((it) => !existingKeys.has(normTitle(it.title)));
    if (newCardsToPrepend.length > 0) {
      const renderedNewCards = newCardsToPrepend.map((it) => {
        let card = templateArticle;
        card = card.replace(/\bhref="https?:\/\/[^"]*"/gi, 'href="#news-brief"');
        card = card.replace(/Read Field Brief[^<]*/gi, "News Brief");
        card = card.replace(/(<h[1-4]\b[^>]*>)([\s\S]*?)(<\/h[1-4]>)/i, `$1${esc(it.title)}$3`);
        card = card.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i, `$1${esc(it.summary)}$3`);
        return card;
      }).join("\n");

      const block = `<!-- PREPENDED_CIVIC_CARDS_START -->\n${renderedNewCards}\n<!-- PREPENDED_CIVIC_CARDS_END -->\n`;
      html = html.replace(templateArticle, `${block}${templateArticle}`);
      fs.writeFileSync(civicHtmlPath, html, "utf8");
      return newCardsToPrepend.length;
    }
  }

  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return 0;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Updated news cards & prepended count:", added);
}

module.exports = { runPrependCivicCards };
