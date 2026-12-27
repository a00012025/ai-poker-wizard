import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {browserPrograms} from './browser-programs.mjs';

test('the equity controls and board thumbnails leave room for the full menu and default deal',async()=>{
  // Just as in production each static dependency is a separate HTTP response.
  // This entry uses neither the solutions directory nor the turn shape table.
  const files=Object.fromEntries(readdirSync(new URL('./study/',import.meta.url))
    .filter(name=>name.endsWith('.json')).map(name=>[name,{}]));
  const {programs,bodies}=await browserPrograms(files,[],{});
  const bytes=programs.equity.reduce((sum,url)=>sum+gzipSync(bodies[url]).length,0);
  assert.ok(bytes<72000,'equity entry and its static imports cost '+bytes+' gzip bytes');
});
