import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import showdown from './study/showdown.json' with {type:'json'};
import {classes,ranks,handClass} from './study/hand-classes.js';
import {figure} from './study/figures.js';
import {lessonStudy} from './study/lesson-study.js';
import {approachState,inspectApproach,moveApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {cutoffShortReply} from './study/content/icm/cutoff-short-reply.js';

const source=[8026,9572,9524,11588,11601],sizes=[5,5,4.5,5,4.5];
const steps=['chip','250','180','160','152'];
const price=source.map((key,i)=>'fu-'+key+'-CO-BB-R'+sizes[i]);
const last=price.map(id=>id+'-R15');
const bb=price.map(id=>nodes[id].parent),open=bb.map(id=>nodes[id].parent);
const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));
const round=(x,n=2)=>+x.toFixed(n);
const chart=(slug,index)=>cutoffShortReply.find(l=>l.id==='cutoff-short-reply-'+slug).sections[index].chart;
const rows=(slug,index)=>chart(slug,index).rows.map(([,n])=>n);
const classCount=h=>h.length===2?6:h.endsWith('s')?4:12;

// For every legal pair of cards, multiply the earlier action frequency
// by the response frequency. This uses neither the published response
// mass nor the chart's card-removal code. The mass is checked separately.
function deal(id,hero,action,keep=()=>true){
  const n=nodes[id],idx=n.actions.findIndex(a=>a.code===action);
  assert.ok(idx>=0);
  const from=nodes[nodes[n.parent].parent];
  const prior=from.actions.findIndex(a=>a.code===n.line[0].split('-')[n.actor==='BB'?7:4]);
  assert.equal(from.actor,n.actor);
  assert.ok(prior>=0);
  const live=deck.filter(c=>!hero.includes(c));
  assert.equal(live.length,50);
  const col=showdown.matrix[classes.indexOf(handClass(hero))];
  let weight=0,won=0,total=0;
  for(const [p,x] of live.entries())for(const y of live.slice(p+1)){
    const h=handClass(x+y),row=n.hands[h];
    if(!row)continue;
    const w=from.hands[h].freq[prior]*row.freq[idx];
    total+=w;
    if(!keep(h))continue;
    weight+=w;
    won+=w*col[classes.indexOf(h)]/10000;
  }
  return {weight,total,won,equity:round(100*won/weight),share:round(100*weight/total)};
}

test('CO opens to 2 then puts BB all-in. Only completed like-price decisions are compared',()=>{
  for(const [i,id] of last.entries()){
    const n=nodes[id],p=nodes[price[i]];
    assert.equal(n.actor,'BB');
    assert.equal(n.depth,15);
    assert.equal(n.pot,16.5+sizes[i]);
    assert.equal(n.parent,price[i]);
    assert.deepEqual(n.stacks,[45,50,35,25,40,20,10,15]);
    assert.equal(n.line[0],'F-F-F-F-R2-F-F-R'+sizes[i]+'-R15');
    assert.equal(n.unit,i?'GTOW EV':'bb');
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    assert.ok(n.actions[1].jam);
    assert.equal(p.actions[2].code,'R15');
    assert.ok(p.actions[2].jam);
    assert.ok(cutoffShortReply.some(l=>l.nodeIds.includes(id)),id);
    for(const [after,before,idx] of [[p,nodes[open[i]],1],[n,nodes[bb[i]],2]]){
      assert.equal(Object.keys(before.hands).length,169);
      assert.deepEqual(before.stacks,n.stacks);
      for(const [h,row] of Object.entries(after.hands)){
        const reach=classCount(h)*before.hands[h].freq[idx]*row.freq.reduce((s,x)=>s+x,0);
        assert.ok(Math.abs(row.reach-reach)<.0000051,id+' '+after.actor+' '+h);
      }
    }
  }
  for(const lesson of cutoffShortReply){
    assert.equal(handClass(lesson.holding),lesson.focus);
    const {nodeIds,examples}=lessonStudy(lesson).controls;
    const i=last.indexOf(nodeIds[0]);assert.ok(i>=0);
    const route=lesson.approachStudy.split('/'),s=approachState(route),d=inspectApproach(s);
    assert.equal(d.current.id,nodeIds[0]);
    assert.equal(d.priceChange,false);
    assert.equal(lesson.focus,examples[0]);
    assert.equal(lesson.focus,route[4]);
    assert.equal(d.reference.id,last[steps.indexOf(route[6])]);
    assert.notEqual(d.current.id,d.reference.id);
    assert.deepEqual(d.price,{cost:15-sizes[i],refund:0,final:31.5,behind:[],closed:true});
    assert.deepEqual(d.points.map(p=>p.id),last.filter((_,j)=>sizes[i]===sizes[j]));
    assert.deepEqual(d.exposure,{effective:15,left:0,behind:[]});
    if(sizes[i]===5){
      const at=inspectApproach(moveApproach(s,{hand:'ATs'}));
      assert.deepEqual(at.points.map(p=>p.rate),[1,1,1]);
      assert.deepEqual(d.points.map(p=>p.rate),lesson.focus==='A2o'?[null,0,0]:[.0002,null,0]);
    }
    const text=approachText(route);
    for(const ref of [d.current,d.reference]){
      assert.ok(text.includes('/study/spot/'+ref.id+'/'+lesson.focus));
      assert.ok(nodes[ref.id].hands[lesson.focus]?.reach>0);
    }
    assert.deepEqual(lesson.pressurePreset,{track:'far',remaining:+steps[i],hero:7,villain:4});
    for(const point of d.points){
      const j=last.indexOf(point.id);
      for(const id of [point.id,price[j],bb[j],open[j]])assert.ok(nodeIds.includes(id),id);
    }
    for(const [j,k] of nodeIds.entries()){
      assert.ok(nodes[k].hands[examples[j]]?.reach>0,k+' '+examples[j]);
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.after<paragraphs.length);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)));
      assert.equal(new Set(chart.rows.map(r=>r[0])).size,chart.rows.length);
      const html=figure(lesson,chart);
      assert.doesNotMatch(html,/NaN|undefined|Infinity/);
      const unit=chart.unit===' 個百分點'?'%':chart.unit;
      for(const [,x] of chart.rows)assert.ok(html.includes(x+unit));
    }
  }
});

test('missing BB replies are small but nonzero. Even the worst 152-player fill keeps 77 profitable against folding in chips',()=>{
  const missed=last.map((id,i)=>Object.entries(nodes[bb[i]].hands)
    .filter(([h,r])=>r.freq[2]>0&&!nodes[id].hands[h]));
  const mass=missed.map(group=>round(group.reduce((s,[h,r])=>s+classCount(h)*r.freq[2],0),4));
  assert.deepEqual(mass,[.35,.0546,.0744,.0604,.0124]);
  assert.ok(missed[4].every(([h])=>!h.includes('7')));
  const f=deal(last[4],'7s7d','F'),c=deal(last[4],'7s7d','C');
  const result=8*f.weight+31.5*c.won-13*c.weight;
  const bounds=[-13,18.5].map(x=>round((result+x*mass[4])/(f.weight+c.weight+mass[4])));
  assert.deepEqual(bounds,[2.29,2.31]);
  assert.equal(chart('ten-eight',4).unit,'bb');
  assert.equal(chart('ten-eight',5).unit,' GTOW EV');
});

test('a missing A7o is not a fold. BB totals come from the whole strategy, not a 14-hand excerpt',()=>{
  assert.equal(nodes[bb[1]].hands.A7o.freq[2],0);
  assert.equal(nodes[last[1]].hands.A7o,undefined);
  const {hands,actions}=nodes[last[0]];
  assert.equal(Object.keys(hands).length,14);
  assert.equal(actions[1].freq,.759729);
  assert.equal(hands.A7o.freq[1],.0002);
  assert.equal(hands.A7o.ev[1],-.1617);
  assert.equal(round(100*(10+hands.A7o.ev[1])/31.5),31.23);
  assert.equal(showdown.trials,250000);
  assert.deepEqual(rows('five',0),[75.97,57.19,52.52]);
  const tables=[0,3];
  assert.deepEqual(rows('five',1),tables.flatMap(i=>['As7d','AsTs'].map(h=>deal(price[i],h,'R15').equity)));
  assert.deepEqual(rows('five',2),tables.flatMap(i=>['23456','89TJQK'].map(kickers=>
    deal(price[i],'As7d','R15',h=>h.startsWith('A')&&kickers.includes(h[1])).share)));
  assert.deepEqual(rows('five',3),[5.92,3.52,16.41,2.11]);
  assert.deepEqual(rows('five',4),[-.34272,1.28711]);
});

test('A2o removes CO folds as well as jams. All AA combinations would have flatted at 250',()=>{
  const co=nodes[price[1]];
  assert.deepEqual(co.hands.AA.freq,[0,1,0]);
  assert.deepEqual(nodes[bb[0]].hands.A2o.freq,[0,.0641,0,.9359]);
  assert.equal(nodes[last[0]].hands.A2o,undefined);
  assert.deepEqual(rows('ace-two',0),[72.76,0,27.03,72.97]);
  assert.deepEqual(rows('ace-two',1),[13.54,7.02,25.28]);
  assert.deepEqual(chart('ace-two',1).colors,['fold','call','jam']);
  assert.deepEqual(rows('ace-two',2),['As2d','Ks3d'].flatMap(h=>{
    const [f,c,j]=['F','C','R15'].map(code=>deal(price[1],h,code).total);
    return [f,j].map(w=>round(100*w/(f+c+j)));
  }));
  assert.deepEqual(rows('ace-two',3),[[1,'As2d'],[1,'Ks3d'],[3,'As2d']].map(([i,h])=>deal(price[i],h,'R15').equity));
  assert.deepEqual(rows('ace-two',4),[.00046,.01618,.00847,-.00196]);
  for(const i of [1,3])assert.equal(nodes[last[i]].hands.A2o.freq[1],0);
});

test('A9s gains when the CO switches from pairs to hands with a dominated nine. A8s and A7o never cross over',()=>{
  const [a,b]=[2,4],stages=[a,b];
  assert.equal(nodes[bb[a]].hands.A7o.freq[2],0);
  assert.equal(nodes[bb[b]].hands.A8s.freq[2],0);
  assert.deepEqual(rows('ace-nine',0),[.2868,.306,.6976,3.276]);
  assert.deepEqual(rows('ace-nine',1),[165.2,204.59]);
  const pair=h=>h.length===2,nine=h=>h.length===3&&h.includes('9')&&!h.includes('A');
  assert.deepEqual(rows('ace-nine',2),stages.flatMap(i=>[pair,nine].map(group=>deal(price[i],'As9s','R15',group).share)));
  const dominated=deal(price[b],'As9s','R15',h=>h==='T9o'||h==='98o');
  assert.equal(round(dominated.weight),16.02);
  assert.equal(dominated.equity,71.16);
  assert.deepEqual(rows('ace-nine',3),stages.flatMap(i=>['As9s','As6d'].map(h=>deal(price[i],h,'R15').equity)));
  assert.deepEqual(rows('ace-nine',4),[.49096,.80919,-.4965,.48041]);
  assert.deepEqual(rows('ace-nine',5),[11.83,3.21,17.57,1.9]);
});

test('T8o and 98o fold at 152. Removing 88 affects the fold side but none of the BB calls',()=>{
  const early=nodes[last[2]],late=nodes[last[4]];
  assert.equal(early.hands['98o'],undefined);
  assert.equal(nodes[bb[2]].hands['98o'].freq[2],.0002);
  assert.deepEqual(rows('ten-eight',0),[-1.05663,-1.71373,-1.94818]);
  assert.deepEqual(Object.keys(late.hands).filter(h=>late.hands[h].freq[1]).sort(),['A9s','AA','AKs','ATs','KK','QQ']);
  assert.deepEqual(rows('ten-eight',1),[7.1,3.53,8.38,1.69]);
  const cases=['6s6d','7s7d','8s8d','JsJd'];
  const matches=cases.map(h=>{
    const call=deal(last[4],h,'C'),f=deal(last[4],h,'F');
    assert.equal(round(call.weight,4),10.0728);
    return {equity:call.equity,folds:round(f.weight),ev:round((8*f.weight+31.5*call.won-13*call.weight)/(f.weight+call.weight))};
  });
  assert.deepEqual(rows('ten-eight',2),matches.map(r=>r.equity));
  assert.deepEqual(rows('ten-eight',3),matches.map(r=>r.folds));
  assert.deepEqual(rows('ten-eight',4),matches.map(r=>r.ev));
  assert.deepEqual(rows('ten-eight',5),[-.06974,-.00445,-.02215,-.02403]);
});

test('moving only T8o and 98o to calls raises the sevens’ showdown equity but loses the uncontested 8bb',()=>{
  const f=deal(last[4],'7s7d','F'),c=deal(last[4],'7s7d','C');
  const moved=deal(last[4],'7s7d','F',h=>h==='T8o'||h==='98o');
  const calls=c.weight+moved.weight,won=c.won+moved.won;
  assert.equal(round(moved.weight,4),2.2044);
  assert.equal(round(31.5*moved.won/moved.weight-13),3.99);
  assert.equal(round(100*won/calls),30.28);
  assert.equal(round((8*(f.weight-moved.weight)+31.5*won-13*calls)/(f.weight+c.weight)),1.91);
});
