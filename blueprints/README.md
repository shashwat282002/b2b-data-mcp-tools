# Free Copy-Paste Clay, Make.com & n8n Blueprints

Drop-in, zero-secret automation templates pre-wired to our live Zero-URL Apify B2B Actors. Every Actor runs on direct HTTP/JSON/XML/DNS resolution inside `256 MB` containers (`$0.00` proxy fees, `$0.00` charge on empty or non-matching targets).

> **Quick Links:** [Apify Reliability & Cost Benchmarks](https://shashwat282002.github.io/b2b-data-mcp-tools/apify-benchmarks.html) | [$0 Free B2B Signal Sample Vault (Whop)](https://whop.com/signalvault-b2b/free-b2b-signal-sample-vault-dec-2026/) | [All 10 Live Apify Store Actors](https://apify.com/shashwatbindal?utm_source=github&utm_medium=blueprints_readme) | [Official Approved n8n Template #25191](https://n8n.io/workflows/25191-generate-mx-verified-b2b-startup-leads-with-apify-google-sheets-hubspot-and-slack/)

***

## Included Blueprints

| Platform | File | Pre-Wired Live Apify Actor(s) | Billing Guarantee |
| :- | :- | :- | :- |
| **Clay HTTP API** | [`clay_http_enrichment_recipes.json`](clay_http_enrichment_recipes.json) | 1. [`unified-ats-jobs-hiring-leads`](https://apify.com/shashwatbindal/unified-ats-jobs-hiring-leads?utm_source=github&utm_medium=blueprints_readme) (`$0.95/1K`)<br>2. [`b2b-website-contact-email-verifier`](https://apify.com/shashwatbindal/b2b-website-contact-email-verifier?utm_source=github&utm_medium=blueprints_readme) (`$0.75/1K`)<br>3. [`shopify-store-catalog-intelligence`](https://apify.com/shashwatbindal/shopify-store-catalog-intelligence?utm_source=github&utm_medium=blueprints_readme) (`$1.20/1K`) | `$0` empty domains, `$0` empty boards, `$0` non-matching stores |
| **Make.com Scenario** | [`make_com_shopify_dtc_pixel_audit_blueprint.json`](make_com_shopify_dtc_pixel_audit_blueprint.json) | [`shopify-store-catalog-intelligence`](https://apify.com/shashwatbindal/shopify-store-catalog-intelligence?utm_source=github&utm_medium=blueprints_readme) (`$1.20/1K`, Zero-URL `beauty_skincare` US discovery -> Google Sheets + Slack Consent Mode v2 / Duplicate Pixel Alerts) | `$0` on non-matching stores |
| **n8n Workflow #1** | [`n8n_sec_form_d_and_shopify_templates/02_sec_form_d_funded_startups_verified_emails_sheets_slack.json`](n8n_sec_form_d_and_shopify_templates/02_sec_form_d_funded_startups_verified_emails_sheets_slack.json) | [`sec-startup-funding-leads`](https://apify.com/shashwatbindal/sec-startup-funding-leads?utm_source=github&utm_medium=blueprints_readme) + [`b2b-website-contact-email-verifier`](https://apify.com/shashwatbindal/b2b-website-contact-email-verifier?utm_source=github&utm_medium=blueprints_readme) | `$0` empty domains, drops pooled funds/SPVs pre-billing |
| **n8n Workflow #2** | [`n8n_sec_form_d_and_shopify_templates/03_shopify_tech_stack_pixel_catalog_tracker_sheets_slack.json`](n8n_sec_form_d_and_shopify_templates/03_shopify_tech_stack_pixel_catalog_tracker_sheets_slack.json) | [`shopify-store-catalog-intelligence`](https://apify.com/shashwatbindal/shopify-store-catalog-intelligence?utm_source=github&utm_medium=blueprints_readme) | `$0` on non-matching stores |
| **n8n YouTube Pipeline** | [`n8n_youtube_viral_hook_ai_brief.json`](https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/blueprints/n8n_youtube_viral_hook_ai_brief.json) | Staged Actor #20 (`youtube-transcript-scraper`, `$0.39/1K` videos, `$0` start fee, Store Release Queued, importable GitHub blueprint: Zero-URL `searchKeywords`, `translateTo`, `.srt`/`.vtt` subtitles, 0-30s viral hooks & RAG Markdown -> Google Sheets + Slack) | `$0` on unavailable, private, or bot-blocked videos |
| **Make.com Reddit Router** | [`make_reddit_buyer_intent_lead_router.json`](https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/blueprints/make_reddit_buyer_intent_lead_router.json) | Staged Actor #21 (`reddit-scraper-fast`, `$0.49/1K` items, `$0` start fee, Store Release Queued, importable GitHub blueprint: universal `startUrls`, batch `searchQueries[]`, free Buyer-Intent scoring & nested comments -> Google Sheets + high-intent Slack router) | `$0` on blocked, private, or empty targets |

***

## 60-Second Setup Instructions

### 1. Clay (HTTP API Enrichment Columns)

1. Get your free monthly Apify API token at [console.apify.com/account/integrations](https://console.apify.com/account/integrations).
2. Open your Clay table, click **Add Column -> Add Enrichment -> HTTP API**.
3. Open [`clay_http_enrichment_recipes.json`](clay_http_enrichment_recipes.json) and pick one of the 3 recipes:
   - **Zero-URL ATS Tech Hiring Leads (`$0.95/1K`)**: Pull live jobs from 85 `TECH_AND_AI` boards (or 151 `ALL_CURATED` boards across 12 ATS platforms) by keyword or company domain.
   - **Live MX B2B Contact & Email Verifier (`$0.75/1K`, `$0` empty)**: Map `{{company_domain}}` to pull `0.bestEmail`, `0.mxGrade`, `0.mailProvider`, `0.peopleFound.0.name`, and `0.techStack`.
   - **Zero-URL Shopify Store Stack & Pixel Audit (`$1.20/1K`, `$0` non-match)**: Pull US `beauty_skincare` (or 9 other DTC niches) with installed apps, `0.cipaPreConsentRisk`, `0.cmpProvidersDetected`, and `0.livePixelIds`.
4. Set Method to `POST`, paste the `endpoint`, add header `Authorization: Bearer {{APIFY_TOKEN}}` with your token, paste the `body`, and save.
5. Click any returned JSON key listed under `clayColumnMappings` to extract it as a standalone Clay column.

### 2. Make.com (Zero-URL Shopify DTC Pixel Audit Scenario)

1. Download [`make_com_shopify_dtc_pixel_audit_blueprint.json`](make_com_shopify_dtc_pixel_audit_blueprint.json).
2. In Make.com, create a new Scenario, click the bottom toolbar **`...` -> Import Blueprint**, and upload the JSON file.
3. Click Module 2 (**Apify: Zero-URL Shopify Store Stack & Pixel Audit**) and replace `{{APIFY_TOKEN}}` in the `Authorization` header with your Apify token.
4. Connect your **Google Sheets** spreadsheet (tab `Shopify_Pixel_Audit`, columns `A` through `S`) in Module 5 and your **Slack** channel in Module 6.
5. Click **Run once**. Every discovered store is logged to Google Sheets, and any store missing Consent Mode v2 / CMP gating (`CRITICAL` or `ELEVATED` CIPA risk or missing CMP + Web Pixels Manager) or firing duplicate Meta, GA4, GTM, or TikTok pixels sends a formatted Slack alert.

### 3. n8n (Cloud or Self-Hosted Templates)

1. Download either validated 16px-grid JSON from [`n8n_sec_form_d_and_shopify_templates/`](n8n_sec_form_d_and_shopify_templates/):
   - [`02_sec_form_d_funded_startups_verified_emails_sheets_slack.json`](n8n_sec_form_d_and_shopify_templates/02_sec_form_d_funded_startups_verified_emails_sheets_slack.json) (Weekly `$5M+` US SEC Form D startups -> Live MX A/B verified decision-maker emails -> Google Sheets + Slack)
   - [`03_shopify_tech_stack_pixel_catalog_tracker_sheets_slack.json`](n8n_sec_form_d_and_shopify_templates/03_shopify_tech_stack_pixel_catalog_tracker_sheets_slack.json) (Weekly Shopify/WooCommerce app stack, live pixel ID, CIPA risk & catalog price diff tracker -> Google Sheets + Slack)
2. In n8n, open a new workflow, click **`...` -> Import from File**, and select the JSON.
3. Create one **HTTP Header Auth** credential (`Name: Authorization`, `Value: Bearer YOUR_APIFY_TOKEN`), connect your **Google Sheets OAuth2** and **Slack Bot Token** credentials, and replace the `REPLACE_WITH_*` sheet and channel placeholders.
4. Click **Test workflow** via the included **Manual Test Trigger** node.

### 4. YouTube & Reddit Blueprints (Private Staged Actors #20 & #21, Store Publish Queued)

1. **YouTube Viral Hook & AI Brief Pipeline ([`n8n_youtube_viral_hook_ai_brief.json`](https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/blueprints/n8n_youtube_viral_hook_ai_brief.json)):** Import into n8n, add your Apify HTTP Header Auth token once public Store release goes live, connect Google Sheets (`YouTube_Hook_Briefs`) and Slack, and extract 0-30s opening hooks, `.srt`/`.vtt` subtitles, translated captions, chapter outlines, top audience questions, and LLM-ready `aiBriefPrompt` briefs (`$0.39/1K`, `$0` start fee, 256 MB RAM).
2. **Reddit Buyer-Intent Signal & Lead Router ([`make_reddit_buyer_intent_lead_router.json`](https://github.com/shashwat282002/b2b-data-mcp-tools/blob/main/blueprints/make_reddit_buyer_intent_lead_router.json)):** Import into Make.com, replace `{{APIFY_TOKEN}}` once public Store release goes live, connect Google Sheets (`Reddit_Buyer_Intent_Signals`) and Slack, and route active buying threads with free deterministic Buyer-Intent scoring (`isBuyingIntent`, `intentScore`, `mentionedTools`) across `r/shopify`, `r/wix`, `r/saas`, and `r/ecommerce` (`$0.49/1K`, `$0` start fee, zero login, 3-tier JSON/RSS/Archive fallback).

***

## Want Sample Data Before Running an Actor?

Download verified B2B sample datasets at `$0` from the **[Free B2B Signal Sample Vault (Whop)](https://whop.com/signalvault-b2b/free-b2b-signal-sample-vault-dec-2026/)** or inspect live cost and reliability comparisons in the **[Apify Reliability & Cost Migration Guide](https://shashwat282002.github.io/b2b-data-mcp-tools/apify-benchmarks.html)**.
