// Internal service binding only. The HTTP entrypoint never accepts a query.
import {WorkerEntrypoint,RpcTarget} from 'cloudflare:workers';
import {Client,types} from 'pg';
import {afterClearSQL,clearQueueSQL,queueSQL,sourcesSQL} from './telegram_queue_sql.js';
import {reviewDecisionsSQL,liveDecisionsSQL} from './telegram_decision_sql.js';
import {viewTarget,queueAction} from './telegram_targets.ts';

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

function validIdentity(uid,update) {
  return Number.isSafeInteger(uid) && uid>0 && Number.isSafeInteger(update) && update>=0;
}

// Inline replies have no send receipt. Complete them in the same transaction.
// Keep the lease until delivery for queue work and buttons that need a message ID.
function menuQuery(sql,inline,change,held=false) {
  const claim=held?`SELECT true AS claimed FROM public.telegram_updates
      WHERE update_id=$1 AND lease=$2 AND chat_id=$3 FOR UPDATE`:
    'SELECT public.acquire_telegram_lease($1,$2,$3,NULL,NULL,false) AS claimed';
  const finish=inline?', CASE WHEN claimed THEN public.finish_telegram_command($1,$2,true) END AS finished':'';
  return `WITH claim AS MATERIALIZED (${claim}), ${change?`saved AS (${change}),`:''}
    menu AS MATERIALIZED (
      SELECT claimed, CASE WHEN claimed THEN (${sql}) END AS data FROM claim
    )
    SELECT claimed,data${finish} FROM menu`;
}

function menuChange(name) {
  if(name==='/live') return `
    INSERT INTO public.telegram_sessions(chat_id,user_id,state,live_pending)
    SELECT $3,$3,''::bytea,$4::boolean FROM claim WHERE claimed
    ON CONFLICT (chat_id,user_id) DO UPDATE SET live_pending=true,updated_at=now()
    RETURNING live_pending`;
  if(name==='/schedule on' || name==='/schedule off') return `
    INSERT INTO public.users(user_id,schedule_enabled,schedule_opted_out)
    SELECT $3,$4::boolean,NOT $4 FROM claim WHERE claimed
    ON CONFLICT (user_id) DO UPDATE
    SET schedule_enabled=excluded.schedule_enabled,schedule_opted_out=excluded.schedule_opted_out
    RETURNING schedule_enabled`;
}

// Only internal constants enter the statement. Telegram values are bound separately.
async function claimRow(env,uid,update,lease,inline,sql,args=[],change) {
  if(!validIdentity(uid,update)) throw Error('Invalid Telegram identity');
  try {
    const {claimed,data,finished}=await telegramRow(env,menuQuery(sql,inline,change),[update,lease,uid,...args]);
    if(inline && claimed && !finished) throw Error('Lost lease');
    return {claimed,data:claimed?data:null};
  } catch {
    throw Error('Session menu unavailable');
  }
}

export class TelegramDB extends WorkerEntrypoint {
  fetch(){return new Response(null,{status:404});}
  async claimSessionIndex(uid,update,lease,live,inline=false) {
    if(typeof live!=='boolean') throw Error('Invalid menu');
    const columns=live ? `
      SELECT id::text,created_at,result_json->>'date' AS date,
             coalesce(nullif((result_json #>> '{totals,hands}')::int,0),
                      jsonb_array_length(result_json->'hands'),0) AS hands,
             coalesce((result_json #>> '{totals,mistakes}')::int,0) AS mistakes
      FROM public.live_sessions WHERE user_id=$3 AND chat_id=$3` : `
      SELECT started_at,ended_at,hands_count,max_concurrent_tables
      FROM public.ledger_sessions WHERE user_id=$3`;
    const stamp=live?'created_at':'ended_at';
    const {claimed,data}=await claimRow(this.env,uid,update,lease,inline,`
      SELECT coalesce(json_agg(s ORDER BY s.${stamp} DESC),'[]'::json)
      FROM (${columns} ORDER BY ${stamp} DESC LIMIT 8) s`);
    return {claimed,sessions:data??[]};
  }
  async claimMenu(uid,update,lease,name,inline=false) {
    if(typeof name!=='string') throw Error('Invalid menu');
    const read=(sql,args,change)=>claimRow(this.env,uid,update,lease,inline,sql,args,change);
    if(['/drill','/drills','/schedule usage','/fullingest','fullingest:cancel','daily:plan','daily:preview'].includes(name) ||
       /^daily:pick:[1-9]\d*:[01]:[a-z0-9_]+$/.test(name)) return read('SELECT NULL::jsonb');
    if(name==='/schedule') return read(`
      SELECT coalesce((SELECT schedule_enabled FROM public.users WHERE user_id=$3),false)`);
    const change=menuChange(name);
    if(change) return read(inline?'SELECT * FROM saved':'SELECT $4::boolean',
      [name!=='/schedule off'],inline?change:null);
    if(name==='daily:map' || name==='daily:stats') return read(`
      SELECT json_build_object('rows',coalesce(json_agg(d ORDER BY number,slot),'[]'::json))
      FROM (SELECT number,slot,assigned_on,node,hands,score,finished_at
            FROM public.daily_training WHERE user_id=$3) d`);
    if(name==='/plan') return read(`
      SELECT coalesce((SELECT coalesce(data_json->'telegram_menu','null'::jsonb)
                       FROM public.scorecards WHERE user_id=$3 ORDER BY created_at DESC LIMIT 1),
                      '{"empty":true}'::jsonb)`);
    if(/^qpg:\d{1,9}$/.test(name)) return read(queueSQL(),[Number(name.slice(4))]);
    if(name.startsWith('qcl:')) {
      const action=queueAction(name);
      if(!action || inline) throw Error('Invalid queue action');
      const {id,page,reason,plan}=action;
      return read(afterClearSQL(plan),plan?[id,reason]:[id,reason,page],clearQueueSQL);
    }
    const view=viewTarget(name);
    if(!view || inline) throw Error('Invalid menu target');
    const {action,id,index}=view;
    if(action==='qsrc') return read(sourcesSQL,[id]);
    if(action==='qex') return read(reviewDecisionsSQL,[id]);
    if(action==='lvadd') return read(liveDecisionsSQL,[id,index]);
    return read(`
      SELECT result_json #> ARRAY['telegram_menu',$5::text,$6::text]
      FROM public.live_sessions WHERE user_id=$3 AND chat_id=$3 AND id=$4`,
      [id,action==='lvwhy'?'reasons':'pages',String(index)]);
  }
  async finishLive(uid,update,lease,name,messageId) {
    const view=viewTarget(name);
    if(!view || !['lvs','lvpg'].includes(view.action)) throw Error('Invalid live target');
    const {action,id,index}=view;
    if(!validIdentity(uid,update) ||
       (action==='lvs' && (!Number.isSafeInteger(messageId) || messageId<=0)))
      throw Error('Invalid live update');
    const change=action==='lvs'?'page=0,message_id=$5':'page=$5';
    try {
      const row=await telegramRow(this.env,`
        WITH owned AS (
          SELECT update_id FROM public.telegram_updates
          WHERE update_id=$1 AND lease=$2 AND chat_id=$3 FOR UPDATE
        ), saved AS (
          UPDATE public.live_sessions SET ${change}
          WHERE id=$4 AND chat_id=$3 AND user_id=$3 AND EXISTS (SELECT FROM owned)
          RETURNING id
        )
        SELECT EXISTS (SELECT FROM saved WHERE public.finish_telegram_command($1,$2,true)) AS finished`,
        [update,lease,uid,id,action==='lvs'?messageId:index]);
      return row.finished;
    } catch {
      throw Error('Live menu completion failed');
    }
  }
  async rpc(name,params) {
    if(typeof name!=='string' || !Object.hasOwn(telegramCalls,name))
      return {data:null,error:'Unsupported Telegram operation'};
    const [text,keys]=telegramCalls[name];
    if(keys.some(key=>key!=="p_prefix" && params?.[key]===undefined))
      return {data:null,error:"Missing Telegram parameter"};
    try {
      // A queue retry must not arm /live or change preferences on a failed send.
      if(name==='finish_telegram_command' && params.p_sent===true && params.p_menu) {
        const change=menuChange(params.p_menu);
        if(change) {
          if(!validIdentity(params.p_user,params.p_update)) throw Error('Invalid caller');
          const completed=await telegramRow(this.env,menuQuery('SELECT * FROM saved',true,change,true),
            [params.p_update,params.p_lease,params.p_user,params.p_menu!=='/schedule off']);
          return {data:completed?.finished===true,error:null};
        }
      }
      const inline=name==='claim_telegram_command' && params.p_inline===true;
      if(inline && !['/start','/help','/devices'].includes(params.p_command))
        throw Error('Command needs delivery confirmation');
      const sql=inline?`WITH command AS MATERIALIZED (${text})
        SELECT data, CASE WHEN (data->>'claimed')::boolean
          THEN public.finish_telegram_command($1,$2,true) END AS finished FROM command`:text;
      const row=await telegramRow(this.env,sql,keys.map(key=>params[key]));
      if(inline && row.data.claimed && !row.finished) throw Error('Lost lease');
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
