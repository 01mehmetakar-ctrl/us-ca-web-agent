const fs = require("fs");
const path = require("path");

function slugify(text) {
  return String(text || "civic-brief")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "civic-brief";
}

function collectLocalImages(publicDir) {
  const found = [];
  const skipDirs = new Set(["node_modules", ".git", "civic-briefs"]);
  function walk(dir, relPrefix) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.isDirectory()) {
        if (skipDirs.has(ent.name)) continue;
        walk(path.join(dir, ent.name), relPrefix ? relPrefix + "/" + ent.name : ent.name);
      } else if (/\.(jpe?g|png|webp)$/i.test(ent.name)) {
        const rel = "/" + (relPrefix ? relPrefix + "/" + ent.name : ent.name);
        if (!/favicon|icon|logo-16|logo-32/i.test(rel)) {
          found.push(rel);
        }
      }
    }
  }
  walk(publicDir, "");
  return found;
}

function findReferenceArticleHtml(publicDir) {
  for (const regionDir of ["us", "ca"]) {
    const fullRegion = path.join(publicDir, regionDir);
    if (!fs.existsSync(fullRegion)) continue;
    const subs = fs.readdirSync(fullRegion, { withFileTypes: true }).filter((d) => d.isDirectory());
    for (const s of subs) {
      const candidate = path.join(fullRegion, s.name, "index.html");
      if (fs.existsSync(candidate)) {
        const content = fs.readFileSync(candidate, "utf8");
        if (/Key Perspectives/i.test(content) && /Full Context/i.test(content)) {
          return content;
        }
      }
    }
  }
  return "";
}

function runPrependCivicCards() {
  const cwd = process.cwd();
  const publicDir = path.join(cwd, "public");
  const civicDir = path.join(publicDir, "civic-briefs");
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

  const images = collectLocalImages(publicDir);
  const refHtml = findReferenceArticleHtml(publicDir);

  let refHead = "";
  let refTopNav = "";
  let refCardCss = "";
  if (refHtml) {
    const headMatch = refHtml.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
    if (headMatch) {
      refHead = headMatch[1].replace(/<title>[\s\S]*?<\/title>/i, "");
    }
    const navMatch = refHtml.match(/<(nav|header)[^>]*>[\s\S]*?<\/(nav|header)>/i);
    if (navMatch) {
      refTopNav = navMatch[0];
    }
    const styleMatch = refHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
    if (styleMatch) {
      refCardCss = styleMatch[1];
    }
  }

  const stories = [];
  const seen = new Set();
  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const title = String(it?.title || "").replace(/\s+/g, " ").trim();
    const summary = String(it?.summary || "").replace(/\s+/g, " ").trim();
    if (!title || title.length < 12) continue;
    const key = normTitle(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const regRaw = String(it?.region || "").toLowerCase();
    const regionCode = regRaw.startsWith("ca") || /canada|ontario|bc|quebec/i.test(title + " " + summary) ? "ca" : "us";
    const regionLabel = regionCode === "ca" ? "Canada" : "United States";
    const sourceName = String(it?.sourceName || "Civic & Institutional Desk").replace(/\s+/g, " ").trim();
    const category = String(it?.category || it?.kind || "Public Notice & Rule Dispatch").replace(/\s+/g, " ").trim();
    const impact = String(it?.impact || it?.householdImpact || "Covers public eligibility rules, notice terms, fee relief, service schedules, and direct household budget impact.").replace(/\s+/g, " ").trim();
    const lead = summary || "Regional public and semi-public institutions published an updated notice affecting residents, local rules, and household costs.";
    const heroImg = images.length > 0 ? images[idx % images.length] : "";
    const secondImg = images.length > 0 ? images[(idx + 1) % images.length] : heroImg;
    const slug = slugify(title);
    const relUrl = `./${slug}/`;

    const words = title.toLowerCase().replace(/[^a-z0-9\s]+/g, " ").split(/\s+/).filter((w) => w.length > 3).slice(0, 4);
    const tags = [
      regionLabel + " civic notice",
      "policy & agenda analysis",
      category.slice(0, 28),
      ...words
    ].slice(0, 7);

    stories.push({
      title: title.slice(0, 120),
      lead,
      regionCode,
      regionLabel,
      sourceName,
      category,
      impact,
      heroImg,
      secondImg,
      tags,
      slug,
      relUrl
    });
  }

  function renderEditorialPage(story, allStories) {
    const related = allStories.filter((s) => s.slug !== story.slug).slice(0, 3);
    const relatedHtml = related.map((r) => `
      <a class="rel-card" href="../${esc(r.slug)}/" style="display:block;text-decoration:none;color:inherit;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;">
        <div style="font-size:12px;font-weight:700;color:#2563eb;margin-bottom:6px;">${esc(r.regionCode.toUpperCase())} • ${esc(r.sourceName)}</div>
        <div style="font-weight:700;font-size:15px;line-height:1.35;color:#0f172a;margin-bottom:6px;">${esc(r.title)}</div>
        <div style="font-size:13px;color:#475569;line-height:1.45;">${esc(r.lead.slice(0, 110))}</div>
      </a>
    `).join("\n");

    const tagHtml = story.tags.map((tg) => `<span class="pill-tag">${esc(tg)}</span>`).join("\n");
    const heroBlock = story.heroImg
      ? `<div class="hero-media"><img src="${esc(story.heroImg)}" alt="${esc(story.title)}" /></div>`
      : "";
    const secondMediaBlock = story.secondImg
      ? `<div class="secondary-media"><img src="${esc(story.secondImg)}" alt="${esc(story.title)} context" /><div class="media-caption-box"><div class="media-kicker">INSTITUTIONAL &amp; POLICY BRIEFING</div><div class="media-sub">Broader civic and institutional context surrounding the notice and household impact.</div></div></div>`
      : "";

    const defaultNav = `<nav class="top-nav"><a href="../">All Briefs</a><a href="../?region=us">United States</a><a href="../?region=ca">Canada</a></nav>`;
    const topNavHtml = refTopNav
      ? refTopNav.replace(/href="\//g, 'href="/')
      : defaultNav;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(story.title)} — Civic, Relief &amp; Field Briefs</title>
  ${refHead}
  <style>
    ${refCardCss}
    body { margin: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f4f6f9; color: #0f172a; line-height: 1.65; }
    .page-shell { max-width: 820px; margin: 24px auto 56px; padding: 0 18px; }
    .top-nav, nav.top-nav { display: flex; gap: 16px; align-items: center; margin-bottom: 16px; font-size: 14px; font-weight: 600; }
    .top-nav a, nav.top-nav a { color: #334155; text-decoration: none; }
    .top-nav a:hover, nav.top-nav a:hover { color: #0f172a; }
    .story-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04); }
    .hero-media { margin-bottom: 18px; border-radius: 12px; overflow: hidden; background: #e2e8f0; }
    .hero-media img { display: block; width: 100%; max-height: 400px; object-fit: cover; }
    .meta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 13px; color: #64748b; }
    .region-badge { background: #1d4ed8; color: #ffffff; font-weight: 700; font-size: 12px; padding: 3px 10px; border-radius: 999px; }
    .story-title { margin: 0 0 10px; font-size: 2rem; line-height: 1.22; font-weight: 800; color: #0f172a; }
    .story-lead { margin: 0 0 18px; font-size: 1.05rem; color: #475569; }
    .share-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; margin-bottom: 14px; font-size: 14px; }
    .copy-btn { background: #0f172a; color: #ffffff; border: 0; border-radius: 8px; padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .tags-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
    .pill-tag { background: #f1f5f9; color: #334155; font-size: 12px; font-weight: 600; padding: 5px 11px; border-radius: 999px; }
    .section-h2 { margin: 24px 0 12px; font-size: 1.35rem; font-weight: 700; color: #0f172a; }
    .perspectives-list { margin: 0 0 22px; padding-left: 20px; color: #1e293b; }
    .perspectives-list li { margin-bottom: 10px; }
    .body-p { margin: 0 0 16px; font-size: 1rem; color: #1e293b; }
    .secondary-media { margin: 22px 0 28px; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; background: #ffffff; }
    .secondary-media img { display: block; width: 100%; max-height: 360px; object-fit: cover; }
    .media-caption-box { padding: 14px 18px; background: #f8fafc; }
    .media-kicker { font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: #475569; margin-bottom: 4px; }
    .media-sub { font-size: 13px; color: #64748b; }
    .related-section { margin-top: 28px; }
    .related-title { margin: 0 0 14px; font-size: 1.35rem; font-weight: 800; color: #0f172a; }
    .related-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
  </style>
</head>
<body>
  <div class="page-shell">
    ${topNavHtml}
    <article class="story-card">
      ${heroBlock}
      <div class="meta-row">
        <span class="region-badge">${esc(story.regionLabel)}</span>
        <span><strong>${esc(story.sourceName)}</strong></span>
        <span>•</span>
        <span>${esc(story.category)}</span>
      </div>
      <h1 class="story-title">${esc(story.title)}</h1>
      <p class="story-lead">${esc(story.lead)}</p>

      <div class="share-bar">
        <div><strong>Share this brief:</strong> Copy title &amp; link for communities or discussions.</div>
        <button type="button" class="copy-btn" id="copyBriefBtn">Copy Share Brief</button>
      </div>

      <div class="tags-row">${tagHtml}</div>

      <h2 class="section-h2">Key Perspectives</h2>
      <ul class="perspectives-list">
        <li><strong>Core brief:</strong> ${esc(story.lead)}</li>
        <li><strong>Institutional &amp; household impact:</strong> ${esc(story.impact)}</li>
        <li><strong>Stakeholder &amp; policy angle across ${esc(story.regionLabel)}:</strong> Public agencies and residents weigh immediate relief, fee or rule adjustments, and compliance timelines against fiscal and administrative execution.</li>
      </ul>

      <h2 class="section-h2">Full Context &amp; Analysis</h2>
      <p class="body-p">${esc(story.lead)}</p>
      <p class="body-p">Across institutional notices and public filings from ${esc(story.sourceName)}, observers highlight how ${esc(story.category.toLowerCase())} updates shape local eligibility, public service access, and household budgets. ${esc(story.impact)}</p>
      <p class="body-p">In ${esc(story.regionCode.toUpperCase())} public and civic discourse, official notices, public clinics, courts, and municipal bodies are evaluated for clarity, timely implementation, and practical relief for residents and small households.</p>

      <h2 class="section-h2">Key Angles &amp; What to Watch Next</h2>
      <p class="body-p">As follow-up notices, application windows, and implementation guidance emerge, readers are watching how ${esc(story.sourceName)} rolls out procedures, how households and local groups respond, and whether additional relief or rule adjustments follow.</p>

      ${secondMediaBlock}
    </article>

    ${related.length > 0 ? `<section class="related-section"><h2 class="related-title">Related ${esc(story.regionLabel)} Briefs</h2><div class="related-grid">${relatedHtml}</div></section>` : ""}
  </div>
  <script>
    (function () {
      var btn = document.getElementById("copyBriefBtn");
      if (btn) {
        btn.addEventListener("click", function () {
          var txt = document.title + " - " + window.location.href;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).catch(function () {});
          }
          var orig = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = orig; }, 1600);
        });
      }
    })();
  </script>
</body>
</html>`;
  }

  for (const st of stories) {
    const storyDir = path.join(civicDir, st.slug);
    fs.mkdirSync(storyDir, { recursive: true });
    fs.writeFileSync(path.join(storyDir, "index.html"), renderEditorialPage(st, stories), "utf8");
  }

  if (!fs.existsSync(civicHtmlPath)) return stories.length;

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
        card = card.replace(/Read Field Brief[^<]*/gi, "Open Brief");
        card = card.replace(/Open Story[^<]*/gi, "Open Brief");
        card = card.replace(/(<h[1-4]\b[^>]*>)([\s\S]*?)(<\/h[1-4]>)/i, `$1${esc(st.title)}$3`);
        card = card.replace(/(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i, `$1${esc(st.lead.slice(0, 185))}$3`);
        return card;
      }).join("\n");

      const block = `<!-- PREPENDED_CIVIC_CARDS_START -->\n${renderedNewCards}\n<!-- PREPENDED_CIVIC_CARDS_END -->\n`;
      html = html.replace(firstArticleMatch[0], `${block}${firstArticleMatch[0]}`);
      addedCount = newStories.length;
    }
  }

  html = html.replace(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi, function (_, attrs, inner) {
    var hMatch = inner.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
    var tText = hMatch ? hMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "civic-brief";
    var slug = slugify(tText);
    var relUrl = "./" + slug + "/";
    var storyDir = path.join(civicDir, slug);
    var storyFile = path.join(storyDir, "index.html");
    if (!fs.existsSync(storyFile)) {
      var pMatch = inner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
      var pText = pMatch ? pMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "Regional public and institutional brief.";
      var fallbackStory = {
        title: tText,
        lead: pText,
        regionCode: "us",
        regionLabel: "United States",
        sourceName: "Civic & Institutional Desk",
        category: "Public Notice & Rule Dispatch",
        impact: "Covers public eligibility rules, notice terms, fee relief, service schedules, and direct household budget impact.",
        heroImg: images.length > 0 ? images[0] : "",
        secondImg: images.length > 1 ? images[1] : (images[0] || ""),
        tags: ["civic notice", "policy & agenda analysis", "household budget"],
        slug: slug,
        relUrl: relUrl
      };
      fs.mkdirSync(storyDir, { recursive: true });
      fs.writeFileSync(storyFile, renderEditorialPage(fallbackStory, stories.length ? stories : [fallbackStory]), "utf8");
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
      .replace(/Read Field Brief[^<]*/gi, "Open Brief")
      .replace(/Open Story[^<]*/gi, "Open Brief");
    return '<article' + cleanAttrs + ' data-story-url="' + esc(relUrl) + '" onclick="if(!event.target.closest(\'a\')){window.location.href=this.getAttribute(\'data-story-url\');}">' + updatedInner + '</article>';
  });

  fs.writeFileSync(civicHtmlPath, html, "utf8");
  return addedCount;
}

if (require.main === module) {
  const added = runPrependCivicCards();
  console.log("Generated full editorial brief pages & wired cards. New cards:", added);
}

module.exports = { runPrependCivicCards };
