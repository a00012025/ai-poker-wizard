import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import spots from './study/third.json' with {type:'json'};
import tables from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes,ranks,handClass} from './study/hand-classes.js';
import {thirdIds} from './study/third.js';
import {thirdFinalEven} from './study/content/final/third-final-even.js';

const ft=17658,bubble=11564,chip=7979;
const at=(table,slot)=>nodes[spots[table][slot]];
const round=(n,d=2)=>+n.toFixed(d);
const values=(i,j)=>thirdFinalEven[i].sections[j].chart.rows.map(([,v])=>v);

// Enumerate physical cards rather than the production 169-class removal math.
// When hero has a pair, independently count each legal higher-card flop.
function versus(slot,hand,action,include=()=>true){
  const n=at(ft,slot);
  const j=n.actions.findIndex(a=>a.code===action);
  assert.notEqual(j,-1);
  const hole=[hand[0]+'h',hand[1]+(hand[2]==='s'?'h':'s')];
  const deck=[...ranks].flatMap(r=>[...'cdhs'].map(s=>r+s)).filter(c=>!hole.includes(c));
  const row=showdown.matrix[classes.indexOf(hand)];
  let weight=0,score=0,over=0;
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1)){
    const k=handClass(a+b);
    if(!include(k)||!n.hands[k])continue;
    const w=n.hands[k].freq[j];
    weight+=w;
    score+=w*row[classes.indexOf(k)]/10000;
    if(w&&hand.length===2){
      const lo=deck.filter(c=>c!==a&&c!==b&&ranks.indexOf(c[0])>=ranks.indexOf(hand[0])).length;
      const hi=48-lo;
      const higher=hi*lo*(lo-1)/2+hi*(hi-1)*lo/2+hi*(hi-1)*(hi-2)/6;
      over+=w*higher/(48*47*46/6);
    }
  }
  return [round(weight),round(100*score/weight),round(100*over/weight)];
}

test('every hand opens a real comparison of eight 30bb stacks at identical previous prices',()=>{
  assert.equal(thirdFinalEven.length,3);
  const cases=[['UTG-SB','AKo',bubble],['CO-BB','AQo',chip],['CO-back','JJ',chip]];
  for(const [index,lesson] of thirdFinalEven.entries()){
    const parts=lesson.thirdStudy.split('/'),ids=thirdIds(parts);
    assert.equal(parts[1],String(ft));
    assert.deepEqual([parts[2],parts[3],+parts[5]],cases[index]);
    assert.equal(parts[3],lesson.focus);
    assert.equal(parts[4],'model');
    assert.equal(ids.length,2);
    assert.deepEqual(ids,lesson.nodeIds.slice(0,2));
    const [a,b]=ids.map(id=>nodes[id]);
    assert.deepEqual(a.line,b.line);
    assert.equal(a.pot,b.pot);
    assert.equal(a.actor,b.actor);
    assert.equal(a.stage,'FT');
    assert.ok(a.hands[lesson.focus]?.reach>0&&b.hands[lesson.focus]?.reach>0);
    for(const id of lesson.nodeIds){
      assert.deepEqual(nodes[id].stacks,Array(8).fill(30),id);
      assert.equal(nodes[id].street,'preflop',id);
    }
    for(const {chart} of lesson.sections){
      assert.ok(chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,n])=>Number.isFinite(n)));
    }
  }
});

test('the risk comparison prices two equal stacks, while the opening frequencies include all eight players',()=>{
  const premium=[bubble,ft].map(key=>{
    const t=tables.find(t=>t.id==='t'+key);
    assert.equal(t.field,1000);
    assert.equal(t.remaining,key===ft?8:152);
    assert.deepEqual(t.stacks,Array(8).fill(30));
    const bf=t.bf[6*8];
    assert.equal(bf,t.bf[6]);
    assert.equal(round(100*t.rp[6]),round(100*(bf/(1+bf)-.5)));
    return round(100*t.rp[6]);
  });
  assert.deepEqual(premium,[13.91,13.13]);
  const change=thirdFinalEven[0].sections[0].paragraphs.at(-1).match(/(\d+\.\d+) 個百分點/);
  assert.equal(+change?.[1],round(premium[0]-premium[1]));
  assert.deepEqual(values(0,0),premium);
  const opens=[chip,bubble,ft].map(k=>round(100*at(k,'UTG').actions[1].freq));
  assert.deepEqual(opens,[18.6,17.58,16.37]);
  assert.deepEqual(values(0,1),opens);
});

const strong=k=>['AA','KK','QQ','AKs','AKo'].includes(k);

test('AK accounts for almost the entire SB shove but the same 21 premium holdings are left by KK',()=>{
  const n=at(ft,'UTG-SB');
  assert.deepEqual([chip,bubble,ft].map(k=>at(k,'UTG-SB').actions[2].code),['R6.5','R7','R6']);
  const mass=[0,0,0];
  for(const [h,v] of Object.entries(n.hands)){
    mass[h==='AKo'?0:h==='AKs'?1:2]+=(h.length===2?6:h.endsWith('s')?4:12)*v.freq[3];
  }
  assert.deepEqual(values(0,2),mass.map(n=>round(n)));
  assert.deepEqual(values(0,2),[8.28,1.74,.43]);
  const trial=['AA','KK','AKo','QQ'].map(h=>versus('UTG',h,'R2',strong));
  assert.deepEqual(trial.map(([n])=>n),[21,21,21,29]);
  assert.deepEqual(values(0,3),trial.map(([,v])=>v));
  assert.deepEqual(values(0,3),[84.1,57.2,38.79,40.24]);
  assert.equal(at(ft,'UTG-back').line[0],'R2-F-F-F-F-F-R6-F');
  assert.deepEqual(values(0,4),[100,75.8,48.16,95.94]);
  assert.deepEqual(values(0,5),[.03416,-.00297,-.06765,-.12577,-.44525]);
});

test('without a flat the cold four-bet uses many more AQo combos than AA, despite pushing only suited AQ',()=>{
  const bb=at(ft,'CO-BB');
  assert.equal(bb.line[0],'F-F-F-F-R2-F-R6');
  assert.deepEqual(bb.actions.map(a=>a.code),['F','R12','R30']);
  assert.deepEqual(values(1,0),[9.36,4.33,.18,1.55]);
  assert.deepEqual(values(1,1),[99.8,0,99.87,77.89]);
  const cards=['AQo','AQs','KQs'];
  const top=cards.map(h=>versus('CO-SB',h,'R6',strong));
  const all=cards.map(h=>versus('CO-SB',h,'R6'));
  assert.deepEqual(top.map(([n])=>n),[19.52,19.52,19.52]);
  assert.deepEqual(top.map(([,v])=>v),[24.06,28.29,24.09]);
  assert.deepEqual(values(1,2),[all[0][1],top[0][1],all[1][1],top[1][1]]);
  const weak=cards.map(h=>versus('CO-SB',h,'R6',k=>/^A[2-9]o$/.test(k)));
  assert.deepEqual(values(1,3),[all[0][0],all[2][0],weak[0][0],weak[2][0]]);
  assert.deepEqual(values(1,3),[86.34,95.29,28.22,37.63]);
  assert.deepEqual(values(1,4),[-.0537,.00081,-.03722,.11794]);
  assert.deepEqual(values(1,5),[8.55,6,5.98]);
});

test('the overcard count removes the small blind cards, then the opener weighs the original 2bb branch only once',()=>{
  const back=at(ft,'CO-back'),opening=at(ft,'CO');
  assert.equal(back.line[0],'F-F-F-F-R2-F-R6-F');
  assert.equal(back.actor,'CO');
  assert.deepEqual(values(2,0),[54.38,17.22,13.01,22.13]);
  assert.deepEqual(values(2,1),[20.69,99.79,.16,99.86]);
  const reference=at(chip,'CO-back').hands;
  const rates=[['JJ',3],['QQ',1]].map(([hand,i])=>{
    const r=reference[hand];
    return round(100*r.freq[i]/r.freq.reduce((x,y)=>x+y));
  });
  assert.deepEqual(rates,[95.11,98.72]);
  const comparison=thirdFinalEven[2].sections[1].paragraphs.join('');
  for(const rate of rates)assert.ok(comparison.includes(rate+'%'),rate);
  const flop=['99','TT','JJ','QQ'].map(h=>versus('CO-SB',h,'R6')[2]);
  assert.deepEqual(flop,[77.54,67.02,53.85,37.78]);
  assert.deepEqual(values(2,2),flop);
  const lighter=[/^[AKQ]Jo$/,/^[AK]To$/].flatMap(re=>['TT','JJ'].map(h=>versus('CO-SB',h,'R6',k=>re.test(k))[0]));
  assert.deepEqual(lighter,[13.5,6.75,4.4,8.8]);
  assert.deepEqual(values(2,3),lighter);
  assert.deepEqual(values(2,4),[-.00467,.00916,-.02352,.00779]);
  const flat=['JJ','65s','76s','87s','98s'].map(h=>{
    const w=(h==='JJ'?6:4)*opening.hands[h].freq[1];
    return round(w*back.hands[h].freq[1]);
  });
  assert.deepEqual(values(2,5),flat);
  assert.deepEqual(flat,[5.99,.11,.06,.32,0]);
});
