import test from 'node:test';
import assert from 'node:assert/strict';
import {ringSingleGroups} from './study/content/flop/ring-single-groups.js';

const bySpot=new Map(ringSingleGroups.flatMap(g=>g.list.map(({matchup:m,sections})=>[
  [m.depth,m.opener,m.defender].join('/'),sections
])));

function values(key,section){
  const parts=bySpot.get(key);
  assert.ok(parts,'Missing SRP lesson for '+key);
  return parts[section-1].chart.rows.map(([,x])=>x);
}

test('on K22 the out-of-position bettor has fewer two pairs, yet can value bet KQ if jacks call',()=>{
  assert.equal(ringSingleGroups.find(g=>g.key==='ring-single-nearby').heading,'單加注池，非盲位平跟');
  const key='35/UTG/UTG+1';
  assert.deepEqual(values(key,1),[.03,4.8,.76,60.7]);
  assert.deepEqual(values(key,3),[27.58,38.54,49.35,58.8]);
  assert.deepEqual(values(key,4),[70.08,73.95,78.76,43.23,47.99,59.91]);
  assert.deepEqual(values(key,5),[90.91,4.55,95.45,77.27]);
});

test('a red ten has two immediate straight-flush cards, the red queen none, even though both face a larger flush',()=>{
  const key='40/UTG/UTG+1';
  assert.deepEqual(values(key,1),[94.03,29.02,3.36,17.48]);
  assert.deepEqual(values(key,2),[11.82,25.91,9,15.1]);
  assert.deepEqual(values(key,3),[11.62,60,7.32,51.92,3.03,43.84]);
  assert.deepEqual(values(key,4),[63.19,49.73,61.23,53.32,59.51,57.86]);
  assert.deepEqual(values(key,5),[4.55,75,36.36]);
});

test('in a 60bb gap changing Q to J doubles the caller’s straights and the ace of hearts removes weaker raises',()=>{
  const key='60/UTG/UTG+1';
  assert.deepEqual(values(key,1),[70.33,26.7,8,22.55]);
  assert.deepEqual(values(key,2),[10.71,6.01,10.68,10.93]);
  assert.deepEqual(values(key,3),[14.606,4.03,14.606,1.386]);
  assert.deepEqual(values(key,4),[26.21,32.66,29.54,31.79,22.57,29.54,26.03,28.63]);
  assert.deepEqual(values(key,5),[39.77,50,78.41,75]);
});

test('54s at 100bb can win more from the bet on 753 while 763 wins far more when called',()=>{
  const key='100/UTG/UTG+1';
  assert.deepEqual(values(key,1),[82.97,62.5,5.06,1.34]);
  assert.deepEqual(values(key,2),[8.05,6.295,7.53,4.365]);
  assert.deepEqual(values(key,3),[.635,.223,-.222,1.107]);
  assert.deepEqual(values(key,4),[71.01,61.52,0,0]);
  assert.deepEqual(values(key,5),[76.14,0,77.27]);
});

test('AT against each tier stays within one point but facing all top-pair calls on AKT crosses half',()=>{
  const key='35/UTG/LJ';
  assert.deepEqual(values(key,1),[.71,45.7,0,11.23]);
  assert.deepEqual(values(key,2),[23.19,26.02,22.2,13.57]);
  assert.deepEqual(values(key,3),[9.06,13.04,10.58,6.095]);
  assert.deepEqual(values(key,4),[68.04,20.71,40.11,68.25,21.41,51.13]);
  assert.deepEqual(values(key,5),[9.09,12.5,12.5,12.5]);
});

test('KQ facing a check-jam on AQQ can beat the price if AA led, but fewer weak trips have the opposite effect',()=>{
  const key='40/UTG/LJ';
  assert.deepEqual(values(key,1),[80.4,7.18,1.02,25.6]);
  assert.deepEqual(values(key,2),[11.575,3,7.575,6]);
  assert.deepEqual(values(key,3),[47.11,44.74,43.52,39.51,37.95,39.64]);
  assert.deepEqual(values(key,4),[39.51,49.45,34.22,36.31]);
  assert.deepEqual(values(key,5),[4.55,2.27,96.59,50]);
});

test('when A32 replaces 432 the nuts have the same called equity, but whether AT stays changes the preferred size',()=>{
  const key='60/UTG/LJ';
  assert.deepEqual(values(key,1),[61.8,4.58,13.66,29.02]);
  assert.deepEqual(values(key,2),[1.8,2.99,0,.42]);
  assert.deepEqual(values(key,3),[30.39,94.11,60.88,94.1]);
  assert.deepEqual(values(key,4),[1.178,1.616,1.318,1.146,.88]);
  assert.deepEqual(values(key,5),[96.59,89.77,39.77,76.14,50]);
});

test('AQ holding a heart on AJT can call a flush-only raise when the same hero on KJT cannot',()=>{
  const key='100/UTG/LJ';
  assert.deepEqual(values(key,1),[42.27,21.32,21.18,1.66]);
  assert.deepEqual(values(key,2),[11.18,5.62,15.06,14.89]);
  assert.deepEqual(values(key,3),[.095,1.09,2.385,1.09]);
  assert.deepEqual(values(key,4),[27.95,36.41,11.21,38.44]);
  assert.deepEqual(values(key,5),[0,2.27,13.64,15.91]);
});

test('a turn call must average both unseen AQ suits before deciding, then remove the shown club',async()=>{
  const {secondShot}=await import('./study/content/flop/ring-single-barrel.js');
  const m={pot:'SRP',depth:35,opener:'UTG',defender:'HJ'};
  const keep=({combo})=>['AcQc','QcAc','AdQd','QdAd'].includes(combo);
  const result=secondShot(m,'UTG','KhTd4c','Jc9c',2,keep,7,()=>true);
  assert.equal(result.barrel,100);
  // On 8c, 9 clean wins versus AcQc and 17 versus AdQd, out of 44 rivers.
  // Hero cannot identify the ace and fold only against the better draw.
  const turn=card=>result.cards.find(x=>x.card===card);
  assert.equal(turn('8c').equity,29.55);
  assert.equal(turn('8c').value,.357);
  assert.equal(turn('Qc').equity,93.18);
  assert.equal(result.defend,17.78);
  assert.equal(result.once,.758);
  assert.equal(result.twice,.013);
  const noBarrel=secondShot(m,'UTG','KhTd4c','Jc9c',2,keep,7,()=>false);
  assert.equal(noBarrel.twice,result.once);
  assert.equal(noBarrel.defend,null);
});

test('J9 on KT4 defends two more club turns and recovers just enough to call the flop',()=>{
  const key='35/UTG/HJ';
  assert.deepEqual(values(key,1),[65.22,34.16,14.98,9.92]);
  assert.deepEqual(values(key,2),[6.37,5.18,4.81,5.92]);
  assert.deepEqual(values(key,3),[22.97,26.08]);
  assert.deepEqual(values(key,4),[18.5,32.95,18.54,33.03,9.93,26.29]);
  assert.deepEqual(values(key,5),[.504,-.059,.843,.118]);
  assert.deepEqual(values(key,6),[34.09,38.64,20.45,13.64]);
});

test('on T54 the extra runner-runner chances of 66 vanish at a turn price above 29 percent',()=>{
  const key='40/UTG/HJ';
  assert.deepEqual(values(key,1),[28.63,2.33,27.75,38.57]);
  assert.deepEqual(values(key,2),[43.36,18.88,5.06,0]);
  assert.deepEqual(values(key,3),[17.05,27.79,35.1,12.78,24.3,32.07]);
  assert.deepEqual(values(key,4),[25.26,26.42,9.23,9.07]);
  assert.deepEqual(values(key,5),[1.003,.335,-.223,.483,.335,-.224]);
  assert.deepEqual(values(key,6),[22.73,79.55,15.91,22.73]);
});

test('quad kings retain less than 100 percent and a checked bet earns only what the opponent actually puts in',()=>{
  const key='60/UTG/HJ';
  assert.deepEqual(values(key,1),[97.55,59.04,.48,23.63]);
  assert.deepEqual(values(key,2),[24.84,10.896,8.904,3,48.732,8.904]);
  assert.deepEqual(values(key,3),[.811,.764,1.661,1.117,.256,.557]);
  assert.deepEqual(values(key,4),[99.8,100,99.8,99.9]);
  assert.deepEqual(values(key,5),[95.45,100,100,100]);
});

test('on J96 a heart ace helps against every shown draw yet removes too many of them for a 2c bluff-catch',()=>{
  const key='100/UTG/HJ';
  assert.deepEqual(values(key,1),[4.41,39.18,30.18,12.69]);
  assert.deepEqual(values(key,2),[8.265,8.545,4.32,6.98,9.635,5.555]);
  assert.deepEqual(values(key,3),[65.91,72.73,18.18,68.18,75,18.18]);
  assert.deepEqual(values(key,4),[41.76,29.94,46.71,37.11,35.47]);
  assert.deepEqual(values(key,5),[4.586,3.188,4.972,3.41,5.137,4.293,5.608,3.967]);
  assert.deepEqual(values(key,6),[68.18,4.55,70.45]);
});

test('a flop raise counts the entire wager only when called, and refunds the excess when the lead folds',async()=>{
  const {raiseNow}=await import('./study/content/flop/ring-single-raise.js');
  const m={pot:'SRP',depth:35,opener:'UTG',defender:'CO'};
  const play=(hand,action,first)=>raiseNow(m,'UTG','AhKhQh',hand,2.3,8,()=>action,first);
  const aces=r=>r.hand==='AA';
  const drop=play('JhTh','fold',aces);
  assert.deepEqual([drop.flat,drop.raise,drop.delta,drop.fold],[9.2,9.2,0,100]);
  const call=play('JhTh','call',aces),jam=play('JhTh','jam',aces);
  assert.deepEqual([call.raise,call.call,call.callEq],[14.9,100,100]);
  assert.deepEqual([jam.raise,jam.jam,jam.jamEq,jam.price],[39.7,100,100,34.21]);
  const lose=play('9s9d','jam',r=>r.category===8);
  assert.deepEqual([lose.flat,lose.raise,lose.jamGain],[-2.3,-8,-24.8]);
});

test('raising 99 remains profitable on KT9 when sets and straights shove, though calling the shove is not',()=>{
  const key='35/UTG/CO';
  assert.deepEqual(values(key,1),[96.29,40.66,3.28,23.68]);
  assert.deepEqual(values(key,2),[13.97,9.54,5.18,7.31]);
  assert.deepEqual(values(key,3),[24.53,39.75,48.37,53.23,34.21]);
  assert.deepEqual(values(key,4),[36.23,54.99,8.77,36.23,51.85,11.92]);
  assert.deepEqual(values(key,5),[7.333,8.953,8.839]);
  assert.deepEqual(values(key,6),[22.73,90.91,2.27,2.27]);
});

test('on 983 nut hearts and QT hearts earn the same check-raise value until draws start shoving',()=>{
  const key='40/UTG/CO';
  assert.deepEqual(values(key,1),[55,57.97,2,1.65]);
  assert.deepEqual(values(key,2),[27.36,37.45,25.56,26.46,36]);
  assert.deepEqual(values(key,3),[3.771,5.42,4.161,5.419]);
  assert.deepEqual(values(key,4),[2.855,5.745,3.97,6.07]);
  assert.deepEqual(values(key,5),[35.1,35.53,42.67,25.46]);
  assert.deepEqual(values(key,6),[20.45,22.73,25,22.73]);
});

test('A325 would allow a higher straight, and every newly available heart draw on J76 must reach HJ',async()=>{
  const {range}=await import('./study/content/flop/short-report-study.js');
  const wheel=bySpot.get('60/UTG/LJ')[4].riverStudy;
  const strong=r=>r.hand.startsWith('64');
  assert.equal(range({pot:'SRP',depth:60,opener:'UTG',defender:'LJ'},'UTG',wheel.board,wheel.hands[0][0]).some(strong),false);
  const {showdownRates}=await import('./study/runout.js');
  assert.equal(showdownRates(wheel.board,wheel.hands[0][0],['6c4c'])[0],3/88);
  const text=bySpot.get('100/UTG/HJ')[3].paragraphs.join('');
  const reach=range({pot:'SRP',depth:100,opener:'UTG',defender:'HJ'},'HJ','Jh7h6d2c','AhAd');
  const examples=[...text.matchAll(/([AKQJT2-9])❤️([AKQJT2-9])❤️/gu)];
  assert.ok(examples.length>=2);
  for(const [label,a,b] of examples){
    assert.ok(reach.some(({combo})=>combo.includes(a+'h')&&combo.includes(b+'h')),label);
  }
});

test('on AK9 the lower gutshot gains more from raising only until UTG stops folding dominated draws',()=>{
  const key='60/UTG/CO';
  assert.deepEqual(values(key,1),[85.45,48.11,11.27,12.04]);
  assert.deepEqual(values(key,2),[12.34,6.49,8.37,4.76]);
  assert.deepEqual(values(key,3),[.973,1.097,.944,.588,1.061,.213]);
  assert.deepEqual(values(key,4),[48.47,74.93,80.71,16.13,16.08,47.92]);
  assert.deepEqual(values(key,5),[6.82,6.82,39.77]);
});

test('KK can deny more equity on 654 than AA, while extra chips from calls are worth more with AA',()=>{
  const key='100/UTG/CO';
  assert.deepEqual(values(key,1),[76.57,67.88,7.5,3.55]);
  assert.deepEqual(values(key,2),[18.24,37.58,32.67,54.295]);
  assert.deepEqual(values(key,3),[41.93,56.99,49.83,55.91]);
  assert.deepEqual(values(key,4),[5.794,7.184,7.915,5.644,7.328,7.862]);
  assert.deepEqual(values(key,5),[6.679,6.56,7.009,7.187]);
  assert.deepEqual(values(key,6),[69.32,88.64]);
});

test('leading 97 for 2bb on 865 and 986 wins the same until UTG can raise two pair or a combo draw',()=>{
  const key='35/UTG/SB';
  assert.deepEqual(values(key,1),[32.34,.81,31.54,61.15]);
  assert.equal(ringSingleGroups.find(g=>g.key==='ring-single-blind-lead').heading,'單加注池，小盲平跟');
  assert.deepEqual(values(key,2),[3.78,8.82,4.72,5.35]);
  assert.deepEqual(values(key,3),[.632,.095,.727,.232,.496,.728]);
  assert.deepEqual(values(key,4),[64.1,61.83,26.94,37.23,42.78]);
  assert.deepEqual(values(key,5),[12.5,9.09,72.73,18.18]);
});

test('on a monochrome board K6 can profitably call where KQ folds, but excluding 87s can reverse it on 954',()=>{
  const key='40/UTG/SB';
  assert.deepEqual(values(key,1),[40.62,3.61,26.41,49.1]);
  assert.deepEqual(values(key,2),[1,5.65,8.5,1.66,5.765,6.005]);
  assert.deepEqual(values(key,3),[59.44,44.16,40.9,34.73,37.44]);
  assert.deepEqual(values(key,4),[51.52,32.2,35.14,23.66]);
  assert.deepEqual(values(key,5),[4.55,2.27,100,100]);
});

test('922 quads barely need protection while 992 deuces full would rather induce the twelve offsuit AJ bets',()=>{
  const key='60/UTG/SB';
  assert.deepEqual(values(key,1),[4.91,0,52.14,77.63]);
  assert.deepEqual(values(key,2),[6.06,9.94,1.47,3.4]);
  assert.deepEqual(values(key,3),[77.07,83.23,98.08,0,99.9,99.9,100,95.56]);
  assert.deepEqual(values(key,4),[.86,.055,.915,1.16,0,1.16]);
  assert.deepEqual(values(key,5),[.915,.86,.888,.97,1.16,1.543]);
  assert.deepEqual(values(key,6),[0,2.27,84.09,2.27]);
});

test('the unblocked club 76s makes a 25bb three-bet callable with a set of sixes on 763',()=>{
  const key='100/UTG/SB';
  assert.deepEqual(values(key,1),[46.81,9.6,26.39,51.07]);
  assert.deepEqual(values(key,2),[3.88,8.18,5.82,7.79]);
  assert.deepEqual(values(key,3),[5.15,94.85,34.7,85.91]);
  assert.deepEqual(values(key,4),[35.44,37.96,35.44,35.44,35.99]);
  assert.deepEqual(values(key,5),[37.96,15.07,38.47,35.99,35]);
  assert.deepEqual(values(key,6),[0,0,97.73,100]);
});

test('on 954 a red ace-deuce beats both king high flushes, but runner-runner straight flushes survive',()=>{
  assert.deepEqual(values('40/UTG/SB',6),[.2,.1,91.21]);
});

test('the 922 fold example can win a wheel straight flush even though its contribution rounds to zero',async()=>{
  const {range}=await import('./study/content/flop/short-report-study.js');
  const {showdownRates}=await import('./study/runout.js');
  const {boardText}=await import('./study/notation.js');
  const s=bySpot.get('60/UTG/SB')[3],h='2s2c',b='9h2d2h';
  const m={pot:'SRP',depth:60,opener:'UTG',defender:'SB'};
  const rows=range(m,'UTG',b,h);
  const canCatch=rows.filter(r=>r.category<2&&!(r.combo[1]==='h'&&r.combo[3]==='h')
    &&!/^A[KQ]/.test(r.hand)&&showdownRates(b,h,[r.combo])[0]<1);
  assert.equal(canCatch.length,3);
  assert.equal(showdownRates(b,h,['Ad5d'])[0],989/990);
  assert.equal(showdownRates(b+'3d',h,['Ad5d'])[0],43/44);
  assert.ok(s.paragraphs.join('').includes(boardText('Ad5d')));
});

test('876 and A76 differ by just 0.03 points in LJ equity, but adding AJ calls turns the bare KQ bet negative',()=>{
  const key='35/UTG+1/LJ';
  assert.deepEqual(values(key,1),[96.67,21.83,1.17,12.24]);
  assert.deepEqual(values(key,2),[11.76,22.97,9.63,13.99]);
  assert.deepEqual(values(key,3),[-.974,1.466,-.794,.714,-1.269,.426,.302,.177]);
  assert.deepEqual(values(key,4),[.492,.292,.092,-.162]);
  assert.deepEqual(values(key,5),[2.129,1.104,1.65,.743,1.139,.356]);
  assert.deepEqual(values(key,6),[93.18,72.73,6.82,4.55,77.27]);
});

test('on 997 the extra 97s boat does not outweigh hearts with T9 facing a jam after raising to 11',()=>{
  const key='40/UTG+1/LJ';
  assert.deepEqual(values(key,1),[38.94,4.93,36.33,20.68]);
  assert.deepEqual(values(key,2),[6.76,4.15,6.64,7.28]);
  assert.deepEqual(values(key,3),[3,4,3,3.218]);
  assert.deepEqual(values(key,4),[34.28,38.13,22.93,22.84]);
  assert.deepEqual(values(key,5),[25.77,25.56,30.76,33.15,28.58,32.36]);
  assert.deepEqual(values(key,6),[45.45,60.23,20.45,17.05]);
});

test('65s has a second end on 872 but gains less from a bet, even with nearly identical early betting rates',()=>{
  const key='60/UTG+1/LJ';
  assert.deepEqual(values(key,1),[13.6,13.63,50.46,52.81]);
  assert.deepEqual(values(key,2),[7,15.54]);
  assert.deepEqual(values(key,3),[65.61,28.86,73.06,39.73]);
  assert.deepEqual(values(key,4),[-.638,1.553,.915,-.345,1.021,.676]);
  assert.deepEqual(values(key,5),[1.241,.376,.907,.211]);
  assert.deepEqual(values(key,6),[0,90.91,84.09,77.27]);
});

test('raising to 25 leaves 35.9 percent required on the turn; the heart seven can be a fold even with KQ',()=>{
  const key='100/UTG+1/LJ';
  assert.deepEqual(values(key,1),[.91,.95,35.63,26.59]);
  assert.deepEqual(values(key,2),[15.07,3.745,10.19,6.365]);
  assert.deepEqual(values(key,3),[28.54,36.36,26.63,45.78]);
  assert.deepEqual(values(key,4),[10.07,3.34,3,8.19,5.425,0]);
  assert.deepEqual(values(key,5),[35.49,85.54,39.85,87.13,35.9]);
  assert.deepEqual(values(key,6),[.763,-3.018,6.14,2.224]);
  assert.deepEqual(values(key,7),[86.36,0,95.45,95.45,97.73]);
});

test('moving JJ on T98 one rank up preserves ten calls against a second shot but flips the flop call',()=>{
  const key='35/UTG+1/HJ';
  assert.deepEqual(values(key,1),[51.9,2.17,14.1,.43]);
  assert.deepEqual(values(key,2),[2.44,6.225,1.79,4.28,4.605,5.87]);
  assert.deepEqual(values(key,3),[47.73,32.35,8.33,47.88,32.42,8.33]);
  assert.deepEqual(values(key,4),[73.9,65.93,70.83,50.47,34.21]);
  assert.deepEqual(values(key,5),[1.588,.194,.556,-1.614]);
  assert.deepEqual(values(key,6),[3.41,75,88.64,88.64]);
});

test('changing only the opposing cards preserves the selected river while turning a win into quads or a split',async()=>{
  const {riverData}=await import('./study/river-study.js');
  const cases=[
    ['two-nines',[1,1,1,-1]],
    ['bare-seven',[-1,0,0,-1]],
    ['ace-ten-mix',[-1,0,-1,-1]]
  ];
  const all=ringSingleGroups.flatMap(g=>g.list);
  for(const [name,expected] of cases){
    const spec=all.find(l=>l.id==='ring-single-'+name).sections.find(s=>s.riverStudy).riverStudy;
    const {games,initial}=riverData(spec);
    assert.deepEqual(games[0].map(rows=>rows.find(([card])=>card===initial)?.[1]),expected,name);
  }
});

test('on QJT the ordinary nut flush blocks every straight flush, while 98 hearts can face a royal',()=>{
  const key='40/UTG+1/HJ';
  assert.deepEqual(values(key,1),[49.15,13.71,17.91,1.84]);
  assert.deepEqual(values(key,2),[15.04,10.36,10.2,12.83]);
  assert.deepEqual(values(key,3),[9.066,3.886,3.066]);
  assert.deepEqual(values(key,4),[85.1,92.5,100,77.35,6.79,52.09,36]);
  assert.deepEqual(values(key,5),[9.141,14.824,16.984,8.586,13.209,14.097]);
  assert.deepEqual(values(key,6),[0,0,2.27,100]);
});

test('two 4.32 percent checks both leave five weighted combos against AQ, with opposite value bets',()=>{
  const key='60/UTG+1/HJ';
  assert.deepEqual(values(key,1),[95.32,57.28,1.03,15.79]);
  assert.deepEqual(values(key,2),[7.69,2.99,1.78,2.41]);
  assert.deepEqual(values(key,3),[9,5,9,4,9,5]);
  assert.deepEqual(values(key,4),[12.65,49.02,76.14]);
  assert.deepEqual(values(key,5),[-3.735,-.098,2.614,4.705,1.831,-1.044]);
  assert.deepEqual(values(key,6),[0,4.55,9.09,79.55,100]);
});

test('one fewer forced chop can make the nuts a fold, unless a tiny slice of T9s also pushes',()=>{
  const key='100/UTG+1/HJ';
  assert.deepEqual(values(key,1),[78.55,28.81,5.22,.67]);
  assert.deepEqual(values(key,2),[7.11,1.2,7.56,6.05]);
  assert.deepEqual(values(key,3),[47.73,46.59,47.73,44.89,47.73,50]);
  assert.deepEqual(values(key,4),[46.59,44.89,50,45.78,44.3]);
  assert.deepEqual(values(key,5),[-1.805,-.201,1.348,12.054]);
  assert.deepEqual(values(key,6),[39.77,50,77.27,96.59,96.59]);
});

test('the weakest trip king can gain by raising without being called by a worse king',()=>{
  const key='35/UTG+1/CO';
  assert.deepEqual(values(key,1),[82.71,30.32,15.91,21.49]);
  assert.deepEqual(values(key,2),[40.46,15.23,6,40.46,15.23,6]);
  assert.deepEqual(values(key,3),[31.24,13.94,33.13,2.17,34.21]);
  assert.deepEqual(values(key,4),[7.467,7.895,6.426,6.721]);
  assert.deepEqual(values(key,5),[.428,.845,1.383,.295,.682,2.271]);
  assert.deepEqual(values(key,6),[31.82,2.27,5.68,15.91]);
});

test('on A92 no weaker ace exists, yet ace-three diamonds can call if eight-containing heart draws bet',()=>{
  const key='40/UTG+1/CO';
  assert.deepEqual(values(key,1),[31.28,15.58,8.16,10.27]);
  assert.deepEqual(values(key,2),[13.904,44,11.878,9.132,44,11.878]);
  assert.deepEqual(values(key,3),[9.49,25.95,54.44,10.79,25.73,61.85]);
  assert.deepEqual(values(key,4),[49.21,61.53,30.23,28.28]);
  assert.deepEqual(values(key,5),[-.294,-.862,.17,-.402,.093,-.089]);
  assert.deepEqual(values(key,6),[34.09,25,25,79.55]);
});
