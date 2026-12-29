import {replay} from './study/notation.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ringSingleGroups as topics} from './study/content/flop/ring-single-groups.js';
import {reportFor} from './study/links.js';
import nodes from './study/data.js';

const list=topics.flatMap(t=>t.list).filter(l=>l.id.startsWith('ring-single-'));
const lesson=slug=>{
  const l=list.find(l=>l.id==='ring-single-'+slug);
  assert.ok(l,'missing SRP lesson '+slug);
  return l;
};

test('80bb position reversal uses only non-blind openers facing a BB check',()=>{
  const l=lesson('button-aces');
  const data=l.sections.map(s=>s.chart.rows.map(([,v])=>v));
  assert.deepEqual(l.matchup,{depth:80,pot:'SRP',opener:'BTN',defender:'BB',role:'ip',family:'aceWet',spread:'matched'});
  assert.deepEqual(data[0],[80.05,78.23,77.64,77.98,75.21,71.12]);
  assert.deepEqual(data[1],[74.88,68.09,62.06,72.01,78.55,85.55]);
});

test('each SRP study links its precise call price and positive opening and defending combinations',async()=>{
  const {articleText}=await import('./study/documents.js');
  const {readerData}=await import('./study/reader.js');
  const seen=new Set();
  for(const l of list){
    const {nodeIds:[call,open],examples}=readerData(l).lesson;
    const report=reportFor(call),m=l.matchup;
    assert.equal(nodes[call].parent,open,l.id);
    assert.ok(!seen.has(call),call);
    seen.add(call);
    for(const k of ['depth','opener','defender','pot'])assert.equal(report[k],m[k],l.id);
    const price=report.line.split('-').find(a=>a.startsWith('R'));
    for(const [i,id,action] of [[0,call,'C'],[1,open,price]]){
      const n=nodes[id],hand=examples[i];
      assert.ok(n.hands[hand].freq[n.actions.findIndex(x=>x.code===action)]>0,l.id+' '+hand);
    }
    const chapter=topics.find(t=>t.list.includes(l));
    const md=articleText({chapter,lesson:l,kind:'advanced',related:[],index:chapter.list.indexOf(l)});
    assert.ok(md.includes('/report/'+[m.depth,'SRP',m.opener,m.defender,m.role,m.family].join('/')),l.id);
    assert.ok(md.includes('/spot/'+call+'/'+examples[0]+'.md'),l.id);
    assert.doesNotMatch(md,/\b(?:NaN|undefined|Infinity|null)\b/,l.id);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight,l.id);
      for(const [label,value] of chart.rows)assert.ok(label&&Number.isFinite(value),l.id);
    }
  }
});

const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,x])=>x);

test('SRP charts distinguish bets and calls from equity, including checks and short-stack jams',()=>{
  const colors=(id,i)=>lesson(id).sections[i].chart.colors;
  assert.deepEqual(colors('button-aces',7),['call','raise','call','raise']);
  assert.deepEqual(colors('short-nine',0),['raise','jam','raise','jam']);
  assert.deepEqual(colors('king-heart',2),['call',null,'call',null]);
  assert.deepEqual(colors('king-turn',0),[null,'raise',null,'raise']);
  assert.equal(colors('last-eight',3),'call');
  for(const {id,sections} of list)for(const {chart} of sections){
    if(!['%',' 次'].includes(chart.unit))continue;
    const names=chart.rows.map(([name])=>name);
    if(names.includes('雙方過牌'))assert.deepEqual(chart.colors,['raise','raise','call'],id);
    if(names.every(n=>/ (小注|大於四成|超過四成|總下注)$/.test(n)))assert.equal(chart.colors,'raise',id);
  }
});

test('on A82 the 6 of hearts frees the club ace-six and protects ties against diamonds',()=>{
  assert.deepEqual(values('six-heart',2),[47.73,50,52.27,50]);
  assert.deepEqual(values('six-heart',3),[70.13,21.59,71.82,25.56]);
});

test('trip jacks need different kickers to beat or tie a full house',()=>{
  assert.deepEqual(values('jack-boats',2),[12.42,.61]);
  assert.deepEqual(values('jack-boats',3),[94.11,76.67,94.48,63.49]);
});

test('a red queen blocks flush draws yet leaves both draws live for jack-nine',()=>{
  assert.deepEqual(values('red-queen',2),[47.68,48.38,50.4,53.74]);
  assert.deepEqual(values('red-queen',3),[82.38,58.7,84.87,63.83]);
});

test('on JT9 the same KQ can only split when villain freerolls with hearts',()=>{
  const a=values('high-straight',1);
  assert.deepEqual([...a].sort((x,y)=>x-y),[8.23,11.91,16]);
  assert.deepEqual(values('high-straight',2),[50,47.73,31.82]);
});

test('a low straight on T98 cannot win outright against QJ without its flush redraw',()=>{
  assert.deepEqual(values('low-straight',2),[.45,.45,36.57,4.8]);
});

test('the nine blocks one end of the straight flush but the fourth heart can also upgrade villain',()=>{
  assert.deepEqual(values('low-flush',2),[8.69,4.44,4.44,4.34]);
});

test('the SRP catalogue covers all 86 missing callers, the LJ vs BB pricing study and the new depths',()=>{
  const schedules=[
    ['UTG','UTG+1:50,80 LJ:30,50,80 HJ:30,50,80 CO:30,80 BTN:30,40,50 SB:30,50,80 BB:12,17,30,50,100'],
    ['UTG+1','LJ:30,50,80 HJ:30,50,80 CO:30,50,80 BTN:30,50 SB:30,50,80 BB:10,17,20,25,30,40,50,80'],
    ['LJ','HJ:30,50 CO:30,50 BTN:30,40,50 SB:30,50 BB:10,14,20,50'],
    ['HJ','CO:30,50 BTN:50 SB:30,50 BB:12,17,20,30,50,60,80'],
    ['CO','BTN:30,50 SB:30,50,80 BB:20,25,30,50,80'],
    ['BTN','SB:50,80 BB:25,40,80'],
    ['SB','BB:20,50,80']
  ];
  const expected=schedules.flatMap(([opener,schedule])=>schedule.split(' ').flatMap(s=>{
    const [defender,depths]=s.split(':');
    return depths.split(',').map(d=>[opener,defender,d].join('/'));
  }));
  const keys=list.map(({matchup:m})=>[m.opener,m.defender,m.depth].join('/'));
  assert.equal(expected.length,86);
  const extra=[
    'UTG/UTG+1/35',
    'UTG/UTG+1/40',
    'UTG/UTG+1/60',
    'UTG/UTG+1/100',
    'UTG/LJ/35',
    'UTG/LJ/40',
    'UTG/LJ/60',
    'UTG/LJ/100',
    'UTG/HJ/35',
    'UTG/HJ/40',
    'UTG/HJ/60',
    'UTG/HJ/100',
    'UTG/CO/35',
    'UTG/CO/40',
    'UTG/CO/60',
    'UTG/CO/100',
    'UTG/SB/35',
    'UTG/SB/40',
    'UTG/SB/60',
    'UTG/SB/100',
    'UTG+1/LJ/35',
    'UTG+1/LJ/40',
    'UTG+1/LJ/60',
    'UTG+1/LJ/100',
    'UTG+1/HJ/35',
    'UTG+1/HJ/40',
    'UTG+1/HJ/60',
    'UTG+1/HJ/100',
    'UTG+1/CO/35',
    'UTG+1/CO/40',
    'UTG+1/CO/60',
    'UTG+1/CO/100',
    'UTG+1/BTN/35',
    'UTG+1/BTN/40',
    'UTG+1/BTN/60',
    'UTG+1/BTN/100',
    'UTG+1/SB/35',
    'UTG+1/SB/40',
    'UTG+1/SB/60',
    'UTG+1/SB/100',
    'LJ/HJ/40',
    'LJ/HJ/60',
    'LJ/HJ/100',
    'LJ/CO/40',
    'LJ/CO/60',
    'LJ/CO/100',
    'LJ/SB/40',
    'LJ/SB/60',
    'LJ/SB/100',
    'HJ/CO/40',
    'HJ/CO/60',
    'HJ/CO/100',
    'BTN/SB/35',
    'BTN/SB/40',
    'BTN/SB/100',
    'BTN/SB/14'
  ];
  assert.deepEqual(keys.sort(),[...expected,'LJ/BB/30',...extra].sort());
});

test('the low end of an open-ended straight can split while the top end overtakes',()=>{
  assert.deepEqual(values('fives-outs',1),[83.54,24.55,32.02,15.86]);
  assert.deepEqual(values('ten-draw',3),[12.29,19.6,42.98,49.11]);
});

test('low hearts on A54 unblock two pairs while dominating lower flush draws',()=>{
  assert.deepEqual(values('three-red',1),[2.858,19.966,4.636,13.856]);
  assert.deepEqual(values('three-red',3),[21.77,49.17,45.17,94.39]);
});

test('denial versus two overcards depends on which pair would be overtaken',()=>{
  assert.deepEqual(values('lead-three',2),[98.38,74.44,76.26,46.26]);
});

test('the one-street exercise uses the equity the folds give up and prices only the chips actually matched',async()=>{
  const {lastBet}=await import('./study/content/flop/ring-single-study.js');
  const m={pot:'SRP',depth:50,opener:'UTG',defender:'SB'};
  const experiment=call=>lastBet(m,'SB','Ah8d2c','AsKs',2.2,call);
  const all=experiment(()=>true);
  assert.equal(all.gain,1.521);
  assert.equal(all.protection,0);
  assert.equal(all.called,84.56);
  const none=experiment(()=>false);
  assert.equal(none.value,0);
  assert.equal(none.called,null);
  assert.equal(none.gain,1.019);
});

test('extending the caller to nines still leaves A6 short of half the matched bets',()=>{
  assert.deepEqual(values('value-ace',2),[63.79,67.32,23.08,31.84]);
  assert.deepEqual(values('value-ace',3),[.437,.205,.437,-.211]);
});

test('a turn king chops Q8 versus KQ on JT9 but only three rivers let 87 split',()=>{
  assert.deepEqual(values('rare-eight',2),[50,50,96.59]);
  assert.deepEqual(values('top-king',2),[96.59,50,87.5]);
});

test('a wider calling rule can raise equity when called while making a bluff worse',()=>{
  assert.deepEqual(values('queen-bluff',2),[30.16,26.46,85.76,35.17]);
  assert.deepEqual(values('queen-bluff',3),[2.127,-.326]);
});

test('heart ace on KK7 blocks draws without blocking trip kings, and a paired seven creates two distinct redraws',()=>{
  assert.deepEqual(values('king-heart',1),[10.404,14.76,10.404,7.548]);
  const {label,rows}=lesson('king-heart').sections[2].chart;
  assert.match(label,/權益/);
  assert.deepEqual(rows.filter(([name])=>name.includes('權益')).map(([,x])=>x),[70.52,71.39]);
  assert.deepEqual(values('king-heart',3),[2.27,52.27,100]);
});

test('deuces on KKK2 need one more deuce against threes',()=>{
  assert.deepEqual(values('three-kings',2),[0,97.73,84.09,84.09]);
  assert.deepEqual(values('three-kings',3),[1.102,.888,.589,.672]);
});

test('only one two-card runout lets red 54 outright beat red T9',()=>{
  assert.deepEqual(values('low-five',3),[.45,.45,36.57,.56]);
  assert.deepEqual(values('low-five',4),[2.27,100,79.55]);
});

test('A87 shares the exact same board across seats, so first bets sum correctly',()=>{
  assert.deepEqual(values('top-eight',0),[3.36,38.76,57.88]);
  assert.deepEqual(values('top-eight',3),[9.09,77.27,75]);
});

test('the heart five removes every straight flush but is only drawing to two cards against 98',()=>{
  assert.deepEqual(values('red-five',1),[14.1,0,12.625,.575]);
  assert.deepEqual(values('red-five',2),[4.55,2.27,100]);
});

test('an expanding BTN defence can first erode and then improve the value of leading bottom pair',()=>{
  assert.deepEqual(values('lead-queen',2),[.95,.161,.268,.905,1.407,1.513]);
});

test('changing price on A72 alters denial with a pocket pair on either side of the seven',()=>{
  assert.deepEqual(values('under-seven',2),[40.52,35.82,58.44,55.03]);
  assert.deepEqual(values('under-seven',3),[.545,.637,.423,.498]);
});

test('the two KT5 draws do not lose the same equity to actual calls',()=>{
  assert.deepEqual(values('ace-high',1),[62.48,55.55,38,34.58]);
  assert.deepEqual(values('ace-high',3),[.521,.847]);
});

test('K72 backdoor draws matter even when the ten of diamonds gives both players an open-ender',()=>{
  assert.deepEqual(values('second-queen',2),[35.28,33.52]);
  assert.deepEqual(values('second-queen',4),[31.82,29.55,86.36]);
});


test('matched rank studies preserve the exact suits and conditional branches in each reader',async()=>{
  const {distribution}=await import('./study/report-outliers.js');
  const {boardText}=await import('./study/notation.js');
  for(const l of list.filter(l=>l.matchup.spread==='matched')){
    const {role,family}=l.matchup;
    const pair=distribution(reportFor(l.nodeIds[0]),role,family,'matched');
    const passage=[l.intro,l.question,l.feedback,...l.sections.flatMap(s=>s.paragraphs)].join(' ');
    for(const row of [pair.peer,pair.item])assert.ok(passage.includes(boardText(row.board)),l.id+' '+row.board);
  }
});

test('at ten blinds UTG+1 actually bets only 43 times per hundred A99 flops',()=>{
  assert.deepEqual(values('short-nine',2),[4.06,.01,43.45,99.66]);
});
test('on 9968 AA beats K6 but trails both a nine and the turned eights full',()=>{
  const r=lesson('short-nine').sections.find(s=>s.riverStudy?.board==='9d9c6h8d');
  assert.deepEqual(r?.riverStudy.hands,[['AsAc'],['Ks9h','Kc6c','8h8c']]);
  assert.deepEqual(r.chart.rows.map(([,x])=>x),[4.55,95.45,9.09]);
});
test('AK loses more when called on TT8, but benefits more when two pair folds',()=>{
  assert.deepEqual(values('ace-tens',2),[.131,.282,1.605,.722]);
  assert.deepEqual(values('fourth-eight',1),[2.615,4.845,0,0]);
});

test('out of thirteen families five reverse the UTG to button direction, while an individual ace-six reverses the paired example',()=>{
  assert.deepEqual(values('button-aces',2),[10.67,5.51,3.37,1.53,.57]);
  assert.deepEqual(values('button-aces',6),[62.85,89.12,96.73,83.23]);
});
test('a seven on 763 benefits from calls by bare aces but the same calls on T76 are insufficient',()=>{
  assert.deepEqual(values('seven-four',3),[37.1,58.11,24.54,43.27]);
  assert.deepEqual(values('eight-turn',2),[84.09,90.91,77.27,100]);
});

test('on T98J the bottom end and top end of the heart run differ by a single river',()=>{
  assert.deepEqual(values('king-end',3),[97.73,2.27,100]);
  assert.deepEqual(values('both-hearts',4),[2.27,77.27,93.18]);
});
test('on AK2 the king counterfeits deuces but gives KT trips',()=>{
  assert.deepEqual(values('low-kicker',4),[56.82,29.55,4.55,9.09]);
});

test('the eight of hearts completes a straight flush when the rest of the eights and queens lose to a boat',()=>{
  assert.deepEqual(values('nine-heart',4),[93.18,90.91,100]);
  assert.deepEqual(values('pair-sevens',4),[95.45,2.27,100]);
});
test('pocket nines remove two of the 96s draws that tens do not block',()=>{
  assert.deepEqual(values('two-nines',2),[25.272,27.272,34.544]);
  assert.deepEqual(values('queen-jack',2),[1.166,-.368,.822,-.228]);
});

test('a third heart on the turn leaves a single straight-flush out against the nut flush',()=>{
  assert.deepEqual(values('four-king',4),[15.91,2.27,47.73]);
  assert.deepEqual(values('ace-missing',4),[97.73,2.27,77.27]);
});

test('before a 30bb shove the last bettor gets credit for chips already committed, including extra dead blinds',async()=>{
  const {shovePrice}=await import('./study/content/flop/ring-single-study.js');
  const m={pot:'SRP',depth:30,opener:'UTG',defender:'BB'};
  assert.equal(shovePrice(m,2),42.11);
  assert.equal(shovePrice({...m,defender:'LJ'},2),41.44);
  assert.equal(shovePrice(m,1.6),42.76);
});
test('on low flops the same 2bb bet faces very different all-in draws',()=>{
  assert.deepEqual(values('aces-jam',3),[32.14,49.45,27.99,46.6]);
  assert.deepEqual(values('ten-point',3),[30.79,54.31,17.45,52.54]);
  assert.deepEqual(values('nine-red',3),[42.11,15.93,45.59,44.67,74.85]);
  assert.deepEqual(values('six-five',3),[42.76,42.11,42.44,40.63]);
});

test('the A9 suit identifies the blocker, while BB can hold only spade and club 92s',async()=>{
  const {boardText}=await import('./study/notation.js');
  const rows=lesson('nine-red').sections[1].chart.rows;
  for(const [hand,n] of [['As9s',1],['Ah9h',2]]){
    const pair=rows.find(([k])=>k.includes(boardText(hand))&&k.includes('92'));
    assert.equal(pair?.[1],n,hand);
  }
});

test('a heart queen removes one straight flush but a backdoor board can still chop with no hearts',()=>{
  assert.equal(values('jack-red',2)[2],.05);
  assert.deepEqual(values('jack-red',3),[77.26,35.27,62.77,11.2]);
  assert.equal(values('king-end',2)[0],68.18);
});
test('red nine on J95-8 dirties one of the ten board-pairing rivers',()=>{
  assert.deepEqual(values('three-sets',4),[20.45,20.45,22.73]);
  assert.deepEqual(values('ace-diamond',3),[31.82,20.45,45.45,86.36]);
  assert.deepEqual(values('two-ends',3),[4.55,2.27,77.27]);
  assert.deepEqual(values('two-ends',4),[4.55,4.55,79.55]);
});

test('only a shared physical flop can combine an opener bet with an IP stab',async()=>{
  const {sharedFlop,spot}=await import('./study/content/flop/ring-single-study.js');
  const m=spot(30,'UTG','LJ','pairHigh','ip');
  assert.deepEqual(sharedFlop(m).map(([,v])=>v),[39.63,35.27,25.1]);
  assert.deepEqual(sharedFlop({...m,role:'oop'}),sharedFlop(m));
  assert.throws(()=>sharedFlop(spot(80,'UTG','LJ','trips')),RangeError);
});
test('the early flat at fifty and eighty blinds leaves big aces but a changing mix of sets',()=>{
  assert.deepEqual(values('close-aces',1),[3.854,4.7,4.7]);
  assert.deepEqual(values('lower-set',3),[0,84.09,100]);
});

test('LJ at three depths can see a mirrored paired board, a backdoor royal or a blocked suited ace',()=>{
  assert.deepEqual(values('one-queen',4),[4.55,50,2.27,95.45]);
  assert.deepEqual(values('last-ten',4),[2.27,21.59,4.55,18.18]);
  assert.deepEqual(values('spade-block',0),[0,69.5,92.5,52.5]);
  assert.deepEqual(values('spade-block',1),[8.931,8.236,8.176,8.576]);
});

test('an IP stab must first remove hands that the hypothetical opener already bet',async()=>{
  const {lastBet,spot}=await import('./study/content/flop/ring-single-study.js');
  const m=spot(50,'UTG','HJ','aceWet','ip');
  const hand=lastBet(m,'UTG','Ad9h6h','KhQh',5,()=>true,
    r=>r.combo.includes('Ac')&&r.combo.includes('Kc'));
  assert.equal(hand.called,36.67);
  assert.equal(hand.frequency,100);
  assert.throws(()=>lastBet(m,'UTG','Ad9h6h','KhQh',5,()=>true,()=>false),RangeError);
});
test('behind a check the missing overcards affect the two heart draws differently',()=>{
  assert.deepEqual(values('beats-five',2),[64.54,71.99,89.27,92.41]);
  assert.deepEqual(values('queen-draw',3),[.706,.552,1.17,.553]);
  assert.deepEqual(values('ace-probe',2),[47.94,56.65,71.03,37.44,44,62.45]);
});

test('on 943 and 762 the low pair and the stronger draw retain more when air folds',()=>{
  assert.deepEqual(values('small-stab',3),[.593,.148,-.475,1.048,-.391,1.677]);
  assert.deepEqual(values('heart-nine',4),[2.27,2.27,86.36,79.55]);
});

test('on connected boards the extra rank and a shared flush suit change physical river results',()=>{
  assert.deepEqual(values('bare-seven',4),[0,75,50,86.36]);
  assert.deepEqual(values('high-gap',4),[39.77,96.59,87.5,90.91]);
  assert.deepEqual(values('jack-both',4),[96.59,60.23,78.41,79.55]);
});

test('on flops with three equal ranks, removing nines or allowing high kickers to call changes the required bluff',()=>{
  assert.deepEqual(values('nines-aces',1),[1.925,1.42,1.925,1.1]);
  assert.deepEqual(values('last-eight',2),[.818,1.342,.739,1.397]);
  assert.deepEqual(values('last-spades',3),[-.108,.063,.258]);
});

test('every physical hand in an interactive river belongs to that seat’s original preflop line',async()=>{
  const {handClass}=await import('./study/hand-classes.js');
  for(const {id,sections,nodeIds:[call,open],matchup:m} of list){
    const price=reportFor(call).line.split('-').find(x=>x.startsWith('R'));
    for(const {riverStudy:r} of sections){
      if(!r)continue;
      assert.deepEqual(r.seats.slice().sort(),[m.opener,m.defender].sort(),id);
      for(const [i,seat] of r.seats.entries()){
        const n=nodes[seat===m.opener?open:call];
        const k=n.actions.findIndex(a=>a.code===(seat===m.opener?price:'C'));
        for(const h of r.hands[i]){
          assert.ok(n.hands[handClass(h)].freq[k]>0,id+' '+seat+' '+h);
        }
      }
      const start=r.board+r.hands[0][0]+r.hands[1][0]+r.initial;
      assert.equal(new Set(start.match(/../g)).size,9,id);
    }
  }
});

test('a turn equity chart keeps the four public cards and the player perspective of its river exercise',async()=>{
  const {boardText}=await import('./study/notation.js');
  for(const {id,sections} of list){
    for(const {riverStudy:r,chart} of sections){
      if(!r)continue;
      const [hero,opponent]=r.seats;
      const hand=boardText(r.hands[0][0]);
      assert.ok(chart.label.includes(boardText(r.board)),id+' board');
      const start=chart.label.indexOf(hero);
      const holding=chart.label.indexOf(hand,start);
      assert.ok(start>=0&&holding>start&&chart.label.indexOf(opponent,holding)>holding,id+' perspective');
      assert.deepEqual(chart.rows.map(([label])=>label),r.hands[1].map(boardText),id);
    }
  }
});

test('a monotone board needs both the king-high bluff and exact straight-flush cards',()=>{
  assert.deepEqual(values('king-shove',3),[28.54,29.95,41.81,4.87,8.7,15.45]);
  assert.deepEqual(values('king-shove',4),[29.95,40.79,39.08,41.81]);
  assert.deepEqual(values('queen-redraw',2),[22.62,9.96]);
  assert.deepEqual(values('ace-or-kings',4),[97.73,97.73,95.45,38.64]);
});

test('the hijack folds before these cutoff stabs and only changing the response makes overbetting profitable relative to betting small',()=>{
  assert.deepEqual(values('gutshot-four',4),[79.55,93.18,96.59,100]);
  assert.deepEqual(values('two-pair-jam',2),[53.84,71.86,11.21,35.26,34.83,57.25,41.66]);
  assert.deepEqual(values('jack-fold',2),[.982,.884,1.284,1.036]);
  assert.deepEqual(values('jack-fold',3),[1.284,1.458,.911,1.135]);
});

test('the button’s offsuit trip queens dodge a dirty heart and pocket nines can remove both suited boats',()=>{
  assert.deepEqual(values('off-jack',4),[31.82,0,77.27,77.27]);
  assert.deepEqual(values('lower-nine',1),[1,2,2]);
  assert.deepEqual(values('lower-nine',3),[.516,2.014,.49,1.982,.281,2.228,1.026,.85]);
});

test('redraws distinguish the middle straight against a flat weighted heavily toward the nuts',()=>{
  assert.deepEqual(values('ten-below',4),[100,79.55,63.64,77.27]);
  assert.deepEqual(values('lone-queen',2),[8.83,40.94,48.29,69.53]);
});

test('the last ten fixes which draws also have top pair, and adding ace-ten separates two combo draws',()=>{
  assert.deepEqual(values('big-ten',0),[36.25,35.37,28.38]);
  assert.deepEqual(values('big-ten',2),[16.112,5.04,17.75,11.072,0,17.75]);
  assert.equal(lesson('big-ten').sections[2].chart.unit.trim(),'組');
  assert.deepEqual(values('two-low-draws',3),[38.86,44.19,47.66,34.34,40.41,44.8,42.63]);
});

test('a missing ace-king flat and a paired six separate showdown and protection returns',()=>{
  assert.deepEqual(values('no-big-ace',3),[58.04,60.02,39.3,45.98,67.54,67.13]);
  assert.deepEqual(values('paired-six',3),[.324,.835,1.245,.022]);
  assert.deepEqual(values('kick-seven',4),[50,13.64,0,90.91]);
});

test('low straights on the turn distinguish a higher end, a straight flush and a shared river ten',()=>{
  assert.deepEqual(values('four-inside',4),[9.09,63.64,4.55,11.36]);
  assert.deepEqual(values('split-six',2),[58.29,63.27,55.8,72.46]);
  assert.deepEqual(values('split-six',4),[78.41,20.45,50,78.41]);
  assert.deepEqual(values('seven-price',4),[3.41,50,50,76.14]);
});

test('the button trap changes whether kings can call a hypothetical shove and the high straight flush rescues queen-ten',()=>{
  assert.deepEqual(values('button-trap',3),[42.83,36.95,46.82,40.94,41.44]);
  assert.deepEqual(values('nine-cut',4),[2.27,79.55,93.18,79.55]);
});

test('at twenty blinds the advantage in equity need not predict a higher c-bet, and a fourth heart may make a straight flush',()=>{
  assert.deepEqual(values('king-turn',0),[74.18,42.99,67.13,99.99]);
  assert.deepEqual(values('king-alone',3),[34.84,49.12,35.68,56.19,38.19,39.76]);
  assert.deepEqual(values('king-alone',4),[0,100,100,0]);
});

test('at twenty blinds a big blind keeps the same number of straights but twice as many open-ended draws',()=>{
  assert.deepEqual(values('same-straights',0),[32,0,32,4]);
  assert.deepEqual(values('same-straights',3),[70.64,13.32,13.92,49.03]);
  assert.deepEqual(values('change-eight',1),[7,16,8.015,32]);
  assert.deepEqual(values('change-eight',4),[22.73,22.73,100,100]);
});

test('the opening table shows exactly the first flop and a legal holding for that player',async()=>{
  const {boardText}=await import('./study/notation.js');
  const {handClass}=await import('./study/hand-classes.js');
  for(const {flopLead:f,id,holding,matchup:m,intro,nodeIds:[call,open]} of list){
    const report=reportFor(call);
    assert.equal(f.line[0],report.line,id);
    assert.equal(replay({...f,line:[f.line[0]]}).next,report.oop.actor,id);
    assert.equal(replay(f).next,f.actor,id);
    assert.equal(f.actor,f.line[1]==='X'?report.ip.actor:report.oop.actor,id);
    assert.ok([m.opener,m.defender].includes(f.hero),id);
    assert.ok(intro.includes(boardText(f.board)),id);
    if(!holding)continue;
    assert.ok(intro.includes(boardText(holding)),id);
    assert.equal(new Set((f.board+holding).match(/../g)).size,5,id);
    const opener=f.hero===m.opener,n=nodes[opener?open:call];
    const act=opener?report.line.split('-').find(a=>a.startsWith('R')):'C';
    assert.ok(n.hands[handClass(holding)].freq[n.actions.findIndex(a=>a.code===act)]>0,id+' '+holding);
  }
});
