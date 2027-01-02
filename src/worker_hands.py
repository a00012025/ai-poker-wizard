"""Private Python Worker operations. A short-lived credential belongs to one delivery."""
import asyncio
from types import SimpleNamespace

from src.worker_timings import measured, trace_request
from src.worker_io import Services
from src.worker_pool import Pool
from src.companion import study
from src.companion.errors import InputError
from src.post_session.argument_errors import ToolHint
from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.companion.training import worker_drill


async def dispatch(event, fetch, env):
    if event.get("trace") is not True or event.get("path") not in ("telegram/update", "telegram/chat", "jobs/live"):
        return await _dispatch(event, fetch, env)

    async def solver_fetch(*args, **kwargs):
        return await measured("gtow", fetch(*args, **kwargs))

    with trace_request() as spans:
        try:
            status, response = await _dispatch(event, fetch, env, solver_fetch)
        except Exception:
            # Include initialization failures without exposing provider details.
            status, response = 503, {}
    return status, {**response, "spans": spans}


async def _dispatch(event, fetch, env, solver_fetch=None):
    services = Services(fetch, env)
    provider = Provider(solver_fetch or fetch, event["access"])
    uid, path, body = event["uid"], event["path"], event["body"]
    response = {}
    provider.ranges=getattr(env, "RANGES", None)
    provider.key=getattr(env, "APW_HAND_KEY", None)
    services.coach=None
    if path == "telegram/update" or (path.startswith(("telegram/", "study/")) and event.get("access")):
        from src.coach.worker_tools import Coach
        from _tools import TOOLS
        services.coach = Coach(uid, services.client, TOOLS,
                               telegram_provider=provider if path.startswith("telegram/") else None)

    async def record(**usage):
        response["usage"] = usage

    try:
        async with asyncio.timeout(240):
            if path == "mcp/search_strategy_videos":
                from pydantic import ValidationError
                from src.post_session.argument_errors import argument_error
                from src.post_session.study_tools import video_results

                if type(uid) is not int or uid <= 0 or not isinstance(body, dict):
                    return 400, {}
                try:
                    return 200, {"result": video_results(**body)}
                except ValidationError as exc:
                    return 400, {"error": argument_error(exc)}
            if path == "mcp/strategy_embedding":
                query = body.get("query")
                if (type(uid) is not int or uid <= 0
                        or not isinstance(query, str) or not query.strip() or len(query) > 160):
                    return 400, {}
                return 200, {"result": {"embedding": await services.strategy_embedding(query)}}
            if path in ("jobs/ingest","jobs/weekly","jobs/live","telegram/update"):
                from src.worker_events import run
                if path == "jobs/live":
                    return await measured("handler", run(event, env, services, provider))
                return await run(event,env,services,provider)
            if path.startswith("mcp/"):
                from src.post_session.online import ONLINE_TOOLS, call_online

                name = path[4:]
                if name not in ONLINE_TOOLS and name not in ("validate_hand","evaluate_hand","resolve_icm_spot"):
                    from src.worker_nodes import dispatch as nodes
                    return await nodes(event,fetch,env)
                with request_scope(uid, provider.solve):
                    if name in ONLINE_TOOLS:
                        from src.post_session.hand_analysis import HandAnalysisService
                        recover = name == "get_online_hand" and body.get("fetch_missing") is True
                        if (name == "analyze_online_hand" or recover) and not await provider.ensure_access():
                            raise ToolHint("Sync your GTO Wizard access before requesting provider data.")
                        pool = Pool(env.SQL, env.APW_DB_KEY, uid)
                        result = await call_online(pool, name, body, str(uid), HandAnalysisService())
                    else:
                        from src.post_session.hand_tools import local_tool
                        result = local_tool(name, body)
                    return 200, {"result": result}
            with request_scope(uid, provider.solve):
                if path == "telegram/chat":
                    from src.telegram_bot.worker_chat import chat
                    from functools import partial
                    from src.gtow.worker_binding import renew_access

                    pool = Pool(env.SQL, env.APW_DB_KEY, uid) if event["access"] else None
                    if pool:
                        provider.renew = partial(renew_access, pool, uid, services.exchange_gtow)
                    response["result"] = await measured("handler", chat(
                        uid, body, services.client, services.tg, pool=pool, coach=services.coach))
                elif path in ("training/start", "training/change"):
                    from src.companion.training import worker_training
                    response["result"] = await worker_training(
                        uid, path, body, provider.practice, Pool(env.SQL, env.APW_DB_KEY, uid))
                elif path.startswith("drills/"):
                    response["result"] = await worker_drill(uid, path, body, provider.practice)
                else:
                    response["result"] = await study.handle(
                        None, uid, "/" + path, body, client=services.client, coach_mcp=services.coach,
                        db=SimpleNamespace(log_token_usage=record))
        return 200, response
    except (InputError, ToolHint) as exc:
        return 400, {**response, "error": str(exc)}
    except ValueError:
        return 400, {**response, "error": "請確認輸入內容與手牌格式"}
    except Exception:
        return 503, response
