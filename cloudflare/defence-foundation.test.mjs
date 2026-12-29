import test from 'node:test';
import assert from 'node:assert/strict';
import {defenceLessons} from './study/content/core/defence-lessons.js';
import nodes from './study/data.js';
import {lessonExample,lessonSequence} from './study/learning.js';

const lessonFor=slug=>defenceLessons.find(l=>l.id==='core-defence-'+slug);
const figures=slug=>lessonFor(slug).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('each additional chapter can replay its example and render its chart after the setup',()=>{
  assert.deepEqual(Object.fromEntries(['open','bb','threebet','squeeze'].map(topic=>
    [topic,defenceLessons.filter(l=>l.topic===topic).length])),{open:7,bb:3,threebet:6,squeeze:3});
  assert.equal(new Set(defenceLessons.map(l=>l.id)).size,defenceLessons.length);
  for(const lesson of defenceLessons){
    const group=lessonSequence(lesson).map(id=>nodes[id]);
    const example=lessonExample(lesson,group);
    assert.equal(example(group[0]),lesson.focus,lesson.id);
    for(const n of group){
      assert.equal(n.mode,'ChipEV');
      assert.ok(!n.board&&new Set(n.stacks).size===1,lesson.id);
      assert.ok(n.hands[example(n)]?.reach>0,lesson.id+' '+example(n));
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get,lesson.id);
      assert.ok(chart.insight&&paragraphs[chart.after],lesson.id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,lesson.id);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)),lesson.id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('the 25bb opener with kings can receive almost the same fold rate from BB while the surrendered equity changes',()=>{
  const [raise,edge,reply,opponents,without,callers,seats,aces]=figures('opener-kings');
  assert.deepEqual(raise,[4.59,5.26,2.63,14.64]);
  assert.deepEqual(edge,[10.186,10.223,9.499,8.927]);
  assert.deepEqual(reply,[42.21,43.02,64.5,63.87]);
  assert.deepEqual(opponents,[71.75,70.94,87.12,88.79]);
  assert.deepEqual(without,[78.04,82.96,88.44,87.99]);
  assert.deepEqual(callers,[0,7.19,21.49,26.08]);
  assert.deepEqual(seats,[1.5,0,38.2,85.5]);
  assert.deepEqual(aces,[1.216,1.928,-.037,.572]);
  assert.equal(lessonFor('opener-kings').nodeIds[0],'br-c25-BB-UTG-R7.5');
});

test('same 17bb price with K6s flips between CO and BTN and taking out three light BB reraises reverses the equity order',()=>{
  const [open,edge,price,blocked,mix,hands,without,flop]=figures('opener-six');
  assert.deepEqual(open,[.026,.111,-.182,-.007]);
  assert.deepEqual(edge,[-.008,.044,-1.078,-1.029]);
  assert.deepEqual(price,[29.63,42.25,39.91,40.27]);
  assert.deepEqual(blocked,[22.61,37.66,8.24,11.33]);
  assert.deepEqual(mix,[36.46,30.07,4.99,13.7]);
  assert.deepEqual(hands,[27.69,28.84,65.05,65.84]);
  assert.deepEqual(without,[40.8,41.9,39.49,38.16]);
  assert.deepEqual(flop,[13.54,71.21,86.77,95.66]);
  assert.equal(lessonFor('opener-six').nodeIds[0],'br-c17-BB-CO-R6');
});

test('40bb JT leaves nine JT folds. Ignoring a live big blind makes two losing jams appear profitable',()=>{
  const [play,kept,call,fold,equity,model,joint,actual,depth]=figures('sb-jt');
  assert.deepEqual(play,[67,0,9.5,71.5]);
  assert.deepEqual(kept,[3,6,2,7]);
  assert.deepEqual(call,[0,0,80,12]);
  assert.deepEqual(fold,[75.8,75.8,77.73,77.73]);
  assert.deepEqual(equity,[36.36,33,35.97,32.56]);
  assert.deepEqual(model,[1.294,.628,1.503,.88]);
  assert.deepEqual(joint,[71.95,71.95,72.84,72.84]);
  const replies=lessonFor('sb-jt').nodeIds.map(id=>nodes[id]).filter(n=>n.actor==='BB');
  assert.equal(replies.length,2);
  for(const n of replies)assert.equal(Object.keys(n.hands).length,169);
  assert.deepEqual(actual,[.471,-.357,.524,-.29]);
  assert.deepEqual(depth,[.05,0,-.508,-1.67]);
});

test('the SB chart distinguishes its overall increase in jams from KJs going the other way',()=>{
  const [range,choices,denied,called,edge]=figures('sb-kings');
  assert.deepEqual(range,[2.31,6.7]);
  assert.deepEqual(choices,[100,0,16,100]);
  assert.deepEqual(denied,[48.64,39.81]);
  assert.deepEqual(called,[35.58,38.12,34.49,36.74]);
  assert.deepEqual(edge,[.039,-.002,-.001,.046]);
});

test('25bb small pairs leave the flat against CO even though the chance of two folds declines',()=>{
  const [flat,bb,reshove,both,thin,alternatives,depth]=figures('sb-pairs');
  assert.deepEqual(flat,[76,0,18,0]);
  assert.deepEqual(bb,[29.18,21.47,92.91,91.05]);
  assert.deepEqual(reshove,[40.67,45.41,48.05,84.04]);
  assert.deepEqual(both,[59.78,59.29,59.89,59.36]);
  // Removing 44 from the opener's call helps 22 and hurts 55.
  assert.deepEqual(thin,[37.8,38.15,41.33,40.55]);
  assert.deepEqual(alternatives,[.04,0,.145,.046]);
  assert.deepEqual(depth,[.363,.145,-.003,-.064,-.319]);
});

test('T9s and 98s have nearly the same fold estimate, but removing 88 through TT reverses their equity order',()=>{
  const [push,folds,pairs,called,back,price,depth]=figures('sb-connectors');
  assert.deepEqual(push,[14.39,97.5,0,0]);
  assert.deepEqual(folds,[59.67,58.89,59.39,58.91]);
  assert.deepEqual(pairs,[38.87,17.81,48.9,38.93]);
  assert.deepEqual(called,[37.15,36.44,37.02,37.6]);
  assert.deepEqual(back,[0,6.5,82.5,100]);
  assert.deepEqual(price,[1.478,1.16,-.003,-.14]);
  assert.deepEqual(depth,[.001,.011,-.025,-.217]);
});

test('the same 542 flop can give SB three ranks of sets at 40bb and none at 25bb after a flat',()=>{
  const decisions=lessonSequence(lessonFor('sb-pairs')).map(id=>nodes[id]);
  for(const [depth,opened,flat] of [[25,'R2.1',0],[40,'R2.3',1]]){
    const node=decisions.find(n=>n.depth===depth&&n.actor==='SB'&&n.line[0]==='F-F-F-F-'+opened+'-F');
    const call=node.actions.findIndex(a=>a.code==='C');
    for(const pair of ['55','44','22'])assert.equal(node.hands[pair].freq[call],flat,pair);
    assert.equal(node.hands.AA.freq[call],depth===25?.375:0);
  }
});

test('opening, calling and raising ranges used in comparisons are replayable from the article',()=>{
  for(const [slug,ids] of [
    ['sb-kings',['c30-UTG','c30-CO']],
    ['sb-jacks',['d30-UTG-SB-3jam']],
    ['sb-depth',['d20-CO-SB-3jam','br-d40-CO-SB-2-RAI-F','br-d40-CO-SB-2-R8.6-F']],
    ['bb-threes',['c14-UTG+1','c14-CO','c14-BTN']],
    ['five-aq',['c100-BB-UTG','c100-BB-HJ']],
    ['cold-nines',['cold-7979-UTG-SB','od-7979-UTG+1-SB','od-7979-LJ-SB','od-7979-HJ-SB']],
    ['squeeze-twos',['d20-BTN-SB-2','d30-BTN-SB-2']],
    ['squeeze-cutoff',['sq30-CO-BTN-BB-jam','c50-BB-CO','sq50-CO-BTN-BB']],
    ['squeeze-hijack',['sq20-LJ-HJ-BTN','sq30-LJ-HJ-BTN','sq50-LJ-HJ-BTN']]
  ]){
    const sequence=lessonSequence(lessonFor(slug));
    for(const id of ids)assert.ok(sequence.includes(id),slug+' '+id);
  }
});

test('comparing suited and offsuit ace-jack preserves the opponent and subtracts the EV of folding to a reshove',()=>{
  const [,eq,,call]=figures('sb-jacks');
  assert.deepEqual(eq,[46.95,44.04]);
  assert.deepEqual(call,[5.938,-2.116]);
});

test('the button trap accounts for the aces already out and the CO folding to the BB squeeze',()=>{
  const [f,blinds,after]=figures('button-trap');
  assert.deepEqual(f,[100,0,37.5,0]);
  assert.deepEqual(blinds,[9.54,10.16,14.45]);
  assert.deepEqual(after,[.636,.197,.235,-.752]);
});

test('when BTN reshoves over 8.8bb, BB calls T9s and folds J9o despite both being behind AQs',()=>{
  const lesson=lessonFor('button-trap');
  assert.equal(lesson.focusByNode['sq30-CO-BTN-BB-raise'],'66');
  const bb=nodes['sq30-CO-BTN-BB'];
  const small=bb.actions.findIndex(a=>a.code==='R8.8');
  const pairs=Object.entries(bb.hands).filter(([h,x])=>h.length===2&&x.freq[small]>0);
  assert.deepEqual(pairs.map(([h])=>h).sort(),['AA','KK','QQ']);
  assert.deepEqual(figures('button-trap')[3],[22.15,37.63,16.86,33.62]);
  const after='after30-CO-BTN-BB';
  assert.ok(lesson.nodeIds.includes(after));
  const n=nodes[after];
  assert.equal(n.parent,'sq30-CO-BTN-BB-raise-F');
  assert.equal(n.pot,42.4);
  assert.deepEqual([n.hands.T9s.reach,n.hands.J9o.reach],[2.6,4.032]);
  assert.deepEqual([n.hands.T9s.freq[1],n.hands.J9o.freq[1]],[1,0]);
  assert.deepEqual(figures('button-trap')[4],[2.009,-1.512]);
  assert.doesNotMatch(lesson.sections.flatMap(s=>s.paragraphs).join(''),/遇到反推會棄牌，BTN/);
});

test('a depth trend in jams does not substitute an unavailable small 3bet at 20bb',()=>{
  const [freq,values,split]=figures('sb-depth');
  assert.deepEqual(freq,[21.64,17.06,14.56,6.7,1.86]);
  assert.deepEqual(values,[.741,.654,.289,.194,.003]);
  assert.deepEqual(split,[0,55.96,0]);
});

test('40bb SB 88 can face a shove after 8.6bb, unlike 30bb, and 77–99 account for most of the equity gap',()=>{
  const lesson=lessonFor('sb-depth');
  const facing='br-d40-CO-SB-2-R8.6-F-RAI';
  assert.ok(lesson.nodeIds.includes(facing));
  assert.equal(nodes[facing].hands['88'].reach,2.436);
  assert.equal(nodes['d30-CO-SB-4jam'].hands['88'],undefined);
  const [,,,equity,price]=figures('sb-depth');
  assert.deepEqual(equity,[40.27,47.84,43.04,43.38]);
  assert.deepEqual(price,[3.714,5.648,7.473]);
});

test('showdown equity is distinct from the expected value of calling with action still to come',()=>{
  const [equity,earnings]=figures('bb-realization');
  assert.deepEqual(equity,[39.07,34.34,32.89,31.03]);
  assert.deepEqual(earnings,[-.081,-.031,.018,.088]);
});

test('33 counts higher pairs inside the jam and catches the reversal at LJ',()=>{
  const [,edge,pairs]=figures('bb-threes');
  assert.deepEqual(edge,[.152,-.137,-.298,.263,1.361]);
  assert.deepEqual(pairs,[18.34,21.17,22.72,17.48,7.96]);
});

test('removing an extra 55 from the call range can still leave fewer folds in proportion',()=>{
  const [,calls,folds,edge,sensitivity]=figures('bb-wheel');
  assert.deepEqual(calls,[108.06,107.85]);
  assert.deepEqual(folds,[83.54,83.37]);
  assert.deepEqual(edge,[.003,-.014,0,-.113]);
  assert.deepEqual(sensitivity,[-.269,.087,-.199,-.087]);
});

test('KQo responds to the actual sizing and to both ends of the SB all-in range',()=>{
  const [cost,,sensitivity]=figures('opener-kq');
  assert.deepEqual(cost,[.001,.965,-1.845,.04]);
  assert.deepEqual(sensitivity,[44.35,40.7,48.56]);
});

test('AK distinguishes a forced jam size from a voluntarily selected jam, then follows the button',()=>{
  const [first,edge,reply]=figures('four-ak');
  assert.deepEqual(first,[100,100,100,37.5]);
  assert.deepEqual(edge,[.148,-.029,.498,.001]);
  assert.deepEqual(reply,[100,0,100,45.54]);
});

test('100bb branches count only hands reaching each raise and compare each subsequent decision to folding',()=>{
  const [reach,,response]=figures('five-aq');
  assert.deepEqual(reach,[.42,2.82]);
  assert.deepEqual(response,[-1.52,.002,-24.974,-14.915]);
});

test('against HJ the 40bb 5bet has no AKo but more AK and proportionately fewer overpairs to a queen',()=>{
  assert.deepEqual(figures('five-aq')[3],[11.8,17.69,55.92,34.38]);
});

test('cold 4bet charts use the same min-open solution at early and late positions',()=>{
  const [jam,fold,,edge]=figures('cold-nines');
  assert.deepEqual(jam,[4.1,4.98,5.87,6.87,12.28]);
  assert.deepEqual(fold,[-.2813,-.08792,.34511,.25768]);
  assert.deepEqual(edge,[-.08214,.00134,.06115,.79009]);
});

test('22 switches to flatting at 50bb, and a caller can only act after reaching the flat branch',()=>{
  const [always,earned,,hidden]=figures('squeeze-twos');
  assert.deepEqual(always,[100,100,47.5,0]);
  assert.deepEqual(earned,[.002,-.196,.162,1.528]);
  assert.deepEqual(hidden,[1.35,2.85,3.78]);
});

test('a live button caps neither the 30bb flat nor the risk to the cutoff after a squeeze',()=>{
  const [edge,equity,aces]=figures('squeeze-cutoff');
  assert.deepEqual(edge,[.447,-.017,.875,.529]);
  assert.deepEqual(equity,[46.77,37.77,45.32,42.74]);
  assert.deepEqual(aces,[6,0,2.25,0]);
});

test('the caller pays only the difference after the opener folds, even when the price jumps at 30bb',()=>{
  const [earlier,price,edge]=figures('squeeze-hijack');
  assert.deepEqual(earlier,[82.5,70.6,56]);
  assert.deepEqual(price,[20.69,27.32,27.62]);
  assert.deepEqual(edge,[.006,-.177,.148]);
  const n=nodes['sq30-LJ-HJ-BTN-raise-F'],i=n.actions.findIndex(a=>a.code==='C');
  assert.equal(n.hands.JTs.freq[i],0);
  assert.match(lessonFor('squeeze-hijack').sections[2].chart.insight,/30bb[^。]*0\.177bb/);
});

test('the 50bb flush draw illustration uses a BTN hand that actually squeezes to 8.1bb',()=>{
  const lesson=lessonFor('squeeze-hijack'),id='sq50-LJ-HJ-BTN';
  const example=lessonExample(lesson,lessonSequence(lesson).map(k=>nodes[k]));
  const n=nodes[id],index=n.actions.findIndex(a=>a.code==='R8.1');
  assert.equal(example(n),'K9s');
  assert.ok(n.hands[example(n)].freq[index]>0);
  assert.equal(n.hands.KQs.freq[index],0);
});
