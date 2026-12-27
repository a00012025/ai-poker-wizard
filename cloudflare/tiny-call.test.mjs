import test from 'node:test';
import assert from 'node:assert/strict';
import {tinyCallGroups} from './study/content/preflop/tiny-call-lessons.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const all=tinyCallGroups.flatMap(g=>g.list);
const charts=(slug,first,holding)=>{
  const l=all.find(x=>x.id==='tiny-call-'+slug);
  assert.ok(l,slug);
  const c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],first);
  assert.equal(c.holding,holding);
  assert.equal(c.examples[0],l.focus);
  for(const [i,id] of c.nodeIds.entries())assert.ok(nodes[id].hands[c.examples[i]]?.reach>0,id);
  return l.sections.map(s=>s.chart);
};
const values=(c,i)=>c[i].rows.map(([,v])=>v);

test('2bb UTG+1 shove: 65s and A2o switch in opposite directions, even though both clear the heads-up price',()=>{
  const c=charts('sixes','d2-UTG+1-LJ-2jam','6s5s');
  assert.deepEqual(values(c,0),[30.94,34.66,36.36,38.17]);
  assert.equal(c[0].colors,'call');
  assert.deepEqual(values(c,1),[.032,-.185,.001,-.128,-.041,-.05,-.071,.044]);
  assert.deepEqual(values(c,2),[38.05,45.57,45.96,48.6]);
  assert.deepEqual(values(c,3),[41,57.72,50.7,31.11,18.6,29.8]);
  assert.deepEqual(values(c,4),[-.103,.247,-.121,.275,-.138,.318,-.146,.38]);
  assert.deepEqual(values(c,5),[.024,-.012,.007,-.046,-.015,-.087,-.036,-.14]);
});

test('After UTG+1 pushes 3bb, CO calls A5o but folds A6o, while only A4o changes seat by raiser on BTN',()=>{
  const c=charts('ace-five','d3-UTG+1-CO-2jam','Ah5c');
  assert.deepEqual(values(c,0),[-.125,-.187,-.059,-.111,.013,-.026,.116,.087]);
  assert.deepEqual(values(c,1),[45.92,46.03,44.94,47.86]);
  assert.deepEqual(values(c,2),[27.41,26.16,38.4,36.84,32.55,43.54]);
  assert.deepEqual(values(c,3),[-.229,-.169,-.103,-.03,.046]);
  assert.deepEqual(values(c,4),[4,4,12,9,6]);
  assert.deepEqual(values(c,5),[-.044,.046,.023,.01,.116,.087]);
});
test('Four blinds compares 4 suited holdings and 12 offsuit holdings at the same seat and switches the jammer',()=>{
  const c=charts('two','d4-UTG-LJ-2jam','Ad2d');
  assert.deepEqual(values(c,0),[-.07,-.119,-.023,-.024,.034,.068,.097,.192,.173,.322]);
  assert.deepEqual(values(c,1),[-.023,.052,.236,-.607]);
  assert.deepEqual(values(c,2),[.046,.048,.112,.16,.181,.284,.262,.426]);
  assert.deepEqual(values(c,3),[56.53,68.2,55.56,66.96,54.89,65.72]);
  assert.deepEqual(values(c,4),[45.93,45.59,45.41,49.25,48.79,48.9]);
  assert.deepEqual(values(c,5),[.034,-.131,.112,-.075]);
});
test('At 5bb QTo is a more important addition than 12 combos of A4o for KTo, QJo and K9s',()=>{
  const c=charts('king-ten','d5-UTG+1-BTN-2jam','KsTh');
  assert.deepEqual(values(c,0),[-.029,-.071,.028,.043,-.006,.108]);
  assert.deepEqual(values(c,1),[.495,0,0,9,12,3]);
  assert.deepEqual(values(c,2),[42.55,41.65,42.54,41.35,40.45,41.26,42.69,42.03,42.62]);
  assert.deepEqual(values(c,3),[-.138,.004,-.091,.042,-.028,.075,.043,.108]);
  assert.deepEqual(values(c,4),[-.09,-.058,-.035,.007,.028]);
  assert.deepEqual(values(c,5),[-.418,.108,.043,.539,-.006,.474]);
});
test('6bb CO wins with QTs and loses with JTs against UTG+1, though each faces 314.89 all-in combos',()=>{
  const c=charts('queen-ten','d6-UTG+1-CO-2jam','QsTs');
  assert.deepEqual(values(c,0),[-.03,-.065,-.013,-.051,.025,-.011,.043,.005]);
  assert.deepEqual(values(c,1),[314.89,314.89,306.89]);
  assert.deepEqual(values(c,2),[41.88,32.64,31.38,40.24,41.07,31.94]);
  assert.deepEqual(values(c,3),[-.053,-.003,.044,.121]);
  assert.deepEqual(values(c,4),[43.91,43.42,44.11,42.32,42.27,41.68,42.13,42.05,41.3]);
  assert.deepEqual(values(c,5),[-.188,-.142,-.078,-.016,.051]);
  assert.deepEqual(values(c,6),[.059,-.008,.146,.088]);
});
test('7bb 44 and A9o profit differently when the jammer includes A7o and A5o',()=>{
  const c=charts('fours','d7-UTG-CO-2jam','4c4h');
  assert.deepEqual(values(c,0),[-.167,-.354,-.101,-.26,-.03,-.143,.009,-.025,.093,.085]);
  assert.deepEqual(values(c,1),[-.042,-.004,.002,.069,.091,.248,.179,.422]);
  assert.deepEqual(values(c,2),[54.46,68.99,54.59,67.36,51.88,58.09]);
  assert.deepEqual(values(c,3),[47.14,46.51,46.95,47.99,46.52,47.51,46.13,46.5,45.21]);
  assert.deepEqual(values(c,4),[-.048,.007,.074,.151,.209]);
  assert.deepEqual(values(c,5),[.161,.24,.302,.383]);
});
test('8bb has two different routes to 224 combos and 249.2 combos, with KJs beating KQo in complete play',()=>{
  const c=charts('king-jack','d8-UTG-CO-2jam','KhJh');
  assert.deepEqual(values(c,0),[-.081,-.249,-.051,-.188,-.015,-.121,.022,-.052,.077,.028]);
  assert.deepEqual(values(c,1),[44.39,44.49,45.58,45.43]);
  assert.deepEqual(values(c,2),[9,12,6,9,12,9,9,7]);
  assert.deepEqual(values(c,3),[.127,-.059,.158,.005,.209,.087,.256,.169]);
  assert.deepEqual(values(c,4),[45.58,44.49,45.56,45.43,44.35,45.64,46.21,45.64,44.97]);
  assert.deepEqual(values(c,5),[-.008,-.247,.08,-.126,.182,.005,.304,.169]);
});
test('9bb ATo near a mixed call: UTG redirects all AA into minraises but that alone does not justify a call',()=>{
  const c=charts('ace-ten','d9-UTG-LJ-2jam','AcTd');
  assert.deepEqual(values(c,0),[-.052,-.054,.001,-.005,.11,.081,.248,.191,.409,.314]);
  assert.deepEqual(values(c,1),[100,0,8.5,91.5]);
  assert.deepEqual(c[1].colors,['raise','jam','raise','jam']);
  assert.deepEqual(values(c,2),[0,.765,0,0,2.745,9,9,12]);
  assert.deepEqual(values(c,3),[49.99,50.48,48.17,45.55,46.3,45.91]);
  assert.deepEqual(values(c,4),[.341,.25,.507,.377,.672,.497,.836,.621]);
  assert.deepEqual(values(c,5),[-.157,-.223,-.076,-.112,.012,-.004,.108,.107]);
  assert.deepEqual(values(c,6),[-.001,-.001,-.046,.132,-.705]);
});
test('The BTN comparison across all 169 hands has just three negative-to-positive steps, each with 33',()=>{
  const c=charts('threes','d4-CO-BTN-2jam','3d3s');
  const reversals=[];
  for(const opener of ['UTG','UTG+1','CO']){
    const hand=(d,h)=>nodes['d'+d+'-'+opener+'-BTN-2jam'].hands[h];
    for(let d=2;d<9;d++){
      const keys=Object.keys(nodes['d'+d+'-'+opener+'-BTN-2jam'].hands);
      assert.equal(keys.length,169);
      for(const h of keys){
        const [f,c]=hand(d,h).ev,[nf,nc]=hand(d+1,h).ev;
        if(c<f&&nc>nf)reversals.push([opener,h,d,d+1]);
      }
    }
  }
  assert.deepEqual(reversals,[['UTG','33',4,5],['UTG+1','33',4,5],['CO','33',3,4]]);
  assert.deepEqual(values(c,0),[-.004,-.038,.021,.066,.062,-.004,-.056,-.116]);
  assert.deepEqual(values(c,1),[-.013,.019,-.051,-.026,.013,-.024]);
  assert.deepEqual(values(c,2),[0,6,0,6,4.59,6]);
  assert.deepEqual(values(c,3),[1.137,-.038,1.096,.021,.795,-.013,.702,.019]);
  assert.deepEqual(values(c,4),[-.166,.021,.237,-.163,.066,.314,-.193,.062,.353]);
  assert.deepEqual(values(c,5),[5.5,.5,100,100,100,45.5,0,0]);
});
test('The A2o boundary does not transfer to A2s and A3o does not block 22',()=>{
  const c=charts('deuce','d4-CO-BTN-2jam','As2c');
  assert.deepEqual(values(c,0),[.166,.062,0,-.068,-.227]);
  assert.deepEqual(values(c,1),[.093,.18,.027,.123,-.124,-.016]);
  assert.deepEqual(values(c,2),[3,6,7,9,6,3,9,7]);
  assert.deepEqual(values(c,3),[34.19,46.72,31.11,33.63,50,53.13,46.87,50]);
  assert.deepEqual(values(c,4),[.123,.248,.229,-.016,.126,.105,-.216,-.048,-.06]);
  assert.deepEqual(values(c,5),[.502,.492,.378,.221,.107,-.085]);
});
test('A7o changes from a clear call against 8 to a marginal fold against 9; A8o keeps a strong edge',()=>{
  const c=charts('seven','d9-CO-BTN-2jam','Ah7d');
  assert.deepEqual(values(c,0),[.369,.675,.249,.593,.138,.525,-.002,.437]);
  assert.deepEqual(values(c,1),[12,4,1.68,0,0,0]);
  assert.deepEqual(values(c,2),[47.83,47.46,47.23,50,49.69,49.54]);
  assert.deepEqual(values(c,3),[33.48,66.52,30.45,43.38,53.47,65.72]);
  assert.deepEqual(values(c,4),[47.23,45.1,49.54,47.23,46.31,45.86]);
  assert.deepEqual(values(c,5),[-.862,-.085,-.728,.041,-.002,.711]);
});

test('Opening replays display the hands the caller is counting, including hands omitted by one pusher',()=>{
  const examples=[
    ['sixes','c2-UTG+1','KQo'],['ace-five','c3-UTG','A3o'],['ace-five','c3-UTG+1','A3o'],
    ['two','c4-UTG','J8s'],['two','c4-UTG+1','J8s'],['king-ten','c5-UTG','QTo'],['king-ten','c5-UTG+1','QTo'],
    ['queen-ten','c6-UTG+1','K7s'],['fours','c7-UTG','A7o'],['king-jack','c8-UTG+1','QJo'],
    ['ace-ten','c9-UTG','AA'],['ace-ten','c9-UTG+1','AA'],['threes','c3-CO','22'],
    ['threes','c5-UTG','22'],['deuce','c5-CO','22'],['seven','c8-CO','K9o'],['seven','c9-CO','K9o'],
    ['third-ace','d2-UTG+1-LJ-2jam','A5o'],['third-ace','d2-UTG+1-CO-2jam','A5o'],['third-queen','d7-UTG+1-CO-2jam','44']
  ];
  for(const [slug,id,hand] of examples){
    const c=lessonStudy(all.find(l=>l.id==='tiny-call-'+slug)).controls;
    assert.equal(c.examples[c.nodeIds.indexOf(id)],hand,slug+' '+id);
  }
});
test('2bb: alternative first callers change the risk of meeting a bigger ace and a pair even at the same price',()=>{
  const c=charts('third-ace','tiny-2-LJ-call-BTN','As2d');
  assert.deepEqual(values(c,0),[30.77,23.53,23.53,23.53]);
  assert.deepEqual(values(c,1),[.044,-.071,-.272,.066,-.265,.037]);
  assert.deepEqual(values(c,2),[0,0,9,0,9,9,9,9]);
  assert.deepEqual(values(c,3),[28.15,27.27,6.03,49.39,27.98,29.58,6.5,51.06]);
  assert.deepEqual(values(c,4),[22.28,20.53,25.8,23.94]);
  assert.deepEqual(values(c,5),[-.011,.001,.223,.028,.11,-.08]);
  assert.deepEqual(values(c,6),[-.352,.164,-.272,.178,-.265,.159]);
});
test('7bb: BTN checks for a higher kicker after CO calls without counting deals sharing a card',()=>{
  const c=charts('third-queen','tiny-7-CO-call-BTN','QcJc');
  assert.deepEqual(values(c,0),[42.42,29.79]);
  assert.deepEqual(values(c,1),[0,.028,-.009]);
  assert.deepEqual(values(c,2),[16.6,23.92,3.52,37.01]);
  assert.deepEqual(values(c,3),[42.59,49.68,45.26,40.24]);
  assert.deepEqual(values(c,4),[.422,1.163,1.769,-1.49,-.575,.176]);
  assert.deepEqual(values(c,5),[-.592,-.233,.2,.535]);
  assert.deepEqual(values(c,6),[.383,.481,.028,-.27,.161,-.009]);
});
test('Behind the BTN caller only the BB closes the action, and a small-blind call leaves another decision open',()=>{
  const c=charts('both-blinds','d2-UTG+1-BTN-2jam','Ac9h');
  assert.deepEqual(values(c,0),[1.5,8,1,7.5,6.5,23,6,22.5]);
  assert.deepEqual(values(c,1),[74.26,99.93,11.16,18.1]);
  assert.deepEqual(values(c,2),[70.82,29.16,.02,9.13,14.17,76.7]);
  assert.deepEqual(values(c,3),[-.351,-.303,.261,.292]);
  assert.deepEqual(values(c,4),[-.138,-.009,-.038,.306,.406,.433]);
  assert.deepEqual(values(c,5),[25.9,26.78,28.03,24.56,28.47,30.12]);
  assert.deepEqual(values(c,6),[.584,.798,1.539,.422,-.95,-.474]);
});
