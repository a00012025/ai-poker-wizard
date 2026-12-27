import test from 'node:test';
import assert from 'node:assert/strict';
import {approachLojack} from './study/content/icm/approach-lojack.js';
import nodes from './study/data.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {studyText} from './study/documents.js';
import {readerData} from './study/reader.js';
import {classes,handFrequency} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};

const lesson=id=>approachLojack.find(x=>x.id==='approach-lojack-'+id);
const values=id=>lesson(id).sections.map(s=>s.chart.rows.map(([,x])=>x));
const round=(n,d=2)=>+n.toFixed(d);
const pct=n=>round(100*n);
const decision=(t,who)=>nodes['od-'+t+'-LJ-'+who];
const continuation=(t,who)=>pct(1-decision(t,who).actions[0].freq);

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

test('LJ with A9o can raise to 10bb or call the shove at 160 left, but folds to the shove at 152',()=>{
  const l=lesson('small'),text=l.sections[3].paragraphs.join(' ');
  const ids=['fu-11588-LJ-R9.9-back','fu-11588-LJ-back','fu-11601-LJ-back'];
  for(const id of ids){
    assert.ok(l.nodeIds.includes(id),id);
    assert.equal(nodes[id].hands.KJo.freq[0],1);
  }
  const [short,full,late]=ids.map(id=>nodes[id].hands.A9o);
  assert.ok(text.includes(pct(handFrequency('A9o',short)[2])+'%'));
  assert.ok(text.includes(pct(full.freq[1])+'%'));
  assert.equal(late.freq[0],1);
  assert.ok(text.includes(Math.abs(late.ev[1]-late.ev[0]).toFixed(5)));
});

test('all four seats open the right pressure direction and hand at the selected stage, including in Markdown',()=>{
  assert.equal(approachLojack.length,4);
  for(const [slug,track,who,seat,h,metric,step,ref,prices] of [
    ['hijack','near','HJ',3,'KJo','raise',152,160,[5.5,5.5,4.5,5,5]],
    ['cutoff','far','CO',4,'A4o','raise',152,160,[6,6,6,7,6.5]],
    ['button','far','BTN',5,'AJo','jam',152,160,[4.5,4.5,4.5,4.5,5]],
    ['small','far','SB',6,'A9o','jam',160,152,[4,4,4,4,4]],
  ]){
    const l=lesson(slug),path=l.approachStudy;
    assert.deepEqual(path.split('/'),['approach',track,who+'-LJ',String(step),h,metric,String(ref)]);
    assert.deepEqual(l.pressurePreset,{track,remaining:step,hero:seat,villain:2});
    const view=inspectApproach(approachState(path.split('/')));
    const {lesson:replay,rows}=readerData(l);
    assert.equal(l.focus,h);
    assert.equal(replay.examples[0],h);
    assert.deepEqual(replay.nodeIds.slice(0,2),[view.current.id,view.reference.id]);
    assert.equal(rows[0].actor,who);
    assert.equal(rows[0].stage,view.current.node.stage);
    assert.equal(rows[0].stacks[seat],({HJ:38,CO:40,BTN:20,SB:10})[who]);
    assert.deepEqual(view.primary.map(p=>p.step),['chip','250','180','160','152']);
    assert.equal(view.priceChange,who!=='HJ');
    assert.deepEqual(view.primary.map(p=>p.node.actions[2].code),prices.map(x=>'R'+x));
    for(const k of ['far','near','equal']){
      const state=approachState(path.replace('/'+track+'/', '/'+k+'/').split('/'));
      const {primary}=inspectApproach(state);
      assert.equal(primary.length,5);
      for(const p of primary){
        assert.ok(l.nodeIds.includes(p.id),p.id);
        assert.equal(p.node.actor,who);
        assert.equal(p.node.line[0],'F-F-R2'+'-F'.repeat(seat-3));
        assert.equal(p.node.pot,4.5);
        assert.equal(Object.keys(p.node.hands).length,169);
      }
    }
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
    for(const {chart:c,paragraphs} of l.sections){
      assert.ok(c.after<paragraphs.length);
      assert.ok(c.rows.every(([,v])=>Number.isFinite(v)));
    }
    const md=studyText('/study/'+path);
    for(const word of [path,who,h,'Chip EV','25%','18%','16%','15.2%'])assert.ok(md.includes(word),word);
    assert.doesNotMatch(md,/undefined|NaN|R2-F/);
  }
});

test('HJ gets less showdown equity where it raises KJo more, reversing the two directions of risk',()=>{
  const [line,showdown,risks,margins,price,positions]=values('hijack');
  assert.deepEqual(line,[11.54,60.41,25.19,97.15,99.93]);
  const opens=['t11617-LJ','i15-LJ','t11601-LJ'].map(id=>matchup(nodes[id],'R2','KJo'));
  assert.deepEqual(opens,[[183.72,40.31],[269.41,45.7],[369.04,47.32]]);
  assert.deepEqual(showdown,opens.map(x=>x[1]));
  assert.deepEqual(risks,[4.37,14.2,14.82,4.19]);
  assert.deepEqual(margins,[-.03225,.00456,.02353,.0194]);
  const hj=decision(11617,'HJ');
  const lj=nodes[hj.parent];
  assert.deepEqual(matchup(lj,'R2','KJo',h=>/^(AK|AJ|KQ)/.test(h)),[36,25.53]);
  assert.equal(lj.hands.KQo.freq[1],1);
  const sets=[k=>k==='KJo',k=>['JJ','QQ','KK','AA','AKs','AKo'].includes(k),()=>true,k=>k!=='KJo'];
  const kq=sets.map(filter=>matchup(hj,'R5','KQo',filter));
  assert.deepEqual(kq,[[8.99,73.88],[29.51,24.96],[118.12,40.93],[109.13,38.21]]);
  assert.deepEqual(price,kq.map(x=>x[1]));
  assert.deepEqual(positions,[52.15,7.07,99.93,0,.01]);
  assert.deepEqual([7979,9648,10237,11594,11564].map(t=>pct(decision(t,'HJ').hands.KJo.freq[2])),[20.12,41.75,.27,0,0]);
});

test('CO has 48 weaker aces to keep with A9o, exactly the same opponents that dominate A4o',()=>{
  const [entry,raise,showdown,margins,trial,others]=values('cutoff');
  assert.deepEqual(entry,[16.34,15.05,20.46,27.61,33.14]);
  assert.deepEqual(raise,[0,0,39.02,74.25,99.87]);
  const opens=[()=>true,k=>/^A[5-8][os]$/.test(k)].flatMap(filter=>
    ['A4o','A9o'].map(h=>matchup(nodes['t11601-LJ'],'R2',h,filter)));
  assert.deepEqual(opens,[[362.94,44.63],[354.04,52.43],[48,39.31],[48,67.65]]);
  assert.deepEqual(showdown,opens.map(x=>x[1]));
  assert.deepEqual(margins,[-.01389,-.00023,.01197,.0419,.00582]);
  assert.deepEqual([9524,11588,11601].map(t=>handFrequency('A9o',decision(t,'CO').hands.A9o).map(pct)),[
    [53.64,0,46.36,0],[.02,49.46,50.52,0],[0,100,0,0],
  ]);
  const co=decision(11601,'CO'),weak=k=>/^A[2-7]o$/.test(k);
  const e=[weak,()=>true,k=>!weak(k)].map(filter=>matchup(co,'R6.5','A8o',filter));
  assert.deepEqual(e,[[32.77,65.55],[137.5,50.72],[104.74,46.08]]);
  assert.deepEqual(trial,e.map(x=>x[1]));
  assert.deepEqual(others,[9.03,19.32,99.87,13.36,0]);
  assert.deepEqual([8011,9765,10246,11623,11617].map(t=>continuation(t,'CO')),[15.85,11.17,9.22,8.08,7.31]);
});

test('BTN jams more AJo but fewer hands in total, making LJ ATo lose equity and AQo benefit from AJo',()=>{
  const [line,mass,edge,price,trial,others]=values('button');
  assert.deepEqual(line,[98.66,33.78,52.91,88.74,96.74]);
  const ids=[11588,11601];
  const holdings=ids.map(t=>decision(t,'BTN').hands);
  const total=(hands,set=Object.keys(hands))=>set.reduce((sum,h)=>sum+hands[h].reach*handFrequency(h,hands[h])[3],0);
  assert.deepEqual(holdings.map(h=>round(total(h))),[104.67,77.96]);
  assert.deepEqual(holdings.map(h=>round(total(h,['AJo','AJs','AQo','AKo']))),[37.86,36.8]);
  const counts=[['AJo'],['QTs','66']].flatMap(hands=>holdings.map(x=>round(total(x,hands))));
  assert.deepEqual(counts,[10.65,11.61,8.27,.52]);
  assert.deepEqual(mass,counts);
  assert.deepEqual(edge,[.00214,-.00101,-.00012,-.00381]);
  const eq=['KQo','ATo'].flatMap(h=>ids.map(t=>matchup(decision(t,'BTN'),'R20',h)[1]));
  assert.deepEqual(price,eq);
  assert.deepEqual(eq,[42.52,41.74,41.96,39.62]);
  const threshold=100*(20-2)/(2*20+2.5);
  assert.ok(price[0]>threshold&&price[1]<threshold);
  const removal=['ATo','AQo'].flatMap(h=>[()=>true,k=>k!=='AJo'].map(filter=>matchup(decision(11601,'BTN'),'R20',h,filter)));
  assert.deepEqual(removal,[[64.12,39.62],[55.41,41.55],[62.47,53.09],[53.76,49.72]]);
  assert.deepEqual(trial,removal.map(x=>x[1]));
  assert.deepEqual(others,[0,100,96.74,36.8]);
  for(const t of [7979,9648,10237,11594,11564,8011,9765,10246,11623,11617])assert.equal(decision(t,'BTN').hands.AJo.freq[3],0);
});

test('9.9bb at 160 never counts as all in, and LJ equity uses the 10bb distribution only',()=>{
  const [line,split,ev,price,other,depth]=values('small');
  const before=decision(11588,'SB'),after=decision(11601,'SB');
  assert.deepEqual(before.actions.slice(2).map(a=>[a.code,a.jam]),[['R4',false],['R9.9',false],['R10',true]]);
  assert.ok(!after.actions.some(a=>a.code==='R9.9'));
  assert.deepEqual(line,[13.43,14.75,14.89,9.22,10.31]);
  assert.deepEqual(split,[.06,29.62,70.32,10.27,0]);
  assert.deepEqual(ev,[.04529,.04561,0,-.09363,.11956]);
  assert.deepEqual(price,['KJo','A9o'].flatMap(h=>[before,after].map(n=>matchup(n,'R10',h)[1])));
  assert.deepEqual(price,[36.3,35.03,38.24,35.74]);
  assert.ok(price[2]>100*8/22&&price[3]<100*8/22);
  assert.deepEqual(matchup(before,'R9.9','KJo'),[50.7,36.7]);
  assert.deepEqual([before,after].map(n=>pct(n.actions.filter(a=>a.code==='R9.9'||a.jam).reduce((s,a)=>s+a.freq,0))),[13.47,10.31]);
  assert.deepEqual(matchup(nodes['t11601-LJ'],'R2','ATo',k=>k.startsWith('A9')),[12,71.11]);
  assert.deepEqual(['UTG','CO'].map(o=>matchup(nodes['cold-11601-'+o+'-SB'],'R10','ATo')),[[90.63,36.18],[180.06,49.42]]);
  const calls=['UTG','CO'].flatMap(o=>[11588,11601].map(t=>{
    const n=nodes['cold-'+t+'-'+o+'-back'];
    assert.ok(n.line[0].endsWith('-R10-F'));
    assert.equal(n.actor,o);
    assert.equal(n.pot,14);
    assert.equal(n.hands.ATo.reach,12);
    return n.hands.ATo.ev[1];
  }));
  assert.deepEqual(other,calls);
  assert.deepEqual(calls,[.09264,-.04615,.78921,.72441]);
  assert.deepEqual(depth,[38.78,25.46,10.27]);
});
