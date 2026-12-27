import test from 'node:test';
import assert from 'node:assert/strict';
import {branchTurnDraws} from './study/content/turn/branch-turn-draws.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import actions from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {turnContext} from './study/turn-context.js';
import {showdownRates} from './study/runout.js';

const [j,n]=['Jd5h3h','9h7h3d'].map(board=>'c30-BTN-'+board+'-X');
function turns(flop,price,a,b){
  const call=flop+'-vs-'+price+'-C-',free=flop+'-X-';
  return [call+a,call+b,free+a,free+b];
}
const jb=turns(j,'R1p15','Kh','2c'),nb=turns(n,'R3p15','2h','Ts');
const jt=jb.map(id=>id+'-X'),nt=nb.map(id=>id+'-X');
const find=key=>branchTurnDraws.find(l=>l.id==='branch-turn-draws-'+key);
const values=key=>find(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,d=2)=>+x.toFixed(d),pct=x=>round(x*100);
const raw=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const legal=(c,h)=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2));
const weight=rows=>rows.reduce((total,[,reach])=>total+reach,0);

function action(id,c,code){
  const i=actions[id].actions.indexOf(code);
  assert.ok(i>=0,code);
  const row=JSON.parse(actions[id].rows).find(([card])=>card===c);
  assert.ok(row?.[1]>=.005,id+' '+c);
  return {pct:row[3+i]/1000,ev:row[3+i+actions[id].actions.length]/100000};
}
const bet=(id,c)=>round(100-action(id,c,'X').pct);
const gain=(id,c,a,b='X')=>round(action(id,c,a).ev-action(id,c,b).ev,3);
const eq=(id,c)=>pct(raw(id,nodes[id].actor).find(row=>row[0]===c)[2]);

// Enumerate the legal Cartesian product, independently of jointDeal's
// removal arithmetic. Include even hands below the strategy display cutoff.
function paired(id,seat,keep){
  const other=raw(id,seat==='BTN'?'BB':'BTN');
  let selected=0,total=0;
  for(const [c,w,e] of raw(id,seat)){
    const pair=w*weight(other.filter(([x])=>legal(c,x)));
    total+=pair;
    if(keep(c,e))selected+=pair;
  }
  return pct(selected/total);
}

function remaining(id,hero,filter){
  const opp=raw(id,nodes[id].actor==='BB'?'BTN':'BB').filter(([c])=>legal(c,hero));
  const live=weight(opp.filter(([c])=>filter(c)));
  return [round(live),pct(live/weight(opp))];
}

function rivers(id,hero,others){
  const seat=nodes[id].actor==='BB'?'BTN':'BB';
  action(id,hero,'X');
  const opponents=raw(id,seat);
  for(const other of others)assert.ok(opponents.some(([c,w])=>c===other&&w>0),other);
  return Array.from(showdownRates(nodes[id].board,hero,others),x=>round(44*x));
}

test('each lesson opens the correct decision, pins both turn cards on one flop line and links to those solves in Markdown',()=>{
  assert.equal(branchTurnDraws.length,6);
  const covered=new Set();
  for(const [key,ids,roots,i,who,combo,hand] of [
    ['jacks',jt,jb,1,'BTN','JsJc','JJ'],['diamond',jt,jb,0,'BTN','Qd2d','Q2s'],
    ['wheel',jb,jb,2,'BB','Jh8h','J8s'],['exchange',nb,nb,3,'BB','8s6s','86s'],
    ['straight',nt,nb,1,'BTN','Jd8c','J8o'],['ten',nt,nb,0,'BTN','Tc5c','T5s'],
  ]){
    const l=find(key),{rows,lesson}=readerData(l),free=i>=2;
    const history=free?'X-X':roots===jb?'X-R1.15-C':'X-R3.15-C';
    assert.equal(rows[0].actor,who);
    assert.equal(lesson.nodeIds[0],ids[i]);
    assert.equal(lesson.examples[0],hand);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.deepEqual(lessonEquity(l),[ids[i],hand,'80','curve',who==='BB'?'1':'0',combo]);
    for(const id of ids.slice(free?2:0,free?4:2)){
      assert.ok(l.nodeIds.includes(id),id);
      assert.equal(nodes[id].pot,free?5.7:roots===jb?8:12);
      assert.equal(nodes[id].line[1],history);
      assert.equal(nodes[id].line[2],who==='BB'?'':'X');
      action(id,combo,'X');
    }
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.depth,30);
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.line[0],'F-F-F-F-F-R2.1-F-C');
      if(n.street==='turn')covered.add(id);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([k,n])=>k&&Number.isFinite(n)));
    }
    const {path}=turnContext(l);
    assert.deepEqual(path.split('/'),['turns',roots[i],who==='BB'?'oop':'ip','card',hand,combo,'vs',roots[i^1]]);
    const md=studyText('/study/'+path);
    const urls=Array.from(md.matchAll(/\[GTO Wizard 原解\]\(([^)]+)\)/g),m=>m[1]);
    const nine=ids[i].replace(/-(?:Kh|2c|2h|Ts)(-X)?$/,'-9c$1');
    const expected=[...ids.slice(free?2:0,free?4:2),nine].map(id=>nodes[id].url);
    assert.deepEqual(urls.toSorted(),expected.toSorted());
    for(const url of urls)assert.equal(new URL(url).searchParams.get('flop_actions'),history);
    assert.doesNotMatch(md.replaceAll(/\]\(https?:[^)]+\)/g,''),/undefined|NaN|R[13]\.15-C/);
  }
  assert.deepEqual(covered,new Set([...jb,...nb,...jt,...nt]));
});

test('top set leaves fewer one-pair jacks and more wheels than aces, but can fill up on the river',()=>{
  const [switches,jacks,wheels,outs,draws,ev]=values('jacks');
  const id=jt[1],heroes=['JsJc','AsJs','AsAc'];
  assert.deepEqual(switches,[jt[0],id].flatMap(k=>[eq(k,'JsJc'),bet(k,'JsJc')]));
  assert.deepEqual(switches,[87.36,99.9,91.55,1.6]);
  assert.deepEqual(jacks,heroes.map(c=>remaining(id,c,x=>x.includes('J')&&x[0]!==x[2]&&!/[235]/.test(x))[0]));
  assert.deepEqual(jacks,[10.7,22.83,34.97]);
  assert.deepEqual(wheels,heroes.map(c=>remaining(id,c,x=>x[0]==='A'&&x[2]==='4')[0]));
  assert.deepEqual(wheels,[5.68,4.06,2.43]);
  assert.deepEqual(outs,['6d4s','Ah4h'].flatMap(v=>['JsJc','AsAc'].map(h=>rivers(id,h,[v])[0])));
  assert.deepEqual(outs,[10,0,9,1.5]);
  assert.deepEqual(draws,['Jh8c','Jh8h'].flatMap(v=>['JsJc','AsAc'].map(h=>rivers(id,h,[v])[0])));
  assert.deepEqual(draws,[44,39,36,30]);
  assert.deepEqual(ev,[...heroes,'KsJs'].map(c=>gain(id,c,'R10')));
  assert.deepEqual(ev,[-.866,.438,.358,-.005]);
  assert.equal(action(id,'AsAc','R10').pct,99.1);
});

test('on the king the missed backdoor and two-ended draw have very different opportunities after a check',()=>{
  const [switches,outs,live,check,wheels,ev]=values('diamond');
  const id=jt[0],heroes=['Qd2d','6s4s'];
  assert.deepEqual(switches,jt.slice(0,2).flatMap(k=>heroes.map(c=>bet(k,c))));
  assert.deepEqual(switches,[99.7,1.3,0,87.4]);
  assert.deepEqual(outs,['Jc9d','Jh8c'].flatMap(v=>heroes.map(h=>rivers(id,h,[v])[0])));
  assert.deepEqual(outs,[3,8,2,6]);
  assert.deepEqual(rivers(id,'Qd2d',['6d4s','Ac4c']),[31,3]);
  assert.deepEqual(rivers(jt[1],'Kd6d',['Ac4c','6s4s']),[3,1.5]);
  assert.deepEqual(live,heroes.map(h=>remaining(id,h,x=>x.includes('4')||x.includes('6'))[1]));
  assert.deepEqual(live,[30.88,24.29]);
  const {chart,paragraphs}=find('diamond').sections[2];
  assert.equal(chart.unit,'%');
  assert.match(chart.label,/占|比例|百分比/);
  const counts=[...paragraphs.join('').matchAll(/([\d.]+) ÷ ([\d.]+)/g)].map(([,part,total])=>[+part,+total]);
  assert.deepEqual(counts,heroes.map(h=>{
    const range=raw(id,'BB').filter(([c])=>legal(c,h));
    return [round(weight(range.filter(([c])=>/[46]/.test(c)))),round(weight(range))];
  }));
  assert.deepEqual(check,heroes.flatMap(c=>[
    round(8*raw(id,'BTN').find(r=>r[0]===c)[2],3),round(action(id,c,'X').ev,3),
  ]));
  assert.deepEqual(check,[1.175,1.048,1.726,2.769]);
  assert.deepEqual(wheels,['Qd2d','Kd6d','6s4s'].map(h=>remaining(jt[1],h,x=>x[0]==='6'&&x[2]==='4')[0]));
  assert.deepEqual(wheels,[5.67,4.17,2.87]);
  assert.deepEqual(ev,[...heroes.map(c=>gain(id,c,'R4.4')), ...['Qd2d','Kd6d'].map(c=>gain(jt[1],c,'R6.65'))]);
  assert.deepEqual(ev,[.047,-.106,-.42,.103]);
});

test('after a free turn BB often checks a flush, but attacks the deuce with top pair and a flush draw',()=>{
  const [switches,blocked,outs,over,behind,ev]=values('wheel');
  const [king,two]=jb.slice(2);
  assert.deepEqual(switches,[19.58,55.91,1.6,100]);
  const heroes=['Jh8h','6d4s'];
  assert.deepEqual(blocked,heroes.map(c=>remaining(king,c,x=>x[1]==='h'&&x[3]==='h')[0]));
  assert.deepEqual(blocked,[5.06,9.09]);
  assert.deepEqual(outs,['Ac4c','Ah4h'].flatMap(v=>heroes.map(c=>rivers(two,c,[v])[0])));
  assert.deepEqual(outs,[9,42.5,0,34]);
  assert.deepEqual(rivers(king,'6h4h',['QhJh']),[2]);
  assert.deepEqual(rivers(two,'Jh8h',['8d8c','ThTc','Kd6d']),[43,42,39]);
  assert.deepEqual(over,[king,two].flatMap(k=>heroes.map(c=>action(k,c,'R7.1').pct)));
  assert.deepEqual(over,[0,58.6,86.1,55.6]);
  assert.deepEqual(behind,jt.slice(2).flatMap(k=>['QhJh','Kd6d'].map(c=>bet(k,c))));
  assert.deepEqual(behind,[12,.2,100,100]);
  assert.deepEqual(ev,[king,two].flatMap(k=>heroes.map(c=>gain(k,c,'R7.1'))));
  assert.deepEqual(ev,[-.039,.079,.041,.021]);
});

test('nearly equal BB equity on the heart masks the weaker tail and the many extra unpaired opponents after checks',()=>{
  const [mean,tails,opposition,outs,swing,ev]=values('exchange');
  const two=[nb[0],nb[2]],free=nb.slice(2);
  assert.deepEqual(mean,[49.07,49.02,0,48.29]);
  assert.deepEqual(tails,[...two.map(id=>paired(id,'BB',(_,e)=>e>=.9)),...two.map(id=>paired(id,'BB',(_,e)=>e<.2))]);
  assert.deepEqual(tails,[5.68,5.15,6.35,13.34]);
  const noPair=x=>x[0]!==x[2]&&!/[9732]/.test(x)&&!(x[1]==='h'&&x[3]==='h');
  const nine=x=>x[0]!==x[2]&&x.includes('9')&&!/[732]/.test(x);
  assert.deepEqual(opposition,[noPair,nine].flatMap(f=>two.map(id=>remaining(id,'8s6s',f)[1])));
  assert.deepEqual(opposition,[47.07,64.41,21.24,3.45]);
  assert.deepEqual(outs,free.flatMap(id=>rivers(id,'8s6s',['KdQd','Jd8c'])));
  // KQ catches a king-high straight on every jack. Against J8 a jack only chops.
  assert.deepEqual(outs,[14,7,44-4,3/2]);
  assert.deepEqual(rivers(nb[3],'KdQh',['Jd8c']),[3]);
  const hands=['8s6s','KdQh'];
  assert.deepEqual(swing,hands.flatMap(c=>free.map(id=>bet(id,c))));
  assert.deepEqual(swing,[100,40.4,.1,100]);
  assert.deepEqual(ev,hands.flatMap(c=>free.map(id=>gain(id,c,'R4.75'))));
  assert.deepEqual(ev,[.044,-.008,-.053,.078]);
  assert.equal(gain(nb[0],'8s6s','R6'),-.78);
});

test('the larger straight is common to both seats but BTN only has one physical 86 after betting 3.15',()=>{
  const [made,split,blocked,outs,price,ev]=values('straight');
  const id=nt[1],heroes=['Jd8c','8h6h'];
  assert.deepEqual(made,nt.slice(0,2).flatMap(k=>heroes.map(c=>eq(k,c))));
  assert.deepEqual(made,[24.17,93.07,94.6,92.32]);
  const groups=['J8','86'].map(key=>x=>x[0]+x[2]===key);
  assert.deepEqual(raw(id,'BTN').filter(([c])=>groups[1](c)).map(([c])=>c),['8h6h']);
  assert.equal(action(n,'8h6h','R3.15').pct,8.6);
  assert.deepEqual(split,groups.flatMap(f=>['BTN','BB'].map(seat=>paired(id,seat,f))));
  assert.deepEqual(split,[3.6,3.81,.07,4.57]);
  assert.deepEqual(blocked,groups.flatMap(f=>heroes.map(c=>remaining(id,c,f)[0])));
  assert.deepEqual(blocked,[7.26,10.28,11.43,8.9]);
  assert.deepEqual(outs,[...rivers(id,'Jd8c',['8s6s','8h6h']),...rivers(id,'8h6h',['8s6s','Jc8s'])]);
  assert.deepEqual(outs,[42.5,34,26.5,10]);
  assert.deepEqual(rivers(nt[0],'8h6h',['Ah4h']),[2]);
  const prices=['R3.95','R6.6'];
  assert.deepEqual(price,heroes.flatMap(c=>prices.map(a=>action(id,c,a).pct)));
  assert.deepEqual(price,[71.7,28.3,99.8,.2]);
  assert.deepEqual(ev,heroes.flatMap(c=>prices.map(a=>gain(id,c,a))));
  assert.deepEqual(ev,[.516,.528,.814,.762]);
  assert.equal(bet(nt[2],'8s6s'),11.6);
});

test('when the ten pairs, a weak top pair plays differently from JT and from the same T5 after a checked flop',()=>{
  const [rates,outs,top,blocked,ev,free]=values('ten');
  const id=nt[1],hands=['Tc5c','Qd2d'];
  assert.deepEqual(rates,nt.slice(0,2).flatMap(k=>hands.map(c=>bet(k,c))));
  assert.deepEqual(rates,[99.8,.6,0,100]);
  assert.deepEqual(outs,['KdQs','8s6s'].flatMap(v=>hands.map(c=>rivers(nt[0],c,[v])[0])));
  assert.deepEqual(outs,[6,41,32,30]);
  const tens=['Tc5c','QdTd','JdTd'];
  assert.deepEqual(top,tens.map(c=>eq(id,c)));
  assert.deepEqual(top,[66,69.22,73.77]);
  assert.deepEqual(rivers(id,'JdTd',['Jc8s','8s6s']),[1.5,3]);
  assert.deepEqual(rivers(id,'Tc5c',['Ad7c','Jc8s','8s6s']),[39,0,0]);
  assert.equal(gain(id,'Td4d','R6.6'),-.339);
  const made=x=>x[0]==='J'&&x[2]==='8';
  const pair=x=>x[0]!==x[2]&&x.includes('T')&&!/[973]/.test(x);
  assert.deepEqual(blocked,[made,pair].flatMap(f=>['Tc5c','JdTd'].map(c=>remaining(id,c,f)[0])));
  assert.deepEqual(blocked,[13.25,9.84,18.88,15.7]);
  assert.deepEqual(ev,[...hands,'QdTd','JdTd'].map(c=>gain(id,c,'R6.6')));
  assert.deepEqual(ev,[-.298,.172,.045,.78]);
  const lines=[id,nt[3]];
  const none=x=>x[0]!==x[2]&&!/[T973]/.test(x)&&!made(x)&&x[0]+x[2]!=='86';
  assert.deepEqual(free,[...lines.map(k=>remaining(k,'Tc5c',none)[1]),...lines.map(k=>eq(k,'Tc5c'))]);
  assert.deepEqual(free,[21.19,52.62,66,78.51]);
  assert.equal(action(nt[3],'Tc5c','R4.75').pct,100);
  assert.equal(gain(nt[3],'Tc5c','R4.75'),.047);
});
