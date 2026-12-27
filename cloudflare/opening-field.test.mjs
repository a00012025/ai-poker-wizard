import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {boardText,events,seatOrder} from './study/notation.js';
import {handClass} from './study/hand-classes.js';
import {articleText} from './study/documents.js';
import {fieldOpeningTopics} from './study/content/final/opening-field-topics.js';

const lessons=fieldOpeningTopics.flatMap(t=>t.list);
const read=key=>{
  const l=lessons.find(l=>l.id==='opening-field-'+key);
  assert.ok(l,key);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
};

// The original list counts each FT and seat independently. Stack layouts
// recur in both field sizes, so using only a stack vector loses decisions.
const original={
  't17657':'LJ',
  't1053':'UTG UTG+1 HJ SB',
  't1560':'UTG+1 LJ HJ SB',
  't17488':'UTG UTG+1 LJ HJ CO',
  't17458':'UTG UTG+1 LJ HJ CO',
  't17190':'UTG+1 CO',
  't1219':'UTG UTG+1 LJ HJ CO SB',
  't1377':'UTG UTG+1 HJ SB',
  't17574':'UTG+1',
  't17257':'UTG UTG+1 LJ HJ SB',
  't1382':'UTG UTG+1 LJ HJ CO SB',
  'f17310':'UTG UTG+1 SB',
  'f17467':'SB',
  'f17465':'CO BTN',
  'f17464':'BTN',
  'f17312':'UTG+1 HJ SB',
  'f17259':'UTG LJ HJ CO BTN',
  'f17258':'UTG LJ HJ BTN',
  'f17249':'LJ HJ CO BTN SB',
  'f17470':'UTG UTG+1 HJ',
  'f17469':'UTG UTG+1 LJ HJ BTN',
  'f17531':'UTG+1 HJ',
  'f17530':'UTG UTG+1 HJ',
  'f17238':'UTG UTG+1 HJ CO',
  'f17529':'UTG UTG+1 CO SB',
  'f17250':'UTG+1 LJ HJ',
  'f17605':'UTG UTG+1 LJ HJ BTN SB',
  'f17609':'UTG UTG+1 LJ HJ CO BTN',
  'f17616':'UTG UTG+1 LJ HJ CO BTN',
  'f17615':'UTG UTG+1 LJ HJ CO SB',
  'f17580':'UTG UTG+1 LJ HJ',
  'f17638':'UTG UTG+1 LJ HJ',
  'f17684':'UTG UTG+1 LJ HJ SB',
  'f17392':'UTG UTG+1 LJ HJ CO SB',
  'f17391':'UTG UTG+1 LJ HJ',
  'f17187':'UTG+1 LJ HJ CO BTN',
  'f17411':'UTG LJ HJ BTN',
  'f17414':'UTG UTG+1 HJ CO BTN SB',
  'f17214':'UTG+1 LJ HJ',
  'f17213':'UTG+1 LJ HJ SB',
  'f17532':'UTG UTG+1 LJ HJ BTN',
  'f17528':'UTG+1 LJ HJ BTN',
  'f17463':'UTG UTG+1 LJ HJ CO BTN',
  'f17188':'UTG UTG+1 LJ HJ BTN',
  'f17166':'UTG UTG+1 LJ HJ CO BTN',
  'f17550':'UTG UTG+1 LJ HJ BTN',
  'f17521':'UTG UTG+1 LJ HJ CO BTN',
  'f17576':'UTG UTG+1 LJ HJ BTN',
  'ft-19254':'UTG UTG+1 LJ HJ',
  'ft-18776':'UTG',
  'ft-1334':'UTG UTG+1 LJ HJ CO SB',
  'ft-20250':'UTG UTG+1 LJ HJ CO',
  'ft-19952':'UTG UTG+1 LJ HJ CO',
  'ft-19686':'UTG UTG+1 LJ HJ CO',
  'ft-19420':'UTG+1 CO',
  'ft-19083':'UTG+1',
  'ft-18914':'UTG UTG+1 LJ HJ BTN',
};
test('236 FT openers appear in comparisons with their own payout structure and no hidden callers',()=>{
  const expected=Object.entries(original).flatMap(([k,list])=>list.split(' ').map(s=>k+'-'+s));
  assert.equal(expected.length,236);
  const used=new Set(),stacks=new Set();
  for(const chapter of fieldOpeningTopics)for(const l of chapter.list){
    const md=articleText({lesson:l,chapter,related:[]});
    const first=nodes[l.nodeIds[0]];
    assert.ok(l.intro.includes(boardText(l.holding))&&handClass(l.holding)===l.focus,l.id);
    const {id,hero,villain}=l.rotation,table=tables.find(t=>t.id===id);
    assert.equal(first.actor,seatOrder[hero]);
    assert.ok(villain>hero&&Number.isFinite(table.rp[hero*8+villain]));
    assert.deepEqual(table.stacks,first.stacks);
    assert.equal(first.gametype,'MTTGeneral_ICM8m'+table.field+'PTFT');
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.ok(n.hands[l.focus]?.reach>0&&md.includes('/spot/'+id),l.id+' '+id);
      assert.ok(events(n).every(a=>a.code==='F'));
      if(n.mode==='ChipEV'){
        assert.ok(l.nodeIds.some(i=>nodes[i].mode==='ICM'&&nodes[i].actor===n.actor&&String(nodes[i].stacks)===String(n.stacks)),id);
      }else{
        assert.equal(n.mode,'ICM');
        assert.equal(n.stage,'FT');
        assert.ok(expected.includes(id),id);
        assert.equal(Object.keys(n.hands).length,169,id);
        used.add(id);
        stacks.add(String(n.stacks));
      }
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(paragraphs.length>=2&&chart.after<paragraphs.length&&md.includes(chart.label)&&md.includes(chart.insight),l.id);
      for(const [k,v] of chart.rows)assert.ok(Number.isFinite(v)&&md.includes('- '+k+'　'+Number(v.toFixed(5))+(chart.unit===' 個百分點'?'%':chart.unit)),l.id+' '+k);
    }
  }
  assert.deepEqual(expected.filter(i=>!used.has(i)),[]);
  assert.equal(stacks.size,52);
});
test('UTG+1 switches between A5o and T9s despite similar total entry rates',()=>{
  const [a,t,c,val,q,p]=read('five-or-nine');
  assert.deepEqual(a,[73.33,83.23,75.74,91.69,54.24,13.24,26.35]);
  assert.deepEqual(t,[0,0,0,0,74.57,99.76,99.9]);
  assert.deepEqual(c,[0,100,0,100,0,100,0,100]);
  assert.deepEqual(val,[-.01946,-.02118,-.00272,-.00354,-.00005,.00281,.00225]);
  assert.equal(q.at(-1),4.89);
  assert.equal(p.at(-1),99.72);
});

test('equal stacks leave different seats to act behind the opener',()=>{
  const u=read('fives'),e=read('next-seat'),c=read('wheel'),m=read('king-four');
  assert.deepEqual(u[0],[0,0,0,0,0,0,0,12.47,49.08,100]);
  assert.deepEqual(e[1],[0,99.96,17.27,99.99,55.66,99.98,17.74,99.98,51.19,99.96]);
  assert.deepEqual(c[1],[1.44,1.69,15.98,22.42,2.41,83.88,98.59]);
  assert.deepEqual(m[0],[6.37,97.35,14.78,100,18.51,99.99,.03,99.74,0,100]);
});


test('UTG distinguishes the jam portion from opening when the stacks differ',()=>{
  const [a,b,c]=read('eights');
  assert.deepEqual(a,[15.74,4.6,2.23,.25,1.18]);
  assert.deepEqual(b,[100,100,10.44,100,0]);
  assert.deepEqual(c,[100,36.63,10.44,0,0]);
  assert.deepEqual(read('three-seventeens')[0],[0,20.68,0,99.96,13.68,0,100,14.75]);
  const x=read('off-ten'),y=read('four-behind');
  assert.deepEqual(x[0],[34.52,11.49,0,2.22,100,100,100,100,100,100]);
  assert.deepEqual(y[0],[0,0,0,100,51.23,0,100,96.7]);
  assert.deepEqual(y[2],[13.58,12.77,5.09,1.09,5.14,13.87,7.06,3.46]);
});

test('UTG+1 keeps a 7bb raise from an 8bb stack separate from a shove and reads both sides of the comparison',()=>{
  const v=read('leave-one');
  assert.deepEqual(v[0],[100,100,100,0,0,0,19.37,14.84,0,0]);
  assert.deepEqual(v[1],[71.01,98.7,100,0,0,0,0,0,0,0]);
  assert.deepEqual(read('four-moves')[0].slice(0,2),[23.8,100]);
  assert.deepEqual(read('three-queens')[1],[20.37,10.36,7.95,0,32.24,77.55,39.41,18.22,93.72]);
  assert.deepEqual(read('jack-or-king')[0],[19.17,2.78,85.66,42.55,0,100]);
});

test('LJ comparisons isolate a swapped CO stack and keep near ties distinct from a strict fold',()=>{
  assert.deepEqual(read('queen-nine')[0],[100,0,0,0,99.97,.25]);
  assert.deepEqual(read('ace-or-seven')[0],[83.87,0,17.32,100,0,0,0,86.57]);
  const a=read('cutoff-hundred'),b=read('low-fours');
  assert.deepEqual(a[0].slice(-2),[2.05,76.17]);
  assert.deepEqual(a[2].slice(-2),[5.19,10.03]);
  assert.deepEqual(b[0],[0,94.36,0,0,5.29,0,42.97,100]);
  assert.deepEqual(b[1].slice(1,3),[.00032,-.00439]);
});

test('HJ separates jam from opening and checks payer-side rather than hero-side RP',()=>{
  assert.deepEqual(read('last-pair')[0],[100,100,11.81,5.15]);
  assert.deepEqual(read('small-wheel')[0],[62.96,0,0,90.71,100,6.5,89.32,.01]);
  assert.deepEqual(read('different-six')[1],[0,0,100,34.54,100,100,0,0,0,0]);
  assert.deepEqual(read('borrow-eight')[0],[0,0,0,0,.01,92.48,100,100]);
  assert.deepEqual(read('reach-two')[2],[12.61,14.48,14.67,19.66,13.51,14.61,7.97,8.9]);
});

test('CO and button examples distinguish entering from risking the effective stack',()=>{
  assert.deepEqual(read('deuces')[0],[100,0,39.49,0,100,0,0]);
  assert.deepEqual(read('jack-seven')[1],[0,0,0,45.14,0,0,65.3,98.34,100,100]);
  assert.deepEqual(read('swap-five')[0],[100,0,13.17,0,0,0]);
  assert.deepEqual(read('two-short')[0],[0,100,.02,0,0,0,0,100,45.19]);
  assert.deepEqual(read('blind-switch')[0],[0,0,0,.3,89.83,100]);
});

test('blind charts count limps separately, including the 80bb seat swaps and 88bb effective cap',()=>{
  assert.deepEqual(read('ten-three')[0],[100,100,0,0,100]);
  assert.deepEqual(read('ten-six')[1],[0,0,0,64.76,41.29,63.81]);
  const s=read('ten-four');
  assert.deepEqual(s[1],[0,4.01,0,0,97.87,98.1,5]);
  assert.deepEqual(s[2],[0,.57,0,0,2.13,1.89,95]);
  for(let [i,color] of [[1,'call'],[2,'raise']]){
    const l=lessons.find(l=>l.id==='opening-field-ten-four');
    assert.equal(l.sections[i].chart.colors,color);
  }
});

test('RP rows identify the player at risk and their opponent, even when the big blind is not in the duel',()=>{
  for(const [key,part,from,to] of [
    ['off-ten',2,'BB','UTG'],['off-ten',3,'UTG','BB'],['four-behind',4,'UTG','LJ'],
    ['jack-or-king',4,'UTG+1','LJ'],['cutoff-hundred',3,'CO','LJ'],['blind-switch',2,'BTN','SB'],
    ['ten-four',4,'SB','BB'],
  ]){
    const l=lessons.find(l=>l.id==='opening-field-'+key);
    const rows=l.sections[part-1].chart.rows;
    const ids=l.nodeIds.filter(id=>nodes[id].mode==='ICM');
    assert.equal(new Set(rows.map(([label])=>label)).size,ids.length,key);
    const a=seatOrder.indexOf(from),b=seatOrder.indexOf(to);
    ids.forEach((id,j)=>{
      const [label,value]=rows[j],stacks=nodes[id].stacks;
      const pair=Array.from(label.matchAll(/(UTG\+1|UTG|LJ|HJ|CO|BTN|SB|BB)\s*(\d+(?:\.\d+)?)/g),m=>[m[1],+m[2]]);
      assert.deepEqual(pair.slice(0,2),[[from,stacks[a]],[to,stacks[b]]],key+' '+id+' '+label);
      const table=tables.find(t=>t.id==='t'+id.match(/\d+/)[0]);
      assert.equal(value,+(100*table.rp[a*8+b]).toFixed(2),key+' '+id);
    });
  }
});
