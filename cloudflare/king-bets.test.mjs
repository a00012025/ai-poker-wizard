import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {equityPath} from './study/equity-lines.js';
import {riverStats} from './study/river-display.js';
import {showdownRates} from './study/runout.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import choices from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const bet='srp80-utg-btn-Ks7d2h-vs-R2p35-C-';
const raised='srp80-co-bb-Ks7d2h-X-vs-R2-vs-R7p55-C-';
const smaller=raised.replace('80','50');
const lines=[
  ['core-turn-king-second',bet+'Ac',bet+'9c','KcQd','turn_bc',bet+'Ac-vs-R3p9'],
  ['core-turn-king-draw',raised+'9c',raised+'Ac','8s6s','turn_xrc'],
  ['king-second-aces',bet+'Ac',bet+'9c','AsAh'],
  ['king-second-seven',bet+'9c-vs-R3p9',bet+'Ac','7s6s'],
  ['king-second-button',bet+'9c-X',bet+'Ac-X','As3s'],
  ['king-raised-deuce',raised+'Ac',raised+'9c','7c2c'],
  ['king-raised-pair',raised+'Ac-X',raised+'9c-X','3h3d'],
  ['king-raised-price',smaller+'9c-X',smaller+'Ac-X','KcJc',undefined,smaller+'9c-X-vs-R7'],
];
function article(slug){
  const entry=articleById.get(slug);
  assert.ok(entry,slug);
  return entry.lesson;
}
const values=(slug,i)=>article(slug).sections[i].chart.rows.map(([,v])=>v);
const lab=slug=>readerData(article(slug)).rivers[0];

test('UTG folds actual 44 through 66 to the ace turn overbet. Moving a fifth of a combo to a checkdown flips 33',()=>{
  const id=bet+'Ac-X-vs-R14p75',slug='king-second-button';
  assert.ok(article(slug).nodeIds.includes(id));
  const parent=nodes[id].parent,rows=JSON.parse(choices[parent].rows);
  const amount=choices[parent].actions.indexOf('R14.75');
  assert.equal(nodes[id].pot,26.55);
  assert.deepEqual(['3h3d','6h6d'].map(h=>rows.find(([c])=>c===h)[3+amount]),[82100,0]);
  assert.deepEqual(values(slug,4),[4.457,10.418,3.789,2.718]);
  assert.deepEqual(values(slug,5),[.0725,.0221,-.0283,-.1794]);
});

for(const [slug,id,peer,combo,topic,price] of lines){
  test(slug+' links the original decision, same player on the other card, and legal rivers',()=>{
    const l=article(slug),entry=articleById.get(slug);
    if(topic)assert.equal(entry.unit.topic,topic);
    else assert.equal(entry.chapter.route,'turn');
    const {lesson:{nodeIds,spectrum},rivers}=readerData(l);
    assert.deepEqual([nodeIds[0],spectrum[0],spectrum[5],l.replyStudy?.id],[id,id,combo,price]);
    assert.ok(JSON.parse(choices[id].rows).some(([key])=>key===combo));
    const path=lessonStudy(l).turn?.path;
    assert.equal(l.turnAgainst,peer);
    assert.ok(path?.includes('/card/'),slug+' turn comparison');
    const text=studyText('/study/lesson/'+exampleId(slug)),html=readingPage(l);
    assert.ok(text.includes('/study/'+equityPath(...spectrum))&&text.includes('/study/'+path+'.md'));
    for(const node of nodeIds){
      assert.equal(nodes[node].board.slice(0,6),'Ks7d2h');
      assert.equal(nodes[node].mode,'ChipEV');
      assert.ok(nodes[node].hands[l.focusByNode?.[node]??l.focus]?.reach>0,node);
    }
    assert.equal((html.match(/data-river-card=/g)??[]).length,44);
    const [game]=rivers;
    assert.equal(game.board,nodes[id].board);
    for(const [i,seat] of game.seats.entries()){
      const range=JSON.parse(deals[id].players[seat].rows);
      for(const c of game.hands[i])assert.ok(range.some(([k,w])=>k===c&&w>0),seat+' '+c);
    }
    for(const {chart} of l.sections)if(chart){
      assert.ok(chart.insight&&text.includes(chart.insight),chart.label);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)),chart.label);
    }
  });
}

test('separate 6.5bb KQo barrels by depth from the actual 3.9bb responses at 80bb',()=>{
  const slug='core-turn-king-second';
  assert.deepEqual(values(slug,1),[40.2,.6,47.8,.9]);
  assert.deepEqual(values(slug,3),[85.46,57.4,89.47,96.15]);
});

test('two backdoor draws reverse after the rare 7.55bb check-raise, not all tens are clean',()=>{
  const slug='core-turn-king-draw';
  assert.deepEqual(values(slug,1),[5,99.6,100,0]);
  const [top,draw]=lab(slug).games[0];
  assert.deepEqual(top.filter(([k])=>k[0]==='T').map(([,v])=>v),[1,1,1,1]);
  assert.deepEqual(draw.filter(([k])=>k[0]==='T').map(([,v])=>v),[-1,-1,-1,-1]);
});

test('aces and sevens remove different amounts of Ax after BTN flat calls',()=>{
  assert.deepEqual(values('king-second-aces',1),[9.88,30.35]);
});

test('a seven or its kicker offers three extra winners against a king',()=>{
  assert.deepEqual(lab('king-second-seven').games.map(group=>riverStats(group[0])[0]),[5,5,2]);
  assert.deepEqual(values('king-second-seven',2),[33.4,5.3,32.4,37.9]);
});

test('A3 and JT lose different amounts by turning down a free river after UTG checks',()=>{
  assert.deepEqual(lab('king-second-button').games.map(group=>group.map(rows=>riverStats(rows)[0])),[[3,3,3],[7,12,11]]);
  assert.deepEqual(values('king-second-button',0),[.3,98.9,47.1,99.1]);
});

test('bottom two pair leaves more Ax but gets counterfeited more often than aces and twos',()=>{
  const slug='king-raised-deuce';
  assert.deepEqual(values(slug,1),[39.65,26.72]);
  assert.deepEqual(lab(slug).games.map(group=>riverStats(group[0]).slice(0,3)),[[36,0,8],[35,3,6]]);
});

test('sixes remove the missed 86s, 96s and 65s in the BB checking range',()=>{
  assert.deepEqual(values('king-raised-pair',2),[.634,.226]);
});

test('free showdown and folding to every raise reverse the 7bb comparison on the two cards',()=>{
  const slug='king-raised-price';
  assert.deepEqual(values(slug,4),[17.62,17.83,14.79,13.98]);
  assert.deepEqual(values(slug,5),[-.04,-.114,-.067,-.21]);
});

test('KJ versus a turn call counts sub-0.005 check-raises and excludes both clubs in hand',()=>{
  const compare=['9c','Ac'].map(card=>{
    const id=smaller+card+'-X-vs-R7';
    const {rows,actions}=choices[id];
    const full=JSON.parse(rows).map(([c,w,,...v])=>[c,w,...v.slice(0,actions.length).map(f=>f/1e5)]);
    assert.ok(thin[id].rows.length>full.length);
    const legal=full.concat(thin[id].rows).filter(([c])=>!c.includes('Kc')&&!c.includes('Jc'));
    const rates=showdownRates(nodes[id].board,'KcJc',legal.map(([c])=>c));
    let calls=0,equity=0;
    for(const [i,[,reach,...freq]] of legal.entries()){
      const weight=reach*freq[actions.indexOf('C')];
      calls+=weight;
      equity+=rates[i]*weight;
    }
    return +(100*equity/calls).toFixed(2);
  });
  assert.deepEqual(values('king-raised-price',1),compare);
});
