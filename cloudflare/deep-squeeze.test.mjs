import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {events} from './study/notation.js';
import {topics} from './study/content/preflop/index.js';
import {extraPreset} from './study/extra.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

const get=(slug)=>{
  const id='deep-squeeze-'+slug,entry=topics.find(topic=>topic.list.some(row=>row.id===id));
  assert.ok(entry,'No registered squeeze article '+id);
  return entry.list.find(row=>row.id===id);
};
const charts=slug=>get(slug).sections.map(s=>s.chart.rows.map(([,v])=>v));

function replay(key,cases){
  const chapter=topics.find(t=>t.key==='deep-squeeze-'+key);
  assert.ok(chapter,'No topic '+key);
  assert.deepEqual(chapter.list.map(l=>l.id),cases.map(([slug])=>'deep-squeeze-'+slug));
  for(const [slug,d,open,flat,seat,focus,code] of cases){
    const lesson=get(slug),id=lesson.nodeIds[0],n=nodes[id];
    assert.equal(n.depth,d);
    assert.deepEqual(events(n).filter(a=>a.code!=='F').map(a=>[a.seat,a.code]),[[open,'R2.3'],[flat,'C']]);
    assert.equal(n.actor,seat);
    assert.equal(lesson.focus,focus);
    assert.ok(n.actions.some(a=>a.code===code));
    assert.deepEqual(extraPreset(lesson.squeezeStudy.split('/')),{kind:'sq',id,hand:focus});
    for(const k of lesson.nodeIds){
      assert.equal(nodes[k].mode,'ChipEV',k);
      assert.equal(nodes[k].gametype,'MTTGeneral',k);
      const hand=lesson.focusByNode?.[k]??focus;
      assert.ok(nodes[k].hands[hand]?.reach>0,k+' '+hand);
    }
    const entry={lesson,chapter,related:[]},html=readingPage(lesson,entry),md=articleText(entry);
    assert.ok(html.includes('/study/'+lesson.squeezeStudy)&&md.includes('/study/'+lesson.squeezeStudy+'.md)'));
    for(const {chart} of lesson.sections){
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)),slug);
      assert.ok(html.includes(chart.label)&&md.includes(chart.insight),slug);
    }
  }
}

test('60bb seat changes are replayable in the article, the linked squeeze tool and its text version',()=>{
  replay('exceptions',[
    ['exceptions',60,'UTG','UTG+1','BB','AKo','R10.9'],
    ['button',60,'HJ','CO','BTN','KJs','R8.6'],
    ['price',60,'HJ','CO','BB','QJs','R10.9'],
    ['king',60,'HJ','BTN','SB','KQs','R10.4'],
    ['nine',60,'BTN','SB','BB','T9s','R10.9']
  ]);
});

test('both exceptions to the 50–60bb decline in all-ins are blinds against the two earliest seats',()=>{
  const [counts,blinds,shoves,removal,choices,delta]=charts('exceptions');
  assert.deepEqual(counts,[54,2]);
  assert.deepEqual(blinds,[.56,.84,.7,.96]);
  assert.deepEqual(shoves,[6.744,9.504,1.956,3.18,.588,0]);
  assert.deepEqual(removal,[21,10.252,29,11.11,34,14.7]);
  assert.deepEqual(choices,[79.2,53,0,0,0]);
  assert.deepEqual(delta,[.002,.002,-.066,-.119,-.828]);
});

test('similar button participation hides a 60bb change in the value of shoving KJs, unlike TT and AKo',()=>{
  const [split,jam,margin,pay,keep]=charts('button');
  assert.deepEqual(split,[8.51,8.77,5.88,8.41,2.82,.21]);
  assert.deepEqual(jam,[100,0,100,10.38,99,9.4,88.5,10.6]);
  assert.deepEqual(margin,[.148,-.231,.188,-.002,.016,-.002,.004,-.006]);
  assert.deepEqual(pay,[.806,.807,.576]);
  assert.deepEqual(keep,[.806,-.001,.574,-.1]);
});

test('one legal holding less in either part of a fixed BB shove has opposite effects on the AQo price',()=>{
  const [jams,,kept,equity,need,drop,other]=charts('price');
  assert.deepEqual(jams,[100,100,90.2,81,0,0]);
  assert.deepEqual(kept,[8.118,5.67,7.956,11.77]);
  assert.deepEqual(equity,[25.51,50,43.02,61.79]);
  assert.deepEqual(need,[46.55,46.61]);
  assert.deepEqual(drop,[-.918,-.07,.731]);
  assert.deepEqual(other,[41.81,45.52,46.55,49.35]);
});

test('near-equal button flat rates still leave the SB with different lesser kings to target',()=>{
  const [flat,kings,after,ev,shape]=charts('king');
  assert.deepEqual(flat,[17.56,17.34,17.32]);
  assert.deepEqual(kings,[100,0,39.16,21.5,100,100]);
  assert.deepEqual(after,[2.97,1.764,0,14.745,17.604,19.545]);
  assert.deepEqual(ev,[1.13,1.129,1.435,1.078,1.168,1.435]);
  assert.deepEqual(shape,[1.164,1.168,1.129,.678,.851,1.119]);
});

test('K9s and T9s have different reasons to keep the call, and 50bb opposing actions stay labelled separately',()=>{
  const [shoves,margin,extra,,contact,showdown,history]=charts('nine');
  assert.deepEqual(shoves,[0,66.6,0,94.4,0]);
  assert.deepEqual(margin,[-.197,.024,-.043,.055,-.07]);
  assert.deepEqual(extra,[-.147,.002,.013,.003,-.086]);
  assert.deepEqual(contact,[124.39,124.795,126.84,128.425,132.46]);
  assert.deepEqual(showdown,[35.44,34.94,35.28,35.64,35.29]);
  assert.deepEqual(history,[0,36,88,100,46.5]);
});

test('the closing call model, card removal on K72 and separate 50bb caller use their own denominators',()=>{
  assert.deepEqual(charts('exceptions').at(-1),[46.12,47.24,47.09,47.49,26.38]);
  assert.deepEqual(charts('button').at(-1),[72.33,76.06,65.23,69.68,53.23,58.67]);
  assert.deepEqual(charts('price').at(-1),[44.15,46.55,46.77,47.2]);
  assert.deepEqual(charts('king').at(-1),[4.692,3.064,3.128,4.596]);
  assert.deepEqual(charts('nine').at(-1),[40.36,41.47,40.37,41.25,42.06]);
});

test('after BB and opener fold, the button compares its 57.7bb call with 124.3bb across all three SB shoves',()=>{
  assert.deepEqual(charts('king').at(-2),[45.82,46.38,48.23,44.25,45.35,46.32]);
});

test('the pocket pairs and connectors examples are from the same 60bb BB strategy as the mixed comparisons',()=>{
  const byAction=slug=>get(slug).sections.filter(s=>s.chart.colors==='raise').map(s=>s.chart.rows.map(([,n])=>n));
  assert.deepEqual(byAction('price'),[[100,51,16.4,100,0,97.8]]);
  assert.deepEqual(byAction('nine'),[[100,100,100,61.8,100,99.8]]);
});
