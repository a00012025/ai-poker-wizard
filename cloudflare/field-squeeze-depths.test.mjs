import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {squeezeOpening} from './study/coverage.js';
import {extraPreset} from './study/extra.js';
import nodes from './study/data.js';

const entry=slug=>articleById.get('core-field-squeeze-'+slug);
function values(slug){
  const {lesson}=entry(slug)??{};
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('A8o at BB loses more from calling than it gains from shoving, and only SB closes the action',()=>{
  const [rates,ev,folds,edge,estimate,overcall,depth]=values('eight');
  assert.deepEqual(rates,[16.59,22.37,11.62,16.66]);
  assert.deepEqual(ev,[1.449,1.241,1.344,1.378]);
  assert.deepEqual(folds,[55.04,63.89,72.73]);
  assert.deepEqual(edge,[.502,.137,-.002,-.009,-.106]);
  assert.deepEqual(estimate,[46.87,44.43,41.64]);
  assert.deepEqual(overcall,[-.429,.027,1.559,1.916]);
  assert.deepEqual(depth,[1.663,2.33,-4.911,-5.154]);
  assert.ok(entry('eight').lesson.nodeIds.includes('c20-BTN'));
});

test('SB can backraise the small squeeze after BTN folds, with a different mix of hands at each depth',()=>{
  const [flat,traps,shove,short,medium,deep,nine,call]=values('back');
  assert.deepEqual(flat,[4.7,9.61,15.63]);
  assert.deepEqual(traps,[48,31.5,0]);
  assert.deepEqual(shove,[15.51,15.67,12.21]);
  assert.deepEqual(short,[.007,-.005,.195]);
  assert.deepEqual(medium,[-.013,-.018,1.311,1.429]);
  assert.deepEqual(deep,[-.668,.007,.711]);
  assert.deepEqual(nine,[34.8,52.49,73.26]);
  assert.deepEqual(call,[-1.857,-.012,4.089]);
  const {lesson}=entry('back');
  assert.equal(lesson.focusByNode['sq50-BTN-SB-BB-raise-F'],'A9s');
  assert.equal(lesson.focusByNode['sq50-BTN-SB-BB-jam-F'],'A9s');
});

test('non-blind backraises distinguish the small squeeze from a direct jam and the partial flats from six raw pairs',()=>{
  const [mass,edge,menu,pairs,call,position,ev,depth]=values('pairs');
  assert.deepEqual(mass,[3.696,4.212,1.704]);
  assert.deepEqual(edge,[-1.54,-.006,.257]);
  assert.deepEqual(menu,[100,0,16.4,83.6]);
  assert.deepEqual(pairs,[23.89,21.15,9.66]);
  assert.deepEqual(call,[.287,2.228,12.41]);
  assert.deepEqual(position,[25.36,100,72.94,33.04]);
  assert.deepEqual(ev,[-.006,.257,-.006,-.015]);
  assert.deepEqual(depth,[100,100,40.37,2.53]);
});

test('a winning jam against the button loses to the smaller raise at 80bb despite the stable squeeze rate',()=>{
  const [total,shove,choices,edge,ace,rates,equity,cost]=values('price');
  assert.deepEqual(total,[19.45,17.75,17.2,17.02,17.46]);
  assert.deepEqual(shove,[100,100,46.6,0,0]);
  assert.deepEqual(choices,[2.209,2.806,2.509]);
  assert.deepEqual(edge,[.189,.09,0,-.297,-.409]);
  assert.deepEqual(ace,[0,22.24,46.6,38,0]);
  assert.deepEqual(rates,[74.5,42,37,100]);
  assert.deepEqual(equity,[53.03,55.51,59.46,60.42]);
  assert.deepEqual(cost,[.002,0,-.001,.597]);
  for(const id of entry('price').lesson.nodeIds){
    const n=nodes[id];
    if(n.actor==='BB')assert.equal(n.pot,id==='c80-BB-BTN'?4.8:6.6,id);
  }
});

test('replay starts at the player making the decision and uses the original flat, open sizes and fold before the backraise',()=>{
  for(const [index,key] of ['eight','back','pairs','price'].entries()){
    const {lesson,next}=entry(key);
    assert.equal(lesson.topic,'squeeze');
    const first=lesson.nodeIds[0];
    if(squeezeOpening(nodes[first]))assert.deepEqual(extraPreset(lesson.squeezeStudy.split('/')),{kind:'sq',id:first,hand:lesson.focus});
    else assert.equal(lesson.squeezeStudy,undefined,'No depth ladder after a player has squeezed');
    assert.equal(nodes[lesson.nodeIds[0]].actor,['BB','SB','HJ','BB'][index]);
    if(index<3)assert.equal(next.id,'core-field-squeeze-'+['back','pairs','price'][index]);
    for(const id of lesson.nodeIds){
      const n=nodes[id];
      assert.equal(n.gametype,n.depth===20?'MTTMRonlyGeneral':'MTTGeneral',id);
      const live=n.line[0].split('-').filter(c=>c!=='F');
      if(id==='c20-BTN')continue;
      assert.equal(live[0],n.depth>=40?'R2.3':{20:'R2',30:'R2.1',35:'R2.2'}[n.depth],id);
      if(live.length>1)assert.equal(live[1],'C',id);
      if(id.endsWith('-F')){
        assert.equal(n.actor,({BTN:'SB',LJ:'HJ','UTG+1':'CO'})[id.split('-')[1]],id);
        assert.ok(n.line[0].endsWith('-F'),id);
      }
    }
  }
});
