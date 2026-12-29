import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stageOpeningTopics} from './study/content/icm/opening-stage-topics.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';

const lessons=stageOpeningTopics.flatMap(t=>t.list);
const prize=' GTOW EV',rp=' 個百分點';

function rows(slug,roots,hand){
  const l=lessons.find(a=>a.id==='opening-stage-'+slug);
  assert.ok(l,slug);
  assert.deepEqual(l.nodeIds.slice(0,roots.length),roots);
  assert.equal(handClass(l.holding),hand);
  assert.equal(l.focus,hand);
  for(const root of roots){
    const n=nodes[root];
    assert.equal(n.mode,'ICM');
    assert.match(n.line[0],/^(?:F(?:-F)*)?$/);
    assert.equal(n.hands[hand].reach>0,true);
  }
  return (index,color='raise',unit='%')=>{
    const c=l.sections[index].chart;
    assert.equal(c.unit,unit,c.label);
    assert.deepEqual(c.colors,color,c.label);
    assert.equal(new Set(c.rows.map(([k])=>k)).size,c.rows.length);
    return c.rows.map(([,v])=>v);
  };
}

test('Late UTG replaces suited jacks with low kings even as its equity against BB calls declines',()=>{
  const v=rows('king-seven',['t10142-UTG','t9883-UTG','t11871-UTG','t12351-UTG'],'K7s');
  assert.deepEqual(v(0),[17.59,17.56,16.71,16.35]);
  assert.deepEqual(v(1),[0,100,0,100,16.52,18.76,60.74,0]);
  assert.deepEqual(v(2,null,rp),[4.85,4.47,6.8,8.88]);
  assert.deepEqual(v(3,'call'),[92.62,90.68,27.01,0]);
  assert.deepEqual(v(4,null),[52.68,51.69,52.69,51.71,51.88,50.72,51.33,49.64]);
  assert.deepEqual(v(5,'raise',prize),[.00008,.00099,.0082,-.00445,-.0001]);
});

test('UTG+1 chips at risk stay the same when 55 opens ten times less, while 44 is still well outside',()=>{
  const v=rows('five-low',['t10142-UTG+1','t9883-UTG+1','t11871-UTG+1','t12351-UTG+1'],'55');
  assert.deepEqual(v(0),[94.91,91.35,59.44,8.68]);
  assert.deepEqual(v(1,'raise',prize),[.00004,.00022,-.00001,-.00005]);
  assert.deepEqual(v(2,'fold'),[39.8,39.83,46.07,50.67]);
  assert.deepEqual(v(3,null),[56.55,56.56,56.18,55.57]);
  assert.deepEqual(v(4),[100,100,100,92.9]);
  assert.deepEqual(v(5,'raise',prize),[-.0438,-.01364,-.00005,.00011,.00889]);
});

test('A5o survives a skipped kicker while the big blind changes a weaker offsuit ace from jam to raise',()=>{
  const v=rows('ace-gap',['t10142-HJ','t9883-HJ','t11871-HJ','t12351-HJ'],'A5o');
  assert.deepEqual(v(0),[64.89,63.05,79.29,99.62]);
  assert.deepEqual(v(1),[0,41.25,0,39.57,0,49.04,0,77.13]);
  assert.deepEqual(v(2,'call'),[74.64,79.72,73.69,99.95]);
  assert.deepEqual(v(3,'jam'),[61.08,65.14,5.5,2.56]);
  assert.deepEqual(v(4,null),[55.8,47.1,55.81,47.12,54.7,46.32,53.83,45.39]);
  assert.deepEqual(v(5,'raise',prize),[.0002,-.00252,-.00001,-.00158,.00472]);
});

test('Button still opens both neighbouring connectors as 75s vanishes at the final two tables',()=>{
  const v=rows('suited-seven',['t10142-BTN','t9883-BTN','t11871-BTN','t12351-BTN'],'75s');
  assert.deepEqual(v(0),[46.6,46.36,44.89,43.43]);
  assert.deepEqual(v(1,'raise',prize),[.00842,.00879,.00344,-.0042]);
  assert.deepEqual(v(2,'fold'),[19.11,19.2,22.67,28.87]);
  assert.deepEqual(v(3,'call'),[100,100,99.27,50.13]);
  assert.deepEqual(v(4,null),[42.83,42.85,42.32,41.66]);
  assert.deepEqual(v(5,'raise',prize),[.00204,-.0042,.01014,-.00226,.0105]);
});

test('Six late middle seats retain the gaps between 98s and T8s, including the out-of-range comparison',()=>{
  const v=rows('eight-kicker',['t9645-UTG+1','t9645-LJ','t12079-UTG+1','t12079-LJ','t12335-UTG+1','t12335-LJ'],'98s');
  assert.deepEqual(v(0),[29.56,100,0,35.92,0,7.37]);
  assert.deepEqual(v(1,null,rp),[4.21,4.38,6.54,6.79,7.64,8.04]);
  assert.deepEqual(v(2),[61.79,100,12.59,74.05,0,21.45]);
  assert.deepEqual(v(3,'call'),[100,100,99.98,99.99,82.32,94.58]);
  assert.deepEqual(v(4,null),[48.41,49.45,47.84,49.09,47.24,48.42]);
  assert.deepEqual(v(5,'raise',prize),[-.00931,-.0035,-.00483,-.00157,-.00024,-.00004,-.00248,.00002]);
});

test('Two larger blinds: BTN loses A2o while the BB still reraises that same offsuit deuce',()=>{
  const v=rows('two-blinds',['t9645-BTN','t12079-BTN','t12335-BTN'],'A2o');
  assert.deepEqual(v(0),[69.82,44.09,.05]);
  assert.deepEqual(v(1,null,rp),[4.71,4.7,7.32,7.29,8.84,8.78]);
  assert.deepEqual(v(2,'jam'),[74.71,56.19,13.59]);
  assert.deepEqual(v(3),[25.25,43.81,86.41]);
  assert.deepEqual(v(4,null),[55.25,50.88,54.62,50.25,53.52,49.48]);
  assert.deepEqual(v(5,'raise',prize),[-.00144,-.00082,.00323,.01406,.02706,.07287]);
});

test('36bb small blind: a switch to limping occurs together with a raise size change and a 95s counterexample',()=>{
  const v=rows('seven-limp',['t10277-SB','t10067-SB','t10082-SB','t9645-SB','t12079-SB','t12335-SB'],'A7s');
  assert.deepEqual(v(0),[98.29,99.07,99.95,99.16,9.38,0]);
  assert.deepEqual(v(1,'call'),[87.82,98.91,99.96,99.03,100,100]);
  assert.deepEqual(v(2,'fold'),[29.41,32.15,32.35,32.73,43.02,46.12]);
  assert.deepEqual(v(3,'call'),[77.41,75.63,81.24,79.12,75.85,87.16]);
  assert.deepEqual(v(4,null,rp),[2.7,4.27,4.69,4.67,7.09,8.87]);
  assert.deepEqual(v(5,'raise',prize),[-.0039,-.00058,.00049,-.00137,.00482,-.00059]);
});

test('Early big stacks: A2s opens more while T9s still does better against the same fifteen-blind reshove',()=>{
  const v=rows('wheel-rebound',['t9704-UTG','t9704-UTG+1','t9997-UTG','t9997-UTG+1','t12046-UTG','t12046-UTG+1','t12265-UTG','t12265-UTG+1'],'A2s');
  assert.deepEqual(v(0),[0,32.91,0,.01,.03,100,59.56,100]);
  assert.deepEqual(v(1),[63.95,100,42.16,100,4.13,52.75,0,22.44]);
  assert.deepEqual(v(2,'call'),[99.99,100,100,100,94.58,96.42,0,50.27]);
  assert.deepEqual(v(3,'jam'),[9.04,9.63,8.79,9.36,8.9,9.3,8.58,8.83]);
  const eq=v(4,null);
  assert.deepEqual(eq,[34.7,39.65,34.71,39.55,35.31,39.41,36.02,39.41]);
  assert.ok(eq.every(p=>p<100*13/31.5));
  assert.deepEqual(v(5,'raise',prize),[.0001,-.00202,-.01188,-.00329,.00144,.00007,-.00124,-.00004]);
});

test('A smaller HJ stack earns more from 44 than LJ despite a higher pairwise premium against BB',()=>{
  const v=rows('third-four',['t9704-LJ','t9704-HJ','t9997-LJ','t9997-HJ','t12046-LJ','t12046-HJ','t12265-LJ','t12265-HJ'],'44');
  assert.deepEqual(v(0),[10.3,100,0,99.8,0,52.06,0,33.56]);
  assert.deepEqual(v(1,null,rp),[1.78,2.49,1.95,2.39,2.79,3.3,3.58,4.09]);
  assert.deepEqual(v(2,'jam'),[77,100,96.68,100,89.42,100,99.97,95.78]);
  const eq=v(3,null);
  assert.deepEqual(eq,[41.53,44.79,41.34,44.15,42.24,44.05,43.04,43.74]);
  assert.ok(eq.every(p=>p>100*13/31.5));
  assert.deepEqual(v(4,'raise',prize),[-.00013,.00299,-.00414,.00048,-.01133,-.00002,-.01948,-.00001]);
  assert.deepEqual(v(5,'raise',prize),[-.04331,-.01948,.00163,-.03265,-.00001,.0359]);
});

test('Matched early positions: the same ace gains opens across the two fields as fives retreat',()=>{
  const v=rows('first-kicker',['t10261-UTG','t10261-UTG+1','t10200-UTG','t10200-UTG+1','t10277-UTG','t10277-UTG+1','t10067-UTG','t10067-UTG+1'],'A9o');
  assert.deepEqual(v(0),[13.98,72.06,17.53,92.37,44.13,84.74,64.39,96.92]);
  assert.deepEqual(v(1),[100,100,60.28,100,44.83,100,17.76,97.69]);
  assert.deepEqual(v(2,'call'),[96.04,82.32,89.56,82.9,93.56,91.84,98.94,94.74]);
  assert.deepEqual(v(3,null),[59.45,59.71,58.82,59.29,60.19,60.16,59.95,59.6]);
  assert.deepEqual(v(4,'raise',prize),[-.00001,-.00001,-.00008,.00014,0,.00001,.00006,.00007]);
  assert.deepEqual(v(5,'raise',prize),[-.0188,-.00008,.03412,-.01544,.00006,.0368]);
});

test('At 500 players the suited eight in LJ almost disappears even though HJ retains it',()=>{
  const v=rows('connector-order',['t10261-LJ','t10261-HJ','t10200-LJ','t10200-HJ','t10277-LJ','t10277-HJ','t10067-LJ','t10067-HJ'],'87s');
  assert.deepEqual(v(0),[51.81,100,.56,83.3,37.86,100,2.34,99.5]);
  assert.deepEqual(v(1),[72.2,90.27,34.93,38.62,15.74,74.96,11.16,38.7]);
  assert.deepEqual(v(2),[53.65,75.51,28.1,25.66,29.23,67.25,18.49,25.09]);
  assert.deepEqual(v(3,null),[41.59,43.81,41.9,43.98,41.61,43.83,41.8,43.8]);
  assert.deepEqual(v(4,'jam'),[.75,2.31,.89,2.36,1.79,.07,1.35,.02]);
  assert.deepEqual(v(5,'raise',prize),[-.00158,.00051,.00003,.00137]);
});

test('Cutoff against both effective depths: the jam changes price and loses ace combos',()=>{
  const v=rows('six-three',['t10261-CO','t10200-CO','t10277-CO','t10067-CO'],'65s');
  assert.deepEqual(v(0),[100,99.9,47.09,.74]);
  assert.deepEqual(v(1),[.14,38.13,25.34,27.05]);
  assert.deepEqual(v(2,'jam'),[4.89,4.24,4.99,4.32,7.88,7.37,6.96,6.54]);
  assert.deepEqual(v(3,null),[36.92,37.72,37.71,39.14,36.98,37.47,37.03,37.41]);
  assert.deepEqual(v(4,null),[42.45,56.9,42.4,56.32,42.4,57.53,42.5,57.13]);
  assert.deepEqual(v(5,'raise',prize),[.0018,.0065,-.00008,-.00006,-.00191,.00001,-.00499,-.00005]);
});

test('The response to A9o opens behind four different stacks is close to the threshold only in HJ',()=>{
  const v=rows('last-ace',['t10275-UTG','t10275-UTG+1','t10275-LJ','t10275-HJ','t10260-UTG','t10260-UTG+1','t10260-LJ','t10260-HJ'],'A9o');
  assert.deepEqual(v(0),[4.51,64.53,100,100,23.5,89.96,100,100]);
  assert.deepEqual(v(1),[0,0,49.24,100,0,0,54.15,100]);
  assert.deepEqual(v(2,'jam'),[8.15,9.06,11.02,13.03,8.28,9.24,10.74,13.01]);
  assert.deepEqual(v(3,'jam'),[7.58,8.56,10.42,12.11,7.72,8.74,10.14,12]);
  assert.deepEqual(v(4,null),[36.57,37.49,39.09,40.7,37.7,37.74,39.59,41.16]);
  assert.deepEqual(v(5,'raise',prize),[-.00001,.00017,.02388,.07645]);
});

test('CO has 40bb, pushes into three short stacks but BB can only call to fifteen',()=>{
  const v=rows('remainder',['t10275-CO','t10260-CO'],'77');
  assert.deepEqual(v(0,'jam'),[74.33,10.67]);
  assert.deepEqual(v(1,'jam'),[60.58,29.99,7.91,.01]);
  assert.deepEqual(v(2,'call'),[16.41,15.67,14.04,16.04,15.31,13.68]);
  assert.deepEqual(v(3,null),[50.57,38.23,41.07,49.89,37.91,40.92]);
  assert.deepEqual(v(4,null),[55.1,40.36,44.77,55.39,40.62,44.68]);
  assert.deepEqual(v(5,'jam',prize),[.00027,-.00008,-.00005,-.00026,-.00048,-.00166]);
});

test('SB 30bb: 55 exchanges all-ins with 33 as the call range loses KQo',()=>{
  const v=rows('pair-swap',['t10261-SB','t10200-SB'],'33');
  assert.deepEqual(v(0,'jam'),[46.75,44.11,0,.02,10.34,18.51]);
  assert.deepEqual(v(1,'call'),[52.07,27.73,53.57,96.21,54.46,42.12]);
  assert.deepEqual(v(2,'call'),[64.22,32.91]);
  assert.deepEqual(v(3,'call'),[14.59,14.55,14.55,13.79,13.53,13.53]);
  assert.deepEqual(v(4,null),[39.45,41.94,44.57,38.82,40.66,43.44]);
  assert.deepEqual(v(5,'jam',prize),[.00016,.0004,-.00876,-.01104,-.00072,-.00097]);
});

test('SB 10bb: offsuited jack and suited nine jam in opposite directions despite similar replies',()=>{
  const v=rows('ten-face',['t10275-SB','t10260-SB'],'J7o');
  assert.deepEqual(v(0,'jam'),[69.69,0,5.99,47.92]);
  assert.deepEqual(v(1,'call'),[26.8,100,67.53,52.08]);
  assert.deepEqual(v(2,'call'),[100,72.91]);
  assert.deepEqual(v(3,'call'),[43.68,43.52,42.91,42.65]);
  assert.deepEqual(v(4,null),[35.66,40.37,35.44,40.33]);
  assert.deepEqual(v(5,'jam',prize),[.00019,-.00477,-.00031,.00004]);
});

test('33 left in the 200-player bubble: QJo enters before KTo despite having the smaller high card',()=>{
  const v=rows('bubble-jack',['t3295-UTG','t3295-UTG+1','t3295-LJ','t3295-HJ'],'QJo');
  assert.deepEqual(v(0),[15.98,17.19,18.9,20.35]);
  assert.deepEqual(v(1),[0,31.51,82.87,100]);
  assert.deepEqual(v(2),[0,.01,13.43,98.45]);
  assert.deepEqual(v(3,'jam'),[92.98,44.37,.01,0]);
  assert.deepEqual(v(4,'jam'),[58.29,64.59,2.68,.11]);
  assert.deepEqual(v(5,'raise',prize),[-.00095,-.01317,.02791,.00388]);
  assert.deepEqual(v(6,'raise',prize),[.0002,.00002,.00566,.00023]);
  const {sections}=lessons.find(l=>l.id==='opening-stage-bubble-jack');
  const counts=v(0).map(f=>Math.round(1326*f/100));
  const opening=sections[0].paragraphs.join(' ');
  for(const i of [0,3]){
    assert.ok(opening.includes(v(0)[i]+'%')&&opening.includes(counts[i]+' 組'));
  }
  assert.ok(opening.includes((counts[3]-counts[0])+' 組'));
  assert.ok(opening.includes((12*(v(1)[3]-v(1)[0])/100)+' 組'));
  const seats=['UTG','UTG+1','LJ','HJ'];
  assert.deepEqual(sections[1].range.ids,seats.map(pos=>'t3295-'+pos));
  assert.deepEqual(sections[3].range.ids,seats.map(pos=>'t3295-BB-'+pos));
  assert.equal(sections[3].range.hand,'KJs');
});

test('When CO can open jam, AQo and AKo remove the same number of BB calls but split differently',()=>{
  const v=rows('bubble-twin',['t3295-CO'],'AQo');
  assert.deepEqual(v(0,'jam'),[63.19,38.96,66.54,88.92,100,7.87]);
  assert.deepEqual(v(1,'call'),[0,.35,56.87,100,100,100]);
  assert.deepEqual(v(2,'call',' 組'),[65.43,51.43,48.43,48.43]);
  assert.deepEqual(v(3,'call'),[5.34,4.2,3.95,3.95]);
  assert.deepEqual(v(4,null),[36.14,32.51,35.06,48.87]);
  assert.deepEqual(v(5,'jam',prize),[.00215,-.00001,.02055,-.0052]);
});
