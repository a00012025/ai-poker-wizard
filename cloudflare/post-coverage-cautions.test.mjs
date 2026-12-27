import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonExample,lessonSequence} from './study/learning.js';
import {boardText} from './study/notation.js';
import {replyEquity} from './study/reply-equity.js';
import {suitDecision} from './study/suit-decisions.js';
import {flopBbLessons} from './study/content/flop/flop-bb-lessons.js';
import {flopDepthLessons} from './study/content/flop/flop-depth-lessons.js';
import {flopHjLessons} from './study/content/flop/flop-hj-lessons.js';
import {flopFourLessons} from './study/content/flop/flop-four-lessons.js';
import {replyLessons} from './study/content/flop/reply-lessons.js';
import {openerButtonHijack} from './study/content/flop/opener-btn-hijack.js';
import {middleNines} from './study/content/core/middle-deep-nines.js';
import {ringFourGroups} from './study/content/flop/ring-four-groups.js';

const prose=l=>[l.intro,l.resolution,...l.sections.flatMap(s=>[...s.paragraphs,s.chart?.insight])].join('\n');
const percent=(rate,digits=1)=>+(rate*100).toFixed(digits)+'%';
function action(id,hand,code){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  assert.ok(index>=0,code);
  const r=hand.length===4?suitDecision(id,hand):n.hands[hand];
  assert.ok(r?.reach>0,hand);
  return r.freq[index];
}
function check(lessons,slug,id,actor,sample,figures){
  const lesson=lessons.find(l=>l.id===slug);
  const n=nodes[id];
  assert.equal(n.actor,actor);
  assert.ok(lesson.nodeIds.includes(id),slug+' should show '+id);
  const group=lessonSequence(lesson).map(k=>nodes[k]);
  assert.equal(lessonExample(lesson,group)(n),sample,id);
  const text=prose(lesson);
  for(const value of figures)assert.ok(text.includes(value),slug+' '+id+' '+value);
  return text;
}

test('the missing 35bb HJ vs BTN report cannot hide the specific 2.2bb QT4 line',()=>{
  const lesson=openerButtonHijack.find(l=>l.id==='opener-btn-ace-nine');
  const id='srp35-hj-btn-QhTd4h';
  assert.equal(nodes[id].line[0],'F-F-F-R2.2-F-C-F-F');
  assert.equal(nodes[id+'-X'].parent,id);
  const caption=lesson.sections[1].chart.insight;
  assert.ok(caption.replaceAll(' ','').includes(boardText(nodes[id].board).replaceAll(' ','')));
  assert.match(caption,/35bb.*2\.2bb/);
  assert.ok(caption.includes(percent(action(nodes[id].parent,'A9o','C'),0)));
  assert.doesNotMatch(caption,/只有翻前/);
});
test('35bb LJ and HJ have a shared K73 line, separate from 942 vs 982',()=>{
  const body=prose(middleNines);
  for(const seat of ['LJ','HJ']){
    const n=nodes['srp35-'+seat.toLowerCase()+'-bb-Kh7d3c-X'];
    assert.equal(n.actor,seat);
    assert.ok(body.replaceAll(' ','').includes(boardText(n.board).replaceAll(' ','')));
  }
  assert.doesNotMatch(body,/對大盲缺少翻牌解/);
});
test('the 17bb four-bet summary distinguishes the solved KTT from dealt examples',()=>{
  const {summary}=ringFourGroups.find(g=>g.key==='ring-four-trapped-ten');
  const id='f40-hj-bb-KhThTd-X-vs-R3p55';
  assert.equal(nodes[id].actor,'BB');
  assert.ok(summary.replaceAll(' ','').includes(boardText(nodes[id].board).replaceAll(' ','')));
  assert.doesNotMatch(summary,/策略資料到翻前/);
});
test('QJ facing a half-pot bet and JT facing a stab are different decisions by different blinds',()=>{
  const id='c30-SB-Ad6s2h-vs-R4',stab='c30-SB-Ah6d4h-X-vs-R2';
  const body=check(flopBbLessons,'bb-flop-price',id,'BB','QJo',[percent(action(id,'QsJd','C'))]);
  check(flopBbLessons,'bb-flop-price',stab,'SB','JTo',[percent(action(stab,'JsTc','C'))]);
  assert.doesNotMatch(body,/只核對了面對 2bb/);
});
test('on three spades AQ without a spade can call 2bb against the whole betting range',()=>{
  const id='c30-SB-Ks7s2s-X-vs-R2';
  const body=check(flopBbLessons,'bb-flop-flush',id,'SB','AQo',[percent(action(id,'AdQc','C')),percent(replyEquity(id,'5c4c').fold.share,2)]);
  assert.doesNotMatch(body,/沒有小盲面對這兩筆錢/);
});
test('a more frequent Q7 stab does not necessarily win more folds',()=>{
  const id='c30-SB-Jh8h8d-X-vs-R2';
  const body=check(flopBbLessons,'bb-flop-diamond',id,'SB','KTo',['Qd7d','Qs7s'].map(h=>percent(replyEquity(id,h).fold.share,2)));
  assert.doesNotMatch(body,/沒有他面對下一注/);
});
test('on QQ6 count calls separately from raises with one six',()=>{
  const id='c30-SB-QhQd6h-X-vs-R2';
  check(flopBbLessons,'bb-flop-sevens',id,'SB','A6o',[percent(action(id,'A6o','R5.95'),2),percent(action(id,'K6o','C'),2)]);
});
test('Q6 hearts responds to a 1.15bb bet but makes the 4bb bet against SB',()=>{
  for(const seat of ['BTN','LJ']){
    const id='c30-'+seat+'-Jd5h3h-X-vs-R1p15';
    check(flopBbLessons,'bb-flop-heart',id,'BB','Q6s',[percent(1-action(id,'Qh6h','C')-action(id,'Qh6h','F'))]);
  }
  const id='c30-SB-9h7h3d-X-vs-R4';
  const body=check(flopBbLessons,'bb-flop-heart',id,'SB','ATo',['call','fold'].map(k=>percent(replyEquity(id,'Qh6h')[k].share,2)));
  assert.doesNotMatch(body,/沒有小盲面對 4bb/);
});
test('J97 has a 20 percent bet response at the middle stack depth',()=>{
  const id='c30-BTN-Jh9d7c-X-vs-R1p15';
  check(flopDepthLessons,'flop-depth-gaps',id,'BB','Q9o',[percent(action(id,'Qs9c','C')),percent(replyEquity(id,'QcTc').fold.share,2)]);
});
test('BTN faces an open shove and K8 hearts has equity when called',()=>{
  const id='c20-BTN-7d6c5c-vs-RAI';
  assert.equal(action(id,'AKo','F'),1);
  assert.equal(action(id,'99','C'),1);
  const eq=replyEquity(id,'Kd8h');
  const body=check(flopDepthLessons,'flop-depth-shove',id,'BTN','AKo',[percent(eq.fold.share,2),percent(eq.call.equity,2)]);
  assert.doesNotMatch(body,/沒有 BTN 面對全下/);
});
test('on KKK cite HJ responses after the check at 3.8bb, distinct from the 1.5bb lead',()=>{
  const id='hj3-KhKdKc-X-vs-R3p8';
  const body=check(flopHjLessons,'hj-kings',id,'HJ','44',[percent(action(id,'4h4d','F')),percent(action(id,'AsJc','R11.3'))]);
  assert.doesNotMatch(body,/沒有 HJ 面對下注後/);
});
test('on A64 a 10 percent bet is answered in both seats, including the specific flush draw',()=>{
  const btn='f80-co-btn-Ah6d4h-vs-R4p45',sb='f80-lj-sb-Ah6d4h-X-vs-R4p6';
  assert.equal(action(btn,'7h6h','C'),1);
  assert.equal(action(btn,'JJ','F'),0);
  check(flopFourLessons,'flop-four-aces',btn,'BTN','76s',['7❤️6❤️']);
  check(flopFourLessons,'flop-four-aces',sb,'SB','JJ',[percent(action(sb,'JJ','F'),2)]);
});
test('TT on 973 can use available quarter and tenth prices without inferring a half-pot call',()=>{
  const co='f80-co-btn-9h7h3d-X-vs-R11p1',sb='f80-lj-sb-9h7h3d-X-vs-R4p6';
  for(const id of [co,sb]){
    const parent=nodes[id].parent,price=nodes[id].line[1].split('-').at(-1);
    assert.ok(action(parent,'TsTd',price)>0);
  }
  const body=check(flopFourLessons,'flop-four-low',co,'CO','AKo',[percent(action(co,'AsKc','C'))]);
  assert.equal(action(co,'AhKh','C'),1);
  assert.equal(action(sb,'AsKc','C'),1);
  check(flopFourLessons,'flop-four-low',sb,'SB','AKo',['4.6bb']);
  assert.doesNotMatch(body,/只知道他過牌/);
});
test('actual larger bets by BTN and LJ win fewer flat calls with the two clubs',()=>{
  for(const id of ['c50-BTN-7d6c5c-X-vs-R3p35','c30-LJ-7d6c5c-X-vs-R3p15']){
    const small=nodes[id].parent+'B';
    const shares=[small,id].map(k=>replyEquity(k,'9c8c').call.share);
    assert.ok(shares[0]>shares[1]);
    const body=check(replyLessons,'reply-straight',id,'BB','98s',shares.map(v=>percent(v)));
    assert.doesNotMatch(body,/缺少另一個尺寸的回應/);
  }
});
