---
name: analyze-poker-hand
description: Review a completed poker hand from text, image or parsed JSON using GTO Wizard for ICM, ranges, combo EVs and follow-up coaching.
---

# Hand analysis

Use `scripts/e2e_test.py` for natural language and coaching (`-i` for follow-ups).
For parsed hands use the solver directly. Both paths can call live providers.
See `restore-gtow-session` if the owner's DB session is unavailable.

```bash
uv run python scripts/e2e_test.py -i "有效 32bb，8 人桌 CO 6c6d open 2bb，BB call，flop Js6h5s BB check，CO 怎麼打？"
uv run python scripts/e2e_test.py --image path/to/hand.png
uv run python scripts/analyze_hand.py --json '{"gametype":"MTTGeneral","players_at_table":8,"effective_bb":32,"hero_position":"CO","hero_hand":"6c6d","preflop_actions":"F-F-F-F-R2-F-F-C","streets":[{"board":"Js6h5s","actions":[{"position":"BB","action":"X"},{"position":"CO","action":"R2","size":2.0},{"position":"BB","action":"C"}]}]}'
```

- Use the physical table size and `src/hands/position_constants.py`. Preserve every
  action in order, including repeated actors and calls. Preflop uses dash-separated
  F/C/R<size>/AI. Postflop adds X for check. Use `board` for flop and `card` for turn/river.
- Pass exact suits when known. Check `analyze_hand_full()` validation and
  approximation notes. Use `get_next_actions` in `src/gtow/api.py` to resolve
  available branches, and `src/solver/gto_formatter.py` for combo frequencies and EVs.
- Coach in Traditional Chinese. State assumptions and solver coverage, compare each
  decision to the actual play, explain material suit differences and prioritize
  corrections by EV loss. Do not invent data for unsupported nodes.
