import { createClient } from "@supabase/supabase-js";
import { handleSync, type SyncEnv } from "../supabase/functions/gtow-sync/handler.ts";

export function syncFetch(request: Request, env: SyncEnv) {
  return handleSync(request, env, createClient);
}
