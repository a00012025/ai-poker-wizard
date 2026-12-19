import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flopText,flopPreset,renderFlops} from './study/flops.js';

const mono=['flop','30','BTN','ip','families','mono','small'];
const choose=(el,key,value)=>el.onclick({target:{closest:()=>({dataset:{[key]:value}})}});

test('deep link bypasses quiz and shares state after a switch to big blind leads',()=>{
  const el={};
  renderFlops(el,null,mono);
  assert.match(el.innerHTML,/data-metric="small" aria-pressed="true"/);
  assert.match(el.innerHTML,/flop\/30\/BTN\/ip\/families\/mono\/small\.md/);
  choose(el,'role','bb');
  choose(el,'mode','cuts');
  choose(el,'depth','20');
  choose(el,'cell','UTG+1:rainbow');
  choose(el,'metric','eq');
  const path='flop/20/UTG+1/bb/cuts/rainbow/eq';
  assert.ok(el.innerHTML.includes(path+'.md'));
  const doc=flopText(path.split('/'));
  assert.match(doc,/BB 領打/);
  assert.match(doc,/Equity/);
  assert.ok(doc.includes('https://ai-poker-wizard.app/study/'+path));
});

test('family export shows chart, counts, range mix and examples for a selected cell',()=>{
  const doc=flopText(mono);
  assert.match(doc,/^# .*三同花/);
  assert.match(doc,/286.*1,144/);
  assert.match(doc,/30bb.*81\.81%.*60\.61%.*57\.02%.*3\.739/);
  assert.match(doc,/7h6h4h.*46\.73%/);
  assert.match(doc,/AhJhTh.*99\.97%/);
  assert.match(doc,/Kh7h3h.*81\.83%/);
  assert.match(doc,/三同花.*60\.61%/);
  assert.match(doc,/https:\/\/app\.gtowizard\.com\/solutions/);
});

test('missing, unsupported and untrusted selections cannot propagate to markup',()=>{
  for(const parts of [null,[],[...mono,'extra'],mono.with(1,'030'),mono.with(2,'BB'),
    mono.with(3,'oop'),mono.with(4,'constructor'),mono.with(5,'rainbow'),
    mono.with(5,'__proto__'),mono.with(6,'<script>')]){
    assert.equal(flopPreset(parts),null);
    assert.equal(flopText(parts),null);
  }
});

test('standalone quiz reveals a share control only on answer',()=>{
  const el={};
  renderFlops(el);
  assert.ok(!el.innerHTML.includes('data-copy'));
  choose(el,'answer','rainbow');
  assert.ok(el.innerHTML.includes('flop/30/BTN/ip/cuts/mono/bet.md'));
});
