import { syncFetch } from './sync.ts';
import jobs from './jobs.json' with { type: 'json' };

const origin = 'https://origin.ai-poker-wizard.app';
const syncPaths = new Set(['/health','/pair/exchange','/device','/status','/token','/ingest','/ingest/status']);

async function relay(env, path, body, authorization = '') {
  const result = await fetch(origin + path, {
    method: 'POST',
    redirect: 'manual',
    headers: {
      'X-APW-Origin': env.APW_ORIGIN_KEY,
      'Content-Type': 'application/json',
      Authorization: authorization,
    },
    body,
  });
  if (result.status >= 300 && result.status < 400) {
    return Response.json({error:'UNEXPECTED_REDIRECT'}, {status:502});
  }
  return result;
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (syncPaths.has(path)) return syncFetch(request, env);
    if (request.method !== 'POST' ||
        !/^\/v1\/(training|study|library|drills|operations)(\/[a-z]+)?$/.test(path)) {
      return Response.json({error:'NOT_FOUND'}, {status:404});
    }
    if (Number(request.headers.get('Content-Length')) > 65536) return new Response(null,{status:413});
    return relay(env, path, request.body, request.headers.get('Authorization') || '');
  },

  async scheduled(event, env) {
    const job = jobs[event.cron];
    if (!job) throw new Error('Unknown cron');
    const result = await relay(env, '/v1/cron', JSON.stringify({job, scheduled_at:event.scheduledTime}));
    if (!result.ok) throw new Error('Cron delivery failed: ' + result.status);
  },
};
