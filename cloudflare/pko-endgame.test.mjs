import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {classes,handClass,handFrequency} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';
import {bountyView} from './study/knockout-lab.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText,replay} from './study/notation.js';
import nodes from './study/data.js';
import {matchup} from './study/content/pko/endgame-table-evidence.js';

const short=['UTG','BB-UTG','UTG+1','LJ','BB-LJ','HJ','BB-HJ','BTN','BB-BTN','BTN-BB3',
  'BTN-BB3-jam','BB-BTN-jam','SB','BB-SB','BB-SB-jam','BB-limp'];
const deep=['UTG','BB-UTG','UTG+1','BB-UTG+1','LJ','BB-LJ','HJ','BB-HJ','CO','BB-CO',
  'BTN','BB-BTN','BTN-BB3','BTN-BB3-jam','BB-SB'];
const expected=[
  ...[12063,12471].flatMap(t=>short.map(s=>'k'+t+'-'+s)),
  ...[12208,12478].flatMap(t=>deep.map(s=>'k'+t+'-'+s)),
  'br-t12265-CO-R20-F-F','br-t11871-SB-R30',
];
const entries=[...articleById].filter(([id])=>id.startsWith('endgame-table-')).map(([,e])=>e);
function bars(key,index=0){
  const e=articleById.get('endgame-table-'+key);
  assert.ok(e,key);
  return e.lesson.sections[index].chart.rows.map(([,v])=>v);
}

test('both draws and both ordinary all-in calls are taught on the same acting seat in print and replay',()=>{
  const used=new Set();
  for(const e of entries){
    const {lesson:l}=e;
    assert.equal(e.chapter.route,'pko');
    assert.equal(handClass(l.holding),l.focus);
    assert.ok(l.intro.includes(boardText(l.holding)),l.id);
    const md=articleText(e);
    for(const id of l.nodeIds){
      const n=nodes[id],h=l.focusByNode?.[id]??l.focus;
      assert.equal(replay(n).next,n.actor,id);
      assert.ok(n.hands[h]?.reach>0&&n.hands[h].ev?.length===n.actions.length,id+' '+h);
      assert.ok(n.hands[h].freq?.length===n.actions.length&&md.includes('/spot/'+id),id);
      assert.ok(['T2','T3'].includes(n.stage)&&n.gametype.includes('1000PT'),id);
      used.add(id);
    }
    for(const s of l.sections){
      const c=s.chart;
      assert.ok(c&&c.after<s.paragraphs.length&&s.paragraphs.length>=2&&c.rows.length,l.id);
      assert.ok(md.includes(c.insight)&&md.includes(c.label),l.id);
      for(const [name,v] of c.rows)assert.ok(Number.isFinite(v)&&md.includes('- '+name+'　'+Number(v.toFixed(5))+c.unit),l.id+' '+name);
    }
  }
  assert.equal(new Set(expected).size,64);
  assert.deepEqual(expected.filter(id=>!used.has(id)),[]);
});

test('an opener placing 2bb, a BB calling and a BB shoving are different conditional actions',()=>{
  assert.deepEqual(bars('wheel-two'),[18.17,84.12,100,100]);
  assert.deepEqual(bars('suit-nine'),[98.26,50.75,98.32,60.66]);
  assert.deepEqual(bars('blind-king'),[93.38,0,100,99.99]);
  assert.deepEqual(bars('jack-or-ten'),[74.54,43.26,.01,99.7]);
});

test('the BB compares equity against HJ calls only, after removing the exact cards once',()=>{
  const l=articleById.get('endgame-table-jack-or-ten').lesson;
  for(const n of [12063,12471]){
    const id='response-'+n+'-HJ-R15',r=nodes[id];
    assert.ok(l.nodeIds.includes(id),id);
    assert.equal(r.parent,'k'+n+'-BB-HJ');
    assert.equal(r.actor,'HJ');
    assert.equal(r.pot,18.5);
    assert.deepEqual(classes.filter((h,i)=>r.mass[i]>0&&!r.hands[h]),[]);
    assert.equal(l.focusByNode[id],'A9o');
  }
  assert.deepEqual(bars('jack-or-ten',4),[100,0,6.34,100,0,0]);
  assert.deepEqual(bars('jack-or-ten',5),[43.67,40.95,42.79,40.7]);
  for(const [label] of l.sections[5].chart.rows)assert.match(label,/大盲.*(?:ATs|KJs)/);
});

test('JTs and KTs at HJ face the BB shove, not his smaller 3bet or a hand missing the first raise',()=>{
  assert.deepEqual(bars('two-tens'),[100,71.44,14.78,96.9]);
  assert.deepEqual(bars('two-tens',1),[.04679,.0002,.00006,.00375]);
  assert.deepEqual(bars('two-tens',2),[2.2359,1.2978,.0003,2.991]);
  assert.deepEqual(bars('two-tens',3),[31.55,30.55,28.89,30.11]);
  assert.deepEqual(bars('two-tens',4),[9.1248,6.8436,3.6864,2.7648]);
  assert.deepEqual(bars('two-tens',5),[18.29,52.2,32.48,50.31]);
  assert.deepEqual(bars('two-tens',6),[33.5,100,10.24,100]);
  const l=articleById.get('endgame-table-two-tens').lesson;
  for(const [label] of l.sections[4].chart.rows)assert.match(label,/HJ.*(?:JTs|KTs)/);
  for(const id of ['k12063-HJ','k12471-HJ']){
    for(const h of ['JTs','KTs','KQo','KQs'])assert.equal(nodes[id].hands[h].freq[1],1);
  }
});

test('the interactive stage comparison opens on the acting hand and follows each stage in print and replay',()=>{
  for(const [slug,hand,metric,expected] of [
    ['jack-or-ten','ATs','jam',[74.54,.01]],
    ['two-tens','JTs','call',[100,14.78]],
    ['nine-switch','JTs','call',[100,14.78]],
    ['nine-suit','A9s','call',[100,100]],
  ]){
    const entry=articleById.get('endgame-table-'+slug),l=entry.lesson;
    const {bounty}=lessonStudy(l);
    assert.ok(bounty,l.id);
    assert.ok(articleText(entry).includes('/'+bounty+'.md'),l.id);
    const v=bountyView(bounty.split('/'));
    assert.equal(v.id,l.nodeIds[0]);
    assert.equal(v.hand,hand);
    assert.equal(v.metric,metric);
    const rows=v.series.filter(r=>r.left===24||r.left===16).map(r=>r.knockout);
    assert.deepEqual(rows.map(r=>r.id),l.nodeIds.slice(0,2));
    assert.deepEqual(rows.map(r=>+(100*r.value).toFixed(2)),expected);
    assert.ok(rows.every(r=>!r.approx));
  }
});

test('HJ opens equal HJ folds plus calls for every hand before and after removing the BB cards',()=>{
  for(const t of [12063,12471]){
    const start=nodes['k'+t+'-HJ'],end=nodes['response-'+t+'-HJ-R15'];
    for(const h of classes){
      const s=start.hands[h],r=end.hands[h];
      assert.equal(s.ev.length,start.actions.length);
      const w=s.reach*handFrequency(h,s)[1];
      assert.ok(Math.abs(w-(r?.reach??0))<1e-7,t+' '+h);
    }
    for(const hero of ['ATs','KJs']){
      const open=opposition(start,hero).find(g=>g.code==='R2');
      const [fold,call]=opposition(end,hero);
      assert.ok(Math.abs(open.weight-fold.weight-call.weight)<1e-7);
      assert.ok(Math.abs(open.won-fold.won-call.won)<1e-7);
    }
  }
  assert.deepEqual(bars('jack-or-ten',6),[56.48,49.36,56.52,49.13]);
});

test('each retained, removed or added BB combination belongs to its own conditional denominator',()=>{
  const slug='nine-switch';
  assert.deepEqual(bars(slug),[41.24,40.53,41.76,41.53]);
  assert.deepEqual(bars(slug,1),[147.4757,14.811,10.5722,145.3831,13.392,9.912]);
  assert.deepEqual(bars(slug,2),[41.57,38.05,44.52,40.95,36.02,50.14]);
  assert.deepEqual(bars(slug,3),[.0072,.7852,4.1016,3.9972]);
  assert.deepEqual(bars(slug,4),[43.81,48.95,69.17,46.11]);
  assert.deepEqual(bars(slug,5),[41.23,40.42,41.71,40.99]);
  assert.deepEqual(bars(slug,6),[100,3.02,71.44,14.78,0,96.9]);
  for(const [t,side] of [[12063,1],[12471,2]]){
    const n=nodes['k'+t+'-BB-HJ'];
    for(const h of classes)assert.equal(n.hands[h].ev.length,n.actions.length);
    for(const [h,k] of [['JTs',0],['KTs',3]]){
      const group=opposition(n,h).find(g=>g.code==='R15');
      const weights=bars(slug,1),eq=bars(slug,2);
      assert.ok(Math.abs(group.weight-weights[k]-weights[k+side])<.00001);
      assert.ok(Math.abs((weights[k]*eq[k]+weights[k+side]*eq[k+side])/group.weight-100*group.eq)<.005);
    }
  }
});

test('A9o and A9s leave the same hands in a shove, but KQo and KQs do not',()=>{
  const slug='nine-suit';
  assert.deepEqual(bars(slug),[6.34,100,0,100]);
  assert.deepEqual(bars(slug,1),[150.9375,150.9375,146.7271,146.7271]);
  assert.deepEqual(bars(slug,2),[40.26,43.42,40.96,44.08]);
  assert.deepEqual(bars(slug,3),[27.83,26.97,26.27,25.79,32.08,31.1,30.55,30.03]);
  assert.deepEqual(bars(slug,4),[44.5,47.32,45.6,48.36]);
  assert.deepEqual(bars(slug,5),[-.0018,.3308,-.02086,.29654]);
  assert.deepEqual(bars(slug,6),[156.0189,156.2584,153.9023,154.5921]);
  for(const t of [12063,12471]){
    const bb=nodes['k'+t+'-BB-HJ'];
    const weights=hero=>opposition(bb,hero).find(g=>g.code==='R15')
      .kept.map(({name,w})=>[name,w]);
    assert.deepEqual(weights('A9s'),weights('A9o'));
    assert.notDeepEqual(weights('KQs'),weights('KQo'));
    const bigA=weights('A9o').filter(([name])=>['ATo','AJo','AQo','AKo'].includes(name));
    assert.deepEqual(bigA.map(([,w])=>w),[9,9,9,9]);
    assert.equal(bb.hands.A9o.freq.at(-1)+bb.hands.A9s.freq.at(-1),0);
  }
});

test('the short button is credited only for hands which reached the quoted reraise price',()=>{
  assert.deepEqual(bars('button-seven'),[100,43.04]);
  assert.deepEqual(bars('button-ten'),[0,99.86]);
  assert.deepEqual(bars('button-eight'),[58.11,85.67]);
  assert.deepEqual(bars('free-ace'),[18.48,90.98]);
  assert.deepEqual(bars('small-nine'),[68.9,20.35]);
});

test('covering one opponent and being covered by the next does not collapse the two raise sizes',()=>{
  assert.deepEqual(bars('pair-six'),[100,76.5]);
  assert.deepEqual(bars('ten-switch'),[78.49,66.36,2.1,.31]);
  assert.deepEqual(bars('odd-five'),[92.14,64.4,90.02,99.11]);
  assert.deepEqual(bars('late-four'),[99.99,20.73,86.12,26.46]);
  assert.deepEqual(bars('nines'),[80.96,11.63]);
  assert.deepEqual(bars('ace-shot'),[10.43,99.09]);
});

test('the effective shove is a different branch from calling it, including very rare ordinary examples',()=>{
  assert.deepEqual(bars('two-pairs'),[.89,99.97,0,25.23]);
  assert.deepEqual(bars('ace-jack'),[62.86,10.62]);
  assert.deepEqual(bars('catch-six'),[67.78,9.27]);
  assert.deepEqual(bars('over-queen'),[50,0]);
  assert.deepEqual(bars('rare-shove'),[.0008,.031]);
});

test('weights count only combinations choosing the first price, including fractional open shoves',()=>{
  assert.deepEqual(bars('wheel-two',1),[.7268,4.4742,3.3648,2.0736]);
  assert.deepEqual(bars('button-eight',1),[.4782,6,.6906,6]);
  assert.deepEqual(bars('rare-shove',4),[.1096,.0792,.0624,4,0,4.2216]);
});

test('a hand that would fold can measure denied equity but cannot appear among calls',()=>{
  assert.deepEqual(bars('button-ten',3),[47.02,32.33,47.67,45.73]);
  assert.deepEqual(bars('button-ten',4),[38.87,17.75,48.55,38.71]);
  assert.throws(()=>matchup('',[],'',['k12471-BB-BTN'],'T9s',
    ['k12471-BTN-BB3-jam'],'call','Q9o','').chart.rows,/Impossible matchup.*Q9o/);
});

test('the free check is the baseline only after a limp and a rare call may still have negative EV',()=>{
  assert.deepEqual(bars('free-ace',4),[-.00012,.00057,.0006,-.00078]);
  assert.deepEqual(bars('catch-six',1),[.30973,.20569,.00847,-.03927]);
  assert.deepEqual(bars('rare-shove',2),[-1.13924,-1.22511,.62677]);
});
