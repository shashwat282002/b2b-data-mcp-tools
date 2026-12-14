/**
 * Apify B2B Data Suite — Google Sheets Add-On Script (ES6 / V8 Runtime)
 *
 * Connects Google Sheets directly to 5 zero-proxy Apify B2B Intelligence Actors:
 *   1. B2B Website Contact, Decision-Maker, Tech Stack & MX Verifier
 *      (shashwatbindal~b2b-website-contact-email-verifier)
 *   2. Unified 12-ATS Jobs, Salaries & Hiring Signals
 *      (shashwatbindal~unified-ats-jobs-hiring-leads)
 *   3. Shopify & WooCommerce Store Leads, App Stack & Product Catalog
 *      (shashwatbindal~shopify-store-catalog-intelligence)
 *   4. Google News Scraper — Decoded URLs, Full Markdown & RAG Feed
 *      (shashwatbindal~google-news-rss-markdown-feed)
 *   5. App Store & Google Play Intel: ASO, Dev Leads & Churn Reviews
 *      (shashwatbindal~app-store-play-store-reviews)
 *
 * Security:
 *   - Stores your Apify API token exclusively in Google's per-user
 *     PropertiesService.getUserProperties() vault (never written into cells).
 *   - Sends authentication exclusively via the HTTP Authorization: Bearer header.
 */

const APIFY_CONFIG = Object.freeze({
  BASE_URL: 'https://api.apify.com/v2',
  TOKEN_PROPERTY_KEY: 'APIFY_B2B_SUITE_API_TOKEN',
  DEFAULT_TIMEOUT_SEC: 240,
  DEFAULT_MEMORY_MB: 256,
  DOMAIN_BATCH_SIZE: 25,
  STORE_BATCH_SIZE: 20,
  ACTORS: Object.freeze({
    B2B_CONTACTS: 'shashwatbindal~b2b-website-contact-email-verifier',
    APP_REVIEWS: 'shashwatbindal~app-store-play-store-reviews',
    ATS_JOBS: 'shashwatbindal~unified-ats-jobs-hiring-leads',
    GOOGLE_NEWS: 'shashwatbindal~google-news-rss-markdown-feed',
    ECOMMERCE_STORES: 'shashwatbindal~shopify-store-catalog-intelligence',
  }),
  ATS_PRESET_PACKS: Object.freeze([
    'AI_STARTUPS',
    'FINTECH',
    'DEVTOOLS_SAAS',
    'ENTERPRISE_TECH',
    'CYBERSECURITY',
    'CLOUD_DATA',
    'HEALTH_BIOTECH',
    'ECOMMERCE_CONSUMER',
  ]),
});

/**
 * Adds the custom "Apify B2B Data" menu whenever the spreadsheet opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Apify B2B Data')
    .addItem('1. Enrich Domains (Emails, Founders, Tech Stack)', 'enrichDomainsFromActiveSheet')
    .addItem('2. Pull 12-ATS Open Roles & Workday Jobs', 'pullAtsJobsToSheet')
    .addItem('3. Audit Shopify / WooCommerce Stores', 'auditEcommerceStoresFromActiveSheet')
    .addItem('4. Fetch Decoded Google News + Sentiment', 'fetchGoogleNewsToSheet')
    .addItem('5. Pull App Store / Play Store Churn Alerts', 'pullAppStoreChurnAlertsToSheet')
    .addSeparator()
    .addItem('Set / Update Apify API Token', 'promptAndSaveApifyToken')
    .addItem('Clear Stored Apify API Token', 'clearSavedApifyToken')
    .addToUi();
}

/**
 * Prompts the user to save their Apify API token inside UserProperties.
 */
function promptAndSaveApifyToken() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    'Configure Apify API Token',
    'Paste your Apify Personal API token (starts with apify_api_...). '
      + 'Find it at Apify Console -> Settings -> Integrations. '
      + 'Your token is stored privately in Google UserProperties and never written to the sheet.',
    ui.ButtonSet.OK_CANCEL
  );

  if (response.getSelectedButton() !== ui.Button.OK) {
    return;
  }

  const token = response.getResponseText().trim();
  if (!token || token.length < 16) {
    ui.alert('Invalid Token', 'Please enter a valid Apify API token (e.g., apify_api_...).', ui.ButtonSet.OK);
    return;
  }

  PropertiesService.getUserProperties().setProperty(APIFY_CONFIG.TOKEN_PROPERTY_KEY, token);
  ui.alert('Token Saved', 'Your Apify API token was saved securely to your Google account properties.', ui.ButtonSet.OK);
}

/**
 * Removes the stored Apify API token from UserProperties.
 */
function clearSavedApifyToken() {
  PropertiesService.getUserProperties().deleteProperty(APIFY_CONFIG.TOKEN_PROPERTY_KEY);
  SpreadsheetApp.getUi().alert(
    'Token Cleared',
    'Your stored Apify API token has been removed from UserProperties.',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

/* ============================================================================
 * ACTION 1: Enrich Domains (Emails, Founders, Tech Stack & MX Grade)
 * Actor: shashwatbindal~b2b-website-contact-email-verifier
 * Reads domains from Column A (Row 2+) of the active sheet and writes verified
 * enrichment columns directly to Columns B..H on matching rows.
 * ============================================================================ */
function enrichDomainsFromActiveSheet() {
  const ui = SpreadsheetApp.getUi();
  try {
    const token = requireApifyToken_();
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const rows = readColumnADomains_(sheet);

    if (rows.length === 0) {
      ui.alert(
        'No Domains Found',
        'Add one or more company domains in Column A starting at Row 2 (e.g., stripe.com, linear.app, vercel.com).',
        ui.ButtonSet.OK
      );
      return;
    }

    const headers = [
      'Domain',
      'Company Name',
      'Best Email',
      'MX Grade',
      'Decision-Makers (peopleFound)',
      'Tech Stack',
      'LinkedIn URL',
      'Enrichment Score',
    ];
    ensureHeaderRow_(sheet, headers);

    const uniqueDomains = Array.from(new Set(rows.map((r) => r.normalized)));
    const batches = chunkArray_(uniqueDomains, APIFY_CONFIG.DOMAIN_BATCH_SIZE);
    const byDomain = {};

    batches.forEach((batch) => {
      const payload = {
        domains: batch,
        maxPagesPerDomain: 5,
        includePeople: true,
        verifyDnsEmail: true,
        detectTechStack: true,
        excludeRoleEmails: false,
        maxResults: batch.length,
        outputFormat: 'structured',
      };
      const items = callApifyActorSync_(APIFY_CONFIG.ACTORS.B2B_CONTACTS, payload, token);
      items.forEach((item) => {
        const key = normalizeDomain_(item.domain || item.websiteUrl || '');
        if (key) {
          byDomain[key] = item;
        }
      });
    });

    let matchedCount = 0;
    rows.forEach(({ rowIndex, normalized }) => {
      const rec = byDomain[normalized];
      if (!rec) {
        return;
      }
      matchedCount += 1;
      const peopleSummary = formatPeopleFound_(rec.peopleFound);
      const techStackText = joinList_(rec.techStack);
      const rowValues = [
        sanitizeCell_(rec.companyName || ''),
        sanitizeCell_(rec.bestEmail || ''),
        sanitizeCell_(rec.mxGrade || ''),
        sanitizeCell_(peopleSummary),
        sanitizeCell_(techStackText),
        sanitizeCell_(rec.linkedinUrl || ''),
        rec.enrichmentScore !== undefined && rec.enrichmentScore !== null ? rec.enrichmentScore : '',
      ];
      sheet.getRange(rowIndex, 2, 1, rowValues.length).setValues([rowValues]);
    });

    sheet.autoResizeColumns(1, headers.length);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      `Enriched ${matchedCount} of ${rows.length} domain rows.`,
      'Apify B2B Data',
      6
    );
  } catch (err) {
    ui.alert('Domain Enrichment Error', err.message || String(err), ui.ButtonSet.OK);
  }
}

/* ============================================================================
 * ACTION 2: Pull 12-ATS Open Roles & Workday Jobs
 * Actor: shashwatbindal~unified-ats-jobs-hiring-leads
 * Prompts for explicit ats:slug boards, company domains, or preset packs and
 * writes normalized rows into the "ATS_Jobs" tab.
 * ============================================================================ */
function pullAtsJobsToSheet() {
  const ui = SpreadsheetApp.getUi();
  try {
    const token = requireApifyToken_();
    const prompt = ui.prompt(
      'Pull 12-ATS Open Roles & Workday Jobs',
      'Enter comma-separated ATS boards (e.g., greenhouse:stripe, ashby:openai, workday:nvidia:wd5:NVIDIAExternalCareerSite), '
        + 'plain company domains (e.g., linear.app), or a preset pack (AI_STARTUPS, FINTECH, DEVTOOLS_SAAS, ENTERPRISE_TECH, CYBERSECURITY, CLOUD_DATA, HEALTH_BIOTECH, ECOMMERCE_CONSUMER). '
        + 'Leave blank to pull the AI_STARTUPS preset pack:',
      ui.ButtonSet.OK_CANCEL
    );

    if (prompt.getSelectedButton() !== ui.Button.OK) {
      return;
    }

    const rawInput = prompt.getResponseText().trim();
    const companyBoards = [];
    const domains = [];
    const presetPacks = [];

    if (!rawInput) {
      presetPacks.push('AI_STARTUPS');
    } else {
      rawInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((entry) => {
          const upper = entry.toUpperCase();
          if (APIFY_CONFIG.ATS_PRESET_PACKS.includes(upper)) {
            presetPacks.push(upper);
          } else if (entry.includes(':') || /^https?:\/\//i.test(entry)) {
            companyBoards.push(entry);
          } else {
            domains.push(entry);
          }
        });
    }

    const payload = {
      companyBoards,
      domains,
      presetPacks,
      descriptionFormat: 'none',
      outputFormat: 'structured',
      maxItemsPerCompany: 25,
      maxResults: 100,
    };

    const items = callApifyActorSync_(APIFY_CONFIG.ACTORS.ATS_JOBS, payload, token);

    const headers = [
      'Company Name',
      'Company Domain',
      'ATS Platform',
      'Job Title',
      'Department',
      'Seniority Level',
      'Location',
      'Workplace Type',
      'Min Salary (USD)',
      'Max Salary (USD)',
      'Salary Currency',
      'Hiring Surge Score',
      'Lead Signal Score',
      'B2B Hiring Signals',
      'Detected Tech Stack',
      'Posted Date',
      'Apply URL',
    ];

    const rows = items.map((job) => [
      sanitizeCell_(job.companyName || ''),
      sanitizeCell_(job.companyDomain || ''),
      sanitizeCell_(job.atsPlatform || ''),
      sanitizeCell_(job.jobTitle || ''),
      sanitizeCell_(job.department || ''),
      sanitizeCell_(job.seniorityLevel || ''),
      sanitizeCell_(job.location || ''),
      sanitizeCell_(job.workplaceType || ''),
      job.salaryMinUsd !== undefined && job.salaryMinUsd !== null ? job.salaryMinUsd : '',
      job.salaryMaxUsd !== undefined && job.salaryMaxUsd !== null ? job.salaryMaxUsd : '',
      sanitizeCell_(job.salaryCurrency || ''),
      job.hiringSurgeScore !== undefined && job.hiringSurgeScore !== null ? job.hiringSurgeScore : '',
      job.leadSignalScore !== undefined && job.leadSignalScore !== null ? job.leadSignalScore : '',
      sanitizeCell_(joinList_(job.b2bHiringSignals)),
      sanitizeCell_(joinList_(job.detectedTechStack)),
      sanitizeCell_(job.postedDate || ''),
      sanitizeCell_(job.applyUrl || job.jobUrl || ''),
    ]);

    writeTableToNamedTab_('ATS_Jobs', headers, rows);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      `Loaded ${rows.length} open roles into the "ATS_Jobs" tab.`,
      'Apify B2B Data',
      6
    );
  } catch (err) {
    ui.alert('ATS Jobs Pull Error', err.message || String(err), ui.ButtonSet.OK);
  }
}

/* ============================================================================
 * ACTION 3: Audit Shopify / WooCommerce Stores
 * Actor: shashwatbindal~shopify-store-catalog-intelligence
 * Reads store domains from Column A (Row 2+) of the active sheet and writes
 * verified storefront intelligence columns directly to Columns B..I.
 * ============================================================================ */
function auditEcommerceStoresFromActiveSheet() {
  const ui = SpreadsheetApp.getUi();
  try {
    const token = requireApifyToken_();
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const rows = readColumnADomains_(sheet);

    if (rows.length === 0) {
      ui.alert(
        'No Store Domains Found',
        'Add one or more storefront domains in Column A starting at Row 2 (e.g., allbirds.com, colourpop.com, chubbiesshorts.com).',
        ui.ButtonSet.OK
      );
      return;
    }

    const headers = [
      'Domain',
      'E-Commerce Platform',
      'Shopify Plus',
      'Shopify Theme',
      'App Count',
      'Detected Shopify Apps',
      'Contact Emails',
      'Sitemap Products',
      'E-Commerce Lead Score',
    ];
    ensureHeaderRow_(sheet, headers);

    const uniqueDomains = Array.from(new Set(rows.map((r) => r.normalized)));
    const batches = chunkArray_(uniqueDomains, APIFY_CONFIG.STORE_BATCH_SIZE);
    const byDomain = {};

    batches.forEach((batch) => {
      const payload = {
        domains: batch,
        mode: 'STORE_INTELLIGENCE',
        skipNonShopify: false,
        includeWooCommerce: true,
        inspectSampleProductPage: true,
        maxProductsPerStore: 100,
        detectShopifyApps: true,
        extractContacts: true,
        verifyEmailDns: true,
        maxResults: batch.length,
        outputFormat: 'structured',
      };
      const items = callApifyActorSync_(APIFY_CONFIG.ACTORS.ECOMMERCE_STORES, payload, token);
      items.forEach((item) => {
        const key = normalizeDomain_(item.domain || item.storeUrl || '');
        if (key) {
          byDomain[key] = item;
        }
      });
    });

    let matchedCount = 0;
    rows.forEach(({ rowIndex, normalized }) => {
      const rec = byDomain[normalized];
      if (!rec) {
        return;
      }
      matchedCount += 1;
      const rowValues = [
        sanitizeCell_(rec.ecommercePlatform || ''),
        rec.isShopifyPlus === true ? 'TRUE' : 'FALSE',
        sanitizeCell_(rec.shopifyThemeName || ''),
        rec.appCount !== undefined && rec.appCount !== null ? rec.appCount : '',
        sanitizeCell_(joinList_(rec.detectedShopifyApps)),
        sanitizeCell_(joinList_(rec.contactEmails)),
        rec.sitemapProductCount !== undefined && rec.sitemapProductCount !== null ? rec.sitemapProductCount : '',
        rec.ecommerceLeadScore !== undefined && rec.ecommerceLeadScore !== null ? rec.ecommerceLeadScore : '',
      ];
      sheet.getRange(rowIndex, 2, 1, rowValues.length).setValues([rowValues]);
    });

    sheet.autoResizeColumns(1, headers.length);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      `Audited ${matchedCount} of ${rows.length} storefront domains.`,
      'Apify B2B Data',
      6
    );
  } catch (err) {
    ui.alert('Store Audit Error', err.message || String(err), ui.ButtonSet.OK);
  }
}

/* ============================================================================
 * ACTION 4: Fetch Decoded Google News + Sentiment
 * Actor: shashwatbindal~google-news-rss-markdown-feed
 * Prompts for search queries and writes decoded publisher URLs, sentiment,
 * event tags, and tickers into the "Google_News" tab.
 * ============================================================================ */
function fetchGoogleNewsToSheet() {
  const ui = SpreadsheetApp.getUi();
  try {
    const token = requireApifyToken_();
    const prompt = ui.prompt(
      'Fetch Decoded Google News + Sentiment',
      'Enter comma-separated Google News search queries (e.g., AI funding, NVIDIA earnings, "Series B" site:techcrunch.com). '
        + 'Leave blank to use default queries ("AI funding", "NVIDIA earnings"):',
      ui.ButtonSet.OK_CANCEL
    );

    if (prompt.getSelectedButton() !== ui.Button.OK) {
      return;
    }

    const rawInput = prompt.getResponseText().trim();
    const queries = rawInput
      ? rawInput.split(',').map((q) => q.trim()).filter(Boolean)
      : ['AI funding', 'NVIDIA earnings'];

    const payload = {
      queries,
      timeRange: '7d',
      country: 'US',
      language: 'en',
      decodeArticleUrl: true,
      extractMarkdown: false,
      maxResults: 50,
      outputFormat: 'structured',
    };

    const items = callApifyActorSync_(APIFY_CONFIG.ACTORS.GOOGLE_NEWS, payload, token);

    const headers = [
      'Query / Topic',
      'Clean Headline',
      'Publisher Name',
      'Publisher Domain',
      'Published At (UTC)',
      'Breaking (<=6h)',
      'Sentiment Hint',
      'Sentiment Score',
      'Event Categories',
      'Detected Tickers',
      'Decoded Publisher URL',
    ];

    const rows = items.map((art) => [
      sanitizeCell_(art.queryOrTopic || ''),
      sanitizeCell_(art.cleanTitle || art.title || ''),
      sanitizeCell_(art.publisherName || ''),
      sanitizeCell_(art.publisherDomain || ''),
      sanitizeCell_(art.publishedAt || ''),
      art.isBreaking === true ? 'TRUE' : 'FALSE',
      sanitizeCell_(art.sentimentHint || ''),
      art.sentimentScore !== undefined && art.sentimentScore !== null ? art.sentimentScore : '',
      sanitizeCell_(joinList_(art.eventCategories)),
      sanitizeCell_(joinList_(art.detectedTickers)),
      sanitizeCell_(art.decodedArticleUrl || art.googleNewsUrl || ''),
    ]);

    writeTableToNamedTab_('Google_News', headers, rows);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      `Fetched ${rows.length} decoded news articles into "Google_News".`,
      'Apify B2B Data',
      6
    );
  } catch (err) {
    ui.alert('Google News Fetch Error', err.message || String(err), ui.ButtonSet.OK);
  }
}

/* ============================================================================
 * ACTION 5: Pull App Store / Play Store Churn Alerts
 * Actor: shashwatbindal~app-store-play-store-reviews
 * Prompts for an app name or explicit iOS/Android IDs and writes churn/bug
 * scored reviews (rating 1-3) into the "App_Churn_Alerts" tab.
 * ============================================================================ */
function pullAppStoreChurnAlertsToSheet() {
  const ui = SpreadsheetApp.getUi();
  try {
    const token = requireApifyToken_();
    const prompt = ui.prompt(
      'Pull App Store / Play Store Churn Alerts',
      'Enter an app name (e.g., Slack, Notion, Duolingo) OR comma-separated IDs (numeric Apple App ID like 618783545, Android package ID like com.Slack). '
        + 'Leave blank to pull live churn alerts for Slack:',
      ui.ButtonSet.OK_CANCEL
    );

    if (prompt.getSelectedButton() !== ui.Button.OK) {
      return;
    }

    const rawInput = prompt.getResponseText().trim();
    const iosAppIds = [];
    const androidPackageIds = [];
    let searchQuery = '';

    if (!rawInput) {
      iosAppIds.push('618783545');
      androidPackageIds.push('com.Slack');
    } else {
      const tokens = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
      const looksLikeExplicitIds = tokens.every(
        (t) => /^\d+$/.test(t) || /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(t) || /apps\.apple\.com|play\.google\.com/i.test(t)
      );

      if (looksLikeExplicitIds) {
        tokens.forEach((t) => {
          if (/^\d+$/.test(t) || /apps\.apple\.com/i.test(t)) {
            iosAppIds.push(t);
          } else {
            androidPackageIds.push(t);
          }
        });
      } else {
        searchQuery = rawInput;
      }
    }

    const platforms = [];
    if (searchQuery || iosAppIds.length > 0) platforms.push('ios');
    if (searchQuery || androidPackageIds.length > 0) platforms.push('android');

    const payload = {
      mode: 'reviews',
      platforms,
      countries: ['us'],
      iosAppIds,
      androidPackageIds,
      searchQuery,
      sortBy: 'mostrecent',
      minRating: 1,
      maxRating: 3,
      onlyIssuesOrChurn: true,
      maxResults: 50,
      outputFormat: 'structured',
    };

    const items = callApifyActorSync_(APIFY_CONFIG.ACTORS.APP_REVIEWS, payload, token);

    const headers = [
      'Platform',
      'App Name',
      'App ID',
      'Country',
      'Rating',
      'Sentiment',
      'Churn Risk Score',
      'Bug Report',
      'Competitor Mention',
      'Issue Categories',
      'Review Title',
      'Review Content',
      'App Version',
      'Dev Replied',
      'Actionable Summary',
      'Review Date (UTC)',
      'Review URL',
    ];

    const rows = items.map((rev) => [
      sanitizeCell_(rev.platform || ''),
      sanitizeCell_(rev.appName || ''),
      sanitizeCell_(rev.appId || ''),
      sanitizeCell_(rev.country || ''),
      rev.rating !== undefined && rev.rating !== null ? rev.rating : '',
      sanitizeCell_(rev.sentiment || ''),
      rev.churnRiskScore !== undefined && rev.churnRiskScore !== null ? rev.churnRiskScore : '',
      rev.isBugReport === true ? 'TRUE' : 'FALSE',
      rev.isCompetitorMention === true ? 'TRUE' : 'FALSE',
      sanitizeCell_(joinList_(rev.issueCategories)),
      sanitizeCell_(rev.title || ''),
      sanitizeCell_(rev.content || ''),
      sanitizeCell_(rev.appVersion || ''),
      rev.hasDeveloperReply === true ? 'TRUE' : 'FALSE',
      sanitizeCell_(rev.actionableSummary || ''),
      sanitizeCell_(rev.reviewDate || ''),
      sanitizeCell_(rev.reviewUrl || ''),
    ]);

    writeTableToNamedTab_('App_Churn_Alerts', headers, rows);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      `Loaded ${rows.length} churn/bug review alerts into "App_Churn_Alerts".`,
      'Apify B2B Data',
      6
    );
  } catch (err) {
    ui.alert('App Reviews Pull Error', err.message || String(err), ui.ButtonSet.OK);
  }
}

/* ============================================================================
 * INTERNAL HELPERS (HTTP Transport, Token Guard, Sheet Formatting)
 * ============================================================================ */

/**
 * Retrieves the Apify API token from UserProperties or throws a clear error.
 * @returns {string}
 */
function requireApifyToken_() {
  const token = PropertiesService.getUserProperties().getProperty(APIFY_CONFIG.TOKEN_PROPERTY_KEY);
  if (!token || !token.trim()) {
    throw new Error(
      'Apify API token is not set. Open the menu: Apify B2B Data -> Set / Update Apify API Token.'
    );
  }
  return token.trim();
}

/**
 * Invokes an Apify Actor synchronously and returns the parsed dataset items array.
 *
 * @param {string} actorSlug - Format "username~actor-name"
 * @param {Object} inputPayload - Verified Actor input JSON payload
 * @param {string} token - Apify API Bearer token
 * @returns {Array<Object>}
 */
function callApifyActorSync_(actorSlug, inputPayload, token) {
  const url = `${APIFY_CONFIG.BASE_URL}/acts/${actorSlug}/run-sync-get-dataset-items`
    + `?timeout=${APIFY_CONFIG.DEFAULT_TIMEOUT_SEC}`
    + `&memory=${APIFY_CONFIG.DEFAULT_MEMORY_MB}`
    + '&format=json&clean=true';

  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    payload: JSON.stringify(inputPayload),
    muteHttpExceptions: true,
  };

  let response;
  try {
    response = UrlFetchApp.fetch(url, options);
  } catch (networkErr) {
    throw new Error(`Network or timeout error calling ${actorSlug}: ${networkErr.message || networkErr}`);
  }

  const statusCode = response.getResponseCode();
  const bodyText = response.getContentText() || '';

  if (statusCode === 401 || statusCode === 403) {
    throw new Error(
      `Apify authentication failed (HTTP ${statusCode}). Verify your token via Apify B2B Data -> Set / Update Apify API Token.`
    );
  }
  if (statusCode === 402) {
    throw new Error(
      'Apify monthly usage limit or credit balance reached (HTTP 402). Check billing at console.apify.com.'
    );
  }
  if (statusCode === 408 || statusCode === 504) {
    throw new Error(
      `Actor run timed out (HTTP ${statusCode}). Reduce batch size or maxResults and retry.`
    );
  }
  if (statusCode === 429) {
    throw new Error('Apify API rate limit hit (HTTP 429). Wait 30 seconds and retry.');
  }
  if (statusCode < 200 || statusCode >= 300) {
    let detail = bodyText.slice(0, 300);
    try {
      const parsedErr = JSON.parse(bodyText);
      if (parsedErr && parsedErr.error && parsedErr.error.message) {
        detail = parsedErr.error.message;
      }
    } catch (_) {
      // Keep raw truncated text
    }
    throw new Error(`Apify API error (HTTP ${statusCode}) on ${actorSlug}: ${detail}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(bodyText);
  } catch (parseErr) {
    throw new Error(`Failed to parse JSON response from ${actorSlug}: ${parseErr.message}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`Unexpected response format from ${actorSlug}: expected JSON array of dataset items.`);
  }
  return parsed;
}

/**
 * Reads non-empty domain values from Column A starting at Row 2.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @returns {Array<{rowIndex: number, raw: string, normalized: string}>}
 */
function readColumnADomains_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const results = [];
  values.forEach((row, idx) => {
    const raw = String(row[0] || '').trim();
    if (!raw) return;
    const normalized = normalizeDomain_(raw);
    if (normalized) {
      results.push({ rowIndex: idx + 2, raw, normalized });
    }
  });
  return results;
}

/**
 * Normalizes a URL or domain string to lowercase bare hostname.
 * @param {string} value
 * @returns {string}
 */
function normalizeDomain_(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .trim();
}

/**
 * Formats Actor #9 peopleFound objects into a concise single-cell summary.
 * @param {Array<{name?: string, title?: string, linkedinUrl?: string, email?: string}>} people
 * @returns {string}
 */
function formatPeopleFound_(people) {
  if (!Array.isArray(people) || people.length === 0) {
    return '';
  }
  return people
    .slice(0, 5)
    .map((p) => {
      const name = (p && p.name ? String(p.name).trim() : '') || 'Unknown';
      const title = p && p.title ? ` (${String(p.title).trim()})` : '';
      const email = p && p.email ? ` <${String(p.email).trim()}>` : '';
      return `${name}${title}${email}`;
    })
    .join('; ');
}

/**
 * Writes headers cleanly to Row 1 of an existing sheet with bold styling.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {Array<string>} headers
 */
function ensureHeaderRow_(sheet, headers) {
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setFontWeight('bold')
    .setBackground('#1F2937')
    .setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
}

/**
 * Creates or replaces a named output tab and writes headers + rows in one batch call.
 * @param {string} tabName
 * @param {Array<string>} headers
 * @param {Array<Array<*>>} rows
 */
function writeTableToNamedTab_(tabName, headers, rows) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  } else {
    sheet.clearContents();
  }

  ensureHeaderRow_(sheet, headers);

  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
  sheet.autoResizeColumns(1, headers.length);
  ss.setActiveSheet(sheet);
}

/**
 * Joins an array of strings into a comma-separated cell value.
 * @param {*} list
 * @returns {string}
 */
function joinList_(list) {
  if (!Array.isArray(list) || list.length === 0) {
    return '';
  }
  return list.filter((x) => x !== null && x !== undefined && String(x).trim() !== '').join(', ');
}

/**
 * Prevents spreadsheet formula injection on external scraped strings.
 * @param {*} value
 * @returns {string}
 */
function sanitizeCell_(value) {
  const str = String(value === null || value === undefined ? '' : value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Splits an array into fixed-size chunks for safe synchronous API batching.
 * @param {Array<*>} arr
 * @param {number} size
 * @returns {Array<Array<*>>}
 */
function chunkArray_(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}
