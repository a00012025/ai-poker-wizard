import type {SupabaseClient} from '@supabase/supabase-js';
import {current,canReadGTOW,isLinked} from './gtow.ts';
import {InputError} from './execute.ts';

type Env = {
  APW_ALLOWED_TELEGRAM_ID?:string;
  APW_HAND_KEY:string;
  HANDS:{fetch(url:string,init:RequestInit):Promise<Response>};
};

export function handChecks(env:Pick<Env,'APW_ALLOWED_TELEGRAM_ID'>) {
  // The owner's coach also needs the private MCP tools.
  const study = async (db:SupabaseClient,uid:number) =>
    !!env.APW_ALLOWED_TELEGRAM_ID && String(uid)!==env.APW_ALLOWED_TELEGRAM_ID &&
      await canReadGTOW(db,uid);
  return {'study/analyze':study,'study/followup':study,
    'training/start':canReadGTOW,'training/change':canReadGTOW,
    'drills/preview':canReadGTOW,'drills/template':canReadGTOW,'drills/create':canReadGTOW};
}

function operation(path:string) {
  return async (db:SupabaseClient,uid:number,body:Record<string,unknown>,env:Env) => {
    if (!await isLinked(db,uid)) throw new InputError('請先連結自己的 GTO Wizard 帳號');
    const access=await current(db,uid);
    if (!access) throw new InputError('請重新同步 GTO Wizard 帳號');
    const response=await env.HANDS.fetch('https://hands.internal/run',{
      method:'POST',redirect:'manual',headers:{'Content-Type':'application/json','X-APW-Hands':env.APW_HAND_KEY},
      body:JSON.stringify({uid,path,body,access}),
    });
    const data=await response.json() as {usage?:Record<string,number>,error?:string,result?:object};
    if (data.usage) {
      const {error}=await db.from('token_usage').insert({...data.usage,chat_id:uid,
        request_type:'extension_study',model:'openai'});
      if(error) console.warn('Usage recording failed');
    }
    if (response.status===400 && data.error) throw new InputError(data.error);
    if (!response.ok || !data.result) throw new Error('Hand processing unavailable');
    return data.result;
  };
}

export const handHandlers={
  'training/start':operation('training/start'),
  'training/change':operation('training/change'),
  'drills/template':operation('drills/template'),
  'drills/create':operation('drills/create'),
  'drills/preview':operation('drills/preview'),
  'study/analyze':operation('study/analyze'),
  'study/followup':operation('study/followup'),
};
