import assert from 'node:assert/strict';
import {click,sql} from './telegram_worker.mjs';

globalThis.DECISION_LABELS=JSON.parse(process.argv[3]);
globalThis.DEPTH_BAND_DEPTHS=JSON.parse(process.argv[4]);

let id=0;
async function view(name,owner=7) {
  const before=sql.mock.callCount();
  const calls=await click(++id,name,owner);
  assert.equal(sql.mock.callCount()-before,2,name);
  assert.ok(calls.answerCallbackQuery);
  assert.doesNotMatch(JSON.stringify(calls),/private raw|UTG|90\.0bb/);
  return calls;
}
const buttons=message=>message.reply_markup.inline_keyboard.flat();
const menu=(await view('qpg:0')).editMessageText;
// #1 has 6 online, 4 live. Neither a replay nor another member counts.
assert.deepEqual(buttons(menu).map(b=>b.callback_data).filter(d=>d?.startsWith('qsrc:')),
  ['qsrc:4','qsrc:1','qsrc:3','qsrc:2','qsrc:5']);
const first=(await view('qsrc:1')).sendMessage;
assert.match(first.text,/線上 2 手、線下 1 手、缺資料 1 手/);
const [online,live]=buttons(first);
assert.deepEqual(JSON.parse(new URL(online.url).searchParams.get('filters')).hand_id__in,['o1','o3']);
assert.equal(live.callback_data,'qraw:1:0:0:live:1');
assert.match(live.text,/BB ATo.*4\.0bb/);
assert.deepEqual(await click(id,'qsrc:1'),{});
const previous=(await view('qsrc:5:0:3')).editMessageText;
assert.deepEqual(buttons(previous).map(b=>b.callback_data),['qraw:5:0:3:live:1','qpg:3']);
for(const [name,queue] of [['qex:5',5],['lvadd:71:1',0]]) {
  const reply=(await view(name)).sendMessage;
  assert.deepEqual(buttons(reply).map(b=>b.callback_data),['flop','river'].map(s=>'qad2:'+queue+':live:1:'+s+':0'));
  assert.match(buttons(reply)[1].text,/河牌.*0\.4bb/);
}
assert.match((await view('lvadd:71:0')).sendMessage.text,/沒有可加練/);
for(const name of ['qsrc:1','qex:5','lvadd:71:1']) {
  const denied=await view(name,8);
  assert.deepEqual(Object.keys(denied),['answerCallbackQuery']);
  assert.equal(denied.answerCallbackQuery.show_alert,true);
}
