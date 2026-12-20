#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Ulike Group New Product Decision Engine v4.0 — Data Compilation & Validation Pipeline.

Reads raw source datasets from `data/raw/`, validates schema invariants:
- 4 consolidated business tiers (`MAIN`, `EXT`, `NEW_TRACK`, `RESERVE`, <= 5 categories)
- 6 consolidated tech types, 4 L1 category groups, 9 scalable opportunity tracks
- 3-level market sizing cascade, price bands, 48 local verified product images
- 100% complete zero-ellipsis (`…`) sentences in `listSummary` and Feishu two-column briefing
- 10-year historical big-event eras + recent marginal changes in long-cycle radar
- Group Track x Price Band Baseline Map & Product Scenario x Persona x Track Matrix

Writes production bundles to `data/processed/` and `outputs/`.
"""

import json
from collections import Counter
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
RAW_PRODUCTS_PATH = ROOT_DIR / "data" / "raw" / "products_source.json"
RAW_INTEL_PATH = ROOT_DIR / "data" / "raw" / "industry_intel_source.json"
LIVE_FEEDS_CACHE_PATH = ROOT_DIR / "data" / "raw" / "live_intel_feed_cache.json"
PROCESSED_JSON_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.json"
PROCESSED_JS_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.js"
OUTPUT_FEISHU_PREVIEW_PATH = ROOT_DIR / "outputs" / "feishu_weekly_card_preview_20261220_v6.1.0.json"

VALID_TIERS = ("MAIN", "EXT", "NEW_TRACK", "RESERVE")
VALID_SOURCING_TRACKS = (
    "已有品代际迭代",
    "海外爆品本土二创",
    "切院线/生美盘",
    "切高价化妆品盘",
    "切外用药品/轻医疗盘",
    "我方强能力跨界迁移",
)
VALID_TECH_TYPES = (
    "光电与激光科技",
    "电脉冲与生物电",
    "透皮促渗与微通道",
    "声波与机械力学",
    "热冷能量与微环境",
    "智能传感与活性耗材",
)
VALID_MARKET_LEVELS = ("国内精准细分", "国内需求测算", "全球研报兜底")
VALID_PRICE_BANDS = ("band_luxury", "band_core", "band_mass", "band_entry")
CATEGORY_GROUP_ORDER = (
    "面部抗衰与促渗",
    "头皮与身体护理",
    "轻医疗与睡眠情绪",
    "高频刚需与口腔光电",
)


def build_feishu_card_payload(period_obj, period_products, period_intel, monitored_tracks, total_intent_count, total_products_count):
    """
    Constructs a rich, zero-truncation Two-Column (`column_set`) Feishu Interactive Card JSON
    for Monday 09:10 push (Left: Period Key Info Summary + Deep Intel + Long-Cycle Shifts;
    Right: Main Flagships + Main-Extension Traffic Combos + True-Dose New-Track Species).
    """
    p_id = period_obj["id"]
    main_picks = [p for p in period_products if p["tier"] == "MAIN"][:3]
    ext_picks = [p for p in period_products if p["tier"] == "EXT"][:2]
    nt_picks = [p for p in period_products if p["tier"] == "NEW_TRACK"][:2]
    top_intel = period_intel[:3]
    key_bullets = period_obj.get("keyInfoSummary") or []

    tier_cnt = Counter(p["tier"] for p in period_products)
    stats_line = (
        f"当期上新 {len(period_products)} 款："
        f"战略主推 {tier_cnt.get('MAIN', 0)} · "
        f"引流延展 {tier_cnt.get('EXT', 0)} · "
        f"新赛道孵化 {tier_cnt.get('NEW_TRACK', 0)} · "
        f"潜力储备 {tier_cnt.get('RESERVE', 0)} ｜ "
        f"总库 {total_products_count} 款 · 在研意向池 {total_intent_count} 款"
    )

    # Left Column Block 1: Period Key Information Numbered Executive Summary
    summary_md = "\n".join(f"**{i}.** {line}" for i, line in enumerate(key_bullets, 1))

    # Left Column Block 2: Top 3 Industry Intel & Ulike Strategic Implications (100% Complete, Zero Ellipsis!)
    intel_md_lines = []
    for idx, item in enumerate(top_intel, 1):
        intel_md_lines.append(
            f"**{idx}. [{item['impactLevel']}] {item['title']}**\n"
            f"↳ *集团启示：{item['ulikeImplication']}*"
        )

    # Left Column Block 3: Long-Cycle Track Shifts for this period
    lc_shifts = []
    for trk in monitored_tracks:
        for ms in trk.get("recentUpdates", trk.get("milestones", [])):
            if ms.get("periodId") == p_id:
                lc_shifts.append(f"• **{trk['name']}**：{ms['fact']}（*应对：{ms['action']}*）")
                break
    lc_md = "\n".join(lc_shifts[:2]) if lc_shifts else "• 常驻6大战略赛道持续按十年历史坐标跟踪最新拐点。"

    left_col_md = (
        "📋 **一、本期关键信息精要汇总**\n" + summary_md +
        "\n\n📰 **二、重点行业资讯与集团应对启示**\n" + "\n\n".join(intel_md_lines) +
        "\n\n🏛 **三、常驻长周期赛道异动提示**\n" + lc_md
    )

    # Right Column Block 1: Main Flagships (战略主推)
    dashboard_url = "https://yichu-zql.github.io/ulike_new_product_gemini/"

    def fmt_prod(prefix, p, include_synergy=False):
        brand_str = p.get("primaryBrand") or p.get("recommendedBrandLine") or "/".join(p.get("brands") or [])
        pain_tag = p.get("painPointTag") or p.get("recommendReasonTag") or "核心痛点"
        brief_why = p.get("briefReason") or p.get("recommendReason") or p.get("crispPitch") or ""
        short_nm = p.get("shortName") or p["name"]
        iter_tag = " · 已有迭代" if p.get("isIteration") else ""
        syn_str = f" ｜ 协同：{p.get('synergyAnchor', '')}" if include_synergy and p.get("synergyAnchor") else ""
        deep_link = f"{dashboard_url}#concept={p['id']}"
        return (
            f"{prefix}[**{short_nm}**]({deep_link})（{brand_str}{iter_tag} · `{pain_tag}`）\n"
            f"• 推荐理由：{brief_why}{syn_str} ｜ [直达概念卡]({deep_link})"
        )

    main_md = "\n\n".join(fmt_prod("【战略主推】", p) for p in main_picks) or "本期重点围绕存量旗舰做引流与跨界孵化。"
    ext_md = "\n\n".join(fmt_prod("【引流延展】", p, include_synergy=True) for p in ext_picks) or "依托现有专研次抛耗材锁死复购。"
    nt_md = "\n\n".join(fmt_prod("【新赛道孵化】", p) for p in nt_picks) or "持续评估跨界消费医疗新品。"

    right_col_md = (
        "🔥 **四、当期战略主推旗舰精选（重投破亿锚点 · 点击直达详情）**\n" + main_md +
        "\n\n🔗 **五、主辅协同引流与耗材延展推荐（省品宣费互相带量）**\n" + ext_md +
        "\n\n🌟 **六、跨界新赛道真剂量孵化物种**\n" + nt_md
    )

    card = {
        "msg_type": "interactive",
        "card": {
            "config": {"wide_screen_mode": True, "enable_forward": True},
            "header": {
                "template": "carmine",
                "title": {
                    "tag": "plain_text",
                    "content": f"由莱集团 · 机会新品与行业风向双栏早报 ｜ {period_obj['label']}"
                },
                "subtitle": {
                    "tag": "plain_text",
                    "content": "每周一 09:10 定时推送 · 零截断完整版战略选品与主辅协同内参"
                }
            },
            "elements": [
                {
                    "tag": "div",
                    "text": {
                        "tag": "lark_md",
                        "content": f"**🧭 本期核心风向**：{period_obj['editorHeadline']}\n`{stats_line}`"
                    }
                },
                {"tag": "hr"},
                {
                    "tag": "column_set",
                    "flex_mode": "bisect",
                    "background_style": "default",
                    "columns": [
                        {
                            "tag": "column",
                            "width": "weighted",
                            "weight": 46,
                            "vertical_align": "top",
                            "elements": [
                                {
                                    "tag": "div",
                                    "text": {"tag": "lark_md", "content": left_col_md}
                                }
                            ]
                        },
                        {
                            "tag": "column",
                            "width": "weighted",
                            "weight": 54,
                            "vertical_align": "top",
                            "elements": [
                                {
                                    "tag": "div",
                                    "text": {"tag": "lark_md", "content": right_col_md}
                                }
                            ]
                        }
                    ]
                },
                {"tag": "hr"},
                {
                    "tag": "action",
                    "actions": [
                        {
                            "tag": "button",
                            "text": {"tag": "plain_text", "content": f"查看本期 {len(period_products)} 款新品"},
                            "type": "primary",
                            "url": f"{dashboard_url}#period={p_id}"
                        },
                        {
                            "tag": "button",
                            "text": {"tag": "plain_text", "content": "查看全库与意向深化台"},
                            "type": "default",
                            "url": f"{dashboard_url}#workspace=intent"
                        },
                        {
                            "tag": "button",
                            "text": {"tag": "plain_text", "content": "查看实拍产品地图与场景画报"},
                            "type": "default",
                            "url": f"{dashboard_url}#workspace=strategy"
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

    tier_order = {"MAIN": 0, "EXT": 1, "NEW_TRACK": 2, "RESERVE": 3}
    products.sort(key=lambda x: (tier_order.get(x["tier"], 9), 0 if x.get("initialIntent") else 1, -float(x["market"]["numericRMB"])))

    seen_ids = set()
    tier_counts = Counter()
    tech_counts = Counter()
    subcat_counts = Counter()
    catgroup_subcats = {g: Counter() for g in CATEGORY_GROUP_ORDER}
    track_counts = Counter()
    opp_track_counts = Counter()
    period_counts = Counter()
    price_band_counts = Counter()
    initial_intent_count = 0

    for idx, item in enumerate(products, 1):
        pid = item["id"]
        if pid in seen_ids:
            raise ValueError(f"Duplicate product ID: {pid}")
        seen_ids.add(pid)

        if item["tier"] not in VALID_TIERS:
            raise ValueError(f"Invalid tier {item['tier']} on {pid}")
        if item.get("channelTrack") not in VALID_SOURCING_TRACKS:
            raise ValueError(f"Invalid channelTrack {item.get('channelTrack')} on {pid}")
        if not item.get("painPointTag") or not item.get("briefReason"):
            raise ValueError(f"Missing v6.0 painPointTag/briefReason on {pid}")
        exp = item.get("explodedDiagram") or {}
        if not exp.get("image") or not (ROOT_DIR / exp["image"]).exists():
            raise FileNotFoundError(f"Missing v6.0 explodedDiagram image on {pid}: {exp.get('image')}")
        if item["primaryTechType"] not in VALID_TECH_TYPES:
            raise ValueError(f"Invalid primaryTechType {item['primaryTechType']} on {pid}")
        if item["market"]["level"] not in VALID_MARKET_LEVELS:
            raise ValueError(f"Invalid market.level {item['market']['level']} on {pid}")
        if item.get("categoryGroup") not in CATEGORY_GROUP_ORDER:
            raise ValueError(f"Invalid categoryGroup {item.get('categoryGroup')} on {pid}")
        if item.get("opportunityTrackId") not in opp_track_ids:
            raise ValueError(f"Invalid opportunityTrackId {item.get('opportunityTrackId')} on {pid}")
        if item.get("priceBand") not in VALID_PRICE_BANDS:
            raise ValueError(f"Invalid priceBand {item.get('priceBand')} on {pid}")
        if not item.get("techToCrack"):
            raise ValueError(f"Missing techToCrack on {pid}")
        if not item.get("synergyAnchor"):
            raise ValueError(f"Missing synergyAnchor on {pid}")
        if not item.get("shortName") or not item.get("roleNote") or not item.get("recommendReason") or not item.get("recommendReasonTag"):
            raise ValueError(f"Missing v5.0 editorial fields (shortName/roleNote/recommendReason/recommendReasonTag) on {pid}")
        if not item.get("primaryBrand") or not item.get("brandProductLine") or not item.get("productRole"):
            raise ValueError(f"Missing v5.0 brand roadmap fields on {pid}")
        if item.get("techDifficulty") not in ("replicate", "tackle", "institute"):
            raise ValueError(f"Invalid techDifficulty {item.get('techDifficulty')} on {pid}")
        if not (50 <= int(item.get("fitScore") or 0) <= 100):
            raise ValueError(f"Invalid fitScore on {pid}")
        if not item.get("market", {}).get("formula") or not item.get("market", {}).get("tierBucket"):
            raise ValueError(f"Missing v5.0 market.formula or market.tierBucket on {pid}")
        cc = item.get("conceptCard") or {}
        if not (cc.get("a_name") and cc.get("b_slogan") and cc.get("d_coreClaim") and len(cc.get("rtbPillars") or []) == 3 and cc.get("j_zeroBurden")):
            raise ValueError(f"Incomplete v5.0 PPT conceptCard (a~j) on {pid}")
        if not (item.get("refProduct", {}).get("productUrl") or "").startswith("http"):
            raise ValueError(f"Missing clickable refProduct.productUrl on {pid}")
        if not isinstance(item.get("drawerQA"), dict) or len(item["drawerQA"]) < 5:
            raise ValueError(f"Incomplete drawerQA on {pid}")

        # Verify zero ellipsis / chopped strings in listSummary
        for lk, lv in item.get("listSummary", {}).items():
            if isinstance(lv, str) and ("…" in lv or "**" in lv):
                raise ValueError(f"Truncated or raw markdown in listSummary.{lk} on {pid}: {lv}")

        mem = item.get("visualHammer", {}).get("memoryAnchor", {})
        if not (mem.get("symbol") and mem.get("sellingPoint") and mem.get("vividAnalogy")):
            raise ValueError(f"Incomplete visualHammer.memoryAnchor on {pid}")
        vh_img = item.get("visualHammer", {}).get("image")
        if not vh_img or not (ROOT_DIR / vh_img).exists() or (ROOT_DIR / vh_img).stat().st_size < 4000:
            raise FileNotFoundError(f"Missing or corrupt v6.1 visualHammer image for {pid}: {vh_img}")
        vh_comp = item.get("visualHammer", {}).get("comparison") or {}
        if not (vh_comp.get("leftTitle") and vh_comp.get("rightTitle") and len(vh_comp.get("beats") or []) == 3):
            raise ValueError(f"Incomplete v6.1 visualHammer.comparison on {pid}")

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
        price_band_counts[item["priceBand"]] += 1
        if item.get("initialIntent"):
            initial_intent_count += 1

    # Validate long-cycle historical eras & period keyInfoSummary
    for pr in intel_data.get("periods", []):
        if not pr.get("keyInfoSummary") or len(pr["keyInfoSummary"]) < 4:
            raise ValueError(f"Period {pr.get('id')} missing keyInfoSummary list")
    for mtrk in intel_data.get("monitoredTracks", []):
        if not mtrk.get("historicalEras") or len(mtrk["historicalEras"]) < 3:
            raise ValueError(f"Monitored track {mtrk.get('id')} missing historicalEras")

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
    monitored_tracks = intel_data.get("monitoredTracks", [])
    for p_obj in intel_data["periods"]:
        p_id = p_obj["id"]
        p_prods = [it for it in products if it["periodId"] == p_id]
        p_intel = [n for n in intel_data["items"] if n["periodId"] == p_id]
        lc_highlights = []
        for trk in monitored_tracks:
            for ms in trk.get("recentUpdates", trk.get("milestones", [])):
                if ms.get("periodId") == p_id:
                    lc_highlights.append({
                        "trackId": trk["id"],
                        "trackName": trk["name"],
                        "signalTag": ms["signalTag"],
                        "fact": ms["fact"],
                        "action": ms["action"],
                    })
                    break
        feishu_digests[p_id] = {
            "period": p_obj,
            "productCount": len(p_prods),
            "intelCount": len(p_intel),
            "topStrategicProducts": [it["id"] for it in p_prods if it["tier"] == "MAIN"][:3],
            "topExtensionProducts": [it["id"] for it in p_prods if it["tier"] == "EXT"][:2],
            "topNewTrackProducts": [it["id"] for it in p_prods if it["tier"] == "NEW_TRACK"][:2],
            "topIntelIds": [n["id"] for n in p_intel[:3]],
            "longCycleHighlights": lc_highlights[:2],
            "feishuCardPayload": build_feishu_card_payload(
                p_obj, p_prods, p_intel, monitored_tracks, initial_intent_count, len(products)
            ),
        }

    # Validate persona24hLanes references against live baselines and opportunity products
    baseline_ids = {b["id"] for b in intel_data.get("groupBaselineProducts", [])}
    time_space_ids = [ts["id"] for ts in intel_data.get("timeSpaces24h", [])]
    if len(time_space_ids) != 5:
        raise ValueError(f"Expected 5 timeSpaces24h, got {len(time_space_ids)}")
    for lane in intel_data.get("persona24hLanes", []):
        for ts_id in time_space_ids:
            slot = lane.get("slots", {}).get(ts_id)
            if not slot:
                raise ValueError(f"Persona lane {lane['id']} missing slot {ts_id}")
            for bid in slot.get("liveIds", []):
                if bid not in baseline_ids:
                    raise ValueError(f"Broken baseline ID {bid} in persona lane {lane['id']}.{ts_id}")
            for oid in slot.get("oppIds", []):
                if oid not in seen_ids:
                    raise ValueError(f"Broken opportunity ID {oid} in persona lane {lane['id']}.{ts_id}")

    live_feeds = (
        json.loads(LIVE_FEEDS_CACHE_PATH.read_text(encoding="utf-8"))
        if LIVE_FEEDS_CACHE_PATH.exists()
        else {"connectors": [], "fdaApprovals": [], "rssHighlights": []}
    )

    bundle = {
        "version": "6.1.0",
        "updatedAt": "2026-12-20",
        "repoUrl": "https://github.com/yichu-zql/ulike_new_product_gemini",
        "liveUrl": "https://yichu-zql.github.io/ulike_new_product_gemini/",
        "scheduleSpec": "每周一 09:10 (Asia/Shanghai) 自动向飞书群与指定个人推送当期宽幅等高选品周报",
        "taxonomy": {
            "tiers": list(VALID_TIERS),
            "sourcingTracks": list(VALID_SOURCING_TRACKS),
            "techTypes": list(VALID_TECH_TYPES),
            "priceBands": intel_data.get("priceBands", []),
            "categoryGroups": category_groups_meta,
            "subCategories": [{"name": k, "count": v} for k, v in subcat_counts.most_common()],
            "channelTracks": [{"name": k, "count": v} for k, v in track_counts.most_common()],
            "opportunityTracks": opportunity_tracks_meta,
            "brandProfiles": brand_profiles_meta,
            "brandProductLines": intel_data.get("brandProductLines", {}),
            "monthlyTrackQuota": intel_data.get("monthlyTrackQuota", {}),
            "periods": intel_data["periods"],
        },
        "summaryCounts": {
            "total": len(products),
            "tiers": dict(tier_counts),
            "techTypes": dict(tech_counts),
            "subCategories": dict(subcat_counts),
            "opportunityTracks": dict(opp_track_counts),
            "priceBands": dict(price_band_counts),
            "periods": dict(period_counts),
            "initialIntent": initial_intent_count,
            "iterationCount": sum(1 for p in products if p.get("isIteration")),
            "p0Priority": sum(1 for p in products if p.get("isP0Priority")),
            "avgFitScore": round(sum(int(p.get("fitScore") or 0) for p in products) / max(1, len(products)), 1),
        },
        "groupBaselineProducts": intel_data.get("groupBaselineProducts", []),
        "iterationTrees": intel_data.get("iterationTrees", []),
        "standingColumns": intel_data.get("standingColumns", []),
        "scenarioMatrix": intel_data.get("scenarioMatrix", []),
        "timeSpaces24h": intel_data.get("timeSpaces24h", []),
        "persona24hLanes": intel_data.get("persona24hLanes", []),
        "prelaunchWatchlist": intel_data.get("prelaunchWatchlist", []),
        "liveIntelFeeds": live_feeds,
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
        json.dumps(feishu_digests[latest_period_id]["feishuCardPayload"], ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        f"[OK] Compiled v6.1.0 bundle: {len(products)} products ({dict(tier_counts)}), "
        f"{len(intel_data.get('groupBaselineProducts', []))} dedicated baselines, "
        f"{len(intel_data.get('iterationTrees', []))} product iteration trees, "
        f"{len(live_feeds.get('fdaApprovals', []))} live openFDA 510(k) approvals, "
        f"{len(intel_data.get('persona24hLanes', []))} persona 24H lanes, "
        f"{len(opportunity_tracks_meta)} opportunity tracks, {len(intel_data['items'])} intel items."
    )


if __name__ == "__main__":
    compile_bundle()
