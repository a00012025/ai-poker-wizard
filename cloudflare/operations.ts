import {pairedRequest, reply} from './paired.ts';
import type {SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';

const missing = () => reply({error:'查詢已結束，請重新操作'},404);
const unavailable = () => reply({error:'服務暫時無法使用，請稍後重試。'},503);

export async function operationResultFetch(request: Request, env: SyncEnv) {
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/v1/operations/result') return missing();
  try {
    const context = await pairedRequest(request,env);
    if (context instanceof Response) return context;
    const {db,owner,body:{ticket}} = context;
    if (typeof ticket !== 'string' || !/^[A-Za-z0-9_-]{32}$/.test(ticket)) return missing();
    const {data,error} = await db.from('companion_operations').select('status,result')
      .eq('user_id',owner).eq('ticket',ticket).gt('expires_at',new Date().toISOString()).maybeSingle();
    if (error) return unavailable();
    if (!data) return missing();
    if (data.status === null) {
      // Existing extensions immediately repeat a 202. Do not wake the Python service.
      await new Promise(resolve => setTimeout(resolve,2000));
      return reply({ticket},202);
    }
    if (![200,400,401,503].includes(data.status) || !data.result ||
        typeof data.result !== 'object' || Array.isArray(data.result)) return unavailable();
    return reply(data.result,data.status);
  } catch {
    return unavailable();
  }
}
