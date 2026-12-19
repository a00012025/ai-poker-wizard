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

type Schedule = {scheduled_at:number,job:string,resumed?:boolean};

export function deadline(event:Schedule) {
  const minute=Math.floor(event.scheduled_at/60_000)*60_000;
  // Weekly evidence has a lower bound only. Stop before next Monday in Taipei.
  if(event.resumed===true && event.job==='weekly_scorecard') return minute+3*3_600_000;
  if(event.resumed===true && event.job==='daily_training_sync') return minute+24*3_600_000;
  return event.scheduled_at+900_001;
}

export function dailySlot(event:Schedule) {
  const now=Date.now();
  const slot = new Date(event.scheduled_at);
  const day=event.job==='weekly_scorecard' && slot.getUTCDay()===0?'SUN':'*';
  const cron = `${slot.getUTCMinutes()} ${slot.getUTCHours()} * * ${day}`;
  if (!Number.isSafeInteger(event.scheduled_at) || event.scheduled_at>now || now>=deadline(event) ||
      jobs[cron as keyof typeof jobs] !== event.job) {
    throw new Error('Invalid scheduled time');
  }
  slot.setUTCSeconds(0,0);
  return slot.toISOString();
}
