import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from 'three';
import {embers} from './embers.js';

test('embers rise and disappear into the horizon without returning during the reveal',()=>{
  const scene=new Scene();
  const draw=embers(scene);
  for(const phase of [.2,.55,.72,.85,.99,.2]){
    draw(phase,1.6,800,0);
    const visible=[];
    scene.traverseVisible(object=>{if(object.isPoints)visible.push(object)});
    assert.equal(visible.length,phase<.6?1:0);
  }
});
