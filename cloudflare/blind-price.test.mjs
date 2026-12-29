import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';
import {riverData} from './study/river-study.js';
import {range} from './study/content/turn/seated-evidence.js';
import {madeCategory} from './study/runout.js';

function lesson(key){
  const entry=articleById.get('blind-price-'+key);
  assert.equal(entry?.chapter.route,'flop',key);
  return entry.lesson;
}
const values=(key,i)=>lesson(key).sections[i].chart.rows.map(([,n])=>n);

test('K9o faces the BTN fifth-pot bets with three depths and three different call edges for the same offsuit hand',()=>{
  const ids=lesson('king-nine').nodeIds;
  assert.deepEqual(ids,['c20-BTN-QhQd6h-X-vs-R1p1','c30-BTN-QhQd6h-X-vs-R1p15','c50-BTN-QhQd6h-X-vs-R1p2']);
  assert.deepEqual(values('king-nine',0),[52.98,33.89,.03,15.32,38.76,85.78]);
  assert.deepEqual(values('king-nine',1),[33.7,36.67,38.02]);
  assert.deepEqual(values('king-nine',2),[-.108,.0193,.1191]);
  assert.deepEqual(values('king-nine',3),[21.44,26.6,29.31]);
  assert.deepEqual(values('king-nine',4),[-.108,.0258,.2134]);
  assert.deepEqual(values('king-nine',5),[48.54,40.36,29.24,42.17,35.35,26.31]);
});

test('QQ6 keeps the tiny BB leading frequency separate from A9o facing it and its weighted combo count',()=>{
  assert.deepEqual(values('rare-ace',0),[.0883,.0594,.0841]);
  assert.deepEqual(values('rare-ace',1),[.6214,.3972,.5614]);
  assert.deepEqual(values('rare-ace',2),[19.19,17.54,26.2]);
  assert.deepEqual(values('rare-ace',3),[50.14,53.16,47.09]);
  assert.deepEqual(values('rare-ace',4),[.2469,-.3045,-.6608]);
});

test('J88 overpairs are evaluated against complete legal leads and against three reachable hands',()=>{
  assert.deepEqual(values('jacks',0),[1.6714,.7588,.0792]);
  assert.deepEqual(values('jacks',1),[89.7,58.99,10.51]);
  assert.deepEqual(values('jacks',2),[23.66,17.4,14.73,16.01,18.84,21.67]);
  assert.deepEqual(values('jacks',3),[71.82,70.3,65.98]);
  assert.deepEqual(values('jacks',4),[6.4951,5.2815,4.6233,6.5249,5.2265,3.7033]);
});

test('KKK leaves one king in the deck and a pocket pair already beats ace deuce',()=>{
  assert.deepEqual(values('trip-kings',0),[73.23,37.42,17.02,0]);
  assert.deepEqual(values('trip-kings',1),[24.09,13.46,12.39,8.95,7.24,6.85]);
  assert.deepEqual(values('trip-kings',2),[40.19,51.84,53.65]);
  assert.deepEqual(values('trip-kings',3),[-.0503,-.0247,-.0024,.0082,.0232]);
  assert.deepEqual(values('trip-kings',4),[7.38,26.8]);
});

test('765 separates the BTN made straight in this price from BB 84 and a pair with a draw',()=>{
  assert.deepEqual(values('eight-six',0),[60.25,60.89,87.99,83.35]);
  assert.deepEqual(values('eight-six',1),[81.52,46.77,43.08,8.94]);
  assert.deepEqual(values('eight-six',2),[0,70.9]);
  assert.deepEqual(values('eight-six',3),[3.2,100,100,1.1]);
  assert.deepEqual(values('eight-six',4),[.0049,-.6802,-.4287,-.6387]);
  assert.deepEqual(values('eight-six',5),[60.09,60.35,49.32,43.77]);
});

test('973 lower two pair beats aces but can trail the combination draw, and a larger bet filters out bottom pair',()=>{
  assert.deepEqual(values('lower-pair',0),[74.55,48.48,79.49,96.67]);
  assert.deepEqual(values('lower-pair',1),[26.83,19.38,4.62,9.32]);
  assert.deepEqual(values('lower-pair',2),[100,.5,0,92.2]);
  assert.deepEqual(values('lower-pair',3),[-.9362,.0511,-1.0725,-.6956]);
  assert.deepEqual(values('lower-pair',4),[.5235,-.0261]);
  assert.deepEqual(values('lower-pair',5),[70.65,71.27,73.75,63.3]);
});

test('TT sees different top pairs when a rare blind lead moves from 973 to J53',()=>{
  assert.deepEqual(values('ten-lead',0),[.1354,.1543,.5762]);
  assert.deepEqual(values('ten-lead',1),[26.03,27.37,20.49,.85,1.6,7.64]);
  assert.deepEqual(values('ten-lead',2),[76.58,74.79,59]);
  assert.deepEqual(values('ten-lead',3),[9.9174,10.0881,2.7121,10.2561,10.5519,2.4299]);
  assert.deepEqual(values('ten-lead',4),[90.81,79.48,59]);
});

test('T87 compares KT, a gutshot and the equity that QT retains after a raise',()=>{
  assert.deepEqual(values('ten-seven',0),[83.64,14.34,59.09,3.89,3.28]);
  assert.deepEqual(values('ten-seven',1),[7.27,4.85,7.83,6.16]);
  assert.deepEqual(values('ten-seven',2),[0,83.4,39.8,0]);
  assert.deepEqual(values('ten-seven',3),[3.607,3.6547,3.7127,2.8905]);
  assert.deepEqual(values('ten-seven',4),[24.92,27]);
  assert.deepEqual(values('ten-seven',5),[65.24,66.92,53,50.34]);
});

test('KT5 compares K8 and K5 after a check, separately from the BB lead without a one-pair hand',()=>{
  assert.deepEqual(values('two-kings',0),[69.41,74.77,81.07,84.44]);
  assert.deepEqual(values('two-kings',1),[45.66,78.18,65.76,72.37]);
  assert.deepEqual(values('two-kings',2),[.6,81.7,66.9,.8]);
  assert.deepEqual(values('two-kings',3),[4.5216,5.3851,8.1408,10.3159]);
  assert.deepEqual(values('two-kings',4),[67.78,69.62,45.73,53.22]);
  assert.deepEqual(values('two-kings',5),[0,19.7,80.3]);
});

test('each opening table restores the exact actor and cards in its reference and the text chart',()=>{
  for(const {lesson:l} of articleById.values()){
    if(!l.id.startsWith('blind-price-'))continue;
    const {controls:{nodeIds,examples,spectrum,holding}}=lessonStudy(l);
    assert.equal(holding,l.dealStudy.combo,l.id);
    assert.equal(nodeIds[0],spectrum[0]);
    assert.equal(spectrum[5],suitDecision(nodeIds[0],holding).combo);
    for(const [i,id] of nodeIds.entries()){
      assert.ok(nodes[id].hands[examples[i]].reach>0,id);
      assert.equal(nodes[id].street,'flop');
    }
    const doc=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(doc.includes('/study/'+equityPath(...spectrum)),l.id);
    for(const {chart:c} of l.sections){
      assert.ok(doc.includes(c.insight),l.id);
      if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length,c.label);
      for(const [label,v] of c.rows)assert.ok(label&&Number.isFinite(v),c.label);
    }
  }
});

test('A64 keeps the nut flush draw paired on a six and the opponent with AK on the correct side',()=>{
  assert.deepEqual(values('heart-six',0),[47.96,56.74,69.23,75.21]);
  assert.deepEqual(values('heart-six',1),[42.93,50.1,81.21,51.62]);
  assert.deepEqual(values('heart-six',2),[23.82,18.9,49.02,59.87]);
  assert.deepEqual(values('heart-six',3),[92.1,4.5,.3,44.7]);
  assert.deepEqual(values('heart-six',4),[-.0099,.0247]);
  assert.deepEqual(values('heart-six',5),[79.93,82.61,64.94,68.77]);
});

test('A63 on the same table leaves three live backdoors for 84 at the lesser price',()=>{
  assert.deepEqual(values('eight-four',0),[18.6,18.54,18.52,14.8]);
  assert.deepEqual(values('eight-four',1),[9.09,8.89,27.58,24.95]);
  assert.deepEqual(values('eight-four',2),[47.85,48.09,25.3,28.1]);
  assert.deepEqual(values('eight-four',3),[.1105,-.0286,-.0883,-.2727]);
  assert.deepEqual(values('eight-four',4),[87.2,98]);
  assert.deepEqual(values('eight-four',5),[28.96,24.77,39.41,35.81]);
});

test('J9s against the HJ opens on the actual HJ v BB price including the low reach suit split',()=>{
  assert.equal(lesson('jack-nine').nodeIds[0],'srp80-hj-bb-Ah6d3c-X-vs-R2');
  assert.deepEqual(values('jack-nine',0),[20.52,22.18,31.79]);
  assert.deepEqual(values('jack-nine',1),[4.78,7.07,18.55]);
  assert.deepEqual(values('jack-nine',2),[6.06,71.62,81.82,20.05]);
  assert.deepEqual(values('jack-nine',3),[-.0166,.0344,.2266]);
  assert.deepEqual(values('jack-nine',4),[-.1316,.0344,.0246,.026]);
  assert.deepEqual(values('jack-nine',5),[.528,.339,.47]);
  assert.deepEqual(values('jack-nine',6),[-.0117,.0212,.0196]);
});

test('98s can profitably call more than the checkdown price even when equity is below the threshold',()=>{
  assert.deepEqual(values('nine-eight',0),[24.36,24.73,25.17]);
  assert.deepEqual(values('nine-eight',1),[.871,.4982,-.1283,.3936,.3977,.2588]);
  assert.deepEqual(values('nine-eight',2),[.2,77.2,96]);
  assert.deepEqual(values('nine-eight',3),[17.91,19.8,22.96]);
  assert.deepEqual(values('nine-eight',4),[.0212,.0358,.0495]);
  assert.deepEqual(values('nine-eight',5),[69.46,66.68,63.69,59.32,57.79,53.85]);
});

test('A72 differentiates AJ with a weak ace or a seven left to call from a dominating ace',()=>{
  assert.deepEqual(values('ace-jack',0),[12.73,84.85,77.98,1.62]);
  assert.deepEqual(values('ace-jack',1),[7.62,2.78,9.05,9.91,2.85,12.38]);
  assert.deepEqual(values('ace-jack',2),[81.57,86.38]);
  assert.deepEqual(values('ace-jack',3),[98.5,10.29,99.5,77]);
  assert.deepEqual(values('ace-jack',4),[-.0538,.0069]);
  assert.deepEqual(values('ace-jack',5),[81.27,86.06,61.89,69.53]);
});

function rivers(key,index=0){
  const l=lesson(key),id=l.nodeIds[index];
  const spec=l.sections.find(s=>s.riverStudy)?.riverStudy;
  assert.ok(spec,key);
  assert.deepEqual(spec.seats,[nodes[id].actor,nodes[nodes[id].parent].actor]);
  assert.equal(spec.board.slice(0,6),nodes[id].board);
  for(const hero of spec.hands[0]){
    assert.ok(suitDecision(id,hero).reach>0,key+' '+hero);
    const facing=range(id,hero);
    for(const villain of spec.hands[1])assert.ok(facing.some(r=>r.combo===villain&&r.reach>0),key+' '+villain);
  }
  return riverData(spec).games;
}

const tally=game=>[1,0,-1].map(x=>game.filter(r=>r[1]===x).length);
const result=(game,card)=>game.find(([c])=>c===card)[1];

test('973 can improve the combination draw and make the other player a boat on the same card',()=>{
  const key='lower-pair';
  const [[game]]=rivers(key);
  assert.deepEqual(tally(game),[42,0,2]);
  assert.deepEqual(game.filter(r=>r[1]<0).map(r=>r[0]).sort(),['6h','Jh']);
  const {board,hands:[[ours],[theirs]]}=lesson(key).sections.find(s=>s.riverStudy).riverStudy;
  assert.equal(madeCategory(board,ours),6);
  assert.equal(madeCategory(board,theirs),5);
  const candidate='6s6h6c6dJsJhJcJdAhKhQh5h4h3h2h'.match(/../g);
  const clean=candidate.filter(c=>{
    const turn=board.slice(0,6)+c;
    return madeCategory(turn,theirs)>madeCategory(turn,ours);
  });
  assert.equal(clean.length,14);
  assert.ok(!clean.includes('3h'));
  assert.ok(lesson(key).sections[0].paragraphs.some(p=>p.includes(clean.length+' 張')));
});

test('765 can fill up with an eight against 98 and a nine only ties it',()=>{
  const [[game]]=rivers('eight-six',1);
  assert.deepEqual(tally(game),[9,3,32]);
  assert.equal(result(game,'8d'),1);
  assert.equal(result(game,'9c'),0);
});

test('T87 turns a gutshot into a chop against J9 but trails QJ unless a queen falls',()=>{
  const [[tie,behind]]=rivers('ten-seven');
  assert.deepEqual(tally(tie),[0,44,0]);
  assert.deepEqual(tally(behind),[0,3,41]);
});

test('heart kickers, a shared full house and the last eight can reverse the result on paired flops',()=>{
  const k=rivers('king-nine');
  assert.deepEqual(k.map(([game])=>result(game,'2h')),[-1,-1,1]);
  const [[two,quads]]=rivers('jacks',1);
  assert.equal(result(two,'2d'),1);
  assert.equal(result(quads,'2d'),-1);
  const [[same]]=rivers('trip-kings');
  assert.equal(result(same,'5s'),0);
  assert.equal(result(same,'9h'),-1);
});

test('a shared heart, an ace and the rank of a spade each change the clean outs on ace-high flops',()=>{
  const [[boat]]=rivers('heart-six');
  assert.equal(result(boat,'Ac'),-1);
  const [[wheel]]=rivers('eight-four');
  assert.equal(result(wheel,'7h'),-1);
  assert.equal(result(wheel,'7s'),1);
  const [[top,betterFlush]]=rivers('nine-eight',2);
  assert.deepEqual(tally(top),[15,0,29]);
  assert.equal(result(betterFlush,'6s'),-1);
  assert.equal(result(betterFlush,'6c'),1);
});
