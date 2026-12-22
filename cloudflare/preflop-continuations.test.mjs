import test from 'node:test';
import assert from 'node:assert/strict';
import {blinds} from './study/content/preflop/blinds.js';
import {squeeze} from './study/content/preflop/squeeze.js';
import {cold} from './study/content/preflop/cold.js';
import {coldCourse} from './study/content/preflop/cold-course.js';
import {topics} from './study/content/preflop/index.js';

function verify(lessons,checks){
  for(const [id,index,unit,expected,nodes] of checks){
    test(id+' chart '+(index+1)+' keeps the follow-up on the same betting line and decision unit',()=>{
      const l=lessons.find(s=>s.id===id);
      const chart=l.sections[index]?.chart;
      assert.ok(chart?.insight,id);
      assert.equal(chart.unit,unit);
      assert.deepEqual(chart.rows.map(r=>r[1]),expected);
      for(const n of nodes)assert.ok(l.nodeIds.includes(n),n);
    });
  }
}

const facingBlinds=topics.find(topic=>topic.key==='three-button-price').list;
const compared=['br-d25-UTG-SB-2-R7.1-F','br-c25-BB-UTG-R7.5'];
verify(facingBlinds,[
  ['three-utg-queen',0,'%',[23.74,36.64,26.21,18.13],compared],
  ['three-utg-queen',1,'bb',[2.589,2.614,1.943,1.938],compared],
  ['three-utg-queen',2,'%',[1.2,21.8,13,0],['d25-UTG-SB-2','c25-BB-UTG']],
  ['three-utg-queen',3,' 組',[3.11,4.96,1.49,0],compared.map(id=>id+'-RAI')],
  ['three-utg-queen',4,'%',[38.03,40.33,38.51,35.83],compared],
  ['three-utg-queen',5,'%',[38.51,35.83,37.53,37.26],compared],
  ['three-utg-queen',6,'%',[33.2,31.48,63.01,67.63],compared],
  ['three-utg-queen',7,'bb',[.025,-.005,0,-.285],compared],
  ['three-utg-ten',0,'%',[30.86,32.73],compared],
  ['three-utg-ten',1,'%',[41.13,43.34,36.98,40.32],['d25-UTG-SB-2','c25-BB-UTG']],
  ['three-utg-ten',2,'bb',[-.203,-.001,.312,.608],compared],
  ['three-utg-ten',3,'%',[18.74,26.34,34.93,34.38],compared],
  ['three-utg-ten',4,'%',[20.2,20.2,23.84,51.62],compared],
  ['three-utg-ten',5,'%',[23.84,51.62,12.22,43.13],compared],
  ['three-utg-ten',6,'%',[43.13,49.8],compared],
  ['three-utg-ten',7,'bb',[.708,.935,-.203,-.001],compared],
]);

verify(blinds,[
  ['blind-entry',2,'%',[28.5,76,3,100],['bc8-C-R2.5','bc8-C-R3.5']],
  ['blind-switch',2,'%',[0,16,0],['c30-SB']],
  ['limp-short',2,'bb',[-.08,.058,.106,.283],['bc10-C-R2.5','bc10-C-R4']],
  ['limp-back',2,' 組',[5.64,.4,.36,1.58],['bc20-C-R3-R7']],
  ['limp-shove',3,'bb',[-.001,-.008,-.108,-.202],['bc50-C-R3.5']],
  ['limp-deep',2,'bb',[-2.281,-1.197,2.877,14.283],['bc50-C-R3.5-R10-RAI','bc50-C-R3.5-R15-RAI']],
  ['raise-call',2,' 組',[27.30,24.36,36.45,29.66],['d30-SB-BB-4jam']],
  ['blind-pressure',2,' 組',[3.23,1.09,2.03,0],['i15-BB-SB']],
  ['blind-deep',2,' 組',[1.19,1.72,1.54,.52],['bc80-C-R3.5-R11-R25-RAI']],
]);

verify(squeeze,[
  ['squeeze-depth',2,'bb',[1.298,-2.436,2.729,.749],['sq20-LJ-HJ-BTN-jam','sq50-LJ-HJ-BTN-jam']],
  ['squeeze-trap',2,'bb',[.008,-.004,-3.178],['sq30-LJ-HJ-BTN-raise-F','sq30-LJ-HJ-BTN-jam-F']],
  ['squeeze-origin',2,'bb',[.001,.004,.014],['sq30-UTG+1-CO-BB','sq30-UTG+1-BTN-BB','sq30-CO-BTN-BB']],
  ['squeeze-origin',3,' 組',[1.29,6,10.26,8.46],['d30-UTG+1-CO-2','d30-CO-BTN-2']],
  ['squeeze-kicker',2,' 組',[9,3*.99,2.904*3/4*.98898],['sq50-BTN-SB-BB-raise','sq50-BTN-SB-BB-raise-F']],
  ['squeeze-bounty',2,' 組',[.6,4.94,3.51],['sqp25-BTN-SB-BB-jam-F']],
  ['squeeze-seats',2,'bb',[-.21,.295,.142,.596],['sq30-UTG-UTG+1-SB','sq30-UTG-UTG+1-BB']],
]);

test('K7s occasionally takes the opposite action on each side of the 50bb squeeze',()=>{
  const {paragraphs}=squeeze.find(l=>l.id==='squeeze-kicker').sections[2];
  assert.ok(paragraphs.some(s=>s.includes('BTN')&&s.includes('K7s')&&s.includes('99%')));
  assert.ok(paragraphs.some(s=>s.includes('小盲')&&s.includes('K7s')&&s.includes('1.1%')));
});

verify(cold,[
  ['three-jack',2,'bb',[-.661,1.069,.718,-.171],['x-MTTMRonlyGeneral-10.0-F-F-F-F-F-R2-RAI-F']],
  ['cold-tens',2,' 組',[5.28,.84,.69,.63],['d20-UTG-SB-2']],
  ['cold-sixes',2,' 組',[9.9,23.68,24],['d20-LJ-SB-2','d20-HJ-SB-2','d20-CO-SB-2']],
]);
verify(coldCourse,[
  ['cold-flat',3,' 組',[.87,.09,.3,.15,.12],['x-MTTMRonlyGeneral-25.0-F-F-F-F-F-R2.1-R6']],
]);
