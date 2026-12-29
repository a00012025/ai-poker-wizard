import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import {lessonStudy} from './study/lesson-study.js';
import {replySizes} from './study/reply-sizes.js';
import {turnView} from './study/turn-study.js';
import {measureTurns} from './study/turn-reading.js';
import actions from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};

const ace='hj3-Ad6s2h',low='hj3-7d6c5c';
const aceCall=ace+'-X-vs-R1p5-C-9c',lowCall=low+'-X-vs-R3p8-C-9c';
const dry='f80-lj-sb-Ad6s2h',wet='f80-lj-sb-7d6c5c',co='f80-co-btn-7d6c5c';
const free=id=>id+'-X-X-9c';
const shove=co+'-9c-B';
const round=(x,d=2)=>+x.toFixed(d);

function lesson(key){
  const entry=articleById.get('seated-turn-'+key);
  assert.equal(entry?.kind,'advanced',key);
  assert.equal(entry.chapter.route,'turn');
  return entry.lesson;
}
function rows(key){
  return lesson(key).sections.map(s=>s.chart.rows.map(([,value])=>value));
}
function range(id,seat,hero){
  const cards=hero.match(/../g);
  return JSON.parse(deals[id].players[seat].rows).filter(([hand])=>cards.every(c=>!hand.includes(c)));
}
const mass=group=>group.reduce((s,[,w])=>s+w,0);
const share=(group,fn)=>round(100*mass(group.filter(([hand])=>fn(hand)))/mass(group));
const ranks=hand=>hand[0]+hand[2];

test('the reader and Markdown carry each turn comparison, live hole cards and any chosen bet',()=>{
  for(const [key,id,seat,hand,peer,price] of [
    ['eight-seven',free(ace),'HJ','8d7d',aceCall,free(ace)+'-vs-R7p55'],
    ['king-six',free(ace)+'-X-vs-R3p8','HJ','Kd6d',aceCall],
    ['button',lowCall+'-X','BTN','AdTc',free(low),lowCall+'-X-vs-R5p7'],
    ['ace-ten',lowCall+'-X-vs-R5p7','HJ','AdTd',free(low)],
    ['ace-jack',free(dry),'SB','AhJh',dry+'-9c',free(dry)+'-vs-R23'],
    ['straight',free(wet),'SB','9d8d',wet+'-9c',free(wet)+'-vs-R11p5'],
    ['ace-queen',co+'-9c','CO','AhQc',free(co),shove],
    ['queen-nine',shove,'BTN','Qd9d',free(co)],
  ]){
    const l=lesson(key);
    const {controls,turn}=lessonStudy(l);
    assert.equal(controls.nodeIds[0],id,key);
    assert.equal(controls.spectrum[0],id,key);
    assert.equal(controls.spectrum[5],hand,key);
    assert.ok(JSON.parse(actions[id].rows).some(([cards])=>cards===hand));
    if(price){
      const menu=replySizes(id,seat,hand,controls.spectrum[6]);
      assert.equal(menu.current.id,price);
      assert.equal(menu.current.reason,'');
    }
    const view=measureTurns(turnView(turn.path.split('/')));
    assert.equal(view.against,peer,key);
    assert.equal(view.rows.find(row=>row.rootId===peer)?.status,'ready');
    const text=studyText('/study/lesson/'+exampleId(l.id));
    const path=equityPath(...controls.spectrum);
    assert.ok(path&&text.includes('/study/'+path),key);
    assert.ok(text.includes('/study/'+turn.path+'.md'),key);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]&&text.includes(chart.insight));
      assert.ok(chart.rows.every(([label,value])=>label&&Number.isFinite(value)));
    }
  }
});

test('87s gets to both turns with diamonds but folds the only suit without a backdoor flush on the flop',()=>{
  const [flop,paths,opponents,rivers,reply]=rows('eight-seven');
  assert.deepEqual(flop,[0,36.8,47.9,48.3]);
  assert.deepEqual(paths,[.2,93.4,98.9,3.3]);
  const groups=[free(ace),aceCall].map(id=>range(id,'BTN','8d7d'));
  assert.deepEqual(opponents,[
    ...groups.map(group=>share(group,c=>['AA','KK','QQ'].includes(ranks(c)))),
    ...groups.map(group=>share(group,c=>ranks(c)==='AK')),
  ]);
  assert.deepEqual(rivers,[8,8,11,14]);
  assert.deepEqual(reply,[26.76,73.24,18.25]);
});

test('K6s discounts thin A6s and distinguishes a free showdown estimate from playing the river',()=>{
  const [calls,sets,blockers,rivers,values]=rows('king-six');
  assert.deepEqual(calls,[23.4,98.5,49.3,99.1]);
  const ids=[free(ace)+'-X-vs-R3p8',aceCall+'-X-vs-R4p5'];
  const groups=ids.map(id=>range(id,'BTN','Kd6d'));
  assert.deepEqual(sets,['AA','AK'].flatMap(key=>groups.map(group=>share(group,c=>ranks(c)===key))));
  const suits=['Kd6d','Kh6h','Kc6c'].map(c=>range(ids[0],'BTN',c));
  assert.deepEqual(blockers,suits.map(group=>share(group,c=>ranks(c)==='A6'&&c[1]===c[3])));
  assert.deepEqual(blockers,[3.84,.19,3.34]);
  assert.deepEqual(rivers,[0,2,38,41]);
  assert.deepEqual(values,[3.35,-.11,4.61,.66]);
});

test('BTN changes quarter-pot betting candidates after the flop call, including the check-jam price',()=>{
  const [bets,hands,behind,reply,ev]=rows('button');
  assert.deepEqual(bets,[1.5,93.4,81.7,1.4]);
  assert.deepEqual(hands,[53.4,33.8,64.4,52.8]);
  assert.deepEqual(behind,[45.57,12.3,11.33,17.37]);
  assert.deepEqual(reply,[25.23,47.83,26.95]);
  assert.deepEqual(ev,[round(100*(19.9-5.7)/62.5),30.08]);
});

test('HJ holding AT has a different river option with a club, even facing the same fraction of the pot',()=>{
  const [calls,overpairs,rivers,realized,suits]=rows('ace-ten');
  assert.deepEqual(calls,[97.9,0,100,99.6]);
  const ids=[free(low)+'-X-vs-R3p8',lowCall+'-X-vs-R5p7'];
  const group=ids.map(id=>range(id,'BTN','AdTd'));
  const over=c=>c[0]===c[2]&&'AKQJT'.includes(c[0]);
  assert.deepEqual(overpairs,[...group.map(g=>share(g,over)),...group.map(g=>share(g,c=>over(c)&&c.includes('c')))]);
  assert.deepEqual(rivers,[38,30,7,5]);
  assert.deepEqual(realized,[3.38,.28,2.71,-.8]);
  assert.deepEqual(suits,[24.67,31.78,43.45]);
});

test('AJ distinguishes the LJ who checked back from the player firing twice',()=>{
  const [pre,opponents,reply,value,raise]=rows('ace-jack');
  assert.deepEqual(pre,[85.1,13.8,5.1,65]);
  const groups=[free(dry),dry+'-9c'].map(id=>range(id,'LJ','AhJh'));
  const classes=keys=>groups.map(g=>share(g,c=>keys.includes(ranks(c))));
  assert.deepEqual(opponents,[...classes(['AK','AQ']),...classes(['QQ','KK'])]);
  assert.deepEqual(reply,[43.74,56.14,65.24]);
  assert.deepEqual(value,[3,41,42,0]);
  assert.deepEqual(raise,[89.2,10.3,100,60]);
});

test('98 sees the same three chop cards change to two against a club, and 13.8bb selects mainly overpairs',()=>{
  const [checks,draws,reply,hands,raises]=rows('straight');
  assert.deepEqual(checks,[1.2,96.4,5.5,96.5]);
  assert.deepEqual(draws,[42.5,34,22,0]);
  assert.deepEqual(reply,[16.7,73.91,7.21,2.18]);
  assert.deepEqual(hands,[43.25,61.32,7.63,.08]);
  assert.deepEqual(raises,[99.1,99.6,0]);
});

test('CO jam EV subtracts the fresh wager only in the called branch, using a different fold share per suit',()=>{
  const [paths,blocked,duels,parts,gain]=rows('ace-queen');
  assert.deepEqual(paths,[99.3,2.2,0,97.8]);
  assert.deepEqual(blocked,[7.35,3.32,27.81,35.49]);
  assert.deepEqual(duels,[3.5,12.5,10,10]);
  const pot=2*21+2.5+2*11.1;
  const due=80-21-11.1;
  const estimates=[[.27810,.24967],[.35490,.27518]];
  assert.deepEqual(parts,estimates.flatMap(([fold,eq])=>[round(fold*pot),round((1-fold)*((pot+2*due)*eq-due))]));
  assert.deepEqual(gain,[-.525,.016,-.06,-6.002]);
});

test('Q9 pays a final price only against the shove. A small shift of the unpaired share can flip the call',()=>{
  const [prices,mix,rivers,margin,boundary]=rows('queen-nine');
  assert.deepEqual(prices,[round(100*22.25/89),round(100*47.9/162.5)]);
  assert.deepEqual(mix,[42.93,28.14,45.7,67.62]);
  assert.deepEqual(rivers,[7,5.5,31.5,30.5]);
  const btn=JSON.parse(deals[shove].players.BTN.rows);
  const gain=c=>round(btn.find(([combo])=>combo===c)[2]*162.5-47.9,3);
  assert.deepEqual(margin,['Qd9d','Qh9h','Kh9h','Jd9d'].map(gain));
  const [scatter,made,actual,required]=boundary;
  assert.deepEqual([scatter,made,actual,required],[68.96,13.84,28.14,28.37]);
  assert.ok(actual<required&&actual+.25>required);
});

test('opponent replays switch to the hands that explain the response, including the 4bet aggressor in the Q9 article',()=>{
  for(const [key,id,hand] of [
    ['eight-seven',free(ace)+'-vs-R7p55','Q8s'],
    ['button',lowCall+'-X-vs-R5p7','AJo'],
    ['ace-ten',free(low)+'-X','KQo'],
    ['ace-jack',free(dry)+'-vs-R23','KK'],
    ['ace-queen',shove,'KK'],
    ['queen-nine',co+'-9c','AQo'],
  ]){
    const {controls}=lessonStudy(lesson(key));
    assert.equal(controls.examples[controls.nodeIds.indexOf(id)],hand,key);
  }
});
