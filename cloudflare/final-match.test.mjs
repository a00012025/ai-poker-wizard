import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {seatOrder} from './study/notation.js';
import {baseline,comparison,featuredStrategy,selection,strategyLines,strategyPreset,strategyTables,strategyText} from './study/strategy-panel.js';

const tables=strategyTables().filter(t=>t.stage==='FT');
const table=id=>tables.find(t=>t.id==='t'+id);

test('an article opens the same action and price in its embedded panel and its strategy link',()=>{
  for(const [hero,villain,spot,hand,metric] of [[4,7,'CO','A9s','jam'],[7,4,'BB-CO-jam','AJo','call']]){
    const rotation={id:'t17468',hero,villain,metric:'bf'};
    const strategyStudy=['strategy',rotation.id,hero,villain,spot,hand,metric].join('/');
    const controls=featuredStrategy({rotation,focus:hand,strategyStudy});
    assert.deepEqual([controls.link,controls.pressureMetric],[strategyStudy,'bf']);
  }
});

test('opening comparisons without a matching direct link retain their own hand and metric',()=>{
  const article={rotation:{id:'t17636',hero:4,villain:7,metric:'rp'},focus:'A2o',bountyStudy:{metric:'fold'}};
  for(const strategyStudy of [undefined,'strategy/t17468/4/7/CO/A9s/jam']){
    assert.equal(featuredStrategy({...article,strategyStudy}).link,'strategy/t17636/4/7/CO/A2o/fold');
  }
});
const first=n=>n.line[0].split('-').filter(a=>a&&a!=='F').length===1;
const hideHtml=s=>s.replace(/<[^>]+>/g,'');
const path=(id,h,v,key,hand='all',action='call')=>['strategy','t'+id,String(h),String(v),key,hand,action];

test('all native first replies, including non-BB seats, are reachable once across eight-seat FT tables',()=>{
  const roots=Object.entries(nodes).filter(([,n])=>!n.board&&first(n)&&/^MTTGeneral_ICM8m(1000|200)PTFT$/.test(n.gametype));
  const byStack=new Map(tables.map(t=>[t.field+'/'+t.stacks,t]));
  for(const [id,n] of roots){
    const t=byStack.get((n.gametype.includes('8m200PT')?200:1000)+'/'+n.stacks);
    const menu=strategyLines(t);
    const choices=Object.keys(menu).filter(k=>menu[k]===id);
    assert.equal(choices.length,1,id);
    const h=seatOrder.indexOf(n.actor),v=n.line[0].split('-').findIndex(c=>c!=='F');
    assert.equal(strategyPreset(path(t.id.slice(1),h,v,choices[0]))?.spot,choices[0]);
  }
  assert.equal(strategyLines(table(17636))['CO-HJ'],'ft-17636-HJ-CO-R2');
  assert.equal(strategyLines(table(17468))['BTN-UTG+1'],'ft-17468-UTG+1-BTN-R2');
  assert.equal(strategyPreset([...path(17636,4,3,'CO-HJ'),'timeline']),null);
  assert.equal(selection(table(17636),4,3).spot,'CO-HJ');
  assert.equal(selection(table(17658),6,0).spot,'SB-UTG');
});

test('ChipEV control uses the same original price, opener, actor, prior folds and stacks, never Multi',()=>{
  const candidates=Object.entries(nodes).filter(([,n])=>!n.board&&n.gametype==='MTTGeneral_8m'&&first(n));
  // Derive the offered amount independently from the pot and blinds.
  function key(n){
    const i=n.line[0].split('-').findIndex(c=>c!=='F');
    const price=n.pot-(i===6?2:2.5);
    const cap=Math.min(n.stacks[i],Math.max(...n.stacks.slice(i+1)));
    return [n.stacks,n.actor,i,price,price===cap].join('/');
  }
  const byPrice=new Map(candidates.map(([id,n])=>[key(n),id]));
  for(const t of tables){
    for(const [spot,id] of Object.entries(strategyLines(t))){
      if(!first(nodes[id]))continue;
      assert.equal(baseline(t,spot),byPrice.get(key(nodes[id])),id);
    }
  }
  assert.equal(baseline(table(17658),'CO'),'f7979-CO');
  assert.equal(baseline(table(17636),'CO-HJ'),'od-8026-HJ-CO');
  assert.equal(baseline(table(17636),'BB-SB-jam'),'s17636-BB-SB-jam');
  assert.equal(baseline(table(17657),'BB-SB'),undefined);
  assert.equal(baseline(table(17658),'BB-SB'),undefined);
  assert.equal(baseline({...table(17636),field:200},'CO-HJ'),undefined);
  assert.equal(baseline({...table(17636),stacks:[...table(17636).stacks].reverse()},'CO-HJ'),undefined);
});

test('FT compare and Markdown explain the defending player’s actual risk and per-hand change',()=>{
  const addr=path(17636,4,3,'CO-HJ','A5s');
  const s=strategyPreset(addr);
  assert.equal(s?.spot,'CO-HJ');
  const md=strategyText(addr);
  const html=hideHtml(comparison(table(17636),4,3,true,s));
  for(const text of [html,md]){
    assert.match(text,/HJ.*2bb/);
    assert.match(text,/CO.*15bb/);
    assert.match(text,/8\.6(?:0)?\D.*14\.3/);
    assert.match(text,/A5s.*跟注.*12\.6.*百分點/);
    assert.doesNotMatch(text.replace(/https?:\S+/g,''),/\bRAI\b|F-F-|\bR2\b|undefined|NaN/);
  }
  assert.ok(md.includes('/spot/ft-17636-HJ-CO-R2/A5s.md')&&md.includes('/spot/od-8026-HJ-CO/A5s.md'));
  const equal=strategyText(path(17658,6,0,'SB-UTG'));
  assert.match(equal,/等碼.*13\.1/);
  const rare=strategyText(path(17636,7,6,'BB-limp'));
  assert.match(rare,/SB.*補盲.*0\.10/);
});

test('a missing control never displays a different SB price as the ChipEV response',()=>{
  const md=strategyText(path(17657,7,6,'BB-SB','A5s'));
  assert.match(md,/4bb/);
  assert.match(md,/沒有.*同價/);
  assert.ok(!md.includes('/spot/s17657-BB-SB/'));
  const link=path(17468,5,1,'BTN-UTG+1','44');
  assert.ok(strategyText(link).includes('/spot/ft-17468-UTG+1-BTN-R2/44.md'));
});

test('the selected duel points to the same defence and hand-free comparison in the pressure document',async()=>{
  const {visualText}=await import('./study/visual-text.js');
  const text=visualText(['pressure','t17636','4','3']);
  assert.ok(text.includes('/strategy/t17636/4/3/CO-HJ/all/call.md'));
  assert.ok(!visualText(['pressure','t17657','7','6']).includes('/strategy/t17657/7/6/BB-SB/all/'));
  assert.ok(!visualText(['pressure','t17636','5','0']).includes('/strategy/t17636/5/0/BTN/'));
});

test('BB cannot re-raise a heads-up SB shove. Missing raises differ from a legal 0% fold',()=>{
  const state=strategyPreset(path(17636,7,6,'BB-SB-jam','AA','raise'));
  const html=comparison(table(17636),7,6,true,state);
  assert.equal((html.split('<details')[0].match(/<b>—<\/b>/g)||[]).length,2);
  const text=strategyText(path(17636,7,6,'BB-SB-jam','AA','raise'));
  const row=text.split('\n').find(s=>s.includes('/spot/t17636-BB-SB-jam/AA.md'));
  assert.match(row,/0\.00% \| 100\.00% \| — \| —/);
});
