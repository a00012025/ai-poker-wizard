import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import matchups from './study/matchups.json' with {type:'json'};

test("unopened nonblind seats use no-limp trees, preserving flat calls and SB limps",()=>{
  let hasFlat=false;
  for(const [id,n] of Object.entries(nodes)){
    const opener=n.line[0].split('-').findIndex(a=>a.startsWith('R')||a==='C');
    if(opener===6 || opener===-1&&n.actor==='SB')continue;
    if(n.mode==='ChipEV'&&n.depth>=8&&n.depth<=25){
      if(new Set(n.stacks).size===1)assert.equal(n.gametype,'MTTMRonlyGeneral',id);
      else assert.equal(n.gametype,'MTTGeneral_8m',id);
    }
    if(opener===-1)assert.ok(!n.actions.some(a=>a.code==='C'&&a.freq>0),id);
    else if(n.actions.some(a=>a.code==='C'&&a.freq>0))hasFlat=true;
  }
  assert.ok(hasFlat && nodes['c20-SB'].actions.some(a=>a.code==='C'&&a.freq>0));
  for(const m of matchups)if(m.opener!=='SB'&&m.depth<=25)assert.equal(m.gametype,'MTTMRonlyGeneral');
});

test("depth study covers every nonblind RFI position without crossing trees",()=>{
  for(const depth of [2,3,4,5,6,7,8,9,10,12,14,17,20,25,30,35,40,50,60,80,100]){
    for(const seat of nodes['c30-UTG'].positions.slice(0,-2)){
      const n=nodes['c'+depth+'-'+seat];
      assert.ok(n,depth+' '+seat);
      assert.equal(n.actor,seat);
      assert.equal(n.depth,depth);
    }
  }
  for(const [id,n] of Object.entries(nodes)){
    if(n.parent)assert.equal(nodes[n.parent].gametype,n.gametype,id);
  }
});

test("the depth ladder distinguishes a single hand from the whole range", async()=>{
  const {parts}=await import('./study/opening-strategy.js');
  const n=nodes["c30-UTG"];
  assert.ok(Math.abs(parts(n).fold-.80981)<.001);
  assert.equal(parts(n,"22").fold,1);
  assert.ok(parts(nodes["c30-SB"]).limp>.5);
  assert.equal(parts(n,"missing"),null);
});

test('hands outside the EV selection follow the grid across positions',async()=>{
  const {parts}=await import('./study/opening-strategy.js');
  const n=nodes['c30-UTG'];
  assert.equal(parts(n,'72o')?.fold,1);
  assert.equal(parts(n,'KK')?.open,1);
  for(const hand of Object.keys(n.mixes)){
    const p=parts(n,hand);
    assert.ok(Math.abs(Object.values(p).reduce((a,b)=>a+b)-1)<.001);
  }
});

test('each starting hand in an equal-stack first decision includes its solver mix and EV for every action',async()=>{
  const {matrixCells}=await import('./study/evidence.js');
  const {depths}=await import('./study/ladder.js');
  for(const d of depths)for(const seat of nodes['c30-UTG'].positions.slice(0,-1)){
    const n=nodes['c'+d+'-'+seat];
    for(const {name} of matrixCells(n)){
      const sample=n.hands[name];
      assert.ok(sample,seat+' '+d+'bb '+name);
      assert.equal(sample.freq.length,n.actions.length);
      assert.equal(sample.ev.length,n.actions.length);
      assert.ok(sample.ev.every(Number.isFinite));
    }
  }
});
