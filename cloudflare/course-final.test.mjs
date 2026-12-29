import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chapters,seriesByKey,routeByKey} from './study/catalog.js';
import nodes from './study/data.js';
import {lessons} from './study/course/final/index.js';

const source=chapters.find(c=>c.key==='final-table');
const topics=routeByKey.get('final').topics;
const article=id=>lessons.find(l=>l.id===id);
const ranges=l=>l.sections.flatMap(s=>s.range?[s.range]:[]);
const chartWith=(lesson,name)=>lesson.sections.find(s=>s.chart?.rows.some(([key])=>key===name))?.chart;

test('every final-table source has a single home and its three primers keep their original URLs',()=>{
  const owners=new Map();
  const primers=source.units.map(u=>u.list[0].id);
  assert.deepEqual(lessons.filter(l=>l.id===l.unit).map(l=>l.id),primers);
  for(const l of lessons){
    assert(primers.includes(l.unit),l.id);
    for(const key of [l.id,...l.sources]){
      const ids=key.startsWith('@')?seriesByKey.get(key.slice(1)).list.map(l=>l.id):[key];
      for(const id of ids){
        assert(!owners.has(id),id+' in '+owners.get(id)+' and '+l.id);
        owners.set(id,l.id);
      }
    }
  }
  assert.deepEqual(new Set(owners.keys()),new Set([...source.list,...topics.flatMap(t=>t.list)].map(l=>l.id)));
});

test('the 24bb leader risks 11bb, but HJ and BB have different bubble factors and risk premiums',()=>{
  const l=article('core-final-table');
  const [hero,reply]=ranges(l);
  assert.deepEqual(hero.ids,['f10130-HJ','f17465-HJ']);
  assert.deepEqual(reply.ids.map(id=>nodes[id].actor),['CO','BTN','SB','BB']);
  assert.deepEqual(reply.ids.map(id=>nodes[id].line[0].split('-').filter(a=>a!=='F')),Array(4).fill(['R11']));
  const directions=l.sections.filter(s=>s.chart?.rows[0]?.[0]==='HJ 對 BB');
  assert.deepEqual(directions.map(s=>s.chart.rows.slice(0,2).map(([,x])=>x)),[[1.34,2.13],[7.29,18.01]]);
});

test('BB compares facing the same 15bb shove with matched costs, not facing the minraise',()=>{
  const l=article('core-final-catch');
  const table=ranges(l).find(r=>r.hand==='77'&&r.ids.every(i=>nodes[i].actor==='BB')&&r.ids.length===2);
  assert.deepEqual(table.ids,['t17468-BB-BTN-jam','t17636-BB-BTN-jam']);
  const rows=chartWith(l,'全桌 15bb').rows;
  assert.deepEqual(rows.map(([,x])=>x),[-.30004,.17722]);
});

test('the 5bet decision separates remaining bluff combos, shove EV and call EV',()=>{
  const l=article('core-final-four');
  assert(ranges(l).some(r=>r.ids.includes('t17488-BB-BTN4')&&r.ids.includes('t17488-BB-BTN4-jam')));
  const reply=ranges(l).find(r=>r.ids.includes('after17488-BB-BTN-50-BTN'));
  assert(reply);
  const node=nodes[reply.ids.find(id=>id==='after17488-BB-BTN-50-BTN')];
  assert.equal(node.actor,'BTN');
  assert.deepEqual(node.line[0].split('-').filter(x=>x!=='F'),['R2.1','R11.5','R23','R50']);
  assert.deepEqual(chartWith(l,'先加 11.5bb').rows.map(([,x])=>x),[2.17,2.17,0]);
  assert.deepEqual(chartWith(l,'對 23bb 推').rows.map(([,x])=>x),[.14466,-3.32984]);
});

test('every final-table selection shows comparable settings and an available hand in each range',()=>{
  for(const l of lessons){
    const figures=ranges(l);
    assert(figures.length>=2,l.id);
    for(const {ids,labels,hand,after} of figures){
      assert.deepEqual([ids.length,new Set(labels).size],[labels.length,ids.length],l.id);
      assert(ids.length>0&&ids.length<=8,l.id);
      for(const id of ids){
        const n=nodes[id];
        assert(n?.street==='preflop'&&n.hands?.[hand]?.reach>0,l.id+': '+id+' '+hand);
      }
      const section=l.sections.find(s=>s.range?.ids===ids);
      assert(section.paragraphs[after],l.id);
    }
  }
});

test('every chart can be calculated offline and the chosen example reaches its initial decision',()=>{
  for(const l of lessons){
    const old=source.list.find(a=>a.id===l.id)??topics.flatMap(t=>t.list).find(a=>a.id===l.id);
    const first=nodes[(l.nodeIds??old.nodeIds)[0]];
    assert(first?.hands?.[l.focus??old.focus]?.reach>0,l.id);
    for(const s of l.sections){
      const graph=s.comparison??s.chart;
      if(!graph)continue;
      assert(graph.rows.length>0&&s.paragraphs[graph.after??0],l.id);
      for(const [name,v] of graph.rows){
        const values=s.comparison?v:[v];
        assert(values.length===(s.comparison?s.comparison.columns.length-1:1),l.id+' '+name);
        assert(values.every(Number.isFinite),l.id+' '+name);
      }
    }
  }
});

test('30bb opener replies follow BB, with a 7bb 3bet and a shove for each of the four early positions',()=>{
  const figures=ranges(article('core-final-depth-position'));
  const replies=figures.filter(r=>r.ids.every(k=>k.startsWith('course-ift-BB-')));
  assert.equal(replies.length,2);
  for(const [index,range] of replies.entries()){
    const expected=index===0?'R7':'R30';
    assert.deepEqual(range.ids.map(id=>nodes[id].actor),['UTG','UTG+1','LJ','HJ']);
    for(const id of range.ids){
      const node=nodes[id];
      assert.deepEqual(node.line[0].split('-').filter(code=>code!=='F'),['R2',expected]);
      assert.deepEqual(node.stacks,Array(8).fill(30));
    }
  }
});

test('the 7bb BB has no claim to the 12bb side pot, the deeper BB can collect six after losing the main',()=>{
  const l=article('ft-side-jack');
  assert.deepEqual(l.sections[0].chart.rows.map(([,v])=>v),[17,35,22,40,12,6]);
  const example=l.sections.find(s=>s.potStudy);
  assert.deepEqual(example.potStudy.calls,['BB','CO']);
  assert.deepEqual(example.chart.rows.map(([,v])=>v),[40,0,6,0,46,0,0,0,46]);
});

test('a covering big blind can 3bet to 5bb or put SB all in for 14bb, but cannot reopen over the shove',()=>{
  const first=article('ft-raise-sixes').sections.find(s=>s.comparison).comparison.rows;
  assert.deepEqual(first.map(([,v])=>v.map(f=>Math.round(f*100))),[
    [0,100,0,0],[3,14,83,0],[0,0,100,0],[100,0,0,0],[0,100,0,0]
  ]);
});

test('KQs compares the four small-blind actions before BB on one final table',()=>{
  const r=ranges(article('core-final-squeeze')).find(x=>x.hand==='KQs'&&x.ids.length===4);
  const nodesForBB=r.ids.map(id=>nodes[id]);
  assert.deepEqual(nodesForBB.map(n=>n.line[0].split('-').slice(-2)),[['R2','F'],['R2','C'],['R2','R7'],['R2','R34']]);
  assert(nodesForBB.every(n=>n.actor==='BB'&&n.stacks.join(',')==='22,26,28,38,24,32,36,34'));
});

test('PKO responses distinguish a 10bb 3bet from a 34bb shove even with identical aggregate frequencies',()=>{
  const r=ranges(article('ft-prize-queen-two')).find(x=>x.ids.includes('k17138-BB-SB'));
  assert(r.ids.includes('t17657-BB-SB'));
  const node=nodes[r.ids.find(id=>id==='k17138-BB-SB')];
  assert.deepEqual(node.actions.slice(-2).map(a=>[a.code,Math.round(a.freq*10000)]),[['R10',821],['R34',821]]);
});

test('HJ 15bb: a BB call for the last 14bb must not also count as another shove',()=>{
  const l=article('core-final-depth-ten');
  const rows=l.sections.at(-1).comparison.rows;
  const ids=['ft-18776-HJ-BB-R2','ft-18776-HJ-BB-R10','ft-18776-HJ-BB-R15'];
  for(const [i,id] of ids.entries()){
    const [,v]=rows[i];
    const freq=code=>nodes[id].actions.find(a=>a.code===code)?.freq??0;
    assert.equal(v[1],freq('C'));
    assert.equal(v.at(-1),freq('R15'));
    assert(Math.abs(v.reduce((a,b)=>a+b)-1)<.0001,id);
  }
});

test('KJs sees both decisions against the same 24bb HJ before and after the open size changes',()=>{
  const tables=ranges(article('core-final-table')).filter(r=>r.hand==='KJs');
  const seatOrder=['CO','BTN','SB','BB'];
  for(const code of ['R2','R11']){
    const ids=tables.flatMap(r=>r.ids).filter(id=>nodes[id].line[0].split('-')[3]===code);
    assert.deepEqual(ids.map(id=>nodes[id].actor),seatOrder);
    assert(ids.every(id=>nodes[id].stacks.join(',')==='8,7,9,24,5,6,10,11'));
  }
});

test('PKO short stacks distinguish BTN calling a BB shove from BB calling CO for a bounty',()=>{
  for(const [id,node,actor,sequence] of [
    ['prize-open-two-threes','k17128-BTN-BB3-jam','BTN',['R2','R15']],
    ['prize-open-almost','course-f17570-CO-R14-BB','BB',['R14']],
    ['prize-open-almost','course-f17578-BTN-R2-BB','BB',['R2']]
  ]){
    assert(ranges(article(id)).some(r=>r.ids.includes(node)),id+' '+node);
    assert.equal(nodes[node].actor,actor);
    assert.deepEqual(nodes[node].line[0].split('-').filter(x=>x!=='F'),sequence);
  }
});

test('13bb CO examples separate BB response to a short raise and to a 16bb shove',()=>{
  const r=ranges(article('ft-side-jack'));
  for(const size of [2,12]){
    const pair=r.find(row=>row.ids.includes('ft-17312-CO-SB-R'+size));
    assert(pair);
    assert.deepEqual(pair.ids.map(id=>nodes[id].actor),Array(pair.ids.length).fill('SB'));
    assert(pair.ids.includes('ft-17469-CO-SB-R'+size));
  }
  const button=ranges(article('ft-four-return')).find(x=>x.hand==='A8s');
  assert(button);
  assert.deepEqual(button.ids.map(id=>nodes[id].line[0].split('-').slice(5)),[['R2'],['R2','F']]);
  assert.deepEqual(button.ids.map(id=>nodes[id].actor),['SB','BB']);
});

test('after raising a limp to 7bb, BB can still raise over 17.5bb but can only call the shove',()=>{
  const range=ranges(article('ft-limp-tens')).find(r=>r.ids.includes('bift-C-R7-R17.5'));
  assert(range);
  assert.deepEqual(range.ids.map(id=>nodes[id].line[0].split('-').slice(-3)),[['C','R7','R17.5'],['C','R7','R30']]);
  assert.deepEqual(range.ids.map(id=>nodes[id].actions.map(a=>a.code)),[['F','C','R30'],['F','C']]);
});

test('the SB shove risks 34bb against BB and only 24bb against CO after BB folds',()=>{
  const r=ranges(article('third-final-near-prize')).find(x=>x.ids.includes('cold-17138-CO-jam-back'));
  assert(r);
  for(const game of ['17138','17657']){
    const pair=r.ids.filter(id=>id.startsWith('cold-'+game+'-CO-')).map(id=>nodes[id]);
    assert.deepEqual(pair.map(n=>n.actor),['BB','CO']);
    assert.deepEqual(pair.map(n=>n.line[0].split('-').slice(4)),[['R2','F','R34'],['R2','F','R34','F']]);
    assert.deepEqual(pair.map(n=>n.stacks[n.actor==='BB'?7:4]),[34,24]);
  }
});
