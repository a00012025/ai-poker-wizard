import {trainingProgress} from './training_progress.ts';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {syncService,type SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import topics from '../src/training/daily_topics.json' with {type:'json'};
import {dailySlot} from './cron.ts';
import {loadTraining} from './training.ts';
import {canReadGTOW,isLinked,readSessions} from './gtow.ts';
import {InputError} from './execute.ts';

type Assignment = {
  number:number, slot:number, started_at:string, drill_id:string, hands:number, carried_hands:number,
};
type Session = {created_at:string, drill:string, total_hands:number, gto_score_avg:number};

// Supabase and GTOW report microseconds. Date.parse truncates to milliseconds.
function micros(iso:string) {
  const fraction = /\.(\d+)/.exec(iso)?.[1] ?? '';
  return Date.parse(iso)*1000 + Number(fraction.padEnd(6,'0').slice(3,6));
}

export function trainingAttempts(slots:Assignment[],sessions:Session[]) {
  return slots.flatMap(slot => {
    if (!slot.drill_id || !slot.started_at || slot.hands >= topics.target) return [];
    const start = micros(slot.started_at);
    let hands = 0, points = 0;
    for (const session of sessions) {
      if (String(session.drill) !== slot.drill_id || !(micros(session.created_at) >= start)) continue;
      const count = Number(session.total_hands || 0);
      hands += count;
      points += count * Number(session.gto_score_avg || 0);
    }
    if (hands <= slot.hands - slot.carried_hands) return [];
    return [{slot:slot.slot,started:slot.started_at,hands,score:points/hands}];
  });
}

async function latest(db:SupabaseClient,uid:number): Promise<Assignment[]> {
  const {data,error} = await db.from('daily_training')
    .select('number,slot,drill_id,started_at,hands,carried_hands,finished_at')
    .eq('user_id',uid).order('number',{ascending:false}).order('slot').limit(2);
  if (error || !data) throw new Error('Training unavailable');
  return data.filter(row=>row.number===data[0].number && !row.finished_at);
}

async function sync(db:SupabaseClient,uid:number,slots:Assignment[]) {
  const pending = slots.filter(row=>row.drill_id && row.started_at && row.hands < topics.target);
  if (!pending.length) return true;
  const start = Math.min(...pending.map(row=>Date.parse(row.started_at)));
  const sessions = await readSessions(db,uid,start).catch(()=>null);
  if (!sessions) return false;
  for (const attempt of trainingAttempts(pending,sessions)) {
    const {error} = await db.rpc('record_training_attempt',{
      p_user:uid,p_number:pending[0].number,p_slot:attempt.slot,p_started:attempt.started,
      p_hands:attempt.hands,p_score:attempt.score,p_target:topics.target,
    });
    if (error) throw new Error('Training update failed');
  }
  return true;
}

export const trainingHandlers = {
  async 'training/sync'(db:SupabaseClient,uid:number) {
    if (!await isLinked(db,uid)) throw new InputError('請先連結自己的 GTO Wizard 帳號');
    const synced = await sync(db,uid,await latest(db,uid));
    return trainingProgress(await loadTraining(db,uid),new Date(),
      synced ? '' : '同步失敗，顯示上次進度。請確認 GTOW 登入後重試。');
  },
};

export async function handleTrainingCron(
  event:{kind:string,job:string,scheduled_at:number,uid:number},env:SyncEnv,
) {
  if (event.kind!=='cron' || event.job!=='daily_training_sync') return false;
  const uid = event.uid;
  if (!Number.isSafeInteger(uid) || uid<=0) return false;
  const slot = dailySlot(event);
  const {db} = syncService(env,createClient);
  // Defer an expired account before claiming its slot.
  const pending = await latest(db,uid);
  if (pending.length && !await canReadGTOW(db,uid)) return false;
  const {data,error} = await db.rpc('claim_daily_training_sync',{p_user:uid,p_slot:slot});
  if (error || typeof data !== 'boolean') throw new Error('Training claim failed');
  if (!data) return true;

  let done = false;
  try {
    done = !pending.length || (await isLinked(db,uid) && await sync(db,uid,pending));
  } finally {
    const {error} = await db.from('scheduled_jobs').update({
      finished_at:new Date().toISOString(), status:done ? 'done' : 'failed',
      failure:done ? null : 'TrainingSyncFailure',
    }).eq('user_id',uid).eq('job',event.job).eq('scheduled_at',slot).eq('status','running');
    if (error) throw new Error('Scheduled job update failed');
  }
  if (!done) throw new Error('Scheduled training sync failed');
  return true;
}
