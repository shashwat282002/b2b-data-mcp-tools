#!/usr/bin/env python3
"""
Thin Python client quickstart for the 5 hosted Apify B2B & Market-Intel Actors.
Uses only Python's standard library (zero extra packages required).

Usage:
    export APIFY_TOKEN="apify_api_..."
    python3 examples/python_quickstart.py

Get an Apify API token (monthly free test credits included):
    https://apify.com/shashwatbindal?utm_source=github&utm_medium=organic&utm_campaign=launch_dec2026
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from typing import Any

APIFY_API_BASE = "https://api.apify.com/v2"

ACTORS = {
    "b2b_contacts": "shashwatbindal~b2b-website-contact-email-verifier",
    "ats_jobs": "shashwatbindal~unified-ats-jobs-hiring-leads",
    "google_news": "shashwatbindal~google-news-rss-markdown-feed",
    "shopify_intel": "shashwatbindal~shopify-store-catalog-intelligence",
    "app_store_intel": "shashwatbindal~app-store-play-store-reviews",
}


def run_actor_sync(
    actor_slug: str,
    payload: dict[str, Any],
    *,
    token: str,
    memory_mb: int = 256,
    timeout_sec: int = 120,
) -> list[dict[str, Any]]:
    """Run an Apify Actor synchronously and return dataset items as JSON."""
    url = (
        f"{APIFY_API_BASE}/acts/{actor_slug}/run-sync-get-dataset-items"
        f"?memory={memory_mb}&timeout={timeout_sec}"
    )
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout_sec + 15) as resp:
            raw = resp.read().decode("utf-8")
            data = json.loads(raw)
            return data if isinstance(data, list) else []
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Apify API error {exc.code} for {actor_slug}: {detail}") from exc


def main() -> int:
    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        print(
            "Missing APIFY_TOKEN environment variable.\n"
            "Set it with: export APIFY_TOKEN='apify_api_...'\n"
            "Create a free account: https://apify.com/shashwatbindal?utm_source=github&utm_medium=organic&utm_campaign=launch_dec2026",
            file=sys.stderr,
        )
        return 1

    # 1. Enrich B2B domains with ranked emails, decision-makers, tech stack, and DNS MX grade
    print("1/3 Running B2B Website Contact & MX Verifier...")
    contacts = run_actor_sync(
        ACTORS["b2b_contacts"],
        {
            "domains": ["stripe.com", "linear.app", "vercel.com"],
            "maxPagesPerDomain": 4,
            "includePeople": True,
            "verifyDnsEmail": True,
            "detectTechStack": True,
            "maxResults": 3,
        },
        token=token,
    )
    for row in contacts:
        print(
            f"  - {row.get('domain')}: bestEmail={row.get('bestEmail')} "
            f"mxGrade={row.get('mxGrade')} provider={row.get('mailProvider')}"
        )

    # 2. Pull live ATS hiring signals across 10 public career APIs
    print("\n2/3 Running Unified 10-ATS Jobs & Hiring Leads...")
    jobs = run_actor_sync(
        ACTORS["ats_jobs"],
        {
            "presetPacks": ["AI_STARTUPS"],
            "atsPlatforms": ["greenhouse", "ashby"],
            "salaryDisclosedOnly": True,
            "minSalaryUsd": 150000,
            "descriptionFormat": "none",
            "maxItemsPerCompany": 3,
            "maxResults": 5,
        },
        token=token,
    )
    for job in jobs:
        print(
            f"  - [{job.get('atsPlatform')}] {job.get('companyName')}: "
            f"{job.get('jobTitle')} (${job.get('salaryMinUsd')}–${job.get('salaryMaxUsd')})"
        )

    # 3. Extract Google News with decoded canonical URLs + RAG Markdown chunks
    print("\n3/3 Running Google News RSS & RAG Markdown Feed...")
    articles = run_actor_sync(
        ACTORS["google_news"],
        {
            "queries": ["AI funding"],
            "timeRange": "7d",
            "country": "US",
            "language": "en",
            "decodeArticleUrl": True,
            "extractMarkdown": True,
            "chunkMarkdownForRag": True,
            "maxResults": 3,
        },
        token=token,
    )
    for art in articles:
        chunks = art.get("markdownChunks") or []
        print(f"  - {art.get('title')} ({art.get('publisherDomain')}, {len(chunks)} RAG chunks)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
