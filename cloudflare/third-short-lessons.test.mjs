import assert from 'node:assert/strict';
import test from 'node:test';
import {thirdShortLessons as lessons} from './study/content/preflop/third-short-lessons.js';
import nodes from './study/data.js';
import published from './study/third.json' with {type:'json'};
import cold from './study/cold-actions.json' with {type:'json'};
import tables from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {thirdIds} from './study/third.js';
import {classes,handClass,ranks} from './study/hand-classes.js';

const chip=published[8026],bubble=published[11601];
const stacks=[45,50,35,25,40,20,10,15];
const cases=[
  ['third-short-connectors','third/8026/CO-SB/JTs/opener/BTN',chip['CO-SB'],chip['BTN-SB']],
  ['third-short-four','third/11601/CO-SB/AA/model/8026',bubble['CO-SB'],chip['CO-SB']],
  ['third-short-queen','third/11601/CO/Q4o/model/8026',bubble.CO,chip.CO],
  ['third-short-calls','third/8026/BTN-back/T9o/model/11601',chip['BTN-back'],bubble['BTN-back']],
];
function charts(index){
  const id=cases[index][0],l=lessons.find(l=>l.id===id);
  assert.ok(l,id);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

function frequency(id,hand,code){
  const n=nodes[id];
  return n.hands[hand].freq[n.actions.findIndex(a=>a.code===code)];
}

test('each lesson opens two matched decisions from the published Single Size table',()=>{
  assert.deepEqual(lessons.map(l=>l.id),cases.map(([id])=>id));
  for(const [i,[id,path,primary,other]] of cases.entries()){
    const l=lessons[i];
    assert.deepEqual([l.thirdStudy,l.focus,l.nodeIds[0]],[path,path.split('/')[3],primary],id);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),[primary,other]);
    assert.ok(l.nodeIds.includes(other));
    for(const k of l.nodeIds){
      const n=nodes[k];
      assert.deepEqual(n.stacks,stacks,k);
      assert.equal(n.street,'preflop');
      if(n.mode==='ChipEV')assert.equal(n.gametype,'MTTGeneral_8m');
      else assert.equal(n.gametype,'MTTGeneral_ICM8m1000PT'+n.stage);
      if(k.startsWith('cold-'))assert.equal(cold[k],n,k);
    }
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get,id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,id);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)),id);
    }
  }
});

// Enumerate physical combinations directly rather than reusing the lesson's
// class-level card-removal arithmetic.
function* handsWithout(hold){
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!hold.includes(c));
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1))yield handClass(a+b);
}

function range(id,code,hold){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  const totals=new Map();
  for(const h of handsWithout(hold)){
    const w=n.hands[h].freq[index];
    totals.set(h,(totals.get(h)||0)+w);
  }
  const sum=select=>[...totals].reduce((v,[key,w])=>v+(select(key)?w:0),0);
  return select=>+(100*sum(select)/sum(()=>true)).toFixed(2);
}

test('moving the opener changes which stronger kickers survive a 2bb open after card removal',()=>{
  const [cost,openers,kickers,,icm]=charts(0);
  assert.deepEqual(cost,[-.53695,-.94866,.14632,-.32487]);
  assert.deepEqual(openers,[16.4,19,10.5,12.8,24.7]);
  const expected=[chip.CO,chip.BTN].flatMap(id=>[
    range(id,'R2','JsTs')(h=>/^[AKQ]J/.test(h)),
    range(id,'R2','Ts9s')(h=>/^[AKQ]9/.test(h)),
  ]);
  assert.deepEqual(kickers,expected);
  assert.deepEqual(kickers,[9.25,6.75,3.8,12.05]);
  assert.deepEqual(icm,[-.14699,.00248,.03457,-.11311,-.08188]);
  assert.equal(lessons[0].sections[0].chart.unit,'bb');
  assert.equal(lessons[0].sections[4].chart.unit,' GTOW EV');
  for(const s of ['UTG-SB','CO-SB']){
    assert.deepEqual(['JTs','T9s'].map(h=>frequency(chip[s],h,'C')),[1,1]);
  }
  assert.equal(frequency(chip['BTN-SB'],'JTs','RAI'),1);
  assert.equal(frequency(chip['BTN-SB'],'T9s','F'),.9944);
  assert.equal(frequency(bubble['CO-SB'],'JTs','R10'),.6994);
});

test('specific blind shoves distinguish winning immediately from being called by the button',()=>{
  assert.deepEqual(charts(0)[5],[9.67,22.25,64.62,68.64]);
  assert.deepEqual(charts(1)[5],[76.37,68.74,85.8,65.85]);
  for(const i of [0,1])assert.equal(lessons[i].sections[5].chart.unit,'%');
});

test('one wrong call in a hundred opens costs the call-to-fold difference exactly once',()=>{
  assert.deepEqual(charts(2)[5],[-.06005,.23145,.62136,1.7684]);
  assert.equal(lessons[2].sections[5].chart.unit,' GTOW EV');
});

test('halving the small aces changes the normalization as well as expected winnings',()=>{
  assert.deepEqual(charts(3)[5],[.194,-.1004,.4731,.386]);
});

test('a BB rejam is a separate branch from the opener calling after BB folds',()=>{
  const [,,,vsCall]=charts(0);
  for(const t of [chip,bubble])for(const pos of ['CO','BTN']){
    const bb=t[pos+'-BB'],back=t[pos+'-back'],n=cold[bb],r=cold[back];
    assert.ok(lessons[0].nodeIds.includes(bb)&&lessons[0].nodeIds.includes(back));
    assert.deepEqual([n.actor,n.depth,n.pot,r.actor,r.pot],['BB',15,14,pos,14]);
    assert.equal(n.line[0],cold[t[pos+'-SB']].line[0]+(t===chip?'-RAI':'-R10'));
    assert.equal(r.line[0],n.line[0]+'-F');
    assert.deepEqual(n.actions.map(a=>a.code),['F',t===chip?'RAI':'R15']);
    assert.deepEqual(r.actions.map(a=>a.code),['F','C']);
  }
  // Use the opener's exact opening frequency once per legal unblocked
  // physical hand, then apply the observed response only where reachable.
  const expected=['CO','BTN'].flatMap(pos=>['JsTs','Ts9s'].map(hold=>{
    const hero=classes.indexOf(handClass(hold));
    let total=0,won=0;
    for(const h of handsWithout(hold)){
      const open=frequency(chip[pos],h,'R2');
      if(open<.005){
        assert.equal(cold[chip[pos+'-back']].hands[h],undefined);
        continue;
      }
      const weight=open*frequency(chip[pos+'-back'],h,'C');
      total+=weight;
      won+=weight*showdown.matrix[hero][classes.indexOf(h)]/100;
    }
    return +(won/total).toFixed(1);
  }));
  assert.deepEqual(vsCall,expected);
  assert.deepEqual(vsCall,[41.2,38.7,41.5,36.9]);
  assert.deepEqual(['CO','BTN'].map(p=>frequency(chip[p+'-back'],'K9o','C')),[0,1]);
  for(const t of [chip,bubble]){
    const rates=['CO-BB','BTN-BB','CO-back','BTN-back'].map(s=>+(100*cold[t[s]].actions[1].freq).toFixed(1));
    assert.deepEqual(rates,t===chip?[10,13.6,90.5,76]:[6.6,6.6,31,27]);
  }
});

test('a small 3bet carries all six aces at the bubble but not only aces',()=>{
  const [sizes,edges,composition,removal,button]=charts(1);
  assert.deepEqual(sizes,[.9,1.4,2.2]);
  assert.deepEqual(edges,[.00818,.09595,.15629]);
  assert.deepEqual(composition,[6,2.36,3.41,6.19]);
  assert.deepEqual(removal,['','Qs4d','AsKd','AsAd'].map(hold=>
    range(bubble['CO-SB'],'R4',hold)(h=>h==='AA')));
  assert.deepEqual(removal,[33.4,35.14,24.62,12.25]);
  assert.deepEqual(button,[.15629,.05654,-.09724,.00174]);
  assert.deepEqual(['AJo','KJo'].map(h=>frequency(bubble['BTN-BB'],h,'R15')),[1,0]);
  assert.deepEqual(['AJo','KJo'].map(h=>frequency(bubble['BTN-back'],h,'C')),[1,0]);
  for(const s of ['UTG-SB','CO-SB','BTN-SB']){
    const n=cold[bubble[s]],v=cold[chip[s]];
    assert.equal(n.pot,4.5);
    assert.equal(n.line[0],v.line[0]);
    assert.equal(n.actor,'SB');
    assert.equal(n.depth,10);
    assert.ok(n.hands.AA.freq[n.actions.findIndex(a=>a.code==='R4')]>.999);
    assert.ok(v.hands.AA.freq[v.actions.findIndex(a=>a.jam)]>=.999);
  }
});

test('price and risk premium use the right actor after each intervening fold',()=>{
  const [entries,risk,folds,call,margin]=charts(2);
  assert.deepEqual(entries,[19,10.5,46.6,20]);
  const t=tables.find(t=>t.id==='t11601');
  assert.deepEqual([t.field,t.remaining,t.stacks],[1000,152,stacks]);
  assert.deepEqual(risk,[15.97,19.74,17.57,1.25]);
  assert.deepEqual(folds,[84.8,82,54]);
  assert.deepEqual(call,[-.04607,-.07948,.15369]);
  assert.deepEqual(margin,[-.0006,.00018,.00348,.00608]);
  const ids=[bubble['CO-BTN'],bubble['CO-SB'],'t11601-BB-CO'];
  assert.deepEqual(ids.map(id=>nodes[id].line[0]),['F-F-F-F-R2','F-F-F-F-R2-F','F-F-F-F-R2-F-F']);
  assert.deepEqual(ids.map(id=>frequency(id,'QJo','F')),[.9524,1,0]);
  assert.deepEqual(ids.map(id=>frequency(id,'44','F')),[1,0,0]);
  assert.deepEqual([chip.CO,'t11588-CO',bubble.CO].map(id=>frequency(id,'Q4o','R2')),[0,0,1]);
  assert.equal(frequency('t11601-BB-CO-jam','QJo','F'),1);
  assert.deepEqual(['Q4o','A6o','A7o'].map(h=>frequency(bubble['CO-back'],h,'C')),[0,0,1]);
  assert.deepEqual(['ATo','ATs'].map(h=>frequency(bubble['CO-BB'],h,'R15')),[0,.9263]);
  for(const id of [chip.CO,chip.BTN,bubble.CO,bubble.BTN]){
    assert.deepEqual(new Set(Object.keys(nodes[id].hands)),new Set(classes));
  }
});

test('an open-call branch preserves mixed opening mass and a missing response after an open shove',()=>{
  const [reached,ev,aces,eights,estimate]=charts(3);
  assert.deepEqual(reached,[12,11.41,6.41,4.27]);
  assert.deepEqual(ev,[.38008,-.15199,-.06867,.02491]);
  assert.deepEqual(['K9o','Q9o','J9o','T9o'].map(h=>frequency(chip['BTN-back'],h,'C')),[1,0,0,1]);
  assert.equal(frequency(bubble.BTN,'T9o','R15'),1);
  assert.equal(cold[bubble['BTN-back']].hands.T9o,undefined);
  const weak=classes.filter(h=>/^A[2-8]/.test(h));
  assert.ok(weak.every(h=>frequency(chip['BTN-SB'],h,'RAI')===1));
  assert.deepEqual(aces,['K9o','Q9o','J9o','T9o'].map(h=>{
    const eq=showdown.matrix[classes.indexOf(h)];
    const sum=weak.reduce((s,x)=>s+eq[classes.indexOf(x)]*(x.endsWith('o')?12:4),0);
    return +(sum/11200).toFixed(2);
  }));
  assert.deepEqual(eights,[-.06281,-.00032,.06472,.20363,-.07137]);
  assert.equal(frequency(chip['CO-back'],'Q8s','C'),.7362);
  assert.equal(cold[chip['CO-back']].hands['87s'].reach,.132);
  assert.deepEqual(estimate,[.05267,-.06867,.29337,-.07137]);
  assert.equal(lessons[3].sections.at(-1).chart.unit,'bb');
});
