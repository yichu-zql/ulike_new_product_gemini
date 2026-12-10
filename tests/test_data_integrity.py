import json
import re
import unittest
from collections import Counter
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
BUNDLE_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.json"
ASSETS_DIR = ROOT_DIR / "assets" / "products"
OUTPUTS_DIR = ROOT_DIR / "outputs"


class TestDataAndRepoIntegrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
        cls.products = cls.bundle["products"]
        cls.intel = cls.bundle["industryIntel"]

    def test_product_matrix_counts_and_tiers(self):
        self.assertEqual(len(self.products), 48, "Total products must be 42 + 6 = 48")
        tiers = Counter(p["tier"] for p in self.products)
        self.assertEqual(tiers["S"], 16)
        self.assertEqual(tiers["EXT"], 16)
        self.assertEqual(tiers["A"], 5)
        self.assertEqual(tiers["B"], 5)
        self.assertEqual(tiers["NEW_TRACK"], 6)

    def test_initial_17_intent_baseline(self):
        intent_items = [p for p in self.products if p.get("initialIntent") is True]
        self.assertEqual(len(intent_items), 17, "Must preserve exact 17 initial selected intent items")

    def test_consolidated_tech_types_at_most_six(self):
        techs = {p["primaryTechType"] for p in self.products}
        self.assertLessEqual(len(techs), 6)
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

    def test_product_11col_and_breakthrough_fields(self):
        valid_levels = {"国内精准细分", "国内需求测算", "全球研报兜底"}
        for p in self.products:
            pid = p["id"]
            self.assertIn(p["market"]["level"], valid_levels, f"Invalid market level on {pid}")
            self.assertGreater(float(p["market"]["numericRMB"]), 0)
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
                self.assertTrue(ls.get(field), f"Missing listSummary.{field} on {pid}")

            cb = p.get("categoryBreakthrough") or {}
            for field in ("oldBoundary", "newMotive", "newSpecies"):
                self.assertTrue(cb.get(field), f"Missing categoryBreakthrough.{field} on {pid}")

            self.assertTrue(p.get("categoryGroup"), f"Missing categoryGroup on {pid}")
            self.assertTrue(p.get("opportunityTrackId"), f"Missing opportunityTrackId on {pid}")
            self.assertTrue(p.get("techToCrack"), f"Missing techToCrack on {pid}")

            mem = p.get("visualHammer", {}).get("memoryAnchor") or {}
            self.assertTrue(mem.get("symbol", "").startswith("「") and mem.get("symbol", "").endswith("」"), f"Invalid memoryAnchor.symbol on {pid}")
            self.assertTrue(mem.get("sellingPoint"), f"Missing memoryAnchor.sellingPoint on {pid}")
            self.assertTrue(mem.get("vividAnalogy"), f"Missing memoryAnchor.vividAnalogy on {pid}")

            self.assertEqual(len(p["definitionCard"]["steps"]), 4, f"Must have 4 UX steps on {pid}")
            self.assertTrue(p["visualHammer"]["liveExperiment"], f"Missing liveExperiment on {pid}")

    def test_scalable_opportunity_tracks_and_4cat_radar(self):
        tax = self.bundle["taxonomy"]
        self.assertEqual(len(tax["categoryGroups"]), 4)
        self.assertEqual(sum(g["count"] for g in tax["categoryGroups"]), 48)
        self.assertGreaterEqual(len(tax["opportunityTracks"]), 8)
        quota = tax["monthlyTrackQuota"]
        self.assertGreaterEqual(quota["actualNewTracks"], quota["targetMinNewTracks"])

        radar_cat_ids = {c["id"] for c in self.intel["radarCategories"]}
        self.assertEqual(len(radar_cat_ids), 4)
        for trk in self.intel["monitoredTracks"]:
            self.assertIn(trk["radarCategory"], radar_cat_ids)
            self.assertIn(trk["lifecycleStage"], (1, 2, 3, 4))
            self.assertTrue(trk["oneLineVerdict"])
            self.assertTrue(trk["ulikeAction"])
            self.assertGreaterEqual(len(trk["milestones"]), 2)

    def test_all_48_product_images_valid_and_zero_orphans(self):
        referenced = set()
        for p in self.products:
            rel_path = p["refProduct"]["image"]
            referenced.add(Path(rel_path).name)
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

        actual_files = {f.name for f in ASSETS_DIR.iterdir() if f.is_file() and not f.name.startswith(".")}
        self.assertEqual(referenced, actual_files, f"Orphan or missing image files: {actual_files ^ referenced}")

    def test_industry_intel_and_long_cycle_tracks(self):
        prod_ids = {p["id"] for p in self.products}
        self.assertGreaterEqual(len(self.intel["periods"]), 3)
        self.assertEqual(len(self.intel["monitoredTracks"]), 6)
        self.assertGreaterEqual(len(self.intel["items"]), 15)

        for trk in self.intel["monitoredTracks"]:
            self.assertGreaterEqual(len(trk["metricSeries"]), 3)

        for item in self.intel["items"]:
            self.assertTrue(item["title"])
            self.assertTrue(item["ulikeImplication"])
            for rel_id in item.get("relatedProductIds", []):
                self.assertIn(rel_id, prod_ids, f"Broken relatedProductId {rel_id} in intel {item['id']}")

    def test_repo_file_naming_conventions(self):
        allowed_special = {"README.md", "CHANGELOG.md", ".nojekyll", ".env.example", ".github", ".gitignore"}
        name_pattern = re.compile(r"^[a-z0-9][a-z0-9._-]*$")
        output_pattern = re.compile(r"^[a-z0-9-]+_[a-z0-9_-]+_\d{8}_v\d+\.\d+(\.\d+)?\.[a-z0-9]+$")

        for path in ROOT_DIR.rglob("*"):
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
