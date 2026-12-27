import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {riverData} from './study/river-study.js';
import {equityPath} from './study/equity-lines.js';
import {jointDeal} from './study/deal-mass.js';

const start='c30-LJ-9h7h3d-X-vs-R4p75-vs-R9p75';
const small=start+'-vs-R18p05',jam=start+'-vs-RAI';
function inspect(slug,id,h){
  const entry=articleById.get('lj-reopened-'+slug);
  assert.ok(entry,'Missing 973 lesson '+slug);
  const l=entry.lesson,{controls}=lessonStudy(l);
  assert.deepEqual([controls.spectrum[0],controls.spectrum[5],controls.holding],[id,h,h]);
  for(const k of [start,small,jam])assert.ok(l.nodeIds.includes(k),k);
  const charts=l.sections.map(s=>s.chart),md=articleText(entry);
  for(const c of charts){
    assert.ok(c.rows.every(row=>typeof row[0]==='string'&&Number.isFinite(row[1])),c.label);
    assert.ok(md.includes(c.label),c.label);
    assert.ok(md.includes(c.insight),c.insight);
    if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length,c.label);
  }
  return {l,charts,md,values:charts.map(c=>c.rows.map(r=>r[1]))};
}

test('AA with Ah removes both ace-high folds and calls but protects the overpair when BB completes a flush',()=>{
  const {l,values:s,charts}=inspect('aces',start,'AhAd');
  assert.deepEqual(l.replyStudy,{id:jam,combo:'AhAd'});
  assert.deepEqual(s[0],[100,0,0,0,46.5,53.5]);
  assert.deepEqual(charts[0].colors,['call','raise','jam','call','raise','jam']);
  assert.deepEqual(s[1],[38.049,35.162,22.255,23.278,0,0]);
  assert.deepEqual(s[2],[2.259,0,1.74,0]);
  assert.deepEqual(s[3],[60.71,72.63,91.41,66.06,76.87,91.41]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(g=>g[0].filter(c=>c[1]===1).length),[0,6]);
  assert.deepEqual(games[1][0].find(c=>c[0]==='8h').slice(1,3),[-1,5]);
  assert.deepEqual(s[4],[18.16,13.49,73.22,77.15]);
  assert.deepEqual(s[5],[3.669,2.724,17.908,21.02,21.577,23.744]);
  assert.deepEqual(s[6],[13.44,13.65,72.91,13.49,86.51]);
  assert.deepEqual(s[7],[-.074,.057,.008]);
});

test('AK hearts flats while KQ hearts reraises, with unrelated A-high bluffs denied only on the second line',()=>{
  const {l,values:s}=inspect('hearts',start,'KhQh');
  assert.deepEqual(l.replyStudy,{id:small,combo:'KhQh'});
  assert.deepEqual(s[0],[55.85,53.17,100,0]);
  assert.deepEqual(s[1],[0,31.4,0,68.6]);
  assert.deepEqual(s[2],[45.66,45.66,53.74,46.57]);
  const games=riverData(l.sections[2].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(v=>v.filter(c=>c[1]===1).length)),[[12,12],[15,12]]);
  assert.deepEqual(games.map(row=>row[0].find(c=>c[0]==='Ad')[1]),[-1,-1]);
  assert.deepEqual(s[3],[50.03,51.79,79.19,54.41]);
  assert.deepEqual(s[4],[49.39,20.1,76.26,53.74]);
  assert.deepEqual(s[5],[10.22,8.87,11.827,10.946]);
  assert.deepEqual(s[6],[14.62,16.11,19.96,18.32]);
  assert.deepEqual(s[7],[-.148,.186,-.097,.286]);
});

test('BB can call a shove with second pair yet cannot call the same price with weak top pair',()=>{
  const {l,values:s,charts}=inspect('seven',jam,'7s6h');
  assert.deepEqual(s[0],[44.9,66.4]);
  assert.deepEqual(s[1],[29.51,28.27,32.18]);
  assert.deepEqual(s[2],[4.973,8.079,11.276,11.276]);
  assert.deepEqual(s[3],[13.43,19.09,20,46.26,27.47,23.13,25.35,49.7]);
  assert.deepEqual(s[4],[3,4,0,0,17,9,11,1]);
  const games=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(games[1].map(g=>g.find(c=>c[0]==='3h')[1]),[1,-1,-1,-1]);
  assert.deepEqual(games[1].map(g=>g.find(c=>c[0]==='8h')[1]),[1,1,1,1]);
  assert.deepEqual(s[5],[29.02,31.34,29.18,32.18]);
  assert.deepEqual(s[6],[100,0,0,0,23.2,76.8]);
  assert.deepEqual(charts[6].colors,['fold','call','jam','fold','call','jam']);
  assert.deepEqual(s[7],[-.766,.279,1.609,1.638,2.354,3.399]);
});

test('A9 diamonds can make a backdoor flush and leaves more J9 in LJ’s small reraise, not more KK',()=>{
  const {l,values:s,charts}=inspect('diamond-nine',small,'Ad9d');
  const preset=lessonStudy(l).controls.spectrum;
  assert.ok(equityPath(...preset),'the reply price must follow LJ’s 18.05bb reraise');
  assert.equal(preset[6],small+'-vs-RAI');
  assert.ok(l.nodeIds.includes(preset[6]));
  const reach=jointDeal(small).map(seat=>seat.rows.find(r=>r.combo==='Ad9d')?.reach??0);
  assert.deepEqual(reach.map(x=>+x.toFixed(3)),[0,.996]);
  assert.deepEqual(s[0],[39.9,100,27,73,.1,99.9]);
  assert.deepEqual(charts[0].colors,['raise','raise','call','jam','call','jam']);
  assert.deepEqual(s[1],[39.81,44.93,39.04,43.49]);
  assert.deepEqual(s[2],[20.2,20.2,50,47.73,24.65,23.84,52.27,50]);
  assert.deepEqual(s[3],[5,5,0,0,14,13,9,9]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.flatMap(r=>r.map(g=>g.filter(c=>c[1]===0).length)),[0,0,44,44,0,0,35,35]);
  assert.equal(games[1][0].find(c=>c[0]==='Kd')[1],1);
  assert.deepEqual(s[4],[.257,.064,1.225,1.225,5.983,5.79]);
  assert.deepEqual(s[5],[.261,.452,1.467,1.822]);
  assert.deepEqual(s[6],[37.01,40.17,39.81,44.93]);
  assert.deepEqual(s[7],[6.333,6.336,9.476,9.48]);
});

test('KTo can regret the 18.05bb raise but must still call when BB shoves for just 9.85bb more',()=>{
  const final=small+'-vs-RAI';
  const {l,values:s,charts}=inspect('last-ten',final,'KhTc');
  assert.deepEqual(s[0],[59.7,.1,20.7,19.5]);
  assert.deepEqual(charts[0].colors,['fold','call','raise','jam']);
  assert.deepEqual(s[1],[18.81,12.29,68.9]);
  assert.deepEqual(charts[1].colors,['fold','call','jam']);
  assert.deepEqual(s[2],[16.02,29.55,37.64]);
  assert.deepEqual(s[3],[18.649,1.587,5.292]);
  const bb=jointDeal(final).find(s=>s.pos==='BB').rows;
  const adversaries=l.sections[5].riverStudy.hands[1];
  for(const h of adversaries)assert.ok(bb.some(r=>r.combo===h&&r.reach>0),h);
  assert.deepEqual(s[4],[30.4,20.61,20,18.38]);
  assert.deepEqual(s[5],[20,17,12,0]);
  const {initial,games:[games]}=riverData(l.sections[5].riverStudy);
  assert.equal(initial,'Th');
  assert.deepEqual(['Th','Td'].map(t=>games[2].find(c=>c[0]===t)[1]),[1,-1]);
  assert.deepEqual(games[2].filter(c=>c[1]===0).map(c=>c[0]).sort(),['6c','6d','6s','Jc','Jd','Js']);
  assert.deepEqual(games.map(g=>g.find(c=>c[0]==='Jh')[1]),[1,1,1,-1]);
  assert.deepEqual(s[6],[18.17,8.32,-4.98]);
  assert.deepEqual(s[7].map(x=>+x.toFixed(2)),[-.02,-5.75,-.01]);
});
