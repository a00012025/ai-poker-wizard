import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Client} from 'pg';

const hooks=registerHooks({
  resolve(name, context, next) {
    if(name==='cloudflare:workers') return {shortCircuit:true,
      url:'data:text/javascript,export class WorkerEntrypoint{};export class RpcTarget{}'};
    return next(name,context);
  },
});
const {default:Database,TelegramDB}=await import('./database.js');
hooks.deregister();

test('member RPC scopes parameters and rolls back SQL failures before closing',async t=>{
  const db=new Database();
  db.env={APW_DB_KEY:'key',DB:{connectionString:'postgresql://localhost/test'}};
  globalThis.MEMBER_SQL='bind member';
  const events=[];
  t.mock.method(Client.prototype,'connect',async()=>events.push('connect'));
  t.mock.method(Client.prototype,'end',async()=>events.push('end'));
  t.mock.method(Client.prototype,'query',async(query,params)=>{
    if(typeof query==='string') {
      events.push(query===MEMBER_SQL ? params : query);
      return;
    }
    events.push(query.values);
    if(query.text==='bad') throw Object.assign(Error('private'),{code:'23505'});
    return {command:'SELECT',rowCount:1,fields:[{name:'n',dataTypeID:20}],rows:[['42']]};
  });
  await assert.rejects(db.openMember('key',-1));
  await assert.rejects(db.openMember('wrong',42));
  assert.deepEqual(events,[]);
  const data=await db.memberQuery('key',42,'read','[{"$bytes":"AQI="}]');
  assert.deepEqual(JSON.parse(data),{status:'SELECT 1',fields:[['n',20]],rows:[['42']]});
  assert.deepEqual(events,['connect','BEGIN',['42'],[Buffer.from([1,2])],'COMMIT','end']);
  events.length=0;
  assert.deepEqual(JSON.parse(await db.memberQuery('key',7,'bad','[]')),{error:'23505'});
  assert.deepEqual(events,['connect','BEGIN',['7'],[],'ROLLBACK','end']);
});

test('private Telegram binding limits functions, parameters, identity and error output',async t=>{
  const db=new TelegramDB();
  db.env={DB:{connectionString:'postgresql://localhost/test'}};
  const calls=[];
  t.mock.method(Client.prototype,'connect',async()=>{});
  const end=t.mock.method(Client.prototype,'end',async()=>{});
  t.mock.method(Client.prototype,'query',async(text,values)=>{
    calls.push({text,values});
    if(values[0]===22) throw Error('private');
    if(values.length===1) return {rows:[{user_id:'17',gto_access_token:'sample',
      gto_access_token_exp:new Date(0),gto_client_id:null}]};
    return {rows:[{data:{claimed:true}}]};
  });
  assert.equal(db.fetch().status,404);
  assert.equal(db.open,undefined);
  for(const name of ['query','constructor','__proto__','claim_telegram_command();'])
    assert.ok((await db.rpc(name,{})).error);
  assert.equal(await db.account(-1),null);
  assert.ok((await db.rpc("finish_telegram_chat",{p_update:1,p_lease:"lease"})).error);
  assert.equal(calls.length,0);
  const args={p_user:17,p_update:9,p_lease:'lease',p_name:"Test's name",p_username:null,
    p_command:'/help',p_hash:null,p_prefix:null};
  assert.deepEqual(await db.rpc('claim_telegram_command',args),{data:{claimed:true},error:null});
  assert.deepEqual(calls[0].values,[9,'lease','/help',17,"Test's name",null,null,null]);
  assert.ok(!calls[0].text.includes(args.p_name));
  assert.deepEqual(await db.account(17),{user_id:17,gto_access_token:'sample',
    gto_access_token_exp:new Date(0).toISOString(),gto_client_id:null});
  const failed=await db.rpc('renew_telegram_chat',{p_update:22,p_lease:'lease'});
  assert.ok(failed.error && !JSON.stringify(failed).includes('private'));
  await assert.rejects(db.account(22),/unavailable/);
  assert.equal(end.mock.callCount(),calls.length);
});

test('session menu claims and reads once, never disclosing a duplicate or database error',async t=>{
  const db=new TelegramDB();
  db.env={DB:{connectionString:'postgresql://localhost/test'}};
  const lease=crypto.randomUUID();
  const session={id:'9007199254740993',date:null,created_at:'2026-12-19T00:00:00+00:00',hands:4,mistakes:1};
  const online={started_at:session.created_at,ended_at:session.created_at,hands_count:7,max_concurrent_tables:2};
  const calls=[];
  t.mock.method(Client.prototype,'connect',async()=>{});
  const end=t.mock.method(Client.prototype,'end',async()=>{});
  t.mock.method(Client.prototype,'query',async(text,values)=>{
    calls.push(values);
    if(calls.length===3) throw Error('private');
    if(text.includes("public.ledger_sessions")) return {rows:[{claimed:true,data:[online]}]};
    return {rows:[{claimed:calls.length===1,data:[session]}]};
  });
  await assert.rejects(db.claimSessionIndex(0,9,lease,true));
  await assert.rejects(db.claimSessionIndex(17,1.5,lease,true));
  assert.equal(calls.length,0);
  assert.deepEqual(await db.claimSessionIndex(17,9,lease,true),{claimed:true,sessions:[session]});
  assert.deepEqual(calls,[[9,lease,17]]);
  assert.deepEqual(await db.claimSessionIndex(17,9,lease,true),{claimed:false,sessions:[]});
  await assert.rejects(db.claimSessionIndex(17,10,lease,true),/^Error: Session menu unavailable$/);
  await assert.rejects(db.claimSessionIndex(17,11,lease,"false"));
  assert.deepEqual(await db.claimSessionIndex(17,11,lease,false),{claimed:true,sessions:[online]});
  assert.equal(end.mock.callCount(),4);
});

test('private menus claim once and only finish supported live mutations',async t=>{
  const db=new TelegramDB();
  db.env={DB:{connectionString:'postgresql://localhost/test'}};
  const lease=crypto.randomUUID(), calls=[];
  t.mock.method(Client.prototype,'connect',async()=>{});
  t.mock.method(Client.prototype,'end',async()=>{});
  t.mock.method(Client.prototype,'query',async(text,values)=>{
    calls.push(values);
    return {rows:[{claimed:values[0]===9,data:true,finished:true}]};
  });
  for(const name of ['query','lvpg:7:-1','lvadd:1','lvs:9223372036854775808','qsrc:1:2:3:4','qex:1:0','lvwhy:1:1;select 1','qpg:-1','daily:set:1:0:rfi:bb'])
    await assert.rejects(db.claimMenu(17,9,lease,name));
  for(const name of ['lvwhy:7:1','qsrc:22','qex:1','lvadd:71:2']) {
    await assert.rejects(db.finishLive(17,9,lease,name,40));
    await assert.rejects(db.claimMenu(17,9,lease,name,true));
  }
  await assert.rejects(db.finishLive(17,9,lease,'lvs:7',null));
  assert.equal(calls.length,0);
  assert.deepEqual(await db.claimMenu(17,9,lease,'/schedule'),{claimed:true,data:true});
  assert.deepEqual(await db.claimMenu(17,10,lease,'daily:map'),{claimed:false,data:null});
  assert.deepEqual(calls,[[9,lease,17],[10,lease,17]]);
  assert.equal(await db.finishLive(17,9,lease,'lvs:9007199254740993',42),true);
  assert.deepEqual(calls.at(-1),[9,lease,17,'9007199254740993',42]);
});

test('queue clear binds the actor, bigint and reason once, rejecting unsupported actions before SQL',async t=>{
  const db=new TelegramDB();
  db.env={DB:{connectionString:'postgresql://localhost/test'}};
  const lease=crypto.randomUUID(),calls=[];
  t.mock.method(Client.prototype,'connect',async()=>{});
  t.mock.method(Client.prototype,'end',async()=>{});
  t.mock.method(Client.prototype,'query',async(_,values)=>{
    calls.push(values);
    return {rows:[{claimed:true,data:null}]};
  });
  for(const name of ['qcl:0','qcl:9223372036854775808:0','qcl:1:0:invalid','qcl:1:0:skipped:plan'])
    await assert.rejects(db.claimMenu(17,9,lease,name));
  await assert.rejects(db.claimMenu(17,9,lease,'qcl:17',true));
  await db.claimMenu(17,9,lease,'qcl:9007199254740993:2:mistake');
  await db.claimMenu(17,10,lease,'qcl:41:0:completed:plan');
  await db.claimMenu(17,11,lease,'qcl:42');
  assert.deepEqual(calls,[[9,lease,17,'9007199254740993','mistake',2],
    [10,lease,17,'41','completed'],[11,lease,17,'42','completed',0]]);
});
