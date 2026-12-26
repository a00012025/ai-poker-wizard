import test from 'node:test';
import assert from 'node:assert/strict';
import {listing,directory} from './study/directory.js';
import nodes from './study/data.js';
import {studyText} from './study/documents.js';

test('the same CO 2bb opening reaches SB 10bb separately in ChipEV and 152 left',()=>{
  const refs=['cold-8026-CO-SB','cold-11601-CO-SB'];
  const [chip,bubble]=refs.map(id=>nodes[id]);
  assert.ok(chip&&bubble);
  assert.deepEqual(chip.stacks,bubble.stacks);
  assert.equal(chip.stacks[6],10);
  assert.equal(chip.actor,'SB');
  assert.equal(bubble.actor,'SB');
  assert.deepEqual(chip.line,bubble.line);
  assert.equal(chip.line[0],'F-F-F-F-R2-F');
  assert.equal(bubble.stage,'BUBBLE152PT');
  assert.equal(chip.actions.find(a=>a.jam).freq,.189099);
  assert.equal(bubble.actions.find(a=>a.jam).freq,.166199);
  for(const id of refs){
    const path='/study/spot/'+id;
    assert.ok(studyText(path+'/AJo'));
    const published=Array.from(directory.matchAll(/\/study\/index\/([\w-]+)\.md/g),m=>m[1]);
    assert.ok(published.some(k=>listing(k).includes(path+'.md')),id);
  }
});

test('the study index exposes the same pair of SB decisions to readers of the comparison in Markdown',()=>{
  const path='/study/third/11601/CO-SB/all/model';
  assert.match(directory,/\/study\/index\/third\.md/);
  const index=listing('third');
  assert.ok(index.includes(path+'.md'));
  assert.doesNotMatch(index,/輪到 (\S+) · 輪到 \1/);
  for(const [,route] of index.matchAll(/\((?:https:\/\/ai-poker-wizard\.app)(\/study\/third\/[^)]+)\.md\)/g))
    assert.ok(studyText(route),route);
  const text=studyText(path+'/8026');
  for(const item of ['CO','SB','10bb','ICM','Chip EV','18.9','16.6'])assert.ok(text?.includes(item),item);
  // Solver permalinks carry the action line in query parameters.
  assert.match(text,/https:\/\/app\.gtowizard\.com\/solutions/);
  assert.doesNotMatch(text.replace(/\]\(https:[^)]+\)/g,']'),/F-F-|cold-11601/);
  assert.equal(studyText('/study/third/11601/CO-SB/ZZ/model'),null);
});
