import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sliceStudy,applySlice} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';
import {toolAssets} from './study/tool-assets.js';
import pressure from './study/approach-pressure.json' with {type:'json'};
import {strategyTables} from './study/strategy-panel.js';
import nodes from './study/data.js';
import {openingDepthTables} from './study/approach-defences.js';
import {approachState,approachPath,moveApproach,inspectApproach,approachIds,metricName} from './study/approach-model.js';
import {approachText,priceNote} from './study/approach-text.js';

const parts=(track,spot,metric='raise')=>['approach',track,spot,'152','A9o',metric,'chip'];

test('the stage comparison receives its own pressure records with the original lazy ICM menu',()=>{
  const files={'icm.json':[{id:'other'}],'approach-pressure.json':pressure};
  const {index,data}=sliceStudy(files);
  const read=key=>unpackStudy(data.slice(...index[key]));
  const [head,...assets]=toolAssets('approach');
  const menu=read(head);
  assert.deepEqual(menu['approach-pressure.json'],[]);
  for(const key of assets)applySlice(menu,read(key));
  assert.equal(menu['approach-pressure.json'].length,20);
  assert.deepEqual(menu['icm.json'],files['icm.json']);
  assert.deepEqual(menu['approach-pressure.json'],files['approach-pressure.json']);
  assert.equal(index['approach-pressure'],undefined);
  assert.equal(strategyTables().some(t=>pressure.some(extra=>extra.id===t.id)),false);
});

test('UTG at twenty blinds compares the actual Single Size decision at exactly four ICM stages',()=>{
  const route=parts('equal20','UTG');
  const state=approachState(route);
  assert.ok(state);
  assert.deepEqual(approachIds(route),['ft-7927-UTG','ic-9634-UTG','ic-11559-UTG','ic-9649-UTG','ic-11571-UTG']);
  const {current,reference}=inspectApproach(state);
  assert.equal(current.rate,1);
  assert.equal(current.total,.183664);
  assert.equal(reference.rate,.0838);
  assert.equal(reference.total,.171926);
  assert.equal(current.opponent,'BB');
  assert.equal(current.table.id,'t11571');
  assert.equal(current.rp,pressure.find(t=>t.id==='t11571').rp[7]);
  assert.equal(approachState(route.with(3,'750')),null);
  const other=moveApproach(state,{track:'equal25'});
  assert.equal(approachPath(other),parts('equal25','UTG').join('/'));
  assert.equal(other.current.id,'ic-11596-UTG');
  assert.equal(other.reference.id,'ft-7930-UTG');
});

test('the open price and BB response stay linked at 2.1bb and behind two different SB prices',()=>{
  const open=approachState(parts('equal50','CO'));
  assert.ok(open);
  assert.equal(metricName('raise',open.current.node,open.points),'開到 2.1bb');
  const bb=inspectApproach(moveApproach(open,{spot:'BB-CO',metric:'call'}));
  assert.equal(bb.reference.id,'ft-8033-CO-BB-R2p1');
  assert.equal(bb.current.id,'ic-11883-CO-BB-R2p1');
  assert.equal(bb.current.node.parent,open.current.id);
  assert.equal(bb.current.opponent,'CO');
  assert.equal(bb.current.rp,pressure.find(t=>t.id==='t11883').rp[60]);
  const text=approachText(parts('equal50','BB-CO','call'));
  for(const word of ['CO 開到 2.1bb','Single Size','BB 對 CO','CO 對 BB'])assert.ok(text.includes(word),word);
  assert.doesNotMatch(text,/undefined|NaN|F-F-/);
  const sb=inspectApproach(moveApproach(open,{spot:'SB'}));
  assert.equal(sb.priceChange,true);
  assert.equal(metricName('raise',sb.current.node,sb.points),'非全下加注');
  assert.match(priceNote(sb),/3\.5bb.*2\.5bb/);
  assert.equal(metricName('call',sb.current.node,sb.points),'limp');
});

test('each new depth keeps the correct eight seats, price and BB opponent at every stage',()=>{
  const positions=['UTG','UTG+1','LJ','HJ','CO','BTN','SB'];
  const steps=['chip','250','180','160','152'];
  const smallPrices={
    20:[3,3,3.5,3,3],25:[3,3,3.5,3,3],35:[3,3,4,3,3],
    40:[3,3,3.5,3,2],50:[3.5,3.5,3.5,2.5,2.5],
  };
  for(const d of [20,25,35,40,50])for(const seat of positions){
    const track='equal'+d;
    const open=approachState(parts(track,seat));
    assert.deepEqual(open.points.map(p=>p.step),steps);
    const prices=seat==='SB'?smallPrices[d]:steps.map(()=>
      seat==='BTN'&&d>=40||seat==='CO'&&d===50?2.1:2);
    for(const [i,{node}] of open.points.entries()){
      assert.deepEqual(node.stacks,Array(8).fill(d));
      assert.equal(node.actor,seat);
      assert.equal(node.line[0],Array(positions.indexOf(seat)).fill('F').join('-'));
      const live=node.actions.filter(a=>a.code.startsWith('R')&&!a.jam&&a.freq>0);
      assert.deepEqual(live.map(a=>a.code),['R'+prices[i]]);
    }
    if(!['UTG','CO','BTN'].includes(seat))continue;
    const back=moveApproach(open,{spot:'BB-'+seat,metric:'call'});
    assert.deepEqual(back.points.map(p=>p.step),steps);
    assert.deepEqual(back.sides,open.sides);
    assert.equal(back.sides.length,2);
    for(const [i,{node}] of back.points.entries()){
      assert.equal(node.parent,open.points[i].id);
      assert.equal(node.actor,'BB');
      assert.equal(node.line[0],positions.map(s=>s===seat?'R'+prices[i]:'F').join('-'));
    }
  }
});

test('a seat facing a three-bet cannot turn into an unrelated opening on a depth change',()=>{
  const three=approachState(parts('equal','BTN-BB3','call'));
  assert.ok(three);
  assert.ok(three.absent.includes('equal50'));
  assert.equal(moveApproach(three,{track:'equal50'}),three);
  for(const key of ['SB-BTN','BTN-BB3','BB-BTN4','BTN-reply-2.1-9.97','BB-BTN-jam']){
    assert.equal(approachState(parts('equal50',key,'call')),null);
  }
});

test('missing, ambiguous, multi-size and unreachable blind replies cannot enter a Single Size timeline',()=>{
  const id='ft-8033-CO',reply=id+'-BB-R2p1';
  const open=nodes[id],bb=nodes[reply];
  const preset=pressure.find(t=>t.id==='t11883');
  const get=(n,more={})=>openingDepthTables({[id]:open,[reply]:n,...more},[preset])[0].chipLines['BB-CO'];
  assert.equal(get(bb),reply);
  assert.equal(get(bb,{duplicate:bb}),undefined);
  assert.equal(get(bb,{duplicate:open}),undefined);
  for(const node of [{...bb,parent:null},{...bb,gametype:'MTTGeneral'},{...bb,stage:'FT'},
    {...bb,line:['F-F-F-F-R2-F-F','','']},{...bb,stacks:bb.stacks.with(7,40)}]){
    assert.equal(get(node),undefined);
  }
  const unreachable={...open,actions:open.actions.map(a=>a.code==='R2.1'?{...a,freq:0}:a)};
  assert.equal(get(bb,{[id]:unreachable}),undefined);
});

test('an opening and its matched BB decision preserve both stages and only load the active side',()=>{
  const state=approachState([...parts('equal50','BB-CO','call').with(6,'180'),'changes']);
  assert.deepEqual(state.sides?.map(s=>[s.spot,s.title]),[
    ['CO','CO 開池'],['BB-CO','BB 面對 CO 開到 2.1bb'],
  ]);
  const open=moveApproach(state,{spot:'CO'});
  assert.equal(approachPath(open),'approach/equal50/CO/152/A9o/raise/180/changes');
  assert.equal(approachIds(approachPath(open).split('/')).length,5);
  assert.ok(open.points.every(p=>p.node.actor==='CO'));
  const adjusted=moveApproach(open,{hand:'QJo',step:'160'});
  const back=moveApproach(adjusted,{spot:'BB-CO'});
  assert.equal(approachPath(back),'approach/equal50/BB-CO/160/QJo/call/180/changes');
  const manual=moveApproach(open,{metric:'fold'});
  assert.equal(moveApproach(manual,{spot:'BB-CO'}).metric,'fold');
});

test('thirty-blind SB links point to the observed raise and limp, never a reraise or an unrelated price',()=>{
  const start=approachState(parts('equal','SB','call'));
  assert.deepEqual(start.sides?.map(s=>s.spot),['SB','BB-SB','BB-limp']);
  const raised=moveApproach(start,{spot:'BB-SB'});
  assert.equal(raised.sides[1].title,'BB 面對 SB 開到 3.5bb');
  assert.equal(raised.current.node.parent,start.current.id);
  const earlier=moveApproach(raised,{step:'180'});
  assert.equal(earlier.sides[1].title,'BB 面對 SB 開到 4.5bb');
  const limp=moveApproach(earlier,{spot:'BB-limp'});
  assert.equal(limp.sides[2].title,'BB 面對 SB limp');
  assert.equal(limp.current.id,'t10237-BB-limp');
  assert.equal(metricName(limp.metric,limp.current.node,limp.points),'過牌');
  for(const spot of ['BB-BTN4-jam','BTN-BB3','SB-BTN']){
    const other=approachState(parts('equal',spot,'call'));
    assert.deepEqual(other.sides,[]);
  }
});

test('copied comparisons point to the same hand and stages from both sides, with no unsupported links',()=>{
  const route=parts('equal50','CO').with(6,'180').concat('changes');
  const text=approachText(route);
  assert.ok(text.includes('[BB 面對 CO 開到 2.1bb](https://ai-poker-wizard.app/study/approach/equal50/BB-CO/152/A9o/raise/180/changes)'));
  const sb=approachText(parts('equal','SB','call'));
  for(const key of ['BB-SB','BB-limp'])assert.ok(sb.includes('/approach/equal/'+key+'/152/A9o/call/chip)'));
  const response=approachText(parts('equal','BB-limp','call'));
  assert.ok(response.includes('/approach/equal/SB/152/A9o/call/chip)'));
  assert.doesNotMatch(approachText(parts('equal','SB-BTN','call')),/\[BB 面對/);
});
