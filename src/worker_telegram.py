"""Run one webhook delivery in an isolated Worker with the shared command map."""

from contextlib import ExitStack
import logging
import re
from types import SimpleNamespace

from src.database import Database
from src.ledger import archive
from src.gtow.api import current_identity, has_scoped_transport, request_scope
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
        if self.provider:
            if user_id != self.pool.uid or not await self.provider.ensure_access():
                return None
            if not has_scoped_transport():
                self.scopes.enter_context(request_scope(user_id, self.provider.solve))
        return "scoped" if has_scoped_transport() and current_identity()[2] == user_id else None


def _command(update):
    if not update.message or not update.message.text:
        return ""
    text = update.message.text
    # Never route pasted credentials into chat, even without Telegram entities.
    manual = re.match(r"^\s*/(settoken(?:@\w+)?)(?=\s|$)", text, re.I)
    if manual:
        return manual[1].lower()
    first = update.entities[0] if update.entities else {}
    if first.get("type") == "bot_command" and first.get("offset") == 0:
        return text[1:first["length"]].lower()
    return ""


class WorkerApplication:
    def __init__(self, wizard, api, update):
        self.bot = api
        self.bot_data = {}
        self.wizard = wizard
        self.ingest = None
        self.command, _, self.target = _command(update).partition("@")
        self.handler = None
        self.stateful = True
        self.prepare = None
        if update.callback_query:
            data = update.callback_query.data
            for pattern, handler in wizard.callback_handlers():
                if pattern is None or re.match(pattern, data):
                    self.handler = handler
                    self.stateful = pattern is None or data.startswith(("fq:", "lvr:", "lvd:", "src2:"))
                    break
        elif self.command:
            for names, handler in wizard.command_handlers():
                if self.command in ([names] if isinstance(names, str) else names):
                    self.handler = handler
                    self.stateful = self.command in ("clear", "live")
                    if not self.target and handler in (wizard.live_sessions_command, wizard.online_sessions_command):
                        self.prepare = self._prepare_menu
                    break

    async def _prepare_menu(self, conn, chat):
        from src.telegram_bot.sessions import recent_sessions
        self.wizard.recent_sessions = await recent_sessions(
            conn, chat, live=self.handler == self.wizard.live_sessions_command)

    async def process_update(self, update):
        # The webhook runs this method in a child task. Enter and reset any
        # lazily authenticated solver scope in that same task.
        with self.wizard.db.scopes:
            await self._route(update)

    async def _route(self, update):
        self.ingest = False
        wizard = self.wizard
        context = SimpleNamespace(bot=self.bot, application=self, args=[])
        if self.target:
            info = await self.bot.call("getMe")
            if info["username"].lower() != self.target:
                return
        if self.handler:
            if self.command:
                context.args = update.message.text.split()[1:]
            accepted = await self.handler(update, context)
            if self.command == "ingest" or (
                update.callback_query and update.callback_query.data == "fullingest:confirm"
            ):
                self.ingest = accepted
        elif update.message and not self.command:
            if update.message.text:
                await wizard.handle_message(update, context)
            elif update.message.photo or update.message.document:
                await wizard.handle_upload(update, context)


async def run(pool, env, services, update, *, provider=None):
    api = Telegram(services.tg)
    parsed = parse_update(api, update)
    if not parsed:
        return False
    if has_scoped_transport() and current_identity()[2] != parsed.effective_user.id:
        raise ValueError("Wrong Telegram user scope")
    db = ScopedDatabase()
    db.pool = pool
    db.provider = provider
    db.scopes = ExitStack()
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
    app = WorkerApplication(wizard, api, parsed)
    wizard.application = app
    with archive.bind(pool):
        await dispatch_update(pool, app, wizard, parsed, stateful=app.stateful, prepare=app.prepare)
    if getattr(wizard, "live_job", None) or (
        app.ingest is None and app.stateful and parsed.message and await pool.fetchval(
            "SELECT live_job IS NOT NULL FROM telegram_updates WHERE update_id=$1 AND chat_id=$2",
            parsed.update_id, parsed.effective_chat.id)
    ):
        from src.live.worker import start
        return await start(pool, api, parsed.update_id, getattr(wizard, "live_job", None))
    if app.ingest is None:
        # Queue publish can fail after commit. Wake an already admitted request
        # without repeating either its INSERT or the Telegram confirmation.
        requested = (parsed.callback_query.data == "fullingest:confirm" if parsed.callback_query
                     else re.match(r"^/ingest(?:@\w+)?(?:\s|$)", parsed.message.text or "", re.I))
        app.ingest = requested and await pool.fetchval(
            "SELECT EXISTS (SELECT FROM gtow_ingest_requests WHERE user_id=$1 AND status='pending')",
            parsed.effective_user.id,
        )
    return {"kind": "ingest"} if app.ingest else None
