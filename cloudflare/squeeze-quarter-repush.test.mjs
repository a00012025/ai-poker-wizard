import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {riverOutcomes} from './study/runout.js';
import {responsePath} from './study/content/preflop/squeeze-quarter-overcall.js';
import {quarterRepush} from './study/content/preflop/squeeze-quarter-repush.js';

const afterSmall='sq25-SB-R7.1-BB',small=nodes[afterSmall].parent;
const afterCo=['BTN','SB','BB'].map(seat=>'sq25-CO-R7.1-'+seat);
const co=nodes[afterCo[0]].parent;
const page=key=>quarterRepush.find(l=>l.id==='squeeze-quarter-'+key);
const values=(l,i)=>l.sections[i].chart.rows.map(row=>row[1]);

test('BB has no flat against the SB squeeze and a 13.3bb pot, unlike the opener or the CO squeeze',()=>{
  const l=page('ten-block'),n=nodes[afterSmall];
  assert.equal(n.line[0],'F-R2.1-F-F-C-F-R7.1');
  assert.deepEqual(n.actions.map(a=>a.code),['F','RAI']);
  assert.equal(n.pot,13.3);
  assert.equal(nodes[small].hands.QQ.freq[2],0);
  assert.equal(nodes['sq25-SB-R7.1-UTG+1'].hands.TT.freq[1],.345);
  assert.ok(l);
  assert.equal(l.nodeIds[0],afterSmall);
  assert.equal(l.holding,'TsTd');
  assert.deepEqual(values(l,0),[0,99.5,6.5,100]);
  assert.deepEqual(values(l,1),[-.196,.043,-.087,1.002]);
  assert.deepEqual(values(l,2),[37.3,55.2,60.2]);
  assert.deepEqual(values(l,3),[45.13,42.82]);
  assert.match(l.sections[3].chart.insight,/單挑/);
});

test('TT removes the T in ATo, KTs and QTs, but neither pair reduces the absolute mass of JJ or better',()=>{
  const l=page('ten-block');
  assert.ok(l);
  assert.deepEqual(values(l,4),[1.59,3.18,.49,.98,.09,.18,1.76,.88,.24,.12]);
  assert.deepEqual(values(l,5),[27.28,28.625,11.22,11.22]);
  assert.deepEqual(values(l,6),[41.13,39.2]);
  assert.deepEqual(values(l,7),[23.22,22.68]);
  assert.match(l.sections[7].chart.insight,/小盲/);
  assert.deepEqual(l.sections.slice(4,8).map(s=>s.chart.unit),[' 組',' 組','%','%']);
});

test('over the CO squeeze, A5s and KQs keep different blockers at three prices despite nearly equal showdown equity',()=>{
  const l=page('five-queen');
  assert.deepEqual(afterCo.map(k=>nodes[k].pot),[13.8,13.8,13.8]);
  assert.deepEqual(afterCo.map(k=>nodes[k].line[0]),['F-R2.1-F-C-R7.1','F-R2.1-F-C-R7.1-F','F-R2.1-F-C-R7.1-F-F']);
  assert.ok(l);
  assert.equal(l.nodeIds[0],afterCo[2]);
  assert.equal(l.holding,'As5s');
  assert.ok([co,...afterCo].every(k=>l.nodeIds.includes(k)));
  assert.deepEqual(values(l,0),[25,24.5,24]);
  assert.deepEqual(values(l,1),[1.5,32,45,0,35.5,16.5]);
  assert.deepEqual(values(l,2),[-.043,-.027,.032,-.071,-.012,.037]);
  assert.deepEqual(values(l,3),[34.66,34.69]);
  assert.deepEqual(values(l,4),[3,6,6,3,4.44,2.22,3.96,1.98]);
  assert.deepEqual(values(l,5),[13.34,17,33.29,13.9,33.03,43.82]);
  assert.deepEqual(values(l,7),[36.67,35.63,34.57]);
  assert.deepEqual(values(l,8),[19.55,19.07,18.62]);
  assert.match(l.sections[7].chart.insight,/假設/);
});

test('KQs makes two pair on the turn but the last two queens cannot beat a set of kings',()=>{
  const l=page('five-queen'),deal=opp=>riverOutcomes('Kh8d3cQh','KsQs',opp);
  const aces=deal('AdAc'),kings=deal('KdKc');
  assert.equal(aces.length,44);
  assert.equal(aces.filter(r=>r.result===1).length,36);
  assert.ok(kings.every(r=>r.result===-1));
  assert.deepEqual(kings.filter(r=>r.card.startsWith('Q')).map(r=>r.hero.category),[6,6]);
  assert.deepEqual(values(l,6),[36,0]);
  assert.match(l.sections[6].paragraphs.join(''),/K❤️8🔷3☘️.*Q❤️/);
});

const firstReply=['UTG+1','CO','SB'].map(a=>'quarter-SB-BB-push-'+a);
test('only folds lead to the next seat, retaining the 2.1bb caller and the 7.1bb squeezer at different prices',()=>{
  const [early,paid,last]=firstReply.map(k=>nodes[k]),l=page('three-folds');
  const start=nodes[afterSmall].line[0]+'-RAI';
  assert.deepEqual([early,paid,last].map(n=>n.line[0]),[start,start+'-F',start+'-F-F']);
  assert.deepEqual([early,paid,last].map(n=>n.pot),[37.3,37.3,37.3]);
  assert.deepEqual(early.hands.AKo,{reach:12,freq:[.5,.5],ev:[.015,.015]});
  assert.ok(!paid.hands.TT&&!paid.hands.AKo);
  assert.equal(nodes[nodes[small].parent].hands.TT.freq[1],0);
  assert.deepEqual(Object.keys(paid.hands).filter(h=>paid.hands[h].freq[1]).sort(),['AA','JJ','KK','QQ']);
  assert.deepEqual(['ATo','KTs','QTs','Q9s','K9s'].map(h=>last.hands[h].freq[1]),[0,0,1,0,0]);
  assert.ok(l&&firstReply.every(id=>l.nodeIds.includes(id)));
  assert.deepEqual(values(l,0),[22.9,22.9,17.9]);
  assert.deepEqual(values(l,1),[-3.006,-1.275,.132,0,2.121]);
  assert.deepEqual(values(l,2),[-1.958,.758,4.455,-2.487]);
  assert.deepEqual(values(l,3),[-1.413,-.042,.12,-1.166,-1.432]);
  assert.deepEqual(values(l,4),[2.088,1,.438,.18]);
  assert.deepEqual(values(l,5),[10.784,11.872,16.538,16.796]);
  assert.deepEqual(values(l,6),[87.58,87.99,80.59,80.97,32.33,33.93,48.26,47.04]);
  assert.deepEqual(values(l,7),[4.299,4.513,4.953,4.959]);
  assert.deepEqual(values(l,8),[33.76,32.52,34.72,28.98]);
  assert.equal(l.sections[6].chart.unit,'%');
  assert.equal(l.sections[7].chart.unit,'bb');
});

test('SB can close with QTs even though fewer combinations reach 7.1 than with KTs',()=>{
  const n=nodes[firstReply[2]],l=page('queen-ten');
  assert.deepEqual(n.hands.QTs.ev,[.062,.182]);
  assert.deepEqual(n.hands.KTs.ev,[.062,.02]);
  assert.ok(l);
  assert.equal(l.nodeIds[0],firstReply[2]);
  assert.deepEqual(values(l,0),[.176,.984,.72,.104]);
  assert.deepEqual(values(l,1),[.12,-.042,-.113,.524]);
  assert.deepEqual(values(l,2),[16,12,5.97,5.97]);
  assert.deepEqual(values(l,3),[39.32,30.23,48.01,47.4]);
  assert.deepEqual(values(l,4),[33.21,30.88,32.76,33.62]);
  assert.deepEqual(values(l,5),[.43,.12,.183,-.042]);
  assert.deepEqual(values(l,6),[33.21,31.35,30.56,30.22]);
  assert.deepEqual(values(l,7),[32.64,32.35,32.22,33.38]);
});

const buttonReply=['SB','BB','UTG+1','HJ','CO'].map(a=>'quarter-CO-BTN-push-'+a);
test('the five seats face only BTN and the previous player has folded at each move',()=>{
  const l=page('button-ace'),start=nodes[afterCo[0]].line[0]+'-RAI';
  const [sb,bb,utg,hj,end]=buttonReply.map(k=>nodes[k]);
  for(const [i,id] of buttonReply.entries()){
    assert.equal(nodes[id].line[0],start+'-F'.repeat(i));
    assert.equal(nodes[id].pot,38.8);
  }
  assert.deepEqual([sb,bb,utg,end].map(n=>n.hands.AKo.freq[1]),[0,0,0,1]);
  assert.ok(!hj.hands.AKo&&!hj.hands.AKs);
  assert.equal(hj.hands.JJ.freq[1],0);
  assert.ok(l&&buttonReply.every(k=>l.nodeIds.includes(k)));
  assert.equal(l.nodeIds[0],buttonReply[0]);
  assert.deepEqual(values(l,0),[38.7,38.22,37.12,37.12,31.57]);
  assert.deepEqual(values(l,1),[-2.568,-2.224,.038,.218]);
  assert.deepEqual(values(l,2),[42.85,45.67,38.45]);
  assert.deepEqual(values(l,3),[97.65,96.55,97.16]);
  assert.deepEqual(values(l,4),[-1.791,-.99,2.152,2.865]);
  assert.deepEqual(values(l,5),[6,4.296,6,1.716,6,1.656]);
  assert.deepEqual(values(l,6),[3.138,2.668,2.649,4.335,5.888,-1.719]);
  assert.deepEqual(values(l,7),[19.536,19.536,13.968,16.844]);
  assert.deepEqual(values(l,8),[32.94,28.92,30.26]);
});

const overCo=['BTN','SB','BB'].map(jam=>['UTG+1','HJ','CO'].map(s=>'quarter-CO-'+jam+'-push-'+s));
test('HJ calls JJ after a BB shove but folds the same hand after BTN shoves',()=>{
  const l=page('flat-jacks'),[btn,,bb]=overCo;
  assert.equal(nodes[bb[1]].line[0],'F-R2.1-F-C-R7.1-F-F-RAI-F');
  assert.deepEqual([nodes[bb[0]],nodes[bb[1]]].map(n=>n.hands.JJ.freq[1]),[0,1]);
  assert.deepEqual([btn,bb].map(ids=>nodes[ids[1]].hands.JJ.reach),[1.32,1.32]);
  assert.ok(l&&[...btn,...bb].every(k=>l.nodeIds.includes(k)));
  assert.equal(l.nodeIds[0],bb[1]);
  assert.equal(l.holding,'JsJd');
  assert.deepEqual(values(l,0),[61.7,61.2,60.7]);
  assert.deepEqual(values(l,1),[0,2.64,6]);
  assert.deepEqual(values(l,2),[38.45,42.3,45.19]);
  assert.deepEqual(values(l,3),[38.45,39.8,39.88]);
  assert.deepEqual(values(l,4),[.824,4.531,-.99,1.75]);
  assert.deepEqual(values(l,5),[-1.791,-.99,-.317,1.75]);
  assert.deepEqual(values(l,6),[-2.125,-2.963,-2.087,-1.521]);
  assert.deepEqual(values(l,7),[4.335,7.705]);
  assert.ok(overCo[1].slice(0,2).every(k=>l.nodeIds.includes(k)));
  assert.deepEqual(values(l,8),[-1.328,.643,6.325]);
});

test('the SB shove leaves four callers, and only CO can mix AQo after three folds',()=>{
  const l=page('last-queen'),line=['quarter-CO-SB-push-BB',...overCo[1]],closers=overCo.map(a=>a.at(-1));
  for(const [i,k] of line.entries()){
    assert.equal(nodes[k].line[0],'F-R2.1-F-C-R7.1-F-RAI'+'-F'.repeat(i));
    assert.equal(nodes[k].pot,38.3);
  }
  assert.deepEqual(line.map(k=>nodes[k].hands.AQo.freq[1]),[0,0,0,.12917]);
  assert.deepEqual(line.map(k=>nodes[k].hands.JJ.freq[1]),[0,0,1,1]);
  assert.deepEqual(nodes[co].hands.AQo.freq,[0,0,.48,.52]);
  assert.ok(closers.every(k=>!nodes[k].hands.AQs&&nodes[k].hands.AQo.reach===5.76));
  assert.ok(l&&[...line,...closers,...afterCo,co].every(k=>l.nodeIds.includes(k)));
  assert.equal(l.nodeIds[0],closers[1]);
  assert.equal(l.holding,'AsQd');
  assert.deepEqual(values(l,0),[.48,5.76,5.76,0]);
  assert.deepEqual(values(l,1),[-8.031,-7.055,-6.672,-.102]);
  assert.deepEqual(values(l,2),[3,3,9,3,2,6]);
  assert.deepEqual(values(l,3),[.045,.96,1.35,0,1.065,.495,0,2.64,6]);
  assert.deepEqual(values(l,4),[37.45,32.73,30.12]);
  assert.deepEqual(values(l,5),[29.35,32.49,33.18,29.29,30.34,31.45,29.35,31.67,31.44]);
  assert.deepEqual(values(l,6),[31.57,31.85,32.14,28.54,31.67,32.1]);
  assert.deepEqual(values(l,7),[0,.744,1.296]);
  assert.deepEqual(values(l,8),[5.888,6.523,6.045,-1.719,-.102,-.02,-3.969,-2.199,-1.831]);
});

test('SB is the only caller in a different set of deals than those ending in three folds',()=>{
  // Independent count: fix both BB cards and one SB combination, then
  // use pairedMass for UTG+1 and CO. Sum over SB, including its reach.
  const cases=[
    ['TsTd',.8758154581300857,.8058685582830579,.48261619023477326],
    ['9s9d',.8799429416107137,.8096617390250941,.47037164143588056],
  ];
  for(const [cards,one,two,onlySmall] of cases){
    const folds=responsePath(cards,firstReply,'FFF'),call=responsePath(cards,firstReply,'FFC');
    for(const [i,w] of [one,two,onlySmall].entries())assert.ok(Math.abs(w-call[i])<1e-10);
    assert.ok(Math.abs(folds[2]+call[2]-two)<1e-10);
  }
  assert.throws(()=>responsePath('TsTd',firstReply,'CFF'),/line/);
});

const [opener,flat]=firstReply,afterCall=opener+'-C';
const fourRoutes={
  FF:firstReply,
  CF:[opener,afterCall,opener+'-C-F'],
  FC:[opener,flat,flat+'-C'],
  CC:[opener,afterCall,opener+'-C-C'],
};
const finishes=Object.values(fourRoutes).map(seq=>seq.at(-1));
test('one BB hand has a single denominator across all eight legal call and fold paths',()=>{
  const l=page('three-folds');
  // CO's QQ reach is 2.676 after a fold, 2.664 after a call. Hold reach
  // fixed, then use each hand's actual frequency after the earlier move.
  assert.deepEqual([flat,afterCall].map(k=>nodes[k].hands.QQ.reach),[2.676,2.664]);
  for(const [holding,expected] of [
    ['TsTd',[.3232523680482849,.60030923786511,.07437257127308533,.002065822813519867]],
    ['9s9d',[.3392900975892139,.5892685689060214,.069541521842664,.0018998116621015118]],
  ]){
    const totals=Array(4).fill(0);
    for(const [prefix,ids] of Object.entries(fourRoutes))for(const action of ['F','C']){
      const line=prefix+action;
      totals[line.split('C').length-1]+=responsePath(holding,ids,line)[2];
    }
    for(const [i,x] of totals.entries())assert.ok(Math.abs(x-expected[i])<1e-10,holding+' '+i+' callers');
    assert.ok(Math.abs(totals.reduce((a,b)=>a+b,0)-1)<1e-10);
  }
  assert.ok(Object.values(fourRoutes).flat().every(id=>l.nodeIds.includes(id)));
  assert.deepEqual(values(l,9),[32.33,33.93,60.03,58.93,7.44,6.95,.21,.19]);
});

test('SB closes for 17.9 at the same price after either lone caller but JJ changes direction',()=>{
  const l=page('paid-small-jacks'),start=nodes[afterSmall].line[0]+'-RAI';
  for(const [prefix,ids] of Object.entries(fourRoutes)){
    const n=nodes[ids[2]];
    assert.equal(n.actor,'SB');
    assert.equal(n.line[0],start+'-'+prefix.split('').join('-'));
    assert.equal(n.hands.JJ.reach,1.26);
  }
  assert.deepEqual(finishes.map(k=>nodes[k].pot),[37.3,60.2,60.2,83.1]);
  assert.deepEqual(finishes.map(k=>nodes[k].hands.JJ.freq[1]),[1,.91429,0,0]);
  assert.equal(nodes[small].hands.JJ.freq[2],.21);
  assert.ok(l&&Object.values(fourRoutes).flat().every(id=>l.nodeIds.includes(id)));
  assert.equal(l.nodeIds[0],finishes[1]);
  assert.equal(l.holding,'JsJd');
  assert.deepEqual(values(l,0),[32.43,22.92,22.92,17.72]);
  assert.deepEqual(values(l,1),[18,9.732,10,0,.97,.376]);
  // Include the folded seat's cards in the joint deal, never in QQ+ at showdown.
  assert.deepEqual(values(l,2),[33.9,75.4,96.75,100,10.2,26.24,48.64,63.2]);
  assert.deepEqual(values(l,3),[8.484,1.091,-4.948,-3.659]);
  assert.deepEqual(values(l,4),[1.091,-4.948,-.452,-4.808,-.52,-3.596]);
  assert.equal(l.sections[3].chart.unit,'bb');
});

test('against AA and JJ, the other jacks are unavailable, unlike the other sixes',()=>{
  const l=page('paid-small-jacks'),board='9s5d2hQc';
  assert.equal(nodes[afterSmall].hands.AA.freq[1],1);
  assert.deepEqual(['JJ','KK'].map(h=>nodes[flat].hands[h].freq[1]),[1,1]);
  assert.deepEqual(['JJ','66'].map(h=>nodes[finishes[2]].hands[h].reach),[1.26,.06]);
  // Intersect two heads-up runouts independently of the three-hand evaluator.
  for(const [hero,coCards,outs] of [
    ['JsJd','JhJc',[]],['6s6d','JhJc',['6c','6h']],
    ['JsJd','KhKc',['Jc','Jh']],['6s6d','KhKc',['6c','6h']],
  ]){
    const vsCo=new Map(riverOutcomes(board,hero,coCards).map(row=>[row.card,row.result]));
    const legal=riverOutcomes(board,hero,'AsAd').filter(row=>vsCo.has(row.card));
    assert.equal(legal.length,42);
    const wins=legal.filter(row=>Math.min(row.result,vsCo.get(row.card))>0);
    assert.deepEqual(wins.map(row=>row.card).sort(),outs);
    assert.ok(legal.every(row=>Math.min(row.result,vsCo.get(row.card))!==0));
  }
  assert.ok(l);
  assert.deepEqual(values(l,5),[0,2,2,2]);
  assert.equal(l.sections[5].chart.unit,' 張');
  assert.match(l.sections[5].paragraphs.join(''),/9♠️5🔷2❤️Q☘️/);
});

test('CO cannot call JJ once UTG+1 has called, and SB folds AKs only after both calls',()=>{
  const l=page('paid-small-jacks'),paid=nodes[afterCall];
  assert.equal(paid.actor,'CO');
  assert.equal(paid.line[0],nodes[opener].line[0]+'-C');
  assert.deepEqual([flat,afterCall].map(k=>nodes[k].hands.JJ.freq[1]),[1,0]);
  assert.equal(paid.hands.QQ.freq[1],.98649);
  assert.deepEqual(finishes.map(k=>nodes[k].hands.AKs.freq[1]),[1,1,1,0]);
  assert.equal(nodes[finishes[3]].hands.KK.freq[1],.97576);
  assert.ok(l);
  assert.deepEqual(values(l,6),[.758,-4.72,4.455,1.394,13.189,11.305]);
  assert.deepEqual(values(l,7),[8.84,3.278,1.77,-1.643]);
  assert.deepEqual(values(l,8),[14.1,16.1,21.5,55.78]);
  assert.deepEqual(values(l,9),[5.89,15.38,28.3,47.91]);
  assert.equal(l.sections[9].chart.unit,'%');
});

test('the reader opens the intended action with a reachable hand and sees every comparison in Markdown',()=>{
  for(const l of quarterRepush){
    const entry=articleById.get(l.id),{controls}=lessonStudy(l);
    assert.ok(entry,l.id);
    assert.equal(controls.nodeIds[0],l.nodeIds[0]);
    assert.equal(controls.examples[0],l.focus);
    const text=articleText(entry);
    for(const [i,id] of controls.nodeIds.entries()){
      assert.equal(nodes[id].mode,'ChipEV');
      assert.deepEqual(nodes[id].stacks,Array(8).fill(25));
      assert.ok(nodes[id].hands[controls.examples[i]].reach>0,id);
      assert.ok(text.includes('/spot/'+id),id);
    }
    for(const {chart:c} of l.sections){
      assert.ok(text.includes(c.label)&&text.includes(c.insight),c.label);
      for(const [label,v] of c.rows)assert.ok(text.includes(label)&&text.includes(Number(v.toFixed(5))+c.unit),label);
    }
  }
});
