import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {replyEquity} from './study/reply-equity.js';
import {hasSuitDecision,suitDecision} from './study/suit-decisions.js';
import {caller} from './study/content/flop/short-report-study.js';

const kings='core-board-ace-king',wheel='reraise-depth-wheel';
const key=(d,b)=>'three'+d+'-hj-btn-'+b;
const entry=id=>{
  const article=articleById.get(id);
  assert.ok(article,'Missing lesson '+id);
  return article;
};
const values=(id,i)=>entry(id).lesson.sections[i].chart.rows.map(([,v])=>v);
const labels=(id,i)=>entry(id).lesson.sections[i].chart.rows.map(([label])=>label);

for(const [id,kind,depth,board,price,other,lead] of [
  [kings,'core',40,'AhKhKd','R6.8','KhKd9h','R8.05'],
  [wheel,'advanced',60,'5h4h3h','R7.5','5d4h3h','R1.75']
]){
  test('Opening and sharing '+id+' keep the suited hand, board and calling line in the actual 3bet pot',()=>{
    const item=entry(id),l=item.lesson,{combo}=l.dealStudy;
    const root=key(depth,board);
    assert.equal(item.kind,kind);
    assert.equal(l.dealStudy.id,root);
    assert.ok(l.nodeIds.includes(key(depth,other)));
    assert.equal(l.sections[0].followCombo,combo);
    const {lesson:{nodeIds,spectrum,examples}}=readerData(l);
    assert.equal(nodeIds[0],root);
    const reply=root+'-vs-'+lead.replace('.','p');
    assert.deepEqual(spectrum,[root,l.focus,'80','deal','1',combo,reply]);
    assert.ok(nodeIds.includes(reply));
    const response=nodes[reply];
    assert.equal(response.parent,root);
    assert.equal(response.line[1],lead);
    assert.equal(response.actor,'BTN');
    assert.ok(replyEquity(reply,combo)?.call.mass>0);
    for(const node of [root+'-X',key(depth,other)+'-X',reply]){
      assert.equal(examples[nodeIds.indexOf(node)],id===kings?'QQ':'AA');
    }
    const n=nodes[root];
    assert.equal(n.actor,'HJ');
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.board,board);
    assert.deepEqual(n.line,['F-F-F-R2.3-F-'+price+'-F-F-C','','']);
    assert.ok(hasSuitDecision(root)&&suitDecision(root,combo)?.reach>0);
    assert.deepEqual(jointDeal(root).map(p=>p.pos),['BTN','HJ']);
    const raw=readingPage(l),html=raw.replace(/<[^>]+>/g,''),text=articleText(item);
    for(const cards of [board,other,combo]){
      assert.ok(html.includes(boardText(cards)),cards+' page');
      assert.ok(text.includes(boardText(cards)),cards+' markdown');
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      for(const [label,v] of chart.rows){
        assert.ok(Number.isFinite(v));
        assert.ok(raw.includes('title="'+v+chart.unit+'"'),id+' '+label);
        assert.ok(text.includes(label+'　'+v+chart.unit),id+' '+label);
      }
    }
  });
}

test('The paired king report isolates the ace, then traces how many aces HJ calls before seeing any board',()=>{
  assert.deepEqual(values(kings,0),[29.09,0]);
  assert.deepEqual(values(kings,1),[5.148,6,2.25,0,0]);
  for(const depth of [30,35,40,50,60]){
    const n=nodes[caller({...entry(kings).lesson.matchup,depth})];
    const flat=n.actions.findIndex(a=>a.code==='C');
    for(const hand of ['AKs','AKo','KK'])assert.equal(n.hands[hand].freq[flat],0,depth+' '+hand);
  }
});

test('A third heart changes flop family. Compare 543 against a separate matched board in each family',()=>{
  assert.deepEqual(values(wheel,0),[45.94,.35,34.21,10.05]);
});

test('The same two surviving 76s combos by weight can mean two straights or one unbeatable straight flush',()=>{
  assert.deepEqual(values(wheel,2),[41.67,41.67,10.15,0]);
});

test('On all-heart 543 the ace of hearts flips who is ahead, even with the same pocket pair',()=>{
  assert.deepEqual(values(wheel,3),[60,34.04,38.74,23.23]);
  const id=key(60,'5h4h3h');
  const [btn,hj]=jointDeal(id);
  const hands=['6s6h','6s6c'];
  assert.deepEqual(labels(wheel,3),hands.flatMap(h=>['AsAc','AhAd'].map(a=>boardText(h)+' 對 '+boardText(a))));
  for(const [seat,hands] of [[btn,['AsAc','AhAd','7d6d','7c6c','7h6h','Ah6h','Kh6h','Qh6h']],[hj,['6h6s','6s6c']]]){
    for(const hand of hands){
      const reverse=hand.slice(2)+hand.slice(0,2);
      assert.ok(seat.rows.some(row=>[hand,reverse].includes(row.combo)&&row.p>0),hand);
    }
  }
});

test('KQ faces the same two real hands on both boards. AK is unbeatable only with the ace already down',()=>{
  assert.deepEqual(values(kings,2),[0,21.92,4.34,91.41]);
  for(const board of ['AhKhKd','KhKd9h']){
    const [btn,hj]=jointDeal(key(40,board));
    assert.ok(hj.rows.some(r=>r.combo==='KsQc'&&r.p>0));
    for(const combo of ['AcKc','AsAd'])assert.ok(btn.rows.some(r=>r.combo===combo&&r.p>0),combo);
  }
});

test('When the button stops c-betting every hand, HJ bets the weaker kicker more often and checks virtually all aces',()=>{
  assert.deepEqual(values(kings,3),[56.12,100]);
  assert.deepEqual(values(kings,4),[0,46.03,78.7,33.87,31.15]);
  assert.deepEqual(values(kings,entry(kings).lesson.sections.length-1),[42.82,47.43,29.09,3.85,0]);
});

test('Most extra HJ leads go into ten percent pot. The quarter-pot bet falls',()=>{
  assert.deepEqual(values(wheel,5),[23.9,8.07,21.68,25.47]);
});

test('Blockers split the same offsuit rank: a heart reduces both the KQ and AJ half-pot bets',()=>{
  assert.deepEqual(labels(kings,5),['KsQc','KsQh','AcJd','AcJh'].map(boardText));
  assert.deepEqual(values(kings,5),[51.8,34.6,51.7,13.5]);
  const [btn]=jointDeal(key(40,'AhKhKd'));
  for(const c of ['Jh8h','Jh9h','Qh8h','Qh9h'])assert.ok(btn.rows.some(r=>r.combo===c&&r.p>0),c);
});

test('Pocket sixes retain the same showdown share with a heart but switch prices, while bare sixes bet even more often',()=>{
  assert.deepEqual(values(wheel,4),[67.06,67,54.86,65.34]);
  assert.deepEqual(values(wheel,6),[38.2,6.6,13.2,41.2]);
});

test('Half-pot AKK separates a weak king, a thin ace and a bluff against the hands that actually call',()=>{
  assert.deepEqual(values(kings,6),[73.99,71.19,54.1,16.09]);
  const id=entry(kings).lesson.replyStudy.id;
  assert.equal(suitDecision(id,'QsQh').freq[0],0);
  assert.equal(suitDecision(id,'QsQd').freq[0],.582);
  const seen=jointDeal(id).find(p=>p.pos==='BTN').rows.find(r=>r.combo==='QsQd');
  assert.equal(Math.round(100*seen.equity),41);
  assert.equal(nodes[id].pot+8.05,32.2);
});

test('When HJ holds a heart, moving from one tenth to one quarter pot folds out weaker calls on both 543 flops',()=>{
  const ids=entry(wheel).lesson.nodeIds;
  for(const board of ['5h4h3h','5d4h3h']){
    const root=key(60,board);
    for(const price of ['R1p75','R4p4']){
      const id=root+'-vs-'+price;
      assert.ok(ids.includes(id),id);
      assert.equal(nodes[id].parent,root);
      assert.ok(replyEquity(id,'6s6h')?.fold.mass>0);
    }
  }
  assert.deepEqual(values(wheel,7),[67.63,69.41,62.34,66.4]);
  const replies=['5h4h3h','5d4h3h'].map(b=>replyEquity(key(60,b)+'-vs-R4p4','6s6h'));
  assert.deepEqual(replies.map(r=>Math.round(100*r.fold.equity)),[89,81]);
  assert.deepEqual(replies.map(r=>+(100*r.raise.share).toFixed(1)),[5.5,15.3]);
});
