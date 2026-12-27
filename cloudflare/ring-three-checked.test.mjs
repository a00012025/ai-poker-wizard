import assert from 'node:assert/strict';
import test from 'node:test';
import {ringThreeGroups} from './study/content/flop/ring-three-groups.js';
import {lessonStudy} from './study/lesson-study.js';
import {reportFor} from './study/links.js';
import {checkedReport} from './study/checked-report.js';

const lesson=ringThreeGroups.flatMap(g=>g.list).find(l=>l.id==='ring-three-queen-ten-check');
const values=i=>lesson.sections[i].chart.rows.map(r=>r[1]);

test('UTG opens and calls. Replay shows 99 before BB acts and links to only the checked report',()=>{
  assert.ok(lesson);
  const {controls,report}=lessonStudy(lesson);
  assert.equal(report,'report/17/3bet/UTG/BB/ip/all');
  assert.deepEqual(controls.examples,['99','Q8o']);
  const {hero,actor,line,board}=lesson.flopLead;
  assert.deepEqual([hero,actor,board,lesson.holding],['UTG','BB','QhTh5d','9h9c']);
  assert.deepEqual(line,['R2-F-F-F-F-F-F-R5.5-C','','']);
  const {groups,excluded}=checkedReport(reportFor(lesson.nodeIds[0]),'ip');
  assert.equal(excluded.length,17);
  assert.equal(excluded.filter(e=>e.board[0]==='Q').length,11);
  assert.deepEqual(excluded.filter(e=>e.family==='mono').map(e=>e.board[0]),Array(6).fill('Q'));
  assert.deepEqual([groups.all.n,groups.all.count],[1738,21932]);
  assert.deepEqual(values(1),[24,12,48,60,24]);
  assert.equal(values(1).reduce((s,n)=>s+n)+groups.all.count,22100);
  assert.deepEqual(values(2),[49.83,58.32,58.31,45.59,45.62]);
  const prose=lesson.sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['1,738','21,932','49.83%'])assert.ok(prose.includes(n));
});

test('UTG holding 9h9c falls below the call price once only actual BB jams on QT5 remain',()=>{
  assert.ok(lesson);
  assert.deepEqual(values(0),[90.41,3.69,5.91,1.68,97.03,1.25,.04]);
  assert.deepEqual(lesson.sections[0].chart.colors,['raise','raise','jam','raise','raise','raise','jam']);
  assert.deepEqual(values(3),[0,0,31.2,41.54,53,11.3]);
  assert.equal(lesson.sections[3].chart.colors,'jam');
  assert.deepEqual(values(4),[15.15,42.12,59.49,26.52]);
  assert.deepEqual(values(5),[34.37,30.09,35.41,39.66,32.39]);
  assert.deepEqual(values(6),[34.88,47.23,34.94,30.25]);
});


test('the 2h turn makes 9h a bigger flush than 8h, but it cannot draw out against AhAc',async()=>{
  const {riverOutcomes}=await import('./study/runout.js');
  const run=other=>riverOutcomes('QhTh5h2h','9h9c',other);
  assert.equal(run('AhAc').filter(r=>r.result!==-1).length,0);
  const k=riverOutcomes('QhTh5h2h','KsJs','Qd8h');
  assert.equal(k.filter(r=>r.result!==-1).length,0);
  assert.equal(run('Qd8h').find(r=>r.card==='9d').result,1);
});
