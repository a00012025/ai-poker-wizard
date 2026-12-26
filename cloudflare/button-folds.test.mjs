import assert from 'node:assert/strict';
import test from 'node:test';
import {foldWindow} from './study/fold-window.js';
import study from './study/button-folds.json' with {type:'json'};
import nodes from './study/data.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {readingPage} from './study/reader.js';
import {opposition} from './study/opposition.js';
import {buttonFolds as list} from './study/content/preflop/button-fold-lessons.js';
import {articleById} from './study/catalog.js';

test('a hand comparison moves the opener to BTN and keeps all six fold seats distinct from BB',()=>{
  const frame={count:6,equity:.42,margin:.0001,price:28/61.5,profit:-2.17};
  const view=foldWindow({'44':[frame],'AJo':[{...frame,equity:.55}]},'44','BB','BTN');
  assert.match(view,/fc-hero[^>]*><b>BTN<\/b><i><\/i><small>44<\/small>/);
  assert.match(view,/fc-jam[^>]*><b>BB<\/b>/);
  assert.equal(view.match(/data-known="true"/g).length,6);
  assert.doesNotMatch(view,/前面六家/);
  assert.equal(view.match(/data-holding=/g).length,2);
  assert.ok(view.includes('42.000%'));
});

const latest=v=>v.steps.at(-1);
const value=(hand)=>nodes[study.decision].hands[hand].ev;
const round=(x,d=3)=>+x.toFixed(d);
const chartValues=section=>section.chart.rows.map(([,v])=>v);

test('each BTN lesson opens at the original decision and preserves the 0 / 4 / 6 comparison in HTML and Markdown',()=>{
  const chapter={list,name:'六家棄牌'};
  for(const [index,lesson] of list.entries()){
    const {controls}=lessonStudy(lesson);
    assert.equal(controls.nodeIds[0],study.decision);
    assert.equal(controls.examples[0],lesson.focus);
    assert.deepEqual(controls.nodeIds.slice(0,9).map(id=>nodes[id].actor),['BTN','BB','BTN','UTG','UTG+1','LJ','HJ','CO','SB']);
    if(index>0){
      const response=nodes[controls.nodeIds.at(-1)];
      assert.equal(response.parent,study.jam);
      assert.equal(response.pot,11);
      assert.deepEqual(response.hands.KJo.freq,[0,1,0,0]);
      assert.deepEqual(response.hands.QTs.freq,[0,1,0,0]);
    }
    const entry={lesson,chapter,index,number:index+1,kind:'advanced',related:[]};
    const text=articleText(entry),html=readingPage(lesson,entry);
    const {chart}=lesson.sections.find(s=>s.chart.folds);
    const source=html.match(/class="lesson-origin">([^<]*)<\/div>/)[1].trim();
    assert.ok(source.includes('GTO Wizard')&&source.includes('獨立試算'));
    assert.ok(text.includes(source));
    const exported=text.split('\n').filter(line=>line.startsWith('- ')&&line.includes('打平門檻'));
    assert.equal(exported.length,chart.rows.length);
    for(const [hand,rows] of Object.entries(chart.folds)){
      const source=study.hands[hand];
      assert.deepEqual(rows.map(a=>a.count),[0,4,6]);
      assert.deepEqual(rows.map(a=>a.equity),[source.base,...source.steps.map(a=>a.equity)]);
      assert.ok(html.includes('data-holding="'+hand+'"'));
      for(const frame of rows){
        const pot=nodes[study.decision].pot+28;
        assert.equal(frame.price,28/pot);
        assert.equal(frame.profit,round(frame.equity*pot-28));
        const line=exported.shift();
        assert.ok(line.includes(round(100*frame.equity)+'%'));
        assert.ok(line.includes((100*frame.price).toFixed(3)+'%'));
        assert.ok(line.includes(frame.profit.toFixed(3)+'bb'));
        if(frame.margin)assert.ok(line.includes((100*frame.margin).toFixed(4)));
      }
    }
    assert.ok(html.includes('data-opener="BTN"')&&html.includes('data-jam-seat="BB"'));
    assert.ok(html.includes((100*latest(study.hands[lesson.focus]).equity).toFixed(3)+'%'));
  }
});

test('only fold experiments attach an independent estimate to the solver source',()=>{
  for(const id of ['jam-jack','jam-fold-checks','jam-bunching']){
    const entry=articleById.get(id),source=readingPage(entry.lesson,entry).match(/class="lesson-origin">([^<]*)<\/div>/)[1].trim();
    assert.equal(source.includes('獨立試算'),id!=='jam-jack');
    if(id!=='jam-jack')assert.ok(articleText(entry).includes(source));
  }
});

test('the two-player lookup, complete enumeration, six folds and solver EV all use the same 44',()=>{
  const [lesson]=list,x=study.hands['44'];
  const lookup=opposition(nodes[study.jam],'44').find(a=>a.jam).eq;
  const [fold,call]=value('44');
  const target=(28+call-fold)/61.5;
  assert.ok(lookup>x.base&&x.base>x.steps[0].equity&&x.steps[0].equity>target);
  assert.ok(Math.abs(latest(x).equity-target)<.0001);
  const text=[lesson.intro,...lesson.sections.flatMap(s=>s.paragraphs)].join(' ');
  for(const p of [lookup,target,x.base])assert.ok(text.includes((100*p).toFixed(3)+'%'));
  const {equity,margin}=latest(x);
  assert.ok(equity+margin<target);
  for(const p of [equity-margin,equity+margin,target])assert.ok(text.includes((100*p).toFixed(4)+'%'));
  for(const [i,h] of ['44','55','66'].entries()){
    const s=study.hands[h],end=latest(s);
    assert.ok(s.groups.pairs.share<s.groups.pairs.baseShare&&end.runout<0);
    assert.equal(end.composition>0,i===0);
    assert.deepEqual(chartValues(lesson.sections[3]).slice(2*i,2*i+2),
      [end.composition,end.runout].map(y=>round(y*100)));
  }
});

test('one fixed 88 benchmark separates matching a rank on the board from winning the pot',()=>{
  const [,lesson]=list,cards=['44','AJo'];
  for(const hand of cards){
    const v=study.eights[hand],hit=v.hits;
    assert.equal(hit.rate>hit.base,hand==='AJo');
    assert.equal(latest(v).equity>v.base,hand==='AJo');
    assert.ok(Math.abs(latest(v).composition)<.0001);
    assert.ok(Math.abs(hit.rate-latest(v).equity)>.005);
  }
  for(const [idx,key] of [[1,'hit'],[2,'equity']]){
    assert.deepEqual(chartValues(lesson.sections[idx]),cards.flatMap(hand=>{
      const s=study.eights[hand],h=s.hits;
      return (key==='hit'?[h.base,h.rate]:[s.base,latest(s).equity]).map(x=>round(100*x,2));
    }));
  }
});

test('T9s ranks above QJs heads-up yet only QJs clears the price with six folds',()=>{
  const [,,lesson]=list,{QJs,QTs,T9s}=study.hands;
  assert.ok(T9s.base>QJs.base&&T9s.base<28/61.5);
  assert.ok(latest(QJs).equity-latest(QJs).margin>28/61.5);
  for(const row of [QTs,T9s])assert.ok(latest(row).equity+latest(row).margin<28/61.5);
  for(const [i,h] of ['QJs','QTs','T9s'].entries()){
    const [fold,call]=value(h);
    assert.equal(call>fold,i===0);
    assert.equal(chartValues(lesson.sections[0])[i],round(call-fold));
  }
  for(const h of ['A9o','KQo']){
    const [fold,call]=value(h);
    assert.ok(call>fold&&call-fold<.01);
    assert.ok(latest(study.hands[h]).equity<28/61.5);
  }
});

test('taking AQo out of the BB jam reweights the surviving combinations and changes 44 and QTs in opposite directions',()=>{
  const [first,,last]=list;
  const bb=nodes[study.jam],push=bb.actions.findIndex(a=>a.jam);
  assert.deepEqual(Object.keys(bb.hands).filter(h=>/^A[QK]/.test(h)&&bb.hands[h].freq[push]>0),['AQo']);
  for(const [section,hands] of [[first.sections[4],['44','55','66']],[last.sections[3],['QJs','QTs','T9s']]]){
    const values=chartValues(section);
    for(const [i,h] of hands.entries()){
      const s=study.hands[h],g=s.groups.aqAk;
      const [initial,omit]=values.slice(2*i,2*i+2);
      assert.equal(initial,round(latest(s).equity*61.5-28));
      const reassembled=(omit+28)*(1-g.share)+g.equity*61.5*g.share;
      assert.ok(Math.abs(reassembled-28-initial)<.001);
      if(h==='44')assert.ok(initial>0&&omit<0);
      if(h==='QTs')assert.ok(initial<0&&omit>0);
    }
  }
});
