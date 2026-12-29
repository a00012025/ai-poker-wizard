import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {squeezeThirty} from './study/content/preflop/squeeze-thirty.js';
import {squeezeOpening} from './study/coverage.js';
import {extraPreset} from './study/extra.js';
import {readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {neighbors,seriesByKey} from './study/catalog.js';

const lesson=k=>squeezeThirty.find(l=>l.id==='squeeze-thirty-'+k);
const charts=k=>lesson(k).sections.map(s=>s.chart.rows.map(([,value])=>value));
const all=Object.values(nodes).filter(n=>n.depth===30&&squeezeOpening(n));
const round=(n,d=2)=>+n.toFixed(d);

test('the reader links to all three selected seats and the focus hand in the squeeze depth tool',()=>{
  assert.equal(squeezeThirty.length,7);
  for(const [key,id,hand] of [
    ['ak','CO-BTN-BB','AKs'],['nines','UTG-BTN-SB','99'],['broadway','UTG+1-LJ-HJ','QJs'],
    ['jacks','LJ-CO-BTN','JJ'],['seven','CO-BTN-BB','A7o'],['defend','UTG+1-CO-BB','J8o'],['suited','BTN-SB-BB','98s'],
  ]){
    const l=lesson(key),start='sq30-'+id;
    assert.equal(l.nodeIds[0],start);
    assert.equal(l.focus,hand);
    const path='extra/sq/'+start+'/'+hand;
    assert.equal(l.squeezeStudy,path);
    assert.deepEqual(extraPreset(path.split('/')),{kind:'sq',id:start,hand});
    assert.equal(seriesByKey.get('squeeze-thirty-ak')?.list,squeezeThirty);
    const html=readingPage(l,neighbors(l));
    assert.ok(html.includes('href="/study/'+path+'"'),id);
    assert.ok(studyText('/study/'+path).includes('/spot/'+start+'/'+hand+'.md'),id);
    for(const key of l.nodeIds){
      const n=nodes[key];
      assert.ok(n,key);
      assert.equal(n.depth,30);
      assert.equal(n.gametype,'MTTGeneral');
    }
  }
});

test('the seven squeeze lessons share their exact seats, depth and example via Markdown',()=>{
  for(const l of squeezeThirty){
    const md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(md.includes('/study/'+l.squeezeStudy+'.md)'),l.id);
    assert.ok(md.includes('/study/spot/'+l.nodeIds[0]+'/'+l.focus+'.md)'),l.id);
  }
});

test('suited AK has only three exceptions and none exceeds a tiny EV gap',()=>{
  const [majority,edge,blocked,kings,exception]=charts('ak');
  assert.equal(all.length,56);
  assert.deepEqual(lesson('ak').sections[0].chart.colors,['raise','raise','raise','jam']);
  assert.deepEqual(majority,[56,56,53,56]);
  assert.deepEqual(edge,[-.917,-.284,-.075,.007]);
  assert.deepEqual(blocked,[3,2,6,7]);
  assert.deepEqual(kings,[.011,.486,-.637,-.235]);
  assert.deepEqual(exception,[.002,0,-.001]);
  assert.equal(Math.min(...all.map(n=>n.hands.AKo.freq[3])),.6);
  assert.equal(all.filter(n=>n.hands.AKs.freq[3]>.5).length,3);
  for(const n of all){
    assert.equal(n.actions[3].jam,true);
    assert.equal(n.actions[2].jam,false);
    assert.equal(n.hands.AA.freq[2],1);
    assert.equal(n.hands.KK.freq[2],1);
    if(n.hands.AKs.freq[3]>.5)assert.ok(Math.abs(n.hands.AKs.ev[3]-n.hands.AKs.ev[2])<.0021);
  }
  const co=nodes['sq30-CO-BTN-BB-jam'];
  assert.deepEqual(co.hands.KJs.ev,[.015,.026]);
});

test('changing only the caller reshapes the small blind nines at one 8.1bb price',()=>{
  const [jam,flat,aceKing,raise,pairs]=charts('nines');
  assert.deepEqual(jam,[0,0,28.5,48.5,77]);
  assert.deepEqual(flat,[4.35,6.36,8.63,11.67,14.66]);
  assert.deepEqual(aceKing,[3.18,4.14,4.26,3.36,0]);
  assert.deepEqual(raise,[-.002,-.001,.009,.157,.633]);
  assert.deepEqual(pairs,[-.003,.635,1.554]);
  for(const caller of ['UTG+1','LJ','HJ','CO','BTN']){
    const n=nodes['sq30-UTG-'+caller+'-SB'];
    assert.equal(n.pot,6.7);
    assert.equal(n.actions[2].code,'R8.1');
    assert.equal(n.positions.at(-1),'BB');
  }
  assert.equal(nodes['sq30-UTG-BTN-SB'].hands['99'].ev[3],2.431);
});

test('QJs and KTs exchange jobs and the CO price is not 7.4bb',()=>{
  const [choice,traps,margin,shove,reply]=charts('broadway');
  assert.deepEqual(choice,[87,68.5,64.5,56.5]);
  assert.deepEqual(lesson('broadway').sections[0].chart.colors,['call','jam','raise','call']);
  assert.deepEqual(traps,[.8,.66,.89,1.74]);
  assert.deepEqual(margin,[.147,.003,-.247,-.299]);
  assert.deepEqual(shove,[68.5,83,73.5]);
  assert.deepEqual(reply,[.006,.008,-3.501,-3.289]);
  assert.deepEqual(['HJ','CO','BTN'].map(p=>nodes['sq30-UTG+1-LJ-'+p].actions[2].code),['R7.4','R7.5','R7.4']);
  assert.equal(nodes['sq30-LJ-HJ-BTN-raise-F'].hands.KTs.reach,3.112);
  assert.equal(nodes['sq30-LJ-HJ-BTN-raise-F'].hands.QJs.freq[0],1);
});

test('the 7.4bb comparison is an ordinary squeeze and both players may still rejam',()=>{
  const id='sq30-LJ-HJ-BTN';
  assert.equal(nodes[id].actions.find(a=>a.code==='R7.4').jam,false);
  for(const k of [id+'-raise',id+'-raise-F']){
    const n=nodes[k];
    assert.ok(n.actions.some(a=>a.jam&&a.code==='RAI'));
    assert.equal(n.hands.QJs.freq[0],1);
  }
  const labels=lesson('broadway').sections.flatMap(s=>s.paragraphs)
    .flatMap(t=>t.split(/[。！？]/)).filter(t=>t.includes('QJs')&&t.includes('7.4bb'));
  assert.ok(labels.length);
  for(const t of labels)assert.doesNotMatch(t,/7\.4bb[^，。]*跟注全下/);
});

test('BTN JJ shifts toward 7.4bb while TT stays aggressive and the caller can still shove',()=>{
  const [jacks,tens,edge,premiums,returning]=charts('jacks');
  assert.deepEqual(jacks,[95,49.5,39.4,24.8]);
  assert.deepEqual(tens,[95.5,100,99.6,99.8]);
  assert.deepEqual(edge,[.004,-.002,.002,-.001]);
  assert.deepEqual(premiums,[2.85,3.21,4.09,5.88]);
  assert.deepEqual(returning,[62.43,100,73.77,100]);
  const co=lesson('jacks').nodeIds.map(id=>nodes[id]).find(n=>n.line[0]==='F-F-R2.1-F-C-R7.4-F-F-F');
  assert.equal(co.actor,'CO');
  assert.equal(co.pot,14.1);
  assert.equal(co.hands['99'].reach,3.516);
  assert.equal(co.hands.JJ.reach,2.004);
});

test('the seven blocks part of a real BTN reshove without turning the BB squeeze into a jam',()=>{
  const [small,price,weight,replies,margin]=charts('seven');
  assert.deepEqual(small,[24.5,0,75.5,49.5,41]);
  assert.equal(lesson('seven').sections[0].chart.colors,'raise');
  assert.equal(lesson('seven').sections[3].chart.colors,'jam');
  assert.deepEqual(price,[-.314,-.002,.246,.248]);
  assert.deepEqual(weight,[3.76,1.88,2.83,1.42]);
  assert.deepEqual(replies,[0,75.4,40,0]);
  assert.deepEqual(margin,[-.002,.002,.001,-.007]);
  const n=nodes['sq30-CO-BTN-BB-raise-F'];
  assert.equal(n.hands['77'].reach,3.756);
  assert.equal(round(n.hands['77'].reach*n.hands['77'].freq[2]/2),1.42);
  assert.ok(all.every(n=>n.hands.A7o.freq[3]===0));
});

test('a wider open can coincide with more BB folds, but J8s still calls at each seat',()=>{
  const [fold,calls,dominated,edge,contrast]=charts('defend');
  assert.deepEqual(fold,[32.19,40.68,28.28,33.52]);
  assert.deepEqual(calls,[100,1.5,100,98.4]);
  assert.deepEqual(dominated,[2.61,6.885,6.876,8.694]);
  assert.deepEqual(edge,[.412,.431,.447,.459]);
  assert.deepEqual(contrast,[100,70,46.8,32.8]);
  for(const p of ['UTG','UTG+1','LJ','HJ']){
    const n=nodes['sq30-'+p+'-CO-BB'];
    assert.equal(n.pot,6.7);
    assert.equal(n.actions[2].code,'R8.9');
    assert.equal(n.hands.J8s.freq[1],1);
  }
});

test('98s differs from 87s and T9s with the same flat and same 8.1bb squeeze option',()=>{
  const [push,edge,caller,neighbors,btn]=charts('suited');
  assert.deepEqual(push,[78.72,0,0]);
  assert.deepEqual(edge,[.004,-.013,-.109]);
  assert.deepEqual(caller,[9.02,3.72,.66]);
  assert.deepEqual(neighbors,[-.133,-.109,.099]);
  assert.deepEqual(btn,[74,72,100,100]);
  for(const pos of ['HJ','CO','BTN']){
    const n=nodes['sq30-'+pos+'-SB-BB'];
    assert.equal(n.actions[2].code,'R8.1');
    assert.equal(n.pot,6.2);
    assert.equal(n.hands['87s'].freq[1],1);
  }
  assert.equal(nodes['sq30-BTN-SB-BB-raise-F'].hands['98s'].freq[0],1);
  assert.equal(nodes['sq30-BTN-SB-BB-jam'].hands.KJo.freq[0],1);
});

test('AK changes postflop prospects despite almost identical double-fold chances on either squeeze size',()=>{
  assert.deepEqual(charts('ak')[5],[46.4,46.4,60.89,60.89]);
  assert.deepEqual(charts('ak')[6],[63.85,44.62,39.48,39.48]);
});

test('compare the small blind pairs only to the first flat, before anybody faces a squeeze',()=>{
  assert.deepEqual(charts('nines')[5],[49.93,52.27,55.56,52.89]);
});

test('LJ first and HJ after a fold leave different heads-up subsets for the suited broadways',()=>{
  assert.deepEqual(charts('broadway')[5],[33.39,37.19,34.61,40.23,33.43,39.54]);
  assert.deepEqual(charts('jacks')[5],[2.06,2.02,2.95,3.57]);
  assert.deepEqual(charts('jacks')[6],[34.98,58.03,48.22]);
});

test('A7o blocks more BTN jams but A8o takes the pot more often on the exact two-fold branch',()=>{
  assert.deepEqual(charts('seven')[5],[15.98,10.96,15.72,11.61]);
  assert.deepEqual(charts('seven')[6],[46.48,46.63,46.43]);
});

test('the big blind already posted 1bb and needs both opponents to fold to win immediately',()=>{
  for(const id of ['raise','raise-F','jam','jam-F'])assert.ok(lesson('defend').nodeIds.includes('sq30-UTG+1-CO-BB-'+id));
  assert.deepEqual(charts('defend')[5],[54.11,42.85,81.23,56.64]);
});

test('T9s does not win more uncontested pots than 98s but fares better against SB calls containing A8',()=>{
  assert.deepEqual(charts('suited')[5],[59.97,60.64,60.03]);
  assert.deepEqual(charts('suited')[6],[32.56,31.84,37.99,31.09]);
});
