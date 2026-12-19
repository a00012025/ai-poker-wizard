import type {SupabaseClient} from '@supabase/supabase-js';

const practiceBase = 'https://api.gtowizard.com/v1/poker/practice';

function account<T extends string>(db:SupabaseClient, uid:number, columns:T, requireLinked:boolean) {
  const query=db.from('users').select(columns).eq('user_id',uid);
  if(requireLinked) query.neq('gto_refresh_token','');
  return query.maybeSingle();
}

export async function isLinked(db:SupabaseClient, uid:number) {
  const {data,error}=await account(db,uid,'user_id',true);
  if(error) throw new Error('GTOW account lookup failed');
  return data?.user_id === uid;
}

// Mirror access_is_expired. No proactive refresh window, including on HTTP 401.
function expiresAt(token:string, stored:string) {
  const payload = token.split('.')[1];
  if(payload) {
    try {
      const exp = JSON.parse(atob(payload.replaceAll('-','+').replaceAll('_','/'))).exp;
      if(exp != null) return Number(exp)*1000;
    } catch { /* Opaque tokens rely on the stored expiry. */ }
  }
  return Date.parse(stored);
}

export async function solverAccount(db:SupabaseClient, uid:number, requireLinked=true) {
  if(!Number.isSafeInteger(uid) || uid<=0) return null;
  const {data,error}=await account(db,uid,
    'user_id,gto_access_token,gto_access_token_exp,gto_client_id',requireLinked);
  if(error) throw new Error('GTOW account lookup failed');
  return parseAccount(data,uid);
}

export type AccountRow={user_id:number,gto_access_token:string,gto_access_token_exp:string,gto_client_id:string};
export function parseAccount(data:AccountRow|null,uid:number) {
  if(data?.user_id!==uid) return null;
  const token=data.gto_access_token;
  const expiry=token?expiresAt(token,data.gto_access_token_exp):NaN;
  const access=Number.isFinite(expiry) && expiry>Date.now()
    ?{token,client:data.gto_client_id,expiry}:null;
  return {access};
}

export async function current(db:SupabaseClient, uid:number) {
  return (await solverAccount(db,uid,false))?.access??null;
}

export async function canReadGTOW(db:SupabaseClient,uid:number) {
  return !!await current(db,uid);
}

async function request(db:SupabaseClient,uid:number) {
  let access=await current(db,uid);
  return async (path:string)=>{
    for(let attempt=0;attempt<2;attempt++) {
      if(!access || access.expiry<=Date.now()) return null;
      const headers:Record<string,string>={
        Authorization:'Bearer '+access.token,
        Origin:'https://app.gtowizard.com',
        'Content-Type':'application/json',
      };
      if(access.client) headers.gwclientid=access.client;
      let response;
      try {
        response=await fetch(practiceBase+path,{
          headers,redirect:'manual',signal:AbortSignal.timeout(30_000),
        });
        if(response.ok) return await response.json();
        await response.body?.cancel();
      } catch {
        throw new Error('GTOW request failed');
      }
      if(response.status===401 && attempt===0) {
        const latest=await current(db,uid);
        if(latest && latest.token!==access.token) {
          access=latest;
          continue;
        }
      }
      throw new Error('GTOW request failed ('+response.status+')');
    }
  };
}

export async function readSessions(db:SupabaseClient,uid:number,sinceMs:number) {
  const get=await request(db,uid);
  const rows=[];
  for(let offset=0;offset<1000;offset+=100) {
    const payload=await get('/sessions/?limit=100&offset='+offset+'&ordering=-created_at');
    if(payload===null) return null;
    const page=Array.isArray(payload)?payload:payload.results;
    if(!Array.isArray(page)) throw new Error('Invalid GTOW session page');
    rows.push(...page);
    if(page.length<100 || Date.parse(page.at(-1)?.created_at)<sinceMs) break;
  }
  return rows;
}
