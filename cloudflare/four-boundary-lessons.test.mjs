import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {lessonEquity,equityPath} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';
import {showdownRates} from './study/runout.js';
import {flopFourLessons} from './study/content/flop/flop-four-lessons.js';
import {fourBoundaryLessons as lessons} from './study/content/flop/four-boundary-lessons.js';

const prices=board=>['f80-co-btn-'+board+'-vs-R11p1','f80-lj-sb-'+board+'-X-vs-R11p5'];
const kings=prices('Ks7d2h'),queens=prices('QhQd6h');
const values=i=>lessons[i].sections.map(s=>s.chart.rows.map(([,value])=>value));
const round=(x,d=1)=>+x.toFixed(d);
const sum=(rows,f)=>rows.reduce((a,r)=>a+f(r),0);

// Read physical combo weights from the deal and action fractions from the
// original action columns. This also checks that no sub-threshold row is lost.
function raw(id,hero=''){
  assert.deepEqual(thin[id].rows,[]);
  const data=JSON.parse(deals[id].players[nodes[id].actor].rows);
  const policy=new Map(JSON.parse(suits[id].rows).map(([c,,,f,call,raise,jam])=>[c,{f,call,raise,jam}]));
  assert.equal(data.length,policy.size);
  return data.filter(([c])=>!hero||(!c.includes(hero.slice(0,2))&&!c.includes(hero.slice(2))))
    .map(([c,w])=>({c,w,...policy.get(c)}));
}

test('each article traces the exact live quarter-pot bet on both 80bb four-bet lines',()=>{
  assert.equal(lessons.length,2);
  const expected=[
    ['four-boundary-kings',kings,'QhQc','QQ'],
    ['four-boundary-queens',queens,'AsKs','AKs'],
  ];
  for(const [i,[id,spots,combo,hand]] of expected.entries()){
    const l=lessons[i],child=spots[1],parent=nodes[child].parent;
    assert.deepEqual([l.id,l.nodeIds[0],l.spectrum,l.focus],[id,parent,parent,hand]);
    assert.deepEqual(l.replyStudy,{id:child,combo});
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(l.sections.length,4);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
    assert.deepEqual(new Set(l.nodeIds),new Set(spots.flatMap(k=>[nodes[k].parent,k])));
    for(const [i,k] of spots.entries()){
      const n=nodes[k],b=nodes[n.parent];
      assert.deepEqual([n.mode,n.depth,b.actor,n.actor,b.pot,n.line[1]],
        ['ChipEV',80,...(i?['LJ','SB',46,'X-R11.5']:['CO','BTN',44.5,'R11.1'])]);
      assert.ok(JSON.parse(deals[k].players[b.actor].rows).some(([c,w])=>c===combo&&w>=.005));
    }
    const args=lessonEquity(l);
    assert.ok(equityPath(...args));
    const {current}=replySizes(args[0],'LJ',args[5],args[6]);
    assert.deepEqual([current.id,current.reason],[child,'']);
  }
});

test('the original QQ price lesson now has real JJ and TT calls at both prices',()=>{
  const lesson=flopFourLessons.find(l=>l.id==='flop-four-price');
  const figures=new Set(lesson.sections.at(-1).paragraphs.join(' ').match(/[\d.]+%/g));
  for(const rank of ['J','T']){
    const calls=kings.map(id=>{
      const set=raw(id).filter(({c})=>c[0]===rank&&c[2]===rank);
      return round(sum(set,r=>r.w*r.call)/sum(set,r=>r.w)/1000);
    });
    assert.equal(calls[0],100);
    assert.ok(figures.has(calls[1]+'%'),rank+' small blind response');
  }
});

test('on K72 the main folds leave QQ less equity, and confront JJ with a different value density',()=>{
  const [price,calls,bets,raises]=values(0);
  assert.deepEqual(price,[34.2,64.8,65.8,31.2,49.8,36.6]);
  assert.deepEqual(calls,[100,16.9,100,6.5,100,2.7]);
  assert.deepEqual(bets,[28.2,44.8,10.3,2.6,27.3,31]);
  assert.deepEqual(raises,[.1,31.5,54.2,12.1]);
  for(const [i,id] of kings.entries()){
    const bet=JSON.parse(deals[id].players[nodes[nodes[id].parent].actor].rows)
      .filter(([c])=>!c.includes('Jd')&&!c.includes('Jc'));
    const strongest=bet.filter(([c])=>c[0]==='A'&&'AK'.includes(c[2]));
    assert.equal(round(100*sum(strongest,x=>x[1])/sum(bet,x=>x[1])),bets[i]);
    const opp=raw(id,'QhQc').filter(r=>r.call>0);
    const q=showdownRates('Ks7d2h','QhQc',opp.map(r=>r.c));
    const weights=opp.map(r=>r.w*r.call);
    assert.equal(round(100*weights.reduce((s,w,j)=>s+w*q[j],0)/sum(weights,w=>w)),price[4+i]);
  }
  const kq=hero=>raw(kings[1],hero).filter(r=>r.c[0]==='K'&&r.c[2]==='Q'&&r.raise>0);
  assert.deepEqual(kq('QhQc').map(r=>r.c),['KdQd']);
  assert.deepEqual(new Set(kq('QsQc').map(r=>r.c)),new Set(['KdQd','KhQh']));
});

test('a call of the shove uses the remaining stack, excludes small raises, and counts only compatible combos',()=>{
  const [prices,mix,hearts,sensitivity]=values(1);
  assert.deepEqual(prices,[36.021,24.784,32.778,28.689,29.477,28.704]);
  assert.deepEqual(mix,[38.7,42.1,31.5,21.6,.1,21.8]);
  assert.deepEqual(hearts,[24.2,28.7,28.4,17.7,47.1,37.2]);
  assert.deepEqual(sensitivity,[-.02,-5.21,7.43,.62]);
  for(const [i,id] of queens.entries()){
    const stack=i?58:59,bet=i?11.5:11.1,final=(i?46:44.5)+2*stack;
    assert.equal(round(100*(stack-bet)/final,3),prices[4+i]);
    const pushes=raw(id,'AsKs').filter(r=>r.jam>0);
    const wins=showdownRates('QhQd6h','AsKs',pushes.map(r=>r.c));
    function run(skip){
      let mass=0,award=0;
      for(const [j,{c,w,jam}] of pushes.entries()){
        if(c===skip)continue;
        mass+=w*jam;
        award+=w*jam*wins[j];
      }
      return award/mass;
    }
    assert.equal(round(100*run(),3),prices[2+i]);
    if(i===1){
      const whatIf=['','AhJh','AcQc','ThTd'].map(c=>round(final*run(c)-(stack-bet),2));
      assert.deepEqual(whatIf,sensitivity);
    }
  }
});

test('the combined SB raise total reconciles with the narrower shove, and holding the ace of hearts reverses its effect on AA',()=>{
  const {sections,resolution}=lessons[1];
  const percents=s=>new Set([...s.matchAll(/(\d+(?:\.\d+)?)%/g)].map(m=>+m[1]));
  const first=percents(sections[0].paragraphs.join(' '));
  const sb=raw(queens[1],'AsKs');
  for(const f of [r=>r.raise,r=>r.jam,r=>r.raise+r.jam]){
    const rate=round(sum(sb,r=>r.w*f(r))/sum(sb,r=>r.w)/1000,2);
    assert.ok(first.has(rate),'SB action weight '+rate);
  }
  const comparison=percents(resolution);
  for(const [i,id] of queens.entries()){
    const equities=['AsAd','AhAd'].map(hero=>{
      const opp=raw(id,hero).filter(r=>r.jam);
      const total=sum(opp,r=>r.w*r.jam);
      const aq=opp.filter(r=>r.c[0]==='A'&&r.c[2]==='Q');
      const trips=round(100*sum(aq,r=>r.w*r.jam)/total);
      if(i===1)assert.ok(comparison.has(trips),'AQ in SB shove vs '+hero);
      else assert.ok(trips<.2);
      const wins=showdownRates('QhQd6h',hero,opp.map(r=>r.c));
      const chips=opp.reduce((s,r,k)=>s+r.w*r.jam*wins[k],0);
      const eq=round(100*chips/total);
      assert.ok(comparison.has(eq));
      return eq;
    });
    assert.equal(equities[1]>equities[0],i===0);
  }
});

test('on QQ6 the blind shoves and the preflop four-bettor is the one considering a call',()=>{
  const lesson=lessons.find(l=>l.id==='four-boundary-queens');
  const sb=nodes[queens[1]],lj=nodes[sb.parent];
  assert.deepEqual([lj.actor,sb.actor],['LJ','SB']);
  const text=lesson.sections[1].paragraphs.join(' ');
  assert.ok(text.includes(lj.actor));
  assert.doesNotMatch(text,/小盲(?:比較|更)?適合跟注/);
  const [eq]=showdownRates(sb.board,'AsKs',['AcQc']);
  assert.ok(text.includes(round(100*eq)+'%'));
});
