import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';
import {reportFor,reportPreset,reportHash} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {classify} from './study/board.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';

const cases=[
  ['flat-overpairs','CO','BTN',2,'ip','small','8h6h3d','9h8h3d','98s','BTN'],
  ['three-overpairs','CO','BTN',3,'ip','small','9h8d3c','8d5h3c','98s','CO'],
  ['flat-queens','HJ','CO',2,'oop','pairHigh','JhJd2h','KhJhJd','QQ','HJ'],
  ['three-run','HJ','CO',3,'oop','run','7h6h5d','8d7h6h','98s','HJ'],
  ['flat-jack-ten','HJ','BTN',2,'ip','broad','JhTd5c','AdJh5c','JTs','BTN'],
  ['three-hearts','HJ','BTN',3,'ip','aceWet','Ad9h7h','Ad7h6h','AQs','HJ'],
  ['flat-full','LJ','CO',2,'oop','trips','8h8d8c','AhAdAc','77','LJ','low'],
  ['flat-eights','LJ','BTN',2,'ip','aceDry','Ah9d8c','Ah9d6c','87s','BTN'],
  ['three-threes','LJ','CO',3,'ip','pairLow','3d3c2h','Kh3d3c','AKo','CO'],
  ['three-jacks','LJ','BTN',3,'ip','king','Qh5h4d','Kh5h4d','JJ','LJ'],
  ['flat-straight','UTG+1','BTN',2,'oop','gap1','7d5h4h','8h7d5h','86s','BTN'],
  ['flat-broadway','LJ','HJ',2,'oop','gap2','AhJdTc','AhKdTc','AA','LJ'],
  ['three-kings','UTG+1','BTN',3,'ip','jack','Th6d4c','Th9d4c','KK','BTN'],
  ['three-flush','LJ','HJ',3,'oop','mono','6h5h4h','Qh6h5h','87s','LJ'],
];

const entry=slug=>articleById.get('deep-'+slug);
const values=(slug,section)=>entry(slug).lesson.sections[section].chart.rows.map(([,v])=>v);
for(const [slug,opener,defender,k,role,family,a,b,hand,seat,spread='matched'] of cases){
  test(slug+' opens the right preflop hand and the exact 80bb comparison in both readers',()=>{
    const item=entry(slug);
    assert.ok(item,'Missing published lesson deep-'+slug);
    const {lesson:l}=item;
    const caller='d80-'+opener+'-'+defender+'-'+k,m=reportFor(caller);
    assert.equal(m.potBb,k===2?7.1:18.5);
    assert.equal(l.nodeIds[0],caller);
    assert.ok(l.nodeIds.includes(nodes[caller].parent));
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    const {lesson:{nodeIds,examples}}=readerData(l);
    assert.equal(nodes[nodeIds[0]].actor,seat);
    assert.equal(examples[0],hand);
    for(const [i,id] of nodeIds.entries())assert.ok(nodes[id].hands[examples[i]].reach>0,id);
    const expected={depth:80,pot:k===2?'SRP':'3bet',opener,defender,role,family,spread};
    assert.deepEqual(l.matchup,expected);
    assert.deepEqual(reportPreset(reportHash(m,role,family,'bet',spread).slice(1)),{...expected,metric:'bet'});
    const d=distribution(m,role,family,spread);
    assert.deepEqual([d.peer.board,d.item.board],[a,b]);
    const html=readingPage(l).replace(/<[^>]+>/g,''),markdown=articleText(item);
    for(const board of [a,b]){
      assert.equal(classify(board.match(/../g)),family);
      assert.ok(html.includes(boardText(board))&&markdown.includes(boardText(board)),board);
    }
    assert.ok(markdown.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    assert.ok(markdown.includes('/report/80/'+m.pot+'/'+opener+'/'+defender+'/'+role+'/'+family));
    assert.ok(l.sections.length>=4&&l.sections.length<=6);
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(html.includes(chart.insight)&&markdown.includes(chart.insight));
      for(const [label,value] of chart.rows)assert.ok(label&&Number.isFinite(value));
    }
  });
}

test('86s can move from a flopped straight to a pair and draw without leaving the flatting range',()=>{
  assert.deepEqual(values('flat-straight',0),[0,4,0.312,2.952]);
  assert.deepEqual(values('flat-straight',2),[3.28,54.14,54.14,54.14]);
  assert.deepEqual(values('flat-straight',3),[.24,9.92,67.04,57.09]);
  assert.deepEqual(values('flat-straight',4),[94.44,65.76,61.16,43.74]);
  assert.deepEqual(values('flat-straight',5),[44.01,40.36,20.24]);
});

test('AJT to AKT swaps the nut straight while LJ still has all sixteen combos',()=>{
  assert.deepEqual(values('flat-broadway',0),[16,8.408,16,2.52]);
  assert.deepEqual(values('flat-broadway',1),[2.562,1.098,.732]);
  assert.deepEqual(values('flat-broadway',2),[34.9,86.36,84.75,34.9]);
  assert.deepEqual(values('flat-broadway',3),[.23,67.83,30.34,24.31]);
  assert.deepEqual(values('flat-broadway',4),[11.55,3.4,86.74,91.93]);
});

test('when nine replaces six, 99 overtakes the overpair and the small bet replaces the big one',()=>{
  assert.deepEqual(values('three-kings',1),[3,2.628,2.052,1.368]);
  assert.deepEqual(values('three-kings',2),[90,10.51,95.25,76.16]);
  assert.deepEqual(values('three-kings',3),[4.5,68.87,73.5,25.52]);
  const exercise=entry('three-kings').lesson.sections[4];
  assert.match(exercise.paragraphs[0],/雙卡順/);
  assert.match(exercise.paragraphs[1],/雙頭順/);
  const pot=reportFor('d80-UTG+1-BTN-3').potBb,call=pot/2,total=pot+2*call;
  for(const amount of [call,total])assert.ok(exercise.paragraphs[2].includes(amount+'bb'));
  assert.deepEqual(values('three-kings',4).map(v=>v>=100*call/total),[true,true,false,false]);
  assert.deepEqual(values('three-kings',5),[8.38,35.78,51.08]);
});

test('one straight flush survives the heart blockers only on the connected board',()=>{
  assert.deepEqual(values('three-flush',0),[1.592,1.592,4,1.952]);
  assert.deepEqual(values('three-flush',1),[2.712,.012,.558,2.058]);
  assert.deepEqual(values('three-flush',2),[0,91.21,65.4,65.56]);
  assert.deepEqual(values('three-flush',3),[56.62,.91,50.56,96.92]);
  assert.deepEqual(values('three-flush',4),[100,86.48,77.08,32.77]);
});

test('the last spade is a live quads blocker only against hands that actually call',()=>{
  assert.deepEqual(values('flat-full',0),[3.157,2.735,12.266,11.54]);
  assert.deepEqual(values('flat-full',2),[69.1,59.68,11.99,25.95]);
  assert.deepEqual(values('flat-full',3),[4.64,34.84,59.89,.55]);
});

test('A96 gives 87s better equity against one pair, while all the extra bets are small',()=>{
  assert.deepEqual(values('flat-eights',2),[23.23,34.24,89.95,25.86]);
  assert.deepEqual(values('flat-eights',3),[1.32,19.16,25.41,14.16]);
});

test('the two low paired flops exchange a full house and an overpair among the calls',()=>{
  assert.deepEqual(values('three-threes',1),[.676,.338,.676]);
  assert.deepEqual(values('three-threes',2),[25.66,91.62,1.92,92.02]);
  assert.deepEqual(values('three-threes',3),[11.98,48.78,45.9,51.2]);
});

test('JJ faces a larger high-equity tail on K54 even though KQs barely moves',()=>{
  assert.deepEqual(values('three-jacks',2),[53.63,47.48,33.84,43.8]);
  assert.deepEqual(values('three-jacks',3),[33.77,54.51,44.05,45.09]);
  assert.deepEqual(values('three-jacks',4),[70.18,69.77]);
});

test('KJJ improves the whole opening range while QQ loses to KQ',()=>{
  assert.deepEqual(values('flat-queens',0),[2.97,3,3,0]);
  assert.deepEqual(values('flat-queens',2),[16.77,91.67,79.6,5.81]);
  assert.deepEqual(values('flat-queens',3),[16.63,57.65,54.12,30.7]);
  assert.deepEqual(values('flat-queens',4),[75.24,70.35,46.98,78.5]);
});

test('98s and T9s exchange the nut straight but HJ can lead on both boards',()=>{
  assert.deepEqual(values('three-run',0),[2.3,0.8,4,1.14]);
  assert.deepEqual(values('three-run',2),[96.72,45.86,19.49,96.72]);
  assert.deepEqual(values('three-run',3),[68.86,62.55,51.75,54.19]);
  assert.deepEqual(values('three-run',4),[92.32,65.67,29.12,91.55]);
});

test('changing the ten to an ace reverses JT against AJ while KQ hardly moves against JT',()=>{
  assert.deepEqual(values('flat-jack-ten',2),[84.49,1.92,67.17,66.67]);
  assert.deepEqual(values('flat-jack-ten',3),[20.33,0.92,22.73,32.34]);
  assert.deepEqual(values('flat-jack-ten',4),[51.39,45.18,0,24.31]);
});

test('hearts on AQ change how often BTN has at least eighty percent against it',()=>{
  assert.deepEqual(values('three-hearts',1),[21.62,74.55,13.74,49.09]);
  assert.deepEqual(values('three-hearts',2),[60.71,43.74,95.56,68.79]);
  assert.deepEqual(values('three-hearts',3),[14.23,10.65,0,0]);
  assert.deepEqual(values('three-hearts',4),[72.42,46.97,10.41,8.75]);
});

test('the button keeps all aces at thirty but none at eighty and swaps two pairs on 983',()=>{
  assert.deepEqual(values('flat-overpairs',0),[6,6,0,0]);
  assert.deepEqual(values('flat-overpairs',2),[78.38,25.45,25.45,78.38]);
  assert.deepEqual(values('flat-overpairs',3),[81.36,78.31,84.71,81.63]);
  assert.deepEqual(values('flat-overpairs',4),[56.39,22.62,3.13,24.88]);
});

test('a pair of eights faces more strong hands even though the button bets less',()=>{
  assert.deepEqual(values('three-overpairs',1),[1.83,0.61,1.125,0.495]);
  assert.deepEqual(values('three-overpairs',2),[74.55,20,34.24,34.24]);
  assert.deepEqual(values('three-overpairs',3),[84.69,63.36,0.42,23.78]);
  assert.deepEqual(values('three-overpairs',4),[38.76,9.22,49.62,53.75]);
  assert.deepEqual(values('three-overpairs',5),[99.87,80.85,69.96]);
});
