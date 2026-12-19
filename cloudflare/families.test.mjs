import test from 'node:test';
import assert from 'node:assert/strict';
import data from './study/flops-data.json' with {type:'json'};
import {familyLessons} from './study/families.js';

test('every flop belongs to a taught family and the comparison supports each answer',()=>{
  const g=data['30-BTN-ip'].groups;
  assert.equal(new Set(familyLessons.map(l=>l.family)).size,13);
  assert.equal(familyLessons.reduce((s,l)=>s+g[l.family].n,0),1755);
  assert.equal(familyLessons.reduce((s,l)=>s+g[l.family].count,0),22100);
  for(const lesson of familyLessons){
    const [a,b]=lesson.sections[0].chart.rows.map(row=>row[1]);
    assert.ok([g[lesson.family].bet,g[lesson.family].small].includes(a));
    assert.equal(lesson.answer,Math.abs(a-b)<1 ? 2 : +(a<b),lesson.family);
    assert.ok(lesson.rule && lesson.transfer && lesson.resolution && lesson.sections.length>=2);
  }
});

test("each family opens a live hand from its own BTN vs BB equity sample",async()=>{
  const {default:equity}=await import("./study/equity.json",{with:{type:"json"}});
  const {handClass}=await import("./study/spectrum.js");
  for(const l of familyLessons){
    const n=equity[l.spectrum];
    assert.equal(n?.family,l.family);
    assert.equal(n.board.length,6);
    assert.ok(n.players.BTN.rows.some(([combo])=>handClass(combo)===l.focus),l.id);
  }
});

test("all 22,100 deals land in the same families as the weighted report",async()=>{
  const {classify,deck}=await import('./study/board.js');
  const counts={};
  for(let i=0;i<52;i++)for(let j=i+1;j<52;j++)for(let k=j+1;k<52;k++){
    const f=classify([deck[k],deck[i],deck[j]]);
    counts[f]=(counts[f]||0)+1;
  }
  for(const l of familyLessons)assert.equal(counts[l.family],data["30-BTN-ip"].groups[l.family].count);
  assert.equal(classify(["As","2h","3s"]),"run");
  assert.equal(classify(["As","2s","3s"]),"mono");
  assert.equal(classify(["As","As","3s"]),undefined);
});
