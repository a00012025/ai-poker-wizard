import test from 'node:test';
import assert from 'node:assert/strict';
import {leadResponseLessons} from './study/content/flop/lead-response-lessons.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {showdownRates} from './study/runout.js';
import {handClass} from './study/hand-classes.js';
import {equityPath,lessonEquity} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';

const first='c20-BTN-7d6c5c',jam=first+'-vs-RAI';
const leads=[first+'-vs-R1p8','c30-BTN-7d6c5c-vs-R1p9','c50-BTN-7d6c5c-vs-R2'];
const [small,big]=['c30-BTN-7d6c5c-XB','c30-BTN-7d6c5c-X-vs-R3p15'];
const lesson=name=>{
  const item=leadResponseLessons.find(l=>l.id==='lead-'+name);
  assert.ok(item,'Missing lesson '+name);
  return item;
};
const charts=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const pct=x=>+(100*x).toFixed(1);
const bb=x=>+x.toFixed(3);
const legal=hero=>combo=>!combo.includes(hero.slice(0,2))&&!combo.includes(hero.slice(2));

// Rebuild the responder weights from the physical source rows. Include the
// 0.002 combo of 7c4c and do not condition the chart of all hands on Qc8c.
function strategy(id){
  const {actions,rows}=decisions[id];
  const raw=JSON.parse(rows).map(([combo,w,,...v])=>
    [combo,w,...v.slice(0,actions.length).map(x=>x/100000)]);
  return raw.concat(thin[id].rows).map(([combo,w,...freq])=>({
    combo,w,freq:Object.fromEntries(actions.map((a,i)=>[a,freq[i]])),
  }));
}

// Enumerate, without the published reply-equity table. The condition may
// single out only one action or exclude part of the villain range.
function matchup(id,hero){
  const rows=strategy(id).filter(r=>legal(hero)(r.combo));
  const rates=showdownRates('7d6c5c',hero,rows.map(r=>r.combo));
  return weight=>{
    const m=rows.map(r=>r.w*weight(r));
    return {mass:sum(m),q:sum(m.map((v,i)=>v*rates[i]))/sum(m)};
  };
}

test('equity links open the actual bettor, pocket cards and price at this decision',()=>{
  for(const [name,id,hero,side] of [
    ['straight',leads[0],'4h3s','1'],['jam',jam,'5d3h','1'],['price',big,'Qc8c','0'],
  ]){
    const l=lesson(name),parent=nodes[id].parent;
    assert.deepEqual(l.replyStudy,{id,combo:hero});
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[hero]);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[parent,parent,handClass(hero)]);
    assert.ok(l.nodeIds.includes(id));
    for(const key of l.nodeIds)assert.equal(nodes[key].board,'7d6c5c');
    const args=lessonEquity(l);
    assert.ok(equityPath(...args));
    assert.deepEqual(args.slice(4,6),[side,hero]);
    const price=replySizes(parent,nodes[parent].actor,hero,args[6]);
    assert.equal(price.current.id,id);
    assert.equal(price.current.reason,'');
  }
});

test('the lowest straight can prefer the raising range until 98o appears in it',()=>{
  const raise=({freq})=>sum(Object.entries(freq).filter(([k])=>k.startsWith('R')).map(([,v])=>v));
  const both=[],str=[],without=[];
  for(const id of leads){
    const r=matchup(id,'4h3s'),call=r(x=>x.freq.C),all=r(raise);
    const nuts=r(x=>/^98/.test(handClass(x.combo))?raise(x):0);
    const rest=r(x=>/^98/.test(handClass(x.combo))?0:raise(x));
    both.push(pct(call.q),pct(all.q));
    str.push(+nuts.mass.toFixed(2));
    if(nuts.mass){
      assert.ok(Math.abs(nuts.q-9/1980)<1e-10);
      without.push(pct(all.q),pct(rest.q));
    }
  }
  assert.deepEqual(both,[81.6,83,81.2,72.7,82.3,73.2]);
  assert.deepEqual(str,[0,8.55,12.72]);
  assert.deepEqual(without,[72.7,79.2,73.2,79.2]);
  assert.deepEqual(charts('straight'),[[0,.15,6,6,5.02],both.slice(0,4),str,without]);
});

test('99 blocks the highest straight but leaves both lower straights intact',()=>{
  const lead=JSON.parse(deals[leads[0]].players.BB.rows);
  const count=(rank,keep)=>sum(lead.filter(([c])=>handClass(c).startsWith(rank)&&keep(c)).map(([,w])=>w));
  const start=()=>true,blocked=legal('9s9h');
  assert.deepEqual([start,blocked].map(keep=>+count('98',keep).toFixed(2)),[5.86,2.85]);
  for(const rank of ['84','43']){
    assert.ok(count(rank,start)>0);
    assert.equal(count(rank,start),count(rank,blocked));
  }
});

test('the jam contains one pair or a draw and 53o profits mainly when BTN gives up',()=>{
  const hands=JSON.parse(deals[jam].players.BB.rows);
  const pair=['7','6','5'];
  for(const [c] of hands){
    const [a,b]=handClass(c);
    assert.notEqual(a,b);
    assert.ok(!(pair.includes(a)&&pair.includes(b)));
    assert.ok(!['98','84','43'].includes(a+b));
    assert.ok(c[1]!=='c'||c[3]!=='c');
    assert.match(a+b,/[7658493]/);
  }
  const r=matchup(jam,'5d3h'),fold=r(x=>x.freq.F),call=r(x=>x.freq.C);
  const f=fold.mass/(fold.mass+call.mass);
  assert.equal(pct(f*(1-fold.q)),20.8);
  assert.equal(bb(f*5.5+(1-f)*(41.5*call.q-18)),2.155);
  assert.deepEqual(charts('jam').slice(0,2),[
    [51.39,9.71,23.99,32.13,14.55],[pct(r(()=>1).q),pct(fold.q),pct(call.q)],
  ]);
});

test('even against identical BB combinations a backdoor club draw changes the K9 threshold',()=>{
  const heroes=['Ks9h','Ks9c'];
  const both=JSON.parse(deals[jam].players.BB.rows).filter(([c])=>heroes.every(h=>legal(h)(c)));
  const total=sum(both.map(([,w])=>w));
  const results=heroes.map(h=>{
    const q=showdownRates('7d6c5c',h,both.map(([c])=>c));
    const eq=sum(both.map(([,w],i)=>w*q[i]))/total;
    return +(100*eq).toFixed(2);
  });
  assert.deepEqual(results,[40.82,43.83]);
});

test('adding one reachable 98o to the shove flips just one of two K9o calls',()=>{
  const bbRange=JSON.parse(deals[jam].players.BB.rows);
  const result=[];
  for(const hero of ['Ks9c','Kc9s']){
    const input=bbRange.filter(([c])=>legal(hero)(c));
    const rates=showdownRates('7d6c5c',hero,[...input.map(([c])=>c),'9d8h']);
    const mass=sum(input.map(([,w])=>w)),points=sum(input.map(([,w],i)=>w*rates[i]));
    result.push(bb(41.5*points/mass-18),bb(41.5*(points+rates.at(-1))/(mass+1)-18));
  }
  assert.deepEqual(result,[.015,-.1,.182,.068]);
  assert.deepEqual(charts('jam').slice(2),[[43.37,40.39,43.41,43.81],result]);
});

test('the largest changes in folds and shoves use the same check range at both prices',()=>{
  const changes=new Map();
  const reach=id=>JSON.parse(deals[id].players.BB.rows).map(([c,w])=>[c,w]).sort();
  assert.deepEqual(reach(small),reach(big));
  for(const [i,id] of [small,big].entries())for(const {combo,w,freq} of strategy(id)){
    const key=handClass(combo),row=changes.get(key)??{key,fold:0,jam:0};
    row.fold+=(i?1:-1)*w*freq.F;
    row.jam+=(i?1:-1)*w*freq.RAI;
    changes.set(key,row);
  }
  const rank=by=>Array.from(changes.values()).sort((a,b)=>b[by]-a[by]);
  const top=rank('fold').slice(0,5);
  assert.deepEqual(top.map(r=>r.key),['Q9o','Q5o','J9o','K5o','J5o']);
  assert.equal(rank('jam')[0].key,'43o');
  assert.equal(bb(rank('jam')[0].jam),5.344);
  assert.deepEqual(lesson('price').sections[0].chart.rows,top.map(r=>[r.key,+r.fold.toFixed(2)]));
  assert.deepEqual(charts('price').slice(1,3),[[.045,-.216,.406,.022],[23.5,84.6,0,40.1]]);
});

test('Qd9c removes some club draws but leaves more 98 combinations than Qd9h',()=>{
  const bets=JSON.parse(deals[big].players.BTN.rows);
  const mass=(hero,keep)=>+sum(bets.filter(([c])=>legal(hero)(c)&&keep(c)).map(([,w])=>w)).toFixed(2);
  const clubs=c=>c[1]==='c'&&c[3]==='c';
  assert.deepEqual(['Qd9h','Qd9c'].map(h=>[mass(h,clubs),mass(h,c=>handClass(c).startsWith('98'))]),
    [[12.18,5.07],[9.15,6.09]]);
  assert.equal(+(mass('4h3s',clubs)-mass('4c3s',clubs)).toFixed(2),1.83);
});

test('higher price denies more equity but the clubs still matter against shoves',()=>{
  const q=[],deny=[];
  for(const id of [small,big]){
    const r=matchup(id,'Qc8c'),fold=r(x=>x.freq.F);
    q.push(pct(r(x=>x.freq.C).q),pct(r(x=>x.freq.RAI).q));
    deny.push(pct(fold.mass/r(()=>1).mass*(1-fold.q)));
  }
  assert.deepEqual(deny,[7,10.7]);
  assert.deepEqual(q,[65,57.2,63.7,56.1]);
  assert.equal(pct(matchup(big,'Qh8h')(x=>x.freq.RAI).q),34.1);
  assert.deepEqual(charts('price').at(-1),q);
});
