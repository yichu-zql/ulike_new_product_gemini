#!/usr/bin/env python3
"""
Ulike Group Opportunity Product Hub v3.0 — Monday 09:10 Feishu Briefing Push Engine.

Features:
1. Strict content quality & payload size audit (`--dry-run` or automatic dry-run when credentials are blank).
2. Feishu Enterprise Custom App delivery (`FEISHU_APP_ID` + `FEISHU_APP_SECRET`) supporting BOTH:
   - Group chats (`chat_id`)
   - Specific individuals (`email` or `open_id`)
3. Optional Feishu Group Bot Webhook delivery (`FEISHU_WEBHOOK_URL` + optional HMAC secret).
4. Zero third-party dependencies (pure Python standard library) for seamless internal server deployment.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import hmac
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parents[2]
DEFAULT_BUNDLE_PATH = ROOT_DIR / "data" / "processed" / "hub_bundle_v3.json"
DEFAULT_CONFIG_PATH = ROOT_DIR / "configs" / "feishu_schedule_config.json"
DEFAULT_ENV_PATH = ROOT_DIR / "configs" / ".env"

FEISHU_AUTH_URL = "https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal"
FEISHU_IM_SEND_URL = "https://open.feishu.cn/open-apis/im/v1/messages"


class FeishuBriefError(Exception):
    """Domain error for Feishu weekly briefing validation or delivery."""


def load_dotenv_file(env_path: Path) -> dict[str, str]:
    """Load simple KEY=VALUE pairs from a local .env file without external dependencies."""
    loaded: dict[str, str] = {}
    if not env_path.exists():
        return loaded
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key:
            loaded[key] = val
    return loaded


def split_csv_targets(raw: str | None) -> list[str]:
    if not raw:
        return []
    return [part.strip() for part in raw.split(",") if part.strip()]


def _collect_elem_texts(elements: list[dict[str, Any]], chunks: list[str]) -> None:
    for elem in elements or []:
        tag = elem.get("tag")
        if tag == "markdown" and elem.get("content"):
            chunks.append(str(elem["content"]))
        elif tag == "div":
            txt = elem.get("text", {}).get("content")
            if txt:
                chunks.append(str(txt))
        elif tag == "column_set":
            for col in elem.get("columns", []):
                _collect_elem_texts(col.get("elements", []), chunks)
        elif tag == "note":
            for sub in elem.get("elements", []):
                if sub.get("content"):
                    chunks.append(str(sub["content"]))


def extract_card_plain_text(card: dict[str, Any]) -> str:
    """Recursively extract human-readable text from a Feishu Interactive Card (including two-column column_set)."""
    chunks: list[str] = []

    header_title = card.get("header", {}).get("title", {}).get("content")
    if header_title:
        chunks.append(str(header_title))

    _collect_elem_texts(card.get("elements", []), chunks)
    return "\n".join(chunks)


def audit_period_digest(bundle: dict[str, Any], period_id: str | None = None, max_bytes: int = 28672) -> dict[str, Any]:
    """Validate completeness, conciseness, and Feishu API limits for a period's briefing card."""
    if not isinstance(bundle, dict) or "feishuDigests" not in bundle:
        raise FeishuBriefError("Invalid bundle format: missing 'feishuDigests'.")

    digests = bundle["feishuDigests"]
    if not digests:
        raise FeishuBriefError("No Feishu digests available in bundle.")

    periods = bundle.get("industryIntel", {}).get("periods", [])
    target_pid = period_id or (periods[0]["id"] if periods else next(iter(digests.keys())))

    if target_pid not in digests:
        raise FeishuBriefError(f"Unknown period_id '{target_pid}'. Available: {list(digests.keys())}")

    digest = digests[target_pid]
    payload = digest.get("feishuCardPayload")
    if not isinstance(payload, dict) or payload.get("msg_type") != "interactive" or "card" not in payload:
        raise FeishuBriefError(f"Malformed Feishu interactive card payload for period '{target_pid}'.")

    card = payload["card"]
    if not card.get("header") or not isinstance(card.get("elements"), list) or len(card["elements"]) < 3:
        raise FeishuBriefError(f"Card for '{target_pid}' lacks required header or body elements.")

    serialized = json.dumps(payload, ensure_ascii=False)
    byte_size = len(serialized.encode("utf-8"))
    if byte_size > max_bytes:
        raise FeishuBriefError(f"Card payload exceeds Feishu byte limit: {byte_size} > {max_bytes} bytes.")

    plain_text = extract_card_plain_text(card)
    char_count = len(plain_text)
    est_reading_sec = max(25, round(char_count / 15))

    if char_count < 180:
        raise FeishuBriefError(f"Card content too sparse ({char_count} chars); check data pipeline.")
    if char_count > 4600:
        raise FeishuBriefError(f"Card content too verbose ({char_count} chars); exceeds two-column executive budget.")

    if "…" in plain_text or "..." in plain_text:
        raise FeishuBriefError("Card contains ellipsis truncation ('…' or '...'); all sentences must be complete.")

    # Check required business sections exist in card markdown
    required_markers = ["本期核心风向", "关键信息精要汇总", "行业资讯", "集团启示", "破界创新"]
    missing_markers = [m for m in required_markers if m not in plain_text]
    if missing_markers:
        raise FeishuBriefError(f"Card missing core semantic sections: {missing_markers}")

    return {
        "periodId": target_pid,
        "periodLabel": digest.get("period", {}).get("label", target_pid),
        "productCount": digest.get("productCount", 0),
        "intelCount": digest.get("intelCount", 0),
        "payloadBytes": byte_size,
        "plainCharCount": char_count,
        "estimatedReadingSeconds": est_reading_sec,
        "card": card,
        "payload": payload,
    }


def http_post_json(url: str, body: dict[str, Any], headers: dict[str, str] | None = None, timeout: int = 10) -> dict[str, Any]:
    data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    req_headers = {"Content-Type": "application/json; charset=utf-8"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, data=data, headers=req_headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace") if exc.fp else str(exc)
        raise FeishuBriefError(f"HTTP {exc.code} calling {url}: {detail}") from exc
    except urllib.error.URLError as exc:
        raise FeishuBriefError(f"Network error calling {url}: {exc.reason}") from exc
    except OSError as exc:
        raise FeishuBriefError(f"Network timeout/socket error calling {url}: {exc}") from exc


def fetch_tenant_access_token(app_id: str, app_secret: str, timeout: int = 10) -> str:
    resp = http_post_json(
        FEISHU_AUTH_URL,
        {"app_id": app_id, "app_secret": app_secret},
        timeout=timeout,
    )
    if resp.get("code") != 0 or not resp.get("tenant_access_token"):
        raise FeishuBriefError(f"Feishu auth failed: code={resp.get('code')} msg={resp.get('msg')}")
    return str(resp["tenant_access_token"])


def send_card_to_recipient(token: str, receive_id_type: str, receive_id: str, card: dict[str, Any], timeout: int = 10) -> dict[str, Any]:
    query = urllib.parse.urlencode({"receive_id_type": receive_id_type})
    url = f"{FEISHU_IM_SEND_URL}?{query}"
    body = {
        "receive_id": receive_id,
        "msg_type": "interactive",
        "content": json.dumps(card, ensure_ascii=False),
    }
    resp = http_post_json(
        url,
        body,
        headers={"Authorization": f"Bearer {token}"},
        timeout=timeout,
    )
    if resp.get("code") != 0:
        raise FeishuBriefError(
            f"Feishu send failed ({receive_id_type}={receive_id}): code={resp.get('code')} msg={resp.get('msg')}"
        )
    return resp


def build_webhook_sign(timestamp: int, secret: str) -> str:
    string_to_sign = f"{timestamp}\n{secret}"
    hmac_code = hmac.new(string_to_sign.encode("utf-8"), digestmod=hashlib.sha256).digest()
    return base64.b64encode(hmac_code).decode("utf-8")


def send_card_via_webhook(webhook_url: str, card: dict[str, Any], secret: str = "", timeout: int = 10) -> dict[str, Any]:
    body: dict[str, Any] = {"msg_type": "interactive", "card": card}
    if secret:
        ts = int(time.time())
        body["timestamp"] = str(ts)
        body["sign"] = build_webhook_sign(ts, secret)
    resp = http_post_json(webhook_url, body, timeout=timeout)
    if resp.get("code", 0) != 0:
        raise FeishuBriefError(f"Feishu webhook failed: code={resp.get('code')} msg={resp.get('msg')}")
    return resp


def run_cli(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Ulike Monday 09:10 Feishu Weekly Briefing Audit & Sender")
    parser.add_argument("--bundle", type=Path, default=DEFAULT_BUNDLE_PATH, help="Path to compiled hub_bundle_v3.json")
    parser.add_argument("--period", type=str, default=None, help="Target period ID (defaults to latest period)")
    parser.add_argument("--dry-run", action="store_true", help="Validate & preview digest without sending to Feishu")
    parser.add_argument("--send", action="store_true", help="Send live Feishu messages if credentials are configured")
    args = parser.parse_args(argv)

    if not args.bundle.exists():
        print(f"[ERROR] Bundle file not found: {args.bundle}", file=sys.stderr)
        return 2

    file_env = load_dotenv_file(DEFAULT_ENV_PATH)
    get_cfg = lambda k: os.environ.get(k, file_env.get(k, "")).strip()

    bundle = json.loads(args.bundle.read_text(encoding="utf-8"))
    audit = audit_period_digest(bundle, period_id=args.period)

    print(
        f"[AUDIT PASS] {audit['periodLabel']} ({audit['periodId']}) | "
        f"新品 {audit['productCount']} 款 | 资讯 {audit['intelCount']} 条 | "
        f"正文 {audit['plainCharCount']} 字 (~{audit['estimatedReadingSeconds']}s) | "
        f"Payload {audit['payloadBytes']} bytes"
    )

    if args.dry_run or not args.send:
        print("[MODE] Dry-run verification completed. Live Feishu push skipped as expected.")
        return 0

    app_id = get_cfg("FEISHU_APP_ID")
    app_secret = get_cfg("FEISHU_APP_SECRET")
    webhook_url = get_cfg("FEISHU_WEBHOOK_URL")
    webhook_secret = get_cfg("FEISHU_WEBHOOK_SECRET")

    chat_ids = split_csv_targets(get_cfg("FEISHU_TARGET_CHAT_IDS"))
    emails = split_csv_targets(get_cfg("FEISHU_TARGET_USER_EMAILS"))
    open_ids = split_csv_targets(get_cfg("FEISHU_TARGET_OPEN_IDS"))

    if not app_id and not webhook_url:
        print("[SKIP] FEISHU_APP_ID and FEISHU_WEBHOOK_URL are currently empty. Skipping live network send safely.")
        return 0

    sent_count = 0
    if app_id and app_secret:
        token = fetch_tenant_access_token(app_id, app_secret)
        for cid in chat_ids:
            send_card_to_recipient(token, "chat_id", cid, audit["card"])
            sent_count += 1
        for em in emails:
            send_card_to_recipient(token, "email", em, audit["card"])
            sent_count += 1
        for oid in open_ids:
            send_card_to_recipient(token, "open_id", oid, audit["card"])
            sent_count += 1

    if webhook_url:
        send_card_via_webhook(webhook_url, audit["card"], secret=webhook_secret)
        sent_count += 1

    print(f"[SENT] Successfully delivered Monday 09:10 briefing to {sent_count} Feishu target(s).")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(run_cli())
    except FeishuBriefError as err:
        print(f"[FEISHU_BRIEF_ERROR] {err}", file=sys.stderr)
        sys.exit(1)
