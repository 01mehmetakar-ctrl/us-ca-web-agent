
type NamedPhoto = { name: string; url: string };
function applyUniqueNamedPhotos(html: string, pool: NamedPhoto[], startOffset = 0): string {
  if (!pool.length) return html;
  const existingSrcs = new Set<string>();
  for (const m of html.matchAll(/<img\b[^>]*src=["']([^"']+)["'][^>]*>/gi)) {
    const s = (m[1] || "").trim();
    if (s && !s.startsWith("data:") && !s.includes("brightspotcdn") && !s.includes("npr.org")) {
      existingSrcs.add(s);
    }
  }
  const usedNames = new Set<string>();
  let cursor = startOffset % pool.length;
  let lastUsedName = "";
  let lastUsedUrl = "";
  const pickNextPhoto = (currentSrc: string): NamedPhoto => {
    if (usedNames.size >= pool.length) usedNames.clear();
    for (let step = 0; step < pool.length * 2; step++) {
      const candidate = pool[(cursor + step) % pool.length];
      if (!usedNames.has(candidate.name) && candidate.name !== lastUsedName && candidate.url !== lastUsedUrl && candidate.url !== currentSrc) {
        cursor = (cursor + step + 1) % pool.length;
        usedNames.add(candidate.name);
        lastUsedName = candidate.name;
        lastUsedUrl = candidate.url;
        existingSrcs.add(candidate.url);
        return candidate;
      }
    }
    for (let step = 0; step < pool.length * 2; step++) {
      const candidate = pool[(cursor + step) % pool.length];
      if (candidate.name !== lastUsedName && candidate.url !== lastUsedUrl) {
        cursor = (cursor + step + 1) % pool.length;
        usedNames.add(candidate.name);
        lastUsedName = candidate.name;
        lastUsedUrl = candidate.url;
        return candidate;
      }
    }
    const fallback = pool[cursor % pool.length];
    cursor = (cursor + 1) % pool.length;
    usedNames.add(fallback.name);
    lastUsedName = fallback.name;
    lastUsedUrl = fallback.url;
    return fallback;
  };
  return html.replace(/<article\b[\s\S]*?<\/article>/gi, (article) => {
    const m = article.match(/<img\b[^>]*src=["']([^"']*)["'][^>]*>/i);
    const src = m ? (m[1] || "").trim() : "";
    const isInvalidOrDuplicate = !src || src.startsWith("data:") || src.includes("brightspotcdn") || src.includes("npr.org") || existingSrcs.has(src) || src === lastUsedUrl;
    if (!isInvalidOrDuplicate) {
      existingSrcs.add(src);
      lastUsedUrl = src;
      return article;
    }
    const chosen = pickNextPhoto(src);
    if (/<img\b[^>]*>/i.test(article)) {
      return article.replace(/<img\b[^>]*>/i, (imgTag) => {
        let nextTag = /src=["'][^"']*["']/i.test(imgTag)
          ? imgTag.replace(/src=["'][^"']*["']/i, `src="${chosen.url}"`)
          : imgTag.replace(/<img\b/i, `<img src="${chosen.url}"`);
        if (/data-photo-name=["'][^"']*["']/i.test(nextTag)) {
          nextTag = nextTag.replace(/data-photo-name=["'][^"']*["']/i, `data-photo-name="${chosen.name}"`);
        } else {
          nextTag = nextTag.replace(/<img\b/i, `<img data-photo-name="${chosen.name}"`);
        }
        return nextTag;
      });
    }
    return article;
  });
}

function scoreTopicNiche(item: { title?: string; summary?: string; category?: string; region?: string; url?: string }): { niche: string; civicScore: number; isCivic: boolean } {
  const text = `${item.title || ""} ${item.summary || ""} ${item.category || ""} ${item.url || ""}`.toLowerCase();
  const region = `${item.region || ""}`.toLowerCase();
  const foreignBlock = /\bisrael\b|\beisenkot\b|\bgaza\b|\bukraine\b|\bkyiv\b|\brussia\b|\biran\b|\bchina\b|\bmodi\b|\bcanary islands\b|\bworld title\b|\bwheelchair rugby\b|\bnhl\b|\bsuicide\b|\bshooting\b|\bfiring squad\b|\bexploitation\b/i;
  const civicPillars = [
    /tax refund|tax credit|rebate|fee waiver|wage relief|benefit|assistance|cpp|pension|affordability|housing|cost of living|child care|healthcare|health care|hospital|clinic|medicare|medicaid|prescription|patient|insurance/i,
    /municipal court|local court|district court|small claims|consumer protection|consumer rights|tenant|landlord|utility|water bill|power grid|transit|public transit|infrastructure|city council|mayor|municipality|zoning|permit/i
  ];
  const usCaSignal = /\bus\b|\bu\.s\.\b|united states|canada|canadian|ontario|quebec|toronto|vancouver|ottawa|alberta|manitoba|congress|senate|white house|federal|state|province|municipal|city/i.test(`${text} ${region}`);
  let civicScore = 0;
  for (const rx of civicPillars) {
    const matches = text.match(new RegExp(rx.source, "gi"));
    if (matches) civicScore += matches.length * 10;
  }
  if (usCaSignal) civicScore += 8;
  if (foreignBlock.test(text)) civicScore -= 40;
  const isCivic = civicScore >= 12 && !foreignBlock.test(text);
  return { niche: isCivic ? "civic" : "general", civicScore, isCivic };
}
function filterCivicBriefHtml(html: string): string {
  const civicMatch = /tax refund|tax credit|rebate|fee waiver|wage relief|benefit|assistance|cpp|pension|affordability|housing|cost of living|child care|healthcare|health care|hospital|clinic|medicare|medicaid|prescription|patient|insurance|municipal court|local court|district court|small claims|consumer protection|consumer rights|tenant|landlord|utility|water bill|power grid|transit|public transit|infrastructure|city council|mayor|municipality|zoning|permit/i;
  const offTopicMatch = /\bisrael\b|\beisenkot\b|\bgaza\b|\bukraine\b|\bkyiv\b|\brussia\b|\biran\b|\bchina\b|\bmodi\b|\bcanary islands\b|\bworld title\b|\bwheelchair rugby\b|\bnhl\b|\bsuicide\b|\bshooting\b|\bfiring squad\b|\bexploitation\b/i;
  return html.replace(/<article\b[\s\S]*?<\/article>/gi, (article) => {
    const plain = article.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (offTopicMatch.test(plain)) return "";
    if (!civicMatch.test(plain)) return "";
    return article;
  });
}

const CIVIC_RE = /\b(tax|refund|rebate|relief|benefit|discount|healthcare|hospital|clinic|insurance|court|fine|fee|municipal|local government|tenant|rent|eviction|consumer|utility|hydro|electricity|bill|affordability|senior|disability)\b/i;
const NOISE_LOW_RE = /\b(pizzagate|streamer|disneyland|eurovision|wiretap|celebrity|gossip|tabloid|viral stunt|mammogram|seniors' deals|kyiv|israel|pakistan|canary islands)\b/i;

function filterCivicArticlesStrict(html: string): string {
  return html.replace(/<article\b[\s\S]*?<\/article>/gi, (article) => {
    const plain = article.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (NOISE_LOW_RE.test(plain)) return "";
    if (!CIVIC_RE.test(plain)) return "";
    return article;
  });
}

const LOCAL_PUBLIC_RE = /\b(municipal|municipality|city council|mayor|local government|local court|municipal court|district court|small claims|consumer protection|consumer rights|tenant|rent|eviction|utility|hydro|electricity|water bill|transit|infrastructure|public health|clinic|hospital|tax|refund|rebate|relief|benefit|assistance|senior|disability)\b/i;

function loadLocalMunicipalBulletins(): any[] {
  const items: any[] = [];
  const p = path.join(process.cwd(), "data", "local-civic-briefs.json");
  if (fs.existsSync(p)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(p, "utf8"));
      if (Array.isArray(parsed?.items)) {
        for (const it of parsed.items) {
          if (it && it.title) {
            items.push({ ...it, isLocalPublicBulletin: true, niche: "civic" });
          }
        }
      }
    } catch (_) {}
  }
  return items;
}

function isLocalCivicArticleHtml(articleHtml: string): boolean {
  const plain = articleHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (NOISE_LOW_RE.test(plain)) return false;
  return CIVIC_RE.test(plain) || LOCAL_PUBLIC_RE.test(plain);
}

function prioritizeUniqueLocalFirstOnCivicHtml(html: string): string {
  const seenKeys = new Set<string>();
  const articles: string[] = [];
  for (const m of html.matchAll(/<article\b[\s\S]*?<\/article>/gi)) {
    const art = m[0];
    if (!isLocalCivicArticleHtml(art)) continue;
    const titleMatch = art.match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/i) || art.match(/alt=["']([^"']+)["']/i);
    const normKey = String(titleMatch ? titleMatch[1] : art)
      .replace(/<[^>]+>/g, " ")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .slice(0, 80);
    if (!normKey || seenKeys.has(normKey)) continue;
    seenKeys.add(normKey);
    articles.push(art);
  }
  if (articles.length <= 1) return html;
  const localFirstIdx = articles.findIndex((a) => {
    const t = a.replace(/<[^>]+>/g, " ").toLowerCase();
    return LOCAL_PUBLIC_RE.test(t) || /municipal|local court|city council|transit|clinic|utility|hydro|rebate|refund/i.test(t);
  });
  if (localFirstIdx > 0) {
    const [picked] = articles.splice(localFirstIdx, 1);
    articles.unshift(picked);
  }
  let idx = 0;
  const replaced = html.replace(/<article\b[\s\S]*?<\/article>/gi, () => (idx < articles.length ? articles[idx++] : ""));
  return replaced;
}

function injectLocalCivicBulletinsFirst(html: string): string {
  const p = path.join(process.cwd(), "data", "local-civic-briefs.json");
  if (!fs.existsSync(p)) return html;
  let items: any[] = [];
  try { const j = JSON.parse(fs.readFileSync(p, "utf8")); if (Array.isArray(j?.items)) items = j.items; } catch (_) {}
  if (!items.length) return html;
  html = html.replace(/<!-- LOCAL_CIVIC_FIRST_START -->[\s\S]*?<!-- LOCAL_CIVIC_FIRST_END -->\s*/g, "");
  const photos = [
    "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80"
  ];
  const cards = items.slice(0, 4).map((it: any, i: number) => {
    const title = String(it.title || "Local Municipal Civic Bulletin").slice(0, 100);
    const summary = String(it.summary || "Local public agency and municipal budget update.").slice(0, 150);
    const region = String(it.region || "us").toLowerCase();
    const source = String(it.sourceName || "Local Municipal Desk");
    const url = String(it.url || "#");
    const photo = photos[i % photos.length];
    return `<article class="card local-civic-card" data-local-bulletin="true"><a class="card-link" href="${url}" target="_blank" rel="noopener noreferrer"><div class="card-media"><img src="${photo}" alt="${title}" loading="lazy" style="width:100%;height:170px;object-fit:cover;border-radius:8px;display:block;"></div><div class="card-body"><div class="card-meta"><span class="badge ${region}">${region.toUpperCase()}</span><span class="source">${source} · Local Bulletin</span></div><h2 class="card-title">${title}</h2><p class="card-summary">${summary}</p><div class="tags"><span class="tag">Local Civic Bulletin</span><span class="tag">Household &amp; Relief</span></div></div></a></article>`;
  }).join("\n");
  const wrapped = `<!-- LOCAL_CIVIC_FIRST_START -->\n${cards}\n<!-- LOCAL_CIVIC_FIRST_END -->`;
  if (/<div\b[^>]*class=["'][^"']*(?:grid|cards|briefs-grid|feed-grid)[^"']*["'][^>]*>/i.test(html)) {
    return html.replace(/(<div\b[^>]*class=["'][^"']*(?:grid|cards|briefs-grid|feed-grid)[^"']*["'][^>]*>)/i, `$1\n${wrapped}`);
  }
  return html.replace(/(<article\b)/i, `${wrapped}\n$1`);
}

function finalizeSiteTabsAndBriefs(): void {
  const civicNamedPool: NamedPhoto[] = [
    { name: "civic-01-team-collab", url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-02-analytics-screen", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-03-public-debate", url: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-04-data-dashboard", url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-05-capitol-dome", url: "https://images.unsplash.com/photo-1501466044931-626978124377?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-06-policy-planning", url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-07-executive-brief", url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-08-press-podium", url: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-09-newsroom-desk", url: "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-10-field-dispatch", url: "https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-11-morning-press", url: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-12-courthouse-gavel", url: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-13-city-skyline", url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-14-financial-tower", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-15-assembly-hall", url: "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-16-handshake-accord", url: "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-17-legal-contract", url: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-18-public-library", url: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-19-research-notes", url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-20-strategy-session", url: "https://images.unsplash.com/photo-1523287562758-66c7fc58967f?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-21-budget-ledger", url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-22-digital-network", url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-23-forum-stage", url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-24-workflow-board", url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-25-metro-transit", url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-26-urban-bridge", url: "https://images.unsplash.com/photo-1477346611705-65d18832ce51?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-27-green-energy", url: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-28-healthcare-care", url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-29-housing-neighborhood", url: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-30-trade-port", url: "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-31-industrial-grid", url: "https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-32-summit-panel", url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-33-economic-chart", url: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-34-community-talk", url: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-35-policy-archive", url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=80" },
    { name: "civic-36-civic-square", url: "https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&w=1200&q=80" }
  ];
  const pubDirLocal = path.join(process.cwd(), "public");
  if (!fs.existsSync(pubDirLocal)) return;

  const makeBar = (active: "agenda" | "civic") =>
    `<div id="global-civic-tabs" style="max-width:1200px;margin:14px auto 6px;padding:0 20px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-family:system-ui,-apple-system,sans-serif;">
      <a href="/" style="padding:8px 16px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;${active === "agenda" ? "background:#111827;color:#ffffff;" : "background:#f3f4f6;color:#111827;border:1px solid #e5e7eb;"} ">1. Agenda Feed</a>
      <a href="/civic-briefs/" style="padding:8px 16px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;${active === "civic" ? "background:#0f766e;color:#ffffff;" : "background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;"} ">2. Civic, Relief &amp; Field Briefs</a>
    </div>`;

  const targets = [
    { file: path.join(pubDirLocal, "index.html"), active: "agenda" as const, offset: 0 },
    { file: path.join(pubDirLocal, "us", "index.html"), active: "agenda" as const, offset: 7 },
    { file: path.join(pubDirLocal, "ca", "index.html"), active: "agenda" as const, offset: 14 },
    { file: path.join(pubDirLocal, "civic-briefs", "index.html"), active: "civic" as const, offset: 21 }
  ];

  for (const t of targets) {
    if (!fs.existsSync(t.file)) continue;
    let html = fs.readFileSync(t.file, "utf8");
    html = html.replace(/<div id="(?:civic-tabs-bar|civic-top-tabs|global-civic-tabs)"[\s\S]*?<\/div>\s*/gi, "");
    html = html.replace(/<nav[^>]*>[\s\S]*?2\.\s*Civic,\s*Relief\s*&amp;\s*Field\s*Briefs[\s\S]*?<\/nav>\s*/gi, "");
    const bar = makeBar(t.active);
    if (/<body[^>]*>/i.test(html)) {
      html = html.replace(/(<body[^>]*>)/i, `$1\n${bar}`);
    } else {
      html = `${bar}\n${html}`;
    }
    html = applyUniqueNamedPhotos(html, civicNamedPool, t.offset);
    if (t.file.endsWith(path.join("civic-briefs", "index.html"))) {
      html = filterCivicArticlesStrict(html);
      html = prioritizeUniqueLocalFirstOnCivicHtml(html);
      html = injectLocalCivicBulletinsFirst(html);
    }
    fs.writeFileSync(t.file, html, "utf8");
  }
}
