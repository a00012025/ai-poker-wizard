import test from 'node:test';
import assert from 'node:assert/strict';
import matches from './study/matchups.json' with {type:'json'};
import spreads from './study/report-spread.json' with {type:'json'};
import {reportHash,reportPreset} from './study/links.js';
import {lookup,matchups,reportSample} from './study/matchups.js';
import {visualText} from './study/visual-text.js';

const key='80/4bet/UTG+1/CO/oop';
const root='report/'+key+'/aceDry';
const report=lookup(matches,80,'4bet','UTG+1','CO');
const read=path=>visualText(path.split('/'));
const address=path=>reportPreset(path.replace('report/','matchups/'));

test('an in-family comparison restores its exact operating seat, family, metric, board choice and distribution',()=>{
  const url=root+'/small/spread/matched';
  const selected=address(url);
  assert.equal(selected?.spread,'matched');
  assert.equal(selected.metric,'small');
  assert.equal(reportHash(report,'oop','aceDry','small','matched'),'#'+url.replace('report/','matchups/'));
  const doc=read(url);
  assert.match(doc,/A❤️9🔷8☘️/);
  assert.match(doc,/A❤️8☘️4🔷/);
  for(const value of ['73.5','90.03','16.53','72.16','88.76','53.4','56.78'])assert.ok(doc.includes(value),value);
  assert.match(doc,/80.*90.*264.*50%/);
  assert.match(doc,/528/);
  assert.ok(doc.includes('/study/'+url+')'));
  // A paired comparison must show which suits stayed and which rank changed.
  assert.ok(doc.includes('9🔷 換成 4🔷'));
  const plain=read(root);
  assert.ok(plain.includes('/study/'+root+')'));
  assert.ok(plain.includes('/study/'+root+'/spread/'));
  assert.ok(!plain.includes('A❤️8☘️4🔷'),'an ordinary report must not materialize the extra chart');
});

test('an exact high versus single-card counterexample can bet less while using small bets more',()=>{
  const doc=read('report/'+key+'/gap1/spread/matched');
  assert.ok(doc);
  assert.ok(doc.includes('K❤️Q🔷T☘️')&&doc.includes('Q🔷T☘️9❤️'));
  assert.match(doc,/少.*18\.39/);
  assert.match(doc,/小注.*多.*6\.89/);
  assert.match(doc,/25\.28/);
  assert.ok(doc.includes('順子'));
  const ip=read('report/'+key.replace('oop','ip')+'/gap1/spread/low');
  assert.ok(ip.includes('UTG+1 過牌')&&ip.includes('CO'));
  assert.ok(ip.includes('A❤️K❤️J🔷')&&ip.includes('32.68%')&&ip.includes('54.29%'));
});

test('a narrow family can be concentrated in one bin without being identical or having a valid matched board',()=>{
  const trips='report/80/4bet/UTG+1/BTN/oop/trips';
  const doc=read(trips+'/spread/mean');
  assert.ok(doc);
  assert.match(doc,/90.*100.*52.*100%/);
  assert.match(doc,/同一.*區間/);
  assert.ok(doc.includes('90.41')&&doc.includes('99.38'));
  assert.equal(read(trips+'/spread/matched'),null);
  for(const bad of ['/spread','/spread/other','/spread/__proto__','/spread/mean/','/eq/spread/low/extra','/small/eq/spread/mean']){
    assert.equal(read(root+bad),null,bad);
    assert.equal(address(root+bad),undefined,bad);
  }
  assert.equal(read('report/80/4bet/CO/UTG+1/ip/aceDry/spread/low'),null);
  assert.equal(visualText(['report',...key.split('/'),'aceDry/spread/low']),null);
});

test('all recorded snapshots retain a weighted denominator and use each role’s own average example',()=>{
  assert.ok(Object.hasOwn(spreads,key));
  for(const [id,groups] of Object.entries(spreads)){
    const [depth,pot,a,b,role]=id.split('/');
    const m=lookup(matches,+depth,pot,a,b);
    for(const [family,g] of Object.entries(groups)){
      const mean=m[role].groups[family];
      assert.equal(g.bins.length,10,id);
      assert.equal(g.bins.reduce((s,n)=>s+n),reportSample(family).count,id);
      assert.equal(g.examples[1].board,mean.board,id);
      assert.equal(g.examples[1].bet,mean.exampleBet,id);
      const intent=g.matched?'matched':'mean';
      assert.ok(read('report/'+id+'/'+family+'/spread/'+intent)?.includes('/spread/'+intent+')'),id+' '+family);
    }
  }
});

test('the report places a closed comparison after the position and pot controls',()=>{
  const el={};
  matchups(el,address(root));
  assert.ok(el.innerHTML.indexOf('data-spread-panel')>el.innerHTML.indexOf('compare-pots'));
  assert.doesNotMatch(el.innerHTML,/<details[^>]*data-spread-panel[^>]* open/);
  const first={};
  matchups(first,address('report/30/SRP/BTN/BB/ip/aceDry'));
  assert.equal(first.innerHTML.includes('data-spread-panel'),Object.hasOwn(spreads,'30/SRP/BTN/BB/ip'));
});
