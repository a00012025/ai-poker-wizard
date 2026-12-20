import test from 'node:test';
import assert from 'node:assert/strict';
import matches from './study/matchups.json' with {type:'json'};
import spreads from './study/report-spread.json' with {type:'json'};
import {reportHash,reportPreset} from './study/links.js';
import {lookup,matchups,reportSample} from './study/matchups.js';
import {visualText} from './study/visual-text.js';
import {distribution,spreadText} from './study/report-outliers.js';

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

const king=role=>'report/80/4bet/HJ/CO/'+role+'/king/spread/';

test('the first bettor is computed board by board, with a separate denominator for hands checked to IP',()=>{
  for(const role of ['ip','oop']){
    const doc=read(king(role)+'matched');
    // 100 − 83.23716 = 16.76284 checks. The weighted joint value is
    // 11.338465, which gives 67.640477% when restricted to those checks.
    assert.match(doc,/HJ.*83\.24.*CO.*11\.34.*5\.42/);
    assert.ok(doc.includes('16.76')&&doc.includes('45.94%')&&doc.includes('67.64%'));
    assert.doesNotMatch(doc,/\b7\.7(?:0)? 次/);
  }
});

test('the same two boards and actors drive the breakdown and the example, including almost unreachable checks',()=>{
  // K93: (1 − .99981) × .2073 × 100 = .0039387. Q93: .3738 × .6676 × 100 = 24.954888.
  const ip=read(king('ip')+'matched');
  assert.match(ip,/K❤️9🔷3☘️.*CO.*[＜<]0\.01 次/);
  assert.match(ip,/Q❤️9🔷3☘️.*CO.*24\.95 次/);
  assert.match(ip,/K❤️9🔷3☘️.*不到 1%/);
  // Q87: (1 − .39) × .68863 × 100. K87: .0001 × .32598 × 100.
  const oop=read(king('oop')+'matched');
  assert.match(oop,/Q❤️8🔷7❤️.*CO.*42\.01 次/);
  assert.match(oop,/K❤️8🔷7❤️.*CO.*[＜<]0\.01 次/);
  // A rounded 100% lead doesn't justify making up an IP answer.
  const noCheck=read(king('oop')+'high');
  assert.match(noCheck,/K🔷8❤️2❤️.*精度/);
  assert.doesNotMatch(noCheck,/24\.29%|NaN|Infinity/);
});

test('a single-sided report keeps the original comparison, with no invented responses',()=>{
  const d=distribution(report,'oop','aceDry','matched');
  const unpaired=spreadText({...d,flow:undefined},x=>x);
  assert.ok(unpaired.includes('16.53'));
  assert.doesNotMatch(unpaired,/100 次|NaN|undefined/);
  const noReach=spreadText({...d,flow:{lead:100,after:0,ip:25}},x=>x);
  assert.match(noReach,/100 次.*精度/s);
  assert.doesNotMatch(noReach,/Infinity|NaN|25%/);
});
