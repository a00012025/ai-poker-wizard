import test from 'node:test';
import assert from 'node:assert/strict';
import {approachCover} from './study/content/icm/approach-cover.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
import {classes,handClass,ranks} from './study/hand-classes.js';
import {approachState,inspectApproach,moveApproach} from './study/approach-model.js';
import showdown from './study/showdown.json' with {type:'json'};
import {gap} from './study/frequency.js';
import tables from './study/icm.json' with {type:'json'};

const stages=['s17657','i25a','t10246','t11623','t11617'];
const seats=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
const line=pos=>stages.map(stage=>stage+'-'+pos);
const lesson=key=>{
  const article=approachCover.find(l=>l.id==='approach-cover-'+key);
  assert.ok(article,'Missing study: '+key);
  return article;
};

test('JTs faces the CO calls after the shove, separately from the hypothetical 56 combinations',()=>{
  const l=lesson('jack-ten'),text=l.sections[3].paragraphs.join(' ');
  for(const table of [10246,11623,11617]){
    const id='fu-'+table+'-CO-BB-R24',n=nodes[id];
    assert.ok(l.nodeIds.includes(id));
    assert.equal(l.focusByNode?.[id]??l.focus,'AQo');
    const call=opposition(n,'JTs').find(a=>a.code==='C');
    assert.ok(text.includes((100*call.eq).toFixed(2)+'%'));
    const rate=n.hands.AQo.freq[1];
    if(rate<1)assert.ok(text.includes((100*rate).toFixed(2)+'%'));
    for(const h of ['QTo','KJo'])assert.equal(n.hands[h].freq[0],1);
  }
});

test('same seats and minraise paths, with the actual smaller 3bet sizes and effective caps',()=>{
  for(const [key,pos,raises,cap] of [
    ['hijack','HJ',[8,8,10,10,8],34],
    ['queens','UTG',[7,7,6,6,6],22],
    ['jack-ten','CO',[7,7,6,7,6],24],
  ]){
    const l=lesson(key),chair=seats.indexOf(pos);
    const actions=seats.slice(0,7).map(p=>p===pos?'R2':'F');
    const replies=pos==='CO'?[10246,11623,11617].map(t=>'fu-'+t+'-CO-BB-R24'):[];
    assert.deepEqual([...l.nodeIds].sort(),[...line(pos),...line('BB-'+pos),...replies].sort());
    for(const [i,id] of line('BB-'+pos).entries()){
      const n=nodes[id],open=nodes[line(pos)[i]];
      assert.deepEqual(n.stacks,[22,26,28,38,24,32,36,34]);
      assert.deepEqual(n.positions,seats);
      assert.equal(n.parent,line(pos)[i]);
      assert.equal(n.gametype,open.gametype);
      assert.equal(n.line[0],actions.join('-'));
      assert.equal(open.line[0],actions.slice(0,chair).join('-'));
      assert.equal(n.pot,4.5);
      assert.deepEqual(n.actions.map(a=>a.jam?'jam':a.code),['F','C','R'+raises[i],'jam']);
      assert.equal(n.actions.at(-1).code,i||pos!=='HJ'?'R'+cap:'RAI');
      assert.equal(Math.min(n.stacks[7],n.stacks[chair]),cap);
      assert.equal(n.unit,i?'GTOW EV':'bb');
      if(!i)continue;
      const t=tables.find(t=>t.id===(i===1?'t9765':stages[i]));
      assert.equal(t.remaining,[,250,180,160,152][i]);
      assert.equal(t.field,1000);
      assert.equal(t.stage,n.stage);
      assert.deepEqual(t.stacks,n.stacks);
    }
  }
});

function figures(key){
  return lesson(key).sections.map(s=>s.chart.rows.map(([,val])=>val));
}

// These three nodes store action mass per physical combo. Verify that
// encoding first, then count the 1,225 legal hands without using the grid.
function deal(id,hero,action,subset){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===action);
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!hero.includes(c));
  const equity=showdown.matrix[classes.indexOf(handClass(hero))];
  let available=0,total=0,won=0,selected=0;
  for(const [j,a] of deck.entries())for(const b of deck.slice(j+1)){
    const h=handClass(a+b),r=n.hands[h];
    assert.ok(r,id+' '+h);
    const perCombo=r.reach/(h.length===2?6:h.endsWith('s')?4:12);
    available+=perCombo;
    assert.ok(Math.abs(r.freq.reduce((s,x)=>s+x,0)-perCombo)<1e-9,id+' '+h);
    const w=r.freq[i];
    total+=w;
    won+=w*equity[classes.indexOf(h)]/10000;
    if(subset?.test(h))selected+=w;
  }
  const pct=x=>+(100*x).toFixed(2);
  return {weight:total,available,rate:pct(total/available),share:pct(selected/total),equity:pct(won/total)};
}

test('removal uses each exact class even where the former five-point grid rounded away mixes',()=>{
  const id='i25a-BB-HJ',hands=['As5d','3s3d'];
  for(const l of approachCover)for(const spot of l.nodeIds){
    const n=nodes[spot],before=opposition(n,l.focus);
    const share=code=>before.find(g=>g.code===code)?.baseShare??0;
    assert.deepEqual(n.actions.map(a=>+share(a.code).toFixed(6)),n.actions.map(a=>a.freq),spot);
  }
  const responses=['F','R8'].flatMap(a=>hands.map(h=>deal(id,h,a).rate));
  assert.deepEqual(responses,figures('hijack')[2]);
  assert.deepEqual(hands.map(h=>{
    const direct=deal(id,h,'C');
    const call=opposition(nodes[id],handClass(h)).find(g=>g.code==='C');
    assert.ok(Math.abs(call.weight-direct.weight)<1e-8,h+' expected '+direct.weight+' combos, got '+call.weight);
    assert.equal(+(100*call.eq).toFixed(2),direct.equity);
    assert.ok(Math.abs(call.share-direct.weight/direct.available)<1e-10);
    return [+direct.weight.toFixed(4),direct.equity];
  }),[[662.0202,54.19],[690.5564,50.94]]);
  for(const [key,pos,hand,subset,weight,eq] of [
    ['queens','UTG','QsQd',/^(?:AA|KK|AKs|AKo)$/,167.5009,67],
    ['jack-ten','CO','JsTs',/^(?:AA|KK|QQ|JJ|TT|AKs|AKo|AQs|AQo)$/,314.5617,41.69],
  ]){
    const sample=deal('t10246-'+pos,hand,'R2',subset);
    assert.equal(sample.share,figures(key)[3][2]);
    assert.equal(+sample.weight.toFixed(4),weight);
    assert.equal(sample.equity,eq);
  }
});

test('the JTs lesson starts on the 6bb comparison and can reproduce the 7bb comparison without mixing prices',()=>{
  const l=lesson('jack-ten');
  const primary=approachState(l.approachStudy.split('/'));
  const other=moveApproach(moveApproach(primary,{step:'160'}),{ref:'250'});
  const ids=line('BB-CO');
  const rows=l.sections[0].chart.rows;
  for(const [state,from,to,price] of [[primary,2,4,6],[other,1,3,7]]){
    const d=inspectApproach(state);
    assert.equal(d.priceChange,false);
    assert.equal(d.metric,'jam');
    assert.equal(d.hand,l.focus);
    for(const [point,i] of [[d.reference,from],[d.current,to]]){
      assert.equal(point.id,ids[i]);
      assert.equal(point.node.actions[2].code,'R'+price);
      assert.ok(rows[i][0].includes(price+'bb'));
      assert.equal(+(100*point.rate).toFixed(2),rows[i][1]);
    }
  }
  assert.equal(primary.current.id,l.nodeIds[0]);
  assert.equal(primary.current.table.remaining,l.pressurePreset.remaining);
});

test('HJ counts additions and removals separately across the complete 169 classes, then conditions BB on blockers',()=>{
  for(const id of line('HJ').slice(0,2))assert.equal(Object.keys(nodes[id].hands).length,169);
  assert.deepEqual(figures('hijack'),[
    [29.2,28.86,32.11,35.25,38.86],
    [29.77,25.34],
    [38.18,34.9,7.78,8.73],
    [8.73,10.43,9.5,12.72],
    [-.00624,.00069,.00132,.01217],
  ]);
});

test('UTG tightens while BB calls more from 180 to 152, QQ still leaves all the AK and higher pairs available',()=>{
  assert.deepEqual(figures('queens'),[
    [66.4,46.08,43.78,50.61,58],
    [12.62,15.37,6.87,3.65],
    [36.87,88.04,0,75.79],
    [13.34,14.32,16.72,22.46,26.74],
    [.07338,-.00044,-.00049,.11094],
  ]);
});

test('BB JTs jam over CO reverses within each size pair, after excluding the hero cards from dominated and strong hands',()=>{
  assert.deepEqual(figures('jack-ten'),[
    [0,100,99.98,0,.25],
    [31.07,11.2],
    [12.75,14.93,7.69,4.19],
    [13.36,15.02,17.8,21.01,23.85],
    [.01402,.01415,-.01112,-.01687],
  ]);
});

test('BB reacts similarly to the blocked ace even where HJ switches from opening A5o to folding A6o',()=>{
  const id='i25a-HJ',n=nodes[id],i=n.actions.findIndex(a=>a.code==='R2');
  const profile=['A5o','A6o','A7o'].map(h=>{
    const groups=opposition(nodes['i25a-BB-HJ'],h);
    return [n.hands[h].freq[i],gap(id,h,'R2','F'),Math.round(100*groups.find(g=>g.code==='F').share)];
  });
  assert.deepEqual(profile,[[1,.00463,38],[.0029,-.00045,38],[.9615,.00018,38]]);
});

test('the stronger UTG opening range leaves QQ fewer weaker aces, while K8o calls more even with worse showdown equity',()=>{
  const data=['t10246-UTG','t11617-UTG'].map(id=>{
    const range=h=>opposition(nodes[id],h).find(g=>g.code==='R2');
    const aces=range('QQ').kept.filter(r=>/^A[QJT]/.test(r.name)).reduce((s,r)=>s+r.w,0);
    return [+aces.toFixed(2),+(100*range('K8o').eq).toFixed(2)];
  });
  assert.deepEqual(data,[[40,31.81],[19.47,29.58]]);
  assert.equal(gap('t11617-BB-UTG','AKo','R6','C'),.00018);
});

test('CO still opens KJo after QTo recedes, while the call alternative beats a profitable JTs jam',()=>{
  const weights=['t10246-CO','t11617-CO'].map(id=>{
    const open=opposition(nodes[id],'JTs').find(g=>g.code==='R2');
    return ['QTo','KJo'].map(k=>+open.kept.find(r=>r.name===k).w.toFixed(2));
  });
  assert.deepEqual(weights,[[9,9],[.44,9]]);
  assert.equal(gap('t11617-BB-CO','JTs','R24','F'),.18948);
  assert.equal(gap('t11617-BB-CO','JTs','C','F'),.20635);
  assert.equal(gap('t10246-BB-CO','T9s','R24','C'),-.00604);
});
