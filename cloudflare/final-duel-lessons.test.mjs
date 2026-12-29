import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {neighbors,seriesByKey} from './study/catalog.js';
import {readingPage,readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {strategyPreset,strategyTables,strategyLines,baseline} from './study/strategy-panel.js';
import {seatRotations} from './study/seat-rotation.js';
import {finalDuelLessons as series} from './study/content/final/final-duel-lessons.js';

const examples=[
  ['last-blind','f17530-BTN','as20-BTN','22','raise'],
  ['leaders','ft-17528-UTG-CO-R2','ft-8049-UTG-CO-R2','A2s','raise'],
  ['cover','ft-17636-HJ-CO-R2','od-8026-HJ-CO','AQo','call'],
  ['attack','t17687-BB-LJ','s17687-BB-LJ','ATo','jam'],
  ['catch','t17687-BB-SB-jam','s17687-BB-SB-jam','55','call'],
  ['sizes','t17657-BB-UTG+1','s17657-BB-UTG+1','K4o','raise'],
  ['switch','t17657-BB-CO','s17657-BB-CO','A4o','jam'],
  ['button','ift-BB-BTN','ap-7979-BTN-BB-R2','K2s','jam'],
  ['free','ift-BB-limp','ap-7979-SB-BB-C','32o','raise']
];
const seat=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
const lesson=name=>{
  const selected=series.find(l=>l.id==='final-duel-'+name);
  assert.ok(selected,'missing final-duel-'+name);
  return selected;
};

test('a decision link starts on the exact seat, opening size and hand shown in the lesson',()=>{
  assert.deepEqual(series.map(l=>l.id),examples.map(([name])=>'final-duel-'+name));
  for(const [name,id,chip,hand,metric] of examples){
    const a=lesson(name),d=nodes[id],c=nodes[chip];
    const s=strategyPreset(a.strategyStudy.split('/')),t=strategyTables().find(t=>t.id===s.id);
    assert.equal(t.field,1000);
    assert.equal(s.final,true);
    assert.deepEqual([s.hero,s.hand,s.metric],[seat.indexOf(d.actor),hand,metric],name);
    if(name==='last-blind')assert.equal(s.villain,7);
    else assert.equal(s.villain,d.line[0].split('-').findIndex(a=>a!=='F'),name);
    assert.equal(strategyLines(t)[s.spot],id);
    assert.equal(baseline(t,s.spot),chip);
    assert.deepEqual(d.stacks,c.stacks);
    assert.deepEqual(d.line,c.line);
    assert.equal(d.pot,c.pot);
    assert.deepEqual([a.focus,...a.nodeIds.slice(0,2)],[hand,id,chip]);
    assert.ok(a.nodeIds.every(k=>nodes[k]&&!nodes[k].board),name);
    assert.ok([id,chip].every(k=>nodes[k].hands[hand]?.reach>0),name);
    const text=studyText('/study/'+a.strategyStudy);
    for(const k of [id,chip])assert.ok(text.includes('/spot/'+k+'/'+hand+'.md'),k);
  }
});

test('a link from the article and its Markdown reaches the identical price control',()=>{
  assert.equal(seriesByKey.get('final-duel-last-blind')?.list,series);
  for(const [name] of examples){
    const l=lesson(name),path='/study/'+l.strategyStudy;
    const html=readingPage(l,neighbors(l)),md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(html.includes('href="'+path+'"'),name);
    assert.equal(md.split(path+'.md)').length-1,1,name);
    assert.equal((html.match(/<figure class="chart">/g)||[]).length,l.sections.length);
    for(const s of l.sections)assert.ok(s.chart.insight&&md.includes(s.chart.insight));
    assert.doesNotMatch(md.replace(/https?:\S+/g,''),/undefined|NaN|\bRAI\b|F-F-|\bR\d/);
  }
});

const rows=(key,index)=>lesson(key).sections[index].chart.rows.map(r=>r[1]);
const charts=(key,expect)=>{
  assert.deepEqual(lesson(key).sections.map((_,i)=>rows(key,i)),expect,key);
};

test('the last blind is left behind, even though the 4bb big blind cannot call the entire raise',()=>{
  const first=lesson('last-blind'),tables=strategyTables();
  const current=tables.find(t=>t.id===first.rotation.id);
  const moved=seatRotations(tables,current,5,7,'rp')[0];
  assert.equal(moved.position.t.id,'t17531');
  assert.equal(moved.tracked[0].live,false);
  assert.equal(readerData(first).lesson.pressure.link,first.strategyStudy);
  const a=nodes['f17530-BTN'],b=nodes['f17531-BTN'];
  assert.deepEqual([...a.stacks].sort(),[...b.stacks].sort());
  assert.deepEqual(a.actions.slice(1).map(x=>[x.code,x.jam]),[['R2',false],['R11',false],['R12',true]]);
  assert.deepEqual(b.actions.slice(1).map(x=>[x.code,x.jam]),[['R2',false],['R12',true]]);
  assert.equal(a.depth-11,1);
  charts('last-blind',[
    [39.71,37.65,37.96,37.29],[11.35,2.74,11.35,11.71],[15.95,21.7,.002],
    [100,0,.11,87.43],[0,65.18,38.03,100],[3.67013,3.94861,1.71298,1.64223],
    [.00944,.01094,.00218,-.00411],[.34,99.66,8.08,0]
  ]);
});

test('cover does not make the leaders equally willing to 3bet A2s, AQo and AKo',()=>{
  charts('leaders',[
    [1.94,2.15,1.74,1.2],[17.18,20.16,18.36,17.91],
    [100,0,2.06,99.99],[44.06,43.76,44.95],[28,21,21],
    [.00924,-.00877,.01956,-.00028],[2.06,99.99,76.94,4.82]
  ]);
  charts('cover',[
    [8.6,14.31,6.49,2.97],[4.49,4.88,10.34,0],[94.82,94.07,100,99.99],
    [15,21,23.47,47.27],[.01578,.00003,.01687],
    [100,0,59.85,0],[.00185,-.02758,.01881,-.00704]
  ]);
});

test('the big blind can jam more against the widest leader while flatting less',()=>{
  charts('attack',[
    [21.72,33.08,24.9,29.04],[13.02,3.21,11.38,6.09],
    [69.86,17.45,10.94,14.33],[57.32,59.51,56.57,58.77],
    [.03157,-.00141,-.001,-.03109],
    [34.21,22.5,36,36],[39.21,99.98,100,10.35]
  ]);
  charts('catch',[
    [16.48,38.2,27.64,17.38],[10.63,7.49,8.04,8.72],
    [57.02,60.13,55.28,56.58],[-.17957,.12122,.05164,.16956],
    [57.02,56.55,55.87,57.01,55.01,57.29],
    [.01,-2.02,-.39,1.13],[1.21,9.38,44.39,38.02],[48.62,50.8,47.81,58.16]
  ]);
});

test('the two blind calls risk different amounts and the approximate equity ranking cannot predict the 55 fold',()=>{
  const a=nodes['t17687-BB-SB-jam'],b=nodes['t17687-BB-CO-jam'];
  assert.deepEqual([a.pot,b.pot],[19,17.5]);
  assert.deepEqual([a.depth-a.stacks[6],b.depth-b.stacks[4]],[-9,2]);
  assert.deepEqual([a.hands['55'].freq,a.hands.A5s.freq],[[1,0],[0,1]]);
  assert.deepEqual([b.hands['66'].freq,b.hands.A5s.freq,b.hands['88'].freq],[[1,0],[1,0],[0,1]]);
  for(const h of ['22','33','44']){
    assert.equal(nodes[a.parent].hands[h].freq.at(-1),1);
    assert.equal(nodes[b.parent].hands[h].freq[0],1);
  }
});

test('two non-all-in sizes are separated before comparing fold, flat and shove alternatives',()=>{
  charts('sizes',[
    [3.41,2.55,.14],[0,69.52,70.03,0],[1.48,.74],
    [54.76,0,59.48,2.04],[.00025,-.03988,-.12076],
    [45.28,33.82,14.37,15.59],[18.47,3.31,1.69,14.44]
  ]);
  charts('switch',[
    [29.2,29.54,35.19,26.02],[14.94,9.07,13.39,12.05],
    [55.8,44.81,1.97,8.16],[0,99.64,99.31,0],
    [.00684,-.00304,.01396,.0016],
    [2.9,91.21,100,0,0],[-.05153,-.01843,.01515,.01045,.02051]
  ]);
});

test('equal-stack responses follow the correct 3bet and isolation histories, with only positive-reach continuations',()=>{
  charts('button',[
    [100,0,0,98.58],[85.58,55.64],[68,61,54],
    [.00501,-.08783,-.03627],[94.87,.01,99.99,0.1],
    [84.66,85.81,36.17,30.2],[2.77,2.38,3.33,4.44]
  ]);
  charts('free',[
    [54.85,85.42,42.24,19.7],[.00456,-.01485,.00173,-.02507,-.07383],
    [79.12,8.27,4.5,8.1],[99.99,.01,37.48,59.5],[88.53,12.26,0,100],
    [77.9,77.92,79.96,81.16],[26.11,29.65,56.1,57.87],[-.07383,.07866]
  ]);
  for(const [id,code] of [['bift-C-R7','C-R7'],['ift-BTN-BB3','R2-F-R7'],['ift-BTN-BB3-jam','R2-F-R30']]){
    assert.ok(nodes[id].line[0].endsWith('-'+code));
  }
});

test('a missing response or hand cannot silently fall back to the article focus',()=>{
  const l=lesson('button');
  for(const focusByNode of [{'ift-BTN-BB3':'KP'},{'ift-SB':'77'}]){
    assert.throws(()=>readerData({...l,focusByNode}),/ift-/);
  }
});

test('a counterparty example points to a hand actually studied on the response, not a default pocket pair',()=>{
  for(const [name,reply,hand] of [
    ['button','ift-BTN-BB3','77'],['button','ift-BTN-BB3-jam','77'],
    ['free','bift-C-R7','KQs'],['free','bift-C-R7-R30','AJo']
  ]){
    const l=lesson(name);
    const doc=readerData(l).lesson;
    assert.equal(doc.examples[doc.nodeIds.indexOf(reply)],hand,reply);
    assert.ok(nodes[reply].hands[hand].reach>0);
    const md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(md.includes('/spot/'+reply+'/'+hand+'.md)'),reply);
  }
});

test('The 17bb BB catch uses the six preceding FT folds and a 17bb effective shove by the 26bb SB',()=>{
  const actual=nodes['t17687-BB-SB-jam'];
  const weights=seat.slice(0,7).map((s,j)=>{
    const d=nodes['t17687-'+s], code=s==='SB'?'R17':'F';
    assert.deepEqual(d.stacks,actual.stacks);
    assert.equal(d.line[0],Array(j).fill('F').join('-'));
    const i=d.actions.findIndex(a=>a.code===code);
    return +Object.values(d.hands).reduce((sum,r)=>sum+r.reach*r.freq[i]/r.freq.reduce((a,b)=>a+b,0),0).toFixed(3);
  });
  assert.deepEqual(weights,[1132.569,1088.344,887.317,940.939,1017.821,895.065,506.544]);
  const [a,b,,,c,d]=rows('catch',4);
  const [x,y,z,w]=rows('catch',5);
  const [u,v,p,q]=rows('catch',6);
  assert.ok(a>b&&c<d);
  for(const [base,composition,runout,final,tie,bust]of [[a,x,y,c,u,p],[b,z,w,d,v,q]]){
    assert.ok(Math.abs(base+composition+runout-final)<.02);
    assert.ok(Math.abs(100-final-tie/2-bust)<.02);
  }
});

test('a retained blind can be folded but is called at public precision only after BB folds to the effective shove',()=>{
  const id='ft-17530-BTN-SB-R11';
  const sb=nodes[id],bb=nodes[id+'-R12-BB'],last=nodes[id+'-R12-F'];
  assert.deepEqual([sb.parent,bb.parent,last.parent],['f17530-BTN',id,id+'-R12-BB']);
  assert.deepEqual([sb.depth,bb.depth,last.depth],[14,4,12]);
  assert.deepEqual(sb.actions.map(a=>a.freq),[.900452,.082013,.017535]);
  assert.equal(nodes['ft-17530-BTN-SB-R12'].actions[1].freq,.0993);
  const [aj,all]=[0,1].map(flag=>Object.entries(sb.hands).reduce((v,[name,d])=>
    v+(flag||name.startsWith('AJ')?d.reach*d.freq[2]:0),0));
  assert.deepEqual([aj,all].map(x=>+x.toFixed(2)),[13.98,23.25]);
  assert.deepEqual(bb.actions.map(a=>[a.code,a.freq]),[['F',.96128],['C',.03872]]);
  assert.deepEqual([bb.pot,last.pot,last.pot+1,3*bb.depth+1],[25,25,26,13]);
  assert.deepEqual(last.actions.map(a=>[a.code,a.freq]),[['F',0],['C',1]]);
  const live=Object.entries(last.hands).filter(([,v])=>v.reach>0);
  assert.equal(live.length,49);
  for(const [h,d] of live)assert.deepEqual(d.freq,[0,1],h);
  const [worst,x]=live.sort((a,b)=>a[1].ev[1]-b[1].ev[1])[0];
  assert.deepEqual([worst,x.ev[1]-x.ev[0]],['KJo',1.64223]);
});

test('CO hypothetically loses 25bb after the folded blinds have posted',()=>{
  const l=series.find(l=>l.id==='final-duel-cover');
  const n=nodes[l.nodeIds[0]], [, , ,hj,co,,sb,bb]=n.stacks;
  assert.equal(n.actions.find(a=>a.jam).code,'R'+hj);
  assert.equal(n.pot-2-1,1.5); // 2bb HJ open and 1bb table ante
  const remaining=[...l.feedback.matchAll(/(\d+(?:\.\d+)?)bb/g)].map(m=>+m[1]);
  assert.deepEqual(remaining.slice(0,3),[co-hj,bb-1,sb-.5]);
});

test('with both players starting on 30bb they can eliminate each other and the folded SB is still in the pot',()=>{
  const n=nodes['ift-BB-BTN'],reply=nodes['ift-BTN-BB3-jam'];
  assert.equal(n.stacks[7],n.stacks[5]);
  const cost=n.stacks[7]-1;
  assert.equal(reply.pot,n.pot+cost);
  const text=series.find(l=>l.id==='final-duel-button').sections[0].paragraphs.join('');
  const amounts=Array.from(text.matchAll(/(\d+(?:\.\d+)?)bb/g),m=>+m[1]);
  for(const x of [cost,n.stacks[5]-2,reply.pot+n.stacks[5]-2])assert.ok(amounts.includes(x),x+'bb');
});
