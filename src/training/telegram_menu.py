"""Compile static Telegram training copy for the Worker bundle."""
from src.telegram_bot import daily
from src.training.daily_plan import REVIEW_BANDS


def build_menu():
    def render(view):
        text, rows = view()
        return dict(text=text, reply_markup=dict(inline_keyboard=[
            [button if isinstance(button, dict) else button.to_dict() for button in row] for row in rows
        ]))

    return {
        "plan": render(daily.training_plan),
        "preview": render(daily.preview),
        "intervals": [(upper if upper <= 1 else None, gap) for upper, gap in REVIEW_BANDS],
    }
