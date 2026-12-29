import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';

const example={id:'bub-11618-BTN-BB-R2',code:'R12',hero:['A8o','A9o'],hands:['A9o','88','99','A3o','K8s']};
const entry=(...specs)=>{
  const origin=articleById.get('open-middle');
  const sections=specs.map(jamShift=>({title:'全下的牌',paragraphs:['選一手。','試改頻率。','算出差距。'],jamShift}));
  return {...origin,lesson:{...origin.lesson,sections}};
};

test('a reader gets only the listed opponent hands, with two distinct blocker-adjusted starting ranges',()=>{
  const {lesson}=entry(example);
  const data=readerData(lesson).jamShifts;
  assert.ok(data);
  assert.deepEqual(data[0].hero.map(h=>h.hand),['A8o','A9o']);
  assert.deepEqual(data[0].hands.map(h=>h.hand),example.hands);
  assert.deepEqual(data[0].hands[0].rows.map(r=>r.available),[9,7]);
  assert.deepEqual(data[0].hands[1].rows.map(r=>r.available),[3,6]);
  assert.ok(JSON.stringify(data).length<1200);
  assert.equal(readerData(entry().lesson).jamShifts,undefined);
});

test('default HTML, article copy and Markdown place both original and adjusted equities right after setup',()=>{
  const e=entry(example);
  const fig=readingPage(e.lesson,e);
  const copy=articleText(e);
  for(const text of [fig,copy]){
    for(const term of ['A9o','70.22%','53.13%','55.41%','54.27%','55.62%','+1.14%','+0.21%','131.13','130.20','124.81','125.28']){
      assert.ok(text.includes(term),term);
    }
    assert.ok(text.indexOf('試改頻率。')<text.indexOf('54.27%'));
    assert.ok(text.indexOf('54.27%')<text.indexOf('算出差距。'));
  }
  for(const term of ['88','99','A3o','99.98%','K8s','64.53%','52.68%','55.32%'])assert.ok(copy.includes(term),term);
});

test('a non-shove, missing table, unknown class, or repeated hand cannot silently change the estimate',()=>{
  for(const replacement of [{id:'missing'},{code:'R4.5'},{code:'C'},{hero:['AK','A9o']},{hands:[]},{hands:['9Ao']},{hands:['99','99']}]){
    assert.throws(()=>readerData(entry({...example,...replacement}).lesson),/jam shift/i);
  }
});

test('15bb BB 對 UTG 可重算全下範圍，但缺少未選取的手牌也不能拿概略格子代替',t=>{
  const full={...example,id:'k17128-BB-UTG',code:'R15'};
  const [reader]=readerData(entry(full).lesson).jamShifts;
  assert.ok(reader.hero.every(h=>h.weight>0&&Number.isFinite(h.won)));
  const source=nodes[full.id],id=full.id+'-incomplete';
  const {AA,...hands}=source.hands;
  assert.ok(AA.reach>0&&!full.hands.includes('AA'));
  nodes[id]={...source,hands};
  t.after(()=>{delete nodes[id]});
  assert.throws(()=>readerData(entry({...full,id}).lesson),/jam shift .*coverage/i);
});

test('use exact reach and conditional frequencies, changing one hand leaves every other jam in place',async()=>{
  const {shiftRows}=await import('./study/jam-shift-display.js');
  const [reader]=readerData(entry(example).lesson).jamShifts;
  const result=(hand,rate)=>shiftRows(reader,reader.hands.find(h=>h.hand===hand),rate);
  const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,x+' vs '+y);
  const [eight,nine]=result('A9o',0);
  close(eight.weight,131.1275-9*.7022);
  close(nine.weight,130.1978-7*.7022);
  close(eight.eq,(69.66534436-9*.7022*.3061)/124.8077);
  close(nine.eq,(72.1379279-7*.7022*.5)/125.2824);
  // Raw A3o frequencies sum to .9999. Restoring its own precise rate
  // must reproduce the reference equity, including the fractional reach.
  const ace=reader.hands.find(h=>h.hand==='A3o');
  close(ace.rate,.9997/.9999);
  close(ace.rows[0].available,8.9991);
  close(result('A3o',1)[0].weight,131.1293);
  close(result('A3o',ace.rate)[0].eq,69.66534436/131.1275);
  close(result('K8s',.5)[0].weight,130.6916);
  assert.deepEqual(result('A9o',0),[eight,nine]);
});

test('an original zero still has a legal heads-up equity when its hand reached the decision',async()=>{
  const {shiftRows}=await import('./study/jam-shift-display.js');
  const [reader]=readerData(entry({...example,hands:['AA']}).lesson).jamShifts;
  assert.equal(reader.hands[0].rate,0);
  const [added]=shiftRows(reader,reader.hands[0],1);
  assert.ok(Math.abs(added.weight-134.1275)<1e-10);
  assert.ok(added.eq<.53);
});

test('a chart after paragraph one and a shift after paragraph two remain separate, with deltas in points',()=>{
  const e=entry(example);
  e.lesson.sections[0].chart={after:0,label:'原先全下頻率',insight:'其餘牌維持原樣。',unit:'%',rows:[['A9o',70.22]],colors:'jam'};
  for(const text of [readingPage(e.lesson,e),articleText(e)]){
    const offsets=['選一手。','原先全下頻率','試改頻率。','54.27%','算出差距。'].map(term=>text.indexOf(term));
    assert.ok(offsets.every((n,i)=>n>=0&&(!i||n>offsets[i-1])));
    assert.match(text,/40%.*41%.*\+1%/);
    assert.match(text,/全下有效籌碼 12bb/);
  }
});

test('a rare jam starts at 100% so a small response is visible without ever loading the client',()=>{
  const e=entry({id:'t11618-CO',code:'R4',hero:['98o','T8o'],hands:['55','66']});
  const html=readingPage(e.lesson,e);
  assert.ok(html.includes('0.08% → 100%'));
  assert.ok(html.includes('34.83% → 35.17%'));
  assert.ok(html.includes('34.33% → 34.68%'));
  assert.ok(html.includes('0.0048 → 6.00'));
  assert.ok(!html.includes('全下有效籌碼 4bb'));
});
