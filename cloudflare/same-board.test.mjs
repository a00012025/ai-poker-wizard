import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {riverData} from './study/river-study.js';
import nodes from './study/data.js';
import {boardText} from './study/notation.js';

function spot(slug,id,combo){
  const page=articleById.get('same-board-'+slug);
  assert.ok(page,slug);
  const {lesson}=page;
  assert.equal(lesson.matchup,undefined);
  assert.deepEqual(lesson.dealStudy,{id,combo});
  assert.equal(lessonStudy(lesson).controls.holding,combo);
  return lesson.sections;
}
const numbers=section=>section.chart.rows.map(row=>row[1]);

test('K3 suited leaves one more K7 with diamonds, yet can win nine more rivers after the ace',()=>{
  const sections=spot('missing-seven','srp35-lj-bb-Kh7d3c','Ks3s');
  assert.deepEqual(numbers(sections[0]),[1,2,3,3]);
  const games=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(([g])=>g.filter(r=>r[1]===1).length),[2,11]);
  assert.deepEqual(games.map(([g])=>g.filter(r=>r[1]===0).length),[3,3]);
  assert.deepEqual(numbers(sections.at(-2)),[88.4,89.01,88.11,88.47]);
  assert.deepEqual(numbers(sections.at(-1)),[.152,.131,1.459,1.535]);
});

test('single board coverage is distinguished from the wider preflop and flop comparisons',()=>{
  for(const [slug,id] of [
    ['core-middle-deep-overpair','srp35-lj-bb-Kh7d3c'],
    ['core-middle-deep-trap','srp35-lj-bb-Kh7d3c'],
    ['middle-deep-eights','srp35-hj-bb-Kh7d3c'],
    ['ring-four-trapped-ten','f40-hj-bb-KhThTd'],
  ]){
    const {lesson}=articleById.get(slug);
    const board=boardText(nodes[id].board).replaceAll(' ','');
    const passages=[lesson.intro,...lesson.sections.flatMap(s=>[...s.paragraphs,s.chart?.insight])].filter(Boolean);
    assert.ok(passages.some(p=>p.replaceAll(' ','').includes(board)&&/單張|這一張|單一/.test(p)),slug);
    assert.equal(nodes[id+'-X'].parent,id);
  }
});

test('one extra low set can leave the share of better hands unchanged after a wider open',()=>{
  const sections=spot('more-threes','srp35-hj-bb-Kh7d3c','Ks3s');
  assert.deepEqual(numbers(sections[0]),[.076,1,3,3,1,1,1,1]);
  assert.deepEqual(numbers(sections[1]),[1.86,1.86]);
  assert.deepEqual(numbers(sections[2]),[.924,5.776,13.26,29.72]);
  assert.deepEqual(numbers(sections[3]),[88.11,90.59,89.08,88.26]);
  const [[threes,sevens]]=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual([threes,sevens].map(rivers=>rivers.filter(r=>r[1]===1).length),[4,0]);
});

test('on KTT the jack of hearts wins one more straight flush than the ace of hearts',()=>{
  const sections=spot('red-jack','f40-hj-bb-KhThTd','AsJh');
  const games=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(([rows])=>rows.filter(r=>r[1]===1).map(r=>r[0]).sort()),[['9h','Ah'],['Jh'],[]]);
  assert.deepEqual(numbers(sections[2]),[6,5,4,3.5,1.5]);
  assert.deepEqual(numbers(sections.at(-1)),[3.222,3.279,3.336,22.515,22.597,22.68]);
});

test('on QT4, a second four flips kings against QT but leaves only two winners against TT',()=>{
  const sections=spot('two-more-queens','srp35-lj-btn-QhTd4h','KsKc');
  assert.deepEqual(numbers(sections[0]),[1.458,.726,2.252,4.408]);
  const [[qt,tt]]=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual([qt,tt].map(rows=>rows.filter(r=>r[1]===1).length),[40,2]);
  assert.deepEqual(numbers(sections.at(-1)),[-.001,-.003,.005,-.003]);
});

test('two suited broadways on QT4 differ by three outs against a set after the blank',()=>{
  const sections=spot('two-big-hearts','srp35-hj-btn-QhTd4h-X','AhKh');
  const games=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>rows.filter(r=>r[1]===1).length)),[[11,10],[14,13]]);
  assert.deepEqual(numbers(sections.at(-1)),[-.029,.002,-.003,.002]);
});

test('the ten of hearts adds 45 ways to beat QQ but only one against two high hearts',()=>{
  const sections=spot('red-ten','srp35-hj-sb-QhTd4h','QsTh');
  assert.deepEqual(numbers(sections[0]),[1,1,3,3]);
  assert.deepEqual(numbers(sections[1]),[46,1,211,166,572,571]);
  const games=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>rows.filter(r=>r[1]===1).length)),[[9,13,4],[0,4,4]]);
  assert.deepEqual(numbers(sections.at(-1)),[83.25,81.56]);
});

test('blocking one extra suited AJ matters less against BTN when it reopens the diamond backdoor',()=>{
  const sections=spot('which-ace','srp60-co-btn-AhJd8c','AsKh');
  assert.deepEqual(numbers(sections[0]),[.83,1.66,2.7,2.16]);
  assert.deepEqual(numbers(sections[1]),[3.53,3.82,.875,1.75]);
  assert.deepEqual(numbers(sections.at(-2)),[82.72,82.97,81.3,81.42,83.54,83.78,83.13,82.97]);
  assert.deepEqual(numbers(sections.at(-1)),[.003,.002,.002,.004,.482,.45,.453,.428]);
});

test('a paired ace gives the small blind bottom full house, drawing dead against A8 but live against AJ',()=>{
  const sections=spot('one-last-eight','srp60-co-sb-AhJd8c','8s8d');
  const [[jack,eight,nine]]=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual([jack,eight,nine].map(rows=>rows.filter(r=>r[1]===1).length),[1,0,37]);
  assert.deepEqual(numbers(sections[2]),[.001,.3,.001,.187]);
  assert.deepEqual(numbers(sections.at(-1)),[-.156,.033,-.331,.105]);
});

test('on K73 a one-fifth pot bet runs into different sets when the bettor holds AK',()=>{
  const a='srp35-lj-bb-Kh7d3c-X-vs-R1p2',b='srp35-hj-bb-Kh7d3c-X-vs-R1p2';
  const sections=spot('both-sevens',a,'3s3d');
  assert.ok(articleById.get('same-board-both-sevens').lesson.nodeIds.includes(b));
  assert.deepEqual(numbers(sections[0]),[0,77.9,0,99.9]);
  assert.deepEqual(numbers(sections[1]),[1.362,0,1.336,0]);
  const games=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(([rows])=>rows.filter(r=>r[1]===1).length),[40,44]);
  assert.deepEqual(numbers(sections.at(-2)),[2.718,.538,.327,2.465,.056,.056]);
  assert.deepEqual(numbers(sections.at(-1)),[.171,.172,-.001,-.155,.174,.174,-.015,-.211]);
});

test('after HJ bets 2.1 the queen blocker cuts top-pair calls but the ten of hearts saves a boat out',()=>{
  const s=spot('one-royal','srp35-hj-sb-QhTd4h-X-vs-R2p1','4s4c');
  assert.deepEqual(numbers(s[0]),[91.5,14,90.7]);
  assert.deepEqual(numbers(s[1]),[15.737,10.432,10.432]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(([rows])=>rows.filter(r=>r[1]===1).length),[9,4,3]);
  assert.deepEqual(numbers(s[3]),[.49,-.007,.005]);
  assert.deepEqual(numbers(s[4]),[15.404,15.404,5.355,3.079,3.079,.806]);
});

test('on AJ8 the open ender realizes more call EV than king high and a small pair despite the price',()=>{
  const s=spot('three-black-hands','srp60-co-sb-AhJd8c-X-vs-R5p5','Ts9s');
  assert.deepEqual(numbers(s[0]),[1.445,2.599,.708]);
  assert.deepEqual(numbers(s[1]),[46.78,74.82,59.21]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>[1,0].map(result=>rows.filter(r=>r[1]===result).length))),
    [[[40,0],[33,0]],[[6,0],[2,3]],[[2,0],[1,0]]]);
  assert.deepEqual(numbers(s.at(-1)),[3.422,.319,-1.174]);
});

test('even a free river plus the most profitable possible wins cannot cover 3.55 with kings and tens',()=>{
  const s=spot('fold-a-boat','f40-hj-bb-KhThTd-X-vs-R3p55','KdTc');
  assert.deepEqual(numbers(s[0]),[.068,.034,.034]);
  assert.deepEqual(numbers(s[1]),[4.44,8.33]);
  assert.deepEqual(numbers(s[2]),[-1.657,-.792]);
  assert.deepEqual(numbers(s[3]),[-2.148,-2.193,-19.378,-19.378]);
});

test('after a CO check, a club jack completes a straight flush against the strongest of three holdings',()=>{
  const s=spot('fifth-club','srp60-co-btn-AhJd8c-X-vs-R5p9','AsKh');
  assert.deepEqual(numbers(s[0]),[0,.1,69.2]);
  assert.deepEqual(numbers(s[1]),[2.618,1.813,4.052,.201,.201,0]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>rows.filter(r=>r[1]===1).length)),[[3,3],[4,3],[10,9]]);
  assert.deepEqual(numbers(s.at(-1)),[.302,.276,.193,.164,.046,.006]);
});

test('a diamond backdoor helps A9 even after allowing for the weaker diamond aces it blocks',()=>{
  const s=spot('ace-nine','srp35-lj-btn-QhTd4h-vs-R1p4','Ad9d');
  assert.deepEqual(numbers(s[0]),[1.362,1.197,3.768]);
  assert.deepEqual(numbers(s[1]),[28.3,24.99,28.48,26.77]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>rows.filter(r=>r[1]===1).length)),[[13,14,13],[6,7,8]]);
  assert.deepEqual(numbers(s[3]),[.102,-.087,5.441]);
});

test('when both players can hold AA on QT4 the ace of hearts changes who can win outright',()=>{
  const s=spot('last-aces','srp35-hj-btn-QhTd4h-X-vs-R3p8','AsAc');
  assert.deepEqual(numbers(s[0]),[.178,.178,.1,.13]);
  assert.deepEqual(numbers(s[1]),[47.73,52.27]);
  assert.deepEqual(numbers(s[2]),[5.78,3.592,6.978,6.435]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>rows.filter(r=>r[1]===1).length)),[[0,39],[7,40]]);
  assert.deepEqual(numbers(s[4]),[.277,.111,-.00013,-.30085]);
});

test('on AJ8 the lowest pair redraws to ten wins when higher pairs only split three rivers',()=>{
  const s=spot('seven-or-ten','srp60-co-btn-AhJd8c-vs-R1p4','7s7c');
  assert.deepEqual(numbers(s[0]),[29.27,34.62,38.22]);
  assert.deepEqual(numbers(s[1]),[1.985,1.007,1.002,2.58,2.58,1.319]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>[1,0].map(result=>rows.filter(r=>r[1]===result).length))),
    [[[10,0],[36,0]],[[0,3],[35,0]],[[0,3],[33,0]]]);
  assert.deepEqual(numbers(s[4]),[-.001,.175,.669]);
});

test('LJ faces no other aces but more sets than HJ after checking and facing 3.8',()=>{
  const s=spot('last-aces','srp35-hj-btn-QhTd4h-X-vs-R3p8','AsAc');
  assert.ok(articleById.get('same-board-last-aces').lesson.nodeIds.includes('srp35-lj-btn-QhTd4h-X-vs-R3p8'));
  assert.deepEqual(numbers(s[5]),[.1,0,2.298,1.329,2.125,2.854]);
  assert.deepEqual(numbers(s[6]),[.438,.22,-.005,-.303]);
});

test('against the larger HJ bet, A9 needs hearts to continue and jamming barely beats or loses to calling',()=>{
  const s=spot('ace-nine','srp35-lj-btn-QhTd4h-vs-R1p4','Ad9d');
  assert.ok(articleById.get('same-board-ace-nine').lesson.nodeIds.includes('srp35-hj-btn-QhTd4h-vs-R5p75'));
  assert.deepEqual(numbers(s[4]),[-.219,-.404,3.824,-1.776,-2.016,4.524]);
});

test('black queens close the last suited QT against LJ but leave all three offsuit holdings against HJ',()=>{
  const s=spot('fourth-queen','srp35-lj-sb-QhTd4h-X','QsQc');
  assert.deepEqual(numbers(s[0]),[0,1,.912,1.466]);
  assert.deepEqual(numbers(s[1]),[0,1,.782,1.112]);
  assert.deepEqual(numbers(s[2]),[1.535,.648,1.881,.913]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(group=>group.map(rows=>rows.filter(r=>r[1]===1).length)),[[9,10],[10,10]]);
  assert.deepEqual(numbers(s[4]),[85.41,85.51,86.42,86.56,82.09,83.14,83.15,83.74]);
});

test('LJ gets more top-pair and flush-draw raises when betting smaller while holding black queens',()=>{
  const s=spot('fourth-queen','srp35-lj-sb-QhTd4h-X','QsQc');
  assert.ok(articleById.get('same-board-fourth-queen').lesson.nodeIds.includes('srp35-lj-sb-QhTd4h-X-vs-R1p3'));
  assert.deepEqual(numbers(s[5]),[2.147,1.499,8.266,7.502,3,3]);
});

test('KJ of hearts keeps a narrow showdown lead even against the check-raising ranges',()=>{
  const s=spot('two-big-hearts','srp35-hj-btn-QhTd4h-X','AhKh');
  assert.deepEqual(numbers(s.at(-2)),[75.66,74.81,61.4,61.16,51.82,51.39]);
});

test('against diamond T9, CO check-folds more often than calling and raising combined',()=>{
  const s=spot('fifth-club','srp60-co-btn-AhJd8c-X-vs-R5p9','AsKh');
  assert.deepEqual(numbers(s.at(-2)),[51.65,42.82,5.53]);
  assert.deepEqual(numbers(s[s.length-3]),[0,0.005,1.742,1.36,2.151,.624]);
});

function continuation(slug,...ids){
  const {lesson}=articleById.get('same-board-'+slug);
  for(const id of ids)assert.ok(lesson.nodeIds.includes(id),id);
  return lesson.sections;
}

test('K73 at a third pot shifts sevens to calling, without making a large raise with threes essential',()=>{
  const s=continuation('both-sevens','srp35-lj-bb-Kh7d3c-X-vs-R1p95','srp35-hj-bb-Kh7d3c-X-vs-R1p95');
  assert.deepEqual(numbers(s[3]),[.17,.172,-.003,-.289,.2,.204,-.086,-.366]);
  assert.deepEqual(numbers(s[4]),[17.4,14.73,18.47,15.36,80.24,78.82,80.79,79.3]);
});

test('against the smaller bet on QT4, HJ faces fewer flat calls by Qx while SB still values the raise with 44',()=>{
  const s=continuation('one-royal','srp35-hj-sb-QhTd4h-X-vs-R1p3');
  assert.deepEqual(numbers(s[5]),[13.771,13.771,4.68,4.712,4.712,1.48]);
  assert.deepEqual(numbers(s[6]),[.61128,-.00019,.00819]);
});

test('AJ8 overbet leaves black fours barely ahead of the checkdown price but far below a profitable call',()=>{
  const s=continuation('three-black-hands','srp60-co-sb-AhJd8c-X-vs-R8p25');
  assert.deepEqual(numbers(s[4]),[1.336,2.977,.016,3.299,.014,-2.461]);
  assert.deepEqual(numbers(s[5]),[53.26,62.46,50.61,60.21]);
});

test('all three HJ prices win the flop outright, but the BB loss from calling full house changes',()=>{
  const prefix='f40-hj-bb-KhThTd-X-vs-';
  const s=continuation('fold-a-boat',prefix+'R8p9',prefix+'RAI');
  assert.deepEqual(numbers(s[4]),[-1.657,-6.531,-19.378,-2.148,-7.377,-19.378]);
  for(const bet of ['R3p55','R8p9','RAI']){
    const node=nodes[prefix+bet];
    assert.equal(node.actions.find(a=>a.code==='F').freq,1);
    for(const h of Object.values(node.hands))assert.equal(h.freq[0],1);
  }
});

test('AJ8 against 8.9bb has enough raw equity for TT but no profitable call with any of the black pairs',()=>{
  const s=continuation('seven-or-ten','srp60-co-btn-AhJd8c-vs-R8p9');
  assert.deepEqual(numbers(s[5]),[4.839,2.487,2.403,2.506,2.506,1.203]);
  assert.deepEqual(numbers(s[6]),[-.647,1.205,2.129,-1.823,-2.011,-1.711]);
});

test('on QT4 the diamond backdoor keeps the call profitable when the price alone is held at 1.4bb',()=>{
  const s=continuation('ace-nine','srp35-hj-btn-QhTd4h-vs-R1p4');
  assert.deepEqual(numbers(s[5]),[28.99,25.72,29.37,27.95]);
  assert.deepEqual(numbers(s[6]),[.102,-.087,5.441,.142,-.041,5.53]);
});

const blindAce='srp60-btn-sb-AhJd8c',cutoffAce='srp60-co-sb-AhJd8c';
test('on AJ8 the small blind leads more against BTN despite flatting less T9 suited and no AJs',()=>{
  const s=spot('lead-nine',blindAce,'Th9h');
  continuation('lead-nine',cutoffAce,'d60-CO-SB-2','d60-BTN-SB-2');
  assert.deepEqual(numbers(s[0]),[.0215,4.1743,0,0,29.5,8.9]);
  assert.deepEqual(numbers(s[1]),[.864,0,1.752,0,.68,4.392,0,5.222]);
  assert.deepEqual(numbers(s[2]),[366.842,139.884,561.052,235.576]);
  assert.deepEqual(numbers(s[4]),[-.15892,-.16506,-.00639,-.00799]);
});

test('two hearts help T9 on the deuce turn except against the higher heart draw',()=>{
  const s=spot('lead-nine',blindAce,'Th9h');
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(g=>g.map(r=>r.filter(x=>x[1]===1).length)),[[15,14,6],[8,8,6]]);
});

test('facing a check on AJ8, the diamond ace leaves more AJ against CO and less against BTN',()=>{
  const s=spot('opposite-aces',blindAce+'-X','AdKs');
  continuation('opposite-aces',cutoffAce+'-X',cutoffAce,blindAce);
  assert.deepEqual(numbers(s[0]),[1.75,.875,2.668,3.323]);
  assert.deepEqual(numbers(s[1]),[1.848,.864,0,.987,.517,4.079]);
  const games=riverData(s.find(x=>x.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(g=>g.map(r=>r.filter(x=>x[1]===1).length)),[[10,4,3],[10,4,3]]);
  assert.deepEqual(numbers(s[4]),[-.0128,-.0157,.0099,.0061]);
});

test('5.75bb on QT4 isolates opener position and distinguishes A9 jams from all heart draws and all jams',()=>{
  const s=continuation('ace-nine','srp35-lj-btn-QhTd4h-vs-R5p75');
  assert.deepEqual(numbers(s[7]),[-1.807,-2.303,4.618,-1.776,-2.016,4.524]);
  assert.deepEqual(numbers(s[8]),[.783,3.588,6.257,.801,3.171,5.83]);
  assert.equal(s[8].chart.colors,'jam');
});

test('after a 2.2bb lead the BTN reacts similarly to both T9 suits but AK and bottom two value raising differently',()=>{
  const s=continuation('lead-nine',blindAce+'-vs-R2p2');
  assert.deepEqual(numbers(s[5]),[24.44,62.3,13.26,24.22,62.62,13.16]);
  assert.deepEqual(s[5].chart.colors,['fold','call','raise','fold','call','raise']);
  assert.deepEqual(numbers(s[6]),[.1285,.1743,-.0816,-.0783]);
});

test('against the BTN overbet, extra AJ holdings mostly call while the overall check-raise rate drops',()=>{
  const s=continuation('opposite-aces',blindAce+'-X-vs-R5p5',blindAce+'-X-vs-R8p25');
  assert.deepEqual(numbers(s[5]),[.396,2.273,.548,2.12,1.004,2.318,1.102,2.22]);
  assert.deepEqual(s[5].chart.colors,['call','raise','call','raise','call','raise','call','raise']);
  assert.deepEqual(numbers(s[6]),[6.11,4.77,53.9,50.96]);
  assert.deepEqual(numbers(s[7]),[35.8,77.7,92.1,98.8,99,92.7]);
});
