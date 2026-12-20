import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {classes,classSize,handClass,handFrequency,ranks} from './study/hand-classes.js';
import table from './study/showdown.json' with {type:'json'};
import {approachPatterns} from './study/content/icm/approach-patterns.js';

const seats=['UTG','UTG+1','LJ','HJ','CO','BTN','SB'];
const steps=['chip','250','180','160','152'];
const article=k=>approachPatterns.find(l=>l.id==='approach-patterns-'+k);
const values=k=>article(k).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,d=2)=>+x.toFixed(d);
const prices=n=>n.actions.map(a=>a.code==='RAI'?'R'+n.depth:a.code);
const size=n=>n.actions.filter(a=>a.code.startsWith('R')&&!a.jam).reduce((s,a)=>s+a.freq,0);
const push=n=>n.actions.find(a=>a.jam).freq;
const fixed=n=>String(prices(n[0]))===String(prices(n[4]));

// Visit the legal seat pairs directly. Do not weight a later seat more heavily
// because its opponent opens more often or there were fewer intervening folds.
function sample(){
  const pool=[];
  for(const track of ['equal','near','far'])for(const [i,actor] of seats.entries()){
    for(const opener of seats.slice(0,i)){
      const state=approachState(['approach',track,actor+'-'+opener,'250','AA','raise','chip']);
      const q=steps.map(step=>state.points.find(p=>p.step===step).node);
      for(const n of q){
        assert.equal(n.actor,actor);
        assert.equal(n.pot,4.5);
        assert.deepEqual(n.line[0].split('-'),seats.slice(0,i).map(s=>s===opener?'R2':'F'));
      }
      pool.push(q);
    }
  }
  return pool;
}
const all=sample();

// Count all legal opponent combos after suit removal, independently of the
// class-level card removal used to draw the charts.
function compare(id,hero,action,accept=()=>true){
  const n=nodes[id],col=n.actions.findIndex(a=>a.code===action);
  assert.ok(col>=0);
  const eq=table.matrix[classes.indexOf(handClass(hero))];
  const deck=[...ranks].flatMap(r=>[...'cdhs'].map(s=>r+s)).filter(c=>!hero.includes(c));
  assert.equal(deck.length,50);
  let mass=0,won=0;
  for(let i=0;i<deck.length;i++)for(let j=0;j<i;j++){
    const h=handClass(deck[i]+deck[j]),d=n.hands[h];
    if(!d||!accept(h))continue;
    const w=d.reach*handFrequency(h,d)[col]/classSize(h);
    mass+=w;
    won+=w*eq[classes.indexOf(h)]/10000;
  }
  return [round(mass),round(100*won/mass)];
}

test('each opening starts with the hand, price, pressure pair and remaining field of its first decision',()=>{
  assert.equal(approachPatterns.length,4);
  for(const [name,path,first,hand,hero,villain] of [
    ['quarter','equal/SB-BTN/250/ATo/raise/chip','cold-9648-BTN-SB','ATo',6,5],
    ['cover','near/CO-UTG/152/KQo/fold/250','od-11617-UTG-CO','KQo',4,0],
    ['shape','near/SB-LJ/152/A2s/raise/chip','od-11617-LJ-SB','A2s',6,2],
    ['jam','far/CO-HJ/152/44/jam/chip','od-11601-HJ-CO','44',4,3],
  ]){
    const l=article(name);
    assert.equal(l.approachStudy,'approach/'+path);
    const d=inspectApproach(approachState(l.approachStudy.split('/')));
    const ids=lessonSequence(l);
    assert.equal(ids[0],first);
    assert.equal(d.current.id,first);
    assert.equal(new Set(ids).size,ids.length);
    assert.equal(lessonExample(l,ids.map(id=>nodes[id]))(nodes[first]),hand);
    assert.equal(l.focus,hand);
    assert.deepEqual(l.pressurePreset,{track:d.track,remaining:+d.step,hero,villain});
    assert.deepEqual([d.current.hero,d.current.villain],[hero,villain]);
    assert.ok(d.primary.every(p=>ids.includes(p.id)&&p.reach>0&&!p.mix.approx));
    for(const {chart:c} of l.sections){
      assert.ok(c.insight&&c.rows.length>=2&&c.rows.length<=5);
      assert.ok(c.rows.every(([label,x])=>label&&Number.isFinite(x)));
      if(Array.isArray(c.colors))assert.equal(c.rows.length,c.colors.length);
    }
  }
});

test('fewer calls do not imply more raises including jams, even at identical ChipEV and 25% prices',()=>{
  const [changes,moves,ato,showdowns,costs,counts]=values('quarter');
  assert.equal(new Set(all.flat()).size,315);
  for(const [a,b] of all)assert.deepEqual(prices(a),prices(b));
  assert.deepEqual(changes,[63,63,57,50]);
  assert.equal(all.filter(([a,b])=>size(b)-size(a)>.005).length,changes[2]);
  assert.equal(all.filter(([a,b])=>size(b)+push(b)>size(a)+push(a)).length,changes[3]);
  assert.equal(all.filter(([a,b])=>b.actions[0].freq>a.actions[0].freq).length,changes[1]);
  assert.equal(all.filter(([a,b])=>size(b)>size(a)).length,62);
  assert.equal(all.filter(([a,b])=>b.depth===10&&size(b)>size(a)&&size(b)<.00001).length,5);
  assert.equal(all.filter(([a,,,,b])=>a.stacks.every(x=>x===30)&&b.actions[1].freq>a.actions[1].freq).length,11);
  assert.deepEqual(counts,[63,59,56,45]);
  assert.deepEqual(counts,steps.slice(1).map((_,i)=>all.filter(q=>q[i+1].actions[1].freq<q[0].actions[1].freq).length));
  assert.deepEqual(moves,[-4.61,4.87,-6.28,6.03]);
  assert.deepEqual(ato,[0,97.09,68.01,34.77,34.48]);
  assert.deepEqual(costs,[.00361,.03237,-.03605,-.00108]);
  const [bet,shove,catchJam]=['-back','-jam-back','-catch'].map(s=>'cold-9648-BTN'+s);
  assert.equal(nodes[bet].line[0],'F-F-F-F-F-R2-R6-F');
  assert.equal(nodes[shove].line[0],'F-F-F-F-F-R2-R30-F');
  assert.equal(nodes[catchJam].hands.ATo.freq[0],.822);
  assert.equal(nodes[catchJam].hands.ATo.ev[1],.00059);
  assert.equal(nodes[bet].hands.A9s.freq[1],1);
  assert.equal(nodes[shove].hands.A9s.freq[0],1);
  assert.deepEqual(showdowns,[54.54,45.68,31.8]);
  assert.deepEqual(showdowns,[compare(bet,'AsTd','C')[1],compare(bet,'AsTd','R30')[1],compare(shove,'AsTd','C')[1]]);
});

test('covering the opener and covering every player still live are different partitions',()=>{
  const [fold,pool,risk,cases,seats]=values('cover');
  const counts=[0,0,0,0],matched=counts.slice(),easier=counts.slice(),matchedEasier=counts.slice();
  for(const [,p,,,q] of all){
    const opener=q.stacks[q.line[0].split('-').indexOf('R2')];
    const behind=q.stacks.slice(q.positions.indexOf(q.actor)+1);
    const i=q.depth===opener?3:q.depth<opener?2:behind.some(x=>x>q.depth)?1:0;
    counts[i]++;
    if(String(prices(p))===String(prices(q))){
      matched[i]++;
      if(q.actions[0].freq<p.actions[0].freq)matchedEasier[i]++;
    }
    if(q.actions[0].freq<p.actions[0].freq)easier[i]++;
  }
  assert.deepEqual(counts,[11,8,23,21]);
  assert.deepEqual(matched,[3,3,14,1]);
  assert.deepEqual(matchedEasier.slice(0,2),[3,0]);
  assert.deepEqual(easier,[11,3,7,21]);
  assert.deepEqual(cases,easier);
  assert.deepEqual(fold,[0,0,50.13,94.91,90.62]);
  assert.deepEqual(pool,[36.05,9.95,24,24]);
  for(const [i,id] of ['i25a-UTG','t11617-UTG'].entries()){
    assert.equal(compare(id,'KsQd','R2',h=>/^[KQ][9TJ]/.test(h))[0],pool[i]);
    assert.equal(compare(id,'KsQd','R2',h=>/^A[KQ]/.test(h))[0],pool[i+2]);
    assert.deepEqual(compare(id,'KsQd','R2'),[[192.12,45.03],[103.18,38.21]][i]);
  }
  assert.deepEqual(risk,[7.36,10.42,5.48,3.09]);
  assert.deepEqual(seats,[-2.06,1.89,-1.4,-2.88]);
});

test('a steady non-shove frequency can replace middle pairs with low suited aces, with A5s as a counterexample',()=>{
  const [timeline,groups,cases,pairs,gaps,aces]=values('shape');
  const retained=all.filter(([p,,,,q])=>Math.min(size(p),size(q))>=.01&&Math.abs(size(p)-size(q))<=.005);
  assert.equal(retained.length,8);
  assert.equal(retained.filter(fixed).length,3);
  function subtotal(n,set){
    const index=n.actions.findIndex(a=>!a.jam&&a.code.startsWith('R'));
    assert.equal(n.actions.filter(a=>!a.jam&&a.code.startsWith('R')).length,1);
    return set.reduce((s,h)=>s+n.hands[h].reach*handFrequency(h,n.hands[h])[index],0);
  }
  const low=['A2s','A3s','A4s','A5s'],middle=['99','TT','JJ'];
  assert.deepEqual(cases,[2,6,8,8]);
  const changed=(q,j)=>subtotal(q[0],middle)-subtotal(q[j],middle)>1&&subtotal(q[j],low)-subtotal(q[0],low)>1;
  assert.deepEqual(cases,steps.slice(1).map((_,j)=>retained.filter(q=>changed(q,j+1)).length));
  assert.equal(all.filter(q=>changed(q,4)).length,38);
  assert.equal(all.filter(q=>q[0].stacks[6]===10&&changed(q,4)).length,1);
  assert.deepEqual(timeline,[8.62,9.67,9,8.79,9.06]);
  assert.deepEqual(groups,[14.7,6.1,.42,6.91]);
  assert.deepEqual(pairs,[100,98.26,0,0]);
  assert.deepEqual(gaps,[.00808,.00013,-.0068,-.01464]);
  assert.deepEqual(aces,[95.07,94.42,.01]);
  assert.deepEqual(prices(nodes['od-11617-LJ-SB']),['F','C','R7','R34']);
  assert.equal(nodes['od-11617-LJ-SB'].hands.A2s.ev[2],.02836);
  assert.equal(nodes['od-11617-LJ-SB'].hands.A5s.ev[2],.03312);
  assert.deepEqual(compare('t11617-LJ','As2s','R2'),[188.3,41.8]);
  assert.deepEqual(compare('t11617-LJ','As5s','R2'),[187.57,42.97]);
});

test('a 40bb cutoff risks only 25bb against this hijack, with two different sets of hands behind the same jam rate',()=>{
  const [timeline,main,whole,trial,ev,control]=values('jam');
  const active=all.filter(([p,,,,q])=>Math.min(push(p),push(q))>=.01);
  assert.equal(active.length,13);
  const similar=active.filter(([p,,,,q])=>Math.abs(push(p)-push(q))<=.005);
  assert.equal(similar.length,2);
  assert.equal(similar.filter(fixed).length,1);
  for(const q of similar){
    const [before,,,,after]=q;
    const common=after.actor==='CO';
    assert.equal(common,fixed(q));
    assert.deepEqual(q.map(n=>prices(n).at(-1)),Array(5).fill(common?'R25':'R20'));
    if(common)assert.deepEqual(after.stacks.slice(3),[25,40,20,10,15]);
    let left=0,right=0,overlap=0;
    for(const h of classes){
      const amount=n=>n.hands[h].reach*handFrequency(h,n.hands[h]).at(-1);
      const a=amount(before),b=amount(after);
      left+=a;
      right+=b;
      overlap+=Math.min(a,b);
    }
    assert.deepEqual([overlap,left-overlap,right-overlap].map(v=>round(v)),common?main:control);
  }
  assert.deepEqual(timeline,[4.8836,.0008,.0001,.0052,4.9669]);
  assert.deepEqual(main,[23.49,41.27,42.37]);
  assert.deepEqual(control,[61.96,25.25,21.32]);
  assert.deepEqual(whole,[48.83,55.95,43.31,65.04]);
  assert.deepEqual(trial,[35.04,35.86,24.86,38.79]);
  assert.deepEqual(ev,[.00033,-.00617,.02471,-.11176]);
  const core=['AA','KK','QQ','AKo','AKs'];
  for(const [i,h] of ['4s4c','8s8c','Ks9s','AdKh'].entries()){
    assert.equal(compare('t11601-HJ',h,'R2')[1],whole[i]);
    assert.deepEqual(compare('t11601-HJ',h,'R2',k=>core.includes(k)),[[34,34,27,21][i],trial[i]]);
  }
});
