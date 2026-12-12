---
name: gtow-cdp-session
description: Inspect the authenticated GTO Wizard Analyze or Trainer UI with agent-browser over Chrome DevTools Protocol (CDP).
user_invocable: true
---

# GTOW browser inspection

For Analyze data use `scripts/gtow_analyze_api.py` first. The hands list gives
per-hand EV loss. Fetch hand detail for individual decisions. For production
session recovery use `refresh-gto-token`.

Use CDP for UI checks. Reuse the authorized dedicated profile when available.
Check that port 9222 belongs to that profile before attaching. Specify the port
explicitly to avoid connecting to another browser.

```bash
curl -fsS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:9222/json/version
agent-browser --cdp 9222 tab list
```

If the port is free and a browser is needed, launch on the active graphical display.
Keep debugging local. Do not copy the default profile, export credentials or save
authenticated traffic.

```bash
/opt/google/chrome/chrome --remote-debugging-address=127.0.0.1 \
  --remote-debugging-port=9222 --user-data-dir="$HOME/.config/gtow-cdp" \
  --no-first-run --no-default-browser-check \
  https://app.gtowizard.com/analyze/v4/hands/table &
```

Confirm the intended tab loads. A fresh login can interrupt the owner's active
session. If login is required, let the owner complete it in the dedicated window.
Use `gtow-trainer-drill` for practice links. Close only a browser launched for this
task once it is no longer needed.
