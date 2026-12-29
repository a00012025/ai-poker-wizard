import test from 'node:test';
import assert from 'node:assert/strict';
import selectedFlops from './study/selected-flops.json' with {type:'json'};
import charts from './study/equity.json' with {type:'json'};
import reports from './study/flops-data.json' with {type:'json'};
import matches from './study/matchups.json' with {type:'json'};
import {matchupRoutes} from './study/report-routes.js';
import nodes from './study/data.js';
import {familyExplorerText} from './study/family-explorer.js';
import {equityNote,fractionalRange} from './study/equity-note.js';

// Fail exactly where an unloaded slice would have been accessed. Metadata
// stays available so index, links and the caution on a rare check still work.
function withhold(t,item,field,id){
  const descriptor=Object.getOwnPropertyDescriptor(item,field);
  Object.defineProperty(item,field,{get(){throw Error('Unloaded '+field+' at '+id)}});
  const restore=()=>Object.defineProperty(item,field,descriptor);
  t.after(restore);
  return restore;
}

test('board previews and the family index need no lesson hand matrices',async t=>{
  for(const id of Object.keys(charts))withhold(t,nodes[id],'hands',id);
  const loadReport=withhold(t,reports,'30-BTN-ip','flops-data');
  const {preview,familyIndex}=await import('./study/families.js');
  assert.ok(preview('7d6c5c'));
  loadReport();
  const el={querySelector(){return {}}};
  familyIndex(el);
  assert.ok(el.innerHTML.includes(preview('7d6c5c')));
  assert.equal(el.innerHTML.match(/href="#family-/g).length,13);
});

test('a range-only comparison keeps the rare-check disclosures without either seat’s rows',t=>{
  const paths=['aceDry','king'].map(f=>['compare-flops','board','f80-co-btn',f,'ip','all']);
  const expected=paths.map(familyExplorerText);
  const thin='f80-co-btn-Ks7d2h-X',ordinary='c30-SB-Ad6s2h-X';
  assert.ok(equityNote(thin).thin);
  assert.equal(equityNote(ordinary).thin,'');
  for(const [id,scene] of Object.entries(charts)){
    for(const player of Object.values(scene.players)){
      player.thin=fractionalRange(player.rows);
      t.after(()=>{delete player.thin});
      withhold(t,player,'rows',id);
    }
    withhold(t,nodes[id],'hands',id);
  }
  assert.deepEqual(paths.map(familyExplorerText),expected);
});

test('tree links resolve against report metadata before the full matrices arrive',async t=>{
  const full=matches.splice(0);
  const entry=full.find(m=>m.opener==='UTG+1'&&m.defender==='BB'&&m.depth===30&&m.pot==='SRP');
  const routes=matchupRoutes(full),route=routes[full.indexOf(entry)];
  Object.defineProperty(matches,'$routes',{configurable:true,value:routes});
  t.after(()=>{
    delete matches.$routes;
    matches.splice(0,matches.length,...full);
  });
  const {pathFor,reportFor,reportPreset}=await import('./study/links.js?delayed-matches');
  const caller=pathFor(entry);
  assert.deepEqual(JSON.parse(JSON.stringify(routes)),routes);
  for(const [i,row] of routes.entries())for(const role of ['oop','ip']){
    assert.equal(row[role].actor,full[i][role].actor);
    assert.deepEqual(Object.keys(row[role].groups??{}),Object.keys(full[i][role].groups??{}));
    assert.equal(row[role].status,full[i][role].status);
  }
  assert.equal(reportFor(caller),route);
  assert.equal(reportPreset('matchups/30/SRP/UTG+1/BB/ip/aceDry')?.opener,'UTG+1');
  matches.push(...full);
  assert.equal(reportFor(caller),entry);
});

for(const [axis,role,hand,combo] of [['board','ip','QQ','QsQc'],['spot','oop','98s','']]){
  test('text on the '+axis+' axis only needs the displayed '+role+' decision rows',t=>{
    const path=['compare-flops',axis,'c30-BTN','run',role,hand,...(combo?[combo]:[])];
    const expected=familyExplorerText(path);
    const selected=charts['c30-BTN-7d6c5c'];
    let count=0;
    for(const [id,scene] of Object.entries(charts)){
      // An extra single-board example (e.g. HJ vs BTN 3bet at 50bb)
      // shares the physical flop, but has no row in the full 13-board study.
      const visible=!Object.hasOwn(selectedFlops,id)&&scene.board.length===6&&
        scene.line[1]===(role==='ip'?'X':'')&&
        (axis==='board'?scene.board===selected.board:
          scene.depth===selected.depth&&scene.line[0]===selected.line[0]);
      if(visible){count++;continue}
      withhold(t,nodes[id],'hands',id);
      for(const player of Object.values(scene.players))withhold(t,player,'rows',id);
    }
    assert.equal(count,axis==='board'?12:13);
    assert.ok(expected.includes('/study/equity/'));
    assert.equal(familyExplorerText(path),expected);
  });
}
