import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {showdownRates} from './study/runout.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};

const trio=['f35-sb-bb-8h7h5h','f40-sb-bb-8h7h5h'];
const draw=['f35-sb-bb-7d6h5h','f40-sb-bb-7d6h5h'];
const after=trio[1]+'-X',wet=draw[1]+'-X';
const pct=x=>+(100*x).toFixed(2);
const sum=rows=>rows.reduce((n,[,w])=>n+w,0);
function legal(key,hero){
  const seat=nodes[key].actor==='SB'?'BB':'SB';
  return JSON.parse(deals[key].players[seat].rows)
    .filter(([v])=>new Set((v+hero).match(/../g)).size===4);
}

// Rebuild weighted equities with all physical opponents, including hands
// with too little reach to be selectable on the public suit matrix.
function checkdown(key,h,keep=()=>true){
  const rows=legal(key,h).filter(([c])=>keep(c));
  const rates=showdownRates(nodes[key].board,h,rows.map(([c])=>c));
  return pct(rows.reduce((s,[,w],i)=>s+w*rates[i],0)/sum(rows));
}

function lesson(key,id,combo,links){
  const a=articleById.get('ring-four-'+key);
  assert.ok(a,key);
  const l=a.lesson,c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],id);
  assert.equal(c.holding,combo);
  assert.equal(c.spectrum[5],combo);
  assert.ok(l.intro.includes(boardText(combo)));
  for(const path of links)assert.ok(c.nodeIds.includes(path),path);
  const rendered=articleText(a);
  return l.sections.map(s=>{
    assert.ok(rendered.includes(s.chart.label)&&rendered.includes(s.chart.insight));
    return s.chart.rows.map(([,x])=>x);
  });
}

test('almost the same SPR does not imply the same 4-betting range, or the same action with the ace-high flush',()=>{
  const r=lesson('low-flush',trio[1],'AhKh',[...trio,...draw,after,trio[1]+'-vs-RAI',after+'-vs-R3p5']);
  assert.deepEqual(r[0],[.645,.657]);
  assert.deepEqual(r[1],[.59,5.48,16.11,19.97]);
  assert.deepEqual(r[2],[7,93,100,0]);
  assert.deepEqual(r[3],[2.25,20.42,.756,3.156,.28,3.344,0,3.636]);
  assert.deepEqual(r[4],[49.17,31.71,57.62,51.07]);
  assert.deepEqual(r[5],[0,.13,0,.138]);
  assert.deepEqual(r[6],trio.flatMap(k=>['AhKh','AsKs'].map(h=>checkdown(k,h))));
  assert.deepEqual(r[7],[0,77.14,23.36,60.92]);
  assert.deepEqual(r[8],[0,100,79.6,0]);
  assert.deepEqual(r[9],[100,35.1,87.1,12.9]);
  assert.deepEqual(r[10],[.0249,-.5146]);
  assert.deepEqual(r[11],[97.27,63.21,0,93.1]);
});

test('the BB checks two very different AQs hands on 875, after removing the SB red ace',()=>{
  const r=lesson('low-queen',after,'AhQh',[after,wet,trio[1],draw[1]]);
  const aq=['AhQh','AsQs'],flush=c=>c[1]==='h'&&c[3]==='h';
  assert.deepEqual(r[0],aq.map(h=>checkdown(after,h)));
  assert.deepEqual(r[1],[97,96.4]);
  assert.deepEqual(r[2],[96.68,98.13,27.43,28.47]);
  assert.deepEqual(r[3],[23.74,23.03,23.71,22.85]);
  assert.deepEqual(r[4],aq.map(h=>+sum(legal(after,h).filter(([c])=>flush(c))).toFixed(3)));
  assert.deepEqual(r[5],[.1,24.23]);
  assert.deepEqual(r[6],[84.87,98.56,61.44,38.78]);
  assert.deepEqual(r[7],[36.26,97.24,25.67,17.13]);
  assert.deepEqual(r[8],[1.8007,3.3178]);
  assert.deepEqual(r[9],[98.13,66.93,97,32.9]);
  assert.deepEqual(r[10],[66.93,64.54,61.44,66.9,36.6,0]);
  assert.deepEqual(r[11],[65.45,99.8]);
});

test('the same red ten adds equity on 765 at 40bb but the call price rose more',()=>{
  const id=k=>k+'-vs-RAI', ks=[...trio,...draw].map(id);
  const r=lesson('low-price',ks[3],'AdTh',[...ks,...trio,...draw]);
  assert.deepEqual(r[0],[28.17,28.4]);
  assert.deepEqual(r[1],[77.14,60.92,100,78.48]);
  assert.deepEqual(r[2],ks.map(k=>checkdown(k,'AsQs')));
  assert.deepEqual(r[3],[-2.5526,-.6685,2.8534,2.516]);
  assert.deepEqual(r[4],[53.87,56.21,46.88,42.64]);
  assert.deepEqual(r[5],[55.54,72.03,12.02,15.93]);
  assert.deepEqual(r[6],[31.5,34.82]);
  assert.deepEqual(r[7],[25.72,28.37,29.82,29.62]);
  assert.deepEqual(r[8],[28.33,28.37,100,41.9]);
  assert.deepEqual(r[9],[.1163,-.0233]);
  assert.deepEqual(r[10],[-2.167,-.0233,1.1531,.9927]);
  assert.deepEqual(r[11],[31.5,14.71,28.4]);
});

test('9h makes a straight flush possible but does not independently drive more folds',()=>{
  const jam=after+'-vs-RAI',small=after+'-vs-R3p5';
  const r=lesson('low-nine',after,'9s9c',[after,wet,jam,small,wet+'-vs-RAI']);
  const hh=articleById.get('ring-four-low-nine').lesson;
  assert.deepEqual(hh.replyStudy,{id:jam,combo:'9s9c'});
  assert.deepEqual(r[0],[56.28,67.69]);
  assert.deepEqual(r[1],[98.1,0,1.9,67.3]);
  assert.deepEqual(r[2],[46.96,47.7]);
  assert.deepEqual(r[3],[77.17,2.93,88.18,7.37]);
  assert.deepEqual(r[4],[28.94,29.39]);
  assert.deepEqual(r[5],[78.56,89.67,47.2,58.54]);
  assert.deepEqual(r[6],[10.52,10.68,26.03,24.92]);
  assert.deepEqual(r[7],[.2047,-.2174,.172,-.0631]);
  assert.deepEqual(r[8],[57.51,59.34,100,100]);
  assert.deepEqual(r[9],[5.7,5.69,32.45,32.45]);
  assert.deepEqual(r[10],[.5482,.4797]);
});

test('a heart ten removes ATo check-shoves, and conditioning both holdings on the same raises leaves a kicker effect',()=>{
  const child=wet+'-vs-R3p5';
  const r=lesson('low-ace',wet,'AhQh',[wet,child,draw[1]]);
  assert.deepEqual(articleById.get('ring-four-low-ace').lesson.replyStudy,{id:child,combo:'AhQh'});
  assert.deepEqual(r[0],[66.9,36.6,0]);
  assert.deepEqual(r[1],[26.92,28.66,31.31]);
  assert.deepEqual(r[2],[9.55,13.07,13.36]);
  assert.deepEqual(r[3],[53.09,51.39,46.9]);
  assert.deepEqual(r[4],[58.41,54.78,46.59]);
  assert.deepEqual(r[5],[.1913,.1913,.0146]);
  assert.deepEqual(r[6],[.1673,.1673,.1673]);
  assert.deepEqual(r[7],[89.65,67.36,48.52]);
  assert.deepEqual(r[8],[53.57,46.7]);
  assert.deepEqual(r[9],[46.02,45.66,45.89]);
  assert.deepEqual(r[10],[27.81,24.87,18.23]);
  assert.deepEqual(r[11],[.1132,.0241,-.3708]);
});
