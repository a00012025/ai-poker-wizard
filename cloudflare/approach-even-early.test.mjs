import test from 'node:test';
import assert from 'node:assert/strict';
import {approachEvenEarly} from './study/content/icm/approach-even-early.js';
import nodes from './study/data.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {thirdIds} from './study/third.js';
import {studyText} from './study/documents.js';
import {classes,handFrequency} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};

const lesson=id=>approachEvenEarly.find(x=>x.id==='approach-even-early-'+id);
const values=id=>lesson(id).sections.map(s=>s.chart.rows.map(([,x])=>x));
const round=(n,d=2)=>+n.toFixed(d);
const pct=n=>round(100*n);
const decision=(t,who)=>nodes['od-'+t+'-UTG-'+who];
const reply=(opener,step)=>nodes['cold-11564-'+opener+'-'+step];

// Independent of the study chart and opposition() card counts. The hero
// always holds an actual combination, including the suit of both cards.
function matchup(n,code,hero,filter=()=>true){
  const blocked=[hero[0]+'s',hero[1]+(hero[2]==='s'?'s':'d')];
  const j=n.actions.findIndex(a=>a.code===code);
  assert.ok(j>=0);
  let weight=0,won=0;
  for(const [k,h] of Object.entries(n.hands)){
    if(!filter(k)||!h.freq[j])continue;
    let legal=0,total=0;
    for(const x of 'shdc')for(const y of 'shdc'){
      if(k.length===2?x>=y:k.endsWith('o')?x===y:x!==y)continue;
      total++;
      if(!blocked.includes(k[0]+x)&&!blocked.includes(k[1]+y))legal++;
    }
    const w=h.reach*handFrequency(k,h)[j]*legal/total;
    weight+=w;
    won+=w*showdown.matrix[classes.indexOf(hero)][classes.indexOf(k)]/10000;
  }
  return [round(weight),weight?pct(won/weight):null];
}

test('five lesson links resolve to the intended 2bb open, offered prices and five stages in copied Markdown',()=>{
  assert.equal(approachEvenEarly.length,5);
  for(const [id,who,seat,left,ref,h,metric,prices] of [
    ['queen','UTG+1',1,250,180,'KQo','raise',[5,5,5,5,6.5]],
    ['ace-king','HJ',3,160,180,'AKo','jam',[5,5,6,6,6]],
    ['sixes','CO',4,152,160,'66','jam',[5.5,5.5,5,6.5,6.5]],
    ['connectors','BTN',5,152,160,'87s','call',[5.5,5.5,6,6,6.5]],
    ['ace-ten','SB',6,152,180,'ATo','raise',[6.5,6.5,6,7,7]],
  ]){
    const l=lesson(id),path=l.approachStudy;
    assert.deepEqual(path.split('/'),['approach','equal',who+'-UTG',String(left),h,metric,String(ref)]);
    assert.deepEqual(l.pressurePreset,{track:'equal',remaining:left,hero:seat,villain:0});
    const {primary,current,reference}=inspectApproach(approachState(path.split('/')));
    assert.deepEqual(l.nodeIds.slice(0,2),[current.id,reference.id]);
    assert.equal(l.focus,h);
    assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152']);
    for(const [i,p] of primary.entries()){
      assert.ok(l.nodeIds.includes(p.id));
      assert.equal(p.node.actor,who);
      assert.deepEqual(p.node.stacks,Array(8).fill(30));
      assert.equal(p.node.line[0],'R2'+'-F'.repeat(seat-1));
      assert.equal(p.node.pot,4.5);
      assert.deepEqual(p.node.actions.map(a=>a.code),['F','C','R'+prices[i],i?'R30':'RAI']);
      assert.ok(p.node.hands[h].reach>0);
    }
    for(const k of l.nodeIds)assert.ok(nodes[k],k);
    for(const s of l.sections){
      assert.ok(s.chart.after<s.paragraphs.length);
      assert.ok(s.chart.rows.every(([,v])=>Number.isFinite(v)));
    }
    const md=studyText('/study/'+path);
    for(const word of [path,who,h,'Chip EV','25%','18%','16%','15.2%'])assert.ok(md.includes(word),word);
    assert.doesNotMatch(md,/undefined|NaN|R2-F/);
  }
});

test('KQ suited and offsuit leave the same 24 AK/AQ combinations after UTG opens yet differ in equity',()=>{
  const [calls,raises,eq,ev,shape,trend]=values('queen');
  assert.deepEqual(calls,[44.1,1.6,31.2,41.94,51.56]);
  assert.deepEqual(raises,[98.93,61.94,100,90.16]);
  const example=lesson('queen').resolution;
  for(const hand of ['AQs','KQs']){
    const [fold,call,raise]=nodes['od-9648-UTG-UTG+1'].hands[hand].ev;
    assert.equal(fold,0);
    for(const ev of [call,raise])assert.ok(example.includes(ev.toFixed(5)),hand+' '+ev);
  }
  const hands=['KQo','KQs'];
  const all=hands.map(h=>matchup(nodes['i25-UTG'],'R2',h));
  const part=hands.map(h=>matchup(nodes['i25-UTG'],'R2',h,k=>/^A[KQ]/.test(k)));
  assert.deepEqual(all,[[187.54,44.73],[187.54,47.48]]);
  assert.deepEqual(part,[[24,25.04],[24,29.37]]);
  assert.deepEqual(eq,[...all,...part].map(p=>p[1]));
  assert.deepEqual(ev,[-.06596,.00032,.00003,-.00016]);
  const mass=[/^([TJQKA])\1$/,/^A[2-9][so]$/].flatMap(re=>[9648,10237].map(t=>{
    const r=decision(t,'UTG+1');
    return round(Object.entries(r.hands).reduce((s,[k,h])=>s+(re.test(k)?h.reach*handFrequency(k,h)[2]:0),0));
  }));
  assert.deepEqual(mass,[26.45,16.09,16.7,23.52]);
  assert.deepEqual(shape,mass);
  assert.deepEqual(trend,[33.1,98.93,23.06,15.88,0]);
});

test('HJ keeps 6bb at 180 and 160 while LJ changes price, and the trial calling sets are subsets of opens',()=>{
  const [trend,margins,jams,eq,ace,queens]=values('ace-king');
  assert.deepEqual(trend,[.08,0,0,90.08,92.49]);
  assert.deepEqual(margins,[-.0564,.0189,-.01297,.00079]);
  for(const [i,who] of ['LJ','HJ'].entries())for(const [j,t] of [10237,11594].entries()){
    const n=decision(t,who),h=n.hands.AKo;
    assert.equal(n.actions[2].code,who==='LJ'?(j?'R6.5':'R5'):'R6');
    assert.equal(margins[i*2+j],round(h.ev[3]-Math.max(h.ev[1],h.ev[2]),5));
  }
  assert.deepEqual(jams,[10.81,.92,.41]);
  const trial=['','AA KK QQ AKs AKo','AA KK QQ AKs AKo AQo AQs','AA KK QQ AKs AKo AQo AQs TT JJ'].map(list=>
    matchup(nodes['t11594-UTG'],'R2','AKo',k=>!list||list.split(' ').includes(k)));
  assert.deepEqual(trial,[[184.5,61.06],[21,38.79],[33,51.38],[45,49.19]]);
  assert.deepEqual(eq,trial.map(p=>p[1]));
  assert.deepEqual(ace,[.00079,-.05975,-.00019,-.06252]);
  assert.deepEqual(queens,[96.33,92.49,100,100]);
  assert.deepEqual(['LJ','HJ'].map(seat=>{
    const n=decision(11564,seat);
    assert.equal(n.actions[2].code,'R6');
    return round(Object.entries(n.hands).filter(([h])=>/^A[2-9][so]$/.test(h))
      .reduce((sum,[h,d])=>sum+d.reach*handFrequency(h,d)[2],0));
  }),[22.73,23.86]);
});

test('a higher pocket pair performs better against the UTG open but can give up more by not flatting',()=>{
  const [calls,pushes,eq,gap,behind,counts]=values('sixes');
  assert.deepEqual(calls,[100,21.03,37.85,58.47,69.1]);
  assert.deepEqual(pushes,[.02,1.62,16.73,0,0]);
  const pair=k=>k.length===2;
  assert.deepEqual(eq,[()=>true,pair].flatMap(filter=>['66','77'].map(h=>matchup(nodes['i15-UTG'],'R2',h,filter)[1])));
  assert.deepEqual(eq,[47.19,49.43,23.91,31]);
  assert.deepEqual(gap,[-.00337,-.00074,-.01826]);
  assert.deepEqual(behind,[1.58,99.19,30.89,99.77]);
  for(const seat of ['CO','BTN']){
    const n=decision(11564,seat);
    assert.equal(n.actions[2].code,'R6.5');
    assert.equal(n.hands['66'].ev[1],seat==='CO'?.00067:.04064);
  }
  assert.deepEqual(counts,[10.91,1,.84,.25]);
  const n=decision(11564,'CO');
  assert.deepEqual(['A4s','A5s'].map(h=>pct(handFrequency(h,n.hands[h])[2])),[82.34,4.43]);
});

test('flopping the low end of a rainbow straight can leave 16 higher straights with 87s and just over five with 76s',()=>{
  const [trend,flat,eq,higher,floor,raises]=values('connectors');
  assert.deepEqual(trend,[93.96,2.48,0,90.51,99.73]);
  assert.deepEqual(flat,[46.65,6.71,51.09,42.32,49.91]);
  const hero=['98s','87s','76s','65s','54s'],ranks='23456789TJQKA';
  const card=c=>ranks.indexOf(c);
  const opener=nodes['i15-UTG'];
  assert.deepEqual(eq,hero.map(h=>matchup(opener,'R2',h)[1]));
  assert.deepEqual(eq,[36.96,36.69,36.14,35.51,35.04]);
  const threats=hero.map(h=>{
    const high=card(h[0]),board=[high+1,high+2,high+3];
    return matchup(opener,'R2',h,k=>{
      const cards=[...board,card(k[0]),card(k[1])];
      return new Set(cards).size===5&&Math.max(...cards)-Math.min(...cards)===4&&Math.max(...cards)>board[2];
    })[0];
  });
  assert.deepEqual(threats,[19,16,5.05,4,4]);
  assert.deepEqual(higher,threats);
  assert.deepEqual(floor,[-.00107,-.00099,-.00075,-.00037,-.00042]);
  assert.deepEqual(raises,[47,0,31.67,.66]);
});

test('same 7bb SB price against two openers, separating BB cold action and the opener after a fold',()=>{
  const path=lesson('ace-ten').thirdStudy;
  assert.deepEqual(thirdIds(path.split('/')),['cold-11564-UTG-SB','cold-11564-CO-SB']);
  assert.ok(studyText('/study/'+path).includes('ATo'));
  const [jams,raise,dominated,folds,behind,margin]=values('ace-ten');
  assert.deepEqual(jams,[2.12,7.26,.68,2.62]);
  assert.deepEqual(raise,[61.3,0,26.21,99.92]);
  const openers=['UTG','CO'];
  const count=(selector,filter,code)=>openers.map(o=>matchup(selector(o),code,'ATo',filter)[0]);
  const opens=o=>nodes['i15-'+o],back=o=>reply(o,'back');
  assert.deepEqual(dominated,[...count(opens,h=>/^A[2-9]/.test(h),'R2'),...count(opens,h=>/^[KQJ]T/.test(h),'R2')]);
  assert.deepEqual(dominated,[28.45,78.18,9.79,36]);
  assert.deepEqual(folds,[...count(back,h=>/^A[QJ]o$/.test(h),'F'),...count(back,h=>/^[KQJ]To$/.test(h),'F')]);
  assert.deepEqual(folds,[13.75,0,.79,27]);
  assert.deepEqual(behind,[1.81,4.36,15.57,18.38]);
  const weak=k=>/^A[678]o$/.test(k);
  assert.deepEqual(['A5o','ATo'].map(h=>matchup(back('CO'),'F',h,weak)),[[25.76,38.64],[25.76,71.51]]);
  assert.deepEqual(margin,[.02077,-.00019,-.00018,-.0113]);
  for(const o of openers){
    const bb=reply(o,'BB'),opener=back(o);
    assert.equal(bb.actor,'BB');
    assert.equal(bb.line[0].split('-').at(-1),'R7');
    assert.equal(opener.line[0],bb.line[0]+'-F');
    assert.equal(opener.actor,o);
    assert.equal(opener.pot,11);
    const small=reply(o,'SB');
    assert.ok(small.actions[3].freq>0&&small.actions[3].freq<.00001);
    assert.equal(small.hands.ATo.freq[3],0);
  }
});
