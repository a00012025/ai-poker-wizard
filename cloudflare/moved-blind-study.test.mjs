import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

function charts(key,root,holding){
  const lesson=articleById.get('moved-blind-'+key)?.lesson;
  assert.ok(lesson,'Missing blind comparison '+key);
  assert.equal(lesson.nodeIds[0],root);
  assert.equal(lesson.holding,holding);
  assert.equal(lesson.focus,handClass(holding));
  for(const id of lesson.nodeIds){
    const n=nodes[id];
    assert.equal(n.mode,'ChipEV');
    assert.match(n.line[0],/^F-F-F-F-F-F(?:-|$)/);
    assert.ok(n.hands[lesson.focusByNode?.[id]||lesson.focus]?.reach,id);
  }
  return (i,colors=null,unit='%')=>{
    const {chart:c}=lesson.sections[i];
    assert.deepEqual(c.colors,colors,c.label);
    assert.equal(c.unit,unit,c.label);
    return c.rows.map(([,value])=>value);
  };
}

test('11 effective in either direction keeps the same price, but T4s differs from a pure jam or limp',()=>{
  const values=charts('four','f8003-SB','Ts4s');
  assert.deepEqual(values(0,'jam'),[43.21,43.11]);
  assert.deepEqual(values(1,'jam'),[0,0,51.81,8.76,99.3,99.98]);
  assert.deepEqual(values(2,null,'bb'),[-.02626,-.02453,.00042,-.00182,.00256,.00873]);
  assert.deepEqual(values(3,'jam','bb'),[-.074,.025,.223]);
  assert.deepEqual(values(4,null,'bb'),[.27098,.26434,.00038,.00092,-.68571,-.6767]);
  assert.deepEqual(values(5,null,'bb'),[.03519,.03599,-.04984,-.04841]);
});

test('26 against 17 holds both blinds fixed, reverses the suited and offsuit shifts and removes blocked calls only once',()=>{
  const values=charts('queen','f8129-SB','Qs6s');
  assert.deepEqual(values(0,['call','raise','jam','call','raise','jam']),[51.6,15.54,16.5,51.66,15.58,16.48]);
  assert.deepEqual(values(1,'jam'),[38.99,94.05,26.23,5.8]);
  assert.deepEqual(values(2,null,'bb'),[-.00132,.004,-.00043,-.00047]);
  assert.deepEqual(values(3,'call'),[0,0,100,0,100]);
  assert.deepEqual(values(4),[29.14,24.44,56.66,54.25,37.81,34.27]);
  assert.deepEqual(values(5,'jam'),[7.02,26.46,38.99,94.05,0,0]);
});

test('4bb BB facing the rare 2bb raise can call or reraise, while against 4bb only the final call remains',()=>{
  const values=charts('deuces','br-as20-BTN-F-R2','2s2d');
  assert.deepEqual(values(0,['raise','jam'],' 次'),[16,818996]);
  assert.deepEqual(values(1,null,'bb'),[1,5,2,3,9,0]);
  assert.deepEqual(values(2,null,' 組'),[.0072,.0054,.0036,.0024,.002,.0012]);
  assert.equal(Object.keys(nodes['br-as20-BTN-F-R2'].hands).length,169);
  assert.deepEqual(values(3,['call','jam','call','jam','call','jam','call','jam']),[34.87,65.13,99.49,.36,0,100,98.44,.15]);
  assert.deepEqual(values(4,null,'bb'),[-.00349,-.04454,.03185,-.10372]);
  assert.deepEqual(values(5,'call','bb'),[1.34689,.35067,4.74962,.00553]);
});

test('the 34bb capped shove leaves one KQo weighting and separates two-card estimates from final EV',()=>{
  const values=charts('king','br-s17657-SB-R34','KsQd');
  assert.deepEqual(values(0,['call','raise','jam'],' 次'),[545436,299561,200]);
  assert.deepEqual(values(1,null,' 組'),[.0978,.054,.0516,.0348,.0132,.006,.0054,.0006]);
  assert.deepEqual(values(2),[45.45,47.36,45.66,47.89,48.37,50.61]);
  assert.deepEqual(values(3,'call'),[2.32,43.18,99.96]);
  assert.deepEqual(values(4,'call','bb'),[-6.92915,-.10281,8.15794,13.71071]);
  assert.deepEqual(values(5),[37.02,53.83,71.92,66.3]);
  assert.deepEqual(values(6,['call','raise','jam','call','raise','jam']),[100,0,0,0,100,0]);
});
