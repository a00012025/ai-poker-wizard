import {createClient} from '@supabase/supabase-js';
import {syncService} from '../supabase/functions/gtow-sync/handler.ts';
import {solverAccount} from './gtow.ts';
import {dailySlot,deadline,handleCron,fanout,stillScheduled} from './cron.ts';
import {postpone} from './deferred.ts';
import {handleTelegram} from './telegram.ts';
import {trainingHandlers,handleTrainingCron} from './training_sync.ts';
import {handHandlers} from './hands.ts';
import {executeTicket} from './execute.ts';

function liveUpdate(id,index) {
  if(!Number.isSafeInteger(id) || id<=0) throw Error('Invalid live update');
  if(index===undefined) return {update_id:id}; // Pre-parallel queue messages.
  if(!Number.isSafeInteger(index) || index<0) throw Error('Invalid live index');
  return {update_id:id,index};
}

function liveCommand(update) {
  if(update.callback_query) return false;
  const message=update.message, entity=message?.entities?.[0];
  if(entity?.type!=='bot_command' || entity.offset!==0) return false;
  const command=message.text?.split(/\s+/,1)[0];
  return command?.length===entity.length && /^\/live(?:@\w+)?$/i.test(command);
}

async function dispatch(env,uid,path,body,access) {
  const response=await env.HANDS.fetch('https://hands.internal/run',{
    method:'POST',redirect:'manual',
    headers:{'Content-Type':'application/json','X-APW-Hands':env.APW_HAND_KEY},
    body:JSON.stringify({uid,path,body,access}),
  });
  if(!response.ok) throw Error('Private delivery failed');
  const result=await response.json();
  if(path==='jobs/ingest' && result.deferred===true) return postpone(body,env);
  if(result.next===null) return;
  if(result.next?.kind==='live') {
    if((path!=='telegram/update' && path!=='jobs/live') || result.next.update_id!==body.update_id)
      throw Error('Unexpected live continuation');
    const {indices}=result.next;
    if(!Array.isArray(indices) || !indices.length || indices.length>5 || new Set(indices).size!==indices.length)
      throw Error('Invalid live batch');
    return env.EVENTS.sendBatch(indices.map(index=>({
      body:{kind:'live',uid,...liveUpdate(body.update_id,index)},
    })));
  }
  if(result.next?.kind!=='ingest') throw Error('Incomplete delivery');
  const next={kind:'ingest',uid};
  if(result.next.request_id) next.request_id=result.next.request_id;
  // A continuation without a request ID wakes a different pending import.
  if(path==='telegram/update' || (body.source==='telegram' && next.request_id))
    next.source='telegram';
  await env.EVENTS.send(next);
}

async function accessFor(env,uid) {
  const {db}=syncService(env,createClient);
  return (await solverAccount(db,uid))?.access??null;
}

export async function deliver(env,event) {
  if(event.kind==='operation') {
    if(!await executeTicket(event,env,{...trainingHandlers,...handHandlers}))
      throw Error('Unsupported operation');
    return;
  }
  if(event.kind==='telegram') {
    const update=event.update;
    if(await handleTelegram(update,env)) return;
    const user=(update.callback_query??update.message)?.from;
    if(!user || user.is_bot || !Number.isSafeInteger(user.id) || user.id<=0) return;
    return dispatch(env,user.id,'telegram/update',update,liveCommand(update)?null:await accessFor(env,user.id));
  }
  if(event.kind==='cron') {
    if(event.resumed && Date.now()>=deadline(event)) return;
    const slot=dailySlot(event);
    if(event.uid===undefined && !event.resumed) return fanout(event,env,slot);
    if(!await stillScheduled(env,event.uid,slot)) return;
    if(await handleCron(event,env) || await handleTrainingCron(event,env)) return;
    if(event.job==='daily_training_sync') return postpone(event,env);
    if(event.job!=='weekly_scorecard') throw Error('Unknown schedule');
  } else if(event.kind!=='ingest' && event.kind!=='live') throw Error('Unknown event');

  const uid=event.uid;
  if(!Number.isSafeInteger(uid) || uid<=0) throw Error('Missing account');
  const access=await accessFor(env,uid);
  if(event.kind==='live') return dispatch(env,uid,'jobs/live',liveUpdate(event.update_id,event.index),access);
  const botImport=event.kind==='ingest' && event.source==='telegram';
  if(!access && !botImport) return postpone(event,env);
  return dispatch(env,uid,event.kind==='ingest'?'jobs/ingest':'jobs/weekly',event,access);
}
