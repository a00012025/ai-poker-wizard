"""One private service invocation per chunk of read-only Trainer solver queries."""

from src.gtow import api
from src.gtow.worker import Provider
from src.training.drill_shortcut_ranges import apply_shortcut_hand_groups
from src.training.range_batch import RangeBatch, RangePause


async def dispatch(event, fetch, env):
    provider = Provider(fetch, event["access"])
    try:
        with api.request_scope(event["uid"], provider.solve):
            url = apply_shortcut_hand_groups(
                event["url"],
                required_hands=event["required"],
                solution_loader=api.get_spot_solution,
                next_actions_loader=api.get_next_actions,
                max_requests=min(2048, event["max_requests"]),
                batch=RangeBatch(event.get("cursor"), provider),
            )
            return 200, {"url": url}
    except RangePause as pause:
        return 200, {"cursor": pause.cursor}
    except Exception:
        return 503, {"error": "Range unavailable"}
