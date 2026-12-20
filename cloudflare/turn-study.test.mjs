import test from 'node:test';
import assert from 'node:assert/strict';
import {turnRoots,turnCompare} from './study/turn-compare.js';
import {turnPath,turnView,turnIds} from './study/turn-study.js';
import {turnExplorer} from './study/turn-explorer.js';
import {turnShapeHTML,turnShapeText} from './study/turn-shape-reading.js';
import {studyText} from './study/documents.js';
import {listing} from './study/directory.js';
import {tools,toolIndex} from './study/navigation.js';
import {toolAssets,toolGroup} from './study/tool-assets.js';

const defaults='turns/c30-BTN-Ks7s2s-X-X-9c/oop/line/all';
const parts=path=>path.split('/');
const study=path=>studyText('/study/'+path);
function html(path){
  const el={querySelector:()=>null};
  turnExplorer(el,parts(path));
  return el.innerHTML;
}

test('the reader and Markdown use the same ordered pair as the range insight, including the selected price',()=>{
  const xx='c30-BTN-Ks7s2s-X-X-9c',call='c30-BTN-Ks7s2s-XB-C-9c',small='c30-BTN-Ks7s2s-X-vs-R1p15-C-9c';
  for(const [path,a,b] of [
    [defaults,xx,call],
    [defaults.replace('line','card'),xx,'c30-BTN-Ks7s2s-X-X-7c'],
    [defaults.replace('oop','ip'),call+'-X',xx+'-X'],
    [defaults.replace(xx,small),xx,small],
    ['turns/c30-BTN-Ad6s2h9c/oop/card/all','c30-BTN-Ad6s2h9c','c30-BTN-Ad6s2h6c'],
  ]){
    const shape=turnShapeHTML(a,b),text=turnShapeText(a,b);
    assert.ok(shape&&text,path);
    const page=html(path),doc=study(path);
    assert.ok(page.indexOf(shape)>page.indexOf('class="turn-insight"'),path);
    assert.ok(page.indexOf(shape)<page.indexOf('class="turn-detail"'),path);
    assert.ok(doc.includes(text),path);
    assert.ok(doc.indexOf(text)<doc.indexOf('| SPR |'),path);
  }
});

test('a single hand, missing action or single route does not substitute a range comparison',()=>{
  for(const path of [defaults.replace('all','TT'),defaults.replace('all','A5s/Ac5c'),
    'turns/hj-Ad6s2h-X-X-9c/oop/card/all',
    'turns/c30-BTN-Ad6s2h-X-X-9c/ip/card/all']){
    assert.ok(!html(path).includes('class="turn-shapes"'),path);
    assert.ok(!study(path).includes('| 平均勝率 |'),path);
  }
});
test('a cold turn comparison is complete without hand slices, solutions or the preflop tree',()=>{
  assert.ok(tools.find(([name])=>name==='turns'));
  assert.equal(toolGroup('turns'),'turns');
  assert.deepEqual(toolAssets('turns'),['meta-boards']);
  assert.equal(turnPath(turnView()),defaults);
  assert.deepEqual(turnIds(['turns']),[]);
  const doc=study('turns');
  assert.equal(doc,study(defaults));
  assert.match(doc,/44\.2%.*23\.7%/);
  assert.match(doc,/51\.0%.*2\.9%/);
  assert.match(doc,/權益.*高.*下注.*少/);
  assert.match(doc,/9\.5bb/);
  assert.match(doc,/K♠️7♠️2♠️/);
  assert.match(doc,/9☘️/);
  assert.doesNotMatch(doc.replace(/\]\(.*?\)/g,']'),/NaN|undefined|R1\.9|RAI|F-F-|X-X/);
});

test('changing the turn holds even the size of the previous bet fixed',()=>{
  const path='turns/c30-BTN-7d6c5c9c/ip/card/88/8s8c';
  const view=turnView(parts(path));
  assert.equal(turnPath(view),path);
  assert.deepEqual(turnIds(parts(path)),['9c','Kd','2h'].map(c=>'c30-BTN-7d6c5c'+c+'-X'));
  const doc=study(path);
  assert.match(doc,/8♠️8☘️/);
  assert.match(doc,/0\.002/);
  assert.match(doc,/明細/);
  assert.match(doc,/K🔷/);
  assert.match(doc,/2❤️/);
  assert.match(doc,/BTN/);
  assert.doesNotMatch(doc,/NaN|undefined/);
  assert.deepEqual(turnIds(parts(path.replace('/card/','/line/'))),
    ['xx-9c-X','c30-BTN-7d6c5c9c-X','c30-BTN-7d6c5c-vs-R1p9-C-9c-X','xr-9c-X']);
});

test('missing IP and missing card stay empty and never borrow other prices',()=>{
  const path='turns/c30-BTN-Ad6s2h-X-X-9c/ip/card/all';
  const v=turnView(parts(path));
  assert.equal(v.current.id,null);
  assert.equal(v.current.status,'missing');
  assert.equal(v.current.pot,5.7);
  // All four checked-through turns have an OOP solution, even though
  // no BTN combination qualifies. At 1.9bb the last two cards have
  // neither decision. A paid 3.15bb branch cannot fill either gap.
  const list=r=>r.rows.map(x=>[x.turn,x.status,x.pot]);
  const cards=['9c','6c','Kd','4h'];
  assert.deepEqual(list(v),cards.map(c=>[c,'missing',5.7]));
  const small=turnView(parts('turns/c30-BTN-Ad6s2h9c/ip/card/all'));
  assert.deepEqual(list(small),cards.map((c,i)=>i<2?[c,'ready',9.5]:[c,'conditional',null]));
  const large=turnView(parts('turns/c30-BTN-Ad6s2h-X-vs-R3p15-C-9c/ip/card/all'));
  assert.deepEqual(list(large),cards.map(c=>[c,'ready',12]));
  const doc=study(path);
  assert.match(doc,/未收錄|沒有收錄|未取得/);
  assert.doesNotMatch(doc,/NaN|undefined/);
});

test('the directory exposes both seats of every actual turn with the correct priced history',()=>{
  const directory=listing('turns');
  const links=new Set([...directory.matchAll(/\(https:\/\/ai-poker-wizard\.app\/study\/(turns\/[^)]+)\.md\)/g)].map(m=>m[1]));
  const actual=new Set();
  for(const id of turnRoots())for(const role of ['oop','ip']){
    const expected=turnCompare(id,role).current.id;
    if(!expected)continue;
    const path=['turns',id,role,'line','all'].join('/');
    actual.add(path);
    const view=turnView(parts(path));
    assert.equal(view.current.id,expected);
    assert.equal(turnPath(view),path);
  }
  assert.deepEqual(links,actual);
});

test('a shared turn route cannot silently select an unrelated decision or suit',()=>{
  for(const path of [defaults+'//',defaults+'/8s8c',defaults.replace('oop','other'),
    defaults.replace('9c/','9c-X/'),defaults.replace('line','river'),defaults.replace('all','98s/9c8d'),
    defaults.replace('all','88/9s9d'),defaults.replace('all','88/8s8s'),defaults.replace('all','__proto__'),
    defaults.replace('all','<script>'),'turns/xx-9c','turns/toString/ip/line/all']){
    assert.equal(turnView(parts(path)),null,path);
    assert.equal(study(path),null,path);
  }
});

test('the tool directory keeps bounties with tournament pressure as postflop tools are added',()=>{
  const groups=toolIndex().split('<section>').slice(1).map(section=>
    Array.from(section.matchAll(/href="#([^"]+)"/g),m=>m[1]));
  const groupOf=key=>groups.find(g=>g.includes(key));
  assert.ok(groupOf('icm').includes('bounty'));
  assert.ok(groupOf('icm').includes('approach'));
  assert.ok(groupOf('turns').includes('families'));
  assert.notEqual(groupOf('bounty'),groupOf('turns'));
  assert.deepEqual(groups.flat(),tools.map(([id])=>id));
});

test('choosing a specific alternative overrides the biggest gap in both charts and copied text',()=>{
  const first=defaults.split('/')[1],small='c30-BTN-Ks7s2s-X-vs-R1p15-C-9c';
  const path=defaults+'/vs/'+small;
  const v=turnView(parts(path));
  assert.ok(v);
  assert.equal(turnPath(v),path);
  assert.ok(html(path).includes(turnShapeHTML(first,small)));
  assert.ok(study(path).includes(turnShapeText(first,small)));
  const combo=path.replace('/all/','/TT/ThTd/');
  assert.equal(turnPath(turnView(parts(combo))),combo);
  assert.match(study(combo).split('## 固定')[0],/1\.15bb/);
  assert.ok(study(combo).includes('/study/'+combo));
  for(const wrong of [first,small+'-X','c30-BTN-7d6c5c9c','xx-9c','','unknown']){
    assert.equal(turnView(parts(defaults+'/vs/'+wrong)),null,wrong);
  }
  const card='turns/c30-BTN-7d6c5c9c/oop/card/all/vs/c30-BTN-7d6c5cKd';
  assert.equal(turnPath(turnView(parts(card))),card);
  assert.equal(turnView(parts(card.replace('/card/','/line/'))),null);
});
