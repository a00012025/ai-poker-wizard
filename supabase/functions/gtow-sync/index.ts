import { legacyIngest } from "./legacy.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { handleSync } from "./handler.ts";

Deno.serve((req) => req.method === "POST" && new URL(req.url).pathname.endsWith("/ingest")
  ? legacyIngest(req)
  : handleSync(req, {
  GTOW_SYNC_PEPPER: Deno.env.get("GTOW_SYNC_PEPPER"),
  SUPABASE_URL: Deno.env.get("SUPABASE_URL"),
  SUPABASE_SERVICE_ROLE_KEY: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  SUPABASE_SECRET_KEY: Deno.env.get("SUPABASE_SECRET_KEY"),
}, createClient));
