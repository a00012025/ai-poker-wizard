import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import catalogue from './study/solutions.json' with {type:'json'};
import {tableChoices} from './study/table.js';
import {chipBook} from './study/opening-strategy.js';
import nodes from './study/data.js';

for(const [entry,platform] of [['study/reader-boot.js','browser'],['bundle-site.mjs','node']]){
  test(entry+' does not import solver tables into the reader or the Node module cache',async()=>{
    const {metafile}=await build({
      entryPoints:[new URL(entry,import.meta.url).pathname],
      bundle:true,format:'esm',platform,external:['*.json','esbuild'],write:false,metafile:true,
    });
    const imports=Object.values(metafile.outputs).flatMap(o=>o.imports);
    assert.deepEqual(imports.filter(i=>i.path.endsWith('.json')),[]);
  });
}

test('only ChipEV solutions receive an opening book, following the full catalogue',()=>{
  for(const group of catalogue){
    const expected=group.mode==='ChipEV'?group.size:undefined;
    assert.equal(chipBook(group),expected,group.gametype);
  }
});

test('when both sizes occur the replay labels each ChipEV example with its own book',()=>{
  const groups=catalogue.filter(g=>g.mode==='ChipEV');
  const samples=groups.map(group=>{
    const sample=Object.values(nodes).find(n=>n.mode===group.mode&&n.gametype===group.gametype);
    assert.ok(sample,group.gametype);
    return sample;
  });
  const labels=tableChoices(samples);
  groups.forEach(({size,gametype},i)=>{
    assert.ok(labels[i].includes(size==='multi'?'Multi Size':'Single Size'),gametype);
  });
});
