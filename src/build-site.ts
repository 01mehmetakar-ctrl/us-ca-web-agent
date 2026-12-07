
function finalizeSiteTabsAndBriefs(): void {
  const civicPhotoPool: string[] = ["https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/4200x2472+0+0/resize/4200x2472!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F51%2F28%2F1f6a8b4644538917845b9c4a475b%2Fgettyimages-2298257785.jpg","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/1024x683+0+0/resize/1024x683!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F3d%2F18%2Fca75d01f4dbd92a24b149197226a%2Fgettyimages-2308240548.jpg","https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/3000x1688+0+200/resize/3000x1688!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F95%2Fce%2Fec0dee0b4354ac832502bb0fb1f0%2Fgettyimages-1359725650.jpg","https://images.unsplash.com/photo-1501466044931-626978124377?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/5112x3408+0+0/resize/5112x3408!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F75%2F3e%2Fc5ae29784fd88e6c4a8b2e226241%2Fgettyimages-2307454220.jpg","https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/2412x1809+0+597/resize/2412x1809!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2Fcb%2F8f%2F165548294af6a5e89a65519c3775%2Fgettyimages-50994149.jpg","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/5834x3889+0+0/resize/5834x3889!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F96%2F7a%2F896f9686459d9efc335c68c08ed8%2F20261110-cvh-30203.jpg","https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=nx-s1-6065234","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/6888x4592+0+0/resize/6888x4592!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2Fd2%2Ff7%2F23e6f1494600b62e8bd886b9684a%2Fap26335610087982.jpg","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/7279x4853+0+0/resize/7279x4853!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2Fe1%2F3f%2Ff20130ce4744bafe07642e4ef8ac%2Fap26339322517276.jpg","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/3400x1727+0+0/resize/3400x1727!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F60%2F9d%2F36c9e8db44af8ae4dc9e9f61841a%2Fgettyimages-1033401748.jpg","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/4800x2700+0+0/resize/4800x2700!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F58%2F74%2F385be902476b8930ae80eccbb4f2%2Fhbarczyk-npr-exisis-final.jpg","https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/1501x1000+0+0/resize/1501x1000!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2Ff6%2F26%2F2c3ec260469890d54df65771e9d1%2Fap25342542479378.jpg","https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&amp;fit=crop&amp;w=1200&amp;q=80","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/4500x3000+0+0/resize/4500x3000!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2Fb3%2Ffb%2Fa417cafc4df09c52863cd847638b%2Fap26241829259454.jpg","https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=nx-s1-6060150","https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=nx-s1-6062156","https://npr.brightspotcdn.com/dims3/default/strip/false/crop/5255x3503+0+0/resize/5255x3503!/quality/85/format/webp/?url=https%3A%2F%2Fnpr-production-npr.s3.us-east-1.amazonaws.com%2Fbrightspot%2F65%2Ffa%2F7a482e8043ea980a011d86fd483c%2Fgettyimages-2307762003.jpg","https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=nx-s1-6043191","https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=nx-s1-6067262"];
  const pubDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(pubDir)) return;

  const makeBar = (active: "agenda" | "civic") =>
    `<div id="global-civic-tabs" style="max-width:1200px;margin:14px auto 6px;padding:0 20px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-family:system-ui,-apple-system,sans-serif;">
      <a href="/" style="padding:8px 16px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;${active === "agenda" ? "background:#111827;color:#ffffff;" : "background:#f3f4f6;color:#111827;border:1px solid #e5e7eb;"}">1. Agenda Feed</a>
      <a href="/civic-briefs/" style="padding:8px 16px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;${active === "civic" ? "background:#0f766e;color:#ffffff;" : "background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;"}">2. Civic, Relief &amp; Field Briefs</a>
    </div>`;

  const targets = [
    { file: path.join(pubDir, "index.html"), active: "agenda" as const },
    { file: path.join(pubDir, "us", "index.html"), active: "agenda" as const },
    { file: path.join(pubDir, "ca", "index.html"), active: "agenda" as const },
    { file: path.join(pubDir, "civic-briefs", "index.html"), active: "civic" as const }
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
    if (t.file.endsWith(path.join("civic-briefs", "index.html")) && civicPhotoPool.length > 0) {
      let pIdx = 0;
      html = html.replace(/<div[^>]*>(?:(?!<\/div>)[\s\S])*?Auto-generated editorial card[\s\S]*?<\/div>\s*<\/div>/gi, () => {
        const pic = civicPhotoPool[pIdx % civicPhotoPool.length];
        pIdx++;
        return '<div style="width:100%;height:190px;overflow:hidden;border-radius:10px 10px 0 0;background:#0f172a;"><img src="' + pic + '" alt="Brief photo" style="width:100%;height:100%;object-fit:cover;display:block;"></div>';
      });
      html = html.replace(/<div\s+style="max-width:1200px;margin:14px auto 0;padding:0 20px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">[\s\S]*?<\/div>\s*/gi, "");
    }
    fs.writeFileSync(t.file, html, "utf8");
  }
}















function buildCivicBriefsPages(topics: any[]): void {
  const civicDir = path.join(process.cwd(), "public", "civic-briefs");
  fs.mkdirSync(civicDir, { recursive: true });

  const highReliefRe = /\b(refund|rebate|tax relief|property tax|waste fee|garbage fee|fee waiver|grant|benefit|subsidy|discount|claim|settlement|cost of living|affordability|cpp|pension|allowance|credit)\b/i;
  const civicInstRe = /\b(municipal|city council|county|borough|ward|district|health|hospital|clinic|medical|patient|pharmacy|court|tribunal|bylaw|ordinance|regulation|statute|ombudsman|consumer|recall|advisory|housing|transit|utility|hydro|water bill)\b/i;
  const noiseRe = /\b(spacex|satellites|orbit|iran|missile|drone|military|shooter|execution|firing squad|jail|prison|mangione|nhl|golfers|billie holiday)\b/i;

  const ranked = [...(Array.isArray(topics) ? topics : [])]
    .map((item) => {
      const txt = `${item?.title || ""} ${item?.summary || ""} ${item?.source || ""}`;
      let rScore = Number(item?.score) || 0;
      if (highReliefRe.test(txt)) rScore += 120;
      if (civicInstRe.test(txt)) rScore += 60;
      if (noiseRe.test(txt)) rScore -= 150;
      return { item, rScore };
    })
    .sort((a, b) => b.rScore - a.rScore)
    .map((x) => x.item)
    .slice(0, 24);

  const cardsHtml = ranked.map((item, idx) => {
    const slug = String(item?.slug || item?.id || `brief-${idx + 1}`)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || `brief-${idx + 1}`;
    const title = String(item?.title || "Institutional & Relief Update").replace(/</g, "&lt;");
    const summary = String(item?.summary || "").replace(/</g, "&lt;");
    const region = String(item?.region || "US & CA").replace(/</g, "&lt;");
    const source = String(item?.source || "Field & Institutional Desk").replace(/</g, "&lt;");
    const imgSrc = item?.imageUrl || item?.image || "";
    const detailDir = path.join(civicDir, slug);
    fs.mkdirSync(detailDir, { recursive: true });

    const detailHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} — Civic &amp; Relief Field Briefs</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#111827;background:#ffffff;margin:0;">
  <div style="max-width:920px;margin:0 auto;padding:20px;">
    <nav style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap;">
      <a href="/" style="padding:8px 14px;border-radius:8px;text-decoration:none;background:#f3f4f6;color:#111827;font-weight:600;">1. Agenda Feed</a>
      <a href="/civic-briefs/" style="padding:8px 14px;border-radius:8px;text-decoration:none;background:#0f766e;color:#ffffff;font-weight:600;">2. Civic, Relief &amp; Field Briefs</a>
    </nav>
    <p style="font-size:13px;color:#0f766e;font-weight:700;margin:0 0 6px;">${region} • ${source}</p>
    <nav class="agenda-tabs" style="display:flex;gap:10px;align-items:center;margin:0 0 18px;flex-wrap:wrap;"><a href="/" style="padding:8px 14px;border-radius:999px;text-decoration:none;font-weight:600;font-size:13px;background:#111827;color:#ffffff;">1. Agenda Feed</a><a href="/civic-briefs/" style="padding:8px 14px;border-radius:999px;text-decoration:none;font-weight:600;font-size:13px;background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;">2. Civic, Relief &amp; Field Briefs</a></nav>
<h1 style="font-size:28px;line-height:1.25;margin:0 0 14px;">${title}</h1>
    ${imgSrc ? `<img src="${String(imgSrc).replace(/"/g, "&quot;")}" alt="${title}" style="width:100%;max-height:420px;object-fit:cover;border-radius:12px;margin:0 0 18px;" / onerror="this.onerror=null;this.style.background='linear-gradient(135deg,#0f766e,#1e293b)';this.removeAttribute('src');">` : ""}
    <p style="font-size:17px;color:#1f2937;">${summary}</p>
    <div style="margin-top:20px;padding:16px;border-radius:10px;background:#f0fdfa;border:1px solid #99f6e4;">
      <div style="font-weight:700;color:#0f766e;margin-bottom:6px;">Citizen Budget &amp; Recovery Checklist</div>
      <ul style="margin:6px 0 0;padding-left:20px;color:#1f2937;">
        <li><strong>Who It Affects:</strong> Households, property/bill payers, patients, or local residents in the stated US/CA jurisdiction.</li>
        <li><strong>Financial / Health / Civic Angle:</strong> Check eligibility rules, refund/rebate/fee-waiver windows, municipal bylaws, court/tribunal rulings, or health guidance referenced in the brief.</li>
        <li><strong>Next Step:</strong> Verify official municipal, court, health authority, or agency documentation before filing a claim, rebate, or appeal.</li>
      </ul>
    </div>
    <p style="margin-top:24px;"><a href="/civic-briefs/">← Back to Civic, Relief &amp; Field Briefs</a></p>
  </div>
</body>
</html>`;
    fs.writeFileSync(path.join(detailDir, "index.html"), detailHtml, "utf8");

    return `<article style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;background:#ffffff;display:flex;flex-direction:column;gap:10px;">
      ${imgSrc ? `<img src="${String(imgSrc).replace(/"/g, "&quot;")}" alt="${title}" style="width:100%;height:170px;object-fit:cover;border-radius:8px;" / onerror="this.onerror=null;this.style.background='linear-gradient(135deg,#0f766e,#1e293b)';this.removeAttribute('src');">` : ""}
      <div style="font-size:12px;color:#0f766e;font-weight:700;">${region} • ${source}</div>
      <h2 style="font-size:18px;line-height:1.35;margin:0;"><a href="/civic-briefs/${slug}/" style="color:#111827;text-decoration:none;">${title}</a></h2>
      <p style="font-size:14px;color:#374151;margin:0;">${summary.slice(0, 220)}${summary.length > 220 ? "..." : ""}</p>
      <a href="/civic-briefs/${slug}/" style="font-size:13px;font-weight:600;color:#0f766e;text-decoration:none;">Read Field Brief →</a>
    </article>`;
  }).join("\n");

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Civic, Relief &amp; Field Briefs — US &amp; CA</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111827;background:#f9fafb;margin:0;">
  <div style="max-width:1200px;margin:0 auto;padding:20px;">
    <nav style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap;">
      <a href="/" style="padding:8px 14px;border-radius:8px;text-decoration:none;background:#ffffff;color:#111827;border:1px solid #e5e7eb;font-weight:600;">1. Agenda Feed</a>
      <a href="/civic-briefs/" style="padding:8px 14px;border-radius:8px;text-decoration:none;background:#0f766e;color:#ffffff;font-weight:600;">2. Civic, Relief &amp; Field Briefs</a>
    </nav>
    <div class="civic-nav-pill" style="display:flex;gap:10px;align-items:center;margin:0 0 14px;flex-wrap:wrap;"><a href="/" style="padding:7px 14px;border-radius:999px;text-decoration:none;font-weight:600;font-size:13px;background:#111827;color:#ffffff;">1. Agenda Feed</a><a href="/civic-briefs/" style="padding:7px 14px;border-radius:999px;text-decoration:none;font-weight:600;font-size:13px;background:#0f766e;color:#ffffff;">2. Civic, Relief &amp; Field Briefs</a></div>
<header style="background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:20px;margin-bottom:20px;">
      <h1 style="margin:0 0 8px;font-size:26px;">Civic, Relief &amp; Field Briefs (US &amp; CA)</h1>
      <p style="margin:0;color:#4b5563;">Field dispatches across municipalities, local/district courts, healthcare bodies, public &amp; semi-public institutions, statutes, regulations, and interviews — prioritized for refunds, fee/tax relief, discounts, health benefits, and direct household budget impact.</p>
    </header>
    <section style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px;">
      ${cardsHtml}
    </section>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(civicDir, "index.html"), indexHtml, "utf8");
}

function renderGrowthCss(state?: any): string {
  let s = state;
  if (!s) {
    try { s = JSON.parse(fs.readFileSync("data/state.json", "utf8")); } catch { s = {}; }
  }
  const th = s?.design?.theme || "editorial-light";
  const adPol = s?.adPolicy || "reduced";
  const lp = s?.layoutProfile || "fast-scan-digest";
  const layoutCss = lp === "high-ctr-grid"
    ? ".topic-card,.card,.news-card{border-radius:12px;padding:1rem 1.15rem;gap:.65rem}.topic-card h2,.card h2,.news-card h2{font-size:1.12rem;line-height:1.32;font-weight:700}"
    : ".topic-card,.card,.news-card{border-radius:8px;padding:.85rem 1rem;gap:.45rem}.topic-card h2,.card h2,.news-card h2{font-size:1.06rem;line-height:1.3;font-weight:700}.topic-card img,.card img,.news-card img{max-height:180px;object-fit:cover}";
  const adCss = adPol === "reduced" ? ".agent-ad-slot{opacity:.52!important;padding:.45rem .75rem!important;margin:.6rem 0!important;font-size:.78rem!important}" : adPol === "balanced" ? ".agent-ad-slot{opacity:.85!important}" : ".agent-ad-slot{opacity:1!important}";
  const fn = s?.design?.font || "sans-clean";
  const ff = fn === "serif-authority" ? "Georgia, serif" : fn === "condensed-impact" ? "Impact, sans-serif" : "Inter, system-ui, sans-serif";
  const pal = th === "dark-pulse"
    ? { bg: "#0b1120", card: "#111827", tx: "#f8fafc", mu: "#94a3b8", ab: "#172554", abd: "#3b82f6" }
    : th === "high-contrast-wire"
    ? { bg: "#f8fafc", card: "#ffffff", tx: "#090d16", mu: "#334155", ab: "#fef9c3", abd: "#ca8a04" }
    : { bg: "#f1f5f9", card: "#ffffff", tx: "#0f172a", mu: "#475569", ab: "#f8fafc", abd: "#cbd5e1" };
  return `<style id="growth-css" data-theme="${th}" data-font="${fn}" data-ad-policy="${adPol}" data-layout-profile="${lp}">body{background:${pal.bg}!important;color:${pal.tx}!important;font-family:${ff}!important}.card,.article,.mini-card{background:${pal.card}!important}.card-title,h1,h2{color:${pal.tx}!important}.card-summary,.lead,.card-meta,.meta{color:${pal.mu}!important}.agent-ad-slot{margin:1rem 0;padding:.75rem 1rem;border:1px dashed ${pal.abd};border-radius:12px;background:${pal.ab};text-align:center;font-size:.85rem}${adCss}${layoutCss}/* THEME-FONT-SYNC */html[data-theme="dark-pulse"] body, body[data-theme="dark-pulse"]{background:#0b1120!important;color:#f8fafc!important}html[data-theme="dark-pulse"] .card, html[data-theme="dark-pulse"] .topic-card, html[data-theme="dark-pulse"] .news-card, html[data-theme="dark-pulse"] .article, html[data-theme="dark-pulse"] .mini-card{background:#111827!important;color:#f8fafc!important;border-color:#1e293b!important}html[data-theme="dark-pulse"] .card-title, html[data-theme="dark-pulse"] h1, html[data-theme="dark-pulse"] h2, html[data-theme="dark-pulse"] h3{color:#f8fafc!important}html[data-theme="dark-pulse"] .card-summary, html[data-theme="dark-pulse"] .card-meta, html[data-theme="dark-pulse"] .meta, html[data-theme="dark-pulse"] .lead, html[data-theme="dark-pulse"] .sub{color:#cbd5e1!important}html[data-theme="dark-pulse"] .tag, html[data-theme="dark-pulse"] .pill{background:#1e293b!important;color:#e2e8f0!important}html[data-theme="dark-pulse"] ul.points li, html[data-theme="dark-pulse"] .source-ref, html[data-theme="dark-pulse"] .mini-card strong, html[data-theme="dark-pulse"] nav a{color:#e2e8f0!important}html[data-theme="dark-pulse"] .share-box{background:#0f172a!important;border-color:#334155!important}html[data-theme="dark-pulse"] .share-box span{color:#e2e8f0!important}html[data-theme="editorial-light"] body, html[data-theme="high-contrast-wire"] body{background:#f8fafc!important;color:#0f172a!important}html[data-font="serif-authority"] body, html[data-font="serif-authority"] .card-title, html[data-font="serif-authority"] h1, html[data-font="serif-authority"] h2{font-family:Georgia, "Times New Roman", serif!important}html[data-font="condensed-impact"] body{font-family:Impact, "Arial Narrow", "Segoe UI", sans-serif!important;letter-spacing:-0.01em}html[data-font="sans-clean"] body{font-family:system-ui, -apple-system, "Segoe UI", Roboto, sans-serif!important}
/* STRONG-CONTRAST-GUARD */
.article, .article-body, .card, .topic-card, .news-card, .mini-card { overflow-wrap: anywhere; word-break: break-word; }
.article ul.points li, .article-body li, .card ul li { color: inherit !important; opacity: 1 !important; }
html[data-theme="dark-pulse"], html[data-theme="dark-pulse"] body, body.theme-dark { background-color: #0b1120 !important; color: #f8fafc !important; }
html[data-theme="dark-pulse"] .article,
html[data-theme="dark-pulse"] .card,
html[data-theme="dark-pulse"] .topic-card,
html[data-theme="dark-pulse"] .news-card,
html[data-theme="dark-pulse"] .mini-card { background-color: #111827 !important; color: #f8fafc !important; border-color: #334155 !important; }
html[data-theme="dark-pulse"] .article p,
html[data-theme="dark-pulse"] .article li,
html[data-theme="dark-pulse"] .article-body,
html[data-theme="dark-pulse"] .lead,
html[data-theme="dark-pulse"] .meta,
html[data-theme="dark-pulse"] .source-ref,
html[data-theme="dark-pulse"] .mini-card p,
html[data-theme="dark-pulse"] .mini-card span { color: #e2e8f0 !important; opacity: 1 !important; }
html[data-theme="dark-pulse"] h1,
html[data-theme="dark-pulse"] h2,
html[data-theme="dark-pulse"] h3,
html[data-theme="dark-pulse"] .card-title,
html[data-theme="dark-pulse"] .mini-card strong,
html[data-theme="dark-pulse"] nav a { color: #ffffff !important; opacity: 1 !important; }
html[data-theme="dark-pulse"] .share-box { background-color: #0f172a !important; border-color: #475569 !important; color: #f8fafc !important; }
html[data-theme="dark-pulse"] .share-box span,
html[data-theme="dark-pulse"] .share-box strong { color: #f8fafc !important; }
html:not([data-theme="dark-pulse"]) .article,
html:not([data-theme="dark-pulse"]) .mini-card { background-color: #ffffff !important; color: #0f172a !important; }
html:not([data-theme="dark-pulse"]) .article ul.points li,
html:not([data-theme="dark-pulse"]) .article p,
html:not([data-theme="dark-pulse"]) .source-ref { color: #1e293b !important; opacity: 1 !important; }
</style>`;
}

﻿import fs from "node:fs";
import path from "node:path";

interface Topic {
  id: string;
  region: "us" | "ca";
  slug: string;
  title: string;
  summary: string;
  imageUrl?: string;
  perspectives: string[];
  tags?: string[];
  sourceName?: string;
  sourceUrl?: string;
  views: number;
  clicks: number;
  adRevenueUsd: number;
  ctr?: number;
  rpmUsd?: number;
  updatedAt: string;
}

interface AgentState {
  lastRun: string | null;
  topics: Topic[];
}

const BASE_URL = process.env.SITE_BASE_URL || "https://us-ca-agenda.pages.dev";
const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, "data", "state.json");
const PUBLIC_DIR = path.join(ROOT, "public");

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function decodeHtmlEntities(input: any): string {
  if (typeof input !== "string") return input == null ? "" : String(input);
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ");
}

function sanitizePlainText(input?: string): string {
  if (!input) return "";
  let text = decodeHtmlEntities(input);
  text = text.replace(/<[^>]+>/g, " ");
  text = text.replace(/<a\b[^>]*>?/gi, " ");
  text = text.replace(/<\/a>/gi, " ");
  text = decodeHtmlEntities(text);
  return text.replace(/\s+/g, " ").trim();
}

function escapeHtml(input: string): string {
  return sanitizePlainText(input)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function splitTitleToTwoLines(title: string, maxCharsPerLine = 38): [string, string] {
  const clean = sanitizePlainText(title);
  const words = clean.split(/\s+/).filter(Boolean);
  let line1 = "";
  let line2 = "";
  let idx = 0;

  while (idx < words.length) {
    const next = line1 ? `${line1} ${words[idx]}` : words[idx];
    if (next.length <= maxCharsPerLine || !line1) {
      line1 = next;
      idx++;
    } else {
      break;
    }
  }

  while (idx < words.length) {
    const next = line2 ? `${line2} ${words[idx]}` : words[idx];
    if (next.length <= maxCharsPerLine || !line2) {
      line2 = next;
      idx++;
    } else {
      line2 = `${line2.slice(0, Math.max(0, maxCharsPerLine - 1)).trim()}…`;
      break;
    }
  }

  if (idx < words.length && line2 && !line2.endsWith("…")) {
    line2 = `${line2.slice(0, Math.max(0, maxCharsPerLine - 1)).trim()}…`;
  }

  return [escapeHtml(line1), escapeHtml(line2)];
}

function makeFallbackSvgDataUri(topic: Topic): string {
  const isUs = topic.region === "us";
  const c1 = isUs ? "#0f172a" : "#111827";
  const c2 = isUs ? "#1e3a8a" : "#7f1d1d";
  const accent = isUs ? "#38bdf8" : "#f87171";
  const regionCode = isUs ? "US POLICY BRIEF" : "CA POLICY BRIEF";
  const sourceLabel = escapeHtml((topic.sourceName || "AGENDA").slice(0, 32).toUpperCase());

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="420" fill="url(#bg)"/>
    <circle cx="660" cy="95" r="175" fill="${accent}" opacity="0.16"/>
    <circle cx="140" cy="340" r="190" fill="#ffffff" opacity="0.05"/>
    <rect x="40" y="36" width="168" height="30" rx="15" fill="#ffffff" opacity="0.14"/>
    <text x="124" y="56" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="1.2">${regionCode}</text>
    <text x="40" y="376" fill="#e2e8f0" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" letter-spacing="0.8">${sourceLabel}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function pickStockPhotoUrl(topic: Topic): string {
  const text = `${topic.title} ${topic.summary} ${(topic.tags || []).join(" ")}`.toLowerCase();

  if (/\b(court|supreme|law|judge|prison|sentenc|crime|police|legal|security)\b/.test(text)) {
    return "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80";
  }
  if (/\b(russia|ukraine|war|military|nato|diplomacy|summit|border|tariff|trade|foreign)\b/.test(text)) {
    return "https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=900&q=80";
  }
  if (/\b(economy|market|inflation|bank|rate|oil|gas|energy|power|grid|housing|strike|union|airline)\b/.test(text)) {
    return "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80";
  }
  if (/\b(health|hospital|care|climate|tech|ai|data|science)\b/.test(text)) {
    return "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=80";
  }

  return topic.region === "us"
    ? "https://images.unsplash.com/photo-1501466044931-626978124377?auto=format&fit=crop&w=900&q=80"
    : "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=900&q=80";
}


const DIVERSE_FALLBACK_PHOTOS = [
  "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1501466044931-626978124377?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80"
];

const USED_CARD_IMAGES = new Set<string>();


const UNIFIED_TOPIC_IMAGES = [
  "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1501466044931-626978124377?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80"
];

function fnv1aTopicHash(input: string): number {
  const str = String(input || "agenda-item");
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function resolveTopicPrimaryImage(topic: any): string {
  const key = String(topic?.slug || topic?.id || topic?.title || "topic");
  const idx = fnv1aTopicHash(key) % UNIFIED_TOPIC_IMAGES.length;
  const raw = String(topic?.imageUrl || "").trim();
  if (/^https?:\/\//i.test(raw) && !raw.includes("data:image")) {
    return raw;
  }
  return UNIFIED_TOPIC_IMAGES[idx];
}

function renderCardMedia(topic: Topic, _index = 0): string {
  const primaryUrl = resolveTopicPrimaryImage(topic);
  const key = String(topic?.slug || topic?.id || topic?.title || "topic");
  const fallbackUrl = UNIFIED_TOPIC_IMAGES[(fnv1aTopicHash(key) + 1) % UNIFIED_TOPIC_IMAGES.length];
  const alt = escapeHtml(sanitizePlainText(topic?.title || "Agenda visual") || "Agenda visual");
  return `<div class="card-media"><img src="${escapeHtml(primaryUrl)}" alt="${alt}" loading="lazy"  / onerror="this.onerror=null;this.style.background='linear-gradient(135deg,#0f766e,#1e293b)';this.removeAttribute('src');"></div>`;
}

function renderTopicHeroMedia(topic: Topic): string {
  const primaryUrl = resolveTopicPrimaryImage(topic);
  const key = String(topic?.slug || topic?.id || topic?.title || "topic");
  const fallbackUrl = UNIFIED_TOPIC_IMAGES[(fnv1aTopicHash(key) + 1) % UNIFIED_TOPIC_IMAGES.length];
  const alt = escapeHtml(sanitizePlainText(topic?.title || "Story lead visual") || "Story lead visual");
  return `<div class="hero-media" style="max-width:100%;overflow:hidden;border-radius:14px;"><img src="${escapeHtml(primaryUrl)}" alt="${alt}" style="width:100%;max-height:360px;object-fit:cover;display:block;"  / onerror="this.onerror=null;this.style.background='linear-gradient(135deg,#0f766e,#1e293b)';this.removeAttribute('src');"></div>`;
}

function renderTopicSecondaryVisual(topic: Topic): string {
  const title = sanitizePlainText(topic?.title || "");
  const summary = sanitizePlainText(topic?.summary || "");
  const text = (title + " " + summary).toLowerCase();
  const key = String(topic?.slug || topic?.id || title || "secondary");
  const primaryUrl = typeof resolveTopicPrimaryImage === "function" ? resolveTopicPrimaryImage(topic) : "";
  const h = typeof fnv1aTopicHash === "function" ? fnv1aTopicHash(key + "::secondary") : 17;

  let selected = {
    url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80",
    label: "Institutional & Policy Briefing",
    caption: "Broader civic and institutional context surrounding the debate."
  };

  if (/(claim|law|legal|court|judge|prison|sentence|subpoena|pardon|police|investigation|fbi|justice|rights)/.test(text)) {
    selected = {
      url: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
      label: "Legal, Accountability & Institutional Review",
      caption: "Legal frameworks, formal filings, and institutional accountability shape how this matter develops next."
    };
  } else if (/(university|college|campus|school|student|youth|hockey|sport|team|player|nhl|rugby|olympic)/.test(text)) {
    selected = {
      url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
      label: "Campus, Community & Organizational Stakes",
      caption: "Institutional oversight, participant welfare, and community expectations sit at the center of local discussions."
    };
  } else if (/(economy|jobs|housing|cost|budget|tax|tariff|trade|oil|energy|grid|market|bank|cpp)/.test(text)) {
    selected = {
      url: "https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=1200&q=80",
      label: "Economic & Policy Trade-Offs",
      caption: "Household affordability, market signals, and public-sector priorities remain closely watched."
    };
  } else {
    const pool = [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80"
    ];
    selected.url = pool[h % pool.length];
  }

  if (selected.url === primaryUrl && Array.isArray(UNIFIED_TOPIC_IMAGES) && UNIFIED_TOPIC_IMAGES.length > 0) {
    selected.url = UNIFIED_TOPIC_IMAGES[(h + 3) % UNIFIED_TOPIC_IMAGES.length];
  }

  return `<figure class="story-secondary-visual" style="margin:22px 0 8px;padding:12px;border-radius:14px;border:1px solid rgba(148,163,184,0.25);background:rgba(15,23,42,0.03);">
    <img src="${escapeHtml(selected.url)}" alt="${escapeHtml(title + " — " + selected.label)}" loading="lazy" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px;display:block;" / onerror="this.onerror=null;this.style.background='linear-gradient(135deg,#0f766e,#1e293b)';this.removeAttribute('src');">
    <figcaption style="margin-top:8px;display:flex;flex-direction:column;gap:2px;">
      <span style="font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#0f172a;opacity:0.75;">${escapeHtml(selected.label)}</span>
      <span style="font-size:12.5px;line-height:1.5;opacity:0.88;">${escapeHtml(selected.caption)}</span>
    </figcaption>
  </figure>`;
}






function renderAdSlot(slotName: string): string {
  const showAds = process.env.ENABLE_AD_SLOTS === "true";
  if (!showAds) return "";
  const customSnippet = process.env.AD_SCRIPT_HTML?.trim();
  if (customSnippet) {
    return `<aside class="ad-slot" data-slot="${escapeHtml(slotName)}">${customSnippet}</aside>`;
  }
  return `
    <aside class="ad-slot" data-slot="${escapeHtml(slotName)}">
      <span>Sponsored / Partner Slot (${escapeHtml(slotName)})</span>
    </aside>
  `;
}

function buildJsonLd(topic: Topic, canonicalUrl: string, regionLabel: string): string {
  const cleanTitle = sanitizePlainText(topic.title);
  const cleanSummary = sanitizePlainText(topic.summary);
  const faqEntities = topic.perspectives.slice(0, 2).map((p, idx) => ({
    "@type": "Question",
    name: idx === 0
      ? `What is the core debate around "${cleanTitle}" in ${regionLabel}?`
      : `What are the competing viewpoints on "${cleanTitle}"?`,
    acceptedAnswer: {
      "@type": "Answer",
      text: sanitizePlainText(p)
    }
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: cleanTitle,
        description: cleanSummary,
        ...(topic.imageUrl ? { image: [topic.imageUrl] } : {}),
        dateModified: topic.updatedAt,
        mainEntityOfPage: canonicalUrl,
        keywords: (topic.tags || []).map((t) => sanitizePlainText(t)).join(", ")
      },
      {
        "@type": "FAQPage",
        mainEntity: faqEntities
      }
    ]
  };

  return `<script type="application/ld+json">${JSON.stringify(graph)}</script>`;
}

function resolveDesignAttrs(state: any): string {
  const t = String(state?.design?.theme || "editorial-light").replace(/["'<>]/g, "");
  const f = String(state?.design?.font || "sans-clean").replace(/["'<>]/g, "");
  return `data-theme="${t}" data-font="${f}"`;
}

function buildMetaDescription(raw: string, fallback: string): string {
  const clean = String(raw || fallback || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "US and Canada policy, economy, and public debate briefs.";
  if (clean.length <= 160) return clean;
  const sliced = clean.slice(0, 157);
  const cut = sliced.lastIndexOf(" ");
  return (cut > 90 ? sliced.slice(0, cut) : sliced).trim() + "...";
}


function renderExtendedArticleBody(topic: Topic): string {
  const title = escapeHtml(sanitizePlainText(topic?.title || "Agenda Brief"));
  const summary = escapeHtml(sanitizePlainText(topic?.summary || ""));
  const sourceName = escapeHtml(sanitizePlainText(topic?.sourceName || "Agenda Wire"));
  const regionCode = escapeHtml(String(topic?.region || "US").toUpperCase());
  const perspectives = Array.isArray((topic as any)?.perspectives)
    ? (topic as any).perspectives.map((p: any) => escapeHtml(sanitizePlainText(typeof p === "string" ? p : (p?.text || p?.summary || "")))).filter(Boolean)
    : [];

  const perspectiveNote = perspectives.length > 0
    ? `Across public commentary and reporting from ${sourceName}, observers highlight several core dimensions: ${perspectives.slice(0, 2).join(" ")}`
    : `Coverage aggregated via ${sourceName} shows that discussions around this development span immediate practical impacts, institutional responsibilities, and longer-term policy questions.`;

  return `
  <section class="dossier-longform-body" style="margin-top:20px;display:flex;flex-direction:column;gap:14px;line-height:1.75;font-size:1rem;">
    <h2 style="margin:6px 0 0;font-size:1.2rem;">Full Context &amp; Analysis</h2>
    <p style="margin:0;">${summary || (title + " has emerged as a prominent point of discussion across public forums and institutional channels.")}</p>
    <p style="margin:0;">${perspectiveNote}</p>
    <p style="margin:0;">In ${regionCode} public discourse, developments like this rarely sit in isolation. Officials, legal or policy analysts, affected communities, and commentators often interpret the same set of facts through competing priorities—ranging from immediate safeguards and fairness to administrative feasibility, cost, and precedent.</p>
    <h3 style="margin:8px 0 0;font-size:1.05rem;">Key Angles &amp; What to Watch Next</h3>
    <p style="margin:0;">As additional details, official responses, and follow-up reporting emerge, readers are watching how formal procedures unfold, how stakeholders respond publicly, and whether the issue prompts broader policy or institutional adjustments.</p>
    ${renderTopicSecondaryVisual(topic)}
  </section>`;
}

function renderTopicPage(topic: Topic, baseUrl: string, relatedTopics: Topic[], state?: any): string {
  const regionLabel = topic.region === "us" ? "United States" : "Canada";
  const canonicalUrl = `${baseUrl}/${topic.region}/${topic.slug}/`;
  const topicTitleFull = `${topic.title} | ${regionLabel} Debate Brief`;
  const topicMetaDesc = buildMetaDescription(topic.summary, `${topic.title} — ${regionLabel} policy and public debate brief.`);
  const topicOgImg = String(topic.imageUrl || topic.image || "").trim();
  const topicOgImgTag = topicOgImg && !topicOgImg.startsWith("data:") ? `\n  <meta property="og:image" content="${escapeHtml(topicOgImg)}" />` : "";
  const listItems = topic.perspectives
    .map((p) => `<li>${escapeHtml(p)}</li>`)
    .join("\n");

  const tagChips = (topic.tags || [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join(" ");

  const relatedHtml = relatedTopics.length > 0
    ? `<section class="related"><h2>Related ${regionLabel} Debates</h2><div class="grid">${relatedTopics
        .map((r) => {
          const rDesc = escapeHtml(buildMetaDescription(r.summary, r.title));
          const rTag = Array.isArray(r.tags) && r.tags[0] ? `<span class="tag">${escapeHtml(String(r.tags[0]))}</span>` : "";
          return `<a class="mini-card" href="/${r.region}/${r.slug}/"><div class="meta"><span class="pill">${r.region.toUpperCase()}</span>${rTag}</div><strong>${escapeHtml(r.title)}</strong><p class="card-summary">${rDesc}</p></a>`;
        })
        .join("\n")}</div></section>`
    : "";

  const sourceBlock = topic.sourceUrl
    ? `<p class="source-ref">Source wire: <a href="${escapeHtml(topic.sourceUrl)}" rel="nofollow noopener noreferrer" target="_blank">${escapeHtml(topic.sourceName || "Original Report")}</a></p>`
    : "";

  return `<!doctype html>
<html ${typeof designAttrs !== "undefined" ? designAttrs : (typeof state !== "undefined" ? resolveDesignAttrs(state) : "data-theme=\"editorial-light\" data-font=\"sans-clean\"")} lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-82HDMN1HN5"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-82HDMN1HN5');
  </script>
  <title>${escapeHtml(topicTitleFull)}</title>
  <meta name="description" content="${escapeHtml(topicMetaDesc)}" />
  <meta name="keywords" content="${escapeHtml((topic.tags || []).join(", "))}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="US/CA Agenda Brief" />
  <meta property="og:title" content="${escapeHtml(topicTitleFull)}" />
  <meta property="og:description" content="${escapeHtml(topicMetaDesc)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />${topicOgImgTag}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(topicTitleFull)}" />
  <meta name="twitter:description" content="${escapeHtml(topicMetaDesc)}" />
  ${buildJsonLd(topic, canonicalUrl, regionLabel)}
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; margin: 0; color: #0f172a; line-height: 1.65; }
    .container { max-width: 880px; margin: 0 auto; padding: 1.5rem 1rem 3.5rem; }
    nav { display: flex; gap: 1rem; align-items: center; margin-bottom: 1.5rem; padding-bottom: 0.75rem; border-bottom: 1px solid #e2e8f0; }
    nav a { text-decoration: none; color: #1d4ed8; font-weight: 600; font-size: 0.95rem; }
    .article { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04); }
    .hero-media img { width: 100%; max-height: 380px; object-fit: cover; display: block; }
    .article-body { padding: 1.5rem; }
    .meta { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; font-size: 0.85rem; color: #475569; margin-bottom: 0.75rem; }
    .badge { padding: 0.2rem 0.7rem; border-radius: 999px; background: #dbeafe; color: #1e40af; font-weight: 700; font-size: 0.78rem; }
    h1 { font-size: 1.75rem; line-height: 1.25; margin: 0.25rem 0 0.85rem; }
    .lead { font-size: 1.05rem; color: #334155; margin-bottom: 1rem; }
    .tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1.25rem; }
    .tag { padding: 0.2rem 0.6rem; border-radius: 999px; background: #f1f5f9; color: #334155; font-size: 0.78rem; font-weight: 500; }
    ul.points { padding-left: 1.25rem; }
    ul.points li { margin-bottom: 0.75rem; color: #1e293b; }
    html[data-theme="dark-pulse"] ul.points li { color: #e2e8f0 !important; }
    .ad-slot { border: 1px dashed #cbd5e1; border-radius: 12px; padding: 0.85rem; margin: 1.25rem 0; text-align: center; color: #64748b; font-size: 0.85rem; background: #f8fafc; }
    .source-ref { margin-top: 1.25rem; font-size: 0.9rem; color: #475569; }
    .related { margin-top: 2rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.85rem; }
    .mini-card { display: block; text-decoration: none; color: inherit; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 0.9rem; }
    .mini-card strong { display: block; margin-top: 0.4rem; font-size: 0.95rem; color: #0f172a; }
    html[data-theme="dark-pulse"] .mini-card strong { color: #f8fafc !important; }
    .pill { display: inline-block; font-size: 0.72rem; font-weight: 700; padding: 0.12rem 0.5rem; border-radius: 999px; background: #e2e8f0; }
  </style>
  ${renderGrowthCss(state)}
<style>.similar-news-block{margin:28px 0;padding:18px;border:1px solid rgba(148,163,184,.25);border-radius:14px;background:rgba(15,23,42,.03)}.similar-news-header h2{margin:0 0 4px;font-size:1.15rem}.similar-news-header p{margin:0 0 14px;font-size:.9rem;opacity:.78}.similar-news-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.related-dossier-card{display:flex;flex-direction:column;gap:6px;padding:14px;border-radius:10px;border:1px solid rgba(148,163,184,.28);text-decoration:none;color:inherit;transition:transform .15s ease,border-color .15s ease}.related-dossier-card:hover{transform:translateY(-2px);border-color:#2563eb}.related-meta{font-size:.75rem;font-weight:700;letter-spacing:.04em;opacity:.7}.related-title{font-size:.98rem;line-height:1.35}.related-cta{margin-top:auto;font-size:.82rem;font-weight:600;color:#2563eb}</style>
</head>
<body>
  <div class="container">
    <nav>
      <a href="/">All Briefs</a>
      <a href="/us/">United States</a>
      <a href="/ca/">Canada</a>
    </nav>
    <article class="article">
      ${renderTopicHeroMedia(topic)}
      <div class="article-body">
        <div class="meta">
          <span class="badge">${regionLabel}</span>
          <span>${escapeHtml(topic.sourceName || "Agenda Wire")}</span>
          <span>· Updated ${escapeHtml(topic.updatedAt.slice(0, 16).replace("T", " "))}</span>
        </div>
        <h1>${escapeHtml(topic.title)}</h1>
        <p class="lead">${escapeHtml(topic.summary)}</p>
      <div class="share-box" style="margin:1rem 0;padding:0.85rem 1rem;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">
        <span style="font-size:0.9rem;color:#334155;"><strong>Share this brief:</strong> Copy title &amp; link for communities or discussions.</span>
        <button type="button" id="copy-share-btn" style="padding:0.45rem 0.85rem;border:0;border-radius:8px;background:#0f172a;color:#ffffff;font-weight:600;cursor:pointer;">Copy Share Brief</button>
      </div>
      <script>
        (function(){
          var btn = document.getElementById("copy-share-btn");
          if (!btn) return;
          btn.addEventListener("click", function(){
            var txt = document.title + " - " + window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(txt).catch(function(){});
            }
            btn.textContent = "Copied!";
            setTimeout(function(){ btn.textContent = "Copy Share Brief"; }, 1800);
          });
        })();
      </script>
        <div class="tags">${tagChips}</div>
        ${renderAdSlot("top-banner")}
        <h2>Key Perspectives</h2>
        <ul class="points">
          ${listItems}
        </ul>

        </div>
    </article>
    

        ${renderExtendedArticleBody(topic)}
${relatedHtml}
  </div>
  <script>
    (function () {
      if (typeof window.gtag !== "function") return;
      var startedAt = Date.now();
      var activeMs = 0;
      var lastTick = Date.now();
      var sentDwell = false;

      setInterval(function () {
        var now = Date.now();
        if (!document.hidden && document.hasFocus()) {
          activeMs += Math.min(now - lastTick, 2000);
        }
        lastTick = now;
      }, 500);

      function flushDwell() {
        if (sentDwell) return;
        var totalActive = activeMs + (!document.hidden && document.hasFocus() ? Math.min(Date.now() - lastTick, 2000) : 0);
        var secs = Math.round(totalActive / 1000);
        if (secs >= 5) {
          sentDwell = true;
          window.gtag("event", "engaged_dwell", {
            dwell_seconds: secs,
            page_path: window.location.pathname,
            transport_type: "beacon"
          });
        }
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) flushDwell();
        else lastTick = Date.now();
      });
      window.addEventListener("pagehide", flushDwell);

      document.addEventListener("click", function (ev) {
        var target = ev.target && ev.target.closest ? ev.target : null;
        if (!target) return;

        var adBox = target.closest(".ad-slot, .agent-ad-slot, [data-ad-zone]");
        if (adBox) {
          var anchor = target.closest("a");
          window.gtag("event", "ad_slot_click", {
            slot_name: adBox.getAttribute("data-ad-zone") || adBox.getAttribute("data-ad") || "ad-slot",
            target_href: anchor ? anchor.getAttribute("href") : "",
            page_path: window.location.pathname,
            transport_type: "beacon"
          });
          return;
        }

        var cardLink = target.closest(".card-link");
        if (cardLink) {
          var card = cardLink.closest(".card");
          var titleEl = card ? card.querySelector(".card-title") : null;
          var badgeEl = card ? card.querySelector(".badge") : null;
          window.gtag("event", "topic_card_click", {
            card_title: titleEl ? (titleEl.textContent || "").trim() : "",
            region: badgeEl ? (badgeEl.textContent || "").trim() : "",
            link_url: cardLink.getAttribute("href") || "",
            page_path: window.location.pathname,
            transport_type: "beacon"
          });
        }
      });
    })();
  </script>
${typeof topic !== "undefined" && typeof topics !== "undefined" ? renderInnerDossierRichBlock(topic, topics) + renderImportanceBadgeRow(topic) + renderCinematicInlineInterlude(topic, 0, false) + renderHyperlocalLayerExpansion(topic) + renderRelatedDossiersBlock(topic, topics) : ""}
</body>
</html>`;
}

function renderIndexPage(topics: Topic[], baseUrl: string, activeRegion?: "us" | "ca"): string {
  const designAttrs = resolveDesignAttrs(topics);
  const pageTitle = activeRegion === "us"
    ? "United States Debate & Agenda Briefs"
    : activeRegion === "ca"
      ? "Canada Debate & Agenda Briefs"
      : "US & Canada Debate & Agenda Briefs";

  const cards = topics
    .map((t) => {
      const href = `/${t.region}/${t.slug}/`;
      const regionBadge = t.region === "us" ? "US" : "CA";
      const topTags = (t.tags || []).slice(0, 2).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");

      return `
        <article class="card">
          <a class="card-link" href="${href}">
            ${renderCardMedia(t, typeof idx === 'number' ? idx : 0)}
            <div class="card-body">
              <div class="card-meta">
                <span class="badge ${t.region}">${regionBadge}</span>
                <span class="source">${escapeHtml(t.sourceName || "Agenda Wire")}</span>
              </div>
              <h2 class="card-title">${escapeHtml(t.title)}</h2>
              <p class="card-summary">${escapeHtml(t.summary)}</p>
              <div class="tags">${topTags}</div>
            </div>
          </a>
        </article>
      `;
    })
    .join("\n");

  return `<!doctype html>
<html ${typeof designAttrs !== "undefined" ? designAttrs : (typeof state !== "undefined" ? resolveDesignAttrs(state) : "data-theme=\"editorial-light\" data-font=\"sans-clean\"")} lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-82HDMN1HN5"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-82HDMN1HN5');
  </script>
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(buildMetaDescription("Visual briefs, policy debates, and public discourse across the United States and Canada.", pageTitle))}" />
  <link rel="canonical" href="${baseUrl}/${activeRegion ? `${activeRegion}/` : ""}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="US/CA Agenda Brief" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(buildMetaDescription("Visual briefs, policy debates, and public discourse across the United States and Canada.", pageTitle))}" />
  <meta property="og:url" content="${escapeHtml(`${baseUrl}/${activeRegion ? `${activeRegion}/` : ""}`)}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(buildMetaDescription("Visual briefs, policy debates, and public discourse across the United States and Canada.", pageTitle))}" />
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #f1f5f9; color: #0f172a; margin: 0; line-height: 1.55; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 1.5rem 1rem 4rem; }
    header.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
    h1 { margin: 0; font-size: 1.85rem; letter-spacing: -0.02em; }
    .sub { margin: 0.25rem 0 0; color: #475569; font-size: 0.95rem; }
    .nav-pills { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .nav-pills a { text-decoration: none; padding: 0.45rem 0.9rem; border-radius: 999px; background: #ffffff; border: 1px solid #cbd5e1; color: #1e293b; font-weight: 600; font-size: 0.88rem; }
    .nav-pills a.active { background: #0f172a; color: #ffffff; border-color: #0f172a; }
    .ad-slot { border: 1px dashed #94a3b8; border-radius: 12px; padding: 0.8rem; margin-bottom: 1.5rem; text-align: center; color: #475569; background: #ffffff; font-size: 0.85rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem; }
    .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.05); transition: transform 0.16s ease, box-shadow 0.16s ease; }
    .card:hover { transform: translateY(-3px); box-shadow: 0 10px 26px rgba(15, 23, 42, 0.09); }
    .card-link { text-decoration: none; color: inherit; display: flex; flex-direction: column; height: 100%; }
    .card-media img { width: 100%; height: 185px; object-fit: cover; display: block; background: #0f172a; }
    .card-body { padding: 1rem 1.1rem 1.2rem; display: flex; flex-direction: column; gap: 0.55rem; flex: 1; }
    .card-meta { display: flex; align-items: center; gap: 0.5rem; font-size: 0.78rem; color: #64748b; }
    .badge { padding: 0.15rem 0.55rem; border-radius: 999px; font-weight: 700; font-size: 0.72rem; }
    .badge.us { background: #dbeafe; color: #1d4ed8; }
    .badge.ca { background: #fee2e2; color: #b91c1c; }
    .card-title { margin: 0; font-size: 1.08rem; line-height: 1.35; color: #0f172a; }
    .card-summary { margin: 0; font-size: 0.9rem; color: #475569; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .tags { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: auto; padding-top: 0.35rem; }
    .tag { font-size: 0.74rem; background: #f1f5f9; color: #334155; padding: 0.15rem 0.5rem; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="top">
      <div>
        <h1>${escapeHtml(pageTitle)}</h1>
        <p class="sub">Automated agenda &amp; discourse briefs · ${topics.length} active items</p>
      </div>
      <nav class="nav-pills">
        <a href="/" class="${!activeRegion ? "active" : ""}">All</a>
        <a href="/us/" class="${activeRegion === "us" ? "active" : ""}">United States</a>
        <a href="/ca/" class="${activeRegion === "ca" ? "active" : ""}">Canada</a>
      </nav>
    </header>
    ${renderAdSlot("home-top")}
    <section class="grid">
      ${cards}
    </section>
  </div>
  <script>
    (function () {
      if (typeof window.gtag !== "function") return;
      var startedAt = Date.now();
      var activeMs = 0;
      var lastTick = Date.now();
      var sentDwell = false;

      setInterval(function () {
        var now = Date.now();
        if (!document.hidden && document.hasFocus()) {
          activeMs += Math.min(now - lastTick, 2000);
        }
        lastTick = now;
      }, 500);

      function flushDwell() {
        if (sentDwell) return;
        var totalActive = activeMs + (!document.hidden && document.hasFocus() ? Math.min(Date.now() - lastTick, 2000) : 0);
        var secs = Math.round(totalActive / 1000);
        if (secs >= 5) {
          sentDwell = true;
          window.gtag("event", "engaged_dwell", {
            dwell_seconds: secs,
            page_path: window.location.pathname,
            transport_type: "beacon"
          });
        }
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) flushDwell();
        else lastTick = Date.now();
      });
      window.addEventListener("pagehide", flushDwell);

      document.addEventListener("click", function (ev) {
        var target = ev.target && ev.target.closest ? ev.target : null;
        if (!target) return;

        var adBox = target.closest(".ad-slot, .agent-ad-slot, [data-ad-zone]");
        if (adBox) {
          var anchor = target.closest("a");
          window.gtag("event", "ad_slot_click", {
            slot_name: adBox.getAttribute("data-ad-zone") || adBox.getAttribute("data-ad") || "ad-slot",
            target_href: anchor ? anchor.getAttribute("href") : "",
            page_path: window.location.pathname,
            transport_type: "beacon"
          });
          return;
        }

        var cardLink = target.closest(".card-link");
        if (cardLink) {
          var card = cardLink.closest(".card");
          var titleEl = card ? card.querySelector(".card-title") : null;
          var badgeEl = card ? card.querySelector(".badge") : null;
          window.gtag("event", "topic_card_click", {
            card_title: titleEl ? (titleEl.textContent || "").trim() : "",
            region: badgeEl ? (badgeEl.textContent || "").trim() : "",
            link_url: cardLink.getAttribute("href") || "",
            page_path: window.location.pathname,
            transport_type: "beacon"
          });
        }
      });
    })();
  </script>
</body>
</html>`;
}

function scoreBuildNiche(t: Topic): number {
  const txt = `${t.title || ""} ${t.summary || ""} ${(t.tags || []).join(" ")}`;
  let s = 0;
  if (/\b(housing|affordability|rent|mortgage|healthcare|health care|wait times|hospital|economy|economic|jobs|unemployment|inflation|cost of living|tariff|tariffs|trade|oil|bill|legislation|senate|congress|parliament|policy)\b/i.test(txt)) s += 25;
  if (/\b(pizzagate|streamer|disneyland|eurovision|wiretap|celebrity|gossip|tabloid|viral stunt|golfers|wheelchair rugby|billie holiday|apology letter)\b|^video:/i.test(txt)) s -= 40;
  return s;
}

function main() {
  const raw = fs.readFileSync(DATA_PATH, "utf8");
  const state: AgentState = JSON.parse(raw);
  ensureDir(PUBLIC_DIR);

  const sortedTopics = [...state.topics].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
  );

  const urls: string[] = [`${BASE_URL}/`, `${BASE_URL}/us/`, `${BASE_URL}/ca/`];

  for (const topic of sortedTopics) {
    const baseTags = new Set((topic.tags || []).map((x) => String(x).toLowerCase().trim()).filter(Boolean));
    const baseWords = new Set(
      String(topic.title || "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4)
    );
    const related = sortedTopics
      .filter((t) => t.id !== topic.id)
      .map((t) => {
        let score = t.region === topic.region ? 3 : 0;
        for (const tag of (t.tags || [])) {
          if (baseTags.has(String(tag).toLowerCase().trim())) score += 4;
        }
        const words = String(t.title || "")
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 4);
        for (const w of words) {
          if (baseWords.has(w)) score += 2;
        }
        return { topic: t, score };
      })
      .sort((a, b) => b.score - a.score || Date.parse(b.topic.updatedAt) - Date.parse(a.topic.updatedAt))
      .slice(0, 3)
      .map((x) => x.topic);
    const dir = path.join(PUBLIC_DIR, topic.region, topic.slug);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, "index.html"), renderTopicPage(topic, BASE_URL, related), "utf8");
    urls.push(`${BASE_URL}/${topic.region}/${topic.slug}/`);
  }

  for (const region of ["us", "ca"] as const) {
    const filtered = sortedTopics.filter((t) => t.region === region);
    const regionDir = path.join(PUBLIC_DIR, region);
    ensureDir(regionDir);
    fs.writeFileSync(path.join(regionDir, "index.html"), renderIndexPage(filtered, BASE_URL, region), "utf8");
  }

  fs.writeFileSync(path.join(PUBLIC_DIR, "index.html"), renderIndexPage(sortedTopics, BASE_URL), "utf8");

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf8");

  const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}/sitemap.xml\n`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), robotsTxt, "utf8");

  function fitByWord(text: string, maxLen: number): string {
  const clean = sanitizePlainText(text).replace(/\s+/g, " ").trim();
  if (!clean || clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 25 ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[,;:\-]+$/, "").trim() + "...";
}


function writeFeedAndOutreachPack(topics: Topic[]) {
  const sorted = [...topics].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const topForOutreach = sorted.slice(0, 6);

  const rssItems = sorted.slice(0, 25).map((t) => {
    const link = `${BASE_URL}/topics/${t.slug}.html`;
    const title = escapeHtml(t.title);
    const desc = escapeHtml(t.summary || t.title);
    const pubDate = t.updatedAt ? new Date(t.updatedAt).toUTCString() : new Date().toUTCString();
    return [
      "    <item>",
      `      <title>${title}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <description>${desc}</description>`,
      "    </item>"
    ].join("\n");
  }).join("\n");

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    "    <title>US &amp; CA Agenda Brief</title>",
    `    <link>${BASE_URL}</link>`,
    "    <description>Daily US and Canada policy, economy, and public debate briefs.</description>",
    rssItems,
    "  </channel>",
    "</rss>"
  ].join("\n");

  fs.writeFileSync(path.join(PUBLIC_DIR, "feed.xml"), rssXml, "utf8");

  const outreachLines: string[] = [
    "US & CA AGENDA — FREE DISTRIBUTION & SHOWCASE PACK",
    `Generated: ${new Date().toISOString()}`,
    `Hub URL: ${BASE_URL}`,
    "Usage: Copy/adapt concise briefs below for relevant communities, newsletters, forums, and directories.",
    ""
  ];

  topForOutreach.forEach((t, idx) => {
    const url = `${BASE_URL}/topics/${t.slug}.html`;
    const regionTag = (t.region || "us").toUpperCase();
    const rawTitle = sanitizePlainText(t.title).replace(/^(US Pulse|Canada Watch|US Debate|CA Debate):\s*/i, "").trim();
    const cleanTitle = fitByWord(rawTitle, 95);
    const cleanSummary = fitByWord(t.summary || "", 210);
    const tagsList = Array.isArray(t.tags) && t.tags.length ? t.tags.slice(0, 4).join(", ") : `${regionTag}, Policy, Economy`;
    const hookLine = `Key question (${regionTag}): ${fitByWord(cleanTitle, 68)} — what are the practical trade-offs?`;
    const shareLine = `[${regionTag}] ${cleanTitle} | ${fitByWord(cleanSummary, 110)} -> ${url}`;

    outreachLines.push(`${idx + 1}. [${regionTag}] ${cleanTitle}`);
    if (cleanSummary && cleanSummary.toLowerCase() !== cleanTitle.toLowerCase()) {
      outreachLines.push(`   Brief: ${cleanSummary}`);
    }
    outreachLines.push(`   Tags: ${tagsList}`);
    outreachLines.push(`   Hook: ${hookLine}`);
    outreachLines.push(`   Share: ${shareLine}`);
    outreachLines.push(`   Link: ${url}`);
    outreachLines.push("");
  });

  fs.writeFileSync(path.join(PUBLIC_DIR, "outreach-pack.txt"), outreachLines.join("\n"), "utf8");
}
writeFeedAndOutreachPack(state.topics);
  buildCivicBriefsPages(Array.isArray(state?.topics) ? state.topics : []);
  finalizeSiteTabsAndBriefs();
console.log(`Built ${sortedTopics.length} topic pages + visual cards + JSON-LD + sitemap.xml + robots.txt + feed.xml + outreach-pack.txt`);
}

main();
