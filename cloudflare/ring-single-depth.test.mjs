import test from 'node:test';
import assert from 'node:assert/strict';
import {ringSingleGroups} from './study/content/flop/ring-single-groups.js';
import {range,sample} from './study/content/flop/short-report-study.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {boardText} from './study/notation.js';
import {riverData} from './study/river-study.js';

const lessons=ringSingleGroups.flatMap(g=>g.list);
const bySpot=new Map(lessons.map(({matchup:m,sections})=>[
  [m.depth,m.opener,m.defender].join('/'),sections
]));

function checkCharts(key,scenario,expected){
  test(scenario,()=>{
    assert.ok(bySpot.has(key),'Missing SRP lesson for '+key);
    assert.equal(bySpot.get(key).length,expected.length,key);
    expected.forEach((row,i)=>assert.deepEqual(values(key,i+1),row,key+' section '+(i+1)));
  });
}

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

checkCharts('40/UTG/UTG+1','a red ten has two immediate straight-flush cards, the red queen none, even though both face a larger flush',[
  [94.03,29.02,3.36,17.48],
  [11.82,25.91,9,15.1],
  [11.62,60,7.32,51.92,3.03,43.84],
  [63.19,49.73,61.23,53.32,59.51,57.86],
  [4.55,75,36.36]
]);

checkCharts('60/UTG/UTG+1','in a 60bb gap changing Q to J doubles the caller’s straights and the ace of hearts removes weaker raises',[
  [70.33,26.7,8,22.55],
  [10.71,6.01,10.68,10.93],
  [14.606,4.03,14.606,1.386],
  [26.21,32.66,29.54,31.79,22.57,29.54,26.03,28.63],
  [39.77,50,78.41,75]
]);

checkCharts('100/UTG/UTG+1','54s at 100bb can win more from the bet on 753 while 763 wins far more when called',[
  [82.97,62.5,5.06,1.34],
  [8.05,6.295,7.53,4.365],
  [.635,.223,-.222,1.107],
  [71.01,68.18,68.89,61.52,0,0],
  [76.14,0,77.27]
]);

checkCharts('35/UTG/LJ','AT against each tier stays within one point but facing all top-pair calls on AKT crosses half',[
  [.71,45.7,0,11.23],
  [23.19,26.02,22.2,13.57],
  [9.06,13.04,10.58,6.095],
  [68.04,20.71,40.11,68.25,21.41,51.13],
  [9.09,12.5,12.5,12.5]
]);

checkCharts('40/UTG/LJ','KQ facing a check-jam on AQQ can beat the price if AA led, but fewer weak trips have the opposite effect',[
  [80.4,7.18,1.02,25.6],
  [11.575,3,7.575,6],
  [47.11,44.74,43.52,39.51,37.95,39.64],
  [39.51,49.45,34.22,36.31],
  [4.55,2.27,96.59,50]
]);

checkCharts('60/UTG/LJ','when A32 replaces 432 the nuts have the same called equity, but whether AT stays changes the preferred size',[
  [61.8,4.58,13.66,29.02],
  [1.8,2.99,0,.42],
  [30.39,94.11,60.88,94.1],
  [1.178,1.616,1.318,1.146,.88],
  [96.59,89.77,39.77,76.14,50]
]);

checkCharts('100/UTG/LJ','AQ holding a heart on AJT can call a flush-only raise when the same hero on KJT cannot',[
  [42.27,21.32,21.18,1.66],
  [11.18,5.62,15.06,14.89],
  [.095,1.09,2.385,1.09],
  [27.95,36.41,11.21,38.44],
  [0,2.27,13.64,15.91]
]);

checkCharts('35/UTG/HJ','J9 on KT4 defends two more club turns and recovers just enough to call the flop',[
  [65.22,34.16,14.98,9.92],
  [6.37,5.18,4.81,5.92],
  [22.97,26.08],
  [18.5,32.95,18.54,33.03,9.93,26.29],
  [.504,-.059,.843,.118],
  [34.09,38.64,20.45,13.64]
]);

checkCharts('40/UTG/HJ','on T54 the extra runner-runner chances of 66 vanish at a turn price above 29 percent',[
  [28.63,2.33,27.75,38.57],
  [43.36,18.88,5.06,0],
  [17.05,27.79,35.1,12.78,24.3,32.07],
  [25.26,26.42,9.23,9.07],
  [1.003,.335,-.223,.483,.335,-.224],
  [22.73,79.55,15.91,22.73]
]);

checkCharts('60/UTG/HJ','quad kings retain less than 100 percent and a checked bet earns only what the opponent actually puts in',[
  [97.55,59.04,.48,23.63],
  [24.84,10.896,8.904,3,48.732,8.904],
  [.811,.764,1.661,1.117,.256,.557],
  [99.8,100,99.8,99.9],
  [95.45,100,100,100]
]);

checkCharts('100/UTG/HJ','on J96 a heart ace helps against every shown draw yet removes too many of them for a 2c bluff-catch',[
  [4.41,39.18,30.18,12.69],
  [8.265,8.545,4.32,6.98,9.635,5.555],
  [65.91,72.73,18.18,68.18,75,18.18],
  [41.76,29.94,46.71,37.11,35.47],
  [4.586,3.188,4.972,3.41,5.137,4.293,5.608,3.967],
  [68.18,4.55,70.45]
]);

checkCharts('35/UTG/CO','raising 99 remains profitable on KT9 when sets and straights shove, though calling the shove is not',[
  [96.29,40.66,3.28,23.68],
  [13.97,9.54,5.18,7.31],
  [24.53,39.75,48.37,53.23,34.21],
  [36.23,54.99,8.77,36.23,51.85,11.92],
  [7.333,8.953,8.839],
  [22.73,90.91,2.27,2.27]
]);

checkCharts('40/UTG/CO','on 983 nut hearts and QT hearts earn the same check-raise value until draws start shoving',[
  [55,57.97,2,1.65],
  [27.36,37.45,25.56,26.46,36],
  [3.771,5.42,4.161,5.419],
  [2.855,5.745,3.97,6.07],
  [35.1,35.53,42.67,25.46],
  [20.45,22.73,25,22.73]
]);

test('A325 would allow a higher straight, and every newly available heart draw on J76 must reach HJ',()=>{
  const wheel=bySpot.get('60/UTG/LJ')[4].riverStudy;
  const strong=r=>r.hand.startsWith('64');
  assert.equal(range({pot:'SRP',depth:60,opener:'UTG',defender:'LJ'},'UTG',wheel.board,wheel.hands[0][0]).some(strong),false);
  assert.equal(showdownRates(wheel.board,wheel.hands[0][0],['6c4c'])[0],3/88);
  const text=bySpot.get('100/UTG/HJ')[3].paragraphs.join('');
  const reach=range({pot:'SRP',depth:100,opener:'UTG',defender:'HJ'},'HJ','Jh7h6d2c','AhAd');
  const examples=[...text.matchAll(/([AKQJT2-9])❤️([AKQJT2-9])❤️/gu)];
  assert.ok(examples.length>=2);
  for(const [label,a,b] of examples){
    assert.ok(reach.some(({combo})=>combo.includes(a+'h')&&combo.includes(b+'h')),label);
  }
});

checkCharts('60/UTG/CO','on AK9 the lower gutshot gains more from raising only until UTG stops folding dominated draws',[
  [85.45,48.11,11.27,12.04],
  [12.34,6.49,8.37,4.76],
  [.973,1.097,.944,.588,1.061,.213],
  [48.47,74.93,80.71,16.13,16.08,47.92],
  [6.82,6.82,39.77]
]);

checkCharts('100/UTG/CO','KK can deny more equity on 654 than AA, while extra chips from calls are worth more with AA',[
  [76.57,67.88,7.5,3.55],
  [18.24,37.58,32.67,54.295],
  [41.93,56.99,49.83,55.91],
  [5.794,7.184,7.915,5.644,7.328,7.862],
  [6.679,6.56,7.009,7.187],
  [69.32,88.64]
]);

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

checkCharts('60/UTG/SB','922 quads barely need protection while 992 deuces full would rather induce the twelve offsuit AJ bets',[
  [4.91,0,52.14,77.63],
  [6.06,9.94,1.47,3.4],
  [77.07,83.23,98.08,0,99.9,99.9,100,95.56],
  [.86,.055,.915,1.16,0,1.16],
  [.915,.86,.888,.97,1.16,1.543],
  [0,2.27,84.09,2.27]
]);

checkCharts('100/UTG/SB','the unblocked club 76s makes a 25bb three-bet callable with a set of sixes on 763',[
  [46.81,9.6,26.39,51.07],
  [3.88,8.18,5.82,7.79],
  [5.15,94.85,34.7,85.91],
  [35.44,37.96,35.44,35.44,35.99],
  [37.96,15.07,38.47,35.99,35],
  [0,0,97.73,100]
]);

test('on 954 a red ace-deuce beats both king high flushes, but runner-runner straight flushes survive',()=>{
  assert.deepEqual(values('40/UTG/SB',6),[.2,.1,91.21]);
});

test('the 922 fold example can win a wheel straight flush even though its contribution rounds to zero',()=>{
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

checkCharts('35/UTG+1/LJ','876 and A76 differ by just 0.03 points in LJ equity, but adding AJ calls turns the bare KQ bet negative',[
  [96.67,21.83,1.17,12.24],
  [11.76,22.97,9.63,13.99],
  [-.974,1.466,-.794,.714,-1.269,.426,.302,.177],
  [.492,.292,.092,-.162],
  [2.129,1.104,1.65,.743,1.139,.356],
  [93.18,72.73,6.82,4.55,77.27]
]);

checkCharts('40/UTG+1/LJ','on 997 the extra 97s boat does not outweigh hearts with T9 facing a jam after raising to 11',[
  [38.94,4.93,36.33,20.68],
  [6.76,4.15,6.64,7.28],
  [3,4,3,3.218],
  [34.28,38.13,22.93,22.84],
  [25.77,25.56,30.76,33.15,28.58,32.36],
  [45.45,60.23,20.45,17.05]
]);

checkCharts('60/UTG+1/LJ','65s has a second end on 872 but gains less from a bet, even with nearly identical early betting rates',[
  [13.6,13.63,50.46,52.81],
  [7,15.54],
  [65.61,28.86,73.06,39.73],
  [-.638,1.553,.915,-.345,1.021,.676],
  [1.241,.376,.907,.211],
  [0,90.91,84.09,77.27]
]);

checkCharts('100/UTG+1/LJ','raising to 25 leaves 35.9 percent required on the turn; the heart seven can be a fold even with KQ',[
  [.91,.95,35.63,26.59],
  [15.07,3.745,10.19,6.365],
  [28.54,36.36,26.63,45.78],
  [10.07,3.34,3,8.19,5.425,0],
  [35.49,85.54,39.85,87.13,35.9],
  [.763,-3.018,6.14,2.224],
  [86.36,0,95.45,95.45,97.73]
]);

checkCharts('35/UTG+1/HJ','moving JJ on T98 one rank up preserves ten calls against a second shot but flips the flop call',[
  [51.9,2.17,14.1,.43],
  [2.44,6.225,1.79,4.28,4.605,5.87],
  [47.73,32.35,8.33,47.88,32.42,8.33],
  [73.9,65.93,70.83,50.47,34.21],
  [1.588,.194,.556,-1.614],
  [3.41,75,88.64,88.64]
]);

test('changing only the opposing cards preserves the selected river while turning a win into quads or a split',()=>{
  const cases=[
    ['two-nines',[1,1,1,-1]],
    ['bare-seven',[-1,0,0,-1]],
    ['ace-ten-mix',[-1,0,-1,-1]]
  ];
  for(const [name,expected] of cases){
    const spec=lessons.find(l=>l.id==='ring-single-'+name).sections.find(s=>s.riverStudy).riverStudy;
    const {games,initial}=riverData(spec);
    assert.deepEqual(games[0].map(rows=>rows.find(([card])=>card===initial)?.[1]),expected,name);
  }
});

checkCharts('40/UTG+1/HJ','on QJT the ordinary nut flush blocks every straight flush, while 98 hearts can face a royal',[
  [49.15,13.71,17.91,1.84],
  [15.04,10.36,10.2,12.83],
  [9.066,3.886,3.066],
  [85.1,92.5,100,77.35,6.79,52.09,36],
  [9.141,14.824,16.984,8.586,13.209,14.097],
  [0,0,2.27,100]
]);

checkCharts('60/UTG+1/HJ','two 4.32 percent checks both leave five weighted combos against AQ, with opposite value bets',[
  [95.32,57.28,1.03,15.79],
  [7.69,2.99,1.78,2.41],
  [9,5,9,4,9,5],
  [12.65,49.02,76.14],
  [-3.735,-.098,2.614,4.705,1.831,-1.044],
  [0,4.55,9.09,79.55,100]
]);

checkCharts('100/UTG+1/HJ','one fewer forced chop can make the nuts a fold, unless a tiny slice of T9s also pushes',[
  [78.55,28.81,5.22,.67],
  [7.11,1.2,7.56,6.05],
  [47.73,46.59,47.73,44.89,47.73,50],
  [46.59,44.89,50,45.78,44.3],
  [-1.805,-.201,1.348,12.054],
  [39.77,50,77.27,96.59,96.59]
]);

checkCharts('35/UTG+1/CO','the weakest trip king can gain by raising without being called by a worse king',[
  [82.71,30.32,15.91,21.49],
  [40.46,15.23,6,40.46,15.23,6],
  [31.24,13.94,33.13,2.17,34.21],
  [7.467,7.895,6.426,6.721],
  [.428,.845,1.383,.295,.682,2.271],
  [31.82,2.27,5.68,15.91]
]);

checkCharts('40/UTG+1/CO','on A92 no weaker ace exists, yet ace-three diamonds can call if eight-containing heart draws bet',[
  [31.28,15.58,8.16,10.27],
  [13.904,44,11.878,9.132,44,11.878],
  [9.49,25.95,54.44,10.79,25.73,61.85],
  [49.21,61.53,30.23,28.28],
  [-.294,-.862,.17,-.402,.093,-.089],
  [34.09,25,25,79.55]
]);

checkCharts('60/UTG+1/CO','76 protects its pair immediately on 654, but can gain by waiting with the nuts on 543',[
  [71.88,57.55,1.74,5.68],
  [1.6,2.824,.82,1.584],
  [.873,-.036,.111,.609],
  [63.84,33.03,62.89,93.94],
  [.837,.397,.72,.895],
  [29.55,22.73,11.36,3.41]
]);

checkCharts('100/UTG+1/CO','the wheel on 432 calls a 35bb check-raise with diamond redraws only if the other wheels raise too',[
  [65,46.76,21.65,24.2],
  [1.34,0,1.02,3],
  [10.61,50.76,6.52,47.73],
  [4.48,.45,40.57,37.27],
  [45.51,44.16,50.84,48.9],
  [60.23,60.23,60.23,73.86]
]);

checkCharts('35/UTG+1/BTN','swapping the heart ten with the heart six admits three non-heart 98s straights and protects a straight flush',[
  [74.08,18,12.66,45.15],
  [12.61,9,0,12.61,9,3],
  [8.79,4.44,8.69,8.79,4.44,8.79],
  [32.25,40.52,36.97],
  [32.25,34.23,36.04,37.7],
  [97.73,100,100]
]);

checkCharts('40/UTG+1/BTN','995 gives the smaller heart draw a straight-flush redraw against quads and three more calls to a turn shove',[
  [26.31,58.64,12.05,.71],
  [6.904,4,3.604,11.604,8.992,16.992],
  [.1,.2,.1,4.55],
  [27.52,17.08,27.76,29.68],
  [-.311,-2.811,.326,-2.739],
  [38.94,11.73,99.78,56.51],
  [100,100,100,97.73]
]);

checkCharts('60/UTG+1/BTN','T9 hearts has more equity against flushes on AK8 but fewer flushes willing to call its third bet',[
  [44.94,4.64,4.69,1.33],
  [6,9.89,8.755,14.87],
  [.945,3.3,2.3,5.09],
  [.745,1.105,2.535,2.895],
  [-.702,.678,.566,1.406],
  [2.27,100,100]
]);

checkCharts('100/UTG+1/BTN','identical button betting percentages conceal different returns from 77 and 88 against 96 hearts',[
  [13.08,45.44,20.65,12.96],
  [12,8.875,12,8.875],
  [51.62,48.89,50.25,95.56,92.83,94.19],
  [.488,.287,.2,.434],
  [.573,.372,.284,.363],
  [18.18,97.73,88.64,31.82]
]);

checkCharts('35/UTG+1/SB','the early opener can hold suited KJ after a small blind flat, and KT hearts makes the club king a call',[
  [58.71,97.55,10.15,1.13],
  [6,10.295,5.6,10.895],
  [46.19,45.3,37.11,35.69,35.83],
  [52.27,47.73,25.71,22.07],
  [36.81,34.87,33.38],
  [60.23,31.82,6.82]
]);

checkCharts('40/UTG+1/SB','two KJT models use 50.442 big bets each, yet their second barrel changes the KTo call by nearly a blind',[
  [78.61,39.22,21.27,42.53],
  [21.5,18.88],
  [50.442,50.442,37.824,37.824],
  [24.97,31.38,28.65,34.7],
  [-.004,-.418,.843,.502,.482,-.177,1.28,.722],
  [9.09,81.82,70.45]
]);

checkCharts('60/UTG+1/SB','a blocker costs five profitable flush draws on 874 while protecting jacks full from a second straight flush',[
  [38.73,.84,30.76,59.42],
  [0,2.72,4,2.72],
  [16.77,13.12,38.11,38.11],
  [35.07,52.97,38.11],
  [38.5,33.51,62.67,59.8,37.46],
  [97.73,100,2.27]
]);

test('the diamond six upgrades A2 on 543, leaving only the non-diamond sevens not held by 76 for a split',()=>{
  const outs=riverOutcomes('5h4d3c6d','Ad2d','7c6c');
  const plain=outs.find(c=>c.card==='Qs');
  assert.equal(plain.hero.category,4);
  assert.equal(plain.hero.best,'6d5h4d3c2d');
  assert.equal(plain.villain.best,'7c6d5h4d3c');
  assert.equal(outs.filter(c=>c.result>0).length,9);
  assert.deepEqual(outs.filter(c=>!c.result).map(c=>c.card).sort(),['7h','7s']);
  const l=lessons.find(d=>d.id==='ring-single-five-of-diamonds');
  assert.ok(l.resolution.includes(plain.hero.best[0]+' 高順'));
});

checkCharts('100/UTG+1/SB','on 766 raising the small blind hits 53 and 54 differently despite nearly identical raise rates',[
  [17.93,.17,46.15,65.26],
  [7.77,10.935,7.77,8.1],
  [1.67,-.191,1.41,-.065],
  [25.87,34.64,17.57,18.37,30.08],
  [1.479,1.152,1.345,1.051],
  [100,100,97.73]
]);

checkCharts('40/LJ/HJ','LJ has 52 two-pair-or-better hands on both boards but the same set can raise-fold or call the shove',[
  [0,36.57,60.26,23.16],
  [52,22.39,52,13.59],
  [21.63,5.86,11.5,30.34,3.755,4.56],
  [32.54,30.53,33.58,32.36,29.94],
  [-.917,-.875,.201,-.1,1.398,1.299,2.026,1.652],
  [100,2.27,90.91,0,97.73]
]);

checkCharts('60/LJ/HJ','Middle set gains from a pot bet when the caller adds JTs to top pair',[
  [84.33,50.75,5.73,18.61],
  [3.825,10.32,4.135,21.66],
  [88.35,14.26,97.08,27.1],
  [1.826,1.247,1.293,2.013,1.989,2.037],
  [2.013,1.989,2,2.01,2.006,2.017],
  [20.45,22.73,97.73]
]);

checkCharts('100/LJ/HJ','A missing spade nine adds a better boat and reverses a flop call despite 90 percent turn calls',[
  [99.5,78.77,0.1,11.87],
  [0,1,2,1,1,2],
  [51.38,38.54],
  [56.06,1.52,65.15,42.05,1.14,65.15],
  [6.335,8.589,1.826,-0.928,4.826],
  [84.09,84.09,0,0]
]);

checkCharts('40/LJ/CO','Betting ace-king loses if checked hands always reach showdown but saves money facing a turn lead',[
  [44.65,18.02,30.07,50.52],
  [47.61,90,5.545,155.065],
  [-.549,.504,-.045,-.428,.856,.428],
  [3.369,3.414,3.112,2.765,4.501,4.073,3.72,3.621],
  [34.12,28.43,20.7,41.24,37.89,25.86],
  [77.27,93.18,0,72.73,0]
]);

checkCharts('60/LJ/CO','Pocket tens with no heart call a second jack, yet only a heart can profitably call on the flop',[
  [28.2,47.05,36.45,22.85],
  [6.84,17.57],
  [29.37,28.65,39.31,36.32],
  [.022,-1.923,-.101,-1.993,1.722,.31,1.21,-.283],
  [26.28,30.62,9.55,1.34],
  [28.445,.72,4.085],
  [75,61.36,68.18,4.55,0,9.09]
]);

checkCharts('100/LJ/CO','Both players have 8.115 sets on 642 but a single 33 call switches a diamond A5 raise to a call',[
  [79.19,62.2,8.3,2.55],
  [7.335,10.825,8.115,8.115],
  [7.335,3.7,12,8.115,3.7,12.9],
  [-.124,1.671,1.334,1.626],
  [1.671,.248,-1.175,1.626,.689,-.248],
  [60.23,60.23,76.14]
]);

checkCharts('40/LJ/SB','A nine or seven kicker adds the same 0.448bb on 882 but only one can call a trips-or-better raise',[
  [14.52,0,50.25,72.97],
  [16.62,15.265,18,12.265],
  [31.22,26.12,22.18,19.71],
  [.524,.448,.527,.448],
  [26.12,31.17,35.27,19.71,24.61,28.63],
  [0,13.64,27.27,50,68.18,15.91]
]);

checkCharts('60/LJ/SB','Nineteen bigger straights both times but only one suited 87 cannot meet the shove price on JT9',[
  [28.89,62.27,71.09,2.11],
  [0,10.38,4.4,14.58],
  [19,3,20.315,19,2.73,11.215],
  [46.16,38.66,40.77,40.73,40.76],
  [38.66,39.31,39.1],
  [22.73,21.59,60.23,70.45,84.09]
]);

checkCharts('100/LJ/SB','Suited 54 sees nearly identical leads on A73 but adding paired heart draws flips only A93',[
  [11.5,11.49,1.93,.79],
  [13.22,12.22,13.22,12.22],
  [44.02,28.75,37.28,18.31],
  [2.44,14.655,5.395,11.7],
  [41.3,41.47,40.27,31.65,34.87,31.84],
  [86.36,86.36,90.91,79.55]
]);

checkCharts('40/HJ/CO','Facing only boats when 0.005 aces remain costs 29bb conditional on the shove but just 0.00124bb per lead',[
  [10.55,13.58,79.16,15.01],
  [2.235,.005,.005,.4],
  [4.44,4.44,49.44,39.64],
  [-29.033,-1.238,8.086,27.838],
  [-6.011,-.174,2.31,6.604],
  [2.27,50,100]
]);

test('a river ten against J9 makes hero tens full but leaves jacks full of nines unchanged',()=>{
  const l=lessons.find(d=>d.id==='ring-single-jack-again');
  const {board,hands}=l.sections.at(-1).riverStudy;
  const opp='Jc9c';
  const outs=riverOutcomes(board,hands[0][0],opp).filter(x=>x.card[0]==='T');
  assert.deepEqual(outs.map(x=>x.result),[-1,-1]);
  const boat=h=>h.best[0]+' 滿 '+h.best[6];
  const comparison=l.resolution.split(boardText(opp))[1];
  for(const {hero,villain} of outs){
    assert.ok(comparison.includes(boat(hero)));
    assert.ok(comparison.includes(boat(villain)));
  }
});

test('J54 and J94 count a CO first bet only after an LJ check',()=>{
  const l=lessons.find(d=>d.id==='ring-single-jack-again');
  const {peer,item}=sample(l.matchup);
  const text=l.sections[0].paragraphs.join(' ');
  for(const [i,r] of [peer,item].entries()){
    const check=100-r.bet;
    const firstBet=+(check*r.other/100).toFixed(2);
    assert.equal(values('60/LJ/CO',1)[i+2],firstBet);
    assert.ok(text.includes(+check.toFixed(2)+'%')&&text.includes(firstBet+'%'),r.board);
  }
});

checkCharts('60/HJ/CO','Two straight-flush cards do not offset six extra flushes against the bottom flush on 652',[
  [71.04,6.8,1.05,16.76],
  [9,18,9,12.1],
  [67.58,7.1,65.56,.97],
  [27.26,28.52,27.89,26.68],
  [-.158,-.472,.159,.018],
  [4.55,2.27,2.27,77.27,77.27]
]);

checkCharts('100/HJ/CO','An A9 check-raise wants the same 4.72 AJ combos to fold on A76 and call on A97',[
  [3.71,25.95,33.31,25.76],
  [16,8.715,23,8.115],
  [4.92,18.455,4.72,15.505,3.195,16.185,4.72,13.73],
  [21.73,84.69,42.74,75.76],
  [1.734,.95,.395,-.389,2.21,2.445,2.599,2.835],
  [1.734,.95,-.389,.454,.024,-1.457],
  [95.45,93.18,25,95.45,95.45]
]);

checkCharts('35/BTN/SB','On Q96 eights remove extra double gutshots but beat the 39.31 percent price where sevens cannot',[
  [78.19,7.82,7.83,34.05],
  [13,1.09,4,0,22,2.97,36,13.64],
  [2.97,5.64,2,2,2.97,5.64,4,2],
  [56.46,58.54,41.05,47.27,51.18,37.63,39.31],
  [-19.185,1.257,6.071,-20.312,-1.203,2.681],
  [22.73,81.82,81.82,90.91,75]
]);

checkCharts('40/BTN/SB','On QJT a diamond QJ can call a raise including QT but no JT by a fraction of a point',[
  [50.52,4.43,21.86,46.05],
  [5.58,8.47,8.26,5.56],
  [16.19,49.43,9.87,17.27,18.12,49.43,87.58,32.02],
  [20.32,26.69,26.76,32.02,30.08],
  [24.2,30.22,30.29,35.25,30.08],
  [97.73,98.86,100,50,97.73,2.27]
]);

checkCharts('100/BTN/SB','Quads wait on KK7 but bet AKK when only the two lowest pocket pairs stop calling the turn',[
  [17.01,47.45,12.2,17.51],
  [37.14,38.37,36.09,13.83],
  [50.55,18.73,59.22,76.53,31.89,6.33,59.22,51.75],
  [2.525,2.845,1.595,1.975],
  [2.667,2.488,2.31,1.804,1.634,1.463],
  [97.73,100,95.45,100,100]
]);

checkCharts('14/BTN/SB','A 0.3-combo JTo straight becomes a check-shove near-tie with six aces on KQJ',[
  [70.6,0,13.2,68.67],
  [0,.3,13.12,0],
  [91.19,71.65,49.53,20.57],
  [16.9,20.57,48.23,32.78,53.41,32.49,74.81,34.06],
  [2.524,5.662,3.097,2.524,.681],
  [2.524,2.524,2.524,2.48,2.518,2.538],
  [3.41,50,87.5,93.18,76.14,87.5]
]);

test('J96 followed by 2c gives QT of hearts one more winning river than a pair of sixes with the flush draw',()=>{
  const last=bySpot.get('100/UTG/HJ').at(-1);
  const {board,hands}=last.riverStudy,hero=hands[0][0];
  assert.equal(hero,'AhAd');
  const wins=card=>riverOutcomes(board,hero,card).filter(r=>r.result===-1).map(r=>r.card);
  for(const [hand,n,nonHearts] of [['QhTh',14,'K8'],['6h5h',13,'65']]){
    const outs=wins(hand);
    assert.equal(outs.length,n);
    assert.equal(outs.filter(c=>c[1]==='h').length,8);
    assert.ok(outs.filter(c=>c[1]!=='h').every(c=>nonHearts.includes(c[0])));
    assert.ok(last.paragraphs.some(p=>p.includes(boardText(hand))&&p.includes(n+' 張')),hand);
  }
});
