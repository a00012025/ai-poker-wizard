import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';

function read(slug,ids){
  const l=articleById.get('squeeze-small-'+slug)?.lesson;
  assert.ok(l,'Missing small blind squeeze '+slug);
  assert.equal(handClass(l.holding),l.focus);
  assert.deepEqual(l.nodeIds,ids);
  assert.equal(l.squeezeStudy,'extra/sq/'+ids[0]+'/'+l.focus);
  for(const id of ids){
    const n=nodes[id];
    assert.equal(n.actor,'SB');
    const noFlat=['br-d60-UTG-LJ-2-C-F-F-F','br-d80-UTG-UTG+1-2-C-F-F-F-F','br-d80-UTG-LJ-2-C-F-F-F'];
    assert.equal(n.actions.some(a=>a.code==='C'),!noFlat.includes(id),id);
    assert.ok(n.stacks.every(s=>s===n.depth)&&n.gametype==='MTTGeneral',id);
    assert.match(n.line[0],/^(F-)*R\d+(\.\d+)?(-F)*-C(-F)*$/);
    assert.ok(n.hands[l.focus]?.reach,id);
  }
  return (section,colors=null,unit='bb')=>{
    const c=l.sections[section].chart;
    assert.deepEqual(c.colors,colors,c.label);
    assert.equal(c.unit,unit,c.label);
    return c.rows.map(r=>r[1]);
  };
}

test('30bb with eights against five opener and caller pairs, counts higher pairs once and distinguishes sevens',()=>{
  const v=read('two-eights',['sq30-UTG+1-CO-SB','sq30-UTG+1-BTN-SB','sq30-LJ-HJ-SB','sq30-LJ-CO-SB','sq30-LJ-BTN-SB']);
  assert.deepEqual(v(0,'jam','%'),[0,49,0,58.6,92.8]);
  assert.deepEqual(v(1,'jam'),[-0.011,0.151,-0.271,0.158,0.594]);
  assert.deepEqual(v(2,null,'%'),[9.5,6.89,10.99,8.62,6.6]);
  assert.deepEqual(v(3,null,'%'),[21.41,19.15,21.05,18.96,17.18]);
  assert.deepEqual(v(4,'raise'),[-0.001,0.152,-0.001,0.157,0.593]);
  assert.deepEqual(v(5,'jam'),[-0.132,-0.302,-0.717,-0.326,-0.006]);
});

test('At 35bb Q9s facing UTG keeps the actual first call and a fixed flop apart',()=>{
  const v=read('queen-nine',['br-d35-UTG-UTG+1-2-C-F-F-F-F','br-d35-UTG-LJ-2-C-F-F-F','br-d35-UTG-HJ-2-C-F-F','br-d35-UTG-CO-2-C-F','br-d35-UTG-BTN-2-C']);
  assert.deepEqual(v(0,'call'),[-0.05,-0.01,-0.002,0,0.076]);
  assert.deepEqual(v(1,'raise'),[-0.398,-0.22,-0.105,-0.003,0.075]);
  assert.deepEqual(v(2,null,'%'),[21.32,21.01,19.45,15.8,13.82]);
  assert.deepEqual(v(3,null,'%'),[26.02,25.74,24.57,22.1,20.8]);
  assert.deepEqual(v(4,'jam'),[-1.167,-1.016,-0.946,-0.745,-0.611]);
  assert.deepEqual(v(5,null,'%'),[19.71,19.3,18.84,16.76,15.18]);
});

test('35bb AJs against the same caller can move from a smaller squeeze to a jam with both aces and sets on the flop',()=>{
  const v=read('ace-jack',['br-d35-UTG+1-HJ-2-C-F-F','br-d35-UTG+1-CO-2-C-F','br-d35-UTG+1-BTN-2-C','x-MTTGeneral-35.0-F-F-R2.2-C-F-F','br-d35-LJ-CO-2-C-F','br-d35-LJ-BTN-2-C']);
  assert.deepEqual(v(0,'raise','%'),[0,14.5,100,12.5,99.5,0]);
  assert.deepEqual(v(1,'raise'),[-0.009,-0.002,0.124,-0.001,0.149,0.203]);
  assert.deepEqual(v(2,'jam'),[-0.197,-0.263,-0.092,-0.163,-0.011,0.018]);
  assert.deepEqual(v(3,null,'%'),[10.74,8.37,5.88,10.94,7.48,5.4]);
  assert.deepEqual(v(4,null,'%'),[15.24,13.58,11.85,14.19,11.69,10.22]);
  assert.deepEqual(v(5,null,'%'),[7.51,7.51,7.36,6.85,6.66,6.72]);
});

test('40bb AQo differs by the first caller even with the same 9.1bb option; AJo adds unblocked queens',()=>{
  const v=read('queen-price',['br-d40-UTG-UTG+1-2-C-F-F-F-F','br-d40-UTG-LJ-2-C-F-F-F','br-d40-UTG-HJ-2-C-F-F','br-d40-UTG-CO-2-C-F','br-d40-UTG-BTN-2-C']);
  assert.deepEqual(v(0,'jam','%'),[0,0,35.79,68.88,84]);
  assert.deepEqual(v(1,'jam'),[-0.411,-0.165,0.001,0.007,0]);
  assert.deepEqual(v(2,'raise'),[0,0.003,-0.003,-0.004,0.027]);
  assert.deepEqual(v(3,null,'%'),[18.92,17.27,16.17,15.3,14.37]);
  assert.deepEqual(v(4,null,'%'),[21.52,19.64,18.42,17.56,16.57]);
  assert.deepEqual(v(5,'jam'),[-1.007,-0.994,-0.932,-0.947,-0.972]);
});

test('With KTs versus JTs count JJ plus, then AK, against both ranges at 40bb',()=>{
  const v=read('two-tens',['br-d40-UTG+1-HJ-2-C-F-F','br-d40-UTG+1-CO-2-C-F','br-d40-UTG+1-BTN-2-C','br-d40-LJ-HJ-2-C-F-F','br-d40-LJ-CO-2-C-F','br-d40-LJ-BTN-2-C']);
  assert.deepEqual(v(0,'jam'),[-0.374,-0.195,-0.054,-0.133,-0.006,0.002]);
  assert.deepEqual(v(1,'jam'),[-0.238,-0.046,0.002,0,0.031,0.031]);
  assert.deepEqual(v(2,null,'%'),[11.33,11.01,10.27,9.97,9.26,8.01]);
  assert.deepEqual(v(3,null,'%'),[12.13,11.79,11.08,10.28,9.73,8.48]);
  assert.deepEqual(v(4,null,'%'),[14.8,14.2,13.1,13.28,12.19,10.55]);
  assert.deepEqual(v(5,'raise'),[-0.003,0.002,0.001,0,0.001,-0.003]);
});

test('35 and 40bb against BTN flats compare the changed sizing menu and ATs despite fewer larger cards',()=>{
  const v=read('late-ten',['br-d35-HJ-BTN-2-C','br-d40-HJ-BTN-2-C','br-d40-CO-BTN-2-C']);
  assert.deepEqual(v(0,'jam','%'),[7.37,6.73,6.08]);
  assert.deepEqual(v(1,'jam'),[-0.041,0.001,-0.283]);
  assert.deepEqual(v(2,'raise'),[-0.003,-0.004,0.003]);
  assert.deepEqual(v(3,null,'%'),[18.09,18.46,16.19]);
  assert.deepEqual(v(4,null,'%'),[8.65,8.73,7.06]);
  assert.deepEqual(v(5,'jam'),[0,-0.18,0.006]);
});

test('50bb AQs leaves three suited AQ combinations but AQo leaves only two; same 9.8bb squeeze',()=>{
  const v=read('two-queens',['br-d50-UTG-LJ-2-C-F-F-F','br-d50-UTG-HJ-2-C-F-F','br-d50-UTG+1-HJ-2-C-F-F','br-d50-LJ-HJ-2-C-F-F','br-d50-HJ-CO-2-C-F']);
  assert.deepEqual(v(0,'jam','%'),[0,0,53.5,28,0]);
  assert.deepEqual(v(1,'jam','%'),[0,0,0,60.4,99.5]);
  assert.deepEqual(v(2,'jam'),[-0.316,-0.099,0,-0.003,-0.162]);
  assert.deepEqual(v(3,'jam'),[-0.88,-0.599,-0.277,0,0.02]);
  assert.deepEqual(v(4,null,'%'),[3.32,2.34,2.52,2.22,1.03]);
  assert.deepEqual(v(5,'raise'),[-0.002,-0.002,0.078,0.387,0.924]);
});

test('Same button flat with 50bb nines separates jam from any squeeze and tests both neighboring pairs',()=>{
  const v=read('nines',['br-d50-UTG-BTN-2-C','br-d50-UTG+1-BTN-2-C','br-d50-LJ-BTN-2-C','br-d50-HJ-BTN-2-C']);
  assert.deepEqual(v(0,'jam','%'),[0,0,28.4,61]);
  assert.deepEqual(v(1,'raise'),[-0.005,0.004,0.503,0.88]);
  assert.deepEqual(v(2,'jam'),[-0.733,-0.311,-0.001,0.002]);
  assert.deepEqual(v(3,null,'%'),[17.95,15.89,12.55,10.01]);
  assert.deepEqual(v(4,'jam'),[-1.35,-0.873,-0.436,-0.109]);
  assert.deepEqual(v(5,'jam'),[0.279,0.832,2.052,2.262]);
});

test('A missing 60bb call option is not a zero preference, with separate TT-plus estimates and non-jam EV',()=>{
  const v=read('without-flat',['br-d60-UTG-LJ-2-C-F-F-F','br-d60-UTG-HJ-2-C-F-F','br-d60-UTG-CO-2-C-F','br-d60-UTG-BTN-2-C']);
  assert.deepEqual(v(0,'raise','%'),[74.8,18.6,11.4,13.4]);
  assert.deepEqual(v(1,'raise'),[0.001,1.246,1.303,1.422]);
  assert.deepEqual(v(2,null,'%'),[11.55,8.68,7.24,5.26]);
  assert.deepEqual(v(3,null,'%'),[23.98,21.55,20.33,18.6]);
  assert.deepEqual(v(4,'jam'),[-1.032,-0.431,0.366,1.321]);
  assert.deepEqual(v(5,'raise'),[-0.002,1.012,0.963,0.994]);
});

test('KJs blocks more AK and large pairs but prefers a smaller raise than QJs in middle positions',()=>{
  const v=read('two-jacks',['br-d60-UTG+1-HJ-2-C-F-F','br-d60-UTG+1-CO-2-C-F','br-d60-UTG+1-BTN-2-C','br-d60-LJ-HJ-2-C-F-F','br-d60-LJ-CO-2-C-F','br-d60-HJ-CO-2-C-F']);
  assert.deepEqual(v(0,'jam','%'),[0,0,0,64,100,100]);
  assert.deepEqual(v(1,'jam'),[-0.277,-0.106,-0.057,0.006,0.049,0.312]);
  assert.deepEqual(v(2,'jam'),[-0.791,-0.617,-0.465,-0.328,-0.133,0.174]);
  assert.deepEqual(v(3,null,'%'),[17.99,17,15.47,15.05,13.67,11.27]);
  assert.deepEqual(v(4,null,'%'),[16.18,15.23,13.87,13.27,11.97,9.95]);
  assert.deepEqual(v(5,'raise'),[0.096,0.084,0.039,0.059,0.02,0.204]);
});

test('80bb jacks never jam despite smaller disagreement between queens and their smaller raise, with two no-call menus',()=>{
  const v=read('pair-jacks',['br-d80-UTG-UTG+1-2-C-F-F-F-F','br-d80-UTG-LJ-2-C-F-F-F','br-d80-UTG-HJ-2-C-F-F','br-d80-UTG-CO-2-C-F','br-d80-UTG-BTN-2-C']);
  assert.deepEqual(v(0,'raise'),[2.042,2.506,3.509,3.789,4.035]);
  assert.deepEqual(v(1,'jam'),[-1.351,-0.718,-0.2,-0.579,-0.263]);
  assert.deepEqual(v(2,null,'%'),[14.97,13.89,11.94,11.27,10.65]);
  assert.deepEqual(v(3,null,'%'),[8.13,7.47,6.11,6.07,6.06]);
  assert.deepEqual(v(4,'jam'),[-0.006,-0.047,-0.008,-0.004,-0.14]);
  assert.deepEqual(v(5,'raise'),[0,0.001,1.185,1.255,1.365]);
});

test('AJo and 99 compare 11bb to flatting across both seat changes, keeping the flop conditional',()=>{
  const v=read('jack-cost',['br-d80-UTG+1-CO-2-C-F','br-d80-UTG+1-BTN-2-C','br-d80-LJ-HJ-2-C-F-F','br-d80-LJ-CO-2-C-F','br-d80-LJ-BTN-2-C','br-d80-HJ-BTN-2-C']);
  assert.deepEqual(v(0,'call','%'),[27.2,57.4,26.2,50.4,56.8,43.5]);
  assert.deepEqual(v(1,'call'),[-0.001,0.001,-0.001,0.001,0.105,0.307]);
  assert.deepEqual(v(2,'raise'),[-0.048,-0.002,-0.002,0,0.104,0.307]);
  assert.deepEqual(v(3,null,'%'),[13.74,12.21,13.54,11.74,10.3,8.19]);
  assert.deepEqual(v(4,'raise','%'),[34.8,46.8,45.6,59.8,74.8,99.5]);
  assert.deepEqual(v(5,'jam'),[-4.318,-1.482,-3.753,-2.679,-1.885,-0.929]);
});

test('100bb ace deuce remains a flat even on the best table, together with a conditional flop contrast versus ace six',()=>{
  const v=read('wheel-cost',['br-d100-UTG-HJ-2-C-F-F','br-d100-UTG-CO-2-C-F','br-d100-UTG-BTN-2-C','br-d100-UTG+1-CO-2-C-F','br-d100-UTG+1-BTN-2-C']);
  assert.deepEqual(v(0,'call','%'),[15,5.5,67,47,100]);
  assert.deepEqual(v(1,'call'),[-0.002,-0.002,0,-0.001,0.044]);
  assert.deepEqual(v(2,'raise'),[-0.251,-0.214,-0.178,-0.229,-0.191]);
  assert.deepEqual(v(3,'raise'),[-0.127,-0.108,-0.066,-0.084,-0.041]);
  assert.deepEqual(v(4,null,'%'),[25.53,25.39,24.57,25.17,24.09]);
  assert.deepEqual(v(5,'raise'),[-0.037,-0.018,-0.001,-0.004,-0.002]);
});

test('100bb premium pairs and AK compare the cost of jamming against the smaller squeeze with actual opener and caller distributions',()=>{
  const v=read('big-price',['br-d100-LJ-HJ-2-C-F-F','br-d100-LJ-CO-2-C-F','br-d100-LJ-BTN-2-C','br-d100-HJ-BTN-2-C']);
  assert.deepEqual(v(0,'raise'),[2.737,2.672,2.511,2.897]);
  assert.deepEqual(v(1,'jam'),[-0.005,-0.002,-0.304,-1.847]);
  assert.deepEqual(v(2,null,'%'),[4.59,4.57,4.59,3.58]);
  assert.deepEqual(v(3,null,'%'),[10.43,9.21,8.17,5.62]);
  assert.deepEqual(v(4,'jam'),[-4.857,-4.152,-4.229,-6.258]);
  assert.deepEqual(v(5,'jam'),[0,-0.036,-0.051,-0.161]);
});
