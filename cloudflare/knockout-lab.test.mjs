import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {studyText} from './study/documents.js';
import {knockoutCourse} from './study/content/pko/knockout-course.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import * as lab from './study/knockout-lab.js';
import catalogue from './study/solutions.json' with {type:'json'};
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

test('precision labels follow the selected hand, including a mixed-precision timeline',()=>{
  const exact=['bounty','bp25-C-R3.25','ATo','jam'];
  const current=bountyView(exact).current.knockout;
  assert.equal(current.value,.3825);
  assert.equal(current.approx,false);
  assert.doesNotMatch(lab.bountyText(exact),/5% 為一格|（近似）/);
  const mixed=['bounty','p25-BB-BTN','K2o','call'];
  const {series,current:pair}=bountyView(mixed);
  assert.equal(pair.knockout.value,.9984);
  assert.equal(pair.knockout.approx,false);
  for(const row of series.filter(r=>r.knockout)){
    assert.equal(row.knockout.approx,!nodes[row.id].hands.K2o&&row.knockout.value!==null,row.id);
  }
  const text=lab.bountyText(mixed);
  assert.equal(text.includes('5% 為一格'),series.some(r=>r.knockout?.approx||r.regular?.approx));
  assert.doesNotMatch(text,/PKO · K2o（近似）/);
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
    assert.ok(studyText('/study/lesson/'+exampleId(lesson.id)).includes('/study/'+path+'.md)'));
    assert.equal(typeof studyText('/study/'+path),'string');
  }
});

test('rejects uncollected decisions and undefined metrics without falling back to a different spot',()=>{
  for(const path of ['bounty/missing/all/enter','bounty/k11969-BTN/AA/fish','bounty/t11601-BTN/all/jam',
    'bounty/k11969-BB-BTN-jam/all/enter','bounty/k11969-BTN/XX/raise','bounty/k11969-BTN/all/raise/extra',
    'bounty/k11969-BTN/constructor/jam','bounty/k11969-BTN/AA/__proto__'])assert.equal(studyText('/study/'+path),null,path);
});

test('the forty final tables have unique blind and button labels within eight short average-stack menus',()=>{
  const ft=catalogue.find(g=>g.mode==='PKO'&&g.field===1000&&g.stage==='FT');
  const tables=ft.solutions.map(s=>lab.bountyTable(ft.field,s));
  assert.equal(tables.length,40);
  const bands=Object.groupBy(tables,t=>t.band);
  assert.equal(Object.keys(bands).length,8);
  for(const entries of Object.values(bands)){
    assert.equal(entries.length,5);
    assert.equal(new Set(entries.map(e=>e.name)).size,5);
  }
  for(const [i,s] of ft.solutions.entries()){
    assert.doesNotMatch(tables[i].name,/對稱碼量/);
    assert.ok(tables[i].name.includes(s.stacks.slice(5).join(' / ')));
    if(s.shape==='ASYMMETRIC_BIGSTACK')assert.match(tables[i].name,/大碼/);
  }
});

test('a rotation keeps the selected metric and pocket while holding either the position or stack constant',()=>{
  const path=['bounty','f17125-BTN','A5s','enter'];
  const v=bountyView(path);
  assert.equal(v.current.regular.id,'f17310-BTN');
  assert.deepEqual(v.rotations.map(r=>[r.keep,r.id]),[
    ['seat','f17129-BTN'],['stack','f17129-LJ']
  ]);
  const text=lab.bountyText(path);
  for(const r of v.rotations){
    assert.ok(text.includes('/study/bounty/'+r.id+'/A5s/enter.md'));
    assert.deepEqual([...nodes[r.id].stacks].sort(),[...v.n.stacks].sort());
    assert.deepEqual(nodes[r.id].stacks,nodes[r.regular.id].stacks);
  }
  assert.ok(!v.timeline);
  assert.doesNotMatch(text,/場外籌碼|各個階段|RP|BF/);
  assert.match(text,/SB 8bb/);
});

test('only current-stage decisions can be picked, and a change of average never borrows another size or a missing phase',()=>{
  const v=bountyView(['bounty','k11969-BB-BTN-jam','A5s','call']);
  const stage=v.group.slots.find(x=>x.left===152);
  assert.deepEqual(new Set(Object.keys(v.lines)),new Set(stage.lines.keys()));
  assert.match(v.lines[v.line],/BTN.*15bb/);
  const moved=lab.changeBounty(v,'stage','k11996-BB-BTN-jam');
  assert.equal(bountyPath(moved),'bounty/k11996-BB-BTN-jam/A5s/call');
  const ft=bountyView(['bounty','f17125-BTN','A5s','enter']);
  const first=lab.changeBounty(ft,'line','UTG+1');
  assert.equal(bountyPath(first),'bounty/f17125-UTG+1/A5s/enter');
  assert.ok(!bountyView(['bounty','k17128-BTN-BB3','all','raise']).timeline);
});

test('three-way PKO choices keep the actor, all active seats and actual prices',()=>{
  const paired=bountyView(['bounty','cold-17138-CO-BB','all','call']);
  assert.equal(paired?.current.regular?.id,'cold-17657-CO-BB');
  assert.match(paired.lines[paired.line],/CO.*2bb.*SB.*5bb.*BB/);
  assert.equal(Object.hasOwn(paired.actions,'enter'),false);
  assert.match(lab.bountyText(['bounty',paired.id,'all','call']),/CO.*SB.*BB/);
  const different=bountyView(['bounty','cold-17138-UTG-BB','all','fold']);
  assert.match(different.lines[different.line],/UTG.*2bb.*SB.*4\.5bb.*BB/);
  assert.equal(different.current.regular,null);
  const opener=bountyView(['bounty','cold-17138-CO-back','all','fold']);
  assert.match(opener.lines[opener.line],/CO.*2bb.*SB.*5bb.*CO/);
  assert.notEqual(paired.line,opener.line);
});

test('an FT comparison never matches another permutation, stage or action history',()=>{
  const ft=Object.entries(nodes).filter(([,n])=>n.mode==='PKO'&&n.stage==='FT'&&!n.board);
  for(const [id,n] of ft){
    const view=bountyView(['bounty',id,'all','fold'])||bountyView(['bounty',id,'all','call']);
    assert.ok(view,id);
    assert.equal(view.current.knockout.id,id);
    const pair=view.current.regular?.n;
    if(!pair)continue;
    assert.equal(pair.mode,'ICM');
    assert.equal(pair.stage,'FT');
    assert.equal(pair.actor,n.actor);
    assert.deepEqual(pair.stacks,n.stacks);
    assert.deepEqual(pair.line,n.line);
  }
});

test('being able to knock out both blinds does not predict which tournament opens wider',()=>{
  const path=['bounty','f17125-BTN','all','enter'];
  const {current,rotations}=bountyView(path);
  const seat=rotations.find(r=>r.keep==='seat');
  for(const s of [current,seat]){
    const n=s.knockout.n;
    assert.ok(n.depth>Math.max(...n.stacks.slice(6)));
  }
  assert.ok(current.knockout.value<current.regular.value);
  assert.ok(seat.knockout.value>seat.regular.value);
  const text=lab.bountyText(path);
  assert.match(text,/兩桌.*淘汰雙盲/);
  // 71.5737% − 70.1356% is 1.4381 points, not the difference of rounded labels.
  assert.ok(Math.abs(seat.knockout.value-seat.regular.value-.014381)<1e-9);
  assert.match(text,/低 21%.*高 1\.4%/);
  assert.match(text,/全下有效籌碼.*6bb/);
  assert.doesNotMatch(lab.bountyText(['bounty','f17125-BTN','A5s','enter']),/低 21%.*高 1\.4%/);
});

test('a push-or-fold opening offers no phantom small-raise comparison after changing seats',()=>{
  const v=bountyView(['bounty','f17129-UTG','all','raise']);
  const moved=lab.changeBounty(v,'line','BTN');
  assert.equal(bountyPath(moved),'bounty/f17129-BTN/all/enter');
  const saved=['bounty','f17129-BTN','all','raise'];
  assert.equal(bountyView(saved).current.knockout.value,null);
  assert.match(lab.bountyText(saved),/只有棄牌.*全下/);
});

test('bounty amounts follow the players still in this exact hand and never borrow regular ICM pressure',()=>{
  const path=['bounty','f17125-BTN','all','enter'];
  const v=bountyView(path);
  assert.deepEqual(v.prizes,[['BTN',2.664],['SB',1.223],['BB',2.402]]);
  const text=lab.bountyText(path);
  assert.match(text,/PKO 賞金.*BTN 2\.664bb.*SB 1\.223bb.*BB 2\.402bb/);
  assert.doesNotMatch(text,/風險溢價|泡泡係數|0\.917bb/);
  const vsJam=bountyView(['bounty','k11969-BB-BTN-jam','A5s','call']);
  assert.deepEqual(vsJam.prizes.map(([seat])=>seat),['BTN','BB']);
});

test('equal participation can conceal a complete change of opening size',()=>{
  const path=['bounty','k3226-BTN','A5s','enter'];
  const {current}=bountyView(path);
  assert.equal(current.regular.parts.jam,1);
  assert.equal(current.knockout.parts.raise,1);
  assert.match(lab.bountyText(path),/都會入池.*一般賽.*全下.*PKO.*2bb/);
});
