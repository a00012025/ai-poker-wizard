import test from 'node:test';
import assert from 'node:assert/strict';
import {library} from './study/catalog.js';
import nodes from './study/data.js';

const lesson=id=>library.find(l=>l.id===id);

test('facing a minraise, only the shorter stack behind is still at risk postflop',()=>{
  const n=nodes['t17657-BB-BTN'];
  const stacks=['BB','BTN'].map(p=>n.stacks[n.positions.indexOf(p)]-2);
  const note=lesson('ft-tables').sections[1].chart.insight;
  const amounts=[...note.matchAll(/(\d+)bb/g)].map(m=>+m[1]);
  assert.ok(stacks.every(v=>amounts.includes(v)));
  assert.equal(amounts.at(-1),Math.min(...stacks));
});

test('the hand highlighted in the post-bubble call lesson matches its single-hand chart',()=>{
  const {title,sections}=lesson('late-call');
  const hand=title.match(/\b([2-9TJQKA])\1\b/)[0];
  assert.ok(sections[1].chart.label.includes(hand));
});

test('the 20bb Kx example reaches the button open and folds to the small 3bet',()=>{
  const text=lesson('ft-five').sections[0].paragraphs.join(' ');
  const kings=[...text.matchAll(/\bK[67][so]\b/g)].map(m=>m[0]);
  assert.ok(kings.length);
  const n=nodes['t17257-BTN-BB3'];
  for(const h of kings){
    assert.ok(n.hands[h]?.reach>0,h);
    assert.ok(n.hands[h].freq[n.actions.findIndex(a=>a.code==='F')]>.99,h);
  }
});

test('the 0.1bb case accounts for the BB reshove, separately from the call',()=>{
  const n=nodes['bp25-R3-R7.5-R33.9'];
  const shove=n.actions.find(a=>a.jam&&a.code.startsWith('R'));
  assert.ok(lesson('edge-tenth').sections[0].chart.insight.includes((100*shove.freq).toFixed(2)+'%'));
});

test('the pressure calculation precedes the graph of risk premiums in both introductions',()=>{
  for(const id of ['bubble-clock','ft-cover']){
    const {chart,paragraphs}=lesson(id).sections[0];
    assert.match(paragraphs.slice(0,(chart.after??0)+1).join(' '),/風險溢價/);
  }
});
