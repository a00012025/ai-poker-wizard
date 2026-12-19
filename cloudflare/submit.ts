import {pairedRequest, reply} from './paired.ts';
import type {SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';

type SubmitEnv = SyncEnv & {
  EVENTS: {send(event:{kind:'operation',ticket:string}):Promise<void>};
};

const fields: Record<string,string[]> = {
  'study/analyze':['text','answer'],
  'study/followup':['text','answer','question'],
  'training/start':[],
  'training/sync':[],
  'training/change':['number','slot','old','node'],
  'drills/template':['node'],
  'drills/preview':['hand'],
  'drills/create':['hand','id'],
};
const unavailable = () => reply({error:'服務暫時無法使用，請稍後重試。'},503);

export async function submitFetch(request: Request, env: SubmitEnv) {
  const path = new URL(request.url).pathname.slice('/v1/'.length);
  if (request.method !== 'POST' || !Object.hasOwn(fields,path))
    return reply({error:'找不到功能'},404);
  try {
    const context = await pairedRequest(request,env);
    if (context instanceof Response) return context;
    const {db,owner,deviceId,body} = context;
    const payload = Object.fromEntries(fields[path].filter(key=>Object.hasOwn(body,key))
      .map(key=>[key,body[key]]));
    const ticket = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24))))
      .replaceAll('+','-').replaceAll('/','_');
    const {data,error} = await db.rpc('submit_companion_operation',{
      p_owner:owner,p_device:deviceId,p_ticket:ticket,p_path:path,p_payload:payload,
    });
    if (error) return unavailable();
    if (data === 'busy') return reply({error:'請先等候進行中的查詢完成'},429);
    if (data === 'revoked') return reply({error:'請重新配對此裝置'},401);
    if (data !== 'accepted') return unavailable();
    try {
      await env.EVENTS.send({kind:'operation',ticket});
    } catch {
      // Release the slot unless a delivery has already claimed it.
      await db.from('companion_operations').delete()
        .eq('user_id',owner).eq('ticket',ticket).eq('attempts',0);
      return unavailable();
    }
    return reply({ticket},202);
  } catch {
    return unavailable();
  }
}
