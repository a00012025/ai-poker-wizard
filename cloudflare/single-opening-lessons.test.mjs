import assert from 'node:assert/strict';
import {test} from 'node:test';
import {singleOpeningLessons} from './study/content/preflop/single-opening-lessons.js';
import {ladderText} from './study/ladder.js';
import {ladderPath} from './study/opening-book.js';
import nodes from './study/data.js';

const find=id=>singleOpeningLessons.find(l=>l.id==='single-'+id);
const chart=(id,i)=>find(id).sections[i].chart;
const values=(id,i)=>chart(id,i).rows.map(([,v])=>v);

test('Single Size studies link the actual first decision, never a similarly sized Multi or asymmetric table',()=>{
  const seen=new Set();
  for(const lesson of singleOpeningLessons){
    const {book,seat,depth,hand}=lesson.openingStudy;
    const first=nodes[lesson.nodeIds[0]];
    assert.deepEqual([book,seat,depth,hand],['single',first.actor,first.depth,lesson.focus]);
    const path=ladderPath(book,seat,depth,hand);
    assert.ok(ladderText(path.split('/')).includes(first.url));
    for(const id of lesson.nodeIds){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV',id);
      assert.equal(n.gametype,'MTTGeneral_8m',id);
      assert.equal(n.line[0],Array(n.positions.indexOf(n.actor)).fill('F').join('-'));
      assert.ok(n.hands[hand]&&n.stacks.every(v=>v===n.depth),id);
      seen.add(n.depth);
    }
    assert.equal(lesson.sections.length,5);
    assert.ok(lesson.sections.at(-1).chart.after>=1,lesson.id);
    for(const {paragraphs,chart} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after??0],lesson.id);
      assert.ok(chart.rows.length<=5&&chart.rows.length>=2,lesson.id);
      assert.ok(chart.rows.every(([label,x])=>label&&Number.isFinite(x)),lesson.id);
    }
  }
  assert.deepEqual([...seen].sort((a,b)=>a-b),[11,13,15,16,19,22,26,28,32,38,45,55,70,130,160,200]);
});

test('16bb LJ KTs gains only a fraction of a blind from jamming and loses that margin on the button',()=>{
  assert.deepEqual(values('king-ten',0),[100,100,100,75.96,0]);
  assert.deepEqual(chart('king-ten',1).rows,[['K9s',-.17852],['KTs',.00167],['KJs',-.0037],['KQs',-.08271]]);
  assert.deepEqual(values('king-ten',2),[.1883,-.32009,.66003,.19824]);
  assert.deepEqual(values('king-ten',3),[-.07242,.00167,.00044,.0033,-.09701]);
});

test('22bb BTN A4s jams more despite having lower all-in EV than A5s, and A4o cannot copy it',()=>{
  assert.deepEqual(values('ace-four',0),[6.12,12.49,99.58,.02,0]);
  assert.deepEqual(values('ace-four',1),[.43822,.42424,.56213,.57105]);
  assert.deepEqual(chart('ace-four',1).colors,['jam','raise','jam','raise']);
  assert.deepEqual(values('ace-four',2),[.01398,-.23398,-.00892,-.15949,.13055]);
  assert.deepEqual(values('ace-four',3),[.01059,.03511,.01398,-.12821,-.21283]);
});

test('UTG+1 keeps a 2bb open as Q8s and 65s cross; the neighbors constrain the simplification',()=>{
  for(const id of find('queen-eight').nodeIds)assert.deepEqual(nodes[id].actions.filter(a=>a.code.startsWith('R')&&!a.jam).map(a=>a.code),['R2']);
  assert.deepEqual(values('queen-eight',0),[98.1,51.8,28.6,11.8,0]);
  assert.deepEqual(values('queen-eight',1),[0,31.4,71.5,78.2,82.2]);
  assert.deepEqual(values('queen-eight',2),[-.07485,-.00761,.07925]);
  assert.deepEqual(values('queen-eight',3),[18,82.2,58.5,35.3,100]);
});

test('small blind 44 compares a shove to the better of a complete and a raise, and uses weighted combinations',()=>{
  assert.deepEqual(values('blind-fours',0),[8.4679,4.7701,3.6032,1.0374,.0005]);
  assert.deepEqual(values('blind-fours',1),[72.57,15.83,.01,50.91,0]);
  assert.deepEqual(values('blind-fours',2),[.00121,-.00015,-.07051,.00128,-.11665]);
  assert.deepEqual(chart('blind-fours',3).rows,[['44',3.05],['A9o',3.02],['A2o',2.24],['33',2.1],['22',1.31]]);
});

test('the premium crossover uses opening gains relative to folding, with the UTG and BTN exceptions',()=>{
  assert.deepEqual(values('premium',0),[-.45549,-.28167,.20947,.32784,.39889]);
  assert.deepEqual(values('premium',1),[.17504,.70045,1.09934,1.91564]);
  assert.deepEqual(values('premium',2),[.81551,-.5257,-.08398,.03611]);
  assert.deepEqual(values('premium',3),[.39889,.38533,.30598,.2324,-.12895]);
});

test('BTN 52s enters between the two 2.5bb opens, retaining the very small gains and the 62s loss',()=>{
  assert.deepEqual(values('button-deuce',0),[.1,98.05,1.61,91.53]);
  assert.deepEqual(values('button-deuce',1),[-.07897,-.07101,-.00332,.00654,.01899]);
  assert.deepEqual(values('button-deuce',2),[.00419,.10303,.19985,.41121]);
  assert.deepEqual(values('button-deuce',3),[-.09687,-.01417,.01899,-.13667,-.19783]);
});

test('moving one class out of the shove range changes the remaining weighted showdown, not the call price',()=>{
  assert.deepEqual(values('king-ten',4),[47.3,40.78,58.56,60.89]);
  assert.deepEqual(values('blind-fours',4),[38.91,46.09,50.3,61]);
});

test('uniform deals scale by six, four or twelve combos and the premium spread nets to AQs minus AKo',()=>{
  assert.deepEqual(values('ace-four',4),[.422,5.907,.269,21.175]);
  const spread=values('premium',4);
  assert.deepEqual(spread,[.9397,1.22137,1.16554,.95607]);
  for(const [i,j] of [[0,1],[2,2]])assert.equal(+(spread[i]-spread[i+1]).toFixed(5),values('premium',0)[j]);
});

test('a flopped straight against a set differs sharply from the same straight against a higher one',()=>{
  assert.deepEqual(values('queen-eight',4),[65.1,64.49,6.52,.45]);
  assert.deepEqual(values('button-deuce',4),[83.08,64.49,6.52]);
});
