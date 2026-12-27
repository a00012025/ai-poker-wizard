import test from 'node:test';
import assert from 'node:assert/strict';
import {deepBehindGroup} from './study/content/preflop/deep-reply-behind.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const ids=(seat,a,b)=>[80,100].map((d,i)=>'contrast-'+d+'-HJ-BTN-'+seat+'-'+[a,b][i]);
const open=ids('BB','R20p8','R21'),jam=ids('BB','RAI','RAI');
const end=jam.map(x=>x+'-F'),button=open.map(x=>x+'-F');
const big=ids('SB','R20p9','R21'),dealer=big.map(x=>x+'-F-F');
const values=(c,i)=>c[i].rows.map(([,v])=>v);
function read(key,first,holding,refs){
  const lesson=deepBehindGroup.list.find(l=>l.id==='deep-reply-behind-'+key);
  assert.ok(lesson,key);
  const c=lessonStudy(lesson).controls;
  assert.equal(c.holding,holding);
  assert.equal(c.nodeIds[0],first);
  assert.equal(c.examples[0],lesson.focus);
  for(const id of refs)assert.ok(c.nodeIds.includes(id),id);
  c.nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[c.examples[i]]?.reach>0,id));
  return lesson.sections.map(s=>s.chart);
}
test('HJ AKo pays a different price from BTN and acts with a live seat behind after a BB shove',()=>{
  const c=read('ace-king',jam[0],'AsKd',[...jam,...end,...open]);
  for(const id of jam)assert.equal(nodes[id].hands.AKo.ev[0],.005);
  for(const id of end)assert.equal(nodes[id].hands.AKo.ev[0],.033);
  assert.deepEqual(values(c,0),[77.7,169.5,72,163.8]);
  assert.deepEqual(values(c,1),[45.84,43.96,46.63,45.14]);
  assert.deepEqual(values(c,2),[4.86,5.34,1.62,2.04,.57,0]);
  assert.deepEqual(values(c,3),[47.01,47.27,49.42,49.71]);
  assert.deepEqual(values(c,4),[-.623,5.088,-1.354,4.964]);
  assert.deepEqual(values(c,5),[3.879,9.096,4.099,9.864]);
  assert.deepEqual(values(c,6),[99.5,97.02,0,0]);
  assert.deepEqual(c[6].colors,['jam','jam','call','call']);
});
test('The opener keeps just under ten percent after BB cold 4bet, adding 37 only at 100bb',()=>{
  const c=read('opener',open[1],'QsQd',open);
  assert.deepEqual(values(c,0),[90.37,.05,9.58,90.38,.63,.47,8.52]);
  assert.deepEqual(values(c,1),[0,100,0,12,2.5,85.5]);
  assert.deepEqual(values(c,2),[3.297,3.29,3.316,54.325,54.317,54.339]);
  assert.deepEqual(values(c,3),[.5,7.5,1,0]);
  assert.deepEqual(values(c,4),[-1.14,.002,-.119,-.019]);
  assert.deepEqual(values(c,5),[14.5,1.5,0,8,1,2.5]);
  assert.deepEqual(values(c,6),[-.078,.007,-6.444,-.001,-.009,-2.539]);
  assert.deepEqual(c[0].colors,['fold','call','jam','fold','call','raise','jam']);
});
test('66 often calls while 77 mostly folds, but both lose EV at 80bb after subtracting fold',()=>{
  const c=read('sixes',end[0],'6s6d',end);
  assert.deepEqual(values(c,0),[72.34,1.25,62.22,30.32,100]);
  assert.deepEqual(values(c,1),[.41,.01,1.01,.56,2.46]);
  assert.deepEqual(values(c,2),[-.132,-.331,-.163,-.144,1.422]);
  assert.deepEqual(values(c,3),[43.96,43.88,43.75,43.86,43.87,44.82]);
  assert.deepEqual(values(c,4),[55,54.97,55.24,55.24,56.88]);
  assert.deepEqual(values(c,5),[0,0,83.85,84.87,100]);
  assert.deepEqual(values(c,6),[-.256,-.444,.028,.01,1.765]);
});

test('BB facing the SB cold 4bet still has HJ and BTN behind and can raise to 37 only at 100',()=>{
  const c=read('blind',big[0],'AsKd',big);
  for(const i of big)assert.equal(nodes[i].actor,'BB');
  assert.deepEqual(values(c,0),[19.9,53.1,20,53.3]);
  assert.deepEqual(values(c,1),[97.68,.05,2.27,97.43,.38,.02,2.18]);
  assert.deepEqual(values(c,2),[27,2.5,70.5,0,15.07,84.92]);
  assert.deepEqual(values(c,3),[50.91,51.2,53.2,53.48]);
  assert.deepEqual(values(c,4),[.024,.22,4.052,4.534,-6.917,-7.534]);
  assert.deepEqual(values(c,5),[3.5,96.5,33.33,64.18]);
  assert.deepEqual(values(c,6),[-.131,-.325,-2.433,-6.609]);
});
test('BTN JJ switches from a mixed shove to always calling at 100, even where shoving still beats folding',()=>{
  const c=read('queens',dealer[1],'QsQd',[...dealer,...button]);
  for(const [i,amount] of [...button,...dealer].entries()){
    assert.equal(nodes[amount].pot,[32.6,32.8,33.2,33.3][i]);
  }
  assert.deepEqual(values(c,0),[12.8,45.4,12.9,46.1,13,45.8,13,46.3]);
  assert.deepEqual(values(c,1),[69.95,40,0,0,95.5,80,43.49,10.96]);
  assert.deepEqual(values(c,2),[.011,-.015,-1.942,-3.11,.02,.012,-.003,-.004]);
  assert.deepEqual(values(c,3),[50.17,43.17,51.49,44.64]);
  assert.deepEqual(values(c,4),[23.92,27.8,23.31,26.88]);
  assert.deepEqual(values(c,5),[5.945,3.961,4.768,3.026]);
  assert.deepEqual(values(c,6),[-.168,-.039,-.945,-.002,.562,.619,.225,.794]);
});
test('The BTN price improves vs SB but A5s and AQo do not move together, including an actual tie for AQo',()=>{
  const c=read('suited',button[1],'As5s',[...button,...dealer]);
  assert.deepEqual(values(c,0),[28.19,27.98,28.38,28.08]);
  assert.deepEqual(values(c,1),[100,100,100,100,94.5,78.57,99.63,84.87]);
  assert.deepEqual(values(c,2),[.048,.052,.339,.291,.019,.013,.251,0]);
  assert.deepEqual(values(c,3),[19.55,17.49,18.98,17.55]);
  assert.deepEqual(values(c,4),[44.73,46.46,41.61,44.22]);
  assert.deepEqual(values(c,5),[35.03,34.69,35.6,35.66,40.13,39.25,42.07,41.72]);
  assert.deepEqual(values(c,6),[-.319,-.75,-1.988,-3.447,-3.05,-4.19,-4.939,-6.656]);
});
test('Both folds are counted jointly for a BB cold 4bet, using original opening and 3bet weights',()=>{
  const c=read('two-folds','contrast-100-HJ-BTN-BB','TsTd',[...open,...button,...jam,...end]);
  assert.deepEqual(values(c,0),[41.38,38.89,42.22,39.6,42.68,40.06]);
  assert.deepEqual(values(c,1),[90.14,90.54,92.87,93.56]);
  assert.deepEqual(values(c,2),[39.6,40.06,44.5,45.79]);
  assert.deepEqual(values(c,3),[36.12,36.53,35.25,37.84]);
  assert.deepEqual(values(c,4),[63.75,64,64.76,68.7,71.26]);
  assert.deepEqual(values(c,5),[.365,-2.024,-3.447,-4.817,3.061]);
  assert.deepEqual(values(c,6),[.809,-.004,-.002,.001,3.062]);
});
