---
name: gtow-trainer-drill
description: Build or verify GTO Wizard Trainer links for classified preflop spots or exact action histories.
---

# Trainer drill links

Use `src/training/trainer_url.py` for standard preflop spots. Its plural helper
returns one compatible link per solution family or an empty list if unsupported.

```python
from src.training.trainer_url import drill_urls_for_spot
urls = drill_urls_for_spot("vsOpen", hero_pos="BB", villain_cat="LP",
                           ip_oop="OOP", depths=[20, 30])
```

- `fh_hero`, `fh_opponent` and `fh_rel_positions` pin position and IP/OOP.
  Commas mean any listed seat. Use `CAT_POSITIONS` for categories. `fh_actions`
  maps vsOpen to vsSRP and vsRaiseCall to possibleSqueeze.
- For ChipEV MTT shortcuts, ≤25bb uses `MTTMRonlyGeneral`, deeper uses
  `MTTGeneral`. SB RFI and BB facing an SB open stay on `MTTGeneral`. Split mixed templates with
  `split_trainer_url` before presentation. Pass whole bb to the builder.
- Postflop and cold raises need the source decision and `fh_start_spot=custom_spot`.
  Use `src/training/custom_url.py` (`build_custom_spot_url`) to resolve action
  codes within each tree. Preserve the resolved tree and action history. ICM
  and postflop remain single-node. Never substitute a broader drill silently.

For browser verification follow `inspect-gtow-ui`. Open the generated link, inspect
the loaded settings and check the dealt spot. For a UI reference open
`/practice/drills` → New → Hold'em, configure one filter and start training.
Read the URL with `agent-browser --cdp 9222 get url`. Compare decoded filters,
depth list, game type and custom action history. Exclude dealt-hand fields
(`*_tmp`, `history_spot`) from reusable links. Reopen the URL to test fresh state.
