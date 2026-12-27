import test from 'node:test';
import assert from 'node:assert/strict';
import {approachShort as lessons} from './study/content/icm/approach-short.js';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {classes,ranks,handClass} from './study/hand-classes.js';
import eq from './study/showdown.json' with {type:'json'};

const stages=['s17636','t9572','t9524','t11588','t11601'];
const close=stages.slice(-2);
const order=[45,50,35,25,40,20,10,15];
const light='br-t9524-BTN-R14.9-F';
const round=x=>+x.toFixed(2);
const pct=x=>round(100*x);
function figures(suffix){
  const lesson=lessons.find(l=>l.id==='approach-short-'+suffix);
  assert.ok(lesson,suffix);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('the cutoff can call a BB shove with an opened 66, while 55 goes straight to 20bb',()=>{
  const l=lessons.find(l=>l.id==='approach-short-cutoff'),id='fu-11601-CO-BB-R15';
  assert.ok(l.nodeIds.includes(id));
  const co=nodes['t11601-CO'],at=co.actions.findIndex(a=>a.code==='R2');
  const n=nodes[id],six=n.hands['66'];
  assert.equal(l.focusByNode?.[id]??l.focus,'66');
  assert.equal(co.hands['55'].freq[at],0);
  assert.equal(n.line[0],'F-F-F-F-R2-F-F-R15');
  assert.equal(six.reach,6*co.hands['66'].freq[at]);
  assert.equal(six.freq[1],1);
  assert.ok(l.resolution.includes(six.reach.toFixed(2)+' 組'));
  assert.ok(l.resolution.includes((six.ev[1]-six.ev[0]).toFixed(5)));
});

test('one fixed eight-handed table at every stage, with actual hands and lazy numeric charts',()=>{
  assert.deepEqual(lessons.map(l=>l.focus),['TT','77','KJs']);
  for(const [i,seat] of ['SB','BTN','CO'].entries()){
    const l=lessons[i];
    for(const id of stages){
      const source=id+'-'+seat;
      assert.ok(l.nodeIds.includes(source));
      assert.ok(nodes[source].hands[l.focus]);
    }
    for(const id of l.nodeIds){
      assert.deepEqual(nodes[id].stacks,order,id);
      assert.equal(nodes[id].street,'preflop');
      const example=l.focusByNode?.[id]??l.focus;
      assert.ok(nodes[id].hands[example],id);
    }
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
      assert.ok(['%',' 個百分點',' 組',' GTOW EV'].includes(chart.unit));
    }
  }
  for(const [i,id] of stages.slice(1).entries()){
    const table=tables.find(t=>t.id===id);
    assert.deepEqual(table.stacks,order);
    assert.equal(table.field,1000);
    assert.equal(table.remaining,[250,180,160,152][i]);
  }
});

function pressures(seat){
  return close.flatMap(id=>{
    const {bf}=tables.find(t=>t.id===id);
    return [bf[seat*8+7],bf[7*8+seat]].map(x=>pct(x/(1+x)-.5));
  });
}

test('SB divides by the full 2.25bb opening range, even when TT migrates to the shove',()=>{
  const [jam,rp,switches,combos,bb]=figures('sb');
  assert.deepEqual(jam,[50.32,53.95,53.03,48.06,42.71]);
  assert.deepEqual(rp,pressures(6));
  assert.deepEqual(switches,[0,99.99,100,.89]);
  assert.deepEqual(combos,[162.01,17.96,79.6,17.86]);
  for(const [i,id] of close.entries()){
    const sb=nodes[id+'-SB'];
    assert.equal(Object.keys(sb.hands).length,169);
    const index=sb.actions.findIndex(a=>a.code==='R2.25');
    const mass=keys=>round(keys.reduce((s,h)=>s+sb.hands[h].reach*sb.hands[h].freq[index],0));
    assert.equal(mass(classes),combos[2*i]);
    assert.equal(mass(['QQ','KK','AA']),combos[2*i+1]);
    assert.equal(nodes[id+'-BB-SB'].line[0],'F-F-F-F-F-F-R2.25');
    assert.equal(nodes[id+'-BB-SB-jam'].line[0],'F-F-F-F-F-F-R10');
  }
  assert.deepEqual(bb,[100,.84,100,.01]);
});

test('the 14.9bb line retains both calls and raises while the effective 15bb shove ends betting',()=>{
  const [small,large,reply,tenth,call,ev]=figures('btn');
  assert.deepEqual(tenth,[3.62287,4.81407,5.02802,5.36212]);
  const partial=nodes[light],full=nodes['t9524-BB-BTN-jam'];
  assert.equal(partial.pot,17.4);
  assert.equal(full.pot,17.5);
  assert.deepEqual(partial.actions.map(a=>[a.code,a.jam]),[['F',false],['C',false],['R15',true]]);
  assert.deepEqual(full.actions.map(a=>[a.code,a.jam]),[['F',false],['C',true]]);
  assert.deepEqual(small,[0,0,68.29,90.14,72.73]);
  assert.deepEqual(large,[89.57,31.71,99.99,0]);
  assert.deepEqual(reply,[.49,12.22,12.72,12.69]);
  assert.equal(reply[2],pct(1-partial.actions[0].freq));
  assert.deepEqual(call,[100,100,100,0,0]);
  assert.deepEqual(ev,[.03828,.00009,-.02177,-.03288]);
  for(const id of stages)assert.equal(nodes[id+'-BB-BTN-jam'].line[0],'F-F-F-F-F-R15-F');
});

// Enumerate physical hands independently of the reader's block-count helper.
function testEquity(combo,include){
  const source=nodes['t11601-CO'];
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!combo.includes(c));
  const eqs=eq.matrix[classes.indexOf(handClass(combo))];
  let won=0,total=0;
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1)){
    const h=handClass(a+b);
    if(!include&&h.length===3&&!/[KQJ]/.test(h))continue;
    const {reach,freq}=source.hands[h];
    const w=reach/(h.length===2?6:h.endsWith('s')?4:12)*freq[2];
    total+=w;
    won+=w*eqs[classes.indexOf(h)]/10000;
  }
  return pct(won/total);
}

test('CO shove is capped at BB 15bb when both other players fold, the hand ranking depends on the included classes',()=>{
  const [jam,rp,call,model,gaps]=figures('cutoff');
  assert.deepEqual(jam,[10.53,.25,.68,9.64,19.96]);
  assert.deepEqual(rp,pressures(4));
  assert.deepEqual(call,[100,0,.54,56.48]);
  for(const id of close){
    const n=nodes[id+'-BB-CO-jam'];
    assert.equal(n.line[0],'F-F-F-F-R20-F-F');
    assert.equal(n.pot,22.5);
    assert.equal(n.pot-(20-n.depth)+n.depth-1,31.5);
    assert.equal(n.actor,'BB');
    assert.equal(Object.keys(nodes[id+'-CO'].hands).length,169);
  }
  assert.deepEqual(model,[false,true].flatMap(keep=>['KhQs','KhJh'].map(h=>testEquity(h,keep))));
  assert.ok(model[0]>model[1]&&model[2]<model[3]);
  assert.deepEqual(gaps,[.00047,-.07797,-.26084,-.7005]);
});
