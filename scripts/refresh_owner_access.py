"""Diagnose the local operator's GTOW session without displaying credentials."""
import argparse
from datetime import datetime
import os
from pathlib import Path
import sys
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
if __name__ == "__main__":
    sys.path.insert(0, str(ROOT))
    load_dotenv(ROOT / ".env")

from src.gtow import credentials
from src.member_scope import validate_user_id


def describe(label, bundle):
    if not bundle:
        print(f"{label} 無同步紀錄")
        return
    expiry = datetime.fromtimestamp(bundle.access_exp, ZoneInfo("Asia/Taipei"))
    print(f"{label} 來源 {bundle.access_source or '未知'}，到期 {expiry.isoformat() if bundle.access_exp else '未知'}")


def main(argv=None):
    parser = argparse.ArgumentParser(description="檢查 OWNER_CHAT_ID 的 GTOW 授權，僅在到期後換發並寫回資料庫。")
    parser.add_argument("--verify", action="store_true", help="再以唯讀 GTOW Analyze 查詢驗證授權")
    args = parser.parse_args(argv)
    stage = "讀取設定"
    try:
        uid = int(os.environ["OWNER_CHAT_ID"])
        validate_user_id(uid)
        stage = "讀取資料庫"
        store = credentials.PostgresCredentialStore(os.environ["SUPABASE_CONN"])
        before = store.load(uid)
        describe("執行前", before)
        stage = "取得有效授權"
        current = credentials.get_synced_credentials(uid)
        stage = "回讀資料庫"
        saved = store.load(uid)
        describe("執行後", saved)
        if (not saved or not saved.access_token or saved.user_id != uid
                or current.access_token != saved.access_token
                or credentials.access_is_expired(saved.access_token, access_exp=saved.access_exp)):
            print("回讀未確認有效授權，請檢查是否有同時同步。", file=sys.stderr)
            return 1
        if before and before.access_token == saved.access_token:
            print("沿用現有授權，未換發。")
        else:
            print("授權已更新，資料庫回讀一致。")
        if args.verify:
            from src.gtow.analyze_api import list_hands
            stage = "驗證 GTOW Analyze"
            os.environ["GTOW_USER_ID"] = str(uid)
            result = list_hands("2026-03-01T00:00:00.000Z", limit=1)
            if not isinstance(result, dict) or "total" not in result:
                raise ValueError
            print("GTOW Analyze 驗證成功。")
        return 0
    except Exception as exc:
        print(f"{stage}失敗（{type(exc).__name__}）。請檢查設定或由 Extension 重新同步。", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
