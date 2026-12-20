import json
import re
import unittest
from collections import Counter
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
BUNDLE_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.json"
ASSETS_DIR = ROOT_DIR / "assets" / "products"
BASELINES_DIR = ROOT_DIR / "assets" / "baselines"
OUTPUTS_DIR = ROOT_DIR / "outputs"


class TestDataAndRepoIntegrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
        cls.products = cls.bundle["products"]
        cls.intel = cls.bundle["industryIntel"]

    def test_v6_consolidated_four_tiers_and_counts(self):
        self.assertEqual(self.bundle["version"], "6.1.0")
        self.assertEqual(len(self.products), 51, "Total deduplicated opportunity products must be 51 in v6.1.0")
        tiers = Counter(p["tier"] for p in self.products)
        self.assertLessEqual(len(tiers), 5, "Consolidated business categories must be <= 5")
        self.assertEqual(set(tiers.keys()), {"MAIN", "EXT", "NEW_TRACK", "RESERVE"})
        self.assertGreaterEqual(tiers["MAIN"], 20)
        self.assertGreaterEqual(tiers["EXT"], 14)
        self.assertGreaterEqual(tiers["NEW_TRACK"], 9)
        self.assertGreaterEqual(tiers["RESERVE"], 4)

        # Week 4 full 25-SKU roster: 5 per camp
        w4 = [p for p in self.products if p["periodId"] == "2026-12-19-w4"]
        self.assertEqual(len(w4), 25, "Week 4 must contain exact 25 SKUs")
        w4_brands = Counter(p["primaryBrand"] for p in w4)
        for br in ("Ulike", "极萌", "金茉", "术原", "新赛道孵化"):
            self.assertEqual(w4_brands[br], 5, f"Week 4 must have 5 SKUs for {br}")

        # 6 canonical sourcing tracks
        sourcing_set = {p["channelTrack"] for p in self.products}
        self.assertEqual(
            sourcing_set,
            {"已有品代际迭代", "海外爆品本土二创", "切院线/生美盘", "切高价化妆品盘", "切外用药品/轻医疗盘", "我方强能力跨界迁移"},
        )
        self.assertGreaterEqual(sum(1 for p in self.products if p.get("isIteration")), 8)

        # Product iteration trees (13 x 3 = 39 dedicated directionConceptCards) & 4 standing intel columns
        trees = self.bundle.get("iterationTrees") or []
        self.assertEqual(len(trees), 13, "Must provide 13 focused product iteration trees")
        for t in trees:
            self.assertEqual(len(t.get("directions") or []), 3, f"Each iteration tree needs 3 upgrade directions: {t['id']}")
            for d in t["directions"]:
                dcc = d.get("directionConceptCard") or {}
                self.assertTrue(dcc.get("a_name") and dcc.get("b_slogan") and len(dcc.get("rtbPillars") or []) == 3,
                                f"Missing dedicated directionConceptCard on {t['id']} -> {d.get('nextName')}")
        self.assertEqual(len(self.bundle.get("standingColumns") or []), 4, "Must expose exact 4 permanent standing intel columns")

    def test_v61_visual_hammers_exploded_b2b_clean_and_zero_cuisi(self):
        # 1. All 51 SKUs have unique 1:1 action-contrast visual-hammer photo + 3-beat comparison overlay
        vh_dir = ROOT_DIR / "assets" / "visual_hammers"
        referenced_vh = set()
        used_exploded = set()
        strict_b2b = ("复购", "清退", "换机盘", "510(k)", "NMPA", "客单", "核心画像", "护城河", "精准卡位", "GMV", "引流", "拉新", "三类证")
        bpl = self.bundle["taxonomy"]["brandProductLines"]
        for p in self.products:
            pid = p["id"]
            vh_rel = p["visualHammer"].get("image") or ""
            self.assertEqual(vh_rel, f"assets/visual_hammers/{pid}.jpg", f"Must have 1:1 visual hammer image on {pid}")
            self.assertTrue((ROOT_DIR / vh_rel).exists() and (ROOT_DIR / vh_rel).stat().st_size > 4000, f"Corrupt visual hammer {vh_rel}")
            referenced_vh.add(Path(vh_rel).name)
            comp = p["visualHammer"].get("comparison") or {}
            self.assertTrue(comp.get("leftTitle") and comp.get("rightTitle") and len(comp.get("beats") or []) == 3)

            exp_img = p["explodedDiagram"]["image"]
            self.assertTrue((ROOT_DIR / exp_img).exists(), f"Missing exploded diagram {exp_img}")
            used_exploded.add(Path(exp_img).name)

            # Pure consumer Concept Card check (ZERO B2B jargon!)
            cc_str = json.dumps(p["conceptCard"], ensure_ascii=False)
            for bad in strict_b2b:
                self.assertNotIn(bad, cc_str, f"B2B jargon '{bad}' leaked in {pid} conceptCard")

            # Zero Step-1 Roadmap brandProductLine orphans
            valid_lines = {x["name"] for x in bpl.get(p["primaryBrand"], [])}
            self.assertIn(p["brandProductLine"], valid_lines, f"Orphan roadmap line {p['brandProductLine']} on {pid}")

        actual_vh = {f.name for f in vh_dir.iterdir() if f.is_file() and not f.name.startswith(".")}
        self.assertEqual(referenced_vh, actual_vh, "assets/visual_hammers must match all 51 SKUs 1:1 with 0 orphans")
        self.assertEqual(len(used_exploded), 8, f"All 8 exploded hardware archetypes must be utilized, got {used_exploded}")

        # 2. All 4 periods have 4 non-empty standing columns & 3 editionGuides
        for pr in self.intel["periods"]:
            eg = pr.get("editionGuides") or {}
            self.assertTrue(eg.get("ed1") and eg.get("ed2") and eg.get("ed3"), f"Missing editionGuides on {pr['id']}")
            cols_present = {it.get("standingCol") for it in self.intel["items"] if it["periodId"] == pr["id"]}
            self.assertEqual(cols_present, {"reg", "giant", "tech", "trend"}, f"Missing standing intel column on {pr['id']}: {cols_present}")

        # 3. Zero occurrences of 崔斯 / 萃斯 across src/, index.html, data/
        for check_path in [ROOT_DIR / "index.html", BUNDLE_PATH] + list((ROOT_DIR / "src").rglob("*")):
            if check_path.is_file() and check_path.suffix in (".html", ".js", ".css", ".json", ".py"):
                txt = check_path.read_text(encoding="utf-8", errors="ignore")
                self.assertNotIn("崔斯", txt, f"Found forbidden '崔斯' in {check_path.relative_to(ROOT_DIR)}")
                self.assertNotIn("萃斯", txt, f"Found forbidden '萃斯' in {check_path.relative_to(ROOT_DIR)}")

    def test_v5_quality_elevation_replacements_and_concept_cards(self):
        prod_map = {p["id"]: p for p in self.products}
        for retired in (
            "new-kegg-pelvic-fertility",
            "new-refa-ion-scalp-brush",
            "new-pmd-kiss-lip",
            "new-pmd-wave-spatula",
            "new-niostem-bioelectric",
            "new-pmd-clean-body",
            "new-loreal-airlight-dryer",
        ):
            self.assertNotIn(retired, prod_map, f"Retired/launched SKU must not exist in v5.0: {retired}")

        for added in (
            "new-currentbody-neck",
            "new-irestore-elite",
            "new-lightstim-acne",
        ):
            self.assertIn(added, prod_map, f"Missing new TOP benchmark SKU: {added}")
            self.assertGreaterEqual(prod_map[added]["fitScore"], 85, f"New TOP SKU must score >=85: {added}")

        valid_diff = {"replicate", "tackle", "institute"}
        valid_buckets = {"第一梯队 (≥20亿)", "第二梯队 (10–20亿)", "第三梯队 (<10亿)"}
        for p in self.products:
            pid = p["id"]
            self.assertGreaterEqual(int(p.get("fitScore") or 0), 70, f"Low fitScore on {pid}")
            self.assertLessEqual(int(p.get("fitScore") or 0), 100, f"Out-of-range fitScore on {pid}")
            self.assertIn(p.get("techDifficulty"), valid_diff, f"Invalid techDifficulty on {pid}")
            self.assertTrue(p.get("primaryBrand"), f"Missing primaryBrand on {pid}")
            self.assertTrue(p.get("productRole"), f"Missing productRole on {pid}")
            self.assertTrue(p["market"].get("formula"), f"Missing 3-step market.formula on {pid}")
            self.assertIn(p["market"].get("tierBucket"), valid_buckets, f"Invalid market.tierBucket on {pid}")

            cc = p.get("conceptCard") or {}
            for k in ("a_name", "b_slogan", "c_insightTitle", "c_oldPain", "c_solution", "d_coreClaim", "e_usageFreq", "f_formCaption", "j_zeroBurden"):
                self.assertTrue(cc.get(k), f"Missing conceptCard.{k} on {pid}")
            self.assertGreaterEqual(len(cc.get("rtbPillars") or []), 3, f"Need >=3 RTB pillars on {pid}")

        feeds = self.bundle.get("liveIntelFeeds") or {}
        self.assertEqual(len(feeds.get("connectors") or []), 5, "Must expose 5 authoritative intel connectors")
        self.assertGreaterEqual(len(feeds.get("fdaApprovals") or []), 5, "Must include live openFDA 510(k) approvals")
        self.assertGreaterEqual(len(self.bundle.get("prelaunchWatchlist") or []), 3, "Must track >=3 prelaunch items")

    def test_true_dose_replacements_and_main_ext_synergy(self):
        prod_map = {p["id"]: p for p in self.products}
        self.assertNotIn("nt-phototherapy-mirror", prod_map)
        self.assertNotIn("nt-microbubble-led-shower", prod_map)
        self.assertNotIn("new-loreal-airlight-dryer", prod_map, "Launched Ulike hair dryer must not sit in opportunity products")
        self.assertIn("nt-periodontal-gum-tray", prod_map)
        self.assertIn("nt-pelvic-nir-belt", prod_map)

        tray = prod_map["nt-periodontal-gum-tray"]
        belt = prod_map["nt-pelvic-nir-belt"]
        self.assertEqual(tray["tier"], "NEW_TRACK")
        self.assertEqual(belt["tier"], "NEW_TRACK")
        self.assertIn("660/810nm", tray["name"])
        self.assertIn("850nm", belt["name"])

        comb = prod_map["nt-redlight-straightener"]
        self.assertEqual(comb["tier"], "EXT", "Styling comb must be EXT traffic driver for existing ¥1,299 hair dryer")
        self.assertIn("1,299", comb["synergyAnchor"])

        # Verify calibrated Main pricing ladders
        self.assertEqual(prod_map["sy-hydra-pen"]["recommendedPriceRMB"], 1299)
        self.assertEqual(prod_map["new-droplette-mist"]["recommendedPriceRMB"], 1699)

        # Verify exact 3 unlaunched weekly spotlight picks
        spots = [p for p in self.products if p.get("isWeeklySpotlight") is True]
        self.assertEqual(len(spots), 3, "Must have exactly 3 distinct-angle weekly spotlight picks")
        for sp in spots:
            self.assertTrue(sp.get("spotlightAngle") or sp.get("editorAngle"))

        # Verify single-source-of-truth v6.0 editorial fields, exploded diagrams & clickable productUrl across all products
        prod_ids = set(prod_map.keys())
        for p in self.products:
            self.assertTrue(p.get("shortName") and len(p["shortName"]) <= 18, f"Bad shortName on {p['id']}")
            self.assertTrue(p.get("roleNote"), f"Missing roleNote on {p['id']}")
            self.assertTrue(p.get("recommendReason"), f"Missing recommendReason on {p['id']}")
            self.assertTrue(p.get("painPointTag") and p.get("briefReason"), f"Missing v6.0 painPointTag/briefReason on {p['id']}")
            self.assertTrue(p.get("explodedDiagram", {}).get("image"), f"Missing explodedDiagram on {p['id']}")
            self.assertTrue((ROOT_DIR / p["explodedDiagram"]["image"]).exists(), f"Missing exploded image on {p['id']}")
            self.assertTrue(
                (p.get("refProduct", {}).get("productUrl") or "").startswith("http"),
                f"Missing clickable refProduct.productUrl on {p['id']}",
            )
            self.assertEqual(len(p.get("drawerQA") or {}), 5, f"Must have 5 QA items on {p['id']}")
            if p.get("siblingProductId"):
                self.assertIn(p["siblingProductId"], prod_ids)

    def test_initial_17_intent_baseline(self):
        intent_items = [p for p in self.products if p.get("initialIntent") is True]
        self.assertEqual(len(intent_items), 17, "Must preserve exact 17 initial selected intent items")

    def test_consolidated_tech_types_at_most_six(self):
        techs = {p["primaryTechType"] for p in self.products}
        self.assertEqual(len(techs), 6)

    def test_new_track_rules_and_no_pure_mens(self):
        nt_items = [p for p in self.products if p["tier"] == "NEW_TRACK"]
        latest_pid = self.intel["periods"][0]["id"]
        latest_nt = [p for p in nt_items if p["periodId"] == latest_pid]
        self.assertGreaterEqual(len(latest_nt), 3, "Latest weekly period must include >= 3 new-track items")

        for item in nt_items:
            self.assertIn("新赛道孵化", item["brands"])
            meta = item.get("newTrackMeta") or {}
            for key in ("trackName", "trackPositioning", "groupSynergy", "whyIndependentBrand"):
                self.assertTrue(meta.get(key), f"Missing newTrackMeta.{key} on {item['id']}")
            combined = json.dumps(item, ensure_ascii=False)
            self.assertNotIn("男士理容", combined, f"Pure men's track must be excluded: {item['id']}")

    def test_product_11col_zero_truncation_and_synergy_fields(self):
        valid_levels = {"国内精准细分", "国内需求测算", "全球研报兜底"}
        valid_bands = {"band_luxury", "band_core", "band_mass", "band_entry"}
        for p in self.products:
            pid = p["id"]
            self.assertIn(p["market"]["level"], valid_levels, f"Invalid market level on {pid}")
            self.assertGreater(float(p["market"]["numericRMB"]), 0)
            self.assertIn(p.get("priceBand"), valid_bands, f"Invalid priceBand on {pid}")
            self.assertGreater(int(p.get("recommendedPriceRMB") or 0), 0)
            self.assertTrue(p.get("synergyAnchor"), f"Missing synergyAnchor on {pid}")
            self.assertTrue(p["refProduct"]["brandModel"])
            self.assertTrue(p["refProduct"]["priceDisplay"])

            ls = p.get("listSummary") or {}
            for field in (
                "recommendReason",
                "designAndUsage",
                "targetAudienceShort",
                "sellingPoints",
                "growthRate",
                "userDemandLevel",
                "userDemandNote",
            ):
                val = ls.get(field)
                self.assertTrue(val, f"Missing listSummary.{field} on {pid}")
                self.assertNotIn("…", val, f"Truncated ellipsis in listSummary.{field} on {pid}")
                self.assertNotIn("**", val, f"Raw markdown in listSummary.{field} on {pid}")

            cb = p.get("categoryBreakthrough") or {}
            for field in ("oldBoundary", "newMotive", "newSpecies"):
                self.assertTrue(cb.get(field), f"Missing categoryBreakthrough.{field} on {pid}")

            self.assertTrue(p.get("categoryGroup"), f"Missing categoryGroup on {pid}")
            self.assertTrue(p.get("opportunityTrackId"), f"Missing opportunityTrackId on {pid}")
            self.assertTrue(p.get("techToCrack"), f"Missing techToCrack on {pid}")

            mem = p.get("visualHammer", {}).get("memoryAnchor") or {}
            self.assertTrue(
                mem.get("symbol", "").startswith("「") and mem.get("symbol", "").endswith("」"),
                f"Invalid memoryAnchor.symbol on {pid}",
            )
            self.assertTrue(mem.get("sellingPoint"), f"Missing memoryAnchor.sellingPoint on {pid}")
            self.assertTrue(mem.get("vividAnalogy"), f"Missing memoryAnchor.vividAnalogy on {pid}")

            self.assertEqual(len(p["definitionCard"]["steps"]), 4, f"Must have 4 UX steps on {pid}")
            self.assertTrue(p["visualHammer"]["liveExperiment"], f"Missing liveExperiment on {pid}")

    def test_product_map_baselines_and_scenario_matrix(self):
        prod_ids = {p["id"] for p in self.products}
        opp_ids = {t["id"] for t in self.bundle["taxonomy"]["opportunityTracks"]}
        band_ids = {b["id"] for b in self.bundle["taxonomy"]["priceBands"]}

        baselines = self.bundle.get("groupBaselineProducts") or []
        self.assertGreaterEqual(len(baselines), 11)
        base_ids = {b["id"]: b for b in baselines}
        self.assertIn("base-ulike-hairdryer", base_ids, "Launched Ulike 头皮光养吹风机 must be in baseline")
        self.assertEqual(base_ids["base-ulike-hairdryer"]["priceRMB"], 1299)
        for base in baselines:
            self.assertIn(base["opportunityTrackId"], opp_ids)
            self.assertIn(base["priceBand"], band_ids)
            self.assertEqual(base["status"], "in_market")
            self.assertTrue((ROOT_DIR / base["image"]).exists(), f"Missing baseline image {base['image']}")

        scenarios = self.bundle.get("scenarioMatrix") or []
        self.assertEqual(len(scenarios), 6)
        for scn in scenarios:
            self.assertTrue(scn.get("scenarioName"))
            self.assertTrue(scn.get("targetPersona"))
            self.assertTrue(scn.get("layoutVerdict"))
            self.assertIn(scn.get("primaryId"), prod_ids)
            self.assertIn(scn.get("secondaryId"), prod_ids)

        time_spaces = self.bundle.get("timeSpaces24h") or []
        lanes = self.bundle.get("persona24hLanes") or []
        self.assertEqual(len(time_spaces), 5, "Must define 5 real-life 24H physical time spaces")
        self.assertEqual(len(lanes), 4, "Must define 4 authentic high-value persona horizontal swimlanes")
        ts_ids = [t["id"] for t in time_spaces]
        for lane in lanes:
            for ts_id in ts_ids:
                slot = lane["slots"][ts_id]
                for bid in slot.get("liveIds", []):
                    self.assertIn(bid, base_ids)
                for oid in slot.get("oppIds", []):
                    self.assertIn(oid, prod_ids)

    def test_period_key_info_summaries_and_10yr_historical_eras(self):
        tax = self.bundle["taxonomy"]
        self.assertEqual(len(tax["categoryGroups"]), 4)
        self.assertEqual(sum(g["count"] for g in tax["categoryGroups"]), 51)
        self.assertGreaterEqual(len(tax["opportunityTracks"]), 9)

        for pr in self.intel["periods"]:
            summary = pr.get("keyInfoSummary") or []
            self.assertGreaterEqual(len(summary), 4, f"Period {pr['id']} must have >= 4 keyInfoSummary bullets")
            for bullet in summary:
                self.assertNotIn("…", bullet)

        radar_cat_ids = {c["id"] for c in self.intel["radarCategories"]}
        self.assertEqual(len(radar_cat_ids), 4)
        for trk in self.intel["monitoredTracks"]:
            self.assertIn(trk["radarCategory"], radar_cat_ids)
            self.assertIn(trk["lifecycleStage"], (1, 2, 3, 4))
            self.assertTrue(trk["oneLineVerdict"])
            self.assertTrue(trk["ulikeAction"])
            self.assertGreaterEqual(len(trk.get("historicalEras") or []), 4, f"Missing 10-yr eras on {trk['id']}")
            self.assertGreaterEqual(len(trk.get("recentUpdates") or []), 2, f"Missing recentUpdates on {trk['id']}")

    def test_all_47_product_and_11_baseline_images_valid_zero_orphans(self):
        referenced_prod = set()
        for p in self.products:
            rel_path = p["refProduct"]["image"]
            self.assertTrue(rel_path.startswith("assets/products/"), f"Product image must live in assets/products/: {rel_path}")
            referenced_prod.add(Path(rel_path).name)
            full_path = ROOT_DIR / rel_path
            self.assertTrue(full_path.exists(), f"Missing image {full_path}")
            raw = full_path.read_bytes()
            self.assertGreater(len(raw), 4000, f"Image too small / corrupt: {full_path}")
            is_valid_img = (
                raw.startswith(b"\x89PNG")
                or raw.startswith(b"\xff\xd8\xff")
                or (raw[:4] == b"RIFF" and raw[8:12] == b"WEBP")
            )
            self.assertTrue(is_valid_img, f"Invalid image magic header: {full_path}")

        actual_prod = {f.name for f in ASSETS_DIR.iterdir() if f.is_file() and not f.name.startswith(".")}
        self.assertEqual(referenced_prod, actual_prod, f"Orphan or missing product images: {actual_prod ^ referenced_prod}")

        # Dedicated group baseline images (100% zero competitor image reuse!)
        referenced_base = set()
        for b in self.bundle.get("groupBaselineProducts") or []:
            rel_path = b.get("image") or ""
            self.assertTrue(
                rel_path.startswith("assets/baselines/"),
                f"Baseline {b['id']} must use dedicated assets/baselines/ photo, not competitor photo: {rel_path}",
            )
            referenced_base.add(Path(rel_path).name)
            full_path = ROOT_DIR / rel_path
            self.assertTrue(full_path.exists(), f"Missing baseline image {rel_path}")
            raw = full_path.read_bytes()
            self.assertGreater(len(raw), 4000, f"Baseline image corrupt: {rel_path}")

        actual_base = {f.name for f in BASELINES_DIR.iterdir() if f.is_file() and not f.name.startswith(".")}
        self.assertEqual(referenced_base, actual_base, f"Orphan or missing baseline images: {actual_base ^ referenced_base}")

    def test_industry_intel_references_valid(self):
        prod_ids = {p["id"] for p in self.products}
        self.assertGreaterEqual(len(self.intel["periods"]), 3)
        self.assertEqual(len(self.intel["monitoredTracks"]), 6)
        self.assertGreaterEqual(len(self.intel["items"]), 15)

        for item in self.intel["items"]:
            self.assertTrue(item["title"])
            self.assertTrue(item["ulikeImplication"])
            self.assertIn(item.get("intelType"), ("observation", "news"))
            self.assertNotIn("…", item["title"])
            self.assertNotIn("…", item["ulikeImplication"])
            for rel_id in item.get("relatedProductIds", []):
                self.assertIn(rel_id, prod_ids, f"Broken relatedProductId {rel_id} in intel {item['id']}")

    def test_repo_file_naming_conventions(self):
        allowed_special = {"README.md", "CHANGELOG.md", ".nojekyll", ".env.example", ".github", ".gitignore", "__init__.py"}
        name_pattern = re.compile(r"^[a-z0-9][a-z0-9._-]*$")
        output_pattern = re.compile(r"^[a-z0-9-]+_[a-z0-9_-]+_\d{8}_v\d+\.\d+(\.\d+)?\.[a-z0-9]+$")

        project_roots = [ROOT_DIR / d for d in ("assets", "configs", "data", "docs", "outputs", "src", "tests")]
        for root_sub in project_roots:
            if not root_sub.exists():
                continue
            for path in root_sub.rglob("*"):
                if ".git" in path.parts or "__pycache__" in path.parts or path.name == ".DS_Store":
                    continue
                name = path.name
                if name in allowed_special:
                    continue
                self.assertRegex(
                    name,
                    name_pattern,
                    f"Path violates lowercase kebab/snake_case naming standard: {path.relative_to(ROOT_DIR)}",
                )

        for out_file in OUTPUTS_DIR.iterdir():
            if out_file.is_file():
                self.assertRegex(
                    out_file.name,
                    output_pattern,
                    f"Output file violates <module>_<desc>_<YYYYMMDD>_<version>.<ext>: {out_file.name}",
                )


if __name__ == "__main__":
    unittest.main()
