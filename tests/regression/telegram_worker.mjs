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

export {worker,db,env,Client,run,click,sql};
