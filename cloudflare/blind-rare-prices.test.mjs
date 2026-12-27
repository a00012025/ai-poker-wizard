import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {handClass} from './study/hand-classes.js';
import {comboWeight} from './study/third-weights.js';
import {versus} from './study/content/core/defence-ranges.js';

function read(slug,first,...lines){
  const article=articleById.get('blind-rare-'+slug);
  assert.equal(article?.chapter.route,'preflop',slug);
  const lesson=article.lesson,{controls:{nodeIds,examples}}=lessonStudy(lesson);
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const id of lines)assert.ok(nodeIds.includes(id),id);
  for(const [ix,id] of nodeIds.entries()){
    assert.ok(nodes[id].hands[examples[ix]]?.reach>0,[id,examples[ix]].join(' '));
    assert.equal(nodes[id].mode,'ChipEV');
  }
  const markdown=articleText(article);
  return (index,values,colors=null)=>{
    const {chart}=lesson.sections[index];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
    assert.ok(markdown.includes(chart.label),chart.label);
  };
}

const twelve='bc12-R2-R4.5',seventeen='bc17-R2.5-R5.5',twenty='d20-SB-BB-3';
const short=twelve+'-RAI',mid=seventeen+'-RAI',deep='d20-SB-BB-4jam';
const startColors=['call','raise','jam'];

test('98s can call after both a limp and a minraise. Q8o fails even the cheaper price',()=>{
  const chart=read('eight','bc12-R2-RAI','c12-SB','c12-BB-SB','bc12-C-RAI',twelve,short);
  chart(0,[.69,.69,.691,.464,.463,.463,3.03,3.03,2.78],Array(3).fill(startColors).flat());
  chart(1,[.335,-.451,6.482,.54,-.272,6.127],'call');
  chart(2,[44,45.34,42.2,69.93,40,42.16,38.91,64.51]);
  chart(3,[40.69,25.62,34.56,26.35,48.84,67.44,33.71,36.94]);
  chart(4,[47.19,43.1,72.45,44.23,40.21,67.84]);
  chart(5,[.019,-.067,.003,-.113,-.102,.083]);
  chart(6,[38.8,34.01,61.09,33.89,30.6,46.64]);
  assert.equal(nodes[twelve].hands['98s'].freq.at(-1),0);
});

test('The 4.5bb reraise costs KJo little, but 85o cannot afford to call the final 7.5bb',()=>{
  const chart=read('jack',short,twelve,'bc12-C-R2.5-RAI','bc12-C-R4-RAI','c12-BB-SB');
  chart(0,[-.005,-.001,-.003,-.005,-.002,-.464,-.351,-.311]);
  chart(1,[.792,5.136,6.12,6.912,.876,1.44,.312,.12,.192],'raise');
  chart(2,[38,46.62,61.72,30.24,32,47.42,57.6,28.52,30,42.59,43.54,23.74]);
  chart(3,[27.53,19.31,21.74,25.54,18.39,19.67,44.61,35.03,36.48],'jam');
  chart(4,[43.44,27.59,47.55,32.32,62.56,27.85,40.15,37.97]);
  chart(5,[3.147,4.16,3.385,-.341,-1.096,-.992,-1.564],'call');
  assert.equal(nodes[short].pot+7.5,25);
  assert.equal(nodes[short].actor,'BB');
});

test('After a small 3bet, 99 removes five out of six calling nines but only half of folding 97o',()=>{
  const chart=read('nines',seventeen,mid,twenty,deep,'bc17-R2.5-RAI','d20-SB-BB-3jam');
  chart(0,[6.994,7.466,7.997,8.827,10.569,7.87,8.458,9.023,10.09,11.735],'call');
  chart(1,[100,0,49.55,100,100,25.47,1.99,27.44,98.59,100],'jam');
  chart(2,[.816,.136,.816,.156,.026,.156],'call');
  chart(3,[35.77,35.96,39.66,38.51,41.95,35.48,37.34,37.97,38.94,41.69],'fold');
  chart(4,[38.93,38.94,41.81,48.95,55.81,38.54,39.13,41.09,46.07,54.4]);
  chart(5,[2.657,1.959,3.65,2.784,5.084,4.472,6.698,6.994]);
  chart(6,[.066,-.009,.001,.084,.868,-.006,-.025,-.009,.012,1.009]);
  assert.equal(nodes[seventeen].hands['99'].reach,3.996);
  assert.equal(nodes[mid].hands['97o'].reach,.48);
  assert.equal(nodes[mid].hands['99'].ev[1],6.11);
  assert.equal(nodes[deep].hands['99'].ev[1],5.823);
});

test('The same 3bb opener gets 6.5bb and 8bb replies. A larger T6o 3bet share does not justify calling',()=>{
  const chart=read('six',deep,mid,'br-bc25-R3-R8-RAI',twenty,'c20-BB-SB');
  chart(0,[0,97,3,97,0,3,76,0,24],Array(3).fill(['fold','call','raise']).flat());
  chart(1,[.022,.022,-.31,-.005,0,-.319,-.002,0,-.466],Array(3).fill(startColors).flat());
  chart(2,[.36,.48,1.2,.36,.36,.432,2.88,2.232,.912],'raise');
  chart(3,[32.86,28.3,29.45,46.21,32.93,27.93,29.49,43.17,33.33,27.79,29.8,39.69]);
  chart(4,[27.51,43.48,8.57,14.05,26.99,73.88,32.43,35.54,25.77,50,32.84,35.37]);
  chart(5,[4.86,3.78,6.48,6.48,5.028,5.028,2.514,5.028],'jam');
  chart(6,[-.453,-1.594,-1.191,4.674,-.723,-2.049,-1.41,4.199],'call');
  assert.equal(nodes[deep].pot+13.5,41);
  assert.equal(nodes[deep].parent,twenty);
});

const openJam='bc30-RAI',matchedJam='ap-7979-SB-BB-RAI';

test('A different 30bb opening menu preserves the price but changes the T8s call',()=>{
  const chart=read('gap',openJam,matchedJam,'c30-SB','f7979-SB','c30-UTG','f7979-UTG');
  chart(0,[.96,.71,.42,.06,4.57,11.31,2.33,2.55],'jam');
  chart(1,[.008,-.538,.475,.004,-.76095,-1.529,-.0164,.02214],'call');
  chart(2,[52.44,52.98,43.03,34.61,47.49,48.25,47.17,48.64]);
  chart(3,[48.203,47.967,47.599,46.915,46.817,46.516]);
  chart(4,[48.203,47.541,47.599,46.915,45.763,46.516]);
  chart(5,[.036,.008,-.625,-.538,-.704,-.76095,-1.512,-1.529]);
  chart(6,[-.023,.626,.475,-1.15,-.13,.004]);
  for(const id of [openJam,matchedJam]){
    assert.equal(nodes[id].pot+29,61);
    assert.equal(nodes[id].actor,'BB');
  }
  assert.equal(nodes[openJam].hands.T8s.freq[1],.935);
  assert.equal(nodes[matchedJam].hands.T8s.freq[1],0);
  // The available 30bb hand weights cannot reproduce the published overall
  // jam rate. Do not distribute the discrepancy among the four known hands.
  const {actions,hands}=nodes['c30-SB'];
  const jam=actions.findIndex(a=>a.code==='RAI');
  const weight=Object.entries(hands).reduce((s,[h,d])=>s+comboWeight(h,d,jam),0);
  const total=Object.values(hands).reduce((s,d)=>s+d.reach,0);
  assert.equal(+weight.toFixed(3),2.148);
  assert.equal(+(100*weight/total).toFixed(4),.162);
  assert.equal(actions[jam].freq,.001646);
});

test('Removing a three changes both the chance of a pair and equity against those pairs',()=>{
  const chart=read('threes',openJam,matchedJam,'c30-SB','f7979-SB');
  chart(0,[-5.775,4.287,10.833,12.528,16.105,16.441,-.90923,5.59334,8.11224,11.05238,15.07807,15.41368],'call');
  chart(1,[0,16,0,85.78,76.19,.03],'jam');
  chart(2,[.96,.16,.96,4.571,.762,4.571],'jam');
  chart(3,[49.53,40.44,11.87,8.52,44.69,36.31],'jam');
  chart(4,[17.98,50,82.38,22.98,77.78,82.42]);
  chart(5,[37.776,40.902,38.111,57.933,57.857,54.489,69.194,67.136,65.247]);
  chart(6,[-.117,-.907,-.90923,8.05,5.648,5.59334,10.633,8.131,8.11224]);
});

const vs27='br-c100-SB-R4-R12-R27',vs43=vs27+'-R43',vs100=vs43+'-RAI';
test('The 43bb 5bet with AKs is rare but the last call is profitable. AA prefers flatting the 4bet',()=>{
  const chart=read('forty-three',vs100,'br-c100-SB-R4',vs27,vs43);
  chart(0,[33.87,.5,65.64,0,0,100,100,0,0],Array(3).fill(startColors).flat());
  chart(1,[0,.228,-5.059,-.031,-.087,-.932]);
  chart(2,[.02,.012,.012,.012],'raise');
  chart(3,[33.041,36.009,30.317,33.962,7.15,7.143,-2.623,-10.91,1.572,-6.578],Array(5).fill(['call','jam']).flat());
  chart(4,[.864,.702,1.44,.756,1.728,.702,1.44,1.134,.864,1.404,1.44,1.134],'jam');
  chart(5,[43.78,61.24,28.36,43.71]);
  chart(6,[27.779,30.863,-12.782,-11.383,-8.175,-4.91,-16.425,-15.089],'call');
  assert.equal(nodes[vs27].actions.find(a=>a.code==='R43').freq,.000355);
  assert.equal(nodes[vs100].pot+57,201);
  assert.equal(nodes[vs100].actor,'BB');
  assert.equal(nodes[vs100].hands.AKs.reach,.02);
  assert.equal(nodes[vs100].actions[1].freq,.357143);
  const whenAks=versus(vs43,'AKs','RAI'),whenKqo=versus(vs43,'KQo','RAI');
  assert.equal(Math.round(100*whenAks.share),33);
  assert.equal(Math.round(100*whenKqo.share),38);
  assert.equal(+(whenAks.weight/whenAks.share).toFixed(2),14.86);
  // Restore the cost of moving from 12 to 43 before valuing just the all-in line.
  const extra=nodes[vs43].pot-nodes[vs27].pot;
  assert.equal(extra,31);
  assert.equal(+(nodes[vs100].hands.AKs.ev[1]-extra).toFixed(3),-.137);
  assert.equal(nodes[vs27].pot,40);
});

test('AKs represents only 0.020 of 0.056 weighted hands at the last 100bb decision',async()=>{
  const {default:rare}=await import('./study/content/preflop/rare-responses.json',{with:{type:'json'}});
  const detail=rare[vs100],visible=nodes[vs100];
  assert.deepEqual(detail.line,visible.line);
  assert.deepEqual(detail.actions,visible.actions);
  assert.deepEqual(detail.hands.AKs,visible.hands.AKs);
  assert.equal(detail.parent,vs43);
  const rows=Object.entries(detail.hands);
  const mass=rows.reduce((s,[h,r])=>s+r.reach,0);
  const called=rows.reduce((s,[h,r])=>s+comboWeight(h,r,1),0);
  assert.ok(Math.abs(mass-.056)<1e-9);
  assert.ok(Math.abs(called-.020)<1e-9);
  assert.equal(+(called/mass).toFixed(6),visible.actions[1].freq);
  const first=nodes[vs27],choice=first.actions.findIndex(a=>a.code==='R43');
  for(const [h,r] of rows){
    assert.equal(+comboWeight(h,first.hands[h],choice).toFixed(3),r.reach);
    assert.equal(r.freq[1],h==='AKs'?1:0);
  }
});
