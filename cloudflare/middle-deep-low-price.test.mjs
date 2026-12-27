import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {sceneAt} from './study/table.js';
import {articleText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {equityPath} from './study/equity-lines.js';
import {riverOutcomes} from './study/runout.js';
import {replyEquity} from './study/reply-equity.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const pair=board=>['lj','hj'].map(seat=>'srp35-'+seat+'-bb-'+board+'-vs-R1p95');
const seven=pair('7h5d4c'),five=pair('5d4c2h'),all=[...seven,...five];
const parent=id=>nodes[id].parent;
const across=(ids,hands,read)=>ids.flatMap(id=>hands.map(h=>read(id,h)));
const pp=['6s6c','8s8c'],jt=['JhTh','JsTs','Ts9s','QsJs'],high=['AsAc','KsKc'];
const round=(v,d=2)=>+v.toFixed(d),pct=x=>round(100*x);
function read(id,h,act,ev=false){
  const {actions,rows}=suits[id],i=actions.indexOf(act);
  const r=JSON.parse(rows).find(([c])=>c===h);
  assert.ok(i>=0&&r,id+' '+h+' '+act);
  return r[3+i+(ev?actions.length:0)]/1e5;
}
const action=(id,h,code)=>pct(read(id,h,code));
const gain=(id,h,code,base='F')=>round(read(id,h,code,true)-read(id,h,base,true),4);
const cards=(id,seat,h)=>JSON.parse(deals[id].players[seat].rows)
  .filter(([c])=>!h||(!c.includes(h.slice(0,2))&&!c.includes(h.slice(2))));
const other=(id,h)=>cards(id,nodes[nodes[id].parent].actor,h);
const total=rows=>rows.reduce((s,[,w])=>s+w,0);
const eq=(id,h)=>cards(id,nodes[id].actor).find(([c])=>c===h)[2];

const result=(ids,hs,code)=>across(ids,hs,(id,h)=>action(id,h,code));
const extra=(ids,hs)=>across(ids,hs,(id,h)=>gain(id,h,'R7.35','C'));
const taken=(ids,hs,code)=>across(ids,hs,(id,h)=>round(total(other(id,h).filter(([c])=>c[0]+c[2]===code)),3));
const rawEq=(ids,hs)=>across(ids,hs,(id,h)=>pct(eq(id,h)));
const value=(ids,h,prop)=>ids.flatMap(id=>['call','raise'].map(a=>Math.round(+(1e4*replyEquity(id,h)[a][prop]).toFixed(4))/100));
function entry(slug){
  const e=articleById.get('middle-deep-'+slug);
  assert.ok(e,slug);
  return e;
}
function trace(slug,id,h,refs=[...all,...all.map(parent)]){
  const e=entry(slug),l=e.lesson,{controls:c,report}=lessonStudy(l);
  assert.equal(report,undefined);
  assert.equal(e.chapter,entry('fours').chapter);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[id,h,h]);
  assert.ok(equityPath(...c.spectrum));
  const scene=sceneAt(readerData(l).rows[0]);
  const raisedPot=nodes[id].actor==='BB';
  assert.deepEqual([scene.actor,scene.board,scene.pot,nodes[id].line[1]],
    [nodes[id].actor,nodes[id].board,raisedPot?15.2:7.85,raisedPot?'R1.95-R7.35':'R1.95']);
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.behind),raisedPot?[25.45,30.85]:[32.8,30.85]);
  for(const line of [l.title,l.question,l.transfer,...l.sections.flatMap(s=>s.paragraphs)])assert.doesNotMatch(line,/付 \d+(?:\.\d+)?bb/);
  const doc=articleText(e),html=readingPage(l,e).replace(/<[^>]*>/g,'');
  for(const word of [boardText(nodes[id].board),boardText(h),'35bb','2.2bb','5.9bb','1.95bb',...(raisedPot?['7.35bb']:[])]){
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&html.includes(word),slug+' '+word);
  }
  for(const ref of refs)assert.ok(c.nodeIds.includes(ref)&&doc.includes('/spot/'+ref+'/'),slug+' '+ref);
  for(const s of l.sections){
    assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
    assert.ok(s.chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
    if(raisedPot)assert.ok(s.chart.rows.every(([label])=>!label.includes('542')));
    if(Array.isArray(s.chart.colors))assert.equal(s.chart.colors.length,s.chart.rows.length);
  }
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}
function game(slug,i,id,turn,hands,results,bet='R1.95'){
  const {riverStudy:r}=entry(slug).lesson.sections[i];
  const board=nodes[id].board+turn;
  assert.deepEqual([r.board,r.seats,r.hands],[board,[nodes[id].actor,'BB'],hands]);
  for(const h of hands[1])assert.ok(action(parent(id),h,bet)>0);
  const matches=hands[0].flatMap(h=>hands[1].map(v=>riverOutcomes(board,h,v)));
  assert.deepEqual(matches.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),results);
  return results.map(([w,t])=>pct((w+t/2)/44));
}

test('754 facing a lead changes the value of 88 and 66, even after removing the same suited straights',()=>{
  const slug='pocket-price',rows=trace(slug,seven[1],pp[1]);
  assert.deepEqual(rows[0],result(seven,pp,'C'));
  assert.deepEqual(rows[0],[99.6,0,99.6,0]);
  assert.deepEqual(rows[1],taken(seven,pp,'86'));
  assert.deepEqual(rows[1],[4.087,4.153,3.562,3.586]);
  assert.deepEqual(rows[2],taken(seven,pp,'76'));
  assert.deepEqual(rows[2],[3.561,7.119,3.013,5.868]);
  assert.deepEqual(rows[3],game(slug,3,seven[1],'3d',[pp,['7d6d','6h3h','5s4s']],[[0,35],[0,44],[38,2],[3,0],[3,0],[12,0]]));
  assert.deepEqual(rows[4],value(seven,'6s6c','equity'));
  assert.deepEqual(rows[5],extra(seven,pp));
  assert.deepEqual(rows[6],result(five,pp,'R7.35'));
  assert.deepEqual(rows[7],extra(five,pp));
});

test('754 JTs can make a jack-high straight or backdoor flush, and both calls and raises are live',()=>{
  const slug='bare-jack',rows=trace(slug,seven[0],jt[0]);
  assert.deepEqual(rows[0],result(seven,jt.slice(0,2),'R7.35'));
  assert.deepEqual(rows[0],[54.5,23.4,2,15.9]);
  assert.deepEqual(rows[1],taken(seven,jt.slice(0,2),'J7'));
  assert.deepEqual(rows[2],rawEq(seven,jt));
  assert.deepEqual(rows[3],game(slug,3,seven[0],'8d',[jt,['6s6c']],[[4,2],[4,2],[6,0],[0,2]]));
  assert.deepEqual(rows[4],game(slug,4,seven[0],'8h',[jt,['6s6c']],[[12,1],[4,2],[6,0],[0,2]]));
  assert.deepEqual(rows[5],extra(seven,jt.slice(0,2)));
  assert.deepEqual(rows[6],result(all,jt.slice(2),'F'));
  assert.deepEqual(rows[7],across(all,jt.slice(2),(id,h)=>gain(id,h,'C')));
});

test('542 AA blocks A3 but has no extra help against 63, a three produces a distinct result against two pair',()=>{
  const slug='ace-wheel',rows=trace(slug,five[0],high[0]);
  assert.deepEqual(rows[0],result(all,high,'R7.35'));
  assert.deepEqual(rows[0],[19.6,30.7,17.8,17,98.6,9.2,87.5,1.8]);
  assert.deepEqual(rows[1],taken(five,high,'A3'));
  assert.deepEqual(rows[2],taken(five,high,'63'));
  assert.deepEqual(rows[3],game(slug,3,five[0],'3d',[high,['5s4s','7s6s']],[[34,6],[0,0],[8,8],[0,0]]));
  assert.deepEqual(rows[4],game(slug,4,five[0],'7d',[high,['5s4s','7s6s']],[[12,0],[31,0],[8,0],[31,0]]));
  assert.deepEqual(rows[5],value(five,'5s4s','share'));
  assert.deepEqual(rows[6],value(five,'5s4s','equity'));
  assert.deepEqual(rows[7],extra(all,high));
});

const raised=seven.map(id=>id+'-vs-R7p35');
const leadPairs=['7d6d','7s6s','5s4s','8s6s'],kickers=['7s2s','7d2d','Js7s','Jd7d'];
const sevenRaise=[...raised,...seven,...seven.map(parent)];
function response(id,c,code){
  const item=thin[id].rows.find(([combo])=>combo===c);
  if(!item)return action(id,c,code);
  return pct(item[2+thin[id].actions.indexOf(code)]);
}
const raisedMix=(hs,keep)=>across(raised,hs,(id,h)=>round(total(other(id,h).filter(([c])=>keep(c))),3));
const shareOf=(id,h,keep)=>{
  const legal=other(id,h);
  return pct(total(legal.filter(([c])=>keep(c)))/total(legal));
};
const runout=(slug,i,hands,results)=>{
  const b='7h5d4c8d',r=entry(slug).lesson.sections[i].riverStudy;
  assert.deepEqual([r.board,r.seats,r.hands],[b,['BB','HJ'],hands]);
  for(const h of hands[1])assert.ok(action(seven[1],h,'R7.35')>0);
  const matches=hands[0].flatMap(h=>hands[1].map(v=>riverOutcomes(b,h,v)));
  assert.deepEqual(matches.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),results);
  return results.map(([w,t])=>pct((w+t/2)/44));
};

test('754 after a lead and raise: all 76 shoves, while every two pair or better only calls',()=>{
  const slug='seven-six',rows=trace(slug,raised[1],'7d6d',sevenRaise);
  assert.deepEqual(rows[0],result(raised,leadPairs,'RAI'));
  assert.deepEqual(rows[0],[100,100,0,0,100,100,0,0]);
  assert.deepEqual(rows[1],raisedMix(leadPairs,c=>c[0]+c[2]==='88'));
  assert.deepEqual(rows[2],rawEq(raised,leadPairs));
  assert.deepEqual(rows[3],runout(slug,3,[leadPairs.slice(0,2),['8s8c','AsAc']],[[33,3],[41,3],[32,3],[41,3]]));
  assert.deepEqual(rows[4],across(raised,leadPairs,(id,h)=>gain(id,h,'RAI','C')));
  for(const id of raised){
    const seat=nodes[id].actor;
    for(const [c] of cards(id,seat)){
      if(c[0]+c[2]==='76')assert.equal(response(id,c,'RAI'),100);
      if(['75','74','54','86','63','77','55','44'].includes(c[0]+c[2]))assert.equal(response(id,c,'C'),100);
    }
  }
  assert.deepEqual(rows[5],raised.map(id=>round(total(cards(id,'BB','8s8c').filter(([c])=>c[0]+c[2]==='76')),3)));
  assert.deepEqual(rows[6],raised.flatMap(id=>['call','raise'].map(k=>pct(replyEquity(id,'8s8c')[k].equity))));
});

test('754 a single combo of top pair accounts for most folds versus HJ. The diamond deuce wins eight rivers against top set',()=>{
  const slug='seven-deuce',rows=trace(slug,raised[1],'7s2s',sevenRaise);
  assert.deepEqual(rows[0],result(seven.map(parent),kickers.slice(0,2),'R1.95'));
  assert.deepEqual(rows[1],result(raised,kickers,'C'));
  assert.deepEqual(rows[1],[100,100,100,100,0,100,100,100]);
  assert.deepEqual(rows[2],rawEq(raised,kickers));
  const high=c=>'89TJQKA'.includes(c[0])&&'89TJQKA'.includes(c[2])&&c[0]!==c[2];
  const sevenPair=c=>c.includes('7')&&!c.includes('5')&&!c.includes('4')&&c[0]!==c[2];
  assert.deepEqual(rows[3],raised.flatMap(id=>[high,sevenPair].map(keep=>shareOf(id,'7s2s',keep))));
  assert.deepEqual(rows[4],runout(slug,4,[kickers.slice(0,2),['JhTh','8s8c']],[[30,4],[0,4],[34,3],[8,3]]));
  assert.deepEqual(rows[5],across(raised,kickers,(id,h)=>gain(id,h,'C')));
  assert.deepEqual(rows[6],raised.flatMap(id=>['fold','call'].map(k=>pct(replyEquity(id,'JhTh')[k].share))));
  assert.deepEqual(rows[7],across(raised,jt.slice(0,2),(id,h)=>round(total(cards(id,'BB',h).filter(([c])=>{
    if(c[0]+c[2]!=='J7')return false;
    assert.equal(response(id,c,'C'),100);
    return true;
  })),3)));
});

const jam=raised.map(id=>id+'-vs-RAI'),k8=['Kd8d','Kh8h','Ks8s'];
test('754 facing a shove exposes different K6 blockers and backdoor draws at the same all-in price',()=>{
  const slug='king-eight',e=entry(slug),l=e.lesson,{controls:c}=lessonStudy(l);
  assert.equal(e.chapter,entry('seven-six').chapter);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[jam[0],'Kd8d','Kd8d']);
  const scene=sceneAt(readerData(l).rows[0]);
  assert.deepEqual([scene.actor,scene.board,scene.pot],['LJ','7h5d4c',46.05]);
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.behind),[25.45,0]);
  const doc=articleText(e),html=readingPage(l,e).replace(/<[^>]*>/g,'');
  for(const word of [boardText('7h5d4c'),boardText('Kd8d'),'35bb','2.2bb','5.9bb','1.95bb','7.35bb','32.8bb','25.45bb']){
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&html.includes(word),word);
  }
  for(const ref of [...jam,...raised,...seven])assert.ok(c.nodeIds.includes(ref)&&doc.includes('/spot/'+ref+'/'),ref);
  const rows=l.sections.map(s=>{
    assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
    assert.ok(s.chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
    if(Array.isArray(s.chart.colors))assert.equal(s.chart.colors.length,s.chart.rows.length);
    return s.chart.rows.map(([,v])=>v);
  });
  assert.deepEqual(rows[0],result(seven,k8,'R7.35'));
  assert.deepEqual(rows[1],rawEq(jam,k8));
  assert.deepEqual(rows[2],game(slug,2,jam[0],'3d',[k8.slice(0,2),['7d6d','7s6s']],[[9,0],[11,0],[3,0],[3,0]],'RAI'));
  assert.deepEqual(rows[3],taken(jam,k8,'K6'));
  assert.deepEqual(rows[4],result(raised,['Kd6c','Kh6c'],'RAI'));
  const bb=parent(seven[1]);
  for(const h of ['Kd6c','Kh6c'])assert.equal(round(cards(bb,'BB').find(([c])=>c===h)[1],3),.884);
  assert.deepEqual(result([bb],['Kd6c','Kh6c'],'R1.95'),[53.7,48.3]);
  assert.deepEqual(result(raised,['6s5s'],'RAI'),[0,99.9]);
  assert.deepEqual(rows[5],across(jam,['65','64'],(id,k)=>round(total(other(id,'Kd8d').filter(([c])=>c[0]+c[2]===k)),3)));
  assert.deepEqual(rows[6],result(jam,k8,'C'));
  assert.deepEqual(rows[6],[26.9,100,0,0,65.6,0]);
  assert.deepEqual(result(jam,['8s8c','JhTh'],'C'),[100,0,100,0]);
  assert.deepEqual(rows[7],across(jam,k8,(id,h)=>gain(id,h,'C')));
  assert.deepEqual(rows[9],across(jam,['8s8c','JhTh'],(id,h)=>gain(id,h,'C')));
});

test('the two high-card folds and the 0.615 combos of 72s are live after a hearts JT raise',()=>{
  for(const id of raised){
    assert.deepEqual(result([id],['AsJd','Qd9d'],'F'),[100,100]);
    assert.ok(action(parent(id),'JhTh','R7.35')>0);
  }
  const topFold=raised.map(id=>{
    const bets=cards(id,'BB','JhTh').filter(([c])=>c.includes('7')&&c[0]!==c[2]&&!c.includes('5')&&!c.includes('4'));
    return round(bets.reduce((s,[c,w])=>s+w*response(id,c,'F')/100,0),4);
  });
  assert.deepEqual(topFold,[.0012,.6172]);
  assert.equal(round(cards(raised[1],'BB','JhTh').find(([c])=>c==='7s2s')[1],4),.615);
});
