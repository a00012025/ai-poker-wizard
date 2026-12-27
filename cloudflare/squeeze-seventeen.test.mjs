import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText,studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {extraPreset} from './study/extra.js';
import nodes from './study/data.js';
import {classes,classSize,handFrequency} from './study/hand-classes.js';

const key='squeeze-seventeen-';
const short='x-MTTMRonlyGeneral-17.0-F-F-F-R2-F-C',middle=short.replace('17.','20.');
const rows=slug=>{
  const l=articleById.get(key+slug)?.lesson;
  assert.ok(l,slug+' missing in preflop catalogue');
  return l.sections.map(s=>s.chart.rows.map(([,n])=>n));
};

test('each example opens the SB decision and can reach the other depth for exactly HJ open, BTN flat',()=>{
  for(const [slug,id,hand,cards] of [
    ['king-queen',short,'KQs','KsQs'],['king-jack',short,'KJs','KsJs'],
    ['fours',short,'44','4s4h'],['aces',middle,'AA','AsAh']
  ]){
    const entry=articleById.get(key+slug);
    assert.ok(entry,slug);
    const l=entry.lesson, {controls}=lessonStudy(l);
    assert.equal(entry.chapter.key,key+'king-queen');
    assert.equal(controls.nodeIds[0],id);
    assert.equal(controls.focus,hand);
    assert.equal(controls.holding,cards);
    assert.equal(nodes[id].actor,'SB');
    assert.equal(nodes[id].pot,6.5);
    assert.equal(nodes[id].line[0],'F-F-F-R2-F-C');
    assert.deepEqual(extraPreset(l.squeezeStudy.split('/')),{kind:'sq',id,hand});
    const other=id===short?middle:short;
    assert.ok(studyText('/study/'+l.squeezeStudy).includes('/extra/sq/'+other+'/'+hand+'.md'));
    const html=readingPage(l,entry),md=articleText(entry);
    for(const {chart} of l.sections){
      assert.ok(html.includes(chart.label),chart.label);
      assert.ok(md.includes('### '+chart.label)&&md.includes(chart.insight),chart.label);
    }
  }
});

test('the extra caller cuts KQs shove EV but helps AJo, and the AA/KK blocker comparison reverses at 20bb',()=>{
  const r=rows('king-queen');
  assert.deepEqual(r[0],[.867,.865,1.133,2.066]);
  assert.deepEqual(r[1],[.075,-.002,.629,.933]);
  assert.deepEqual(r[2],[6,.9,3,1.8]);
  assert.deepEqual(r[3],[75.05,43.38,74.35,72.67]);
  assert.deepEqual(r[4],[13.3,11.03,11.24,11.86]);
  assert.deepEqual(r[5],[18.5,46.2,100,91.2]);
});

test('K72 counts a weaker king only once and removes deals where the other opponent ties or wins',()=>{
  const r=rows('king-jack');
  assert.deepEqual(r[0],[0,18.5,100]);
  assert.deepEqual(r[1],[.236,.015,.6,.626]);
  assert.deepEqual(r[2],[6.03,1.68,4.02,2.16]);
  assert.deepEqual(r[3],[73.88,50,52.45,30.17]);
  assert.deepEqual(r[4],[20.98,18.75,10.68,9.22]);
  assert.deepEqual(r[5],[.631,.85,.627,.903]);
  assert.deepEqual(r[6],[-.002,.026,-.005,.001,.035,.015]);
});

test('a smaller pair can profit from shoving yet lose to calling, and each five held removes combinations from both seats',()=>{
  const r=rows('fours');
  assert.deepEqual(r[0],[.159,.232,.485,-.19]);
  assert.deepEqual(r[1],[-.675,-.6,-.323,.049,.471]);
  assert.deepEqual(r[2],[2.7,.45,3.15,.525]);
  assert.deepEqual(r[3],[34.89,30.06,26.46]);
  assert.deepEqual(r[4],[18.47,50,81.27,45.64,48.61,51.57]);
  assert.deepEqual(r[5],[.916,1.097,1.098,.702,.701,.513]);
});

test('the 20bb raise to six is not available at 17bb and contains six aces among 18.624 weighted combos',()=>{
  assert.deepEqual(nodes[short].actions.map(a=>a.code),['F','C','RAI']);
  assert.deepEqual(nodes[middle].actions.map(a=>a.code),['F','C','R6','RAI']);
  const r=rows('aces');
  assert.deepEqual(r[0],[100,0,8.8,13.2,9.82]);
  assert.deepEqual(r[1],[6,1.056,1.584,1.176,18.624]);
  assert.deepEqual(r[3],[16,20,20.1,26]);
  assert.deepEqual(r[4],[-.281,.006,.001,-.737,-.239,-.001]);
  assert.deepEqual(r[5],[2.187,2.187,.94,.941,-.002,-.299]);
  assert.deepEqual(r[6],[.566,.94,.941,.243,.243,-.067]);
});

test('conditional AA shares remove the BTN cards and filter incompatible HJ opens and SB squeezes',()=>{
  const [,,fractions]=rows('aces');
  for(const hand of ['ATo','KJo','AA'])assert.ok(nodes[nodes[middle].parent].hands[hand].freq[1]>0);
  assert.deepEqual(fractions,[22.56,20.88,34.66,32.64,9.51,8.61]);
});

const reply='sq17-HJ-BTN-SB-';
const [overcall,jamBB,jamHJ,jamBTN]=['C-BB','jam-BB','jam-HJ','jam-BTN'].map(t=>reply+t);

test('the replies retain the actor, preceding folds and chart evidence in both versions of the article',()=>{
  const opening=nodes[short].line[0];
  for(const [id,tail,actor,pot] of [
    [overcall,'C','BB',8],[jamBB,'RAI','BB',23],[jamHJ,'RAI-F','HJ',23],[jamBTN,'RAI-F-F','BTN',23]
  ]){
    assert.deepEqual([nodes[id].actor,nodes[id].line[0],nodes[id].pot],[actor,opening+'-'+tail,pot]);
  }
  for(const [slug,id,cards] of [
    ['big-blind',overcall,'KsQs'],['fives',jamHJ,'5s5h'],['ace-ten',jamBTN,'AsTd'],['first-call',short,'AsJd']
  ]){
    const entry=articleById.get(key+slug);
    assert.ok(entry,slug);
    const l=entry.lesson,{controls}=lessonStudy(l);
    assert.equal(controls.nodeIds[0],id);
    assert.equal(controls.holding,cards);
    assert.ok(nodes[id].hands[l.focus].reach>0);
    const md=articleText(entry),html=readingPage(l,entry);
    for(const {chart} of l.sections){
      assert.ok(html.includes(chart.label),chart.label);
      assert.ok(md.includes('### '+chart.label)&&md.includes(chart.insight),chart.label);
    }
  }
});

test('BB can shove over a flat but can only call or fold when SB has already shoved',()=>{
  const r=rows('big-blind');
  assert.deepEqual(r[0],[51.11,35.62,13.27]);
  assert.deepEqual(r[1],[1.357,1.627,.778,.646,.55,.304]);
  assert.deepEqual(r[2],[56.16,42.54,59.65,46.58]);
  assert.deepEqual(r[3],[41.03,29.63,23.19]);
  assert.deepEqual(r[4],[.207,-.567,.926,-.208,.638,-.071]);
  assert.deepEqual(r[5],[-.007,.853,.037]);
});

test('HJ cannot close with fives, BTN can, and the original flat weight enters only once',()=>{
  const r=rows('fives');
  assert.deepEqual(r[0],[1.328,-.021,.78]);
  assert.deepEqual(r[1],[36,38,53]);
  assert.deepEqual(r[2],[17.49,0,3.93,6]);
  assert.deepEqual(r[3],[47.14,41.46]);
  assert.deepEqual(r[4],[1.74,3.156,1.44]);
  assert.deepEqual(r[5],[.148,.78,1.875]);
});

test('ATo dominated by AJo still calls, and a low-frequency KJs flat can call more often but supply fewer calls than KTs',()=>{
  const r=rows('ace-ten');
  assert.deepEqual(r[0],[-1.785,.054,.762]);
  assert.deepEqual(r[1],[27.33,50,67.92,70.09]);
  assert.deepEqual(r[2],[41.5,40.58,39.22,37.87]);
  assert.deepEqual(r[3],[.762,.528,-.009,-.433]);
  assert.deepEqual(r[4],[2.88,0,.264,.264,3.936,1.832]);
  assert.deepEqual(r[5],[-.119,.567,-.005]);
});

test('first calls are disjoint, with BB cards removed from the two weighted ranges',()=>{
  const l=articleById.get(key+'first-call')?.lesson;
  assert.ok(l);
  for(const id of [jamBB,jamHJ,jamBTN])assert.ok(l.nodeIds.includes(id));
  // The enumeration assumes unrestricted BB cards. Nobody reaching either
  // later decision may go missing just because the grid is sparse.
  const btn=nodes[short].parent;
  for(const name of classes)assert.equal(nodes[jamBB].hands[name].reach,classSize(name));
  for(const [start,code,reply] of [[nodes[btn].parent,'R2',jamHJ],[btn,'C',jamBTN]]){
    const {actions,hands}=nodes[start],i=actions.findIndex(a=>a.code===code);
    assert.deepEqual(classes.filter(k=>handFrequency(k,hands[k])[i]>0),
      classes.filter(k=>nodes[reply].hands[k]?.reach>0));
  }
  const r=rows('first-call');
  assert.deepEqual(r[0],[1326,84,286.836,109.112,69.248,25.668]);
  assert.deepEqual(r[1],[6,3,5.352,4.014,3.384,2.538]);
  // Independent enumeration: each HJ/BTN deal leaves 46 choose 2 BB hands.
  // An overcall is never counted a second time.
  assert.deepEqual(r[2],[4.96,35.81,23.52,35.71]);
  assert.deepEqual(r[3],[4.84,34.37,21.74,39.05]);
  assert.deepEqual(r[4],[36.32,32.85,39.32,40.48,39,49]);
  assert.deepEqual(r[5],[37.55,38.17,37.36]);
});
