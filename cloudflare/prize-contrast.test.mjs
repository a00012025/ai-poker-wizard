import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {bountyView} from './study/knockout-lab.js';
import {articleText} from './study/documents.js';
import {boardText} from './study/notation.js';
import {madeCategory} from './study/runout.js';
import nodes from './study/data.js';

const replies=[17636,17128,10204,11969].map(i=>'contrast-'+i+'-UTG+1-F-R2-F-F-F-F-F-R15');
function entry(key){
  const e=articleById.get('prize-comparisons-'+key);
  assert.equal(e?.chapter.route,'pko',key);
  return e;
}
function graph(key,ix,data,colors=null){
  const chart=entry(key).lesson.sections[ix].chart;
  assert.deepEqual(chart.rows.map(v=>v[1]),data,chart.label);
  assert.deepEqual(chart.colors,colors,chart.label);
}
function decisions(key,...required){
  const lesson=entry(key).lesson;
  const {controls,bounty}=lessonStudy(lesson);
  const {current:b}=bountyView(bounty.split('/'));
  for(const id of [b.id,b.pair,...required])assert.ok(controls.nodeIds.includes(id),id);
  assert.equal(nodes[b.id].line[0],nodes[b.pair].line[0]);
  assert.deepEqual(nodes[b.id].stacks,nodes[b.pair].stacks);
  assert.equal(controls.examples[0],lesson.focus);
  for(const [j,id] of controls.nodeIds.entries()){
    const name=controls.examples[j];
    assert.ok(nodes[id].hands[name]?.reach>0,key+' '+id+' '+name);
  }
  return b;
}

test('KTs and 55 now have actual QJo and KQo reactions after the big blind shove',()=>{
  decisions('ten',replies[1]);
  assert.doesNotMatch(articleText(entry('ten')),/QJo 或 KQo.{0,12}假設/);
  const n=nodes[replies[1]];
  assert.equal(n.hands.QJo.freq[0],1);
  assert.equal(n.hands.KQo.freq[0],.901);
});

test('Facing 15bb is a decision to call 13bb. ATo and A9s go opposite ways',()=>{
  const b=decisions('cover-ace',...replies.slice(0,2));
  assert.equal(b.id,replies[1]);
  assert.equal(b.pair,replies[0]);
  assert.deepEqual([b.regular.value,b.knockout.value],[0,.978]);
  assert.equal(nodes[b.id].pot+13,31.5);
  graph('cover-ace',0,[35.02,39.36,0,97.8,56.93,35.66,0,9.9],'call');
  graph('cover-ace',1,[-.02078,.00495,.00386,-.00075,-.01341,-.00152]);
  graph('cover-ace',2,[0,10.92,0,5.8,4,0],'jam');
  graph('cover-ace',3,[50,32.08,46.48,47.71]);
});

test('The opener has fewer than six combinations of 55 and 44 in different draws',()=>{
  assert.equal(nodes[replies[0]].hands['55'].reach,5.286);
  assert.equal(nodes[replies[1]].hands['44'].reach,2.511);
  graph('cover-ace',5,[.18,100,0,96.97,0,54.28,99.99,100],'call');
  graph('cover-ace',6,[0,0,0,1.19,.01,6,6,6],'call');
});

test('The number of calls removed by KTs differs from how often the opponent folds',()=>{
  decisions('block-kings',...replies.slice(0,2));
  graph('block-kings',0,[116.23,136.5,103.25,124.72,99.67,122.21,99.67,119.21],'call');
  graph('block-kings',1,[202.79,208.72,190.86,190.24],'fold');
  graph('block-kings',2,[63.57,60.46,64.89,60.4,65.28,61.42,64.55,61.56],'fold');
  graph('block-kings',3,[53.52,29.91,49.04,58.93,81.53,50.52]);
  graph('block-kings',4,[37.25,39.68,37.01,38.03,33.28,34.65,34.31,35.84]);
  graph('block-kings',5,[55.19,54.49,48.98,52.71]);
});

const small='contrast-9370-SB-F-R2-F-F-F-F';
const big='contrast-9370-BB-F-R2-F-F-F-F-R7';
const again='contrast-9370-UTG+1-F-R2-F-F-F-F-R7-F';
const catches=['8011','9765','9370'].map((s,i)=>'contrast-'+s+'-SB-F-R2-F-F-F-F-R7-F-'+(i?'R26':'RAI'));
const short=small+'-R7-F-R25p9';

test('Following the PKO opener through 7bb keeps 25.9bb separate from the jam',()=>{
  decisions('fives',small,big,again);
  decisions('jack',small,big,again);
  assert.equal(nodes[again].hands['55'].reach,2.7834);
  assert.equal(nodes[again].pot,11);
  graph('fives',7,[1.85,.01,.31,.61],['fold','call','raise','jam']);
  graph('jack',6,[0,15.6,74.41,47.8],'call');
  graph('jack',7,[-.06751,-.00127,.00111,.13341],'call');
});

test('Each table has 19bb left to call. 99 and AQo reach the same final call at different rates',()=>{
  const b=decisions('collect',...catches,small,big,again);
  assert.equal(b.id,catches[2]);
  assert.equal(b.pair,catches[1]);
  for(const id of catches)assert.equal(nodes[id].pot+19,54);
  graph('collect',0,[33.73,51,43.99],'fold');
  graph('collect',1,[.3,4.96,6,6,6.56,11.72,11.99,12],'call');
  graph('collect',2,[4.58,12,5.33,6.4,4.78,2.01],'fold');
  graph('collect',3,[45.95,46.37,40.13,40.87,41.33,38.42]);
});

test('Card removal and partial responses do not turn heads-up 55 chip estimates into solver EV',()=>{
  graph('collect',4,[32.86,49.94,43.3,32.11,51.08,43.87],'fold');
  graph('collect',5,[35.56,35.33,35.67,40.54,35.52,37.36]);
  const chip=nodes['fu-8011-UTG+1-back'];
  assert.equal(chip.hands['55'].ev[2],-.01178);
  const value=.3286*11+.6714*(.3556*54-24);
  assert.equal(value.toFixed(2),'0.39');
  assert.ok(articleText(entry('collect')).includes('0.39bb'));
});

test('Leaving 0.1bb creates a real raise option. A small-blind flat would leave 53.8bb in the pot',()=>{
  const finish=again+'-R25p9-R26';
  const b=decisions('last-tenth',big,again,short,finish,catches[2]);
  assert.equal(b.id,again);
  assert.equal(nodes[short].pot+18.9,53.8);
  assert.equal(nodes[finish].pot+.1,54);
  graph('last-tenth',0,[11.2,21.78,31.7,57.14,19.89,32.31,37.52,57.45],
    ['raise','jam','raise','jam','raise','jam','raise','jam']);
  graph('last-tenth',1,[.0003,.00025,.00032,.00011,.00004,-.00017]);
  graph('last-tenth',2,[43.99,56.01,43.98,13.62,42.4],['fold','call','fold','call','jam']);
  graph('last-tenth',3,[10.51,89.49,35.97,64.03,48.66,51.34,13.79,86.21],
    ['call','jam','call','jam','call','jam','call','jam']);
  graph('last-tenth',4,[52.39,40.13,39.68,38.42]);
  graph('last-tenth',5,[.31,1.9,.46,1.88,.8,4.5,2.66],'call');
  for(const d of Object.values(nodes[finish].hands))assert.equal(d.freq[1],1);
  assert.equal(nodes[finish].actions[1].freq,1);
  assert.equal(nodes[finish].hands.TT,undefined);
});

test('The covering opener lowers call frequency largely by adding opens, with nearly unchanged call mass',()=>{
  decisions('wheel',replies[2],replies[3]);
  decisions('as-many',replies[2],replies[3]);
  graph('as-many',0,[45.05,35.7],'call');
  graph('as-many',1,[169.38,169.31,206.55,304.9],['call','call','fold','fold']);
  graph('as-many',2,[3.99,.15,8.89,12,2.49,3.14,4,4],'call');
  graph('as-many',4,[145.75,145.53,145.75,145.53],'call');
  graph('as-many',5,[56.29,65.44,55.68,65.28],'fold');
  graph('as-many',6,[38.03,38.04,38.88,38.89]);
  for(const id of replies.slice(2)){
    const h=nodes[id].hands;
    for(const k of ['44','55'])assert.deepEqual(h[k].freq,[0,1]);
    for(const k of ['A4s','A5s'])assert.deepEqual(h[k].freq,[1,0]);
  }
});

test('No hand-grid estimates remain for the three K8o opens or the four ranges jamming 15bb',()=>{
  const opening=entry('king-eight').lesson.nodeIds.filter(id=>id.endsWith('-UTG+1')&&nodes[id].actor==='UTG+1');
  assert.equal(opening.length,3);
  for(const id of [...opening,...replies.map(id=>nodes[id].parent)])assert.equal(Object.keys(nodes[id].hands).length,169,id);
  assert.doesNotMatch(articleText(entry('king-eight')),/45 種|每 5% 一格/);
});

test('Final table ATo loses raw equity in PKO. Earlier, QTs and KQo move in opposite directions',()=>{
  graph('cover-ace',4,[44.33,40.11,45.02,40.3,44.7,40.1,46.29,43.15]);
  graph('as-many',3,[38.32,38.04,37.95,38.25,38.76,38.63]);
});

const iso=[12335,12478].map(k=>'contrast-'+k+'-SB-F-F-F-F-F-F-C-R3p5');
const over=[12208,12478].map(k=>'contrast-'+k+'-SB-F-F-F-F-F-F-C-R34');

test('A limp followed by a jam and a limp followed by a call face different sizes',()=>{
  decisions('sevens',...iso);
  decisions('short-five',...over);
  assert.equal(nodes[iso[1]].pot+2.5,8);
  assert.equal(nodes[over[1]].pot+33,69);
  assert.equal(nodes[iso[1]].hands.KTs.freq[1],1);
  assert.equal(nodes[over[0]].hands['96o'].freq[0],1);
  const b=decisions('trap-twos',...iso,over[1]);
  assert.equal(b.id,iso[1]);
  assert.equal(b.pair,iso[0]);
  graph('trap-twos',0,[48.95,44.06,41.5,46.56,7.22,3.95,2.32,5.43],
    ['fold','fold','call','call','raise','raise','jam','jam']);
  graph('trap-twos',1,[4.62,99.98,.01,65.9,0,48.65,0,96.07],'jam');
  graph('trap-twos',2,[.08,6,0,3.95,0,3.42,0,1.6],'jam');
});

test('TT goes to 8bb in PKO, while both 22 and 88 make up part of the jam against BB 77',()=>{
  graph('trap-twos',3,[0,3.93,0,8.98,30.57,100,100,100],'raise');
  graph('trap-twos',4,[.00923,.00062,-.00046,.04942,.0869,.18917]);
  graph('trap-twos',5,[81.88,81.32,18.17,18.42,54.6,54.58]);
});

test('33, 44 and KTs react differently to a direct shove. 96o folds on both tables',()=>{
  decisions('limp-price',...over,iso[1]);
  graph('limp-price',0,[9.23,8.62],'call');
  graph('limp-price',1,[17.55,.6,100,99.76,83.22,16.28,99.98,99.11],'call');
  graph('limp-price',3,[-.02122,-.0777,.4207,.15072,.008,-.03799,.19265,.04397]);
  graph('limp-price',4,[1.05,.04,2.88,3.57,3.33,.65,3.99,3.96],'call');
  graph('limp-price',5,[90.13,90.82,90.36,91.04,90.79,91.4],'fold');
  graph('limp-price',6,[45.74,44.6,48.8,47.96,53.39,52.44]);
});

test('KTs calls less even as its equity against all big blind shoves improves',()=>{
  const tables=['k12208-BB-limp','k12478-BB-limp'];
  decisions('limp-price',...tables);
  for(const id of tables)assert.equal(Object.keys(nodes[id].hands).length,169);
  graph('limp-price',2,[50.62,52.43,52.99,53.78,48.54,50.44,49.17,50.76]);
  assert.ok(nodes[over[0]].hands.KTs.freq[1]>nodes[over[1]].hands.KTs.freq[1]);
});

test('All six known folds change the mixture of callers before they change card removal on the board',()=>{
  const lesson=articleById.get('chip-five-jam')?.lesson;
  assert.ok(lesson);
  const {controls}=lessonStudy(lesson);
  assert.equal(controls.nodeIds[0],'fu-8011-UTG+1-back');
  assert.equal(lesson.holding,'5d5c');
  assert.deepEqual(controls.nodeIds.map(id=>nodes[id].actor).slice(-6),['UTG','LJ','HJ','CO','BTN','BB']);
  const values=i=>lesson.sections[i].chart.rows.map(v=>v[1]);
  assert.deepEqual(values(0),[32.86,32.43]);
  assert.deepEqual(values(1),[5.29,4.74,12.35,12.89,4.93,4.59,10.47,10.8]);
  assert.deepEqual(values(2),[35.575,36.026,34.596]);
  assert.deepEqual(values(3),[19.95,19.34]);
  assert.deepEqual(values(4),[54.62,52.23,54.27,52.03,19.16,18.5,19.04,18.33]);
  assert.deepEqual(values(5),[.39878,.49498,-.02703,-.01178]);
  assert.deepEqual(values(6),[-.02613,-.02268,-.01178]);
});

test('Five-jam replay exposes a residual instead of equating the upper bound to the published EV',async()=>{
  const {default:d}=await import('./study/content/pko/five-jam-folds.json',{with:{type:'json'}});
  for(const r of [d.headsUp,d.afterFolds,d.showdown]){
    const estimate=r.fold*11+(1-r.fold)*(r.equity*54-24);
    assert.ok(Math.abs(estimate-r.ev)<1e-12);
  }
  const residual=d.solver-(d.missing.evBounds[1]+d.missing.margin95.evBounds[1]);
  assert.ok(residual>.009);
  assert.equal(d.solver,nodes[d.decision].hands[d.hero].ev[2]);
  const e=articleById.get('chip-five-jam');
  assert.ok(e);
  assert.ok(articleText(e).includes('0.0392'));
});

const calls=[17470,17562,17469,17541].map((i,j)=>'contrast-'+i+'-BB-F-F-F-F-F-F-R'+(j<2?19:16));

test('A 19bb small blind can cover only on the 16bb table. It is always BB who calls',()=>{
  decisions('queen-six',...calls);
  const b=decisions('cover-fives',...calls);
  assert.equal(b.id,calls[1]);
  assert.equal(b.pair,calls[0]);
  for(const [j,id] of calls.entries()){
    assert.equal(nodes[id].actor,'BB');
    assert.equal(nodes[id].actions[1].jam,j>=2);
    assert.equal(nodes[id].pot+(j<2?18:15),j<2?39:33);
  }
  graph('cover-fives',0,[9.9,14.03,13.92,19.18],'call');
  graph('cover-fives',1,[0,100,0,2.7,0,100,76.13,100],'call');
  graph('cover-fives',2,[60.17,55.76,58.97,57.82,61.8,57.88,62.25,61.12]);
  graph('cover-fives',3,[6,3.46,0,3.78,0,4.26,0,2.5],'jam');
  graph('cover-fives',4,[-.28863,.31773,-.4443,-.01228,-.09173,.63873,.00237,.48058]);
  graph('cover-fives',5,[0,0,0,100,0,0,0,100,0,56.24,0,100],'call');
});

test('Q6s removes half of calling 66. It does not remove the same action mass as 97s',()=>{
  decisions('queen-block',...calls);
  graph('queen-block',0,[123.22,173.1,170.28,234.3,123.27,173.69,173.57,239.85],'call');
  graph('queen-block',1,[89.94,85.87,86.1,80.87,89.94,85.82,85.83,80.42],'fold');
  graph('queen-block',2,[34.97,48.86,33.26,38.47,29.8,35.6,40.14,42.86]);
  graph('queen-block',3,[32.67,34.5,33.72,34.78,33.16,35.39,35.17,36.69]);
  graph('queen-block',4,[55.95,56.75,56.82,58.06,50.91,51.39,51.43,52.15]);
  graph('queen-block',5,[29.97,32.04,32.01,33.17]);
});

test('97s needs a different flop to lead 66 with just one pair',()=>{
  const lesson=entry('queen-block').lesson;
  const text=lesson.sections[2].paragraphs.join(' ');
  for(const [flop,sb,bb,made] of [
    ['6d8h2c','Qs6s','6h6c',[1,3]],
    ['6d8h2c','9s7s','6h6c',[0,3]],
    ['7d8h2c','9s7s','6h6c',[1,1]],
    ['7d8h2c','9s7s','7h7c',[1,3]],
  ]){
    for(const cards of [flop,sb,bb])assert.ok(text.includes(boardText(cards)),cards);
    assert.equal(new Set((flop+sb+bb).match(/../g)).size,7);
    assert.deepEqual([sb,bb].map(h=>madeCategory(flop,h)),made);
  }
  assert.deepEqual(['5d','Td','7d','9d'].map(turn=>madeCategory('6d8h2c'+turn,'9s7s')),[4,4,1,1]);
});

const facing=code=>[12335,12478].map(k=>'contrast-'+k+'-BB-F-F-F-F-F-F-C-R3p5-'+code);
const smallJam=facing('R34'),eight=facing('R8');

test('After isolating to 3.5bb, 99 overtakes AKo against the PKO jam but stays behind against 8bb',()=>{
  const b=decisions('eight-back',...iso,...smallJam,...eight,'k12478-BB-limp','t12335-BB-limp');
  assert.equal(b.id,smallJam[1]);
  assert.equal(b.pair,smallJam[0]);
  for(const id of smallJam)assert.equal(nodes[id].pot+30.5,69);
  for(const id of eight)assert.equal(nodes[id].pot+4.5,17);
  graph('eight-back',0,[.41,4.43,5.53,6,12,12],'raise');
  graph('eight-back',1,[59.74,59.07,60.8,71.79,73.58,58.09]);
  graph('eight-back',2,[.42,48.29,.41,48.77,.55,53.91]);
  graph('eight-back',3,[81.79,47.4,82,44.76,55.48,74.1]);
  graph('eight-back',4,[.39903,1.06231,.76222,3.67506,4.05037,2.30526,-1.87069,-.47604,-1.31791,.04738]);
  for(const id of smallJam)for(const hand of ['77','99','AKo'])assert.equal(nodes[id].hands[hand].freq[1],1);
});

test('A limp-reraised pot leaves 26bb behind. BB 22 pushes against 8bb but folds against 34bb',()=>{
  const name='eight-back';
  assert.equal(nodes[eight[1]].hands['22'].reach,2.9706);
  assert.equal(nodes[smallJam[1]].hands['22'].freq[0],1);
  assert.equal(nodes[eight[1]].hands['22'].freq.at(-1),1);
  assert.equal(nodes[eight[1]].actions.at(-1).jam,true);
  graph(name,5,[54.16,54.04,57.1,57.79,64.67,64.7]);
  graph(name,6,[98.63,19.62,88.56,68.98,0,0,97.49,29.28,.78,0],'call');
  graph(name,7,[19.62,0,80.38,68.98,.8,30.22,0,58.17,41.83],
    ['call','raise','jam','call','raise','jam','call','raise','jam']);
});

const sbSixteen=iso.map(id=>id+'-R8-R16');
const sbJam=iso.map(id=>id+'-R8-R34');

test('Small blind ATo commits 26 more into 69 after two earlier filters, including a real 0.02% call',()=>{
  const k='limp-ace-ten',b=decisions(k,...sbJam,...eight,...iso,'t12335-SB','k12478-SB');
  assert.equal(b.id,sbJam[1]);
  assert.equal(b.pair,sbJam[0]);
  assert.deepEqual([b.regular.value,b.knockout.value],[.0002,1]);
  for(const id of sbJam){
    assert.equal(nodes[id].actor,'SB');
    assert.equal(nodes[id].pot+26,69);
  }
  assert.deepEqual(sbJam.map(id=>nodes[id].hands.ATo.reach),[1.5984,.8016]);
  graph(k,0,[8.34,4.73,7.66,4.4,1.6,.8,2.04,1.05],['call','call','call','call','raise','raise','raise','raise']);
  graph(k,1,[38.87,43.37,.02,100,0,0,100,100],'call');
  graph(k,2,[5.12,5.86,0,6.64,6.76,10.25,4.78,11.3,.22,7.11],'jam');
  graph(k,3,[30.65,27.71,50,27.83,67.11,52.66,26.36,26.27]);
});

test('ATo and A9o both clear the chip price in PKO. Only the ten calls, on lower estimated equity than in regular',()=>{
  const k='limp-ace-ten';
  decisions(k,over[1]);
  assert.equal(nodes[over[1]].hands.A9o.freq[1],1);
  assert.equal(nodes[sbJam[1]].hands.A9o.freq[1],0);
  graph(k,4,[44.44,42.85,41.36,39.02,48.23,44.35,56.86,56.78]);
  graph(k,5,[-.12089,.52167,-.75462,-.41469,.56896,.78861,2.49851,3.7646]);
  graph(k,6,[0,.8,.5,.99,.83,.06,3.86,2.16],'call');
});

test('A 16bb raise allows a flat to 33bb or a 5-bet. Remaining 18bb matters for TT',()=>{
  const k='limp-tens',b=decisions(k,...sbSixteen,...eight,...iso,...sbJam);
  assert.equal(b.id,sbSixteen[1]);
  assert.equal(b.pair,sbSixteen[0]);
  for(const [i,id] of sbSixteen.entries()){
    assert.equal(nodes[id].pot+8,33);
    assert.equal(nodes[id].parent,eight[i]);
    assert.equal(nodes[id].actions.at(-1).jam,true);
    assert.equal(nodes[id].hands.TT.reach,nodes[sbJam[i]].hands.TT.reach);
  }
  graph(k,0,[55.16,52.81,.72,5.43,44.13,41.76],['fold','fold','call','call','jam','jam']);
  graph(k,1,[55.2,51.85,87.94,86.66,55.87,60.55,83.71,85.49]);
  graph(k,2,[0,2.97,0,3.56,2.01,3.99,6,0,6.98,5.02],
    ['raise','jam','raise','jam','raise','jam','raise','jam','raise','jam']);
  graph(k,3,[18.44,81.57,56.88,93.16,72.51,88.42]);
});

test('PKO AA often flats with only half a combination available. QQ and KK do not follow',()=>{
  const k='limp-tens';
  assert.deepEqual(sbSixteen.map(id=>nodes[id].hands.AA.reach),[1.5264,.516]);
  graph(k,4,[100,95.14,99.35,99.59,100,100,100,100,89.99,20.67],'jam');
  graph(k,5,[.09983,.01135,.03235,.04046,.18269,.18972,.08084,.34403,.03555,-.00234]);
  graph(k,6,[.41,.18,.17,.15,.06,.06],'call');
});

test('The big blind does not remove a single known call with 22, 55, or 77, but removes different folds',()=>{
  const k='limp-deuces',b=decisions(k,...eight,...sbJam,...iso);
  assert.equal(b.id,eight[1]);
  assert.equal(b.pair,eight[0]);
  for(const id of sbJam){
    const calls=Object.entries(nodes[id].hands).filter(([,r])=>r.freq[1]>0);
    assert.ok(calls.every(([h])=>!/2|5|7/.test(h)));
  }
  graph(k,0,[100,100,100,99.98,1.37,80.38,2.51,70.45],'jam');
  graph(k,1,[23.57,11.24,23.57,11.24,23.57,11.24,18.65,9.18],'call');
  graph(k,2,[59.92,55.69,59.75,54,59.91,55.47,64.54,58.95],'fold');
  graph(k,3,[53.04,70.8,52.91,70.34,50.67,53.8]);
});

test('Big blind thresholds count the 3.5bb already invested. Pushing over 8bb must still compete with flatting',()=>{
  const k='limp-deuces',lesson=entry(k).lesson;
  graph(k,4,[37.98,39.26,39.57,40.81,39.77,41.09,29.53,33.18]);
  graph(k,5,[25.58,21.42,20.38,15.77,19.67,14.67,44.75,37.82]);
  for(const [i,[,p]] of lesson.sections[5].chart.rows.entries()){
    const f=p/100;
    const e=lesson.sections[4].chart.rows[i][1]/100;
    assert.ok(Math.abs(f*12.5+(1-f)*(69*e-30.5))<.005);
  }
  graph(k,6,[.2343,.37302,.07428,.07365,-.01547,.00565,-.00769,-.00025]);
});

const bbLast=eight.map(id=>id+'-R16-R34');

test('The same last fold in PKO comes from different earlier frequencies of A3o and Q3o',()=>{
  const k='limp-three',b=decisions(k,...eight,...sbSixteen,...bbLast,...smallJam);
  assert.equal(b.id,bbLast[1]);
  assert.equal(b.pair,bbLast[0]);
  for(const [i,id] of bbLast.entries()){
    assert.equal(nodes[id].actor,'BB');
    assert.equal(nodes[id].parent,sbSixteen[i]);
    assert.equal(nodes[id].pot+18,69);
    for(const hand of ['A3o','Q3o'])assert.equal(nodes[id].hands[hand].freq[0],1);
  }
  graph(k,0,[1.81,3.27,5.69,6.2,.65,2.76,2.14,2.77],'raise');
  graph(k,1,[.00436,.01288,.00523,-.00086,-.08707,-.00156,-.35346,-.39839]);
  graph(k,2,[55.55,53.81,55.94,54.34,43.82,41.36,43.33,40.24],
    ['fold','fold','fold','fold','jam','jam','jam','jam']);
});

test('A3o and Q3o clear 18/69 on known heads-up shares, yet both have negative prize EV to call',()=>{
  const k='limp-three';
  graph(k,3,[54.54,22.59,28.95,6.03,29.19,34.75]);
  graph(k,4,[28.78,30.16,29.24,30.56,29.6,30.91,26.47,26.81,46.32,49.37]);
  graph(k,5,[-1.06618,-.34362,-.99247,-.25927,-.90912,-.15353,-1.76014,-1.27541,2.79284,4.07127]);
  graph(k,6,[.84,.99,.65,2.76,.48,.2,2.14,2.77],'fold');
  assert.equal(nodes[bbLast[1]].hands.ATo.reach,.3384);
  assert.equal(nodes[bbLast[1]].hands.ATo.freq[1],1);
  assert.equal(nodes[smallJam[1]].hands.A3o.freq[0],1);
  const [fold,call]=nodes[smallJam[1]].hands.A3o.ev;
  assert.equal(+(call-fold).toFixed(5),-2.22638);
});

test('Rare small blind raises do not become twelve combinations of shoves. T9o in PKO never pushes',()=>{
  const k='limp-queen-ten',b=decisions(k,'t12335-BB-limp','k12478-BB-limp',...iso,...eight,...sbSixteen,...bbLast);
  assert.equal(b.id,sbSixteen[1]);
  assert.equal(b.pair,sbSixteen[0]);
  graph(k,0,[.28,.19,.15,.06,1.54,.46,4.25,2.39],'raise');
  graph(k,1,[99.6,11.67,95.49,0,14.1,35.33,0,0],'jam');
  graph(k,2,[.06128,-.01394,.02205,-.14577,.02314,-.00089,.0077,-.03324]);
  assert.equal(nodes[sbSixteen[1]].hands.T9o.reach,.0636);
  assert.equal(nodes[sbSixteen[1]].hands.A6o.freq[0],1);
});

test('Two stages of missing big blind decisions bound QTo and T9o folds without treating a missing hand as zero',()=>{
  const k='limp-queen-ten';
  graph(k,3,[29.83,20.07,35.63,24.24,28.79,20.42,28.79,20.42],'call');
  graph(k,4,[33.52,30.68,31.7,28.35,35.91,31.18,36.05,31.18],'fold');
  graph(k,5,[30.3,31.53,28.04,29.11,30.82,32,30.82,32],'fold');
  graph(k,6,[29.34,29.25,31.53,28.97,28.01,28.44,26.62,26.99]);
  assert.equal(nodes[bbLast[1]].hands.KK,undefined);
  assert.equal(nodes[eight[1]].hands.KK.freq[2],.0012);
});
