import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {boardText} from './study/notation.js';
import {showdownRates} from './study/runout.js';
import {suitDecisions} from './study/suit-decisions.js';
import {edges} from './study/content/edges/edges.js';
import {stories} from './study/content/archive/stories.js';

const lesson=id=>[...edges,...stories].find(l=>l.id===id);
const action=(id,h,code)=>nodes[id].hands[h].freq[nodes[id].actions.findIndex(a=>a.code===code)];
for(const [slug,key,combo,other,reply] of [
  ['edge-connectors','d80-CO-SB-4','JsTs','d80-CO-SB-3','ATo'],
  ['edge-tenth','bp25-R3-R7.5-R33.9','TsTd','bp25-R3-R7.5-R15-R34','A9o'],
  ['edge-queens','i15-BB-SB','QsQd','bi15-R3.5-R8-R30','AKo'],
  ['edge-cover','p25-BB-HJ','AsQd','k9370-BTN-BB3','A5s'],
  ['edge-ace-king','ift-BB-UTG','AsKd','ift-BTN-BB3','A9o'],
  ['two-pair','c30-LJ-Ad6s2h-XB','6c2c','c30-LJ-Ad6s2h9c-X-vs-R7p9','A2o'],
]){
  test(slug+' opens the priced hand and uses an opponent who can take the follow-up action',()=>{
    const l=lesson(slug),{nodeIds,examples,holding}=lessonStudy(l).controls;
    assert.deepEqual([nodeIds?.[0],examples?.[0],holding],[key,handClass(combo),combo]);
    assert.ok(l.intro.includes(boardText(combo)));
    assert.equal(examples[nodeIds.indexOf(other)],reply);
    for(const [i,id] of nodeIds.entries())assert.ok(nodes[id].hands[examples[i]]?.reach>0,id);
  });
}

test('30bb HJ / BB on K66 uses a pocket pair which can flat, and exact heads-up shares for both examples',()=>{
  const line=lesson('donk').sections.flatMap(s=>s.paragraphs).find(p=>p.includes('K❤️6❤️6🔷'));
  const pairs=line.match(/\b([2-9])\1\b/g);
  for(const h of pairs)assert.ok(action('c30-BB-HJ',h,'C')>0,h+' cannot reach this flop');
  const hero=['7c6c','5c5d'];
  for(const h of hero){
    assert.ok(action('c30-BB-HJ',handClass(h),'C')>0);
    assert.ok(line.includes(boardText(h)));
    assert.ok(line.includes((100*showdownRates('Kh6h6d',h,['KsQs'])[0]).toFixed(2)+'%'));
  }
});

test('the site 50bb squeeze distinguishes BTN K7o from K7s, and the latter from an SB flat',()=>{
  const id='sq50-BTN-SB-BB-raise',back=id+'-F';
  const rates=[action(id,'K7o','F'),action(id,'K7s','C'),action(back,'K7s','C')];
  const p=lesson('squeeze').sections[1].paragraphs.find(p=>p.includes('10.3bb'));
  assert.ok(p?.includes('K7o')&&p.includes('K7s'));
  assert.deepEqual([...p.matchAll(/([\d.]+)%/g)].map(m=>Number(m[1])),rates.map(v=>+(v*100).toFixed(1)));
});

test('A6s can be ahead of both KJs and A4s and still prefer the immediate pot',()=>{
  const section=lesson('short-ace').sections.at(-1);
  // Preflop, with A♣6♣ fixed, all legal five-card boards for each
  // opposing combo have the same weight. Ties contribute half the pot.
  const rows=[['KJs',4,3859793,33645],['A4s',3,2110836,1630410]];
  const boards=48*47*46*45*44/120;
  assert.deepEqual(section.chart.rows,rows.flatMap(([h,n,w,t])=>[9,14].map(d=>{
    const eq=(w+t/2)/(n*boards),gain=(2*d+2.5)*eq-d;
    assert.ok(gain>0&&gain<4.5);
    return [h+' · '+d+'bb',+gain.toFixed(3)];
  })));
  assert.equal(section.chart.unit,'bb');
});

test('the 7.9bb double barrel after a 1.9bb c-bet has a call and a different raise price',()=>{
  const id='c30-LJ-Ad6s2h9c-X-vs-R7p9';
  const n=nodes[id],c=lesson('two-pair').sections.at(-1).chart;
  assert.deepEqual(n.line.slice(1),['X-R1.9-C','X-R7.9']);
  assert.equal(n.pot,17.4);
  assert.equal(action(id,'A2o','C'),.999);
  assert.deepEqual(c.rows.map(([,v])=>v),n.hands.A2o.ev.slice(1));
  assert.equal(c.unit,'bb');
  assert.deepEqual(c.colors,['call','raise','jam']);
  assert.ok(c.rows[1][0].includes('16.25'));
});

test('the 7.9bb bet retains more AKo with As2d removed, but almost the same amount of QJo',()=>{
  const id='c30-LJ-Ad6s2h9c-X',n=nodes[id];
  const exposure=(hand,code)=>{
    const i=n.actions.findIndex(a=>a.code===code);
    return +suitDecisions(id,hand).filter(x=>!x.combo.includes('As')&&!x.combo.includes('2d'))
      .reduce((sum,x)=>sum+x.reach*x.freq[i],0).toFixed(2);
  };
  const counts=['AKo','QJo'].flatMap(h=>['R5.2','R7.9'].map(c=>exposure(h,c)));
  assert.deepEqual(counts,[.61,1.40,1.60,1.62]);
  const paragraph=lesson('two-pair').sections.at(-1).paragraphs.find(p=>p.includes('A♠️2🔷'));
  assert.deepEqual([...(paragraph??'').matchAll(/([\d.]+) 組/g)].map(m=>+m[1]),counts);
});
