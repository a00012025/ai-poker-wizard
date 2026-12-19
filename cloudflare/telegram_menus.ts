import {staticMenu,cancelAnswer} from './telegram_static.ts';
import {trainingMenu} from './telegram_training.ts';
import {completedPlan,queueAnswer,queueMenu,type PlanMarkup} from './telegram_queue.ts';
import {queueAction,viewTarget} from './telegram_targets.ts';
import {sourceMenu} from './telegram_sources.ts';
import {decisionMenu} from './telegram_decisions.ts';
import {deliverReply,botCall} from './telegram_delivery.ts';
import type {ChatEnv} from './telegram_chat.ts';

const commands=new Map([
  ['/live','/live'],['/drill','/drill'],['/schedule usage','/schedule usage'],
  ['/schedule on','/schedule on'],['/schedule off','/schedule off'],
  ['/drills','/drills'],['/fullingest','/fullingest'],['/schedule','/schedule'],
  ['/training','daily:map'],['/queue','qpg:0'],['/plan','/plan']
]);
const buttons=/^(?:fullingest:cancel|qpg:\d{1,9}|daily:(?:map|stats|plan|preview|pick:[1-9]\d*:[01]:[a-z0-9_]+))$/;
export type MenuDB={
  claimMenu(uid:number,id:number,lease:string,name:string,inline:boolean):Promise<{claimed:boolean,data:any}>;
  finishLive(uid:number,id:number,lease:string,name:string,mid:number|null):Promise<boolean>;
};
export type Callback={id:string,data:string,from:{id:number,is_bot?:boolean},
  message?:{chat:{id:number,type:string},message_id:number,date?:number,message_thread_id?:number,reply_markup?:PlanMarkup}};

function render(name:string,data:any,view:ReturnType<typeof viewTarget>) {
  if(view?.action==='qsrc') return sourceMenu(view,data);
  if(view?.action==='lvadd' || view?.action==='qex') return decisionMenu(view,data);
  if(name==='/plan' && data?.empty) return {text:'還沒有訓練計畫 — 週日 21:00 會自動產生。'};
  if(name==='/plan' || name.startsWith('lv')) {
    if(name.startsWith('lvwhy:')) return typeof data==='string'?{text:data}:null;
    if(typeof data?.text!=='string' || !data.text) return null;
    // A stored report can supply display fields only, never a destination or method.
    const {text,reply_markup,parse_mode,disable_web_page_preview}=data;
    return {text,reply_markup,parse_mode,disable_web_page_preview};
  }
  if(name.startsWith('daily:')) return trainingMenu(name,data);
  if(name.startsWith('qpg:')) return queueMenu(name,data);
  return staticMenu(name,data);
}

export async function handleMenu(env:ChatEnv,id:number,uid:number,command:string,
                                 inline:boolean,thread?:number,query?:Callback) {
  const db=env.TELEGRAM_DB;
  if(!db || !Number.isSafeInteger(id) || !Number.isSafeInteger(uid) || uid<=0) return false;
  const name=query?query.data:commands.get(command);
  if(!name) return false;
  const clearing=!!query && name.startsWith('qcl:');
  const browsing=!!query && /^(?:lvs|lvpg|lvwhy|lvadd|qsrc|qex):/.test(name);
  if(query && !clearing && !browsing && !buttons.test(name)) return false;
  if(query && (!query.id || query.from?.is_bot ||
     query.message?.chat?.type!=='private' || query.message.chat.id!==uid ||
     !Number.isSafeInteger(query.message.message_id))) return true;

  const call=(method:string,body:object)=>botCall(env.BOT_TOKEN,method,body,env.trace);
  const ack=(text?:string,show_alert?:boolean)=>call('answerCallbackQuery',{
    callback_query_id:query!.id,text,show_alert,
  });
  const action=clearing?queueAction(name):null;
  const view=browsing?viewTarget(name):null;
  const markup=action?.plan?completedPlan(query!.message?.reply_markup,name):null;
  if(query && ((clearing && (!action || (action.plan && !markup))) || (browsing && !view) ||
     query.message!.message_id<=0 || query.message!.date===0)) {
    await ack('選單已過期，請重新開啟。',true).catch(()=>{});
    return true;
  }

  const claim={p_update:id,p_lease:crypto.randomUUID()};
  const {claimed,data}=await db.claimMenu(uid,id,claim.p_lease,name,inline && !query);
  if(!claimed) return true;
  async function finish(sent:boolean) {
    const done=await db!.rpc('finish_telegram_command',{...claim,p_sent:sent});
    if(done.error || done.data!==true) throw Error('Menu lease lost');
  }

  let content;
  try {
    if(!action) content=render(name,data,view);
    else if(action.plan) content=data===true?{reply_markup:markup}:null;
    else if(data) content=queueMenu('qpg:'+action.page,data);
  }
  catch { content=null; }
  if(!content) console.warn({event:'telegram_menu_unavailable',kind:name==='/plan'?'plan':
    name.startsWith('lv')?'live':'menu'});
  if(!query) return deliverReply(db,{...claim,p_menu:name,p_user:uid},env.BOT_TOKEN,uid,content??{text:name==='/plan'
    ?'訓練計畫暫時無法顯示，請稍後再試。':'選單暫時無法顯示，請稍後再試。'},inline,env.trace,thread);

  const opening=view?.action==='lvs';
  let mid=null;
  let spinner:Promise<unknown>|undefined;
  try {
    if(!content || name.startsWith('lvwhy:')) {
      const text=content?.text??(name.startsWith('lv')?'找不到這份復盤，請重新開啟 /lives。':'選單已過期，請重新開啟。');
      try { await ack(text,true); }
      catch { await call('sendMessage',{chat_id:uid,text,message_thread_id:thread}); }
    } else {
      const result=view?.open?call('sendMessage',{...content,chat_id:uid,message_thread_id:thread}):
        call(markup?'editMessageReplyMarkup':'editMessageText',{...content,chat_id:uid,message_id:query.message!.message_id});
      const answer=action?queueAnswer(action.reason):name==='fullingest:cancel'?cancelAnswer:undefined;
      // Only delivery of the content determines whether a retry is safe.
      spinner=ack(answer).catch(()=>{});
      const message=await result;
      if(opening) mid=message.message_id;
    }
  } catch {
    await finish(false);
    throw Error('Menu delivery failed');
  }
  if(content && (opening || name.startsWith('lvpg:'))) {
    if(!await db.finishLive(uid,id,claim.p_lease,name,mid)) throw Error('Lost report lease');
  } else await finish(true);
  await spinner;
  return true;
}
