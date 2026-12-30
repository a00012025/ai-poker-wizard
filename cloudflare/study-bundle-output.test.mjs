import test from 'node:test';
import assert from 'node:assert/strict';
import {bundleSite,deploymentChunks} from './bundle-site.mjs';

test('部署能逐頁輸出大型教材，重組 JSON 後保留字元、檔名和二進位資料',()=>{
  const a='開池\n"同花" ♠️'.repeat(1024),b='BB 全下 \\\n❤️'.repeat(1024);
  const assets={'/study/lesson/ace+one.md':a,'/study/lesson/ace+one.html':b};
  const parts={'site.js':'export default {}','study-boards.bin':Buffer.from([0,255,253]),assets};
  const chunks=Array.from(deploymentChunks(parts));
  const json=chunks.join('');
  assert.deepEqual(JSON.parse(json),{...parts,'study-boards.bin':'AP/9'});
  assert.ok(Math.max(...chunks.map(s=>s.length))<json.length*.8);
  assert.ok(Buffer.isBuffer(parts['study-boards.bin']));
  assert.deepEqual(JSON.parse([...deploymentChunks({...parts,assets:{}})].join('')).assets,{});
});

test('preview rejects module names outside the build directory',async()=>{
  const modules={assets:{},'site.js':'export default {}',['../'+crypto.randomUUID()+'.js']:'export default {}'};
  await assert.rejects(bundleSite(modules),/Unexpected preview module path/);
});
