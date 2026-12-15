<p align="left">
  <img src="https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/logo_400.png" alt="B2B Data MCP Tools Logo" width="76" height="76" />
</p>

# B2B Data, 12-ATS Jobs, Shopify/WooCommerce, News RAG & App Store MCP Tools

[![Official MCP Registry](https://img.shields.io/badge/Official%20MCP%20Registry-io.github.shashwat282002%2Fb2b--data--mcp--tools%401.0.0-10B981?style=flat-square)](https://registry.modelcontextprotocol.io/v0/servers?search=b2b-data-mcp-tools)
[![Official Approved n8n Template #25191](https://img.shields.io/badge/Official%20n8n%20Template-%2325191%20Approved-10B981?style=flat-square)](https://n8n.io/workflows/25191-generate-mx-verified-b2b-startup-leads-with-apify-google-sheets-hubspot-and-slack/)
[![Agensi Creator v2.0.0](https://img.shields.io/badge/Agensi-v2.0.0%20Verified-090B0F?style=flat-square)](https://www.agensi.io/creators/shashwat-bindal)
[![B2B Data MCP Tools MCP connector](https://glama.ai/mcp/connectors/io.github.shashwat282002/b2b-data-mcp-tools/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.shashwat282002/b2b-data-mcp-tools)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/shashwat282002/b2b-data-mcp-tools)
[![Live Docs & Cost Calculator](https://img.shields.io/badge/Live%20Suite-10%2F10%20Actors%20%C2%B7%2030%20SEO%20Tasks-090B0F?style=flat-square)](https://shashwat282002.github.io/b2b-data-mcp-tools/)

Hosted remote MCP configuration, AI agent rules & skills, Google Sheets Apps Script, OpenAPI 3.1 spec, Make.com blueprints, n8n workflows (including **Official Approved n8n Template #25191**), live **Apify Standby Mode (`<1s` REST API)** endpoints (`#9` & `#11`), Clay HTTP recipes, and zero-dependency client wrappers for five flagship zero-proxy, `256 MB` RAM hosted Apify Actors (part of the **10/10 Live Actors · 30 Published SEO Tasks** suite under [`shashwatbindal`](https://apify.com/shashwatbindal)).

> **Live Suite & Verified Ecosystem:** [Interactive Cost Calculator & Docs](https://shashwat282002.github.io/b2b-data-mcp-tools/) · [Official Approved n8n Template #25191](https://n8n.io/workflows/25191-generate-mx-verified-b2b-startup-leads-with-apify-google-sheets-hubspot-and-slack/) · [Agensi v2.0.0](https://www.agensi.io/creators/shashwat-bindal) · [Official MCP Registry (`io.github.shashwat282002/b2b-data-mcp-tools@1.0.0`)](https://registry.modelcontextprotocol.io/v0/servers?search=b2b-data-mcp-tools) · [Glama Healthy Connector](https://glama.ai/mcp/connectors/io.github.shashwat282002/b2b-data-mcp-tools) · [mcpservers.org Listing](https://mcpservers.org/servers/shashwat282002/b2b-data-mcp-tools)
>
> **Apify API Token:** Create a free Apify account with monthly test credits here: `https://apify.com/shashwatbindal?utm_source=github&utm_medium=organic&utm_campaign=launch_dec2026`

---

## Instant Standby REST API (`<1s` Latency, `#9` & `#11`)

Flagship Actors **`#9` (B2B Contacts & DNS MX)** and **`#11` (12-ATS Jobs & Hiring Leads)** run live in **Apify Standby Mode** at **`59 to 74 MB` avg RAM** for sub-second HTTP GET responses with zero cold-start queue:

```bash
# #9 B2B Website Contact, Tech Stack & Live DNS MX Verifier ($1.20/1k, $0 dead domains)
curl -H "Authorization: Bearer $APIFY_TOKEN" "https://shashwatbindal--b2b-website-contact-email-verifier.apify.actor/verify?url=stripe.com"

# #11 Unified 12-ATS Jobs & Hiring Leads ($1.50/1k, $0 empty boards)
curl -H "Authorization: Bearer $APIFY_TOKEN" "https://shashwatbindal--unified-ats-jobs-hiring-leads.apify.actor/jobs?target=greenhouse:stripe&maxJobs=5"
```

---

## Why These 5 Tools Exist

Most web data pipelines burn budget on headless Chrome instances, residential proxies, and stacked per-event fees, even when an input domain is dead, non-Shopify, or has zero matching jobs. Every Actor in this suite uses direct HTTP/JSON/XML/RSS/DNS resolution, uses a flat **`$0.00005`** start fee, enforces `Limited permissions`, supports **`outputFormat: "llm_markdown"` (~65% token savings for LLM & MCP loops)**, and charges **`$0.00`** for unreachable, duplicate, non-matching, or empty targets.

---

## Tools

All 5 hosted MCP tools are exposed over Apify's official Streamable-HTTP MCP server (`https://mcp.apify.com`) with zero local runtime or Docker setup required.

### 1. `shashwatbindal/b2b-website-contact-email-verifier`
- **Price:** **`$1.20 / 1k`** domains (`$0.00005` start fee; **`$0.00`** on unreachable or dead domains; `-10%` to `-30%` on paid Apify tiers).
- **Capabilities:** Ranked `bestEmail`, `/team` + JSON-LD founder titles (`peopleFound[]`), up to 6 social profiles (`sameAs`), E.164 phones, HTTP-header + SPF/HTML tech stack (28 to 33+ live tools on SaaS sites across 65+ signatures), `llms.txt` check, corporate people email pattern finder, live **Apify Standby Mode (`<1s` `/verify` REST)**, and live DNS MX/SPF/DMARC deliverability grades (`A-F`).
- **Key Inputs:** `domains`, `startUrls`, `csvUrl`, `datasetId`, `people`, `verifyDnsEmail`, `detectTechStack`, `outputFormat` (`structured` | `llm_markdown` | `raw`).

### 2. `shashwatbindal/unified-ats-jobs-hiring-leads`
- **Price:** **`$1.50 / 1k`** jobs (`$0.00005` start fee; **`$0.00`** board-check fee on empty or zero-match boards).
- **Capabilities:** Direct public JSON/XML APIs across **12 ATS platforms** (**Greenhouse, Ashby, Lever, Workday CXS, Teamtailor, SmartRecruiters, Workable, Recruitee, BreezyHR, Pinpoint, Personio, Rippling**), disclosed USD salary ranges, 40+ tech tags, `hiringSurgeScore`, commercial B2B buying signals, and stateful `onlyNewOrChanged` delta monitoring.
- **Key Inputs:** `companyBoards`, `presetPacks`, `domains`, `datasetId`, `postedWithinDays`, `minSalaryUsd`, `onlyNewOrChanged`, `outputFormat`.

### 3. `shashwatbindal/shopify-store-catalog-intelligence`
- **Price:** **`$1.60 / 1k`** verified stores / **`$0.60 / 1k`** product SKUs (`$0.00005` start fee; **`$0.00`** on non-matching stores).
- **Capabilities:** Verifies Shopify, Shopify Plus & **WooCommerce Store API** (`/wp-json/wc/store/v1/products`) + detects BigCommerce/Magento/Squarespace/Webflow; inspects homepage + sample `/products/{handle}` + `/sitemap.xml` for 62+ apps (`requireApps` / `excludeApps`), themes, full SKU depth (`productVariants[]`, `productImages`, `productDescription`, `productTags`, `productInStock`), and MX-checked contact emails.
- **Key Inputs:** `domains`, `presetNiches`, `mode` (`STORE_INTELLIGENCE` | `PRODUCT_CATALOG`), `includeWooCommerce`, `inspectSampleProductPage`, `requireApps`, `excludeApps`, `outputFormat`.

### 4. `shashwatbindal/google-news-rss-markdown-feed`
- **Price:** **`$1.00 / 1k`** articles (`+$0.50 / 1k` optional full-text Markdown; `$0.00005` start fee; **`$0.00`** canonical URL decoding & `$0` Markdown fee on blocked publishers).
- **Capabilities:** Breaks Google's 100-item RSS cap via date-window slicing, decodes canonical publisher URLs for free, supports multi-region matrices (`US:en`, `GB:en`, `IN:en`, `DE:de`), outputs clean HTTP/2 Markdown + pre-split `markdownChunks` for RAG, extracts tickers & event categories, and deduplicates hourly runs via `onlyNewArticles`.
- **Key Inputs:** `queries`, `topics`, `timeRange`, `regions`, `decodeArticleUrl`, `extractMarkdown`, `chunkMarkdownForRag`, `onlyNewArticles`, `outputFormat`.

### 5. `shashwatbindal/app-store-play-store-reviews`
- **Price:** **`$1.50 / 1k`** apps/ASO/charts & **`$0.30 / 1k`** reviews (`$0.00005` start fee).
- **Capabilities:** Unified 5-mode Apple App Store (iOS) + Google Play (Android) suite: `reviews` (`churnRiskScore`, bug flags, unanswered complaint filter), `app_details` (developer emails & metadata), `search_aso`, `top_charts`, and `developer_portfolio`, plus cross-platform comparison output.
- **Key Inputs:** `mode`, `platforms`, `countries`, `iosAppIds`, `androidPackageIds`, `onlyIssuesOrChurn`, `onlyUnansweredComplaints`, `outputFormat`.

### Side-by-Side Pricing & Capability Matrix (Base / Free Tier per 1,000 Records; -10% to -30% on Paid Plans)

| Tool / Actor Slug | Our Price | Typical Store Incumbent | Core Output & Zero-Charge Guarantee |
| :--- | :---: | :---: | :--- |
| **`shashwatbindal/b2b-website-contact-email-verifier`** | **`$1.20 / 1k`** | `$2.00 - $12.00 / 1k` (stacked events) | Ranked `bestEmail`, `/team` + JSON-LD founders, 6 socials, E.164 phones, 65+ tech stack, `llms.txt`, live Standby `<1s` `/verify`, live DNS MX/SPF/DMARC (`A-F`). **`$0` on unreachable domains.** |
| **`shashwatbindal/unified-ats-jobs-hiring-leads`** | **`$1.50 / 1k`** | `$6.30 - $12.00 / 1k` | 12 public ATS JSON/XML APIs (incl. Workday CXS & Teamtailor), live Standby `<1s` `/jobs`, USD salaries, 40+ tech tags, `hiringSurgeScore`, stateful `onlyNewOrChanged` deltas. **`$0` board-check fee.** |
| **`shashwatbindal/shopify-store-catalog-intelligence`** | **`$1.60 / 1k`** stores<br>**`$0.60 / 1k`** SKUs | `$5.00 - $5.79 / 1k` | Shopify, Shopify Plus & WooCommerce Store API verification, 62+ homepage/product-page apps (`requireApps`/`excludeApps`), full SKU variants/images/stock, MX-checked emails. **`$0` on non-matches.** |
| **`shashwatbindal/google-news-rss-markdown-feed`** | **`$1.00 / 1k`** (`+$0.50` MD) | `$3.75 - $4.00+ / 1k` | Date-window slicing past 100-item cap, **`$0` canonical URL decoding**, multi-region feeds, HTTP/2 Markdown + RAG `markdownChunks`, tickers, hourly dedup. |
| **`shashwatbindal/app-store-play-store-reviews`** | **`$1.50 / 1k`** apps/ASO<br>**`$0.30 / 1k`** reviews | `$3.00 / 1k` (iOS-only) | Unified 5-mode iOS + Android suite: churn/bug-scored `reviews`, `app_details` (dev emails), `search_aso`, `top_charts`, `developer_portfolio`. |

### Connect via Hosted MCP (Cline, Claude Desktop, Claude Code, Cursor, Windsurf)

Copy [`examples/mcp_cursor_config.json`](examples/mcp_cursor_config.json) into your MCP client settings (`cline_mcp_settings.json`, `.cursor/mcp.json`, or `claude_desktop_config.json`) and replace `YOUR_APIFY_API_TOKEN`:

```json
{
  "mcpServers": {
    "shashwatbindal-b2b-intel": {
      "url": "https://mcp.apify.com/?tools=fetch-actor-details,shashwatbindal/b2b-website-contact-email-verifier,shashwatbindal/unified-ats-jobs-hiring-leads,shashwatbindal/shopify-store-catalog-intelligence,shashwatbindal/google-news-rss-markdown-feed,shashwatbindal/app-store-play-store-reviews",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Example Agent Prompts
- *"Enrich `stripe.com`, `linear.app`, and `posthog.com` with `outputFormat: "llm_markdown"` for ranked emails, `/team` founders, tech stack, and DNS MX grades."*
- *"Pull full-time Ashby and Workday jobs from AI startups paying at least `$160,000` USD posted in the past 14 days."*
- *"Find Shopify apparel brands using Klaviyo without Gorgias that have an MX-verified contact email."*
- *"Fetch the last 24 hours of US and UK Google News on AI funding with decoded canonical publisher URLs and RAG Markdown chunks."*
- *"Extract unanswered 1-3 star iOS and Android reviews for Slack (`618783545` / `com.Slack`) flagged as crashes or billing issues."*

---

## No-Code & AI Agent Connectors Included

Everything in this repository is ready to copy, import, or wire directly into your stack, zero proxy infrastructure, zero custom backend servers:

| Platform / Runtime | Included Asset | What It Does |
| :--- | :--- | :--- |
| **Google Sheets (No-Code)** | [`connectors/google_sheets/ApifyB2BSuite.gs`](connectors/google_sheets/ApifyB2BSuite.gs) ([60s Setup](connectors/google_sheets/SETUP_IN_60_SECONDS.md)) | Adds a 5-tool **Apify B2B Data** menu directly inside Google Sheets with private `UserProperties` token storage and automatic batching. |
| **ChatGPT Custom GPTs / Dify / LangChain / CrewAI** | [`connectors/openapi/apify_b2b_suite_openapi_3_1.yaml`](connectors/openapi/apify_b2b_suite_openapi_3_1.yaml) | Strict OpenAPI 3.1.0 spec for synchronous `run-sync-get-dataset-items` REST calls across all 5 Actors. |
| **Make.com (No-Code)** | [`connectors/make_blueprints/`](connectors/make_blueprints/) | 3 importable Scenario blueprints: [B2B Domain Enrichment -> Sheets](connectors/make_blueprints/01_b2b_domain_enrichment_to_sheets.json), [12-ATS Hiring Surge -> Slack](connectors/make_blueprints/02_ats_hiring_surge_to_slack.json), and [Shopify/WooCommerce Audit -> Sheets](connectors/make_blueprints/03_shopify_woocommerce_audit_to_sheets.json). |
| **n8n (Cloud & Self-Hosted)** | [Official Approved n8n Template #25191](https://n8n.io/workflows/25191-generate-mx-verified-b2b-startup-leads-with-apify-google-sheets-hubspot-and-slack/) · [`n8n_templates/`](n8n_templates/) | Live approved n8n.io workflow + 4 validated importable JSONs: [SEC + ATS -> Verified Emails](n8n_templates/01_funded_and_hiring_startups_to_verified_emails.json), [Shopify Klaviyo-without-Gorgias](n8n_templates/02_shopify_agency_prospecting_klaviyo_no_gorgias.json), [AI News RAG Slack Digest](n8n_templates/03_ai_news_rag_daily_digest_slack.json), and [iOS/Android Churn Bug Radar](n8n_templates/04_ios_android_churn_bug_radar_linear_slack.json). |
| **Cursor AI** | [`.cursor/rules/b2b-data-apify-mcp.mdc`](.cursor/rules/b2b-data-apify-mcp.mdc) | Drop-in Cursor `.mdc` rule that routes data tasks to all 5 hosted MCP tools using `outputFormat: "llm_markdown"` (~65% token savings). |
| **Claude Code / Agensi v2.0.0** | [Agensi Creator Profile](https://www.agensi.io/creators/shashwat-bindal) · [`agensi/SKILL.md`](agensi/SKILL.md) | Portable `SKILL.md` package with tool routing, schema-verified JSON templates, and zero-glue `datasetId` chaining patterns. |
| **Clay HTTP API** | [`examples/clay_http_enrichment.json`](examples/clay_http_enrichment.json) | Copy-paste Clay HTTP API waterfall columns for B2B Contacts + MX, Shopify 62-App Stack, and 12-ATS Open Roles. |

---

## Live Silent Console Demos (`256 MB RAM`, Zero Proxies, Verified PPE Cost)

Each lightweight demo (`<100 KB`, ~10s loop) shows schema-validated Input JSON -> live `Actor.set_status_message()` telemetry (`59 to 102 MB` peak RAM) -> flat JSON/CSV output & exact Pay-Per-Event billing:

### 1. B2B Website Contact & DNS MX/SPF/DMARC Verifier (`$1.20/1k`, `$0` dead domains)
![B2B Website Contact & Email Verifier Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_09_b2b_contact_demo.gif)

### 2. Unified Apple App Store & Google Play 5-Mode Intelligence (`$1.50/1k` apps / `$0.30/1k` reviews)
![App Store & Play Store Reviews Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_10_app_reviews_demo.gif)

### 3. Unified 12-ATS Jobs & Hiring Leads - incl. Workday CXS (`$1.50/1k`, `$0` empty boards)
![Unified 12-ATS Jobs & Hiring Leads Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_11_ats_jobs_demo.gif)

### 4. Google News RSS & RAG Markdown Feed (`$1.00/1k` + `$0.50/1k` MD, `$0` URL decode)
![Google News RSS & RAG Markdown Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_12_google_news_demo.gif)

### 5. Shopify & WooCommerce Store & Catalog Intelligence (`$1.60/1k` stores / `$0.60/1k` SKUs, `$0` non-matching)
![Shopify Store & Catalog Intelligence Demo](https://raw.githubusercontent.com/shashwat282002/b2b-data-mcp-tools/main/assets/demos/actor_13_shopify_intel_demo.gif)

---

## Python & Node.js Quickstarts (Zero External Dependencies)

Both client scripts call Apify's synchronous dataset endpoint (`run-sync-get-dataset-items`) using only built-in HTTP libraries (`urllib.request` in Python 3, native `fetch` in Node.js 18+).

```bash
export APIFY_TOKEN="apify_api_your_token_here"

# Python 3.10+
python3 examples/python_quickstart.py

# Node.js 18+
node examples/node_quickstart.mjs
```

---

## Repository Layout & MCP Registry Manifests

Public companion repository: [`shashwat282002/b2b-data-mcp-tools`](https://github.com/shashwat282002/b2b-data-mcp-tools)

```text
.
├── README.md
├── server.json                                             # Official MCP Registry manifest (schema 2025-10-17)
├── glama.json                                              # Glama.ai directory manifest
├── smithery.yaml                                           # Smithery.ai remote HTTP config schema
├── .cursor/
│   └── rules/
│       └── b2b-data-apify-mcp.mdc                          # Cursor AI MCP routing & llm_markdown rule
├── agensi/
│   └── SKILL.md                                            # Portable Claude Code / Agensi Agent Skill
├── assets/
│   ├── logo_400.png                                        # 400x400 brand icon (Cline MCP Marketplace)
│   └── demos/                                              # 5 lightweight silent console demo GIFs (<100 KB)
├── connectors/
│   ├── google_sheets/
│   │   ├── ApifyB2BSuite.gs                                # One-click Google Sheets Apps Script suite
│   │   └── SETUP_IN_60_SECONDS.md                          # 3-step Google Sheets installation guide
│   ├── make_blueprints/                                    # 3 importable Make.com Scenario JSON blueprints
│   └── openapi/
│       └── apify_b2b_suite_openapi_3_1.yaml                # OpenAPI 3.1.0 spec for Custom GPTs / Dify / LangChain
├── n8n_templates/                                          # 4 validated, importable n8n workflow JSONs
└── examples/
    ├── clay_http_enrichment.json                           # Copy-paste Clay HTTP API enrichment columns
    ├── mcp_cursor_config.json                              # Claude Desktop / Cursor / Windsurf / Cline MCP config
    ├── node_quickstart.mjs                                 # Zero-dependency Node.js >=18 REST client
    └── python_quickstart.py                                # Zero-dependency Python 3 REST client
```

---

## License

MIT - Client wrappers, connectors, rules, configuration templates, and manifests in this repository are free to fork, modify, and embed in commercial automation workflows.
