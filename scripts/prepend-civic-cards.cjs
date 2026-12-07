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
      summary: (summary || "Regional institutional notice synthesized into an on-site civic news report.").slice(0, 260)
    });
  }

  if (!fs.existsSync(civicHtmlPath)) return 0;

  let html = fs.readFileSync(civicHtmlPath, "utf8");
  html = html.replace(/<!-- PREPENDED_CIVIC_CARDS_START -->[\s\S]*?<!-- PREPENDED_CIVIC_CARDS_END -->\s*/g, "");
  html = html.replace(/<script id="CIVIC_NEWS_CARD_INTERACTION">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace(/<script id="CIVIC_NEWS_MODAL_READER">[\s\S]*?<\/script>\s*/g, "");

  // Convert external hrefs on cards to "#news" and label action as "Read News" so cards never redirect off-site
  html = html.replace(/\bhref="https?:\/\/[^"]*"/gi, 'href="#news"');
  html = html.replace(/Read Field Brief[^<]*/gi, "Read News");

  // Prepend new cards using first <article> as template
  let addedCount = 0;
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
        card = card.replace(/(<h[1-4]\b[^>]*>)([\s\S]*?)(<\/h[1-4]>)/i, `$1${esc(it.title)}$3`);
        card = card.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i, `$1${esc(it.summary)}$3`);
        return card;
      }).join("\n");

      const block = `<!-- PREPENDED_CIVIC_CARDS_START -->\n${renderedNewCards}\n<!-- PREPENDED_CIVIC_CARDS_END -->\n`;
      html = html.replace(templateArticle, `${block}${templateArticle}`);
      addedCount = newCardsToPrepend.length;
    }
  }

  // Attach reliable capture-phase click handler so clicking anywhere on an <article> opens the news brief on-site
  const readerScript = `<script id="CIVIC_NEWS_MODAL_READER">
(function () {
  if (window.__civicNewsReaderBound) return;
  window.__civicNewsReaderBound = true;

  const style = document.createElement("style");
  style.textContent = [
    "article { cursor: pointer; position: relative; }",
    "article a { pointer-events: none; }",
    "#civic-news-drawer { display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.55); z-index: 9999; align-items: center; justify-content: center; padding: 16px; }",
    "#civic-news-drawer.open { display: flex; }",
    "#civic-news-box { background: #fff; color: #0f172a; max-width: 640px; width: 100%; border-radius: 14px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.25); font-family: inherit; }",
    "#civic-news-box h3 { margin: 0 0 12px; font-size: 1.25rem; line-height: 1.35; }",
    "#civic-news-box p { margin: 0 0 20px; font-size: 1rem; line-height: 1.6; color: #334155; }",
    "#civic-news-close { background: #0f766e; color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-weight: 600; cursor: pointer; }"
  ].join("\n");
  document.head.appendChild(style);

  const drawer = document.createElement("div");
  drawer.id = "civic-news-drawer";
  drawer.innerHTML = '<div id="civic-news-box"><h3 id="civic-news-title"></h3><p id="civic-news-body"></p><button type="button" id="civic-news-close">Close Brief</button></div>';
  document.body.appendChild(drawer);

  const titleEl = document.getElementById("civic-news-title");
  const bodyEl = document.getElementById("civic-news-body");
  const closeEl = document.getElementById("civic-news-close");

  function closeDrawer() { drawer.classList.remove("open"); }
  closeEl.addEventListener("click", closeDrawer);
  drawer.addEventListener("click", function (e) { if (e.target === drawer) closeDrawer(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

  document.addEventListener("click", function (ev) {
    const card = ev.target && ev.target.closest ? ev.target.closest("article") : null;
    if (!card) return;
    ev.preventDefault();
    ev.stopPropagation();
    const h = card.querySelector("h1, h2, h3, h4");
    const p = card.querySelector("p");
    titleEl.textContent = h ? h.textContent.trim() : "Civic News Brief";
    bodyEl.textContent = p ? p.textContent.trim() : "";
    drawer.classList.add("open");
  }, true);
})();
</script>`;

  html = html.includes("</body>") ? html.replace("</body>", readerScript + "\n</body>") : html + readerScript;
  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return addedCount;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Updated clickable news cards & prepended count:", added);
}

module.exports = { runPrependCivicCards };
