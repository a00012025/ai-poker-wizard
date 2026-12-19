import type {TelegramTrace} from './telegram_trace.js';

export type TelegramRPC = {
  rpc(name:string,params:Record<string,unknown>):PromiseLike<{data:any,error:unknown}>;
};

export async function botCall(token:string,method:string,body:object,trace?:TelegramTrace) {
  const request=async()=>{
    try {
      const response=await fetch('https://api.telegram.org/bot'+token+'/'+method,{
        method:'POST',redirect:'manual',signal:AbortSignal.timeout(15000),
        headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
      });
      const result=await response.json() as {ok:boolean,result?:any,description?:string};
      if(response.ok && result.ok===true) return result.result;
      if((method==='editMessageText' || method==='editMessageReplyMarkup') && response.status===400 &&
          result.description?.toLowerCase().includes('message is not modified')) return true;
    } catch {
      // Never expose the provider URL or exception containing the bot key.
    }
    throw Error('Telegram request failed');
  };
  const alert=method==='answerCallbackQuery' && 'show_alert' in body && body.show_alert===true &&
    'text' in body && typeof body.text==='string' && body.text.trim().length>0;
  const step=method==='sendMessage'?'send':method.startsWith('editMessage')?'edit':alert?'alert':'ack';
  return trace?trace.run(step,request):request();
}

export async function deliverReply(db:TelegramRPC,claim:{p_update:number,p_lease:string,p_menu?:string,p_user?:number},
                                   token:string,uid:number,content:{text:string,parse_mode?:string},
                                   inline=false,trace?:TelegramTrace,thread?:number) {
  // An inline claim is already complete. Only outbound sends need confirmation.
  const body={...content,chat_id:uid,message_thread_id:thread};
  if(inline) return Response.json({...body,method:'sendMessage'});
  let sent=false;
  try {
    await botCall(token,'sendMessage',body,trace);
    sent=true;
  } catch { /* release for retry */ }
  const done=await db.rpc('finish_telegram_command',{...claim,p_sent:sent});
  if(done.error || done.data!==true || !sent) throw new Error('Telegram delivery failed');
  return true;
}
