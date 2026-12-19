import {createClient} from '@supabase/supabase-js';
import {syncService,type SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import {dailySlot,deadline} from './cron.ts';

type Event = {uid:number,kind:'ingest',request_id?:string} |
  {uid:number,kind:'cron',job:'weekly_scorecard'|'daily_training_sync',scheduled_at:number,resumed?:boolean};
type Env = SyncEnv & {EVENTS:{send(event:Event):Promise<void>}};
type Row = {id:string,job:'ingest'|'weekly_scorecard'|'daily_training_sync',
  user_id:number,scheduled_at:number|null,request_id:string|null};

function checkUser(uid:number) {
  if(!Number.isSafeInteger(uid)||uid<=0) throw new Error('Invalid deferred account');
}

export async function postpone(event:Event,env:Env) {
  checkUser(event.uid);
  const job=event.kind==='ingest'?'ingest':event.job;
  const row:Row={id:crypto.randomUUID(),job,user_id:event.uid,scheduled_at:null,request_id:null};
  if(event.kind==='ingest') {
    if(event.request_id!=null && !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(event.request_id))
      throw new Error('Invalid ingest request');
    row.request_id=event.request_id??null;
  } else if(event.kind==='cron' && (job==='weekly_scorecard'||job==='daily_training_sync')) {
    dailySlot(event);
    row.scheduled_at=event.scheduled_at;
  } else throw new Error('Unsupported job');

  const {db}=syncService(env,createClient);
  const {error}=await db.from('deferred_owner_work').upsert(row,{onConflict:'user_id,job'});
  if(error) throw new Error('Deferred admission failed');
  // Browser sync can commit between the consumer's original check and this write.
  await wake(env,event.uid);
}

export async function wake(env:Env,uid:number) {
  checkUser(uid);
  const {db}=syncService(env,createClient);
  const {data,error}=await db.rpc('ready_owner_work',{p_user:uid});
  if(error||!Array.isArray(data)) throw new Error('Deferred lookup failed');
  for(const row of data as Row[]) {
    if(row.user_id!==uid) throw new Error('Deferred assignment changed');
    if(row.job==='ingest') {
      await env.EVENTS.send(row.request_id?{uid,kind:'ingest',request_id:row.request_id}:{uid,kind:'ingest'});
    } else if(row.job==='weekly_scorecard'||row.job==='daily_training_sync') {
      const event={uid,kind:'cron',job:row.job,scheduled_at:row.scheduled_at!,resumed:true} as const;
      // An expired window can never be run again. The consumer repeats this check.
      if(Date.now()<deadline(event)) {
        dailySlot(event);
        await env.EVENTS.send(event);
      }
    } else throw new Error('Invalid deferred job');
    // Do not lose work on send failure or delete a newer admission. Duplicate
    // sends contend on the same scheduled_jobs key or locked ingest cursor.
    const cleared=await db.from('deferred_owner_work').delete().eq('id',row.id);
    if(cleared.error) throw new Error('Deferred cleanup failed');
  }
}
