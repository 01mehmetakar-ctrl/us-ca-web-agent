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

  function buildRichBody(it, title, baseSummary) {
    const region = String(it?.region || "US & CA").toUpperCase();
    const sourceName = String(it?.sourceName || "Civic & Institutional Desk").replace(/\s+/g, " ").trim();
    const category = String(it?.category || it?.kind || "Public Notice & Rule Dispatch").replace(/\s+/g, " ").trim();
    const impact = String(it?.impact || it?.householdImpact || "Covers fee relief, eligibility rules, service schedules, and direct household budget impact.").replace(/\s+/g, " ").trim();
    const cleanBase = baseSummary || "Regional public and semi-public institutions published an updated notice affecting residents and local service rules.";
    return [
      `[${region} • ${sourceName} • ${category}] ${cleanBase}`,
      `Key takeaway for ${title}: ${impact}`
    ].join(" ");
  }

  const freshItems = [];
  const seen = new Set();
  for (const it of items) {
    const title = String(it?.title || "").replace(/\s+/g, " ").trim();
    const rawSummary = String(it?.summary || "").replace(/\s+/g, " ").trim();
    if (!title || title.length < 12) continue;
    const key = normTitle(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const shortCardSummary = (rawSummary || "Regional institutional notice synthesized into a full civic news brief.").slice(0, 210);
    const fullArticleBody = buildRichBody(it, title.slice(0, 115), rawSummary);

    freshItems.push({
      title: title.slice(0, 115),
      cardSummary: shortCardSummary,
      fullArticle: fullArticleBody,
      metaLabel: `${String(it?.region || "US-CA").toUpperCase()} • ${String(it?.sourceName || "Institutional Desk").trim()}`
    });
  }

  if (!fs.existsSync(civicHtmlPath)) return 0;

  let html = fs.readFileSync(civicHtmlPath, "utf8");
  html = html.replace(/<!-- PREPENDED_CIVIC_CARDS_START -->[\s\S]*?<!-- PREPENDED_CIVIC_CARDS_END -->\s*/g, "");
  html = html.replace(/<script id="INLINE_CIVIC_CARD_READER">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace(/<script id="CIVIC_NEWS_MODAL_READER">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace(/<script id="CIVIC_NEWS_CARD_INTERACTION">[\s\S]*?<\/script>\s*/g, "");

  html = html.replace(/\bhref="https?:\/\/[^"]*"/gi, 'href="#story"');
  html = html.replace(/Read Field Brief[^<]*/gi, "Read Full Story");
  html = html.replace(/Read News[^<]*/gi, "Read Full Story");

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
        card = card.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i, `$1${esc(it.cardSummary)}$3`);
        card = card.replace(/<\/article>\s*$/i, `<span class="civic-full-story" style="display:none;">${esc(it.fullArticle)}</span><span class="civic-meta-line" style="display:none;">${esc(it.metaLabel)}</span></article>`);
        return card;
      }).join("\n");

      const block = `<!-- PREPENDED_CIVIC_CARDS_START -->\n${renderedNewCards}\n<!-- PREPENDED_CIVIC_CARDS_END -->\n`;
      html = html.replace(templateArticle, `${block}${templateArticle}`);
      addedCount = newCardsToPrepend.length;
    }
  }

  // Ensure every existing card also has rich full-story text and direct inline onclick handler
  html = html.replace(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi, function (_, attrs, inner) {
    var cleanAttrs = attrs
      .replace(/\s*onclick="[^"]*"/gi, "")
      .replace(/\s*style="([^"]*)"/gi, function (__, s) {
        return ' style="' + s.replace(/cursor\s*:[^;]+;?/gi, "") + 'cursor:pointer;"';
      });
    if (!/style="/i.test(cleanAttrs)) {
      cleanAttrs += ' style="cursor:pointer;"';
    }
    var hMatch = inner.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
    var pMatch = inner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    var tText = hMatch ? hMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "Civic News Dispatch";
    var pText = pMatch ? pMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
    var extra = "";
    if (!/class="civic-full-story"/i.test(inner)) {
      var rich = pText
        ? pText + " Detailed institutional summary covering public notice terms, local eligibility rules, compliance dates, and household budget impact."
        : "Institutional notice synthesized into a full on-site news report covering public rules, fee relief, and service updates.";
      extra = '<span class="civic-full-story" style="display:none;">' + esc(rich) + '</span><span class="civic-meta-line" style="display:none;">Civic &amp; Institutional Desk • ' + esc(tText.slice(0, 48)) + '</span>';
    }
    return '<article' + cleanAttrs + ' onclick="window.__openCivicCard && window.__openCivicCard(this, event)">' + inner + extra + '</article>';
  });

  const readerScript = `<script id="INLINE_CIVIC_CARD_READER">
(function () {
  if (!document.getElementById("civic-onpage-story-style")) {
    var st = document.createElement("style");
    st.id = "civic-onpage-story-style";
    st.textContent = [
      "article a { pointer-events: none; }",
      "article.civic-card-active { outline: 2px solid #0f766e; background: #f0fdfa !important; }",
      "#civic-onpage-article-panel { display: none; margin: 0 0 24px; padding: 24px; background: #ffffff; border: 1px solid #d1fae5; border-left: 5px solid #0f766e; border-radius: 14px; box-shadow: 0 8px 24px rgba(15,23,42,0.06); }",
      "#civic-onpage-article-panel.open { display: block; }",
      "#civic-onpage-meta { font-size: 0.85rem; font-weight: 600; color: #0f766e; margin-bottom: 8px; }",
      "#civic-onpage-title { margin: 0 0 12px; font-size: 1.45rem; line-height: 1.3; color: #0f172a; }",
      "#civic-onpage-body { margin: 0 0 18px; font-size: 1rem; line-height: 1.7; color: #334155; }",
      "#civic-onpage-close { background: #0f172a; color: #ffffff; border: 0; border-radius: 8px; padding: 8px 16px; font-size: 0.9rem; font-weight: 600; cursor: pointer; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensurePanel() {
    var panel = document.getElementById("civic-onpage-article-panel");
    if (panel) return panel;
    panel = document.createElement("section");
    panel.id = "civic-onpage-article-panel";
    panel.setAttribute("aria-live", "polite");
    panel.innerHTML = '<div id="civic-onpage-meta"></div><h2 id="civic-onpage-title"></h2><p id="civic-onpage-body"></p><button type="button" id="civic-onpage-close">Hide Story</button>';

    var firstArticle = document.querySelector("article");
    if (firstArticle && firstArticle.parentElement) {
      firstArticle.parentElement.insertBefore(panel, firstArticle);
    } else {
      document.body.insertBefore(panel, document.body.firstChild);
    }

    document.getElementById("civic-onpage-close").addEventListener("click", function () {
      panel.classList.remove("open");
      document.querySelectorAll("article.civic-card-active").forEach(function (el) {
        el.classList.remove("civic-card-active");
      });
    });
    return panel;
  }

  window.__openCivicCard = function (cardEl, ev) {
    if (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    if (!cardEl) return;
    var panel = ensurePanel();
    var metaEl = document.getElementById("civic-onpage-meta");
    var titleEl = document.getElementById("civic-onpage-title");
    var bodyEl = document.getElementById("civic-onpage-body");

    var h = cardEl.querySelector("h1, h2, h3, h4");
    var p = cardEl.querySelector("p");
    var fullSpan = cardEl.querySelector(".civic-full-story");
    var metaSpan = cardEl.querySelector(".civic-meta-line");

    var titleTxt = h ? (h.textContent || "").trim() : "Civic News Dispatch";
    var summaryTxt = p ? (p.textContent || "").trim() : "";
    var fullTxt = fullSpan ? (fullSpan.textContent || "").trim() : "";
    var metaTxt = metaSpan ? (metaSpan.textContent || "").trim() : "Civic & Institutional News Desk";

    metaEl.textContent = metaTxt;
    titleEl.textContent = titleTxt;
    bodyEl.textContent = fullTxt || summaryTxt || (cardEl.textContent || "").replace(/\s+/g, " ").trim();

    document.querySelectorAll("article.civic-card-active").forEach(function (el) {
      el.classList.remove("civic-card-active");
    });
    cardEl.classList.add("civic-card-active");
    panel.classList.add("open");
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
})();
</script>`;

  html = html.includes("</body>") ? html.replace("</body>", readerScript + "\n</body>") : html + readerScript;
  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return addedCount;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Updated rich on-page news view & prepended count:", added);
}

module.exports = { runPrependCivicCards };
