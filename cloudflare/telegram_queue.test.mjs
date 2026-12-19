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

test('the remaining drill starts at one and keeps its bias separate from the title',()=>{
  const row={id:'13',kind:'drill',spot_category:'turn',spot_leaf:'turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet',
    label:'SRP 底池，你 BB 在 OOP，轉牌面對下注｜棄牌過多',n_sources:7,total_ev_loss_bb:4.2,
    bias_direction:'overfold',bias_n:7,bias_ev_loss_bb:4.2};
  const menu=queueMenu('qpg:0',{total:1,rows:[row]});
  const title=menu.text.split('\n').find(line=>line.includes('BB OOP'));
  assert.match(title,/🎯 1\. SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c/);
  assert.doesNotMatch(title,/棄牌過多/);
  assert.match(menu.text,/棄牌過多.*7 手.*4\.20bb/);
  const [buttons]=menu.reply_markup.inline_keyboard;
  assert.deepEqual(buttons.map(b=>b.callback_data),['qdet:13:0','qsrc:13','qcl:13:0:completed']);
  assert.ok(buttons.every(b=>b.text.includes('1')));
});

test('manual drills retain the marker even at zero loss while automatic drills omit it',()=>{
  const row={id:'77',kind:'drill',spot_leaf:'flop:3bet:EPvSB:IP:vs_bet',n_sources:1};
  for(const [added_by,total_ev_loss_bb] of [['manual',0],['auto',9.9]]) {
    const menu=queueMenu('qpg:0',{total:1,rows:[{...row,added_by,total_ev_loss_bb}]});
    assert.ok(menu.text.includes(total_ev_loss_bb.toFixed(1)+'bb'));
    assert.equal(menu.text.includes('手動加入'),added_by==='manual');
  }
});

test('ten long trainer links per page stay behind compact drill buttons',()=>{
  const drill_url='https://example.com/?'+'x'.repeat(1150);
  for(const page of [0,1]) {
    const start=page*10+1;
    const rows=Array.from({length:10},(_,offset)=>({
      id:String(start+offset),kind:'drill',label:'練習 '+(start+offset),drill_url,n_sources:1,total_ev_loss_bb:1
    }));
    const menu=queueMenu('qpg:'+page,{total:20,rows});
    assert.ok(menu.text.includes('第 '+(page+1)+'/2 頁'));
    assert.ok(menu.text.includes('🎯 '+start+'.'));
    const keyboard=menu.reply_markup.inline_keyboard;
    assert.equal(keyboard.length,11);
    assert.equal(keyboard.at(-1)[0].callback_data,'qpg:'+(1-page));
    assert.equal(keyboard[0].at(-1).callback_data,'qcl:'+start+':'+page+':completed');
    assert.ok(Buffer.byteLength(JSON.stringify(menu.reply_markup))<10000);
  }
});

test('queue, live and training use the same nearest even tenth for exact ties',()=>{
  for(const [loss,expected] of [[1.25,'1.2'],[0.75,'0.8'],[1.251,'1.3']]) {
    const rows=[{id:'1',kind:'drill',spot_leaf:'UTG_RFI',total_ev_loss_bb:loss}];
    assert.ok(queueMenu('qpg:0',{total:1,rows}).text.includes('損失 '+expected+'bb'));
  }
});
