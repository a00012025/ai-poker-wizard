import test from 'node:test';
import assert from 'node:assert/strict';
import priced from './study/priced-replies.json' with {type:'json'};
import choices from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import outcomes from './study/reply-equity.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';
import {drawResponseLessons} from './study/content/flop/draw-response-lessons.js';

const ace='c30-BTN-Ah6d4h-X-vs-R3p15',big='c30-BTN-Ah6d4h-X-vs-R4p75';
const connected='c30-BTN-Jh9d7c-X-vs-R1p9',hearts='c30-BTN-Jd5h3h-X-vs-R1p15';
const article=key=>drawResponseLessons.find(l=>l.id==='draw-'+key);
const values=key=>article(key).sections.map(s=>s.chart.rows.map(([,value])=>value));
const rows=id=>JSON.parse(choices[id].rows);
const raw=(id,c)=>rows(id).find(row=>row[0]===c);
const legal=(combo,held)=>!held.match(/../g).some(card=>combo.includes(card));
const bets=(id,held)=>JSON.parse(deals[id].players.BTN.rows).filter(([c])=>legal(c,held));
const total=rows=>rows.reduce((s,[,w])=>s+w,0);
const rounded=(x,n=2)=>+x.toFixed(n);

test('the on-page hand starts with BTN and the equity tool opens the exact BB price, including non-default sizes',()=>{
  for(const [name,id,combo,focus] of [['aces',big,'AdKd','AKs'],['jack',connected,'AsJc','AJo'],['heart',hearts,'8s6s','86s']]){
    const l=article(name);
    assert.deepEqual(l.replyStudy,{id,combo});
    const [parent,hand,,,side,c,price]=lessonEquity(l);
    assert.deepEqual([l.nodeIds[0],parent,hand,side,c],[priced[id].parent,priced[id].parent,focus,'0',combo]);
    const menu=replySizes(parent,'BTN',c,price);
    assert.equal(menu.current.id,id);
    assert.equal(menu.current.reason,'');
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.ok(l.nodeIds.includes(id));
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('A64 filters the bet range by BB’s two actual cards before counting stronger hands and lone aces',()=>{
  const [response,better,raises,calls]=values('aces');
  assert.deepEqual(response,[42.79,4.81,39.58,.31]);
  const ranges=[ace,big].map(id=>bets(id,'6c4s'));
  const fraction=fn=>ranges.map(range=>rounded(100*total(range.filter(([c])=>fn(c[0],c[2])))/total(range)));
  // A set or top two / top and bottom beats bottom two. 64 itself ties.
  const stronger=fraction((x,y)=>[x,y].every(r=>'A64'.includes(r))&&(x===y||[x,y].includes('A')));
  const oneAce=fraction((x,y)=>[x,y].includes('A')&&[x,y].some(r=>!'A64'.includes(r)));
  assert.deepEqual(better,[...stronger,...oneAce]);
  assert.deepEqual(better,[4.16,.12,21.28,31.26]);
  assert.deepEqual(raises,[63.5,.1,100,24.3]);
  assert.deepEqual(calls,[.038,-.49,.535,.029]);
  const btn=raw(priced[big].parent,'AdKd');
  const ev=btn.slice(3+choices[priced[big].parent].actions.length);
  assert.ok(Math.abs(ev[3]-ev[4])<100);
  const prose=article('aces').sections[0].paragraphs.join('');
  const price=priced[big].pot-priced[ace].pot;
  assert.equal(+prose.match(/下注額多\s*([\d.]+)bb/)?.[1],rounded(price));
  assert.equal(+prose.match(/EV 相差\s*([\d.]+)bb/)?.[1],Math.abs(ev[3]-ev[4])/1e5);
  assert.deepEqual([ace,big].map(id=>{
    const source=outcomes[id],i=source.combos.match(/..../g).indexOf('AdKd');
    return source.rows[i][1];
  }),[75566,72622]);
  assert.deepEqual([ace,big].map(id=>raw(id,'6c4s')[2]),[795,815]);
  assert.deepEqual([ace,big].map(id=>{
    const row=raw(id,'6c4s').slice(3+choices[id].actions.length);
    return rounded((row[1]-row[2])/1e5,3);
  }),[.006,.124]);
});

test('J97 counts blockers and each check-raise size separately before comparing AJ against either range',()=>{
  const [sizes,hands,composition,bluffs]=values('jack');
  assert.deepEqual(sizes,[4.72,13.86,4.18,11.02]);
  assert.deepEqual(hands,[37.8,90.8,98,17.5]);
  const available=rows(connected).filter(([c])=>legal(c,'AsJc'));
  assert.equal(available.length,JSON.parse(deals[connected].players.BB.rows).filter(([c])=>legal(c,'AsJc')).length);
  const shares=keys=>['R5.05','R7.1'].map(code=>{
    const i=3+choices[connected].actions.indexOf(code);
    const mass=available.map(row=>[row[0][0]+row[0][2],row[1]*row[i]]);
    return rounded(100*total(mass.filter(([k])=>keys.includes(k)))/total(mass));
  });
  assert.deepEqual(composition,[...shares(['T8']),...shares(['JT','J8'])]);
  assert.deepEqual(composition,[13.58,4.48,5.82,17.33]);
  assert.deepEqual(['QcJs','Js8c','JsTc'].map(c=>rounded(total(bets(connected,c)
    .filter(([x])=>x[0]==='T'&&x[2]==='8')))),[5.56,4.21,4.11]);
  assert.deepEqual(bluffs,[.225,-.214,.621,.145]);
  const q=outcomes[connected];
  assert.deepEqual(q.rows[q.combos.match(/..../g).indexOf('AsJc')].slice(1,4),[71332,60679,65138]);
});

test('J53 separates the check-raise mix from the legal number of heart draws and the equity given up by folds',()=>{
  const [jacks,frequency,blocked,equity]=values('heart');
  assert.deepEqual(jacks,[87.6,4.3,90.1,72]);
  assert.deepEqual(frequency,[48.9,87.8,9.1,100]);
  assert.deepEqual(blocked,['6c4s','6h4s','6h4h','6d4d'].map(c=>
    rounded(total(bets(hearts,c).filter(([x])=>x[1]==='h'&&x[3]==='h')))));
  assert.deepEqual(blocked,[18.4,14.95,13.2,18.4]);
  assert.deepEqual(equity,[75.1,23.5,45.7,51]);
  const source=outcomes[hearts];
  assert.deepEqual(equity,['8s6s','8h6h'].flatMap(c=>{
    const [fold,call]=source.rows[source.combos.match(/..../g).indexOf(c)];
    return [rounded(100-fold/1000,1),rounded(call/1000,1)];
  }));
  assert.deepEqual(['c20-BTN-Jd5h3h-X-vs-R1p1',hearts,'c50-BTN-Jd5h3h-X-vs-R2'].map(id=>
    raw(id,'6h4h')[4]/1000),[99.8,90.9,34.4]);
});
