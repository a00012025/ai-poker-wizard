import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {ranks,classes,handClass} from './study/hand-classes.js';
import {lessonSequence} from './study/learning.js';
import {readerData} from './study/reader.js';
import {replay} from './study/notation.js';
import {studyText} from './study/documents.js';
import {approachState} from './study/approach-model.js';
import {approachShove} from './study/content/icm/approach-shove.js';

const root=['s17636','t9572','t9524','t11588','t11601'];
const table=[8026,9572,9524,11588,11601];
const co=root.map(t=>t+'-CO');
const button=table.map(t=>'fu-'+t+'-CO-R20-BTN');
const blind=table.map(t=>'fu-'+t+'-CO-R20-SB');
const big=root.map(t=>t+'-BB-CO-jam');
const afterButton='fu-11601-BTN-R15-SB';
const small='cold-11601-CO-BTN';
const lesson=key=>{
  const l=approachShove.find(x=>x.id==='approach-shove-'+key);
  assert.ok(l,'Missing CO shove lesson '+key);
  return l;
};
const numbers=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,n])=>n));
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);
const premium=(i,from,to)=>pct(tables.find(t=>t.id===root[i]).rp[from*8+to]);
function action(id,code,hand){
  const n=nodes[id],a=n.actions.findIndex(x=>x.code===code);
  assert.ok(a>=0,id+' '+code);
  if(!hand)return pct(n.actions[a].freq);
  const {ev,freq}=n.hands[hand];
  assert.ok(Math.abs(freq.reduce((s,p)=>s+p,0)-1)<.0002);
  return {rate:pct(freq[a]),ev:ev[a]};
}
const call=(id,h)=>action(id,'C',h).rate;
const gap=(id,h,a='C',b='F')=>round(action(id,a,h).ev-action(id,b,h).ev,5);
const cards=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));

// Independently enumerate physical combinations, not suit-class sizes.
// The same fixed cards can block different fractions of two distinct prices.
function versus(id,code,hero,keep=()=>true){
  const i=nodes[id].actions.findIndex(a=>a.code===code);
  assert.ok(i>=0);
  const left=cards.filter(c=>!hero.includes(c));
  const eq=showdown.matrix[classes.indexOf(handClass(hero))];
  let mass=0,all=0,win=0;
  for(const [a,x] of left.entries())for(let b=0;b<a;b++){
    const h=handClass(x+left[b]),w=nodes[id].hands[h].freq[i];
    all+=w;
    if(!keep(h))continue;
    mass+=w;
    win+=w*eq[classes.indexOf(h)]/10000;
  }
  assert.ok(all>0);
  return {mass:round(mass),share:pct(mass/all),equity:mass?pct(win/mass):null};
}

// Directly deal two disjoint hands and filter the big blind's available
// fold weight. Independent of the lesson's per-button collision identity.
function allFold(i,hero){
  const left=cards.filter(c=>!hero.includes(c)),pairs=[];
  assert.equal(left.length,50);
  const sums=new Float64Array(50);
  const link=Array.from({length:50},()=>new Float64Array(50));
  let all=0,won=0;
  for(let a=1;a<50;a++)for(let b=0;b<a;b++){
    const h=handClass(left[a]+left[b]);
    const [btn,sb,bb]=[button[i],blind[i],big[i]].map(id=>{
      const n=nodes[id];
      return n.hands[h].freq[n.actions.findIndex(x=>x.code==='F')];
    });
    pairs.push({a,b,btn,sb});
    all+=bb;
    sums[a]+=bb;
    sums[b]+=bb;
    link[a][b]=link[b][a]=bb;
  }
  for(const first of pairs)for(const second of pairs){
    const {a,b,btn}=first,{a:c,b:d,sb}=second;
    if(c===a||c===b||d===a||d===b)continue;
    const remaining=all-sums[a]-sums[b]-sums[c]-sums[d]+link[a][b]+link[c][d]+
      link[a][c]+link[a][d]+link[b][c]+link[b][d];
    won+=btn*sb*remaining;
  }
  return pct(won/(1225*1128*1035));
}

test('readers and Markdown start at the native price and cover the same seat and exact table',()=>{
  for(const [key,id,h,hero,villain] of [
    ['pressure',co[4],'JTs',4,6],['button',button[4],'88',5,4],
    ['blind',blind[4],'88',6,4],['source',afterButton,'88',6,5],
  ]){
    const l=lesson(key),ids=lessonSequence(l),data=readerData(l);
    assert.equal(ids[0],id);
    assert.equal(new Set(ids).size,ids.length);
    assert.equal(data.lesson.examples[0],h);
    assert.equal(data.rows[0].actor,nodes[id].positions[hero]);
    assert.deepEqual(l.pressurePreset,{track:'far',remaining:152,hero,villain});
    if(l.approachStudy)assert.equal(approachState(l.approachStudy.split('/')).current.id,id);
    for(const x of ids){
      const n=nodes[x];
      assert.deepEqual(n.stacks,[45,50,35,25,40,20,10,15]);
      assert.equal(n.board,'');
      assert.equal(n.actor,replay(n).next);
      assert.equal(n.gametype,nodes[co.find(c=>nodes[c].stage===n.stage)].gametype);
    }
    const md=studyText('/study/spot/'+id+'/'+h);
    assert.ok(md.includes(nodes[id].url));
    assert.ok(md.includes(nodes[id].unit));
    for(const {paragraphs,chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('all three fold paths are sequential, priced to 20bb and mutually card-compatible',()=>{
  const [push,respond,pressure,folds,ace,ev]=numbers('pressure');
  for(const [i,z] of co.entries()){
    const ids=[z,button[i],blind[i],big[i]];
    assert.deepEqual(ids.map(x=>nodes[x].actor),['CO','BTN','SB','BB']);
    assert.deepEqual(ids.map(x=>nodes[x].line[0]),['F-F-F-F','F-F-F-F-R20','F-F-F-F-R20-F','F-F-F-F-R20-F-F']);
    assert.ok(ids.every(x=>lesson('pressure').nodeIds.includes(x)));
    assert.equal(nodes[z].actions.find(a=>a.code==='R20').jam,true);
    for(const x of ids.slice(1)){
      assert.deepEqual(nodes[x].actions.map(a=>a.code),['F','C']);
      assert.equal(nodes[x].pot,22.5);
      assert.equal(Object.values(nodes[x].hands).reduce((s,r)=>s+r.reach,0),1326);
    }
  }
  assert.deepEqual(push,co.map(id=>action(id,'R20')));
  assert.deepEqual(respond,blind.map(id=>action(id,'C')));
  assert.deepEqual(pressure,[1,4].flatMap(i=>[premium(i,4,6),premium(i,6,4)]));
  assert.deepEqual(folds,co.map((_,i)=>allFold(i,'JsTs')));
  assert.deepEqual(ace,['As4d','As5d','As6d','4d4c'].map(h=>allFold(4,h)));
  assert.deepEqual(ace,[79.16,79.16,79.16,74.96]);
  assert.deepEqual(ev,['A4o','A5o','A6o','44'].map(h=>gap(co[4],h,'R20','R2')));
  assert.ok(ev[1]>0&&ev[2]<0&&ev[3]>.06);
});

test('reraising and calling cost 20bb but face different CO ranges and very different EVs',()=>{
  const [price,groups,eq,dominated,ev]=numbers('button');
  assert.equal(nodes[small].parent,co[4]);
  assert.equal(nodes[button[4]].parent,co[4]);
  assert.deepEqual(price,[action(small,'R20','88').rate,call(button[4],'88'),call(button[4],'99')]);
  assert.deepEqual(groups,['R2','R20'].flatMap(code=>[
    versus(co[4],code,'8s8d',x=>/^(AA|KK|QQ|JJ|TT|99)$/.test(x)).mass,
    versus(co[4],code,'8s8d',x=>/^(22|33|44|55|66|77)$/.test(x)).mass
  ]));
  assert.deepEqual(groups,[36,11.93,0,24.07]);
  assert.deepEqual(eq,['8s8d','As9s','AsTd','KsQs'].map(h=>versus(co[4],'R20',h).equity));
  assert.deepEqual(dominated,['8s8d','As9s','AsTd'].map(h=>versus(co[4],'R20',h,k=>['KTo','QTo','JTo'].includes(k)).equity));
  assert.deepEqual(ev,['88','99','A9s','ATo','KQs'].map(h=>gap(button[4],h)));
  assert.ok(eq[0]>eq[2]&&ev[0]<0&&ev[3]>0);
});

test('only three BTN classes add calling mass from 160 to 152 while SB gives up all 12 KQo',()=>{
  const l=lesson('button');
  assert.ok(l.nodeIds.includes(button[3]));
  const added=classes.map(h=>{
    const weight=id=>nodes[id].hands[h].reach*action(id,'C',h).rate/100;
    return [h,weight(button[4])-weight(button[3])];
  }).filter(([,x])=>Math.abs(x)>.00001).sort((a,b)=>b[1]-a[1]);
  assert.deepEqual(added.map(([h])=>h),['ATo','KQs','AJo']);
  assert.deepEqual(l.sections.at(-1).chart.rows,added.map(([h,w])=>[h,round(w)]));
  assert.deepEqual([3,4].map(i=>call(blind[i],'KQo')),[100,0]);
  assert.deepEqual([3,4].map(i=>call(button[i],'88')),[0,0]);
});

test('unmatched chips are returned before the three prices, then compared to different elimination risks',()=>{
  const [eights,prices,risk,path,boundary,attack]=numbers('blind');
  const ids=[button[4],blind[4],big[4]];
  assert.deepEqual(eights,ids.map(id=>call(id,'88')));
  assert.deepEqual(prices,[20/42.5,9.5/22,14/31.5].map(pct));
  assert.deepEqual(risk,[3,4].flatMap(i=>[premium(i,6,4),premium(i,7,4)]));
  assert.deepEqual(path,blind.slice(1).map(id=>gap(id,'88')));
  assert.deepEqual(boundary,['77','88','99','A9s'].map(h=>gap(blind[4],h)));
  const reply='cold-11601-CO-back';
  assert.equal(nodes[reply].line[0],'F-F-F-F-R2-F-R10-F');
  assert.deepEqual(attack,[action('cold-11601-CO-SB','R10','88').rate,
    action('cold-11601-CO-BB','F'),action(reply,'F'),call(reply,'77')]);
  assert.equal(nodes[reply].hands['77'].reach,6);
});

test('the same small-blind cost faces two ranges with different proportions of overcards',()=>{
  const [calls,more,parts,match,margin,edge]=numbers('source');
  const seats=[blind[4],afterButton],opener=[co[4],'t11601-BTN'];
  assert.deepEqual(seats.map(id=>nodes[id].pot),[22.5,17.5]);
  assert.deepEqual(seats.map(id=>nodes[id].line[0]),['F-F-F-F-R20-F','F-F-F-F-F-R15']);
  assert.deepEqual(calls,[blind[0],'fu-8026-BTN-R15-SB',...seats].map(id=>call(id,'88')));
  const compare=(h,p)=>opener.map((id,i)=>versus(id,i?'R15':'R20',h,p));
  const over=h=>/^[AKQJT9][AKQJT9][os]$/.test(h),one=h=>/^[AKQJT9][8765432][os]$/.test(h);
  assert.deepEqual(more,[over,one].flatMap(test=>compare('8s8d',test).map(o=>o.share)));
  assert.deepEqual(parts,[over,one,k=>k.length===3&&'8765432'.includes(k[0]),k=>k.length===2]
    .map(test=>compare('8s8d',test)[0].equity));
  assert.deepEqual(match,['8s8d','As8s'].flatMap(h=>compare(h).map(o=>o.equity)));
  assert.deepEqual(margin,['88','A8s'].flatMap(h=>seats.map(id=>gap(id,h))));
  assert.deepEqual(edge,['A8s','A9o','A9s'].map(h=>gap(afterButton,h)));
  assert.ok(margin[0]<0&&margin[1]>0&&edge[0]>0&&edge[1]<0);
});

test('the 180-left comparison preserves both the sub-all-in 14.9 and full 15bb BTN offers',()=>{
  const ids=lesson('source').nodeIds;
  const replies=['fu-9524-BTN-R14.9-SB','fu-9524-BTN-R15-SB'];
  for(const id of replies)assert.ok(ids.includes(id)&&ids.includes(nodes[id].parent));
  const actions=nodes['t9524-BTN'].actions;
  assert.deepEqual(replies.map(id=>actions.find(a=>a.code===nodes[id].line[0].split('-').at(-1)).jam),[false,true]);
  assert.deepEqual(replies.map(id=>call(id,'88')),[100,100]);
  assert.deepEqual(replies.map(id=>call(id,'KTs')),[52.05,68.62]);
});
