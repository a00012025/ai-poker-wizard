import assert from 'node:assert/strict';
import test from 'node:test';
import {approachHijack} from './study/content/icm/approach-hijack.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import nodes from './study/data.js';
import {classes,handFrequency} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};

const page=name=>approachHijack.find(l=>l.id==='approach-hijack-'+name);
const figures=name=>page(name)?.sections.map(s=>s.chart.rows.map(row=>row[1]));
const two=x=>Number(x.toFixed(2));

test('the four lessons link to the correct first response, opponent, stage, hand and action menu',()=>{
  assert.equal(approachHijack.length,4);
  for(const [name,track,seat,hero,step,ref,hand,metric,sizes] of [
    ['cutoff','far','CO',4,152,160,'KJs','jam',[5,5,4.5,4.5,5]],
    ['button','near','BTN',5,152,160,'K3s','raise',[6,6,5,6,6]],
    ['small','far','SB',6,160,152,'A5s','jam',[4,4,4,4,4]],
    ['connectors','equal','SB',6,152,160,'65s','call',[6.5,6.5,6,7,7]],
  ]){
    const l=page(name);
    const v=inspectApproach(approachState(l.approachStudy.split('/')));
    assert.deepEqual([v.track,v.spot,v.step,v.ref,v.hand,v.metric,l.focus],
      [track,seat+'-HJ',String(step),String(ref),hand,metric,hand]);
    assert.deepEqual(l.pressurePreset,{track,remaining:step,hero,villain:3});
    assert.deepEqual(l.nodeIds.slice(0,2),[v.current.id,v.reference.id]);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    for(const [i,{node:n,id,opponent}] of v.primary.entries()){
      assert.deepEqual([n.actor,opponent,n.pot,n.unit],[seat,'HJ',4.5,i?'GTOW EV':'bb']);
      assert.equal(n.line[0],'F-F-F-R2'+'-F'.repeat(hero-4));
      assert.equal(n.actions[2].code,'R'+sizes[i]);
      assert.ok(n.hands[hand].reach>0&&l.nodeIds.includes(id));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&chart.after>0&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('the effective jam is 25 into HJ even though CO has 40, and reversing cover reverses the pressure',()=>{
  assert.deepEqual(figures('cutoff'),[
    [100,.01,.02,.81,100],[0,43.07,.18,64.33,99.05],
    [3.38,14.82,14.93,3.46],[53.72,48.76,43.31,40.05],
    [.09736,.04143,-.07364,-.05479],
  ]);
  for(const [id,size,behind,price] of [
    ['od-11601-HJ-CO',25,[15,0],43.81],['od-11617-HJ-CO',24,[0,14],43.56],
  ]){
    const n=nodes[id];
    assert.ok(page('cutoff').nodeIds.includes(id));
    assert.ok(n.actions.at(-1).jam);
    assert.equal(n.actions.at(-1).code,'R'+size);
    assert.deepEqual([4,3].map(i=>n.stacks[i]-size),behind);
    assert.equal(two(100*(size-2)/(n.pot+size+size-2)),price);
  }
  assert.equal(nodes['od-11564-HJ-CO'].hands.KJs.freq[1],1);
});

test('a king removes the same strongest combinations with different kickers but only K3s often raises',()=>{
  assert.deepEqual(figures('button'),[
    [0,.01,3.32,21.7,93.04],[0,93.04,1.93,100,0],
    [27,27,31,27],[1.14,4.77,9],[.01037,-.00624,-.00022,-.00253,-.00411],
  ]);
  const h=nodes['t11617-HJ'].hands;
  // K3s removes three combinations of 33, one A3s and partial A3o and Q3s.
  assert.equal(two(3+1+3*h.A3o.freq[1]+h.Q3s.freq[1]),4.77);
  assert.equal(two(1+3*h['22'].freq[1]),1.14);
  assert.equal(nodes['od-11617-HJ-BTN'].hands.K3o.freq[2],0);
  assert.equal(nodes['od-11617-HJ-BTN'].hands.K3s.ev[1],-.04755);
});

test('HJ calls both reached pairs after a 10bb shove, but typically raises after 9.9bb',()=>{
  const tenth='fu-11588-HJ-R9.9-back',full='fu-11588-HJ-back',l=page('small');
  for(const [id,amount] of [[tenth,'9.9'],[full,'10']]){
    const n=nodes[id];
    assert.equal(n.line[0],'F-F-F-R2-F-F-R'+amount+'-F');
    assert.equal(n.actor,'HJ');
    assert.deepEqual([n.hands['55'].reach,n.hands['66'].reach],[2.457,6]);
    assert.ok(l.nodeIds.includes(id));
    assert.equal(l.focusByNode[id],'66');
  }
  assert.deepEqual(['55','66'].map(h=>nodes[full].hands[h].freq[1]),[1,1]);
  assert.equal(nodes[full].hands.A5o.freq[0],1);
  assert.equal(nodes[full].hands.A6o.freq[0],1);
  assert.equal(nodes[tenth].actions[2].code,'R10');
  assert.deepEqual(['55','66'].map(h=>nodes[tenth].hands[h].freq[2]),[.9939,.9943]);
  const text=l.sections[3].paragraphs.join(' ');
  assert.match(text,/55[^。]*66[^。]*跟注全下/);
  assert.match(text,/9\.9bb[^。]*99\.39%[^。]*99\.43%/);
});

test('10bb excludes the 9.9bb branch and the AT or better comparison is a subset of the opening',()=>{
  assert.deepEqual(figures('small'),[
    [100,81.01,100,41.19,0],[58.81,41.19,.63,1.19],
    [46.29,46.4,32.28,30.88],[36.54,46.4,34.48,46.36],
    [-.0453,-.06996,-.04316,-.02272,.01084],
  ]);
  const n=nodes['od-11588-HJ-SB'];
  assert.deepEqual(n.actions.slice(-2).map(a=>[a.code,a.jam]),[['R9.9',false],['R10',true]]);
  assert.ok(!nodes['od-11601-HJ-SB'].actions.some(a=>a.code==='R9.9'));
  assert.equal(two(handFrequency('A6s',n.hands.A6s)[0]*100),90.02);
  const source=nodes[n.parent].hands;
  // Each hero has one A. Neither small card overlaps these sixteen classes.
  for(const hero of ['A5s','A6s']){
    let reach=0,won=0;
    for(const name of ['AA','KK','QQ','JJ','TT','99','88','77','AKs','AKo','AQs','AQo','AJs','AJo','ATs','ATo']){
      const r=source[name],f=name==='AA' ? .5 : name.startsWith('A') ? .75 : 1;
      const w=r.reach*handFrequency(name,r)[1]*f;
      reach+=w;
      won+=w*showdown.matrix[classes.indexOf(hero)][classes.indexOf(name)]/10000;
    }
    assert.equal(two(reach),93);
    assert.equal(two(won/reach*100),figures('small')[2][hero==='A5s'?2:3]);
  }
});

test('for 65s the denominator is each distinct 2bb opening after card removal, including the CO behind an intervening fold',()=>{
  assert.deepEqual(figures('connectors'),[
    [100,0,18.19,41.84,77.91],[98.28,97.45,99.62,77.91],[37.13,37.95,38.78],
    [2.97,6.27,9.09,11.73],[.00653,.00032,-.00005,-.00552],[6.27,3.53,11.73,12.31],
  ]);
  const ids=page('connectors').nodeIds;
  for(const [i,pos] of ['UTG','UTG+1','LJ','HJ','CO','BTN'].entries()){
    const n=nodes['i15-'+pos];
    assert.ok(ids.includes('i15-'+pos));
    const [reply]=ids.map(id=>nodes[id]).filter(r=>r.actor==='SB'&&r.stage===n.stage&&r.line[0].indexOf('R2')===i*2);
    assert.equal(reply.line[0],'F-'.repeat(i)+'R2'+'-F'.repeat(5-i));
    assert.equal(reply.actions[2].code,i===5?'R6':'R7');
    if(i===4)assert.equal(nodes[reply.parent].parent,'i15-CO');
    // Both 6 and 5 are blocked in the same suit. A higher kicker can
    // share exactly one of them. Pocket pairs and 65 are separate.
    const pairs=classes.filter(h=>'AKQJT987'.includes(h[0])&&'65'.includes(h[1]));
    const w=pairs.reduce((sum,h)=>sum+n.hands[h].reach*handFrequency(h,n.hands[h])[1]*.75,0);
    if(i===3||i===5){
      assert.equal(two(w),i===3?23.04:72.29);
      const weaker=classes.filter(h=>'JT'.includes(h[0])&&'98765432'.includes(h[1]));
      const mass=weaker.reduce((sum,h)=>sum+n.hands[h].reach*handFrequency(h,n.hands[h])[1]*.75,0);
      assert.equal(two(mass),i===3?12:72.30);
    }
    assert.equal(reply.hands.JTs.freq[1],1);
    if([0,3,4,5].includes(i))assert.equal(reply.hands.JTs.ev[1],{0:.04553,3:.06645,4:.07865,5:.07426}[i]);
  }
});
