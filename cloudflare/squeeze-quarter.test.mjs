import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {extraPreset} from './study/extra.js';
import nodes from './study/data.js';
import {raiseCallShares} from './study/content/preflop/joint-folds.js';

const name='squeeze-quarter-';
const [co,sb,bb]=['F-R2.1-F-C','F-R2.1-F-F-C-F','R2.1-F-F-C-F-F-F'].map(line=>'x-MTTMRonlyGeneral-25.0-'+line);

function rows(slug,id,hand){
  const e=articleById.get(name+slug),l=e?.lesson;
  assert.ok(l,slug);
  assert.equal(lessonStudy(l).controls.nodeIds[0],id);
  assert.equal(l.focus,hand);
  const copy=articleText(e);
  for(const j of l.nodeIds){
    assert.equal(nodes[j].mode,'ChipEV');
    assert.deepEqual(nodes[j].stacks,Array(8).fill(25));
  }
  return l.sections.map(({chart:c})=>{
    assert.ok(copy.includes(c.label)&&copy.includes(c.insight));
    return c.rows.map(([,value])=>value);
  });
}

test('identical pot sizes differ by blind posted and by how many players can still raise',()=>{
  const r=rows('price',co,'AJo');
  const lesson=articleById.get(name+'price').lesson;
  assert.deepEqual(extraPreset(lesson.squeezeStudy.split('/')),{kind:'sq',id:co,hand:'AJo'});
  assert.deepEqual([co,sb,bb].map(k=>nodes[k].pot),[6.7,6.7,6.7]);
  assert.deepEqual(r[0],[23.86,19.28,14.1]);
  assert.deepEqual(r[1],[4.56,9.23,57.22]);
  assert.deepEqual(r[2],[8,54.5,75.4]);
  assert.deepEqual(r[3],[-.002,.333,.697]);
  assert.deepEqual(r[4],[0,-.002,-.002,-.468]);
  assert.deepEqual(r[5],[.333,.332,.33]);
  assert.deepEqual(r[6],[.697,.696,.158]);
  assert.deepEqual(r[7],[1.607,2.019,2.01]);
});
test('the flatter can have AQ more often than the opener even though he sometimes raises it',()=>{
  const r=rows('caller',bb,'AJo');
  assert.deepEqual(r[0],[100,55.8,100,100]);
  assert.deepEqual(r[1],[5.66,8.87,.33,14.2]);
  assert.deepEqual(r[2],[4.9,6.28,4.92,4.14,5.66,8.87]);
  assert.deepEqual(r[3],[4.88,0,4.9,0,5.64,0]);
  assert.deepEqual(r[4],[15.59,13.65,19.4]);
  assert.deepEqual(r[5],[10.98,8.24,8.93,6.67,14.2,10.72]);
  assert.deepEqual(r[6],[4.89,4.91,5.65]);
  assert.deepEqual(r[7],[15.46,13.22,15.04]);
});

test('isolate one changed seat at a time before crediting suitedness with extra aggression',()=>{
  const r=rows('ace-jack','sq-d25-UTG+1-HJ-SB','AJs');
  assert.deepEqual(r[0],[.69,.689,.651]);
  assert.deepEqual(r[1],[.877,.956,.953]);
  assert.deepEqual(r[2],[7.5,7.53,10.66]);
  assert.deepEqual(r[3],[19.37,15.57,13.65]);
  assert.deepEqual(r[4],[.69,.877,1.037]);
  assert.deepEqual(r[5],[.651,.953,1.261]);
  assert.deepEqual(r[6],[19.4,15.59,13.65]);
  assert.deepEqual(r[7],[.07,.69,.184,.877,.333,1.037]);
  assert.deepEqual(r[8],[-.439,-.039,-.196,.076,-.003,.224]);
  assert.deepEqual(r[9],[-.127,.076,-.041,.006,.224,.147]);
});

test('both suited kings have identical BB shove EV, but KQs saves a better flat and faces fewer AQ combinations',()=>{
  const r=rows('king-jack',bb,'KJs');
  assert.deepEqual(r[0],[100,0,100,1.2,77.6,28.6,42,0]);
  assert.deepEqual(r[1],[1.012,1.012,.924,1.262]);
  assert.deepEqual(r[2],[.924,1.015,1.012]);
  assert.deepEqual(r[3],[12,9,12,16]);
  assert.deepEqual(r[4],[14.704,11.028]);
  assert.deepEqual(r[5],[26.71,24.95]);
  assert.deepEqual(r[6],[40.8,29.52,38.22,28.53]);
  assert.deepEqual(r[7],[34.03,32.78,31.81,33.75]);
  assert.deepEqual(r[8],[57.2,83,.4,17]);
  assert.deepEqual(r[9],[.035,-.012,.04,-.01,.16,-.002,.088,-.25]);
});

test('calling the same cutoff shove costs less in the blinds but the opener and the first caller can still play',()=>{
  const r=rows('behind','sq25-CO-RAI-BTN','AQs');
  assert.deepEqual(r[0],[25,24.5,24,22.9]);
  assert.deepEqual(r[1],[44.09,43.59,43.09,41.94]);
  assert.deepEqual(r[2],[54.53,45.22,46.49,43.49]);
  assert.deepEqual(r[3],[5.921,.638,1.358,-.339]);
  assert.deepEqual(r[4],[3.122,-.962,-.261,-2.296]);
  assert.deepEqual(r[5],[-.261,.109,.478,1.806]);
  assert.deepEqual(r[6],[-.962,-.496,-.103,.773]);
  assert.deepEqual(r[7],[87.5,95,0,0]);
  assert.deepEqual(r[8],[6.57,6.2,5.43,5.43]);
  assert.deepEqual(r[9],[0,100,100,100,0,0,0,76.5]);
});

test('TT calls a cutoff shove while suited AQ reshoves over 7.1, the price differs with two forced posts',()=>{
  const r=rows('swap','sq25-CO-R7.1-BTN','TT');
  assert.deepEqual(r[0],[100,0,0,100]);
  assert.deepEqual(r[1],[3.122,-.116,-.261,.236]);
  assert.deepEqual(r[2],[95,5,87.5,12.5,0,100,0,100]);
  assert.deepEqual(r[3],[5.43,18.57,4.65,13.35]);
  assert.deepEqual(r[4],[12.34,3.66,9.26,2.75]);
  assert.deepEqual(r[5],[54.53,43.41,46.49,47.96]);
  assert.deepEqual(r[6],[44.76,33.48]);
  assert.deepEqual(r[7],[0,44,100,100,100,100]);
  assert.deepEqual(r[8],[-.116,-.007,.194,.236,.378,.679]);
  assert.deepEqual(r[9],[99,100,93,68.27]);
});

test('SB jamming or going to 7.1 splits big blind and opener even within the same deal',()=>{
  const r=rows('sb-flat','sq25-SB-RAI-BB','AJs');
  assert.deepEqual(r[0],[5.13,26.31,4.4,26.25]);
  assert.deepEqual(r[1],[24,22.9]);
  assert.deepEqual(r[2],[0,100,100,100,100,100,0,0]);
  assert.deepEqual(r[3],[-.621,1.018,.19,2.379,2.014,3.912,-1.716,-.344]);
  assert.deepEqual(r[4],[45.46,48.26,50.87]);
  assert.deepEqual(r[5],[42,97,14.5,94,100,100,0,36]);
  assert.deepEqual(r[6],[64,36]);
  assert.deepEqual(r[7],[.257,.242]);
  assert.deepEqual(r[8],[85,65.5,97.5]);
  assert.deepEqual(r[9],[.017,.01,.015]);
});

const firstCall=['sq25-CO-RAI-UTG+1','sq25-SB-RAI-UTG+1','sq25-BB-RAI-UTG'];

test('discounted blind shoves and remaining pair mass explain the price for nines',()=>{
  const r=rows('nines',firstCall[2],'99');
  assert.deepEqual(firstCall.map(k=>nodes[k].pot),[31.7,31.2,30.7]);
  assert.deepEqual(r[0],[100,100,69.4]);
  assert.deepEqual(r[1],[41.94,42.33,42.72]);
  assert.deepEqual(r[2],[45.22,48.5,44.29]);
  assert.deepEqual(r[3],[25,.44,22.44,6.71,29.11,0]);
  assert.deepEqual(r[4],[45.06,46.09,44.29]);
  assert.deepEqual(r[5],[1.789,3.338,.841]);
  assert.deepEqual(r[6],[.773,2.082,.008]);
  assert.deepEqual(r[7],[-.01,2.082,5.095]);
  // Historical fold EV is nonzero, so both actions need a shared baseline.
  assert.deepEqual(nodes[firstCall[2]].hands['99'].ev,[.015,.023]);
});

test('an opener flat at 7.1bb gives the first caller cheaper odds but fewer profitable continuations',()=>{
  const parent='sq25-CO-R7.1-UTG+1';
  const r=rows('twice',parent+'-C','99');
  assert.deepEqual(r[0],[75.69,1.42,22.89]);
  assert.deepEqual(r[1],[26.6,21.01]);
  assert.deepEqual(r[2],[15.13,84.87,67.8,6.36]);
  assert.deepEqual(r[3],[1.2,.6,.48,.45,.3,.15,.12,.09,.07,.06]);
  assert.deepEqual(r[4],[63.07,26.42,1.7,8.81]);
  assert.deepEqual(r[5],[.908,.91,.111,-.007]);
  assert.deepEqual(r[6],[.139,-.066,.192,-.001,.908,.111]);
  assert.deepEqual(r[7],[.003,.597,.323,-.041,.002,-.118]);
  assert.deepEqual(r[8],[2.108,-.022,-3.207]);
  assert.equal(nodes[parent+'-RAI'].actor,'HJ');
  assert.equal(nodes[parent+'-C'].hands['99'].reach,2.832);
});

const sbSeven='sq25-SB-R7.1-UTG+1';

test('the CO flat traps aces but cannot contain tens when the small blind squeezes',()=>{
  const r=rows('aces',sbSeven+'-F','AA');
  assert.deepEqual(r[0],[82,35.5,44.5,37.5,0,40.5]);
  assert.deepEqual(r[1],[0,100,12.11,60.96]);
  assert.deepEqual(r[2],[5.32,23.85,21.91,22.82]);
  assert.deepEqual(r[3],[-.192,.159,-.008,.007]);
  assert.deepEqual(r[4],[100,100,100,100]);
  assert.deepEqual(r[5],[4.43,20.33,21.03,20.4]);
  assert.deepEqual(r[6],[.691,1.04,.925,.771]);
  assert.deepEqual(r[7],[27.277,13.301,5.047,1.853,-1.514]);
  for(const edge of ['F','C','RAI']){
    const n=nodes[sbSeven+'-'+edge];
    assert.equal(n.actor,'CO');
    assert.equal(n.mass[56],0);
  }
});

test('the last caller changes both the heads-up range and the chance of sharing a three-way pot',()=>{
  const r=rows('last-nine',firstCall[2],'99');
  assert.deepEqual(r[0],[.96,1.068,1.236,1.536,3.828]);
  assert.deepEqual(r[1],[8.67,8.71,9.01]);
  assert.deepEqual(r[2],[44.29,45.01,44.61]);
  assert.deepEqual(r[3],[44.61,16.99]);
  assert.deepEqual(r[4],[1.009,-9.9]);
  assert.deepEqual(r[5],[1.224,.268,.026,.008]);
  assert.deepEqual(r[6],[9.25,9.01]);
  assert.deepEqual(r[7],[16.89,24.91,9.25]);
  assert.deepEqual(r[8],[.841,.773,2.097,2.082,.026,.008]);
});

test('suitedness changes the showdown return much more than the last caller count',()=>{
  const r=rows('suited-price',firstCall[0],'AQo');
  assert.deepEqual(r[0],[76.5,100,100,100,89.2,100]);
  assert.deepEqual(r[1],[7.56,7.52,6.6,6.58,6.95,6.92]);
  assert.deepEqual(r[2],[43.3,46.38,48.22,50.81,44.05,46.94]);
  assert.deepEqual(r[3],[18.19,22.26,19.14,23.31,18.59,22.82]);
  assert.deepEqual(r[4],[.74,2.426,-8.802,-5.65]);
  assert.deepEqual(r[5],[7.76,30.04,28.09,48.09,7.56,29.34]);
  assert.deepEqual(r[6],[.006,1.806,2.379,3.912,.026,1.715]);
  assert.deepEqual(r[7],[43.86,29.77,41.95]);
  assert.deepEqual(r[8],[-.691,1.018,-.844]);
});
test('the BB jam price separately credits each caller and subtracts only 24bb',()=>{
  const r=rows('two-kings',bb,'KJs');
  assert.deepEqual(r[0],[1.012,1.012]);
  assert.deepEqual(r[1],[52.54,55.79,24.42,22.77,21.07,19.55,1.97,1.89]);
  assert.deepEqual(r[2],[3.52,3.738]);
  assert.deepEqual(r[3],[34.03,32.95,36.84,34.47,18.09,18.31]);
  assert.deepEqual(r[4],[-5.758,-6.338,-4.252,-5.525,-10.164,-9.99]);
  assert.deepEqual(r[5],[-5.273,-6.134]);
  assert.deepEqual(r[6],[1.107,1.092,1.018,1.026]);
  assert.deepEqual(r[7],[.924,1.262,1.015,1.106,1.012,1.012]);
});

const squeezeBack=['CO-R7.1-UTG+1','SB-R7.1-UTG+1','BB-R8.1-UTG'].map(k=>'sq25-'+k+'-RAI-F');
test('KTs and AJo after a small squeeze do not face the same price or a uniform reshove range',()=>{
  const r=rows('king-ten',squeezeBack[0],'KTs');
  assert.deepEqual(r[0],[11.94,24.5,4.6]);
  assert.deepEqual(r[1],[68.66,68.3,71.13]);
  assert.deepEqual(r[2],[32.78,33.09,31.53]);
  assert.deepEqual(r[3],[32.91,34.65,32.31]);
  assert.deepEqual(r[4],[43.65,31.45,40.26]);
  assert.deepEqual(r[5],[.069,.844,.416]);
  assert.deepEqual(r[6],[.013,.825,.339]);
  assert.deepEqual(r[7],[-1.749,-.012,-1.701]);
  assert.deepEqual(r[8],[1.337,1.243,1.216,2.11]);
  assert.equal(nodes[squeezeBack[2]].hands.KTs.reach,.184);
  assert.deepEqual(nodes[squeezeBack[0]].hands.KTs.ev,[.025,.038]);
});

const raises=squeezeBack.slice(0,2).map(k=>k.replace('-RAI-F',''));
test('if the opener flats, the final call is not guaranteed to close the action for the squeezer',()=>{
  const r=rows('open-stays',raises[0]+'-C-RAI','AQo');
  assert.deepEqual(r[0],[71.29,49.96,75.05,49.63]);
  assert.deepEqual(r[1],[4.062,-.284,6.898,1.676]);
  assert.deepEqual(r[2],[32.78,30.03,33.09,30.29]);
  assert.deepEqual(r[3],[38.84,69.98,28.69,64.69]);
  assert.deepEqual(r[4],[40.59,32.64,45.79,36.35]);
  assert.deepEqual(r[5],[12.33,18.44]);
  assert.deepEqual(r[6],[5.85,8.78,9.82,17.38]);
  assert.deepEqual(r[7],[4.17,100,61.29,71.43]);
  assert.deepEqual(r[8],[-.284,1.676,-.028,.2]);
  for(const id of raises){
    const node=nodes[id+'-C-RAI-C'];
    assert.deepEqual(Object.keys(node.hands).filter(h=>node.hands[h].freq[1]>0),['AA']);
  }
});
test('the original raiser must win far more than the extra pot odds against two live opponents',()=>{
  const r=rows('last-jack',raises[0]+'-C-RAI-C','JJ');
  assert.deepEqual(r[0],[1.42,5.82]);
  assert.deepEqual(r[1],[.48,.45,.06,1.2]);
  assert.deepEqual(r[2],[30.03,23.1,30.29,23.25]);
  assert.deepEqual(r[3],[64.33,12.33,56.41,18.44]);
  assert.deepEqual(r[4],[2.599,-3.177,2.501,-2.516]);
  assert.deepEqual(r[5],[34.39,19,34.52,19.98]);
  assert.deepEqual(r[6],[77.49,72.37]);
  assert.deepEqual(r[7],[.879,-6.693,2.877,-6.361]);
  assert.deepEqual(r[8],[30.611,33.484,30.108,32.305]);
});

test('the opener and the flat have the same price only after the other player folds',()=>{
  const r=rows('last-king',firstCall[0]+'-F','KQs');
  assert.deepEqual(r[0],[0,39.05,0,97.5,0,82.58]);
  assert.deepEqual(r[1],[41.94,42.33,42.72]);
  assert.deepEqual(r[2],[41.93,42.47,42.73]);
  assert.deepEqual(r[3],[-.553,-.003,-.344,.022,-.487,.009]);
  assert.deepEqual(r[4],[29.55,29.74,29.93]);
  assert.deepEqual(r[5],[42.18,41.29,44.98]);
  assert.deepEqual(r[6],[41.94,23.95,42.37,25.16,42.74,23.95]);
  assert.deepEqual(r[7],[-4.336,-3.525,-4.581]);
  assert.deepEqual(r[8],[-2.569,-1.477,-2.986]);
});

test('a low-frequency 77 call is not the floor of a monotone pair range',()=>{
  const r=rows('last-sevens',firstCall[0]+'-F','77');
  assert.deepEqual(r[0],[49,3.92,77.49,100]);
  assert.deepEqual(r[1],[.004,-.002,.005,1.955]);
  assert.deepEqual(r[2],[.09,.1,5.7]);
  assert.deepEqual(r[3],[41.3,41.35,41.59,45.22]);
  assert.deepEqual(r[4],[41.95,41.94,41.95,45.52]);
  assert.deepEqual(r[5],[.1,5.34,0]);
  assert.deepEqual(r[6],[.005,.915,.005]);
  assert.deepEqual(r[7],[1.955,3.317,1.073]);
  assert.deepEqual(r[8],[-2.317,-1.3,-2.501]);
});

// Each reference is an independent enumeration of the two opponents'
// four distinct cards, after removing both jacks, before unknown folds.
test('two players holding QQ+ do not count twice against the squeezer’s JJ',()=>{
  for(const [i,values] of [[0,[30.15,94.66,96.33,28.48]],[1,[23.07,95.21,96.34,21.94]],[2,[31.16,96.37,97.42,30.11]]]){
    const flat=squeezeBack[i].slice(0,-2),opened=flat.slice(0,-4);
    const p=raiseCallShares(opened,flat,'JsJd',h=>['QQ','KK','AA'].includes(h));
    assert.deepEqual([p.opener,p.response,p.either,p.both].map(v=>+(v*100).toFixed(2)),values);
  }
});

test('a flat, duplicated cards or an intervening player cannot stand in for an adjacent shove and call',()=>{
  const opener=raises[0],caller=opener+'-RAI';
  assert.throws(()=>raiseCallShares(opener,caller+'-F','JsJd',()=>true));
  assert.throws(()=>raiseCallShares(opener,opener+'-C','JsJd',()=>true));
  assert.throws(()=>raiseCallShares(opener,caller,'JsJs',()=>true));
});

const lastCall=squeezeBack.map(k=>k.slice(0,-1)+'C');
test('when the flat calls the opener’s jam the squeezer’s KK can call even facing AA more than half the time',()=>{
  const r=rows('last-pair',lastCall[0],'KK');
  assert.deepEqual(r[0],[32.78,23.1,33.09,23.25,31.53,22.09]);
  assert.deepEqual(r[1],[.108,1.32,1.656,1.716,4.296]);
  assert.deepEqual(r[2],[1.32,.22,1.656,1.656,4.296,4.296]);
  assert.deepEqual(r[3],[30.15,94.66,28.48,96.33]);
  assert.deepEqual(r[4],[9.207,-4.216,10.403,-4.653,8.84,-3.784]);
  assert.deepEqual(r[5],[55.34,57.77,58.21]);
  assert.deepEqual(r[6],[17.66,23.04,34.54,66.47]);
  assert.deepEqual(r[7],[-4.216,-.044,8.867,33.611]);
  assert.deepEqual(r[8],[58.21,47.17,58.83]);
  assert.deepEqual(r[9],[8.867,11.742,8.12]);
});

test('suited AK and offsuit AK use different legal boards and the same price',()=>{
  const r=rows('last-suits',lastCall[0],'AKs');
  assert.deepEqual(r[0],[23.1,20.88,24.94]);
  assert.deepEqual(r[1],[-1.716,1.431]);
  assert.deepEqual(r[2],[53.29,53.29]);
  assert.deepEqual(r[3],[36.65,40.05]);
  assert.deepEqual(r[4],[2.18,6.34]);
  assert.deepEqual(r[5],[36.68,38.51]);
  assert.deepEqual(r[6],[4.93,10.49]);
  assert.deepEqual(r[7],[53.29,43.67,55.32]);
  assert.deepEqual(r[8],[1.431,3.062,1.227]);
});

const earlyBig=squeezeBack[2].slice(0,-6);
test('UTG calling six more narrows BB calls at a better price and moves HJ’s traps into jams',()=>{
  const r=rows('big-ace',earlyBig+'-C-RAI','AQo');
  assert.deepEqual(r[0],[31.53,28.36]);
  assert.deepEqual(r[1],[10.92,12.18]);
  assert.deepEqual(r[2],[3.828,0,1.236,0,1.068,0]);
  assert.deepEqual(r[3],[0,3.828,1.704,0,2.448,0]);
  assert.deepEqual(r[4],[29.23,76.51,44.18,23.49]);
  assert.deepEqual(r[5],[43.69,31.28,46.77,36.48]);
  assert.deepEqual(r[6],[3.9,0,0,0]);
  assert.deepEqual(r[7],[17.93,9.2,9.02,15.31]);
  assert.deepEqual(r[8],[6.454,-.278,8.101,3.034]);
  assert.deepEqual(r[9],[3.954,-.702,3.756,-1.096]);
});

test('99 blocks UTG folds but the extra overcalls do not explain the whole difference from 88',()=>{
  const r=rows('big-nines',earlyBig+'-C-RAI','99');
  assert.deepEqual(r[0],[90.91,88.09,6.22]);
  assert.deepEqual(r[1],[.078,.247,-.077]);
  assert.deepEqual(r[2],[3.828,1.536,1.236,.996,.876,3.648]);
  assert.deepEqual(r[3],[29.18,29.21,29.04]);
  assert.deepEqual(r[4],[.288,.048,1.692,.282]);
  assert.deepEqual(r[5],[13.77,13.95,15.02]);
  assert.deepEqual(r[6],[14.37,14.54,15.59]);
  assert.deepEqual(r[7],[29.75,17.43,29.85,17.34,29.58,16.97]);
  assert.deepEqual(r[8],[.727,-3.916]);
  assert.deepEqual(r[9],[.06,.051,.003]);
  assert.deepEqual(r[10],[.572,.198,.535,.234,.237,.003]);
  assert.deepEqual(r[11],[.198,.078,.234,.247,.003,-.077]);
  assert.deepEqual(r[12],[28.36,29.95,22.09,20.25]);
});
