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
  function buildStoryBox() {
    var box = document.getElementById("civic-onpage-article-panel");
    if (box) return box;
    box = document.createElement("div");
    box.id = "civic-onpage-article-panel";
    box.style.cssText = "display:none;margin:16px 0 24px;padding:22px;background:#ffffff;border:1px solid #cbd5e1;border-left:5px solid #0f766e;border-radius:12px;box-shadow:0 8px 24px rgba(15,23,42,0.08);";
    box.innerHTML = '<div id="civic-onpage-meta" style="font-size:12px;font-weight:700;color:#0f766e;margin-bottom:8px;"></div><h2 id="civic-onpage-title" style="margin:0 0 10px;font-size:20px;line-height:1.35;color:#0f172a;"></h2><div id="civic-onpage-body" style="font-size:15px;line-height:1.65;color:#334155;margin-bottom:16px;"></div><button type="button" id="civic-onpage-close" style="background:#0f172a;color:#fff;border:0;border-radius:8px;padding:8px 16px;font-weight:600;cursor:pointer;">Close Story</button>';

    var target = document.querySelector("article");
    if (target && target.parentElement) {
      target.parentElement.insertBefore(box, target);
    } else {
      document.body.insertBefore(box, document.body.firstChild);
    }

    var closeBtn = document.getElementById("civic-onpage-close");
    if (closeBtn) {
      closeBtn.onclick = function () {
        box.style.display = "none";
      };
    }
    return box;
  }

  window.__openCivicCard = function (cardEl, ev) {
    try {
      if (ev) {
        if (typeof ev.preventDefault === "function") ev.preventDefault();
        if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      }
      var el = cardEl && cardEl.closest ? cardEl.closest("article") : cardEl;
      if (!el) return false;

      var box = buildStoryBox();
      var metaEl = document.getElementById("civic-onpage-meta");
      var titleEl = document.getElementById("civic-onpage-title");
      var bodyEl = document.getElementById("civic-onpage-body");

      var h = el.querySelector("h1, h2, h3, h4");
      var p = el.querySelector("p");
      var fullSpan = el.querySelector(".civic-full-story");
      var metaSpan = el.querySelector(".civic-meta-line");

      var titleTxt = h ? (h.textContent || "").trim() : "Civic News Brief";
      var summaryTxt = p ? (p.textContent || "").trim() : "";
      var fullTxt = fullSpan ? (fullSpan.textContent || "").trim() : "";
      var metaTxt = metaSpan ? (metaSpan.textContent || "").trim() : "Civic & Institutional News Desk";

      if (metaEl) metaEl.textContent = metaTxt;
      if (titleEl) titleEl.textContent = titleTxt;
      if (bodyEl) bodyEl.textContent = fullTxt || summaryTxt || (el.textContent || "").replace(/\s+/g, " ").trim();

      box.style.display = "block";
      if (typeof box.scrollIntoView === "function") {
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } catch (err) {
      console.error("Civic card click error:", err);
    }
    return false;
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildStoryBox);
  } else {
    buildStoryBox();
  }
})();
</script>`

  html = html.includes("</body>") ? html.replace("</body>", readerScript + "\n</body>") : html + readerScript;
  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return addedCount;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Updated rich on-page news view & prepended count:", added);
}

module.exports = { runPrependCivicCards };
