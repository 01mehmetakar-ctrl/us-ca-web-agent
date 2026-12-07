const fs = require("fs");
const path = require("path");

function slugify(text) {
  return String(text || "civic-story")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "civic-story";
}

function runPrependCivicCards() {
  const cwd = process.cwd();
  const civicDir = path.join(cwd, "public", "civic-briefs");
  const civicHtmlPath = path.join(civicDir, "index.html");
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

  function buildArticlePageHtml(story) {
    const safeTitle = esc(story.title);
    const safeMeta = esc(story.metaLabel);
    const safeSummary = esc(story.cardSummary);
    const safeBody = esc(story.fullArticle);
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Civic &amp; Relief Briefs</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #f8fafc; color: #0f172a; line-height: 1.65; }
    .wrap { max-width: 820px; margin: 36px auto; padding: 0 20px; }
    .back-link { display: inline-block; margin-bottom: 18px; color: #0f766e; font-weight: 600; text-decoration: none; }
    .back-link:hover { text-decoration: underline; }
    article.story-page { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05); }
    .meta { font-size: 0.85rem; font-weight: 700; color: #0f766e; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 10px; }
    h1 { margin: 0 0 14px; font-size: 1.85rem; line-height: 1.25; color: #0f172a; }
    .lead { font-size: 1.1rem; color: #334155; font-weight: 500; margin: 0 0 18px; }
    .body { font-size: 1rem; color: #1e293b; margin: 0; }
  </style>
</head>
<body>
  <main class="wrap">
    <a class="back-link" href="../">&larr; Back to Civic, Relief &amp; Field Briefs</a>
    <article class="story-page">
      <div class="meta">${safeMeta}</div>
      <h1>${safeTitle}</h1>
      <p class="lead">${safeSummary}</p>
      <p class="body">${safeBody}</p>
    </article>
  </main>
</body>
</html>`;
  }

  const stories = [];
  const seen = new Set();
  for (const it of items) {
    const title = String(it?.title || "").replace(/\s+/g, " ").trim();
    const rawSummary = String(it?.summary || "").replace(/\s+/g, " ").trim();
    if (!title || title.length < 12) continue;
    const key = normTitle(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const region = String(it?.region || "US & CA").toUpperCase();
    const sourceName = String(it?.sourceName || "Civic & Institutional Desk").replace(/\s+/g, " ").trim();
    const category = String(it?.category || it?.kind || "Public Notice & Rule Dispatch").replace(/\s+/g, " ").trim();
    const impact = String(it?.impact || it?.householdImpact || "Covers public eligibility rules, notice terms, fee relief, service schedules, and household budget impact.").replace(/\s+/g, " ").trim();
    const cardSummary = (rawSummary || "Regional institutional notice synthesized into a dedicated news brief.").slice(0, 210);
    const fullArticle = [
      `${rawSummary || cardSummary}`,
      `Institutional scope (${region} - ${sourceName}, ${category}): ${impact}`
    ].join(" ");
    const slug = slugify(title);
    const relUrl = `./${slug}/`;

    stories.push({
      title: title.slice(0, 115),
      cardSummary,
      fullArticle,
      metaLabel: `${region} • ${sourceName} • ${category}`,
      slug,
      relUrl
    });

    const storyDir = path.join(civicDir, slug);
    fs.mkdirSync(storyDir, { recursive: true });
    fs.writeFileSync(path.join(storyDir, "index.html"), buildArticlePageHtml({
      title: title.slice(0, 115),
      cardSummary,
      fullArticle,
      metaLabel: `${region} • ${sourceName} • ${category}`
    }), "utf8");
  }

  if (!fs.existsSync(civicHtmlPath)) return 0;

  let html = fs.readFileSync(civicHtmlPath, "utf8");
  html = html.replace(/<!-- PREPENDED_CIVIC_CARDS_START -->[\s\S]*?<!-- PREPENDED_CIVIC_CARDS_END -->\s*/g, "");
  html = html.replace(/<script id="INLINE_CIVIC_CARD_READER">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace(/<script id="CIVIC_NEWS_MODAL_READER">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace(/<script id="CIVIC_NEWS_CARD_INTERACTION">[\s\S]*?<\/script>\s*/g, "");

  let addedCount = 0;
  const firstArticleMatch = html.match(/<article\b[^>]*>[\s\S]*?<\/article>/i);
  if (firstArticleMatch && stories.length > 0) {
    const templateArticle = firstArticleMatch[0].replace(/\s*onclick="[^"]*"/gi, "");
    const existingArticles = [...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)].map((m) => m[0]);
    const existingKeys = new Set(
      existingArticles.map((art) => {
        const h = art.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
        return normTitle(h ? h[1].replace(/<[^>]+>/g, " ") : "");
      }).filter(Boolean)
    );

    const newStories = stories.filter((st) => !existingKeys.has(normTitle(st.title)));
    if (newStories.length > 0) {
      const renderedNewCards = newStories.map((st) => {
        let card = templateArticle;
        card = card.replace(/(<a\b[^>]*\bhref=")[^"]*(")/i, `$1${esc(st.relUrl)}$2`);
        card = card.replace(/Read Field Brief[^<]*/gi, "Open Story");
        card = card.replace(/(<h[1-4]\b[^>]*>)([\s\S]*?)(<\/h[1-4]>)/i, `$1${esc(st.title)}$3`);
        card = card.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i, `$1${esc(st.cardSummary)}$3`);
        card = card.replace(/<article\b([^>]*)>/i, `<article$1 data-story-url="${esc(st.relUrl)}" onclick="if(!event.target.closest('a')){window.location.href=this.getAttribute('data-story-url');}">`);
        return card;
      }).join("\n");

      const block = `<!-- PREPENDED_CIVIC_CARDS_START -->\n${renderedNewCards}\n<!-- PREPENDED_CIVIC_CARDS_END -->\n`;
      html = html.replace(firstArticleMatch[0], `${block}${firstArticleMatch[0]}`);
      addedCount = newStories.length;
    }
  }

  // Ensure all cards navigate to their own dedicated story page on click instead of expanding inside the card
  html = html.replace(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi, function (_, attrs, inner) {
    var hMatch = inner.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
    var tText = hMatch ? hMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "civic-story";
    var slug = slugify(tText);
    var relUrl = "./" + slug + "/";
    var storyDir = path.join(civicDir, slug);
    if (!fs.existsSync(path.join(storyDir, "index.html"))) {
      var pMatch = inner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
      var pText = pMatch ? pMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
      fs.mkdirSync(storyDir, { recursive: true });
      fs.writeFileSync(path.join(storyDir, "index.html"), buildArticlePageHtml({
        title: tText,
        cardSummary: pText,
        fullArticle: pText + " Full institutional notice summary covering rules, eligibility, schedules, and household budget impact.",
        metaLabel: "Civic & Institutional News Desk"
      }), "utf8");
    }
    var cleanAttrs = attrs
      .replace(/\s*onclick="[^"]*"/gi, "")
      .replace(/\s*data-story-url="[^"]*"/gi, "")
      .replace(/\s*style="([^"]*)"/gi, function (__, s) {
        return ' style="' + s.replace(/cursor\s*:[^;]+;?/gi, "") + 'cursor:pointer;"';
      });
    if (!/style="/i.test(cleanAttrs)) {
      cleanAttrs += ' style="cursor:pointer;"';
    }
    var updatedInner = inner
      .replace(/\bhref="[^"]*"/gi, 'href="' + esc(relUrl) + '"')
      .replace(/Read Field Brief[^<]*/gi, "Open Story")
      .replace(/Read News[^<]*/gi, "Open Story")
      .replace(/Read Full Story[^<]*/gi, "Open Story");
    return '<article' + cleanAttrs + ' data-story-url="' + esc(relUrl) + '" onclick="if(!event.target.closest(\'a\')){window.location.href=this.getAttribute(\'data-story-url\');}">' + updatedInner + '</article>';
  });

  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return addedCount;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Generated dedicated story pages & wired card navigation. New cards:", added);
}

module.exports = { runPrependCivicCards };
