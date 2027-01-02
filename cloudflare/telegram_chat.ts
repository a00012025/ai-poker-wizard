import type {TelegramTrace} from './telegram_trace.js';
import type {MenuDB} from './telegram_menus.ts';
import type {Session} from './telegram_sessions.ts';
import {botCall,type TelegramRPC} from "./telegram_delivery.ts";
import copy from "../src/telegram_bot/onboarding.json" with {type:"json"};
import {createClient} from '@supabase/supabase-js';
import {syncService, type SyncEnv} from '../supabase/functions/gtow-sync/handler.ts';
import {solverAccount,parseAccount,type AccountRow} from './gtow.ts';
import type {Update} from './telegram.ts';

export type ChatEnv = SyncEnv & {
  trace?:TelegramTrace;
  TELEGRAM_DB?:TelegramRPC & MenuDB & {
    account(uid:number):Promise<AccountRow|null>;
    claimSessionIndex(uid:number,update:number,lease:string,live:boolean,inline:boolean):Promise<{claimed:boolean,sessions:Session[]}>;
  };
  ADMIN_CHAT_ID?:string;
  OWNER_CHAT_ID?:string;
  APW_ALLOWED_TELEGRAM_ID?:string;
  BOT_TOKEN:string;
  BOT_USERNAME?:string;
  APW_HAND_KEY?:string;
  HANDS?:{fetch(url:string,init:RequestInit):Promise<Response>};
};
export type AccountLookup=(uid:number)=>ReturnType<typeof solverAccount>;
type Message=NonNullable<Update['message']>;
type Lease={p_update:number,p_lease:string};
type Result={state?:string|null,fallback?:boolean};

function ordinary(msg:Message) {
  if ('document' in msg || 'media_group_id' in msg || 'business_connection_id' in msg ||
      'reply_to_message' in msg || 'forward_origin' in msg || 'via_bot' in msg) return false;
  if (!msg.text?.trim() && !msg.photo?.length) return false;
  // Keep shared-hand drills, uploaded history lookups and account commands on the Python Worker.
  return !/settoken|range|範圍|范围|圖|图|chart|^\s*\/|gtowizard\.com|^[a-f0-9-]{36}$|tm\d|\d{4}/i.test(
    (msg.text??msg.caption??'').trim());
}

export async function accountFor(env:ChatEnv,uid:number) {
  if(env.TELEGRAM_DB) return parseAccount(await env.TELEGRAM_DB.account(uid),uid);
  return solverAccount(syncService(env,createClient).db,uid);
}

async function analyze(db:TelegramRPC, lease:Lease, hands:NonNullable<ChatEnv['HANDS']>,
                       key:string, payload:object,trace?:TelegramTrace) {
  const stop=new AbortController();
  const deadline=setTimeout(()=>stop.abort(),5*60_000);
  let done=false;
  async function renew() {
    try {
      const result=await db.rpc('renew_telegram_chat',lease);
      if (result.error || result.data!==true) throw new Error('Lease expired');
      if (!done) timer=setTimeout(renew,30_000);
    } catch {
      stop.abort();
    }
  }
  let timer=setTimeout(renew,30_000);
  try {
    const invoke=()=>hands.fetch('https://hands.internal/run',{
      method:'POST',redirect:'manual',signal:stop.signal,
      headers:{'Content-Type':'application/json','X-APW-Hands':key},
      body:JSON.stringify(trace?{...payload,trace:true}:payload),
    });
    const response=await (trace?trace.run('chat',invoke):invoke());
    const {result,spans}=await response.json() as {result:Result,spans?:unknown};
    trace?.python(spans);
    if (!response.ok) throw new Error('Chat unavailable');
    if (stop.signal.aborted) throw new Error('Chat expired');
    return result;
  } finally {
    done=true;
    clearTimeout(timer);
    clearTimeout(deadline);
  }
}

type Sender=NonNullable<Message['from']>;
type Snapshot={state:string|null,live_pending?:boolean};
type ChatResult={state:string|null,reply?:Response};

async function withChat(db:TelegramRPC,id:number,user:Sender,
                        run:(snapshot:Snapshot,lease:Lease)=>Promise<ChatResult|false>) {
  const lease={p_update:id,p_lease:crypto.randomUUID()};
  const {data,error}=await db.rpc('claim_telegram_chat',{
    ...lease,p_user:user.id,p_username:user.username??null,p_name:user.first_name??null,
  });
  if (error || typeof data?.claimed!=='boolean') throw new Error('Chat claim failed');
  if (!data.claimed) return true;
  let completed=false;
  try {
    if (data.state!==null && (typeof data.state!=='string' || !data.state)) throw new Error('Missing snapshot');
    const result=await run(data,lease);
    if (!result) return false;
    const saved=result.state===data.state
      ?await db.rpc('finish_telegram_command',{...lease,p_sent:true})
      :await db.rpc('finish_telegram_chat',{...lease,p_state:result.state});
    if (saved.error || saved.data!==true) throw new Error('Chat save failed');
    completed=true;
    return result.reply??true;
  } finally {
    if (!completed) {
      const release=await db.rpc('finish_telegram_command',{...lease,p_sent:false});
      if (release.error || release.data!==true) throw new Error('Chat lease lost');
    }
  }
}

// Match telegram_bot.state.decode. Only the live flags survive a cleared conversation.
async function clearedState({state,live_pending}:Snapshot) {
  if (state===null) return null;
  // SQL NULL deletes the row, including a pending /live held separately from the zlib payload.
  const empty=live_pending?'':null;
  const bytes=Uint8Array.from(atob(state),c=>c.charCodeAt(0));
  const stream=new Response(bytes).body!.pipeThrough(new DecompressionStream('deflate'));
  const json=new TextDecoder('utf-8',{fatal:true}).decode(await new Response(stream).arrayBuffer());
  const snapshot=JSON.parse(json);
  if (!snapshot || typeof snapshot!=='object' || Array.isArray(snapshot)) throw Error('Invalid snapshot');
  const {live=false,resend=null}=snapshot;
  if (typeof live!=='boolean' || (resend!==null && (!Array.isArray(resend) ||
      !resend.every(value=>typeof value==='string' || Number.isSafeInteger(value))))) {
    throw Error('Invalid live state');
  }
  if (!live && !resend?.length) return empty;
  const packed=new Response(JSON.stringify({live,resend})).body!.pipeThrough(new CompressionStream('deflate'));
  return btoa(String.fromCharCode(...new Uint8Array(await new Response(packed).arrayBuffer())));
}

export async function clearChat(message:Message,id:number,user:Sender,env:ChatEnv,inline:boolean) {
  if (!inline && !env.BOT_TOKEN) return false;
  const db=env.TELEGRAM_DB??syncService(env,createClient).db;
  return withChat(db,id,user,async snapshot=>{
    const state=await clearedState(snapshot);
    const body={chat_id:user.id,text:copy.clear,message_thread_id:message.message_thread_id};
    if (inline) return {state,reply:Response.json({...body,method:'sendMessage'})};
    await botCall(env.BOT_TOKEN,'sendMessage',body,env.trace);
    return {state};
  });
}

export async function processChat(message:Message,id:number,user:Sender,env:ChatEnv,lookup?:AccountLookup) {
  const uid=user.id;
  const {HANDS,APW_HAND_KEY}=env;
  if (!HANDS || !APW_HAND_KEY || !env.ADMIN_CHAT_ID || !env.APW_ALLOWED_TELEGRAM_ID ||
      [env.ADMIN_CHAT_ID,env.OWNER_CHAT_ID,env.APW_ALLOWED_TELEGRAM_ID].includes(String(uid)) ||
      !ordinary(message)) return false;
  const db=env.TELEGRAM_DB??syncService(env,createClient).db;
  const account=await (lookup?lookup(uid):accountFor(env,uid));
  if (account ? !account.access : !env.BOT_TOKEN) return false;
  const access=account?.access;
  return withChat(db,id,user,async ({state,live_pending},lease)=>{
    if (live_pending) return false;
    if (!access) {
      await botCall(env.BOT_TOKEN,'sendMessage',{chat_id:uid,text:copy.guide},env.trace);
      return {state};
    }
    if (access.expiry<=Date.now()) return false;
    const result=await analyze(db,lease,HANDS,APW_HAND_KEY,
      {uid,path:'telegram/chat',body:{update_id:id,message,state},access},env.trace);
    if (result.fallback===true) return false;
    if (result.state!==null && !result.state) throw new Error('Missing chat state');
    return {state:result.state};
  });
}
