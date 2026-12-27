import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {suitDecision} from './study/suit-decisions.js';
import {replay} from './study/notation.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {riverData} from './study/river-study.js';
import {price} from './study/content/turn/seated-evidence.js';

function read(slug,first,combo){
  const article=articleById.get('blind-connected-'+slug)?.lesson;
  assert.ok(article,slug);
  const {controls}=lessonStudy(article);
  assert.equal(controls.holding,combo);
  assert.equal(controls.spectrum[5],combo);
  assert.equal(controls.nodeIds[0],first);
  assert.ok(suitDecision(first,combo)?.reach>0);
  for(const id of controls.nodeIds){
    const node=nodes[id];
    assert.equal(node.depth,30);
    assert.equal(node.mode,'ChipEV');
    assert.equal(replay(node).next,node.actor);
    if(id.includes('-vs-')){
      assert.ok(controls.nodeIds.includes(node.parent),node.parent);
      if(node.actor==='SB')assert.ok(controls.nodeIds.includes(nodes[node.parent].parent));
    }
  }
  return article.sections.map(s=>s.chart.rows.map(r=>r[1]));
}

test('defending and equity stay neutral next to explicit calls and raises, checks share the call color',()=>{
  function paint(slug,index){
    const chart=articleById.get('blind-connected-'+slug).lesson.sections[index].chart;
    return chart.rows.map((_,i)=>chartColor(chart,i));
  }
  assert.deepEqual(paint('king-seven',0),[null,null,actionColors.call,actionColors.call]);
  assert.deepEqual(paint('fifty-four',1),Array(4).fill(actionColors.call));
  assert.deepEqual(paint('double-high',0),[null,null,actionColors.raise,actionColors.raise]);
});

test('initial river choices reveal the difference between the hands without asking the reader to guess',()=>{
  const cases=[
    ['king-seven','9h',[-1,-1,1]],
    ['overpairs','2h',[1,-1]],
    ['double-gutshot','Jh',[1,0]],
    ['fifty-four','2c',[-1,1]],
    ['ace-six','2d',[-1,1]],
    ['double-high','2s',[1,0]],
    ['ace-heart','2h',[-1,-1,1]],
  ];
  for(const [slug,card,expected] of cases){
    const section=articleById.get('blind-connected-'+slug).lesson.sections.find(s=>s.riverStudy);
    assert.ok(section,slug);
    const {initial,games}=riverData(section.riverStudy);
    assert.equal(initial,card,slug);
    assert.deepEqual(games.flat().map(deal=>deal.find(r=>r[0]===initial)[1]),expected,slug);
  }
});

test('T87 turns a call into a fold at the same price. Only compatible SB betting combinations count',()=>{
  const rows=read('king-seven','iso-Th8d7c-vs-R6','Ks7h');
  assert.deepEqual(rows[0],[59.42,57.32,100,0]);
  assert.deepEqual(rows[1],[8.51,3.18,35.09,22.58,0,24.37]);
  assert.deepEqual(rows[2],[22.87,20.69,82.45,72.26]);
  assert.deepEqual(rows[3],[3.061,.402,1.896,-.108]);
  assert.deepEqual(rows[4],[-.089,.946,.907]);
});

test('T87 allows both blind raise orders, but pocket jacks and queens trade the shove',()=>{
  const rows=read('overpairs','c30-SB-Th8d7c-vs-R6','JsJd');
  assert.deepEqual(rows[0],[0,100,100,0]);
  assert.deepEqual(rows[1],[36.31,26.82,15.56,4.49,70.2,54.75]);
  assert.deepEqual(rows[2],[74.58,66.42,64.37,62.14]);
  assert.deepEqual(rows[3],[1.82,9.48,9.97,1.71]);
  assert.deepEqual(rows[4],[-.095,.327,.081,-.135]);
});

test('Q6 and 64 in the unraised pot count the extra 5, and a J on the board can win instead of chopping',()=>{
  const rows=read('double-gutshot','limp-Th8d7c-X-vs-R2','6h4h');
  assert.deepEqual(rows[0],[37.59,34.71,41.91,36.94]);
  assert.deepEqual(rows[1],[.263,1.072,-.208,.517]);
  assert.deepEqual(rows[2],[6.82,3.41,15.91,90.91]);
  assert.deepEqual(rows[3],[.517,.247,-.283,.123]);
  assert.deepEqual(rows[4],[34,64.1,0,10.4]);
});

test('a single suit can account for most folds when the other suits bet first',()=>{
  const rows=read('fifty-four','c30-SB-Th8d7c-X-vs-R2','5s4s');
  assert.deepEqual(rows[0],[99.9,0,.1,0]);
  assert.deepEqual(rows[1],[99.2,23.9,28.7,19.8]);
  assert.deepEqual(rows[2],[57.81,13.93,16.72,11.54]);
  assert.deepEqual(rows[3],[6.18,1.19,17.16,9.68]);
  assert.deepEqual(rows[4],[-.207,.104,-.002,.243]);
});

test('A6 can fold less often without delivering more calling combinations to the turn',()=>{
  const rows=read('ace-six','c30-SB-Jh9d7c-X-vs-R2','As6d');
  assert.deepEqual(rows[0],[61.18,36.05,18.04,71.17]);
  assert.deepEqual(rows[1],[7.152,6.774,2.442,1.032,1.015,.722]);
  assert.deepEqual(rows[2],[13.95,8.46,5.9,10.79]);
  assert.deepEqual(rows[3],[2.629,-.001,2.493,.019]);
  assert.deepEqual(rows[4],[-.0033,.00424,.01126,.05744]);
});

test('QT and KT both complete on an 8 but only one can expect much more than a chop with T8',()=>{
  const rows=read('double-high','limp-Jh9d7c-X-vs-R1','QsTc');
  assert.deepEqual(rows[0],[57.37,60.75,46.9,4.7]);
  assert.deepEqual(rows[1],[45.06,79.88,30.38,27.99]);
  assert.deepEqual(rows[2],[96.59,54.55,96.59,96.59]);
  assert.deepEqual(rows[3],[16.6,11,46.9,4.7]);
  assert.deepEqual(rows[4],[-.0011,-.00015,.00145,-.00101]);
});

test('J53 separates the ace of hearts from a low heart, and retains hands with no flush blocker in the small pot',()=>{
  const rows=read('ace-heart','iso-Jd5h3h-vs-R6','Ah6d');
  assert.deepEqual(rows[0],[.163,.336,.71,-.626,-.008,.363]);
  assert.deepEqual(rows[1],[14.58,40.35,7.1,0]);
  assert.deepEqual(rows[2],[2.78,1.95,2.78]);
  assert.deepEqual(rows[3],[0,0,15.91]);
  assert.deepEqual(rows[4],[100,42.7,0]);
});

test('J53 keeps only unblocked J6s and counts river outs with the entire 87s draw still in play',()=>{
  const rows=read('sixes','iso-Jd5h3h-vs-R6','6s6c');
  assert.deepEqual(rows[0],[55.6,0,.1,0,51.7,50.1]);
  assert.deepEqual(rows[1],[.222,0,0,.589]);
  assert.deepEqual(rows[2],[5.86,81.21,81.21]);
  assert.deepEqual(rows[3],[70,45.25,91.21,61.92]);
  assert.deepEqual(rows[4],[4.55,2.27,88.64,68.18]);
  assert.deepEqual(rows[5],[-.053,.045,.126,-.203]);
});

test('973 KJo changes direction only after weighting each offsuit combo by the small blind check',()=>{
  const rows=read('king-jack','c30-SB-9h7h3d-X-vs-R4','KhJs');
  assert.deepEqual(rows[0],[49.02,33.54]);
  assert.deepEqual(rows[1],[39.73,50,49.02,33.54]);
  assert.deepEqual(rows[2],[79.8,46.07,50.62,91.27]);
  assert.deepEqual(rows[3],[50,50,38.81,66.46]);
  assert.deepEqual(rows[4],[13.64,31.82,31.82]);
  assert.deepEqual(rows[5],[68.18,88.64,70.45]);
  assert.deepEqual(rows[6],[.001,1.137,.979,-.323,.573,.385]);
});

test('973 prices a bare gutshot separately from diamond backdoors and removes the heart draws that chose a different size',()=>{
  const rows=read('eight-five','iso-9h7h3d-X-vs-R6','8h5h');
  assert.deepEqual(rows[0],[0,86.26,38.67]);
  assert.deepEqual(rows[1],[26.77,25,27.78,30]);
  assert.deepEqual(rows[2],[.211,.812,6.624,-.726,-.012,7.021]);
  assert.deepEqual(rows[3],[5.82,26.59,7.35,0]);
  assert.deepEqual(rows[4],[78.36,1.58,16.96,3.1,0,0]);
  assert.deepEqual(rows[5],[48.28,47.78,29.9]);
  assert.deepEqual(rows[6],[100,0,0]);
  assert.deepEqual(rows[7],[7.021,7.038,7.036]);
});

test('973 grades the gutshot against T8, Q9 and a flush draw after the lead, retaining the 8h redraw',()=>{
  const rows=read('four-heart','iso-9h7h3d-vs-R6','5s4h');
  assert.deepEqual(rows[0],[.01,84.13]);
  assert.deepEqual(rows[1],[13.73,44.82,6.19,0]);
  assert.deepEqual(rows[2],[.382,.542,.531,-.465,-.056,.001]);
  assert.deepEqual(rows[3],[100,0,81.82]);
  assert.deepEqual(rows[4],[100,20.45,0]);
  assert.deepEqual(rows[5],[0,2.27]);
  assert.deepEqual(rows[6],[4.61,3.364,2.419]);
  assert.deepEqual(rows[7],[0,95.2,0]);
});

test('765 two-tone straight comparison follows both actual redraws and counts them as splits',()=>{
  const rows=read('short-end','iso-7d6c5c-X-vs-R8','4s3s');
  assert.deepEqual(rows[0],[100,0,8.15]);
  assert.deepEqual(rows[1],[87.1,90.6,93.33]);
  assert.deepEqual(rows[2],[95.3,96.11,96.72]);
  assert.deepEqual(rows[3],[3.41,50,96.59]);
  assert.deepEqual(rows[4],[3.41,3.41,50]);
  assert.deepEqual(rows[5],[3.859,3.429,3.429,10.263,10.28,7.804]);
  assert.deepEqual(rows[6],[68.86,81.47,89.08,78.77,83.22,88.91]);
  assert.deepEqual(rows[7],[.15934,-.06677,-.0015]);
});

test('765 held A4 and A8 cross the same outs with distinct overcard and higher-straight effects',()=>{
  const rows=read('top-end','iso-7d6c5c-X-vs-R8','As8h');
  assert.deepEqual(rows[0],[0,99.52]);
  assert.deepEqual(rows[1],[41.01,41.82,37.93,46.06,25.86,36.72]);
  assert.deepEqual(rows[2],[20.45,20.45,20.45,79.55]);
  assert.deepEqual(rows[3],[92.05,92.05,3.41]);
  assert.deepEqual(rows[4],[93.18,87.5]);
  assert.deepEqual(rows[5],[38.17,39.51,34.97,44.25,62.3,68.9]);
  assert.deepEqual(rows[6],[-.63,.269,-.578,.266]);
});

test('a river eight after the four makes 95 a higher straight than the board, not a chop',()=>{
  const spot=articleById.get('blind-connected-top-end').lesson.sections[4];
  assert.equal(spot.riverStudy?.board,'7d6c5c4s');
  const {games,initial}=riverData(spot.riverStudy),outcomes=games[0][0];
  assert.equal(initial,'8c');
  assert.deepEqual(outcomes.filter(([c])=>c[0]==='8').map(([,r])=>r),[-1,-1,-1]);
  assert.equal(outcomes.filter(([,r])=>r===1).length,41);
  assert.doesNotMatch(spot.chart.insight,/三張 8 追平/);
});

test('heads-up re-raises charge only the balance at the current street, including a shove over a lead',()=>{
  assert.deepEqual(price('limp-Jh9d7c-vs-R1-vs-R3p5'),{due:2.5,final:10});
  assert.deepEqual(price('iso-Th8d7c-vs-R6-vs-RAI'),{due:20.5,final:61});
  assert.deepEqual(price('iso-Th8d7c-vs-R6-C-9s-X'),{due:0,final:20});
});

test('Shoving with the active overpair changes the call range and isolates the equity after a call',()=>{
  const a=articleById.get('blind-connected-overpairs').lesson;
  assert.equal(a.replyStudy.id,'c30-SB-Th8d7c-vs-R6-vs-RAI');
  assert.deepEqual(read('overpairs','c30-SB-Th8d7c-vs-R6','JsJd')[5],[38.93,36.48,54.69,59.7]);
});

test('A8 has the bigger pair but an ace cannot win against AT when 76 can still make the straight',()=>{
  const r=read('low-pair','iso-Th8d7c-vs-R6-vs-RAI','7h6h');
  assert.deepEqual(r[0],[92.2,30,11]);
  assert.deepEqual(r[1],[100,0,0]);
  assert.deepEqual(r[2],[36.52,10,20.91,36.46,21.01,21.01]);
  assert.deepEqual(r[3],[27.29,22.01,29.22,36.78,9.87,20.67]);
  assert.deepEqual(r[4],[2.925,-5.615,-4.582]);
});

test('A8 at the same all-in price separates the original 98 from the fraction subsequently pushed',()=>{
  const r=read('ace-eight','c30-SB-Th8d7c-vs-R6-vs-RAI','As8h');
  assert.deepEqual(r[0],[30,2.5,0,100]);
  assert.deepEqual(r[1],[2.34,10.47,0,7.34,1.31,12]);
  assert.deepEqual(r[2],[2.34,7.89,0,4.95,1.31,11.21]);
  assert.deepEqual(r[3],[14.7,44.52,52.05,53.51]);
  assert.deepEqual(r[4],[-5.615,.876]);
});

test('A8 crosses the price after dropping 97o, 98o and T9o only if the suited draws shove often enough',()=>{
  const r=read('ace-eight','c30-SB-Th8d7c-vs-R6-vs-RAI','As8h');
  // All available 97, 98 and T9 shove. The BB retains 50.575, 37.765
  // and 28.765 weighted combos respectively, including other original jams.
  assert.deepEqual(r[5],[36.62,30.29,34.33,33.61]);
  // In each pair compare keeping the solved flop mix against forcing all
  // three draws to jam. The price is still 20.5bb to win a 61bb pot.
  assert.deepEqual(r[6],[-3.064,-2.024,-.592,.44]);
});

test('calling a shove keeps 98 and JJ in these blind ranges while K6s and QJ fold',()=>{
  const r=read('overpairs','c30-SB-Th8d7c-vs-R6','JsJd');
  assert.deepEqual(r[6],[100,0,100,0]);
  assert.deepEqual(r[7],[31.52,17.73]);
});
