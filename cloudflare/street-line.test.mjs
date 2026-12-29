import {riverData} from './study/river-study.js';
import test from 'node:test';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import assert from 'node:assert/strict';
import {streetLineGroups as topics} from './study/content/turn/street-line-groups.js';
import {lessonStudy} from './study/lesson-study.js';
import {planReplay} from './study/replay-motion.js';
import {boardText} from './study/notation.js';
import {rankDraws} from './study/postcombo.js';
import {suitDecision} from './study/suit-decisions.js';
import {jointDeal} from './study/deal-mass.js';
import {range,share} from './study/content/turn/seated-evidence.js';
import nodes from './study/data.js';

const lessons=topics.flatMap(t=>t.list).filter(l=>l.id.startsWith('street-line-'));
const byId=slug=>lessons.find(l=>l.id==='street-line-'+slug);
const values=(slug,i)=>byId(slug).sections[i].chart.rows.map(([,value])=>value);

test('both HJ leads are on the turn after distinct flop actions',()=>{
  const l=byId('hijack-ace');
  const bets=l.nodeIds.map(id=>nodes[id]).filter(n=>n.actor==='BTN'&&n.board==='Ad6s2h9c');
  assert.deepEqual(bets.map(n=>n.line.slice(1)),[['X-X','R2.2'],['X-R1.5-C','R2.7']]);
  assert.match(l.title,/轉[^，]*9/);
});

test('spade-price conditions made flushes on BB leading after KhQs is removed',()=>{
  const slug='spade-price';
  assert.deepEqual(values(slug,0),[2.64,1.66,.97]);
  assert.deepEqual(values(slug,1),[11.79,8.91,7.75]);
  assert.match(byId(slug).sections[1].paragraphs[0],/領打[^。]*12%/);
});

test('KhQs can shove one pot or less after the two shorter raises get called',()=>{
  const slug='spade-price';
  assert.deepEqual(values(slug,2),[.8,.6,53.9]);
  assert.deepEqual(values(slug,3),[.472,.267,-.025]);
  const l=byId(slug),body=l.sections[2].paragraphs.join('');
  for(const [i,raise] of [7.5,7.75,8.25].entries()){
    const n=nodes[l.nodeIds[i]],pot=nodes[n.parent].pot+2*raise;
    const stack=n.depth-(pot-1.5)/2; // 1bb ante plus the folded small blind
    assert.ok(n.actions.some(a=>a.code==='R'+raise));
    const ratio=Math.round(stack/pot*100);
    assert.ok(body.includes(ratio+'%'),n.depth+'bb river shove at '+ratio+'%');
  }
});

test('BvB check-call on A62 leaves a thin SB range, even top set checks again',()=>{
  const id='c30-SB-Ad6s2h9c',l=lessons.find(l=>l.spectrum===id);
  assert.ok(l,'missing SB decision after calling the flop');
  const hand=lessonStudy(l).controls.spectrum[5];
  assert.equal(hand,'AsAc');
  assert.deepEqual(values('trap',0),[.6,.9]);
  assert.deepEqual(values('trap',1),[.006,.0088]);
  const sb=jointDeal(id).find(p=>p.pos==='SB');
  assert.ok(sb.shownShare<.22&&sb.mass>.64);
  assert.deepEqual(values('trap',2),[100,99.8]);
  assert.deepEqual(values('trap',3),[0,-.14,-.34,-2.18]);
});

test('盲戰 A62 轉 9，小盲拿 AA 在大盲打第二槍之前就有一次領打機會',async()=>{
  const {lessons}=await import('./study/course/turn/index.js');
  const guide=lessons.find(l=>l.id==='blind-turn-king-nine');
  const ids=['srp20-sb-bb-Ad6s2h-X-vs-R2p1-C-9c','srp50-sb-bb-Ad6s2h-X-vs-R1p6-C-9c'];
  const diagram=guide.sections.find(s=>s.range?.ids.includes(ids[0]))?.range;
  assert.deepEqual(diagram?.ids,ids);
  assert.equal(diagram.hand,'AA');
  const {rangeData}=await import('./study/course/range-data.js');
  const {spots}=rangeData(diagram);
  for(const [i,id] of ids.entries()){
    const n=nodes[id];
    assert.equal(n.actor,'SB');
    assert.equal(n.pot,11.2);
    const frequency=code=>spots[i].hands.AA[n.actions.findIndex(a=>a.code===code)];
    assert.equal(frequency('X'),[0,.998][i]);
    if(!i)assert.equal(frequency('R5.6'),.985685);
  }
});

test('20、30、50bb 盲戰轉 9，只比較翻牌大盲下注被跟、小盲再過的第二槍',async()=>{
  const {lessons}=await import('./study/course/turn/index.js');
  const guide=lessons.find(l=>l.id==='blind-turn-king-nine');
  const turns=[
    'srp20-sb-bb-Ad6s2h-X-vs-R2p1-C-9c-X','c30-SB-Ad6s2h9c-X','srp50-sb-bb-Ad6s2h-X-vs-R1p6-C-9c-X',
  ];
  const section=guide.sections.find(s=>s.range?.ids.includes(turns[0]));
  assert.deepEqual(section?.range.ids,turns);
  assert.equal(section.range.hand,'97s');
  for(const [i,key] of turns.entries()){
    const n=nodes[key],sb=nodes[n.parent],call=nodes[sb.parent],bet=nodes[call.parent],first=nodes[bet.parent];
    assert.deepEqual(n.line.slice(1),[['X-R2.1-C','X'],['X-R2-C','X'],['X-R1.6-C','X']][i]);
    assert.deepEqual([n.actor,n.pot],['BB',[11.2,12,11.2][i]]);
    const [label,shown]=section.comparison.rows[i];
    assert.equal(label,n.depth+'bb');
    const check=first.actions.find(a=>a.code==='X').freq;
    const rates=['Kd9d','9s7s'].map(h=>1-suitDecision(key,h).freq[n.actions.findIndex(a=>a.code==='X')]);
    assert.deepEqual(shown,[check,...rates]);
    assert.equal(rates[0]>rates[1],i===0);
  }
});

test('盲戰遇到第二槍，20bb 的過牌全下與更深的過牌加注分別計入 K9 和 97 的權益',async()=>{
  const {lessons}=await import('./study/course/turn/index.js');
  const {answers}=await import('./study/content/turn/turn-responses.js');
  const {showdownRates}=await import('./study/runout.js');
  const guide=lessons.find(l=>l.id==='blind-turn-king-nine');
  const prices=[
    'srp20-sb-bb-Ad6s2h-X-vs-R2p1-C-9c-X-vs-R3p35',
    'c30-SB-Ad6s2h9c-X-vs-R6',
    'srp50-sb-bb-Ad6s2h-X-vs-R1p6-C-9c-X-vs-R6p15',
  ];
  const section=guide.sections.find(s=>s.range?.ids.includes(prices[0]));
  assert.equal(section?.range.hand,'Q9o');
  assert.deepEqual(section.range.ids,[prices[0],prices[2]]);
  assert.ok(nodes[prices[0]].hands.Q9o.freq[2]>.97);
  assert.equal(nodes[prices[2]].hands.Q9o.freq[1],1);
  const sums=(a,f)=>a.reduce((v,r,i)=>v+f(r,i),0);
  for(const [i,id] of prices.entries()){
    const n=nodes[id],bb=nodes[n.parent],sb=jointDeal(id).find(p=>p.pos==='SB');
    assert.equal(n.actor,'SB');
    assert.equal(n.line.at(-1),['X-R3.35','X-R6','X-R6.15'][i]);
    assert.equal(n.actions.slice(2).every(a=>a.jam),i===0);
    for(const [j,h] of ['Kd9d','9s7s'].entries()){
      const [name,values]=section.comparison.rows[2*i+j];
      assert.ok(name.includes(n.depth+'bb')&&name.includes(j?'97':'K9'));
      const live=answers(id,h);
      const cards=sb.rows.filter(r=>!r.combo.includes(h.slice(0,2))&&!r.combo.includes(h.slice(2)));
      assert.equal(live.length,cards.length);
      const rates=showdownRates(bb.board,h,live.map(r=>r.combo));
      for(const k of [0,1,2]){
        const w=r=>r.reach*(k===2?sums(r.freq.slice(2),f=>f):r.freq[k]);
        const actual=sums(live,(r,m)=>w(r)*rates[m])/sums(live,w);
        assert.ok(Math.abs(values[k]-actual)<1e-5,id+' '+h+' '+k);
      }
    }
  }
});

test('the 97s half-pot example preserves check-raises and conditions on the exact cards held',()=>{
  const l=byId('thin-nine');
  assert.equal(l?.replyStudy?.id,'c30-SB-Ad6s2h9c-X-vs-R6');
  assert.deepEqual(values('thin-nine',1),[55.8,20.3]);
  assert.deepEqual(values('thin-nine',2),[36.63,50.71,12.66]);
  assert.deepEqual(values('thin-nine',3),[55.08,64.89]);
});

test('turn lessons open on the exact acting hand, with valid decisions and reproducible comparisons',()=>{
  assert.ok(lessons.length);
  for(const l of lessons){
    const {controls}=lessonStudy(l);
    const id=controls.nodeIds[0],hand=controls.spectrum[5];
    assert.equal(id,l.spectrum,l.id);
    assert.ok(suitDecision(id,hand)?.reach>0,l.id);
    assert.ok(l.nodeIds.every(key=>nodes[key]),l.id);
    for(const {chart,paragraphs,riverStudy} of l.sections){
      if(riverStudy)assert.ok(riverData(riverStudy).games.flat().every(game=>game.length===44),l.id);
      assert.ok(paragraphs[chart.after]&&chart.insight,l.id);
      assert.ok(chart.rows.every(([name,v])=>name&&Number.isFinite(v)),l.id);
      assert.equal(new Set(chart.rows.map(([name])=>name)).size,chart.rows.length,l.id);
    }
  }
});

test('checking back then calling a bet gives the two turn pots in the order introduced',()=>{
  for(const slug of ['ace-draw','second-hearts']){
    const l=byId(slug),{nodeIds}=lessonStudy(l).controls;
    const pots=nodeIds.slice(0,2).map(id=>planReplay(nodes[id]).steps.at(-1).pot);
    assert.deepEqual([...l.intro.matchAll(/底池\s*([\d.]+)bb/g)].map(m=>Number(m[1])),pots,slug);
  }
});

test('the first replay deals the first named flop or turn, keeping alternate suits distinct',()=>{
  for(const [slug,street] of [['spade-queen',1],['ace-or-nine',2]]){
    const l=byId(slug),{nodeIds}=lessonStudy(l).controls;
    const boards=nodeIds.slice(0,2).map(id=>nodes[id].board);
    const [first,second]=boards.map(b=>l.intro.indexOf(boardText(street===1?b.slice(0,6):b.slice(6))));
    assert.ok(first>=0&&first<second,slug);
  }
});

test('an overcard plus a flush draw has extra winning rivers against a king but fewer against a made flush',()=>{
  const l=byId('spade-seven');
  assert.ok(l?.nodeIds.includes('c30-BTN-Ks7s2s-XB-C-9c-X-vs-R5p2'));
  assert.deepEqual(values('spade-seven',2),[14,13,7]);
  assert.deepEqual(values('spade-seven',3),[4.607,.018,3.697,-.009]);
});

test('KQ with and without the queen of spades use the same pot but retain different calls',()=>{
  const l=byId('spade-queen');
  assert.equal(l?.replyStudy?.combo,'KhQs');
  assert.deepEqual(values('spade-queen',2),[70.18,81.31]);
});

test('iso check-through exposes tiny opposite reach and does not treat a hidden BB hand as a fold',()=>{
  const l=byId('iso-late');
  assert.equal(l?.spectrum,'iso-Ad6s2h-X-X-9c');
  assert.deepEqual(values('iso-late',0),[.02,78.05]);
  assert.deepEqual(values('iso-late',2),[71.3,57,58.3]);
  const flop='iso-Ad6s2h-X',aa=suitDecision(flop,'AsAc');
  assert.equal(aa.freq[nodes[flop].actions.findIndex(a=>a.code==='X')],0);
  assert.ok(!range(l.spectrum,'8d7d').some(r=>r.combo==='AsAc'));
  assert.match(l.resolution,/假設/);
});

test('after the 973 flop, 97 only makes a boat on the branch where BTN bet',()=>{
  const l=byId('trips-draw');
  for(const hand of ['93s','93o'])assert.equal(nodes['c30-BTN'].hands[hand].freq[0],1);
  const rows=l.nodeIds.map(id=>range(id,'Th8h').filter(r=>r.key.startsWith('97')));
  assert.deepEqual(rows.map(x=>x.map(r=>[r.combo,+r.reach.toFixed(3)]).sort()),[[],[['9d7d',.682],['9s7s',.697]]]);
  assert.deepEqual(values('trips-draw',0),[2.9,16.86,11.42,8.92,0,1.29]);
  assert.doesNotMatch(l.sections[0].paragraphs.join(''),/\b93[os]?\b/);
});

test('in the 4bet pot, sets are a smaller fraction of BTN nines after both players check',()=>{
  const l=byId('four-kings');
  const rows=l.nodeIds.map(id=>range(id,'KsKd').filter(r=>r.combo.includes('9')));
  assert.ok(rows.every(x=>x.every(r=>!r.combo.includes('A'))));
  assert.deepEqual(rows.map(x=>share(x,r=>r.key==='99')),[91.62,41.85]);
  assert.deepEqual(values('four-kings',1),[51.31,48.12,7.85,20.81,7.19,8.71]);
});

test('in a limped pot BB has no A9 overlap in either bet, unlike the raised pot',()=>{
  const l=byId('limp-five');
  const rows=l.nodeIds.slice(0,2).map(id=>range(id,'Kh5c'));
  assert.ok(rows.every(x=>x.every(r=>!r.key.startsWith('A9'))));
  assert.ok(range(byId('queen-nine').nodeIds[1],'Qc9d').some(r=>r.key.startsWith('A9')));
  assert.deepEqual(values('limp-five',0),[5.73,15.61,18.96,27.4,24.69,43]);
});

test('the same ace high faces different prices after a checked flop, even when its equity runs the other way',()=>{
  assert.deepEqual(values('probe-ace',0),[35.75,14.12]);
  assert.deepEqual(values('probe-ace',3),[-.24,.598]);
});

test('a third pair without spades is near indifferent at both depths, the queen of spades earns multiple blinds',()=>{
  assert.deepEqual(values('spade-depth',3),[.001,-.009,3.72,3.797]);
});

test('88 can beat a made flush even when a river spade is no help',()=>{
  assert.deepEqual(values('paired-eight',2),[2,10,4]);
});

test('87s cannot be counted among calls against the bigger flop bet',()=>{
  assert.deepEqual(values('draw-removed',0),[99.7,0,57.7,79.9]);
  assert.deepEqual(values('draw-removed',2),[8,7,6,14]);
});
test('a hidden flop check is not enough evidence to rank bets on the wheel',()=>{
  const l=byId('wheel'),btn=jointDeal(l.spectrum).find(p=>p.pos==='BTN');
  assert.equal(btn.rows.length,116);
  assert.equal(new Set(btn.rows.map(r=>r.key)).size,57);
  assert.match(l.sections[0].paragraphs.join(''),/57 種/);
  assert.deepEqual(values('wheel',2),[36,42.5,44]);
});
test('low pair gains against a dominated draw differ from an ace with the kicker blocked',()=>{
  assert.deepEqual(values('deuce',2),[2,5,38,34]);
});
test('LJ second barrel separates two sixes whose showdown shares differ by under one percent',()=>{
  assert.deepEqual(values('lojack-six',2),[97.6,30.2,99.8]);
});

test('BTN JJ uses the entire BB reply including the combinations below the display threshold',()=>{
  assert.deepEqual(values('button-jacks',1),[19.45,63.79,16.76]);
  assert.deepEqual(values('button-jacks',2),[64.7,60.9,27.46]);
});

test('identical 26.9bb pots on A62 have different prior bettors and different prices',()=>{
  assert.deepEqual(values('lead-jacks',0),[.0238,.626]);
  assert.deepEqual(values('lead-jacks',2),[53.9,100]);
});

test('a smaller pair can have more outs against AK because the villain holds one king',()=>{
  assert.deepEqual(values('four-kings',2),[1,2,36,42]);
});

test('T8 of hearts has two straight flushes against a flopped set that turned a full house',()=>{
  assert.deepEqual(values('trips-draw',2),[13,14,21,2]);
});

test('flop check-raising removes the best draws from two otherwise tempting turn comparisons',()=>{
  assert.deepEqual(values('ace-draw',0),[.1,99.8,46.4,99.9]);
  assert.deepEqual(values('jack-high',1),[4.4,0,16.2,0]);
});

test('AQ hearts loses two flush cards against J9 and one when the other kicker is a heart',()=>{
  assert.deepEqual(values('ace-heart',2),[15,14,7,39]);
});

test('the nine gives BTN a second gutshot with 76 of hearts after betting the flop',()=>{
  const l=byId('ace-heart'),id=l.nodeIds[1],board=nodes[id].board;
  assert.ok(suitDecision(id,'7h6h').reach>0);
  assert.deepEqual(rankDraws(board.slice(0,6),'76s').next,['4']);
  assert.deepEqual(rankDraws(board,'76s').next,['4','8']);
  assert.match(l.transfer,/雙卡順/);
});

test('QT can tie QT on non-hearts and still loses to a flopped boat or a runner flush',()=>{
  assert.deepEqual(values('paired-straight',2),[34,0,17.5,38]);
});
test('after BB calls a small flop bet, Jx loses combos while gaining share of the turn check',()=>{
  for(const [slug,hole,counts,proportions] of [
    ['paired-straight','QsTs',[86.22,71.38],[16.27,38]],
    ['club-eight','Tc8c',[55.03,40.53],[10.76,15.6]]
  ]){
    const l=byId(slug),text=l.sections[1].paragraphs.join('');
    const jacks=l.nodeIds.map(id=>range(id,hole).filter(r=>r.combo.includes('J')));
    assert.deepEqual(jacks.map(rows=>+rows.reduce((s,r)=>s+r.reach,0).toFixed(2)),counts);
    assert.deepEqual(values(slug,1).slice(0,2),proportions);
    for(const count of counts)assert.ok(text.includes(count+' 組'),slug);
  }
});
test('the red and black T8 gaps are absolute percentage points in both turn lines',()=>{
  const [a,b,c,d]=values('trips-draw',1);
  assert.deepEqual([a-c,b-d].map(x=>+x.toFixed(2)),[13.92,13.86]);
  assert.match(byId('trips-draw').sections[1].paragraphs.join(''),/14%/);
});
test('T8 of clubs retains two straight flush outs against a boat on J979',()=>{
  assert.deepEqual(values('club-eight',2),[34.5,2,38.5,38]);
});
test('a low full house can beat Q9, but never Q6 on QQ69',()=>{
  assert.deepEqual(values('low-house',2),[37,1,40,0]);
});

test('a board of four kings converts every remaining ace to a shared pot against AQ',()=>{
  assert.deepEqual(values('quads',2),[1.5,40.5,22,40.5]);
});
test('the two QJ straights share only the non-heart rivers on KT59',()=>{
  assert.deepEqual(values('king-straight',2),[17.5,34,34,35]);
});
test('a jack with a six can tie a higher straight on a queen and freerolled 65 can never catch QJ',()=>{
  assert.deepEqual(values('high-jack',2),[1.5,20,42.5,32.5]);
  assert.deepEqual(values('low-six',2),[0,1.5,22]);
});
test('holding KJ instead of J6 leaves more sixes in BTN’s flop betting range',()=>{
  const l=byId('high-jack'),sixes=hole=>share(range(l.nodeIds[1],hole),r=>r.combo.includes('6'));
  assert.deepEqual(['Js6s','KsJs'].map(sixes),[8.3,10.75]);
  assert.ok(l.sections[1].paragraphs.join('').includes(sixes('KsJs')+'%'));
});

function replay(slug,section,hero,villain,card){
  const {riverStudy}=byId(slug).sections[section];
  const {hands,games}=riverData(riverStudy);
  const game=games[hands[0].indexOf(hero)]?.[hands[1].indexOf(villain)];
  const result=game?.find(row=>row[0]===card);
  assert.ok(result,slug+' cannot deal '+card+' for '+hero+' against '+villain);
  return result;
}

test('a queen gives BB the better kicker against Q8 but loses to the two pair in a live Q2 lead',()=>{
  const id=byId('iso-king').nodeIds[0];
  for(const [hero,villain,result,ours,theirs] of [
    ['KhQh','Qs8s',1,1,1],['KhJh','Qs8s',-1,0,1],['KhQh','Qc2c',-1,1,2],
  ]){
    assert.ok(range(id,hero).some(r=>r.combo===villain&&r.reach>0));
    const [,win,a,,b]=replay('iso-king',1,hero,villain,'Qd');
    assert.deepEqual([win,a,b],[result,ours,theirs]);
  }
});

test('the same six of hearts completes a boat, straight flush or higher flush in the three examples',()=>{
  for(const [hand,category] of [['9d6d',6],['Th8h',8],['Ah5h',5]]){
    const [,result,ours,,theirs]=replay('trips-king',2,'KhQh',hand,'6h');
    assert.deepEqual([result,ours,theirs],[-1,5,category]);
  }
});

test('a weak flopped flush can still beat the queen of spades on a wheel river',()=>{
  const [,result,,,category]=replay('fourth-spade',2,'Qs7h','5s4s','3s');
  assert.equal(result,-1);
  assert.equal(category,8);
});

test('KT59 can leave QJ behind an ace-high flush or a full house on the nine of hearts',()=>{
  for(const [hand,category] of [['Ah8h',5],['Tc9d',6]]){
    const [,result,ours,,theirs]=replay('second-hearts',2,'QhJh',hand,'9h');
    assert.deepEqual([result,ours,theirs],[-1,5,category]);
  }
});

test('against Q9 on QQ69 only 66 can hit quads, 99 has no nine left',()=>{
  for(const [hand,result] of [['6d6c',1],['9d9s',-1]]){
    assert.equal(replay('low-house',2,hand,'Qc9h','6s')[1],result);
  }
});

test('the four-kings kicker exercise uses an unblocked seven with the pocket sevens that checked',()=>{
  assert.equal(replay('quads',2,'9h7h','7s7c','9d')[1],0);
});

test('checks use the call color and bets use the raise color, while equity and range composition stay neutral',()=>{
  const {call,raise}=actionColors;
  for(const [slug,i,want] of [
    ['iso-late',0,[call,raise]],['iso-king',3,[call,raise]],['trap',2,call],
    ['thin-nine',0,raise],['spade-price',0,raise],['trips-draw',3,call],
    ['ace-or-nine',3,raise],['high-jack',3,call],['low-six',3,call],
    ['thin-nine',3,null],['spade-price',1,null],
  ]){
    const c=byId(slug).sections[i].chart;
    assert.deepEqual(c.rows.map((_,j)=>chartColor(c,j)),Array.isArray(want)?want:c.rows.map(()=>want),slug);
  }
});

test('Qc9d is the only listed Q9o facing 4bb, yet eight thinner combinations account for most of its reach',()=>{
  const slug='queen-nine',id='c30-SB-Ad6s2h-X-X-9c-X-vs-R4';
  const row=jointDeal(id).find(p=>p.pos==='SB').rows.filter(r=>r.key==='Q9o');
  const visible=row.filter(r=>suitDecision(id,r.combo));
  assert.deepEqual(visible.map(r=>r.combo),['Qc9d']);
  assert.equal(row.length,9);
  const total=row.reduce((s,r)=>s+r.reach,0);
  const expected=+(100*visible[0].reach/total).toFixed(2);
  assert.ok(expected>27&&expected<28);
  assert.deepEqual(values(slug,byId(slug).sections.length-1),[expected,+(100-expected).toFixed(2)]);
});
