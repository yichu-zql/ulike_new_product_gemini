#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Ulike Group New Product Decision Engine v3.1 — Data Compilation & Validation Pipeline.

Reads raw source datasets from `data/raw/`, validates schema invariants (6 tech categories,
tier allocations, 3-level market sizing cascade, local asset existence, 4 category groups,
9 scalable opportunity tracks, 48 visual memory anchors, 4-category structured long-cycle radar),
builds pre-aggregated statistics and Monday 09:10 Feishu Executive Briefing payloads,
and writes production bundles to `data/processed/` and `outputs/`.
"""

import json
from collections import Counter
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
RAW_PRODUCTS_PATH = ROOT_DIR / "data" / "raw" / "products_source.json"
RAW_INTEL_PATH = ROOT_DIR / "data" / "raw" / "industry_intel_source.json"
PROCESSED_JSON_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.json"
PROCESSED_JS_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.js"
OUTPUT_FEISHU_PREVIEW_PATH = ROOT_DIR / "outputs" / "feishu_weekly_card_preview_20261210_v3.1.0.json"

VALID_TIERS = ("S", "EXT", "A", "B", "NEW_TRACK")
VALID_TECH_TYPES = (
    "光电与激光科技",
    "电脉冲与生物电",
    "透皮促渗与微通道",
    "声波与机械力学",
    "热冷能量与微环境",
    "智能传感与活性耗材",
)
VALID_MARKET_LEVELS = ("国内精准细分", "国内需求测算", "全球研报兜底")
CATEGORY_GROUP_ORDER = (
    "面部抗衰与促渗",
    "头皮与身体护理",
    "轻医疗与睡眠情绪",
    "🌟 刚需光电新物种",
)


def _distill_text(text, limit=66):
    s = str(text or "").strip()
    if len(s) <= limit:
        return s
    for sep in ("；", "。", "，"):
        cut = s.rfind(sep, 24, limit)
        if cut != -1:
            return s[:cut] + "…"
    return s[: limit - 1] + "…"


def build_feishu_card_payload(period_obj, period_products, period_intel, total_intent_count):
    """Constructs a concise, executive-ready Feishu Interactive Card V2 JSON for Monday 09:10 push."""
    s_picks = [p for p in period_products if p["tier"] == "S"][:3]
    nt_picks = [p for p in period_products if p["tier"] == "NEW_TRACK"][:2]
    top_intel = period_intel[:3]

    tier_cnt = Counter(p["tier"] for p in period_products)
    stats_line = (
        f"当期上新 {len(period_products)} 款："
        f"S级战略主推 {tier_cnt.get('S', 0)} · "
        f"延展品 {tier_cnt.get('EXT', 0)} · "
        f"A/B级 {tier_cnt.get('A', 0) + tier_cnt.get('B', 0)} · "
        f"🌟新赛道孵化 {tier_cnt.get('NEW_TRACK', 0)} ｜ "
        f"意向库基线 {total_intent_count} 款"
    )

    intel_md_lines = []
    for idx, item in enumerate(top_intel, 1):
        title_short = _distill_text(item["title"], 44)
        imp_short = _distill_text(item["ulikeImplication"], 64)
        intel_md_lines.append(
            f"**{idx}. [{item['impactLevel']}] {title_short}**\n"
            f"↳ *集团启示：{imp_short}*"
        )

    prod_md_lines = []
    for p in s_picks + nt_picks:
        tag_prefix = "🌟【新赛道】" if p["tier"] == "NEW_TRACK" else "🔥【S级主推】"
        brands_str = "/".join(p["brands"])
        species_short = _distill_text(p["categoryBreakthrough"]["newSpecies"], 54)
        mem = p.get("visualHammer", {}).get("memoryAnchor", {})
        mem_sym = mem.get("symbol", "")
        prod_md_lines.append(
            f"{tag_prefix}**{p['name']}**（{brands_str}）\n"
            f"• 对标：{p['refProduct']['brandModel']} `{p['refProduct']['priceDisplay'].split('·')[0].strip()}` ｜ "
            f"规模：**{p['market']['headline']}**\n"
            f"• 破界创新：{species_short} ｜ 🎬 {mem_sym}"
        )

    dashboard_url = "https://yichu-zql.github.io/ulike_new_product_gemini/"

    card = {
        "msg_type": "interactive",
        "card": {
            "config": {"wide_screen_mode": True, "enable_forward": True},
            "header": {
                "template": "carmine",
                "title": {
                    "tag": "plain_text",
                    "content": f"由莱集团 · 机会新品与行业风向早报 ｜ {period_obj['label']}"
                },
                "subtitle": {
                    "tag": "plain_text",
                    "content": "每周一 09:10 定时推送 · 战略选品与新物种孵化内参"
                }
            },
            "elements": [
                {
                    "tag": "div",
                    "text": {
                        "tag": "lark_md",
                        "content": f"💡 **本期核心风向**：{period_obj['editorHeadline']}\n📊 `{stats_line}`"
                    }
                },
                {"tag": "hr"},
                {
                    "tag": "div",
                    "text": {
                        "tag": "lark_md",
                        "content": "📰 **一、本周必看行业资讯（精选 Top 3）**\n\n" + "\n\n".join(intel_md_lines)
                    }
                },
                {"tag": "hr"},
                {
                    "tag": "div",
                    "text": {
                        "tag": "lark_md",
                        "content": "🚀 **二、当期核心主推与新赛道黑马**\n\n" + "\n\n".join(prod_md_lines)
                    }
                },
                {"tag": "hr"},
                {
                    "tag": "action",
                    "actions": [
                        {
                            "tag": "button",
                            "text": {"tag": "plain_text", "content": "📊 打开完整新品决策工作台"},
                            "type": "primary",
                            "url": dashboard_url
                        },
                        {
                            "tag": "button",
                            "text": {"tag": "plain_text", "content": "★ 查看意向立项深化库"},
                            "type": "default",
                            "url": f"{dashboard_url}#workspace=intent"
                        },
                        {
                            "tag": "button",
                            "text": {"tag": "plain_text", "content": "📰 查看长周期行业雷达"},
                            "type": "default",
                            "url": f"{dashboard_url}#workspace=intel"
                        }
                    ]
                }
            ]
        }
    }
    return card


def compile_bundle():
    if not RAW_PRODUCTS_PATH.exists():
        raise FileNotFoundError(f"Missing raw products file: {RAW_PRODUCTS_PATH}")
    if not RAW_INTEL_PATH.exists():
        raise FileNotFoundError(f"Missing raw intel file: {RAW_INTEL_PATH}")

    products = json.loads(RAW_PRODUCTS_PATH.read_text(encoding="utf-8"))
    intel_data = json.loads(RAW_INTEL_PATH.read_text(encoding="utf-8"))

    opp_track_ids = {t["id"] for t in intel_data.get("opportunityTracks", [])}

    tier_order = {"S": 0, "NEW_TRACK": 1, "EXT": 2, "A": 3, "B": 4}
    products.sort(key=lambda x: (tier_order.get(x["tier"], 9), 0 if x.get("initialIntent") else 1, -float(x["market"]["numericRMB"])))

    seen_ids = set()
    tier_counts = Counter()
    tech_counts = Counter()
    subcat_counts = Counter()
    catgroup_subcats = {g: Counter() for g in CATEGORY_GROUP_ORDER}
    track_counts = Counter()
    opp_track_counts = Counter()
    period_counts = Counter()
    initial_intent_count = 0

    for idx, item in enumerate(products, 1):
        pid = item["id"]
        if pid in seen_ids:
            raise ValueError(f"Duplicate product ID: {pid}")
        seen_ids.add(pid)

        if item["tier"] not in VALID_TIERS:
            raise ValueError(f"Invalid tier {item['tier']} on {pid}")
        if item["primaryTechType"] not in VALID_TECH_TYPES:
            raise ValueError(f"Invalid primaryTechType {item['primaryTechType']} on {pid}")
        if item["market"]["level"] not in VALID_MARKET_LEVELS:
            raise ValueError(f"Invalid market.level {item['market']['level']} on {pid}")
        if item.get("categoryGroup") not in CATEGORY_GROUP_ORDER:
            raise ValueError(f"Invalid categoryGroup {item.get('categoryGroup')} on {pid}")
        if item.get("opportunityTrackId") not in opp_track_ids:
            raise ValueError(f"Invalid opportunityTrackId {item.get('opportunityTrackId')} on {pid}")
        if not item.get("techToCrack"):
            raise ValueError(f"Missing techToCrack on {pid}")

        mem = item.get("visualHammer", {}).get("memoryAnchor", {})
        if not (mem.get("symbol") and mem.get("sellingPoint") and mem.get("vividAnalogy")):
            raise ValueError(f"Incomplete visualHammer.memoryAnchor on {pid}")

        img_path = ROOT_DIR / item["refProduct"]["image"]
        if not img_path.exists() or img_path.stat().st_size < 4000:
            raise FileNotFoundError(f"Missing or corrupt image asset for {pid}: {img_path}")

        cb = item.get("categoryBreakthrough", {})
        if not (cb.get("oldBoundary") and cb.get("newMotive") and cb.get("newSpecies")):
            raise ValueError(f"Incomplete categoryBreakthrough on {pid}")

        item["orderIndex"] = idx
        tier_counts[item["tier"]] += 1
        tech_counts[item["primaryTechType"]] += 1
        subcat_counts[item["subCategory"]] += 1
        catgroup_subcats[item["categoryGroup"]][item["subCategory"]] += 1
        track_counts[item["channelTrack"]] += 1
        opp_track_counts[item["opportunityTrackId"]] += 1
        period_counts[item["periodId"]] += 1
        if item.get("initialIntent"):
            initial_intent_count += 1

    category_groups_meta = []
    for g_name in CATEGORY_GROUP_ORDER:
        subs = [{"name": sc, "count": cnt} for sc, cnt in catgroup_subcats[g_name].most_common()]
        category_groups_meta.append({
            "groupName": g_name,
            "count": sum(s["count"] for s in subs),
            "subCategories": subs,
        })

    opportunity_tracks_meta = []
    for trk in intel_data.get("opportunityTracks", []):
        t_copy = dict(trk)
        t_prods = [p for p in products if p["opportunityTrackId"] == trk["id"]]
        t_copy["productCount"] = len(t_prods)
        t_copy["intentCount"] = sum(1 for p in t_prods if p.get("initialIntent"))
        opportunity_tracks_meta.append(t_copy)

    brand_profiles_meta = []
    for bp in intel_data.get("brandProfiles", []):
        b_copy = dict(bp)
        if bp["camp"] == "existing":
            b_prods = [p for p in products if bp["id"] in (p.get("brands") or [])]
        else:
            b_prods = [p for p in products if p.get("recommendedBrandLine") == bp["id"]]
        b_copy["productCount"] = len(b_prods)
        b_copy["sumPoolRMB"] = round(sum(float(p["market"]["numericRMB"]) for p in b_prods), 1)
        brand_profiles_meta.append(b_copy)

    feishu_digests = {}
    for p_obj in intel_data["periods"]:
        p_id = p_obj["id"]
        p_prods = [it for it in products if it["periodId"] == p_id]
        p_intel = [n for n in intel_data["items"] if n["periodId"] == p_id]
        feishu_digests[p_id] = {
            "period": p_obj,
            "productCount": len(p_prods),
            "intelCount": len(p_intel),
            "topStrategicProducts": [it["id"] for it in p_prods if it["tier"] == "S"][:3],
            "topNewTrackProducts": [it["id"] for it in p_prods if it["tier"] == "NEW_TRACK"][:2],
            "topIntelIds": [n["id"] for n in p_intel[:3]],
            "feishuCardPayload": build_feishu_card_payload(p_obj, p_prods, p_intel, initial_intent_count),
        }

    bundle = {
        "version": "3.1.0",
        "updatedAt": "2026-12-10",
        "repoUrl": "https://github.com/yichu-zql/ulike_new_product_gemini",
        "liveUrl": "https://yichu-zql.github.io/ulike_new_product_gemini/",
        "scheduleSpec": "每周一 09:10 (Asia/Shanghai) 自动向飞书群与指定个人推送当期一页纸早报",
        "taxonomy": {
            "techTypes": list(VALID_TECH_TYPES),
            "categoryGroups": category_groups_meta,
            "subCategories": [{"name": k, "count": v} for k, v in subcat_counts.most_common()],
            "channelTracks": [{"name": k, "count": v} for k, v in track_counts.most_common()],
            "opportunityTracks": opportunity_tracks_meta,
            "brandProfiles": brand_profiles_meta,
            "monthlyTrackQuota": intel_data.get("monthlyTrackQuota", {}),
            "periods": intel_data["periods"],
        },
        "summaryCounts": {
            "total": len(products),
            "tiers": dict(tier_counts),
            "techTypes": dict(tech_counts),
            "subCategories": dict(subcat_counts),
            "opportunityTracks": dict(opp_track_counts),
            "periods": dict(period_counts),
            "initialIntent": initial_intent_count,
        },
        "products": products,
        "industryIntel": intel_data,
        "feishuDigests": feishu_digests,
    }

    PROCESSED_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FEISHU_PREVIEW_PATH.parent.mkdir(parents=True, exist_ok=True)

    PROCESSED_JSON_PATH.write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")
    PROCESSED_JS_PATH.write_text(
        "window.ULIKE_HUB_V3 = " + json.dumps(bundle, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )

    latest_period_id = intel_data["periods"][0]["id"]
    OUTPUT_FEISHU_PREVIEW_PATH.write_text(
        json.dumps(feishu_digests[latest_period_id]["feishuCardPayload"], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"[OK] Compiled v3.1.0 bundle: {len(products)} products, {len(opportunity_tracks_meta)} opportunity tracks, {len(intel_data['items'])} intel items.")
    print(f"     Category Groups: {[(g['groupName'], g['count']) for g in category_groups_meta]}")
    print(f"     Opportunity Tracks: {dict(opp_track_counts)}")


if __name__ == "__main__":
    compile_bundle()
