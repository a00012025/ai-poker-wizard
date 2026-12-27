import {suitDecision} from './study/suit-decisions.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {riverData} from './study/river-study.js';
import nodes from './study/data.js';

const iso='iso-Th8d7c-vs-R6-C-',open='c30-SB-Th8d7c-vs-R6-C-';
function sections(slug,point,combo){
  const page=articleById.get('blind-ten-'+slug);
  assert.ok(page,slug);
  const {lesson}=page;
  assert.equal(lesson.spectrum,point);
  assert.deepEqual(lessonStudy(lesson).controls.spectrum.slice(3,6),['deal',nodes[point].actor==='SB'?'1':'0',combo]);
  for(const key of lesson.nodeIds)assert.ok(nodes[key],key);
  return lesson.sections;
}
const values=s=>s.chart.rows.map(r=>r[1]);
test('after a limp-call, 76 trades a frequent shove for a check on the highest equity card',()=>{
  const s=sections('seven',iso+'2s','7h6h');
  assert.deepEqual(values(s[0]),[45.57,38.54,65.96,83.75]);
  assert.deepEqual(values(s[1]),[78.8,84.2,0,0]);
  assert.deepEqual(values(s[2]),[10,14,44,4]);
  const [[deuce]]=riverData(s[2].riverStudy).games;
  assert.equal(deuce.filter(r=>r[1]===-1).length,10);
  assert.deepEqual(values(s[3]),[7.1,15.6,97.1,8]);
  assert.deepEqual(values(s[4]),[14.1,.2,0,92]);
  assert.deepEqual(values(s[5]),[-.001,.023,-.398,-1.067]);
});

test('the same T877 pot has six more 87 and fewer 96 when the small blind opened',()=>{
  const s=sections('jack',open+'7s','JsTc').slice();
  assert.deepEqual(values(s.splice(1,1)[0]),[0,25.5,0,61]);
  assert.deepEqual(values(s[0]),[100,40.8]);
  assert.deepEqual(values(s[1]),[2.3,12,7.32,4]);
  assert.deepEqual(values(s[2]),[0,6]);
  assert.deepEqual(values(s[3]),[4.55,12.5,15.91,84.09]);
  assert.deepEqual(values(s[4]),[16.77,22.47,67,60.26]);
  assert.deepEqual(values(s[5]),[49.56,55.76,76.7,13.6]);
  assert.deepEqual(values(s.at(-1)),[-.004,.01]);
});

test('the most profitable slow play on T879 was barely present among the flop leads',()=>{
  const s=sections('queen',iso+'9s','QsJs');
  assert.deepEqual(values(s[0]),[65.96,85.49,96.48]);
  assert.deepEqual(values(s[1]),[97.1,48.5,100]);
  assert.deepEqual(values(s[2]),[3.41,50,96.59]);
  assert.deepEqual(values(s[3]),[13.19,12.72,17.1,23.72,19.3,30.43]);
  assert.deepEqual(values(s[4]),[.151,.368,1.192,2.255]);
  assert.deepEqual(values(s[5]),[92.2,100,.6]);
});

test('one price, two almost equal equities, and a gutshot with less than the check-down price',()=>{
  const s=sections('eights',iso+'7s-vs-R10','8h6d');
  assert.deepEqual(values(s[0]),[33.5,33.52,23.87]);
  assert.deepEqual(values(s[1]),[3.4,3.41,-.45]);
  assert.deepEqual(values(s[2]),[.009,-.11,.046]);
  assert.deepEqual(values(s[3]),[11.36,4.55,15.91]);
  const games=riverData(s[3].riverStudy).games;
  assert.deepEqual(games.map(row=>row[0].filter(([card,r])=>r===1).length),[5,2,7]);
  assert.deepEqual(values(s[4]),[9.09,22.73,11.46,5.66]);
  assert.deepEqual(values(s[5]),[36.12,33.52,24.55,23.87]);
  assert.deepEqual(values(s[6]),[.905,-.11,-.008,.046]);
});

test('the nine removes calls on one line, but changing the opener reverses the incentive to bet J9',()=>{
  const s=sections('nine',iso+'9s-X','AcJc');
  assert.deepEqual(values(s[0]),[84.33,83.45,92.5,.3]);
  assert.deepEqual(values(s[1]),[46.77,37.14,16.6,12.34]);
  assert.deepEqual(values(s[2]),[100,.9,100]);
  assert.deepEqual(values(s[3]),[93.18,96.59,50,3.41]);
  assert.deepEqual(values(s[4]),[69.09,10.01,79.54,91.76]);
  assert.deepEqual(values(s[5]),[2.01,18.1,.3,96.5]);
  assert.deepEqual(values(s.at(-1)),[-.181,.04]);
  const {lesson}=articleById.get('blind-ten-nine');
  assert.deepEqual(lesson.replyStudy,{id:iso+'9s-X-vs-R5',combo:'AcJc'});
  assert.ok(lesson.nodeIds.includes(open+'9s-X'));
});

test('a second diamond changes A5 and the chance to even see a 2bb stab',()=>{
  const s=sections('ace-nine',iso+'Kd-X','Ac9c');
  assert.deepEqual(values(s[0]),[36.39,35.76,14.88,2.71]);
  assert.deepEqual(values(s[1]),[67.92,65.83,34.9,81.1]);
  assert.deepEqual(values(s[2]),[37.59,56.05,73.85,47.06]);
  assert.deepEqual(values(s[3]),[75.8,0,24.2,88.9]);
  assert.deepEqual(values(s[4]),[93.18,67.05,86.36,86.36]);
  const [[r]]=riverData(s[4].riverStudy).games;
  assert.equal(r.filter(v=>v[1]===-1).length,12);
  assert.equal(r.filter(v=>v[1]===0).length,5);
  assert.deepEqual(values(s[5]),[-.02,.019]);
});

test('76 faces almost unchanged folding mass, yet higher fold frequency and lower shove EV on the king',()=>{
  const s=sections('shove',iso+'Kd','7h6h');
  assert.deepEqual(values(s[0]),[88.72,88.71,118.38,109.38]);
  assert.deepEqual(values(s[1]),[42.84,44.78]);
  assert.deepEqual(values(s[2]),[33.62,29.78,41.09,33.56]);
  assert.deepEqual(values(s[3]),[73.68,61.79,24.51,19.68]);
  assert.deepEqual(values(s[4]),[-5.55,-8.49]);
  assert.deepEqual(values(s[5]),[8.57,8.96,-3.17,-4.69]);
  assert.deepEqual(values(s[6]),[5.395,4.267,5.396,4.244]);
  for (const [k,v] of values(s[6]).slice(0,2).entries()){
    assert.ok(Math.abs(values(s[5])[k]+values(s[5])[k+2]-v)<.011);
  }
});

test('A8 improves in showdown share against larger bets while the jack disappears and A4 remembers the flop suits',()=>{
  const s=sections('spade',iso+'9s-vs-R5','As8c');
  assert.deepEqual(values(s[0]),[21.6,27.04,33.88]);
  assert.deepEqual(values(s[1]),[26.61,15.6,0,7,25.58,41.44]);
  assert.deepEqual(values(s[2]),[11.88,21.32,27.26]);
  assert.deepEqual(values(s[3]),[75.6,97.8,.2]);
  assert.deepEqual(values(s[4]),[97.8,15.7,10.1]);
  assert.deepEqual(values(s[5]),[.265,.073]);
  assert.deepEqual(values(s[6]),[.034,-.007]);
});

test('the check to 2bb has more air and more monsters than 5bb, and the later raise uses a different denominator',()=>{
  const s=sections('check-raise',iso+'2s-X-vs-R2','7h6h');
  assert.deepEqual(values(s[0]),[98.8,3.8,37.5,84.6]);
  assert.deepEqual(values(s[1]),[14.1,99.6,92,100]);
  assert.deepEqual(values(s[2]),[46.37,35.04,13.1,3.55]);
  assert.deepEqual(values(s[3]),[73.2,13,35.5,64.5]);
  assert.deepEqual(values(s[4]),[45.15,42.33,53,45.13]);
  assert.deepEqual(values(s[5]),[.002,-.001,-.002,-.001]);
  assert.deepEqual(values(s[6]),[100,1.1]);
  assert.deepEqual(values(s[7]),[.645,-.077]);
});

test('checking the same king can leave around 27 percent A5 or none, and a jack can block the straight a six needs',()=>{
  const s=sections('jack-eight',open+'Kd-X','Jh8c');
  assert.deepEqual(values(s[0]),[100,10.2,0,89.8]);
  assert.deepEqual(values(s[1]),[96.3,0,.1,93.2]);
  assert.deepEqual(values(s[2]),[76.03,72.22,74.9,69.73]);
  assert.deepEqual(values(s[3]),[26.96,0,1.45,37.53]);
  assert.deepEqual(values(s[4]),[93.18,93.18,9.09]);
  assert.deepEqual(values(s[5]),[.11,4.28,10.06,17.51]);
  assert.deepEqual(values(s.at(-1)),[.101,-.52,.117,0]);
});

test('T9 comparison for the overcard redraw uses a combination SB can actually bet for half pot',()=>{
  const point=iso+'7s-vs-R10';
  const {riverStudy}=sections('eights',point,'8h6d')[3];
  assert.ok(riverStudy.hands[1].some(h=>/^T.9/.test(h)));
  for(const combo of riverStudy.hands[1]){
    const hand=suitDecision(nodes[point].parent,combo);
    assert.ok(hand?.reach>0,combo);
    const i=nodes[nodes[point].parent].actions.findIndex(a=>a.code==='R10');
    assert.ok(hand.freq[i]>0,combo);
  }
});

test('the JT shove appears on a king, when even a jack no longer beats K9 or KJ',()=>{
  const s=sections('king-jack-ten',open+'Kd','JsTc');
  assert.deepEqual(values(s[0]),[66.74,58.14,.3,96.6]);
  assert.deepEqual(values(s[1]),[88.64,11.36,9.09,20.45]);
  const [k9,kj,kq]=riverData(s[1].riverStudy).games[0];
  assert.deepEqual([k9,kj,kq].map(cards=>cards.filter(r=>r[1]===1).length),[5,2,9]);
  assert.deepEqual([k9,kj,kq].map(cards=>cards.filter(r=>r[1]===0).length),[0,4,0]);
  assert.deepEqual(values(s[2]),[12.75,12.02,0,2.47,0,3.71]);
  assert.deepEqual(values(s[3]),[2.48,20.94,15.24,3.87]);
  assert.deepEqual(values(s[4]),[50.61,46.86,41.5,34.88]);
  assert.deepEqual(values(s[5]),[10.123,9.371,2.379,.412]);
  assert.deepEqual(values(s[6]),[-.015,0,-.001,-.037]);
});

test('the six 87 all flat when the board pairs, but only 1.286 of nine do so on a deuce',()=>{
  const s=sections('jack',open+'7s','JsTc');
  assert.deepEqual(values(s.at(-3)),[9.491,3.524,4.005,4.656]);
  assert.deepEqual(s.at(-3).chart.unit,' 組');
  assert.deepEqual(values(s.at(-2)),[1.286,6,7.714,0]);
  assert.deepEqual(s.at(-2).chart.unit,' 組');
});

test('JT has a ten to call with on both boards but the raises come from different pairs',()=>{
  const s=sections('ten-reshove',iso+'Kd','JsTc');
  assert.deepEqual(values(s[0]),[98.9,96.7,15.59,13.4]);
  assert.deepEqual(values(s[1]),[11.011,4.319,.654,12.263]);
  assert.deepEqual(values(s[2]),[99.1,100,99.3,0]);
  assert.deepEqual(values(s[3]),[77.27,11.36,93.18,86.36]);
  assert.deepEqual(values(s[4]),[65.93,28.32]);
  assert.deepEqual(values(s[5]),[29.717,6.775]);
});

test('the nine of hearts removes over a third or only six percent of Q9 calling a five-chip bet',()=>{
  const s=sections('nine',iso+'9s-X','AcJc');
  const [first,second]=[s.at(-3),s.at(-2)].map(values);
  assert.deepEqual(first,[.2342,.1515,.2443,.2289]);
  assert.ok(Math.abs(1-first[1]/first[0]-.3531)<.001);
  assert.ok(Math.abs(1-first[3]/first[2]-.0632)<.001);
  assert.deepEqual(second,[24.03,17.91,5.04,5.03]);
});

test('J8 betting 5bb can call a jam even though the turn raise is the strongest reply',()=>{
  const s=sections('jack-eight',open+'Kd-X','Jh8c');
  assert.deepEqual(values(s.at(-2)),[45.72,23.96,30.32,71.16,32.35,25.41]);
});

test('J8 folds out air on a king while all the tens call',()=>{
  const s=sections('jack-eight',open+'Kd-X','Jh8c');
  assert.deepEqual(values(s[6]),[95.36,0,75.31,30.95]);
});

test('A4 fold weight changes the shoving boundary even with essentially unchanged equity when called',()=>{
  const s=sections('eight-calls',iso+'9s-vs-R5','As8c');
  assert.deepEqual(values(s[0]),[97.8,15.7,37.47,36.81]);
  assert.deepEqual(values(s[1]),[.9455,.7019,.4779,.3313]);
  assert.deepEqual(values(s[2]),[12.1852,11.8408,20.3347,20.3301]);
  assert.deepEqual(values(s[3]),[9.78,9.78,36.76,36.76]);
  assert.deepEqual(values(s[4]),[9.367,9.201,-9.087,-9.184]);
  assert.deepEqual(values(s[5]),[.28,.018,-.46,-.54]);
  assert.deepEqual(values(s[6]),[.28,.018,.246,.024]);
});

test('a deuce turns one double-ended draw into a call while ace-seven folds',()=>{
  const s=sections('nine-two',iso+'2s-X-vs-R5-vs-RAI','9h2d');
  assert.deepEqual(values(s[0]),[100,100,78,41.8]);
  assert.deepEqual(values(s[1]),[86.36,22.73,77.27]);
  assert.deepEqual(values(s[2]),[20.45,15.91,11.36]);
  const games=riverData(s[2].riverStudy).games;
  assert.deepEqual(games.map(row=>row[0].filter(r=>r[1]===1).length),[9,7,5]);
  assert.deepEqual(values(s[3]),[29.55,18.18,11.36]);
  assert.deepEqual(values(s[4]),[35.55,17.14,23.8,25.41]);
  assert.deepEqual(values(s[5]),[6.185,-5.045,-.984]);
  assert.deepEqual(values(s[6]),[17.32,17.32,84.14,25.41]);
});
test('a higher price for the caller can coincide with the stronger calling hand',()=>{
  const s=sections('ace-jack-call',iso+'2s-X-vs-R2-vs-RAI','AcJh');
  assert.deepEqual(values(s[0]),[30.33,25.41]);
  assert.deepEqual(values(s[1]),[30.56,28.11,28.49,23.8]);
  assert.deepEqual(values(s[2]),[22.73,11.36,22.73,11.36]);
  assert.deepEqual(values(s[3]),[22.73,84.09]);
  assert.deepEqual(values(s[4]),[9,.36,6.2,.31]);
  assert.deepEqual(values(s.at(-1)),[.144,1.649,-1.12,-.984]);
});

test('the actual SB calls agree with showdown enumeration, while 76 drops below the call price only on the king',()=>{
  const s=sections('ten-reshove',iso+'Kd','JsTc');
  assert.deepEqual(values(s[6]),[65.93,28.32,26.03,16.71,17.21]);
  assert.deepEqual(values(s[7]),[29.717,6.774,5.378,-.304]);
  for(const [a,b] of values(s[5]).map((v,i)=>[v,values(s[7])[i]]))assert.ok(Math.abs(a-b)<.0011);
});
