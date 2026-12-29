import assert from 'node:assert/strict';
import test from 'node:test';
import {solutionsText} from './study/solutions.js';
import {catalogueModule} from './browser-programs.mjs';
import {solutionLinks} from './study/solution-links.js';
import nodes from './study/data.js';
import trees from './study/solutions.json' with {type:'json'};

const doc=path=>solutionsText(('solutions'+(path?'/'+path:'')).split('/'));
const links=text=>[...text.matchAll(/\/study\/solutions\/[^)]+?\/\d+\/(\d+)\.md\)/g)].map(m=>Number(m[1]));
const decisions=text=>[...text.matchAll(/\/study\/spot\/([\w+.\-]+)\.md/g)].map(m=>m[1]);

test('目錄壓縮後保留每桌的壓力表、座位、完整行動與原始決策順序',async()=>{
  const links=solutionLinks();
  const source=catalogueModule(links);
  const browser=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const actual=browser.solutionLinks();
  assert.deepEqual(Object.keys(actual),Object.keys(links));
  for(const id of Object.keys(links))assert.deepEqual(actual[id],links[id],id);
});

test('the visible catalogue stays pageable, with no omitted or duplicated table',()=>{
  const seen=new Set();
  let page=0;
  const first=doc('');
  const count=trees.flatMap(t=>t.solutions).length;
  assert.ok(first.includes(count.toLocaleString('en-US')));
  for(const mode of ['Chip EV','ICM','PKO'])assert.ok(first.includes(mode),mode);
  for(;page<count;++page){
    const text=doc('all/all/all/all/all/all/'+(page+1));
    if(!text)break;
    const ids=links(text);
    assert.ok(ids.length&&ids.length<=12);
    for(const id of ids)assert.ok(!seen.has(id)&&seen.add(id),id);
  }
  assert.deepEqual(seen,new Set(trees.flatMap(t=>t.solutions.map(s=>s.id))));
});

test('20bb Single, blind play in the regular Multi tree and no-limp Multi never borrow each other’s hands',()=>{
  const blind=doc('chipev/all/all/equal-20/standard/decisions/1/4/c20-SB');
  const open=doc('chipev/all/all/equal-20/no-limp/decisions/1/257/c20-UTG');
  assert.ok(decisions(blind).includes('c20-SB'));
  assert.ok(decisions(blind).every(id=>['SB','BB'].includes(nodes[id].actor)));
  assert.ok(decisions(open).includes('c20-UTG'));
  assert.ok(!decisions(open).includes('c20-SB'));
  assert.match(blind,/非盲位/);
  const twenty=doc('chipev/all/all/equal-20/single/all/1/7927');
  assert.ok(decisions(twenty).every(id=>nodes[id].gametype==='MTTGeneral_8m'&&nodes[id].stacks.every(v=>v===20)));
  const single=doc('chipev/all/all/equal-1/single/missing/1/7963');
  assert.match(single,/僅列配置/);
  assert.deepEqual(decisions(single),[]);
  assert.equal(doc('chipev/all/all/equal/no-limp/decisions/1/257/c20-SB'),null);
});

test('the same eight stacks and stage give PKO and ICM different strategy and pressure links',()=>{
  const pko=doc('pko/1000/152/far/single/decisions/1/11969/k11969-BB-BTN-jam');
  const icm=doc('icm/1000/152/far/single/decisions/1/11601/t11601-BB-BTN-jam');
  assert.match(pko,/BTN 全下有效籌碼 15bb/);
  assert.ok(decisions(pko).includes('k11969-BB-BTN-jam'));
  assert.doesNotMatch(pko,/\/pressure\/|\/spot\/t11601/);
  assert.match(icm,/\/pressure\/t11601\/5\/7\.md/);
  assert.ok(decisions(icm).includes('t11601-BB-BTN-jam'));
  assert.ok(decisions(icm).every(k=>nodes[k].gametype===nodes['t11601-BB-BTN-jam'].gametype));
});

test('pressure and strategy links stay limited to that exact table, including same-stack cross-field openings',()=>{
  const ft=doc('icm/200/8/equal-15/single/pressure/1/18776');
  assert.match(ft,/\/pressure\/t18776\/5\/7\.md/);
  assert.ok(decisions(ft).includes('ft-18776-BTN'));
  assert.ok(decisions(ft).every(k=>nodes[k].gametype==='MTTGeneral_ICM8m200PTFT'&&nodes[k].stacks.every(n=>n===15)));
  const final=doc('icm/200/8/big/single/pressure/1/18703');
  assert.match(final,/\/pressure\/t18703\/5\/7\.md/);
  const names=doc('icm/200/8/big/single/pressure/1').match(/^### \[[^\]]+\]/gm);
  assert.equal(new Set(names).size,names.length,'different positions for the same stacks need distinct previews');
  assert.match(final,/UTG 12bb.*BB 14bb/);
  const early=doc('icm/1000/152/big/single/decisions/1/11600');
  assert.ok(decisions(early).includes('ai20-UTG'));
  assert.match(early,/\/pressure\/t11600\/5\/7\.md/);
  assert.doesNotMatch(early,/\/pressure\/t11618\//);
  const swapped=doc('icm/1000/152/big/single/pressure/1/11618');
  assert.match(swapped,/\/pressure\/t11618\/5\/7\.md/);
  assert.doesNotMatch(swapped,/\/pressure\/t11600\//);
  const unpaired=doc('icm/1000/152/big/single/missing/1/11545');
  assert.match(unpaired,/僅列配置/);
  assert.doesNotMatch(unpaired,/\/pressure\//);
});

test('the stage filter distinguishes 180 of 200 players from 180 of 1000, even on a named final',()=>{
  const all=doc('pko/200/180/all/single/all/1');
  assert.match(all,/180 人.*90%/);
  assert.doesNotMatch(all,/泡沫/);
  assert.match(doc('pko/1000/180/all/single/all/1'),/泡沫/);
  assert.match(doc('pko/events/8/all/single/all/1'),/SCOOP/);
});

test('a deep link cannot silently change table, tree, page, or action',()=>{
  for(const path of [
    'icm','all/all/all/all/all/all/0','chipev/200/all/all/all/all/1','pko/1000/152/far/multi/all/1',
    'icm/1000/152/far/single/decisions/1/11969','chipev/all/all/equal/standard/decisions/1/4/c20-UTG',
    'icm/200/8/big/single/pressure/999999','pko/1000/152/far/single/decisions/1/11969/t11601-UTG',
    'pko/1000/152/far/single/decisions/1/11969/k11969-BTN/extra','__proto__/all/all/all/all/all/1'
  ])assert.equal(doc(path),null,path);
});
