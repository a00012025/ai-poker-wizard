import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {exampleRows} from './study/opening.js';
import {sceneAt} from './study/table.js';
import {boardText} from './study/notation.js';

const button='s17687-BTN-BB3-jam',cutoff='contrast-s17687-BB-CO-R15';
const finalCo='contrast-t17687-BB-CO-R15',finalBtn='t17687-BTN-BB3-jam';
const article=name=>{
  const entry=articleById.get('moved-big-'+name);
  assert.ok(entry,name+' is missing');
  return entry;
};
const graph=(name,number)=>article(name).lesson.sections[number-1].chart;
const values=(name,number)=>graph(name,number).rows.map(([,v])=>v);
const round=(x,d=3)=>+x.toFixed(d);
const price=id=>id.endsWith('R15')?[13,31.5]:[15,35.5];

function replay(name,id,holding){
  const entry=article(name),l=entry.lesson;
  const {lesson:controls,rows,lead}=readerData(l);
  const [first]=exampleRows(rows,null,lead,controls.holding);
  const scene=sceneAt(first),left=scene.seats.filter(s=>!s.out);
  const [cost,pot]=price(id),seat=cost===13?'CO':'BTN';
  assert.deepEqual([controls.nodeIds[0],first.holding,scene.actor,first.line[0]],
    [id,holding,seat,nodes[id].line[0]]);
  assert.deepEqual(left.map(s=>[s.name,s.paid,s.behind]),
    [[seat,2,seat==='CO'?13:18],['BB',cost+2,seat==='CO'?2:0]]);
  assert.equal(scene.pot,pot-cost);
  const doc=articleText(entry);
  assert.ok(l.intro.includes(boardText(holding))&&doc.includes(boardText(holding)));
  for(const amount of [cost,pot])assert.ok(doc.includes(amount+'bb'));
  assert.ok(readingPage(l).includes(seat+' 底牌 '+boardText(holding)));
  return doc;
}

function foldWindow(name,num,id,hands){
  const c=graph(name,num),html=readingPage(article(name).lesson),doc=articleText(article(name));
  const [cost,pot]=price(id);
  assert.equal(c.foldOpener,nodes[id].actor);
  assert.equal(c.foldSeat,'BB');
  assert.deepEqual(Object.keys(c.folds),hands);
  assert.ok(html.includes('data-opener="'+nodes[id].actor+'" data-jam-seat="BB"'));
  for(const h of hands){
    const rows=c.folds[h];
    assert.deepEqual(rows.map(r=>r.count),[0,4,6]);
    for(const r of rows){
      assert.equal(r.price,cost/pot);
      assert.equal(r.profit,round(r.equity*pot-cost));
      assert.ok(doc.includes('跟注盈虧 '+(r.profit>0?'+':'')+r.profit.toFixed(3)+'bb'));
      assert.ok(r.count===0?r.margin===0:r.margin>0&&r.margin<.0002);
    }
  }
  return c.folds;
}

test('BTN closes for 15 after BB jams. Taking a ten removes ATo instead of A9o. The six-fold estimate stays distinct from the published edge',()=>{
  const slug='button-nine';
  const doc=replay(slug,button,'Ks9s');
  assert.deepEqual(values(slug,1),[0,.01,99.14,100]);
  assert.deepEqual(values(slug,2),[-1.15247,-.13216,.02151,.948]);
  assert.deepEqual(values(slug,3),[9,12,12,9]);
  assert.deepEqual(values(slug,4),[29.84,39.25,30.49,41.91,25.77,26.41]);
  const {K9s:k,KTo:t}=foldWindow(slug,5,button,['K9s','KTo']);
  assert.ok(k[0].equity>k[2].equity&&t[2].equity>t[0].equity);
  assert.ok(k[2].equity<k[2].price&&doc.includes('+0.02151bb'));
  const shift=values(slug,6);
  assert.ok(shift[0]<0&&shift[1]<0&&shift[2]<0&&shift[3]>0);
  assert.deepEqual(values(slug,7),[46.18,53.82,8.81,0,100,0]);
  assert.deepEqual(values(slug,8),[48.2,48.02,50.69,51.71]);
});

test('CO faces a smaller price yet folds K9s. At the same price the other BTN has a different opening and sees no QQ reshove',()=>{
  const slug='cheaper-nine';
  replay(slug,cutoff,'Ks9s');
  assert.deepEqual(values(slug,1),[41.27,41.02,42.25,42.31,41.27,42.04]);
  assert.deepEqual(values(slug,2),[.1084,4,.4948]);
  assert.deepEqual(values(slug,3),[99.98,.16,0,98.64,12.99,0]);
  assert.deepEqual(values(slug,4),[2.9994,.0048,0,5.9184,.7794,0,8.9991,4.0986,6.6744]);
  assert.deepEqual(values(slug,5),[41.35,42.53,42.76,43.07,42.71,43.19]);
  const {K9s:r}=foldWindow(slug,6,cutoff,['K9s']);
  assert.ok(r[0].equity>r[0].price);
  assert.ok(r[2].equity+r[2].margin<r[2].price);
  assert.deepEqual(values(slug,7),[40.71,41.35]);
  assert.deepEqual(values(slug,8),[.35831,.14572,-.07886]);
});

test('A7o contributes more CO calls than A8o despite folding over 80%. Removing A8o only at the BB reverses the A7o price',()=>{
  const slug='seventh-kicker';
  replay(slug,cutoff,'As7d');
  assert.deepEqual(values(slug,1),[0,16.72,100,100]);
  assert.deepEqual(values(slug,2),[12,6.3912,.666,4]);
  assert.deepEqual(values(slug,3),[0,1.0686,.666,4]);
  assert.deepEqual(values(slug,4),[6.04,4.7,3,6,6,3]);
  assert.deepEqual(values(slug,5),[33.48,50,30.45,43.38,29.08,30.01]);
  const {A7o:seven,A8o:eight}=foldWindow(slug,6,cutoff,['A7o','A8o']);
  assert.ok(seven[2].equity<seven[2].price&&eight[2].equity>eight[2].price);
  const [shoved,omit]=values(slug,7);
  assert.equal(shoved,seven[2].profit);
  assert.ok(shoved<0&&omit>0);
  assert.deepEqual(values(slug,8),[98.63,.81,33.45,66.55]);
});

test('the final table compares only reachable ATo and A9s lines and never labels the covering BTN as eliminated',()=>{
  const slug='split-ace';
  const doc=replay(slug,finalCo,'As9s');
  const l=article(slug).lesson;
  assert.ok(l.nodeIds.includes(finalBtn));
  assert.equal(nodes[cutoff].hands.ATo,undefined);
  assert.deepEqual(values(slug,1),[6.03,79.02,100,100]);
  assert.deepEqual(values(slug,2),[100,100,0,100]);
  assert.deepEqual(values(slug,3),[49.26,49.26,51.38,52.5]);
  assert.deepEqual(values(slug,4),[71.21,60.75,60.24,74.23,33.47,44.41,31.4,30.65]);
  assert.deepEqual(values(slug,5),[.01,0,33.29,0,99.84,0,100,98.43]);
  assert.deepEqual(values(slug,9),[8.72,8.79,8.04,9.96]);
  const s=l.sections.find(section=>section.chart.splits).chart.splits;
  const html=readingPage(l);
  assert.ok(html.includes('class="split-window"'));
  for(const h of ['A9s','ATo']){
    assert.deepEqual(Object.keys(s[h]),['0','4','6']);
    for(const row of Object.values(s[h])){
      assert.ok(Math.abs(row.win+row.split+row.loss-1)<1e-8);
      assert.ok(doc.includes('出局 '+(100*row.loss).toFixed(2)+'%'));
    }
  }
  const [before,after]=[0,6].map(k=>[s.A9s[k],s.ATo[k]]);
  const equity=r=>r.win+r.split/2;
  assert.ok(equity(before[0])>equity(before[1]));
  assert.ok(after[0].win<after[1].win&&after[0].split>after[1].split&&after[0].loss>after[1].loss);
  assert.deepEqual(values(slug,7),[49.94,50.43]);
  assert.deepEqual(values(slug,8).map(v=>round(v,2)),[49.94,50.43,52.11,54.05]);
  const g=l.sections.find(section=>section.chart.unit===' GTOW EV').chart;
  assert.deepEqual(g.rows.map(r=>r[1]),[-.01938,.02201,.10317,.33458]);
});
