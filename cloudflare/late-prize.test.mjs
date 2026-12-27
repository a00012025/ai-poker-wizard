import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {bountyView} from './study/knockout-lab.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

function charts(key){
  const entry=articleById.get('late-prize-'+key),l=entry?.lesson;
  assert.ok(l,key);
  const {controls:{nodeIds,examples},bounty}=lessonStudy(l);
  assert.equal(l.focus,handClass(l.holding));
  assert.equal(l.focus,examples[0]);
  assert.equal(l.bountyStudy.id,nodeIds[0]);
  const {current}=bountyView(bounty.split('/'));
  assert.equal(current.knockout.id,nodeIds[0]);
  assert.equal(current.knockout.approx,false);
  assert.ok(Number.isFinite(current.knockout.value));
  assert.equal(nodeIds.length,new Set(nodeIds).size);
  for(const [i,id] of nodeIds.entries()){
    const n=nodes[id];
    assert.equal(n.unit,'GTOW EV',id);
    assert.ok(['ICM','PKO'].includes(n.mode));
    assert.ok(n.hands[examples[i]]?.reach>0,l.id+' '+id);
  }
  const doc=articleText(entry);
  return l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight),c.label);
    if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length);
    return c.rows.map(([,v])=>v);
  });
}

test('a six-combo pair on the open boundary and a suited connector lose different fractions of their original mass',()=>{
  const figures=charts('fours');
  assert.deepEqual(figures[0],[20.19,24.65,25,27.59,18.94,22.77,23.86,26.74]);
  assert.deepEqual(figures[1],[3.1818,0,6,4.425,0.2994,0,6,0]);
  assert.deepEqual(figures[2],[0.00003,0.028,-0.00002,0.01494]);
  assert.deepEqual(figures[3],[15.82,0,49.18,59.35,0,0.45,0,2.15]);
  assert.deepEqual(figures[4],[0,63.05,100,100,0,0.06,54.49,100]);
  assert.deepEqual(figures[5],[0,0,1.17,52.04,52.36,100,100,100]);
});
test('ATo shoves where KTs flats and ATs can earn more by flatting at the same effective price',()=>{
  const figures=charts('king-ten');
  assert.deepEqual(figures[0],[8.48,11.03,11.21,13.68,8.27,10.38,11.21,13.84]);
  assert.deepEqual(figures[1],[99.96,0,2.09,100,0.03,100,0,100]);
  assert.deepEqual(figures[2],[0.00309,-0.02127,-0.00174,0.01873,-0.01039,0.02101,-0.01819,0.05643]);
  assert.deepEqual(figures[3],[0.39922,0.41795,0.57628,0.57541]);
  assert.deepEqual(figures[4],[0,99.8,99.96,100,0,22.05,82.39,99.66]);
  assert.deepEqual(figures[5],[100,7.63,100,0,100,0,2.42,85.34]);
});
test('the big blind keeps aces but jams kings and the best lower pair is not always the one shoving most',()=>{
  const figures=charts('aces');
  assert.deepEqual(figures[0],[99.52,27.03,48.71,8.44,99.53,75.31,73.46,21.19]);
  assert.deepEqual(figures[1],[-0.0412,0.13315,-0.0005,0.17101,-0.00002,0.1636,0.00055,0.17154]);
  assert.deepEqual(figures[2],[48.65,0,57.92,99.98,99.97,99.97,99.88,99.98]);
  assert.deepEqual(figures[3],[-0.02762,0.06295,0.08644,0.13511]);
  assert.deepEqual(figures[4],[-0.01376,-0.00031,-0.00019,0.00176,-0.00575,-0.0038,-0.00231,0.01691]);
  assert.deepEqual(figures[5],[0,0,0.05,30.04,0,34.72,75.27,99.95]);
  assert.deepEqual(figures[6],[-0.01248,0.00001,0.00018,0.00643]);
});

test('QJo tracks the early seat while a nine-high suited connector can still fold where fives enter',()=>{
  const figures=charts('queen-jack');
  assert.deepEqual(figures[0],[14.47,17.39,20.1,15.36,17.58,20.41]);
  assert.deepEqual(figures[1],[0.5784,5.988,11.94,6.3492,11.4012,12]);
  assert.deepEqual(figures[2],[-0.00014,0.00003,0.00036,-0.00001,0.00012,0.00754]);
  assert.deepEqual(figures[3],[0.95,0,89.68,39.13,100,100,3.85,0,89.45,54.02,100,100]);
  assert.deepEqual(figures[4],[0,0,99.98,0,0,100]);
  assert.deepEqual(figures[5],[24.88,25.62,23.69,37.16,36.65,35.45]);
  assert.deepEqual(figures[6],[0.01201,0.00875,0.01056,-0.01632,-0.02221,-0.01849]);
});
test('TT can shove in an otherwise sparse reshove and 99 loses more against a 26bb opener than a 28bb opener',()=>{
  const figures=charts('nines');
  assert.deepEqual(figures[0],[1.1841,0.0248,0.0065,1.6608,0.0258,0.0058]);
  assert.deepEqual(figures[1],[72.87,99.99,0.12,2.2,0.16,0.38,96.96,100,0.01,1.95,0,0.09]);
  assert.deepEqual(figures[2],[0.01169,-0.00259,-0.01399,0.01557,-0.00764,-0.00444]);
  assert.deepEqual(figures[3],[0.53514,0.53473,0.53443]);
  assert.deepEqual(figures[4],[-0.00071,-0.02988,-0.00059]);
  assert.deepEqual(figures[5],[-0.00305,-0.02988,0.00004,-0.00059]);
});
test('HJ covers four remaining players and CO cannot cover anyone despite being later',()=>{
  const figures=charts('thirty-eight');
  assert.deepEqual(figures[0],[35.48,27.59,34,28.67]);
  assert.deepEqual(figures[1],[68.92,100,0,0,20.84,100,0,0]);
  assert.deepEqual(figures[2],[-0.00013,0.01823,-0.04135,-0.01429]);
  assert.deepEqual(figures[3],[100,100,0,39.07,99.99,100,0,39.9]);
  assert.deepEqual(figures[4],[45.09,10,0,80.96]);
  assert.deepEqual(figures[5],[25.99,13.62,27.01,14.63]);
});
test('BB 77 and AJo shift together and 88 reveals a narrower reshove alternative',()=>{
  const figures=charts('sevens');
  assert.deepEqual(figures[0],[0,0,100,100,0,0,100,100]);
  assert.deepEqual(figures[1],[-0.06687,-0.06496,0.19879,0.04431]);
  assert.deepEqual(figures[2],[82.49,100,41.47,100]);
  assert.deepEqual(figures[3],[-0.00001,0.06071,0,0.05988]);
  assert.deepEqual(figures[4],[0.00225,0.29873,-0.06006,0.19273]);
  assert.deepEqual(figures[5],[-0.00002,0.03958,0.00004,0.03457]);
});

test('A9s and A5s take opposite first actions before the same 5bb reraise and never get their open mass twice',()=>{
  const figures=charts('ace-nine');
  assert.deepEqual(figures[0],[18.85,26.33,16.86,26.2]);
  assert.deepEqual(figures[1],[0.12,95.79,58.6,63.9]);
  assert.deepEqual(figures[2],[3.9952,0.1684,1.656,1.444]);
  assert.deepEqual(figures[3],[3.89,15.12,3.33,15.44]);
  assert.deepEqual(figures[4],[99.64,0,96.7,0.1]);
  assert.deepEqual(figures[5],[0.01297,-0.07085,0.01495,-0.04025]);
  assert.deepEqual(figures[6],[1.25473,0.38457,1.31632,0.37628]);
});
test('22 can push with fold equity but cannot call the same final size while 33 can',()=>{
  const figures=charts('deuces');
  assert.deepEqual(figures[0],[100,99.97,47.39,95.35]);
  assert.deepEqual(figures[1],[0.01849,0.02342,0.00091,0.00714]);
  assert.deepEqual(figures[2],[39.65,41.36]);
  assert.deepEqual(figures[3],[-0.14056,0.05503,-0.06158,0.13886]);
  assert.deepEqual(figures[4],[18.98,52.86,46.75,18.96,53.3,47.99]);
  assert.deepEqual(figures[5],[50.57,100,100,100]);
  assert.deepEqual(figures[6],[-0.00171,0.01531,0.03194,0.03118,-0.12706,-0.09305,-0.13155,-0.10167]);
});
test('a prior BTN open and 3bet flat select different combos even for an offsuit king near zero',()=>{
  const figures=charts('king-eight');
  assert.deepEqual(figures[0],[17.11,100,29.29,3.93,100,73.01]);
  assert.deepEqual(figures[1],[5.4576,1.1716,3.048,2.9204]);
  assert.deepEqual(figures[2],[0,37.77,99.92,0,1.08,98.01]);
  assert.deepEqual(figures[3],[-0.10398,0.00017,0.05155,-0.11346,-0.00469,0.01116]);
  assert.deepEqual(figures[4],[-0.44419,-0.1567,1.96985,-0.51615,-0.18892,1.94746]);
  assert.deepEqual(figures[5],[83.7,16.3,99.2,0.8]);
});
test('BTN shoves threes over 8bb but can only call at the fives boundary over a 32bb jam',()=>{
  const figures=charts('threes');
  assert.deepEqual(figures[0],[0.02,100,100,0.03,100,100]);
  assert.deepEqual(figures[1],[14.49,3.1,14.22,3.2]);
  assert.deepEqual(figures[2],[0,44.33,0,47.37]);
  assert.deepEqual(figures[3],[-0.09599,0.00245,-0.09259,-0.0006]);
  assert.deepEqual(figures[4],[0,0,55.76,100,0,0,61.57,100]);
  assert.deepEqual(figures[5],[5.3628,4.6566,3.4224,2.82,1.6386,6,6]);
  assert.deepEqual(figures[6],[-1.08772,0.00267,0.60059,-1.04168,0.00274,0.67105]);
});
test('KTs and QJs stay apart against short pairs and AJo while BTN remains covered',()=>{
  const figures=charts('king-call');
  assert.deepEqual(figures[0],[0.24651,0.27828,0.257,0.28698]);
  assert.deepEqual(figures[1],[38.33,100,22.54,100]);
  assert.deepEqual(figures[2],[0.32177,0.24474,0.31948,0.3072]);
  assert.deepEqual(figures[3],[97.05,0.01,99.98,0.02]);
  assert.deepEqual(figures[4],[40.81,50.31,48.68,31.17,50.96,48.93]);
  assert.deepEqual(figures[5],[0.03414,-0.11224,0.04547,-0.11275,0.086,-0.34964,0.02037,-0.44629]);
  assert.deepEqual(figures[6],[0.00232,0.00012,-0.00035,-0.00266]);
});

test('87s opens all in but folds to a shove while 98s goes the other way at the 50-player table',()=>{
  const figures=charts('eight-seven');
  assert.deepEqual(figures[0],[37.49,40.43,50.58,52.14]);
  assert.deepEqual(figures[1],[1.4308,4,0.1324,0.0012,4,1.4172]);
  assert.deepEqual(figures[2],[-0.0022,0.00635,-0.00009,0.00016,0.01562,0.02049]);
  assert.deepEqual(figures[3],[41.22,42.77,39.59,40.92]);
  assert.deepEqual(figures[4],[0.04743,-0.05367,-0.14469,0.03854,-0.08341,-0.18265]);
  assert.deepEqual(figures[5],[34.56,50.06,68.15,34.19,49.1,50,41.27,39.52,33.38]);
  assert.deepEqual(figures[6],[-0.05684,-0.22907,-0.34373]);
});
test('a free flop and a 4bb raise compete with jamming 44 over a limp',()=>{
  const figures=charts('free-fours');
  assert.deepEqual(figures[0],[28.75,28.64]);
  assert.deepEqual(figures[1],[2.8746,5.7654,4.9704,1.845,5.7894,5.4888]);
  assert.deepEqual(figures[2],[49.95,24.28,14.38,11.4,51.55,20.89,15.3,12.27]);
  assert.deepEqual(figures[3],[100,94.94,0.07,0,100,4.42,0,0]);
  assert.deepEqual(figures[4],[0.01744,0.0028,-0.01133,-0.03601,0.01512,-0.00165,-0.02266,-0.05725]);
  assert.deepEqual(figures[5],[-0.03928,0.00006,-0.00165]);
  assert.deepEqual(figures[6],[-0.02199,0.00034,0.00176]);
});
test('effective stacks leave the small blind 0.1bb after calling 9.9 but the big blind still has 5.1',()=>{
  const figures=charts('almost-ten');
  assert.deepEqual(figures[0],[0.82,0.49]);
  assert.deepEqual(figures[1],[1.0296,0.7398,0.0012,0.5112,0.5808,0.1392]);
  assert.deepEqual(figures[2],[6.98,18.5,9.94,16.94]);
  assert.deepEqual(figures[3],[16.68,1,94.61,28.49]);
  assert.deepEqual(figures[4],[-0.00011,-0.00007,0.00032,-0.0005]);
  assert.deepEqual(figures[5],[0.04595,0.03924,0.05804,0.03581]);
  assert.deepEqual(figures[6],[0.02862,0.00416,-0.00872]);
});

test('PKO late lessons trace both blind actions and the preceding opening decisions across the 67 assigned spots',()=>{
  const linked=new Set([...articleById.values()].filter(e=>e.lesson.id.startsWith('late-prize-')).flatMap(e=>e.lesson.nodeIds));
  const required=[];
  for(const stem of ['k10233','k9828','k10208','k9477']){
    const deep=stem==='k10208'||stem==='k9477';
    const seats=['UTG','UTG+1','LJ','HJ',...deep?['CO']:[]];
    const paths=[...seats.flatMap(s=>[s,'BB-'+s]),'BB-BTN','BTN-BB3','BTN-BB3-jam','BB-SB','BB-limp'];
    if(stem!=='k10233')paths.push('BTN','SB');
    if(stem==='k9828')paths.push('BB-BTN-jam','BB-SB-jam');
    required.push(...paths.map(s=>stem+'-'+s));
  }
  required.push(...['p25','k10208','k9477'].map(k=>'br-'+k+'-SB-R34'));
  assert.equal(new Set(required).size,67);
  assert.deepEqual(required.filter(id=>!linked.has(id)),[]);
});

test('covering SB and covered BB take opposite lines with AJs and AJo at 34 effective',()=>{
  const figures=charts('jack-suited');
  assert.deepEqual(figures[0],[40.84,40.78,38.57]);
  assert.deepEqual(figures[1],[3.998,3.4824,4,1.4256,3.9996,1.6116]);
  assert.deepEqual(figures[2],[0.01018,-0.00017,0.0151,-0.00033,0.00982,-0.00036]);
  assert.deepEqual(figures[3],[57.14,0,0,99.71,3.27,0,99.97,1.93,0]);
  assert.deepEqual(figures[4],[-0.00037,0.01266,0.08714,-0.00175,0.00032,0.03743,-0.00229,0.0031,0.04487]);
  assert.deepEqual(figures[5],[-0.10434,0.01255,0.08701,-0.10453,0.0006,0.03794,-0.10675,0.00349,0.04437]);
  assert.deepEqual(figures[6],[69.97,50,29.12,68.82,47.49,25.04,69.38,69.63,47.47]);
});
test('55 changes near a free flop but 66 gains a much larger premium from isolating at 3.25',()=>{
  const figures=charts('limp-fives');
  assert.deepEqual(figures[0],[42.71,43.85,45.93]);
  assert.deepEqual(figures[1],[3.2334,2.301,2.7456,2.8116,1.578,3.5934,3.3216,1.6776,4.0266]);
  assert.deepEqual(figures[2],[41.16,41.89,41.67]);
  assert.deepEqual(figures[3],[27.47,20.73,96.69,1.67,99.89,100,0.65,96.31,99.99]);
  assert.deepEqual(figures[4],[-0.00018,-0.00061,0.00582,-0.0025,0.03198,0.0904,-0.00751,0.00448,0.05961]);
  assert.deepEqual(figures[5],[-0.02526,-0.02224,-0.04113,-0.0844,-0.01268,-0.05603]);
  assert.deepEqual(figures[6],[-0.00286,-0.00231,-0.01542,-0.00399,-0.01466,-0.00164]);
});
test('tiny SB shove weights retain precision and legal combinations when BB holds a pair',()=>{
  const figures=charts('thin-sixes');
  assert.deepEqual(figures[0],[0.0063,0.0617,0.0622]);
  assert.deepEqual(figures[1],[11.56,12.93,12.87]);
  assert.deepEqual(figures[2],[0.036,0.0258,0.012,0.0048,0.0048]);
  assert.deepEqual(figures[3],[0.051,0.0834,0.0834,0.0834,0.0559,0.0834]);
  assert.deepEqual(figures[4],[35.55,55.19,55.66,56.16,74.5,78]);
  assert.deepEqual(figures[5],[-4.11266,-0.03541,0.10945,0.51349,4.28904,5.63105]);
  assert.deepEqual(figures[6],[0.036,0,0.0258,0.264,0.1758,0,0.3108,0.2268,0.0018]);
  assert.deepEqual(figures[7],[-0.03541,0.10945,0.51349,-0.02764,1.13504,3.69473,0.085,0.43396,3.30567]);
});
test('chip prices alone do not preserve the prize EV ordering of JTs and A9s',()=>{
  const figures=charts('thin-jack');
  assert.deepEqual(figures[0],[0.08,95.83,99.65,46.33,99.74,100,17.74,99.95,99.91]);
  assert.deepEqual(figures[1],[0.0822,0.0804,0.081,0.081]);
  assert.deepEqual(figures[2],[53.83,52.21,49.03,51.95,49.28,72.89]);
  assert.deepEqual(figures[3],[51.38,52.43,48.53,51.18]);
  assert.deepEqual(figures[4],[-0.42391,0.34869,-0.37706,0.33103]);
  assert.deepEqual(figures[5],[-0.006,0.40693,0.02054,0.51107,-0.04721,0.33378,-0.00284,0.50651]);
  assert.deepEqual(figures[6],[0.0048,0.084,0.09]);
});
