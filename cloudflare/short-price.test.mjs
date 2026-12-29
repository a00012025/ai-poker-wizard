import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from './study/content/preflop/index.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {boardText,replay} from './study/notation.js';
import {studyText} from './study/documents.js';

const lessons=topics.filter(t=>t.key.startsWith('short-price-')).flatMap(t=>t.list);
const target=[];
function line(opener,depths,seats,action='2jam'){
  for(const d of depths)for(const seat of seats.split(' '))target.push('d'+d+'-'+opener+'-'+seat+'-'+action);
}
line('UTG',[10,12,14],'UTG+1 LJ HJ CO SB');
line('UTG',[14],'BTN');
line('UTG+1',[10,12,14],'HJ CO BTN SB');
line('UTG+1',[10,14],'LJ');
line('CO',[10,12,14,17],'BTN SB');
line('BTN',[12,17,20],'SB');
line('UTG',[10,12,14,17,25],'UTG+1 CO','2');
line('UTG',[14,17,25],'BTN','2');
line('UTG+1',[10,14,17,25],'LJ','2');
line('UTG+1',[12,14,17,25],'BTN','2');
line('LJ',[10,12,14,17],'CO','2');
line('LJ',[14,17],'BTN','2');
line('HJ',[10,12,14,17],'CO','2');
line('HJ',[10,12,14,25],'BTN','2');
for(const suffix of ['10.0-F-F-F-R2-F-C-F','10.0-F-F-R2-C','10.0-F-R2-C-F-F-F','14.0-F-F-R2-F-F-C','14.0-F-R2-F-F-C-F-F']){
  target.push('x-MTTMRonlyGeneral-'+suffix);
}

test('short-stacked players can reach all 81 specified open, jam and overcall decisions through actual lesson evidence',()=>{
  assert.equal(new Set(target).size,81);
  const ids=new Set(lessons.flatMap(l=>l.nodeIds));
  assert.deepEqual(target.filter(id=>!ids.has(id)),[]);
  for(const l of lessons){
    const first=nodes[l.nodeIds[0]];
    assert.equal(l.focus,handClass(l.holding));
    assert.ok(first.hands[l.focus]?.reach>0,l.id);
    assert.ok(l.intro.includes(boardText(l.holding)),l.id);
    const md=studyText('/study/lesson/'+exampleId(l.id));
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.ok(n&&!n.board&&n.mode==='ChipEV'&&n.stacks.every(s=>s===n.depth),id);
      assert.equal(replay(n).next,n.actor,id);
      assert.ok(md.includes('/spot/'+id),id);
    }
    for(const section of l.sections){
      const {chart,paragraphs}=section;
      assert.ok(chart&&chart.after<paragraphs.length&&chart.insight,l.id);
      assert.ok(md.includes(chart.label)&&md.includes(chart.insight),l.id);
      for(const [k,v] of chart.rows){
        assert.ok(Number.isFinite(v)&&md.includes(k)&&md.includes(+v.toFixed(5)+chart.unit),l.id+' '+k);
      }
    }
  }
});

function read(name,first){
  const l=lessons.find(a=>a.id==='short-price-'+name);
  assert.ok(l,name);
  assert.equal(l.nodeIds[0],first);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('a wider 10bb jam introduces enough KJo to change the SB QJs call without making KJs a fold',()=>{
  const c=read('queen-jack','d10-UTG-SB-2jam');
  assert.deepEqual(c[0],[81.5,0,100,100]);
  assert.deepEqual(c[1],[.003,-.136,.287,.291]);
  assert.deepEqual(c[2],[0,8.865,0,2.25,1.095,2.55]);
});

test('CO holds A4s against two 10bb opens, then HJ calls the second opener before CO acts',()=>{
  const c=read('wheel','d10-LJ-CO-2');
  assert.deepEqual(c[0],[-.061,.211,-.282]);
  assert.deepEqual(c[1],[.11,.243,-.185]);
});

test('A9s on BTN still prefers calling against LJ, but jams against HJ at the same 14bb price',()=>{
  const c=read('ace-nine','d14-HJ-BTN-2');
  assert.deepEqual(c[0],[.101,.163,.257,.499]);
  assert.deepEqual(c[1],[.024,.023,.199,.587]);
});
test('UTG open jams after 10, 12 and 14bb use different seats and pair composition at a fixed overcall price',()=>{
  const c=read('sixes','d12-UTG-CO-2jam');
  assert.deepEqual(c[0],[-.236,-.189,-.097,.001,.132]);
  assert.deepEqual(c[3],[4.69,17.88,4.66,18.68,0,18.21]);
  assert.deepEqual(c[5],[-.73,.002,-.636,.111,-.526,.234,-.455,.33,-.315,.487]);
});

test('the AJ+ share increases when UTG+1 open jams fewer combinations at 14bb despite an ATo blocker',()=>{
  const c=read('ten','d12-UTG+1-CO-2jam');
  assert.deepEqual(c[0],[-.262,-.121,.001,.165]);
  assert.deepEqual(c[2],[19.56,25.98,35.32]);
  assert.deepEqual(c[3],[-.985,.054,.001,-.553,.392,.507]);
});
test('CO jam at 17bb separates the suited improvement from a single rank of kicker',()=>{
  const c=read('king-ten','d17-CO-SB-2jam');
  assert.deepEqual(c[0],[-.998,-.453,.108,.621]);
  assert.deepEqual(c[1],[43.09,44.63,46.09,47.52]);
  assert.deepEqual(c[3],[.084,.524,-.071,.361,-.399,.019,-.9,-.453]);
});

test('at 20bb an identical 12 combos become a liability for 22 and a benefit for 44',()=>{
  const c=read('deuces','d20-BTN-SB-2jam');
  assert.deepEqual(c[0],[.106,1.186,-.288,1.724,-1.553,3.627]);
  assert.deepEqual(c[1],[9.79,10.54,20.17]);
  assert.deepEqual(c[2],[3.45,6.96,20.17]);
});
test('a second player in the pot moves SB ATo to fold and AJo to a profitable call',()=>{
  const c=read('ace-jack','x-MTTMRonlyGeneral-10.0-F-R2-C-F-F-F');
  assert.deepEqual(c[0],[.998,1.301,1.482,-.318,.024,.318]);
  assert.deepEqual(c[1],[-.142,.124,.379]);
});

test('BB closing action at a lower nominal price can lose money, even if suited connectors remain profitable',()=>{
  const c=read('jack-ten','x-MTTMRonlyGeneral-10.0-F-F-F-R2-F-C-F');
  assert.deepEqual(c[0],[.249,.609,-.234,.338]);
  assert.deepEqual(c[1],[.9375,.2151]);
});

test('the caller changes how much AA gains by jamming but also removes the same incentive for A4s',()=>{
  const c=read('aces','x-MTTMRonlyGeneral-14.0-F-R2-F-F-C-F-F');
  assert.deepEqual(c[0],[-.52,.198,.465,1.173,1.438,1.59]);
  assert.deepEqual(c[3],[.021,.001,-.144,-.073]);
});
test('99 immediately behind UTG sees no call at 10-17bb, with the 17bb non-all-in raise accounted for separately',()=>{
  const c=read('nines','d10-UTG-UTG+1-2');
  assert.deepEqual(c[0],[-.005,.029,.49,.689]);
  assert.deepEqual(c[1],[44.18,51.95,56.89,61.81]);
  assert.deepEqual(c[2],[35.34,34.28,38.68,41.82]);
});

test('A5s response in CO is checked at 3 opening seats on every depth from 10 to 17bb in the short tree',()=>{
  const c=read('five','d14-LJ-CO-2');
  assert.deepEqual(c[0],[-.056,.07,.16]);
  assert.deepEqual(c[1],[.11,.243,.481,.001,.183,.194]);
  assert.deepEqual(c[4],[.018,-.009,.068]);
});

test('a legal 5bb raise at 17bb is much rarer at the cutoff or button than UTG+1',()=>{
  const c=read('five-blinds','d17-UTG-BTN-2');
  assert.deepEqual(c[0],[1.649,.0063,.0027]);
  assert.deepEqual(c[2],[37.44,38.68,40.17]);
});

test('KQs facing UTG+1 at 25bb moves from a split in LJ to a pure call in BTN',()=>{
  const c=read('king-queen','d25-UTG+1-LJ-2');
  assert.deepEqual(c[0],[58.5,0,.5,76]);
});

test('against a 25bb UTG 2.1bb open the CO and BTN both have three non-fold actions for AQo',()=>{
  const c=read('ace-queen','d25-UTG-CO-2');
  assert.deepEqual(c[0],[44.2,23.4,32.4,50.2,13.8,36]);
});
test('LJ sees a 10bb CO shove with or without HJ behind, and only the flatting HJ can face both final prices',()=>{
  const c=read('last-eight','short10-over-LJ');
  assert.deepEqual(c[0],[.333,-.001,.817,-1.659,-1.573,.246]);
  assert.deepEqual(c[1],[36.78,39.77,27.74,36.07]);
  const l=lessons.find(x=>x.id==='short-price-last-eight');
  for(const [id,action,pot] of [['short10-over-HJ-last','F',24.5],['short10-over-HJ-three','C',32.5]]){
    assert.ok(l.nodeIds.includes(id),id);
    assert.equal(nodes[id].actor,'HJ');
    assert.equal(nodes[id].line[0],'F-F-R2-C-RAI-F-F-F-'+action);
    assert.equal(nodes[id].pot+8,pot);
  }
});
test('A4s blocks both opponents from holding AA together, while CO without an ace can run into two pairs of aces',()=>{
  const c=read('wheel','d10-LJ-CO-2');
  assert.deepEqual(c[5],[8.87,10.37,19.24,14.96,17.11,31.3]);
});
test('LJ calling eliminates every HJ overcall other than AA, even though the price is better',()=>{
  const c=read('last-eight','short10-over-LJ');
  assert.deepEqual(c[3],[.188,-.911,3.038,-1.624,-2.478,-.98]);
  assert.deepEqual(c[4],[71.33,21.08]);
  assert.deepEqual(c[5],[14.04,16.31,14.88,15.08]);
  const id='short10-over-HJ-three';
  assert.deepEqual(Object.entries(nodes[id].hands).filter(([,h])=>h.ev[1]>h.ev[0]).map(([h])=>h),['AA']);
});
