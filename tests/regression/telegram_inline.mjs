import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import worker from '../../cloudflare/worker.js';

const hooks=registerHooks({
  resolve(name,context,next) {
    if(name==='cloudflare:workers') return {shortCircuit:true,
      url:'data:text/javascript,export class WorkerEntrypoint{};export class RpcTarget{}'};
    return next(name,context);
  },
});
const {TelegramDB}=await import('../../cloudflare/database.js');
hooks.deregister();
const db=new TelegramDB();
db.env={DB:{connectionString:process.argv[2]}};
const env={TELEGRAM_WEBHOOK_SECRET:'test',TELEGRAM_DB:db,BOT_TOKEN:'fake'};
globalThis.fetch=()=>assert.fail('unexpected outbound request');

async function webhook(body) {
  const reply=await worker.fetch(new Request('https://local/telegram',{method:'POST',
    headers:{'X-Telegram-Bot-Api-Secret-Token':'test'},body:JSON.stringify(body)}),env);
  assert.equal(reply.status,200);
  return reply.text();
}
async function run(update_id,text,id=7) {
  const message={chat:{type:'private',id},from:{id},text,
    entities:[{type:'bot_command',offset:0,length:text.split(' ')[0].length}]};
  const raw=await webhook({update_id,message});
  if(raw==='OK') return null;
  const result=JSON.parse(raw);
  assert.equal(result.chat_id,id);
  assert.equal(result.method,'sendMessage');
  return result.text;
}
const index=await run(1,'/lives');
assert.match(index,/13 手/);
assert.doesNotMatch(index,/8 手/);
assert.equal(await run(1,'/lives'),null);
assert.match(await run(2,'/live'),/Eff/);
const pending={p_update:3,p_lease:crypto.randomUUID()};
const snapshot=await db.rpc('claim_telegram_chat',{...pending,p_user:7,p_name:null,p_username:null});
assert.equal(snapshot.data?.live_pending,true);
assert.equal(atob(snapshot.data.state),'preserve');
assert.equal((await db.rpc('finish_telegram_command',{...pending,p_sent:true})).data,true);
assert.equal(await run(2,'/live'),null);
assert.match(await run(4,'/live',9),/Eff/);
assert.match(await run(5,'/schedule on'),/已開啟/);
assert.match(await run(6,'/schedule off'),/已關閉/);
assert.equal(await run(5,'/schedule on'),null);
assert.match(await run(7,'/help'),/training/);

// The durable fallback owns the lease until the outgoing Telegram send succeeds.
const message={text:'/live',from:{id:8},chat:{type:'private',id:8},
  entities:[{type:'bot_command',offset:0,length:5}]};
const body={kind:'telegram',update:{update_id:8,message}};
globalThis.fetch=async()=>Response.json({ok:false},{status:503});
let retries=0;
await worker.queue({messages:[{body,ack:()=>assert.fail(),retry:()=>retries++}]},env);
assert.equal(retries,1);
const check={p_update:9,p_lease:crypto.randomUUID()};
const untouched=await db.rpc('claim_telegram_chat',{...check,p_user:8,p_name:null,p_username:null});
assert.equal(untouched.data?.live_pending,false);
assert.equal((await db.rpc('finish_telegram_command',{...check,p_sent:true})).data,true);
globalThis.fetch=async()=>Response.json({ok:true});
let delivered=0;
await worker.queue({messages:[{body,ack:()=>delivered++,retry:()=>assert.fail()}]},env);
assert.equal(delivered,1);

globalThis.fetch=()=>assert.fail('unexpected outbound request');
const online=await run(10,'/online_sessions');
assert.match(online,/217 手/);
assert.doesNotMatch(online,/428 手/);
assert.equal(await run(11,'/plan'),'own plan');

async function click(update_id,data,id=7) {
  const calls={};
  globalThis.fetch=async (url,init)=>{
    calls[url.split('/').at(-1)]=JSON.parse(init.body);
    return Response.json({ok:true,result:{message_id:888}});
  };
  const callback_query={id:'q'+update_id,from:{id},data,
    message:{chat:{type:'private',id},message_id:888}};
  assert.equal(await webhook({update_id,callback_query}),'OK');
  return calls;
}
assert.equal((await click(12,'lvs:71')).sendMessage.text,'page-1');
assert.deepEqual(await click(12,'lvs:71'),{});
assert.deepEqual((await click(13,'lvpg:71:1')).editMessageText,{chat_id:7,message_id:888,text:'page-2'});
assert.equal((await click(14,'lvwhy:71:0')).answerCallbackQuery.text,'reason');
const denied=await click(15,'lvs:71',8);
assert.deepEqual(Object.keys(denied),['answerCallbackQuery']);
assert.equal(denied.answerCallbackQuery.show_alert,true);
assert.match(denied.answerCallbackQuery.text,/找不到/);
