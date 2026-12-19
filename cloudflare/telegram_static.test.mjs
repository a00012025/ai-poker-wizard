import test from 'node:test';
import assert from 'node:assert/strict';
import {staticMenu,cancelAnswer} from './telegram_static.ts';

test('drill shortcuts and import confirmation retain their separate callback scopes',()=>{
  const keys=name=>staticMenu(name,null).reply_markup.inline_keyboard.map(row=>row.map(b=>b.callback_data));
  assert.deepEqual(keys('/drills'),[['drills:rfi'],['drills:bb_defend'],['daily:preview']]);
  assert.deepEqual(keys('/fullingest'),[['fullingest:confirm','fullingest:cancel']]);
  assert.equal(staticMenu('/fullingest',null).parse_mode,'HTML');
  assert.equal(cancelAnswer,'已取消');
  assert.deepEqual(staticMenu('fullingest:cancel',null),{text:'已取消全量匯入。'});
  assert.throws(()=>staticMenu('fullingest:confirm',null));
});

test('schedule menu reports only an explicit personal schedule status',()=>{
  for(const [value,expected] of [[true,'已開啟'],[false,'已關閉']]) {
    const {text}=staticMenu('/schedule',value);
    assert.ok(text.startsWith('個人排程'+expected));
    for(const time of ['05:00','23:55','21:00']) assert.ok(text.includes(time));
  }
  assert.throws(()=>staticMenu('/schedule','false'));
});
