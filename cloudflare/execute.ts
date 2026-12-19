import {createClient, type SupabaseClient} from '@supabase/supabase-js';
import {syncService, type SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';

export class InputError extends Error {}

type Handler<E> = (db:SupabaseClient,uid:number,body:Record<string,unknown>,env:E)=>Promise<object>;
type Check = (db:SupabaseClient,uid:number)=>Promise<boolean>;

function safeResult(value:object) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid result');
  JSON.stringify(value,(_,v)=>{
    if (typeof v==='number' && !Number.isFinite(v)) throw new Error('Invalid number');
    return v;
  });
  return value;
}

export async function executeTicket<E extends SyncEnv & {EVENTS?:{send(event: {kind:"operation",ticket:string}):Promise<void>}}>(
  event:{kind:'operation',ticket:string}, env:E, handlers:Record<string,Handler<E>>,
  preflight:Record<string,Check>={},
):Promise<boolean> {
  const {db}=syncService(env,createClient);
  async function claim(paths:string[],checks:string[]) {
    const {data,error}=await db.rpc('claim_companion_operation',{
      p_ticket:event.ticket,p_paths:paths,p_checks:checks,
    });
    if (error || !data) throw new Error('Ticket claim failed');
    return data;
  }

  let op=await claim(Object.keys(handlers),Object.keys(preflight));
  if (op.state==='preflight') {
    // The RPC only releases an owner and path here. Recheck the lease and
    // revocation atomically before obtaining any private payload.
    if (!Number.isSafeInteger(op.owner)) throw new Error('Invalid user');
    if (!await preflight[op.path](db,op.owner)) return false;
    op=await claim([op.path],[]);
  }
  if (op.state==='done') return true;
  if (op.state==='unsupported') return false;

  let status=503;
  let result:object={error:'查詢中斷，請確認進度後重試'};
  if (op.state==='revoked') {
    status=401;
    result={error:'請重新配對此裝置'};
  } else if (op.state==='claimed') {
    try {
      if (!Number.isSafeInteger(op.owner)) throw new Error('Invalid user');
      result=safeResult(await handlers[op.path](db,op.owner,op.payload,env));
      status=200;
    } catch (error) {
      if (error instanceof InputError) {
        status=400;
        result={error:error.message};
      }
    }
  } else if (op.state!=='exhausted') {
    throw new Error('Ticket unavailable');
  }

  if (status===200 && op.path==="drills/create" && "_range" in result) {
    if (!env.EVENTS) throw new Error("Missing operation queue");
    const {data,error}=await db.rpc("checkpoint_training_range",{
      p_ticket:event.ticket,p_attempt:op.attempt,p_cursor:result._range,
    });
    if (error) throw new Error("Range checkpoint failed");
    if (data) await env.EVENTS.send({kind:"operation",ticket:event.ticket});
    return true;
  }

  const {error}=await db.rpc('finish_companion_operation',{
    p_ticket:event.ticket,p_attempt:op.attempt,p_status:status,p_result:result,
  });
  // A stale delivery fenced out by a newer attempt has nothing left to do.
  if (error) throw new Error('Ticket completion failed');
  return true;
}
