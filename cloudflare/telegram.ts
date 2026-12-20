import {handleMenu,type Callback} from './telegram_menus.ts';
import {sessionIndex} from './telegram_sessions.ts';
import {deliverReply} from "./telegram_delivery.ts";
import {clearChat,processChat, type ChatEnv, type AccountLookup} from './telegram_chat.ts';
import {createClient} from '@supabase/supabase-js';
import {hmacHex, syncService} from '../supabase/functions/gtow-sync/handler.ts';
import copy from '../src/telegram_bot/onboarding.json' with {type:'json'};

type Device = {name:string, id:string, last_sync_at:string|null};
export type Update = {
  update_id:number;
  callback_query?:Callback;
  message?: {
    text?:string;
    photo?:unknown[];
    caption?:string;
    chat:{id:number, type:string};
    message_thread_id?:number;
    from?:{id:number, username?:string, first_name?:string, is_bot?:boolean};
    entities?:{type:string,offset:number,length:number}[];
  };
};

function pairCode() {
  const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), n=>alphabet[n & 31]).join('');
}

function reply(command:string, code:string, prefix:string|null, data:{devices:Device[],revoked?:string}) {
  const parse_mode='Markdown';
  switch (command) {
    case '/start':
      return {text:copy.start.replace('{MCP_URL}',copy.mcp_url).replace('{BINDING_GUIDE}',copy.guide)};
    case '/help':
      return {text:copy.help.replace('{MCP_URL}',copy.mcp_url).replace('{TRAINING_HELP}',copy.training),parse_mode};
    case '/pair':
      return {text:'🔗 Chrome Extension 配對碼\n\n`'+code.match(/.{4}/g)!.join('-')+
        '`\n\n請在 5 分鐘內把這組一次性配對碼貼到 Chrome 工具列的 AI Poker Wizard，請勿轉傳。閱讀並勾選同步說明，按「配對並自動同步」，再登入自己的 GTO Wizard。首次同步 GTOW 授權後會自動開啟每日匯入、訓練同步與週報，可用 /schedule off 停用。',parse_mode};
    case '/revoke':
      if (!prefix) return {text:'請使用 `/revoke 裝置ID`。裝置 ID 可從 /devices 查看。',parse_mode};
      return {text:data.revoked?'已撤銷裝置：'+data.revoked:'找不到唯一對應的有效裝置，請重新查看 /devices。'};
    case '/devices': {
      const devices=data.devices;
      if (!devices.length) return {text:'目前沒有已配對的 Chrome Extension。輸入 /pair 開始配對。'};
      const lines=['🧩 已配對裝置',''];
      for (const row of devices) {
        const name=row.name.replace(/[_*\x60\[]/g,'\\$&');
        const sync=row.last_sync_at
          ?new Date(row.last_sync_at).toISOString().slice(0,16).replace('T',' ')+' UTC'
          :'尚未同步';
        lines.push('• '+name+'\n  ID: `'+row.id.split('-')[0]+'` · '+sync);
      }
      lines.push('\n撤銷：`/revoke 裝置ID`');
      return {text:lines.join('\n'),parse_mode};
    }
    default: throw new Error('Unsupported command');
  }
}

// Telegram entities identify the addressed bot. Keep topic replies in the same thread.
export async function handleTelegram(update:Update, env:ChatEnv, lookup?:AccountLookup, inline=false) {
  const query=update?.callback_query;
  if(query) return handleMenu(env,update.update_id,query.from?.id,"",inline,query.message?.message_thread_id,query);
  const msg=update?.message, user=msg?.from, entity=msg?.entities?.[0];
  if (msg?.chat?.type!=='private' || !user || user.is_bot ||
      !Number.isSafeInteger(user.id) || user.id<=0 || user.id!==msg.chat.id ||
      !Number.isSafeInteger(update.update_id)) return false;
  const thread=msg.message_thread_id;
  if (entity?.type!=='bot_command' || entity.offset!==0)
    return thread===undefined && processChat(msg,update.update_id,user,env,lookup);
  if (!msg.text) return false;
  const [token,...args]=msg.text.trimEnd().toLowerCase().split(/\s+/);
  if (entity.length!==token.length) return false;
  const [command,target,...extra]=token.split('@');
  if(target!==undefined) {
    if(!env.BOT_USERNAME) return false;
    if(extra.length || target!==env.BOT_USERNAME) return true;
  }
  if (args.length && ['/live','/drill'].includes(command)) return false;
  if (command==='/clear') return clearChat(msg,update.update_id,user,env,inline);
  if(env.TELEGRAM_DB && ["/lives","/live_sessions","/sessions","/online_sessions"].includes(command)) {
    const db=env.TELEGRAM_DB;
    const live=command.startsWith("/live");
    const claim={p_update:update.update_id,p_lease:crypto.randomUUID()};
    const result=await db.claimSessionIndex(user.id,update.update_id,claim.p_lease,live,inline);
    if(!result.claimed) return true;
    let content;
    try {
      content=sessionIndex(result.sessions,live);
    } catch {
      console.warn({event:'telegram_menu_unavailable',kind:'sessions'});
      content={text:'場次清單暫時無法顯示，請稍後再試。'};
    }
    return deliverReply(db,claim,env.BOT_TOKEN,user.id,content,inline,env.trace,thread);
  }
  const raw=args.join('');
  const prefix=command==='/revoke' && /^[a-f0-9]{8,32}$/.test(raw)?raw:null;
  if (!['/start','/help','/pair','/devices','/revoke'].includes(command)) {
    const menu=command==='/schedule' && args.length?
      '/schedule '+(['on','off'].includes(args.join(' '))?args[0]:'usage'):command;
    return handleMenu(env,update.update_id,user.id,menu,inline,thread);
  }
  if (!env.BOT_TOKEN) throw new Error('Missing Telegram binding');
  const service=!env.TELEGRAM_DB || command==='/pair'?syncService(env,createClient):null;
  const db=env.TELEGRAM_DB??service!.db;
  const direct=inline && !!env.TELEGRAM_DB && ['/start','/help','/devices'].includes(command);
  const code=command==='/pair'?pairCode():'';
  const claim={p_update:update.update_id,p_lease:crypto.randomUUID()};
  const {data,error}=await db.rpc('claim_telegram_command',{
    ...claim,p_command:command,p_prefix:prefix,p_user:user.id,p_name:user.first_name??null,
    p_username:user.username??null,p_hash:code?await hmacHex(service!.pepper,'pair:v1:'+code):null,
    ...(direct?{p_inline:true}:{}),
  });
  if (error || typeof data?.claimed!=='boolean') throw new Error('Telegram claim failed');
  if (!data.claimed) return true;
  const content=reply(command,code,prefix,data);
  return deliverReply(db,claim,env.BOT_TOKEN,user.id,content,direct,env.trace,thread);
}
