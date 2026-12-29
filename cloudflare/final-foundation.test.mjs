import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {rate} from './study/third-weights.js';
import {available,classSize,handFrequency,handClass,ranks} from './study/hand-classes.js';
import tables from './study/icm.json' with {type:'json'};
import {baseline,featuredStrategy,strategyLines,strategyTables} from './study/strategy-panel.js';
import {lessonExample,lessonSequence} from './study/learning.js';
import {finalLessons} from './study/content/core/final-lessons.js';

function lesson(slug){
  const article=finalLessons.find(l=>l.id==='core-final-'+slug);
  assert.ok(article,'Missing FT foundation lesson '+slug);
  return article;
}
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);

test('Each FT replay begins in the intended tournament and every example reaches its decision',()=>{
  assert.equal(finalLessons[0]?.id,'core-final-table');
  for(const article of finalLessons){
    const {id,topic,nodeIds,rotation,focus,focusByNode,sections}=article;
    assert.equal(topic,'final_table');
    const table=tables.find(t=>t.id===rotation.id);
    assert.equal(table.stage,'FT');
    assert.deepEqual(nodes[nodeIds[0]].stacks,table.stacks,id);
    assert.equal(nodes[nodeIds[0]].stage,'FT',id);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const key of nodeIds){
      const n=nodes[key],hand=focusByNode?.[key]??focus;
      assert.ok(n?.hands[hand]?.reach>0,[id,key,hand].join(' '));
      assert.equal(n.street,'preflop');
      assert.ok(['ChipEV','ICM'].includes(n.mode));
      assert.ok(!n.stage||n.stage==='FT'||(id==='core-final-squeeze'&&['BUBBLE152PT','PCT25'].includes(n.stage)),key);
    }
    for(const {paragraphs,chart} of sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows')?.get,id);
      assert.ok(paragraphs[chart.after]&&chart.insight,chart.label);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),chart.label);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('The risk reference is directional and does not become an opening percentage',()=>{
  const bf=values('table',0),rp=values('table',1);
  assert.deepEqual(bf,[1.34,2.13,1.3,2.06]);
  assert.deepEqual(rp,[7.29,18.01,6.48,17.27]);
  bf.forEach((x,i)=>assert.ok(Math.abs(100*x/(1+x)-50-rp[i])<.11));
  assert.deepEqual(values('table',3),[2.2,27.44,16.09,43.08]);
});

test('A lone caller pays only the unmatched amount and can win only the matched part of HJ’s shove',()=>{
  const {stacks,pot}=nodes['f17465-HJ'];
  assert.deepEqual([stacks.slice(4),pot],[[5,6,10,11],2.5]);
  const prices=values('table',4);
  const cases=[[5,12.5],[6,14.5],[9.5,22],[10,23.5]];
  assert.deepEqual(prices,cases.map(([due,total])=>+(100*due/total).toFixed(2)));
});

test('The same leader sits in two seats while each ChipEV reference keeps all eight stacks',()=>{
  const ids=lesson('leader').nodeIds;
  for(const [id,ref] of [['f17213-UTG','f7949-UTG'],['f17214-CO','f7941-CO']]){
    assert.ok(ids.includes(id)&&ids.includes(ref));
    assert.deepEqual(nodes[id].stacks,nodes[ref].stacks);
    assert.equal(nodes[id].actor,nodes[ref].actor);
  }
  assert.deepEqual(values('leader',0),[17.68,28.8,32.32,49.09]);
  assert.deepEqual(values('leader',2),[8.62,20.92]);
  assert.deepEqual(values('leader',3),[20.92,18.93,21.49]);
});

test('The 2bb raise really is all in, and the 18bb leader can lose at most 16bb',()=>{
  assert.equal(nodes['f17467-CO'].actions.find(a=>a.code==='R2').jam,true);
  const leader=nodes['f17310-BTN'];
  assert.deepEqual(leader.stacks.slice(5),[18,8,16]);
  assert.equal(leader.actions.find(a=>a.code==='R16').jam,true);
  assert.deepEqual(values('short',0),[61.09,31.07,46.01,27.01]);
  assert.deepEqual(values('short',4),[17.57,20.02,14.28,67.23]);
  assert.deepEqual(lesson('short').sections[4].chart.colors,['raise','jam','raise','jam']);
});

test('A 15bb BB pays the same 14bb against two buttons, yet 77 changes from fold to call',()=>{
  const [equal,unequal]=['t17468-BB-BTN-jam','t17636-BB-BTN-jam'].map(id=>nodes[id]);
  for(const n of [equal,unequal])assert.deepEqual([n.actor,n.depth,n.pot,n.line[0]],['BB',15,17.5,'F-F-F-F-F-R15-F']);
  assert.deepEqual(values('catch',0),[.74,3.7,14.05,24.27]);
  assert.deepEqual(values('catch',2),[58.37,58.63]);
  assert.deepEqual(values('catch',3),[-.30004,.17722]);
});

test('The first profitable pair is 66 and losing KJo and QTo costs KQs equity but helps 77',()=>{
  assert.deepEqual(values('catch',4),[-.17933,.02426,.17722,-.05947,.17635]);
  assert.deepEqual(values('catch',5),[58.63,59.09,55.87,54.63]);
  assert.equal(lesson('catch').sections[5].chart.unit,'%');
});

test('Cold calling, three-betting and re-shoving use distinct conditional ranges',()=>{
  assert.deepEqual(values('flat',1),[12.47,11.35,5.59,7.68]);
  assert.deepEqual(values('flat',4),[.092,.05516,-.01545]);
  assert.deepEqual(values('resteal',0),[.11,19.47]);
  assert.deepEqual(values('resteal',1),[-.03714,.19624]);
  assert.deepEqual(values('resteal',4),[.25861,.49793,.50614]);
});

test('BB call frequencies use the small open, and a suited connector is priced separately from a shove',()=>{
  assert.deepEqual(values('defend',0),[67.65,15.72,48.86,31.56]);
  assert.deepEqual(values('defend',3),[.02949,.01919,-.11985]);
});

test('A 65o five-bet has to reach the first raise and cannot be substituted for an all-in call',()=>{
  assert.deepEqual(values('four',3),[2.17,2.17,0]);
  assert.deepEqual(values('four',4),[.14466,-3.32984]);
});

test('the button who already made it 23bb faces the final 27bb, preserving the thin missing hands in the fold bounds',()=>{
  const id='after17488-BB-BTN-50-BTN',n=nodes[id],l=lesson('four');
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual([n.actor,n.line[0],n.pot,n.pot+27],['BTN','F-F-F-F-F-R2.1-F-R11.5-R23-R50',74.5,101.5]);
  assert.deepEqual(values('four',6),[5.99,4.56,5.3,4]);
  assert.deepEqual([n.hands.A9o,n.hands.A8o,n.hands.AA,n.hands.AKs].map(r=>r.freq[0]),[1,1,0,0]);
  const prev=nodes['t17488-BTN-BB3'],raise=prev.actions.findIndex(a=>a.code==='R23');
  const bounds=hero=>{
    let folds=0,calls=0,missing=0;
    for(const [h,row] of Object.entries(prev.hands)){
      const weight=row.reach*handFrequency(h,row)[raise]*available(hero,h)/classSize(h);
      const reply=n.hands[h];
      if(!reply){missing+=weight;continue;}
      folds+=weight*reply.freq[0];
      calls+=weight*reply.freq[1];
    }
    const total=calls+folds+missing;
    assert.equal(+missing.toFixed(4),.0744);
    return [folds,calls,100*folds/total,100*(folds+missing)/total].map(v=>+v.toFixed(2));
  };
  assert.deepEqual(bounds('65o'),[13.1,12.28,51.46,51.76]);
  assert.deepEqual(bounds('A2o'),[9.83,7.92,55.13,55.55]);
  assert.deepEqual(values('four',7),[51.61,55.36,28.45,18.98]);
  assert.doesNotMatch(l.sections[2].chart.insight,/沒有.*後續/);
});

test('The SB faces a final 12.5bb decision after the limp and two raises',()=>{
  const n=nodes['bift-C-R7-R17.5-R30'];
  assert.ok(lesson('blinds').nodeIds.includes('bift-C-R7-R17.5-R30'));
  assert.equal(n.pot,48.5);
  assert.deepEqual(values('blinds',2),[79.12,8.27,4.5,8.1]);
  assert.deepEqual(values('blinds',4),[.51412,.44899,-.00689,-.26048]);
});

test('The 250-player squeeze and the FT cold four-bet retain their own stage, prior actions and pot',()=>{
  const ids=lesson('squeeze').nodeIds;
  const examples=[
    ['sqi25a-BTN-SB-BB','PCT25','F-F-F-F-F-R2-C',6],
    ['after17657-BTN-SB-flat-BB','FT','F-F-F-F-F-R2-C',6],
    ['cold-17657-BTN-BB','FT','F-F-F-F-F-R2-R7',11],
    ['cold-17657-BTN-jam-BB','FT','F-F-F-F-F-R2-R34',38]
  ];
  for(const [key,stage,line,pot] of examples){
    const n=nodes[key];
    assert.ok(ids.includes(key));
    assert.deepEqual([n.stage,n.line[0],n.pot],[stage,line,pot]);
    assert.deepEqual(n.stacks,nodes[ids[0]].stacks);
  }
  assert.deepEqual(values('squeeze',3),[.02263,.2036]);
  assert.deepEqual(values('squeeze',4),[1.46142,.9711,-2.87437]);
});

test('the FT squeeze after a flat keeps the EV of calling one blind and changes 99 from shove to call',()=>{
  const key='after17657-BTN-SB-flat-BB',n=nodes[key];
  assert.ok(lesson('squeeze').nodeIds.includes(key));
  assert.deepEqual(n.actions.map(a=>a.code),['F','C','R7.5','R34']);
  assert.deepEqual(n.hands.KQs.ev,[0,.25829,.08281,.26829]);
  assert.deepEqual(values('squeeze',7),[3.71,0,96.29]);
  assert.deepEqual(values('squeeze',8),[41.5,0,100,0]);
  for(const h of ['KQo','99'])assert.equal(rate(key,'C',h),100);
  assert.deepEqual(['sqi25a-BTN-SB','cold-17657-BTN-SB'].map(id=>rate(id,'C','99')),[0,100]);
});

test('The pressure tool opens the same decision as the replay, including the size of the opening raise',()=>{
  for(const l of finalLessons){
    const {id,spot,hand,link}=featuredStrategy(l);
    const t=strategyTables().find(t=>t.id===id);
    assert.equal(strategyLines(t)[spot],l.nodeIds[0],l.id);
    assert.equal(hand,l.focus);
    if(l.strategyStudy){
      assert.equal(link,l.strategyStudy,l.id);
      assert.ok(l.nodeIds.includes(baseline(t,spot)),l.id);
    }
  }
});

test('Switching sides in the replay shows cards held by that player in the example',()=>{
  for(const [slug,key,hand] of [
    ['leader','ft-7941-CO-SB-R2','AKo'],
    ['catch','t17468-UTG','AKo'],
    ['defend','t17636-BTN','KJo'],
    ['four','t17488-BTN-BB3','QQ'],
    ['blinds','bift-C-R7-R17.5-R30','KQs'],
    ['blinds','bift-C-R7-R30','A2o'],
    ['blinds','bift-C-R7-R17.5','A2o'],
    ['squeeze','sqi25a-BTN-SB-BB-jam-F','KJs']
  ]){
    const l=lesson(slug),group=lessonSequence(l).map(id=>nodes[id]);
    assert.equal(lessonExample(l,group)(nodes[key]),hand,key);
  }
});

const amounts=text=>[...text.matchAll(/(\d+(?:\.\d+)?)bb/g)].map(([,amount])=>Number(amount));

test('KQs dominates a shoving hand on each of its two top-pair ranks',()=>{
  const example=lesson('catch').sections[4].paragraphs[2];
  const hands=[...new Set(example.match(/[AKQJT2-9]{2}o/g))];
  assert.deepEqual(hands.map(h=>h[0]).sort(),['K','Q']);
  for(const hand of hands){
    assert.ok('JT98765432'.includes(hand[1]));
    assert.equal(rate('t17636-BTN','R15',hand),100);
  }
});

test('AJo faces lower one-pair aces from the actual UTG+1 open on A83',()=>{
  const example=lesson('resteal').sections[1].paragraphs[0];
  const lower=example.split('。')[0].match(/A[T2-9][so]/g);
  assert.equal(lower.length,3);
  for(const hand of lower){
    assert.ok(!'83'.includes(hand[1]),hand);
    assert.ok(rate('t17468-UTG+1','R2',hand)>0,hand);
  }
});

test('Moving just the BB to 30bb must leave a 15bb BTN shove and a 14bb call',()=>{
  const {transfer,resolution}=lesson('catch');
  const [btn,bb]=amounts(transfer);
  assert.equal(btn,nodes['t17468-BTN'].stacks[5]);
  assert.equal(bb,30);
  assert.deepEqual(amounts(resolution),[btn-1,bb-btn,bb,nodes['t17636-BTN'].stacks[5]]);
});

test('The blinds can reopen action with a small raise or put the table all in',()=>{
  const [raise,jam,direct]=amounts(lesson('resteal').feedback);
  const {stacks}=nodes['ft-17468-UTG+1-BTN-R2'];
  assert.ok(raise-2>=1&&jam-raise>=raise-2);
  assert.equal(jam,stacks[1]);
  assert.equal(direct,Math.max(...stacks));
});

test('After a 34bb squeeze the SB owes the same amount whether BTN folds or calls',()=>{
  const [btn,sb,bb]=nodes['sqi25a-BTN-SB-BB-jam'].stacks.slice(5);
  const paragraph=lesson('squeeze').sections[2].paragraphs[0];
  const calls=[...paragraph.matchAll(/補 (\d+)bb/g)].map(([,v])=>Number(v));
  assert.deepEqual(calls,[btn-2,bb-2,bb-2]);
  assert.equal(amounts(paragraph).at(-1),sb-bb);
});

test('a wider UTG range drops some connectors while the large CO keeps the chip opening hands',()=>{
  assert.deepEqual(values('leader',5),[11.92,159.46,0,222.32]);
  assert.deepEqual(values('leader',6),[0,100,96.02,6.96]);
});
test('the same rotation tightens the short CO but widens the BTN with a different effective stack',()=>{
  assert.deepEqual(values('short',6),[53.83,0,0,150.84]);
  assert.deepEqual(values('short',7),[4.92,13.69,16.53,20.07]);
});
test('AKo encounters a higher proportion of pairs against the cutoff than the lojack shove',()=>{
  assert.deepEqual(values('catch',6),[60.64,67.02,63.04,64.72]);
  assert.deepEqual(values('catch',7),[68.46,6.64,43.64,28.81]);
});
test('A5s retains a flat versus HJ where A6s with nearly identical equity only reraises',()=>{
  assert.deepEqual(values('flat',5),[100,100,99.83,29.71,100]);
  assert.deepEqual(values('flat',6),[.01034,-.005,.01037,.01187]);
});
test('the small blind blocks different HJ opening hands while 55 and 66 cross the reshove boundary',()=>{
  assert.deepEqual(values('resteal',5),[.01816,-.0237,-.00788,.00142]);
  assert.deepEqual(values('resteal',6),[7.96,11.98,11.31,21.68]);
});
test('only the BTN small-open-then-call line has the same JT blockers with different suited equity',()=>{
  assert.ok(lesson('defend').nodeIds.includes('t17636-BTN-BB3-jam'));
  assert.deepEqual(values('defend',5),[29.67,28.98,28.98]);
  assert.deepEqual(values('defend',6),[35.12,33.44,29.92]);
  assert.deepEqual(values('defend',7),[-.00195,.01458,-.00624]);
});

test('the second flop in the A5s versus A6s comparison has two straight turn ranks versus one',()=>{
  const example=lesson('flat').sections[6].paragraphs.join(' ');
  const boards=example.match(/(?:[2-9](?:♠️|🔷|❤️|☘️)){3}/gu);
  const flop=boards[1].match(/[2-9]/g).map(Number);
  function completes(kicker){
    return [2,3,4,5,6,7,8,9,10].filter(turn=>{
      const ranks=[1,kicker,...flop,turn];
      return [1,2,3,4,5,6].some(start=>[0,1,2,3,4].every(i=>ranks.includes(start+i)));
    });
  }
  assert.deepEqual(completes(5),[2,6]);
  assert.deepEqual(completes(6),[5]);
});

test('BB facing the small four-bet flats AA more often in combinations despite the reverse in conditional frequencies',()=>{
  const {hands}=nodes['t17488-BB-BTN4'];
  assert.deepEqual([hands.AA.reach,hands.AQs.reach],[6,.1456]);
  assert.deepEqual([hands.AA.freq[1],hands.AQs.freq[1]],[.0213,.707]);
  assert.deepEqual(values('four',5),[.13,.1,.04,.04]);
});

test('After a limp-reraise K2o preserves more SB folds and has less showdown equity than A2o',()=>{
  assert.deepEqual(values('blinds',5),[42.45,51.11,32.7,21.16]);
  const bb=nodes['bift-C-R7-R17.5'];
  assert.deepEqual([bb.hands.A2o.reach,bb.hands.K2o.reach],[.4116,6.1212]);
  assert.deepEqual(values('blinds',6),[.50808,.23619]);
});

test('BB facing SB 3bet keeps both value and near-indifferent AQo in its small cold four-bet',()=>{
  assert.deepEqual(values('squeeze',5),[6,0,6.59,1.07]);
  assert.deepEqual(values('squeeze',6),[.27117,-.1351,.00181,-.18097]);
  const {hands}=nodes['cold-17657-BTN-BB'];
  assert.deepEqual(hands.KJo.ev,[0,-.00291,-.08887]);
});



// Each four-card set has six partitions between two named seats. Sum the
// second pair's fold weight by subset, then use inclusion-exclusion to
// remove every deal sharing cards with the first two seats.
function fourFolds(holding,code){
  const cards=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!holding.includes(c));
  const fold=['CO','BTN','SB','BB'].map(seat=>{
    const d=nodes['ft-17465-HJ-'+seat+'-'+code],k=d.actions.findIndex(a=>a.code==='F');
    return cards.map((a,i)=>cards.map((b,j)=>{
      if(i>=j)return 0;
      const {freq}=d.hands[handClass(a+b)];
      return freq[k]/freq.reduce((x,y)=>x+y,0);
    }));
  });
  const pair=(x,y,i,j,k,l)=>
    x[i][j]*y[k][l]+x[i][k]*y[j][l]+x[i][l]*y[j][k]+
    x[j][k]*y[i][l]+x[j][l]*y[i][k]+x[k][l]*y[i][j];
  const sets=(visit)=>{
    for(let i=0;i<47;i++)for(let j=i+1;j<48;j++)
      for(let k=j+1;k<49;k++)for(let l=k+1;l<50;l++)visit(i,j,k,l);
  };
  const one=new Float64Array(50),two=new Float64Array(50**2),three=new Float64Array(50**3);
  let total=0,out=0;
  sets((i,j,k,l)=>{
    const w=pair(fold[2],fold[3],i,j,k,l);
    total+=w;
    one[i]+=w; one[j]+=w; one[k]+=w; one[l]+=w;
    two[i*50+j]+=w; two[i*50+k]+=w; two[i*50+l]+=w;
    two[j*50+k]+=w; two[j*50+l]+=w; two[k*50+l]+=w;
    three[i*2500+j*50+k]+=w; three[i*2500+j*50+l]+=w;
    three[i*2500+k*50+l]+=w; three[j*2500+k*50+l]+=w;
  });
  sets((i,j,k,l)=>{
    const legal=total-one[i]-one[j]-one[k]-one[l]
      +two[i*50+j]+two[i*50+k]+two[i*50+l]+two[j*50+k]+two[j*50+l]+two[k*50+l]
      -three[i*2500+j*50+k]-three[i*2500+j*50+l]-three[i*2500+k*50+l]-three[j*2500+k*50+l]
      +pair(fold[2],fold[3],i,j,k,l);
    out+=pair(fold[0],fold[1],i,j,k,l)*legal;
  });
  return +(100*out/(1225*1128*1035*946)).toFixed(2);
}

test('HJ on t17465 faces four distinct replies, each after actual folds at the same price',()=>{
  const article=lesson('table');
  for(const price of [2,11])for(const [i,seat]of ['CO','BTN','SB','BB'].entries()){
    const id='ft-17465-HJ-'+seat+'-R'+price;
    assert.ok(article.nodeIds.includes(id),id);
    assert.equal(article.focusByNode[id],'KJs');
    assert.equal(nodes[id].actor,seat);
    assert.equal(nodes[id].line[0],'F-F-F-R'+price+'-F'.repeat(i));
    assert.deepEqual(nodes[id].stacks,nodes['f17465-HJ'].stacks);
  }
  assert.deepEqual(values('table',6),[12.95,11.07,7.54,8.3]);
  assert.deepEqual(values('table',7),[.25977,.08256,-.50263,-.41824]);
  assert.deepEqual(values('table',8),[-.03405,.25977,.15985,-.50263]);
});

test('recount both t17465 opening sizes with four disjoint hands instead of multiplying independent rates',()=>{
  const exact=[['8s','7s'],['As','Ad']].flatMap(h=>['R2','R11'].map(c=>fourFolds(h,c)));
  assert.deepEqual(exact,[44.56,63.76,55.76,73.99]);
  assert.deepEqual(values('table',9),exact);
});

test('After two folds a 2bb CO has no fold equity, while 4bb reaches the 54s/43s boundary',()=>{
  const id='ft-17467-CO-BB-R2',other='ft-17310-CO-BB-R4';
  const [a,b]=[id,other].map(k=>nodes[k]);
  assert.deepEqual([a.pot,b.pot,a.line[0],b.line[0]],[4.5,6.5,'F-F-F-F-R2-F-F','F-F-F-F-R4-F-F']);
  for(const key of [id,other])assert.equal(lesson('short').focusByNode[key],'72o');
  assert.equal(Object.keys(a.hands).length,169);
  assert.ok(Object.keys(a.hands).every(h=>rate(id,'C',h)===100));
  assert.equal(rate(other,'C'),42.99);
  assert.deepEqual(values('short',2),[.28883,-.37021,.02638,-.07971]);
});
