// Older extension versions submit to the Edge Function. Dispatch through the
// same Worker so accepting the request also wakes the event consumer.
export function legacyIngest(req: Request) {
  return fetch("https://api.ai-poker-wizard.app/ingest", {
    method: "POST",
    redirect: "manual",
    headers: {
      Authorization: req.headers.get("authorization") ?? "",
      Origin: req.headers.get("origin") ?? "",
    },
  });
}
