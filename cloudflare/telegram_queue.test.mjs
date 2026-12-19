import test from 'node:test';
import assert from 'node:assert/strict';
import {queueMenu} from './telegram_queue.ts';
globalThis.DEPTH_BAND_DEPTHS={short:[10,12,14,17,20,25],medium:[30,35,40,50],large:[60,80,100]};

test('empty queue has no actions',()=>{
  const result=queueMenu('qpg:0',{total:0,rows:[]});
  assert.match(result.text,/已清空/);
  assert.equal(result.reply_markup?.inline_keyboard?.length??0,0);
});

test('stale page clamps to last page and preserves review, source and drill callback IDs',()=>{
  const review={kind:'review',id:'9007199254740993',label:'<AA> & KK',status:'prescribed',
    review_anchor_street:'flop',review_anchor_url:'https://example.com/a',drill_url:'https://example.com/b'};
  const drill={kind:'drill',id:'44',status:'pending',spot_category:'turn',
    spot_leaf:'turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet',n_sources:7,total_ev_loss_bb:4.2,
    bias_direction:'overfold',bias_n:7,bias_ev_loss_bb:4.2,added_by:'manual',
    depth_scope:'large',drill_url:'https://app.gtowizard.com/practice/trainer?depth_list=10,12,14,17,20,25'};
  const menu=queueMenu('qpg:8',{rows:[review,drill],total:12});
  assert.equal(menu.parse_mode,'HTML');
  assert.equal(menu.disable_web_page_preview,true);
  assert.match(menu.text,/第 2\/2 頁/);
  assert.match(menu.text,/11\. &lt;AA&gt; &amp; KK（本週課表內）/);
  assert.match(menu.text,/12\. SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c \(≤25bb\).*7 手.*4\.2bb（手動加入）/);
  assert.match(menu.text,/棄牌過多.*7 手.*4\.20bb/);
  const [links,reviewButtons,drillButtons,nav]=menu.reply_markup.inline_keyboard;
  assert.deepEqual(links.map(b=>b.url),[review.review_anchor_url,review.drill_url]);
  assert.match(links[0].text,/Flop/);
  assert.deepEqual(reviewButtons.map(b=>b.callback_data),['qsrc:9007199254740993','qcl:9007199254740993:1','qex:9007199254740993']);
  assert.deepEqual(drillButtons.map(b=>b.callback_data),['qdet:44:1','qsrc:44','qcl:44:1:completed']);
  assert.deepEqual(nav.map(b=>b.callback_data),['qpg:0']);
});

test('queue names distinguish cold raises and flats, and preserve earlier streets',()=>{
  const rows=[
    ['vsCold3bet','BB_vsCold3bet_vBTN_OOP'],['vsSqueeze','COflat_vsSqueeze_vSB_IP'],
    ['river','river:3BP:BTNvBB:IP:[x-c|x-x]:vs_check'],['RFI','HJ_RFI']
  ].map(([spot_category,spot_leaf],id)=>({id,kind:'drill',spot_category,spot_leaf,n_sources:1}));
  const menu=queueMenu('qpg:0',{total:11,rows});
  for(const label of ['BB OOP｜Cold vs BTN 3bet','CO IP flat vs SB Squeeze','3BP｜BTN IP｜河牌 vs X｜翻牌 x-c／轉牌 x-x','HJ RFI'])
    assert.ok(menu.text.includes(label));
  assert.equal(menu.reply_markup.inline_keyboard.at(-1)[0].callback_data,'qpg:1');
});
