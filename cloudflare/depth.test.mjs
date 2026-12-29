import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import approachDepths from './study/approach-depths.json' with {type:'json'};
import finalActions from './study/final-actions.json' with {type:'json'};
import fields from './study/field-tables.json' with {type:'json'};
import matchups from './study/matchups.json' with {type:'json'};

test("unopened nonblind seats use no-limp trees, preserving flat calls and SB limps",()=>{
  let hasFlat=false;
  for(const [id,n] of Object.entries(nodes)){
    const opener=n.line[0].split('-').findIndex(a=>a.startsWith('R')||a==='C');
    if(opener===6 || opener===-1&&n.actor==='SB')continue;
    if(n.mode==='ChipEV'&&n.depth>=8&&n.depth<=25){
      const singleSize=[fields,finalActions,approachDepths].some(book=>Object.hasOwn(book,id));
      const asymmetric=new Set(n.stacks).size>1;
      assert.equal(n.gametype,singleSize||asymmetric?'MTTGeneral_8m':'MTTMRonlyGeneral',id);
    }
    if(opener===-1)assert.ok(!n.actions.some(a=>a.code==='C'&&a.freq>0),id);
    else if(n.actions.some(a=>a.code==='C'&&a.freq>0))hasFlat=true;
  }
  assert.ok(hasFlat && nodes['c20-SB'].actions.some(a=>a.code==='C'&&a.freq>0));
  for(const m of matchups)if(m.opener!=='SB'&&m.depth<=25)assert.equal(m.gametype,'MTTMRonlyGeneral');
});

test('a Single Size opening slice needs seven reachable first-in ranges from the same exact solution',async()=>{
  const {indexSingleOpenings}=await import('./study/opening-book.js');
  const fixture={};
  const seats=nodes['c30-UTG'].positions.slice(0,-1);
  for(const [i,seat] of seats.entries()){
    fixture['f42-'+seat]={...nodes['c17-'+seat],depth:16,stacks:Array(8).fill(16),
      gametype:'MTTGeneral_8m',parent:i?'f42-'+seats[i-1]:null};
  }
  assert.deepEqual([...indexSingleOpenings(fixture)],[[16,'f42']]);
  const btn=fixture['f42-BTN'];
  for(const [issue,edit] of Object.entries({
    'missing seat':null,
    'different family':{gametype:'MTTMRonlyGeneral'},
    'different format':{mode:'ICM'},
    'wrong parent':{parent:'f84-CO'},
    'asymmetric stack':{stacks:[16,16,15,16,16,16,16,16]},
    'not first in':{line:['F-F-F-F-R2','','']},
    'can open limp':{actions:[btn.actions[0],{code:'C',freq:0},btn.actions[2]]},
    'never folds':{actions:[{code:'F',freq:0},...btn.actions.slice(1)]},
    'no reachable AA':{mass:[0,...btn.mass.slice(1)]},
    'missing AA decision':{grid:'-'+btn.grid.slice(1)},
  })){
    const rows={...fixture,'f84-BTN':btn,'f42-BTN':edit&&{...btn,...edit}};
    assert.equal(indexSingleOpenings(rows).size,0,issue);
  }
});

test("depth study covers every nonblind RFI position without crossing trees",async()=>{
  const {depths}=await import('./study/ladder.js');
  assert.deepEqual(depths,[2,3,4,5,6,7,8,9,10,12,14,17,20,25,30,35,40,50,60,80,100]);
  for(const depth of depths){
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

test('all complete supplemental openings are searchable by exact table and hand',async()=>{
  const {bookDepths,openingID}=await import('./study/opening-book.js');
  const {classes}=await import('./study/hand-classes.js');
  const seats=nodes['c30-UTG'].positions.slice(0,-1);
  const published=[];
  const available={...fields,...finalActions,...(await import('./study/cold-actions.json',{with:{type:'json'}})).default};
  for(const [id,first] of Object.entries(available)){
    if(first.actor!=='UTG'||first.line[0]||first.mode!=='ChipEV'||new Set(first.stacks).size!==1)continue;
    const stem=id.slice(0,-'-UTG'.length);
    if(!seats.every(p=>available[stem+'-'+p]))continue;
    published.push(first.depth);
    for(const seat of seats){
      const key=stem+'-'+seat;
      const n=available[key];
      assert.equal(openingID('single',first.depth,seat),key);
      assert.equal(n.gametype,'MTTGeneral_8m',key);
      if(seat!=='SB')assert.ok(!n.actions.some(a=>a.code==='C'),key);
      assert.equal(Object.keys(n.hands).length,169,key);
      for(const [i,hand] of classes.entries()){
        const row=n.hands[hand];
        assert.ok(row?.reach>0,key+' '+hand);
        assert.equal(Math.round(row.reach*100),n.mass[i],key+' '+hand);
        assert.equal(row.freq.length,n.actions.length,key+' '+hand);
        assert.equal(row.ev.length,n.actions.length,key+' '+hand);
        assert.ok(row.freq.every(x=>x>=0&&x<=1),key+' '+hand);
        assert.ok(row.ev.every(Number.isFinite),key+' '+hand);
        // Single Size frequencies are individually rounded to four decimals.
        assert.ok(Math.abs(row.freq.reduce((a,b)=>a+b,0)-1)<=n.actions.length*.00005+Number.EPSILON,key+' '+hand);
      }
    }
  }
  assert.deepEqual(published.sort((a,b)=>a-b),[10,11,13,15,16,19,20,22,25,26,28,30,32,35,38,40,45,50,55,60,70,130,160,200]);
  assert.deepEqual(bookDepths('single'),published);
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

test('the 50bb final-table control opens at 2bb and keeps the multi-size UTG hand separate',async()=>{
  const {indexSingleOpenings,openingID}=await import('./study/opening-book.js');
  const {ladderText}=await import('./study/ladder.js');
  const id=openingID('single',50,'UTG');
  assert.equal(id,'ft-8033-UTG');
  assert.equal(openingID('multi',50,'UTG'),'c50-UTG');
  assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','R2','RAI']);
  assert.equal(nodes[id].hands.A5s.ev[1],.15498);
  assert.ok(!nodes['c50-UTG'].actions.some(a=>a.code==='R2'));
  const rows={...finalActions};
  delete rows['ft-8033-CO'];
  assert.ok(!indexSingleOpenings(rows).has(50));
  assert.match(ladderText(['ladder','UTG','50','A5s','single']),/開到 2bb/);
});
