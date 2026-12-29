import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import {encodeAliases,decodeAliases} from './study/lesson-aliases.js';

test('legacy lesson hashes keep exact case, digits and long shared prefixes in the compact reader',()=>{
  const ids=new Set([...articleById.keys(),'ace','ace-2','ace-20','ace-2nd','family-aceDry',
    'same-long-prefix-'.repeat(3)+'first','same-long-prefix-'.repeat(3)+'second',
    'ace-:1','ace-%3A1','3bet/兩盲','3bet/兩盲-42','3bet%2F兩盲','52s-♠️']);
  const packed=encodeAliases(ids);
  assert.ok(JSON.stringify(packed).length<JSON.stringify([...ids]).length);
  assert.deepEqual(decodeAliases(packed),[...ids].sort());
  assert.deepEqual(decodeAliases(encodeAliases([])),[]);
});

test('the whole catalogue of legacy hashes fits in the reader’s 32 KiB index budget',()=>{
  // The 128 KiB reader also contains the program map and interactive controls.
  const ids=[...articleById.keys()];
  const index=encodeAliases(ids);
  assert.deepEqual(decodeAliases(index),ids.sort());
  assert.ok(Buffer.byteLength(JSON.stringify(index))<=32*1024);
});
