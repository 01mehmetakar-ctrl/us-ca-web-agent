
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
    html = html.replace(/<div style="width:100%;height:190px;overflow:hidden;border-radius:10px 10px 0 0;background:#0f172a;"><img src="${imgSrc || civicPhotoPool[0] || ""}" alt="Brief photo" style="width:100%;height:100%;object-fit:cover;display:block;"></div>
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
