import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {classes,handClass,ranks} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};
import {thirdIds} from './study/third.js';
import {thirdFinalLessons} from './study/content/final/third-final-lessons.js';
import {thirdFinalEven} from './study/content/final/third-final-even.js';
import {thirdStageLessons} from './study/content/icm/third-stage-lessons.js';
import {thirdCoverLessons} from './study/content/icm/third-cover-lessons.js';

const round=n=>+n.toFixed(2);
const values=l=>l.sections.at(-1).chart.rows.map(([,v])=>v);
function source(l,key,slot){
  const [id]=thirdIds(['third',String(key),slot,'all','model']);
  assert.ok(id&&l.nodeIds.includes(id),l.id+' lacks '+key+' '+slot);
  return nodes[id];
}

// Deal the opposing two cards after removing a specific hero holding.
// Total reach already includes the small blind's earlier 3bet frequency.
function vsCall(n,hero){
  const excluded=[hero[0]+'h',hero[1]+(hero.endsWith('s')?'h':'d')];
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!excluded.includes(c));
  const equity=showdown.matrix[classes.indexOf(hero)];
  assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
  let total=0,won=0;
  for(const [i,c] of deck.entries())for(const d of deck.slice(i+1)){
    const k=handClass(c+d),detail=n.hands[k];
    if(!detail)continue;
    const [fold,call]=detail.freq;
    const combinations=k.length===2?6:k.endsWith('s')?4:12;
    const mass=detail.reach/combinations*call/(fold+call);
    total+=mass;
    won+=mass*equity[classes.indexOf(k)]/10000;
  }
  return round(100*won/total);
}

test('after BTN shoves to 32bb, the real 7bb callers include more than the premium trial',()=>{
  const l=thirdFinalLessons[1];
  const seats=[11617,17657].map(key=>source(l,key,'BTN-catch'));
  for(const n of seats)assert.deepEqual([n.actor,n.pot,n.line[0]],['SB',41,'F-F-F-F-F-R2-R7-F-R32']);
  const last=seats[1].hands;
  assert.deepEqual(['JJ','TT','KJo','QJo','A3o'].map(h=>last[h].freq[1]),[1,1,0,0,0]);
  const results=['AJo','A3s'].flatMap(h=>seats.map(n=>vsCall(n,h)));
  assert.deepEqual(results,[30.28,27.03,31.1,30.07]);
  assert.deepEqual(values(l),results);
});

test('a 34bb shove can be called by BB, or by CO only after BB folds. A4s catching 24bb is a separate decision',()=>{
  const l=thirdFinalLessons[2],calls=[];
  for(const k of [17657,17138]){
    const bb=source(l,k,'CO-jam-BB'),co=source(l,k,'CO-jam-back'),sb=source(l,k,'CO-catch');
    assert.equal(bb.line[0],'F-F-F-F-R2-F-R34');
    assert.equal(co.line[0],bb.line[0]+'-F');
    assert.equal(sb.line[0],'F-F-F-F-R2-F-R5-F-R24');
    assert.deepEqual([bb.actor,co.actor,sb.actor],['BB','CO','SB']);
    assert.equal(co.pot-(34-24)+(24-2),50);
    assert.equal(sb.pot+(24-5),50);
    calls.push([bb,co].map(n=>round(100*n.actions.find(a=>a.code==='C').freq)));
    assert.equal(sb.hands.A4s.freq[1],0);
    if(k===17138){
      assert.equal(bb.hands.AQs.freq[1],.9862);
      assert.equal(co.hands.KQs.freq[1],.9918);
      const [fold,call]=sb.hands.A4s.ev;
      assert.ok(l.sections.some(s=>s.paragraphs.join('').includes((fold-call).toFixed(5))));
    }
  }
  assert.deepEqual(values(l),[calls[0][0],calls[1][0],calls[0][1],calls[1][1]]);
});

test('equal-stack FT responses keep the UTG call separate from SB calling the CO four-bet',()=>{
  const [king,,jacks]=thirdFinalEven;
  const early=source(king,17658,'UTG-jam-back'),small=source(king,17658,'UTG-back');
  assert.equal(early.line[0],'R2-F-F-F-F-F-R30-F');
  assert.equal(small.line[0],'R2-F-F-F-F-F-R6-F');
  assert.deepEqual([early,small].map(n=>round(100*n.hands.QQ.freq[1])),[6.88,95.94]);
  assert.ok(king.sections.some(s=>s.paragraphs.join('').includes('6.88%')));
  const n=source(jacks,17658,'CO-catch');
  assert.equal(n.line[0],'F-F-F-F-R2-F-R6-F-R30');
  assert.deepEqual(['TT','JJ','AJo','KJo','QJo'].map(h=>n.hands[h].freq[1]),[1,1,0,0,0]);
  const results=['99','TT','JJ','QQ'].map(h=>vsCall(n,h));
  assert.deepEqual(results,[32.25,34.2,37.85,43.03]);
  assert.deepEqual(values(jacks),results);
});

test('a BTN 4bet and a call of a direct shove diverge, while at 152 left neither KQs nor A3s took the small sizing',()=>{
  const [l]=thirdStageLessons;
  for(const k of [9648,11564]){
    const n=source(l,k,'BTN-jam-back');
    assert.equal(n.line[0],'F-F-F-F-F-R2-R30-F');
    assert.deepEqual(['QTs','KJs'].map(h=>n.hands[h].freq[1]),[0,0]);
  }
  const earlier=source(l,9648,'BTN-catch');
  assert.deepEqual(['KQs','A3s'].map(h=>earlier.hands[h].freq[1]),[1,0]);
  assert.deepEqual(['KQs','A3s'].map(h=>source(l,11564,'BTN-SB').hands[h].freq[2]),[0,0]);
});

test('the ChipEV shove keeps KQo but folds out KJo. The 99 calling frequency applies to fewer than 0.05 combinations',()=>{
  const [l]=thirdCoverLessons;
  for(const seat of ['CO','BTN']){
    const n=source(l,8011,seat+'-jam-back');
    assert.equal(n.actor,seat);
    assert.ok(n.hands.KQo.freq[1]>.999);
    assert.equal(n.hands.KJo.freq[1],0);
  }
  const d=source(l,7979,'BTN-catch').hands['99'];
  assert.deepEqual([d.reach,d.freq[1]],[.0426,1]);
  assert.ok(l.resolution.includes(String(d.reach)));
});

test('weak ace combinations surviving a raise to 5 or 7bb use the opener’s earlier action once',()=>{
  const l=thirdCoverLessons[1],expected=[];
  for(const [seat,price,hand] of [['CO',5,'ATo'],['BTN',7,'A8o']]){
    const n=source(l,11617,seat+'-back');
    assert.ok(n.line[0].endsWith('-R'+price+'-F'));
    const open=source(l,11617,seat);
    for(const j of [0,1]){
      let mass=0;
      for(const [h,d] of Object.entries(n.hands))if(/^A[2-9]/.test(h)){
        const first=open.hands[h].freq[open.actions.findIndex(a=>a.code==='R2')];
        mass+=(h.endsWith('s')?3:9)*first*d.freq[j]/d.freq.reduce((a,b)=>a+b);
      }
      expected.push(round(mass));
    }
    assert.equal(source(l,11617,seat+'-catch').hands[hand].freq[1],0);
  }
  assert.deepEqual(expected,[22.19,3.86,65.94,10.09]);
  assert.deepEqual(values(l),expected);
});
