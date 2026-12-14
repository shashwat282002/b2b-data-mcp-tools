---
name: b2b-data-zero-proxy-suite
description: Zero-proxy, 256 MB RAM Apify data suite for B2B lead enrichment (MX/SMTP email verification, 28–33+ tech stack, founder contacts), 12-platform ATS hiring feeds (incl. Workday CXS & Teamtailor), Shopify + WooCommerce catalog intelligence, Google News HTTP/2 Markdown feeds, and unified iOS/Android App Store review churn radar.
version: 1.0.0
license: MIT
pricing: free-skill-paid-apify-ppe
tools:
  - apify:shashwatbindal/b2b-website-contact-email-verifier
  - apify:shashwatbindal/unified-ats-jobs-hiring-leads
  - apify:shashwatbindal/shopify-store-catalog-intelligence
  - apify:shashwatbindal/google-news-rss-markdown-feed
  - apify:shashwatbindal/app-store-play-store-reviews
---

# B2B Data Zero-Proxy Suite (`shashwatbindal` Apify Actors)

Use this skill whenever the user needs real-time B2B domain enrichment, multi-ATS hiring intelligence, Shopify/WooCommerce store & SKU audits, decoded Google News Markdown for RAG, or unified App Store + Google Play review/churn analysis — without brittle headless browsers or residential proxy overhead.

> **Token-Efficiency Rule for AI Agents:** Always pass `"outputFormat": "llm_markdown"` when feeding records into an LLM reasoning step to cut prompt token usage by 60–75%. Use `"outputFormat": "structured"` (default) when exporting to CSV, Google Sheets, Clay, or downstream pipelines.

---

## Tool Selection Matrix

| User Intent | Apify Actor ID | Default `maxResults` | Base Cost / 1k Records |
| :--- | :--- | :---: | :--- |
| Find verified company emails, MX/SPF/DMARC grades, founder/exec contacts, socials, & 28–33+ tech stack | `shashwatbindal/b2b-website-contact-email-verifier` | `10` | `$1.20` (`$0` dead domains) |
| Scrape live open roles & hiring surge scores across **12 ATS platforms** (Greenhouse, Lever, Ashby, Workday CXS, Teamtailor, SmartRecruiters, Recruitee, Personio, Breezy, Workable, Rippling, Pinpoint) | `shashwatbindal/unified-ats-jobs-hiring-leads` | `25` | `$1.50` (`$0` empty boards) |
| Audit Shopify / Shopify Plus / WooCommerce stores (themes, apps, discounts, contact emails, or full SKU variants/images/stock) | `shashwatbindal/shopify-store-catalog-intelligence` | `10` | `$1.60` stores / `$0.60` SKUs (`$0` non-matches) |
| Pull decoded Google News RSS + clean full-text HTTP/2 Markdown + sentiment/entity tags | `shashwatbindal/google-news-rss-markdown-feed` | `10` | `$1.00` RSS / `+$0.50` Markdown (`$0` on blocked URLs) |
| Analyze App Store + Google Play reviews, churn/bug signals, ASO rankings, or top charts | `shashwatbindal/app-store-play-store-reviews` | `25` | `$0.30` reviews / `$1.50` apps |

*(All 5 Actors charge `$0.00005` per run start and run cleanly at `256 MB` memory.)*

---

## Ready-to-Run Call Templates

### 1. Enrich Domains & Verify Emails (`b2b-website-contact-email-verifier`)
```json
{
  "domains": ["stripe.com", "linear.app"],
  "maxPagesPerDomain": 3,
  "maxResults": 10,
  "outputFormat": "llm_markdown"
}
```
Returns `bestEmail`, `mxGrade`, `spfRecord`, `dmarcPolicy`, `peopleFound[]` (Founders/C-suite/VPs + LinkedIn), social URLs (`linkedinUrl`, `twitterUrl`, `githubUrl`, `youtubeUrl` via JSON-LD `sameAs`), `techStack[]` (HTML + HTTP headers + DNS SPF/TXT), `hasLlmsTxt`, and `enrichmentScore`.

### 2. Scrape 12-ATS Open Roles & Workday CXS (`unified-ats-jobs-hiring-leads`)
```json
{
  "companyBoards": [
    "greenhouse:stripe",
    "workday:salesforce:wd12:External_Career_Site",
    "teamtailor:funnel"
  ],
  "presetPacks": [],
  "maxResults": 25,
  "outputFormat": "llm_markdown"
}
```
Supports `presetPacks` (`AI_STARTUPS`, `FINTECH`, `DEVTOOLS_SAAS`, `ENTERPRISE_TECH`), `postedWithinDays` / `onlyNewOrChanged` incremental runs, and `datasetId` chaining.

### 3. Audit Shopify / WooCommerce Stores & Full SKUs (`shopify-store-catalog-intelligence`)
```json
{
  "domains": ["allbirds.com", "woocommerce.com"],
  "mode": "STORE_INTELLIGENCE",
  "includeWooCommerce": true,
  "maxResults": 10,
  "outputFormat": "llm_markdown"
}
```
Switch `"mode": "PRODUCT_CATALOG"` to emit `productVariants[]`, `productImages[]`, `productTags[]`, `productOptions[]`, `productDescription`, and `productInStock`.

### 4. Fetch Decoded Google News + Markdown (`google-news-rss-markdown-feed`)
```json
{
  "queries": ["AI funding"],
  "timeRange": "7d",
  "extractMarkdown": true,
  "maxResults": 10,
  "outputFormat": "llm_markdown"
}
```
Decodes canonical publisher URLs automatically and charges `$0` for `article-markdown` if a publisher blocks scraping.

### 5. Unified iOS + Android Churn & Bug Radar (`app-store-play-store-reviews`)
```json
{
  "mode": "reviews",
  "iosAppIds": ["618783545"],
  "androidPackageIds": ["com.Slack"],
  "countries": ["us"],
  "maxResults": 25,
  "outputFormat": "llm_markdown"
}
```
Returns `churnRiskScore`, `isBugReport`, `issueCategories[]`, `sentiment`, and `actionableSummary`.

---

## Multi-Actor Chaining Pattern (No Glue Code Required)
Every Actor accepts an upstream Apify `datasetId`:
1. Run `unified-ats-jobs-hiring-leads` to find companies with `hiringSurgeScore >= 60`.
2. Pass its `defaultDatasetId` directly into `b2b-website-contact-email-verifier` (`{"datasetId": "<id>", "maxResults": 25}`) to pull verified emails, founders, and 28+ tech-stack signals for those exact hiring companies.
3. Check the default Key-Value Store `SUMMARY` record after any run for `total_items`, `filtered_out`, `errors`, and `diagnostic` before triggering downstream actions.
