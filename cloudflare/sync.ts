import { createClient } from "@supabase/supabase-js";
import { handleSync, type SyncEnv, type SyncEvent } from "../supabase/functions/gtow-sync/handler.ts";

export async function syncFetch(request: Request, env: SyncEnv, publish?: (event: SyncEvent) => Promise<void>) {
  let event: SyncEvent | undefined;
  const response = await handleSync(request, env, createClient, admitted => { event = admitted; });
  if (response.ok && event) await publish?.(event);
  return response;
}
