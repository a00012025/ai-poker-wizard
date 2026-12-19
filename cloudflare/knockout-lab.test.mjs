import assert from 'node:assert/strict';
import test from 'node:test';
import {studyText} from './study/documents.js';
import {knockoutCourse} from './study/knockout-course.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import nodes from './study/data.js';

test('a call for all the chips is a call, including when the caller cannot eliminate the button',()=>{
  const path=['bounty','k11969-BB-BTN-jam','A5s','call'];
  const {current}=bountyView(path);
  assert.equal(current.left,152);
  assert.equal(current.regular.id,'t11601-BB-BTN-jam');
  assert.equal(current.regular.value,0);
  assert.equal(current.knockout.value,1);
  const text=studyText('/study/'+path.join('/'));
  assert.match(text,/A5s/);
  assert.ok(text.includes('0.22982')&&text.includes('-0.17833'));
  assert.ok(text.includes('BTN')&&text.includes('BB')&&text.includes('15bb'));
  assert.doesNotMatch(text,/F-F|R15|BUBBLE/);
});

test('opening totals, isolated all-ins and off-path hands are three different comparisons',()=>{
  const {current,series}=bountyView(['bounty','k11969-BTN','all','enter']);
  assert.ok(Math.abs(current.knockout.value-.661005)<.000001);
  assert.ok(Math.abs(current.regular.value-.764132)<.000001);
  assert.deepEqual(series.filter(x=>[180,160,152,100].includes(x.left)).map(x=>Math.round(x.knockout.value*1000)),[467,530,661,452]);
  assert.equal(bountyView(['bounty','k11969-BTN','all','jam']).current.knockout.value,.233705);
  assert.equal(bountyView(['bounty','k17128-BTN-BB3','A5s','call']).current.knockout.value,null);
});

test('same actor, same 3bet category but different sizes are not matched, and the PCT25 historical ID still pairs',()=>{
  const missing=bountyView(['bounty','k17128-BTN-BB3','all','raise']).current;
  assert.equal(missing.regular,null);
  assert.equal(missing.knockout.value,null);
  const old=bountyView(['bounty','p25-BTN','all','raise']).current;
  assert.equal(old.regular.id,'i25a-BTN');
});

test('every linked PKO decision uses its own eight stacks, stage and preceding action sizes',()=>{
  for(const lesson of knockoutCourse){
    const path=bountyPath(lesson.bountyStudy);
    const {current,series}=bountyView(path.split('/'));
    assert.equal(current.knockout.id,lesson.bountyStudy.id);
    for(const row of series){
      if(!row.regular||!row.knockout)continue;
      const a=nodes[row.knockout.id],b=nodes[row.regular.id];
      assert.equal(a.gametype.replace('ICMPKO','ICM'),b.gametype);
      for(const prop of ['actor','stacks','line'])assert.deepEqual(a[prop],b[prop]);
    }
    assert.ok(studyText('/study/lesson/'+lesson.id).includes('/study/'+path+'.md)'));
    assert.equal(typeof studyText('/study/'+path),'string');
  }
});

test('rejects uncollected decisions and undefined metrics without falling back to a different spot',()=>{
  for(const path of ['bounty/missing/all/enter','bounty/k11969-BTN/AA/fish','bounty/t11601-BTN/all/jam',
    'bounty/k11969-BB-BTN-jam/all/enter','bounty/k11969-BTN/XX/raise','bounty/k11969-BTN/all/raise/extra',
    'bounty/k11969-BTN/constructor/jam','bounty/k11969-BTN/AA/__proto__'])assert.equal(studyText('/study/'+path),null,path);
});
