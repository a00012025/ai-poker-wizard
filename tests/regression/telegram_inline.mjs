import assert from 'node:assert/strict';
import {createRequire,registerHooks} from 'node:module';
import {mock} from 'node:test';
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
const {Client}=createRequire(new URL('../../cloudflare/database.js',import.meta.url))('pg');
const sql=mock.method(Client.prototype,'query');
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
  const before=sql.mock.callCount();
  const raw=await webhook({update_id,message});
  assert.equal(sql.mock.callCount()-before,text==='/clear'?2:1,text);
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
async function checkSyncEnrollment() {
  const conn=new Client(db.env.DB);
  const state=async()=> (await conn.query(
    'SELECT schedule_enabled, schedule_opted_out, schedule_enabled_since FROM users WHERE user_id=7')).rows[0];
  async function sync() {
    await conn.query(`SELECT * FROM sync_gtow_session_bundle(
      repeat('a',64),'refresh',repeat('b',64),now(),now()+interval '1 day',
      'access',repeat('c',64),now(),now()+interval '15 minutes',NULL,now())`);
    return state();
  }
  await conn.connect();
  try {
    await conn.query(`INSERT INTO gtow_sync_devices(user_id,name,credential_hash)
                      VALUES (7,'browser',repeat('a',64))`);
    assert.equal((await state()).schedule_enabled,false);
    const before=(await conn.query('SELECT now() AS t')).rows[0].t;
    const first=await sync();
    assert.ok(first.schedule_enabled && first.schedule_enabled_since>=before);
    assert.deepEqual(await sync(),first);
    assert.equal((await conn.query('SELECT schedule_enabled FROM users WHERE user_id=8')).rows[0].schedule_enabled,false);
    assert.match(await run(5,'/schedule off'),/已關閉/);
    assert.equal((await sync()).schedule_enabled,false);
    assert.match(await run(6,'/schedule on'),/已開啟/);
    assert.equal((await sync()).schedule_enabled,true);
    assert.equal(await run(5,'/schedule off'),null);
    assert.equal((await state()).schedule_enabled,true);
  } finally {
    await conn.end();
  }
}
await checkSyncEnrollment();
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

async function click(update_id,data,id=7,reply_markup) {
  const calls={};
  globalThis.fetch=async (url,init)=>{
    calls[url.split('/').at(-1)]=JSON.parse(init.body);
    return Response.json({ok:true,result:{message_id:888}});
  };
  const callback_query={id:'q'+update_id,from:{id},data,
    message:{chat:{type:'private',id},message_id:888,reply_markup}};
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

globalThis.fetch=()=>assert.fail('unexpected outbound request');
assert.match(await run(16,'/clear',10),/清除/);
assert.match(await run(17,'/clear',9),/清除/);
assert.match(await run(18,'/schedule off'),/已關閉/);

// A completion removes the last page. Only this user's own queue may change.
const removed=await click(20,'qcl:11:1:mistake');
assert.match(removed.answerCallbackQuery.text,/誤植/);
assert.match(removed.editMessageText.text,/10 項/);
assert.doesNotMatch(removed.editMessageText.text,/spot-11|其他帳號|第 2/);
assert.deepEqual(await click(20,'qcl:11:1:mistake'),{});
const other=await click(21,'qcl:81:0:completed');
assert.deepEqual(Object.keys(other),['answerCallbackQuery']);
assert.equal(other.answerCallbackQuery.show_alert,true);
const action='qcl:1:0:completed:plan';
const button={text:'完成',callback_data:action};
const link={text:'來源',url:'https://example.com/source'};
const plan=await click(22,action,7,{inline_keyboard:[[button,link]]});
assert.equal(plan.editMessageText,undefined);
assert.deepEqual(plan.editMessageReplyMarkup.reply_markup.inline_keyboard,
  [[{...button,text:'✅ 已完成'},link]]);
const previous=await click(23,'qcl:11:1:completed');
assert.equal(previous.answerCallbackQuery.show_alert,true);
assert.equal((await click(24,'qcl:2:0:skipped')).answerCallbackQuery.text,'已略過');
const same=await click(25,'qcl:11:1:mistake');
assert.match(same.editMessageText.text,/8 項/);
