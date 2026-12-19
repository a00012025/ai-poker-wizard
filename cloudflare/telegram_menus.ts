import {staticMenu,cancelAnswer} from './telegram_static.ts';
import {trainingMenu} from './telegram_training.ts';
import {queueMenu} from './telegram_queue.ts';
import {deliverReply,botCall} from './telegram_delivery.ts';
import type {ChatEnv} from './telegram_chat.ts';

const commands=new Map([
  ['/drills','/drills'],['/fullingest','/fullingest'],['/schedule','/schedule'],
  ['/training','daily:map'],['/queue','qpg:0'],['/plan','/plan']
]);
const buttons=/^(?:lvs:[1-9]\d{0,18}|(?:lvpg|lvwhy):[1-9]\d{0,18}:\d{1,9}|fullingest:cancel|qpg:\d{1,9}|daily:(?:map|stats|plan|preview|pick:[1-9]\d*:[01]:[a-z0-9_]+))$/;
export type MenuDB={
  claimMenu(uid:number,id:number,lease:string,name:string):Promise<{claimed:boolean,data:any}>;
  finishLive(uid:number,id:number,lease:string,name:string,mid:number|null):Promise<boolean>;
};
type Callback={id:string,data:string,from:{id:number,is_bot?:boolean},
  message?:{chat:{id:number,type:string},message_id:number,message_thread_id?:number}};

function render(name:string,data:any) {
  if(name==='/plan' && data?.empty) return {text:'還沒有訓練計畫 — 週日 21:00 會自動產生。'};
  if(name==='/plan' || name.startsWith('lv')) {
    if(name.startsWith('lvwhy:')) return typeof data==='string'?{text:data}:null;
    if(!data?.text) return null;
    // A stored report can supply display fields only, never a destination or method.
    const {text,reply_markup,parse_mode,disable_web_page_preview}=data;
    return {text,reply_markup,parse_mode,disable_web_page_preview};
  }
  if(name.startsWith('daily:')) return trainingMenu(name,data);
  if(name.startsWith('qpg:')) return queueMenu(name,data);
  return staticMenu(name,data);
}

export async function handleMenu(env:ChatEnv,id:number,uid:number,command:string,
                                 inline:boolean,query?:Callback) {
  const db=env.TELEGRAM_DB;
  if(!db || !Number.isSafeInteger(id) || !Number.isSafeInteger(uid) || uid<=0) return false;
  const name=query?query.data:commands.get(command);
  if(!name) return false;
  if(query && (!buttons.test(name) || !query.id || query.from?.is_bot ||
     query.message?.chat?.type!=='private' || query.message.chat.id!==uid ||
     !Number.isSafeInteger(query.message.message_id) || 'message_thread_id' in query.message)) return false;

  const claim={p_update:id,p_lease:crypto.randomUUID()};
  const {claimed,data}=await db.claimMenu(uid,id,claim.p_lease,name);
  if(!claimed) return true;
  async function finish(sent:boolean) {
    const done=await db!.rpc('finish_telegram_command',{...claim,p_sent:sent});
    if(done.error || done.data!==true) throw Error('Menu lease lost');
  }

  let content;
  try { content=render(name,data); }
  catch { content=null; }
  if(!content) {
    // Older reports are rendered and backfilled by the Python handler.
    await finish(false);
    return false;
  }
  if(!query) return deliverReply(db,claim,env.BOT_TOKEN,uid,content,inline,env.trace);

  const call=(method:string,body:object)=>botCall(env.BOT_TOKEN,method,body,env.trace);
  const ack=(text?:string,show_alert?:boolean)=>call('answerCallbackQuery',{
    callback_query_id:query.id,text,show_alert,
  });
  const opening=name.startsWith('lvs:');
  let mid=null;
  try {
    if(name.startsWith('lvwhy:')) {
      try { await ack(content.text,true); }
      catch { await call('sendMessage',{chat_id:uid,text:content.text}); }
    } else {
      const result=opening?call('sendMessage',{...content,chat_id:uid}):
        call('editMessageText',{...content,chat_id:uid,message_id:query.message!.message_id});
      const [message]=await Promise.all([result,ack(name==='fullingest:cancel'?cancelAnswer:undefined).catch(()=>{})]);
      if(opening) mid=message.message_id;
    }
  } catch {
    await finish(false);
    throw Error('Menu delivery failed');
  }
  if(opening || name.startsWith('lvpg:')) {
    if(!await db.finishLive(uid,id,claim.p_lease,name,mid)) throw Error('Lost report lease');
  } else await finish(true);
  return true;
}
