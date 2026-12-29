import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,library} from './study/catalog.js';
import {lessons as pko} from './study/course/pko/index.js';
import {lessons as final} from './study/course/final/index.js';
import {casePassage} from './study/course/compile.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';

test('翻前跟注價格只計一次 CO 的賞金折算值，主課與原例不可再把它當作整筆賞金拆分',()=>{
  const node=nodes['pair-cold-11943-cold-CO-BTN-R24'];
  const award=node.bounties[node.positions.indexOf('CO')];
  const co=articleById.get('pko-cold-king-jack').lesson.sections[1];
  assert.equal(award,3.967);
  assert.deepEqual(co.chart.rows.map(([,v])=>v),[38.61,+(1950/(node.pot+19.5+award)).toFixed(2)]);
  const texts=[...pko,...final,...library].flatMap(l=>[
    l.intro,l.feedback,l.question,l.rule,l.resolution,
    ...(l.sections??[]).flatMap(s=>[s.chart?.label,s.chart?.insight,...(s.paragraphs??[])]),
  ].filter(t=>typeof t==='string'&&t.includes('bb')&&t.includes('賞金'))
    .map(t=>[l.id,t]));
  assert.ok(texts.some(([id,t])=>id==='pko-cold-king-jack'&&t.includes('3.967bb')));
  const splitAgain=/賞金面額|只領到其中一部分|只有一部分能?直接入袋|當成當下實領/;
  assert.deepEqual(texts.filter(([,t])=>splitAgain.test(t)).map(([id])=>id),[]);
});

test('SB 推 34bb 時，BB 還能爭取 BTN 的賞金，輪到 BTN 單獨跟注則拿不到',()=>{
  const before='cold-17138-BTN-jam-BB',after='cold-17138-BTN-jam-back';
  const lesson=pko.find(l=>l.id==='pko-field-big-button');
  const section=lesson.sections.find(s=>s.range?.ids.includes(before)&&s.range.ids.includes(after));
  const table=nodes[before];
  assert.deepEqual([table.actor,nodes[after].actor],['BB','BTN']);
  assert.deepEqual(['BTN','SB','BB'].map(p=>table.stacks[table.positions.indexOf(p)]),[32,36,34]);
  const claim=section.paragraphs.join(' ');
  assert.match(claim,/BTN[^。]*(跟|入池)[^。]*BB[^。]*(淘汰 BTN|BTN 的賞金)/);
});

test('同一段 3bet 先輪到大盲再輪到開池者，原例回到拿著 KQ 做決定的玩家',()=>{
  const wheel=pko.find(l=>l.id==='core-pko-wheel');
  const part=casePassage(wheel,articleById.get('ko-equal-return-queen').lesson);
  assert.ok(wheel.sections[part-1].chart?.rows.some(([name])=>name.includes('KQo')));
  const blind=pko.find(l=>l.id==='pko-field-big-button');
  const opener=blind.sections[casePassage(blind,articleById.get('final-reply-answer-back').lesson)-1];
  assert.deepEqual(opener.range.ids,['cold-17138-UTG-back','cold-17138-BTN-back']);
  assert.deepEqual(opener.range.ids.map(k=>nodes[k].actor),['UTG','BTN']);
  const btn=nodes[opener.range.ids[1]];
  const call=5-2;
  assert.match(opener.paragraphs.join(' '),new RegExp('補 '+call+'bb[^。]*'+(btn.pot+call)+'bb'));
});

test('BTN 32bb 跟注全下的原例保留反推尺寸和對應賽段，不誤接到決賽桌開池',()=>{
  const guide=pko.find(l=>l.id==='ko-button-fourbet');
  for(const [id,decision] of [
    ['bubble-hunt-nines','k11943-BTN-BB3-jam'],
    ['early-prize-suited-jack','k11535-BTN-BB3-jam'],
    ['late-prize-king-call','k9477-BTN-BB3-jam'],
    ['ko-final-close','k17138-BTN'],
  ]){
    const part=casePassage(guide,articleById.get(id).lesson);
    assert.ok(guide.sections[part-1]?.range?.ids.includes(decision),id);
  }
});

test('最後兩桌盲戰，16bb 的反加注和 34bb 的跟注都能直接查到文中那手 A3o',()=>{
  const guide=pko.find(l=>l.id==='prize-comparisons-sevens');
  const part=casePassage(guide,articleById.get('prize-comparisons-limp-three').lesson);
  const range=guide.sections[part-1].range;
  const [sb,bb]=range.ids.map(key=>nodes[key]);
  assert.deepEqual([sb.actor,bb.actor],['SB','BB']);
  assert.equal(range.hand,'A3o');
  assert.equal(bb.pot+18,69);
  assert.equal(bb.hands[range.hand].ev[1],-0.25927);
  assert.ok(sb.hands[range.hand].reach>0&&bb.hands[range.hand].reach>0);
});

test('從泡沫前走到泡沫，66 的 160 人樣本和 152 人反推、96o 的防守和 UTG+1 開池分開比較',()=>{
  const bubble=pko.find(l=>l.id==='core-pko-bubble');
  const six=bubble.sections[casePassage(bubble,articleById.get('pko-field-small-six').lesson)-1];
  const pushes=['UTG','CO','BTN'].map(pos=>nodes['cold-11996-'+pos+'-SB']);
  assert.deepEqual(six.chart?.rows.filter(([name])=>name.includes('66')).map(([,ev])=>ev),
    pushes.map(n=>n.hands['66'].ev[n.actions.findIndex(a=>a.code==='R10')]));
  const open=pko.find(l=>l.id==='prize-comparisons-twos');
  const part=id=>open.sections[casePassage(open,articleById.get('prize-comparisons-'+id).lesson)-1].range;
  assert.deepEqual(part('twos')?.ids,['k11969-UTG+1','k11943-UTG+1']);
  assert.deepEqual(part('nine-six')?.ids,['k11969-BB-UTG+1','k11943-BB-UTG+1']);
  assert.equal(part('nine-six').hand,'96o');
});

test('BTN 後方 22 的反推保留百人和五十人，決賽桌不同位置的開池各有對應的範圍',()=>{
  const lookup=(target,id)=>{
    const lesson=pko.find(l=>l.id===target);
    return lesson.sections[casePassage(lesson,articleById.get(id).lesson)-1];
  };
  const stage=lookup('ko-button-coverage','late-prize-deuces');
  assert.deepEqual(stage.chart?.rows.filter(([name])=>name.includes('22')).map(([,v])=>v),[100,47.39]);
  const ft=[
    ['final-open-ten-nine','final-open-ace-ten','f17318-UTG','ATo'],
    ['final-open-fifteen-switch','final-open-queen-seven','f17229-LJ','Q7s'],
  ];
  for(const [target,id,key,hand] of ft){
    const range=lookup(target,id).range;
    assert.ok(range.ids.includes(key),id);
    assert.equal(range.hand,hand);
    assert.equal(nodes[key].hands[hand].freq[0],1);
  }
});

test('18bb 全下，SB 獨贏主池時，若 BTN 拿到邊池，由 BTN 淘汰 BB',()=>{
  const guide=pko.find(l=>l.id==='covered-final-button-pot');
  const spec=guide.sections.find(s=>s.potStudy).potStudy;
  const board='Ac4c2s8d7h';
  const d=potData({...spec,boards:[spec.boards[0],board]});
  const result=settlePots(d,d.initial,1);
  assert.deepEqual(result.layers.map(l=>l.winners),[['SB'],['BTN']]);
  assert.deepEqual(result.players.map(p=>p.final),[18,40,0]);
  const claim=guide.sections.flatMap(s=>s.paragraphs).find(t=>t.includes(boardText(board)));
  assert.match(claim??'',/BTN[^。]*(淘汰 BB|BB 的賞金)/);
});

test('說明反推打掉哪些牌，要展示對方看到這次加注後真正能採用的範圍',()=>{
  for(const [article,decision,hand,choice] of [
    ['compact-field-thirds','hj-bb-20','44','F'],
    ['pko-field-big-button','btn-bb-34','AQo','F'],
    ['pko-field-big-button','sb-bb-34','AQo','C'],
    ['bubble-hunt-ten-nine','sb-bb-10','Q9o','F'],
    ['bubble-hunt-jacks','bb-btn-15','A6o','F'],
    ['core-pko-cutoff','co-bb-15','77','C'],
    ['core-pko-final','btn-bb-4','98s','C'],
    ['final-open-four-deuce','sb-limp-3','42s','F'],
  ]){
    const lesson=pko.find(l=>l.id===article);
    const key='course-pko-'+decision,reply=nodes[key];
    const section=lesson.sections.find(s=>s.range?.ids.includes(key));
    assert.equal(section?.range.hand,hand,article);
    assert.ok(section.paragraphs.some(p=>p.includes(hand)),article);
    assert.equal(reply.hands[hand].freq[reply.actions.findIndex(a=>a.code===choice)],1,article);
  }
});

test('BTN 補 2bb 跟大盲 4bb 時，最低跟注優勢只在有明細的牌中比較',()=>{
  const lesson=pko.find(l=>l.id==='core-pko-final');
  const key='course-pko-btn-bb-4',reply=nodes[key],btn=nodes['f17578-BTN'];
  const opened=btn.hands.T9o;
  assert.equal(+(opened.reach*opened.freq[btn.actions.findIndex(a=>a.code==='R2')]).toFixed(4),.0024);
  assert.equal(reply.hands.T9o,undefined);
  const margin=([,h])=>h.ev[1]-h.ev[0];
  const listed=Object.entries(reply.hands).sort((a,b)=>margin(a)-margin(b));
  assert.equal(listed[0][0],'K6o');
  assert.equal(reply.pot+2,9.5);
  const text=lesson.sections.find(s=>s.range?.ids.includes(key)).paragraphs.join('');
  assert.match(text,new RegExp(listed.length+' 種'));
  assert.ok(text.includes(margin(listed[0]).toFixed(2)));
});
