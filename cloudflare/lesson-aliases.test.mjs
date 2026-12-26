import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {encodeAliases,decodeAliases} from './study/lesson-aliases.js';

test('legacy lesson hashes keep exact case, digits and long shared prefixes in the compact reader',()=>{
  const ids=new Set([...articleById.keys(),'ace','ace-2','ace-20','ace-2nd','family-aceDry',
    'same-long-prefix-'.repeat(3)+'first','same-long-prefix-'.repeat(3)+'second']);
  const packed=encodeAliases(ids);
  assert.ok(JSON.stringify(packed).length<JSON.stringify([...ids]).length);
  assert.deepEqual(decodeAliases(packed),[...ids].sort());
  assert.deepEqual(decodeAliases(encodeAliases([])),[]);
});
