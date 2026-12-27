import test from 'node:test';
import assert from 'node:assert/strict';
import {ringThreeGroups as topics} from './study/content/flop/ring-three-groups.js';
import {riverData} from './study/river-study.js';
import {range,caller} from './study/content/flop/short-report-study.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';
import {reportFor} from './study/links.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';

const lessons=topics.flatMap(g=>g.list);
const chartValues=(l,i)=>l.sections.at(i).chart.rows.map(r=>r[1]);

test('hypothetical raises on 953 use a single heart combo and all three sets',()=>{
  const l=lessons.find(l=>l.id==='ring-three-red-seven');
  const [,suited,,,,sets]=chartValues(l,0);
  assert.equal(suited/4,.03);
  assert.equal(sets,3);
  assert.match(l.sections[0].paragraphs.at(-1),/十分之一/);
});

test('40bb BvB both missing-rank families retain checks, conditional bets and first bets per deal',()=>{
  const l=lessons.find(l=>l.id==='ring-three-gaps');
  assert.ok(l);
  assert.deepEqual(chartValues(l,0),[36.66,82.81,27.74,62.3,10.17,51.59]);
  assert.deepEqual(chartValues(l,3),[100,78.45,99.93,51.42,99.93,40.34]);
  assert.deepEqual(chartValues(l,4),[23.96,63.56,90.85,82.77]);
  const {games}=riverData(l.sections[2].riverStudy);
  assert.deepEqual(games[0].map(rs=>rs.filter(r=>r[1]===-1).length),[9,4,0]);
});

test('the blind series keeps AQ on KJT, AK on AT5 and the Q of hearts on A93 distinct',()=>{
  const selected=[50,60,100].map(depth=>lessons.find(l=>l.matchup.depth===depth&&l.matchup.opener==='SB'));
  assert.deepEqual(selected.map(l=>l?.matchup.family),['gap1','broad','aceWet']);
  assert.deepEqual(selected.map(l=>chartValues(l,0)[2]),[61.7,51.57,58.3]);
  assert.deepEqual(selected.map(l=>chartValues(l,-1)),[[96.59,0,77.27],[3.41,3.41,27.27],[15.91,18.18,95.45]]);
});

test('after a BTN call, a pair of nines removes half the T9s and running fives beat quads only once',()=>{
  const series=lessons.filter(l=>l.matchup.opener==='BTN'&&[30,50,80].includes(l.matchup.depth));
  assert.equal(series.length,5);
  const first=series.find(l=>l.matchup.depth===30);
  assert.deepEqual(chartValues(first,1).slice(0,2),[1.88,.94]);
  const last=series.find(l=>l.matchup.defender==='BB'&&l.matchup.depth===80);
  assert.deepEqual(chartValues(last,-2),[70.25,.1,10.81,57.97]);
  assert.deepEqual(chartValues(last,-1),[5.68,0,9.09]);
});

test('each worked showdown uses two reachable hands, the correct report actor and legal rivers',()=>{
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
  const sides=lessons.map(l=>[caller(l.matchup),l.matchup.role]);
  assert.equal(new Set(sides.map(pair=>pair.join('/'))).size,lessons.length);
  const both=Object.entries(Object.groupBy(sides,([call])=>call)).filter(([,rows])=>rows.length>1);
  assert.deepEqual(both.map(([call,rows])=>[call,rows.map(([,role])=>role).sort()]),[
    ['br-c17-BB-UTG-R5.5',['ip','oop']]
  ]);
  for(const l of lessons){
    assert.equal(l.nodeIds[0],caller(l.matchup));
    for(const s of l.sections){
      for(const [,v] of s.chart.rows)assert.ok(Number.isFinite(v),l.id);
      if(!s.riverStudy)continue;
      const {board,hands,seats,games}=riverData(s.riverStudy);
      assert.equal(seats[0],nodes[l.replayFrom??l.nodeIds[0]].actor);
      assert.equal(seats[0],reportFor(l.nodeIds[0])[l.matchup.role].actor);
      assert.equal(l.focus,handClass(hands[0][0]));
      for(const [i,seat] of seats.entries()){
        const live=range(l.matchup,seat,board);
        for(const hand of hands[i])assert.ok(live.some(r=>r.hand===handClass(hand)),[l.id,seat,hand].join(' '));
      }
      for(const group of games)for(const rivers of group){
        assert.equal(rivers.length,44);
        assert.equal(new Set(rivers.map(r=>r[0])).size,44);
      }
    }
  }
});

test('CO opens and calls. Small stack overpairs and deep red boards retain different redraws',()=>{
  const series=lessons.filter(l=>l.matchup.opener==='CO'&&[30,50,80].includes(l.matchup.depth));
  assert.equal(series.length,5);
  const short=series.find(l=>l.matchup.depth===30);
  assert.deepEqual(chartValues(short,-1),[25,27.27,29.55]);
  const deep=series.find(l=>l.matchup.depth===80&&l.matchup.defender==='BB');
  assert.deepEqual(chartValues(deep,-1),[4.55,0,22.73]);
});

test('JT9 changes a smaller straight to a near chop chase while the two report rates stay close',()=>{
  const hj=lessons.filter(l=>l.matchup.opener==='HJ'&&[30,50,80].includes(l.matchup.depth));
  assert.equal(hj.length,6);
  const pair=hj.filter(l=>l.matchup.family==='run');
  assert.deepEqual(pair.map(l=>chartValues(l,-1)[0]),[96.59,3.41]);
});

test('paired LJ comparisons use the same KKK and 852 boards across two matched reports',()=>{
  const lj=lessons.filter(l=>l.matchup.opener==='LJ'&&[30,50,80].includes(l.matchup.depth));
  const pair=(family,depth)=>lj.filter(l=>l.matchup.family===family&&(!depth||l.matchup.depth===depth));
  assert.deepEqual(pair('trips').map(l=>chartValues(l,-1)),[[97.73,0,100],[12.5,19.32,0]]);
  assert.deepEqual(pair('small',30).filter(l=>l.matchup.role==='ip').map(l=>chartValues(l,-1)),
    [[13.64,86.36,13.64],[86.36,93.18,77.27]]);
  assert.equal(lj.length,9);
});

test('30bb second seat including AKQ royal redraw removes one of nine apparent wins for AA',()=>{
  const group=lessons.filter(l=>l.matchup.depth===30&&l.matchup.opener==='UTG+1');
  assert.equal(group.length,6);
  const aa=group.find(l=>l.matchup.defender==='BB');
  assert.deepEqual(chartValues(aa,-1),[23.86,21.59,93.18]);
  const [one,two]=riverData(aa.sections.at(-1).riverStudy).games[0];
  assert.deepEqual([one,two].map(rows=>rows.find(row=>row[0]==='Qh')[1]),[1,-1]);
});

test('50bb A32 distinguishes rare 76s reach and a four that gives the smaller hearts a straight flush',()=>{
  const group=lessons.filter(l=>l.matchup.depth===50&&l.matchup.opener==='UTG+1');
  assert.equal(group.length,6);
  const co=group.find(l=>l.matchup.defender==='CO');
  assert.equal(chartValues(co,0)[0],.1);
  assert.deepEqual(chartValues(co,-1),[27.27,34.09,22.73]);
  const btn=group.find(l=>l.matchup.defender==='BTN');
  const games=riverData(btn.sections.at(-1).riverStudy).games[0];
  assert.deepEqual(games.map(rs=>rs.find(r=>r[0]==='4h')[1]),[1,1,-1]);
});

test('deep UTG+1 arrivals preserve the three Q high comparisons and the two J63 seats',()=>{
  const group=lessons.filter(l=>l.matchup.depth===80&&l.matchup.opener==='UTG+1');
  assert.equal(group.length,5);
  assert.deepEqual(group.map(l=>chartValues(l,-1)[2]),[77.27,9.09,68.18,22.73,77.27]);
});

test('30bb UTG on Q32, fives make a set but lose to the A in AQ whereas they beat KK',()=>{
  const group=lessons.filter(l=>l.matchup.depth===30&&l.matchup.opener==='UTG');
  assert.equal(group.length,7);
  const result=seat=>{
    const l=group.find(l=>l.matchup.defender===seat);
    return riverData(l.sections.at(-1).riverStudy).games[0][1].find(r=>r[0]==='5h')[1];
  };
  assert.equal(result('BTN'),1);
  assert.equal(result('BB'),-1);
});

test('50bb UTG on AAJ and A64 uses hand-specific conditional outcomes rather than the family average',()=>{
  const group=lessons.filter(l=>l.matchup.depth===50&&l.matchup.opener==='UTG');
  assert.deepEqual(group.map(l=>chartValues(l,-1)[1]),[9.09,15.91,0,77.27,96.59,81.82]);
});

test('80bb UTG on AJ6: red KQ can split or win every river versus offsuit KQ on the same straight',()=>{
  const group=lessons.filter(l=>l.matchup.depth===80&&l.matchup.opener==='UTG');
  assert.equal(group.length,7);
  const co=group.find(l=>l.matchup.defender==='CO');
  const game=riverData(co.sections.at(-1).riverStudy).games[0][2];
  assert.equal(game.filter(r=>r[1]===0).length,35);
  assert.equal(game.filter(r=>r[1]===1).length,0);
  assert.deepEqual(chartValues(co,-1),[96.59,77.27,39.77]);
});

test('each 3bet chart explains the specific numerical comparison, separately from the prose',()=>{
  const seen=new Map();
  for(const {id,sections} of lessons)for(const {chart,paragraphs} of sections){
    const note=chart.insight;
    assert.ok(note?.trim()&&!paragraphs.includes(note),id);
    assert.ok(!seen.has(note),id+' repeats '+seen.get(note)+' · '+note);
    seen.set(note,id);
  }
});

test('a king upgrades AJ but leaves JJ with only a king-high straight on T98Q',()=>{
  const l=lessons.find(l=>l.id==='ring-three-overpair-queen');
  const {hands,games}=riverData(l.sections.at(-1).riverStudy);
  const j=hands[1].indexOf('AdJd');
  assert.ok(j>=0);
  assert.deepEqual(games[0][j].filter(r=>r[1]!==0).map(r=>r[0]).sort(),['Kc','Kd','Kh','Ks']);
  assert.equal(chartValues(l,-1)[j],45.45);
});

test('3bet reports separate checks from first bets and keep equity facing a jam on the numeric scale',()=>{
  const {call,raise}=actionColors;
  const colors=(id,section)=>{
    const chart=lessons.find(l=>l.id==='ring-three-'+id).sections.at(section).chart;
    return chart.rows.map((_,i)=>chartColor(chart,i));
  };
  for(const section of [0,3])assert.deepEqual(colors('gaps',section),[call,call,raise,raise,raise,raise]);
  assert.deepEqual(colors('eight-nines',2),[call,raise,raise,call,raise,raise]);
  assert.deepEqual(colors('ace-eights-price',2),[raise,raise,raise,raise]);
  assert.deepEqual(colors('sevens-red-price',-2),[null,null,null]);
});

test('a smaller suited straight or a better flush draw changes which rivers are live',()=>{
  for(const [slug,opponent,wins,ties] of [
    ['eight-heart','AsKh',2,0],['eight-flush','8d8c',0,0],
    ['jack-hearts','AhKh',10,0],['small-wheel','Ac6c',0,3],['king-queen-red','AhQc',32,0],
  ]){
    const lesson=lessons.find(l=>l.id==='ring-three-'+slug);
    const {games,hands}=riverData(lesson.sections.at(-1).riverStudy);
    const play=games[0][hands[1].indexOf(opponent)];
    assert.ok(play,slug+' vs '+opponent);
    assert.deepEqual([1,0].map(value=>play.filter(r=>r[1]===value).length),[wins,ties],slug);
  }
});

test('jam assumptions count every legal preflop arrival, with the 0.21 combos of QQ crossing the call threshold',()=>{
  for(const [slug,threshold,subset] of [
    ['ace-queen-ten',14/62,[19.75]],['overpair-queen',14/62,[7.5]],
    ['royal',21.8/61.5,[33.76,37.84]],
  ]){
    const l=lessons.find(l=>l.id==='ring-three-'+slug);
    const rows=l.sections.find(s=>s.chart.rows.some(([k])=>k.includes('假設全下')))?.chart.rows;
    const observed=rows?.filter(([k])=>k.includes('假設全下')).map(([,v])=>v);
    assert.deepEqual(observed,subset,slug);
    assert.ok(observed[0]<100*threshold);
    if(observed.length>1)assert.ok(observed[1]>100*threshold);
  }
});

test('AAK leaves no AK versus KK after accounting for preflop jams and board cards',()=>{
  const l=lessons.find(l=>l.id==='ring-three-aces-king');
  const blocked=l.sections.find(s=>s.chart.rows.some(([k])=>k.startsWith('AKs ·')));
  assert.deepEqual(blocked?.chart.rows.slice(0,4).map(([,v])=>v),[.215,0,0,0]);
});

test('a second ace blocker leaves two suits but not two weighted combos of every weak ace',()=>{
  const l=lessons.find(l=>l.id==='ring-three-ace-six-four');
  const values=l.sections.flatMap(s=>s.chart.rows).filter(([k])=>k.includes('A🔷Q❤️')).map(([,v])=>v);
  assert.deepEqual(values.slice(0,3),[2,1.616,.524]);
});

test('KQ catching top pair can still lose to AJ on a king or to T9 on either end',()=>{
  const l=lessons.find(l=>l.id==='ring-three-broadway-draw');
  const {games,hands}=riverData(l.sections.at(-1).riverStudy);
  const alt=hands[0].indexOf('KcQc');
  assert.ok(alt>=0);
  for(const [villain,n] of [['AcJc',3],['Ts9s',7]]){
    const game=games[alt][hands[1].indexOf(villain)];
    assert.equal(game.filter(([,v,,,made])=>v===-1&&made===4).length,n);
  }
});

test('flop equity figures end with a hand-specific observation instead of a blanket assumption about calls',()=>{
  const seen=new Map();
  for(const {id,sections} of lessons)for(const {chart} of sections){
    const labels=chart.rows.map(([label])=>label);
    if(!labels.at(-1).endsWith(' 全部')||!labels.some(label=>/♠️|❤️|☘️|🔷/.test(label)))continue;
    const ending=chart.insight.split('。').filter(Boolean).at(-1);
    assert.ok(ending,id);
    assert.ok(!seen.has(ending),id+' duplicates '+seen.get(ending));
    seen.set(ending,id);
  }
});

test('UTG+1 small bet share uses the high-pair family denominator rather than AAJ or only bets',()=>{
  const lesson=lessons.find(l=>l.id==='ring-three-jacks-under');
  const [,family,board,small,large]=chartValues(lesson,1);
  assert.equal(+(small+large).toFixed(2),family);
  assert.notEqual(family,board);
  const text=lesson.sections[1].paragraphs.join(' ');
  const sentences=text.split(/[。？]/);
  const aboutSmall=sentences.find(s=>s.includes(small.toFixed(2)+'%'));
  assert.ok(aboutSmall?.includes(large.toFixed(2)+'%'));
  assert.match(aboutSmall,/高疊牌面|整組|這一類/);
});
