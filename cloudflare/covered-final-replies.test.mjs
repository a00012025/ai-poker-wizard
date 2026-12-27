import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {coveredFinalTopics} from './study/content/pko/covered-final-topics.js';

const lessons=coveredFinalTopics.flatMap(g=>g.list);
function check(slug,...ids){
  const id='covered-final-'+slug,lesson=lessons.find(l=>l.id===id);
  assert.ok(lesson,id);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],ids[0]);
  assert.equal(examples[0],handClass(lesson.holding));
  ids.forEach(key=>assert.ok(nodeIds.includes(key),key));
  nodeIds.forEach((key,i)=>{
    const {hands,stage,actions}=nodes[key];
    assert.equal(stage,'FT',key);
    const h=examples[i],r=hands[h];
    assert.ok(r?.reach>0,key+' '+h);
    for(const col of [r.ev,r.freq]){
      assert.equal(col.length,actions.length);
      assert.ok(col.every(Number.isFinite));
    }
  });
  return (i,values,colors=null)=>{
    const {chart}=lesson.sections[i];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

const start='f17581-BTN',seat=s=>'ft-17581-BTN-'+s,last=s=>'return-17581-BTN-'+s;
test('KQo calls only the small blind after raising to two, KTs can call both prices',()=>{
  const r=check('button-kings',last('R2-F-R18'),last('R2-R13-F'),seat('SB-R2'),seat('BB-R2'),start);
  r(0,[26.18,72.83,100,100],'raise');
  r(1,[37.99,28.27],'call');
  r(2,[43.55,42.76,41.01,45.29,45.58,46.86,44.6,45.22]);
  r(3,[7.39,12,6,8.06,9.86,9,3,6.05]);
  r(4,[.30168,.19531,.04176,.50697,-.05429,.06644,-.20905,-.00945],'call');
  r(5,[100,100,100,100,0,100,0,.06],'call');
});
test('A9o, 88 and KQs each go from full call to full fold after SB joins the same shove',()=>{
  const r=check('overcall',last('R18-C'),seat('BB-R18'),seat('SB-R18'),start);
  r(0,[14.38,6.55],'call');
  r(1,[100,100,100,100,100,100,0,90.87,0,100,100,0],'call');
  r(2,[-1.17444,.02815,-.06266,.47612,.19665,-.43524],'call');
});
test('the BB after SB shoves over 2bb has no 13bb flat, even with a mixed pair',()=>{
  const r=check('blind-isolation',last('R2-R13'),seat('SB-R2'),seat('BB-R2'),start);
  assert.deepEqual(nodes[last('R2-R13')].actions.map(a=>a.code),['F','R18']);
  r(0,[13.49,9.37],'jam');
  r(1,[37.98,100,100,0,100,0],'jam');
  r(2,[.00042,.24718,.18935,-.17844,.27102,-.15906],'jam');
});
test('after both blinds jam, BTN pays the same 16bb as against BB alone but now almost never calls 77 or AJs',()=>{
  const r=check('blind-isolation',last('R2-R13'),last('R2-R13-R18'),last('R2-F-R18'));
  r(3,[50.59,53.25,50.2,47.47,50.71,46.43]);
  r(4,[100,100,100,100,.01,100,1.04,100],'call');
  r(5,[1.15442,1.56217,2.17867,2.38139,-.19247,.2963,-.05246,.33247],'call');
});
test('18/13/18 chip shares use both split fractions and only the correct side opponent',()=>{
  const r=check('side-chance',last('R18-C'),seat('SB-R18'),start);
  r(0,[28.39,35.83,35.66,38.61,36.33,33.96]);
  r(1,[56.86,61.38,61.31,64.08,62.8,57.52]);
  r(2,[24.94,22.57,25.31,25.16,23.39,20.43,1.57,.64,.23,.19,.94,3.72]);
  r(3,[41.44,37.54,38.39,35.6,35.86,39.51]);
  r(4,[16.77,19.81,21.39,22.82,20.36,19.21,17.04,20.47,20.39,21.85,20.81,19.34]);
  r(5,[-1.17444,.02815,-.06266,.47612,.19665,-.43524],'call');
});
test('button example uses the real big blind decision after the small blind calls',()=>{
  const r=check('button-pot',start,last('R18-C'));
  assert.equal(nodes[last('R18-C')].hands.KK.freq[1],1);
  r(2,[3.6242,2.92647,2.65746,4.1296,3.4,3.15054],'call');
});

const short='f17134-SB',deep='f17142-SB',ten=a=>'ft-17134-SB-BB-'+a,seventeen=a=>'ft-17142-SB-BB-'+a;
const back=s=>'return-17134-SB-'+s,cover=s=>'return-17142-SB-'+s;
test('the BB pair exercise removes the cards before isolating the small blind calls',()=>{
  const r=check('pair-return',ten('C'),seventeen('C'),short,deep,back('C-R10'),cover('C-R17'));
  r(0,[48.86,51.04,53.74,55.57,59.27,63.27]);
  r(1,[69.15,85.73],'fold');
  r(2,[38.26,36.64,38.36,23.32,21.02,22.46],'call');
  r(3,[34.95,35.88,37.9,40.83,42.35,47.08]);
  r(4,[55.37,58.08,61.57,58.2,62.16,66.14]);
  r(5,[.00007,-.00092,-.00948,-.00217,-.00313,-.00402],'jam');
});
test('K7o blocks the calls after SB opens to 2bb whereas 55 blocks only folds in the displayed detail',()=>{
  const r=check('king-seven-caught',ten('R2'),back('R2-R10'),short,seventeen('R2p5'),cover('R2p5-R17'));
  r(0,[99.86,.72,.01,.01,0,0,96.33,50.54],'jam');
  r(1,[36.1,36.84,35.36,40.78,120.5,129.9,120.59,134.7],'call');
  r(2,[58.49,56.88,59.59,54.27,72.51,71.61,73.96,70.86],'fold');
  r(3,[29.72,26.28,41.55,28.89,30.61,31.87,44.44,40.59]);
  r(4,[.00296,-.00457,.0099,-.0251,-.00552,-.02636,.0195,-.0006],'jam');
});
test('10bb SB Q2s can jam after 2.5 but never calls 10; J9s is a separate low-frequency exception',()=>{
  const r=check('small-queen',back('C-R2p5'),back('C-R10'),short,ten('C'));
  r(0,[100,94.63,39.12,18.21,36.25],'call');
  r(1,[65.73,41.88,85.46,100,100],'call');
  r(2,[34,54.73,2.69,0,0],'jam');
  r(3,[.00007,.00007,-.00229,-.01474,-.01537],'jam');
  r(4,[38.6,40.94,50.13,48.43,76.55]);
  r(5,[-.74088,-.5985,.04764,-.08729,1.89298],'call');
});
test('17bb effective, K2o and TT limp and raise to six, 55 goes straight to 17',()=>{
  const r=check('limp-kickers',cover('C-R3'),cover('C-R17'),deep,seventeen('C'));
  r(0,[15.8,12.72,47.15,70.19,15.23,12.53],'call');
  r(1,[99.98,0,0,0,0,100],'raise');
  r(2,[0,62.95,44.05,.54,100,0],'jam');
  r(3,[.02466,-.05718,-.05798,-.05646,.01492,.10456],'raise');
  r(4,[-.02953,.00565,-.00018,-.00827,.07468,.07183],'jam');
  r(5,[-1.06974,-.41002,-.3429,-.24356,.97869,2.3422],'call');
});
test('K9s mostly folds after limping but nearly always calls the same jam after opening to 2.5bb',()=>{
  const r=check('price-king',cover('C-R17'),cover('R2p5-R17'),deep,seventeen('C'),seventeen('R2p5'));
  r(0,[1.734,1.996,.264,.9588,1.7436,10.266,2.004,8.5224,6.522,2.2564]);
  r(1,[14.27,27.94],'call');
  r(2,[47.99,48.89,48.42,47.91,50.37,43.93,45.15,44.34,43.51,46.32]);
  r(3,[52.15,23.04,99.99,.58,100,72.18,99.98,100,.01,100],'call');
  r(4,[.00001,-.00456,.05109,-.00964,.22237,.00247,.0246,.05419,-.03762,.21983],'call');
});

const hijack='f17132-HJ',front=(seat,size=2)=>'ft-17132-HJ-'+seat+'-R'+size;
const answer=s=>'return-17132-HJ-R'+s;
const co='2-R5',button='2-F-R6',sb='2-F-F-R10',bb='2-F-F-F-R11';
test('HJ pays 3 or 4 more. 97o calls both short players while Q7o calls BTN about half the time',()=>{
  const r=check('hijack-nines',answer(co+'-F-F-F'),answer(button+'-F-F'),hijack,front('CO'),front('BTN'));
  r(0,[70.04,62.62,99.92,100,99.95],'raise');
  r(1,[100,97.83],'call');
  r(2,[100,100,29.84,38.87,0,0],'jam');
  r(3,[30.3,28.85,28.19,29.82,32.59,30.17,28.49,28.1,28.94,32.65]);
  r(4,[.3548,.28526,.24568,.35069,.49987,.12253,.02316,.00001,.06879,.3025],'call');
  r(5,[100,100,100,100,100,100,100,49.66,100,100],'call');
});
test('A6o calls the ten-blind shove after a minraise but folds to eleven and keeps 22bb',()=>{
  const r=check('hijack-six',answer(sb+'-F'),answer(bb),hijack,front('SB'),front('BB'));
  r(0,[9.5268,4.338,2.9268,3.9988,4.0212,8.4048]);
  r(1,[38.51,36.96],'call');
  r(2,[0,100,93.53,100,99.93,82.59,47.11,100,100,0],'jam');
  r(3,[36.01,37.31,40.67,42.02,49.56,33.93,34.14,37.49,42.27,42.73,53.77,35.97]);
  r(4,[0,99.66,100,100,100,0,0,0,100,100,100,0],'call');
  r(5,[-.14216,.00049,.38828,.53788,1.21295,-.54176,-.60705,-.22191,.37754,.41405,1.48635,-.63913],'call');
});
test('CO and BTN shoves leave 88 behind 99 for both remaining seats before BB acts',()=>{
  const ids=[answer(co),answer(co+'-F'),answer(button),front('CO'),front('BTN')];
  const r=check('second-jam',...ids,hijack);
  for(const id of ids.slice(0,3))assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','R'+nodes[id].depth]);
  r(0,[0,100,0,100],'jam');
  r(1,[-.37731,.12585,-.30997,.12986],'jam');
  r(2,[.08,100,.16,100,0,99.99,0,100],'jam');
  r(3,[-.08246,.40152,-.01123,.38178,-.40424,.12408,-.26342,.16094],'jam');
  r(4,[46.94,50.27,46.42,49.21,45.18,48.75,45.2,48.08]);
});
test('BB cannot flat the short shove in these menus, 88 pushes over CO but not over BTN',()=>{
  const ids=[answer(co+'-F-F'),answer(button+'-F'),answer(sb)];
  const r=check('second-blind',...ids,front('CO'),front('BTN'),front('SB'),hijack);
  for(const id of ids)assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','R11']);
  r(0,[7.09,6.04,6.36],'jam');
  r(1,[100,100,100,.1,0,.01,67.61,0,2.94,4.75,100,0],'jam');
  r(2,[.13034,.16258,.31319,-.00672,-.13746,-.16234,-.00398,-.34117,-.01485,-.02496,.13173,-.93391],'jam');
  r(3,[46.94,50.27,44.15,46.42,45.18,48.75,42.81,45.2,54.85,57.89,51.73,53.16]);
});

const doubleShort=co+'-R6',doubleBlind=sb+'-R11',smallCall='11-F-F-C';
test('CO and BTN are already all-in, AQs nearly always folds in SB and often pushes in BB',()=>{
  const ids=[answer(doubleShort),answer(doubleShort+'-F')];
  const r=check('queens-through',...ids,answer(co),front('CO'),hijack);
  r(0,[3.46,3.72],'jam');
  r(1,[0,98.76,0,.01,99.95,.05,100,0,84.2,99.99],'jam');
  r(2,[-.47945,.11756,-.87762,-.29187,.3886,-.07302,.44612,-.53415,.07812,.72194],'jam');
  r(3,[50.27,54.71,52.7,55.04,59.15,38.4,44.88,37.43,40.68,49.84]);
});
test('HJ facing the five-and-six jam prefers 43s to A8o; no folds are imputed from CO or BTN',()=>{
  const r=check('small-pots',answer(doubleShort+'-F-F'),answer(co+'-F-F-F'),answer(button+'-F-F'),
    answer(co),front('CO'),hijack);
  r(0,[100,97.83,53.96],'call');
  r(1,[100,100,0,0,8.12,100],'call');
  r(2,[32.59,30.3,29.82,35.22,41.08,44.15,29.42,26.03,25.56,26.26,28.11,32.06]);
  r(5,[.39024,.04852,-.1237,-.21488,-.01065,.39979],'call');
});
test('HJ can nearly always call off with KQs while usually folding AJs against the two blinds',()=>{
  const r=check('blind-pots',answer(doubleBlind),answer(sb+'-F'),answer(bb),answer(sb),front('SB'),hijack);
  r(0,[38.51,36.96,23.43],'call');
  r(1,[4.0212,2.232,2.4144,4,.9016,.346]);
  r(2,[100,0,100,2.03,99.99,.21],'call');
  r(5,[.31981,-.71542,.46771,-.06812,.25105,-.16392],'call');
});
test('when SB calls an HJ open shove, BB cannot force HJ out and 99 folds',()=>{
  const r=check('blind-over',answer(smallCall),front('BB',11),front('SB',11),hijack);
  r(0,[14.03,3.77],'call');
  r(1,[100,100,100,100,100,100,0,100,0,100,100,0],'call');
  r(2,[67.04,70.56,63.97,65.87,65.13,59.63,51.76,56.92,53.24,55.52,59.28,40.76]);
  r(5,[-.2693,.7251,-.18338,.41811,.75496,-1.33601],'call');
});
test('the three-way charts add weighted chips from the correct main and side pots, not raw win rates',()=>{
  const short=check('small-pots',answer(doubleShort+'-F-F'));
  short(3,[23.33,19.83,17.83,16.73,18.84,23.07,30.09,26.57,25.78,25.99,27.8,31.79]);
  short(4,[4.77,4.04,3.66,3.42,3.8,4.63,4.69,4,3.64,3.45,3.85,4.67]);
  const blinds=check('blind-pots',answer(doubleBlind));
  blinds(3,[28.96,22.67,29.38,26.73,29,26.59,39.36,32.24,42.08,35.96,35.98,33.24]);
  blinds(4,[9.91,7.56,9.72,8.91,9.73,8.88,9.76,7.67,9.95,9.01,9.71,8.91]);
  const caught=check('blind-over',answer(smallCall));
  caught(3,[38.34,43.06,38.52,41.58,43.22,33.86,67.34,70.91,63.25,65.21,64.37,60.04]);
  caught(4,[13.23,14.77,13.21,14.19,14.69,11.7]);
  caught(6,[32.32,28.78,35.33,33.51,34.62,38.31]);
});

test('BTN facing the same eleven-blind open shove keeps ATs but drops AJo once CO has called',()=>{
  const r=check('button-six',answer('11-C'),front('BTN',11),front('CO',11),hijack,answer(co));
  r(0,[14.03,5.73],'call');
  r(1,[100,100,100,100,100,100,0,100,0,99.25,0,0],'call');
  r(2,[63.44,67.04,57.36,63.53,62.46,59.63,50.97,54.43,40.47,49.89,51.95,44.4]);
  r(3,[-.05109,.47133,-1.06663,.01933,-.07831,-.27626],'call');
  r(4,[-.37731,.12585,-1.29421,-.44731,-.30997,-.62213],'jam');
});

test('Q3s survives a larger reraise after opening but reaches it only 0.2148 combos, JTs mostly pushes after limping',()=>{
  const r=check('three-queen',back('C-R4'),back('R2-R4p5'),back('C-R2p5'),short,ten('C'),ten('R2'));
  r(0,[3.7852,1.0372,3.1132,2.175,.2148,2.9628,.8868,3.825]);
  r(1,[41.88,69.21,100,100,8.97,2.2,0,6,96.29,18.91,35.06,34.2],'call');
  r(2,[54.73,4.15,0,0,0,97.8,100,94,3.71,81.09,64.94,65.8],'jam');
  r(3,[48.7,53.76,54.81,77.97,48.65,52.24,54.17,76.78,43.37,46.81,48.55,74.24]);
  r(4,[-.06169,.00646,.05368,.00171,-.00958,.00053,-.00007,.00035],'jam');
});
test('BB making it 6.5 gives SB QJo a profitable choice between pushing and calling, a three-bet jam does not',()=>{
  const r=check('queens-to-kings',cover('R2p5-R6p5'),cover('R2p5-R17'),deep,seventeen('R2p5'));
  r(0,[100,100,.01,56.1,99.64,58.92],'jam');
  r(1,[.12647,.06918,-.00723,.00014,.01756,.00033],'jam');
  r(2,[4,4,2,2,11.19,5.6,11.19,5.6],'raise');
  r(3,[53.24,75.07,80.74,87.07,47.99,46.45,59.71,73.24,74.04,88.49,45.15,43.51]);
  r(4,[100,100,100,100,99.98,.01],'call');
  r(5,[1.15643,2.6125,2.69573,4.60188,.0246,-.03762],'call');
});

test('QTo can reraise after SB makes it five or call the jam. 74o and Q5o are separate counterexamples',()=>{
  const r=check('five-queen',back('C-R2p5-R5'),back('C-R2p5-R10'),back('C-R2p5'),ten('C'),short);
  r(0,[11.9592,5.68617,1.8888,2.3348,4.2282,6]);
  r(1,[0,12.39,20.89,14.21,13.14,6.13],'call');
  r(2,[0,.16,79.11,85.79,86.86,93.87],'jam');
  r(3,[-.14662,-.02451,.00275,.01543,.02149,.00445],'jam');
  r(4,[26.3,29.34,39.89,35.42,44.41,82.35,26.4,32.25,42.96,40.15,42.76,82.59]);
  r(5,[0,0,100,100,100,100],'call');
});
test('BB JTo almost always goes to 17 over a raise to 6, yet folds to a direct 17',()=>{
  const r=check('six-jack',cover('C-R3-R6'),cover('C-R3-R17'),cover('C-R3'),seventeen('C'),deep);
  r(0,[.1,71.19,73.88,28.44,100,100],'call');
  r(1,[99.89,28.81,26.12,71.56,0,0],'jam');
  r(2,[.04397,.00463,-.01678,.00504,-.17596,-.17619],'jam');
  r(3,[39.38,43.85,48.75,54.97,82.33,86.76,45.63,44.88,47.66,70.61,77.53,82.41]);
  r(4,[.17,.28,88.04,100,100,100],'call');
  r(5,[-.2275,-.2606,.04476,2.25156,3.08998,3.93083],'call');
});

const lastTwo=['CO','BTN'].map(s=>'after17132-HJ-'+s+'-11-HJ');
const over=[answer(co+'-F-F'),answer(button+'-F')];
test('HJ faces 9bb in both cases. AQo and 66 move in opposite directions, 88 rarely opens small',()=>{
  const r=check('isolate-sixes',...lastTwo,...over,front('CO'),front('BTN'),hijack);
  assert.deepEqual(lastTwo.map(k=>nodes[k].pot),[19.5,20.5]);
  r(0,[16.5,12,19.5,10]);
  r(1,[4.0212,5.976,.3594,6,2.4144,.9016]);
  r(2,[33.1,21.43,100,100,100,.2,98.5,88.29,96.21,100,87.93,0],'call');
  r(3,[38.31,38.28,39.99,44.3,43.93,36.74,38.34,38.3,38.48,40.25,41.13,34.99]);
  r(4,[-.01212,-.02727,.22704,.76017,.42588,-.11534,.06513,.05902,.09072,.40361,.06886,-.3031],'call');
});

const calledFive='after17134-SB-C-R2p5-R5-R10',calledSix='after17142-SB-C-R3-R6-R17';
test('a 10bb SB folds Q7o and keeps Q3s at the same last price, Q2s is below the detail threshold',()=>{
  const r=check('last-queen',calledFive,back('C-R2p5-R5'),back('C-R2p5'),ten('C'),short);
  assert.equal(nodes[calledFive].pot,16);
  assert.equal(nodes[calledFive].hands.Q2s,undefined);
  r(0,[22.14,3.39,26.64,81.87,5.45,41.41],'raise');
  r(1,[1.0884,.1284,.2764,1.8036,.1932,.447]);
  r(2,[29.21,32.22,35.36,38.23,30.08,41.95]);
  r(3,[0,100,100,100,9.84,100],'call');
  r(4,[-.07339,.13149,.39955,.65552,.00092,.76862],'call');
  r(5,[15.27,14.84,9.93],'fold');
});
test('the covering SB still drops K2o despite the bounty. BB JTo folds out more live equity than KTo',()=>{
  const r=check('last-king',calledSix,cover('C-R3-R6'),cover('C-R3'),seventeen('C'),deep);
  assert.equal(nodes[calledSix].pot,24);
  r(0,[1.8948,.2172,.234,.702,1.8852,1.4244]);
  r(1,[31.54,32.65,38.28,41.7,60.82,71.28]);
  r(2,[0,0,100,100,100,100],'call');
  r(3,[-.38039,-.23476,.4489,.79237,2.90519,3.4004],'call');
  r(4,[49.81,50.14,46.82],'fold');
  r(5,[48.69,56.46,68.75,30.12,31.09,31.08]);
});

test('equal price for HJ, unequal side pots after a BB isolation. Splitting only the side pot leaves BB alive',()=>{
  const r=check('isolate-share',lastTwo[1],lastTwo[0],...over,front('CO'),front('BTN'),hijack);
  r(0,[26.76,27.03,28.55,31.1,28.24,27.52,27.04,27.14,27.56,29.44,26.43,26.13]);
  r(1,[38.92,38.9,40.66,45.33,43.43,36.67,39.04,39.03,39.12,41.17,40.62,34.89]);
  r(2,[26.66,.29,12.04,.14,23.46,10.11,10.36,6.4,26.95,.28,11.89,.12,21.21,11.08,8.8,7.51]);
  r(3,[9.2,9.21,9.7,10.75,9.7,8.95,9.33,9.32,9.41,9.97,9.05,8.6]);
  r(4,[9.09,9.13,9.59,10.57,9.87,8.94,9.18,9.2,9.29,9.86,9.22,8.59]);
  r(5,[60.86,60.89,58.57,53.87,49.66,62.97,60.76,60.77,60.68,57.93,51.41,64.73]);
});
