#!/usr/bin/env node
/**
 * Thin Node.js (>=18) ESM client quickstart for the 5 hosted Apify Actors.
 * Uses native fetch (zero npm dependencies required).
 *
 * Usage:
 *   export APIFY_TOKEN="apify_api_..."
 *   node examples/node_quickstart.mjs
 *
 * Get an Apify API token (monthly free test credits included):
 *   https://apify.com/shashwatbindal?utm_source=github&utm_medium=organic&utm_campaign=launch_dec2026
 */

const APIFY_API_BASE = 'https://api.apify.com/v2';

const ACTORS = {
  b2bContacts: 'shashwatbindal~b2b-website-contact-email-verifier',
  atsJobs: 'shashwatbindal~unified-ats-jobs-hiring-leads',
  googleNews: 'shashwatbindal~google-news-rss-markdown-feed',
  shopifyIntel: 'shashwatbindal~shopify-store-catalog-intelligence',
  appStoreIntel: 'shashwatbindal~app-store-play-store-reviews',
};

async function runActorSync(actorSlug, input, { token, memoryMb = 256, timeoutSec = 120 }) {
  const url = `${APIFY_API_BASE}/acts/${actorSlug}/run-sync-get-dataset-items?memory=${memoryMb}&timeout=${timeoutSec}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Apify API error ${response.status} for ${actorSlug}: ${errorText}`);
  }

  const items = await response.json();
  return Array.isArray(items) ? items : [];
}

async function main() {
  const token = (process.env.APIFY_TOKEN || '').trim();
  if (!token) {
    console.error(
      'Missing APIFY_TOKEN environment variable.\n' +
        'Set it with: export APIFY_TOKEN="apify_api_..."\n' +
        'Create a free account: https://apify.com/shashwatbindal?utm_source=github&utm_medium=organic&utm_campaign=launch_dec2026',
    );
    process.exit(1);
  }

  // 1. Shopify 62-App Stack & Agency Qualification Check ($1.60/1k verified stores)
  console.log('1/2 Running Shopify Store & App Stack Intelligence...');
  const stores = await runActorSync(
    ACTORS.shopifyIntel,
    {
      domains: ['allbirds.com', 'colourpop.com', 'chubbiesshorts.com'],
      mode: 'STORE_INTELLIGENCE',
      skipNonShopify: true,
      inspectSampleProductPage: true,
      maxProductsPerStore: 50,
      detectShopifyApps: true,
      extractContacts: true,
      verifyEmailDns: true,
      maxResults: 3,
    },
    { token },
  );

  for (const store of stores) {
    const apps = Array.isArray(store.detectedShopifyApps) ? store.detectedShopifyApps.slice(0, 5).join(', ') : '';
    console.log(
      `  - ${store.domain}: plus=${Boolean(store.isShopifyPlus)} theme=${store.shopifyThemeName || 'n/a'} apps=[${apps}]`,
    );
  }

  // 2. Unified iOS + Android App Store ASO Keyword Ranker ($1.50/1k)
  console.log('\n2/2 Running Unified iOS & Google Play ASO Keyword Ranker...');
  const rankings = await runActorSync(
    ACTORS.appStoreIntel,
    {
      mode: 'search_aso',
      platforms: ['ios', 'android'],
      countries: ['us'],
      searchQueries: ['ai note taker'],
      maxResults: 6,
    },
    { token },
  );

  for (const item of rankings) {
    console.log(
      `  - [${item.platform}] #${item.searchRank} ${item.appName} (${item.appDeveloper}) rating=${item.appAverageRating}`,
    );
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
