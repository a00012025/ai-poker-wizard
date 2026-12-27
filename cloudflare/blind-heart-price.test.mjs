import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText,replay} from './study/notation.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import actions from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const board='Jd5h3h',sb='iso-'+board,bb=sb+'-vs-R6',to17=bb+'-vs-R17',jam=bb+'-vs-RAI';
const eights=['8d7d','8h7h'],aces=['Ah2d','Ah4d'],pairs=['6s6c','7s7c','8s8c'];
const round=(x,d=2)=>+x.toFixed(d),pct=x=>round(100*x);
const cards=id=>JSON.parse(actions[id].rows);
const legal=(h,c)=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2));
const versus=(id,h)=>JSON.parse(deals[id].players.BB.rows).filter(([c])=>legal(h,c));
const mass=rows=>rows.reduce((s,[,w])=>s+w,0);
const read=slug=>{
  const l=articleById.get('blind-connected-'+slug)?.lesson;
  assert.ok(l,slug);
  return l;
};
const charts=l=>l.sections.map(s=>s.chart.rows.map(([,v])=>v));
function move(id,h,code){
  const i=actions[id].actions.indexOf(code),row=cards(id).find(([c])=>c===h);
  assert.ok(i>=0&&row,id+' '+h+' '+code);
  return {reach:row[1],pct:row[3+i]/1000,ev:row[3+actions[id].actions.length+i]/1e5};
}
function eq(h,rows){
  const v=showdownRates(board,h,rows.map(([c])=>c));
  return rows.reduce((s,[,w],i)=>s+w*v[i],0)/mass(rows);
}

test('a 6bb lead leaves 20.5bb to call the BB shove or 11bb to call the raise to 17bb',()=>{
  for(const [id,to,due,final] of [[jam,'RAI',20.5,61],[to17,'R17',11,42]]){
    const n=nodes[id];
    assert.deepEqual([n.parent,n.line[1],replay(n).next],[bb,'R6-'+to,'SB']);
    assert.deepEqual([n.pot-nodes[bb].pot-6,n.pot+due],[due,final]);
    for(const h of [...eights,...aces,'As4d']){
      const lead=move(sb,h,'R6');
      assert.ok(lead.pct>0);
      assert.equal(round(lead.reach*lead.pct/100,6),round(move(id,h,'C').reach,6));
    }
    for(const c of [...pairs,'7h7c','8h8c','8s8h','3c2h','Ac2h'])assert.ok(move(bb,c,to).pct>0,c);
  }
  for(const [slug,h,hand] of [['heart-eight','8h7h','66'],['wheel-four','Ah4d','77']]){
    const l=read(slug),{controls}=lessonStudy(l);
    assert.equal(controls.nodeIds[0],jam);
    assert.equal(controls.holding,h);
    assert.equal(controls.spectrum[5],h);
    for(const id of [sb,bb,jam,to17])assert.ok(controls.nodeIds.includes(id),id);
    assert.equal(controls.examples[controls.nodeIds.indexOf(bb)],hand);
    for(const word of [boardText(board),boardText(h),'3.5bb','6bb','26.5bb','20.5bb'])assert.ok(l.intro.includes(word),word);
  }
});

test('both 87s suits block three eights but only the heart removes two of the three actual 88 shoves',()=>{
  const rows=charts(read('heart-eight'));
  const ranks=['6','7','8'];
  const pocket=(h,v)=>versus(jam,h).filter(([c])=>c[0]===v&&c[2]===v);
  assert.deepEqual(eights.map(h=>pocket(h,'8').length),[3,1]);
  assert.deepEqual(rows[0],eights.flatMap(h=>ranks.map(q=>round(mass(pocket(h,q)),3))));
  assert.deepEqual(rows[0],[1.992,1.428,.92,1.992,.585,.128]);
  assert.deepEqual(['8s8c','8s8h','8h8c'].map(c=>move(bb,c,'RAI').pct),[12.9,40,40]);
  assert.deepEqual(eights.map(c=>move(sb,c,'R6').pct),[17.4,23.4]);
  assert.ok(read('heart-eight').sections[0].paragraphs.join(' ').includes('23.4%'));
  assert.deepEqual(rows[1],eights.flatMap(h=>[...showdownRates(board,h,pairs)].map(pct)));
  assert.deepEqual(rows[1],[30,21.82,9.39,54.75,48.79,39.09]);
  const common=versus(jam,eights[0]).filter(([c])=>legal(eights[1],c));
  assert.equal(round(mass(common),3),5.286);
  assert.deepEqual(rows[3],eights.flatMap(h=>[pct(eq(h,common)),pct(eq(h,versus(jam,h)))]));
  assert.deepEqual(rows[3],[27.47,24.42,51.66,51.63]);
});

function replayPairs(s,t,hero,villains,outcomes){
  assert.deepEqual(s.riverStudy.board,board+t);
  assert.deepEqual(s.riverStudy.seats,['SB','BB']);
  assert.deepEqual(s.riverStudy.hands,[hero,villains]);
  const results=hero.flatMap(h=>villains.map(v=>riverOutcomes(board+t,h,v)));
  assert.deepEqual(results.map(run=>[1,0,-1].map(i=>run.filter(o=>o.result===i).length)),outcomes);
  return c=>results.map(run=>run.find(o=>o.card===c));
}

test('a river flush still loses to a full house or quads on the paired board',()=>{
  const l=read('heart-eight');
  const river=replayPairs(l.sections[2],'6d',eights,['6s6c'],[[13,0,31],[13,0,31]]);
  assert.deepEqual(river('Jh').map(v=>[v.result,v.hero.category,v.villain.category]),[[-1,1,6],[-1,5,6]]);
  assert.deepEqual(river('6h').map(v=>v.villain.category),[7,7]);
  assert.deepEqual(river('5d').map(v=>v.result),[-1,-1]);
  assert.deepEqual(charts(l)[2],['6d','6h'].flatMap(t=>eights.map(h=>pct(showdownRates(board+t,h,['6s6c'])[0]))));
  assert.deepEqual(charts(l)[2],[29.55,29.55,18.18,77.27]);
});

test('after calling 17bb there are still chips behind, while the response to a shove ends the betting',()=>{
  const l=read('heart-eight'),rows=charts(l);
  assert.deepEqual(rows[4],eights.flatMap(h=>['F','C','RAI'].map(k=>move(to17,h,k).pct)));
  assert.deepEqual(rows[4],[100,0,0,0,.1,99.9]);
  assert.deepEqual(l.sections[4].chart.colors,['fold','call','jam','fold','call','jam']);
  assert.deepEqual(rows[5],eights.flatMap(h=>[...['C','RAI'].map(k=>round(move(to17,h,k).ev,4)),
    round(61*eq(h,versus(jam,h))-20.5,4)]));
  assert.deepEqual(eights.map(h=>move(jam,h,'C').pct),[0,100]);
  assert.ok(Math.abs(rows[5][3]-rows[5][4])<.001);
});

test('A2 and A4 face the same 51 weighted BB hands at each price, including below-cutoff combinations',()=>{
  const rows=charts(read('wheel-four'));
  for(const id of [to17,jam]){
    const [a,b]=aces.map(h=>versus(id,h));
    assert.equal(a.length,51);
    assert.deepEqual(a,b);
  }
  assert.deepEqual(rows[0],[to17,jam].flatMap(id=>aces.map(h=>pct(eq(h,versus(id,h))))));
  assert.deepEqual(rows[0],[31.58,34.26,31.64,34.29]);
  assert.deepEqual(aces.map(c=>move(sb,c,'R6').pct),[9.3,10.2]);
  assert.ok(read('wheel-four').sections[0].paragraphs.join(' ').includes('10.2%'));
  assert.deepEqual(aces.map(h=>move(jam,h,'C').pct),[0,100]);
  assert.deepEqual(aces.flatMap(h=>['F','C','RAI'].map(c=>move(to17,h,c).pct)),[100,0,0,0,62.4,37.6]);
});

test('a four on 653J loses to the sevens and chops with 32, even though A2 has made a straight',()=>{
  const l=read('wheel-four');
  const river=replayPairs(l.sections[1],'6d',aces,['7s7c','3c2h'],[[3,0,41],[3,4,37],[9,0,35],[10,0,34]]);
  assert.deepEqual(river('4s').map(v=>v.result),[-1,0,-1,-1]);
  const last=river('4s').at(-1);
  assert.deepEqual([last.hero.category,last.villain.category,last.villain.best],[1,4,'6d5h4s3h2h']);
  assert.deepEqual(charts(l)[1],[6.82,11.36,20.45,22.73]);
  assert.deepEqual(river('7h').map(v=>v.result),[-1,-1,1,1]);
});

test('the two flopped gutshots both turn the wheel but board cards enable different higher straights',()=>{
  const l=read('wheel-four');
  const runs=['4s','2s'].flatMap((t,i)=>pairs.map(v=>riverOutcomes(board+t,aces[i],v)));
  const wins=runs.map(run=>run.filter(o=>o.result===1).length);
  assert.deepEqual(wins,[37,40,44,41,44,44]);
  assert.deepEqual(charts(l)[2],wins.map(n=>pct(n/44)));
  const river=replayPairs(l.sections[2],'4s',[aces[0]],pairs,[[37,0,7],[40,0,4],[44,0,0]]);
  assert.deepEqual(river('6d').map(v=>v.result),[1,-1,1]);
});

test('removing only the unpaired A2 and A4 jams makes the A of hearts insufficient, and 17bb is not a free showdown',()=>{
  const rows=charts(read('wheel-four'));
  const lowAce=([c])=>c[0]==='A'&&'24'.includes(c[2]);
  assert.deepEqual(rows[3],aces.flatMap(h=>[lowAce,row=>!lowAce(row)].map(p=>pct(eq(h,versus(jam,h).filter(p))))));
  assert.deepEqual(rows[3],[51.57,29.7,52.45,32.53]);
  assert.deepEqual(rows[4],aces.flatMap(h=>[round(42*eq(h,versus(to17,h))-11,3),round(move(to17,h,'C').ev,3)]));
  assert.deepEqual(rows[4],[2.266,-1.142,3.39,.397]);
  assert.deepEqual(rows[5],['Ah4d','As4d'].map(h=>round(61*eq(h,versus(jam,h))-20.5,3)));
  assert.deepEqual(rows[5],[.417,-1.719]);
  const both=versus(jam,'Ah4d').filter(([c])=>legal('As4d',c));
  assert.deepEqual(['Ah4d','As4d'].map(h=>pct(eq(h,both))),[33.8,29.61]);
  const river=replayPairs(read('wheel-four').sections[5],'Kh',['Ah4d','As4d'],['7s7c'],[[15,0,29],[7,0,37]]);
  assert.deepEqual(river('Qh').map(o=>o.result),[1,-1]);
  assert.deepEqual(river('2h').map(o=>o.result),[1,1]);
});


test('a shove over 17bb cannot fold out even the weakest BB equity, with no new betting on a call',()=>{
  const back=to17+'-vs-RAI',n=nodes[back];
  assert.deepEqual([n.parent,n.actor,n.pot,n.line[1]],[to17,'BB',51.5,'R6-R17-RAI']);
  const all=cards(back).map(([c,w,,f,a])=>[c,w,f/1e5,a/1e5]).concat(thin[back].rows);
  assert.equal(all.length,60);
  assert.ok(all.every(([,,,a])=>a===1));
  const sbShoves=JSON.parse(deals[back].players.SB.rows);
  const equity=h=>eq(h,sbShoves.filter(([c])=>legal(c,h)));
  const weakest=all.map(([h])=>[h,equity(h)]).sort((a,b)=>a[1]-b[1])[0];
  assert.equal(weakest[0],'8s8c');
  assert.ok(weakest[1]>9.5/61);
  const l=read('heart-eight'),other=read('wheel-four');
  for(const lesson of [l,other])assert.ok(lesson.nodeIds.includes(back));
  assert.deepEqual(charts(l)[6],['8s8c','6s6c','Ac2h'].map(c=>pct(equity(c))));
  assert.deepEqual(charts(l)[6],[24.33,25.09,32.13]);
  const withReturns=['8h7h','Ah4d'];
  const prices=withReturns.map(h=>round(61*eq(h,versus(back,h))-20.5,3));
  assert.deepEqual(prices,[11.103,.4]);
  assert.deepEqual(charts(other)[6],prices);
  for(const [i,h] of withReturns.entries())assert.equal(round(move(to17,h,'RAI').ev,3),prices[i]);
});

test('the original 66 example now faces both replies, with folds normalised after card removal',()=>{
  const l=read('sixes'),hero='6s6c';
  assert.ok(l.nodeIds.includes(to17)&&l.nodeIds.includes(jam));
  assert.deepEqual(l.replyStudy,{id:jam,combo:hero});
  const rows=charts(l).at(-1);
  const byPrice=[to17,jam].flatMap(id=>{
    const options=actions[id].actions;
    const all=cards(id).map(([c,w,,...v])=>[c,w,...v.slice(0,options.length).map(x=>x/1e5)]).concat(thin[id].rows);
    const live=all.filter(([c])=>legal(c,hero));
    const a=options.map((_,j)=>live.reduce((s,[,w,...p])=>s+w*p[j],0));
    return a.map(n=>pct(n/a.reduce((s,x)=>s+x,0)));
  });
  assert.deepEqual(rows,byPrice);
  assert.deepEqual(rows,[42.6,2.87,54.53,42.59,57.41]);
  assert.doesNotMatch(l.sections[3].chart.insight,/還不知道/);
});
