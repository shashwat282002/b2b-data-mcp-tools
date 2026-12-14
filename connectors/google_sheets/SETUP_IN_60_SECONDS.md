# Google Sheets One-Click Setup (60 Seconds)

Run all 5 zero-proxy Apify B2B Intelligence Actors directly from a custom **Apify B2B Data** menu inside Google Sheets — zero external servers, zero paid Zapier/Clay seats, and zero tokens stored in spreadsheet cells.

---

## Install in 3 Steps

1. **Open Apps Script:** In any Google Sheet, click **Extensions -> Apps Script**.
2. **Paste the Script:** Delete the default `myFunction()` boilerplate, paste the full contents of `ApifyB2BSuite.gs`, press **Cmd/Ctrl + S** to save, and reload your Google Sheet tab.
3. **Add Your API Token:** Click **Apify B2B Data -> Set / Update Apify API Token** in the top menu bar and paste your Apify token (`apify_api_your_token_here`, copied from [Apify Console -> Settings -> Integrations](https://console.apify.com/settings/integrations)).
   - The first time you run an action, Google asks for standard Apps Script permissions (`spreadsheets` and `script.external_request`). Approve once.
   - Your API token is saved privately inside Google's `PropertiesService.getUserProperties()` vault and sent strictly via the `Authorization: Bearer` HTTP header.

---

## 5 Menu Actions & Exact Verified Output Columns

| Menu Action | Apify Actor Slug | Input Source | Output Destination & Verified Columns | Pay-Per-Event Rate |
| --- | --- | --- | --- | --- |
| **1. Enrich Domains (Emails, Founders, Tech Stack)** | `shashwatbindal~b2b-website-contact-email-verifier` | Column A (`Row 2+`, e.g. `stripe.com`, `linear.app`) | Active sheet Columns B–H: `companyName`, `bestEmail`, `mxGrade`, `peopleFound`, `techStack`, `linkedinUrl`, `enrichmentScore` | `$0.00005` start + `$1.20/1k` domains |
| **2. Pull 12-ATS Open Roles & Workday Jobs** | `shashwatbindal~unified-ats-jobs-hiring-leads` | Prompt (`greenhouse:stripe`, `workday:nvidia:wd5:NVIDIAExternalCareerSite`, plain domains, or presets like `AI_STARTUPS`) | New/refreshed **`ATS_Jobs`** tab: `companyName`, `companyDomain`, `atsPlatform`, `jobTitle`, `department`, `seniorityLevel`, `location`, `workplaceType`, `salaryMinUsd`, `salaryMaxUsd`, `salaryCurrency`, `hiringSurgeScore`, `leadSignalScore`, `b2bHiringSignals`, `detectedTechStack`, `postedDate`, `applyUrl` | `$0.00005` start + `$1.50/1k` jobs |
| **3. Audit Shopify / WooCommerce Stores** | `shashwatbindal~shopify-store-catalog-intelligence` | Column A (`Row 2+`, e.g. `allbirds.com`, `colourpop.com`) | Active sheet Columns B–I: `ecommercePlatform`, `isShopifyPlus`, `shopifyThemeName`, `appCount`, `detectedShopifyApps`, `contactEmails`, `sitemapProductCount`, `ecommerceLeadScore` | `$0.00005` start + `$1.60/1k` stores (`$0.60/1k` SKUs in catalog mode) |
| **4. Fetch Decoded Google News + Sentiment** | `shashwatbindal~google-news-rss-markdown-feed` | Prompt (comma-separated queries, e.g. `AI funding, NVIDIA earnings`) | New/refreshed **`Google_News`** tab: `queryOrTopic`, `cleanTitle`, `publisherName`, `publisherDomain`, `publishedAt`, `isBreaking`, `sentimentHint`, `sentimentScore`, `eventCategories`, `detectedTickers`, `decodedArticleUrl` | `$0.00005` start + `$1.00/1k` articles (`+$0.50/1k` with Markdown) |
| **5. Pull App Store / Play Store Churn Alerts** | `shashwatbindal~app-store-play-store-reviews` | Prompt (app name like `Slack`, or explicit IDs like `618783545, com.Slack`) | New/refreshed **`App_Churn_Alerts`** tab: `platform`, `appName`, `appId`, `country`, `rating`, `sentiment`, `churnRiskScore`, `isBugReport`, `isCompetitorMention`, `issueCategories`, `title`, `content`, `appVersion`, `hasDeveloperReply`, `actionableSummary`, `reviewDate`, `reviewUrl` | `$0.00005` start + `$0.30/1k` reviews (`$1.50/1k` app profiles) |

---

## Quick Test Sheet (Copy-Paste into Column A)

To test Actions 1 and 3 immediately, paste these rows into Column A starting at Row 1:

```text
Domain
stripe.com
linear.app
vercel.com
```

For Action 3 (Shopify & WooCommerce Audit), paste:

```text
Domain
allbirds.com
colourpop.com
chubbiesshorts.com
```

---

## Batching, Limits & Troubleshooting

- **Automatic Batching:** Domain enrichment batches 25 domains per synchronous request; e-commerce audits batch 20 stores per request to stay safely under Apps Script's 6-minute execution window.
- **Formula Safety:** Every scraped string starting with `=`, `+`, `-`, or `@` is prefixed with `'` automatically so external website text can never execute as a sheet formula.
- **HTTP 401 / 403:** Re-enter your token via **Apify B2B Data -> Set / Update Apify API Token**.
- **HTTP 402:** Top up credits or check free monthly tier balance at [console.apify.com](https://console.apify.com).
- **Starter Kit & MCP Docs:** [github.com/shashwat282002/b2b-data-mcp-tools](https://github.com/shashwat282002/b2b-data-mcp-tools) | [apify.com/shashwatbindal](https://apify.com/shashwatbindal)
