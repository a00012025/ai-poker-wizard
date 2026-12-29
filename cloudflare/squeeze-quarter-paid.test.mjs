import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {boardText} from './study/notation.js';

const callers=['sq25-CO-RAI-BTN','sq25-CO-RAI-BB','sq25-SB-RAI-BB'];
const round=x=>+x.toFixed(2);
function rows(slug,start,holding){
  const key='squeeze-quarter-paid-'+slug,entry=articleById.get(key);
  assert.ok(entry,key);
  const l=entry.lesson,md=articleText(entry);
  assert.equal(lessonStudy(l).controls.nodeIds[0],start);
  assert.equal(l.holding,holding);
  assert.equal(l.focus,handClass(holding));
  assert.ok(l.intro.includes(boardText(holding)));
  for(const id of l.nodeIds){
    const n=nodes[id];
    assert.equal(n.mode,'ChipEV',id);
    assert.deepEqual(n.stacks,Array(8).fill(25),id);
    assert.ok(n.hands[l.focusByNode?.[id]??l.focus]?.reach>0,id);
    assert.ok(md.includes('/spot/'+id),id);
  }
  return l.sections.map(({chart:c,paragraphs})=>{
    assert.ok(c.after<paragraphs.length&&md.includes(c.label)&&md.includes(c.insight));
    return c.rows.map(([label,x])=>{
      assert.ok(Number.isFinite(x)&&md.includes('- '+label+'　'+Number(x.toFixed(5))),label);
      return x;
    });
  });
}

// Independently deal the two opponents in order. These are first decisions
// with all 169 classes and no earlier contribution beyond the forced blinds.
function pairings(caller,holding=['Js','Jd']){
  const paid=nodes[caller],jam=nodes[paid.parent];
  const cards=[...'23456789TJQKA'].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!holding.includes(c));
  function choices(n,action){
    const all=[],i=n.actions.findIndex(a=>a.code===action);
    for(const [j,a] of cards.entries())for(const b of cards.slice(j+1)){
      // The published CO 77 weight is 6.03. Split that mass over its six
      // legal deals instead of treating its action frequency as its mass.
      const hand=handClass(a+b),{freq,reach}=n.hands[hand];
      const size=hand.length===2?6:hand[2]==='s'?4:12;
      const p=freq[i]*reach/size;
      if(p)all.push({a,b,hand,p});
    }
    return all;
  }
  const x=choices(jam,'RAI'),y=choices(paid,'C');
  const high=({hand})=>['AA','KK','QQ'].includes(hand);
  const bigger=hands=>100*hands.filter(high).reduce((s,h)=>s+h.p,0)/hands.reduce((s,h)=>s+h.p,0);
  let mass=0,over=0,bothAK=0,tens=0,jacks=0,larger=0;
  const above=h=>h[0]===h[1]&&'23456789TJQKA'.indexOf(h[0])>'23456789TJQKA'.indexOf(holding[0][0]);
  for(const a of x)for(const b of y){
    if([a.a,a.b].some(c=>c===b.a||c===b.b))continue;
    const w=a.p*b.p;
    mass+=w;
    if(high(a)||high(b))over+=w;
    if(above(a.hand)||above(b.hand))larger+=w;
    if(b.hand==='TT')tens+=w;
    if(b.hand==='JJ')jacks+=w;
    if(a.hand.startsWith('AK')&&b.hand.startsWith('AK'))bothAK+=w;
  }
  return {size:y.length,fromJam:round(bigger(x)),fromCall:round(bigger(y)),
    tens:round(100*tens/mass),jacks:round(100*jacks/mass),larger:round(100*larger/mass),
    mass:round(mass),over:round(100*over/mass),bothAK:round(100*bothAK/mass)};
}

test('the extra caller changes the risk for JJ after excluding both opponents’ shared cards',()=>{
  const r=rows('jacks','quarter-CO-BTN-paid-UTG+1','JsJd');
  assert.ok(articleById.get('squeeze-quarter-paid-jacks').lesson.nodeIds.includes('c25-UTG+1'));
  const deals=callers.map(k=>pairings(k));
  assert.deepEqual(r[0],[deals[0].fromJam,deals[2].fromJam]);
  assert.deepEqual(r[1],deals.flatMap(({size},i)=>[[46,50,68][i],size]));
  assert.deepEqual(r[2],deals.map(d=>d.fromCall));
  // AA, KK and AK lose 3, 3 and 7 combinations to a specific AKo.
  assert.deepEqual(r[3],[41,41-3-3-7]);
  assert.deepEqual(r[4],deals.map(d=>d.mass));
  assert.deepEqual(r[5],deals.map(d=>d.over));
  assert.deepEqual(r[6],deals.map(d=>d.bothAK));
  // The original flat stays at 2.1bb. A participating blind has already paid.
  assert.deepEqual(r[7],[1.5,.5,0].map(blinds=>round(100*22.9/(75+2.1+1+blinds))));
});

const fromButton='quarter-CO-BTN-paid-';
const [small,big]=['SB','BB'].map(seat=>fromButton+seat);
const act=(id,h,code,metric)=>{
  const n=nodes[id];
  return n.hands[h][metric][n.actions.findIndex(a=>a.code===code)];
};
const gain=(id,h)=>+(act(id,h,'C','ev')-act(id,h,'F','ev')).toFixed(5);
const callRate=(id,h)=>round(100*act(id,h,'C','freq'));

test('one BTN call makes AKs mix in both blinds with opposite signs on the small reported gaps',()=>{
  const r=rows('blinds',small,'AsKs');
  const ids=[small,big];
  assert.deepEqual(ids.map(k=>nodes[k].line[0]),['F-R2.1-F-C-RAI-C','F-R2.1-F-C-RAI-C-F']);
  assert.deepEqual(r[0],[24.5,24].flatMap(x=>[31.7,56.7].map(p=>round(100*x/(p+x)))));
  const fromBoth=hs=>hs.flatMap(h=>ids.map(id=>gain(id,h)));
  assert.deepEqual(r[1],['SB','BB'].flatMap((s,i)=>[gain('sq25-CO-RAI-'+s,'AKo'),gain(ids[i],'AKo')]));
  assert.deepEqual(r[2],[3,6,2,7]); // AKs and AKo left after AsKs or AsKd
  assert.deepEqual(r[3],ids.map(id=>callRate(id,'AKs')));
  assert.deepEqual(r[4],fromBoth(['AKs','AKo','AQs']));
  assert.ok(r[3][0]<r[3][1]&&r[4][0]>0&&r[4][1]<0);
  const pairs=['T','J'].map(rank=>pairings(callers[0],[rank+'s',rank+'d']));
  assert.deepEqual(r[5],pairs.flatMap(q=>[q.tens,q.jacks]));
  assert.deepEqual(r[6],fromBoth(['TT','JJ']));
  assert.deepEqual(ids.map(k=>['TT','JJ'].map(h=>callRate(k,h))),[[0,100],[0,100]]);
});

test('the A-high illustration can actually be dealt after CO jams AQo and BTN calls TT',()=>{
  const s=articleById.get('squeeze-quarter-paid-blinds').lesson.sections[1];
  const cards=['AsKd','AdQs','ThTc','AcTd3h'];
  assert.equal(new Set(cards.join('').match(/../g)).size,9);
  for(const x of cards)assert.ok(s.paragraphs.join('').includes(boardText(x)),x);
  const btn=callers[0];
  assert.ok(act(nodes[btn].parent,handClass(cards[1]),'RAI','freq')>0);
  assert.equal(callRate(btn,handClass(cards[2])),100);
});

const paths=[fromButton,'quarter-CO-BB-paid-','quarter-SB-BB-paid-'];
const opens=paths.map(p=>p+'UTG+1');
const flats=paths.map((p,i)=>p+(i===2?'CO':'HJ'));
const histories=['F-R2.1-F-C-RAI-C-F-F','F-R2.1-F-C-RAI-F-F-C','F-R2.1-F-F-C-F-RAI-C'];

test('after one person calls, only the blind squeeze keeps all 18 additional TT and AKo',()=>{
  const r=rows('tens',opens[0],'TsTd');
  assert.deepEqual(opens.map(id=>nodes[id].line[0]),histories);
  const compare=hh=>hh.flatMap(h=>opens.map(k=>gain(k,h)));
  assert.deepEqual(r[0],compare(['JJ','TT']));
  const common=['AA','KK','QQ','JJ','AKs'];
  for(const [i,id] of opens.entries()){
    const reach=Object.values(nodes[id].hands).reduce((t,h)=>t+h.reach,0);
    assert.equal(+reach.toFixed(3),274.128);
    const keeps=Object.keys(nodes[id].hands).filter(h=>callRate(id,h)>0);
    assert.deepEqual(keeps.sort(),(i===2?[...common,'TT','AKo']:[...common]).sort());
    assert.ok(keeps.every(h=>callRate(id,h)===100));
  }
  assert.deepEqual(r[1],[28,28,46]);
  assert.deepEqual(r[2],callers.map(k=>pairings(k,['Ts','Td']).larger));
  assert.deepEqual(r[3],callers.map(k=>pairings(k,['9s','9d']).larger));
  assert.deepEqual(r[4],compare(['99','TT']));
  // AsKd removes 1 suited and 3 offsuit AQ, and leaves three kings and aces.
  assert.deepEqual(r[5],[0,9,3,9,12,9]);
  assert.deepEqual(r[6],compare(['AKo','AQs']));
  assert.deepEqual(r[7],opens.map(k=>callRate(k,'AKs')));
});

const earlyFlat=['HJ','CO'].map(p=>'d25-UTG+1-'+p+'-2');
const original='sq25-CO-RAI-UTG+1';
const withTT=[original+'-C',...flats.slice(0,2)];

test('only closing the action in a three-way pot allows converting the EV gap to a share',()=>{
  const r=rows('last',flats[0],'TsTd');
  assert.deepEqual(r[0],earlyFlat.map(id=>callRate(id,'TT')));
  assert.equal(r[0][1],0);
  assert.equal(nodes[flats[2]].hands.TT,undefined);
  assert.deepEqual(flats.map(k=>nodes[k].line[0]),histories.map(h=>h+'-F'));
  assert.equal(nodes[withTT[0]].line[0],'F-R2.1-F-C-RAI-F-F-F-C');
  // Uncalled opening chips are dead only when UTG+1 folds. Blinds in a
  // 25bb stack are already counted once and cannot be added to the pot again.
  const pots=[77.5,79.6,78.6,78.1];
  assert.deepEqual([withTT[0],...flats].map(k=>round(nodes[k].pot+22.9)),pots);
  assert.deepEqual(r[1],pots.slice(0,3).map(p=>round(2290/p)));
  assert.deepEqual(r[2],[60.18,41,45].map(c=>round(2400/c)));
  assert.deepEqual(r[3],withTT.flatMap(id=>[act(id,'TT','C','ev'),act(id,'TT','F','ev')]));
  assert.deepEqual(withTT.map(id=>callRate(id,'TT')),[100,0,0]);
  const split=(id,h,pot)=>round(100*(22.9+gain(id,h))/pot);
  assert.deepEqual(r[4],withTT.map((k,i)=>split(k,'TT',pots[i])));
  assert.deepEqual(r[4],[31.53,27.25,28.48]);
  assert.deepEqual(r[5],['99','JJ'].flatMap(h=>flats.map((k,i)=>split(k,h,pots[i+1]))));
  assert.ok(r[5][2]<2290/pots[3]);
  assert.deepEqual(r[6],['99','AQs'].flatMap(h=>flats.map(k=>gain(k,h))));
  const kept=['JJ','QQ','KK','AA'];
  for(const id of flats){
    const hs=Object.keys(nodes[id].hands);
    assert.deepEqual(hs.filter(h=>callRate(id,h)>0).sort(),[...kept].sort());
    assert.ok(kept.every(h=>callRate(id,h)===100));
    assert.ok(!hs.includes('AKo')&&!hs.includes('AKs'));
  }
  const seats=[flats[0],flats[2]];
  assert.deepEqual(r[7],seats.flatMap(id=>kept.map(h=>nodes[id].hands[h].reach)));
  assert.deepEqual(r[8],seats.map(id=>{
    const sum=cards=>cards.reduce((t,h)=>t+nodes[id].hands[h].reach,0);
    return round(100*sum(kept)/sum(Object.keys(nodes[id].hands)));
  }));
});

test('the opener’s AQ can still win with spades, even with AQ also in the big blind',()=>{
  const s=articleById.get('squeeze-quarter-paid-tens').lesson.sections[6].paragraphs.join('');
  const cards=['8h8c','AdQc','AsQs','Ac7s2h','4s','6s'];
  for(const c of cards)assert.ok(s.includes(boardText(c)));
  const example=cards.join('').match(/../g);
  assert.equal(new Set(example).size,11);
  assert.equal(example.filter(card=>card.endsWith('s')).length,5);
  assert.ok(act(nodes[callers[2]].parent,'88','RAI','freq')>0);
  assert.equal(callRate(callers[2],'AQo'),100);
});
