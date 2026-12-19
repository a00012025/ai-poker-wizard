import {createClient} from '@supabase/supabase-js';
import {syncService, type SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import jobs from './jobs.json' with {type:'json'};

interface CronEnv extends SyncEnv {
  OWNER_CHAT_ID?: string;
  EVENTS: {send(item: {kind:'ingest'}): Promise<void>};
}

export async function handleCron(
  event: {kind:string; job:string; scheduled_at:number}, env:CronEnv,
): Promise<boolean> {
  if (event.kind !== 'cron' || event.job !== 'daily_ledger_ingest') return false;
  const owner = Number(env.OWNER_CHAT_ID);
  if (!Number.isSafeInteger(owner) || owner <= 0) return false;

  const stamp = dailySlot(event);
  const {db} = syncService(env,createClient);
  const {data,error} = await db.rpc("enqueue_daily_ledger_ingest",{p_owner:owner,p_slot:stamp});
  if (error || typeof data !== "boolean") return false;
  // A redelivery must wake pending work even if admission already succeeded.
  await env.EVENTS.send({kind:"ingest"});
  return true;
}

export function dailySlot(event:{scheduled_at:number,job:string}) {
  const age = Date.now() - event.scheduled_at;
  const slot = new Date(event.scheduled_at);
  const cron = `${slot.getUTCMinutes()} ${slot.getUTCHours()} * * *`;
  if (!Number.isSafeInteger(event.scheduled_at) || age < 0 || age > 900_000 ||
      jobs[cron as keyof typeof jobs] !== event.job) {
    throw new Error('Invalid daily ingest time');
  }
  slot.setUTCSeconds(0,0);
  return slot.toISOString();
}
