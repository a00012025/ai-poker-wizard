import test from 'node:test';
import assert from 'node:assert/strict';
import {turnShapes} from './study/turn-shapes.js';
import {packTurnShape,unpackTurnShape} from './study/turn-shape-codec.js';
import {turnShapeHTML,turnShapeText} from './study/turn-shape-reading.js';
import {turnCompare,turnRoots} from './study/turn-compare.js';
import {turnBuckets} from './study/turn-buckets.js';
import {jointDeal} from './study/deal-mass.js';
import {gzipSync} from 'node:zlib';

const checked='c30-BTN-Ks7s2s-X-X-9c',called='c30-BTN-Ks7s2s-XB-C-9c';
const smaller='c30-BTN-Ks7s2s-X-vs-R1p15-C-9c';
const nine='c30-BTN-Ad6s2h9c',paired='c30-BTN-Ad6s2h6c';
const formats=[turnShapeHTML,turnShapeText];

test('build and per-page projections agree and carry only the requested opening decisions',()=>{
  const all=turnShapes();
  const ids=turnRoots().flatMap(root=>[root,turnCompare(root).current.afterId].filter(Boolean));
  assert.deepEqual(Object.keys(all).sort(),ids.sort());
  const part=turnShapes([checked,called,'c30-BTN-Ks7s2s','missing']);
  assert.deepEqual(part,{[checked]:all[checked],[called]:all[called]});
  assert.deepEqual(JSON.parse(JSON.stringify(part)),part);
  for(const v of Object.values(all)){
    assert.equal(typeof v,'string');
    const fields=unpackTurnShape(v).flat(Infinity);
    assert.ok(fields.length<=30&&fields.every(x=>x===null||Number.isInteger(x)));
  }
});

test('the browser projection preserves both tails, signed effects, exact zero bets and absent action data',()=>{
  const side=[[0,39,40,921],[-1,63,64,500,372,1,0]];
  const tail=[[-1,1001,0,0],[0,0,0,1000,0,0,0]];
  for(const rate of [null,0,-1,1001]){
    const input=[side,tail,[-500,500],rate];
    const packed=packTurnShape(input);
    assert.ok(Buffer.byteLength(packed)<=2*input.flat(Infinity).length);
    assert.deepEqual(unpackTurnShape(packed),input);
    assert.throws(()=>unpackTurnShape(packed.slice(1)));
  }
});

test('the rounded 99.9% total stays intact without shipping a full-size number for every cell',()=>{
  const compact=turnShapes();
  const bb=unpackTurnShape(compact[called])[1];
  assert.deepEqual(bb[0],[106,446,305,142]);
  const unpacked=Object.fromEntries(Object.entries(compact).map(([id,s])=>[id,unpackTurnShape(s)]));
  const bytes=data=>gzipSync(JSON.stringify(data)).length;
  assert.ok(bytes(compact)<bytes(unpacked)*.75);
});

test('decoded bands and made hands keep IP and OOP separate for every selectable decision',()=>{
  const percent=n=>n>0&&n<.0005?-1:n>=.9995&&n<1-1e-12?1001:Math.round(n*1000);
  for(const [id,value] of Object.entries(turnShapes())){
    const decoded=unpackTurnShape(value),source=turnBuckets(id);
    for(const [i,seat] of source.entries()){
      assert.deepEqual(decoded[i][0],seat.byEquity.map(r=>percent(r.p)),id);
      assert.deepEqual(decoded[i][1],seat.byMade.map(r=>percent(r.p)),id);
      if(!seat.acting)continue;
      const top=seat.byEquity[3];
      assert.equal(decoded[3],top.coverage>=.995?percent(top.bet):null,id);
      for(const [j,band] of [seat.byEquity[0],top].entries())
        assert.ok(Math.abs(decoded[2][j]/1000-band.p*(band.equity-.5))<=.000501,id);
    }
  }
});

test('a higher mean and a smaller top band use legal deal mass, including the thin tail',()=>{
  const raw=jointDeal(called).find(x=>x.pos==='BB');
  assert.equal(raw.equity.toFixed(3),'0.510');
  assert.equal(raw.plainEquity.toFixed(3),'0.513');
  for(const render of formats){
    const output=render(checked,called);
    for(const figure of ['44.2%','51.0%','30.8%','10.6%','21.1%','14.2%',
      '5.3%','7.2%','44.4%','5.9%','11.1','3.2','7.3','5.2']){
      assert.ok(output.includes(figure),figure);
    }
    assert.match(output,/BB/);
    assert.match(output,/BTN/);
    assert.match(output,/1\.9bb/);
    assert.doesNotMatch(output,/1\.15bb|undefined|NaN/);
    assert.match(output,/75%/);
    assert.match(output,/同花/);
    assert.match(output,/合法|不撞牌/);
  }
});

test('switching prices or seats never reuses the other decision or the first seat’s betting rate',()=>{
  for(const render of formats){
    const small=render(checked,smaller);
    assert.match(small,/1\.15bb/);
    assert.match(small,/51\.2%/);
    assert.match(small,/13\.9%/);
    assert.doesNotMatch(small,/1\.9bb/);
    const ip=render(checked+'-X',called+'-X');
    for(const figure of ['58.7%','49.1%','24.8%','16.6%','57.3%','92.0%'])
      assert.ok(ip.includes(figure),figure);
    assert.doesNotMatch(ip,/44\.4%|5\.9%/);
    assert.match(ip,/BB.*過牌/);
  }
});

test('the stronger seat changes across the two routes even though BB has gained average equity',()=>{
  for(const render of formats){
    const forward=render(checked,called),back=render(called,checked);
    assert.match(forward,/A[^。\n<>]*BB[^。\n<>]*BTN[^。\n<>]*B[^。\n<>]*BTN/);
    assert.match(back,/A[^。\n<>]*BTN[^。\n<>]*BB[^。\n<>]*B[^。\n<>]*BB/);
  }
});

test('a reversal can arise from the middle, not necessarily from a smaller low-equity tail',()=>{
  const x='c30-BTN-7d6c5c9c',y='c30-BTN-7d6c5c2h';
  const impact=id=>turnBuckets(id).find(s=>s.acting).byEquity.map(r=>r.p*(r.equity-.5));
  const [first,next]=[x,y].map(impact);
  const change=first.map((x,i)=>next[i]-x);
  assert.ok(change[1]+change[2]>.038);
  assert.ok(change[0]+change[3]<0);
  for(const render of formats){
    assert.match(render(x,y),/中間兩段/);
    assert.doesNotMatch(render(checked,called),/中間兩段/);
  }
});

test('a paired turn reclassifies hands including the board, while a tiny straight flush stays positive',()=>{
  for(const render of formats){
    const card=render(nine,paired);
    assert.match(card,/9☘️/);
    assert.match(card,/6☘️/);
    assert.match(card,/公共牌.*[對成]|牌面.*[對成]/);
    assert.match(card,/23\.8%/);
    assert.match(card,/1\.8%/);
    assert.match(card,/0\.0%/);
    const wheel=render('xr-9c','xr-Kd');
    assert.match(wheel,/K🔷/);
    assert.match(wheel,/41\.8%/);
    assert.match(wheel,/＜0\.1%/);
    assert.doesNotMatch(wheel,/R7\.1|X-R|[AKQJT2-9][chds][AKQJT2-9][chds]/);
  }
});

test('insufficient action coverage leaves both ranges visible without asserting a missing conditional strategy',()=>{
  const id='c30-BB3-Ad6s2h9c',b='c30-BB3-Ad6s2h-B-C-9c';
  const band=turnBuckets(id).find(s=>s.acting).byEquity[3];
  assert.equal(band.coverage.toFixed(3),'0.359');
  assert.equal(band.bet.toFixed(3),'0.199');
  for(const render of formats){
    const output=render(id,b);
    assert.match(output,/51\.5%/);
    assert.match(output,/25\.0%/);
    assert.doesNotMatch(output,/19\.9%/);
    assert.match(output,/明細/);
  }
});

test('do not compare different seats, different spots, both axes at once, unavailable or repeated rows',()=>{
  for(const [a,b] of [
    [called,called+'-X'],[checked,checked],[checked,'c20-BTN-Ks7s2s-X-X-9c'],
    [paired,'c30-BTN-Ad6s2h-X-X-9c'],[nine,called],[null,checked],['c30-BTN-Ad6s2h',paired],
    [checked,'missing'],[checked,null],[undefined,called],
  ])for(const render of formats)assert.equal(render(a,b),'');
});
