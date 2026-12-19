#!/usr/bin/env node
/**
 * SignalVault B2B Data MCP Server (Zero-Dependency Node.js 22+ Stdio Server)
 * Implements Model Context Protocol (JSON-RPC 2.0, protocolVersion 2024-11-05)
 * wrapping 6 live zero-proxy Apify Actors under `shashwatbindal`.
 *
 * Authentication:
 *   Set `APIFY_TOKEN` in your MCP client env configuration.
 *   Get a personal API token at https://console.apify.com/account/integrations
 */

import { realpathSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export const PROTOCOL_VERSION = '2024-11-05';
export const SERVER_INFO = Object.freeze({
  name: 'signalvault-b2b-mcp',
  version: '1.1.0',
});

export const APIFY_API_BASE = 'https://api.apify.com/v2';
export const APIFY_INTEGRATIONS_URL = 'https://console.apify.com/account/integrations';
export const APIFY_BILLING_URL = 'https://console.apify.com/billing';
export const DEFAULT_FETCH_TIMEOUT_MS = 60_000;
export const MIN_MAX_RESULTS = 1;
export const MAX_MAX_RESULTS = 500;
export const MAX_ARRAY_ITEMS = 200;
export const MAX_STRING_LENGTH = 500;

const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strip ASCII control characters, trim whitespace, and enforce a safe length cap.
 */
export function sanitizeString(value, maxLen = MAX_STRING_LENGTH) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(CONTROL_CHAR_REGEX, '').trim().slice(0, maxLen);
}

/**
 * Sanitize an array of strings, removing empty entries and capping array size.
 */
export function sanitizeStringArray(value, { maxItems = MAX_ARRAY_ITEMS, maxLen = MAX_STRING_LENGTH, allowed = null } = {}) {
  if (!Array.isArray(value)) {
    return [];
  }
  const out = [];
  for (const item of value) {
    if (out.length >= maxItems) {
      break;
    }
    const clean = sanitizeString(item, maxLen);
    if (!clean) {
      continue;
    }
    if (allowed && !allowed.has(clean)) {
      continue;
    }
    out.push(clean);
  }
  return out;
}

/**
 * Clamp maxResults strictly into integer range [1, 500].
 */
export function clampMaxResults(value, fallback = 25) {
  const safeFallback = Math.min(MAX_MAX_RESULTS, Math.max(MIN_MAX_RESULTS, Math.trunc(fallback)));
  if (value === undefined || value === null || value === '') {
    return safeFallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return safeFallback;
  }
  const intVal = Math.trunc(num);
  if (intVal < MIN_MAX_RESULTS) {
    return MIN_MAX_RESULTS;
  }
  if (intVal > MAX_MAX_RESULTS) {
    return MAX_MAX_RESULTS;
  }
  return intVal;
}

/**
 * Clamp an integer parameter into [min, max] with a safe fallback.
 */
export function clampInt(value, min, max, fallback) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  const intVal = Math.trunc(num);
  return Math.min(max, Math.max(min, intVal));
}

function toBoolean(value, fallback) {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeOutputFormat(value) {
  const clean = sanitizeString(value, 32);
  if (clean === 'structured' || clean === 'llm_markdown' || clean === 'raw') {
    return clean;
  }
  return 'llm_markdown';
}

const VALID_SEC_FORMS = new Set(['D', 'C']);
const VALID_ATS_PACKS = new Set([
  'TECH_AND_AI',
  'ALL_CURATED',
  'AI_STARTUPS',
  'FINTECH',
  'DEVTOOLS_SAAS',
  'ENTERPRISE_TECH',
  'CYBERSECURITY',
  'CLOUD_DATA',
  'HEALTH_BIOTECH',
  'ECOMMERCE_CONSUMER',
]);
const VALID_SHOPIFY_DISCOVERY_NICHES = new Set([
  'all',
  'beauty_skincare',
  'apparel_fashion',
  'food_beverage',
  'supplements_wellness',
  'home_kitchen',
  'fitness_outdoor',
  'pets',
  'tech_accessories',
  'jewelry_watches',
]);
const VALID_SHOPIFY_DISCOVERY_COUNTRIES = new Set(['US', 'UK', 'CA', 'AU', 'EU']);
const VALID_SHOPIFY_NICHES = new Set([
  'APPAREL_FITNESS',
  'BEAUTY_COSMETICS',
  'FOOD_BEVERAGE',
  'HOME_LIFESTYLE',
  'TECH_ACCESSORIES',
  'JEWELRY_WATCHES',
  'PETS_OUTDOORS',
]);
const VALID_SHOPIFY_MODES = new Set(['STORE_INTELLIGENCE', 'PRODUCT_CATALOG']);
const VALID_APP_MODES = new Set(['reviews', 'app_details', 'search_aso', 'top_charts', 'developer_portfolio']);
const VALID_APP_PLATFORMS = new Set(['ios', 'android']);
const VALID_NEWS_TOPICS = new Set([
  'TOP_HEADLINES',
  'BUSINESS',
  'TECHNOLOGY',
  'WORLD',
  'NATION',
  'SCIENCE',
  'HEALTH',
  'SPORTS',
  'ENTERTAINMENT',
]);
const VALID_NEWS_TIME_RANGES = new Set(['any', '1h', '24h', '7d', '30d']);

/**
 * Tool registry using null-prototype object + own-property checks to eliminate prototype pollution.
 */
export const TOOL_REGISTRY = Object.create(null);

TOOL_REGISTRY.find_funded_us_startups = {
  actorId: 'shashwatbindal~sec-startup-funding-leads',
  definition: {
    name: 'find_funded_us_startups',
    description:
      'Find fresh SEC Form D and Form C funded operating US startups ($1.95/1K records, $0 start fee). Automatically drops pooled funds, SPVs, and amendments before billing.',
    inputSchema: {
      type: 'object',
      properties: {
        daysBack: {
          type: 'integer',
          minimum: 1,
          maximum: 90,
          default: 7,
          description: 'Number of days back to search SEC EDGAR Form D and Form C filings (1 to 90).',
        },
        forms: {
          type: 'array',
          items: { type: 'string', enum: ['D', 'C'] },
          default: ['D', 'C'],
          description: 'SEC filing forms to include.',
        },
        minAmountRaisedUsd: {
          type: 'integer',
          minimum: 0,
          default: 500000,
          description: 'Minimum capital raised in USD.',
        },
        excludePooledFunds: {
          type: 'boolean',
          default: true,
          description: 'Exclude hedge funds, VC funds, and SPVs to return operating startups only.',
        },
        excludeRealEstate: {
          type: 'boolean',
          default: true,
          description: 'Exclude real estate investment syndications.',
        },
        states: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional US two-letter state codes (for example, ["CA", "NY", "TX"]).',
        },
        industries: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional industry keywords (for example, ["Technology", "Biotechnology"]).',
        },
        outputFormat: {
          type: 'string',
          enum: ['llm_markdown', 'structured'],
          default: 'llm_markdown',
          description: 'Return llm_markdown for compact LLM context or structured JSON.',
        },
        maxResults: {
          type: 'integer',
          minimum: MIN_MAX_RESULTS,
          maximum: MAX_MAX_RESULTS,
          default: 25,
          description: 'Maximum startup filings to return (bounded 1 to 500).',
        },
      },
      additionalProperties: false,
    },
  },
  buildPayload(args) {
    const forms = sanitizeStringArray(args.forms, { allowed: VALID_SEC_FORMS });
    const payload = {
      forms: forms.length > 0 ? forms : ['D', 'C'],
      daysBack: clampInt(args.daysBack, 1, 90, 7),
      minAmountRaisedUsd: clampInt(args.minAmountRaisedUsd, 0, 10_000_000_000, 500000),
      excludePooledFunds: toBoolean(args.excludePooledFunds, true),
      excludeRealEstate: toBoolean(args.excludeRealEstate, true),
      outputFormat: normalizeOutputFormat(args.outputFormat),
      maxResults: clampMaxResults(args.maxResults, 25),
    };
    const states = sanitizeStringArray(args.states, { maxItems: 50, maxLen: 8 });
    if (states.length > 0) {
      payload.states = states;
    }
    const industries = sanitizeStringArray(args.industries, { maxItems: 50, maxLen: 80 });
    if (industries.length > 0) {
      payload.industries = industries;
    }
    return payload;
  },
};

TOOL_REGISTRY.verify_b2b_emails = {
  actorId: 'shashwatbindal~b2b-website-contact-email-verifier',
  definition: {
    name: 'verify_b2b_emails',
    description:
      'Extract and verify live MX/SMTP decision-maker emails, founder profiles, tech stacks, and SPF/DMARC grades from B2B websites ($0.75/1K domains, $0 charge on empty or unreachable domains).',
    inputSchema: {
      type: 'object',
      properties: {
        domains: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'B2B company domains or website URLs to enrich (for example, ["stripe.com", "linear.app"]).',
        },
        maxPagesPerDomain: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 5,
          description: 'Maximum same-domain pages to inspect per company (1 to 10).',
        },
        includePeople: {
          type: 'boolean',
          default: true,
          description: 'Extract founders, executives, and team members from /team, /about, and JSON-LD.',
        },
        verifyDnsEmail: {
          type: 'boolean',
          default: true,
          description: 'Run live DNS MX, SPF, and DMARC verification.',
        },
        detectTechStack: {
          type: 'boolean',
          default: true,
          description: 'Fingerprint 65+ B2B SaaS tools from headers and HTML.',
        },
        excludeRoleEmails: {
          type: 'boolean',
          default: false,
          description: 'Exclude generic role addresses such as info@ or support@.',
        },
        outputFormat: {
          type: 'string',
          enum: ['llm_markdown', 'structured'],
          default: 'llm_markdown',
          description: 'Return llm_markdown for compact LLM context or structured JSON.',
        },
        maxResults: {
          type: 'integer',
          minimum: MIN_MAX_RESULTS,
          maximum: MAX_MAX_RESULTS,
          default: 25,
          description: 'Maximum enriched domains to return (bounded 1 to 500).',
        },
      },
      required: ['domains'],
      additionalProperties: false,
    },
  },
  buildPayload(args) {
    const domains = sanitizeStringArray(args.domains, { maxItems: MAX_ARRAY_ITEMS, maxLen: 255 });
    if (domains.length === 0) {
      throw new Error('Argument "domains" must be a non-empty array of domain strings (for example, ["stripe.com"]).');
    }
    return {
      domains,
      maxPagesPerDomain: clampInt(args.maxPagesPerDomain, 1, 10, 5),
      includePeople: toBoolean(args.includePeople, true),
      verifyDnsEmail: toBoolean(args.verifyDnsEmail, true),
      detectTechStack: toBoolean(args.detectTechStack, true),
      excludeRoleEmails: toBoolean(args.excludeRoleEmails, false),
      outputFormat: normalizeOutputFormat(args.outputFormat),
      maxResults: clampMaxResults(args.maxResults, Math.min(domains.length, 25)),
    };
  },
};

TOOL_REGISTRY.search_ats_jobs = {
  actorId: 'shashwatbindal~unified-ats-jobs-hiring-leads',
  definition: {
    name: 'search_ats_jobs',
    description:
      'Zero-URL keyword job search and 12-platform ATS scraper across 151 live-verified Greenhouse, Ashby, Lever, Workday, SmartRecruiters, Workable, Teamtailor, Recruitee, BreezyHR, Pinpoint, Personio, and Rippling boards ($0.95/1K jobs, $0 board check fee).',
    inputSchema: {
      type: 'object',
      properties: {
        searchKeyword: {
          type: 'string',
          description:
            'Zero-URL job title search keyword (for example, "Engineer", "Sales", "Account Executive", or comma-separated "Engineer, Developer"). Leave empty to return all roles.',
        },
        titleKeywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of job title keywords (case-insensitive OR match, combined with searchKeyword).',
        },
        presetPacks: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'TECH_AND_AI',
              'ALL_CURATED',
              'AI_STARTUPS',
              'FINTECH',
              'DEVTOOLS_SAAS',
              'ENTERPRISE_TECH',
              'CYBERSECURITY',
              'CLOUD_DATA',
              'HEALTH_BIOTECH',
              'ECOMMERCE_CONSUMER',
            ],
          },
          description:
            'Curated verified company packs (defaults to ["TECH_AND_AI"] with 85 boards; use ["ALL_CURATED"] for all 151 boards across 12 ATS platforms) when explicit companyBoards and domains are omitted.',
        },
        companyBoards: {
          type: 'array',
          items: { type: 'string' },
          description: 'Explicit ATS boards (for example, ["greenhouse:stripe", "ashby:openai", "lever:palantir"]).',
        },
        domains: {
          type: 'array',
          items: { type: 'string' },
          description: 'Company domains for automatic ATS board resolution.',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Full-text role or tech stack filter keywords (for example, ["Kubernetes", "LLM"]).',
        },
        locations: {
          type: 'array',
          items: { type: 'string' },
          description: 'Location filter terms (for example, ["San Francisco", "Remote"]).',
        },
        remoteOnly: {
          type: 'boolean',
          default: false,
          description: 'Return remote-eligible roles only.',
        },
        minSalaryUsd: {
          type: 'integer',
          minimum: 0,
          maximum: 2000000,
          default: 0,
          description: 'Minimum disclosed annual salary in USD.',
        },
        postedWithinDays: {
          type: 'integer',
          minimum: 0,
          maximum: 365,
          default: 0,
          description: 'Only include roles posted within the last N days (0 = any date, up to 365).',
        },
        maxItemsPerCompany: {
          type: 'integer',
          minimum: 0,
          maximum: 500,
          default: 0,
          description: 'Cap how many matching jobs any single company board can contribute (0 = unlimited).',
        },
        outputFormat: {
          type: 'string',
          enum: ['llm_markdown', 'structured'],
          default: 'llm_markdown',
          description: 'Return llm_markdown for compact LLM context or structured JSON.',
        },
        maxResults: {
          type: 'integer',
          minimum: MIN_MAX_RESULTS,
          maximum: MAX_MAX_RESULTS,
          default: 25,
          description: 'Maximum job postings to return (bounded 1 to 500).',
        },
      },
      additionalProperties: false,
    },
  },
  buildPayload(args) {
    const searchKeyword = sanitizeString(args.searchKeyword, 200);
    const titleKeywords = sanitizeStringArray(args.titleKeywords, { maxItems: 30, maxLen: 100 });
    const companyBoards = sanitizeStringArray(args.companyBoards, { maxItems: 100, maxLen: 180 });
    const presetPacks = sanitizeStringArray(args.presetPacks, { allowed: VALID_ATS_PACKS });
    const domains = sanitizeStringArray(args.domains, { maxItems: 100, maxLen: 255 });
    const keywords = sanitizeStringArray(args.keywords, { maxItems: 50, maxLen: 100 });
    const locations = sanitizeStringArray(args.locations, { maxItems: 50, maxLen: 100 });

    const payload = {
      searchKeyword,
      titleKeywords,
      companyBoards,
      presetPacks:
        companyBoards.length === 0 && domains.length === 0 && presetPacks.length === 0
          ? ['TECH_AND_AI']
          : presetPacks,
      domains,
      keywords,
      locations,
      remoteOnly: toBoolean(args.remoteOnly, false),
      minSalaryUsd: clampInt(args.minSalaryUsd, 0, 2_000_000, 0),
      postedWithinDays: clampInt(args.postedWithinDays, 0, 365, 0),
      maxItemsPerCompany: clampInt(args.maxItemsPerCompany, 0, 500, 0),
      outputFormat: normalizeOutputFormat(args.outputFormat),
      maxResults: clampMaxResults(args.maxResults, 25),
    };
    return payload;
  },
};

TOOL_REGISTRY.audit_shopify_stores = {
  actorId: 'shashwatbindal~shopify-store-catalog-intelligence',
  definition: {
    name: 'audit_shopify_stores',
    description:
      'Zero-URL Shopify store niche discovery across 344 verified DTC brands plus live Shopify, Shopify Plus, and WooCommerce tech stack (135+ apps), tracking pixels, catalog pricing, and MX-verified emails ($1.20/1K stores, $0 charge on non-matches).',
    inputSchema: {
      type: 'object',
      properties: {
        discoveryNiche: {
          type: 'string',
          enum: [
            'all',
            'beauty_skincare',
            'apparel_fashion',
            'food_beverage',
            'supplements_wellness',
            'home_kitchen',
            'fitness_outdoor',
            'pets',
            'tech_accessories',
            'jewelry_watches',
          ],
          description:
            'Zero-URL niche discovery across 344 live-verified Shopify brands (used automatically when domains are omitted; pass "all" for cross-vertical coverage).',
        },
        discoveryCountry: {
          type: 'string',
          enum: ['US', 'UK', 'CA', 'AU', 'EU'],
          description:
            'Optional headquarters country/region filter for Zero-URL Shopify discovery (US, UK, CA, AU, or EU).',
        },
        domains: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional explicit e-commerce store domains to audit (for example, ["allbirds.com", "colourpop.com"]). Leave empty to use discoveryNiche.',
        },
        presetNiches: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'APPAREL_FITNESS',
              'BEAUTY_COSMETICS',
              'FOOD_BEVERAGE',
              'HOME_LIFESTYLE',
              'TECH_ACCESSORIES',
              'JEWELRY_WATCHES',
              'PETS_OUTDOORS',
            ],
          },
          description: 'Optional legacy multi-select DTC niche packs to audit when domains are omitted.',
        },
        mode: {
          type: 'string',
          enum: ['STORE_INTELLIGENCE', 'PRODUCT_CATALOG'],
          default: 'STORE_INTELLIGENCE',
          description: 'Return 1 row per store or 1 row per product SKU.',
        },
        requireApps: {
          type: 'array',
          items: { type: 'string' },
          description: 'Keep only stores using these apps (for example, ["Klaviyo"]).',
        },
        excludeApps: {
          type: 'array',
          items: { type: 'string' },
          description: 'Exclude stores using these apps (for example, ["Gorgias"]).',
        },
        shopifyPlusOnly: {
          type: 'boolean',
          default: false,
          description: 'Restrict results to Shopify Plus stores.',
        },
        onlyWithEmail: {
          type: 'boolean',
          default: false,
          description: 'Restrict results to stores with a discovered contact email.',
        },
        detectShopifyApps: {
          type: 'boolean',
          default: true,
          description: 'Fingerprint 135+ Shopify apps and tracking pixels.',
        },
        extractContacts: {
          type: 'boolean',
          default: true,
          description: 'Extract store contact emails and social profiles.',
        },
        outputFormat: {
          type: 'string',
          enum: ['llm_markdown', 'structured'],
          default: 'llm_markdown',
          description: 'Return llm_markdown for compact LLM context or structured JSON.',
        },
        maxResults: {
          type: 'integer',
          minimum: MIN_MAX_RESULTS,
          maximum: MAX_MAX_RESULTS,
          default: 20,
          description: 'Maximum stores or SKUs to return (bounded 1 to 500).',
        },
      },
      additionalProperties: false,
    },
  },
  buildPayload(args) {
    const domains = sanitizeStringArray(args.domains, { maxItems: 100, maxLen: 255 });
    const presetNiches = sanitizeStringArray(args.presetNiches, { allowed: VALID_SHOPIFY_NICHES });
    const nicheClean = sanitizeString(args.discoveryNiche, 40).toLowerCase();
    let discoveryNiche = VALID_SHOPIFY_DISCOVERY_NICHES.has(nicheClean) ? nicheClean : '';
    const countryClean = sanitizeString(args.discoveryCountry, 8).toUpperCase();
    const discoveryCountry = VALID_SHOPIFY_DISCOVERY_COUNTRIES.has(countryClean) ? countryClean : '';
    const modeClean = sanitizeString(args.mode, 32);
    const mode = VALID_SHOPIFY_MODES.has(modeClean) ? modeClean : 'STORE_INTELLIGENCE';
    const requireApps = sanitizeStringArray(args.requireApps, { maxItems: 30, maxLen: 80 });
    const excludeApps = sanitizeStringArray(args.excludeApps, { maxItems: 30, maxLen: 80 });

    if (domains.length === 0 && presetNiches.length === 0 && !discoveryNiche && !discoveryCountry) {
      discoveryNiche = 'all';
    }

    return {
      domains,
      discoveryNiche,
      discoveryCountry,
      presetNiches,
      mode,
      skipNonShopify: true,
      includeWooCommerce: true,
      inspectSampleProductPage: true,
      detectShopifyApps: toBoolean(args.detectShopifyApps, true),
      extractContacts: toBoolean(args.extractContacts, true),
      verifyEmailDns: true,
      requireApps,
      excludeApps,
      shopifyPlusOnly: toBoolean(args.shopifyPlusOnly, false),
      onlyWithEmail: toBoolean(args.onlyWithEmail, false),
      outputFormat: normalizeOutputFormat(args.outputFormat),
      maxResults: clampMaxResults(args.maxResults, 20),
    };
  },
};

TOOL_REGISTRY.scrape_app_store_reviews = {
  actorId: 'shashwatbindal~app-store-play-store-reviews',
  definition: {
    name: 'scrape_app_store_reviews',
    description:
      'Scrape iOS App Store and Android Google Play reviews with churn risk scores, bug reports, and sentiment signals ($0.09/1K reviews, $0 start fee).',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['reviews', 'app_details', 'search_aso', 'top_charts', 'developer_portfolio'],
          default: 'reviews',
          description: 'Intelligence extraction mode.',
        },
        platforms: {
          type: 'array',
          items: { type: 'string', enum: ['ios', 'android'] },
          default: ['ios', 'android'],
          description: 'Target mobile app stores.',
        },
        iosAppIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Numeric Apple App Store IDs or apps.apple.com URLs (for example, ["618783545"]).',
        },
        androidPackageIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Google Play package IDs (for example, ["com.Slack"]).',
        },
        searchQuery: {
          type: 'string',
          description: 'App name auto-resolve query when explicit IDs are omitted.',
        },
        countries: {
          type: 'array',
          items: { type: 'string' },
          default: ['us'],
          description: 'Two-letter ISO country codes (for example, ["us", "gb"]).',
        },
        minRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 1,
          description: 'Minimum star rating filter (1 to 5).',
        },
        maxRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 5,
          description: 'Maximum star rating filter (1 to 5).',
        },
        onlyIssuesOrChurn: {
          type: 'boolean',
          default: false,
          description: 'Keep only reviews mentioning crashes, bugs, billing issues, or churn intent.',
        },
        outputFormat: {
          type: 'string',
          enum: ['llm_markdown', 'structured'],
          default: 'llm_markdown',
          description: 'Return llm_markdown for compact LLM context or structured JSON.',
        },
        maxResults: {
          type: 'integer',
          minimum: MIN_MAX_RESULTS,
          maximum: MAX_MAX_RESULTS,
          default: 25,
          description: 'Maximum reviews or app records to return (bounded 1 to 500).',
        },
      },
      additionalProperties: false,
    },
  },
  buildPayload(args) {
    const modeClean = sanitizeString(args.mode, 32);
    const mode = VALID_APP_MODES.has(modeClean) ? modeClean : 'reviews';
    const platforms = sanitizeStringArray(args.platforms, { allowed: VALID_APP_PLATFORMS });
    const iosAppIds = sanitizeStringArray(args.iosAppIds, { maxItems: 50, maxLen: 200 });
    const androidPackageIds = sanitizeStringArray(args.androidPackageIds, { maxItems: 50, maxLen: 200 });
    const searchQuery = sanitizeString(args.searchQuery, 160);
    const countries = sanitizeStringArray(args.countries, { maxItems: 20, maxLen: 8 });

    if (mode === 'reviews' && iosAppIds.length === 0 && androidPackageIds.length === 0 && !searchQuery) {
      throw new Error(
        'Provide at least one of "iosAppIds", "androidPackageIds", or "searchQuery" when mode is "reviews".',
      );
    }

    const minRating = clampInt(args.minRating, 1, 5, 1);
    const maxRating = clampInt(args.maxRating, minRating, 5, 5);

    const payload = {
      mode,
      platforms: platforms.length > 0 ? platforms : ['ios', 'android'],
      countries: countries.length > 0 ? countries : ['us'],
      iosAppIds,
      androidPackageIds,
      minRating,
      maxRating,
      onlyIssuesOrChurn: toBoolean(args.onlyIssuesOrChurn, false),
      outputFormat: normalizeOutputFormat(args.outputFormat),
      maxResults: clampMaxResults(args.maxResults, 25),
    };
    if (searchQuery) {
      payload.searchQuery = searchQuery;
    }
    return payload;
  },
};

TOOL_REGISTRY.fetch_google_news_markdown = {
  actorId: 'shashwatbindal~google-news-rss-markdown-feed',
  definition: {
    name: 'fetch_google_news_markdown',
    description:
      'Fetch live Google News articles with decoded canonical publisher URLs and clean AI-ready Markdown ($0.49/1K articles, $0 start fee).',
    inputSchema: {
      type: 'object',
      properties: {
        queries: {
          type: 'array',
          items: { type: 'string' },
          description: 'News search queries (for example, ["AI startup funding", "NVIDIA earnings"]).',
        },
        topics: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'TOP_HEADLINES',
              'BUSINESS',
              'TECHNOLOGY',
              'WORLD',
              'NATION',
              'SCIENCE',
              'HEALTH',
              'SPORTS',
              'ENTERTAINMENT',
            ],
          },
          description: 'Optional Google News category topics.',
        },
        timeRange: {
          type: 'string',
          enum: ['any', '1h', '24h', '7d', '30d'],
          default: '7d',
          description: 'Recency window for news articles.',
        },
        country: {
          type: 'string',
          default: 'US',
          description: 'Two-letter ISO country code (for example, "US", "GB").',
        },
        language: {
          type: 'string',
          default: 'en',
          description: 'Two-letter ISO language code (for example, "en").',
        },
        decodeArticleUrl: {
          type: 'boolean',
          default: true,
          description: 'Decode Google News redirect links into canonical publisher URLs at zero extra cost.',
        },
        extractMarkdown: {
          type: 'boolean',
          default: true,
          description: 'Extract clean AI-ready Markdown text for each article.',
        },
        chunkMarkdownForRag: {
          type: 'boolean',
          default: false,
          description: 'Split extracted Markdown into pre-sized RAG chunks.',
        },
        outputFormat: {
          type: 'string',
          enum: ['llm_markdown', 'structured'],
          default: 'llm_markdown',
          description: 'Return llm_markdown for compact LLM context or structured JSON.',
        },
        maxResults: {
          type: 'integer',
          minimum: MIN_MAX_RESULTS,
          maximum: MAX_MAX_RESULTS,
          default: 20,
          description: 'Maximum news articles to return (bounded 1 to 500).',
        },
      },
      additionalProperties: false,
    },
  },
  buildPayload(args) {
    const queries = sanitizeStringArray(args.queries, { maxItems: 30, maxLen: 180 });
    const topics = sanitizeStringArray(args.topics, { allowed: VALID_NEWS_TOPICS });
    const timeRangeClean = sanitizeString(args.timeRange, 16);
    const timeRange = VALID_NEWS_TIME_RANGES.has(timeRangeClean) ? timeRangeClean : '7d';
    const country = sanitizeString(args.country, 8).toUpperCase() || 'US';
    const language = sanitizeString(args.language, 8).toLowerCase() || 'en';

    return {
      queries: queries.length === 0 && topics.length === 0 ? ['AI startup funding'] : queries,
      topics,
      timeRange,
      country,
      language,
      decodeArticleUrl: toBoolean(args.decodeArticleUrl, true),
      extractMarkdown: toBoolean(args.extractMarkdown, true),
      chunkMarkdownForRag: toBoolean(args.chunkMarkdownForRag, false),
      outputFormat: normalizeOutputFormat(args.outputFormat),
      maxResults: clampMaxResults(args.maxResults, 20),
    };
  },
};

export const TOOL_DEFINITIONS = Object.keys(TOOL_REGISTRY).map((name) => TOOL_REGISTRY[name].definition);

/**
 * Scrub any accidental secret token occurrences from text before emitting an error.
 */
function scrubToken(text, token) {
  if (!text || typeof text !== 'string') {
    return '';
  }
  let safe = text.replace(CONTROL_CHAR_REGEX, ' ').trim();
  if (token && token.length >= 6) {
    safe = safe.split(token).join('[REDACTED_TOKEN]');
  }
  return safe.slice(0, 400);
}

/**
 * Read Apify API token from process env or custom env map.
 */
export function resolveApifyToken(env = process.env) {
  const raw = (env && (env.APIFY_TOKEN || env.APIFY_API_TOKEN)) || '';
  return sanitizeString(String(raw), 256);
}

/**
 * Call an Apify Actor synchronously and return dataset items.
 */
export async function callApifyActor(actorId, payload, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_FETCH_TIMEOUT_MS;
  const token = options.token !== undefined ? sanitizeString(String(options.token), 256) : resolveApifyToken(options.env);
  const apiBase = options.apiBase || APIFY_API_BASE;

  if (!token) {
    return {
      ok: false,
      errorMessage:
        'Missing APIFY_TOKEN environment variable. Set APIFY_TOKEN in your MCP client config ' +
        `(create a free token at ${APIFY_INTEGRATIONS_URL}) and restart the MCP server.`,
    };
  }

  const actorTimeoutSec = Math.max(5, Math.min(55, Math.floor(timeoutMs / 1000)));
  const url = `${apiBase}/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?clean=true&format=json&memory=256&timeout=${actorTimeoutSec}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': `${SERVER_INFO.name}/${SERVER_INFO.version}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = '';
      try {
        detail = scrubToken(await response.text(), token);
      } catch {
        detail = '';
      }

      if (response.status === 401 || response.status === 403) {
        return {
          ok: false,
          status: response.status,
          errorMessage:
            `Apify authentication failed (HTTP ${response.status}). Verify that APIFY_TOKEN is valid and active at ${APIFY_INTEGRATIONS_URL}.`,
        };
      }
      if (response.status === 402) {
        return {
          ok: false,
          status: 402,
          errorMessage:
            `Apify usage limit or credit balance reached (HTTP 402). Check your Apify credits or billing limits at ${APIFY_BILLING_URL}.`,
        };
      }
      if (response.status === 429) {
        return {
          ok: false,
          status: 429,
          errorMessage:
            'Apify rate limit reached (HTTP 429). Wait a few seconds and retry with a smaller maxResults value.',
        };
      }
      if (response.status === 408) {
        return {
          ok: false,
          status: 408,
          errorMessage:
            'Apify synchronous Actor execution timed out (HTTP 408). Retry with a smaller maxResults value or narrower filters.',
        };
      }

      return {
        ok: false,
        status: response.status,
        errorMessage: `Apify Actor request failed (HTTP ${response.status})${detail ? `: ${detail}` : '.'}`,
      };
    }

    const data = await response.json();
    const items = Array.isArray(data) ? data : [data];
    return {
      ok: true,
      status: response.status,
      items,
    };
  } catch (err) {
    if (err && (err.name === 'AbortError' || err.code === 'ABORT_ERR')) {
      return {
        ok: false,
        status: 408,
        errorMessage: `Request to Apify Actor "${actorId}" timed out after ${Math.round(timeoutMs / 1000)}s. Retry with a lower maxResults or narrower query.`,
      };
    }
    const safeMsg = scrubToken(err && err.message ? err.message : String(err), token);
    return {
      ok: false,
      errorMessage: `Network error calling Apify Actor "${actorId}": ${safeMsg}`,
    };
  } finally {
    clearTimeout(timer);
  }
}

function makeJsonRpcResult(id, result) {
  return {
    jsonrpc: '2.0',
    id,
    result,
  };
}

function makeJsonRpcError(id, code, message) {
  return {
    jsonrpc: '2.0',
    id: id === undefined ? null : id,
    error: {
      code,
      message,
    },
  };
}

/**
 * Handle a single parsed JSON-RPC 2.0 MCP message.
 * Returns a JSON-RPC response object, or null for notifications.
 */
export async function handleJsonRpcMessage(message, options = {}) {
  if (!message || typeof message !== 'object' || Array.isArray(message)) {
    return makeJsonRpcError(null, -32600, 'Invalid Request: expected a JSON-RPC 2.0 object.');
  }

  const hasId = Object.prototype.hasOwnProperty.call(message, 'id');
  const id = hasId ? message.id : undefined;

  if (message.jsonrpc !== '2.0' || typeof message.method !== 'string' || !message.method) {
    return makeJsonRpcError(hasId ? id : null, -32600, 'Invalid Request: missing jsonrpc "2.0" or method string.');
  }

  const method = message.method;

  // Notifications have no id and must not receive a response.
  if (!hasId || method.startsWith('notifications/')) {
    return null;
  }

  if (method === 'initialize') {
    return makeJsonRpcResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {
        tools: {
          listChanged: false,
        },
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (method === 'ping') {
    return makeJsonRpcResult(id, {});
  }

  if (method === 'tools/list') {
    return makeJsonRpcResult(id, {
      tools: TOOL_DEFINITIONS,
    });
  }

  if (method === 'tools/call') {
    const params = message.params;
    if (!params || typeof params !== 'object' || Array.isArray(params)) {
      return makeJsonRpcError(id, -32602, 'Invalid params: expected an object with "name" and optional "arguments".');
    }

    const toolName = params.name;
    if (typeof toolName !== 'string' || !Object.prototype.hasOwnProperty.call(TOOL_REGISTRY, toolName)) {
      return makeJsonRpcError(id, -32602, `Unknown tool: ${sanitizeString(String(toolName), 80)}`);
    }

    const rawArgs = params.arguments === undefined ? {} : params.arguments;
    if (!rawArgs || typeof rawArgs !== 'object' || Array.isArray(rawArgs)) {
      return makeJsonRpcError(id, -32602, 'Invalid params: "arguments" must be a JSON object.');
    }

    const tool = TOOL_REGISTRY[toolName];

    let payload;
    try {
      payload = tool.buildPayload(rawArgs);
    } catch (validationErr) {
      return makeJsonRpcResult(id, {
        content: [
          {
            type: 'text',
            text: `Invalid arguments for "${toolName}": ${validationErr.message}`,
          },
        ],
        isError: true,
      });
    }

    const callResult = await callApifyActor(tool.actorId, payload, options);
    if (!callResult.ok) {
      return makeJsonRpcResult(id, {
        content: [
          {
            type: 'text',
            text: callResult.errorMessage,
          },
        ],
        isError: true,
      });
    }

    const responseBody = {
      tool: toolName,
      actor: tool.actorId,
      count: callResult.items.length,
      items: callResult.items,
    };

    return makeJsonRpcResult(id, {
      content: [
        {
          type: 'text',
          text: JSON.stringify(responseBody, null, 2),
        },
      ],
      isError: false,
    });
  }

  return makeJsonRpcError(id, -32601, `Method not found: ${sanitizeString(method, 80)}`);
}

/**
 * Start the newline-delimited JSON-RPC 2.0 stdio transport loop.
 */
export function startStdioServer(options = {}) {
  const input = options.input || process.stdin;
  const output = options.output || process.stdout;
  const rl = createInterface({ input, crlfDelay: Infinity });

  const writeResponse = (obj) => {
    if (obj !== null && obj !== undefined) {
      output.write(`${JSON.stringify(obj)}\n`);
    }
  };

  let chain = Promise.resolve();

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }
    chain = chain.then(async () => {
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        writeResponse(makeJsonRpcError(null, -32700, 'Parse error: invalid JSON payload.'));
        return;
      }

      try {
        const response = await handleJsonRpcMessage(parsed, options);
        writeResponse(response);
      } catch (err) {
        const msg = err && err.message ? sanitizeString(err.message, 300) : 'Internal server error.';
        const id = parsed && typeof parsed === 'object' && Object.prototype.hasOwnProperty.call(parsed, 'id')
          ? parsed.id
          : null;
        writeResponse(makeJsonRpcError(id, -32603, msg));
      }
    });
  });

  return rl;
}

function isMainModule() {
  if (!process.argv[1]) {
    return false;
  }
  try {
    const currentPath = realpathSync(fileURLToPath(import.meta.url));
    const entryPath = realpathSync(process.argv[1]);
    return currentPath === entryPath;
  } catch {
    return false;
  }
}

if (isMainModule()) {
  startStdioServer();
}
