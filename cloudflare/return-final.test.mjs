import test from 'node:test';
import assert from 'node:assert/strict';
import {returnFinal} from './study/content/final/return-final.js';
import {thirdIds} from './study/third.js';
import nodes from './study/data.js';
import payout from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes,ranks,handClass} from './study/hand-classes.js';
import {events} from './study/notation.js';
import {replyPrice} from './study/third-replies.js';

const chip=7979,even=17658,near=17657,bubble=11617,pko=17138;
const at=(key,slot)=>nodes['cold-'+key+'-'+slot];
const article=slug=>returnFinal.find(l=>l.id==='return-final-'+slug);
const figure=(slug,i)=>article(slug).sections[i].chart.rows.map(([,x])=>x);
const round=(x,d=2)=>+x.toFixed(d);
const price=n=>replyPrice({n,moves:events(n)});
const size=hand=>hand.length===2?6:hand[2]==='s'?4:12;

// Independent of the UI's blocker formula. Enumerate the other player's
// 1,225 possible physical holdings and keep prior reach separate from the
// action mix. A frequency can be published as a fraction of the whole class.
function pushed(key,slot,hero){
  const n=at(key,slot),col=n.actions.findIndex(a=>a.jam&&a.code.startsWith('R'));
  assert.ok(col>=0);
  const hole=[hero[0]+'s',hero[1]+(hero[2]==='s'?'s':'h')];
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!hole.includes(c));
  const matrix=showdown.matrix[classes.indexOf(hero)];
  let total=0,won=0;
  const counts={};
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1)){
    const name=handClass(a+b),hand=n.hands[name],j=classes.indexOf(name);
    if(!hand){
      assert.equal(n.mass[j],0,name);
      continue;
    }
    const sum=hand.freq.reduce((s,f)=>s+f,0);
    const w=hand.reach/size(name)*hand.freq[col]/(Math.abs(1-sum)<.00005?1:sum);
    counts[name]=(counts[name]||0)+w;
    total+=w;
    won+=w*matrix[j]/10000;
  }
  return {counts,eq:round(100*won/total),total};
}

test('all four final-table studies open a real hand at the matching seat, price and stack distribution',()=>{
  const cases=[
    ['two-calls',even,'CO-jam-BB','AQs',chip,'BB',34],
    ['shorter',near,'CO-jam-back','AJs',bubble,'CO',38],
    ['ace-ten',even,'CO-catch','ATo',chip,'SB',38],
    ['bounty',pko,'CO-catch','AJo',near,'SB',31],
  ];
  assert.equal(returnFinal.length,cases.length);
  for(const [slug,table,slot,hand,peer,actor,pot] of cases){
    const l=article(slug),ids=thirdIds(l.thirdStudy.split('/'));
    assert.deepEqual(ids.map(id=>nodes[id]),[at(table,slot),at(peer,slot)]);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    assert.ok(l.nodeIds.every(id=>nodes[id]),slug);
    assert.equal(l.focus,hand);
    assert.equal(l.thirdStudy.split('/')[3],hand);
    assert.equal(nodes[ids[0]].stage,'FT');
    assert.deepEqual(nodes[ids[0]].stacks,nodes[ids[1]].stacks);
    for(const id of ids){
      const n=nodes[id];
      assert.equal(n.actor,actor);
      assert.equal(n.pot,pot);
      assert.ok(n.hands[hand].reach>0);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([k,val])=>k&&Number.isFinite(val)));
      if(Array.isArray(chart.colors))assert.equal(chart.rows.length,chart.colors.length);
    }
  }
});

test('BB still has a player behind, while CO closes the action and pays 28bb for a 62bb pot',()=>{
  const bb=at(even,'CO-jam-BB'),co=at(even,'CO-jam-back');
  assert.equal(price(bb),null);
  assert.deepEqual(price(co),{paid:2,cost:28,refund:0,final:62});
  assert.equal(bb.pot+bb.depth-1,63);
  assert.equal(bb.pot+bb.depth-1+co.depth-2,91);
  assert.deepEqual(figure('two-calls',0),[0,100,51.2,99.99]);
  assert.deepEqual(figure('two-calls',1),[7.7,3.25,28.15,12.57]);
  const hands=['AQs','TT','99','AQo'].map(h=>pushed(even,'CO-SB',h));
  assert.deepEqual(figure('two-calls',2),['AKo','AQo'].flatMap(h=>hands.slice(0,2).map(r=>round(r.counts[h]))));
  assert.deepEqual(figure('two-calls',3),hands.map(r=>r.eq));
  assert.deepEqual(figure('two-calls',4),[-.18936,.26845,-.49095,.00007]);
});

test('34bb effective shove refunds the unmatched 10 or 2 and risk premium is directional',()=>{
  for(const key of [bubble,near]){
    assert.deepEqual(price(at(key,'CO-jam-back')),{paid:2,cost:22,refund:10,final:50});
    assert.deepEqual(price(at(key,'BTN-jam-back')),{paid:2,cost:30,refund:2,final:66});
  }
  const ft=payout.find(t=>t.id==='t17657');
  const risks=[[4,6],[6,4],[5,6],[6,5]].map(([h,v])=>{
    const bf=ft.bf[h*8+v];
    return round(100*(bf/(bf+1)-.5));
  });
  assert.deepEqual(figure('shorter',0),risks);
  assert.deepEqual(figure('shorter',1),[37.35,99.98,93.74,0]);
  assert.deepEqual(figure('shorter',2),[10.16,28.35,.71,43.57]);
  assert.deepEqual(figure('shorter',3),[3.5316,.0009,.0018,9]);
  assert.deepEqual(figure('shorter',4),['AJs','AQo'].flatMap(h=>
    ['CO-SB','BTN-SB'].map(s=>pushed(near,s,h).eq)));
});

test('SB 6bb has already been paid, and a rare ChipEV ATo call cannot be counted as twelve hands',()=>{
  for(const key of [chip,even])assert.deepEqual(price(at(key,'CO-catch')),{paid:6,cost:24,refund:0,final:62});
  assert.deepEqual(figure('ace-ten',0),[4.18,52.65,98.72,0]);
  assert.equal(at(chip,'CO-catch').hands.ATo.reach,.5016);
  assert.equal(at(even,'CO-catch').hands.ATo.reach,6.318);
  const pools=[chip,even].map(key=>pushed(key,'CO-back','ATo'));
  const {ev}=at(chip,'CO-catch').hands.ATo;
  // A tiny difference from independent runouts puts the two estimates
  // on opposite sides of the chip threshold. Don't infer solver EV from it.
  assert.deepEqual([pools[0].eq,round(100*24/62),round(100*(24+ev[1]-ev[0])/62)],[38.46,38.71,38.88]);
  assert.deepEqual(figure('ace-ten',2),['23456789','JQK'].flatMap(kickers=>
    pools.map(({counts,total})=>round(100*[...kickers].reduce((sum,k)=>
      sum+(counts['A'+k+'s']||0)+(counts['A'+k+'o']||0),0)/total))));
  assert.deepEqual(figure('ace-ten',3),[...pools.map(r=>r.eq),51.87,53.96]);
  assert.deepEqual(figure('ace-ten',4),[-.67496,-1.92169,.50339,.4567]);
});

test('a covered 24bb CO can be eliminated, and the bounty is not chips in the pot',()=>{
  const n=at(pko,'CO-catch');
  assert.deepEqual(n.stacks.slice(-4),[24,32,36,34]);
  assert.equal(n.bounties[4],3.638);
  for(const key of [near,pko])assert.deepEqual(price(at(key,'CO-catch')),{paid:5,cost:19,refund:0,final:50});
  const explanation=article('bounty').sections[0].paragraphs.find(p=>p.includes(round(n.bounties[4])+'bb'));
  assert.equal(+explanation.match(/底池\D{0,5}(\d+)bb/)?.[1],n.pot);
  assert.equal(+explanation.match(/跟注後\D{0,6}(\d+)bb/)?.[1],price(n).final);
  assert.deepEqual(figure('bounty',0),[35.41,30,38.07,43.79]);
  assert.deepEqual(figure('bounty',1),[51.41,47.58,0,77.09]);
  assert.ok(!at(near,'CO-catch').hands['88']);
  assert.deepEqual(figure('bounty',2),['AJo','66'].flatMap(h=>[near,pko].map(key=>pushed(key,'CO-back',h).eq)));
  const hands=['AJo','66','77','88'];
  assert.deepEqual(figure('bounty',3),[37.81,99.91,99.99,100]);
  assert.deepEqual(figure('bounty',4),hands.map(h=>{
    const d=at(pko,'CO-SB').hands[h],c=n.hands[h];
    assert.equal(round(d.freq[2]*d.reach,4),c.reach);
    return round(c.reach*c.freq[1],3);
  }));
  assert.equal(round(9*n.hands.AJo.reach*n.hands.AJo.freq[1]/12),1.62);
});

test('removing the wheel aces hurts AQo while removing similarly many underpairs helps',()=>{
  const {counts}=pushed(even,'CO-SB','AQo');
  const matrix=showdown.matrix[classes.indexOf('AQo')];
  const weighted=omit=>{
    let total=0,won=0;
    for(const [name,w] of Object.entries(counts)){
      if(omit.includes(name))continue;
      total+=w;
      won+=w*matrix[classes.indexOf(name)]/10000;
    }
    return round(100*won/total);
  };
  assert.deepEqual(figure('two-calls',5),[[],['KJs','KJo'],['A2s','A3s','A4s','A5s'],['33','44','55','66']].map(weighted));
});

test('KJs and KTs get comparable fold equity from the two opponents but calling the open costs them different EV',()=>{
  assert.deepEqual(figure('shorter',5),[78.27,77.73,85.84,85.82]);
  const sb=at(near,'BTN-SB'),co=at(near,'CO-SB');
  assert.deepEqual([co,sb].flatMap(n=>['KJs','KTs'].map(h=>round(100*n.hands[h].freq[3]))),[94.54,21.46,100,7.29]);
  assert.deepEqual(['KJs','KTs'].map(h=>round(sb.hands[h].ev[3]-sb.hands[h].ev[1],5)),[.0033,-.00448]);
});

test('after SB raises to six, the chance of winning immediately depends on the actual blockers and both opponents folding',()=>{
  assert.deepEqual(figure('ace-ten',5),[29.83,54.5,27.97,51.76]);
  const sb=at(even,'CO-SB');
  assert.equal(sb.pot,4.5);
  assert.equal(round(4.5*.545-5.5*.455),-.05);
  assert.equal(sb.hands.ATo.ev[1],sb.hands.ATo.ev[2]);
});

test('77 and 88 reverse seats in the bounty example before removal and the jam-versus-call gap is conditional on opening',()=>{
  const co=at(pko,'CO-back');
  assert.deepEqual(figure('bounty',5),[76.34,8,80.44,99.98]);
  assert.deepEqual(['77','88'].map(h=>round(co.hands[h].ev[3]-co.hands[h].ev[1],5)),[-.00219,.02387]);
  assert.deepEqual([6,1].map(size=>round(size*at(pko,'CO-SB').hands['88'].freq[2])),[4.63,.77]);
});
