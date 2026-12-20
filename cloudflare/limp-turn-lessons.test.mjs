import test from 'node:test';
import assert from 'node:assert/strict';
import deals from './study/deals.json' with {type:'json'};
import hands from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {figure} from './study/figures.js';

const dry='limp-Ad6s2h',lead=dry+'-vs-R1-C-9c';
const iso='iso-Ad6s2h',barrel=iso+'-X-vs-R2-C-9c-X';
const small='limp-7d6c5c-X-vs-R2-C-9c',large='iso-7d6c5c-vs-R6-C-9c';
const round=(x,d=2)=>+x.toFixed(d);
const sum=rows=>rows.reduce((s,[,weight])=>s+weight,0);

async function lesson(id){
  const {limpTurnLessons}=await import('./study/content/turn/limp-turn-lessons.js');
  const found=limpTurnLessons.find(l=>l.id==='limp-turn-'+id);
  assert.ok(found,id);
  return found;
}

async function values(id){
  return (await lesson(id)).sections.map(s=>s.chart.rows.map(([,x])=>x));
}

function read(id,combo,move){
  const {actions,rows}=hands[id];
  const [,reach,equity,...block]=JSON.parse(rows).find(([c])=>c===combo);
  const i=actions.indexOf(move);
  assert.ok(i>=0,move);
  return {reach,equity:equity/10,pct:block[i]/1000,ev:block[i+actions.length]/100000};
}

// For a known hand, count the other seat's raw arrival weights including
// unshown hands. A class total or the unconditional joint marginal won't do.
function range(id,seat,hero){
  const [a,b]=hero.match(/../g);
  return JSON.parse(deals[id].players[seat].rows).filter(([c])=>!c.includes(a)&&!c.includes(b));
}

function share(rows,condition){
  return round(100*sum(rows.filter(([combo])=>condition(combo)))/sum(rows));
}

test('the opening equity link selects a reachable physical hand on the right side of each four-card board',async()=>{
  for(const [slug,id,combo,key,side] of [
    ['gutter',lead,'5c4h','54o','1'],['kings',barrel,'QsQh','QQ','0'],['eight',large,'Kc8h','K8o','1']
  ]){
    const l=await lesson(slug);
    assert.ok(l.transfer&&l.resolution&&l.rule,slug);
    assert.equal(l.nodeIds[0],id);
    assert.deepEqual(lessonEquity(l),[id,key,'80','curve',side,combo]);
    assert.ok(read(id,combo,'X').reach>=.005);
    assert.ok(l.nodeIds.every(k=>deals[k]&&deals[k].depth===30));
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    for(const {paragraphs,chart} of l.sections){
      assert.ok(paragraphs.length>=2&&paragraphs.length<=4&&paragraphs[chart.after]);
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&chart.rows.length>=2&&chart.rows.length<=5);
      assert.equal(new Set(chart.rows.map(([name])=>name)).size,chart.rows.length);
      assert.ok(chart.rows.every(([name,v])=>name&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
      assert.doesNotMatch(figure(l,chart),/NaN|undefined/);
    }
  }
});

test('a limped ace-high flop changes the same gutshot’s sizing while KQ still wins against most K8 rivers',async()=>{
  const [size,calls,river,targets,ev]=await values('gutter');
  assert.deepEqual(size,[6.11,17.33,5.4,83.2]);
  assert.equal(size[2],read(dry+'-X-X-9c','5c4h','R4.5').pct);
  assert.equal(size[3],read(lead,'5c4h','R7.5').pct);
  assert.deepEqual(calls,['Ks8h','QhTd','Kh6c','As3c'].map(c=>read(dry+'-vs-R1',c,'C').pct));
  assert.deepEqual(calls,[100,99.8,66.8,91]);
  assert.deepEqual(river,[10,41,4,3].map(n=>round(100*n/44)));
  const first=range(lead,'BB','AhJs'),second=range(lead,'BB','9s6h');
  const singleton=rank=>c=>c[0]!==c[2]&&c.includes(rank)&&c.match(/[A962]/g).length===1;
  assert.deepEqual(targets,[first,second].flatMap(rows=>['9','6'].map(k=>share(rows,singleton(k)))));
  assert.deepEqual(targets,[11.26,14.57,8.11,10.39]);
  assert.deepEqual(ev,['5c4h','KcQh'].flatMap(c=>['X','R7.5'].map(m=>round(read(lead,c,m).ev,3))));
  assert.deepEqual(ev,[.984,.99,1.238,.681]);
  assert.equal(round(read(lead,'5c4h','RAI').ev-read(lead,'5c4h','X').ev,3),-1.527);
  assert.ok(read(lead,'9s6h','R7.5').equity>read(lead,'AhJs','R7.5').equity);
  assert.ok(read(lead,'9s6h','R7.5').pct<16&&read(lead,'AhJs','R7.5').pct>99);
});

test('after isolation only the bet and call carries a visible BB range, and overcards hurt QQ more than KK',async()=>{
  const [sizes,calls,river,risk,ev]=await values('kings');
  const quiet=iso+'-X-X-9c';
  assert.ok(JSON.parse(deals[quiet].players.BB.rows).every(([,r])=>r<.005));
  assert.ok(!(await lesson('kings')).nodeIds.includes(quiet+'-X'));
  const pairs=['KsKh','QsQh','JsJh','TsTh'];
  assert.deepEqual(sizes,[87.4,86.4,0,87.3]);
  assert.deepEqual(calls,['KdJc','KhTd','Ks8d','As3c'].map(c=>read(iso+'-X-vs-R2',c,'C').pct));
  assert.deepEqual(calls,[91.4,94.9,0,17.1]);
  assert.deepEqual(river,[44,41,41,38].map(n=>round(100*n/44)));
  const over=['','K','KQ','KQJ'];
  assert.deepEqual(risk,pairs.map((pair,i)=>share(range(barrel,'SB',pair),c=>
    !/[A962]/.test(c)&&c[0]!==c[2]&&[c[0],c[2]].some(v=>over[i].includes(v)))));
  assert.deepEqual(risk,[0,30.85,42.2,44.86]);
  assert.deepEqual(ev,pairs.map(c=>round(read(barrel,c,'R6').ev-read(barrel,c,'X').ev,3)));
  assert.deepEqual(ev,[-.249,.069,.248,.355]);
  assert.equal(read(barrel,'TsTh','R9').pct,60.6);
  assert.equal(read(iso+'-X-vs-R2','7h6h','C').pct,92.5);
  assert.ok(read(barrel,'TsTh','R6').ev>read(barrel,'TsTh','R9').ev);
});

test('a club can play for both the split and the win, but it cannot make the two action histories interchangeable',async()=>{
  const [bets,eights,river,ranges,ev]=await values('eight');
  const kings=['Kd8h','Kc8h'];
  assert.deepEqual(bets,[small,large].flatMap(id=>kings.map(c=>round(100-read(id,c,'X').pct))));
  assert.deepEqual(bets,[44.6,94.7,100,58.6]);
  assert.deepEqual(eights,['8s4h','Tc8d'].flatMap(c=>[
    read('limp-7d6c5c-X',c,'R2').pct,read('iso-7d6c5c-vs-R6',c,'C').pct]));
  assert.deepEqual(eights,[52,100,65.7,100]);
  // T-clubs + 8-diamonds takes away one club. Only the three other tens
  // chop, whereas a plain low eight splits on all non-club rivers.
  // When the other eight is a club, 7c completes the opponent's straight
  // flush. The king of clubs wins on seven cards and splits on 36.
  assert.deepEqual(river,[22,9+35/2,3/2,8+3/2,7+36/2].map(score=>round(100*score/44)));
  const flush=c=>c[1]==='c'&&c[3]==='c';
  assert.deepEqual(ranges,kings.flatMap(c=>{
    const opponent=range(large,'BB',c);
    return [share(opponent,h=>h.includes('8')&&!h.includes('T')&&!flush(h)),share(opponent,flush)];
  }));
  assert.deepEqual(ranges,[13.84,7.77,14.74,5.2]);
  assert.deepEqual(ev,[small,large].flatMap(id=>kings.map(c=>round(read(id,c,'RAI').ev-read(id,c,'X').ev,3))));
  assert.deepEqual(ev,[-.67,-1.105,.07,-.587]);
  assert.equal(read(large+'-X','8s4h','X').pct,99.3);
  assert.equal(read(large+'-X','8c4h','R5').pct,99.3);
  assert.equal(read('iso-7d6c5c-vs-R6','8c4h','C').pct,100);
  assert.equal(read(large+'-X','Tc8d','R5').pct,99);
  assert.equal(read(large,'Tc8h','X').pct,97.4);
  const quiet='iso-7d6c5c-X-X-9c';
  assert.ok((await lesson('eight')).nodeIds.includes(quiet));
  assert.equal(share(range(quiet,'BB','Kc8h'),flush),2.32);
  assert.deepEqual(['R2','R4'].map(k=>read(quiet,'Kc8h',k).pct),[51.6,47.9]);
});
