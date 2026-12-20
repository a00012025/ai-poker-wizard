import test from 'node:test';
import assert from 'node:assert/strict';
import {approachCover} from './study/approach-cover.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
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

test('same seats and minraise paths, with the actual smaller 3bet sizes and effective caps',()=>{
  for(const [key,pos,raises,cap] of [
    ['hijack','HJ',[8,8,10,10,8],34],
    ['queens','UTG',[7,7,6,6,6],22],
    ['jack-ten','CO',[7,7,6,7,6],24],
  ]){
    const l=lesson(key),chair=seats.indexOf(pos);
    const actions=seats.slice(0,7).map(p=>p===pos?'R2':'F');
    assert.deepEqual([...l.nodeIds].sort(),[...line(pos),...line('BB-'+pos)].sort());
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

test('HJ counts additions and removals separately across the complete 169 classes, then conditions BB on blockers',()=>{
  for(const id of line('HJ').slice(0,2))assert.equal(Object.keys(nodes[id].hands).length,169);
  assert.deepEqual(figures('hijack'),[
    [29.2,28.86,32.11,35.25,38.86],
    [29.77,25.34],
    [38.14,34.86,7.84,8.78],
    [8.73,10.43,9.5,12.72],
    [-.00624,.00069,.00132,.01217],
  ]);
});

test('UTG tightens while BB calls more from 180 to 152, QQ still leaves all the AK and higher pairs available',()=>{
  assert.deepEqual(figures('queens'),[
    [66.4,46.08,43.78,50.61,58],
    [12.62,15.37,6.87,3.65],
    [36.87,88.04,0,75.79],
    [13.34,14.32,16.71,22.46,26.74],
    [.07338,-.00044,-.00049,.11094],
  ]);
});

test('BB JTs jam over CO reverses within each size pair, after excluding the hero cards from dominated and strong hands',()=>{
  assert.deepEqual(figures('jack-ten'),[
    [0,100,99.98,0,.25],
    [31.07,11.2],
    [12.75,14.93,7.69,4.19],
    [13.36,15.02,17.81,21.01,23.85],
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
