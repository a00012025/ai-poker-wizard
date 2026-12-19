import {TelegramTrace,tracedEnv} from './telegram_trace.js';
import {deliver} from "./events.js";
import {wake} from "./deferred.ts";
import { submitFetch } from './submit.ts';
import { trainingFetch } from './training.ts';
import { operationResultFetch } from "./operations.ts";
import { libraryFetch } from "./library.ts";
import { syncFetch } from './sync.ts';
import jobs from './jobs.json' with { type: 'json' };

const syncPaths = new Set(['/health','/pair/exchange','/device','/status','/token','/ingest','/ingest/status']);
const unavailable = () => Response.json({error:'服務暫時無法使用'}, {status:503});


function delivery(update) {
  const query=update.callback_query, message=query?query.message:update.message;
  const actor=query?query.from:message?.from;
  if(query && message?.chat?.type==='private' && (!actor || actor.is_bot || actor.id!==message.chat.id))
    return {ignore:true};
  if(message?.chat?.type!=='private' || !Number.isSafeInteger(actor?.id) ||
     actor.id<=0 || actor.is_bot || actor.id!==message.chat.id) return {};
  if(query) {
    // Background work keeps the queue's execution budget. Only acknowledge
    // actions whose in-app answer is an unconditional progress indication.
    if(query.id && /^(?:lvd:|src2:|fq:|drills:(?:rfi|bb_defend)$|daily:(?:build|cycle)$)/.test(query.data)) {
      return {receipt:{method:'answerCallbackQuery',callback_query_id:query.id,text:'處理中…'}};
    }
    return {direct:true};
  }
  const entity=message.entities?.[0], command=message.text?.split(/\s+/,1)[0];
  if(entity?.type==='bot_command' && entity.offset===0 && command?.length===entity.length &&
      !/^\/(?:review|today)(?:@\w+)?$/i.test(command) &&
      !/^\/drill(?:@\w+)?\s+\S/i.test(message.text)) return {direct:true};
  if(message.text || message.photo || message.document)
    return {receipt:{method:'sendChatAction',chat_id:actor.id,
      message_thread_id:message.message_thread_id,action:'typing'}};
  return {};
}

async function webhook(request, env) {
  const secret = env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== secret)
    return new Response(null,{status:403});
  const raw = await request.text();
  if (raw.length > 120000) return new Response(null,{status:413});
  const update = JSON.parse(raw);
  if (!Number.isSafeInteger(update?.update_id)) return new Response(null,{status:400});
  const event = {kind:'telegram', update};
  const trace=new TelegramTrace(event,'webhook');
  const local=tracedEnv(env,trace);
  let status='failed';
  try {
    const manual=/settoken/i.test(raw);
    const {direct,receipt,ignore}=delivery(update);
    if(ignore) {
      status='ok';
      return new Response('OK');
    }
    if(manual || direct) {
      try {
        const reply=await deliver(local,event,!manual);
        status=reply?'inline':'ok';
        return reply??new Response('OK');
      } catch(error) {
        if(manual) throw error;
      }
    }
    if(receipt?.method==='answerCallbackQuery') update.callback_query.answered=true;
    await trace.run('queue',()=>env.EVENTS.send(trace.queued(event)));
    status='queued';
    return receipt?Response.json(receipt):new Response('OK');
  } finally {
    trace.finish(status);
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    try {
      if (path === '/telegram' && request.method === 'POST') return await webhook(request,env);
      if (syncPaths.has(path)) {
        return await syncFetch(request, env, async event=>{
          if (event.kind === 'wake') {
            try { return await wake(env,event.uid); } catch { /* Queue the retry below. */ }
          }
          await env.EVENTS.send(event);
        });
      }
      if (request.method !== 'POST' ||
          !/^\/v1\/(training|study|library|drills|operations)(\/[a-z]+)?$/.test(path))
        return new Response(null,{status:404});
      if (Number(request.headers.get('Content-Length')) > 65536) return new Response(null,{status:413});
      if (path.startsWith("/v1/library")) return await libraryFetch(request, env);
      if (path === "/v1/operations/result") return await operationResultFetch(request, env);
      if (path === '/v1/training') return await trainingFetch(request,env);
      return await submitFetch(request,env);
    } catch {
      return unavailable();
    }
  },

  async scheduled(event, env) {
    const job = jobs[event.cron];
    if (job) await env.EVENTS.send({kind:'cron',job,scheduled_at:event.scheduledTime});
  },

  async queue(batch, env) {
    for (const message of batch.messages) {
      const trace=["telegram","live"].includes(message.body.kind)?new TelegramTrace(message.body,"queue"):null;
      try {
        if (message.body.kind==="wake") await wake(env,message.body.uid);
        else await deliver(trace?tracedEnv(env,trace):env, message.body);
        trace?.finish("ok");
        message.ack();
      } catch {
        trace?.finish("retry");
        console.warn('Delivery failed', message.body.kind, message.attempts);
        message.retry({delaySeconds:Math.min(120, 5 * 2 ** (message.attempts || 1))});
      }
    }
  },
};
