import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import {events} from './study/notation.js';
import {strategyRows} from './study/evidence.js';
import {steps,treeText} from './study/journey.js';
import {preflopEdge,preflopIndex} from './study/preflop-index.js';
import {drill,extraPreset,extraText} from './study/extra.js';
import {sliceStudy} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const anchor='sq30-CO-BTN-BB';
const continuation='x-MTTGeneral-80.0-F-F-R2.3-F-F-F-C';
const minimum=new Map([[30,56],[35,3],[40,0],[50,6],[60,0],[80,1],[100,1]]);
const books=new Map();
for(const [id,n] of Object.entries(nodes)){
  if(n.board||n.gametype!=='MTTGeneral'||n.mode!=='ChipEV'||!minimum.has(n.depth)||n.stacks.some(d=>d!==n.depth))continue;
  const active=events(n).filter(a=>a.code!=='F');
  if(active.length!==2||active[0].jam||active[1].code!=='C')continue;
  const key=[active[0].seat,active[1].seat,n.actor].join('/');
  if(!books.has(key))books.set(key,[]);
  books.get(key).push({id,depth:n.depth,price:Number(active[0].code.slice(1))});
}
for(const rows of books.values())rows.sort((a,b)=>a.depth-b.depth);

test('every published squeeze seat has all 169 hands and the correctly priced flat-call parent',()=>{
  assert.equal(books.size,56);
  const counts=new Map();
  for(const [seats,rows] of books){
    const [open,flat,actor]=seats.split('/');
    assert.equal(new Set(rows.map(r=>r.depth)).size,rows.length,seats);
    for(const {id,depth,price} of rows){
      counts.set(depth,(counts.get(depth)??0)+1);
      assert.ok(preflopIndex.extras.sq.has(id),id);
      const n=nodes[id];
      assert.equal(price,depth===30?2.1:depth===35?2.2:2.3,id);
      assert.equal(n.actor,actor);
      assert.equal(n.parent,`d${depth}-${open}-${flat}-2`);
      assert.ok(preflopEdge(nodes[n.parent],n),id);
      assert.ok(steps(n.parent).some(step=>step.id===id&&step.code==='C'&&step.actor===actor),id);
      assert.equal(Object.keys(n.hands).length,169,id);
      for(const hand of classes){
        const selected=strategyRows(n,hand);
        assert.ok(selected?.every(s=>Number.isFinite(s.ev)&&Number.isFinite(s.loss)&&s.freq>=0&&s.freq<=1),id+' '+hand);
        assert.ok(Math.abs(selected.reduce((a,b)=>a+b.freq,0)-1)<.00005,id+' '+hand);
      }
    }
  }
  for(const [depth,floor] of minimum)assert.ok((counts.get(depth)??0)>=floor,depth+'bb');
});

test('depth switches hold all three seats fixed across legacy and later branches, excluding returns and asymmetric stacks',()=>{
  for(const rows of books.values()){
    const group=drill('sq',rows[0].id);
    assert.deepEqual(group.depths,rows);
    for(const r of rows)assert.equal(group.change('setup',r.depth+'bb'),r.id);
  }
  assert.ok(drill('sq',continuation).depths.some(d=>d.depth===100));
  for(const id of [anchor+'-jam',anchor+'-jam-F','as30-SB-sq','sqi25a-BTN-SB']){
    assert.deepEqual(drill('sq',id).depths,[]);
  }
});

test('the share document distinguishes one hand from its range and links only the same three seats and hand',()=>{
  const doc=extraText(['extra','sq',anchor,'A7o']);
  assert.match(doc,/加到 8\.8bb \| 5\.10% \| 75\.50% \| 0\.248/);
  assert.ok(doc.includes('/spot/d30-CO-BTN-2/A7o.md'));
  assert.ok(doc.includes('/extra/sq/'+anchor+'-jam/A7o.md'));
  assert.ok(doc.includes('/extra/sq/sq50-CO-BTN-BB/A7o.md'));
  assert.match(doc,/2\.3bb.*10\.4bb.*18\.00%/);
  assert.ok(!doc.includes('/extra/sq/sq50-CO-BTN-SB/'));
  const linked=treeText(['tree',continuation,'32o']);
  assert.match(linked,/LJ 開到 2\.3bb.*SB 跟注.*輪到 BB/);
  assert.match(linked,/32o/);
  const deep=extraText(['extra','sq',continuation,'32o']);
  assert.match(deep,/加到 11\.5bb .* -1\.055/);
  assert.ok(deep.includes('/extra/sq/x-MTTGeneral-100.0-F-F-R2.3-F-F-F-C/32o.md'));
  assert.equal(extraPreset(['extra','sq',continuation,'32o'])?.id,continuation);
});

test('an opening or ordinary 3bet slice never carries squeeze EVs, and one depth sweep excludes unrelated openers',()=>{
  const ids=[anchor,'sq50-CO-BTN-BB',continuation,'c30-BTN-BB3','d30-CO-BTN-2',anchor+'-jam','sq30-LJ-HJ-BTN'];
  const source={'nodes.json':Object.fromEntries(ids.map(id=>[id,nodes[id]]))};
  const {data,index,chunks}=sliceStudy(source);
  assert.equal(chunks[ids[1]],chunks[anchor]);
  for(const id of ids.slice(2))assert.notEqual(chunks[id],chunks[anchor]);
  const picked=unpackStudy(data.slice(...index[chunks[anchor]]))['nodes.json'];
  assert.deepEqual(Object.keys(picked),ids.slice(0,2));
  assert.deepEqual(picked[anchor].hands.A7o,{reach:12,freq:[0,.245,.755,0],ev:[0,.246,.248,.025]});
});
