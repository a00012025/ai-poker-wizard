import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {deepFieldTopics} from './study/content/preflop/squeeze-deep-field-topics.js';

function check(slug,expected,flat){
  const l=deepFieldTopics.flatMap(t=>t.list).find(l=>l.id==='squeeze-deep-field-'+slug);
  assert.ok(l,'Missing '+slug);
  assert.deepEqual(l.nodeIds,expected);
  assert.equal(l.focus,handClass(l.holding));
  assert.equal(l.squeezeStudy,'extra/sq/'+expected[0]+'/'+l.focus);
  for(const [i,id] of expected.entries()){
    const n=nodes[id];
    assert.ok(n.stacks.every(d=>d===n.depth)&&n.gametype==='MTTGeneral',id);
    assert.ok(!['SB','BB'].includes(n.actor)&&n.hands[l.focus]?.reach>0,id);
    assert.match(n.line[0],/^(F-)*R2\.3(-F)*-C(-F)*$/);
    assert.equal(n.actions.some(a=>a.code==='C'),flat.includes(i),id);
    assert.equal(n.pot,7.1);
  }
  return (index,color=null,unit='bb')=>{
    const c=l.sections[index].chart;
    assert.equal(c.unit,unit,c.label);
    assert.deepEqual(c.colors,color,c.label);
    assert.equal(new Set(c.rows.map(([label])=>label)).size,c.rows.length,c.label);
    return c.rows.map(row=>row[1]);
  };
}

test('A king blocks first-caller kings that an ace cannot, unlike aces which neither original caller flats',()=>{
  const v=check('king-ten',['br-d60-UTG-UTG+1-2-C','br-d60-UTG-UTG+1-2-C-F','br-d60-UTG-UTG+1-2-C-F-F','br-d60-UTG-LJ-2-C','br-d60-UTG-LJ-2-C-F','br-d60-UTG-LJ-2-C-F-F'],[]);
  assert.deepEqual(v(0,'raise','%'),[1.4,0,46.6,58,72.8,73.6]);
  assert.deepEqual(v(1,'raise','%'),[0,0,5.2,35,54.8,62.8]);
  assert.deepEqual(v(2,null,'%'),[4.92,5.86,4.69,5.37]);
  assert.deepEqual(v(3,null,'%'),[32.09,33.65,29.72,31.01]);
  assert.deepEqual(v(4,null,'%'),[20.9,25.66,20.64,24.75]);
  assert.deepEqual(v(5,'raise'),[-.002,-.004,.001,.003,.005,0]);
  assert.deepEqual(v(6,'raise'),[.003,.003,.002,.088,.177,.198]);
});

test('A5s loses its wheel to a live 65 on 432, while A4s on 532 never meets 64 from the same two seats',()=>{
  const v=check('low-ace',['br-d80-UTG-LJ-2-C','br-d80-UTG-LJ-2-C-F','br-d80-UTG-LJ-2-C-F-F','br-d80-UTG+1-LJ-2-C','br-d80-UTG+1-LJ-2-C-F','br-d80-UTG+1-LJ-2-C-F-F'],[]);
  assert.deepEqual(v(0,'raise','%'),[42,27,21,16,15.8,15.8]);
  assert.deepEqual(v(1,'raise','%'),[9,27,55,57.6,78.8,98.4]);
  assert.deepEqual(v(2,null,'%'),[34.54,32.66,30.96,29.23]);
  assert.deepEqual(v(3,'raise'),[-.004,-.004,-.002,-.008,-.003,-.001]);
  assert.deepEqual(v(4,null,'%'),[1.15,0,.6,0]);
  assert.deepEqual(v(5,'raise'),[-.043,-.078,-.077,-.09,-.084,-.097]);
});

test('The 100bb overcall is available at all three seats where 60bb gives JTs no flat, and the river redraw comes from live flopped sets',()=>{
  const v=check('jack-ten',['br-d60-UTG+1-LJ-2-C','br-d60-UTG+1-LJ-2-C-F','br-d60-UTG+1-LJ-2-C-F-F','br-d100-UTG+1-LJ-2-C','br-d100-UTG+1-LJ-2-C-F','br-d100-UTG+1-LJ-2-C-F-F'],[3,4,5]);
  assert.deepEqual(v(0,'raise','%'),[30.5,53.5,94.5,32,33.5,35]);
  assert.deepEqual(v(1,'raise'),[-.004,-.001,.007,.27,.38,.493]);
  assert.deepEqual(v(2,'call'),[.272,.381,.495]);
  assert.deepEqual(v(3,null,'%'),[4.57,10.81,4.56,12.4]);
  assert.deepEqual(v(4,'raise'),[-.13,-.157,-.179,.081,.102,.159]);
  assert.deepEqual(v(5,'call'),[.002,.07,.235]);
});

test('A set of sixes loses on 876 to straights and higher sets, with their overlap counted once',()=>{
  const v=check('bottom-set',['br-d100-UTG-UTG+1-2-C','br-d100-UTG-UTG+1-2-C-F-F','br-d100-UTG-UTG+1-2-C-F-F-F'],[1,2]);
  assert.deepEqual(v(0,'raise'),[-.002,.597,.779]);
  assert.deepEqual(v(1,'call','%'),[97,100]);
  assert.deepEqual(v(2,null,'%'),[9.65,6.06,15.44]);
  assert.deepEqual(v(3,null,'%'),[15.44,10.72,6.13]);
  assert.deepEqual(v(4,'call'),[.599,.798,1.018,.839,1.044,1.272]);
  assert.deepEqual(v(5,'raise'),[-.182,.006,.074]);
});

test('Against a HJ flat the 80bb button alone squeezes Q9s more than half the time while J9s keeps extra straight outs',()=>{
  const v=check('two-nines',['br-d60-UTG-HJ-2-C','br-d60-UTG-HJ-2-C-F','br-d80-UTG-HJ-2-C','br-d80-UTG-HJ-2-C-F','br-d100-UTG-HJ-2-C','br-d100-UTG-HJ-2-C-F'],[0,1,2,3,4,5]);
  assert.deepEqual(v(0,'raise','%'),[0,3.61,0,52.21,0,0]);
  assert.deepEqual(v(1,'call','%'),[0,3.01,0,17.07,0,41]);
  assert.deepEqual(v(2,'raise'),[-.053,-.003,-.067,.003,-.145,-.062]);
  assert.deepEqual(v(3,'raise','%'),[61.6,57.8,47,41,18.09,17.5]);
  assert.deepEqual(v(4,null,'%'),[11.11,10.83,10.27]);
  assert.deepEqual(v(5,'call'),[.005,.07,.007,.088,.001,.072]);
});

test('The HJ flat can hold queens but never aces or kings at 60bb, reversing the preference between jacks and queens when jamming',()=>{
  const v=check('two-pairs',['br-d60-UTG+1-HJ-2-C','br-d60-UTG+1-HJ-2-C-F','br-d60-LJ-HJ-2-C','br-d60-LJ-HJ-2-C-F'],[0,1,2,3]);
  assert.deepEqual(v(0,'jam','%'),[27.5,6,0,0]);
  assert.deepEqual(v(1,'jam','%'),[5,25.5,16.5,19.5]);
  assert.deepEqual(v(2,null,'%'),[5.06,9.27,4.22,7.33]);
  assert.deepEqual(v(3,'jam'),[.001,-.011,-.546,-.842]);
  assert.deepEqual(v(4,'jam'),[-.019,-.006,-.003,.002]);
  assert.deepEqual(v(5,'jam','%'),[46.27,44.78,31.5,21]);
});

test('CO can enter with AJo for a raise but never a call over the same HJ flat; compare suited AJ and its top-pair blockers',()=>{
  const v=check('ace-off',['br-d80-UTG+1-HJ-2-C','br-d80-LJ-HJ-2-C','br-d100-UTG+1-HJ-2-C','br-d100-LJ-HJ-2-C'],[0,1,2,3]);
  assert.deepEqual(v(0,'raise','%'),[12,41.2,0,4.5]);
  assert.deepEqual(v(1,'call'),[-.043,-.002,-.061,-.001]);
  assert.deepEqual(v(2,'raise'),[0,-.001,-.108,-.001]);
  assert.deepEqual(v(3,null,'%'),[14.82,14.78,13.54,13.49,14.99,14.98,13.42,13.4]);
  assert.deepEqual(v(4,'raise'),[.825,.922,.839,1.02]);
  assert.deepEqual(v(5,'raise','%'),[38.6,42,83,78]);
});

test('The same button sees the offered size drop at 100bb while KQs, JJ and ATs take three different paths',()=>{
  const v=check('king-queen',['br-d60-LJ-HJ-2-C-F','br-d80-LJ-HJ-2-C-F','br-d100-LJ-HJ-2-C-F'],[0,1,2]);
  assert.deepEqual(v(0,'raise','%'),[29,61.2,100]);
  assert.deepEqual(v(1,'jam'),[.768,.682,-1.874]);
  assert.deepEqual(v(2,null,'%'),[20.72,21.89,22.22]);
  assert.deepEqual(v(3,null,'%'),[9.34,9.9,8.94]);
  assert.deepEqual(v(4,'raise','%'),[80.5,100,73]);
  assert.deepEqual(v(5,'raise'),[.001,-.003,.002]);
});

const branches=['SB','BB','UTG+1','HJ'].map(s=>'sq60-early-jam-'+s);
const shove='br-d60-UTG+1-HJ-2-C-F';

function response(slug,first){
  const l=deepFieldTopics.flatMap(t=>t.list).find(l=>l.id==='squeeze-deep-field-'+slug);
  assert.ok(l,slug);
  assert.equal(l.nodeIds[0],first);
  for(const id of l.nodeIds)assert.ok(nodes[id].hands[l.focus]?.reach>0,id);
  assert.equal(handClass(l.holding),l.focus);
  assert.ok(l.nodeIds.includes(shove));
  return l.sections.map(section=>section.chart?section.chart.rows.map(r=>r[1]):section.jamShift);
}

test('All four seats face the same shove, only HJ closes and the two blinds differ by half a blind',()=>{
  const r=response('last-call',branches[1]);
  for(const [i,id] of branches.entries()){
    const n=nodes[id];
    assert.equal(n.pot,67.1);
    assert.equal(n.line[0],nodes[shove].line[0]+'-RAI'+'-F'.repeat(i));
  }
  assert.deepEqual(r[0],[59.5,59,57.7,57.7]);
  assert.deepEqual(r[1],[47,46.79,46.23,46.23]);
  assert.deepEqual(r[2],[3.122,1.53,.36]);
  assert.deepEqual(r[3],[-1.864,-1.42,.568,1.373]);
  assert.deepEqual(r[4],[-1.433,-.867,-.508,1.172]);
  assert.deepEqual(r[5],[1.849,1.851,3.828]);
  assert.deepEqual(r[6],[5.679,6.234,7.791,8.856]);
});

test('The last 57.7bb uses weighted HJ flats, and the change in raw equity is distinct from the actual close EV',async()=>{
  const r=response('low-pairs',branches[3]);
  assert.deepEqual(r[0],[84.39,5.58,67.54,12.9,100]);
  assert.deepEqual(r[1],[4.152,.288,3.096,.576,3.84]);
  assert.deepEqual(r[2],[.061,-.035,.026,-.05,1.172]);
  assert.deepEqual(r[3],[45.62,45.6,45.74,45.63,46.78]);
  assert.deepEqual(r[4],[46.28,46.21,46.25,46.19,47.17]);
  const {jamShiftData}=await import('./study/jam-shift-study.js');
  const {shiftRows}=await import('./study/jam-shift-display.js');
  const {reader}=jamShiftData(r[5]);
  const values=(h,f)=>shiftRows(reader,reader.hands.find(x=>x.hand===h),f).map(v=>+(v.eq*100).toFixed(2));
  assert.deepEqual(values('AKo',1),[50.09,50.21]);
  assert.deepEqual(values('AKo',.5),[46.36,46.39]);
  assert.deepEqual(values('QQ',0),[46.99,47.03]);
  assert.deepEqual(r[6],[1.172,8.856,19.475]);
});

test('Cutoff always flats first, but the same AKo shifts away from shoving despite facing fewer large pairs',()=>{
  const v=check('big-ace',['br-d60-UTG-CO-2-C','br-d60-UTG+1-CO-2-C','br-d60-LJ-CO-2-C'],[0,1,2]);
  assert.deepEqual(v(0,'jam','%'),[38.68,28,0]);
  assert.deepEqual(v(1,null,'%'),[8.2,6.66,4.9]);
  assert.deepEqual(v(2,'jam'),[2.292,2.635,3.197]);
  assert.deepEqual(v(3,'raise'),[.005,.028,.309]);
  assert.deepEqual(v(4,null,'%'),[16.85,15.5,13.4]);
  assert.deepEqual(v(5,'jam'),[-.374,-.476,-.6]);
});

test('T9s and QJs both flop the nuts, with very different tie exposure as the opener changes',()=>{
  const v=check('shared-straight',['br-d80-UTG-CO-2-C','br-d80-UTG+1-CO-2-C','br-d80-LJ-CO-2-C'],[0,1,2]);
  assert.deepEqual(v(0,'raise','%'),[14,24.4,49.2]);
  assert.deepEqual(v(1,'raise'),[.236,.257,.251]);
  assert.deepEqual(v(2,null,'%'),[3.65,3.46,3.15]);
  assert.deepEqual(v(3,null,'%'),[3.78,4.93,6.22]);
  assert.deepEqual(v(4,'raise','%'),[63.5,98.2,80.8]);
  assert.deepEqual(v(5,'jam'),[-4.782,-5.147,-3.64]);
});

test('The button changes from folding most AJo to never folding it, overtaking T8s only in the last seat pair',()=>{
  const v=check('eight-gap',['br-d100-UTG-CO-2-C','br-d100-UTG+1-CO-2-C','br-d100-LJ-CO-2-C','br-d100-HJ-CO-2-C'],[0,1,2,3]);
  assert.deepEqual(v(0,'raise','%'),[0,10,30.5,61]);
  assert.deepEqual(v(1,'call'),[-.001,-.001,.001,.195]);
  assert.deepEqual(v(2,null,'%'),[15.83,13.81,12.06,9.74]);
  assert.deepEqual(v(3,'call'),[.079,.1,.098,.163]);
  // On 976, 85 makes a straight and 54 has only the draw. Do not pool the two hands.
  assert.deepEqual(v(4,null,'%'),[0,2.68,0,2.62,0,2.06,0,2.51]);
  assert.deepEqual(v(5,'raise'),[-.007,-.001,.001,.195]);
  assert.deepEqual(v(6,'jam'),[-3.187,-2.397,-3.332,-1.974]);
});
