import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {replyEquity} from './study/reply-equity.js';
import {replySizes} from './study/reply-sizes.js';
import {showdownRates} from './study/runout.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import thin from './study/thin-replies.json' with {type:'json'};
import {turnPriceBlinds as lessons} from './study/content/turn/turn-price-blinds.js';

const srp='F-F-F-F-F-F-R3.5-C',iso='F-F-F-F-F-F-C-R3.5-C',limp='F-F-F-F-F-F-C-X';
const dry='Ad6s2h9c',wet='7d6c5c9c';
const stab='c30-SB-Ad6s2h-B-C-9c-X-vs-R6',barrel='iso-Ad6s2h-X-vs-R2-C-9c-X-vs-R6';
const small='c30-SB-Ad6s2h-B-C-9c-vs-R1p2',half='c30-SB-Ad6s2h-vs-R4-C-9c-vs-R8';
const open='c30-SB-7d6c5c-X-X-9c-vs-R2',isolate='iso-7d6c5c-X-X-9c-vs-R2';
const overbet='limp-Ad6s2h-vs-R1-C-9c-vs-R7p5',pot='limp-7d6c5c-X-vs-R2-C-9c-X-vs-R7';
const shove='iso-7d6c5c-vs-R6-C-9c-vs-RAI',quarter='iso-7d6c5c-vs-R6-C-9c-X-vs-R5';
const scenes=[
  [stab,srp,dry,'R2-C','X-R6','BB',12,6,['7h7c']],
  [barrel,iso,dry,'X-R2-C','X-R6','BB',12,6,['7h7c']],
  [small,srp,dry,'R2-C','R1.2','SB',12,1.2,['4s3s','AsQs']],
  [half,srp,dry,'R4-C','R8','SB',16,8,['4s3s','AsQs']],
  [open,srp,wet,'X-X','R2','SB',8,2,['9d4d']],
  [isolate,iso,wet,'X-X','R2','SB',8,2,['9d4d']],
  [overbet,limp,dry,'R1-C','R7.5','SB',5,7.5,['AhJs','9s6h','5c4h']],
  [pot,limp,wet,'X-R2-C','X-R7','BB',7,7,['Ac4c','Ac7c','Kc4c','Kc7c']],
  [shove,iso,wet,'R6-C','RAI','SB',20,20.5,['Kd7c','9d7c']],
  [quarter,iso,wet,'R6-C','X-R5','BB',20,5,['AdAc','Ah4d']],
];
const cases=[
  ['sevens',stab,'7h7c','77',barrel],
  ['gutshot',half,'4s3s','43s',small],
  ['nine-four',isolate,'9d4d','94s',open],
  ['overbet',overbet,'AhJs','AJo'],
  ['flush',pot,'Ac4c','A4s'],
  ['jam',shove,'Kd7c','K7o',quarter],
];
const parent=id=>nodes[id].parent;
const close=(actual,expected,tol=1e-6)=>assert.ok(Math.abs(actual-expected)<tol,actual+' vs '+expected);
const move=(id,c,code,key='ev')=>suitDecision(id,c)[key][nodes[id].actions.findIndex(a=>a.code===code)];
const live=(id,seat,c)=>jointDeal(id).find(s=>s.pos===seat).rows.filter(r=>
  !r.combo.includes(c.slice(0,2))&&!r.combo.includes(c.slice(2)));

// Independently pair the bettor with each possible defender. Keep tiny
// reaches, and deal every legal river before splitting the pot by action.
test('ten exact prices, including both directions of the same turn, retain all 44 rivers and fractional replies',()=>{
  for(const [id,pre,board,flop,turn,hero,pot,price,examples] of scenes){
    const n=nodes[id],from=parent(id);
    assert.deepEqual(n.line,[pre,flop,turn]);
    assert.deepEqual([n.mode,n.depth,n.board,n.actor],['ChipEV',30,board,hero==='BB'?'SB':'BB']);
    assert.equal(nodes[from].actor,hero);
    assert.equal(nodes[from].pot,pot);
    assert.equal(n.pot,pot+price);
    const frequencies=new Map(suitDecisions(id).map(r=>[r.combo,r.freq]));
    for(const [c,,...rates] of thin[id].rows)frequencies.set(c,rates);
    for(const c of examples){
      const menu=replySizes(from,hero,c,id);
      assert.ok(menu&&!menu.current.reason,c+' at '+id);
      const r=replyEquity(id,c);
      assert.equal(r.runouts,44);
      const rivals=live(id,n.actor,c),rates=showdownRates(board,c,rivals.map(t=>t.combo));
      for(const [j,{mass,equity}] of r.actions.entries()){
        let w=0,won=0;
        for(const [k,t] of rivals.entries()){
          const share=t.reach*frequencies.get(t.combo)[j];
          w+=share;
          won+=share*rates[k];
        }
        close(mass,w);
        if(w)close(equity,won/w,.0000051);
        else assert.equal(equity,null);
      }
    }
  }
});

const article=key=>lessons.find(l=>l.id==='turn-price-blinds-'+key);
const figures=key=>article(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
test('each lesson opens on the exact priced physical combo and keeps all comparisons on the same board',()=>{
  assert.equal(lessons.length,cases.length);
  for(const [key,id,c,hand,...more] of cases){
    const l=article(key),from=parent(id);
    assert.deepEqual(l.replyStudy,{id,combo:c});
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[from,from,hand]);
    assert.deepEqual(new Set(l.nodeIds),new Set([id,...more].flatMap(k=>[parent(k),k])));
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[c]);
    const path=actorChart(from,hand,c);
    assert.ok(path);
    assert.equal(equityPath(...lessonEquity(l)),path+'/'+id);
    for(const {paragraphs,chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get&&chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5&&chart.rows.every(([name,n])=>name&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('77 can bet the same 6bb more often despite getting fewer calls',()=>{
  assert.deepEqual(figures('sevens'),[
    [55.5,99.9,43.4,.1],[50.4,53.5,28.3,30.2],[35.4,99.4,100,1.8],[.008,.094,.004,.041],
  ]);
  assert.ok(replyEquity(stab,'7h7c').call.share>replyEquity(barrel,'7h7c').call.share);
  assert.ok(move(stab,'4c3c','R13.9')>1.6&&move(barrel,'4c3c','R13.9')<0);
  const [high,draw]=showdownRates(dry,'7h7c',['KsQh','4c3c']);
  close(high*44,38);close(draw*44,40);
});

test('free showdown and real call value reverse on a half-pot turn bet',()=>{
  assert.deepEqual(figures('gutshot'),[
    [8.4,96.7,3.7,95.2],[6.7,32.2,27.5,1.5],[15,39.8,39.4,41.1],
    [-3.19,1.121,4.75,.046],[9.1,0,50,77.3],
  ]);
  for(const c of ['4c3c','KhQh']){
    const bets=live(half,'SB',c),wins=showdownRates(dry,c,bets.map(r=>r.combo));
    const eq=bets.reduce((n,r,j)=>n+r.reach*wins[j],0)/bets.reduce((n,r)=>n+r.reach,0);
    close(eq,jointDeal(half)[0].rows.find(r=>r.combo===c).equity);
  }
  assert.equal(move(half,'4c3c','C','freq'),1);
  assert.ok(move(half,'4c3c','C')>move(half,'KhQh','C'));
});

test('reaching the turn and choosing a size have separate denominators for 94s',()=>{
  assert.deepEqual(figures('nine-four'),[
    [25.2,99.4],[.7831,.1973,.0882,.0876],[51.1,51.5,35.7,38.9],
    [84.1,20.5,15.9,0],[.001,.043,-.099,-.033],
  ]);
  for(const [id,flop,dealShare] of [[open,'c30-SB-7d6c5c',.0058444],[isolate,'iso-7d6c5c',.0015088]]){
    const c='9d4d',turn=suitDecision(parent(id),c);
    close(turn.reach,suitDecision(flop,c).reach*move(flop,c,'X','freq'));
    const bet=jointDeal(id)[1].rows.find(r=>r.combo===c);
    close(bet.reach,turn.reach*move(parent(id),c,'R2','freq'));
    close(bet.p,dealShare);
    assert.ok(move(id,'Jd7h','C','freq')>.98&&move(id,'KdQh','F','freq')>.98);
  }
});

test('the 150% bet keeps nines but only some sixes and the best kicker on bottom pair',()=>{
  assert.deepEqual(figures('overbet'),[
    [40.2,36.4],[52.46,36.3,44.33,30.87],[99.3,8.6,0,100],[.071,-.002,-.143,.199],[.006,.031,-.002],
  ]);
  assert.equal(move(overbet,'Ks8h','F','freq'),1);
  assert.ok(move(overbet,'Ks8h','C')< -2.88);
  assert.ok(suitDecision(overbet,'Kc2c').equity<suitDecision(overbet,'8c6c').equity);
  assert.equal(move(parent(overbet),'5c4h','R7.5','freq'),.832);
});

test('the 7 of clubs removes more calls while the 4 removes more check-raises',()=>{
  assert.deepEqual(figures('flush'),[
    [96.1,37.1,95.2,44.3],[45.3,39.4,46.2,40.7],
    [8.756,.138,.428,1.143],[100,58.2,7.8,0],[.345,.005,.269,-.004],
  ]);
  const [straightFlush,oneOut]=showdownRates(wet,'Ac4c',['8c7c','Td7c']);
  assert.equal(straightFlush,0);close(oneOut*44,43);
  assert.equal(move(pot,'8c7c','C','freq'),1);
  const withoutSeven=replyEquity(pot,'Ac4c'),withSeven=replyEquity(pot,'Ac7c');
  close(withoutSeven.call.mass-withSeven.call.mass,8.328,.001);
  close(withSeven.raise.mass-withoutSeven.raise.mass,1.005,.001);
});

test('a shove closes the action and a check-shove changes the price for the player who already bet 5bb',()=>{
  assert.deepEqual(figures('jam'),[
    [8.64,-2.84,8.9,3.89],[5.61,5.81,12.38,12.79],
    [33.617,34.328,51.723,33.474],[.1867,.2771,.0976,.0457],[8.45,-9.12],
  ]);
  for(const c of ['Kd7c','9d7c']){
    const {fold,call}=replyEquity(shove,c);
    close(move(parent(shove),c,'RAI'),20*fold.share+(61*call.equity-20.5)*call.share,.001);
  }
  // Solver EVs are rounded separately. Test each stored value and the
  // independently dealt price at the four decimals used for the boundary.
  for(const [c,ev] of [['AsAh',.00664],['AhAd',.44033],['AdAc',11.05074],['KhKd',-.08101]]){
    const bets=live(shove,'SB',c),rates=showdownRates(wet,c,bets.map(r=>r.combo));
    const mean=bets.reduce((s,r,i)=>s+r.reach*(61*rates[i]-20.5),0)/bets.reduce((s,r)=>s+r.reach,0);
    assert.equal(move(shove,c,'C'),ev);
    assert.equal(+mean.toFixed(4),+ev.toFixed(4));
  }
  assert.deepEqual(nodes[quarter].actions.map(a=>a.code),['F','C','RAI']);
  // The larger A7 share comes from arriving more often, even though the
  // spade ace shoves less often once it gets here.
  const arrival=c=>suitDecision(parent(shove),c).reach;
  assert.ok(arrival('As7c')>arrival('Ad7c'));
  assert.deepEqual(['As7c','Ad7c'].map(c=>move(parent(shove),c,'RAI','freq')),[.894,.984]);
});
