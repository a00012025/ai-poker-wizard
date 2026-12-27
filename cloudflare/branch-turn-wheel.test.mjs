import test from 'node:test';
import assert from 'node:assert/strict';
import {branchTurnWheel} from './study/content/turn/branch-turn-wheel.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import actions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {turnContext} from './study/turn-context.js';
import {showdownRates} from './study/runout.js';
import {riverData} from './study/river-study.js';

const price='c30-BTN-Ad6s2h-X-vs-R3p15';
const bb=['9c','6c','Kd','4h'].map(c=>price+'-C-'+c),btn=bb.map(id=>id+'-X');
const reply=btn[0]+'-vs-R6p6',diamondReply=btn[2]+'-vs-R6p6';
const find=key=>branchTurnWheel.find(l=>l.id==='branch-turn-wheel-'+key);
const values=key=>find(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,d=2)=>+x.toFixed(d),pct=x=>round(x*100);
const raw=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const legal=(c,h)=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2));
const weight=rows=>rows.reduce((total,[,reach])=>total+reach,0);

function action(id,c,code){
  const i=actions[id].actions.indexOf(code);
  assert.ok(i>=0,code);
  const row=JSON.parse(actions[id].rows).find(([card])=>card===c);
  assert.ok(row?.[1]>=.005,id+' '+c);
  return {pct:row[3+i]/1000,ev:row[3+i+actions[id].actions.length]/100000};
}
const bet=(id,c)=>round(100-action(id,c,'X').pct);
const gain=(id,c,code)=>round(action(id,c,code).ev-action(id,c,'X').ev,3);

// Sum each legal pair of hands directly. The unpaired marginal reach alone
// doesn't reconstruct the probability of seeing a high-equity BB hand.
function distribution(id){
  const opp=raw(id,'BTN');
  let total=0,high=0,low=0;
  for(const [combo,w,eq] of raw(id,'BB')){
    const paired=w*weight(opp.filter(([c])=>legal(c,combo)));
    total+=paired;
    if(eq>=.9)high+=paired;
    if(eq<.2)low+=paired;
  }
  return [pct(high/total),pct(low/total)];
}

function rivers(id,hero,others){
  const seat=nodes[id].actor==='BB'?'BTN':'BB';
  const opponents=raw(id,seat);
  for(const other of others)assert.ok(opponents.some(([c,w])=>c===other&&w>0),other);
  return Array.from(showdownRates(nodes[id].board,hero,others),x=>round(44*x));
}

test('each turn comparison keeps the paid 3.15bb line, acting seat and physical combination through Markdown',()=>{
  assert.equal(branchTurnWheel.length,4);
  for(const [key,i,who,combo,hand] of [
    ['lead',1,'BB','6h5d','65o'],['straight',3,'BTN','7h5h','75s'],
    ['diamond',2,'BTN','QdJd','QJs'],['club',0,'BTN','Jd8h','J8o'],
  ]){
    const l=find(key),ids=who==='BB'?bb:btn;
    const {rows,lesson}=readerData(l);
    assert.equal(rows[0].actor,who);
    assert.equal(lesson.nodeIds[0],ids[i]);
    assert.equal(lesson.examples[0],hand);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    const equity=[ids[i],hand,'80','curve',who==='BB'?'1':'0',combo];
    if(key==='club')equity.push(reply);
    if(key==='diamond')equity.push(diamondReply);
    assert.deepEqual(lessonEquity(l),equity);
    for(const id of ids){
      assert.ok(l.nodeIds.includes(id),id);
      assert.equal(nodes[id].pot,12);
      assert.equal(nodes[id].line[2],who==='BB'?'':'X');
      action(id,combo,'X');
    }
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.depth,30);
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.line[0],'F-F-F-F-F-R2.1-F-C');
      if(n.street==='turn')assert.equal(n.line[1],'X-R3.15-C');
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([k,n])=>k&&Number.isFinite(n)));
    }
    const {path}=turnContext(l);
    assert.deepEqual(path.split('/'),['turns',bb[i],who==='BB'?'oop':'ip','card',hand,combo,'vs',bb[i===0?1:0]]);
    const md=studyText('/study/'+path);
    assert.ok(md.includes('3.15bb'));
    const solved=Array.from(md.matchAll(/\[GTO Wizard 原解\]\(([^)]+)\)/g),m=>new URL(m[1]).searchParams.get('flop_actions'));
    assert.deepEqual(solved,Array(4).fill('X-R3.15-C'));
    assert.doesNotMatch(md.replaceAll(/\]\(https?:[^)]+\)/g,''),/undefined|NaN|R3\.15-C/);
  }
});

test('close BB averages conceal opposite tails, distinct leads and an ace blocker on the paired turn',()=>{
  const [means,tails,hands,removal,sizes,edge]=values('lead');
  const averages=bb.map(id=>pct(deals[id].players.BB.equity));
  assert.deepEqual(averages,[48.78,62.81,51.54,63.25]);
  assert.deepEqual(means,[averages[1],averages[3],96.3,23.79]);
  const d=[bb[1],bb[3]].map(distribution);
  assert.deepEqual(d,[[30.41,18.89],[9.57,.54]]);
  assert.deepEqual(tails,[d[0][0],d[1][0],d[0][1],d[1][1]]);
  assert.deepEqual(hands,[96,59.85,19.12,98.1]);
  const shares=['6h5d','As6h'].map(h=>{
    const r=raw(bb[1],'BTN').filter(([c])=>legal(c,h));
    return pct(weight(r.filter(([c])=>c.includes('A')))/weight(r));
  });
  assert.deepEqual(shares,[26.31,18.92]);
  assert.deepEqual(removal,shares);
  assert.deepEqual(sizes,[1,97.5,97.8,0]);
  assert.deepEqual(edge,['6h5d','As6h','5h3h'].map(c=>gain(bb[1],c,'R6')));
  assert.deepEqual(edge,[.062,-.094,.259]);
  for(const [h,wins] of [['6h5d',[42,0]],['5h3h',[4,0]]]){
    assert.deepEqual(rivers(bb[1],h,['As8d','Ac6d']),wins);
  }
});

test('two fifteen-out draws differ when a non-heart three chops with a made straight',()=>{
  const [line,mass,split,clean,ev,cards]=values('straight');
  const heroes=['7h5h','8h5h'];
  assert.deepEqual(line,[38.65,38.19,.8,99.3]);
  const fives=id=>raw(id,'BB').filter(([c])=>c[0]==='5'&&c[2]==='3');
  assert.equal(weight(raw(bb[3],'BTN').filter(([c])=>c[0]==='5'&&c[2]==='3')),0);
  assert.deepEqual(mass,[round(weight(fives(bb[3]))),round(weight(fives(btn[3]))),
    ...heroes.map(h=>round(weight(fives(btn[3]).filter(([c])=>legal(c,h)))))]);
  assert.deepEqual(mass,[13.9,8.68,6.77,6.77]);
  assert.deepEqual(split,heroes.map(c=>rivers(btn[3],c,['5d3c'])[0]));
  assert.deepEqual(split,[14,13]);
  assert.deepEqual(clean,rivers(btn[3],'7h5h',['Kd6c','As6d','5d3c','Ah9h']));
  assert.deepEqual(clean,[18,13,14,6]);
  assert.deepEqual(ev,heroes.flatMap(h=>['R3.95','R6.6'].map(k=>gain(btn[3],h,k))));
  assert.deepEqual(ev,[-.069,-.047,.002,-.002]);
  assert.deepEqual(cards,btn.map(id=>bet(id,'7h5h')));
  assert.deepEqual(cards,[9.3,67.1,63.5,.8]);
});

test('one diamond removes a draw without making one, while the two-diamond gutshot also has Broadway outs',()=>{
  const [line,eq,outs,blocked,rates,edge]=values('diamond');
  assert.deepEqual(line,[2.4,3.7,100,.3]);
  const order=['QhJh','QhJd','QdJh','QdJd'];
  const row=raw(btn[2],'BTN');
  assert.deepEqual(eq,order.map(h=>pct(row.find(([c])=>c===h)[2])));
  assert.deepEqual(eq,[27.24,27.42,27.51,42.9]);
  assert.deepEqual(outs,['As8c','6c5s'].flatMap(v=>['QdJd','Td9d'].map(h=>rivers(btn[2],h,[v])[0])));
  assert.deepEqual(outs,[12,9,18,15]);
  const draws=raw(btn[2],'BB').filter(([c])=>c[1]==='d'&&c[3]==='d');
  assert.deepEqual(blocked,order.map(h=>round(weight(draws.filter(([c])=>legal(c,h))))));
  assert.deepEqual(blocked,[23.69,20.64,19.05,17]);
  assert.deepEqual(rates,[65.6,99.7,62.5]);
  assert.deepEqual(rivers(btn[2],'Jc8h',['Jd6d']),[2]);
  assert.deepEqual(rivers(btn[2],'Td9d',['Qd6d']),[6]);
  assert.deepEqual(edge,['QdJd','QhJh','Td9d','Jd8h','Jd8d'].map(h=>gain(btn[2],h,'R6.6')));
  assert.deepEqual(edge,[.055,-.111,-.03,.116,.006]);
});

// Re-evaluate each response over all 44 legal rivers instead of relying on
// the precomputed per-action equity table used in the reader.
function liveReplies(id){
  const published=JSON.parse(actions[id].rows).map(([c,w,,...v])=>[c,w,...v.slice(0,4).map(x=>x/1e5)]);
  return published.concat(thin[id].rows);
}
function replyTo(held){
  const live=liveReplies(reply).filter(([c])=>legal(c,held));
  const results=showdownRates('Ad6s2h9c',held,live.map(([c])=>c));
  let fold=0,call=0,raise=0,won=0,raised=0;
  for(const [i,[,w,f,c,r,j]] of live.entries()){
    fold+=w*f;
    call+=w*c;
    raise+=w*(r+j);
    won+=w*c*results[i];
    raised+=w*(r+j)*results[i];
  }
  const total=fold+call+raise;
  return [pct(fold/total),pct(raise/total),pct(won/call),pct(raised/raise),
    // The published action equity has five decimals. For J8 this moves
    // the simplified EV across a half-milliblind rounding boundary.
    round((12*fold+25.2*call*round(won/call,5)-6.6*(call+raise))/total,3),
    round((12*fold+25.2*won-6.6*(call+raise))/total,6)];
}

test('on the king, two high diamonds block the flats far more than the raises to 6.6bb',()=>{
  const l=find('diamond'),id=diamondReply,source=btn[2];
  assert.equal(nodes[id].parent,source);
  assert.deepEqual([nodes[id].board,nodes[id].actor,nodes[id].pot,nodes[id].line[2]],['Ad6s2hKd','BB',18.6,'X-R6.6']);
  assert.deepEqual(actions[id].actions,['F','C','R14.9','RAI']);
  assert.deepEqual(l.replyStudy,{id,combo:'QdJd'});
  assert.ok(l.nodeIds.includes(id));
  const {lesson}=readerData(l);
  assert.equal(lesson.examples[lesson.nodeIds.indexOf(id)],'54s');
  const text=l.sections.flatMap(s=>s.paragraphs).join(' ');
  assert.doesNotMatch(text,/沒有它們面對 6\.6bb/);
  const [q,j]=['QdJd','Jd8h'].map(c=>['R3.95','R6.6'].map(code=>action(source,c,code)));
  assert.deepEqual([q,j].map(([small,big])=>[round(small.pct),round(big.pct),round(big.ev-small.ev,3)]),
    [[20.68,79.22,-.004],[6.4,80.8,.079]]);
  assert.deepEqual(['Qd6d','JdTd','Jd6d','6d5d','5d4d'].map(c=>action(id,c,'C').pct),[99.9,99.9,99.4,99.4,14]);
  assert.deepEqual(['R14.9','RAI'].map(code=>action(id,'5d4d',code).pct),[45.4,40.6]);
  assert.deepEqual(['F','C'].map(code=>action(id,'6c5s',code).pct),[46.2,49.8]);
  assert.deepEqual(['R14.9','RAI'].map(code=>action(id,'As8c',code).pct),[86.3,13.3]);
  const physical=liveReplies(id);
  assert.deepEqual(['Qd6d','JdTd'].map(h=>round(physical.find(([c])=>c===h)[1])),[.98,.06]);
  assert.ok(text.includes('86.3%')&&text.includes('13.3%'));
  for(const [h,fold,callEquity] of [['Jc8h',36.40,6.12],['Jd8h',37.10,6.46],['QdJd',37.54,33.13]]){
    const legalRows=physical.filter(([c])=>legal(c,h));
    const rates=showdownRates(nodes[id].board,h,legalRows.map(([c])=>c));
    let total=0,folded=0,called=0,won=0;
    for(const [i,[,w,f,c]] of legalRows.entries()){
      total+=w;folded+=w*f;called+=w*c;won+=w*c*rates[i];
    }
    assert.deepEqual([pct(folded/total),pct(won/called)],[fold,callEquity],h);
  }
  assert.ok(text.includes('6.46%'));
  const blocked=['QhJh','QdJd'].map(h=>{
    const draws=physical.filter(([c])=>legal(c,h)&&c[1]==='d'&&c[3]==='d');
    return [1,2].map(k=>round(draws.reduce((s,[,w,f,c,r,j])=>s+w*(k===1?c:r+j),0)));
  });
  const chart=l.sections[6].chart;
  assert.deepEqual(blocked,[[20.07,3.62],[13.39,3.61]]);
  assert.deepEqual(chart.rows.map(r=>r[1]),blocked.flat());
  assert.deepEqual(chart.colors,['call','raise','call','raise']);
});

test('after a 6.6bb barrel, unpaired BB hands reverse QJ equity between calls and raises',()=>{
  const {chart,riverStudy}=find('diamond').sections[7];
  const {hands,games,board,initial}=riverData(riverStudy);
  assert.deepEqual([board,initial],['Ad6s2hKd','3d']);
  assert.deepEqual(hands,[['QdJd','Jd8h'],['5d4d','As8c','6d5d']]);
  assert.deepEqual(games.map(a=>a.map(g=>g.filter(r=>r[1]===1).length)),[[35,12,16],[27,0,5]]);
  assert.deepEqual(games.map(a=>a[0].find(r=>r[0]==='3d')[1]),[1,-1]);
  for(const h of hands[1])assert.ok(action(diamondReply,h,'C').pct>0);
  const live=liveReplies(diamondReply).filter(([c])=>legal(c,'QdJd'));
  // There is no made straight or flush on this board. A pair requires
  // matching the board or holding a pocket pair.
  const pair=c=>c[0]===c[2]||/[AK62]/.test(c);
  const rates=showdownRates(board,'QdJd',live.map(([c])=>c));
  const rows=[false,true].map(raised=>{
    let total=0,won=0,paired=0,pairedWins=0;
    for(const [i,[combo,w,,c,r,j]] of live.entries()){
      const amount=w*(raised?r+j:c);
      total+=amount;
      won+=rates[i]*amount;
      if(pair(combo)){paired+=amount;pairedWins+=rates[i]*amount}
    }
    return [pct(won/total),pct(pairedWins/paired),pct(1-paired/total)];
  });
  assert.deepEqual(rows,[[33.13,32.3,2.08],[36.77,27.51,17.08]]);
  assert.deepEqual(chart.rows.map(([,x])=>x),rows.flatMap(v=>v.slice(0,2)));
});

test('calling the 24.75bb shove has a different price and range from a raise to 14.9bb',()=>{
  const {chart}=find('diamond').sections[8];
  const live=liveReplies(diamondReply);
  const eq=['QdJd','Jd8h'].flatMap(h=>{
    const vs=live.filter(([c])=>legal(c,h));
    const rates=showdownRates(nodes[diamondReply].board,h,vs.map(([c])=>c));
    return [4,5].map(i=>{
      const mass=vs.reduce((s,r)=>s+r[1]*r[i],0);
      return pct(vs.reduce((s,r,k)=>s+r[1]*r[i]*rates[k],0)/mass);
    });
  });
  assert.deepEqual(eq,[36.45,38.6,13.44,15.36]);
  assert.deepEqual(chart.rows.map(([,x])=>x),eq);
  assert.deepEqual(chart.colors,['raise','jam','raise','jam']);
  const threshold=pct((24.75-6.6)/(12+2*24.75));
  assert.equal(threshold,29.51);
  assert.ok(eq[1]>threshold&&eq[3]<threshold);
  const figures=find('diamond').sections[8].paragraphs.join(' ');
  for(const v of eq.filter((_,i)=>i%2===1)){
    const ev=61.5*v/100-18.15;
    assert.ok(figures.includes(Math.abs(ev).toFixed(2)+'bb'));
  }
});

test('the actual 6.6bb reply separates folds, calls and raises from the hypothetical no-river-bet EV',()=>{
  const [line,outs,split,defend,eq,trial]=values('club');
  assert.deepEqual(line,[99.7,5.9,99.7,73.8]);
  assert.deepEqual(rivers(btn[0],'Jd8h',['5d3c']),[34]);
  const hs=['Jd8h','Td8h'];
  assert.deepEqual(outs,['As8d','7s6h'].flatMap(v=>hs.map(h=>rivers(btn[0],h,[v])[0])));
  assert.deepEqual(outs,[0,4,6,9]);
  assert.equal(nodes[reply].parent,btn[0]);
  assert.equal(nodes[reply].line[2],'X-R6.6');
  assert.deepEqual(actions[reply].actions,['F','C','R14.9','RAI']);
  const [j,t]=hs.map(replyTo);
  assert.deepEqual([j[5],t[5]],[1.435474,2.627836]);
  assert.deepEqual(split,[j[0],t[0],j[1],t[1]]);
  assert.deepEqual(split,[36.94,37.57,14.09,13.95]);
  assert.deepEqual(defend,[100,56,43.3,3.2,78.5]);
  assert.deepEqual(eq,[j[2],t[2],j[3],t[3]]);
  assert.deepEqual(eq,[9.44,18.33,19.71,26.19]);
  assert.deepEqual(trial,[j[4],action(btn[0],hs[0],'R6.6').ev,t[4],action(btn[0],hs[1],'R6.6').ev].map(x=>round(x,3)));
  assert.deepEqual(trial,[1.436,1.422,2.628,3.202]);
});
