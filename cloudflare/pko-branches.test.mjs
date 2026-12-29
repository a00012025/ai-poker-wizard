import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';

const lesson=id=>articleById.get(id).lesson;
function chart(id,index){
  const c=lesson(id).sections[index]?.chart;
  assert.ok(c?.insight,id+' missing comparison '+index);
  assert.ok(studyText('/study/lesson/'+exampleId(id)).includes(c.insight),id+' missing Markdown caption');
  return c.rows.map(([,v])=>v);
}

test('the SB shove shrinks near the bubble but 54s still earns nearly the same share of a showdown',()=>{
  assert.deepEqual(chart('core-pko',5),[39.29,39.03,39.7]);
  for(const id of ['k11587-SB','k11969-SB','k17128-SB']){
    assert.equal(Object.keys(nodes[id].hands).length,169);
    assert.equal(nodes[id].actor,'SB');
    assert.equal(nodes[id.replace('-SB','-BB-SB-jam')].parent,id);
  }
});

test('even stacks allow two directions, each priced using the eliminated player and 19bb left to call',()=>{
  const [small,big]=nodes['k3226-SB'].bounties.slice(-2);
  assert.deepEqual([small,big],[2.842,3.41]);
  const odds=bounty=>+(1900/(41+bounty)).toFixed(2);
  assert.deepEqual(chart('core-pko-equal-blinds',5),[odds(0),odds(small),odds(big)]);
});

test('20bb KQo would gain from a KTs call and lose from an A9o call in chips, despite the bounty',()=>{
  // 41.5bb total, 19bb extra from BB. Compare each possible call to the 4.5bb direct win.
  assert.deepEqual(chart('ko-equal-king',4),[4.5,-1.59,9.83]);
  assert.deepEqual(chart('ko-equal-king',5),[68.5,0,98]);
  assert.deepEqual(nodes['c20-BB-BTN'].stacks,nodes['k3226-BB-BTN'].stacks);
});

test('the same BTN 2bb open and raise sizes produce three different 30bb BB strategies for nines',()=>{
  const tables=['ap-7979-BTN-BB-R2','t3316-BB-BTN','k3185-BB-BTN'].map(id=>nodes[id]);
  assert.equal(new Set(tables.map(n=>JSON.stringify([n.line,n.stacks,n.pot,n.actor,n.actions.map(a=>a.code)]))).size,1);
  assert.deepEqual(chart('ko-equal-thirty',4),[96.1,0,59.8]);
});

test('QJo can have more equity but must fold against the player who covers it',()=>{
  assert.deepEqual(chart('ko-bubble-open',4),[54.06,46.49,56.37,49.27]);
  const btn=nodes['k11969-BB-BTN-jam'],sb=nodes['k11969-BB-SB-jam'];
  assert.deepEqual([btn.pot,sb.pot],[17.5,12]);
  assert.deepEqual([btn,sb].map(n=>n.hands.QJo.freq[n.actions.findIndex(a=>a.code==='C')]),[0,1]);
});

test('the 44 reshove over CO already exists in both non-bounty counterparts',()=>{
  const ids=['s17657-BB-CO','i25a-BB-CO','p25-BB-CO'];
  const rates=ids.map(id=>{
    const n=nodes[id],i=n.actions.findIndex(a=>a.jam);
    assert.equal(n.actions[i].code,'R24');
    return Math.round(100*n.hands['44'].freq[i]);
  });
  assert.deepEqual(rates,[73,100,100]);
  const comparison=lesson('pko-cover').sections[3].paragraphs.find(p=>p.includes('Chip EV')&&p.includes('44'));
  assert.ok(comparison?.includes(rates[0]+'%')&&comparison.includes('24bb'));
});

test('a lower UTG open rate need not remove A9o, even for the identical short stack',()=>{
  assert.deepEqual(chart('pko-target',4),[10.7,72.9,0]);
});

test('not all extra bubble flats are displaced shoves — 43o first disappears then comes back',()=>{
  assert.deepEqual(chart('bubble-pairs',4),[100,0,100]);
});

test('the equal 30bb risk premium peaks at 152, yet the cheap Q9o flat revives there',()=>{
  assert.deepEqual(chart('icm-price',4),[9.04,13.91,13.13]);
});

test('after the 4.5bb SB open, holding AA removes BB jams as well as calls',()=>{
  assert.deepEqual(chart('ft-blinds',4),[65.54,61.62,4.67,7.82]);
});

test('with 22 through 55 missing from the BTN shove A5s gains but 66 loses equity',()=>{
  const n=nodes['k11969-BTN'],i=n.actions.findIndex(a=>a.code==='R15');
  for(const h of ['22','33','44','55'])assert.equal(n.hands[h].freq[i],1);
  for(const h of ['66','77'])assert.equal(n.hands[h].freq[i],0);
  assert.deepEqual(chart('ko-bubble-ace',4),[57.02,57.81,60.09,58.21]);
});

test('six actual preflop folds reverse the ordering of 22 and JTs against a 10bb shove',()=>{
  const sb=nodes['k11969-SB'];
  assert.equal(sb.hands.AQo.freq[sb.actions.findIndex(a=>a.code==='R10')],1);
  for(const [i,seat] of sb.positions.slice(0,7).entries()){
    const n=nodes['k11969-'+seat];
    assert.equal(n.line[0],Array(i).fill('F').join('-'));
    assert.equal(Object.keys(n.hands).length,169);
  }
  const [raw22,bunched22,rawJT,bunchedJT]=chart('ko-bubble-jack',4);
  assert.deepEqual([raw22,bunched22,rawJT,bunchedJT],[47.83,44.24,46.19,46.12]);
  // Cross-check a separate 25M-deal direct run (seed 20261225), inside its 95% margin.
  assert.ok(Math.abs(bunched22-44.284)<.137);
  assert.ok(Math.abs(bunchedJT-46.098)<.096);
});

test('only JTs flips from a flat to a profitable reshove when the shorter CO opens',()=>{
  assert.deepEqual(chart('ko-cutoff',4),[-.02374,.02879,-.05657,-.07908]);
  for(const [seat,jam] of [['HJ','R34'],['CO','R24']]){
    const n=nodes['k11943-BB-'+seat];
    assert.equal(n.pot,4.5);
    assert.equal(n.actions.find(a=>a.jam).code,jam);
  }
});

test('the same BB separates JTs from 44 after the limp but flats both against 4bb',()=>{
  assert.deepEqual(chart('ko-bubble-blinds',4),[100,93.2,.9,92.6]);
});

test('only the part that 3bets can ever 5bet at this final table',()=>{
  const weights=chart('ko-final-close',4);
  assert.deepEqual(weights,[.9,2.1,6]);
  for(const id of ['k17138-BB-BTN4','k17138-BB-BTN4-jam']){
    const n=nodes[id];
    assert.deepEqual(['54s','99','TT'].map(h=>+n.hands[h].reach.toFixed(2)),weights);
    assert.equal(n.hands['54s'].freq[n.actions.findIndex(a=>a.code==='F')],+id.endsWith('-jam'));
  }
});

// Re-price the published one-variable examples from individual hand weights.
// A weight of 0 drops the class. Half weight leaves the rest of the range intact.
for(const [slug,id,code,heroes,affected,weight,expected] of [
  ['live','cold-9370-CO-SB','R34',['88','AQo'],['44'],0,[51.74,53.56]],
  ['refund','cold-11943-CO-SB','R34',['KQs','88'],['KJs','KTs'],.5,[51.03,58.96]],
  ['ace','cold-11964-BTN-back','R32',['ATo','AJo'],['AJo'],0,[41.91,42.92]],
  ['connectors','cold-11943-CO-back','R24',['AJo','JTs'],['AKs','AKo','AQs','AQo'],.5,[38.76,36.84]],
]){
  test('a change to '+affected.join(', ')+' affects both hands in return-bounty-'+slug,()=>{
    const equities=heroes.map(h=>{
      const branch=opposition(nodes[id],h).find(b=>b.code===code);
      const removed=branch.kept.filter(r=>affected.includes(r.name));
      const rest=branch.weight-(1-weight)*removed.reduce((s,r)=>s+r.w,0);
      const earned=branch.eq*branch.weight-(1-weight)*removed.reduce((s,r)=>s+r.w*r.eq,0);
      return +(100*earned/rest).toFixed(2);
    });
    assert.deepEqual(equities,expected);
    const article=studyText('/study/lesson/'+exampleId('return-bounty-'+slug));
    for(const value of equities)assert.ok(article.includes(value+'%'),slug+' missing '+value);
  });
}

test('the SB never jams 77 at 25% left, despite holding all six combos',()=>{
  const n=nodes['cold-9370-CO-SB'];
  assert.equal(Math.round(n.hands['77'].reach),6);
  assert.equal(n.hands['77'].freq[n.actions.findIndex(a=>a.code==='R34')],0);
  assert.ok(!lesson('return-bounty-live').sections[2].paragraphs.some(p=>p.includes('66、77 都還在')));
});

test('TT would rather get a KQs fold and an 88 call on chips alone at equal 100bb',()=>{
  const n=nodes['k3254-BTN-BB3'];
  const paid=100-2.5,final=n.pot+paid+100-13.12;
  assert.equal(final,201.5);
  const result=p=>+(final*p-paid).toFixed(2);
  assert.deepEqual(chart('core-pko-deep',5),[n.pot,result(.5377),result(.8165),result(.83)]);
});

test('A8s unblocks additional A7o and 77, while gaining against both',()=>{
  const bb=nodes['k3226-BB-BTN'];
  assert.deepEqual(chart('core-pko-wheel',5),[52.45,68.18,34.44,46.28]);
  const weights=['A7s','A8s'].map(h=>{
    const jam=opposition(bb,h).find(g=>g.code==='RAI');
    return ['A7o','77'].map(x=>+jam.kept.find(o=>o.name===x).w.toFixed(2));
  });
  assert.deepEqual(weights,[[4.25,3],[6.38,6]]);
  assert.deepEqual(['A7s','A8s'].map(h=>nodes['k3226-BTN-BB3-jam'].hands[h].freq[1]),[0,1]);
});

test('two hands with almost interchangeable EVs for CO pull the SB equity in opposite directions',()=>{
  assert.deepEqual(chart('core-pko-reraise',5),[35.92,33.65,36.85]);
  const n=nodes['cold-9370-CO-back'];
  for(const [h,other] of [['KQo','C'],['AJo','R23.9']]){
    const value=code=>n.hands[h].ev[n.actions.findIndex(a=>a.code===code)];
    assert.ok(Math.abs(value(other)-value('R24'))<.00005);
  }
});

test('SB can still raise over 33.9bb and the final 0.1bb call is an actual BB action',()=>{
  const id='bp25-C-R3.25-R10-R33.9',last=id+'-R34';
  assert.deepEqual(chart('core-pko-limp',5),[1.04,98.96,39.12,60.88]);
  assert.equal(nodes[id].pot,44.9);
  assert.equal(nodes[last].pot,68.9);
  assert.equal(nodes[last].actor,'BB');
  assert.equal(nodes[last].actions.find(a=>a.code==='C').freq,1);
  assert.ok(lesson('core-pko-limp').nodeIds.includes(last));
});

test('33 really folds to the CO jam, which helps 22 more than 44',()=>{
  assert.deepEqual(chart('ko-cutoff-pairs',5),[2.5,-8.83,10.53]);
  for(const [id,code] of [['k12471-BB-CO','R15'],['k12471-BB-CO-jam','F']]){
    const n=nodes[id];
    assert.equal(n.hands['33'].freq[n.actions.findIndex(a=>a.code===code)],1);
  }
});

test('the same nine AJo or QJo have opposite effects on KJo against the final table minraise',()=>{
  assert.deepEqual(chart('ko-cutoff-defence',5),[51.03,51.54,50.58]);
  const open=opposition(nodes['k17128-CO'],'KJo').find(g=>g.code==='R2');
  for(const h of ['AJo','QJo'])assert.equal(+open.kept.find(t=>t.name===h).w.toFixed(2),9);
});

test('losing both underpairs hurts 44 by twelve points and actually helps A5s',()=>{
  assert.deepEqual(chart('ko-cutoff-catch',5),[57.99,45.61,53.05,54.87]);
});

test('the same two small pairs account for less of the 20bb blind shove',()=>{
  assert.deepEqual(chart('ko-equal-catch',5),[56.98,54.38,51.31,51.53]);
});

test('the AJ edge over A5 reverses against stronger aces after the 30bb limp',()=>{
  assert.deepEqual(chart('ko-equal-iso',5),[40.2,71.88,31.67,25.84]);
});

test('K5o and 76s face similar calling frequencies and dissimilar showdown quality',()=>{
  const body=lesson('ko-button-coverage').sections[2].paragraphs.join('');
  for(const h of ['K5o','76s']){
    const call=opposition(nodes['k11969-BB-BTN-jam'],h).find(g=>g.code==='C');
    assert.ok(body.includes((100*call.share).toFixed(1)+'%'));
    assert.ok(body.includes((100*call.eq).toFixed(1)+'%'));
  }
});

test('accounting for six earlier folds puts 98s at nearly the same equity at 750 and 152 left',()=>{
  const body=lesson('ko-big-blind-calls').sections[3].paragraphs.join('');
  for(const [key,estimated,call] of [['k11587',39.78,1],['k11969',39.71,0],['k17128',41.57,0]]){
    assert.ok(body.includes(estimated+'%'));
    const bb=nodes[key+'-BB-SB-jam'];
    assert.equal(bb.hands['98s'].freq[1],call);
    assert.ok(lesson('ko-big-blind-calls').nodeIds.includes(key+'-BB-SB-jam'));
    assert.equal(Object.keys(nodes[bb.parent].hands).length,169);
  }
});

test('conditioning the chip-only all-in on six folds restores the 44 and 77 benchmark',()=>{
  const chip=nodes['c30-BB-limp'];
  const estimate=(call,share)=>+(3*(1-call)+call*(61*share-29)).toFixed(2);
  const values=chart('ko-equal-fours',5);
  assert.deepEqual(values,[
    estimate(.160666,.487472),estimate(.179692,.458930),
    estimate(.163342,.575030),estimate(.181563,.536901)
  ]);
  for(const [i,h] of ['44','77'].entries()){
    const [raw,corrected]=values.slice(i*2,i*2+2);
    const solver=chip.hands[h].ev[chip.actions.findIndex(a=>a.code==='RAI')];
    assert.ok(Math.abs(raw-solver)>.3);
    assert.ok(Math.abs(corrected-solver)<.03);
  }
});
