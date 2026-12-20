import test from 'node:test';
import assert from 'node:assert/strict';
import {betBoundaryLessons} from './study/content/flop/bet-boundary-lessons.js';
import raw from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import priced from './study/priced-replies.json' with {type:'json'};
import {showdownRates} from './study/runout.js';
import {lessonEquity} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';

const ace=['c50-BTN-Ah6d4h-X-vs-R1p2','c50-BTN-Ah6d4h-X-vs-R2'];
const jack=['c20-BTN-Jh9d7c-X-vs-R1p8','c20-BTN-Jh9d7c-X-vs-R3'];
const lesson=name=>{
  const item=betBoundaryLessons.find(l=>l.id==='boundary-'+name);
  assert.ok(item,'Missing boundary lesson '+name);
  return item;
};
const chart=(name,i)=>lesson(name).sections[i].chart.rows;
const values=(name,i)=>chart(name,i).map(([,v])=>v);
const keep=(held,c)=>!held.match(/../g).some(card=>c.includes(card));
const rows=(id,pos)=>JSON.parse(deals[id].players[pos].rows);
const mass=rs=>rs.reduce((s,[,w])=>s+w,0);
const round=(n,d=2)=>+n.toFixed(d);
const pct=(n,d=1)=>round(n*100,d);

// Compute directly from individual deals, without the lesson's class helpers.
function fraction(ids,bb,predicate){
  return ids.map(id=>{
    const legal=rows(id,'BTN').filter(([c])=>keep(bb,c));
    return pct(mass(legal.filter(([c])=>predicate(c[0],c[2])))/mass(legal));
  });
}

function strategy(id,hero){
  const {actions,rows:records}=raw[id];
  const r=JSON.parse(records).filter(([c])=>keep(hero,c));
  // For these prices every BB hand is present in the actor export.
  assert.equal(r.length,rows(id,'BB').filter(([c])=>keep(hero,c)).length);
  return r.map(([combo,w,,...rest])=>({
    combo,w,fold:rest[0]/1e5,call:rest[1]/1e5,jam:rest[actions.indexOf('RAI')]/1e5,
    raise:rest.slice(2,actions.length).reduce((s,x)=>s+x,0)/1e5,
  }));
}

function foldGrowth(ids,hero){
  const total=new Map();
  for(const [i,id] of ids.entries())for(const {combo:c,w,fold} of strategy(id,hero)){
    const key=c[0]+c[2]+(c[0]===c[2]?'':c[1]===c[3]?'s':'o');
    total.set(key,(total.get(key)||0)+(i?1:-1)*w*fold);
  }
  return Array.from(total).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,round(v)]);
}

test('the two price links for each BTN hand lead to populated replies after the same BB check',()=>{
  for(const [name,ids,selected,combo,hand] of [
    ['tens',ace,ace[0],'ThTd','TT'],['queen-ten',jack,jack[1],'QsTs','QTs'],
  ]){
    const l=lesson(name),from=priced[selected].parent;
    assert.deepEqual(l.replyStudy,{id:selected,combo});
    assert.deepEqual(l.nodeIds,[from,selected,...ids.filter(k=>k!==selected)]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    const [id,key,,,side,c,price]=lessonEquity(l);
    assert.deepEqual([id,key,side,c],[from,hand,'0',combo]);
    const menu=replySizes(id,'BTN',combo,price);
    assert.equal(menu.current.id,selected);
    for(const child of ids)assert.equal(menu.options.find(o=>o.id===child).reason,'');
    const [a,b]=ids.map(k=>rows(k,'BB').map(([c,w])=>[c,w]).sort());
    assert.deepEqual(a,b);
  }
});

test('TT loses the six K9o calls without a heart but keeps every KJo',()=>{
  const growth=foldGrowth(ace,'ThTd').slice(0,4);
  assert.deepEqual(growth,[['K9o',5.85],['98o',3.01],['J5o',2.74],['Q5o',2.63]]);
  const bb=strategy(ace[1],'ThTd');
  const k9=bb.filter(r=>/^K.9/.test(r.combo)&&r.combo[1]!==r.combo[3]);
  assert.equal(k9.length,12);
  for(const r of k9)assert.equal(r.call,r.combo.includes('h')?1:0);
  for(const id of ace){
    const kj=strategy(id,'ThTd').filter(r=>/^K.J/.test(r.combo)&&r.combo[1]!==r.combo[3]);
    assert.equal(kj.length,12);
    for(const r of kj)assert.equal(r.call,1);
  }
  assert.deepEqual(chart('tens',0),growth);
});

test('a higher showdown share against the larger bet can still lose money to call',()=>{
  const dominating=fraction(ace,'Ks9d',(a,b)=>a==='K'&&'QJT'.includes(b));
  const behind=fraction(ace,'Ks9d',(a,b)=>a!==b&&!'A64'.includes(a)&&!'A64'.includes(b)
    &&(a!=='K'||'87532'.includes(b)));
  assert.deepEqual([...dominating,...behind],[8.8,4.6,46.2,50.8]);
  const q=ace.map(id=>rows(id,'BB').find(([c])=>c==='Ks9d')[2]);
  assert.deepEqual(q.map(v=>pct(v)),[38.6,40.8]);
  const hearts=h=>ace.map(id=>round(mass(rows(id,'BTN').filter(([c])=>keep(h,c)&&c[1]==='h'&&c[3]==='h'))));
  assert.deepEqual([hearts('Ks9d')[1],hearts('Kh9d')[1]],[17.73,14.16]);
  assert.deepEqual(values('tens',1),[...dominating,...behind]);
  assert.deepEqual(values('tens',2),[.06,-.088,.8,.601]);
});

test('the two-pair raises persist while 75o more often calls, and a fold is worth more to QJ',()=>{
  assert.deepEqual(Array.from(showdownRates('Ah6d4h','Ks9d',['ThTd','QsJd']),v=>pct(v)),[11.8,75]);
  const raises=['75','64'].flatMap(k=>ace.map(id=>round(strategy(id,'ThTd')
    .filter(({combo:c})=>c[0]+c[2]===k&&c[1]!==c[3]).reduce((s,r)=>s+r.w*r.raise,0))));
  const deny=['ThTd','QsJd'].flatMap(h=>ace.map(id=>{
    const rows=strategy(id,h);
    const q=showdownRates(raw[id].board,h,rows.map(r=>r.combo));
    const d=rows.reduce((s,r,i)=>s+r.w*r.fold*(1-q[i]),0);
    return pct(d/rows.reduce((s,r)=>s+r.w,0));
  }));
  assert.deepEqual(raises,[7.57,5.93,6.97,6.97]);
  assert.deepEqual(deny,[3.5,4.4,8.3,11.5]);
  assert.deepEqual(values('tens',3),raises);
  assert.deepEqual(values('tens',4),deny);
});

test('J97 shifts K8o and 76o from continuing to folding, despite less T8 in the larger bet',()=>{
  assert.deepEqual(Array.from(showdownRates('Jh9d7c','QsTs',['Ks8h','7s6d']),v=>pct(1-v)),[64.5,49.1]);
  assert.deepEqual(foldGrowth(jack,'QsTs').slice(0,3),[['K8o',11.66],['76o',8.73],['75o',5.46]]);
  const straight=fraction(jack,'7s6d',(a,b)=>a+b==='T8');
  const jacks=fraction(jack,'7s6d',(a,b)=>[a,b].includes('J'));
  assert.deepEqual([...straight,...jacks],[3.8,.3,21,28.1]);
  assert.deepEqual(values('queen-ten',0),[.022,-.07,.471,-.013]);
  assert.deepEqual(values('queen-ten',1),[...straight,...jacks]);
  assert.deepEqual(values('queen-ten',2),[95.8,0,100,100]);
});

test('the ten in QT removes three of the twelve straights from the BB call range',()=>{
  const straights=rows(jack[1],'BB').filter(([c])=>c[0]==='T'&&c[2]==='8');
  assert.equal(mass(straights),12);
  assert.ok(straights.every(([c])=>c[1]!==c[3]));
  const live=strategy(jack[1],'QsTs').filter(r=>/^T.8/.test(r.combo));
  assert.equal(live.length,9);
  assert.ok(live.every(r=>r.call===1));
});

test('fewer raises but more shoves, and a backdoor flush draw moves QT across the all-in price',()=>{
  const shares=[],callPrice=15/41.5;
  for(const j of jack){
    const vs=strategy(j,'QsTs'),w=vs.reduce((s,r)=>s+r.w,0);
    for(const k of ['raise','jam'])shares.push(pct(vs.reduce((s,r)=>s+r.w*r[k],0)/w,2));
  }
  const equity=(h,also='')=>{
    const vs=strategy(jack[1],h).filter(r=>r.jam&&(!also||keep(also,r.combo)));
    const q=showdownRates('Jh9d7c',h,vs.map(r=>r.combo));
    const weight=vs.reduce((s,r)=>s+r.w*r.jam,0);
    return pct(vs.reduce((s,r,i)=>s+r.w*r.jam*q[i],0)/weight,2);
  };
  const actual=[equity('QsTs'),equity('QhTh')];
  assert.deepEqual(shares,[15.66,.86,11.34,2.55]);
  assert.deepEqual(actual,[36.03,38.56]);
  assert.deepEqual([equity('QsTs','QhTh'),equity('QhTh','QsTs')],[36.78,39.52]);
  assert.deepEqual(values('queen-ten',3),shares);
  assert.deepEqual(values('queen-ten',4),[pct(callPrice,2),...actual]);
});
