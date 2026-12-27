import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText,replay} from './study/notation.js';
import {riverData} from './study/river-study.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const board='7d6c5c',first='iso-'+board,bet=first+'-X',raise=bet+'-vs-R8',price=raise+'-vs-RAI';
const read=slug=>{
  const lesson=articleById.get('blind-connected-'+slug)?.lesson;
  assert.ok(lesson,slug);
  return lesson;
};
const round=(x,d=2)=>+x.toFixed(d),pct=x=>round(x*100);
const values=l=>l.sections.map(s=>s.chart.rows.map(([,n])=>n));
const legal=(c,h)=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2));
const raw=id=>JSON.parse(suits[id].rows);
const sb=JSON.parse(deals[price].players.SB.rows);
const bb=raw(price).map(([c,w,,f,a])=>[c,w,f/1e5,a/1e5]).concat(thin[price].rows);
const weight=rows=>rows.reduce((s,[,w])=>s+w,0);
const response=c=>bb.find(([card])=>card===c);
const parent=(id,c,code)=>{
  const row=raw(id).find(([card])=>card===c);
  const i=suits[id].actions.indexOf(code);
  assert.ok(row&&i>=0,id+' '+c);
  return [row[1],row[3+i]/1e5];
};
function fixed(h,rows){
  const rates=showdownRates(board,h,rows.map(([c])=>c));
  const eq=rows.reduce((s,[,w],i)=>s+w*rates[i],0)/weight(rows);
  return {eq:pct(eq),net:round(61*eq-18.5,3)};
}
const against=(h,keep=()=>true)=>fixed(h,sb.filter(([c])=>legal(c,h)&&keep(c)));
const nine=['9c3d','Kd9c','Kc9d'];
const fours=['Jc4d','Jc4s','Js4c','Qc4h','Qh4c'];

test('BB has already bet 8bb and faces the 26.5bb shove, not another full 26.5bb to call',()=>{
  const n=nodes[price];
  assert.deepEqual([n.parent,n.line[1],n.pot,replay(n).next],[raise,'X-R8-RAI',42.5,'BB']);
  assert.deepEqual(suits[price].actions,['F','C']);
  assert.equal(pct((n.pot-nodes[raise].pot-8)/61),30.33);
  for(const [slug,h,opponent] of [['nine-three','9c3d','Q8o'],['club-four','Jc4d','T8s']]){
    const l=read(slug),{controls}=lessonStudy(l);
    assert.equal(controls.holding,h);
    assert.equal(controls.spectrum[5],h);
    assert.equal(controls.nodeIds[0],price);
    for(const id of [first,bet,raise])assert.ok(controls.nodeIds.includes(id));
    assert.equal(controls.examples[controls.nodeIds.indexOf(raise)],opponent);
    for(const word of [boardText(h),boardText(board),'3.5bb','8bb','26.5bb','18.5bb'])
      assert.ok(l.intro.includes(word),word);
  }
});

test('the flop bet determines which kickers reach the shove and even a double gutshot can fold',()=>{
  const l=read('nine-three'),rows=values(l);
  for(const h of [...nine,...fours]){
    const [w,f]=parent(bet,h,'R8');
    assert.ok(f>0);
    assert.equal(round(response(h)[1],6),round(w*f,6));
  }
  assert.deepEqual(rows[0],nine.map(h=>pct(parent(bet,h,'R8')[1])));
  assert.deepEqual(rows[0],[2.1,5.3,52.3]);
  assert.deepEqual(nine.map(h=>response(h).slice(2)),[[1,0],[0,1],[0,1]]);
  assert.deepEqual(rows[4],nine.map(h=>against(h).net));
  assert.deepEqual(rows[4],[-3.323,1.822,3.458]);
});

function replayRivers(l,i,t,heroes,villains,results){
  const spec=l.sections[i].riverStudy;
  const {games,hands,seats,board:table}=riverData(spec);
  assert.deepEqual([table,seats,hands],[board+t,['BB','SB'],[heroes,villains]]);
  const outcomes=heroes.flatMap(h=>villains.map(v=>{
    assert.ok(parent(raise,v,'RAI')[1]>0&&response(h)?.[1]>0);
    const cards=riverOutcomes(table,h,v);
    return [1,0,-1].map(r=>cards.filter(o=>o.result===r).length);
  }));
  assert.deepEqual(outcomes,results);
  assert.deepEqual(values(l)[i],outcomes.map(([w,s])=>pct((w+s/2)/44)));
  return games.flat();
}

test('a four does not beat an eight, a shared three chops against two pair, and a blank leaves K high ahead of Q8',()=>{
  const l=read('nine-three'),pair=nine.slice(0,2);
  const games=replayRivers(l,1,'4h',pair,['Qh8c','7s6s'],[[3,0,41],[37,3,4],[3,0,41],[4,4,36]]);
  assert.deepEqual(games.map(g=>g.find(([r])=>r==='3s')[1]),[-1,0,-1,0]);
  replayRivers(l,2,'2h',pair,['Qh8c','As8h'],[[6,0,38],[6,0,38],[34,0,10],[6,0,38]]);
  const eight=riverOutcomes(board+'8s','9c3d','Qh8c');
  assert.equal(eight.filter(o=>o.result===1).length,41);
  assert.deepEqual(eight.filter(o=>!o.result).map(o=>o.card).sort(),['9d','9h','9s']);
});

test('removing only some unpaired eights changes K diamond but leaves K club above the break-even price',()=>{
  const l=read('nine-three'),rows=values(l);
  const target=c=>'KQJT'.includes(c[0])&&c[2]==='8';
  assert.deepEqual(rows[3],nine.slice(0,2).flatMap(h=>[against(h,target).eq,against(h,c=>!target(c)).eq]));
  assert.deepEqual(rows[3],[20.68,26.39,56.75,25.6]);
  const adjusted=nine.map(h=>fixed(h,sb.filter(([c])=>legal(c,h)).map(([c,w])=>[c,target(c)?w/2:w])).net);
  assert.deepEqual(adjusted,[-2.933,-.198,1.435]);
  assert.deepEqual(rows[5],adjusted);
});

test('tracking even the two rare jack-four suits separates a call from a fold hidden by the hand table',()=>{
  const l=read('club-four'),rows=values(l);
  const all=bb.filter(([h])=>h[0]==='J'&&h[2]==='4');
  assert.deepEqual(all.map(([h,,f,c])=>[h,f,c]),[
    ['Jc4d',0,1],['Jc4h',0,1],['Jc4s',0,1],['Jh4c',1,0],['Js4c',1,0],
  ]);
  assert.deepEqual(rows[0],fours.slice(0,3).map(h=>pct(parent(bet,h,'R8')[1])));
  assert.deepEqual(rows[0],[10.8,.2,.1]);
  assert.deepEqual(rows[4],fours.map(h=>against(h).net));
  assert.deepEqual(rows[4],[.712,.692,-.296,1.683,.393]);
  const jEight=riverOutcomes(board+'Jd','Js4c','Jc8c').find(r=>r.card==='2h');
  const qEight=riverOutcomes(board+'Qs','Qh4c','Jc8c').find(r=>r.card==='2h');
  assert.deepEqual([jEight.result,qEight.result],[-1,1]);
  for(const code of ['Jd','Qs'])assert.ok(l.sections[4].paragraphs.join(' ').includes(boardText(code)));
  const available=all.map(([h,w,f,c])=>[h,w*weight(sb.filter(([card])=>legal(card,h))),f,c]);
  assert.deepEqual(rows[5],[all,available].flatMap(set=>[3,2].map(i=>pct(weight(set.filter(r=>r[i]))/weight(set)))));
  assert.deepEqual(rows[5],[98.25,1.75,98.2,1.8]);
  assert.deepEqual(l.sections[5].chart.colors,['call','fold','call','fold']);
});

test('after the deuce of clubs, the club four has one straight flush river even against Q8 of clubs',()=>{
  const games=replayRivers(read('club-four'),1,'2c',['Jc4d','Js4c'],['Tc8c','Qc8c'],[[7,0,37],[0,0,44],[1,0,43],[1,0,43]]);
  assert.deepEqual(games.map(g=>g.find(([c])=>c==='3c').slice(1,3)),[[1,5],[-1,5],[1,8],[1,8]]);
});

test('control the available shoves before attributing the difference to the blocked club draws',()=>{
  const rows=values(read('club-four')),pair=fours.slice(1,3);
  const same=sb.filter(([c])=>pair.every(h=>legal(c,h)));
  assert.equal(round(weight(same),3),30.472);
  assert.deepEqual(rows[2],pair.flatMap(h=>[fixed(h,same).eq,against(h).eq]));
  assert.deepEqual(rows[2],[32.14,31.46,30.72,29.84]);
  const unblocked=['Jc7c','Jc8c','Jc9c'];
  assert.equal(round(weight(sb.filter(([c])=>unblocked.includes(c))),3),2.107);
  assert.deepEqual(rows[3],[against('Js4c',c=>unblocked.includes(c)).eq,against('Js4c',c=>!unblocked.includes(c)).eq]);
  assert.deepEqual(rows[3],[18.95,30.58]);
});

test('small blind can count the extra calls, including every eight, and distinguish shoving EV from called equity',()=>{
  for(const [slug,h] of [['short-end','4s3s'],['top-end','As8h']]){
    const l=read(slug);
    assert.deepEqual(l.replyStudy,{id:price,combo:h});
    assert.ok(l.nodeIds.includes(price));
    const reachable=bb.filter(([card])=>legal(card,h));
    const calls=reachable.filter(([,,,c])=>c);
    assert.ok(reachable.filter(([c])=>c.includes('8')).every(([, , ,call])=>call===1));
    const f=1-weight(calls)/weight(reachable);
    const expected=fixed(h,calls).eq;
    const chart=values(l).at(-1);
    assert.equal(chart[0],pct(f));
    assert.ok(Math.abs(chart[1]-expected)<.011);
    const jamEV=16*f+(1-f)*(61*chart[1]/100-26.5);
    const result=raw(raise).find(([card])=>card===h).at(-1)/1e5;
    assert.ok(Math.abs(jamEV-result)<.004);
  }
});
