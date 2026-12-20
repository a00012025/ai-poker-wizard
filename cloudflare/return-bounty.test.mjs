import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import showdown from './study/showdown.json' with {type:'json'};
import {classes,handFrequency} from './study/hand-classes.js';
import {events} from './study/notation.js';
import {thirdIds} from './study/third.js';
import {replyPrice} from './study/third-replies.js';

import {returnBounty} from './study/content/pko/return-bounty.js';
const lesson=name=>returnBounty.find(l=>l.id==='return-bounty-'+name);
const figures=name=>lesson(name)?.sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=n=>+n.toFixed(2);
const price=n=>replyPrice({n,moves:events(n)});
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y);

test('each research link opens the same stage, stack order, intervening folds and bet size on both sides',()=>{
  assert.equal(returnBounty.length,4);
  for(const [slug,hand,slot,pk,icm,stage,seat,line,pot] of [
    ['live','AQo','CO-jam-BB',9370,9765,'PCT25','BB','F-F-F-F-R2-F-R34',38],
    ['refund','KQs','CO-jam-back',11943,11617,'BUBBLE152PT','CO','F-F-F-F-R2-F-R34-F',38],
    ['ace','ATo','BTN-catch',11964,11623,'BUBBLE160PT','SB','F-F-F-F-F-R2-R6-F-R32',40],
    ['connectors','AJo','CO-catch',11943,11617,'BUBBLE152PT','SB','F-F-F-F-R2-F-R5-F-R24',31],
  ]){
    const item=lesson(slug),route=item.thirdStudy.split('/');
    const ids=[pk,icm].map(k=>'cold-'+k+'-'+slot);
    assert.equal(item.focus,hand);
    assert.equal(route[3],hand);
    assert.deepEqual(thirdIds(route),ids);
    assert.deepEqual(item.nodeIds.slice(0,2),ids);
    assert.deepEqual(ids.map(id=>nodes[id].mode),['PKO','ICM']);
    for(const id of item.nodeIds){
      assert.equal(nodes[id].unit,'GTOW EV',id);
      assert.deepEqual(nodes[id].stacks,[22,26,28,38,24,32,36,34]);
    }
    for(const id of ids){
      const n=nodes[id];
      assert.deepEqual([n.actor,n.stage,n.line[0],n.pot],[seat,stage,line,pot]);
      assert.ok(n.hands[hand].reach>0);
      assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    }
    for(const {chart,paragraphs} of item.sections){
      assert.ok(chart.insight&&chart.after>=1&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

// Enumerate physical pairs independently of the site's rank-removal formula.
// A folded seat's unknown two cards are not an observation in these estimates.
function matchup(id,action,hero){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===action);
  const deck='shdc'.split('');
  const held=[hero[0]+'s',hero[1]+(hero[2]==='s'?'s':'h')];
  let weight=0,won=0;
  for(const [name,d] of Object.entries(n.hands)){
    let legal=0,all=0;
    for(const a of deck)for(const b of deck){
      if(name.length===2?a>=b:(a===b)!==(name[2]==='s'))continue;
      all++;
      if(!held.includes(name[0]+a)&&!held.includes(name[1]+b))legal++;
    }
    const w=d.reach*handFrequency(name,d)[index]*legal/all;
    weight+=w;
    won+=w*showdown.matrix[classes.indexOf(hero)][classes.indexOf(name)]/10000;
  }
  return round(100*won/weight);
}

test('the live opener prevents quoting heads-up odds and the big blind reverses the AQo shift at 152',()=>{
  assert.deepEqual(figures('live'),[
    [1.6,99.8,99.34,53.09],[61.8,24.3,17.45,55.16],
    [56.85,57.57,57.87,52.21],[.75128,.09701,-.52606,.0144],
  ]);
  for(const key of [9765,9370]){
    const bb=nodes['cold-'+key+'-CO-jam-BB'];
    assert.equal(price(bb),null);
    assert.equal(bb.parent,'cold-'+key+'-CO-SB');
    assert.equal(bb.pot+33,71);
    assert.equal(bb.pot+33+22,93);
    assert.equal(nodes[bb.parent].actions.at(-1).jam,true);
  }
  assert.deepEqual(figures('live')[2],['88','AQo'].flatMap(h=>
    [9765,9370].map(k=>matchup('cold-'+k+'-CO-SB','R34',h))));
});

test('the short CO never wins an SB bounty and ten unmatched blinds leave the pot',()=>{
  assert.deepEqual(figures('refund'),[
    [23.74,31.97,0,99.94],[38.56,50.07,18.44,.08],
    [53.98,55.96,59.86,56.85],[.33658,-.05072,-.06659,.03042],
  ]);
  const sb=[];
  for(const id of lesson('refund').nodeIds.slice(0,2)){
    const opener=nodes[id];
    assert.deepEqual(price(opener),{paid:2,cost:22,refund:10,final:50});
    sb.push(nodes[opener.parent].parent);
    assert.ok(lesson('refund').nodeIds.includes(sb.at(-1)));
    assert.equal(opener.hands.KQs.reach,4);
    assert.equal(opener.hands.KQo.reach,12);
  }
  assert.deepEqual(sb,['cold-11943-CO-SB','ai30-SB']);
  assert.deepEqual(figures('refund')[2],['KQs','88'].flatMap(h=>
    [sb[1],sb[0]].map(id=>matchup(id,'R34',h))));
});

test('ATo raises more but only AJo calls after the button pushes to 32bb, isolating the 6bb price',()=>{
  assert.deepEqual(figures('ace'),[
    [84,66.16,0,100],[99.76,91.45,100,69.95],
    [46.76,40.94,49.05,43.3],[-.49313,-.25463,-.00191,.36535],
  ]);
  for(const key of [11964,11623,11943,11617]){
    const id='cold-'+key+'-BTN-catch',n=nodes[id],first=nodes['cold-'+key+'-BTN-SB'];
    assert.ok(lesson('ace').nodeIds.includes(id));
    const paid=key===11617?7:6;
    assert.deepEqual(price(n),{paid,cost:32-paid,refund:0,final:66});
    for(const h of ['ATo','AJo']){
      const expected=first.hands[h].reach*handFrequency(h,first.hands[h])[2];
      near(n.hands[h]?.reach??0,expected);
    }
  }
  assert.deepEqual(figures('ace')[2],['ATo','AJo'].flatMap(h=>
    [11623,11964].map(k=>matchup('cold-'+k+'-BTN-back','R32',h))));
});

test('JTs reaches the 5bb reraise only in PKO, not a zero-percent call in ICM',()=>{
  assert.deepEqual(figures('connectors'),[
    [0,0,100,100,100],[25.73,39.76,36.03,37.58],
    [-.06356,.09562,.47153,.24564],[35.59,27.55,0,32.35],
  ]);
  const sb=nodes['cold-11943-CO-catch'];
  assert.deepEqual(price(sb),{paid:5,cost:19,refund:0,final:50});
  near(sb.hands.JTs.reach,4*.3235);
  assert.equal(sb.hands.JTs.freq[1],1);
  assert.equal(sb.hands.AJo.freq[1],0);
  assert.equal(nodes['cold-11617-CO-catch'].hands.JTs,undefined);
  assert.equal(nodes['ai30-SB'].hands.JTs.freq[2],0);
  assert.deepEqual(figures('connectors')[1].slice(2),['AJo','JTs'].map(h=>
    matchup('cold-11943-CO-back','R24',h)));
});
