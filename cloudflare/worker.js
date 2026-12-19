import { executeTicket } from "./execute.ts";
import {handChecks, handHandlers} from "./hands.ts";
import { canReadGTOW } from "./gtow.ts";
import { trainingHandlers, handleTrainingCron } from "./training_sync.ts";
import { submitFetch } from './submit.ts';
import { trainingFetch } from './training.ts';
import { handleTelegram } from './telegram.ts';
import { handleCron } from './cron.ts';
import { operationResultFetch } from "./operations.ts";
import { libraryFetch } from "./library.ts";
import { syncFetch } from './sync.ts';
import jobs from './jobs.json' with { type: 'json' };

const origin = 'https://origin.ai-poker-wizard.app';
const syncPaths = new Set(['/health','/pair/exchange','/device','/status','/token','/ingest','/ingest/status']);
const unavailable = () => Response.json({error:'服務暫時無法使用'}, {status:503});

async function deliver(env, event) {
  if (event.kind === 'telegram' && await handleTelegram(event.update,env)) return;
  if (event.kind === 'cron' && await handleCron(event,env)) return;
  if (event.kind === 'cron' && await handleTrainingCron(event,env)) return;
  if (event.kind === "operation") {
    const handled = await executeTicket(event, env,
      {...trainingHandlers, ...handHandlers}, {...handChecks(env), "training/sync":canReadGTOW});
    if (handled) return;
  }

  const result = await fetch(origin + '/v1/events', {
    method:'POST', redirect:'manual',
    headers:{'X-APW-Origin':env.APW_ORIGIN_KEY,'Content-Type':'application/json'},
    body:JSON.stringify(event),
  });
  // The origin streams whitespace while processing long imports. A broken
  // stream, even with HTTP 200, cannot acknowledge an incomplete operation.
  if (!result.ok || (await result.text()).trim() !== 'OK') throw new Error('Event incomplete');
  if (event.kind === 'telegram') {
    const {message, callback_query} = event.update;
    if (/^\/ingest(?:@\w+)?(?:\s|$)/i.test(message?.text ?? '') ||
        callback_query?.data === 'fullingest:confirm') await env.EVENTS.send({kind:'ingest'});
  }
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
  // Neither manual credentials nor messages quoting them belong in a queue.
  if (/settoken/i.test(raw)) await deliver(env, event);
  else await env.EVENTS.send(event);
  return new Response('OK');
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    try {
      if (path === '/telegram' && request.method === 'POST') return await webhook(request,env);
      if (syncPaths.has(path)) {
        const response = await syncFetch(request, env);
        if (path === '/ingest' && request.method === 'POST' && response.ok)
          await env.EVENTS.send({kind:'ingest'});
        return response;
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
      try {
        await deliver(env, message.body);
        message.ack();
      } catch {
        console.warn('Delivery failed', message.body.kind, message.attempts);
        message.retry({delaySeconds:Math.min(120, 5 * 2 ** (message.attempts || 1))});
      }
    }
  },
};
