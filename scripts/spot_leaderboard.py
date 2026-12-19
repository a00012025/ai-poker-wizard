#!/usr/bin/env python3
import argparse
import asyncio

if __package__:
    from . import cli_runtime as cli
else:
    import cli_runtime as cli

if __name__ == "__main__":
    cli.configure()

from src.ledger.spot_leaderboard import BAND_ZH, analyze_table_url, leaderboard


def _render(items, min_n) -> str:
    L = [f"# 最燒錢情境排行（至少 {min_n} 個決策）", ""]
    L.append("每一列是一種牌局情境。漏損包含打對時的 0，所以代表你每遇到 100 次這個情境，"
             "平均會少贏多少 bb。")
    L.append("")
    for i, it in enumerate(items, 1):
        r = it["row"]
        L.append(f"## {i}. `{r['spot_leaf']}`")
        L.append(f"- **實戰漏損 = {r['avg_ev']*100:.2f} bb/100 決策**"
                 f"（每次平均 {r['avg_ev']:.3f}bb）· 樣本 {r['n']} 個決策 · 總損失 {r['total_ev']:.1f}bb")
        L.append(f"- 情境：{r['spot_category']} · hero_cat={r['hero_cat']} · "
                 f"villain_cat={r['villain_cat']} · {r['ip_oop'] or '-'}")
        if it.get("fragile"):
            ac = r.get("avg_ev_clean")
            L.append(f"- ⚠️ 部分下注尺寸不在 GTOW 標準樹上；排除後漏損變為 "
                     f"{(ac or 0)*100:.2f} bb/100（樣本 {r.get('n_clean')}），先不要過度解讀")
        # stack-band breakdown
        bands = sorted(it["bands"], key=lambda b: -b["avg_ev"])
        bd = " · ".join(f"{BAND_ZH.get(b['eff_stack'], b['eff_stack'])} "
                        f"{b['avg_ev']*100:.1f}bb/100 (n={b['n']})" for b in bands)
        L.append(f"- 不同籌碼深度：{bd}")
        if it["restrict"]:
            L.append(f"- ⛏ 此 spot 的 EV loss 明顯集中在 **{BAND_ZH.get(it['restrict'])}** → "
                     f"練習只選這個籌碼帶")
        else:
            L.append("- 練習**不鎖籌碼深度**，讓你遇到不同 stack 都能作答")
        urls = it.get("urls") or ([it["url"]] if it.get("url") else [])
        if urls:
            for url in urls:
                L.append(f"- 🎯 **GTOW Trainer 練習**：{url}")
        else:
            L.append("- ⚠️ 目前無法建立準確的 GTOW Trainer 連結，請從樣本手複習")
        if it["samples"]:
            L.append("- 樣本手（點 Analyze 抽查）：")
            for s in it["samples"]:
                day = s["played_at"].strftime("%Y-%m-%d")
                L.append(f"    - {day} · {s['hero_hand']} {s['position']} · {s['boards'] or '-'} · "
                         f"該決策損失 {s['ev_loss_bb']:.2f}bb（{s['correctness']}）· "
                         f"[Analyze]({analyze_table_url(day, day)})")
        L.append("")
    return "\n".join(L)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--min-n", type=int, default=50)
    ap.add_argument("--top", type=int, default=5)
    a = ap.parse_args()
    async with cli.connection() as conn:
        items = await leaderboard(conn, a.min_n, a.top)
    report = _render(items, a.min_n)
    path = cli.data_root() / "scorecards/spot_leaderboard.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(report)
    print(report)


if __name__ == "__main__":
    asyncio.run(main())
