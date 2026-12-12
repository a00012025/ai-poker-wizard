#!/usr/bin/env python3
import argparse
import json
import sys
import traceback
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from src.hands.card_display import cards_to_emoji
from src.hands.hh_deviation_report import (
    deviation_order, iter_hand_results, significant_deviations, starting_stacks,
)
from src.hands.hh_parser import parse_directory, parse_file


def _json_row(row):
    """Keep the legacy file schema, including its smaller error records."""
    if "error" in row:
        return {key: row[key] for key in (
            "hand_id", "hero_position", "hero_hand", "effective_bb", "error", "deviations", "elapsed_s",
        )}
    return {key: value for key, value in row.items() if key not in ("tournament_id", "icm_phase")}


def main(argv=None):
    parser = argparse.ArgumentParser(description="Check HH for GTO deviations")
    parser.add_argument("path", help="Directory or file with hand histories")
    parser.add_argument("--limit", "-n", type=int, default=0,
                       help="Limit number of hands (0 = all)")
    parser.add_argument("--threshold", "-t", type=float, default=10,
                       help="Minimum deviation %% to report (default: 10)")
    parser.add_argument("--output", "-o", default="hh_deviations.json",
                       help="Output JSON file")
    parser.add_argument("--delay", "-d", type=float, default=0.3,
                       help="Delay between hands in seconds")
    parser.add_argument("--starting-stack", "-s", type=int, default=0,
                       help="Starting stack in chips (enables ICM analysis)")
    parser.add_argument("--tournament-size", type=int, default=1000,
                       help="Tournament size: 1000 or 200 (default: 1000)")
    args = parser.parse_args(argv)

    path = Path(args.path)
    if path.is_dir():
        hands = parse_directory(path, include_folds=True)
    else:
        hands = parse_file(path, include_folds=True)

    print(f"Parsed {len(hands)} hero hands (including preflop folds)\n")

    # Infer from the whole file before limiting the number of graded hands.
    stacks = args.starting_stack or starting_stacks(hands)
    if args.limit:
        hands = hands[:args.limit]
    if isinstance(stacks, dict) and stacks:
        print("ICM mode (auto-detect starting stacks):")
        for tid, stack in stacks.items():
            print(f"  Tournament #{tid}: starting_stack={stack}")
        print()
    elif args.starting_stack > 0:
        print(f"ICM mode: starting_stack={args.starting_stack}, tournament_size={args.tournament_size}\n")

    def progress(i, hand, params):
        tag = f" ICM={params['gametype'].split('PT')[-1]}" if params else ""
        print(f"[{i}/{len(hands)}] {hand.get('hand_id', '?')}: {hand['hero_position']} "
              f"{cards_to_emoji(hand['hero_hand'])} ({hand['effective_bb']:.1f}bb) "
              f"streets={len(hand.get('streets', []))}{tag}", end=" ... ", flush=True)

    all_results = []
    all_deviations = []
    for row in iter_hand_results(
        hands, delay=args.delay, stacks=stacks, tournament_size=args.tournament_size,
        on_check=progress, on_error=traceback.print_exception,
    ):
        all_results.append(_json_row(row))
        elapsed = row["elapsed_s"]
        if "error" in row:
            print(f"ERROR ({elapsed:.1f}s): {row['error']}")
            continue
        significant = significant_deviations(row, args.threshold)
        all_deviations.extend((row, d) for d in significant)
        print(f"ok ({row['spots_checked']} spots, {len(significant)} devs, {elapsed:.1f}s)")

    # ── Summary ──
    print("\n" + "=" * 70)
    print("GTO Deviation Report")
    print("=" * 70)

    # Sort deviations by EV loss (largest first), then by hero_freq
    all_deviations.sort(key=deviation_order)

    total_ev_loss = sum(d.get("ev_loss", 0) for _, d in all_deviations)

    if not all_deviations:
        print(f"\nNo significant deviations found (threshold: {args.threshold}%)")
    else:
        print(f"\nFound {len(all_deviations)} spots where hero deviated from GTO:")
        print(f"(threshold: hero's action had <{100 - args.threshold:.0f}% GTO frequency)")
        if total_ev_loss > 0.005:
            print(f"Total EV lost: {total_ev_loss:.2f}bb")
        print()

        for hand, d in all_deviations:
            hero_pct = d["hero_freq"] * 100
            gto_pct = d["gto_freq"] * 100
            ev_loss = d.get("ev_loss")
            ev_loss_str = f" EV loss: {ev_loss:.2f}bb" if ev_loss is not None else ""
            hero_ev = d.get("hero_action_ev", d.get("hero_ev"))
            hero_ev_str = f" EV={hero_ev:.2f}bb" if hero_ev is not None else ""
            cards = cards_to_emoji(hand["hero_hand_normalized"])
            print(f"  {hand['hand_id']}: {hand['hero_position']} {cards} "
                  f"({hand['effective_bb']:.0f}bb) [{d['street']}]{hero_ev_str} →{ev_loss_str}")
            print(f"    Hero: {d['hero_action_label']} ({hero_pct:.0f}% GTO)")
            print(f"    GTO:  {d['gto_action_label']} ({gto_pct:.0f}%)")
            # Show all action frequencies
            freq_str = ", ".join(
                f"{k}={v*100:.0f}%"
                for k, v in sorted(d["all_freqs"].items(), key=lambda x: -x[1])
            )
            print(f"    All:  {freq_str}")
            print()

    # Save results
    output_path = Path(args.output)
    output_path.write_text(json.dumps(all_results, indent=2, ensure_ascii=False))
    print(f"\nDetailed results saved to {output_path}")


if __name__ == "__main__":
    main()
