import test from 'node:test';
import assert from 'node:assert/strict';
import {approachPlus} from './study/content/icm/approach-plus.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {classes,handClass,ranks} from './study/hand-classes.js';
import equity from './study/showdown.json' with {type:'json'};
import nodes from './study/data.js';

const plan=[
  ['lj','LJ','near','180','TT','fold','250',28,'od-10246-UTG+1-LJ'],
  ['hj','HJ','near','250','A9s','raise','chip',38,'od-9765-UTG+1-HJ'],
  ['co','CO','far','152','AJo','call','250',40,'od-11601-UTG+1-CO'],
  ['button','BTN','far','152','QJs','jam','160',20,'od-11601-UTG+1-BTN'],
  ['small','SB','far','160','AA','raise','152',10,'od-11588-UTG+1-SB'],
];
const lesson=key=>approachPlus.find(l=>l.id==='approach-plus-'+key);
const figures=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const load=key=>inspectApproach(approachState(lesson(key).approachStudy.split('/')));
const round=(v,d=2)=>+v.toFixed(d);

// A separate physical-card count checks suit removal and the denominator after a 2bb open.
function deal(id,hero,include=()=>true){
  const q=nodes[id];
  assert.ok(q.actor==='UTG'||q.actor==='UTG+1');
  assert.equal(q.actions[1].code,'R2');
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!hero.includes(c));
  assert.equal(deck.length,50);
  const matrix=equity.matrix[classes.indexOf(handClass(hero))];
  let total=0,mass=0,won=0;
  for(let i=0;i<deck.length;i++)for(let j=0;j<i;j++){
    const hand=handClass(deck[i]+deck[j]),d=q.hands[hand];
    const w=d.reach*d.freq[1]/d.freq.reduce((a,b)=>a+b)/(hand.length===2?6:hand.endsWith('s')?4:12);
    total+=w;
    if(!include(hand))continue;
    mass+=w;
    won+=w*matrix[classes.indexOf(hand)]/10000;
  }
  return {mass,total,eq:won/mass};
}

test('UTG+1 can still put SB in for 0.1bb, while a full shove ends betting',()=>{
  const l=lesson('small'),text=l.sections.flatMap(s=>s.paragraphs).join(' ');
  const ids=['fu-11588-UTG+1-R9.9-back','fu-11588-UTG+1-back','fu-11601-UTG+1-back'];
  for(const id of ids)assert.ok(l.nodeIds.includes(id),id);
  const [short,full,late]=ids.map(id=>nodes[id]);
  assert.deepEqual(ids.map(id=>l.focusByNode?.[id]??l.focus),['A9o','A9o','66']);
  assert.deepEqual([short,full].map(n=>n.actions[n.hands.A9o.freq.indexOf(1)].code),['R10','C']);
  for(const n of [short,full])assert.ok(text.includes((100*n.hands.A4s.freq[0]).toFixed(2)+'%'));
  assert.deepEqual(['66','KQo','A5o'].map(h=>late.hands[h].freq[1]),[1,1,0]);
  assert.ok(text.includes(late.hands['66'].ev[1].toFixed(5)));
});

test('the SB example follows the actual opener when the BB folds to 4bb and the SB when that opener puts in 10bb',()=>{
  const l=lesson('small');
  const response='iv-11601-UTG+1-SB-R4-F';
  assert.ok(l.nodeIds.includes(response)&&l.nodeIds.includes(response+'-R10'));
  assert.equal(l.focusByNode[response],'KQo');
  assert.equal(l.focusByNode[response+'-R10'],'A9s');
  const text=l.sections.flatMap(s=>s.paragraphs).join(' ');
  const raw=nodes[response].hands.KQo.freq;
  assert.ok(text.includes((raw[0]/raw.reduce((a,b)=>a+b)*100).toFixed(2)+'%'));
  assert.doesNotMatch(text,/這份資料還沒列出/);
});

test('each replay, pressure pair and comparison begin with the same UTG+1 open, seat and example',()=>{
  assert.equal(approachPlus.length,plan.length);
  for(const [i,[key,seat,track,step,h,move,ref,depth,first]] of plan.entries()){
    const l=lesson(key),parts=l.approachStudy.split('/');
    assert.deepEqual(parts,['approach',track,seat+'-UTG+1',step,h,move,ref]);
    const state=load(key);
    const order=lessonSequence(l);
    assert.equal(order[0],first);
    assert.equal(first,state.current.id);
    assert.equal(new Set(order).size,order.length);
    assert.equal(state.current.node.depth,depth);
    assert.equal(lessonExample(l,order.map(id=>nodes[id]))(nodes[first]),h);
    assert.equal(l.focus,h);
    assert.deepEqual(l.pressurePreset,{track,remaining:+step,hero:i+2,villain:1});
    assert.ok(approachText(parts).includes('/study/spot/'+first+'/'+h));
    for(const branch of ['equal','near','far']){
      const route=approachState(['approach',branch,...parts.slice(2)]);
      const {primary}=inspectApproach(route);
      assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152']);
      for(const p of primary){
        if(branch===track)assert.ok(order.includes(p.id));
        assert.equal(p.node.actor,seat);
        assert.equal(p.node.line[0],'F-R2'+'-F'.repeat(i));
        assert.equal(p.node.pot,4.5);
        assert.ok(p.reach>0&&!p.mix.approx);
      }
    }
    for(const section of l.sections){
      const c=section.chart;
      assert.ok(c.insight&&c.rows.length>=2&&c.rows.length<=5);
      assert.ok(c.rows.every(([label,x])=>label&&Number.isFinite(x)));
      if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length);
    }
  }
});

test('LJ tens see nearly 24 larger pairs in each 18% opening range but a different share and response',()=>{
  const [fold,eq,over,raises,margins]=figures('lj');
  assert.deepEqual(fold,[0,0,89.2,79.09,73.37]);
  assert.deepEqual(eq,[59.86,58.14,62.05]);
  assert.deepEqual(over,[10.23,12.05,8.07]);
  assert.deepEqual(raises,[9.03,2.29,6.62,67.78]);
  assert.deepEqual(margins,[-.00484,-.00802,.25833,.74927]);
  for(const [i,[tree,open,price]] of [
    [10237,'t10237',5],[10246,'t10246',4.5],[9524,'t9524',6],
  ].entries()){
    const node=nodes['od-'+tree+'-UTG+1-LJ'];
    assert.equal(node.actions[2].code,'R'+price);
    assert.equal(node.stacks[2],[30,28,35][i]);
    const q=deal(open+'-UTG+1','TsTd'),higher=deal(open+'-UTG+1','TsTd',h=>['JJ','QQ','KK','AA'].includes(h));
    assert.equal(round(higher.mass),24);
    assert.equal(round(q.total),[234.59,199.25,297.36][i]);
    assert.equal(round(100*higher.mass/q.total),over[i]);
    assert.equal(round(100*q.eq),eq[i]);
    if(i!==1)assert.equal(nodes['od-'+tree+'-UTG-LJ'].actions[2].code,node.actions[2].code);
  }
  const [even,near,far]=[10237,10246,9524].map(table=>nodes['od-'+table+'-UTG+1-LJ']);
  assert.deepEqual([even,near,far].map(q=>q.stacks.slice(3).filter(n=>n>q.depth).length),[0,4,1]);
  assert.deepEqual([even,near,far].map(q=>q.hands.TT.freq.indexOf(Math.max(...q.hands.TT.freq))),[1,0,2]);
  assert.equal(load('lj').current.node.hands.TT.ev[3],-.54895);
  assert.equal(load('lj').current.node.hands.TT.ev[1],-.00041);
});

test('HJ compares both 5.5bb prices and removes the second rank as well as the ace',()=>{
  const [raises,eq,nines,trend,contrast]=figures('hj');
  assert.deepEqual(raises,[98.45,.01,67.72,80.43]);
  assert.deepEqual(eq,[47.13,48.6,45.21,46.5]);
  assert.deepEqual(nines,[11.27,16.04,15.76,22.39]);
  assert.deepEqual(trend,[67.97,.01,48.42,52.79,49.98]);
  assert.deepEqual(contrast,[34.25,.02,0,42.53]);
  const {current:p,primary}=load('hj'),q=nodes['od-9765-UTG-HJ'];
  assert.deepEqual(primary.map(t=>t.node.actions[2].code),['R5.5','R5.5','R4.5','R4.5','R5']);
  assert.equal(round(p.rp*100),6.54);
  assert.equal(round(100*inspectApproach(approachState(['approach','near','HJ-UTG','250','A9s','raise','chip'])).current.rp),5.48);
  assert.equal(q.actions[2].code,p.node.actions[2].code);
  assert.equal(q.actions[2].code,'R5.5');
  assert.equal(q.hands.A9s.ev[2],.00081);
  assert.equal(p.node.hands.A9s.ev[2],-.00378);
  for(const [i,h] of ['As9s','As8s'].entries())for(const [j,key] of ['UTG','UTG+1'].entries()){
    const id='i25a-'+key,other=deal(id,h,k=>['A9o','K9s','Q9s','J9s','T9s'].includes(k));
    assert.equal(round(other.mass),nines[2*i+j]);
    assert.equal(round(100*deal(id,h).eq),eq[2*i+j]);
  }
});

test('CO compares lower aces against AJo without mixing AJ ties, AK or AQ into the count',()=>{
  const [calls,eq,lower,ev,kicker]=figures('co');
  assert.deepEqual(calls,[51.99,19.25,61.05,99.95,99.9]);
  assert.deepEqual(eq,[54.13,47.93,59.47]);
  assert.deepEqual(lower,[47.09,21.83,108]);
  assert.deepEqual(ev,[.00344,-.09044,.08392]);
  assert.deepEqual(kicker,[.08392,.03037,-.0106,-.00048]);
  for(const [i,id] of ['i15-UTG+1','t11617-UTG+1','t11601-UTG+1'].entries()){
    const low=deal(id,'AdJh',h=>h[0]==='A'&&'23456789T'.includes(h[1]));
    assert.equal(round(low.mass),lower[i]);
    assert.equal(round(100*deal(id,'AdJh').eq),eq[i]);
    assert.equal(round(deal(id,'AdJh',h=>/^A[KQ]/.test(h)).mass),24);
  }
  for(const [i,h] of ['AdJh','AdTh','Ad9h'].entries()){
    const ranks='23456789TJQK',id='t11601-UTG+1';
    const a=deal(id,h,k=>k[0]==='A'&&ranks.indexOf(k[1])>ranks.indexOf(h[2]));
    const b=deal(id,h,k=>k[0]==='A'&&ranks.slice(0,ranks.indexOf(h[2])).includes(k[1]));
    assert.deepEqual([round(a.mass),round(b.mass)],[[24,108],[36,96],[48,84]][i]);
  }
  const co=load('co').current;
  assert.deepEqual(load('co').primary.map(p=>p.node.actions[2].code),['R6.5','R6.5','R7','R8','R8']);
  assert.equal(co.node.actions[2].code,'R8');
  assert.equal(co.node.hands.AJo.ev[2],.08278);
  assert.equal(nodes['od-11601-UTG-CO'].actions[2].code,'R8');
});

test('the BTN stress test is hypothetical, using 52 or 76 legal combos and only an 18bb additional call',()=>{
  const [push,eq,proportion,trial,timeline,ev]=figures('button');
  assert.deepEqual(push,[.06,97.38,0,.04]);
  assert.deepEqual(eq,[44.43,47.35,42.2,45.73]);
  assert.deepEqual(proportion,[17.5,12.54,25.58,18.32]);
  assert.deepEqual(trial,[2.571,3.118,2.111,2.788]);
  assert.equal(lesson('button').sections[3].chart.unit,'bb');
  assert.deepEqual(timeline,[5.65,95.34,99.68,98.88,97.38]);
  assert.deepEqual(ev,[.00203,-.01132,.00528,-.03176]);
  const core=['AA','KK','QQ','JJ','TT','AKo','AKs','AQo','AQs'];
  for(const [i,seat] of ['UTG','UTG+1'].entries()){
    const id='t11601-'+seat,defender=nodes['od-11601-'+seat+'-BTN'];
    assert.deepEqual(defender.actions.map(a=>a.code),['F','C','R5','R20']);
    assert.equal(round(deal(id,'QsJs').mass),[297.11,414.78][i]);
    assert.equal(round(100*deal(id,'QsJs').eq),eq[i]);
    assert.equal(round(100*deal(id,'QsTs').eq),eq[i+2]);
    for(const [j,list] of [core,[...core,'99','88','77','AJs','KQs']].entries()){
      const d=deal(id,'QsJs',h=>list.includes(h)),p=d.mass/d.total;
      assert.equal(round(d.mass),j?76:52);
      assert.equal(round(100*d.eq),j?35.67:31.72);
      assert.equal(round(100*p),proportion[2*j+i]);
      const called=d.eq*22.5-(1-d.eq)*20;
      assert.equal(round(4.5*(1-p)+called*p,3),trial[2*j+i]);
    }
  }
});

test('the 9.9bb raise is distinct from 4bb and all-in, including the denominator for 4bb hands at 15.2%',()=>{
  const [price,splits,large,pool,margin,control]=figures('small');
  const {current:c,reference:r}=load('small');
  assert.deepEqual(c.node.actions.map(a=>[a.code,a.jam]),[['F',false],['C',false],['R4',false],['R9.9',false],['R10',true]]);
  assert.equal(round(100*c.rate),57.16);
  assert.deepEqual(c.node.hands.AA.ev.slice(3),[2.4603,2.46677]);
  assert.deepEqual(c.node.hands.KK.ev.slice(3),[1.7623,1.76203]);
  assert.equal(round(100*(c.node.hands.AA.freq[1]+c.node.hands.AA.freq[2])),.14);
  assert.equal(round(100*c.total,4),6.2609);
  assert.equal(r.node.actions.some(a=>a.code==='R9.9'),false);
  assert.deepEqual(price,[.0008,6.2601,7.6196]);
  assert.deepEqual(splits,[57.05,42.81,35.43,64.57]);
  assert.deepEqual(large,[12.47,13.66,14.75,13.88,10.75]);
  assert.deepEqual(pool,[5.999,1.115,1.001,1.023,3.565]);
  const off=['A9o','A8o'].reduce((sum,h)=>sum+r.node.hands[h].reach*r.node.hands[h].freq[2],0);
  assert.equal(round(off),2.12);
  assert.ok(r.node.hands.A9s.freq[2]>r.node.hands.A9o.freq[2]&&pool[1]>pool[3]);
  assert.deepEqual(margin,[.0203,-.05265,-.08506,.00011]);
  assert.deepEqual(control,[0,99.99,0,99.67]);
  const total=Object.values(r.node.hands).reduce((s,x)=>s+x.reach*x.freq[2]/x.freq.reduce((a,b)=>a+b),0);
  assert.equal(round(total,4),12.7032);
  assert.equal(round(100*6*.9999/total),47.23);
  assert.equal(nodes['cold-11601-UTG-SB'].hands.AA.freq[2],.9999);
  assert.equal(r.node.hands.A9o.ev[2],-.00109);
});
