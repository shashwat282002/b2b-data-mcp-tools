# B2B Data, ATS Jobs, Shopify, News RAG & App Store MCP Tools

Thin client wrappers, MCP server manifests, and Clay HTTP enrichment recipes for five zero-proxy, 256 MB RAM hosted Apify Actors built under [`shashwatbindal`](https://apify.com/shashwatbindal).

> **Apify API Token:** Create a free Apify account with monthly test credits here: `https://apify.com/shashwatbindal?utm_source=github&utm_medium=organic&utm_campaign=launch_dec2026`

---

## Why These 5 Tools Exist

Most web data pipelines burn budget on headless Chrome instances, residential proxies, and stacked per-event fees—even when an input domain is dead, non-Shopify, or has zero matching jobs. Every Actor in this suite uses direct HTTP/JSON/XML/RSS/DNS resolution, uses a flat **`$0.00005`** start fee, enforces `Limited permissions`, and charges **`$0.00`** for unreachable, duplicate, non-matching, or empty targets.

### Side-by-Side Pricing & Capability Matrix (Base / Free Tier per 1,000 Records; -10% to -30% on Paid Plans)

| Tool / Actor Slug | Our Price | Typical Store Incumbent | Core Output & Zero-Charge Guarantee |
| :--- | :---: | :---: | :--- |
| **`shashwatbindal/b2b-website-contact-email-verifier`** | **`$1.20 / 1k`** | `$2.00 – $12.00 / 1k` (stacked events) | Ranked `bestEmail`, `/team` + JSON-LD founder titles, up to 6 socials (`sameAs`), E.164 phones, HTTP-header + SPF/HTML tech stack (28–33+ live tools on SaaS sites; 65+ signatures), `llms.txt`, people email pattern finder, live DNS MX/SPF/DMARC grades (`A–F`). **`$0` on unreachable domains.** |
| **`shashwatbindal/unified-ats-jobs-hiring-leads`** | **`$1.50 / 1k`** | `$6.30 – $12.00 / 1k` | 12 public ATS JSON/XML APIs (**Greenhouse, Ashby, Lever, Workday CXS, Teamtailor, SmartRecruiters, Workable, Recruitee, BreezyHR, Pinpoint, Personio, Rippling**), disclosed USD salaries, 40+ tech tags, `hiringSurgeScore`, stateful `onlyNewOrChanged` delta mode. **`$0` board-check fee.** |
| **`shashwatbindal/google-news-rss-markdown-feed`** | **`$1.00 / 1k`** (`+$0.50` MD) | `$3.75 – $4.00+ / 1k` | Breaks Google's 100-item RSS cap via date-window slicing, **`$0` canonical URL decoding**, multi-region matrix (`US:en`, `GB:en`, `IN:en`, `DE:de`), clean Markdown + `markdownChunks` for RAG, tickers, and hourly dedup (`onlyNewArticles`). |
| **`shashwatbindal/shopify-store-catalog-intelligence`** | **`$1.60 / 1k`** stores<br>**`$0.60 / 1k`** SKUs | `$5.00 – $5.79 / 1k` | Verifies Shopify, Shopify Plus & **WooCommerce Store API** (`/wp-json/wc/store/v1/products`) + detects BigCommerce/Magento/Squarespace/Webflow; inspects homepage + sample `/products/{handle}` + `/sitemap.xml` for 62+ apps (`requireApps` / `excludeApps`), themes, full SKU depth (`productVariants[]`, `productImages`, `productDescription`, `productTags`, `productInStock`), and MX-checked emails. **`$0` on non-matching stores.** |
| **`shashwatbindal/app-store-play-store-reviews`** | **`$1.50 / 1k`** apps/ASO<br>**`$0.30 / 1k`** reviews | `$3.00 / 1k` (iOS-only) | Single 5-mode Apple App Store + Google Play suite: `reviews` (churn/bug score + unanswered filter), `app_details` (developer emails), `search_aso`, `top_charts`, and `developer_portfolio`, plus cross-platform comparison JSON. |

---

## Live Silent Console Demos (`256 MB RAM`, Zero Proxies, Verified PPE Cost)

Each lightweight demo (`<100 KB`, ~10s loop) shows schema-validated Input JSON -> live `Actor.set_status_message()` telemetry (`59–102 MB` peak RAM) -> flat JSON/CSV output & exact Pay-Per-Event billing:

### 1. B2B Website Contact & DNS MX/SPF/DMARC Verifier (`$1.20/1k`, `$0` dead domains)
![B2B Website Contact & Email Verifier Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_09_b2b_contact_demo.gif)

### 2. Unified Apple App Store & Google Play 5-Mode Intelligence (`$1.50/1k` apps / `$0.30/1k` reviews)
![App Store & Play Store Reviews Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_10_app_reviews_demo.gif)

### 3. Unified 12-ATS Jobs & Hiring Leads — incl. Workday CXS (`$1.50/1k`, `$0` empty boards)
![Unified 10-ATS Jobs & Hiring Leads Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_11_ats_jobs_demo.gif)

### 4. Google News RSS & RAG Markdown Feed (`$1.00/1k` + `$0.50/1k` MD, `$0` URL decode)
![Google News RSS & RAG Markdown Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_12_google_news_demo.gif)

### 5. Shopify Store & Catalog Intelligence (`$1.60/1k` stores / `$0.60/1k` SKUs, `$0` non-Shopify)
![Shopify Store & Catalog Intelligence Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_13_shopify_intel_demo.gif)

*(These raw GitHub URLs are also ready to embed directly in Dev.to articles and Apify Actor Store READMEs.)*

---

## 1. Connect via Hosted MCP (Claude Desktop, Cursor, Windsurf, Cline)

Copy [`examples/mcp_cursor_config.json`](examples/mcp_cursor_config.json) into your MCP client settings and replace `YOUR_APIFY_API_TOKEN`:

```json
{
  "mcpServers": {
    "shashwatbindal-b2b-intel": {
      "url": "https://mcp.apify.com/?tools=fetch-actor-details,shashwatbindal/b2b-website-contact-email-verifier,shashwatbindal/unified-ats-jobs-hiring-leads,shashwatbindal/google-news-rss-markdown-feed,shashwatbindal/shopify-store-catalog-intelligence,shashwatbindal/app-store-play-store-reviews",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Example Agent Prompts
- *"Enrich `stripe.com`, `linear.app`, and `posthog.com` with ranked emails, `/team` founders, tech stack, and DNS MX grades."*
- *"Pull full-time Ashby jobs from AI startups paying at least `$160,000` USD posted in the past 14 days."*
- *"Find Shopify apparel brands using Klaviyo without Gorgias that have an MX-verified contact email."*
- *"Fetch the last 24 hours of US and UK Google News on AI funding with decoded canonical publisher URLs and RAG Markdown chunks."*
- *"Extract unanswered 1–3 star iOS and Android reviews for Slack (`618783545` / `com.Slack`) flagged as crashes or billing issues."*

---

## 2. Python & Node.js Quickstarts (Zero External Dependencies)

Both client scripts call Apify's synchronous dataset endpoint (`run-sync-get-dataset-items`) using only built-in HTTP libraries (`urllib.request` in Python 3, native `fetch` in Node.js 18+).

```bash
export APIFY_TOKEN="apify_api_your_token_here"

# Python 3.10+
python3 examples/python_quickstart.py

# Node.js 18+
node examples/node_quickstart.mjs
```

---

## 3. Clay HTTP API Waterfall Recipes

Open [`examples/clay_http_enrichment.json`](examples/clay_http_enrichment.json) for copy-paste Clay HTTP API column definitions covering:
1. **B2B Domain -> Ranked Email + Decision-Maker + DNS MX Grade** (`$1.20/1k`)
2. **Domain -> Shopify Plus + 62-App Stack + Contact Email** (`$1.60/1k`, `$0` on non-Shopify)
3. **Domain -> Live 12-ATS Open Roles + Disclosed Salaries (incl. Workday CXS)** (`$1.50/1k`, `$0` on unresolved boards)

---

## 4. Repository Layout & MCP Registry Manifests

Public companion repository: [`shashwat282002/b2b-data-mcp-tools`](https://github.com/shashwat282002/b2b-data-mcp-tools)

```text
.
├── README.md
├── server.json                         # Official MCP Registry manifest (schema 2025-10-17)
├── glama.json                          # Glama.ai directory manifest
├── smithery.yaml                       # Smithery.ai remote HTTP config schema
├── assets/
│   └── demos/                          # 5 lightweight silent console demo GIFs (<100 KB each)
├── n8n_templates/                      # 4 validated, importable n8n workflow JSON templates
└── examples/
    ├── clay_http_enrichment.json       # Copy-paste Clay HTTP API enrichment columns
    ├── mcp_cursor_config.json          # Claude Desktop / Cursor / Windsurf MCP config
    ├── node_quickstart.mjs             # Zero-dependency Node.js >=18 REST client
    └── python_quickstart.py            # Zero-dependency Python 3 REST client
```

---

## License

MIT — Client wrappers, configuration templates, and manifests in this repository are free to fork, modify, and embed in commercial automation workflows.
