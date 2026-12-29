import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {bubbleHuntTopics} from './study/content/pko/bubble-hunt-topics.js';

const lessons=bubbleHuntTopics.flatMap(g=>g.list);
function read(slug,first,...more){
  const id='bubble-hunt-'+slug;
  const lesson=lessons.find(l=>l.id===id);
  assert.ok(lesson,id);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const key of more)assert.ok(nodeIds.includes(key),key);
  nodeIds.forEach((key,i)=>{
    const n=nodes[key];
    assert.ok(n.hands[examples[i]]?.reach>0,[key,examples[i]].join(' '));
    const detail=n.hands[examples[i]];
    for(const field of ['ev','freq']){
      assert.equal(detail[field].length,n.actions.length);
      assert.ok(detail[field].every(Number.isFinite));
    }
    assert.notEqual(n.stage,'FT');
    assert.equal(n.street,'preflop');
  });
  return (j,values,colors=null)=>{
    const {chart}=lesson.sections[j];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

const wide=['k10204','k11996','k11969'],near=['k10088','k11964','k11943'];
const at=(ids,...seats)=>ids.flatMap(id=>seats.map(s=>id+'-'+s));
test('44 changes its dominant play against LJ and HJ on less than .003 while 55 reverses against LJ in the regular event',()=>{
  const readout=read('fours',...at(['k10204','t9524','s17636'],'BB-LJ','BB-HJ'),'k10204-LJ','k10204-HJ');
  readout(0,[26.45,27.66],'raise');
  readout(1,[0,100,100,99.84,0,100,.46,67],'raise');
  readout(2,[4.56,72.06,9.79,95.72,100,46.98,99.97,96.19,95.2,100],'jam');
  readout(3,[-.00381,.0003,-.00048,.05462,.1307,-.00134,.0011,.00224,.06548,.13584],'jam');
  readout(4,[99.54,99.69,100,0,9.79,95.72],'jam');
  readout(5,[.01893,-.02511,.06454,.02398,-.00048,.05462,.00224,.06548],'jam');
});

test('A2s jams into the cutoff even though A5s has more direct equity and blocks three extra 55 opens',()=>{
  const show=read('deuce',...at(wide,'BB-CO'),...at(wide,'CO'));
  show(0,[40.97,45.87,51.21],'raise');
  show(1,[99.97,99.99,81.21,97.28,20.62,99.94,0,0,0],'raise');
  show(2,[99.93,26.26,66.56,99.96,69.61,0,99.76,.06,0],'jam');
  show(3,[0,.46,4.51,0,.86,6,0,0,6],'raise');
  show(4,[51.43,52.31,53.38,52.78,53.9,54.89]);
  show(5,[.00595,-.00151,.00077,.0025,.00001,-.00739,.00262,-.00839,-.01025],'jam');
});
test('With 152 left A5s wins more than A2s by shoving, but earns even more by flatting the same CO open',()=>{
  const lesson=lessons.find(l=>l.id==='bubble-hunt-deuce');
  const [open,...later]=at(wide,'CO').map(id=>nodes[id]);
  assert.deepEqual(open.stacks.slice(-4),[40,20,10,15]);
  for(const n of later)assert.deepEqual(n.stacks,open.stacks);
  assert.deepEqual([open,...later].map(n=>n.bounties.at(-1)),[2.751,2.483,2.38]);
  const caption=lesson.sections[0].chart.insight;
  assert.match(caption,/CO 40bb/);
  assert.match(caption,/BB 15bb/);
  const {chart}=lesson.sections[6];
  assert.deepEqual(chart.rows,[
    ['A2s 平跟',.3025],['A2s 全下',.30512],['A5s 平跟',.35354],['A5s 全下',.34329],
  ]);
  assert.deepEqual(chart.colors,['call','jam','call','jam']);
  assert.equal(chart.unit,' GTOW EV');
});
test('CO 20 only risks 15 against BB, heads-up equity ranks 55 over KTs but the 152-player solution folds 55',()=>{
  const show=read('twenty',...at(wide,'BB-CO-jam'),...at(wide,'CO'),'s17636-BB-CO-jam','t9524-BB-CO-jam');
  show(0,[2.53,4.92,8.03],'jam');
  show(1,[17.35,15.62,14.31],'call');
  show(2,[100,100,100,100,100,88.24,100,100,40.63,100,0,0,99.98,0,100],'call');
  show(3,[59.96,54.97,53.83,58.85,57.16,54.17]);
  show(4,[1.44454,.21432,.21602,.39453,.21391,-.00978,-.04688,.17101,-.28724],'call');
  show(5,[100,100,100,100,.12,3.32,100,100,100],'call');
});
test('only opening ranges with all 169 published frequencies and EVs feed showdown comparisons',()=>{
  for(const id of [...at(wide.slice(1),'CO','BTN','SB'),...at(['s17657','p25','t10246','k10088'],'CO')]){
    const details=Object.values(nodes[id].hands);
    assert.equal(details.length,169,id);
    assert.ok(details.every(h=>h.freq.every(Number.isFinite)&&h.ev.every(Number.isFinite)));
  }
});

test('JTs leaves the 15bb shove at 152, A9s enters, even though both show a gain in direct equity',()=>{
  const a=read('jacks',...at(wide,'BB-BTN'),...at(wide,'BTN','BTN-BB3-jam'));
  a(0,[29.72,35.22,42.73],'raise');
  a(1,[.14,98.64,99.8,.01,100,99.98,93.73,.01,.01],'jam');
  a(2,[57.38,49.66,45.58,59.05,51.73,48.42]);
  a(3,[12,5.5092,4,3.3432,12,8.2956,4,4]);
  a(4,[100,0,100,100,100,0,100,100],'call');
  a(5,[-.00503,.00579,.01348,-.01206,.01214,.01388,.00709,-.01879,-.02077],'jam');
});
test('BTN folds K8o facing a smaller 4.5 at 160 but jams facing 5 at 152, the latter just below calling in EV',()=>{
  const a=read('king-eight',...at(wide,'BTN-BB3'),...at(wide,'BB-BTN','BTN'),'k11969-BTN-BB3-jam');
  a(0,[5.86,3.94,5.17],'raise');
  a(1,[100,99.98,37.76,35.94,100,33.03,43.54,10.22,100,100,.03,5.82],'raise');
  a(2,[12,12,1.5984,12,12,12,3.1224,12,12]);
  a(3,[100,100,100,99.7,99.92,100,0,.64,92.94],'fold');
  a(4,[14.2,60.19,.97],'jam');
  a(5,[-.00524,-.00017,-.02957],'jam');
  a(6,[.01806,.06965,.22935,-.81764,-.67612,-.21959],'call');
});
test('more KJo opens do not create KJo calls, while KJs catches the same shove only in the PKO and chip cases',()=>{
  const a=read('king-jack',...at(wide,'BTN-BB3-jam'),...at(wide,'BTN','BB-BTN'),'t11601-BTN-BB3-jam','s17636-BTN-BB3-jam','t11601-BB-BTN');
  a(0,[35.58,30.89,26.35],'call');
  a(1,[2.7852,4,4,5.5092,4,3.3432,8.2956,4,4]);
  a(2,[.0003,4,4,0,4,3.3432,0,4,4],'call');
  a(3,[-.10938,.28065,.29933,-.20005,.16645,.16151,-.21959,.14212,.15542],'call');
  a(4,[100,100,0,0,100,100],'call');
  a(5,[0,0,89.22,93.73,89.41,61.08],'jam');
});

test('T9s and 55 both shove over the small open at 160 but only 55 pays off a 10bb shove',()=>{
  const a=read('ten-nine',...at(wide,'BB-SB'),...at(wide,'SB','BB-SB-jam'));
  a(0,[10.57,16.85,11.98],'raise');
  a(1,[0,100,0,0,85.16,0,98.2,.14,0],'jam');
  a(2,[.07,.04,28.89,.01,100,99.09,.1,0,100,88.77,49.85,.01],'jam');
  a(3,[-.03875,-.0308,-.00137,-.12615,.01879,.004,-.00196,-.02147,.01512,.00216,-.00095,-.04916],'jam');
  a(4,[49.97,42.85,44.87,46.85,39.14,40.66,55.63,44.66,42.21,54.89,43.4,39.95]);
  a(5,[.8633,.10471,-.11577,.58596,-.14084,-.38264,.42045,-.23885,-.52912],'call');
});
test('a rare limp can contain both AKs and 54s, 88 checks only after the weighted limping range changes',()=>{
  const a=read('eights',...at(wide,'BB-limp'),...at(wide,'SB'));
  a(0,[5.52,.24,.6],'call');
  a(1,[53.56,12.63,0,0,.69,.41,0,.64,.06,4.51,6.56,4.57],'call');
  a(2,[0,100,0,80.46,99.06,0,74.01,2.96,0],'raise');
  a(3,[100,0,99.51,19.51,.02,45.39,1.26,.11,9.79],'jam');
  a(4,[60.22,57.29,50.51,57.42,56.62,47.78]);
  a(5,[.01265,.02655,-.02856,.01005,.02801,-.05443,.0051,-.00962,-.02974],'raise');
  a(6,[.02972,-.11338,.01824,.00811,-.0368,-.00107,-.01115,-.05443,-.01148],'jam');
});

test('same 34 vs 24 stacks, K6s has almost identical equity but moves from shoving to calling in PKO',()=>{
  const a=read('king-six','k10088-BB-CO',...at(['s17657','p25','t10246','k10088'],'CO','BB-CO'));
  a(0,[35.19,28.24,26.79,25.17],'raise');
  a(1,[9.53,4.85,7.45,3.85],'jam');
  a(2,[.95,0,100,0,16.11,87.91,99.51,97.49,0,0,61.6,10.46],'jam');
  a(3,[44.11,51.01,58.68,42.13,48.57,57.38,41.25,47.85,57.11,41.3,47.47,56.25]);
  a(4,[-.03394,-.00099,.00391,.00733,.00408,-.04736,-.03146,.00005,-.0004],'jam');
  a(5,[-.03534,-.08224,-.07818,-.02208,-.02377,-.00655],'raise');
});
test('BTN rotates from KTs to KJs shoves over an eight-blind raise, AJs keeps its call',()=>{
  const a=read('jack-shove',...at(near,'BTN-BB3'),...at(near,'BB-BTN','BTN'));
  a(0,[16,15.03,14.82],'raise');
  a(1,[58.84,86.86,55.57,9.54,44.94,24.25,1.26,27.18,18.95],'raise');
  a(2,[97.03,.13,62.6,26.37,42.3,90.8,83.13,.01,43.19,99.71,66.04,0],'jam');
  a(3,[.00571,-.00617,.02032,-.0003,.00162,.00097,.01218,-.02755,.00059,.00524,.00051,-.04118],'jam');
  a(4,[-.00006,-.00925,.02075,-.00236,-.07322,-.02216,.00893,-.02412,-.15645,-.07449,-.03198,-.03465],'raise');
  a(5,[43.3,99.87,83.09,9.2,89.23,.29],'call');
});
test('a BTN with 99 blocks five of six 99 combinations in a rare 32bb jam, AQo is a mixed call with negative EV',()=>{
  const a=read('nines','k11943-BTN-BB3-jam',...at(near,'BB-BTN'),'k11943-BTN-BB3','k11943-BTN');
  a(0,[.0042,.0059,.8446],'jam');
  a(1,[4.0938,3.1878,.572],'jam');
  a(2,[.00343,.02189,-.00158],'jam');
  a(3,[26.07,94.02,100,6.22,100,65.5],'call');
  a(4,[-.07296,.02846,3.41805,-.26797,.42674,-.08258],'call');
  a(5,[.2972,.25909,.52539,-.26797,-.38081,.42674],'call');
});

const both=at(['k10088','t10246'],'BB-SB','SB');
test('SB opens 5 with a different 88 range, the BB keeps folding sixty percent but switches AJo to a jam',()=>{
  const a=read('ace-jack',...both);
  a(0,[14.05,31.91],'raise');
  a(1,[26.65,0,7.98,0,2.26,99.98,62.68,56.03,100,81.7],'raise');
  a(2,[60.26,60.15],'fold');
  a(3,[.49,0,39.06,.09,0,100,97.62,1.45,0,100],'jam');
  a(4,[-.06192,-.07759,.00054,-.10342,-.03456,.18052,.00266,-.0023,.07991,.04638],'jam');
  a(5,[-.16213,-.50697,-.1319,-.19476,-.05432,.15153,-.1097,-.08726,.12207,.02338],'raise');
});
test('Q9o blocks no opened 99 in the regular solution and 1.755 in PKO, but its 10bb raise barely clears folding',()=>{
  const a=read('queen-nine',...both);
  a(0,[.01,67.56,20.05,53.27,7.96,1.11],'raise');
  a(1,[1.5189,0,.4215,2.6613,1.755,1.4349],'raise');
  a(2,[2.5362,.4659,.2394,2.7387,2.0334,1.6809],'raise');
  a(3,[0,0,.02,35.97,0,0],'call');
  a(4,[-.01926,-.0771,-.004,.00057,-.14698,-.05803],'call');
  a(5,[-.03364,-.00032,-.00196,.00103,-.0006,-.00209],'raise');
});
test('A9o over the limp prefers a small raise at 160, the 180 jam barely improves on four, while 66 gains nothing',()=>{
  const a=read('ace-nine',...at(near.slice(0,2),'BB-limp','SB'));
  a(0,[55.27,50.7],'call');
  a(1,[69.67,53.06,100,99.93,.02,44.66,69.64,2.69,25.41,21.26],'call');
  a(2,[38.73,4.11,51.02,97.47,80.52,49.36,99.98,48.05],'raise');
  a(3,[61.27,36.26,0,0,0,0,0,0],'jam');
  a(4,[.0153,-.00003,.00009,.00177,.00025,-.00039,.00536,-.00015],'raise');
  a(5,[.01548,-.00064,-.07398,-.05821,-.07298,-.11578,-.14564,-.18899],'jam');
});

test('same QJo and KJo blocking removes a 4bet jam at 10 but removes a fold against the full shove',()=>{
  const a=read('queen-nine',...both,'fu-10246-SB-R5-R10','fu-10246-SB-R5-R34','response-10246-push');
  a(6,[100,100,100,100,98.77],'jam');
  a(7,[100,0,100,99.98,0],'call');
});

test('a PKO player holding fives wins outright more often but the folded deck makes king-ten suited less likely to bust',()=>{
  const show=read('fives-out','k11969-BB-CO-jam','k11969-CO','response-11969-jam-BTN','response-11969-jam-SB',
    ...['UTG','UTG+1','LJ','HJ'].map(s=>'k11969-'+s));
  show(0,[100,.01,0,100,78.85,7.46],'jam');
  show(1,[0,.05,56.54,0,99.81,100],'call');
  show(2,[58.84,57.19,54.17],'call');
  show(3,[17.58,14.7,19.07,16.28],'jam');
  show(4,[-.69,-.18,-.21]);
  show(5,[-1.51,.78,.69]);
  show(6,[56.64,57.79,54.65],'call');
  show(7,[56.03,1.21,42.76,55.34,4.91,39.75],['call','raise','fold','call','raise','fold']);
  show(8,[45.46,42.76,41.84,39.75,40.24,44.25],'fold');
  show(9,[-.44446,-.04688,.08657,.17101,.2045,-.28724],'call');
});
