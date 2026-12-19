import {processChat, type ChatEnv} from './telegram_chat.ts';
import {createClient} from '@supabase/supabase-js';
import {hmacHex, syncService} from '../supabase/functions/gtow-sync/handler.ts';
import copy from '../src/telegram_bot/onboarding.json' with {type:'json'};

type Device = {name:string, id:string, last_sync_at:string|null};
export type Update = {
  update_id:number;
  message?: {
    text?:string;
    photo?:unknown[];
    caption?:string;
    chat:{id:number, type:string};
    from?:{id:number, username?:string, first_name?:string, is_bot?:boolean};
    entities?:{type:string,offset:number,length:number}[];
  };
};

function pairCode() {
  const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), n=>alphabet[n & 31]).join('');
}

function reply(command:string, owner:boolean, code:string, prefix:string|null, data:{devices:Device[],revoked?:string}) {
  const parse_mode='Markdown';
  switch (command) {
    case '/start':
      return {text:copy.start.replace('{BINDING_GUIDE}',copy.guide)};
    case '/help':
      return {text:copy.help+(owner?copy.owner.replace('{TRAINING_HELP}',copy.training):''),parse_mode};
    case '/pair':
      return {text:'🔗 Chrome Extension 配對碼\n\n`'+code.match(/.{4}/g)!.join('-')+
        '`\n\n請在 5 分鐘內貼到 Extension popup。配對碼只能使用一次；之後 GTOW token 會自動同步。',parse_mode};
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

// Leave groups, addressed commands, callbacks
// and topic routing to PTB, which also uses the telegram_updates lease.
export async function handleTelegram(update:Update, env:ChatEnv) {
  const msg=update?.message, user=msg?.from, entity=msg?.entities?.[0];
  if (msg?.chat?.type!=='private' || !user || user.is_bot ||
      !Number.isSafeInteger(user.id) || user.id<=0 || user.id!==msg.chat.id ||
      !Number.isSafeInteger(update.update_id) || 'message_thread_id' in msg) return false;
  if (entity?.type!=='bot_command' || entity.offset!==0) return processChat(msg,update.update_id,user,env);
  if (!msg.text) return false;
  const [command,...args]=msg.text.toLowerCase().split(/\s+/);
  if (entity.length!==command.length || (args.length && command!=='/revoke')) return false;
  const raw=args.join('');
  const prefix=command==='/revoke' && /^[a-f0-9]{8,32}$/.test(raw)?raw:null;
  if (!['/start','/help','/pair','/devices','/revoke'].includes(command)) return false;
  if (!env.BOT_TOKEN) throw new Error('Missing Telegram binding');
  const {db,pepper}=syncService(env,createClient);
  const code=command==='/pair'?pairCode():'';
  const claim={p_update:update.update_id,p_lease:crypto.randomUUID()};
  const {data,error}=await db.rpc('claim_telegram_command',{
    ...claim,p_command:command,p_prefix:prefix,p_user:user.id,p_name:user.first_name??null,
    p_username:user.username??null,p_hash:code?await hmacHex(pepper,'pair:v1:'+code):null,
  });
  if (error || typeof data?.claimed!=='boolean') throw new Error('Telegram claim failed');
  if (!data.claimed) return true;
  let sent=false;
  try {
    const content=reply(command, String(user.id)===env.ADMIN_CHAT_ID,code,prefix,data);
    const result=await fetch('https://api.telegram.org/bot'+env.BOT_TOKEN+'/sendMessage',{
      method:'POST', redirect:'manual', signal:AbortSignal.timeout(15000),
      headers:{'Content-Type':'application/json'}, body:JSON.stringify({chat_id:user.id,...content}),
    });
    sent=result.ok && (await result.json() as {ok:boolean}).ok===true;
  } catch {
    // URLs contain secrets. Surface only a generic failure after releasing the lease.
  }
  const done=await db.rpc('finish_telegram_command',{...claim,p_sent:sent});
  if (done.error || done.data!==true || !sent) throw new Error('Telegram delivery failed');
  return true;
}
