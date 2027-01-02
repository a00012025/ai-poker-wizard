// Never retain the update, provider results or errors. Only bounded timings,
// internal random IDs and known route labels may reach the Worker log.
const commands=new Set([
  '/start','/help','/clear','/pair','/devices','/revoke','/settoken','/logout',
  '/schedule','/report','/ingest','/fullingest','/live','/lives','/live_sessions',
  '/sessions','/online_sessions','/today','/training','/queue','/plan','/review','/drill','/drills',
]);
const buttons=new Set([
  'lvd','lvs','ors','lvpg','lvadd','lvwhy','lvr','wlive','qcl','qpg','qex','qad','qad2',
  'qsrc','qraw','qdet','qdst','srd','srv','srd2','srv2','src2','hdm','hds','fullingest',
  'daily','drills','fq',
]);
const dailyActions=new Set(['map','stats','plan','preview','pick','today','set','cycle','build']);
const edgeSteps=new Set(['queue','dispatch','account','claim','finish','send','edit','alert','ack','chat','render']);
const pythonSteps=new Set(['db_open','db_query','db_finish','tg_send','tg_edit','tg_ack','tg_other',
  'openai','gtow','claim','handler','complete','subrequest_limit','total']);
const statuses=new Set(['inline','sent','queued','failed','retry','ok']);
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

function route(event) {
  if(event.kind==='live') return 'jobs/live';
  const {message,callback_query}=event.update??{};
  if(callback_query) {
    const data=callback_query.data;
    const [key,action]=typeof data==='string'?data.split(':',2):[];
    if(key==='daily' && dailyActions.has(action)) return 'button:daily:'+action;
    return buttons.has(key)?'button:'+key:'button';
  }
  if(message?.photo) return 'photo';
  if(message?.document) return 'document';
  const entity=message?.entities?.[0];
  if(entity?.type==='bot_command' && entity.offset===0) {
    const text=message.text;
    const token=typeof text==='string' && text.split(/\s/,1)[0];
    const name=token && token.length===entity.length && token.split('@',1)[0].toLowerCase();
    return commands.has(name)?name:'command';
  }
  return typeof message?.text==='string'?'text':'other';
}

export class TelegramTrace {
  #start=Date.now();
  #record;
  #origin;
  constructor(event,source) {
    const queued=source==='queue';
    this.#origin=queued && Number.isSafeInteger(event.webhook_at) && event.webhook_at>0
      ?Math.min(event.webhook_at,this.#start):this.#start;
    this.trace_id=queued && typeof event.trace_id==='string' && uuid.test(event.trace_id)
      ?event.trace_id:crypto.randomUUID();
    this.#record={event:'telegram_latency',trace_id:this.trace_id,route:route(event),
      source:queued?'queue':'webhook',spans:[],python_spans:[]};
    if(queued && Number.isSafeInteger(event.queued_at) && event.queued_at>0)
      this.#record.queue_ms=Math.max(0,this.#start-event.queued_at);
    // Telegram's message date has second resolution. A callback's date
    // belongs to the original message, not to the tap.
    const date=event.update?.message?.date;
    if(!queued && !event.update?.callback_query && Number.isSafeInteger(date) && date>0)
      this.#record.message_age_ms=Math.max(0,this.#start-date*1000);
  }

  queued(event) {
    return {...event,trace_id:this.trace_id,webhook_at:this.#origin,queued_at:Date.now()};
  }

  async run(name,fn) {
    const start=Date.now();
    try {
      return await fn();
    } finally {
      if(this.#record && edgeSteps.has(name) && this.#record.spans.length<64)
        this.#record.spans.push([name,Math.max(0,start-this.#start),Math.max(0,Date.now()-start)]);
    }
  }

  python(spans) {
    if(!this.#record || !Array.isArray(spans)) return;
    for(const span of spans) {
      if(this.#record.python_spans.length>=40) break;
      if(!Array.isArray(span) || span.length!==3 || !pythonSteps.has(span[0])) continue;
      const [name,start,duration]=span;
      if([start,duration].every(v=>Number.isSafeInteger(v) && v>=0 && v<=900000))
        this.#record.python_spans.push([name,start,duration]);
    }
  }

  finish(status) {
    if(!this.#record) return;
    const record=this.#record;
    this.#record=null;
    const duration=Math.max(0,Date.now()-this.#start);
    const delay=this.#start-this.#origin;
    const attempts=record.spans.filter(([name])=>name==="send" || name==="edit" || name==="alert")
      .map(([,start,ms])=>start+ms);
    // Estimate the Python start from its return time. Include dispatch and
    // queue latency, exclude spinner ACKs and post-send bookkeeping.
    const call=record.spans.find(([name])=>name==="dispatch" || name==="chat");
    const total=record.python_spans.find(([name])=>name==="total");
    if(call && total) {
      const offset=call[1]+Math.max(0,call[2]-total[2]);
      for(const [name,start,ms] of record.python_spans)
        if(name==="tg_send" || name==="tg_edit") attempts.push(offset+start+ms);
    }
    if(status==="inline") attempts.push(duration);
    if(attempts.length) record.first_reply_attempt_ms=delay+Math.min(...attempts);
    console.log({...record,status:statuses.has(status)?status:"failed",duration_ms:duration,elapsed_ms:delay+duration});
  }
}

// Scope wrappers to this delivery. Workers can serve other users concurrently.
export function tracedEnv(env,trace) {
  const db=env.TELEGRAM_DB;
  const local=Object.create(env,{TELEGRAM_DB:{value:db,writable:true}});
  local.trace=trace;
  if(db) {
    const step=(name,method)=>(...args)=>trace.run(name,()=>db[method](...args));
    local.TELEGRAM_DB={
      account:step('account','account'),
      claimMenu:step('claim','claimMenu'),
      claimSessionIndex:step('claim','claimSessionIndex'),
      finishLive:step('finish','finishLive'),
      rpc:(name,args)=>trace.run(name.startsWith('claim_')?'claim':'finish',()=>db.rpc(name,args)),
    };
  }
  return local;
}
