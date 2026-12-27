import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import spots from './study/third.json' with {type:'json'};
import pressure from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {thirdIds} from './study/third.js';
import {thirdStageLessons} from './study/content/icm/third-stage-lessons.js';

const at=(key,slot)=>nodes[spots[key][slot]];
const article=name=>thirdStageLessons.find(l=>l.id==='third-stage-'+name);
const rows=(name,i)=>article(name).sections[i].chart.rows.map(([,n])=>n);
const round=(n,d=2)=>+n.toFixed(d);

// Independently enumerate legal suits for one concrete hand, then apply
// the published per-class action and the two-player showdown matrix.
function against(n,code,h,keep=()=>true){
  const hero=[h[0]+'s',h[1]+(h[2]==='s'?'s':'d')];
  const j=n.actions.findIndex(a=>a.code===code);
  let mass=0,won=0;
  const suits='shdc';
  for(const [k,v] of Object.entries(n.hands)){
    if(!keep(k))continue;
    let count=0;
    for(const x of suits)for(const y of suits){
      if(k.length===2?x>=y:k[2]==='s'?x!==y:x===y)continue;
      if(!hero.includes(k[0]+x)&&!hero.includes(k[1]+y))count++;
    }
    const w=count*v.freq[j];
    mass+=w;
    won+=w*showdown.matrix[classes.indexOf(h)][classes.indexOf(k)]/10000;
  }
  return [round(mass),round(100*won/mass)];
}

test('each comparison pins the same hand, prices, seats and eight stacks at 152 and 250 left',()=>{
  assert.equal(thirdStageLessons.length,3);
  for(const [name,key,peer,slot,hand,actor,line,pot] of [
    ['flats',11564,9648,'BTN-SB','KQs','SB','F-F-F-F-F-R2',4.5],
    ['reshove',11564,9648,'BTN-BB','A3s','BB','F-F-F-F-F-R2-R6',10],
    ['kicker',11601,9572,'CO-back','KTo','CO','F-F-F-F-R2-F-R10-F',14],
  ]){
    const l=article(name),ids=[spots[key][slot],spots[peer][slot]];
    assert.equal(l.focus,hand);
    assert.equal(l.thirdStudy.split('/')[3],hand);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    for(const id of l.nodeIds)assert.ok(Object.hasOwn(nodes,id),id);
    for(const section of l.sections){
      assert.ok(section.chart.insight);
      assert.ok(section.chart.rows.every(([,value])=>Number.isFinite(value)));
    }
    for(const [p,left] of [[key,152],[peer,250]]){
      const n=at(p,slot),t=pressure.find(t=>t.id==='t'+p);
      assert.equal(t.field,1000);
      assert.equal(t.remaining,left);
      assert.equal(t.stage,n.stage);
      assert.equal(n.mode,'ICM');
      assert.equal(n.actor,actor);
      assert.equal(n.unit,'GTOW EV');
      assert.equal(n.pot,pot);
      assert.equal(n.line[0],line);
      assert.ok(n.hands[hand].reach>0);
      assert.deepEqual(n.stacks,t.stacks);
      assert.deepEqual(n.stacks,key===11564?Array(8).fill(30):[45,50,35,25,40,20,10,15]);
    }
  }
});

test('the SB chooses between three continuing actions and compares the shove with the best smaller investment',()=>{
  assert.deepEqual(rows('flats',0),[3.22,10.93,5.38,3.3]);
  const tables=[9648,11564];
  const gaps=['KQs','A3s'].flatMap(h=>tables.map(p=>{
    const n=at(p,'BTN-SB');
    assert.deepEqual(n.actions.map(a=>a.code),['F','C','R6','R30']);
    const [,flat,small,jam]=n.hands[h].ev;
    return round(jam-Math.max(flat,small),5);
  }));
  assert.deepEqual(gaps,[.00071,-.01489,-.00491,.00582]);
  assert.deepEqual(rows('flats',1),gaps);
  const btn=at(11564,'BTN');
  const weaker=against(btn,'R2','KQs',k=>/^[KQ][JT9]/.test(k));
  const stronger=against(btn,'R2','A3s',k=>/^A[456789]/.test(k));
  assert.deepEqual(weaker,[72,73.82]);
  assert.deepEqual(stronger,[72,42.45]);
  assert.deepEqual(rows('flats',2),[against(btn,'R2','KQs')[1],weaker[1],against(btn,'R2','A3s')[1],stronger[1]]);
  assert.deepEqual(rows('flats',3),[99.99,.01,99.74,59.19]);
  for(const p of tables)assert.equal(at(p,'BTN-back').line[0],'F-F-F-F-F-R2-R6-F');
  assert.deepEqual(rows('flats',4),[100,100,84.66,83.3]);
});

test('equal-stack intermediate decisions keep the 6bb price and expose two reversals before the bubble',()=>{
  const p=11594,sb=at(p,'BTN-SB'),bb=at(p,'BTN-BB');
  for(const [name,slots] of [['flats',['BTN','BTN-SB','BTN-back']],['reshove',['BTN-SB','BTN-BB']]]){
    for(const slot of slots){
      assert.ok(article(name).nodeIds.includes(spots[p][slot]));
      assert.deepEqual(at(p,slot).stacks,at(11564,slot).stacks);
      assert.deepEqual(at(p,slot).line,at(11564,slot).line);
      assert.deepEqual(at(p,slot).actions.map(a=>a.code),at(11564,slot).actions.map(a=>a.code));
      assert.equal(at(p,slot).stage,'BUBBLE160PT');
    }
  }
  assert.deepEqual(rows('flats',5),['KQs','A3s','A5s','QTs'].map(h=>round(100*sb.hands[h].freq[3])));
  assert.deepEqual(rows('flats',5),[99.99,100,100,63.58]);
  assert.deepEqual([9648,p,11564].map(k=>round(100*at(k,'BTN-SB').actions[3].freq)),[5.38,6.15,3.3]);
  assert.deepEqual(rows('reshove',5),['77','88','99','TT'].map(h=>round(bb.hands[h].ev[2]-bb.hands[h].ev[0],5)));
  assert.deepEqual(rows('reshove',5),[-.00265,.02401,-.02004,.12027]);
  assert.deepEqual(['88','99'].map(h=>[round(bb.hands[h].freq[2]*100),...against(sb,'R6',h)]),
    [[99.53,164.39,54.4],[.52,159.72,55.76]]);
  assert.deepEqual(['88','99'].map(h=>against(sb,'R6',h,k=>k==='A9o')[0]),[9.28,4.64]);
});

test('a nearly unchanged BB shove rate hides a substitution of suited aces for small pairs',()=>{
  const tables=[9648,11564];
  assert.deepEqual(rows('reshove',0),[12.28,6.55,6.65]);
  const weights=[/^A[2-9]s$/, /^([2-9])\1$/].flatMap(re=>tables.map(p=>{
    const n=at(p,'BTN-BB');
    assert.deepEqual(n.actions.map(a=>a.code),['F','R12','R30']);
    return round(Object.entries(n.hands).filter(([h])=>re.test(h))
      .reduce((a,[h,v])=>a+(h.length===2?6:4)*v.freq[2],0));
  }));
  assert.deepEqual(weights,[0,23.47,16.21,2.85]);
  assert.deepEqual(rows('reshove',1),weights);
  const n=at(11564,'BTN-SB');
  const matches=['KTs','A3s'].flatMap(h=>{
    const top=against(n,'R6',h,k=>['AA','KK','QQ','AKs','AKo'].includes(k));
    assert.equal(top[0],26.46);
    return [against(n,'R6',h)[1],top[1]];
  });
  assert.deepEqual(matches,[45.97,26.06,46.01,29.32]);
  assert.deepEqual(rows('reshove',2),matches);
  assert.deepEqual(rows('reshove',3),[24,28,24+28].map(c=>round(100*29/(10+29+c))));
  assert.deepEqual(rows('reshove',4),[-.01883,.03877,-.02551,-.01168]);
  const bb=nodes['cold-11564-BTN-BB'];
  assert.deepEqual(bb.actions.map(a=>a.code),['F','R12','R30']);
  const paragraph=article('reshove').sections[4].paragraphs.at(-1);
  assert.doesNotMatch(paragraph,/比較跟注/);
  assert.ok(paragraph.includes(bb.hands.AKs.ev[2].toFixed(5)));
});

test('the final call is conditional on taking the 2bb branch, with the 20bb branch excluded',()=>{
  const tables=[9572,11601];
  assert.deepEqual(rows('kicker',0),[90.53,69.33,45.63,31.01]);
  const reaches=['KTo','A5o'].flatMap(h=>tables.map(p=>{
    const n=at(p,'CO'),back=at(p,'CO-back');
    assert.deepEqual(n.actions.map(a=>a.code),['F','R2','R20']);
    assert.equal(back.hands[h].reach,round(12*n.hands[h].freq[1],4));
    return round(back.hands[h].reach);
  }));
  assert.deepEqual(rows('kicker',1),reaches);
  assert.deepEqual(reaches,[12,2.81,12,.44]);
  assert.equal(at(11601,'CO').hands.KTs.freq[2],1);
  assert.equal(at(11601,'CO-back').hands.KTs,undefined);
  const premium=[[4,6],[6,4]].flatMap(([h,v])=>tables.map(p=>round(100*pressure.find(t=>t.id==='t'+p).rp[8*h+v])));
  assert.deepEqual(premium,[2.34,1.25,4.33,19.74]);
  assert.deepEqual(rows('kicker',2),premium);
  const sb=at(9572,'CO-SB');
  const remove=['KTo','A5o'].flatMap(h=>[against(sb,'R10',h)[1],against(sb,'R10',h,k=>k!=='KJo')[1]]);
  assert.deepEqual(remove,[37.92,38.3,38.41,37.41]);
  assert.deepEqual(rows('kicker',3),remove);
  assert.deepEqual(['KTo','A5o'].map(h=>against(at(11601,'CO-SB'),'R10',h)[1]),[38.12,37.09]);
  assert.deepEqual(rows('kicker',5),[-.03656,.02851,.00881,-.00639]);
});

test('at 160 left the CO responds only to the shove, not the separate raise to 9.9bb',()=>{
  const p=11588,sb=at(p,'CO-SB'),back=at(p,'CO-back');
  assert.deepEqual(sb.actions.filter(a=>a.code.startsWith('R')).map(a=>[a.code,a.jam]),[
    ['R4',false],['R9.9',false],['R10',true],
  ]);
  for(const slot of ['CO','CO-SB','CO-BB','CO-back']){
    assert.ok(article('kicker').nodeIds.includes(spots[p][slot]));
    assert.deepEqual(at(p,slot).stacks,at(11601,slot).stacks);
    assert.deepEqual(at(p,slot).line,at(11601,slot).line);
    assert.equal(at(p,slot).stage,'BUBBLE160PT');
  }
  assert.deepEqual(rows('kicker',4),[
    round(at(9572,'CO-SB').hands.KJo.freq[3]*100),
    round(sb.hands.KJo.freq[3]*100),round(sb.hands.KJo.freq[4]*100),
    round(at(11601,'CO-SB').hands.KJo.freq[3]*100),
  ]);
  assert.deepEqual(rows('kicker',4),[89.65,28.62,44.72,0]);
  assert.deepEqual(['KTo','A5o'].map(h=>[round(100*back.hands[h].freq[1]),back.hands[h].ev[1]]),
    [[99.98,.00417],[100,.04861]]);
});
