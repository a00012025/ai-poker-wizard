import test from 'node:test';
import assert from 'node:assert/strict';
import {approachOpen} from './study/content/icm/approach-open.js';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';

const route=['f7979','i25','t10237','t11594','i15'];
const left=[250,180,160,152];
const table=remaining=>pressure.find(t=>t.field===1000&&t.track==='equal'&&t.remaining===remaining);
const lesson=key=>approachOpen.find(l=>l.id==='approach-open-'+key);
const values=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,x])=>x));
const round=x=>+x.toFixed(2);
const opening=(seat,h)=>route.map(p=>{
  const n=nodes[p+'-'+seat],i=n.actions.findIndex(a=>!a.jam&&a.code.startsWith('R'));
  return round(100*(h?n.hands[h].freq[i]:n.actions[i].freq));
});
const evDiff=(id,hands)=>hands.map(h=>{
  const n=nodes[id],v=n.hands[h].ev;
  return +(v[n.actions.findIndex(a=>a.code==='R2')]-v[n.actions.findIndex(a=>a.code==='F')]).toFixed(5);
});

test('the three openers compare unraised 30bb pots and the exact BB response after all intervening folds',()=>{
  assert.equal(approachOpen.length,3);
  for(const [key,seat,h,raises] of [
    ['ace','UTG','A9o',[7.5,7.5,7,10,7]],
    ['connectors','HJ','87s',[7.5,7.5,8,10,10]],
    ['button','BTN','22',[7.5,7.5,8,8,10]],
  ]){
    const l=lesson(key),{hero,villain,remaining,track}=l.pressurePreset;
    assert.equal(track,'equal');
    assert.equal(villain,7);
    assert.equal(l.focus,h);
    assert.equal(nodes[l.nodeIds[0]].stage,table(remaining).stage);
    assert.equal(nodes[l.nodeIds[0]].actor,seat);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,Array(8).fill(30),id);
    for(const [i,p] of route.entries()){
      const open=p+'-'+seat,bb=i?p+'-BB-'+seat:'ap-7979-'+seat+'-BB-R2',a=nodes[open],b=nodes[bb];
      assert.ok(l.nodeIds.includes(open)&&l.nodeIds.includes(bb));
      assert.equal(a.positions[hero],seat);
      assert.equal(a.line[0],Array(hero).fill('F').join('-'));
      assert.equal(a.pot,2.5);
      assert.equal(a.stage,i?table(left[i-1]).stage:'');
      assert.ok(a.hands[h].reach>0);
      assert.equal(b.actor,'BB');
      assert.equal(b.gametype,a.gametype);
      assert.equal(b.line[0],Array.from({length:7},(_,j)=>j===hero?'R2':'F').join('-'));
      assert.equal(b.actions.find(v=>!v.jam&&v.code.startsWith('R')).code,'R'+raises[i]);
    }
    const secondary=nodes['c30-'+seat];
    assert.ok(l.nodeIds.includes('c30-'+seat));
    assert.equal(secondary.actions[1].code,'R2.1');
    assert.equal(secondary.hands[h].freq[1],seat==='HJ'?1:0);
    const matched='f7979-'+seat;
    assert.ok(l.nodeIds.includes(matched));
    assert.equal(nodes[matched].mode,'ChipEV');
    assert.equal(nodes[matched].actions[1].code,'R2');
    assert.equal(nodes[matched].line[0],Array(hero).fill('F').join('-'));
    assert.equal(round(100*nodes[matched].hands[h].freq[1]),{UTG:0,HJ:100,BTN:10.37}[seat]);
    for(const {chart} of l.sections){
      assert.ok(chart.insight&&chart.rows.every(([,v])=>Number.isFinite(v)));
      assert.ok(chart.rows.length<=5);
    }
  }
});

test('UTG changes which offsuit hands it opens even while its overall range widens',()=>{
  const [all,ace,jack,ak,blocked,edges]=values('ace');
  assert.deepEqual(all,opening('UTG'));
  assert.deepEqual(ace,opening('UTG','A9o'));
  assert.deepEqual(jack,opening('UTG','QJo'));
  assert.deepEqual(ace,[0,26.9,60.79,60.54,49.49]);
  assert.deepEqual(jack,[47.59,52.35,30.29,14.13,8.76]);
  const bb=['t10237-BB-UTG','i15-BB-UTG'].map(id=>nodes[id]);
  assert.deepEqual(ak,bb.flatMap(n=>[1,3].map(i=>round(100*n.hands.AKo.freq[i]))));
  // A9o removes three AA, one AKs and three AKo. QJo removes none of these four classes.
  assert.deepEqual(blocked,bb.flatMap(n=>[[3,6,3,9],[6,6,4,12]].map(counts=>
    round(['AA','KK','AKs','AKo'].reduce((s,k,j)=>{
      const f=n.hands[k].freq;
      return s+counts[j]*(f[2]+f[3]);
    },0)))));
  assert.deepEqual(blocked,[20.62,27.49,11.52,16.03]);
  assert.deepEqual(bb.map(n=>round(100*n.hands.QQ.freq[1])),[99.99,100]);
  assert.deepEqual(opening('UTG','A2s'),[26.13,100,100,100,100]);
  assert.equal(round(100*nodes['t11594-BB-UTG'].hands.AKo.freq[1]),91.04);
  assert.deepEqual(edges,evDiff('i15-UTG',['A9o','QJo','A2s','ATo']));
  assert.deepEqual(edges,[-.00007,-.0003,.01471,.02458]);
});

test('87s and 76s separate at HJ even with the same 10bb reraise size and reverse order against 98s',()=>{
  const [high,seats,bb,equity,low]=values('connectors');
  assert.deepEqual(high,opening('HJ','87s'));
  assert.deepEqual(low,opening('HJ','76s'));
  assert.deepEqual(high.slice(-2),[82.7,96.44]);
  assert.deepEqual(low.slice(-2),[36.36,31.94]);
  assert.deepEqual(seats,['LJ','HJ','CO'].map(s=>opening(s,'87s').at(-1)));
  assert.deepEqual(seats,[0,96.44,100]);
  assert.deepEqual(bb,['t11594','i15'].flatMap(p=>{
    const n=nodes[p+'-BB-HJ'];
    assert.equal(n.hands['98s'].freq[1],1);
    return n.hands['96o'].freq.slice(0,2).map(x=>round(100*x));
  }));
  assert.deepEqual(bb,[96.95,0,.32,77.02]);
  assert.deepEqual(equity,['96o','98s'].flatMap(k=>['87s','76s'].map(h=>
    showdown.matrix[classes.indexOf(h)][classes.indexOf(k)]/100)));
  assert.deepEqual(equity,[46.16,35.06,31.85,35.89]);
  assert.deepEqual(evDiff('i15-HJ',['87s','76s']),[-.00013,-.0007]);
  assert.deepEqual(opening('LJ','76s').slice(-2),[0,12.03]);
  for(const id of ['LJ','CO'].flatMap(s=>route.map(p=>p+'-'+s)))assert.ok(lesson('connectors').nodeIds.includes(id));
});

test('BTN gains are weighted by physical combinations, including every class at both late stages',()=>{
  const [all,bb,risk,groups,leaders,edges]=values('button');
  assert.deepEqual(all,opening('BTN'));
  assert.deepEqual(all,[48.7,44.76,43.41,46.29,48.92]);
  assert.deepEqual(bb,['t10237','t11594'].flatMap(p=>[1,3].map(j=>round(100*nodes[p+'-BB-BTN'].actions[j].freq))));
  assert.deepEqual(risk,left.map(m=>round(100*table(m).rp[5*8+7])));
  assert.deepEqual(risk,[9.04,12.67,13.89,13.91]);
  assert.deepEqual(risk,left.map(m=>round(100*table(m).rp[7*8+5])));
  assert.deepEqual(opening('BTN','54s').slice(1,3),[26.28,82.22]);
  // Both nines flat at 152. At 160 the dominated kicker still reraises about 40%.
  assert.deepEqual(['t11594','i15'].flatMap(p=>['96o','Q9o'].map(k=>
    round(100*nodes[p+'-BB-BTN'].hands[k].freq[1]))),[59.79,97.29,100,100]);
  assert.deepEqual(['96o','Q9o'].map(k=>showdown.matrix[classes.indexOf('98o')][classes.indexOf(k)]/100),[67,28.94]);
  const delta=classes.map(h=>{
    const [a,b]=['t11594-BTN','i15-BTN'].map(id=>nodes[id].hands[h].freq[1]);
    const n=h.length===2?6:h.endsWith('s')?4:12;
    return {h,n,x:(b-a)*n};
  });
  assert.ok(delta.every(({x})=>x>=0));
  const sum=n=>round(delta.reduce((s,d)=>s+(!n||d.n===n?d.x:0),0));
  assert.deepEqual(groups,[12,4,6].map(sum));
  assert.equal(sum(),34.89);
  const top=delta.sort((a,b)=>b.x-a.x).slice(0,5);
  assert.deepEqual(top.map(d=>d.h),['98o','J8o','22','K5o','T8o']);
  assert.deepEqual(leaders,top.map(d=>round(d.x)));
  assert.deepEqual(edges,evDiff('i15-BTN',['22','98o','K5o','33']));
  assert.deepEqual(edges,[.00021,.00019,.00023,.02]);
});
