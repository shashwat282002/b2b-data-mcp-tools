(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. VERIFIED OUTPUT INSPECTOR (Structured JSON vs llm_markdown)
     ------------------------------------------------------------------------ */
  const SAMPLES = {
    b2b: {
      meta: 'b2b-contact-verifier · $1.20/1k',
      jsonStat: '~240 tokens · structured JSON',
      mdStat: '~84 tokens · llm_markdown (-65% tokens)',
      json: JSON.stringify(
        {
          domain: 'stripe.com',
          httpStatus: 200,
          companyName: 'Stripe',
          bestEmail: 'support@stripe.com',
          acceptsEmail: true,
          mxGrade: 'A',
          mailProvider: 'Google Workspace',
          socialCount: 6,
          socials: ['x.com/stripe', 'linkedin.com/company/stripe', 'github.com/stripe'],
          techStackCount: 28,
          techStackTop: ['Cloudflare', 'Fastly', 'Datadog', 'Segment'],
          hasLlmsTxt: true,
        },
        null,
        2
      ),
      markdown: [
        '# stripe.com - Stripe (HTTP 200)',
        '- **Best Email:** `support@stripe.com` | **MX Grade:** `A` (Google Workspace)',
        '- **Social Profiles (6):** X, LinkedIn, GitHub, YouTube, Instagram, Facebook',
        '- **Tech Stack (28 tools):** Cloudflare, Fastly, Datadog, Segment (+24)',
        '- **AI Readiness:** `llms.txt` present | **Charge:** `$0.0012` (0 proxies)',
      ].join('\n'),
    },
    ats: {
      meta: 'unified-ats-jobs · $1.50/1k',
      jsonStat: '~228 tokens · structured JSON',
      mdStat: '~78 tokens · llm_markdown (-66% tokens)',
      json: JSON.stringify(
        {
          atsPlatform: 'workday',
          companyName: 'Salesforce',
          companyDomain: 'salesforce.com',
          jobTitle: 'Director Strategy & Programs',
          location: 'India - Bangalore',
          workplaceType: 'Hybrid',
          seniorityLevel: 'DIRECTOR',
          postedAt: '2026-12-14',
          companyOpenRoleCount: 40,
          hiringSurgeScore: 76,
          b2bHiringSignals: ['executive_hire'],
          leadSignalScore: 55,
        },
        null,
        2
      ),
      markdown: [
        '# Salesforce (`salesforce.com`) - Workday CXS',
        '- **Role:** Director Strategy & Programs (`DIRECTOR` · Hybrid · Bangalore)',
        '- **Surge Score:** `76/100` (`40` open roles) | **Signals:** `executive_hire`',
        '- **Also Verified:** Cohere Ashby RevOps Analyst (`$110k-$140k USD`)',
        '- **Proxy Cost:** `$0.00` | **Empty Board Fee:** `$0.00`',
      ].join('\n'),
    },
    shopify: {
      meta: 'shopify-store-intel · $1.60/1k',
      jsonStat: '~236 tokens · structured JSON',
      mdStat: '~82 tokens · llm_markdown (-65% tokens)',
      json: JSON.stringify(
        {
          recordType: 'store',
          domain: 'allbirds.com',
          ecommercePlatform: 'shopify',
          shopName: 'Allbirds',
          isShopifyPlus: true,
          shopifyThemeName: '[DNAM Theme July 2026]',
          sitemapProductCount: 309,
          sitemapCollectionCount: 1356,
          medianPrice: 17.0,
          avgDiscountPct: 16.93,
          pctInStock: 90.0,
          detectedShopifyApps: ['Attentive', 'Klaviyo', 'Yotpo'],
        },
        null,
        2
      ),
      markdown: [
        '# Allbirds (`allbirds.com`) - Shopify Plus',
        '- **Catalog Depth:** `309` sitemap SKUs · `1,356` collections · `90.0%` in stock',
        '- **Pricing:** `$12-$130` (`$17` median, `16.93%` avg discount)',
        '- **Dual-Surface Apps (`/` + `/products/{handle}`):** Attentive, Klaviyo, Yotpo',
        '- **Non-Match Guarantee:** `$0.00` charge on non-Shopify or filtered stores',
      ].join('\n'),
    },
    news: {
      meta: 'google-news-rag · $1.00/1k',
      jsonStat: '~222 tokens · structured JSON',
      mdStat: '~80 tokens · llm_markdown (-64% tokens)',
      json: JSON.stringify(
        {
          publisherDomain: 'news.crunchbase.com',
          decodedArticleUrl: 'https://news.crunchbase.com/venture/ai-funding-2026/',
          urlDecodeFeeUsd: 0.0,
          articleMarkdownChars: 4367,
          markdownChunkCount: 4,
          eventCategories: ['funding'],
          detectedTickers: ['NVDA', 'MSFT'],
          onlyNewArticlesDedup: true,
        },
        null,
        2
      ),
      markdown: [
        '# Crunchbase News - Decoded Canonical Article (`4,367` chars)',
        '- **URL Decode Fee:** `$0.00` (Google News redirect stripped natively)',
        '- **RAG Output:** `4` pre-split `markdownChunks` ready for vector stores',
        '- **Extracted Metadata:** `eventCategories: [funding]` · `tickers: [NVDA, MSFT]`',
        '- **Dedup:** Named KV Store `onlyNewArticles: true` skips repeat items',
      ].join('\n'),
    },
  };

  let activeSample = 'b2b';
  let activeFormat = 'json';

  const inspectorMeta = document.getElementById('inspector-meta');
  const inspectorStat = document.getElementById('inspector-stat');
  const inspectorCode = document.getElementById('inspector-code');

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightJson(raw) {
    const escaped = escapeHtml(raw);
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            return `<span class="tok-key">${match}</span>`;
          }
          return `<span class="tok-str">${match}</span>`;
        }
        if (/true|false|null/.test(match)) {
          return `<span class="tok-bool">${match}</span>`;
        }
        return `<span class="tok-num">${match}</span>`;
      }
    );
  }

  function highlightMarkdown(raw) {
    return escapeHtml(raw)
      .split('\n')
      .map((line) => {
        if (line.startsWith('# ')) {
          return `<span class="tok-md-head">${line}</span>`;
        }
        return line
          .replace(/\*\*([^*]+)\*\*/g, '<span class="tok-key">**$1**</span>')
          .replace(/`([^`]+)`/g, '<span class="tok-str">`$1`</span>');
      })
      .join('\n');
  }

  function renderInspector() {
    const item = SAMPLES[activeSample];
    if (!item || !inspectorCode) return;
    inspectorMeta.textContent = item.meta;
    if (activeFormat === 'json') {
      inspectorStat.textContent = item.jsonStat;
      inspectorCode.innerHTML = highlightJson(item.json);
      inspectorCode.dataset.raw = item.json;
    } else {
      inspectorStat.textContent = item.mdStat;
      inspectorCode.innerHTML = highlightMarkdown(item.markdown);
      inspectorCode.dataset.raw = item.markdown;
    }
  }

  document.querySelectorAll('.itab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSample = btn.dataset.sample;
      document.querySelectorAll('.itab').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderInspector();
    });
  });

  document.querySelectorAll('.fmt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFormat = btn.dataset.format;
      document.querySelectorAll('.fmt-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderInspector();
    });
  });

  renderInspector();

  /* ------------------------------------------------------------------------
     2. INTERACTIVE PPE COST CALCULATOR
     ------------------------------------------------------------------------ */
  const ACTORS_CALC = {
    b2b: {
      basePer1k: 1.2,
      slug: 'b2b-website-contact-email-verifier',
      note: '$0.00005 start fee · $0 on unreachable, parked, or dead domains.',
    },
    ats: {
      basePer1k: 1.5,
      slug: 'unified-ats-jobs-hiring-leads',
      note: '$0.00005 start fee · $0 board-check fee on empty or zero-match ATS boards.',
    },
    shopify: {
      basePer1k: 1.6,
      slug: 'shopify-store-catalog-intelligence',
      note: '$0.00005 start fee · $1.60/1k stores ($0.60/1k SKUs) · $0 on non-matching stores.',
    },
    news: {
      basePer1k: 1.0,
      addonPer1k: 0.5,
      slug: 'google-news-rss-markdown-feed',
      note: '$0.00005 start fee · $0 canonical URL decoding · $0 Markdown fee on blocked publishers.',
    },
    apps: {
      basePer1k: 0.3,
      slug: 'app-store-play-store-reviews',
      note: '$0.00005 start fee · $0.30/1k churn-scored reviews ($1.50/1k app profiles/ASO).',
    },
  };

  let calcActor = 'b2b';
  let calcVolume = 10000;
  let calcDiscount = 0;
  let calcRivalPer1k = 12;
  let calcNewsMd = false;

  const newsMdWrap = document.getElementById('news-md-wrap');
  const newsMdToggle = document.getElementById('news-md-toggle');
  const rivalRange = document.getElementById('rival-rate');
  const rivalLabel = document.getElementById('rival-rate-label');

  const outOurCost = document.getElementById('out-our-cost');
  const outOurUnit = document.getElementById('out-our-unit');
  const outRivalCost = document.getElementById('out-rival-cost');
  const outRivalUnit = document.getElementById('out-rival-unit');
  const barOurPct = document.getElementById('bar-our-pct');
  const barOurFill = document.getElementById('bar-our-fill');
  const outMonthlySave = document.getElementById('out-monthly-save');
  const outAnnualSave = document.getElementById('out-annual-save');
  const outPctSave = document.getElementById('out-pct-save');
  const calcActorNote = document.getElementById('calc-actor-note');
  const calcCtaLink = document.getElementById('calc-cta-link');

  function fmtUsd(val) {
    return (
      '$' +
      val.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  function renderCalc() {
    const cfg = ACTORS_CALC[calcActor];
    if (!cfg) return;

    if (newsMdWrap) {
      newsMdWrap.hidden = calcActor !== 'news';
    }

    const rawPer1k = cfg.basePer1k + (calcActor === 'news' && calcNewsMd ? cfg.addonPer1k : 0);
    const effPer1k = rawPer1k * (1 - calcDiscount);
    const startFee = 0.00005;
    const ourMonthly = (calcVolume / 1000) * effPer1k + startFee;
    const rivalMonthly = (calcVolume / 1000) * calcRivalPer1k;
    const monthlySave = Math.max(0, rivalMonthly - ourMonthly);
    const annualSave = monthlySave * 12;
    const ratioPct = rivalMonthly > 0 ? Math.min(100, (ourMonthly / rivalMonthly) * 100) : 0;
    const savePct = Math.max(0, 100 - ratioPct);

    rivalLabel.textContent = `$${calcRivalPer1k.toFixed(2)} / 1k`;
    outOurCost.textContent = fmtUsd(ourMonthly);
    outOurUnit.textContent = `$${effPer1k.toFixed(2)} / 1k · +$0.00005 start`;
    outRivalCost.textContent = fmtUsd(rivalMonthly);
    outRivalUnit.textContent = `$${calcRivalPer1k.toFixed(2)} / 1k + proxy & dead rows`;

    barOurPct.textContent = `${ratioPct.toFixed(1)}%`;
    barOurFill.style.width = `${Math.max(2, ratioPct).toFixed(1)}%`;

    outMonthlySave.textContent = fmtUsd(monthlySave);
    outAnnualSave.textContent = fmtUsd(annualSave);
    outPctSave.textContent = `${savePct.toFixed(1)}%`;
    calcActorNote.textContent = cfg.note;
    calcCtaLink.href = `https://apify.com/shashwatbindal/${cfg.slug}?utm_source=github_pages`;
  }

  document.querySelectorAll('.actor-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      calcActor = btn.dataset.actor;
      document.querySelectorAll('.actor-opt').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
      renderCalc();
    });
  });

  document.querySelectorAll('[data-volume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      calcVolume = Number(btn.dataset.volume);
      document.querySelectorAll('[data-volume]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
      renderCalc();
    });
  });

  document.querySelectorAll('[data-discount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      calcDiscount = Number(btn.dataset.discount);
      document.querySelectorAll('[data-discount]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
      renderCalc();
    });
  });

  if (newsMdToggle) {
    newsMdToggle.addEventListener('change', () => {
      calcNewsMd = newsMdToggle.checked;
      renderCalc();
    });
  }

  if (rivalRange) {
    rivalRange.addEventListener('input', () => {
      calcRivalPer1k = Number(rivalRange.value);
      renderCalc();
    });
  }

  renderCalc();

  /* ------------------------------------------------------------------------
     3. SILENT CONSOLE DEMO SWITCHER (+ Eager Preload of <83 KB GIFs)
     ------------------------------------------------------------------------ */
  const DEMOS = {
    '09': {
      img: 'https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_09_b2b_contact_demo.gif',
      alt: 'B2B Website Contact and DNS MX Verifier live console demo',
      caption: 'actor_09_b2b_contact_demo.gif - Input JSON → Live Status Telemetry → Flat Dataset & PPE Billing',
      slug: 'b2b-website-contact-email-verifier',
    },
    '10': {
      img: 'https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_10_app_reviews_demo.gif',
      alt: 'App Store and Play Store 5-Mode Reviews live console demo',
      caption: 'actor_10_app_reviews_demo.gif - Unified iOS + Android 5-Mode Suite & Churn Scoring',
      slug: 'app-store-play-store-reviews',
    },
    '11': {
      img: 'https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_11_ats_jobs_demo.gif',
      alt: 'Unified 12-ATS Jobs and Hiring Leads live console demo',
      caption: 'actor_11_ats_jobs_demo.gif - 12 Public ATS JSON/XML APIs incl. Workday CXS ($0 Proxies)',
      slug: 'unified-ats-jobs-hiring-leads',
    },
    '12': {
      img: 'https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_12_google_news_demo.gif',
      alt: 'Google News RSS and RAG Markdown Feed live console demo',
      caption: 'actor_12_google_news_demo.gif - $0 Canonical URL Decoding + HTTP/2 Markdown RAG Chunks',
      slug: 'google-news-rss-markdown-feed',
    },
    '13': {
      img: 'https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_13_shopify_intel_demo.gif',
      alt: 'Shopify and WooCommerce Store Catalog Intelligence live console demo',
      caption: 'actor_13_shopify_intel_demo.gif - Shopify Plus & WooCommerce 62-App Stack + SKU Depth',
      slug: 'shopify-store-catalog-intelligence',
    },
  };

  const demoImg = document.getElementById('demo-img');
  const demoCaption = document.getElementById('demo-caption');
  const demoStoreLink = document.getElementById('demo-store-link');

  document.querySelectorAll('.demo-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = DEMOS[btn.dataset.demo];
      if (!d) return;
      document.querySelectorAll('.demo-tab').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      demoImg.src = d.img;
      demoImg.alt = d.alt;
      demoCaption.textContent = d.caption;
      demoStoreLink.href = `https://apify.com/shashwatbindal/${d.slug}?utm_source=github_pages`;
    });
  });

  // Preload lightweight (<83 KB) demo GIFs shortly after paint for zero-latency switching
  window.setTimeout(() => {
    Object.values(DEMOS).forEach((d) => {
      const pre = new Image();
      pre.src = d.img;
    });
  }, 400);

  /* ------------------------------------------------------------------------
     4. 1-CLICK INTEGRATION SWITCHER
     ------------------------------------------------------------------------ */
  const INTEGRATIONS = {
    mcp: {
      desc: 'Drop into .cursor/mcp.json, claude_desktop_config.json, or cline_mcp_settings.json (Streamable-HTTP MCP)',
      url: 'https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/examples/mcp_cursor_config.json',
      linkLabel: 'View file on GitHub ↗',
      isJson: true,
      code: `{
  "mcpServers": {
    "shashwatbindal-b2b-intel": {
      "url": "https://mcp.apify.com/?tools=fetch-actor-details,shashwatbindal/b2b-website-contact-email-verifier,shashwatbindal/unified-ats-jobs-hiring-leads,shashwatbindal/google-news-rss-markdown-feed,shashwatbindal/shopify-store-catalog-intelligence,shashwatbindal/app-store-play-store-reviews",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}`,
    },
    standby: {
      desc: 'Live Apify Standby Mode (<1s Instant REST API, 59 to 74 MB avg RAM) for #9 Contacts & MX and #11 12-ATS Jobs',
      url: 'https://apify.com/shashwatbindal?utm_source=github_pages',
      linkLabel: 'Open Standby Actors on Apify ↗',
      isJson: false,
      code: `# #9 B2B Website Contact, Tech Stack & Live DNS MX Verifier (Standby <1s, 59 to 74 MB avg RAM)
curl -H "Authorization: Bearer $APIFY_TOKEN" "https://shashwatbindal--b2b-website-contact-email-verifier.apify.actor/verify?url=stripe.com"

# #11 Unified 12-ATS Jobs & Hiring Leads (Standby <1s, 59 to 74 MB avg RAM)
curl -H "Authorization: Bearer $APIFY_TOKEN" "https://shashwatbindal--unified-ats-jobs-hiring-leads.apify.actor/jobs?target=greenhouse:stripe&maxJobs=5"`,
    },
    n8n: {
      desc: 'Official Approved n8n Template #25191 live on n8n.io + 4 validated JSON workflows for n8n Cloud & self-hosted',
      url: 'https://n8n.io/workflows/25191-generate-mx-verified-b2b-startup-leads-with-apify-google-sheets-hubspot-and-slack/',
      linkLabel: 'Open Official n8n Template #25191 ↗',
      isJson: false,
      code: `// Official Approved n8n Template #25191 (1-Click Import on n8n.io):
// https://n8n.io/workflows/25191-generate-mx-verified-b2b-startup-leads-with-apify-google-sheets-hubspot-and-slack/
//
// n8n HTTP Request Node - POST Synchronous Dataset Run
// URL: https://api.apify.com/v2/acts/shashwatbindal~unified-ats-jobs-hiring-leads/run-sync-get-dataset-items?memory=256&timeout=120
// Header: Authorization: Bearer YOUR_APIFY_API_TOKEN

{
  "presetPacks": ["AI_STARTUPS", "DEVTOOLS_SAAS"],
  "postedWithinDays": 7,
  "onlyNewOrChanged": true,
  "stateKey": "weekly-ats-radar",
  "maxResults": 100
}

// Included importable templates in n8n_templates/:
// 01_funded_and_hiring_startups_to_verified_emails.json (Live as Official n8n Template #25191)
// 02_shopify_agency_prospecting_klaviyo_no_gorgias.json
// 03_ai_news_rag_daily_digest_slack.json
// 04_ios_android_churn_bug_radar_linear_slack.json`,
    },
    clay: {
      desc: 'Clay HTTP API Enrichment Column - single-pass contacts, founders, 65+ tech stack & live DNS MX grade',
      url: 'https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/examples/clay_http_enrichment.json',
      isJson: false,
      code: `POST https://api.apify.com/v2/acts/shashwatbindal~b2b-website-contact-email-verifier/run-sync-get-dataset-items?memory=256&timeout=60
Authorization: Bearer YOUR_APIFY_API_TOKEN
Content-Type: application/json

{
  "domains": ["{{domain}}"],
  "maxPagesPerDomain": 5,
  "includePeople": true,
  "verifyDnsEmail": true,
  "detectTechStack": true,
  "maxResults": 1
}

// Map Clay output columns:
// 0.bestEmail | 0.acceptsEmail | 0.mxGrade | 0.peopleFound | 0.techStack`,
    },
    sheets: {
      desc: 'Google Sheets Apps Script - adds a 5-tool "Apify B2B Data" menu with private UserProperties token storage',
      url: 'https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/connectors/google_sheets/SETUP_IN_60_SECONDS.md',
      isJson: false,
      code: `// 1. Open Extensions -> Apps Script in Google Sheets
// 2. Paste connectors/google_sheets/ApifyB2BSuite.gs and Save
// 3. Reload sheet -> Apify B2B Data -> Set Apify API Token

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Apify B2B Data')
    .addItem('1. Enrich Domains (Emails, Founders, Tech Stack)', 'enrichDomainsFromActiveSheet')
    .addItem('2. Pull 12-ATS Open Roles & Workday Jobs', 'pullAtsJobsToSheet')
    .addItem('3. Audit Shopify / WooCommerce Stores', 'auditEcommerceStoresFromActiveSheet')
    .addItem('4. Fetch Decoded Google News + Sentiment', 'fetchGoogleNewsToSheet')
    .addItem('5. Pull App Store / Play Store Churn Alerts', 'pullAppStoreChurnAlertsToSheet')
    .addToUi();
}`,
    },
    python: {
      desc: 'Zero external dependencies (Python 3 stdlib urllib.request or native cURL)',
      url: 'https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/examples/python_quickstart.py',
      isJson: false,
      code: `curl -sS -X POST \\
  "https://api.apify.com/v2/acts/shashwatbindal~b2b-website-contact-email-verifier/run-sync-get-dataset-items?memory=256&timeout=60" \\
  -H "Authorization: Bearer $APIFY_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "domains": ["stripe.com", "linear.app"],
    "verifyDnsEmail": true,
    "detectTechStack": true,
    "outputFormat": "llm_markdown"
  }'

# Or run the zero-dependency Python 3 quickstart:
# export APIFY_TOKEN="apify_api_your_token_here"
# python3 examples/python_quickstart.py`,
    },
  };

  const integDesc = document.getElementById('integ-desc');
  const integRepoLink = document.getElementById('integ-repo-link');
  const integCode = document.getElementById('integ-code');
  const n8nTrustCallout = document.getElementById('n8n-trust-callout');

  function renderInteg(key) {
    const item = INTEGRATIONS[key];
    if (!item || !integCode) return;
    integDesc.textContent = item.desc;
    integRepoLink.href = item.url;
    integRepoLink.textContent = item.linkLabel || 'View file on GitHub ↗';
    if (n8nTrustCallout) {
      n8nTrustCallout.hidden = key !== 'n8n';
    }
    integCode.dataset.raw = item.code;
    if (item.isJson) {
      integCode.innerHTML = highlightJson(item.code);
    } else {
      integCode.textContent = item.code;
    }
  }

  document.querySelectorAll('.integ-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.integ-tab').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderInteg(btn.dataset.integ);
    });
  });

  renderInteg('mcp');

  /* ------------------------------------------------------------------------
     5. COPY-TO-CLIPBOARD WITH TACTILE CONFIRMATION
     ------------------------------------------------------------------------ */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.copyTarget);
      if (!el) return;
      const original = btn.textContent;
      const payload = (el.dataset.raw || el.textContent || '').trim();
      try {
        await copyText(payload);
        btn.textContent = 'Copied ✓';
        btn.classList.add('is-copied');
        window.setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch (_err) {
        btn.textContent = 'Copy failed';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. ANTI-SPAM RUNTIME MAILTO ASSEMBLY (RFC-6068 ENCODED)
     ------------------------------------------------------------------------ */
  const MAILTO_BODIES = {
    sprint750: [
      'Hi Shashwat,',
      '',
      'I want to book the $750 Custom Private Actor Sprint (5 business days).',
      '',
      'Target source / API / domain:',
      'Required output fields:',
      'Expected monthly volume:',
      'Deployment preference (Private Apify Actor / Docker):',
    ].join('\n'),
    pipeline1500: [
      'Hi Shashwat,',
      '',
      'I want to scope the $1,500 Multi-Source Pipeline + Clay/n8n Integration (10 business days).',
      '',
      'Data sources to chain:',
      'Destination stack (Clay / n8n / HubSpot / Sheets / Webhook):',
      'Schedule cadence (hourly / daily / weekly):',
      'Timeline:',
    ].join('\n'),
    sla2500: [
      'Hi Shashwat,',
      '',
      'We are interested in the $2,500/mo Managed Data Engineering SLA.',
      '',
      'Current pipelines / scrapers to maintain:',
      'Monthly record volume:',
      'Upstream reliability pain points:',
    ].join('\n'),
    general: 'Hi Shashwat,\n\n',
  };

  const contactUser = ['shashwat', 'bindal2002'].join('.');
  const contactHost = ['gm', 'ail', '.com'].join('');
  const contactAddr = `${contactUser}@${contactHost}`;

  document.querySelectorAll('.contact-mailto').forEach((link) => {
    const subj = encodeURIComponent(link.dataset.subject || 'Custom Data Pipeline Inquiry');
    const rawBody = MAILTO_BODIES[link.dataset.bodyKey] || '';
    const encodedBody = rawBody ? `&body=${encodeURIComponent(rawBody)}` : '';
    link.setAttribute('href', `mailto:${contactAddr}?subject=${subj}${encodedBody}`);
  });

  const footerEmail = document.getElementById('footer-email-link');
  if (footerEmail) {
    footerEmail.textContent = contactAddr;
  }

  /* ------------------------------------------------------------------------
     7. ACTIVE NAV HIGHLIGHT ON SCROLL
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    observedSections.forEach((sec) => io.observe(sec));
  }
})();
