#!/usr/bin/env node
/**
 * Automated MCP Protocol, Security, HTTP Error Handling, and Copy-Law Test Suite
 * Runs on Node.js 22+ with zero external dependencies.
 */

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  APIFY_BILLING_URL,
  APIFY_INTEGRATIONS_URL,
  PROTOCOL_VERSION,
  SERVER_INFO,
  TOOL_DEFINITIONS,
  clampMaxResults,
  handleJsonRpcMessage,
  sanitizeString,
} from './index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SERVER_PATH = path.join(__dirname, 'index.mjs');

const EXPECTED_TOOLS = [
  { name: 'find_funded_us_startups', actor: 'shashwatbindal~sec-startup-funding-leads' },
  { name: 'verify_b2b_emails', actor: 'shashwatbindal~b2b-website-contact-email-verifier' },
  { name: 'search_ats_jobs', actor: 'shashwatbindal~unified-ats-jobs-hiring-leads' },
  { name: 'audit_shopify_stores', actor: 'shashwatbindal~shopify-store-catalog-intelligence' },
  { name: 'scrape_app_store_reviews', actor: 'shashwatbindal~app-store-play-store-reviews' },
  { name: 'fetch_google_news_markdown', actor: 'shashwatbindal~google-news-rss-markdown-feed' },
];

const results = [];

async function runTest(name, fn) {
  try {
    await fn();
    results.push({ name, passed: true });
    console.log(`PASS: ${name}`);
  } catch (err) {
    results.push({ name, passed: false, error: err });
    console.error(`FAIL: ${name}`);
    console.error(`  ${err && err.stack ? err.stack : err}`);
  }
}

/**
 * Send a batch of raw lines to the real stdio MCP server subprocess and collect stdout JSON lines.
 */
function runStdioSession(lines, envOverrides = {}) {
  return new Promise((resolve, reject) => {
    const cleanEnv = { ...process.env };
    delete cleanEnv.APIFY_TOKEN;
    delete cleanEnv.APIFY_API_TOKEN;
    const child = spawn(process.execPath, [SERVER_PATH], {
      env: { ...cleanEnv, ...envOverrides },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
    });
    child.on('error', reject);
    child.on('close', (code) => {
      const parsedLines = stdout
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => JSON.parse(line));
      resolve({ code, responses: parsedLines, stderr });
    });

    for (const line of lines) {
      child.stdin.write(`${typeof line === 'string' ? line : JSON.stringify(line)}\n`);
    }
    child.stdin.end();
  });
}

// 1. Real stdio JSON-RPC 2.0 handshake, notification silence, ping, and tools/list
await runTest('Stdio handshake: initialize, notifications/initialized, ping, and tools/list', async () => {
  const { code, responses, stderr } = await runStdioSession([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: PROTOCOL_VERSION, capabilities: {} } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'ping' },
    { jsonrpc: '2.0', id: 3, method: 'tools/list' },
  ]);

  assert.equal(code, 0, `Expected exit code 0, got ${code}. stderr=${stderr}`);
  assert.equal(stderr, '', `Expected empty stderr, got: ${stderr}`);
  // Exactly 3 responses because notifications/initialized must emit nothing.
  assert.equal(responses.length, 3);

  const [initRes, pingRes, listRes] = responses;
  assert.equal(initRes.id, 1);
  assert.equal(initRes.result.protocolVersion, PROTOCOL_VERSION);
  assert.equal(initRes.result.serverInfo.name, SERVER_INFO.name);
  assert.deepEqual(initRes.result.capabilities, { tools: { listChanged: false } });

  assert.equal(pingRes.id, 2);
  assert.deepEqual(pingRes.result, {});

  assert.equal(listRes.id, 3);
  assert.equal(listRes.result.tools.length, 6);
  const returnedNames = listRes.result.tools.map((t) => t.name);
  assert.deepEqual(
    returnedNames,
    EXPECTED_TOOLS.map((t) => t.name),
  );
  for (const tool of listRes.result.tools) {
    assert.equal(tool.inputSchema.type, 'object');
    assert.equal(tool.inputSchema.properties.maxResults.minimum, 1);
    assert.equal(tool.inputSchema.properties.maxResults.maximum, 500);
    assert.ok(tool.description.length > 20);
  }
});

// 2. Real stdio missing APIFY_TOKEN guard
await runTest('Stdio tools/call: missing APIFY_TOKEN returns helpful setup URL with zero leakage', async () => {
  const { code, responses } = await runStdioSession([
    {
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'find_funded_us_startups', arguments: { daysBack: 7, maxResults: 5 } },
    },
  ]);

  assert.equal(code, 0);
  assert.equal(responses.length, 1);
  const res = responses[0];
  assert.equal(res.id, 10);
  assert.equal(res.result.isError, true);
  const text = res.result.content[0].text;
  assert.match(text, /APIFY_TOKEN/);
  assert.ok(text.includes(APIFY_INTEGRATIONS_URL));
});

// 3. Real stdio unknown tool & prototype pollution rejection
await runTest('Stdio tools/call: rejects unknown tools and prototype-chain names (-32602)', async () => {
  const badNames = ['nonexistent_tool', '__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf'];
  const requests = badNames.map((name, idx) => ({
    jsonrpc: '2.0',
    id: 100 + idx,
    method: 'tools/call',
    params: { name, arguments: {} },
  }));

  const { code, responses } = await runStdioSession(requests);
  assert.equal(code, 0);
  assert.equal(responses.length, badNames.length);
  for (let i = 0; i < badNames.length; i += 1) {
    assert.equal(responses[i].id, 100 + i);
    assert.ok(responses[i].error, `Expected JSON-RPC error for tool "${badNames[i]}"`);
    assert.equal(responses[i].error.code, -32602);
  }
});

// 4. Real stdio invalid JSON parse error & unknown method
await runTest('Stdio transport: handles parse error (-32700) and unknown method (-32601)', async () => {
  const { code, responses } = await runStdioSession([
    '{not valid json',
    { jsonrpc: '2.0', id: 42, method: 'resources/list' },
  ]);

  assert.equal(code, 0);
  assert.equal(responses.length, 2);
  assert.equal(responses[0].error.code, -32700);
  assert.equal(responses[1].id, 42);
  assert.equal(responses[1].error.code, -32601);
});

// 5. Mocked HTTP 200 across all 6 tools verifying exact Apify URLs, Bearer header, and payloads
await runTest('Handler tools/call: mocked HTTP 200 succeeds across all 6 Apify Actors', async () => {
  const sampleCalls = [
    { name: 'find_funded_us_startups', args: { daysBack: 10, maxResults: 12 }, actor: EXPECTED_TOOLS[0].actor },
    { name: 'verify_b2b_emails', args: { domains: ['stripe.com\u0007', 'linear.app'], maxResults: 5 }, actor: EXPECTED_TOOLS[1].actor },
    { name: 'search_ats_jobs', args: { companyBoards: ['greenhouse:stripe'], keywords: ['Staff Engineer'], maxResults: 15 }, actor: EXPECTED_TOOLS[2].actor },
    { name: 'audit_shopify_stores', args: { domains: ['allbirds.com'], requireApps: ['Klaviyo'], maxResults: 8 }, actor: EXPECTED_TOOLS[3].actor },
    { name: 'scrape_app_store_reviews', args: { iosAppIds: ['618783545'], maxRating: 3, onlyIssuesOrChurn: true, maxResults: 20 }, actor: EXPECTED_TOOLS[4].actor },
    { name: 'fetch_google_news_markdown', args: { queries: ['AI funding'], timeRange: '24h', maxResults: 10 }, actor: EXPECTED_TOOLS[5].actor },
  ];

  for (const sample of sampleCalls) {
    let capturedUrl = '';
    let capturedInit = null;
    const mockFetch = async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return new Response(JSON.stringify([{ ok: true, source: sample.name }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const res = await handleJsonRpcMessage(
      {
        jsonrpc: '2.0',
        id: 200,
        method: 'tools/call',
        params: { name: sample.name, arguments: sample.args },
      },
      { fetchImpl: mockFetch, token: 'test_token_value_12345' },
    );

    assert.equal(res.result.isError, false);
    assert.ok(
      capturedUrl.startsWith(
        `https://api.apify.com/v2/acts/${encodeURIComponent(sample.actor)}/run-sync-get-dataset-items`,
      ),
      `Unexpected URL for ${sample.name}: ${capturedUrl}`,
    );
    assert.equal(capturedInit.method, 'POST');
    assert.equal(capturedInit.headers.Authorization, 'Bearer test_token_value_12345');
    assert.ok(!capturedUrl.includes('test_token_value_12345'), 'Token must never be placed in URL');

    const sentBody = JSON.parse(capturedInit.body);
    assert.equal(sentBody.maxResults, sample.args.maxResults);
    if (sample.name === 'verify_b2b_emails') {
      assert.deepEqual(sentBody.domains, ['stripe.com', 'linear.app']);
    }

    const parsedText = JSON.parse(res.result.content[0].text);
    assert.equal(parsedText.tool, sample.name);
    assert.equal(parsedText.actor, sample.actor);
    assert.equal(parsedText.count, 1);
    assert.equal(parsedText.items[0].source, sample.name);
  }
});

// 6. Security: maxResults bounds and control character sanitization
await runTest('Security helpers: clampMaxResults (1..500) and control-character stripping', async () => {
  assert.equal(clampMaxResults(0, 25), 1);
  assert.equal(clampMaxResults(-999, 25), 1);
  assert.equal(clampMaxResults(50000, 25), 500);
  assert.equal(clampMaxResults(42.9, 25), 42);
  assert.equal(clampMaxResults('not-a-number', 25), 25);
  assert.equal(sanitizeString('  hello\u0000\u0007\u001bworld\u007f  '), 'helloworld');
});

// 7. Validation errors on required tool inputs
await runTest('Validation: rejects empty domains in verify_b2b_emails and missing app targets in scrape_app_store_reviews', async () => {
  const emailRes = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 301,
      method: 'tools/call',
      params: { name: 'verify_b2b_emails', arguments: { domains: [] } },
    },
    { token: 'test_token_value_12345' },
  );
  assert.equal(emailRes.result.isError, true);
  assert.match(emailRes.result.content[0].text, /domains/);

  const appRes = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 302,
      method: 'tools/call',
      params: { name: 'scrape_app_store_reviews', arguments: { mode: 'reviews' } },
    },
    { token: 'test_token_value_12345' },
  );
  assert.equal(appRes.result.isError, true);
  assert.match(appRes.result.content[0].text, /iosAppIds/);
});

// 8. Mocked HTTP 401, 402, 429 error handling with zero secret leakage
await runTest('HTTP error handling: 401, 402, and 429 return helpful guidance and scrub tokens', async () => {
  const secretToken = 'secret_fake_token_987654321';

  const res401 = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 401,
      method: 'tools/call',
      params: { name: 'find_funded_us_startups', arguments: { maxResults: 5 } },
    },
    {
      token: secretToken,
      fetchImpl: async () => new Response(`Invalid token ${secretToken}`, { status: 401 }),
    },
  );
  assert.equal(res401.result.isError, true);
  assert.ok(res401.result.content[0].text.includes('401'));
  assert.ok(res401.result.content[0].text.includes(APIFY_INTEGRATIONS_URL));
  assert.ok(!res401.result.content[0].text.includes(secretToken));

  const res402 = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 402,
      method: 'tools/call',
      params: { name: 'find_funded_us_startups', arguments: { maxResults: 5 } },
    },
    {
      token: secretToken,
      fetchImpl: async () => new Response('Usage limit exceeded', { status: 402 }),
    },
  );
  assert.equal(res402.result.isError, true);
  assert.ok(res402.result.content[0].text.includes('402'));
  assert.ok(res402.result.content[0].text.includes(APIFY_BILLING_URL));

  const res429 = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 429,
      method: 'tools/call',
      params: { name: 'find_funded_us_startups', arguments: { maxResults: 5 } },
    },
    {
      token: secretToken,
      fetchImpl: async () => new Response('Rate limit exceeded', { status: 429 }),
    },
  );
  assert.equal(res429.result.isError, true);
  assert.ok(res429.result.content[0].text.includes('429'));
});

// 9. AbortController timeout handling
await runTest('Timeout handling: AbortController cancels hung Apify fetch cleanly', async () => {
  const hangingFetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener('abort', () => {
        const err = new Error('The operation was aborted');
        err.name = 'AbortError';
        reject(err);
      });
    });

  const res = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 500,
      method: 'tools/call',
      params: { name: 'fetch_google_news_markdown', arguments: { queries: ['AI'], maxResults: 3 } },
    },
    { fetchImpl: hangingFetch, token: 'test_token_value_12345', timeoutMs: 40 },
  );

  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /timed out/i);
});

// 10. Zero-URL Discovery support in search_ats_jobs & audit_shopify_stores
await runTest('Zero-URL Discovery: search_ats_jobs (searchKeyword/TECH_AND_AI/ALL_CURATED) & audit_shopify_stores (discoveryNiche/discoveryCountry)', async () => {
  // Verify tool schemas expose Zero-URL fields
  const atsTool = TOOL_DEFINITIONS.find((t) => t.name === 'search_ats_jobs');
  assert.ok(atsTool.inputSchema.properties.searchKeyword);
  assert.ok(atsTool.inputSchema.properties.titleKeywords);
  assert.ok(atsTool.inputSchema.properties.maxItemsPerCompany);
  assert.ok(atsTool.inputSchema.properties.presetPacks.items.enum.includes('TECH_AND_AI'));
  assert.ok(atsTool.inputSchema.properties.presetPacks.items.enum.includes('ALL_CURATED'));

  const shopTool = TOOL_DEFINITIONS.find((t) => t.name === 'audit_shopify_stores');
  assert.ok(shopTool.inputSchema.properties.discoveryNiche);
  assert.ok(shopTool.inputSchema.properties.discoveryCountry);
  assert.ok(shopTool.inputSchema.properties.discoveryNiche.enum.includes('beauty_skincare'));
  assert.ok(shopTool.inputSchema.properties.discoveryNiche.enum.includes('pets'));
  assert.ok(shopTool.inputSchema.properties.discoveryCountry.enum.includes('US'));

  // Test Zero-URL ATS call with searchKeyword only (defaults to TECH_AND_AI)
  let capturedAtsBody = null;
  const atsRes = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 601,
      method: 'tools/call',
      params: {
        name: 'search_ats_jobs',
        arguments: {
          searchKeyword: 'Staff Engineer',
          titleKeywords: ['ML Engineer'],
          maxItemsPerCompany: 3,
          maxResults: 10,
        },
      },
    },
    {
      token: 'test_token_value_12345',
      fetchImpl: async (_url, init) => {
        capturedAtsBody = JSON.parse(init.body);
        return new Response(JSON.stringify([{ jobTitle: 'Staff Engineer' }]), { status: 200 });
      },
    },
  );
  assert.equal(atsRes.result.isError, false);
  assert.equal(capturedAtsBody.searchKeyword, 'Staff Engineer');
  assert.deepEqual(capturedAtsBody.titleKeywords, ['ML Engineer']);
  assert.deepEqual(capturedAtsBody.presetPacks, ['TECH_AND_AI']);
  assert.equal(capturedAtsBody.maxItemsPerCompany, 3);
  assert.equal(capturedAtsBody.postedWithinDays, 0);

  // Test ALL_CURATED preset pack pass-through
  let capturedAllBody = null;
  await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 602,
      method: 'tools/call',
      params: {
        name: 'search_ats_jobs',
        arguments: { searchKeyword: 'Sales', presetPacks: ['ALL_CURATED'], maxResults: 5 },
      },
    },
    {
      token: 'test_token_value_12345',
      fetchImpl: async (_url, init) => {
        capturedAllBody = JSON.parse(init.body);
        return new Response(JSON.stringify([{ jobTitle: 'Enterprise Sales' }]), { status: 200 });
      },
    },
  );
  assert.deepEqual(capturedAllBody.presetPacks, ['ALL_CURATED']);

  // Test Zero-URL Shopify discovery ("Find 10 US skincare Shopify stores running Klaviyo")
  let capturedShopBody = null;
  const shopRes = await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 603,
      method: 'tools/call',
      params: {
        name: 'audit_shopify_stores',
        arguments: {
          discoveryNiche: 'beauty_skincare',
          discoveryCountry: 'US',
          requireApps: ['Klaviyo'],
          maxResults: 10,
        },
      },
    },
    {
      token: 'test_token_value_12345',
      fetchImpl: async (_url, init) => {
        capturedShopBody = JSON.parse(init.body);
        return new Response(JSON.stringify([{ domain: 'colourpop.com' }]), { status: 200 });
      },
    },
  );
  assert.equal(shopRes.result.isError, false);
  assert.deepEqual(capturedShopBody.domains, []);
  assert.deepEqual(capturedShopBody.presetNiches, []);
  assert.equal(capturedShopBody.discoveryNiche, 'beauty_skincare');
  assert.equal(capturedShopBody.discoveryCountry, 'US');
  assert.deepEqual(capturedShopBody.requireApps, ['Klaviyo']);

  // Test fallback when no domains/niches given (defaults to discoveryNiche='all' and rejects prototype keys)
  let capturedFallbackBody = null;
  await handleJsonRpcMessage(
    {
      jsonrpc: '2.0',
      id: 604,
      method: 'tools/call',
      params: {
        name: 'audit_shopify_stores',
        arguments: { discoveryNiche: '__proto__', discoveryCountry: 'constructor', maxResults: 5 },
      },
    },
    {
      token: 'test_token_value_12345',
      fetchImpl: async (_url, init) => {
        capturedFallbackBody = JSON.parse(init.body);
        return new Response(JSON.stringify([{ domain: 'allbirds.com' }]), { status: 200 });
      },
    },
  );
  assert.equal(capturedFallbackBody.discoveryNiche, 'all');
  assert.equal(capturedFallbackBody.discoveryCountry, '');
  assert.deepEqual(capturedFallbackBody.presetNiches, []);
});

// 11. Strict zero-dash & zero-secret copy lint across all MCP server & root packaging files
await runTest('Copy & secret lint: zero em-dashes, zero en-dashes, zero double-hyphens, zero live tokens', async () => {
  const filesToCheck = [
    path.join(__dirname, 'index.mjs'),
    path.join(__dirname, 'package.json'),
    path.join(__dirname, 'smithery.yaml'),
    path.join(__dirname, 'Dockerfile'),
    path.join(__dirname, 'test_mcp.mjs'),
    path.join(REPO_ROOT, 'package.json'),
    path.join(REPO_ROOT, 'smithery.yaml'),
    path.join(REPO_ROOT, 'Dockerfile'),
    path.join(REPO_ROOT, 'README.md'),
  ];

  const doubleHyphen = '-' + '-';
  const liveTokenRegex = /apify_api_[A-Za-z0-9]{16,}/;

  for (const filePath of filesToCheck) {
    const content = readFileSync(filePath, 'utf8');
    const rel = path.relative(REPO_ROOT, filePath);
    assert.ok(!content.includes('\u2014'), `Found em-dash in ${rel}`);
    assert.ok(!content.includes('\u2013'), `Found en-dash in ${rel}`);
    assert.ok(!content.includes(doubleHyphen), `Found double-hyphen in ${rel}`);
    assert.ok(!liveTokenRegex.test(content), `Found hardcoded Apify token pattern in ${rel}`);
  }

  // Also verify every exported tool description obeys zero-dash copy rules.
  for (const tool of TOOL_DEFINITIONS) {
    assert.ok(!tool.description.includes('\u2014'));
    assert.ok(!tool.description.includes('\u2013'));
    assert.ok(!tool.description.includes(doubleHyphen));
  }
});

const passed = results.filter((r) => r.passed).length;
const failed = results.length - passed;
console.log(`\nMCP Test Summary: ${passed}/${results.length} PASS, ${failed} FAIL`);
if (failed > 0) {
  process.exit(1);
}
