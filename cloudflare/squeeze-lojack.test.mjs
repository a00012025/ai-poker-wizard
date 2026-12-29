import assert from 'node:assert/strict';
import test from 'node:test';
import {deck} from './study/board.js';
import {handClass,classSize,handFrequency} from './study/hand-classes.js';
import {premiumAtTable} from './study/content/preflop/joint-folds.js';
import nodes from './study/data.js';

// Enumerate two actual holdings, then apply inclusion-exclusion to up
// to four remaining seats. The production calculation groups ranks.
const choose=(n,m)=>m<0?0:m===0?1:n<m?0:choose(n-1,m-1)*n/m;
function physical(id,code,known){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code),rows=[];
  for(const [j,x] of deck.entries())for(const y of deck.slice(j+1)){
    if(known.includes(x)||known.includes(y))continue;
    const name=handClass(x+y),hand=n.hands[name],mass=hand.reach*handFrequency(name,hand)[i]/classSize(name);
    if(mass>0)rows.push({x,y,mass,top:['QQ','KK','AA','AKs','AKo'].includes(name)});
  }
  return rows;
}
function all(n,m,s){
  // s specified seats all have one of QQ, KK, AA or AK.
  if(s===0)return 1;
  const d=choose(46-2*(s-1),2);
  const pairs=(live,k)=>{
    let out=1;
    for(let i=0;i<k;i++)out*=choose(live-2*i,2);
    return out;
  };
  let ways=0,total=d;
  for(let j=0;j<=s;j++)ways+=choose(s,j)*pairs(n,j)*pairs(m,s-j);
  for(let i=0;i<s-1;i++)total*=choose(46-2*i,2);
  return ways/total;
}
function byDeal(id,hero){
  const n=nodes[id],bets=physical(n.parent,n.line[0].split('-').find(c=>c.startsWith('R')),hero);
  const calls=physical(id,'C',hero),result=Array(5).fill(0);
  let total=0;
  for(const p of bets)for(const q of calls){
    if(p.x===q.x||p.y===q.x||p.x===q.y||p.y===q.y)continue;
    const mass=p.mass*q.mass;
    total+=mass;
    const dead=[p.x,p.y,q.x,q.y,...hero.match(/../g)];
    const n=8-dead.filter(c=>'AK'.includes(c[0])).length,m=4-dead.filter(c=>c[0]==='Q').length;
    for(let s=0;s<=4;s++){
      if(p.top||q.top)result[s]+=mass;
      else for(let j=1;j<=s;j++)result[s]+=mass*choose(s,j)*all(n,m,j)*(-1)**(j+1);
    }
  }
  return result.map(r=>r/total);
}
test('QQ+ or AK after an open and a flat counts overlaps and unacted seats without replacement',()=>{
  for(const h of ['AsQs','KsKc']){
    const k='d35-UTG-LJ-2';
    const wanted=byDeal(k,h);
    for(const [i,p] of wanted.entries())assert.ok(Math.abs(p-premiumAtTable(k,h,i))<1e-10);
  }
});
test('a third player with two aces cannot sit behind an AA-only open and an A8s-only flat',()=>{
  assert.throws(()=>premiumAtTable('d9-UTG+1-HJ-2','AsAd',2));
  assert.ok(Math.abs(premiumAtTable('d9-UTG+1-HJ-2','KsKd',2)-1)<1e-10);
  for(const seats of [5,-1,1.5])assert.throws(()=>premiumAtTable('d35-UTG-LJ-2','AcQd',seats));
});
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {workedHand} from './study/course/compile.js';

function read(name,id,h){
  const e=articleById.get('squeeze-lojack-'+name);
  assert.ok(e,name);
  const l=e.lesson;
  assert.equal(l.nodeIds[0],id);
  assert.equal(l.focus,h);
  const {controls}=lessonStudy(l);
  assert.equal(controls.nodeIds[0],id);
  const doc=articleText(e);
  return l.sections.map(s=>{
    assert.ok(doc.includes(s.chart.label)&&doc.includes(s.chart.insight));
    return s.chart.rows.map(([,v])=>v);
  });
}
test('with an LJ flat, moving AQs around the table increases every EV but changes which one leads',()=>{
  const r=read('ace','br-d35-UTG-LJ-2-C','AQs');
  assert.deepEqual(r[0],[90,47.5,.6]);
  assert.deepEqual(r[1],[1.129,1.212,1.343]);
  assert.deepEqual(r[2],[1.127,1.21,1.415]);
  assert.deepEqual(r[3],[16.75,22.37,20.99,19.59]);
  assert.deepEqual(r[4],[.99,1.192,1.414]);
  assert.deepEqual(r[5],[.509,.916,1.299,-.139,-.02,.071]);
  assert.deepEqual(r[6],[16.75,15.45]);
  assert.deepEqual(r[7],[90,64,47.5,2.5,.6,0]);
  assert.deepEqual(r[8],[-.002,.025]);
});
test('40bb KQs earns less than AQs by shoving but more than KQs by flatting',()=>{
  const r=read('king','br-d40-UTG-LJ-2-C-F-F','KQs');
  assert.deepEqual(r[0],[100,0,0,0,0,100]);
  assert.deepEqual(r[1],[1.107,.757]);
  assert.deepEqual(r[2],[1.321,.65]);
  assert.deepEqual(r[3],[58.07,55.31,49.37,47.95]);
  assert.deepEqual(r[4],[1.3,2.58,3.62,1.75,9.98,9.77]);
  assert.deepEqual(r[5],[10.26,12.61]);
  assert.deepEqual(r[6],[1.248,.495]);
  assert.deepEqual(r[7],[-.466,-.003,-.31,.102,-.214,.107]);
  assert.deepEqual(r[8],[100,100,100,64,100,0]);
  assert.deepEqual(r[9],[17.21,14.81]);
});
test('a ten blind increase changes the exposure to a single caller, not the reward when everyone folds',()=>{
  const r=read('fifty','br-d50-UTG+1-LJ-2-C-F-F','KQs');
  assert.deepEqual(r[0],[33,0,100,0,100,0]);
  assert.deepEqual(r[1],[7.1,7.1]);
  assert.deepEqual(r[2],[47.17,47.71]);
  assert.deepEqual(r[3],[.127,-.409,-14.764,-18.812]);
  assert.deepEqual(r[4],[.529,-.234,.731,.082,.757,.389]);
  assert.deepEqual(r[5],[-.011,-.004,-.002]);
  assert.deepEqual(r[6],[-.823,-.273,-.572,-.007,-.259,.002]);
  assert.deepEqual(r[7],[21.5,33,45.5]);
  assert.deepEqual(r[8],[.683,-.596]);
});

test('40bb KQs 只用 UTG 棄牌後 LJ 願意跟注的組合比較 8bb 和全下',()=>{
  const l=articleById.get('squeeze-lojack-king').lesson;
  const table=l.sections[6].comparison;
  assert.equal(table?.unit,'組');
  assert.deepEqual(table.rows.map(([h,v])=>[h,...v.map(n=>+n.toFixed(3))]),[
    ['AQo',3.474,0],['AQs',3,1.575],['KJs',2.598,0]
  ]);
});

test('KQs 對 UTG 的跟注範圍在兩種深度勝率相同，對 LJ 則不同。別把 99 當 UTG 的跟注',()=>{
  const l=articleById.get('squeeze-lojack-fifty').lesson;
  const table=l.sections[3].comparison;
  assert.ok(table);
  assert.deepEqual(table.rows.map(([h,v])=>[h,...v.map(n=>+(n*100).toFixed(1))]),[
    ['UTG',29.4,29.4],['LJ',41,41.5]
  ]);
});

test('50bb KQs 舊例第一張表先對照 UTG 開池的兩種深度，不能只看 UTG+1 的 45.5% 全下',()=>{
  const l=workedHand(articleById.get('squeeze-lojack-fifty').lesson);
  const [table]=lessonStudy(l).ranges;
  assert.deepEqual([table.hand,table.index],['KQs',0]);
  assert.deepEqual(table.spots.map(({id,hands})=>{
    const n=nodes[id];
    return [n.actor,n.depth,n.line[0],hands.KQs.at(-1)];
  }),[
    ['BTN',40,'R2.3-F-C-F-F',1],
    ['BTN',50,'R2.3-F-C-F-F',0],
    ['BTN',50,'F-R2.3-C-F-F',.455]
  ]);
});
