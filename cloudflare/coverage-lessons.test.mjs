import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};
import {baseline,strategyPreset} from './study/strategy-panel.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import {finalOpening} from './study/final-opening.js';
import {coverageLessons} from './study/content/final/coverage-lessons.js';

const lesson=topic=>coverageLessons.find(l=>l.id==='coverage-'+topic);
function charts(topic){
  assert.ok(lesson(topic),'Missing coverage lesson for '+topic);
  return lesson(topic).sections.map(s=>s.chart.rows.map(([,v])=>v));
}
const formats=(t,spot,hand)=>finalOpening(t,spot,hand,baseline(t,spot));
const firstIn=['UTG','UTG+1','LJ','HJ','CO','BTN','SB'];

// Recount the matched sample from the tools, including the older t/s/k summaries.
// Count seats once, regardless of how many different raise sizes are available.
test('coverage counts are based on complete, ordered three-way matches, without the small blind',()=>{
  const sample=[];
  for(const t of pressure){
    if(t.stage!=='FT'||t.field!==1000||t.remaining!==8)continue;
    const seats=firstIn.map(s=>formats(t,s));
    if(!seats.every(Boolean))continue;
    assert.equal(new Set(t.stacks).size,8);
    for(const [seat,{entries}] of seats.entries()){
      for(const n of entries)assert.equal(Object.keys(n.hands).length,169);
      const [chip,regular,pko]=entries.map(n=>1-n.actions.find(a=>a.code==='F').freq);
      const behind=t.stacks.slice(seat+1),covered=behind.filter(v=>v<t.stacks[seat]).length;
      const blinds=t.stacks.slice(-2).filter(v=>v<t.stacks[seat]).length;
      const average=t.stacks.reduce((s,v)=>s+v)/8;
      sample.push({id:t.id+'-'+firstIn[seat],seat,average,chip,regular,pko,blinds,
        type:covered===behind.length?'all':covered?'mixed':'none'});
    }
  }
  const group=(type,sb=false)=>sample.filter(a=>a.type===type&&(a.seat===6)===sb);
  assert.equal(sample.length,40*7);
  const all=group('all'),mixed=group('mixed'),none=group('none');
  const sizes=[all.length,mixed.length,none.length];
  assert.deepEqual(sizes,[49,147,44]);
  assert.deepEqual(charts('seats')[0],sizes);
  assert.ok(all.every(a=>a.regular>a.chip&&a.pko>a.chip));
  assert.ok(none.every(a=>a.regular<a.chip&&a.pko<a.chip));
  const countByBlinds=[0,1,2].map(n=>mixed.filter(a=>a.blinds===n));
  assert.deepEqual(countByBlinds.map(v=>v.length),[31,78,38]);
  assert.deepEqual(countByBlinds.map(v=>v.filter(a=>a.pko>a.chip).length),charts('blinds')[0]);
  assert.deepEqual(countByBlinds[0].filter(a=>a.regular>a.chip).map(a=>a.id),['t17464-CO']);
  const deeper=a=>a.average>=20;
  assert.deepEqual([all,mixed,none].map(v=>v.filter(deeper).length),[42,107,31]);
  assert.deepEqual(all.filter(a=>deeper(a)&&a.pko<=a.regular).map(a=>a.id),['t17250-BTN']);
  assert.equal(group('all',true).length,15);
  assert.equal(group('all',true).filter(a=>a.regular>a.chip).length,9);
});

test('each lesson links to the same hand and seat in the pressure, three-format and bounty views',()=>{
  assert.equal(coverageLessons.length,7);
  const insights=new Set();
  for(const l of coverageLessons){
    const {id,hero,villain,metric}=l.rotation;
    const seat=firstIn[hero],t=pressure.find(v=>v.id===id);
    const spot=formats(t,seat,l.focus);
    assert.equal(metric,'rp');
    assert.ok(villain>hero);
    assert.ok(strategyPreset(['strategy',id,String(hero),String(villain),seat,l.focus,'raise'])?.final);
    const bounty=bountyView(bountyPath(l.bountyStudy).split('/'));
    assert.deepEqual([bounty.current.regular.id,bounty.current.knockout.id,bounty.hand],
      [l.nodeIds[0],l.nodeIds[1],l.focus]);
    const expected=[l.nodeIds[2],l.nodeIds[0],l.nodeIds[1]];
    assert.deepEqual(spot.paths,expected.map(key=>'/study/spot/'+key+'/'+l.focus));
    const replies=Object.keys(l.focusByNode||{});
    const openings=l.nodeIds.slice(0,l.nodeIds.length-replies.length);
    assert.equal(openings.length%3,0);
    assert.deepEqual(l.nodeIds.slice(openings.length),replies);
    for(const reply of replies){
      const n=nodes[reply];
      assert.ok(openings.includes(n.parent));
      assert.equal(nodes[n.parent].gametype,n.gametype);
      assert.ok(n.hands[l.focusByNode[reply]]?.reach>0);
    }
    for(let i=3;i<openings.length;i+=3){
      const [regular,prize,chip]=l.nodeIds.slice(i,i+3);
      const s=regular.split('-')[1];
      const other=pressure.find(v=>v.lines[s]===regular);
      assert.deepEqual(formats(other,s,l.focus).paths,[chip,regular,prize].map(key=>'/study/spot/'+key+'/'+l.focus));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&!insights.has(chart.insight));
      assert.ok(paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
      insights.add(chart.insight);
    }
  }
});

test('the 45bb CO loses A7o against the 125bb button, whose own RP is much lower',()=>{
  assert.deepEqual(charts('seats').slice(1),[
    [39.7,34.6,21.3],[16.98,14.56,17.9,5.28],[.02209,.01309,-.00511],[11.91,0,1.96,10.08]
  ]);
});

test('the two 34bb CO seats share a mean stack, but A8o and the K4s boundary differ',()=>{
  assert.deepEqual(charts('ladder'),[
    [37.5,37.9,27.5,23.3],[10.45,8.39,13.29,5.64],[100,99.6,47.5,0],[.0016,-.00111,.00764,.00197],[1.09,24.57,.56,20.13]
  ]);
});

test('UTG A2s can open facing higher maximum RP and the 9bb CO is the ordinary FT exception',()=>{
  assert.deepEqual(charts('blinds'),[
    [0,12,22],[12.37,15.75,19.57],[-.00652,.00705,.00773],[0,100,0],[41.09,37.59,52.86,52.87]
  ]);
});

test('LJ keeps all six 55 combos in PKO, but 98s reverses when the 32bb stack can act',()=>{
  assert.deepEqual(charts('pairs'),[
    [20.8,22,29.3],[9.2,0,6,0],[54.6,19,39.6,38.9],[.06057,.00829,.00329,-.01486],[96.73,0,42.77,7.1]
  ]);
});

test('75bb CO can effectively shove 26bb with JTs, but 75bb LJ has to risk 35bb',()=>{
  assert.deepEqual(charts('cap'),[
    [0,9.1,3.7],[5.19,16.52,7.48,18.85],[.02177,.00882,-.00837,-.3003],[100,99.9,0,0],[59.73,57.36,58.84,60.85]
  ]);
});

test('26bb BTN opens slightly less yet moves its six combinations of 55 into 2bb raises',()=>{
  assert.deepEqual(charts('button'),[
    [38.8,51.2,50.5],[30.8,20.4,43.5,7],[.01358,-.02961,-.04645,-.07068],[100,.4,100,31.1],
    [34.94,80.26,80.75,81.29],[.06394,-.15551,.14918,-.08764],[.09225,.05519,.02308,-.00001,-.01043]
  ]);
});

test('SB entries include completes while a deliberate 2bb raise stays separate from the 11bb shove',()=>{
  assert.deepEqual(charts('complete'),[
    [79.5,74.7,79.6,85.1],[35.1,.1,1.3],[-.00517,-.02134,.03662,.04067],[23.1,76.6,98.7,0],
    [99.09,94.11,100,99.89],[0,0,0,88.66],[5,11,7.66,11],[72.73,71.11,32.99,33.03]
  ]);
});

test('recount the exception among 169 starting hands and separate the pairs removed by a bounty adjustment',()=>{
  const regular=nodes['f17550-CO'].hands,prize=nodes['f17348-CO'].hands;
  assert.deepEqual(Object.keys(regular).filter(h=>regular[h].freq[1]<prize[h].freq[1]),['97s']);
  assert.deepEqual([regular['97s'].freq[1],prize['97s'].freq[1],prize['97s'].ev[1]],[0,.1408,-.00005]);
  const threes=['22','33','44'];
  const pairs=id=>threes.reduce((s,h)=>s+6*nodes[id].hands[h].freq[2],0);
  assert.deepEqual(['f17684-CO','f17146-CO'].map(id=>+pairs(id).toFixed(2)),[18,14.82]);
});

test('Actual blind replies follow the ordinary table and the requested sizing, without PKO substitutions',()=>{
  assert.deepEqual(lesson('button').nodeIds.slice(6),
    [2,18].flatMap(r=>['SB','BB'].map(actor=>'ft-17250-BTN-'+actor+'-R'+r)));
  assert.deepEqual(lesson('complete').nodeIds.slice(6),
    [[17616,12],[17238,11]].flatMap(([t,s])=>['C','R2','R'+s].map(reply=>'ft-'+t+'-SB-BB-'+reply)));
});
