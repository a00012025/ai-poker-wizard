#!/usr/bin/env python3
"""Run the Telegram analysis flow for text or a screenshot and optional follow-ups."""
import argparse
import asyncio
import mimetypes
import os
import sys
import time
from contextlib import aclosing
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--image", type=Path)
    parser.add_argument("-i", "--interactive", action="store_true")
    parser.add_argument("text", nargs="*", help="hand or image caption")
    args = parser.parse_intermixed_args()
    if not args.image and not args.text and not args.interactive:
        parser.error("provide a hand, --image or -i")
    if args.image and not args.image.is_file():
        parser.error(f"File not found: {args.image}")

    from src.gtow.owner_token import bootstrap_owner_db_token
    from src.gtow.credentials import request_credentials
    from src.poker_session import PokerSession

    if not os.getenv("OPENAI_API_KEY") or not bootstrap_owner_db_token():
        parser.error("requires OPENAI_API_KEY and an owner GTOW session")
    credentials = request_credentials()
    identity = dict(user_id=credentials.user_id, refresh_token=credentials.refresh_token)
    text = " ".join(args.text)
    async with aclosing(PokerSession()) as session:
        image = args.image
        while True:
            started = time.monotonic()
            if image:
                mime = mimetypes.guess_type(image.name)[0] or "image/jpeg"
                reply = await session.send_image_message(
                    99999, image.read_bytes(), mime_type=mime, user_text=text, **identity)
                image = None
            elif text:
                reply = await session.send_message(99999, text, **identity)
            else:
                reply = None
            if reply is not None:
                print(f"BOT ({time.monotonic() - started:.1f}s):\n{reply}")
            if not args.interactive:
                break
            try:
                text = input("\n> ").strip()
            except (EOFError, KeyboardInterrupt):
                break
            if text.lower() in ("quit", "exit", "q"):
                break


if __name__ == "__main__":
    asyncio.run(main())
