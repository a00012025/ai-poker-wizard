import test from 'node:test';
import assert from 'node:assert/strict';
import charts from './study/equity.json' with {type:'json'};
import selectedFlops from './study/selected-flops.json' with {type:'json'};
import nodes from './study/data.js';
import {familyBoards, familySpots, familyCompare, familyStep} from './study/family-compare.js';
import {suitDecision} from './study/suit-decisions.js';
import {equityPath} from './study/equity-lines.js';
import {reportFor} from './study/links.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);

test('representatives cross 12 exact lines and 13 distinct example flops, in both roles',()=>{
  assert.equal(familySpots.length,12);
  assert.equal(new Set(familySpots.map(s=>s.parent)).size,12);
  assert.equal(familyBoards.length,13);
  assert.equal(new Set(familyBoards.map(s=>s.board)).size,13);
  assert.equal(familyBoards.find(b=>b.id==='aceDry').face,'A🔷6♠️2❤️');
  const all=Object.keys(charts).filter(id=>charts[id].board.length===6&&['','X'].includes(charts[id].line[1]));
  const ready=[];
  for(const role of ['oop','ip'])for(const spot of familySpots){
    const {byFamily,bySpot,current}=familyCompare({spot:spot.id,role});
    assert.equal(bySpot.length,12);
    assert.equal(byFamily.length,13);
    assert.equal(current.id,bySpot.find(r=>r.spot.id===spot.id).id);
    for(const row of byFamily){
      assert.equal(row.spot.id,spot.id);
      assert.equal(row.actor,spot[role]);
      if(row.status!=='ready'){
        assert.equal(row.id,null);
        assert.equal(row.pick.status,'unavailable');
        for(const k of ['equity','bet','equityPath','spotPath'])assert.equal(row[k],null);
        assert.deepEqual(row.actions,[]);
        continue;
      }
      const n=nodes[row.id];
      ready.push(row.id);
      assert.equal(row.family.board,n.board);
      assert.equal(row.family.id,charts[row.id].family);
      assert.equal(n.actor,row.actor);
      assert.equal(n.pot,spot.pot);
      assert.equal(n.line[1],role==='ip'?'X':'');
      assert.equal(n.depth,spot.depth);
      assert.equal(row.equity,n.equity[n.actor]);
      assert.deepEqual(row.actions.map(a=>a.freq),n.actions.map(a=>a.freq));
      assert.ok(row.bet>=0&&row.bet<=1);
      assert.equal(row.equityPath,equityPath(row.id,'QQ',80,'curve',role==='ip'?0:1));
    }
  }
  // Every opening is accounted for exactly once. A selected example
  // may be explored on its own without claiming a full family series.
  assert.deepEqual([...ready,...Object.keys(selectedFlops)].sort(),all.sort());
});

test('IP on an infrequent check is conditional and never substituted with a family average',()=>{
  const {current:r,bySpot}=familyCompare({spot:'c30-SB',family:'aceDry',role:'ip',hand:'QQ'});
  assert.equal(r.id,'c30-SB-Ad6s2h-X');
  assert.equal(r.actor,'BB');
  assert.equal(r.priorCheck,.003248);
  assert.equal(r.equity,.47003);
  near(r.bet,.352816);
  assert.notEqual(r.bet,reportFor(r.spot.parent).ip.groups.aceDry.bet/100);
  assert.equal(r.reportPath,'report/30/SRP/SB/BB/ip/aceDry');
  assert.equal(r.pick.reach,1.74);
  near(r.pick.bet,.08617);
  near(r.pick.equity,.7423333333333332);
  assert.equal(bySpot.find(x=>x.spot.id==='limp').reportPath,null);
  const btn=bySpot.find(x=>x.spot.id==='c30-BTN');
  assert.equal(btn.spot.label,'30bb · BTN × BB · SRP');
  assert.equal(btn.spotPath,'spot/c30-BTN-Ad6s2h-X/QQ');
  assert.equal(btn.pick.reach,6);
  near(btn.pick.equity,.8295);
  near(btn.bet,.999793);
  const i=btn.actions.findIndex(a=>a.code==='R1.9');
  near(btn.actions[i].ratio,1/3);
  assert.equal(btn.actions[i].freq,.288317);
  assert.equal(btn.pick.actions[i].freq,.46083);
  assert.equal(btn.pick.actions[i].ev,5.43664);
});

test('jam sizes use the actor’s remaining stack after the actual preflop history',()=>{
  const {bySpot}=familyCompare();
  for(const [id,behind] of [['c30-BTN',27.9],['iso',26.5],['limp',29],['f80-co-btn',59],['f80-lj-sb',58]]){
    const row=bySpot.find(x=>x.spot.id===id);
    const jam=row.actions.find(a=>a.jam);
    assert.equal(jam.bb,behind);
    near(jam.ratio,behind/row.spot.pot);
    assert.equal(row.actions.find(a=>a.code==='X').bb,0);
  }
});

test('a concrete hand stays pinned, including reversed input, blocked cards and missing reach',()=>{
  const {current:r,byFamily}=familyCompare({role:'ip',combo:'QcQd'});
  assert.equal(r.pick.hand,'QQ');
  assert.equal(r.pick.combo,'QdQc');
  assert.equal(r.pick.equity,.829);
  assert.equal(r.pick.reach,1);
  assert.deepEqual(r.pick.actions.map(a=>a.freq),suitDecision(r.id,'QdQc').freq);
  assert.equal(r.equityPath,'equity/c30-BTN-Ad6s2h-X/QQ/80/curve/0/QdQc');
  const mono=byFamily.find(x=>x.family.id==='mono');
  assert.equal(mono.pick.equity,.643);
  assert.equal(mono.pick.actions[0].freq,.692);
  assert.equal(familyCompare({role:'ip',combo:'AsKs',family:'mono'}).current.pick.status,'blocked');
  assert.equal(familyCompare({role:'oop',hand:'KK',family:'trips'}).current.pick.status,'blocked');
  const absent=familyCompare().current;
  assert.equal(absent.bet,0);
  assert.equal(absent.pick.status,'absent');
  assert.equal(absent.pick.equity,null);
  assert.equal(absent.pick.bet,null);
  assert.equal(absent.spotPath,'spot/c30-BTN-Ad6s2h');
});

test('missing OOP, an unknown check, an unreachable check and an existing IP are distinct',()=>{
  assert.equal(familyStep(null,null,'oop').status,'missing');
  assert.equal(familyStep(null,null,'ip').status,'conditional');
  assert.equal(familyStep({actions:[{code:'X',freq:0}]},null,'ip').status,'no-check');
  assert.equal(familyStep({actions:[{code:'R2',freq:1}]},null,'ip').status,'no-check');
  assert.equal(familyStep({actions:[{code:'X',freq:.01}]},null,'ip').status,'missing');
  assert.equal(familyStep({actions:[{code:'X',freq:0}]},{},'ip').status,'ready');
});

test('invalid selections are not silently changed to another decision or another hand',()=>{
  for(const request of [{family:'other'},{spot:'c30'},{role:'sb'},{hand:'QQo'},
    {combo:'AcAc'},{combo:'JxKc'},{combo:'7d5s',hand:'TT'},{hand:'all',combo:'QsQd'},{hand:'toString'}]){
    assert.equal(familyCompare(request),null);
  }
});

test('whole-range mode has no phantom hand or hand-specific spot link',()=>{
  const {current,byFamily}=familyCompare({role:'ip',hand:'all'});
  assert.equal(current.pick,null);
  assert.equal(current.spotPath,'spot/c30-BTN-Ad6s2h-X');
  assert.equal(current.equityPath,'equity/c30-BTN-Ad6s2h-X/QQ/80');
  assert.ok(byFamily.every(row=>row.pick===null));
  assert.ok(current.actions.every(a=>!a.label.includes(a.code)));
  near(current.bet,.999793);
});
