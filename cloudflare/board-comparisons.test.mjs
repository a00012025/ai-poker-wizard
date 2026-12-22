import test from 'node:test';
import assert from 'node:assert/strict';
import {boardLessons} from './study/content/core/board-lessons.js';
import {lessonStudy} from './study/lesson-study.js';
import {suitDecision} from './study/suit-decisions.js';

const lesson=slug=>boardLessons.find(l=>l.id==='core-board-'+slug);
const values=slug=>lesson(slug).sections.at(-1).chart.rows.map(([,value])=>value);

test('the ace and eight of hearts do not induce the same BB raises, even at the same price',()=>{
  assert.deepEqual(values('density'),[64.6,7.9,3.8,.9]);
});

test('offsuit KT shifts from bluff raising to calling as stacks deepen on J88',()=>{
  assert.deepEqual(values('depth'),[91,59.6,29.2]);
});

test('on three spades the queen-high draw raises less as the made flush raises more often',()=>{
  assert.deepEqual(values('suits'),[20.9,1.7,50.45,57.9]);
  const {nodeIds,examples}=lessonStudy(lesson('suits')).controls;
  assert.equal(examples[nodeIds.indexOf('c30-BTN-Ks7s2s-X-vs-R1p15')],'Q9o');
});

test('J97 compares raising to 7.1bb with calling in both trees, even when they offer different larger sizes',()=>{
  assert.deepEqual(values('two-pair'),[-.079,.015,-.023,-.006]);
});

test('the 1.35bb check-raise line starts before HJ checks and removes HJ cards from the betting range',()=>{
  assert.deepEqual(values('cold-call'),[9.86,20.7,.02]);
});

test('on T87 both black TT and black 88 remove both remaining suited T8, while 77 leaves them live',()=>{
  const rows=lesson('top-set').sections.at(-2).chart.rows;
  assert.deepEqual(rows.map(([,v])=>v),[0,0,.74,.61,1.35]);
});

test('on T87 the other two sets keep the tens and can check-raise even with less absolute hand strength',()=>{
  assert.deepEqual(values('top-set'),[.3,79.7,40.4,86.1,78.1]);
});

test('foregone equity in the fold branch counts the frequency of a fold and the money already in the pot',()=>{
  assert.deepEqual(values('stab'),[1.184,.823,.168]);
});

test('the queen of hearts saves an offsuit QJ call on 973, two spades do not',()=>{
  assert.deepEqual(values('price'),[-.145,.321,-.017,.434]);
});

test('in an isolation pot Q9 trips still has over 90% equity when raised, despite leading less than 98 trips',()=>{
  assert.deepEqual(values('blind-pairs'),[89.05,92.12]);
});

test('a single backdoor club changes which BB pocket aces shove over the full-pot bet',()=>{
  assert.deepEqual(values('blind-size'),[84.4,95.1,0,1.4]);
});

test('the 7.45bb branch includes top pair and a high spade, while made high flushes slow play',()=>{
  assert.deepEqual(values('three-suits'),[96.2,41.5,.4,.3]);
});

test('against BB’s quarter-pot c-bet, BTN calls J9 and raises T9, reversing the strength of QQ',()=>{
  assert.deepEqual(values('missed-sets'),[58.54,68.77]);
  const {nodeIds,examples}=lessonStudy(lesson('missed-sets')).controls;
  assert.equal(examples[nodeIds.indexOf('c30-BB3-Th8d7c-vs-R4p5')],'T9s');
});

for(const [slug,before,after,expected] of [
  ['lead','As6s','As9s',[2.182,-2.869,1.115]],
  ['three-price','AsKd','AsJd',[3.618,-3.503,.974,1.742]]
]){
  test(slug+' all-in opponents are partitioned after removing the caller cards, with full-pot EV preserved',()=>{
    const l=lesson(slug),jam=l.nodeIds.find(id=>id.endsWith('-vs-RAI'));
    const parts=values(slug);
    assert.deepEqual(parts,expected);
    const call=combo=>suitDecision(jam,combo).ev[1];
    const delta=call(after)-call(before);
    assert.ok(Math.abs(parts.reduce((a,v)=>a+v,0)-delta)<=parts.length*.0005);
  });
}
