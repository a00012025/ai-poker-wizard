import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import {lessonStudy} from './study/lesson-study.js';
import {readingPage} from './study/reader.js';
import {replySizes} from './study/reply-sizes.js';
import {suitDecision} from './study/suit-decisions.js';
import {measureTurns} from './study/turn-reading.js';
import {turnView} from './study/turn-study.js';

const hj='hj3-Ks7d2h-X-vs-R3p8-vs-R11p3-C-9c';
const lj='c30-LJ-Ks7d2h-X-vs-R1p15-vs-R3p8-C-9c';
const iso='iso-Ks7d2h-X-vs-R2-vs-R5p95-C-9c';
const btn='c30-BTN-Ks7d2h-X-vs-R1p15-vs-R3p8-C-';
const shallow='c20-BTN-Ks7d2h-X-vs-R1p1-vs-R3p65-C-9c';
const deep='c50-BTN-Ks7d2h-X-vs-R1p2-vs-R4-C-9c';

function lesson(key){
  const article=articleById.get('raised-turn-'+key);
  assert.equal(article?.kind,'advanced',key);
  assert.equal(article.chapter.route,'turn');
  return article.lesson;
}
function values(key){
  return lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('raised flop studies open on the priced decision, exact holding and same equity reference in both readers',()=>{
  for(const [key,id,combo,price] of [
    ['jack-ten',hj+'-X-vs-RAI','JdTd'],
    ['aces',hj+'-X','AdAc',hj+'-X-vs-RAI'],
    ['hijack',hj+'-vs-R3p75','Ad6d'],
    ['queens',lj+'-X','QsQc',lj+'-X-vs-R7p3'],
    ['draws',iso,'JcTd',iso+'-vs-R9p95'],
    ['eights',iso+'-vs-R5','8h8d'],
    ['twos',lj+'-vs-R7p3','Kd8d'],
    ['nine',btn+'9c-vs-R11p05','JdTd'],
    ['seven',btn+'7c-X','AsQh',btn+'7c-X-vs-R2p65'],
    ['ace',btn+'Ac-X-vs-R11p05','KdQs'],
    ['depth',deep+'-vs-R11p7','AdAc'],
    ['blind',shallow+'-X-vs-R7p05','Ad7h'],
  ]){
    const l=lesson(key);
    const {controls,turn}=lessonStudy(l);
    assert.deepEqual([controls.nodeIds[0],controls.spectrum[0],controls.spectrum[5]],[id,id,combo],key);
    assert.ok(suitDecision(id,combo),key);
    if(price){
      const menu=replySizes(id,nodes[id].actor,combo,controls.spectrum[6]);
      assert.equal(menu.current.id,price,key);
      assert.equal(menu.current.reason,'',key);
    }
    const path=equityPath(...controls.spectrum);
    const html=readingPage(l);
    const md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(path&&md.includes('/study/'+path)&&studyText('/study/'+path),key);
    assert.doesNotMatch(html+md,/NaN|undefined|\[object Object\]/,key);
    const labs=l.sections.filter(s=>s.riverStudy).length;
    assert.equal((html.match(/<figure class="chart"/g)||[]).length,l.sections.length,key);
    assert.equal((html.match(/<figure class="rv-lab"/g)||[]).length,labs,key);
    assert.equal((html.match(/<figure\b/g)||[]).length,l.sections.length+labs,key);
    assert.equal((md.match(/### 逐張比較河牌/g)||[]).length,labs,key);
    assert.ok(html.includes('data-material="equity"')&&html.includes('data-material="hands"'),key);
    if(l.turnAgainst){
      const view=measureTurns(turnView(turn.path.split('/')));
      const peer=view.rows.find(r=>r.rootId===view.against);
      assert.deepEqual([peer?.id,peer?.status],[l.turnAgainst,'ready'],key);
      assert.ok(md.includes('/study/'+turn.path+'.md')&&html.includes('/study/'+turn.path),key);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight&&md.includes(chart.insight),key);
      assert.ok(chart.unit&&typeof chart.unit==='string',key);
      assert.ok(chart.rows.every(([label,value])=>label&&Number.isFinite(value)),key);
    }
  }
});

test('the replay buttons cover both seats and all selected turn prices after a flop check-raise',()=>{
  const used=new Set();
  for(const [id,{lesson:l}] of articleById){
    if(!id.startsWith('raised-turn-'))continue;
    const {controls:{nodeIds,examples}}=lessonStudy(l);
    nodeIds.forEach((node,i)=>{
      assert.ok(nodes[node].hands[examples[i]],id+' '+node);
      used.add(node);
    });
  }
  for(const [base,prices] of [
    [hj,['R3p75','X-vs-R3p75','X-vs-RAI']],
    [iso,['R5','R9p95']],
    [lj,['R7p3','X-vs-R7p3']],
    [btn+'9c',['R7p3','R11p05','X-vs-R7p3']],
    [btn+'7c',['R7p3','X-vs-R2p65']],
    [btn+'Ac',['X-vs-R7p3','X-vs-R11p05']],
    [shallow,['R4p2','X-vs-R7p05']],
    [deep,['R11p7','X-vs-R11p7']],
  ]){
    for(const price of prices){
      const node=base+(price.startsWith('X')?'-':'-vs-')+price;
      assert.ok(used.has(node),node);
    }
  }
});

test('QQ and TT reverse their preferred size with position but the EV differences stay small',()=>{
  const [bets,,,calls,shoves,delta]=values('queens');
  assert.deepEqual(bets,[93.5,1.7,13.6,91.5]);
  assert.deepEqual(calls,[43.61,59.07,43.54,58.65]);
  assert.deepEqual(shoves,[27.53,26.22,25.81,26.22]);
  assert.deepEqual(delta,[.021,-.018,-.015,.009]);
});

test('a blind isolation pot counts the two eights held by the opponent before rating the draw',()=>{
  const [sizes,rivers,removed,folds,jams]=values('draws');
  assert.deepEqual(sizes,[78.6,29.1,11.8]);
  assert.deepEqual(rivers,[12,11,8,11,8,6]);
  assert.deepEqual(removed,[4.37,2.16,2.03,4.01]);
  assert.deepEqual(folds,[16.23,16.01,34.45,33.75]);
  assert.deepEqual(jams,[22.49,21.44,19.54]);
});

test('three available sets of deuces versus LJ become zero after the big blind shoves preflop versus BTN',()=>{
  const [pre,sets,rivers,board,raises]=values('twos');
  assert.deepEqual(pre,[100,0,0,100]);
  assert.deepEqual(sets,[93.1,93.8,97]);
  assert.ok(!nodes[btn+'9c'].hands['22']);
  assert.deepEqual(rivers,[0,3,37,36]);
  assert.deepEqual(board,[12.3,.11,52.01,64.02]);
  assert.deepEqual(raises,[-.72,-.07]);
});

test('the two blinds do not protect two small pocket pairs identically against the same prices',()=>{
  const [equities,groups,showdowns,paid,jams]=values('eights');
  assert.ok(equities[0]<equities[1]&&equities[2]>equities[3]);
  assert.deepEqual(groups,[28.7,56.67,27.42,4.45]);
  assert.deepEqual(showdowns,[1,39,2,2,32,33]);
  assert.deepEqual(paid,[3.58,.15,4,-.04]);
  assert.deepEqual(jams,[0,.9,73.7,85.2]);
});

test('free cards with AA, AK, KK remove nine, six, then three offsuit KQ combinations before weighting',()=>{
  const [jams,groups,,wins,gains]=values('aces');
  assert.deepEqual(jams,[60,22.5,0]);
  const rows=JSON.parse(deals[hj+'-X'].players.HJ.rows);
  const offsuit=rows.filter(([c])=>c[0]==='K'&&c[2]==='Q'&&c[1]!==c[3]);
  const unblocked=['AdAc','AdKd','KhKd'].map(cards=>
    offsuit.filter(([c])=>!cards.includes(c.slice(0,2))));
  assert.deepEqual(unblocked.map(group=>group.length),[9,6,3]);
  assert.deepEqual(groups,unblocked.map(group=>+group.reduce((sum,[,weight])=>sum+weight,0).toFixed(3)));
  assert.deepEqual(wins,[39,41,44,36]);
  assert.deepEqual(gains,[.078,.006,-.629]);
});

test('a two-ended draw is at the shove boundary while a gutshot can profitably call the tenth-pot bet',()=>{
  const [,wins,blocked,gains,cheap]=values('jack-ten');
  assert.deepEqual(wins,[8,8,6,11]);
  assert.deepEqual(blocked,[77.44,76.18,76.24,67.01]);
  const hands=JSON.parse(deals[hj+'-X-vs-RAI'].players.HJ.rows);
  const ev=['JdTd','6d5d','7c6c','Ac2c'].map(c=>{
    const [,,equity]=hands.find(([combo])=>combo===c);
    return +((2*30+2.5)*equity-(30-6.3-11.3)).toFixed(3);
  });
  assert.deepEqual(gains,ev);
  assert.equal(gains[0],.001);
  assert.deepEqual(cheap,[5.57,5.39,.87,.86]);
});

test('jacks block two jack-ten draws and earn less than ace-six when facing the small lead',()=>{
  const [,wins,draws,valuesAtRiver]=values('hijack');
  assert.deepEqual(wins,[0,3,30,37]);
  assert.deepEqual(draws,[.99,.307,.99]);
  assert.deepEqual(valuesAtRiver,[2.32,.28,5.08,.08]);
});

test('at 30bb the two-ended 86 remains a profitable call despite trailing the free-showdown estimate for QT',()=>{
  const [price,kings,rivers,draws,estimates,actual]=values('nine');
  assert.deepEqual(price,[7.3/27.9,11.05/35.4].map(x=>+(100*x).toFixed(2)));
  assert.deepEqual(kings,[18.28,11.05,2.94,13.38,7.57,16.69]);
  assert.deepEqual(rivers,[7,4,8,8,3,8]);
  assert.deepEqual(draws,[4.28,13.25,15.51,7.99,7.06,2.4]);
  assert.deepEqual(estimates,[1.66,-.74,-.99,1.78]);
  assert.deepEqual(actual,[3.176,2.79,.685,-.738,3.597,1.783]);
});

test('a paired seven leaves the T9 and 98 folds intact for AQ but removes many of them for T9',()=>{
  const [bets,groups,replies,,showdowns,gains]=values('seven');
  assert.deepEqual(bets,[90.1,3.1,94.8,96.9]);
  assert.deepEqual(groups,[2.574,1.305,2.872,1.939]);
  assert.deepEqual(replies,[46.47,33.1,17.77,2.66]);
  assert.deepEqual(showdowns,[38,38,5.5,3,0]);
  assert.deepEqual(gains,[.01,-.448,.282,.008]);
});

test('the larger price on an ace leaves fewer kings for KQ to beat and its queen blocks draws as well as AQ',()=>{
  const [,composition,duels,groups,paid]=values('ace');
  assert.deepEqual(composition,[18.18,.52,16.11,59.33,25,.28]);
  assert.deepEqual(duels,[38,6,2,5,41,40]);
  assert.deepEqual(groups,[5.13,7.01,2.44,3.05]);
  assert.deepEqual(paid,[5.091,.581,1.226,.195,18.689,27.612]);
});

test('raising to 24.1 at 50bb still leaves chips and cannot be substituted with the full shove',()=>{
  const [flop,groups,rivers,,raises,shoves]=values('depth');
  assert.deepEqual(flop,[100,45,100,99.3]);
  assert.deepEqual(groups,[55.3,33,0,16.16]);
  assert.deepEqual(rivers,[39,41,8,3,2,0]);
  assert.deepEqual(raises,[-.001,.008,-.018]);
  assert.deepEqual(shoves,[.004,-.165,-.016,-.27,-.155,-1.644]);
});

test('A7 switches frequency across two depths while 87 has nearly the same deep equity and a much worse call',()=>{
  const [calls,groups,,rivers,ev]=values('blind');
  assert.deepEqual(calls,[3,90.4,72.6,65.3,30.4,0]);
  assert.deepEqual(groups,[13.75,5.73,6.29,18.1]);
  assert.deepEqual(rivers,[5,2,5,2,3,0]);
  assert.deepEqual(ev,[.018,.016,.002,.022,-.018,-.325]);
});
