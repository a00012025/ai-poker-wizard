import test from 'node:test';
import assert from 'node:assert/strict';
import {viewTarget} from './telegram_targets.ts';
import {decisionMenu} from './telegram_decisions.ts';

globalThis.DECISION_LABELS={
  category:{flop:'翻牌',turn:'轉牌',river:'河牌',vsCold3bet:'冷面對 3bet'},
  action:{x:'過牌',b:'下注',c:'跟注',r:'加注'}
};

const flop={street:'flop',decision_idx:0,spot_category:'flop',ev_loss_bb:0,
  spot_leaf:'flop:SRP:BBvBTN:OOP:[-]:first_to_act'};

test('review preserves big IDs, street and action order, and zero-loss choices',()=>{
  const menu=decisionMenu(viewTarget('qex:9007199254740993'),{label:'<AA> & KK',hand_id:'TM58',decisions:[
    {...flop,decision_idx:1,spot_leaf:'flop:SRP:BBvBTN:OOP:[-]:vs_bet',ev_loss_bb:0.43},
    flop,
    {street:'preflop',decision_idx:0,spot_category:'vsCold3bet',hero_cat:'LP',position:'BTN',
      villain_cat:'SB',ip_oop:'IP'}
  ]});
  assert.equal(menu.parse_mode,'HTML');
  assert.match(menu.text,/&lt;AA&gt; &amp; KK/);
  const rows=menu.reply_markup.inline_keyboard;
  assert.deepEqual(rows.map(([b])=>b.callback_data),['preflop:0','flop:0','flop:1']
    .map(key=>'qad2:9007199254740993:TM58:'+key));
  assert.match(rows[0][0].text,/LP 冷面對 3bet（對手 SB，你 IP）/);
  assert.match(rows[1][0].text,/SRP｜Hero BB 對 BTN，OOP；翻牌輪到 Hero 先行動$/);
  assert.match(rows[2][0].text,/翻牌 Hero 面對下注｜損失 0.4bb$/);
});

test('live indices are zero-based and action histories leave room for loss',()=>{
  const hand_id='live:2026-07-24:abc';
  const menu=decisionMenu(viewTarget('lvadd:77:2'),{hand_id,decisions:[{
    street:'river',decision_idx:1,spot_category:'river',ev_loss_bb:22.7,
    position:'CO',spot_leaf:'river:SRP:LPvBB:IP:[b33-c|x-b-r-r-c]:vs_raise'
  }]});
  assert.match(menu.text,/Hand 3$/);
  const [[button]]=menu.reply_markup.inline_keyboard;
  assert.equal(button.callback_data,'qad2:0:'+hand_id+':river:1');
  assert.match(button.text,/Hero CO 對 BB，IP；翻牌 下注→跟注；轉牌 過牌→下注→加注/);
  assert.match(button.text,/｜損失 22.7bb$/);
  assert.equal([...button.text].length,60);
});

test('missing, failed and ungraded hands never expose add buttons',()=>{
  assert.equal(decisionMenu(viewTarget('qex:1'),null),null);
  assert.match(decisionMenu(viewTarget('qex:1'),{hand_id:null}).text,/找不到/);
  assert.equal(decisionMenu(viewTarget('lvadd:77:0'),null),null);
  assert.match(decisionMenu(viewTarget('lvadd:77:0'),{hand_id:null}).text,/沒有可加練的決策/);
  for(const name of ['qex:1','lvadd:77:0']){
    const menu=decisionMenu(viewTarget(name),{hand_id:'a',decisions:[]});
    assert.match(menu.text,/沒有可加練的已評分決策/);
    assert.equal(menu.reply_markup,undefined);
  }
});

test('64-byte callback IDs survive intact, overlong IDs never target another hand',()=>{
  const hand_id='手'.repeat(16)+'ab';
  const menu=decisionMenu(viewTarget('qex:1'),{hand_id,decisions:[flop,{...flop,decision_idx:10}]});
  const buttons=menu.reply_markup.inline_keyboard.flat();
  assert.equal(buttons.length,1);
  assert.equal(buttons[0].callback_data,'qad2:1:'+hand_id+':flop:0');
  assert.equal(Buffer.byteLength(buttons[0].callback_data),64);
  assert.match(menu.text,/過長/);
});

test('flat vs squeeze keeps its specific wording and rounds quarter ties to even',()=>{
  const menu=decisionMenu(viewTarget('qex:1'),{hand_id:'TM01',decisions:[{
    street:'preflop',decision_idx:2,spot_category:'vsSqueeze',spot_leaf:'flat_vsSqueeze',
    hero_cat:'LP',villain_cat:'BB',ip_oop:'IP',ev_loss_bb:1.25
  }]});
  assert.match(menu.text,/TM01$/);
  const [[button]]=menu.reply_markup.inline_keyboard;
  assert.match(button.text,/LP flat 後面對 squeeze（對手 BB，你 IP）｜損失 1.2bb$/);
});
