# us-ca-web-agent — SEO & Editoryal Yönetici Kod Özeti
# Commit: e525f2a | Live: https://main.us-ca-agenda-hub.pages.dev

## 1. package.json
{
  "name": "us-ca-web-agent",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "build:site": "tsx src/build-site.ts",
    "cycle:agent": "tsx src/agent-cycle.ts",
    "deploy:pages": "npm run build:site && npx wrangler pages deploy public --project-name us-ca-agenda-hub",
    "sync:deploy": "npm run cycle:agent && npm run build:site && npx wrangler pages deploy public --project-name us-ca-agenda-hub"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "devDependencies": {
    "@types/node": "^26.6.11",
    "tsx": "^4.23.15",
    "typescript": "^7.0.2"
  }
}

## 2. .github/workflows/agent-cycle.yml
name: US & CA Agenda Web Agent (7/24)

on:
  schedule:
    - cron: "0 */6 * * *"
  workflow_dispatch:

permissions:
  contents: write

jobs:
  run-agent:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Run agent cycle & build site
        env:
          TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}
        run: npx tsx src/agent-cycle.ts && npx tsx src/keyword-audit.ts && npx tsx src/build-site.ts

      - name: Deploy to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy public --project-name=us-ca-agenda-hub --branch=main --commit-dirty=true

      - name: Persist updated state and metrics to Git
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add data/ public/
          git diff --staged --quiet || (git commit -m "chore: update agent state, briefs, and metrics" && git push)


## 3. src/feeds.ts (extractKeywords)
function extractKeywords(title: string, region: "us" | "ca", channel: "news" | "x-debate"): string[] {
  const stopWords = new Set([
    "the", "and", "for", "with", "from", "that", "this", "into", "over", "after",
    "amid", "says", "say", "are", "was", "were", "will", "how", "why", "what",
    "debate", "news", "canada", "canadian", "united", "states"
  ]);
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  const unique = [...new Set(words)].slice(0, 4);
  const baseTags = [
    region === "us" ? "US public debate" : "Canada public debate",
    channel === "x-debate" ? "X/Twitter discussion trends" : "policy & agenda analysis"
  ];
  return [...baseTags, ...unique];
}

function extractConcreteFacts(title: string, summary: string): string[] {
  const combined = `${title} ${summary}`.replace(/\s+/g, " ").trim();
  const facts: string[] = [];
  const figures = combined.match(/(?:\$\s?\d[\d,.]*(?:\s?(?:billion|million|thousand|k|m|b))?|\d[\d,.]*\s?%|\b20\d{2}\b)/gi);
  if (figures && figures.length > 0) {
    facts.push(`Key figures/dates mentioned: ${Array.from(new Set(figures.map((x) => x.trim()))).slice(0, 4).join(", ")}.`);
  }
  const entities = combined.match(/\b(?:Manitoba|Ontario|Alberta|Quebec|British Columbia|Ottawa|Toronto|Washington|California|Texas|New York|Congress|Senate|House|Supreme Court|Bank of Canada|Federal Reserve|ICE|FBI|NVIDIA|NATO)\b/g);
  if (entities && entities.length > 0) {
    facts.push(`Named actors/jurisdictions: ${Array.from(new Set(entities)).slice(0, 4).join(", ")}.`);
  }
  return facts;
}

function buildPerspectives(
  region: "us" | "ca",
  channel: "news" | "x-debate",
  title: string,
  summary: string
): string[] {
  const scope = region === "us" ? "U.S. federal, state, and local" : "Canadian federal, provincial, and municipal";
  const facts = extractConcreteFacts(title, summary);
  const lead = summary && summary.length > 25 ? summary : title;
  const angle =
    channel === "x-debate"


## 4. src/agent-cycle.ts (applySeoAutoOptimization & çevresi)
function applySeoAutoOptimization(state: any, critique: any): string[] {
  const applied: string[] = [];
  const score = Number(critique?.score ?? 60);
  if (score < 70) {
    state.adPolicy = "reduced";
    applied.push("SEO korumasi: Skor dusuk oldugu icin reklam yogunlugu otomatik kisildi (reduced).");
  } else if (score < 85) {
    state.adPolicy = "balanced";
    applied.push("SEO dengesi: Reklam yuvasinin trafik ve okunabilirligi bozmayacagi dengeli mod secildi.");
  } else {
    state.adPolicy = "expanded";
    applied.push("SEO genisleme: Yuksek kalite skorunda kontrollu reklam genisletmesi aktif.");
  }
  const items = Array.isArray(state?.topics) ? state.topics : Array.isArray(state?.articles) ? state.articles : [];
  const cleanCopy = (txt: string) =>
    txt.replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim();
  const cutAtWord = (txt: string, maxLen: number) => {
    const cleaned = cleanCopy(txt);
    if (cleaned.length <= maxLen) return cleaned;
    const sliced = cleaned.slice(0, maxLen - 3).replace(/\s+\S*$/, "").trim();
    const withoutTrailingPrep = sliced.replace(/\b(to|for|with|in|on|at|of|and|or|the|a|an)$/i, "").trim();
    return (withoutTrailingPrep.length >= 28 ? withoutTrailingPrep : sliced) + "...";
  };
  let trimmedTitles = 0;
  for (const item of items) {
    if (item && typeof item.title === "string") {
      const nextTitle = cutAtWord(item.title, 70);
      if (nextTitle !== cleanCopy(item.title)) {
        item.title = nextTitle;
        trimmedTitles++;
      }
    }
    if (item && typeof item.summary === "string") {
      item.summary = cutAtWord(item.summary, 158);
    }
  }
  let taggedCount = 0;
  for (const item of items) {
    if (item && (!Array.isArray(item.tags) || item.tags.length === 0)) {
      const regionTag = item.region === "ca" ? "Canada policy" : "US policy";
      const fallbackTag = item.channel === "x-debate" ? "public debate" : "policy brief";
      item.tags = [regionTag, fallbackTag];
      taggedCount++;
    }
  }
  if (trimmedTitles > 0) {
    applied.push(`SEO baslik optimizasyonu: ${trimmedTitles} baslik arama snippet uzunluguna cekildi.`);
  }
  if (taggedCount > 0) {
    applied.push(`SEO etiket tamamlama: ${taggedCount} konuya varsayilan konu etiketleri eklendi.`);
  }
  try {
    const auditFile = "public/keyword-audit.json";
    if (fs.existsSync(auditFile)) {
      const audit = JSON.parse(fs.readFileSync(auditFile, "utf8"));
      const weak = Array.isArray(audit?.report)
        ? audit.report
            .filter((r: any) => Number(r?.topMatches?.[0]?.score ?? 0) < 10)
            .map((r: any) => String(r.query))
        : [];
      if (weak.length > 0) {
        applied.push(`P2/P3 anahtar kelime uyarisi: Dusuk eslesme skorlu sorgular -> ${weak.join(", ")}`);
      }
    }
  } catch {}


## 5. public/keyword-audit.json
{
  "generatedAt": "2026-12-05T19:41:10.729Z",
  "totalTopics": 46,
  "report": [
    {
      "query": "US housing affordability 2026",
      "tokens": [
        "housing",
        "affordability"
      ],
      "topMatches": [
        {
          "id": "us-housing-affordability",
          "region": "us",
          "slug": "housing-affordability-debate",
          "title": "Is U.S. Housing Affordability a Supply or Rate Problem?",
          "score": 18,
          "matched": [
            "housing",
            "affordability"
          ]
        }
      ],
      "coverageGap": false
    },
    {
      "query": "Canada immigration policy updates",
      "tokens": [
        "canada",
        "immigration",
        "policy",
        "updates"
      ],
      "topMatches": [
        {
          "id": "ca-hack-of-immigration-departments-access-card-system-compromises-d",
          "region": "ca",
          "slug": "hack-of-immigration-departments-access-card-system-compromises-d",
          "title": "Canada Watch: Hack of Immigration Department's access card system...",
          "score": 30,
          "matched": [
            "canada",
            "immigration",
            "policy",
            "updates"
          ]
        },
        {
          "id": "ca-indias-modi-to-visit-canada-dec-11-12-as-countries-look-to-ink-f",
          "region": "ca",
          "slug": "indias-modi-to-visit-canada-dec-11-12-as-countries-look-to-ink-f",
          "title": "Canada Watch: India's Modi to visit Canada Dec. 11-12 as countries...",
          "score": 23,
          "matched": [
            "canada",
            "immigration",
            "policy",
            "updates"
          ]
        },
        {
          "id": "ca-trumps-biggest-oil-deal-ever-with-venezuela-is-hitting-canadas-b",
          "region": "ca",
          "slug": "trumps-biggest-oil-deal-ever-with-venezuela-is-hitting-canadas-b",
          "title": "Canada Watch: Trump’s ‘biggest oil deal’ ever with Venezuela is...",
          "score": 23,
          "matched": [
            "canada",
            "immigration",
            "policy",
            "updates"
          ]
        }
      ],
      "coverageGap": false
    },
    {
      "query": "US Canada trade relations",
      "tokens": [
        "canada",
        "trade",
        "relations"
      ],
      "topMatches": [
        {
          "id": "us-nvidia-controversy-complicates-us-china-relations",
          "region": "us",
          "slug": "nvidia-controversy-complicates-us-china-relations",
          "title": "US Pulse: Nvidia controversy complicates US-China relations",
          "score": 15,
          "matched": [
            "trade",
            "relations"
          ]
        },
        {
          "id": "ca-indias-modi-to-visit-canada-dec-11-12-as-countries-look-to-ink-f",
          "region": "ca",
          "slug": "indias-modi-to-visit-canada-dec-11-12-as-countries-look-to-ink-f",
          "title": "Canada Watch: India's Modi to visit Canada Dec. 11-12 as countries...",
          "score": 13,
          "matched": [
            "canada",
            "trade"
          ]
        },
        {
          "id": "ca-canadians-win-1st-ever-world-title-in-womens-wheelchair-rugby",
          "region": "ca",
          "slug": "canadians-win-1st-ever-world-title-in-womens-wheelchair-rugby",
          "title": "Canada Watch: Canadians win 1st-ever world title in women's wheelchair rugby",
          "score": 11,
          "matched": [
            "canada"
          ]
        }
      ],
      "coverageGap": false
    },
    {
      "query": "Canadian cost of living",
      "tokens": [
        "canadian",
        "cost",
        "living"
      ],
      "topMatches": [
        {
          "id": "ca-canadians-want-more-cpp-money-invested-at-home-poll-finds",
          "region": "ca",
          "slug": "canadians-want-more-cpp-money-invested-at-home-poll-finds",
          "title": "Canada Watch: Canadians want more CPP money invested at home, poll...",
          "score": 23,
          "matched": [
            "canadian",
            "cost",
            "living"
          ]
        },
        {
          "id": "ca-canadian-economy-adds-24000-jobs-in-november-after-three-months",
          "region": "ca",
          "slug": "canadian-economy-adds-24000-jobs-in-november-after-three-months",
          "title": "Canada Watch: Canadian economy adds 24,000 jobs in November after...",
          "score": 23,
          "matched": [
            "canadian",
            "cost",
            "living"
          ]
        },
        {
          "id": "ca-canadians-win-1st-ever-world-title-in-womens-wheelchair-rugby",
          "region": "ca",
          "slug": "canadians-win-1st-ever-world-title-in-womens-wheelchair-rugby",
          "title": "Canada Watch: Canadians win 1st-ever world title in women's wheelchair rugby",
          "score": 9,
          "matched": [
            "canadian"
          ]
        }
      ],
      "coverageGap": false
    },
    {
      "query": "US federal policy changes",
      "tokens": [
        "federal",
        "policy",
        "changes"
      ],
      "topMatches": [
        {
          "id": "us-trump-pardons-jazz-singer-billie-holiday-dozens-of-others",
          "region": "us",
          "slug": "trump-pardons-jazz-singer-billie-holiday-dozens-of-others",
          "title": "US Pulse: Trump pardons jazz singer Billie Holiday, dozens of others",
          "score": 14,
          "matched": [
            "federal",
            "policy",
            "changes"
          ]
        },
        {
          "id": "us-week-in-politics-jensen-huangs-senate-hearing-sticking-points-on",
          "region": "us",
          "slug": "week-in-politics-jensen-huangs-senate-hearing-sticking-points-on",
          "title": "Week in Politics: Jensen Huang's Senate hearing; sticking points...",
          "score": 12,
          "matched": [
            "federal",
            "policy",
            "changes"
          ]
        },
        {
          "id": "us-historian-alexander-avia-examines-trump-administration-policies",
          "region": "us",
          "slug": "historian-alexander-avia-examines-trump-administration-policies",
          "title": "US Pulse: Historian Alexander Aviña examines Trump administration...",
          "score": 12,
          "matched": [
            "federal",
            "policy",
            "changes"
          ]
        }
      ],
      "coverageGap": false
    }
  ]
}
