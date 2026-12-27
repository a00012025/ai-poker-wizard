import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {openingID} from './study/opening-book.js';
import {handClass} from './study/hand-classes.js';
import {singleLevelTopics} from './study/content/preflop/single-level-topics.js';

const all=singleLevelTopics.flatMap(g=>g.list);
function figures(slug,first,hole){
  const l=all.find(l=>l.id==='single-level-'+slug);
  assert.ok(l,slug);
  const c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],first);
  assert.equal(c.holding,hole);
  assert.equal(c.examples[0],handClass(hole));
  for(const [k,id] of c.nodeIds.entries()){
    const n=nodes[id];
    assert.equal(n.gametype,'MTTGeneral_8m',id);
    assert.equal(n.unit,'bb',id);
    assert.ok(n.hands[c.examples[k]]?.reach>0,id+' '+c.examples[k]);
  }
  if(l.openingStudy){
    const {book,seat,depth,hand}=l.openingStudy;
    assert.equal(book,'single');
    assert.equal(openingID(book,depth,seat),first);
    assert.equal(hand,c.examples[0]);
  }
  return (index,expected,colors)=>{
    const g=l.sections[index].chart;
    assert.deepEqual(g.rows.map(r=>r[1]),expected,g.label);
    if(colors)assert.deepEqual(g.colors,colors,g.label);
  };
}

test('13bb ATs and A9s reverse their preferred action between the first two seats',()=>{
  const check=figures('nine','f7840-UTG+1','As9s');
  check(0,[4.65,6.73,68.15,0,.01,100],'jam');
  check(1,[.00006,-.04249,-.01438,.02532]);
  check(2,[2.73,0,0,4,7.76,12,4,4],'jam');
  check(3,[.01644,.12403,.00036,.0216,-.05233,-.04176]);
  check(4,[.01456,.02532,-.05994,-.20883,-.32193]);
  check(5,[.04195,-.002,-.16411,.00006,.00013,-.22002]);
});
test('10 to 20bb: the SB can open to 2, 2.5 or 3 at different depths, while pairs stop jamming at different points',()=>{
  const check=figures('sixes','f7840-SB','6s6d');
  check(0,[48.92,43.35,33.44,18.28,13.15,10.74],'jam');
  check(1,[99.85,66.49,29.57,0,0,0],'jam');
  check(2,[.01973,-.00139,-.06032,-.00027,-.06109,-.13885]);
  check(3,[3.87,4.61,7.24,9.13]);
  check(4,[48.1,100,0,100,0,81.14,0,0],'jam');
  check(5,[-.16869,-.03221,-.30412,-.12145]);
});
test('BTN jams 22 to 44 but BB needs 33 and calls A5o more often than A6o',()=>{
  const check=figures('button','ft-7927-BTN','2c2h');
  check(0,[.40285,.59726,.07339,.44236,-.12901,.21771,-.14506,.13362]);
  check(1,[.27868,.15681,.04992,-.04599]);
  check(2,[-.95167,2.21034,5.55307,6.86225]);
  check(3,[1,6,6,6,1,6]);
  check(4,[43.49,51.11,45.8,45.93]);
  check(5,[10.65,85.81,70.48,0,0],'jam');
  check(6,[-.65071,.06042,.00699,1.25905,3.9369]);
});

test('20–45bb UTG: 44 changes much less in value than 55, and BB does not jam more when given 66',()=>{
  const check=figures('fives','ft-7927-UTG','5d5h');
  check(0,[17.19,17.72,18.49,18.56,18.07,17.63,17.25],'raise');
  check(1,[0,34.29,0,74.92,6.97,100,32.44,100,18.13,100,27.16,100,41.51,100],'raise');
  check(2,[-.15777,-.08005,-.00015,-.08684,-.00092,.06645,-.05569,-.00022,.07581]);
  check(3,[.71,0,5.62,1.52,1.17,2.72,0,2.67],'raise');
  check(4,[.09759,.05952,.07451,.18087,.00017,.17795]);
  check(5,[-.05181,-.00441,.00029,-.16741]);
});

test('22–38bb HJ adds 33 before LJ, but 22, K4s and A7o need separate decisions',()=>{
  const check=figures('threes','f8044-HJ','3c3s');
  check(0,[0,0,0,0,0,16.24,0,49.64,.04,100,24.97,100],'raise');
  check(1,[-.10274,-.08648,-.0136,-.00022,-.00035,.03482]);
  check(2,[-.14645,-.05998,.00684,-.06775,-.00022,.10056,-.00803,.03482,.13779]);
  check(3,[-.04067,.00054,-.03506,.00051,-.03084,.01404,-.0208,.01924]);
  check(4,[-.04032,.02584,-.00043,.06931,.0093,.09078]);
  check(5,[40.48,30.59,1.07,0],'raise');
});
test('A9o leaves UTG+1 before LJ, while each HJ opens it, including the 2.1bb size',()=>{
  const check=figures('offsuit-nine','ft-8032-LJ','Ad9c');
  check(0,[61.66,100,8.27,100,0,98.06,0,77.94,0,59.82,0,23.31],'raise');
  check(1,[.00004,.06179,-.00043,.02952,-.02319,.00057,-.04402,0,-.06353,.00001,-.08751,-.00014]);
  check(2,[-.04273,.00057,.16817,-.04678,0,.15009,-.05065,.00001,.13864,-.05963,-.00014,.12123]);
  check(3,[.31234,.40018,.55993,.27554,.40354,.54803]);
  check(4,[.03802,.11651,.31958,.00061,.07265,.26932,.00029,.0665,.2558]);
  check(5,[-.08751,-.00014,.0665,.02536,.12123,.2558]);
  assert.equal(nodes['ft-8000-HJ'].actions[1].code,'R2.1');
});
test('JTo overtakes QJo at both seats as stacks cross 100bb but not in meaningful EV',()=>{
  const check=figures('jack-ten','f7801-LJ','JsTh');
  check(0,[49.13,97.92,44.71,86.73,68.59,65.36,79.88,69.58],'raise');
  check(1,[1.08,5.35,3.61,2.2,5.05,2.82],'raise');
  check(2,[-.00003,.00027,.02797,.00018,.00012,.03981]);
  check(3,[-.19346,-.00003,-.0003,-.19413,.00018,-.00084]);
  check(4,[-.04389,.0002,-.00021,-.04273,.00015,.00009]);
  check(5,[-.00626,.03999,.04221,-.00041,.04799,.05125]);
});

test('30bb UTG+1 opens, later seats keep the 3bet share but replace AQo with ATo',()=>{
  const check=figures('queen','od-7979-UTG+1-LJ','AcQs');
  check(0,[4.1,7.33,6.13,7.32,9.57,7.19,13.44,7.06],['call','raise','call','raise','call','raise','call','raise']);
  check(1,[75.36,48.43,28.48,16.04],'raise');
  check(2,[.0009,-.00007,.00001,-.00102]);
  check(3,[9.04,5.81,3.42,1.92,9.23,9.79,6.31,3.93,0,2.19,7.71,8.24],'raise');
  check(4,[-.06962,-.01465,-.00046,.16988,-.00677,-.00002,.06458,.27185]);
  check(5,[-.10949,-.03862,-.00073,.00197,-.10654,-.06439,-.02298,.00376]);
});
test('BB keeps 99 against UTG at 50 and 60, but at 30 the LJ minraise still invites two sizes',()=>{
  const check=figures('nines','ap-7979-LJ-BB-R2','9s9d');
  check(0,[17.19,24.51,17.26,17.13],'raise');
  check(1,[99.2,51.98,0,0],'jam');
  check(2,[.52173,.53647,.15888,.16115,-.02773,-2.13382,-.06263,-2.56022]);
  check(3,[.15888,.39676,.07855,.00035,-.00625]);
  check(4,[.00196,-.00192,-.00215,-.00121]);
  check(5,[-.28719,-.01519,.00196,-.00215]);
});
test('The price alone cannot explain how BB plays 77 against the CO and button at 25, 35 and 40',()=>{
  const check=figures('sevens','ft-7798-CO-BB-R2','7c7h');
  check(0,[37.28,50.9],'raise');
  check(1,[3.41,100,99.8,100,52.52,31.99],'jam');
  check(2,[.04097,-.01098,.65171,.04781]);
  check(3,[.33413,.02289,.78689,.05599]);
  check(4,[.72302,1.05242,.04097,.65171,-.15007,.3812]);
  check(5,[-.0376,.02343,-.05079,-.01057]);
  check(6,[-.04528,.34374,-.19602,.32485]);
  check(7,[0,12,0,12,0,12,1.29,12],'raise');
});
test('CO can drop A6o while retaining both A5o and A7o and adding 96s',()=>{
  const check=figures('six','f8043-CO','As6d');
  check(0,[95.66,82.82,67.55,48.58,41.44,20.53,1.88],'raise');
  check(1,[.00168,.00042,-.00009,.00001,-.00024,-.00047,-.00138]);
  check(2,[.05086,.00168,.04641,.04745,.00001,.04701,.04176,-.00138,.03608]);
  check(3,[3.36,10,25.46,33.67,17.85,12.81,3.18],'raise');
  check(4,[0,20.7,84.1,99.99,99.98,100,99.97],'raise');
  check(5,[-.05073,-.01133,-.0029,.04313,-.00165,.04392]);
});
test('60bb BB overall raises more against BTN but uses fewer 76s combinations as raises',()=>{
  const check=figures('connectors','ft-8000-CO-BB-R2p1','7s6s');
  check(0,[11.29,11.07,15.15],'raise');
  check(1,[55.99,69.58,6.22,21.45,40.14,14.76,21.39,45.82,36.4],'raise');
  check(2,[.00066,.0038,-.01082,-.00168,-.00703,-.01375]);
  check(3,[1.85,9,0,9,3,3,3,3]);
  check(4,[.00102,.00128,.2705,.36051,.09781,.89186]);
  check(5,[.03381,.00208,.46794]);
});

test('BTN calling a CO shove uses 24.5 more for 62.5, not the initial 3bet weights as calls',()=>{
  const check=figures('ten-call','fu-7979-cold-BTN-RAI','AsTd');
  check(0,[62.95,16.65,1.43,6.27,50.11,1.49],'raise');
  check(1,[0,93.9,100,47.23,0,100],'call');
  check(2,[36.74,39.23,41.65,39.23,36.55,41.66]);
  check(3,[9,9,9,9,4.83,6.44,3,6,5.8,2.9,6,3],'jam');
  check(4,[2.09,2.78,2.64,3.52,2.27,3.02,3.93,2.94],'jam');
  check(5,[38.59,39.23,38.68,39.23,36.43,36.74,43.28,41.66]);
  check(6,[0,1.88,.17,.36,0,.09],'call');
});
test('Thirty deep BB pays 7.5 after the rare 15, but 22.5 after the button shove',()=>{
  const check=figures('fifteen','ap-7979-BTN-BB-R2-R7.5-R15','JcTc');
  check(0,[62.21,47.99,9.38,5.57,41.05],'raise');
  check(1,[.0072,.0016,.0006,.0006,.0004,.0004],'raise');
  check(2,[39.89,38.8,38.63,35.33,36.25,50.63]);
  check(3,[1.81689,.56407,2.4689,.92279,1.25451,-.98273,.56755,-.4747]);
  check(4,[.06927,.15405,-.62531,-1.43787]);
  check(5,[2.03025,1.3597,1.25644,-.77008,-.20574,8.63832]);
});
test('On the moving table the CO can play 24 total, leaving BTN eight even if called',()=>{
  const check=figures('twelve','fu-8011-cold-BTN-R12','TsTh');
  assert.deepEqual(nodes['fu-8011-cold-BTN-R12'].stacks.slice(4),[24,32,36,34]);
  check(0,[.36,.1944,.1704,.1614,.105,.0396],'raise');
  check(1,[50.47,100,72.29,.64,99.99,2.57,15.96],'jam');
  check(2,[.00377,.0587,.00642,-.24152,.0126,-.1592,-.03252]);
  check(3,[.18,.27,.0807,.1614,.1278,.0994,.0396,.0198],'raise');
  check(4,[1.12744,-1.06642,.9984,-1.23433,-.12757,-1.32585]);
  check(5,[9.05436,6.72315,2.18936,.45597,-.82652,-.83005,-1.12937]);
  check(6,[53.57,48.96,39.98,36.55,34.01,34,33.41]);
});
