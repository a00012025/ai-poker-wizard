export type TelegramRPC = {
  rpc(name:string,params:Record<string,unknown>):PromiseLike<{data:any,error:unknown}>;
};

export async function deliverReply(db:TelegramRPC,claim:{p_update:number,p_lease:string},
                                   token:string,uid:number,content:{text:string,parse_mode?:string},inline=false) {
  // Only the read-only session index can be returned as a webhook method.
  // Telegram cannot confirm inline delivery. Queue retries use sendMessage.
  if(inline) {
    const reply=Response.json({method:'sendMessage',chat_id:uid,...content});
    const done=await db.rpc('finish_telegram_command',{...claim,p_sent:true});
    if(done.error || done.data!==true) throw new Error('Menu completion failed');
    return reply;
  }
  let sent=false;
  try {
    const response=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{
      method:'POST',redirect:'manual',signal:AbortSignal.timeout(15000),
      headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:uid,...content}),
    });
    sent=response.ok && (await response.json() as {ok:boolean}).ok===true;
  } catch {
    // Never surface the provider URL or exception containing the bot key.
  }
  const done=await db.rpc('finish_telegram_command',{...claim,p_sent:sent});
  if(done.error || done.data!==true || !sent) throw new Error('Telegram delivery failed');
  return true;
}
