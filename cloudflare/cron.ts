import {createClient} from '@supabase/supabase-js';
import {syncService, type SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import jobs from './jobs.json' with {type:'json'};

interface CronEnv extends SyncEnv {
  EVENTS: {send(item: {kind:'ingest',uid:number}): Promise<void>};
}

export async function handleCron(
  event: {uid:number; kind:string; job:string; scheduled_at:number}, env:CronEnv,
): Promise<boolean> {
  if (event.kind !== 'cron' || event.job !== 'daily_ledger_ingest') return false;
  const owner = event.uid;
  if (!Number.isSafeInteger(owner) || owner <= 0) return false;

  const stamp = dailySlot(event);
  const {db} = syncService(env,createClient);
  const {data,error} = await db.rpc("enqueue_daily_ledger_ingest",{p_owner:owner,p_slot:stamp});
  if (error || typeof data !== "boolean") return false;
  // A redelivery must wake pending work even if admission already succeeded.
  await env.EVENTS.send({kind:"ingest",uid:owner});
  return true;
}

type Schedule = {scheduled_at:number,job:string,resumed?:boolean};

type Page = Schedule & {kind:'cron',after?:number};
type Queue = {sendBatch(batch:{body:Page & {uid?:number}}[]):Promise<void>};

function scheduledUsers(env:SyncEnv,slot:string) {
  const {db}=syncService(env,createClient);
  return db.from('users').select('user_id')
    .eq('is_active',true).neq('gto_refresh_token','')
    .eq('schedule_enabled',true).lte('schedule_enabled_since',slot);
}

export async function stillScheduled(env:SyncEnv,uid:number,slot:string) {
  if(!Number.isSafeInteger(uid) || uid<=0) throw new Error('Missing scheduled account');
  const {data,error}=await scheduledUsers(env,slot).eq('user_id',uid).maybeSingle();
  if(error) throw new Error('Schedule lookup failed');
  return data?.user_id===uid;
}

// One message per user, reserving the last slot for the next keyset page.
export async function fanout(event:Page,env:SyncEnv & {EVENTS:Queue},slot:string) {
  const {data,error}=await scheduledUsers(env,slot)
    .gt('user_id',event.after??0).order('user_id').limit(100);
  if(error || !data) throw new Error('Schedule lookup failed');
  const {job,scheduled_at}=event;
  const base={kind:'cron',job,scheduled_at} as const;
  const batch=data.slice(0,99).map(({user_id})=>({body:{...base,uid:user_id}}));
  if(data.length===100) {
    await env.EVENTS.sendBatch([...batch,{body:{...base,after:data[98].user_id}}]);
  } else if(batch.length) await env.EVENTS.sendBatch(batch);
}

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
