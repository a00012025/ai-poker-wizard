import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';

function read(slug,ids){
  const l=articleById.get('deep-return-'+slug)?.lesson;
  assert.ok(l,'Missing opener response '+slug);
  assert.equal(l.nodeIds[0],ids[0]);
  assert.equal(handClass(l.holding),l.focus);
  assert.deepEqual(ids.filter(i=>!l.nodeIds.includes(i)),[]);
  for(const i of l.nodeIds){
    const n=nodes[i];
    assert.ok(n.stacks.every(d=>d===n.depth)&&n.gametype==='MTTGeneral',i);
    assert.ok(n.hands[l.focusByNode?.[i]||l.focus]?.reach,i);
  }
  return (i,colors=null,unit='bb')=>{
    const c=l.sections[i].chart;
    assert.deepEqual(c.colors,colors,c.label);
    assert.equal(c.unit,unit,c.label);
    return c.rows.map(r=>r[1]);
  };
}

test('35bb ATo can both flat and jam the 8.3bb reraise despite facing more calls on the button',()=>{
  const v=read('ace-ten',['br-d35-UTG-SB-2-R8.3-F','br-d35-UTG+1-SB-2-R8.3-F','br-d35-CO-SB-2-R8.3-F','br-d35-BTN-SB-2-R8.3-F']);
  assert.deepEqual(v(0,'call'),[-0.482,-0.453,0.819,2.094]);
  assert.deepEqual(v(1,null,'%'),[38.45,39.27,47.79,50.42]);
  assert.deepEqual(v(2),[-0.718,-0.624,-0.563,-0.001]);
  assert.deepEqual(v(3,'call','%'),[0,0,100,100]);
  const calls=v(4,'call','%'),equities=v(5,null,'%');
  assert.deepEqual(calls,[55.5,55.98,57.21,59.45]);
  assert.deepEqual(equities,[28.21,28.66,32.81,38.32]);
  const {sections,nodeIds}=articleById.get('deep-return-ace-ten').lesson;
  const openers=nodeIds.slice(0,4).map(id=>nodes[id]);
  assert.deepEqual(openers.map(n=>n.hands.ATo.freq[n.actions.findIndex(a=>a.code==='RAI')]),[0,0,0,.515]);
  assert.match(sections[4].chart.insight,/只有 BTN.*ATo/);
  for(const i of [0,3]){
    assert.ok(sections[4].paragraphs.join('').includes(calls[i]+'%'));
    const result=sections[5].paragraphs.join('');
    assert.ok(result.includes(equities[i]+'%'));
    const reply=nodes[nodeIds[i]+'-RAI'];
    const potShare=72*opposition(reply,'ATo').find(g=>g.code==='C').eq;
    for(const x of [potShare,32.8-potShare])assert.ok(result.includes(x.toFixed(2)+'bb'));
  }
  assert.deepEqual(v(6),[-0.441,-0.435,-0.629,-0.115]);
});

test('the direct jam caps every 35bb SB at the same 72bb pot but shifts the 88 and ATo thresholds',()=>{
  const v=read('ace-price',['br-d35-UTG-SB-2-RAI-F','br-d35-UTG+1-SB-2-RAI-F','br-d35-LJ-SB-2-RAI-F','br-d35-HJ-SB-2-RAI-F','br-d35-CO-SB-2-RAI-F','br-d35-BTN-SB-2-RAI-F']);
  assert.deepEqual(v(0,'call'),[-5.121,-4.759,-2.394,-1.662,-0.013,2.777]);
  assert.deepEqual(v(1,'jam','%'),[1.18,2.05,2.86,4.1,3.92,6.67]);
  assert.deepEqual(v(2,null,' 組'),[0,0,0,1.824,6.72,6.42]);
  assert.deepEqual(v(3,null,'%'),[38.47,39.07,42.31,43.22,45.28,48.71]);
  assert.deepEqual(v(4,'call'),[0.001,0.001,0.617,1.807,5.191,9.434]);
  assert.deepEqual(v(5,'call'),[-2.63,-2.308,-0.167,0.466,1.993,4.561]);
});

test('UTG ATs and A5s interfere with the same aces but remove different calling tens',()=>{
  const v=read('wheel',['br-d35-UTG-UTG+1-2-R6.6-F-F-F-F-F-F','br-d35-UTG-LJ-2-R6.6-F-F-F-F-F','br-d35-UTG-HJ-2-R6.6-F-F-F-F','br-d35-UTG-CO-2-R6.6-F-F-F']);
  assert.deepEqual(v(0,'jam','%'),[42.5,23.5,0,0]);
  assert.deepEqual(v(1,null,' 組'),[7.11,5.31,3.78,3.015]);
  assert.deepEqual(v(2),[0.001,0,-0.159,-0.292]);
  assert.deepEqual(v(3,null,' 組'),[1.758,3.516,1.368,2.736,0.99,1.98,0.738,1.476]);
  assert.deepEqual(v(4,null,'%'),[30.49,30.6,30.79,30.92]);
  assert.deepEqual(v(5),[0.089,0.1,0.093,0.073]);
});

test('UTG plus one small pairs separate shove losses from mixed frequencies despite a common 4.4 price',()=>{
  const v=read('fives',['br-d35-UTG+1-LJ-2-R6.6-F-F-F-F-F','br-d35-UTG+1-HJ-2-R6.6-F-F-F-F','br-d35-UTG+1-CO-2-R6.6-F-F-F','x-MTTGeneral-35.0-F-R2.2-F-F-F-R6.6-F-F']);
  assert.deepEqual(v(0,'jam','%'),[12.5,17.5,26,13]);
  assert.deepEqual(v(1),[-0.001,-0.001,-0.002,-0.001]);
  assert.deepEqual(v(2),[-0.299,-0.236,-0.155,-0.201]);
  assert.deepEqual(v(3,null,' 組'),[38.736,38.608,37.648,39.928]);
  assert.deepEqual(v(4,null,' 組'),[0.468,0.924,1.248,1.08]);
  assert.deepEqual(v(5,'call'),[0.644,0.693,0.832,0.777]);
});

test('the button arrives with only a fraction of aces against CO, not against LJ',()=>{
  const v=read('king-jack',['x-MTTGeneral-35.0-F-F-R2.2-R6.6-F-F-F-F','x-MTTGeneral-35.0-F-F-R2.2-F-R6.6-F-F-F','x-MTTGeneral-35.0-F-F-R2.2-F-F-R6.6-F-F','br-d35-CO-BTN-2-R6.6-F-F']);
  assert.deepEqual(v(0),[-0.024,-0.27,-0.467,0.075]);
  assert.deepEqual(v(1,null,' 組'),[0,0.945,3.15,1.746]);
  assert.deepEqual(v(2,null,' 組'),[5.376,5.676,6,2.136]);
  const calls=v(3,'call','%');
  assert.deepEqual(calls,[50.67,49.76,48.53,49.56]);
  const text=articleById.get('deep-return-king-jack').lesson.sections[3].paragraphs.join('');
  for(const rate of calls.slice(-2))assert.ok(text.includes(rate+'%'));
  const shifted=['99','TT','AQo','AJo'];
  const weights=['br-x-MTTGeneral-35.0-F-F-R2.2-F-F-R6.6-F-F-RAI','br-d35-CO-BTN-2-R6.6-F-F-RAI'].map(id=>{
    const group=opposition(nodes[id],'KJs').find(g=>g.code==='C');
    const subset=group.kept.filter(k=>shifted.includes(k.name)).reduce((s,k)=>s+k.w,0);
    return [Math.round(group.weight/group.share),+group.weight.toFixed(1),+subset.toFixed(3)];
  });
  assert.deepEqual(weights,[[73,35.3,4.968],[73,36.2,9.972]]);
  for(const n of [...shifted,'73 組','35.3 組','36.2 組'])assert.ok(text.includes(n),n);
  assert.deepEqual(v(4,null,'%'),[32.04,31.5,31.02,33.74]);
  assert.deepEqual(v(5),[-0.183,0.075,0.01]);
});

test('35bb big blind jams can favor AJs over AQo until the cutoff changes the ace distribution',()=>{
  const v=read('ace-jack',['br-c35-BB-UTG-RAI','br-c35-BB-UTG+1-RAI','br-c35-BB-LJ-RAI','br-c35-BB-HJ-RAI','br-c35-BB-CO-RAI']);
  assert.deepEqual(v(0,'call'),[0.785,1.766,0.814,1.917,3.687]);
  assert.deepEqual(v(1,'call'),[-1.101,-0.006,0.008,2.527,7.426]);
  assert.deepEqual(v(2,'jam','%'),[0.1282,0.4523,2.1261,3.4884,4.1491]);
  assert.deepEqual(v(3,null,' 組'),[0.54,1.62,5.4,5.148,0]);
  assert.deepEqual(v(4,null,'%'),[46.24,43.27,48.15,45.35,46.52,45.04,47.91,48.29,49.6,53.57]);
  assert.deepEqual(v(5,null,' 組'),[0,0,0,0,3.84]);
});

test('40bb big blind price keeps one-third of the card-removed UTG range in QJs',()=>{
  const v=read('queen-jack',['br-c40-BB-UTG-RAI','br-c40-BB-UTG+1-RAI','br-c40-BB-LJ-RAI','br-c40-BB-CO-RAI']);
  assert.deepEqual(v(0,'call'),[-0.072,-3.915,-3.434,-0.011]);
  assert.deepEqual(v(1,'jam','%'),[0.1342,0.2271,1.216,1.7352]);
  assert.deepEqual(v(2,null,' 組'),[0.63,0.48,0.24,0.06]);
  assert.deepEqual(v(3,null,'%'),[47.2,35.08]);
  assert.deepEqual(v(4,null,'%'),[47.2,41.11,41.49,45.38]);
  assert.deepEqual(v(5,'call'),[-0.079,2.003,1.518,2.121]);
});

test('30bb openers face nines removed to one combo against LJ-HJ and UTG+1-BTN only',()=>{
  const v=read('pair-price',['d30-UTG+1-HJ-3jam','d30-UTG+1-CO-3jam','d30-UTG+1-BTN-3jam','d30-LJ-HJ-3jam']);
  assert.deepEqual(v(0,'call'),[0.147,0.014,0.035,0.008]);
  assert.deepEqual(v(1,'jam','%'),[0.01,0.447,1.3343,0.968]);
  assert.deepEqual(v(2,null,' 組'),[0,0,0.96,0.972]);
  assert.deepEqual(v(3,null,' 組'),[0,0,0.16,0.162]);
  assert.deepEqual(v(4,null,'%'),[44.44,44.64,45.62,46.23,45.84,47.98,45.26,48.23]);
  assert.deepEqual(v(5,'call'),[0.446,0.502,1.429,1.718]);
});

test('Sub-basis-point jam branches retain distinct prices, conditional AKo and card removal',()=>{
  const v=read('thin-range',['x-MTTGeneral-35.0-F-F-F-R2.2-F-RAI-F-F','br-d40-UTG-LJ-2-RAI-F-F-F-F-F']);
  assert.deepEqual(v(0,'jam','%'),[0.0033,0.0054]);
  assert.deepEqual(v(1,null,' 組'),[0.034,0.06]);
  assert.deepEqual(v(2,'call'),[0.644,5.294,0.002,0.209]);
  assert.deepEqual(v(3,null,'%'),[54.19,39.08,55.24,25.51]);
  assert.deepEqual(v(4,'call'),[-0.135,-12.69]);
  assert.deepEqual(v(5,'call'),[7.027,2.658]);
});

test('At 50bb the small blind jam contains very different coverage against the four earliest opens',()=>{
  const v=read('small-fifty',['d50-UTG-SB-3jam','d50-UTG+1-SB-3jam','d50-LJ-SB-3jam','d50-HJ-SB-3jam']);
  assert.deepEqual(v(0,'call'),[-17.007,-17.108,-2.803,0.021]);
  assert.deepEqual(v(1,'jam','%'),[0.2896,0.0326,0.095,0.3987]);
  assert.deepEqual(v(2,null,' 組'),[2.322,0.315,0.468,1.44]);
  assert.deepEqual(v(3,null,'%'),[29.77,30.74,25.51,30.13,44.12,47.13,46.91,47.11]);
  assert.deepEqual(v(4,'call'),[-16.194,-16.467,0.024,-0.011]);
  assert.deepEqual(v(5,'call'),[-0.198,0.037,0.036,-0.037]);
});

test('Against 8.6bb the button can jam AQo for thin calls absent against UTG; the small blind direct jam is separate',()=>{
  const v=read('ace-outside',['br-d40-UTG-SB-2-R8.6-F','br-d40-UTG+1-SB-2-R8.6-F','br-d40-BTN-SB-2-R8.6-F','br-d40-UTG-SB-2-RAI-F','br-d40-UTG+1-SB-2-RAI-F','br-d40-LJ-SB-2-RAI-F','br-d40-BTN-SB-2-RAI-F']);
  assert.deepEqual(v(0,'call','%'),[92.5,68.4,0]);
  assert.deepEqual(v(1,'jam'),[-0.002,-0.001,0.286]);
  assert.deepEqual(v(2,null,' 組'),[0,0,3.06]);
  assert.deepEqual(v(3,null,'%'),[32.1,33.58,45.2]);
  assert.deepEqual(v(4,'call'),[-1.803,0.005,0.122,11.059]);
  assert.deepEqual(v(5,null,'%'),[43.74,45.98,46.12,57.88]);
});

test('TT flatting at 40bb compares the 35bb lower threshold against real back calls from eights and nines',()=>{
  const v=read('tens',['br-d40-UTG-UTG+1-2-R6.8-F-F-F-F-F-F','br-d40-UTG-LJ-2-R6.8-F-F-F-F-F','br-d40-UTG-HJ-2-R6.8-F-F-F-F','br-d40-UTG-CO-2-R6.8-F-F-F']);
  assert.deepEqual(v(0,'jam','%'),[8.5,28,38,32]);
  assert.deepEqual(v(1,'jam','%'),[49,65.5,69,55.5]);
  assert.deepEqual(v(2,'jam'),[-0.004,-0.001,0,-0.003]);
  assert.deepEqual(v(3,null,' 組'),[0.804,0,0,1.056,0.216,1.176,0.696,1.32]);
  assert.deepEqual(v(4,null,'%'),[34.34,34.83,35.19,36.09]);
  assert.deepEqual(v(5,'jam'),[-0.697,-0.807,-0.868,-0.605]);
});

test('AA traps while KK jams, including the different LJ versus HJ 6.9bb and its extra AQo calls',()=>{
  const v=read('kings',['br-d40-UTG+1-LJ-2-R6.8-F-F-F-F-F','br-d40-UTG+1-HJ-2-R6.8-F-F-F-F','br-d40-UTG+1-CO-2-R6.8-F-F-F','br-d40-UTG+1-BTN-2-R6.8-F-F','x-MTTGeneral-40.0-F-F-R2.3-R6.9-F-F-F-F']);
  assert.deepEqual(v(0,'call','%'),[34.4,29.8,31.6,23.8,21]);
  assert.deepEqual(v(1,'jam'),[0.683,0.756,0.655,0.536,0.938]);
  assert.deepEqual(v(2,null,' 組'),[4.08,3.792,3.384,3.696,3.816]);
  assert.deepEqual(v(3,null,'%'),[62.68,62.26,60.68,59.21,64.23]);
  assert.deepEqual(v(4,'jam'),[0.258,0.278,0.142,0.001,0.555]);
  assert.deepEqual(v(5,null,' 組'),[0,0,0,0,1.356]);
  const hj=nodes['br-x-MTTGeneral-40.0-F-F-R2.3-R6.9-F-F-F-F-RAI'];
  const aq=opposition(hj,'KK').find(g=>g.code==='C').kept.find(k=>k.name==='AQo');
  assert.equal(hj.actor,'HJ');
  assert.equal(+aq.w.toFixed(2),2.71);
  const example=articleById.get('deep-return-kings').lesson.sections[5].paragraphs.find(p=>p.includes('KK'));
  assert.ok(example.includes('6.9bb')&&example.includes('2.71 組'));
});

test('A small UTG four-bet retains AQo flats and still attracts a 5bet jam, including the 16.9bb cutoff price',()=>{
  const v=read('small-four',['br-d60-UTG-UTG+1-2-R7.5-F-F-F-F-F-F','x-MTTGeneral-60.0-R2.3-F-R7.5-F-F-F-F-F','x-MTTGeneral-60.0-R2.3-F-F-R7.5-F-F-F-F','br-d60-UTG-CO-2-R7.5-F-F-F']);
  assert.deepEqual(v(0,'raise'),[0.58,0.54,0.204,0.376]);
  assert.deepEqual(v(1,'raise'),[0.683,0.7,0.686,0.705]);
  assert.deepEqual(v(2,null,' 組'),[2.052,2.052,2.772,2.088]);
  assert.deepEqual(v(3,null,' 組'),[0.516,0.588,1.08,1.008]);
  assert.deepEqual(v(4,'call','%'),[37.48,37.64,38.35,37.96]);
  assert.deepEqual(v(5,null,'%'),[81.42,81.39,82.01,82.01]);
});

test('60bb UTG 拿 AA，UTG+1 跟到 17bb 或 5bet 都算繼續，66 到 88 只跟較小的尺寸',()=>{
  const id='br-d60-UTG-UTG+1-2-R7.5-F-F-F-F-F-F-';
  const [small,jam]=['R17','RAI'].map(q=>opposition(nodes[id+q],'AA'));
  const calls=groups=>groups.find(g=>g.code==='C');
  const pairs=groups=>calls(groups).kept.filter(k=>['66','77','88'].includes(k.name)).reduce((s,k)=>s+k.w,0);
  assert.deepEqual([small,jam].map(g=>+pairs(g).toFixed(3)),[3.312,0]);
  const raise=small.find(g=>g.code==='RAI');
  const rates=[calls(jam).share,calls(small).share,raise.share,calls(small).share+raise.share].map(n=>(100*n).toFixed(2));
  assert.deepEqual(rates,['37.48','44.13','19.42','63.55']);
  const text=articleById.get('deep-return-small-four').lesson.sections[4].paragraphs.join('');
  for(const rate of rates)assert.ok(text.includes(rate+'%'),rate);
  assert.ok(text.includes('3.31 組'));
});

test('A5s and A4s block identical calls yet willingness to lose a flat changes against the same CO',()=>{
  const v=read('ace-four',['x-MTTGeneral-60.0-F-R2.3-R7.5-F-F-F-F-F','x-MTTGeneral-60.0-F-R2.3-F-R7.5-F-F-F-F','br-d60-LJ-HJ-2-R7.5-F-F-F-F','x-MTTGeneral-60.0-F-F-R2.3-F-R7.5-F-F-F']);
  assert.deepEqual(v(0,'jam','%'),[0,0,20,1.5]);
  assert.deepEqual(v(1,'jam'),[-0.721,-0.633,-0.003,-0.003]);
  assert.deepEqual(v(2,null,' 組'),[20.778,26.208,30.486,31.338]);
  assert.deepEqual(v(3,null,'%'),[29.82,29.46,30.41,30.02,30.81,30.41,30.88,30.47]);
  assert.deepEqual(v(4,'call'),[0.063,0.108,0.151,0.204]);
  assert.deepEqual(v(5,null,' 組'),[1.566,3.042,5.31,5.112]);
});

test('60bb LJ 拿 A5s 或 A4s 推，CO 跟注的組合完全相同，差在會棄牌的 65s',()=>{
  const n=nodes['br-x-MTTGeneral-60.0-F-F-R2.3-F-R7.5-F-F-F-RAI'];
  const [five,four]=['A5s','A4s'].map(h=>opposition(n,h));
  const cards=(groups,code)=>Object.fromEntries(groups.find(g=>g.code===code).kept.map(k=>[k.name,k.w]));
  assert.deepEqual(cards(five,'C'),cards(four,'C'));
  const {'65s':f,...a}=cards(five,'F'),{'65s':q,...b}=cards(four,'F');
  assert.deepEqual(a,b);
  assert.deepEqual([f,q],[.63,.84]);
  const rates=[five,four].map(g=>(100*g.find(k=>k.code==='C').share).toFixed(2));
  assert.deepEqual(rates,['37.44','37.34']);
  const text=articleById.get('deep-return-ace-four').lesson.sections[3].paragraphs.join('');
  for(const clue of ['65s','0.63 組','0.84 組',...rates.map(x=>x+'%')])assert.ok(text.includes(clue),clue);
});

test('60bb 比較 4bet 後對手用 AKo 再推的組數，四桌開池者都必須真的有這手 4bet',()=>{
  const l=articleById.get('deep-return-ace-four').lesson;
  const ids=l.nodeIds.filter(id=>id.endsWith('-R17'));
  const rows=ids.map(id=>{
    const {parent}=nodes[id],n=nodes[parent];
    const frequency=n.hands.A9s.freq[n.actions.findIndex(a=>a.code==='R17')];
    const ak=opposition(nodes[id],'A9s').find(g=>g.code==='RAI').kept.find(k=>k.name==='AKo');
    return [frequency,+ak.w.toFixed(3)];
  });
  assert.deepEqual(rows,[[.06,1.566],[.05,3.042],[.085,5.31],[.355,5.112]]);
  assert.ok(l.sections[5].chart.label.includes('A9s'));
  assert.deepEqual(l.sections[5].chart.rows.map(r=>r[1]),rows.map(r=>r[1]));
  const hj=nodes[ids[1]],opener=nodes[hj.parent];
  assert.equal(opener.hands.A5s.freq[opener.actions.findIndex(a=>a.code==='R17')],.15);
  const byHand=['A5s','A9s'].map(hand=>{
    const groups=opposition(hj,hand);
    const weight=(action,k)=>groups.find(g=>g.code===action).kept.find(r=>r.name===k).w;
    return [weight('RAI','AKo'),weight('C','99'),weight('C','55')].map(w=>+w.toFixed(3));
  });
  assert.deepEqual(byHand,[[3.042,1.536,.228],[3.042,.768,.456]]);
  const text=l.sections[5].paragraphs.join('');
  for(const k of ['99','1.54 組','0.77 組'])assert.ok(text.includes(k),k);
});

test('The in-position AA flat has different alternative menus, blocker strength and AK value when the small blind calls',()=>{
  const v=read('late-aces',['br-d60-UTG-SB-2-R9.7-F','br-d60-HJ-SB-2-R9.8-F','br-d60-BTN-SB-2-R9.8-F']);
  assert.deepEqual(v(0,'call','%'),[98.8,100,100]);
  assert.deepEqual(v(1,'call'),[1.264,2.745,4.051]);
  assert.deepEqual(v(2,null,' 組'),[4.152,4.128,5.592]);
  assert.deepEqual(v(3,null,' 組'),[0,0,5.592]);
  assert.deepEqual(v(4,'jam'),[0.003,0.371,1.286]);
  assert.deepEqual(v(5,null,'%'),[39.77,42.79,50.74]);
});

test('100bb 4bet size affects whether the previous 3bettors AKo flats, shoves, folds or calls off',()=>{
  const v=read('hundred',['x-MTTGeneral-100.0-F-R2.3-R8-F-F-F-F-F','br-d100-HJ-CO-2-R8-F-F-F']);
  assert.deepEqual(v(0,'jam','%'),[57.5,31.5]);
  assert.deepEqual(v(1,'call'),[-0.436,5.863]);
  assert.deepEqual(v(2,null,'%'),[34.71,39.45]);
  assert.deepEqual(v(3,'call','%'),[94,14.5]);
  assert.deepEqual(v(4,null,' 組'),[0.231,4.459]);
  assert.deepEqual(v(5,'raise'),[1.684,2.687]);
});

test('After raising to 21 the 79bb call distinguishes AKo suits, absence of aces in the cutoff shove and bigger pair counterexamples',()=>{
  const v=read('seventy-nine',['deep-79-UTG+1-LJ','deep-79-HJ-CO','x-MTTGeneral-100.0-F-R2.3-R8-F-F-F-F-F','br-d100-HJ-CO-2-R8-F-F-F']);
  assert.deepEqual(v(0,'call'),[-4.494,9.671]);
  assert.deepEqual(v(1,null,' 組'),[0.84,5.46]);
  assert.deepEqual(v(2,null,' 組'),[0.66,0.837,0,2,0.231,0,2.535,1.098,0.564,4.459]);
  assert.deepEqual(v(3,null,'%'),[36.56,41.95,43.14,45.77]);
  assert.deepEqual(v(4,'call'),[0.527,0.319,0.004,2.234,2.295,5.132]);
  assert.deepEqual(v(5,null,'%'),[40.12,39.93,39.6,41,40.75,42.5]);
  assert.deepEqual(v(6,'call'),[-1.324,0.033]);
});
