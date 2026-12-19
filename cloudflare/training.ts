import type {SupabaseClient} from "@supabase/supabase-js";
import {pairedRequest,reply} from './paired.ts';
import type {SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import {trainingProgress, type Row} from './training_progress.ts';

export async function loadTraining(db:SupabaseClient,owner:number) {
  const rows:Row[] = [];
  const pageSize = 500;
  for (;;) {
    const {data,error,count} = await db.from('daily_training')
      .select('number,slot,assigned_on,node,hands,score,finished_at,url,scope',{count:'exact'})
      .eq('user_id',owner).order('number').order('slot').range(rows.length,rows.length+pageSize-1);
    if (error || !data) throw new Error('Training unavailable');
    rows.push(...data);
    if (count === null ? data.length < pageSize : rows.length >= count) return rows;
    if (!data.length) throw new Error('Incomplete history');
  }
}

export async function trainingFetch(request:Request,env:SyncEnv) {
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/v1/training') {
    return reply({error:'找不到功能'},404);
  }
  try {
    const context = await pairedRequest(request,env);
    if (context instanceof Response) return context;
    return reply(trainingProgress(await loadTraining(context.db,context.owner)));
  } catch {
    return reply({error:'服務暫時無法使用，請確認 GTOW 登入後重試'},503);
  }
}
