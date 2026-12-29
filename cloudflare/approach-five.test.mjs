import test from 'node:test';
import assert from 'node:assert/strict';
import {studyText} from './study/documents.js';
import {library} from './study/catalog.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
import {lineKey,lineName} from './study/strategy-profile.js';

const base='approach/near/BTN-BB5-jam/180/';
const find=k=>library.find(l=>l.id==='approach-five-'+k);
const rows=l=>l.sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=v=>+v.toFixed(2);
const jams=['9765','10246'].map(n=>nodes['ap-'+n+'-BTN-BB-R2-R8-R16-R32']);
const action=(n,h,c)=>opposition(n,h).find(a=>a.code===c);

test('BTN faces a priced BB five-bet after exactly two prior raises of its own',()=>{
  for(const n of jams){
    assert.equal(lineKey(n),'BTN-BB5-jam');
    assert.equal(lineKey(nodes[n.parent]),'BB-BTN4');
    assert.equal(n.pot,49.5);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    assert.equal(lineKey({...n,line:[n.line[0].replace('-F-R8','-C-R8')]}),undefined);
    assert.equal(lineKey({...n,line:[n.line[0].replace('R32','R28')]}),undefined);
  }
  assert.equal(lineName('BTN-BB5-jam'),'BTN 對 BB 5bet 全下');
  const path=base+'ATo/call/250';
  const {priceChange,points,reference,current}=inspectApproach(approachState(path.split('/')));
  assert.deepEqual(points.map(p=>p.step),['chip','250','180']);
  assert.equal(priceChange,false);
  assert.equal(points[0].rate,null);
  assert.equal(points[0].reach,null);
  assert.deepEqual([reference,current].map(p=>[p.opponent,p.reach,p.rate,p.ev[1]]),
    [['BB',5.0892,.0001,-.04998],['BB',4.8396,0,-.22383]]);
  assert.ok(studyText('/study/'+path).includes('5bet 全下'));
});

test('32bb 的 ATo 在 Chip EV 幾乎不加到 16bb，表上的零組與剩 180 人跟注率為零是兩回事',()=>{
  const before=nodes['s17657-BTN-BB3'];
  const {freq,reach}=before.hands.ATo;
  const weight=reach*freq[before.actions.findIndex(a=>a.code==='R16')];
  assert.equal(+weight.toFixed(4),.0036);
  const path=base+'ATo/call/chip';
  const {reference,current}=inspectApproach(approachState(path.split('/')));
  assert.equal(reference.rate,null);
  assert.equal(current.rate,0);
  const text=studyText('/study/'+path);
  assert.match(text,/Chip EV .*ATo.*組數.*0.*無法比較/);
  assert.match(text,/- 剩 180 人.*ATo 棄牌 100%.*EV/);
  const section=find('ace-ten').sections[0];
  assert.equal(section.chart.rows[0][1],.03);
  assert.match(section.paragraphs.join(''),/0\.0036 組/);
});

test('equity against the actual caller excludes A9o and differs from equity against the 4bet',()=>{
  const old=library.find(l=>l.id==='approach-four-blockers');
  const [f,c]=['F','C'].map(code=>['A5o','K5o'].flatMap(h=>jams.map(n=>{
    const g=action(n,h,code);
    return round(100*(code==='F'?g.share:g.eq));
  })));
  assert.deepEqual(f,[29.11,38.48,35.71,47.1]);
  assert.deepEqual(c,[30.17,28.3,25.99,20.79]);
  assert.deepEqual(jams.map(n=>n.hands.A9o.freq),[[1,0],[1,0]]);
  assert.deepEqual(jams.map(n=>n.hands.A9o.reach),[6.7308,3.9612]);
  for(const series of [f,c])assert.ok(rows(old).some(x=>JSON.stringify(x)===JSON.stringify(series)));
  for(const mode of ['9765','10246'])assert.ok(old.nodeIds.includes('ap-'+mode+'-BTN-BB-R2-R8-R16-R32'));
});

test('ATo wins more at showdown even as the value of paying the last 16bb falls below folding',()=>{
  const l=find('ace-ten');
  assert.ok(l);
  assert.equal(l.approachStudy,base+'ATo/call/250');
  const data=rows(l);
  const figures=jams.map(n=>action(nodes[n.parent],'ATo','R32'));
  assert.deepEqual(figures.map(g=>round(100*g.eq)),[30.14,34.22]);
  assert.deepEqual(figures.map(g=>round(g.kept.find(x=>x.name==='AQo').w)),[7.53,5.05]);
  assert.deepEqual(data[1],[30.14,34.22]);
  assert.deepEqual(data[3],[9.27,12.78]);
  assert.deepEqual(data[4],[-.04998,-.22383]);
  assert.ok(l.nodeIds.includes('ap-9648-BTN-BB-R2-R7.5-R15-R30'));
});

test('folding a larger fraction while abandoning fewer combinations is visible at both decisions',()=>{
  const l=find('folds');
  assert.ok(l);
  assert.equal(l.approachStudy,base+'A9o/fold/250');
  const data=rows(l);
  assert.deepEqual(data[0],[.05,7.26,5.72]);
  assert.deepEqual(data[1],[31.72,40.05]);
  assert.deepEqual(data[2],[13.8,12.68,29.71,19]);
  assert.deepEqual(data[3],[6.73,3.96,5.09,4.84]);
  assert.deepEqual(data[4],[6,.13,.82,5.45]);
});
