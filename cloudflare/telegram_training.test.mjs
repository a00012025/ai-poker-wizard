import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingMenu} from './telegram_training.ts';
import topics from '../src/training/daily_topics.json' with {type:'json'};

test('replacement buttons stay within the slot and Telegram callback limit',()=>{
  for(const [slot,old,choices] of [[0,'chip_bvb_preflop',topics.preflop],
                                  [1,'turn_bc',topics.postflop],[1,'mixed_flop',topics.postflop]]) {
    const key='2147483647:'+slot+':'+old;
    const rows=trainingMenu('daily:pick:'+key,{}).reply_markup.inline_keyboard;
    const callbacks=rows.flat().map(button=>button.callback_data);
    assert.ok(callbacks.every(data=>Buffer.byteLength(data)<=64));
    assert.deepEqual(callbacks,[...Object.keys(choices).filter(node=>node!==old)
      .map(node=>'daily:set:'+key+':'+node),'daily:today']);
  }
});

test('a mismatched topic cannot offer a replacement in the other slot',()=>{
  for(const key of ['0:turn_bc','1:chip_rfi']) {
    assert.throws(()=>trainingMenu('daily:pick:7:'+key,{}),/Invalid training selection/);
  }
});
