import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';

test('the flop range map covers exactly the reaching classes with the real action colors and weights',async()=>{
  const {postGrid}=await import('./study/post-grid.js');
  const {actionColor}=await import('./study/action-colors.js');
  for(const [id,key] of [['limp-Ad6s2h-X','A2o'],['c30-BTN-KhKdKc','A2o'],['c30-BTN-7d6c5c-X','88']]){
    const node=nodes[id],html=postGrid(node,key,'A');
    const found=[...html.matchAll(/<button [^>]*data-hand="([^"]+)"[^>]*>/g)];
    assert.deepEqual(found.map(m=>m[1]),classes.filter(k=>node.hands[k]));
    assert.equal((html.match(/data-absent/g)||[]).length,169-found.length);
    for(const [button,name] of found){
      const freq=node.hands[name].freq;
      assert.ok(button.includes('--ink:'+actionColor(node.actions[freq.indexOf(Math.max(...freq))],node)));
      assert.ok(button.includes('aria-pressed="'+(name===key)+'"'));
    }
    const counts=[...html.matchAll(/<option value="(.)" [^>]*>[^<]*?([0-9]+)[^0-9]*?<\/option>/g)];
    assert.equal(counts.length,new Set(Object.keys(node.hands).join('').replace(/[so]/g,'')).size);
    for(const [,rank,count] of counts)assert.equal(Number(count),Object.keys(node.hands).filter(h=>h.includes(rank)).length);
    assert.ok(html.includes('data-post-rank'));
    assert.doesNotMatch(html,/undefined|NaN/);
  }
});

test('the rank comparison weights physical combinations instead of counting cells',async()=>{
  const {rankContrast}=await import('./study/post-grid.js');
  const {rangeText}=await import('./study/range-text.js');
  const n=nodes['limp-Ad6s2h-X'];
  const group=rankContrast(n,'A');
  assert.equal(group.action.code,'X');
  assert.equal(+group.reach.toFixed(3),49.136);
  assert.equal(+group.rate.toFixed(5),.18806);
  assert.equal(group.whole,n.actions[0].freq);
  assert.ok(group.rate<group.whole);
  const k=rankContrast(n,'K');
  assert.equal(+k.rate.toFixed(5),.57885);
  assert.ok(k.rate>k.whole);
  const uniform=rankContrast(nodes['c30-BTN-KhKdKc'],'A');
  assert.equal(uniform.action.code,'X');
  assert.equal(uniform.rate,1);
  const text=rangeText(n,'A2o');
  assert.match(text,/含 A.*過牌.*18\.8%/);
  assert.match(text,/全範圍.*47\.2%/);
});

test('a rank drop-down does not extrapolate missing or extremely thin data',async()=>{
  const {rankContrast}=await import('./study/post-grid.js');
  const n=nodes['limp-Ad6s2h-X'];
  assert.equal(rankContrast(n,'?'),null);
  const filtered={...n,hands:{A2o:{...n.hands.A2o,reach:.01}}};
  assert.equal(rankContrast(filtered,'A').thin,true);
  assert.equal(rankContrast(filtered,'K'),null);
});
