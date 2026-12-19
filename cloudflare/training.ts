import type {SupabaseClient} from "@supabase/supabase-js";
import {pairedRequest,reply} from './paired.ts';
import type {SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import topics from '../src/training/daily_topics.json' with {type:'json'};

const names: Record<string,string> = {...topics.preflop,...topics.postflop,...topics.mixed};
const templates = [topics.preflop,topics.postflop].flatMap((topics,slot) =>
  Object.entries(topics).map(([node,label]) => ({node,label,slot})));

type Row = {
  number:number, slot:number, assigned_on:string, finished_at:string|null,
  node:string, hands:number, score:number|null, url:string|null, scope:string|null,
};

function schedule(number:number, days:Map<number,Row[]>) {
  // A review immediately after a full rotation belongs to the previous cycle.
  const regular = number - Math.floor(number/7);
  const size = topics.rotation.length;
  const cycle = Math.floor((regular-1)/size);
  const start = (count:number) => count + Math.floor(count/6) + 1;
  const first = start(cycle*size), stop = start((cycle+1)*size);
  let next = 0;
  const rows = Array.from({length:stop-first},(_,index) => {
    const number = first + index;
    const review = number%7 === 0;
    const nodes = review ? [] : topics.rotation[next++].slice();
    return {number, review, done:false, nodes};
  });
  for (const [index,row] of rows.entries()) {
    const actual = days.get(row.number);
    if (!actual) continue;
    row.done = actual.every(slot => !!slot.finished_at);
    for (const {slot,node} of actual) {
      const planned = row.nodes[slot];
      if (!row.review && planned !== node) {
        // A changed topic displaces the original into its next regular occurrence.
        const later = rows.slice(index+1).find(r => r.nodes[slot] === node);
        if (later) later.nodes[slot] = planned;
      }
      row.nodes[slot] = node;
    }
  }
  return rows.map(({nodes,...row}) => ({...row,labels:nodes.map(node => names[node])}));
}

export function trainingProgress(rows:Row[], now = new Date(), notice = '') {
  const days = new Map<number,Row[]>();
  for (const row of rows) {
    if (!Object.hasOwn(names,row.node)) throw new Error('Unknown training node');
    if (!days.has(row.number)) days.set(row.number,[]);
    days.get(row.number)!.push(row);
  }
  const last = rows.at(-1)?.number ?? 0;
  const today = new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
  const advance = last && days.get(last)!.every(r => r.finished_at && r.assigned_on < today);
  const number = advance ? last+1 : last || 1;
  const history = Array.from(days,([number,slots]) => ({
    number,
    slots:slots.map(({node,hands,score,url,scope}) => ({
      node,label:names[node],hands,score,url:number===last ? url : null,scope:number===last ? scope : null,
    })),
  }));
  return {number,target:topics.target,slots:history.length && !advance ? history.at(-1)!.slots : [],
    notice,history,templates,schedule:schedule(number,days)};
}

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
