#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Ulike Group New Product Decision Engine v5.0 — Pluggable Authoritative Industry Intel Connector.

Supports 3 compliant layers (stdlib-only, zero external dependency, graceful offline fallback):
  1. L1 Official Open API: openFDA 510(k) JSON API (`https://api.fda.gov/device/510k.json`)
     monitoring global aesthetic laser / LED / hair-growth medical device approvals in real time.
  2. L1 Public Industry RSS: Standard XML/Atom feeds (e.g., MedTech Dive).
  3. L2 Open-Source GitHub Bridges (turnkey via configs/.env):
     - WeWe-RSS (`cooderl/wewe-rss`) for 微信公众号（青眼 / 聚美丽 / 美业颜究院）
     - RSSHub (`DIYgod/RSSHub`) for 雪球龙头动态 & 头豹公开研报快讯

Outputs normalized feed cache to `data/raw/live_intel_feed_cache.json` consumed by `build_dataset.py`.
"""

from __future__ import annotations
import json
import os
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parents[2]
CONFIG_PATH = ROOT_DIR / "configs" / "intel_sources.json"
CACHE_PATH = ROOT_DIR / "data" / "raw" / "live_intel_feed_cache.json"
USER_AGENT = "UlikeStrategicIntelHub/5.0 (+https://github.com/yichu-zql/ulike_new_product_gemini)"


def _http_get_text(url: str, timeout: int = 25, retries: int = 2) -> str:
    last_exc: Exception | None = None
    for _ in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json,application/xml,text/xml,*/*"})
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read().decode("utf-8", errors="replace")
        except Exception as exc:
            last_exc = exc
    raise last_exc or RuntimeError("HTTP request failed")


def fetch_openfda_510k(src: dict[str, Any], timeout: int = 25) -> list[dict[str, Any]]:
    params = urllib.parse.urlencode({
        "search": src["query"],
        "sort": "decision_date:desc",
        "limit": int(src.get("limit", 10)),
    })
    raw = _http_get_text(f"{src['endpoint']}?{params}", timeout=timeout)
    data = json.loads(raw)
    records = []
    for r in data.get("results", []):
        k_num = r.get("k_number", "")
        records.append({
            "kNumber": k_num,
            "decisionDate": r.get("decision_date", ""),
            "applicant": r.get("applicant", ""),
            "deviceName": r.get("device_name", ""),
            "productCode": r.get("product_code", ""),
            "advisoryCommittee": r.get("advisory_committee_description", ""),
            "sourceUrl": f"https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID={k_num}" if k_num else "https://open.fda.gov/",
        })
    return records


def parse_rss_or_atom(xml_text: str, keywords: list[str] | None = None, limit: int = 5) -> list[dict[str, Any]]:
    root = ET.fromstring(xml_text)
    items: list[dict[str, Any]] = []
    kw_lower = [k.lower() for k in (keywords or [])]

    # RSS 2.0 <item>
    for el in root.findall(".//item"):
        title = (el.findtext("title") or "").strip()
        link = (el.findtext("link") or "").strip()
        pub = (el.findtext("pubDate") or "").strip()
        desc = (el.findtext("description") or "").strip()
        hay = f"{title} {desc}".lower()
        if kw_lower and not any(k in hay for k in kw_lower):
            continue
        if title:
            items.append({"title": title, "url": link, "publishedAt": pub, "summary": desc[:220]})
        if len(items) >= limit:
            break

    # Atom <entry>
    if not items:
        ns = {"a": "http://www.w3.org/2005/Atom"}
        for el in root.findall(".//a:entry", ns):
            title = (el.findtext("a:title", default="", namespaces=ns) or "").strip()
            link_el = el.find("a:link", ns)
            link = link_el.attrib.get("href", "") if link_el is not None else ""
            pub = (el.findtext("a:updated", default="", namespaces=ns) or "").strip()
            desc = (el.findtext("a:summary", default="", namespaces=ns) or "").strip()
            if title:
                items.append({"title": title, "url": link, "publishedAt": pub, "summary": desc[:220]})
            if len(items) >= limit:
                break
    return items


def sync_all_feeds(offline: bool = False) -> dict[str, Any]:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    prev_cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    fda_approvals = prev_cache.get("fdaApprovals", [])
    rss_highlights = prev_cache.get("rssHighlights", [])
    connector_statuses = []

    for src in cfg.get("sources", []):
        stype = src.get("type")
        status_entry = {
            "id": src["id"],
            "name": src["name"],
            "layer": src["layer"],
            "cadence": src.get("cadence", ""),
            "githubProject": src.get("githubProject", ""),
            "envBaseUrl": src.get("envBaseUrl", ""),
            "notes": src.get("notes", ""),
            "status": src.get("status", "ready_to_configure"),
            "fetchedCount": 0,
        }

        if offline:
            if stype == "openfda_510k":
                status_entry["fetchedCount"] = len(fda_approvals)
            connector_statuses.append(status_entry)
            continue

        if stype == "openfda_510k":
            try:
                live = fetch_openfda_510k(src)
                if live:
                    fda_approvals = live
                status_entry["status"] = "connected"
                status_entry["fetchedCount"] = len(fda_approvals)
            except Exception as exc:
                status_entry["status"] = "cached_fallback"
                status_entry["error"] = str(exc)[:120]
                status_entry["fetchedCount"] = len(fda_approvals)

        elif stype == "rss":
            try:
                xml_txt = _http_get_text(src["endpoint"])
                parsed = parse_rss_or_atom(xml_txt, src.get("keywords"), int(src.get("limit", 5)))
                for p in parsed:
                    p["sourceName"] = src["name"]
                if parsed:
                    rss_highlights = parsed
                status_entry["status"] = "connected"
                status_entry["fetchedCount"] = len(parsed)
            except Exception as exc:
                status_entry["status"] = "cached_fallback"
                status_entry["error"] = str(exc)[:120]

        elif stype in ("wewe_rss", "rsshub"):
            env_key = src.get("envBaseUrl", "")
            base_url = os.environ.get(env_key, "").strip().rstrip("/") if env_key else ""
            if base_url and src.get("feedPaths"):
                collected = []
                for path in src["feedPaths"]:
                    try:
                        xml_txt = _http_get_text(f"{base_url}{path}", timeout=10)
                        collected.extend(parse_rss_or_atom(xml_txt, limit=3))
                    except Exception:
                        continue
                status_entry["status"] = "connected" if collected else "configured_empty"
                status_entry["fetchedCount"] = len(collected)
                if collected:
                    for c in collected:
                        c["sourceName"] = src["name"]
                    rss_highlights.extend(collected[:5])
            else:
                status_entry["status"] = "ready_to_configure"

        connector_statuses.append(status_entry)

    result = {
        "version": "5.0.0",
        "syncedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "connectors": connector_statuses,
        "fdaApprovals": fda_approvals[:10],
        "rssHighlights": rss_highlights[:8],
    }
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    CACHE_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return result


if __name__ == "__main__":
    res = sync_all_feeds(offline=False)
    print(
        f"[OK] Synced authoritative intel feeds at {res['syncedAt']}: "
        f"{len(res['fdaApprovals'])} live openFDA 510(k) approvals, "
        f"{len(res['rssHighlights'])} RSS highlights, {len(res['connectors'])} connectors."
    )
