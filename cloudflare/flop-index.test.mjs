import {test} from 'node:test';
import assert from 'node:assert/strict';
import {directory,listing} from './study/directory.js';
import {families,flopPreset} from './study/flops.js';
import {checkedReport} from './study/checked-report.js';
import reports from './study/flops-data.json' with {type:'json'};
import tables from './study/matchups.json' with {type:'json'};

const paths=text=>[...text.matchAll(/\]\(https:\/\/ai-poker-wizard\.app\/study\/([^)]+)\.md\)/g)].map(m=>m[1]);

test('the family directory covers each solved decision, all thirteen articles and the separate feature filters',()=>{
  assert.ok(paths(directory).includes('index/flops'));
  const index=listing('flops'),routes=paths(index);
  assert.match(index.split('### HJ 開池')[1].trimStart().split('\n')[0],/10bb .*0\.9375%/);
  const questions=[...index.matchAll(/\[([^\]]+)\]\([^)]+\/lesson\/family-[^)]+\)/g)].map(m=>m[1]);
  assert.equal(new Set(questions).size,13);
  assert.equal(new Set(routes).size,routes.length);
  const decisions=routes.filter(p=>p.startsWith('flop/'));
  for(const path of decisions)assert.ok(flopPreset(path.split('/')),path);
  const expected=Object.keys(reports).map(k=>'flop/'+k.replaceAll('-','/')+'/cuts/all/bet');
  assert.deepEqual(decisions.filter(p=>p.endsWith('/cuts/all/bet')).sort(),expected.sort());
  for(const family of Object.keys(families)){
    assert.ok(routes.includes('lesson/family-'+family),family);
    assert.ok(routes.includes('flop/30/BTN/ip/families/'+family+'/bet'),family);
  }
  for(const feature of ['rainbow','two','mono','A','KQ','JT','low','paired','trips','straight','other']){
    assert.ok(routes.includes('flop/30/BTN/ip/cuts/'+feature+'/bet'),feature);
  }
  assert.ok(routes.includes('index/reports'));
});

test('only the family directory consults the availability of a specific decision',t=>{
  const key='10-HJ-ip',entry=reports[key];
  t.after(()=>{reports[key]=entry});
  delete reports[key];
  const routes=paths(listing('flops')||'');
  assert.ok(routes.includes('flop/10/HJ/bb/cuts/all/bet'));
  assert.ok(!routes.includes('flop/10/HJ/ip/cuts/all/bet'));
  Object.defineProperty(reports,key,{configurable:true,get(){throw Error('unexpected family report read')}});
  try{
    assert.ok(paths(listing('reports')).includes('index/flops'));
  }finally{
    delete reports[key];
  }
});

test('the broader pot directory groups exact pre-existing decisions without adding a nonexistent reply',()=>{
  const sections=listing('reports').split(/^### /m);
  assert.ok(sections.length>3);
  const actual=[];
  for(const section of sections.slice(1)){
    const routes=paths(section).filter(p=>p.startsWith('report/'));
    assert.ok(routes.length>0);
    assert.equal(new Set(routes.map(p=>p.split('/').slice(1,3).join('/'))).size,1);
    const seats=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
    const order=routes.map(p=>seats.indexOf(p.split('/')[3])*8+seats.indexOf(p.split('/')[4]));
    assert.deepEqual(order,order.toSorted((a,b)=>a-b));
    actual.push(...routes);
  }
  const expected=[];
  for(const m of tables)for(const role of ['oop','ip']){
    if(m[role].groups||checkedReport(m,role)){
      expected.push(['report',m.depth,m.pot,m.opener,m.defender,role,'all'].join('/'));
    }
  }
  assert.deepEqual(actual.sort(),expected.sort());
  const onlyOOP=expected.filter(p=>p.endsWith('/oop/all')&&!expected.includes(p.replace('/oop/','/ip/')));
  const pending=listing('reports').split('\n').filter(s=>s.includes('IP 報表尚未齊全'));
  assert.deepEqual(pending.flatMap(paths).sort(),onlyOOP.sort());
  const partial=sections.find(s=>s.includes('/report/50/3bet/LJ/SB/ip/all.md'));
  assert.match(partial,/LJ\/SB\/ip\/all\.md\)\n +IP [^。]*SB[^。]*1744/);
});
