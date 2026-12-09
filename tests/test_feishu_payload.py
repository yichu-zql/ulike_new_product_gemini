import copy
import json
import sys
import unittest
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT_DIR / "src" / "pipeline"))

import feishu_push  # noqa: E402


class TestFeishuBriefingPipeline(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bundle_path = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.json"
        cls.bundle = json.loads(bundle_path.read_text(encoding="utf-8"))

    def test_all_periods_pass_audit_and_size_limit(self):
        for period in self.bundle["industryIntel"]["periods"]:
            pid = period["id"]
            res = feishu_push.audit_period_digest(self.bundle, period_id=pid)
            self.assertEqual(res["periodId"], pid)
            self.assertLess(res["payloadBytes"], 28672)
            self.assertGreater(res["plainCharCount"], 300)
            self.assertLess(res["plainCharCount"], 2600)

    def test_boundary_unknown_period_raises(self):
        with self.assertRaises(feishu_push.FeishuBriefError) as ctx:
            feishu_push.audit_period_digest(self.bundle, period_id="2099-01-01-w99")
        self.assertIn("Unknown period_id", str(ctx.exception))

    def test_boundary_missing_digests_raises(self):
        with self.assertRaises(feishu_push.FeishuBriefError):
            feishu_push.audit_period_digest({})

    def test_boundary_oversized_payload_raises(self):
        with self.assertRaises(feishu_push.FeishuBriefError) as ctx:
            feishu_push.audit_period_digest(self.bundle, max_bytes=512)
        self.assertIn("exceeds Feishu byte limit", str(ctx.exception))

    def test_boundary_sparse_or_missing_section_raises(self):
        mutated = copy.deepcopy(self.bundle)
        latest_pid = mutated["industryIntel"]["periods"][0]["id"]
        card = mutated["feishuDigests"][latest_pid]["feishuCardPayload"]["card"]
        card["elements"] = [
            {"tag": "div", "text": {"tag": "lark_md", "content": "x" * 220}},
            {"tag": "hr"},
            {"tag": "div", "text": {"tag": "lark_md", "content": "missing required semantic words"}},
        ]
        with self.assertRaises(feishu_push.FeishuBriefError) as ctx:
            feishu_push.audit_period_digest(mutated, period_id=latest_pid)
        self.assertIn("missing core semantic sections", str(ctx.exception))

    def test_boundary_network_error_wrapped_cleanly(self):
        with self.assertRaises(feishu_push.FeishuBriefError) as ctx:
            feishu_push.http_post_json("http://127.0.0.1:1/unreachable", {"ping": 1}, timeout=1)
        self.assertIn("error", str(ctx.exception).lower())

    def test_cli_dry_run_and_empty_credentials_safe_skip(self):
        code_dry = feishu_push.run_cli(["--dry-run"])
        self.assertEqual(code_dry, 0)

        # With blank FEISHU_APP_ID and FEISHU_WEBHOOK_URL, --send must safely skip network calls and exit 0
        code_send_blank = feishu_push.run_cli(["--send"])
        self.assertEqual(code_send_blank, 0)

    def test_webhook_hmac_signature_deterministic(self):
        sig = feishu_push.build_webhook_sign(1733706600, "demo_secret")
        self.assertTrue(isinstance(sig, str) and len(sig) > 20)
        self.assertEqual(sig, feishu_push.build_webhook_sign(1733706600, "demo_secret"))


if __name__ == "__main__":
    unittest.main()
