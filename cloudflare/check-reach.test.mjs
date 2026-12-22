import test from 'node:test';
import assert from 'node:assert/strict';
import {matchups} from './study/matchups.js';
import {visualText} from './study/visual-text.js';
import {reportPreset} from './study/links.js';
import matches from './study/matchups.json' with {type:'json'};

function panel(path){
  const el={};
  matchups(el,reportPreset('matchups/'+path));
  return el.innerHTML;
}

test('The IP 4bet summary follows the actual zero-check flop and cannot enter a complete matrix',()=>{
  const path='50/4bet/UTG/LJ/ip/all',view=panel(path);
  assert.match(view,/data-checked-flops/);
  assert.match(view,/1,754/);
  assert.match(view,/22,088/);
  assert.match(view,/50\.7%/);
  assert.match(view,/3\.45bb/);
  assert.match(view,/8\.6bb/);
  assert.match(view,/A❤️A🔷4❤️/);
  assert.doesNotMatch(view,/data-spread-panel|尚未收錄|翻前已全下/);
  const matrix=view.match(/<button [^>]*data-pair="UTG:LJ"[^>]*>/);
  assert.ok(!matrix||!matrix[0].includes('50.7%'));
  assert.equal(matches.find(m=>m.depth===50&&m.pot==='4bet'&&m.opener==='UTG'&&m.defender==='LJ').ip.status,'incomplete');
  const md=visualText(['report',...path.split('/')]);
  assert.match(md,/50\.71%/);
  assert.match(md,/22,088/);
  assert.doesNotMatch(md,/undefined|NaN|spread\//);
  assert.doesNotMatch(md.replace(/\]\(https?:\/\/[^)]+\)/g,']'),/F-F-|\bRAI\b/);
  const links=[...md.matchAll(/\]\((https:\/\/app\.gtowizard\.com\/[^)]+)\)/g)].map(([,s])=>new URL(s).searchParams);
  assert.deepEqual(links.map(q=>q.get('board')),['AhAd4h','QhQd4h']);
  assert.deepEqual(links.map(q=>q.get('flop_actions')??''),['','X']);
  for(const params of links)assert.equal(params.get('preflop_actions'),'R2.3-F-R6.9-F-F-F-F-F-R16-C');
  assert.equal(reportPreset('matchups/'+path+'/spread/high'),undefined);
});

test('Only the family that lost a board changes denominator. The original OOP view remains intact',()=>{
  const path='50/4bet/UTG/LJ/';
  const ip=visualText(['report',...path.split('/').slice(0,4),'ip','pairHigh','eq']);
  for(const v of ['48.94%','119','1,428','A❤️A🔷4❤️'])assert.ok(ip.includes(v),v);
  const other=panel(path+'ip/king');
  assert.doesNotMatch(other,/A❤️A🔷4❤️/);
  const oop=panel(path+'oop/all');
  assert.doesNotMatch(oop,/data-checked-flops/);
  assert.match(oop,/22,100/);
});

test('Coverage shortcuts preserve a missing request and offer only live alternatives without assigning it another table',()=>{
  const el={};
  matchups(el,{depth:35,opener:'UTG',defender:'LJ',pot:'4bet',role:'ip',family:'all'});
  assert.doesNotMatch(el.innerHTML,/class="report-figure"|data-checked-flops/);
  assert.match(el.innerHTML,/data-depth="80"/);
  assert.match(el.innerHTML,/UTG vs LJ/);
});

test('Depth comparison keeps both seats, pot, role, family and metric while opening a second price',()=>{
  const path='35/SRP/BTN/BB/ip/pairHigh/small';
  const html=panel(path);
  const depth=html.match(/<section class="match-depth"[\s\S]*?<\/section>/)?.[0];
  assert.ok(depth);
  const rows=matches.filter(m=>m.pot==='SRP'&&m.opener==='BTN'&&m.defender==='BB'&&m.ip.groups?.pairHigh);
  assert.equal(depth.match(/data-sweep=/g).length,rows.length);
  for(const m of rows)assert.ok(depth.includes('data-sweep="'+m.depth+'"'));
  assert.doesNotMatch(depth,/data-sweep="60"/);
  assert.match(depth,/小注率/);
});
