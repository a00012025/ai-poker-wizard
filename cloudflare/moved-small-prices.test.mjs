import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {boardText} from './study/notation.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';
import {movedSmallTwenty} from './study/content/preflop/moved-small-twenty.js';
import {movedSmallThirty} from './study/content/preflop/moved-small-thirty.js';
import {movedSmallForty} from './study/content/preflop/moved-small-forty.js';

const lessons=[...movedSmallTwenty,...movedSmallThirty,...movedSmallForty];
const showdowns=d=>d.showdown.boards.map((_,i)=>settlePots(d,d.initial,i).layers.map(t=>t.winners));
const article=slug=>{
  const l=lessons.find(l=>l.id==='moved-small-'+slug);
  assert.ok(l,'Missing SB study '+slug);
  return l;
};
const values=(slug,i,unit='%',color=null)=>{
  const {chart:c}=article(slug).sections[i];
  assert.equal(c.unit,unit,c.label);
  assert.deepEqual(c.colors,color,c.label);
  return c.rows.map(([,v])=>v);
};

test('Two 14bb SB decisions separate the 4bb and 16bb BB, including a 16bb opening jam both times',()=>{
  assert.deepEqual(values('suited-ten',1,'%','call'),[100,0,0,0,100,100]);
  assert.deepEqual(values('suited-ten',2,'bb'),[-.04795,.03315]);
  assert.deepEqual(values('sixteen',0,'%', ['raise','jam','raise','jam']),[23.2981,2.0113,14.7165,10.6552]);
  assert.deepEqual(values('sixteen',3,'%','call'),[9.2,99.57,55.82,100,.4,0]);
  assert.deepEqual(values('sixteen',4,'bb','call'),[.00579,.09194,.01135,.69569,-.00491,-.57187]);
});

test('Small blind 11 vs 13 can reverse QJs against UTG and keep ATo a profitable push',()=>{
  assert.deepEqual(values('jack',1,'%','jam'),[.01,99.99,24.17,100,93.88,64.31,62.39,99.84]);
  assert.deepEqual(values('jack',3,'bb'),[-.01352,-.00045,.00078,.00014]);
});

test('UTG+1 and HJ can both push 14bb, but SB faces 11bb or 13bb and sees different calls',()=>{
  assert.deepEqual(values('fourteen',1,'%','jam'),[.42,99.82,29.12,97.13,100,.06]);
  assert.deepEqual(values('fourteen',3,'%','call'),[.01,0,.8,0,100,99.99]);
  assert.deepEqual(values('fourteen',4),[43.75,44.57,44.64,45.85,44.64,49.56]);
});

test('8bb opener creates the same two pots from unequal 11bb SB and 11bb BB, subject to the last call',()=>{
  assert.deepEqual(values('eight',0,'%', ['raise','jam','raise','jam']),[.0011,31.295,.0036,24.0804]);
  assert.deepEqual(values('eight',2,'%','jam'),[94.45,44.65,92.46,0,0,41.61]);
  for(const {potStudy:p} of article('eight').sections)if(p){
    const d=potData(p);
    assert.deepEqual(d.variants[d.initial].pots.map(t=>t.amount),[25,6]);
    assert.equal(d.variants[0].refund.amount,3);
    assert.deepEqual(showdowns(d),[[['HJ'],['SB']],[['BB'],['BB']],[['SB'],['SB']]]);
  }
  assert.ok(article('eight').sections.some(s=>s.potStudy));
});

test('Identical 48.45% opening equity of KTs disguises the switch against CO. Button 22 flips when facing an open jam',()=>{
  assert.deepEqual(values('king-ten',1),[48.45,41.65,48.45,42.85]);
  assert.deepEqual(values('king-ten',2,'%','jam'),[100,0,100,0,99.65,4.49]);
  assert.deepEqual(values('king-ten',4,'bb','call'),[.39233,.0412,-.07843,-.13277]);
  assert.deepEqual(values('connector',1,'%','jam'),[0,0,100,0,99.25,100]);
  assert.deepEqual(values('connector',4,'bb','call'),[-.10417,-.42351,-.17653,.08539,.13714,-.62281]);
});

test('23bb SB has a genuine non-all-in 3bet, and can still fold 33 against a covering shove',()=>{
  assert.deepEqual(values('wheel',1,'%','jam'),[1.31,17.97,1.61,86.11,98.98,4.09]);
  assert.deepEqual(values('wheel',3,'%','raise'),[.03,0,55.48,41.22,93.72,0]);
  assert.deepEqual(values('queen-ten',1,'%','raise'),[.01,99.67,3.34,98.47,0,0]);
  assert.deepEqual(values('queen-ten',4,'bb','call'),[-.23672,-1.257,-.96069,.62779,.80928,.31902]);
});

test('Every newly-covered 20bb small blind spot has the correct opening seat and legal price',()=>{
  const ids=new Set(movedSmallTwenty.flatMap(l=>l.nodeIds));
  const newNodes=Object.keys(nodes).filter(k=>
    /^ft-(7992|8003|8012)-[^-]+-SB-R/.test(k)||/^ft-(7972|7965)-(UTG|HJ)-SB-R/.test(k)||
    /^ft-7965-(UTG\+1|LJ)-SB-RAI/.test(k));
  for(const k of newNodes)assert.ok(ids.has(k),k);
  assert.equal(newNodes.length,39);
});

test('26bb SB can risk 23bb against UTG but the 17bb jam against a shorter opener is partly returned',()=>{
  const l=article('sevens');
  const ids=l.nodeIds.slice(0,2);
  assert.deepEqual(ids.map(k=>nodes[k].stacks.slice(6)),[[26,17],[26,17]]);
  assert.deepEqual(ids.map(k=>nodes[k].stacks[0]),[23,15]);
  assert.deepEqual(values('sevens',1,'%', 'jam'),[0,0,0,99.99,100,100]);
  assert.deepEqual(values('sevens',2,'bb',null),[.76587,.69589,.45551,.75683,1.04516,1.12595]);
  assert.deepEqual(values('sevens',4,'bb'),[-5.701,-3.301]);
  const d=potData(l.sections.find(s=>s.potStudy).potStudy);
  assert.equal(d.price,17);
  assert.equal(d.variants[d.initial].total,32);
  assert.equal(d.variants[d.initial].refund.amount,2);
});

test('UTG+1 and LJ share a 26bb cap even though their stacks change. QJs and 88 do not share a price gap',()=>{
  assert.deepEqual(values('suited-king',1,'%','jam'),[10.2,97.96,48.02,99.99,24.06,73.62,86.57,100]);
  assert.deepEqual(values('suited-king',3),[49.64,43.9,50.96,45.44,49.85,44.05,51.35,45.89]);
  assert.deepEqual(values('suited-king',4,'bb'),[.00088,.00155,-.00123,-.00074]);
});

test('ATo, ATs and KJs do not move together versus the hijack',()=>{
  assert.deepEqual(values('ace-ten',0,'%','jam'),[0,0,69.88,99.99,39.15,.04]);
  assert.deepEqual(values('ace-ten',2,'bb'),[-11.577,-8.671]);
  assert.deepEqual(values('ace-ten',3,'bb'),[-.31049,-.26978,.00101,.03799,.05343,-.01972]);
});

test('15bb CO splits small opens and jams while 75bb almost never open jams',()=>{
  assert.deepEqual(values('cutoff',0,'%', ['raise','jam','raise','jam']),[17.7783,12.252,32.0793,.0009]);
  assert.deepEqual(values('cutoff',2,'%','jam'),[99.99,85.21,100,0,99.57,0]);
  assert.deepEqual(values('cutoff',3,' 組'),[32.44,26.14,60.85,44.07]);
  assert.ok(article('cutoff').nodeIds.includes('ft-8129-CO-SB-R26'));
});

test('CO jams 15. The last 2bb of the SB 17bb isolate only buy the side pot against BB',()=>{
  const l=article('isolation'),d=potData(l.sections.find(s=>s.potStudy).potStudy);
  assert.equal(d.price,17);
  assert.deepEqual(d.variants[d.initial].pots.map(p=>p.amount),[46,4]);
  assert.equal(d.variants[0].refund.amount,2);
  assert.deepEqual(showdowns(d),[[['CO'],['SB']],[['BB'],['BB']],[['SB'],['SB']]]);
  assert.deepEqual(values('isolation',2),[62.61,54.01,47.96,44.82]);
});

test('BTN shoves 20 vs 23. A7o beats both heads-up prices but folds the second, and 98s flatting an open is marginal',()=>{
  assert.deepEqual(values('button',1,'%','call'),[19.43,6.31,6.02,83.35,81.55,57.13]);
  assert.deepEqual(values('button',4),[46.43,50.42,46.88,47.28]);
  assert.deepEqual(values('button',5,'bb','call'),[-.38813,.96923,-.15633,-1.45598,-.36842,-.74681]);
});

test('The other pair of tables preserves a 10bb SB and a 40bb cutoff but moves the 45bb stack behind the SB',()=>{
  assert.deepEqual(values('threes',1,'%','jam'),[1.32,97.8,99.89,11.16]);
  assert.deepEqual(values('ten',0,'%','call'),[11.42,18.15]);
  assert.deepEqual(values('ten',1,'%','call'),[0,0,100,100]);
});

test('Every new 30bb spot has an SB decision and its own opening tree at the right price',()=>{
  const ids=new Set(movedSmallThirty.flatMap(l=>l.nodeIds));
  const all=Object.keys(nodes).filter(id=>/^ft-(8014|8129|8051)-[^-]+-SB-R/.test(id));
  assert.equal(all.length,24);
  for(const k of all){
    assert.ok(ids.has(k),k);
    assert.ok(ids.has(nodes[k].parent),nodes[k].parent);
    assert.equal(Object.keys(nodes[k].hands).length,169);
  }
});

test('Moving 15bb from SB to HJ replaces some jams by flats and others by non-all-in raises',()=>{
  assert.deepEqual(values('fifteen',1,'%','jam'),[99.98,100,100,0,0,0]);
  assert.deepEqual(values('fifteen',3,'%','raise'),[0,0,0,100,100,99.89]);
  assert.deepEqual(values('fifteen',4,'%','jam'),[85.28,0,.15,99.99]);
  const hand=article('jump');
  assert.deepEqual(values('jump',1,'組'),[1.05,3.15,9,7.95,5.85,0]);
  assert.deepEqual(values('jump',2,'%','jam'),[7.04,64.82,94.11,24.64]);
  const d=potData(hand.sections.find(s=>s.potStudy).potStudy);
  assert.deepEqual(d.variants[d.initial].pots.map(x=>x.amount),[46,10]);
  assert.deepEqual(showdowns(d),[[['HJ'],['SB']],[['BB'],['BB']],[['SB'],['SB']]]);
  assert.equal(d.variants[0].refund.amount,5);
});

test('The two 16bb openers face different announced jams but both have only 14bb left to call',()=>{
  const l=article('refund');
  assert.deepEqual(values('refund',0),[45.59,41.18,45.59,41.18]);
  assert.deepEqual(values('refund',1,'%','jam'),[.03,0,100,99.99]);
  const demos=l.sections.filter(s=>s.potStudy).map(s=>potData(s.potStudy));
  assert.deepEqual(demos.map(p=>p.price),[34,22]);
  assert.deepEqual(demos.map(p=>p.variants[p.initial].pots.map(k=>k.amount)),[[49,36],[49,12]]);
  const headsUp=p=>p.variants[1<<p.seats.findIndex(x=>x.seat!=='BB')];
  assert.deepEqual(demos.map(p=>headsUp(p).refund.amount),[18,6]);
  assert.deepEqual(demos.map(p=>headsUp(p).total),[34,34]);
});

test('Against the 58bb open, 7.5bb matters far more for AA than for JTs',()=>{
  assert.deepEqual(values('deep',1,'%','raise'),[99.33,56.63,100,38.78,42.76,100]);
  assert.deepEqual(values('deep',3,'bb'),[.01179,.00059,2.89368,-.00062,.00081,2.40872]);
});

test('Some 34bb jam buttons risk 22bb against LJ and others all 34bb against HJ',()=>{
  assert.deepEqual(values('middle',0,'bb'),[34,22,34,28,28,28,34,34]);
  assert.deepEqual(values('middle',1,'%','jam'),[.25,98.44,100,96.27]);
  assert.deepEqual(values('middle',3,'%','raise'),[15,56.85,100,99.99]);
  assert.deepEqual(values('middle',4,'%','call'),[0,64.91,100,100]);
});

test('Keeping both late-position effective stacks equal does not keep the blockers or blind players equal',()=>{
  assert.deepEqual(values('late',1,'%','raise'),[69.65,8.55,99.98,83.56]);
  assert.deepEqual(values('late',3,'%','jam'),[22.09,10.49,.01,61.81]);
  assert.deepEqual(values('late',4,'bb'),[-.0126,.03016]);
});

test('Mixed six-seat comparisons keep 2.1bb and 2bb prices distinct',()=>{
  assert.deepEqual(values('king-queen',1,'%','jam'),[0,0,0,60.18,100,100]);
  assert.deepEqual(values('king-queen',3,'%','raise'),[0,27.45,10.64,96.09,99.96,77.97]);
  assert.deepEqual(values('king-queen',4,'%','jam'),[0,0,0,0,0,100]);
});

test('All 24 unassigned 40bb blind prices have detailed examples and real openers',()=>{
  const ids=new Set(movedSmallForty.flatMap(l=>l.nodeIds));
  const missing=Object.keys(nodes).filter(k=>
    /^ft-7802-[^-]+-SB-R/.test(k)||/^ft-80(37|49)-(?!CO)[^-]+-SB-R/.test(k)||
    /^ft-7941-(UTG|UTG\+1|LJ|HJ)-SB-R/.test(k)||/^ft-7949-(UTG\+1|LJ|HJ)-SB-R/.test(k));
  assert.equal(missing.length,24);
  for(const k of missing)assert.ok(ids.has(k),k);
});

test('Default examples, slots, chart rows and actual openers remain reachable at every price',()=>{
  for(const l of lessons){
    const {nodeIds,examples}=lessonStudy(l).controls;
    assert.equal(nodes[nodeIds[0]].actor,'SB');
    assert.equal(handClass(l.holding),examples[0]);
    assert.ok(l.intro.includes(boardText(l.holding)),l.id);
    for(const [i,k] of nodeIds.entries()){
      const n=nodes[k];
      assert.ok(n.hands[examples[i]]?.reach>0,k);
      if(n.actor!=='SB')continue;
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.line[0].split('-').length,6,k);
      const actions=n.line[0].split('-'),opener=actions.findIndex(a=>a.startsWith('R'));
      let current=n;
      while(current.actor!==n.positions[opener]){
        assert.ok(nodeIds.includes(current.parent),current.parent);
        const parent=nodes[current.parent],idx=n.positions.indexOf(parent.actor);
        assert.ok(idx>=opener&&idx<n.positions.indexOf(current.actor),k);
        assert.deepEqual(n.stacks,parent.stacks);
        assert.equal(parent.line[0],actions.slice(0,idx).join('-'),k);
        assert.ok(parent.actions.find(a=>a.code===actions[idx]).freq>0,k);
        current=parent;
      }
    }
    for(const {chart:c} of l.sections)if(c){
      assert.equal(c.rows.length,new Set(c.rows.map(([s])=>s)).size,c.label);
      assert.ok(c.rows.every(([,v])=>Number.isFinite(v)),c.label);
      if(Array.isArray(c.colors))assert.equal(c.rows.length,c.colors.length,c.label);
    }
  }
});
