"""Publish Telegram menus during deployment. Webhook traffic uses src.worker_telegram."""
from src.telegram_bot.commands import ONBOARDING, TRAINING_HELP


def register_commands(telegram, owner_id):
    """Publish only changed Telegram descriptions and menus, preserving their displayed order."""
    owner = int(owner_id)
    personal = [
        {"command": "start", "description": "開始使用與安裝 Chrome 擴充功能"},
        {"command": "help", "description": "手牌復盤與 ChatGPT、Claude 設定"},
        {"command": "clear", "description": "清除對話上下文"},
        {"command": "pair", "description": "配對 Chrome Extension"},
        {"command": "devices", "description": "查看同步裝置"},
        {"command": "revoke", "description": "撤銷同步裝置"},
        {"command": "logout", "description": "解除 GTOW 綁定"},
        {"command": "live", "description": "導入現場手牌（批次評分入帳）"},
        {"command": "lives", "description": "最近線下 sessions／重傳復盤"},
        {"command": "sessions", "description": "最近線上 sessions／重傳復盤"},
        {"command": "today", "description": "每日兩組與進度同步"},
        {"command": "training", "description": TRAINING_HELP},
        {"command": "queue", "description": "練習佇列"},
        {"command": "plan", "description": "本週訓練計畫"},
        {"command": "review", "description": "這場復盤（最近一個 session）"},
        {"command": "drill", "description": "從 GTOW 手牌連結建立 Drill"},
        {"command": "drills", "description": "批次建立訓練 drills"},
        {"command": "schedule", "description": "查看或開關自動匯入、訓練同步與週報"},
        {"command": "ingest", "description": "手動匯入 GTOW Analyze"},
        {"command": "fullingest", "description": "確認後全量匯入 GTOW Analyze"},
    ]
    admin = [
        {"command": "report", "description": "使用量報告"},
    ]
    for target, commands in (
        ({"scope": {"type": "all_private_chats"}}, personal),
        ({"scope": {"type": "chat", "chat_id": owner}}, personal + admin),
        ({}, []),  # Clear any legacy default menu still visible in groups.
    ):
        current = telegram("getMyCommands", **target)
        if not isinstance(current, list):
            raise RuntimeError("Telegram getMyCommands returned an invalid menu")
        if current == commands:
            continue
        if commands:
            telegram("setMyCommands", commands=commands, **target)
        else:
            telegram("deleteMyCommands", **target)

    profile = telegram("getMyDescription")
    if not isinstance(profile, dict) or not isinstance(profile.get("description"), str):
        raise RuntimeError("Telegram getMyDescription returned an invalid description")
    if profile["description"] != ONBOARDING["description"]:
        telegram("setMyDescription", description=ONBOARDING["description"])
