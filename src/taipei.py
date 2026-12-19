"""Taipei training calendar, including on hosts without the IANA database."""
from datetime import timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

try:
    TPE = ZoneInfo("Asia/Taipei")
except ZoneInfoNotFoundError:
    TPE = timezone(timedelta(hours=8))
