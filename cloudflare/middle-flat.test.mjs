import test from 'node:test';
import assert from 'node:assert/strict';
import {middleFlat} from './study/content/flop/middle-flat.js';
import {lessonStudy} from './study/lesson-study.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
import nodes from './study/data.js';

const start='srp35-lj-hj-QhTd4h';
function pick(slug,id,combo){
  const l=middleFlat.list.find(s=>s.id==='middle-flat-'+slug);
  assert.ok(l,slug);
  assert.equal(l.matchup,undefined);
  assert.equal(l.spectrum,id);
  assert.deepEqual(l.dealStudy,{id,combo});
  assert.equal(lessonStudy(l).controls.holding,combo);
  return l;
}
const values=(l,i)=>l.sections.at(i).chart.rows.map(r=>r[1]);

test('LJ compares A4 against HJ and BTN flats. The last eight diamonds can beat a set',()=>{
  const l=pick('diamonds',start,'Ad4d');
  assert.deepEqual(values(l,0),[23.39,18.05,43.81,4.44,29.91,2.28]);
  assert.deepEqual(values(l,1),[.396,1.32,1.752,0,6,6,11.64,3.88]);
  assert.deepEqual(values(l,2),[37.17,36.19,46.86,43.95,46.64,43.82]);
  assert.deepEqual(values(l,3),[20.1,68.7,64.3,7.3,84.3,1.8]);
  const games=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(results=>results.filter(r=>r[1]===1).length)),[[14,10,8,14,11,34],[5,2,0,5,2,31]]);
  assert.deepEqual(games[0].slice(3,5).map(g=>g.find(r=>r[0]==='As')[1]),[1,-1]);
  assert.equal(games[0][2].find(r=>r[0]==='Qd')[1],-1);
  assert.deepEqual(values(l,5),[.005,-.149,-.004,-.105,-.006,-.144]);
});

test('When LJ checks, a bet from HJ folds out many better aces but hardly any AK or KJ',()=>{
  const l=pick('five',start+'-X','As5s');
  const reply=start+'-X-vs-R3p8';
  assert.ok(l.nodeIds.includes(reply));
  assert.deepEqual(values(l,0),[26.27,87.4,26.52,4.9,28.2,40]);
  assert.deepEqual(values(l,1),[17.395,14.562,7.514,3.065,6.5,.003,25.347,23.073,9.603,.001]);
  assert.deepEqual(values(l,2),[14.49,15.4,14.55,16.87,51.01]);
  assert.deepEqual(values(l,3),[99.3,.2,0,76.4,0,79.8]);
  const [river]=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(river.map(cards=>cards.filter(c=>c[1]===1).length),[7,5,7,7]);
  assert.deepEqual(river.map(cards=>cards.find(c=>c[0]==='Ah')?.[1]),[-1,undefined,-1,1]);
  assert.deepEqual(values(l,5),[.004,-.022,-.001]);
});

test('LJ has the odds to see two cards with black eights but cannot count on that checkdown',()=>{
  const l=pick('eights',start+'-X-vs-R3p8','8s8c');
  assert.deepEqual(values(l,0),[41.68,40.09,44.66,26.21]);
  assert.deepEqual(values(l,1),[30.613,8.554,5.092,27.874,7.707,5.092]);
  assert.deepEqual(values(l,2),[89.49,9.42,57.65,51.66,35.09,42.97]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(c=>c[1]===1).length)),[[2,42,37,0],[10,14,13,0],[11,43,39,0]]);
  assert.deepEqual(games.map(row=>row[1].find(c=>c[0]==='6h')[1]),[-1,-1,1]);
  assert.deepEqual(values(l,4),[2.244,-.566,2.013,1.544,2.676,-.016]);
  assert.deepEqual(values(l,5),[100,0,99.8,.2,100,0,42.3,56.9]);
});

test('The same jack gives HJ two straights below AK, with different ways to catch up',()=>{
  const l=pick('gutshot',start+'-vs-R3p8','9d8d');
  assert.deepEqual(values(l,0),[24.51,24.5,24.62,21.21]);
  assert.deepEqual(values(l,1),[0,84.3,.1,83.9,100,0,95.3,0]);
  assert.deepEqual(values(l,2),[6.052,.57,4.483,.964,4.48,.964,6.052,.964]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(row=>row[0].filter(c=>c[1]===1).length),[9,0,0,0]);
  assert.deepEqual(games.map(row=>row[0].filter(c=>c[1]===0).length),[0,3,3,0]);
  assert.deepEqual(games[0][2].find(c=>c[0]==='Qd').slice(1),[1,8,'QdJdTd9d8d',6,'4h4s4cQhQd']);
  assert.deepEqual(values(l,4),[21.37,26.13,2.67,18.42]);
  assert.deepEqual(values(l,5),[-.247,.202,-.248,.058,-.231,-1.376,-.725,-.207]);
});

test('CO brings more 87s into the 3.8bb bet against two sixes even though the individual spades bet less often',()=>{
  const co=start.replace('-hj-','-co-');
  const l=pick('seven',co+'-X','8s7s');
  const replies=[start,co,start.replace('-hj-','-btn-')].map(id=>id+'-X-vs-R3p8');
  for(const id of replies)assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(values(l,0),[61.1,29.7,8.1]);
  assert.deepEqual(values(l,1),[.24,.088,3.36,.923,3.8,.383]);
  assert.deepEqual(values(l,2),[29.738,.088,1.128,35.508,.923,2.457,39.065,.383,2.432]);
  assert.deepEqual(values(l,3),[28.08,32.12,56.26]);
  const games=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(c=>c[1]===1).length)),[[12,8,8],[19,14,13],[19,15,13]]);
  assert.deepEqual(values(l,5),[-.505,-.044,-.455,.002,-.454,.003]);
  // Verify card removal against the three actual betting ranges, including tiny branches.
  for(const [i,id] of replies.entries()){
    const rows=jointDeal(id).find(s=>s.pos!==nodes[id].actor).rows
      .filter(r=>!r.combo.includes('6s')&&!r.combo.includes('6c'));
    const total=rows=>+rows.reduce((n,r)=>n+r.reach,0).toFixed(3);
    assert.deepEqual([total(rows),total(rows.filter(r=>r.key==='87s'))],values(l,2).slice(i*3,i*3+2));
  }
});

test('The A4 and A5 studies open the actual 3.8bb reply, including the earlier check for HJ',()=>{
  for(const [slug,id,combo] of [['diamonds',start,'Ad4d'],['five',start+'-X','As5s']]){
    const l=pick(slug,id,combo),price=id+'-vs-R3p8';
    assert.deepEqual(l.replyStudy,{id:price,combo});
    assert.ok(l.nodeIds.includes(price));
    assert.deepEqual(lessonStudy(l).controls.spectrum.slice(-2),[combo,price]);
  }
  const l=pick('five',start+'-X','As5s');
  assert.deepEqual(values(l,6),[17.13,15.83,20.85,19.38,47.09,43.95]);
});

test('Jacks earn more in position in the LJ-CO pot despite less showdown equity, with actions reversed',()=>{
  const co=start.replace('-hj-','-co-');
  const l=pick('two-jacks',co,'JsJc');
  assert.deepEqual(values(l,0),[67.7,21,5.5,5.8]);
  assert.deepEqual(values(l,1),[44.45,50.89,47.69,53.69]);
  assert.deepEqual(values(l,2),[4.404,7.544,2.679,.868,7.073,4.254]);
  assert.deepEqual(values(l,3),[4.888,4.341,4.851,3.433]);
  const games=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(c=>c[1]===1).length)),[[2,2,2,3],[11,10,2,4]]);
  assert.deepEqual(games[1].slice(0,2).map(g=>g.find(c=>c[0]==='Ah')[1]),[1,-1]);
  assert.deepEqual(values(l,5),[.148,.047,1.004,.933]);
});

const hj=start.replace('-lj-hj-','-hj-co-');

test('The heart ten removes all of four potential pair-and-flush draws, plus one river that beats the ace-high flush',()=>{
  const l=pick('heart-ten',hj,'AhTh');
  assert.deepEqual(values(l,0),[77.14,2.7,54.81,24.5,52.09,57.8]);
  assert.deepEqual(values(l,1),[22,2.7,23.2,75.1,57.8,72.4]);
  assert.deepEqual(values(l,2),[93.95,82.66,53.76,41.04,46.62,41.19]);
  assert.deepEqual(values(l,3),[5.648,0,6.266,2.732,9.28,3.632]);
  assert.deepEqual(values(l,4),[34.968,34.322,4.956,4.941,3.932,0,4.548,4.451]);
  assert.ok(l.nodeIds.includes(hj+'-vs-R5p75'));
  const games=riverData(l.sections[5].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(c=>c[1]===1).length)),[[44,35,41],[43,34,40]]);
  assert.deepEqual(games[1].map(g=>g.find(c=>c[0]==='Th')[4]),[8,6,6]);
  assert.deepEqual(values(l,6),[-.049,-.34,-.001,-.002,.003,.001]);
});

test('CO bets both T9hh and AThh 63.8% after a check, but neither the sizing nor the outs are interchangeable',()=>{
  const l=pick('two-tens',hj+'-X','Th9h');
  assert.deepEqual(values(l,0),[2.7,63.8,2,32.3,3.3,33,.7,63.8]);
  assert.deepEqual(values(l,1),[9,3.932,30.004,29.136,12,5.292,31.336,30.447]);
  assert.deepEqual(values(l,2),[80.27,86.45,78.07,73.96,75.98,61.34,72.9,53.82]);
  assert.deepEqual(values(l,3),[18.9,42.3,11.5,18.4,7.6,23.2,10.7,50.7]);
  assert.deepEqual(l.replyStudy,{id:hj+'-X-vs-R3p8',combo:'Th9h'});
  assert.deepEqual(values(l,4),[68.92,56.84,65.28,57.34,62.29,55.67,58.41,54.62]);
  const river=riverData(l.sections[5].riverStudy).games;
  assert.deepEqual(river.map(row=>row.map(cards=>cards.filter(c=>c[1]===1).length)),[[17,15,11],[11,9,8]]);
  assert.deepEqual(river.map(row=>row[1].filter(c=>c[1]===0).length),[0,35]);
  assert.deepEqual(values(l,6),[.003,-.145,-.002,-.061,-.002,-.021,.002,-.008]);
});

test('Against CO the king of hearts raises more than the ace but blocks fewer draws, including a straight-flush river',()=>{
  const l=pick('king-block',hj+'-X-vs-R3p8','AcKh');
  assert.deepEqual(values(l,0),[97.6,2.3,29.2,70.8,62.7,37.3,99.1,.9]);
  assert.deepEqual(values(l,1),[6.267,4.441,3.632,1.883]);
  assert.deepEqual(values(l,2),[50.38,44.43,51.19,44.58]);
  const river=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(river.map(row=>row.map(cards=>cards.filter(c=>c[1]===1).length)),[[0,34,40],[6,34,40],[5,34,40],[43,35,41]]);
  assert.deepEqual(river[2][0].find(row=>row[0]==='Kh').slice(1),[-1,5,'AhKhQhJh4h',8,'KhQhJhTh9h']);
  assert.deepEqual(values(l,4),[74.4,32,73.6,45.1,70.8,37.3,87.9,50.7]);
  assert.deepEqual(values(l,5),[-.001,-.019,-.004,-.065,-.047,-.181]);
});

test('AA in CO reaches the flop and jams more often against HJ, but an ace of hearts removes none of the three shoving combos',()=>{
  const l=pick('shoving-aces',hj+'-vs-R3p8','AdAc');
  assert.deepEqual(values(l,0),[.47,33.58,.01,.77]);
  assert.deepEqual(values(l,1),[45.3,49.7,21.6,75.9,62.6,0]);
  assert.deepEqual(values(l,2),[1.476,.496,.738,.496,.738,.122]);
  assert.deepEqual(values(l,3),[3.513,2.112,3.513,1.635,2.093,2.112]);
  const river=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(river.map(row=>row.map(g=>g.filter(c=>c[1]===1).length)),[[0,2,8],[0,2,8],[7,10,16]]);
  assert.deepEqual(values(l,5),[-.004,0,-.057,-.006,-.009,-.528]);
  assert.ok(l.sections[1].chart.colors.every((c,i)=>c===(i%2?'jam':'raise')));
});

test('HJ calling off after betting 3.8bb. The only live 65s calls 4.2% and a 0.006-combo draw flips its 40% price',()=>{
  const id=hj+'-vs-R3p8-vs-RAI',l=pick('small-flush',id,'6h5h');
  const hands=jointDeal(id).find(p=>p.pos==='HJ').rows.filter(r=>r.key==='65s');
  assert.deepEqual(hands.map(h=>h.combo),['6h5h']);
  assert.equal(nodes[id].pot,43.5);
  assert.deepEqual(values(l,0),[12.5,0,19.5,0,16.6,4.2]);
  assert.deepEqual(values(l,1),[.496,.294,.189,.102,.042,.036,.006]);
  assert.deepEqual(values(l,2),[39.29,44.55,39.29,45.56,39.29,46.57]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(results=>results.filter(r=>r[1]===1).length)),[[0,37,44],[1,38,44],[2,39,44]]);
  assert.deepEqual(games[2][0].filter(r=>r[1]===1).map(r=>r[0]).sort(),['2h','7h']);
  assert.deepEqual(values(l,4),[39.41,39.51,39.72,39.82,39.99,40.09]);
  assert.deepEqual(values(l,5),[-.428,-.449,-.207,-.227,-.01,-.03,3.999,3.99]);
});

test('Facing the same small size, 76dd raises more from CO. A nine can turn the same eight into two straight flushes',()=>{
  const l=pick('two-backdoors','srp35-lj-co-QhTd4h-vs-R1p4','7d6d');
  assert.deepEqual(values(l,0),[15.8,22.3,61.9,82.4,12.1,5.5]);
  assert.deepEqual(values(l,1),[12.39,100,15.83,15.8,40.01,0,15.73,99.6]);
  assert.deepEqual(values(l,2),[.136,.014,.126,-.067]);
  const five=riverData(l.sections[3].riverStudy).games;
  const nine=riverData(l.sections[4].riverStudy).games;
  const wins=games=>games.map(row=>row.map(r=>r.filter(v=>v[1]===1).length));
  assert.deepEqual(wins(five),[[15,12,6],[12,9,3]]);
  assert.deepEqual(wins(nine),[[12,10,0],[15,11,7]]);
  const both=nine[0][2].find(r=>r[0]==='8d');
  assert.deepEqual([both[1],both[2],both[4]],[-1,8,8]);
  assert.deepEqual(values(l,5),[.014,.01,-.004,.004,.003,-.001]);
});

test('LJ has only 5.07 weighted hands in the small bet against HJ with two black fives. Making a set can still lose to a straight',()=>{
  const l=pick('black-fives',start+'-vs-R1p4','5s5c');
  assert.deepEqual(values(l,0),[1.77,13.19,18.55]);
  assert.deepEqual(values(l,1),[21.2,29.7,49.1,86.4,.1,13.5]);
  assert.deepEqual(values(l,2),[.046,.067,.676,.064,.029,.676]);
  assert.deepEqual(values(l,3),[43.74,50.61,44.34,50.61,60.61,52.42]);
  const turns=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(turns.map(row=>row.map(r=>r.filter(c=>c[1]===1).length)),[[28,26,29],[29,29,32]]);
  assert.deepEqual(turns[0][0].find(r=>r[0]==='5d').slice(1),[-1,3,'5s5d5cQhTd',4,'7h6h5d4h3d']);
  assert.deepEqual(values(l,5),[.003,-.01,-.018,-.028,.232,.223,.21,.198]);
  assert.deepEqual(values(l,6),[21.2,86.4,69.9,34.2,.2,0]);
});

test('Without QQ or TT in the LJ 3.8bb bet, BTN holds the current best hand with any set but changes the available top pairs',()=>{
  const l=pick('three-sets',start.replace('-lj-hj-','-lj-btn-')+'-vs-R3p8','4s4c');
  assert.deepEqual(values(l,0),[8.43,0,0]);
  assert.deepEqual(values(l,1),[84.92,56.4,85.92,1.7,84.74,0]);
  assert.deepEqual(values(l,2),[3.19,.524,3.19,.225,1.025,.176]);
  assert.deepEqual(values(l,3),[12.59,12.51,14.96]);
  const games=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(r=>r[1]===1).length)),[[31,9,10],[33,9,10],[35,9,10]]);
  assert.deepEqual(games[1][1].find(r=>r[0]==='Th').slice(1),[-1,7,'ThTsTdTcQh',8,'KhQhJhTh9h']);
  assert.deepEqual(values(l,5),[99.5,74.8,73.9,53.9,56.4,40.9]);
  assert.deepEqual(values(l,6),[.013,-.271,.004,-.672,-.294,-1.326]);
});

test('AJ with the ace of hearts leaves more AQ than AJ with neither heart but can call the 5.75bb bet profitably',()=>{
  const l=pick('ace-jack',hj+'-vs-R5p75','AcJd');
  assert.deepEqual(values(l,0),[38.56,0,37.35,100,41.38,99.9]);
  assert.deepEqual(values(l,1),[1.85,1.166,1.076,1.765,1.624,1.166]);
  assert.deepEqual(values(l,2),[1.345,-.027,1.122,.482,1.864,.473]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(g=>g.map(o=>o.filter(r=>r[1]===1).length)),[[31,0,41],[40,7,42],[40,7,41]]);
  assert.deepEqual(games[1][2].find(r=>r[0]==='Jh').slice(1),[1,5,'AhKhQhJh4h',4,'AsKhQhJhTd']);
  assert.deepEqual(values(l,4),[0,-.027,1.375,.482,.577,.473]);
  assert.deepEqual(values(l,5),[0,49.1,100,100,99.9,100]);
});

test('KK faces a five-size raise menu after the rare 1.4bb lead. The first four are within .01bb of calling, but not after 5.75bb',()=>{
  const l=pick('five-raises',hj+'-vs-R1p4','KsKc');
  assert.deepEqual(values(l,0),[35.86,29.37,25.17,3.9,5.5,.2]);
  assert.equal(l.sections[0].chart.colors.at(-1),'jam');
  assert.deepEqual(values(l,1),[-.002,.005,.007,0,-.04]);
  assert.deepEqual(values(l,2),[1.93,10.01,5.1,13.28,10.23,22.71]);
  assert.deepEqual(values(l,3),[35.86,33.2,99.8,84,100,100]);
  const games=riverData(l.sections[4].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(r=>r[1]===1).length)),[[6,6,4,0],[14,13,11,7]]);
  assert.deepEqual(games[1].map(g=>g.find(r=>r[0]==='Th')[1]),[1,-1,-1,1]);
  assert.deepEqual(values(l,5),[-.002,.002,-.028,.001,-.523,-.485]);
});

test('Each exact river exercise starts with live holdings for both seats, including checked and bet ranges',()=>{
  for(const lesson of middleFlat.list)for(const {riverStudy:spec} of lesson.sections){
    if(!spec)continue;
    const source=lesson.id==='middle-flat-two-jacks'
      ?lesson.spectrum+'-X-vs-R3p8':lesson.spectrum;
    const deal=jointDeal(source);
    assert.equal(nodes[source].board,spec.board.slice(0,6));
    spec.hands.forEach((cards,index)=>{
      const rows=deal.find(r=>r.pos===spec.seats[index]).rows;
      for(const hand of cards){
        assert.ok(rows.some(r=>r.reach>0&&r.combo===hand),lesson.id+' '+spec.seats[index]+' '+hand);
      }
    });
  }
});
test('Seat filters show only players in the compared pots, including the opener before a priced reply',()=>{
  const seats=slug=>middleFlat.list.find(l=>l.id==='middle-flat-'+slug).tags.filter(tag=>['LJ','HJ','CO','BTN'].includes(tag)).sort();
  assert.deepEqual(seats('gutshot'),['HJ','LJ']);
  assert.deepEqual(seats('small-flush'),['CO','HJ']);
  assert.deepEqual(seats('two-backdoors'),['BTN','CO','LJ']);
});
