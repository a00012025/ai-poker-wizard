import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {approachOpen} from './study/content/icm/approach-open.js';
import {readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {pct} from './study/notation.js';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';

const route=['f7979','i25','t10237','t11594','i15'];
const left=[250,180,160,152];
const table=remaining=>pressure.find(t=>t.field===1000&&t.track==='equal'&&t.remaining===remaining);
const lesson=key=>approachOpen.find(l=>l.id==='approach-open-'+key);
const comparisons=key=>lesson(key).sections.filter(s=>s.comparison).map(s=>s.comparison.rows.map(([,v])=>v));
const charts=key=>lesson(key).sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));
const round=x=>+x.toFixed(2);
const opens=seat=>route.map(p=>p+'-'+seat);
const bb=seat=>route.map((p,i)=>i?p+'-BB-'+seat:'ap-7979-'+seat+'-BB-R'+(seat==='SB'?3:2));
const handRows=(ids,hands,i=1)=>hands.map(h=>ids.map(id=>nodes[id].hands[h].freq[i]));
const conditionalRows=(ids,hands,i)=>hands.map(h=>ids.map(id=>{
  const {freq}=nodes[id].hands[h];
  return round(100*freq[i]/freq.reduce((a,b)=>a+b));
}));
const percentages=rows=>rows.map(r=>r.map(x=>round(100*x)));
const action=(ids,i)=>ids.map(id=>nodes[id].actions[i].freq);
const evDiff=(id,hands)=>hands.map(h=>{
  const n=nodes[id],v=n.hands[h].ev;
  return +(v[n.actions.findIndex(a=>a.code==='R2')]-v[n.actions.findIndex(a=>a.code==='F')]).toFixed(5);
});

// Enumerate actual two-card deals independently of the reader's blocker and overlap helpers.
function deals(hero){
  const dead=hero?[hero[0]+'s',hero[1]+(hero[2]==='s'?'s':'d')]:[];
  const cards=[...'AKQJT98765432'].flatMap(rank=>[...'shdc'].map(suit=>rank+suit)).filter(c=>!dead.includes(c));
  return cards.flatMap((a,i)=>cards.slice(i+1).map(b=>a[0]+b[0]+(a[0]===b[0]?'':a[1]===b[1]?'s':'o')));
}
const all=deals();
const sum=(xs,read)=>xs.reduce((s,x)=>s+read(x),0);
function raises(id,combos){
  return sum(combos,h=>nodes[id].hands[h].freq.slice(2).reduce((a,b)=>a+b));
}
const withAce=id=>round(100*raises(id,all.filter(h=>h[0]==='A'))/raises(id,all));
const equity=(h,k)=>showdown.matrix[classes.indexOf(h)][classes.indexOf(k)]/100;
function suitedEquity(h,id,index){
  const live=deals(h);
  const weight=k=>nodes[id].hands[k].freq[index];
  return round(sum(live,k=>weight(k)*equity(h,k))/sum(live,weight));
}
function swaps(a,b){
  const diff=h=>nodes[b].hands[h].freq[1]-nodes[a].hands[h].freq[1];
  return [-1,1].map(sign=>round(sum(all,h=>Math.max(0,sign*diff(h)))));
}

test('openers and BB replies match the 30bb stage, first-in price and intervening folds',()=>{
  for(const [key,seat,raises] of [
    ['ace','UTG',[7.5,7.5,7,10,7]],['connectors','LJ',[7.5,7.5,8,10,10]],
    ['connectors','HJ',[7.5,7.5,8,10,10]],['button','BTN',[7.5,7.5,8,8,10]],
    ['small','SB',[7.5,7.5,9,9,8]]
  ]){
    const l=lesson(key);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,Array(8).fill(30),id);
    for(const [i,id] of opens(seat).entries()){
      const reply=bb(seat)[i],a=nodes[id],b=nodes[reply],hero=a.positions.indexOf(seat);
      assert.ok(l.nodeIds.includes(id)&&l.nodeIds.includes(reply),reply);
      assert.equal(a.line[0],Array(hero).fill('F').join('-'));
      assert.equal(a.pot,2.5);
      assert.equal(a.stage,i?table(left[i-1]).stage:'');
      assert.equal(a.actor,seat);
      assert.ok(a.hands[l.focus].reach>0);
      const price='R'+(seat==='SB'?[3,3,4.5,4.5,3.5][i]:2);
      assert.equal(a.actions.find(v=>!v.jam&&v.code.startsWith('R')).code,price);
      assert.equal(b.actor,'BB');
      assert.equal(b.gametype,a.gametype);
      assert.equal(b.line[0],Array.from({length:7},(_,j)=>j===hero?price:'F').join('-'));
      assert.equal(b.actions.find(v=>!v.jam&&v.code.startsWith('R')).code,'R'+raises[i]);
    }
  }
});

test('readers can see the same stage data inline and in the copied lesson',()=>{
  for(const l of approachOpen){
    const html=readingPage(l),text=studyText('/study/lesson/'+exampleId(l.id));
    for(const {chart,comparison} of l.sections){
      if(chart){
        assert.ok(chart.insight&&chart.rows.length<=5);
        for(const [,x] of chart.rows){
          assert.ok(Number.isFinite(x));
          for(const body of [html,text])assert.ok(body.includes(x+chart.unit),chart.label);
        }
      }
      if(comparison){
        assert.ok(comparison.note&&html.includes(comparison.label)&&text.includes(comparison.label),comparison.label);
        const section=html.split('<caption>'+comparison.label)[1].split('</table>')[0];
        const rows=[...section.matchAll(/<tr><th scope="row">(.+?)<\/th>(.+?)<\/tr>/g)];
        assert.equal(rows.length,comparison.rows.length,comparison.label);
        for(const [index,[h,values]] of comparison.rows.entries()){
          assert.equal(values.length,comparison.columns.length-1);
          const counts=comparison.unit==='組';
          assert.ok(values.every(x=>x>=0&&x<=(counts?1326:1)));
          const labels=values.map(v=>counts?(v>0&&v<.05?'＜0.1':v.toFixed(1))+' 組':pct(v));
          assert.ok(text.includes('| '+[h,...labels].join(' | ')+' |'),h);
          const [,name,cells]=rows[index];
          assert.equal(name,h);
          const visible=[...cells.matchAll(/<td\b[^>]*>([^<]*)/g)].map(([,v])=>
            v.replace('&lt;','＜').replace('&gt;','＞'));
          assert.deepEqual(visible,labels,comparison.label+' · '+h);
        }
      }
    }
  }
});

test('UTG replaces small pairs and suited hands before the bubble, with the same 2bb price',()=>{
  const [early,defence,[ace,jack,aceWeight],edge]=comparisons('ace');
  const ids=opens('UTG'),replies=bb('UTG');
  assert.deepEqual(early,handRows(['f7979-UTG','t10261-UTG','t10200-UTG','i25-UTG'],['98s','T8s','76s','65s']));
  assert.deepEqual(defence,[0,1,2,3].map(i=>action(replies,i)));
  assert.deepEqual([ace,jack],handRows(ids,['A9o','QJo']));
  assert.deepEqual(ace,[0,.269,.6079,.6054,.4949]);
  assert.deepEqual(jack,[.4759,.5235,.3029,.1413,.0876]);
  assert.deepEqual(aceWeight.map(x=>round(100*x)),replies.map(withAce));
  assert.deepEqual(edge,handRows(ids,['66','55','T9s','98s','Q9s','J9s','KTo']));
  assert.deepEqual(handRows(ids,['A2s'])[0],[.2613,1,1,1,1]);
  for(const h of ['97o','96o','86o']){
    assert.ok(nodes[replies[0]].hands[h].freq[1]>.99);
    assert.equal(nodes[replies[1]].hands[h].freq[0],1);
  }
  assert.equal(all.filter(h=>ids.every(id=>nodes[id].hands[h].freq[1]>.99)).length,196);
  assert.deepEqual(replies.slice(0,2).map(id=>+suitedEquity('98s',id,1).toFixed(1)),[49,46.6]);
  assert.deepEqual(charts('ace')[0],swaps(ids[0],ids[1]));
  assert.deepEqual(charts('ace')[0],[37.43,11.84]);
  assert.deepEqual(evDiff(ids[2],['A9o','QJo','98s']),[.00001,-.0002,-.01317]);
});

test('the proportion of 3bet combinations containing an ace increases in every seat after UTG opens',()=>{
  const ids=lesson('ace').nodeIds;
  const total=id=>nodes[id].actions[2].freq+nodes[id].actions[3].freq;
  for(const [seatIndex,seat] of nodes['i25-UTG'].positions.slice(1).entries()){
    const history=['R2',...Array(seatIndex).fill('F')].join('-');
    const replies=opens('UTG').slice(0,3).map(open=>ids.find(id=>nodes[id].actor===seat&&
      nodes[id].line[0]===history&&nodes[id].gametype===nodes[open].gametype));
    assert.ok(replies.every(Boolean),seat);
    const [chip,quarter,eighteen]=replies.map(withAce);
    assert.ok(chip>=50&&chip<=53&&quarter>=55.9&&quarter<=60&&eighteen>200/3,seat);
    assert.ok(total(replies[2])<total(replies[1]),seat);
  }
});

test('the entire BB 3bet range includes jams and removes blockers from all 169 classes',()=>{
  const replies=['t10237-BB-UTG','i15-BB-UTG'];
  const combos=[deals('A9o'),deals('QJo')];
  const remaining=replies.flatMap(id=>combos.map(hands=>round(raises(id,hands))));
  assert.deepEqual(charts('ace')[1],remaining);
  assert.deepEqual(remaining,[54.86,68.31,42.65,51.26]);
  assert.deepEqual(replies.map(id=>nodes[id].hands.AKo.freq[3]),[.7232,0]);
  assert.deepEqual(replies.map(id=>nodes[id].hands.QQ.freq[1]),[.9999,1]);
});

test('middle-position boundaries follow both seat and phase, and A9o blocks LJ reraises',()=>{
  const [aces,[calls,reraises,weight],edges,lj,hj]=comparisons('connectors');
  const seats=['UTG','UTG+1','LJ','HJ'].map(s=>'i25-'+s);
  assert.deepEqual(aces,handRows(seats,['A9o','A8o','A7o','A6o','A5o','A4o']));
  assert.deepEqual(edges,handRows(seats,['KTo','QTo','JTo','K5s','K4s','55','44']));
  assert.deepEqual(evDiff('i25-HJ',['A5o','A6o','A4o']),[.00103,-.00101,-.00211]);
  const replies=[7979,9648,10237,11594,11564].map(i=>'od-'+i+'-UTG+1-LJ');
  assert.deepEqual(calls,action(replies,1));
  assert.deepEqual(reraises,replies.map(id=>nodes[id].actions[2].freq+nodes[id].actions[3].freq));
  assert.deepEqual(weight.map(x=>round(100*x)),replies.map(withAce));
  assert.deepEqual(['A9o','98s'].map(h=>round(100*raises(replies[1],deals(h))/1225)),[8.17,9.66]);
  assert.deepEqual(lj,handRows(opens('LJ'),['98s','T8s','44','JTo','QTo','A5o']));
  assert.deepEqual(swaps('i25-LJ','i15-LJ'),[10.88,11.38]);
  const defence=['i25-BB-LJ','i15-BB-LJ'];
  assert.deepEqual(defence.map(id=>suitedEquity('98s',id,1)),[47.18,47.26]);
  const live=deals('98s');
  assert.deepEqual(defence.map(id=>round(100*raises(id,live)/live.length)),[7.97,4.23]);
  assert.deepEqual(hj,handRows(opens('HJ'),['98s','87s','76s','65s']));
});

test('87s versus 76s reverses against 98s, and the full BB calling range narrows the difference',()=>{
  const ids=['t10237-BB-HJ','t11594-BB-HJ'],hands=['87s','76s'];
  assert.deepEqual(ids.map(id=>nodes[id].hands['86o'].freq[1]),[.2148,.946]);
  assert.deepEqual(['86o','98s'].flatMap(k=>hands.map(h=>equity(h,k))),[65.03,35.25,31.85,35.89]);
  assert.deepEqual(hands.map(h=>suitedEquity(h,ids[1],1)),[44.81,42.75]);
  assert.deepEqual(evDiff('i15-HJ',hands),[-.00013,-.0007]);
});

test('HJ to CO to BTN adds classes at every ICM stage, with distinct blocker effects on BTN',()=>{
  const late=['HJ','CO','BTN'],[overall,edges]=comparisons('button');
  assert.deepEqual(overall,late.map(seat=>action(opens(seat),1)));
  assert.deepEqual(overall[2].map(x=>round(100*x)),[48.7,44.76,43.41,46.29,48.92]);
  assert.deepEqual(edges,handRows(opens('BTN'),['A2o','J8o','T8o','98o','54s','33','22']));
  for(const p of route.slice(1))for(const h of classes){
    const [hj,co,btn]=late.map(s=>nodes[p+'-'+s].hands[h].freq[1]);
    assert.ok(hj<=co&&co<=btn,p+' '+h);
  }
  const combos=[deals('A4o'),deals('J9o')];
  const replies=['cold-7979-CO-BTN','od-9648-CO-BTN'];
  assert.deepEqual(charts('button')[0],replies.flatMap(id=>combos.map(cards=>round(raises(id,cards)))));
});

test('BTN keeps the blind responses separate and 22 does not play both reraises alike',()=>{
  const [jam,...rows]=comparisons('button')[2];
  const sb=['cold-7979','cold-9648','od-10237','cold-11594','cold-11564'].map(id=>id+'-BTN-SB');
  assert.deepEqual(jam,action(sb,3));
  const risk=[0,...left.map(m=>table(m).rp[5*8+7])];
  assert.deepEqual(rows,[0,1,2,3].map(i=>action(bb('BTN'),i)).concat([risk]));
  assert.deepEqual(risk.map(x=>round(100*x)),[0,9.04,12.67,13.89,13.91]);
  assert.deepEqual(risk.slice(1),left.map(m=>table(m).rp[7*8+5]));
  for(const [id,tail,play] of [['cold-11564-BTN-back','R6-F','R30'],['i15-BTN-BB3','F-R10','F']]){
    assert.ok(lesson('button').nodeIds.includes(id));
    const n=nodes[id];
    assert.equal(n.line[0],'F-F-F-F-F-R2-'+tail);
    assert.equal(n.hands['22'].freq[n.actions.findIndex(a=>a.code===play)],1);
  }
});

test('BTN holding 22 removes more 3bet-folds after BB raises to 10bb than after SB raises to 6bb',()=>{
  const ids=['cold-11564-BTN-catch','ap-11564-BTN-BB-R2-R10-R30'];
  const results=ids.map(id=>{
    assert.ok(lesson('button').nodeIds.includes(id),id);
    const hands=nodes[id].hands,keys=Object.keys(hands);
    // The weights are conditional on having 3bet. Every 2x here folds to the jam.
    const twos=keys.filter(h=>h.includes('2'));
    assert.ok(twos.every(h=>h!=='22'&&hands[h].freq[0]===1));
    const removed=sum(twos,h=>hands[h].reach/2);
    const total=sum(keys,h=>hands[h].reach),folds=sum(keys,h=>hands[h].reach*hands[h].freq[0]);
    return [round(removed),round(100*folds/total),round(100*(folds-removed)/(total-removed))];
  });
  assert.deepEqual(results,[[1.04,72.4,72.24],[15.66,68.44,63.31]]);
  assert.deepEqual(charts('button')[2],results.map(([removed])=>removed));
});

test('BTN gains weight offsuit combinations three times as heavily as suited ones',()=>{
  const [,leaders]=charts('button');
  const a='t11594-BTN',b='i15-BTN';
  assert.deepEqual(swaps(a,b),[0,34.89]);
  const counts=Object.groupBy(all,h=>h);
  const delta=classes.map(h=>[h,round(counts[h].length*(nodes[b].hands[h].freq[1]-nodes[a].hands[h].freq[1]))]);
  const top=delta.sort((a,b)=>b[1]-a[1]).slice(0,5);
  assert.deepEqual(top.map(([h])=>h),['98o','J8o','22','K5o','T8o']);
  assert.deepEqual(leaders,top.map(([,x])=>x));
  assert.deepEqual(evDiff(b,['22','98o','K5o','33']),[.00021,.00019,.00023,.02]);
  assert.deepEqual(['t11594','i15'].flatMap(p=>['96o','Q9o'].map(k=>
    nodes[p+'-BB-BTN'].hands[k].freq[1])),[.5979,.9729,1,1]);
  assert.deepEqual(['96o','Q9o'].map(k=>equity('98o',k)),[67,28.94]);
});

test('SB limps rather than folding weak offsuit hands while retaining a polarized 4.5bb range',()=>{
  const [first,limps,raises]=comparisons('small'),ids=opens('SB');
  assert.deepEqual(first,[0,1,2,3].map(i=>action(ids,i)));
  assert.deepEqual(percentages(limps),conditionalRows(ids,['A9o','22','33','AA','KK'],1));
  assert.deepEqual(raises,handRows(ids.slice(2,4),['KK','AJs','QJs','98s','92s','83s','32s'],2));
  const regular=classes.filter(h=>h.length===2||h.endsWith('s')||'AK'.includes(h[0]));
  for(const id of ids)assert.ok(regular.every(h=>nodes[id].hands[h].freq[0]<.01),id);
  const weak=['74o','84o','94o','T2o'];
  const gain=h=>nodes[ids[2]].hands[h].freq[0]-nodes[ids[3]].hands[h].freq[0];
  assert.equal(Math.round(sum(all,gain)),51);
  assert.equal(Math.round(sum(all.filter(h=>weak.includes(h)),gain)),48);
  for(const h of weak){
    assert.ok(nodes[ids[3]].hands[h].freq[1]>.99);
    assert.equal(nodes['fu-11594-SB-C-R2.5'].hands[h].freq[0],1);
  }
  assert.deepEqual(['f7979-SB','c30-SB'].map(id=>nodes[id].hands.A9o.freq[3]),[.9421,.05906]);
  assert.deepEqual(['92s','83s','73s','62s'].map(h=>nodes['fu-11594-SB-R4.5-R9'].hands[h].freq[0]),[1,1,1,1]);
});

test('AJs has different equity against the two BB jams and can still shove over 9bb',()=>{
  const ids=bb('SB').slice(2,4),jam=comparisons('small')[3];
  assert.deepEqual(percentages(jam.slice(0,3)),conditionalRows(ids,['A7o','KTo','AQo'],3));
  assert.deepEqual(jam[3],[1,.0007]);
  assert.deepEqual(ids.map(id=>suitedEquity('AJs',id,3)),[56.61,47.32]);
  const facing=nodes['fu-11594-SB-R4.5-R9'];
  assert.equal(facing.actions[2].code,'R30');
  assert.equal(facing.hands.AJs.freq[2],.953);
});

test('after a limp, the SB response to 3bb distinguishes A2s from A2o and protects the limp range',()=>{
  const [sb,bb,last]=['bi15-C-R3','bi15-C-R3-R9','bi15-C-R3-R9-R30'].map(id=>nodes[id].hands);
  assert.deepEqual(comparisons('small')[4],['AA','QQ','A9o','A2s','A2o','87s','94o'].map(h=>sb[h].freq));
  assert.deepEqual(['A2s','A2o'].map(h=>+(sb[h].ev[1]-sb[h].ev[2]).toFixed(5)),[.05076,-.00037]);
  assert.deepEqual(['K9o','K8o','98o'].map(h=>bb[h].freq[0]),[1,1,1]);
  assert.ok(['K9s','98s'].every(h=>bb[h].freq[1]>.99));
  assert.deepEqual(['A2o','AA','KK'].map(h=>last[h].freq[1]),[0,1,1]);
});

test('the UTG price example follows BTN changing KQo from a flat to a 5.5bb raise',()=>{
  for(const [id,index] of [['od-7979-UTG-BTN',1],['od-9648-UTG-BTN',2]]){
    assert.ok(lesson('ace').nodeIds.includes(id));
    const n=nodes[id];
    assert.equal(n.actions[index].code,index===1?'C':'R5.5');
    assert.ok(n.hands.KQo.freq[index]>(index===1 ? .87 : .99));
  }
});

test('SB denial and the comparison with AJs use the correct decision prices',()=>{
  const jam='ap-7979-SB-BB-RAI';
  assert.ok(lesson('small').nodeIds.includes(jam));
  assert.equal(nodes[jam].hands.T9s.freq[0],1);
  assert.equal(equity('T9s','22'),53.64);
  const [early,late]=['fu-10237-SB-R4.5-R30','fu-11594-SB-R4.5-R30'].map(id=>nodes[id]);
  for(const n of [early,late]){
    assert.equal(n.pot,35.5);
    assert.equal(n.actions[1].code,'C');
    assert.equal(n.line[0].split('-').at(-2),'R4.5');
  }
  assert.ok(early.hands.AJs.ev[1]>early.hands.AJs.ev[0]);
  assert.ok(late.hands.AJs.ev[1]<late.hands.AJs.ev[0]);
  assert.equal(nodes['fu-11594-SB-C-R2.5'].hands.QJs.freq[1],1);
  for(const h of ['Q8o','97o'])assert.equal(nodes['t11594-BB-SB'].hands[h].freq[0],1);
});

test('the six-seat comparison counts every suited combination below king-high against the same Chip EV baseline',()=>{
  const l=lesson('button');
  const table=l.sections.find(s=>s.comparison?.unit==='組')?.comparison;
  assert.ok(table);
  const suited=all.filter(h=>h.endsWith('s')&&!'AK'.includes(h[0]));
  assert.equal(suited.length,220);
  const expected=nodes['i25-UTG'].positions.slice(0,-2).map(seat=>{
    const [before,after]=opens(seat).slice(0,2).map(id=>{
      assert.ok(l.nodeIds.includes(id),id);
      return sum(suited,h=>nodes[id].hands[h].freq[1]);
    });
    return [seat,[before,after,before-after].map(round)];
  });
  assert.deepEqual(table.rows,expected);
  assert.deepEqual(expected.map(([,row])=>row[2]),[25.48,24.13,25.79,28.82,23.7,25.91]);
});
