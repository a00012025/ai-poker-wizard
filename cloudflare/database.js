// Internal service binding only. The HTTP entrypoint never accepts a query.
import {WorkerEntrypoint,RpcTarget} from 'cloudflare:workers';
import {Client,types} from 'pg';

class Connection extends RpcTarget {
  #client;
  constructor(client) { super(); this.#client=client; }
  async query(text,encoded,{finish=false}={}) {
    let commit=false;
    try {
      const values=JSON.parse(encoded,(_,v)=>v && typeof v==='object' && !Array.isArray(v) &&
        Object.hasOwn(v,'$bytes')?Buffer.from(v.$bytes,'base64'):v);
      const {command,rowCount,fields,rows}=await this.#client.query({
        text,values,rowMode:'array',types:{getTypeParser(oid,format) {
          if([1082,1114,1184,114,3802].includes(oid)) return v=>v;
          if(oid===17) return v=>types.getTypeParser(oid,format)(v).toString('base64');
          return types.getTypeParser(oid,format);
        }},
      });
      const status=command==='INSERT'?'INSERT 0 '+rowCount:
        rowCount==null?command:command+' '+rowCount;
      const result=JSON.stringify({fields:fields.map(f=>[f.name,f.dataTypeID]),rows,status});
      commit=true;
      return result;
    } catch(e) {
      return JSON.stringify({error:/^[A-Z0-9]{5}$/.test(e.code)?e.code:'database'});
    } finally {
      if(finish) await this.finish(commit);
    }
  }
  async many(sql,encoded) {
    const rows=JSON.parse(encoded,(_,v)=>v && typeof v==="object" && Object.hasOwn(v,"$bytes")?Buffer.from(v.$bytes,"base64"):v);
    try {
      for(const values of rows) await this.#client.query(sql,values);
    } catch { throw Error("Database batch failed"); }
  }
  async begin(uid) {
    await this.#client.query("BEGIN");
    await this.#client.query(MEMBER_SQL,[String(uid)]);
  }
  async finish(commit) {
    try {
      await this.#client.query(commit ? "COMMIT" : "ROLLBACK");
    } catch {
      throw Error("Database transaction failed");
    } finally {
      await this.close();
    }
  }
  async close(){await this.#client.end();}
}
export default class extends WorkerEntrypoint {
  mode(name){return Object.hasOwn(MODES,name)?MODES[name]:null;}
  fetch(){return new Response(null,{status:404});}
  async openMember(key,uid) {
    if(!Number.isSafeInteger(uid) || uid<=0) throw Error("Invalid user");
    const conn=await this.open(key);
    try {
      await conn.begin(uid);
      return conn;
    } catch {
      await conn.finish(false);
      throw Error("Database scope unavailable");
    }
  }
  async memberQuery(key,uid,text,encoded) {
    const conn=await this.openMember(key,uid);
    return conn.query(text,encoded,{finish:true});
  }
  async open(key) {
    if(!key || key!==this.env.APW_DB_KEY) throw Error('Forbidden');
    const client=new Client({connectionString:this.env.DB.connectionString,connectionTimeoutMillis:10000});
    try {
      await client.connect();
      return new Connection(client);
    } catch {
      await client.end();
      throw Error('Database unavailable');
    }
  }
}

// The edge only gets this named binding. It cannot open arbitrary SQL sessions.
const telegramCalls={
  claim_telegram_command:[
    'SELECT public.claim_telegram_command($1,$2,$3,$4,$5,$6,$7,$8) AS data',
    ['p_update','p_lease','p_command','p_user','p_name','p_username','p_hash','p_prefix']],
  finish_telegram_command:[
    'SELECT public.finish_telegram_command($1,$2,$3) AS data',['p_update','p_lease','p_sent']],
  claim_telegram_chat:[
    'SELECT public.claim_telegram_chat($1,$2,$3,$4,$5) AS data',
    ['p_update','p_lease','p_user','p_name','p_username']],
  renew_telegram_chat:[
    'SELECT public.renew_telegram_chat($1,$2) AS data',['p_update','p_lease']],
  finish_telegram_chat:[
    'SELECT public.finish_telegram_chat($1,$2,$3) AS data',['p_update','p_lease','p_state']],
};

async function telegramRow(env,text,values) {
  const client=new Client({connectionString:env.DB.connectionString,connectionTimeoutMillis:10000});
  try {
    await client.connect();
    return (await client.query(text,values)).rows[0];
  } finally {
    await client.end();
  }
}

export class TelegramDB extends WorkerEntrypoint {
  fetch(){return new Response(null,{status:404});}
  async claimSessionIndex(uid,update,lease,live) {
    if(!Number.isSafeInteger(uid) || uid<=0 || !Number.isSafeInteger(update) || update<0 ||
       typeof live!=='boolean')
      throw Error('Invalid Telegram identity');
    const columns=live ? `
      SELECT id::text,created_at,result_json->>'date' AS date,
             coalesce(nullif((result_json #>> '{totals,hands}')::int,0),
                      jsonb_array_length(result_json->'hands'),0) AS hands,
             coalesce((result_json #>> '{totals,mistakes}')::int,0) AS mistakes
      FROM public.live_sessions WHERE user_id=$3 AND chat_id=$3` : `
      SELECT started_at,ended_at,hands_count,max_concurrent_tables
      FROM public.ledger_sessions WHERE user_id=$3`;
    const stamp=live?'created_at':'ended_at';
    try {
      const {claimed,sessions}=await telegramRow(this.env,`
        WITH claim AS (
          SELECT public.acquire_telegram_lease($1,$2,$3,NULL,NULL,false) AS claimed
        )
        SELECT claimed, CASE WHEN claimed THEN (
          SELECT coalesce(json_agg(s ORDER BY s.${stamp} DESC),'[]'::json)
          FROM (${columns} ORDER BY ${stamp} DESC LIMIT 8) s
        ) ELSE '[]'::json END AS sessions FROM claim`,[update,lease,uid]);
      return {claimed,sessions:claimed?sessions:[]};
    } catch {
      throw Error('Session menu unavailable');
    }
  }
  async rpc(name,params) {
    if(typeof name!=='string' || !Object.hasOwn(telegramCalls,name))
      return {data:null,error:'Unsupported Telegram operation'};
    const [text,keys]=telegramCalls[name];
    if(keys.some(key=>key!=="p_prefix" && params?.[key]===undefined))
      return {data:null,error:"Missing Telegram parameter"};
    try {
      const row=await telegramRow(this.env,text,keys.map(key=>params[key]));
      return {data:row.data,error:null};
    } catch {
      return {data:null,error:'Telegram operation failed'};
    }
  }
  async account(uid) {
    if(!Number.isSafeInteger(uid) || uid<=0) return null;
    try {
      const row=await telegramRow(this.env,
        "SELECT user_id,gto_access_token,gto_access_token_exp,gto_client_id FROM public.users "+
        "WHERE user_id=$1 AND gto_refresh_token<>''",[uid]);
      if(!row || Number(row.user_id)!==uid) return null;
      return {user_id:uid,gto_access_token:row.gto_access_token,
        gto_access_token_exp:row.gto_access_token_exp?.toISOString()??null,gto_client_id:row.gto_client_id};
    } catch {
      throw Error('Telegram account unavailable');
    }
  }
}
