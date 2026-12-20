import assert from 'node:assert/strict';
import test from 'node:test';
import {library,neighbors} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {chart} from './study/lesson-chart.js';

function article(id){
  const lesson=library.find(l=>l.id===id);
  return readingPage(lesson,neighbors(lesson));
}

test('the short stack curve preserves each crossing of break-even and its exact point values',()=>{
  const html=article('micro-swap');
  const figures=[...html.matchAll(/<figure[^>]*>([\s\S]*?)<\/figure>/g)];
  const second=figures[1][1];
  assert.match(second,/data-point="4bb.*?0\.079bb/);
  assert.match(second,/data-point="5bb.*?\+0\.007bb/);
  assert.match(second,/data-point="8bb.*?\+0\.001bb/);
  assert.match(second,/data-point="9bb.*?0\.038bb/);
  assert.equal((second.match(/data-point=/g)||[]).length,8);
});

test('timeline highlights the actual peak rather than assuming it is the money bubble',()=>{
  const html=article('bubble-blind-switch');
  assert.match(html,/<output[^>]*>160 人.*?9\.37 個百分點/);
  assert.match(html,/data-point="152 人.*?6\.54 個百分點/);
});

test('a depth grid leaves the unavailable CO size blank while showing real zero shoves',()=>{
  const html=article('position-depth');
  assert.equal((html.match(/data-empty/g)||[]).length,1);
  assert.match(html,/20bb/);
  assert.match(html,/10\.4%/);
  assert.equal((html.match(/data-value="0"/g)||[]).length,7);
});

test('oppose the blind positions for the same A5s hand around an actual zero',()=>{
  const html=article('sb-ace-five');
  assert.equal((html.match(/class="opposing"/g)||[]).length,7);
  assert.match(html,/−0\.098[\s\S]*?30bb[\s\S]*?\+0\.096/);
});

test('a chart preview does not open the solve and its selected rows survive releasing the board',()=>{
  let board;
  const turn=chart('轉牌',()=>board.map(([hand,f])=>[hand,f*100]),'','raise','%',0);
  // Browsing and searching titles does not require individual combo rows.
  assert.equal(turn.label,'轉牌');
  assert.equal(turn.after,0);
  board=[['KTs',.375],['T9s',0]];
  assert.deepEqual(turn.rows,[['KTs',37.5],['T9s',0]]);
  board=undefined;
  assert.deepEqual(turn.rows,[['KTs',37.5],['T9s',0]]);
});
