import assert from 'node:assert/strict';
import test from 'node:test';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {approach} from './study/content/icm/index.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {planReplay} from './study/replay-motion.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';
import {jointActions} from './study/preflop-joint.js';

const bubbleIsolation=approach.find(g=>g.key==='bubble-isolation-kqs').list;
const lesson=k=>bubbleIsolation.find(l=>l.id==='bubble-isolation-'+k);
const values=(k,i)=>lesson(k).sections[i].chart.rows.map(([,v])=>v);

test('each first replay stops with the defender and their exact cards after CO shoves four',()=>{
  for(const l of bubbleIsolation){
    const {controls}=lessonStudy(l);
    const n=nodes[controls.nodeIds[0]];
    const opening=n.mode==='ChipEV'?'RAI':'R4';
    assert.deepEqual(n.line[0].split('-').slice(0,5),['F','F','F','F',opening],l.id);
    assert.equal(n.stacks[4],4,l.id);
    assert.equal(planReplay(n).steps.at(-1).seats[controls.pressure.hero].name,n.actor,l.id);
    assert.equal(handClass(controls.holding),controls.focus,l.id);
    for(const [i,key] of controls.nodeIds.entries()){
      const ref=nodes[key];
      assert.deepEqual(ref.stacks,[24,18,22,50,4,12,14,16],l.id);
      assert.ok(ref.hands[controls.examples[i]]?.reach>0,l.id+' '+key);
    }
    for(const {chart,paragraphs,potStudy} of l.sections){
      if(potStudy)continue;
      assert.ok(paragraphs[chart.after]&&chart.insight,l.id);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)),l.id);
      assert.equal(new Set(chart.rows.map(r=>r[0])).size,chart.rows.length,l.id);
    }
  }
});

test('KQs faces the same short player but isolation can cost the full stack only against a blind',()=>{
  const k='kqs',l=lesson(k);
  assert.equal(l.nodeIds[0],'br-t11618-CO-R4');
  assert.deepEqual(values(k,0),[38.1,35,31.58]);
  assert.deepEqual(values(k,1),[-.06397,.16629,-.16386,.16387,-.06486,.18577]);
  assert.deepEqual(values(k,2),[57.9,44.87,55.69,41.84]);
  assert.deepEqual(values(k,3),[2.27,16.42,16.42,1.68,15.61]);
  assert.equal(l.sections[1].chart.unit,' GTOW EV');
  const spec=l.sections.find(s=>s.potStudy).potStudy;
  const deal=potData(spec),[fold,call]=deal.variants;
  assert.equal(spec.id,'br-t11618-CO-R4-F');
  assert.equal(deal.initial,1);
  assert.deepEqual(fold.refund,{seat:'SB',amount:10});
  assert.deepEqual(fold.pots.map(p=>p.amount),[10]);
  assert.deepEqual(call.pots.map(p=>p.amount),[13,20]);
  assert.deepEqual(call.pots[1].eligible,['SB','BB']);
  assert.deepEqual([0,1,2].map(i=>settlePots(deal,deal.initial,i).players.map(p=>p.final)),
    [[13,20,2],[0,0,35],[0,33,2]]);
});

test('button pairs split twice between calls and isolation, and AA pays more to simplify than QQ',()=>{
  const k='pairs';
  assert.equal(lesson(k).nodeIds[0],'br-t11618-CO-R4');
  assert.deepEqual(values(k,0),[95,5,0,99.69,99.39,.44]);
  assert.deepEqual(values(k,1),[54.28,57.09,60.76,64.23,68.24]);
  assert.deepEqual(values(k,3),[-.00324,.0066,.03946,.04568,-.00604,-.11173]);
  assert.deepEqual(values(k,4),[100,5,100,99.69,98.5,0]);
});

test('AJo switches from calling on the button to isolation in SB, while ATs also splits by suit',()=>{
  const k='jack';
  assert.equal(lesson(k).nodeIds[0],'br-t11618-CO-R4-F');
  assert.deepEqual(values(k,0),[99.69,.02,.27,.3,.04,99.68]);
  assert.deepEqual(values(k,1),[51.09,53.55,55.14,57.39]);
  assert.deepEqual(values(k,3),[-.04237,-.00422,.00221,.02203,-.01791,.01105]);
});

test('suited AK keeps the same nine opposing AK combinations but the suited fraction changes',()=>{
  const l=lesson('ace-king'),k='ace-king';
  assert.equal(l?.nodeIds[0],'br-t11618-CO-R4-F');
  assert.deepEqual(values(k,0),[69.63,0,5.46,10.23,24.91,89.77]);
  assert.deepEqual(values(k,1),[3,6,2,7]);
  assert.deepEqual(values(k,2),[12.2,6.8,47.5,44.8,75.5,74.5]);
  assert.deepEqual(values(k,3),[-.00773,.0025,.00086,.01407]);
  assert.deepEqual(values(k,4),[51.93,69.63,0,0,56,0]);
});

test('even in Chip EV a button call with 22 loses despite sufficient heads-up equity',()=>{
  const k='deuces',l=lesson(k);
  assert.equal(l?.nodeIds[0],'ft-7965-CO-BTN-RAI');
  assert.deepEqual(values(k,0),[47.37,49.3,60.64,85.24]);
  assert.deepEqual(values(k,1),[.974,-.04727,1.237,.48355,1.5,1.36585]);
  assert.deepEqual(values(k,2),[-.04727,-.06473,.15222,.15491]);
  assert.deepEqual(values(k,4),[2.367,1.81577,4.951,6.57983]);
  assert.deepEqual(values(k,5),[-.03384,-.0003,.03812,.07419,.13622]);
  assert.equal(l.sections[1].chart.unit,'bb');
  assert.equal(l.sections[5].chart.unit,' GTOW EV');
});

test('AJo and AK opening comparisons separate calls, isolation to eight and jams from equity',()=>{
  const {call,raise,jam}=actionColors;
  for(const slug of ['jack','ace-king']){
    const c=lesson(slug).sections[0].chart;
    assert.deepEqual(c.rows.map((_,j)=>chartColor(c,j)),[call,call,raise,raise,jam,jam],slug);
    assert.equal(chartColor(lesson(slug).sections[2].chart,0),null);
  }
});

const first='br-t11618-CO-R4';
const deals=(hole,id,action)=>jointActions(hole,[['t11618-CO','R4'],[id,action]]);

test('BB takes the last eight from a flat with far more hands than call a button shove',()=>{
  const k='pairs',l=lesson(k),push=first+'-C-F',call=first+'-R12-F';
  for(const id of [push,call])assert.ok(l.nodeIds.includes(id),id);
  assert.deepEqual(values(k,5),[99.97,0,99.96,0,100,0]);
  const c=l.sections[5].chart;
  assert.deepEqual(c.rows.map((_,j)=>chartColor(c,j)),Array(3).fill([actionColors.jam,actionColors.call]).flat());
  const rates=['8h8d','QhQc'].flatMap(hole=>[push,call].map((id,i)=>{
    const mass=deals(hole,id,i?'C':'R12').mass;
    const total=nodes[id].actions.reduce((n,a)=>n+deals(hole,id,a.code).mass,0);
    return +(100*mass/total).toFixed(2);
  }));
  assert.deepEqual(rates,[8.88,3.37,7.66,2.96]);
  assert.deepEqual(values(k,6),rates);
});

test('TT in the small blind sees a trap inside a call even though the button can still fold',()=>{
  const k='blind-tens',l=lesson(k);
  assert.equal(l?.nodeIds[0],first+'-C');
  assert.ok(l.nodeIds.includes(first+'-R12'));
  assert.deepEqual(values(k,0),[.02,30.29,60.26,100,99.77,0]);
  const grouped=['TsTd','AdQc','KsQs'].flatMap(hole=>['C','R12'].map(act=>{
    const {mass,rows}=deals(hole,first,act);
    const top=rows.filter(r=>['AA','KK','QQ'].includes(r.hands.BTN)).reduce((n,r)=>n+r.weight,0);
    return +(100*top/mass).toFixed(2);
  }));
  assert.deepEqual(grouped,[31.08,.07,25.27,.04,20.38,.03]);
  assert.deepEqual(values(k,1),grouped);
  assert.deepEqual(values(k,2),[30.3,.01,35.66,.01,41.44,.01]);
  const {variants,initial}=potData(l.sections[3].potStudy);
  assert.equal(initial,2);
  assert.deepEqual(variants.map(v=>v.pots.map(p=>p.amount)),[[14],[17,20],[14,16],[17,24,4]]);
  assert.deepEqual(variants.map(v=>v.refund?.amount??0),[10,0,2,0]);
  assert.deepEqual(values(k,4),[-.13545,-.01896,.03334,1.25198,.26114,-1.45938]);
  assert.deepEqual(values(k,5),[100,83.19,0]);
});

test('a rare isolation to 8bb has a response, but replacing it hand by hand differs from forcing a shove',()=>{
  const k='raise-eight',l=lesson(k),id=first+'-F';
  assert.equal(l?.nodeIds[0],id);
  assert.ok(l.nodeIds.includes(id+'-R8'));
  const n=nodes[id],i=n.actions.findIndex(a=>a.code==='R8'),all=Object.values(n.hands);
  assert.equal(all.length,169);
  assert.equal(all.filter(t=>t.freq[i]>0).length,16);
  assert.equal(all.filter(t=>t.ev[i]===Math.max(...t.ev)).length,0);
  assert.deepEqual(values(k,0),[1.23,1.07,.64,.59,.44]);
  assert.deepEqual(values(k,1),[88.08,95.99,88.12,95.81,88.81,96.14]);
  assert.deepEqual(values(k,2),[39.17,60.17,49.75,68.76,99.46]);
  assert.deepEqual(values(k,3),[.00626,.06724,.23703,.56121,.90257]);
  assert.deepEqual(values(k,4),[-.00086,.01321,.00116,-.00787,.00399,-.00281]);
  assert.deepEqual(values(k,5),[.00011,-.00054,.0054]);
  assert.equal(l.sections[0].chart.unit,' 組');
  assert.equal(l.sections[5].chart.unit,' GTOW EV');
  assert.equal(chartColor(l.sections[2].chart,0),actionColors.jam);
  assert.equal(chartColor(l.sections[3].chart,0),null);
});

test('removing KQs or KQo leaves equal BB calls, different equities and a real AA showdown',()=>{
  const l=lesson('kqs'),id=first+'-F-R14';
  assert.ok(l.nodeIds.includes(id));
  assert.equal(nodes[id].actor,'BB');
  assert.deepEqual(nodes[id].hands.AA.freq,[0,1]);
  assert.deepEqual(values('kqs',4),[41.58,100,49.28,100,100]);
  assert.deepEqual(values('kqs',6),[32.99,29.17]);
  for(const hole of ['KsQs','KsQd']){
    const c=deals(hole,id,'C').mass,f=deals(hole,id,'F').mass;
    assert.equal(+(100*c/(c+f)).toFixed(2),2.92);
  }
});

test('the hands folded out by an SB shove include both better and worse aces than AJo',()=>{
  const k='jack',l=lesson(k);
  for(const suffix of ['-F-C','-F-R14'])assert.ok(l.nodeIds.includes(first+suffix));
  assert.deepEqual(values(k,5),[87.23,0,99.98,0,97.04,0]);
  assert.deepEqual(values(k,6),[37.98,27.33,44.2,29.25]);
  assert.equal(chartColor(l.sections[5].chart,0),actionColors.jam);
  assert.equal(chartColor(l.sections[5].chart,1),actionColors.call);
});

test('the BB plays every AK after SB call, raise or effective jam, changing only the action',()=>{
  const k='ace-king',l=lesson(k);
  for(const suffix of ['-F-C','-F-R8','-F-R14'])assert.ok(l.nodeIds.includes(first+suffix));
  assert.deepEqual(values(k,5),[100,100,100,99.8,100,100]);
  assert.deepEqual(values(k,6),[49.66,44.72,47.1,41.86]);
  assert.deepEqual(l.sections[5].chart.rows.map((_,i)=>chartColor(l.sections[5].chart,i)),
    [actionColors.jam,actionColors.jam,actionColors.jam,actionColors.jam,actionColors.call,actionColors.call]);
});

test('only the CO heads-up outcome guarantees the button a refund of eight',()=>{
  const l=lesson('kqs'),p=potData({id:l.nodeIds[0],calls:[]});
  assert.deepEqual(p.variants.map(v=>v.refund?.amount??0),[8,0,0,0]);
  assert.match(l.sections[3].paragraphs[0],/盲位都棄牌/);
});

test('slow-playing premium pairs outnumber flatting 77 and 88 by more than two to one',()=>{
  const n=nodes[first],i=n.actions.findIndex(a=>a.code==='C');
  const count=hands=>hands.reduce((sum,k)=>sum+n.hands[k].reach*n.hands[k].freq[i],0);
  const ratio=count(['AA','KK','QQ'])/count(['77','88']);
  assert.equal(+ratio.toFixed(2),2.27);
  assert.ok(lesson('pairs').sections[0].paragraphs.join('').includes(ratio.toFixed(2)+' 倍'));
});

test('a button shove still faces both blinds, and SB cannot flat in the solved response',()=>{
  const l=lesson('blind-tens');
  assert.deepEqual(nodes[first+'-R12'].actions.map(a=>a.code),['F','R14']);
  assert.doesNotMatch(l.resolution,/跟注/);
  assert.match(lesson('jack').resolution,/盲位/);
});

test('BTN has eight left after calling four and only the matched chips can fund either pot',()=>{
  const k='last-eight',l=lesson(k);
  assert.equal(l?.nodeIds[0],first+'-C-R14-F');
  const n=nodes[l.nodeIds[0]],deal=potData(l.sections[0].potStudy),paid=deal.variants[deal.initial];
  assert.equal(n.pot,24);
  assert.deepEqual(paid.refund,{seat:'SB',amount:2});
  assert.deepEqual(paid.pots.map(p=>p.amount),[14,16]);
  assert.equal(paid.total,n.pot+8-paid.refund.amount);
  assert.deepEqual([0,1,2].map(i=>settlePots(deal,deal.initial,i).players.map(p=>p.final)),
    [[14,16,2,15],[14,0,18,15],[0,30,2,15]]);
  assert.deepEqual(values(k,1),[22.86,17.14,11.43,5.71,0]);
  assert.equal(chartColor(l.sections[1].chart,0),null);
});

test('the visible response to SB consists of twelve classes, excluding a tiny missing AKs flat',()=>{
  const k='last-eight',l=lesson(k);
  assert.ok(l?.nodeIds.includes(first+'-C'));
  const n=nodes[l.nodeIds[0]],btn=nodes[first],i=btn.actions.findIndex(a=>a.code==='C');
  assert.equal(Object.keys(n.hands).length,12);
  const flats=Object.entries(btn.hands).filter(([,h])=>h.freq[i]>0);
  assert.deepEqual(flats.filter(([h])=>!n.hands[h]).map(([h])=>h),['AKs']);
  assert.equal(btn.hands.AKs.freq[i]*btn.hands.AKs.reach,.0008);
  assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[1]>0).sort(),['AA','KK','QQ']);
  assert.deepEqual(values(k,2),[41.72,41.8,51.75,28.61,37.26,40.55]);
  assert.deepEqual(values(k,3),[-1.23229,-1.13784,.59644,-3.09246,-1.51731,-.94046]);
  assert.deepEqual(values(k,4),[5.7,0,5.96,5.96,11.96,0]);
  assert.deepEqual(values(k,5),[.10857,.97917,.386,.58637]);
  assert.equal(l.sections[3].chart.unit,' GTOW EV');
  assert.equal(chartColor(l.sections[4].chart,1),actionColors.call);
  assert.ok(lesson('blind-tens').nodeIds.includes(l.nodeIds[0]));
});

test('the illustrative 32o really folds and the forced 88 call is the sole departure in the three-way deal',()=>{
  const k='last-eight',l=lesson(k),id=first+'-C-R14';
  assert.ok(l.nodeIds.includes(id)&&l.nodeIds.includes(first+'-F-R14'));
  const {holdings}=l.sections[0].potStudy;
  const cases=[
    ['t11618-CO','R4'],[first,'C'],[first+'-C','R14'],[id,'F'],[id+'-F','C']
  ];
  assert.deepEqual(cases.map(([key,action])=>{
    const n=nodes[key],h=handClass(holdings[n.actor]);
    return n.hands[h].freq[n.actions.findIndex(a=>a.code===action)];
  }),[1,.95,.9977,1,0]);
  assert.deepEqual(values(k,6),[100,93.69,100,90.31,100,.09]);
  assert.equal(chartColor(l.sections[6].chart,0),actionColors.call);
  assert.equal(nodes[id].pot,24);
  assert.equal(nodes[id].hands['32o'].ev[1],-3.7314);
  const {variants}=potData(l.sections[0].potStudy);
  assert.deepEqual(variants[1].pots.map(p=>p.amount),[17,20]);
  assert.deepEqual(variants[3].pots.map(p=>p.amount),[17,24,4]);
  assert.deepEqual(variants[3].pots[2].eligible,['SB','BB']);
});

test('AQo first faces BB and then SB with the same eight behind, preserving all card collisions',()=>{
  const k='button-queen',l=lesson(k),bb=first+'-C-F',sb=first+'-C';
  assert.equal(l?.nodeIds[0],bb+'-R12');
  assert.equal(l.holding,'AsQd');
  assert.ok(l.nodeIds.includes(sb+'-R14-F'));
  const lines=[[bb,'R12'],[sb,'R14']];
  assert.deepEqual(values(k,0),[13.5,14,16,16,29.5,30]);
  const shares=['AA KK QQ AKs AKo','AJo KQo','AQs AQo'].flatMap(group=>lines.map(([id,act])=>{
    const {mass,rows}=deals(l.holding,id,act),pos=nodes[id].actor;
    const part=rows.filter(r=>group.split(' ').includes(r.hands[pos])).reduce((a,r)=>a+r.weight,0);
    return +(100*part/mass).toFixed(2);
  }));
  assert.deepEqual(shares,[23,56.2,18.23,0,8.39,20.5]);
  assert.deepEqual(values(k,1),shares);
  assert.deepEqual(values(k,2),[49.45,37.26,51.96,40.55,41.71,28.61]);
  assert.equal(l.sections[0].chart.unit,'bb');
  assert.equal(chartColor(l.sections[1].chart,0),null);
});

test('the BB leaves a narrow AQo mix with EV below folding and a tiny but profitable AQs response',()=>{
  const k='button-queen',l=lesson(k);
  assert.equal(l?.nodeIds[0],first+'-C-F-R12');
  assert.deepEqual(values(k,3),[28.07,0,100,0,0,0]);
  assert.deepEqual(values(k,4),[-.03002,-1.51731,.39545,-.94046,-1.23826,-3.09246]);
  assert.deepEqual(values(k,5),[7.59,.03,11.96]);
  assert.equal(chartColor(l.sections[3].chart,0),actionColors.call);
  assert.equal(chartColor(l.sections[4].chart,0),null);
  const n=nodes[l.nodeIds[0]];
  assert.equal(n.hands.AQs.reach,.0344);
  assert.deepEqual(n.hands['99'].freq,[.9998,.0002]);
});

test('SB flats before a shove retain eighteen solved hands and do not assign responses to sparse AJo, A4s or 77',()=>{
  const id=first+'-F-C-R14',n=nodes[id],sb=nodes[first+'-F'];
  assert.ok(lesson('jack').nodeIds.includes(id));
  assert.equal(Object.keys(n.hands).length,18);
  const missing=Object.entries(sb.hands).filter(([h,r])=>r.freq[1]&&!n.hands[h]);
  assert.deepEqual(missing.map(([h,r])=>[h,+(r.reach*r.freq[1]).toFixed(4)]).sort(),
    [['77',.0012],['A4s',.0028],['AJo',.0024]]);
  assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[1]).sort(),['AA','AKs','KK','QQ']);
  assert.equal(n.hands.ATo.ev[1],-2.22713);
  assert.equal(lesson('jack').focusByNode[id],'ATo');
});

test('SB first pays four or eight, then both lines end in 13 and 20 if SB calls BB',()=>{
  const k='small-fives',l=lesson(k),flat=first+'-F-C',raise=first+'-F-R8';
  assert.equal(l?.nodeIds[0],flat+'-R14');
  assert.equal(l.holding,'5h5d');
  assert.ok(l.nodeIds.includes(raise+'-R14'));
  assert.deepEqual(values(k,0),[10,13,20,6,13,20]);
  const fold=potData({id:raise,calls:[]}).variants[0];
  assert.deepEqual(fold.refund,{seat:'BB',amount:6});
  assert.deepEqual(fold.pots.map(p=>p.amount),[13,8]);
  assert.deepEqual(fold.pots[1].eligible,['BB']);
  assert.deepEqual(values(k,1),[29.49,39.17,2.73,60.17,99.98,0,67.6,8.82]);
  assert.equal(chartColor(l.sections[1].chart,0),actionColors.jam);
  const groups=['AA KK QQ JJ TT 99 88 77 66','AKs AKo','AJo KQo'];
  const data=[flat,raise].map(id=>deals(l.holding,id,'R14'));
  const shares=groups.flatMap(group=>data.map(({mass,rows})=>{
    const part=rows.filter(r=>group.split(' ').includes(r.hands.BB)).reduce((s,r)=>s+r.weight,0);
    return +(100*part/mass).toFixed(2);
  }));
  assert.deepEqual(shares,[28.89,59.18,12.46,21.95,16.74,1.66]);
  assert.deepEqual(values(k,2),shares);
});

test('55 loses both last calls and the visible raises to eight cannot reconstruct the whole response',()=>{
  const k='small-fives',l=lesson(k),name=first+'-F-R8-R14';
  assert.ok(l?.nodeIds.includes(name));
  assert.deepEqual(values(k,3),[43.89,34.07,35.1,31.84,33.48,30.1]);
  assert.deepEqual(values(k,4),[-1.61135,-.8972,-2.37723,-.94071,-3.08849,-1.52746]);
  assert.deepEqual(values(k,5),[19.97,55.56]);
  assert.equal(chartColor(l.sections[5].chart,1),actionColors.call);
  const n=nodes[name],sb=nodes[first+'-F'];
  const omitted=Object.entries(sb.hands).filter(([h,t])=>t.freq[2]&&!n.hands[h]);
  assert.deepEqual(omitted.map(([h])=>h).sort(),['33','66','AJo','AQo','KK']);
  const visible=Object.values(n.hands);
  assert.equal(visible.length,11);
  const mass=visible.reduce((t,h)=>t+h.reach,0);
  assert.equal(+mass.toFixed(4),4.9728);
  assert.equal(+omitted.reduce((s,[h,t])=>s+t.reach*t.freq[2],0).toFixed(4),.1086);
  assert.equal(+(100*visible.reduce((t,h)=>t+h.reach*h.freq[1],0)/mass).toFixed(2),56.02);
  assert.equal(n.hands['99'].freq[1],.9973);
  assert.equal(nodes[first+'-F-C-R14'].hands['99'],undefined);
});
