import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import {events} from './study/notation.js';
import {strategyRows} from './study/evidence.js';
import {steps,treeText} from './study/journey.js';
import {preflopEdge,preflopIndex} from './study/preflop-index.js';
import {drill,extraPreset,extraText} from './study/extra.js';
import {squeezeComparison} from './study/squeeze-compare.js';
import {sliceStudy} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const anchor='sq30-CO-BTN-BB';
const continuation='x-MTTGeneral-80.0-F-F-R2.3-F-F-F-C';
const shortDepths=new Map([[8,1],[9,3],[10,3],[12,1],[14,4],[17,1],[20,6],[25,6]]);
const minimum=new Map([...shortDepths,[30,56],[35,3],[40,0],[50,6],[60,0],[80,1],[100,1]]);
const books=new Map();
for(const [id,n] of Object.entries(nodes)){
  const game=shortDepths.has(n.depth)?'MTTMRonlyGeneral':'MTTGeneral';
  if(n.board||n.gametype!==game||n.mode!=='ChipEV'||!minimum.has(n.depth)||n.stacks.some(d=>d!==n.depth))continue;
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
      assert.equal(price,depth<=20?2:depth<=30?2.1:depth===35?2.2:2.3,id);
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

test('an unavailable depth cannot silently move the caller from BTN to SB',()=>{
  const group=drill('sq',anchor);
  assert.ok(group.choices.setup.includes('8bb'));
  assert.equal(group.change('setup','8bb'),null);
  assert.equal(group.change('setup','20bb'),'sq20-CO-BTN-BB');
});

test('short trees distinguish an unavailable non-all-in squeeze from an unused legal size at the same stack',()=>{
  const short='sq20-CO-BTN-BB';
  const doc=extraText(['extra','sq',short,'A5s']);
  const row=(text,d)=>text.split('\n').find(l=>l.startsWith('| ['+d+'bb]'));
  assert.match(row(doc,20),/短碼樹.*2bb.*未提供.*全下 100\.00%/);
  assert.doesNotMatch(row(doc,20),/加到/);
  assert.match(row(doc,25),/短碼樹.*2\.1bb.*加到 7\.6bb 0\.00%.*全下 100\.00%/);
  assert.match(row(doc,30),/一般樹.*2\.1bb.*加到 8\.8bb/);
  assert.match(row(extraText(['extra','sq','sq20-BTN-SB-BB','A5s']),20),/短碼樹.*2bb.*加到 6bb 0\.00%/);
  assert.match(row(extraText(['extra','sq','x-MTTMRonlyGeneral-25.0-F-F-F-F-R2.1-F-C','A5s']),25),/未提供.*全下 100\.00%/);
  assert.doesNotMatch(doc.replace(/\(https:[^)]*\)/g,''),/MTTMRonlyGeneral|MTTGeneral|RAI|R7\.6/);
});

test('different action menus can explain an apparent jump without turning unavailable actions into zero EV',()=>{
  const short='x-MTTMRonlyGeneral-17.0-F-F-F-R2-F-C';
  const {depths}=drill('sq',short);
  assert.ok(depths.some(d=>d.id===short));
  const {insight}=squeezeComparison(depths,short,'AA');
  assert.match(insight,/17bb.*全下.*20bb.*6bb.*100%/);
  assert.match(insight,/多 0\.281bb/);
  assert.doesNotMatch(insight,/30bb|0\.000bb/);
  const id='sq20-CO-BTN-BB';
  const blocked=drill('sq',id).depths;
  assert.match(squeezeComparison(blocked,id,'KQo').insight,/跟注.*7\.6bb.*少 0\.214bb/);
  assert.match(squeezeComparison(blocked,id,'A5s').insight,/全下.*7\.6bb.*少 0\.203bb/);
});

test('a middle stack can jam while both comparable ends call, with opposite small local EV gaps',()=>{
  const id='sq20-CO-BTN-BB';
  const {depths}=drill('sq',id);
  for(const [hand,share,direction] of [['A7o',30,'少 0.001bb'],['KJs',31,'多 0.009bb']]){
    const {insight}=squeezeComparison(depths,id,hand);
    for(const n of ['12bb','14bb','20bb',share+'%',direction])assert.ok(insight.includes(n),insight);
    assert.doesNotMatch(insight,/25bb|30bb/);
  }
  const general=squeezeComparison(depths,anchor,'A7o').insight;
  const compared=[...general.matchAll(/(?<![\d.])(\d+)bb/g)].map(m=>Number(m[1]));
  assert.ok(compared.includes(30) && compared.some(d=>d>30),general);
  assert.ok(compared.every(d=>d>=30),general);
  const tiny=depths.filter(d=>d.depth<=20);
  assert.match(squeezeComparison(tiny,id,'KJs').note,/收斂/);
  assert.doesNotMatch(squeezeComparison(tiny,id,'A7o').note,/收斂/);
});

test('a mixed response with tied rounded EVs can show the two choices without ranking either',()=>{
  const id='sq30-UTG-SB-BB';
  const depths=drill('sq',id).depths.filter(r=>[9,30].includes(r.depth));
  const {insight}=squeezeComparison(depths,id,'QJo');
  assert.match(insight,/8\.4bb.*16\.5%.*跟注.*0\.515bb/);
  assert.doesNotMatch(insight,/多 0|少 0/);
});

test('squeeze depth notes compare actions inside each stack and keep unused alternatives with their EV cost',()=>{
  const section=hand=>extraText(['extra','sq',anchor,hand]);
  const ace=section('A7o');
  const row=(text,d)=>text.split('\n').find(l=>l.startsWith('| ['+d+'bb]'));
  assert.match(row(ace,30),/2\.1bb.*加到 8\.8bb.*75\.50%.*0\.002/);
  assert.match(row(ace,50),/2\.3bb.*加到 10\.4bb.*18\.00%.*0\.001/);
  const suited=section('A3s');
  assert.match(row(suited,30),/全下 40\.50%.*0\.001/);
  assert.match(row(suited,50),/全下 0\.00%.*0\.073/);
  const aces=section('AA');
  assert.match(row(aces,30),/加到 8\.8bb 100\.00%.*全下.*0\.917/);
  assert.match(row(aces,50),/加到 10\.4bb 100\.00%.*全下.*3\.651/);
});

test('equal opening prices keep distinct raises, and a mixed 3bet can still trail a call in EV',()=>{
  const depths=drill('sq',continuation).depths.filter(d=>d.depth>=80);
  const {rows,insight}=squeezeComparison(depths,continuation,'54s');
  assert.deepEqual(rows.map(r=>[r.price,r.raises]),[[2.3,['11.5']],[2.3,['12']]]);
  assert.match(insight,/80bb.*0\.025bb.*100bb.*0\.003bb/);
  assert.match(insight,/加注.*少 0\.025bb.*少 0\.003bb/);
  assert.ok(insight.includes('2.3bb'));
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
  const ids=[anchor,'sq50-CO-BTN-BB','sq20-CO-BTN-BB',continuation,'c30-BTN-BB3','d30-CO-BTN-2',anchor+'-jam','sq30-LJ-HJ-BTN'];
  const source={'nodes.json':Object.fromEntries(ids.map(id=>[id,nodes[id]]))};
  const {data,index,chunks}=sliceStudy(source);
  assert.equal(chunks[ids[1]],chunks[anchor]);
  assert.equal(chunks[ids[2]],chunks[anchor]);
  for(const id of ids.slice(3))assert.notEqual(chunks[id],chunks[anchor]);
  const picked=unpackStudy(data.slice(...index[chunks[anchor]]))['nodes.json'];
  assert.deepEqual(Object.keys(picked),ids.slice(0,3));
  assert.deepEqual(picked[anchor].hands.A7o,{reach:12,freq:[0,.245,.755,0],ev:[0,.246,.248,.025]});
});
