import { operationResultFetch } from "./operations.ts";
import { libraryFetch } from "./library.ts";
import { syncFetch } from './sync.ts';
import jobs from './jobs.json' with { type: 'json' };

const origin = 'https://origin.ai-poker-wizard.app';
const syncPaths = new Set(['/health','/pair/exchange','/device','/status','/token','/ingest','/ingest/status']);
const unavailable = () => Response.json({error:'服務暫時無法使用'}, {status:503});

async function relay(env, path, body, authorization = '') {
  const result = await fetch(origin + path, {
    method: 'POST', redirect: 'manual',
    headers: {'X-APW-Origin':env.APW_ORIGIN_KEY, 'Content-Type':'application/json', Authorization:authorization},
    body,
  });
  if (result.status >= 300 && result.status < 400) {
    return Response.json({error:'UNEXPECTED_REDIRECT'}, {status:502});
  }
  return result;
}

async function deliver(env, event) {
  const result = await relay(env, '/v1/events', JSON.stringify(event));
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
      const response = await relay(env, path, request.body, request.headers.get('Authorization') || '');
      if (response.status === 202 && response.headers.get('X-APW-Enqueue') === '1') {
        const {ticket} = await response.json();
        await env.EVENTS.send({kind:'operation',ticket});
        return Response.json({ticket},{status:202,headers:{'Cache-Control':'no-store'}});
      }
      return response;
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
