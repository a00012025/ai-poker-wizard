"""Small MCP Apps view for a solver range chart returned by query_range_chart."""

RANGE_UI_URI = "ui://poker/range/v1.html"

RANGE_UI_HTML = r"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Poker solver range</title>
  <style>
    :root { color-scheme: dark; font: 14px system-ui, sans-serif; }
    body { margin: 0; padding: 12px; background: #191919; color: #eee; }
    figure { margin: 0; max-width: 760px; }
    figcaption { margin-bottom: 8px; font-weight: 600; }
    img { display: block; width: 100%; height: auto; border-radius: 8px; }
    p { margin: 8px 0 0; color: #bbb; line-height: 1.4; }
  </style>
</head>
<body>
  <figure id="figure" hidden>
    <figcaption id="title"></figcaption>
    <img id="range" alt="13 by 13 solver range grid">
    <p id="note"></p>
  </figure>
  <p id="status">Loading solver range…</p>
  <script>
    const host = window.parent;
    let initialized = false;
    function render(result) {
      const content = Array.isArray(result?.content) ? result.content : [];
      const text = content.find(item => item?.type === "text")?.text;
      const image = content.find(item => item?.type === "image" && item?.mimeType === "image/png");
      let meta = {};
      try { meta = JSON.parse(text || "{}") || {}; } catch (_) {}
      if (meta.status !== "ok" || !image || typeof image.data !== "string" ||
          image.data.length > 500000 || !/^[A-Za-z0-9+/=]+$/.test(image.data)) {
        document.getElementById("figure").hidden = true;
        const status = document.getElementById("status");
        status.hidden = false;
        status.textContent = meta.hint || meta.reason || (result?.isError && text) ||
          (meta.status === "no_solution" ? "No range for this node. Check the line with query_next_actions."
                                         : "Range image unavailable. Retry or use query_spot_solution.");
        return;
      }
      const title = [meta.position, meta.resolved_depth_bb == null ? "" : `${meta.resolved_depth_bb}bb`,
                     meta.street].filter(Boolean).join(" · ");
      document.getElementById("title").textContent = title;
      document.getElementById("note").textContent = meta.note || "";
      document.getElementById("range").src = `data:image/png;base64,${image.data}`;
      document.getElementById("figure").hidden = false;
      document.getElementById("status").hidden = true;
    }
    window.addEventListener("message", event => {
      if (event.source !== host || event.data?.jsonrpc !== "2.0") return;
      if (event.data.id === 1 && event.data.result?.protocolVersion) {
        initialized = true;
        host.postMessage({jsonrpc: "2.0", method: "ui/notifications/initialized"}, "*");
        return;
      }
      if (initialized && event.data.method === "ui/notifications/tool-result") {
        render(event.data.params);
      }
    });
    host.postMessage({
      jsonrpc: "2.0", id: 1, method: "ui/initialize",
      params: {appInfo: {name: "Poker solver range", version: "1.0.0"},
               appCapabilities: {}, protocolVersion: "2026-01-26"}
    }, "*");
  </script>
</body>
</html>"""
