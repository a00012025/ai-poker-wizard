import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import nodes from './study/data.js';
import {available,classes,classSize,handClass,handFrequency} from './study/hand-classes.js';
import {gap} from './study/frequency.js';
import {opposition} from './study/opposition.js';
import {riverOutcomes} from './study/runout.js';
import {boardText} from './study/notation.js';
import showdown from './study/showdown.json' with {type:'json'};

const board=id=>articleById.get(id).lesson;
function lastChart(id){
  const c=board(id).sections.at(-1).chart;
  assert.ok(studyText('/study/lesson/'+exampleId(id)).includes(c.insight),id);
  return c.rows.map(([,value])=>value);
}
function visible(id,...items){
  const text=studyText('/study/lesson/'+exampleId(id));
  for(const term of items)assert.ok(text.includes(term),id+' '+term);
}
const rate=(n,h,code)=>handFrequency(h,n.hands[h])[n.actions.findIndex(a=>a.code===code)];
const round=v=>+v.toFixed(2);

test('CO blocks the 7bb 3bet with a king, but that king does not also remove a 24bb reshove',()=>{
  const n=nodes['p25-BB-CO'];
  for(const h of ['KK','AKs','AKo']){
    assert.equal(rate(n,h,'R7'),1);
    assert.equal(rate(n,h,'R24'),0);
  }
  assert.deepEqual(lastChart('core-pko-open'),[9.55,10.2,4.86,4.85]);
});

test('K8o gives up equity when it jams the BB against a BTN minraise despite blocking three calls with KK',()=>{
  const n=nodes['k11587-BTN-BB3-jam'];
  assert.equal(rate(n,'KK','C'),1);
  assert.equal(rate(n,'T9s','C'),1);
  assert.deepEqual(lastChart('core-pko-effective'),[48.67,36.06,42.78,30.81]);
});

// Verify the offline examples by dealing *both* opponents' hands. Missing
// SB continuations are bounded as calls or folds, never silently dropped.
const push='sqp25-BTN-SB-BB-jam';
const cards=[...'AKQJT98765432'].flatMap(r=>[...'cdhs'].map(s=>r+s));
function combinations(hero,original,action,reply){
  const result=[];
  for(const [i,a] of cards.entries()){
    if(hero.includes(a))continue;
    for(const b of cards.slice(i+1)){
      if(hero.includes(b))continue;
      const hand=handClass(a+b);
      const w=original.hands[hand].reach*rate(original,hand,action)/classSize(hand);
      if(!w)continue;
      const f=reply.hands[hand]?rate(reply,hand,'F'):null;
      if(f===null)assert.ok(w<.005);
      result.push({a,b,w,f});
    }
  }
  return result;
}
function jamFolds(hero){
  const open=combinations(hero,nodes['p25-BTN'],'R2',nodes[push]);
  const flat=combinations(hero,nodes['sqp25-BTN-SB'],'C',nodes[push+'-F']);
  let total=0,known=0,unresolved=0;
  for(const t of open)for(const s of flat){
    if(t.a===s.a||t.b===s.a||t.a===s.b||t.b===s.b)continue;
    const joint=t.w*s.w;
    total+=joint;
    if(s.f===null)unresolved+=joint*t.f;
    else known+=joint*t.f*s.f;
  }
  return [known,known+unresolved].map(w=>round(100*w/total));
}
test('with two sixes in the BB, BTN and SB jointly fold more often than for either adjacent pair',()=>{
  const estimates=['5c5s','6c6s','7c7s'].map(jamFolds);
  assert.deepEqual(estimates,[[67.70,67.73],[69.80,69.83],[68.31,68.35]]);
  assert.deepEqual(lastChart('core-pko-squeeze'),estimates.map(([lo])=>lo));
  for(const h of ['55','66','77']){
    const final=board('core-pko-squeeze').sections.at(-1);
    assert.ok(final.paragraphs.join(' ').includes(round(100*rate(nodes['sqp25-BTN-SB-BB'],h,'R34'))+'%'),h);
  }
});

test('the ace in A9s actually blocks BTN traps, not SB AA or AK after the flat',()=>{
  for(const h of ['AA','AKo','AKs']){
    assert.equal(rate(nodes['sqp25-BTN-SB'],h,'C'),0);
    assert.equal(rate(nodes[push],h,'C'),1);
  }
  assert.deepEqual(jamFolds('Ac5c'),[70.73,70.77]);
  assert.deepEqual(jamFolds('Ac9c'),[70.64,70.68]);
  visible('bounty-squeeze-ace','70.73%','70.64%','40.60%','45.78%');
  for(const h of ['A9s','A5s']){
    const op=opposition(nodes[push],h).find(g=>g.code==='C');
    visible('bounty-squeeze-ace',(100*op.eq).toFixed(2)+'%',Math.abs(gap('sqp25-BTN-SB-BB',h,'R34','C')).toFixed(5));
  }
});

test('with KJo, BTN faces SB shove then BB fold more often, but CO completes the whole line more often',()=>{
  for(const [pos,sbAndBB,complete] of [['CO',14.66,13.83],['BTN',17.28,11.95]]){
    const hero='KsJh';
    const key='cold-11969-'+pos+'-';
    const sb=nodes[key+'SB'],bb=nodes[key+'BB'];
    const jams=combinations(hero,sb,'R10',sb);
    const folds=combinations(hero,bb,'F',bb);
    let mass=0;
    for(const s of jams)for(const t of folds){
      if(s.a!==t.a&&s.a!==t.b&&s.b!==t.a&&s.b!==t.b)mass+=s.w*t.w;
    }
    const chance=100*mass/1225/1128;
    assert.equal(round(chance),sbAndBB);
    assert.equal(round(chance*rate(nodes['k11969-'+pos],'KJo','R2')*rate(nodes[key+'back'],'KJo','C')),complete);
    visible('core-pko-bubble',sbAndBB+'%',complete+'%');
  }
});

test('98s switches sizing against a 7bb BB, but K8o still prefers to open small in the same tournament',()=>{
  const one='f17578-BTN',two='f17133-BTN';
  assert.deepEqual(nodes[one].stacks.slice(-3),[12,14,4]);
  assert.deepEqual(nodes[two].stacks.slice(-3),[12,14,7]);
  assert.ok(board('core-pko-final').nodeIds.includes(two));
  assert.equal(rate(nodes[two],'98s','R2'),0);
  assert.equal(rate(nodes[two],'K8o','R2'),1);
  assert.deepEqual(lastChart('core-pko-final'),[-.09127,.03517,-.09869,-.09227]);
});

const versus=(a,b)=>showdown.matrix[classes.indexOf(a)][classes.indexOf(b)]/100;
function range(id,h,code,include){
  const entries=opposition(nodes[id],h).find(g=>g.code===code).kept.filter(v=>include(v.name));
  const mass=entries.reduce((sum,v)=>sum+v.w,0);
  const total=entries.reduce((sum,v)=>sum+v.w*v.eq,0);
  return [round(mass),round(100*total/mass)];
}

test('K6s improves to two pair against a set, but making sixes full still cannot win',()=>{
  const id='bounty-lj-width',target='p25-BB-LJ',board='Ks7d5c6h',villain='7s7h';
  assert.equal(rate(nodes[target],'77','C'),1);
  assert.deepEqual(range(target,'K6s','C',x=>/^K[789TJQ]/.test(x)),[72,34.07]);
  assert.deepEqual(range(target,'K6s','C',x=>/^K[2345]/.test(x)),[33.5,60.47]);
  for(const [h,won] of [['Kd6d',2],['9d8d',34]]){
    const runouts=riverOutcomes(board,h,villain);
    assert.equal(runouts.filter(t=>t.result===1).length,won);
    assert.ok(runouts.filter(t=>t.card.startsWith('6')).every(t=>t.result===-1));
    visible(id,boardText(h),boardText(board),boardText(villain),won+' 張');
  }
});

test('removing all nines and tens narrows TT’s raw equity lead before any 3bet response',()=>{
  for(const [h,eq] of [['TT',56.88],['99',56.09]]){
    assert.equal(range('p25-LJ',h,'R2',x=>!/[9T]/.test(x))[1],eq);
    visible('bounty-lj-ten',eq+'%');
  }
});

for(const [id,hands,opponents] of [
  ['bounty-hj-ace',['AQo'],['33','76s']],
  ['bounty-co-pairs',['22','55'],['AKs','44']],
  ['bounty-sb-jack',['JTs','T9s'],['TT','AJo']],
])test(id+' compares both potential callers as conditional showdowns',()=>{
  for(const h of hands)for(const v of opponents)visible(id,versus(h,v).toFixed(2)+'%');
});

test('if only pairs limp-jam, KQs gains equity and both aces lose equity',()=>{
  const key='bp25-C-R3.25';
  for(const [hand,expected] of [['KQs',49.8],['ATo',46.52],['A9s',47.41]]){
    assert.equal(range(key,hand,'R34',n=>n.length===2)[1],expected);
    visible('bounty-blind-king',expected.toFixed(2)+'%');
  }
});

test('the same 201.5bb final pot takes three overbets in the single-raised pot',()=>{
  for(const [pot,size] of [[5.7,114.1],[23.54,52.3]]){
    const final=pot*(1+2*size/100)**3;
    assert.ok(Math.abs(final-201.5)<.14);
    visible('ko-equal-start',size+'%','201.5bb');
  }
});

test('44 can shove against 6bb even though it has less equity than against the direct shove',()=>{
  assert.deepEqual(range('k3226-BB-BTN','44','R6',()=>true),[98.22,48]);
  assert.equal(rate(nodes['k3226-BTN-BB3-jam'],'44','C'),0);
  assert.equal(round(100*rate(nodes['k3226-BTN-BB3'],'44','RAI')),69.78);
  visible('ko-equal-small','48.00%','69.78%','J7o','K5o');
});

test('when KK trades the 8bb continuation for a raise, BB can still hold all sixteen AQ',()=>{
  const key='k10088-BB-BTN';
  for(const [h,ak,aq] of [['QQ',16,8],['KK',8,16]]){
    assert.equal(range(key,h,'R8',k=>k.startsWith('AK'))[0],ak);
    assert.equal(range(key,h,'R8',k=>k.startsWith('AQ'))[0],aq);
  }
  visible('ko-button-fourbet','0.01626','16 組 AQ','8 組 AK');
});

test('when the big blind flops top pair, 66 and 99 left behind at 2bb give it very different rivers',()=>{
  const id='ko-final-open',board='8d5h2cTc';
  assert.equal(rate(nodes['k17128-BB-BTN'],'A8s','C'),1);
  for(const [pair,wins] of [['6s6d',42],['9s9d',5]]){
    const outcomes=riverOutcomes(board,'As8s',pair);
    assert.equal(outcomes.filter(x=>x.result===1).length,wins);
    visible(id,boardText(board),boardText(pair),wins+' 張');
  }
});

test('the Q3o reversal between covered big blinds is larger in frequencies than in decision value',()=>{
  for(const [key,amt] of [['f17467-BTN',-.01041],['f17129-BTN',.0181]]){
    assert.equal(gap(key,'Q3o','R6','F'),amt);
    visible('short-bounty-cover',Math.abs(amt).toFixed(5));
  }
});

test('after winning the same all-in from a 2bb stack, LJ overtakes one rival while CO overtakes two',()=>{
  for(const [id,fewer] of [['f17125-LJ',1],['f17129-CO',2]]){
    const {stacks,pot,positions,actor}=nodes[id];
    const hero=positions.indexOf(actor);
    const final=pot+stacks[hero]*2-1;
    const opponents=stacks.map((x,i)=>x-(i===7?2:i===6?.5:0));
    assert.equal(opponents.filter((x,i)=>i!==hero&&x<final).length,fewer);
    visible('short-bounty-last-pair',final+'bb',opponents[7]+'bb');
  }
  visible('short-bounty-last-pair','3.5bb');
});

test('the heads-up 10bb blind jam has 21bb at stake, but BB keeps the uncalled 1bb',()=>{
  const {pot,stacks}=nodes['f17131-SB'];
  const [sb,bb]=stacks.slice(-2);
  const contested=2*sb+pot-1.5;
  visible('short-bounty-blind',contested+'bb',(contested+bb-sb)+'bb',versus('K3s','KJo')+'%');
});

test('if SB shoves after BTN leaves a blind, BB can only win the three-way main pot',()=>{
  const n=nodes['f17133-BTN'];
  const [btn,sb,bb]=n.stacks.slice(-3);
  assert.ok(sb>btn&&btn>bb);
  const main=bb*3+n.pot-1.5,side=2*(btn-bb);
  visible('short-bounty-one-behind',main+'bb',side+'bb',main+side+'bb');
});

test('opening to 4bb at 7bb leaves an actual decision versus a BB shove',()=>{
  const n=nodes['f17562-BTN'],allIn=n.stacks[5];
  const minEquity=100*(allIn-4)/(2*allIn+n.pot-1);
  assert.equal(round(minEquity),19.35);
  visible('short-bounty-sizes','19.35%','15.5bb','9.5bb');
});

test('mixing fewer KJo into a toy reshove hurts A5o but helps JTs',()=>{
  for(const h of ['A5o','JTs']){
    const w=available(h,'AKo');
    for(const q of [1,.5]){
      const v=available(h,'KJo')*q;
      const share=(w*versus(h,'AKo')+v*versus(h,'KJo'))/(w+v);
      visible('short-bounty-blocker',share.toFixed(2)+'%');
    }
  }
});

test('JJ versus BTN’s 4.5bb range benefits if all the missing TT and A9o move back from other sizes',()=>{
  const a=opposition(nodes['cold-11969-CO-BTN'],'JJ').find(g=>g.code==='R4.5');
  const rest=a.kept.filter(t=>!['TT','A9o'].includes(t.name));
  const w=rest.reduce((s,t)=>s+t.w,0)+6+12;
  const equity=(rest.reduce((s,t)=>s+t.w*t.eq*100,0)+6*versus('JJ','TT')+12*versus('JJ','A9o'))/w;
  assert.equal(round(w),54.44);
  assert.equal(round(equity),60.39);
  visible('third-pko-jacks','54.44','60.39%');
});

// The BTN knows CO opened, not what CO held. For each legal opening and
// reshove, subtract BB folds sharing a card. Add back double subtractions.
function buttonLine(hero){
  const prefix='cold-11969-';
  const opens=combinations(hero,nodes['k11969-CO'],'R2',nodes[prefix+'sq-CO']);
  const sb=nodes[prefix+'sq-SB'],bb=nodes[prefix+'sq-BB'];
  const jams=combinations(hero,sb,'R10',sb),folds=combinations(hero,bb,'F',bb);
  const byCard=new Map(cards.map(c=>[c,0])),byPair=new Map();
  let all=0;
  for(const {a,b,w} of folds){
    byCard.set(a,byCard.get(a)+w);
    byCard.set(b,byCard.get(b)+w);
    byPair.set(a+b,w);
    byPair.set(b+a,w);
    all+=w;
  }
  let attempts=0,finite=0,missing=0;
  for(const co of opens){
    attempts+=co.w*1128*1035;
    for(const jam of jams){
      if(jam.a===co.a||jam.a===co.b||jam.b===co.a||jam.b===co.b)continue;
      let left=all;
      const unavailable=[co.a,co.b,jam.a,jam.b];
      for(const [i,a] of unavailable.entries()){
        left-=byCard.get(a);
        for(let j=0;j<i;j++)left+=byPair.get(a+unavailable[j])??0;
      }
      const mass=left*co.w*jam.w;
      if(co.f===null)missing+=mass;
      else finite+=mass*co.f;
    }
  }
  const flat=rate(nodes[prefix+'CO-BTN'],handClass(hero),'C');
  const late=rate(nodes[prefix+'sq-BTN'],handClass(hero),'C');
  return [finite,finite+missing].map(w=>[1,flat,flat*late].map(r=>round(100*w*r/attempts)));
}
test('QJs calls 100% at the end but only 3.91% from the CO open, A5s gets a few more calls',()=>{
  for(const [hero,expected] of [['QsJs',[6.36,3.91,3.91]],['As5s',[6.19,4.35,4.35]]]){
    assert.deepEqual(buttonLine(hero),[expected,expected]);
    visible('third-pko-queen-jack',expected[1]+'%');
  }
  visible('third-pko-queen-jack','6.36%','34.56%','33.38%');
});

test('a four-way BB shove can win the BTN bounty from the side while losing the larger main pot',()=>{
  const [co,btn,sb,bb]=nodes['cold-11943-sq-BB'].stacks.slice(-4);
  assert.ok(sb>bb&&bb>btn&&btn>co);
  const main=4*co+1,first=3*(btn-co),last=2*(bb-btn);
  visible('third-pko-nines',main+'bb',first+'bb',last+'bb',first+last+'bb',main+first+last+'bb');
});

test('facing a 34bb squeeze, the SB can lose 34 of 36 or gain the pot on top of 2 remaining',()=>{
  const spot=nodes[push+'-F'];
  const [sb,bb]=spot.stacks.slice(-2);
  const left=sb-bb;
  const words=board('core-coverage-squeeze').sections.at(-1).paragraphs.join(' ');
  assert.equal(left,2);
  assert.ok(words.includes((spot.pot+bb-2+left)+'bb'));
  assert.doesNotMatch(words,/拿全部籌碼去跟/);
});
