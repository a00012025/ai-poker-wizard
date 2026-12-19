"""Run one webhook delivery in an isolated Worker with the shared command map."""

import logging
import re
from types import SimpleNamespace

from src.database import Database
from src.ledger import archive
from src.gtow.api import current_identity, has_scoped_transport
from src.poker_session import PokerSession
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_bot.transport import Telegram, parse_update
from src.telegram_webhook import dispatch_update


class ScopedDatabase(Database):
    async def get_analytics_metrics(self):
        if self.pool.uid != self.admin_id:
            raise PermissionError("Administrator report only")
        async with self.pool.acquire() as conn:
            await conn.execute("SET LOCAL ROLE apw_report")
            return dict(await conn.fetchrow("SELECT * FROM private.usage_report"))

    async def get_user_gto_token(self, user_id):
        # Solver transport is already authenticated by the caller. Never pull
        # raw refresh credentials into a Telegram handler.
        return "scoped" if has_scoped_transport() and current_identity()[2] == user_id else None


class WorkerApplication:
    def __init__(self, wizard, api):
        self.bot = api
        self.bot_data = {}
        self.wizard = wizard
        self.ingest = None

    async def process_update(self, update):
        self.ingest = False
        wizard = self.wizard
        context = SimpleNamespace(bot=self.bot, application=self, args=[])
        query = update.callback_query
        if query:
            for pattern, handler in wizard.callback_handlers():
                if pattern is None or re.match(pattern, query.data):
                    await handler(update, context)
                    self.ingest = query.data == "fullingest:confirm"
                    return
        message = update.message
        if not message.text:
            if message.photo or message.document:
                await wizard.handle_upload(update, context)
            return
        first = update.entities[0] if update.entities else {}
        manual = re.match(r"^\s*/(settoken(?:@\w+)?)(?=\s|$)", message.text, re.I)
        if manual:
            # Keep pasted credentials out of chat even without Telegram entities.
            name = manual[1]
        elif first.get("type") == "bot_command" and first.get("offset") == 0:
            name = message.text[1 : first["length"]]
        else:
            await wizard.handle_message(update, context)
            return
        command, _, target = name.lower().partition("@")
        if target:
            info = await self.bot.call("getMe")
            if info["username"].lower() != target:
                return
        context.args = message.text.split()[1:]
        for names, handler in wizard.command_handlers():
            if command in ([names] if isinstance(names, str) else names):
                await handler(update, context)
                self.ingest = command == "ingest"
                return


async def run(pool, env, services, update):
    api = Telegram(services.tg)
    parsed = parse_update(api, update)
    if not parsed:
        return False
    if has_scoped_transport() and current_identity()[2] != parsed.effective_user.id:
        raise ValueError("Wrong Telegram user scope")
    db = ScopedDatabase()
    db.pool = pool
    db.admin_id = int(env.ADMIN_CHAT_ID)
    coach = getattr(services, "coach", None)
    session = PokerSession(db=db, client=services.client, coach_mcp=coach)
    wizard = PokerWizardBot(
        token=env.BOT_TOKEN,
        session_manager=session,
        db=db,
        logger=logging.getLogger("worker.telegram"),
    )
    wizard.request_scoped = True
    wizard.services = services
    wizard.sync_pepper = getattr(env, "GTOW_SYNC_PEPPER", None)
    wizard.admin_chat_id = db.admin_id
    app = WorkerApplication(wizard, api)
    wizard.application = app
    with archive.bind(pool):
        await dispatch_update(pool, app, wizard, parsed)
    if app.ingest is None:
        # Queue publish can fail after commit. Wake an already admitted request
        # without repeating either its INSERT or the Telegram confirmation.
        if parsed.callback_query:
            return parsed.callback_query.data == "fullingest:confirm"
        return bool(re.match(r"^/ingest(?:@\w+)?(?:\s|$)", parsed.message.text or "", re.I))
    return bool(app.ingest)
