import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {turnContext} from './study/turn-context.js';
import {turnView} from './study/turn-study.js';
import {showdownRates} from './study/runout.js';
import {branchTurnKings} from './study/content/turn/branch-turn-kings.js';

const triple='c30-BTN-KhKdKc-X-vs-R1p9',rainbow='c30-BTN-Ks7d2h',small=rainbow+'-X-vs-R1p15';
const [quads,ace]=['Ks','Ah'].map(c=>triple+'-C-'+c+'-X');
const [seven,high,nine]=['7c','Ac','9c'].map(c=>small+'-C-'+c);
const [p7,pa,p9]=[seven,high,nine].map(id=>id+'-X');
const [checked7,checkedA,checked9]=['7c','Ac','9c'].map(c=>rainbow+'-X-X-'+c);
const response=checked9+'-vs-R7p1';
const article=key=>{
  const lesson=branchTurnKings.find(l=>l.id==='branch-turn-kings-'+key);
  assert.ok(lesson,'Missing turn comparison '+key);
  return lesson;
};
const charts=key=>article(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,n=2)=>Number(x.toFixed(n)),pct=x=>round(100*x);
const raw=(id,seat=nodes[id].actor)=>JSON.parse(deals[id].players[seat].rows);
const mass=rs=>rs.reduce((total,[,w])=>total+w,0);
const live=(rs,h)=>rs.filter(([c])=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2)));
const eq=(id,h)=>pct(raw(id).find(([c])=>h===c)[2]);
function action(id,h,code){
  const {actions,rows}=decisions[id],i=actions.indexOf(code);
  const row=JSON.parse(rows).find(([c])=>c===h);
  assert.ok(i>=0&&row?.[1]>=.005,id+' '+h+' '+code);
  return {prob:row[3+i]/1e5,ev:row[3+i+actions.length]/1e5};
}
const bet=(id,h)=>pct(1-action(id,h,'X').prob);
const gain=(id,h,price)=>round(action(id,h,price).ev-action(id,h,'X').ev,3);
function river(id,h,others){
  const pool=live(raw(id,nodes[id].actor==='BB'?'BTN':'BB'),h);
  for(const c of others)assert.ok(pool.some(([combo,w])=>combo===c&&w>.005),id+' '+c);
  return Array.from(showdownRates(nodes[id].board,h,others),pct);
}
function targets(id,h){
  const pool=live(raw(id,'BB'),h);
  assert.ok(!pool.some(([c])=>c[0]===c[2]));
  return [/K|A/,/^(?!.*[KA]).*Q/].map(pattern=>pct(mass(pool.filter(([c])=>pattern.test(c)))/mass(pool)));
}

test('five lessons replay the stated suit and seat, always changing the turn along one priced flop line',()=>{
  assert.equal(branchTurnKings.length,5);
  const chapter={name:'轉牌',list:branchTurnKings};
  for(const [key,start,combo,hand,line,peers] of [
    ['nuts',quads,'Ac8d','A8o','X-R1.9-C',[ace]],
    ['pairs',ace,'6d6c','66','X-R1.9-C',[quads]],
    ['deuce',seven,'Ad2d','A2s','X-R1.15-C',[high,nine]],
    ['kicker',p7,'Kd2d','K2s','X-R1.15-C',[pa,p9]],
    ['probe',checked9,'Ts8h','T8o','X-X',[checked7,checkedA]],
  ]){
    const l=article(key),{lesson,rows}=readerData(l);
    const ip=key==='nuts'||key==='pairs'||key==='kicker';
    assert.equal(lesson.nodeIds[0],start);
    assert.equal(lesson.examples[0],hand);
    assert.equal(rows[0].actor,ip?'BTN':'BB');
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.deepEqual(lesson.spectrum,[start,hand,'80','curve',ip?'0':'1',combo,...(key==='probe'?[response]:[])]);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.depth,30);
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.board.slice(0,6),line==='X-R1.9-C'?'KhKdKc':'Ks7d2h');
      assert.equal(n.line[0],'F-F-F-F-F-R2.1-F-C');
      if(n.street==='turn')assert.equal(n.line[1],line);
    }
    const path=turnContext(l).path;
    const v=turnView(path.split('/'));
    assert.deepEqual([v.current.id,v.axis,v.hand,v.combo],[start,'card',hand,combo]);
    for(const id of peers){
      assert.ok(l.nodeIds.includes(id)&&v.rows.some(r=>r.id===id));
      action(id,combo,'X');
    }
    const html=readingPage(l,{chapter,related:[]});
    assert.ok(html.includes('/study/'+path));
    const md=studyText('/study/'+path);
    const solutions=Array.from(md.matchAll(/\[GTO Wizard 原解\]\(([^)]+)\)/g),m=>m[1]);
    assert.deepEqual(solutions,v.rows.filter(r=>r.id).map(r=>nodes[r.id].url));
    for(const id of [start,...peers])assert.ok(solutions.includes(nodes[id].url));
    assert.ok(solutions.every(url=>new URL(url).searchParams.get('flop_actions')===line));
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('on four kings, an ace never loses but the Q removes a real call candidate',()=>{
  const [first,share,available,edge,next]=charts('nuts');
  const a='Ac8d',q='AcQd',aa='AdAc';
  assert.deepEqual(first,[a,q,aa].map(h=>bet(quads,h)));
  assert.deepEqual(share,[...river(quads,a,['QhJd','As6s']),...river(quads,aa,['QhJd'])]);
  assert.deepEqual(share,[pct(42.5/44),50,pct(43/44)]);
  assert.deepEqual(available,[a,q].flatMap(h=>targets(quads,h)));
  assert.deepEqual(available,[29.18,52,34.12,43.69]);
  assert.deepEqual(edge,[a,q,aa].map(h=>gain(quads,h,'R5.2')));
  assert.ok(edge[0]>0&&edge[1]<0&&edge[2]<0);
  assert.deepEqual(next,[a,q].flatMap(h=>[eq(ace,h),bet(ace,h)]));
  assert.deepEqual(river(ace,a,['KsQs','As6s','QhJd']),[0,50,pct(43.5/44)]);
});

test('the smaller full house faces fewer superior hands even though QQ has better equity against a specific queen',()=>{
  const [first,example,distribution,prices,cost]=charts('pairs');
  const six='6d6c',qq='QdQc';
  assert.deepEqual(first,[quads,ace].flatMap(id=>[eq(id,six),bet(id,six)]));
  assert.deepEqual(example,[six,qq].flatMap(h=>river(ace,h,['QhJd','As6s'])));
  assert.deepEqual(example,[36,.5,41.5,.5].map(x=>pct(x/44)));
  assert.deepEqual(distribution,[six,qq].flatMap(h=>targets(ace,h)));
  assert.ok(eq(ace,six)>eq(ace,qq));
  assert.deepEqual(prices,[quads,ace].flatMap(id=>['R3.15','R5.2'].map(code=>pct(action(id,six,code).prob))));
  assert.deepEqual(cost,[quads,ace].flatMap(id=>[six,qq].map(h=>gain(id,h,id===ace?'R3.15':'R5.2'))));
  assert.deepEqual(river(quads,six,['QhJd','As6s']),[3.5,1.5].map(x=>pct(x/44)));
});

// Before fixing a physical hand, enumerate both players' legal combinations.
function contains(id,seat,rank){
  const peer=raw(id,seat==='BB'?'BTN':'BB');
  let total=0,hits=0;
  for(const [c,w] of raw(id,seat)){
    const p=w*mass(live(peer,c));
    total+=p;
    if(c.includes(rank))hits+=p;
  }
  return pct(hits/total);
}

test('BB can want the small lead with A2 before it picks up the second pair',()=>{
  const [plays,distribution,rivers,follow,edge]=charts('deuce');
  const h='Ad2d';
  assert.deepEqual(plays,[seven,high,nine].map(id=>bet(id,h)));
  assert.ok(action(small,h,'C').prob>.3);
  assert.deepEqual(distribution,[[seven,'7'],[high,'A']].flatMap(([id,k])=>['BB','BTN'].map(seat=>contains(id,seat,k))));
  assert.deepEqual(distribution,[15.6,4.96,17.56,26.45]);
  assert.deepEqual(rivers,[h,'4s2s'].flatMap(c=>river(seven,c,['QhJd','Ah8h'])));
  assert.deepEqual(rivers,[38,38.5,35,35].map(x=>pct(x/44)));
  assert.deepEqual(follow,[p7,pa].flatMap(id=>['Ah8h','KdQs'].map(c=>bet(id,c))));
  assert.deepEqual(edge,[seven,high,nine].map(id=>gain(id,h,'R1.6')));
});

test('K2 and 55 lose different kickers to a paired board and have different protection targets',()=>{
  const [first,duels,protection,price,delta]=charts('kicker');
  const h='Kd2d',low='5d5c';
  assert.deepEqual(first,[p7,pa,p9].map(id=>bet(id,h)));
  assert.deepEqual(duels,[p7,pa].flatMap(id=>river(id,h,['Kh3h','7s6c'])));
  assert.deepEqual(duels,[23,2,38,42].map(x=>pct(x/44)));
  assert.deepEqual(protection,[h,low].flatMap(c=>river(p7,c,['QhJd','As6s'])));
  assert.deepEqual(protection,[44,41,35,35].map(x=>pct(x/44)));
  assert.deepEqual(price,[p7,pa].flatMap(id=>[h,low].map(c=>gain(id,c,'R2.65'))));
  assert.deepEqual(delta,[p7,pa,p9].map(id=>gain(id,h,'R6.65')));
});

// Rebuild the BB's fold equity and pot shares from physical BTN holdings,
// restoring tiny but positive reaches and weighting each observed response.
function direct(hero){
  const {rows,actions}=decisions[response];
  const full=JSON.parse(rows).map(([c,w,,...data])=>[c,w,...data.slice(0,actions.length).map(x=>x/1e5)]);
  const pool=live([...full,...thin[response].rows],hero);
  const rates=showdownRates(nodes[response].board,hero,pool.map(([c])=>c));
  const total=[0,0,0],points=[0,0,0];
  for(const [i,[,w,...freq]] of pool.entries())for(const [j,code] of actions.entries()){
    const k=code==='F'?0:code==='C'?1:2;
    total[k]+=w*freq[j];
    points[k]+=w*freq[j]*rates[i];
  }
  return {share:total.map(w=>w/mass(pool)),equity:points.map((p,i)=>p/total[i])};
}

test('on the nine only, the 7.1bb probe is checked against its actual response and all 44 rivers',()=>{
  const [prices,choices,outs,reply,call,realized]=charts('probe'),h='Ts8h';
  assert.equal(nodes[response].parent,checked9);
  assert.deepEqual(nodes[response].line.slice(1),['X-X','R7.1']);
  const ids=[checked7,checked9,checkedA];
  assert.deepEqual(prices,ids.map(id=>pct(action(id,h,'R7.1').prob)));
  assert.deepEqual(choices,[h,'Kd8d','9s8h','8h7h'].map(c=>gain(checked9,c,'R7.1')));
  const hands=['Kh6s','QhJd','As6s','4d4c'];
  assert.deepEqual(outs,river(checked9,h,hands));
  assert.deepEqual(outs,[7,10,13,14].map(x=>pct(x/44)));
  const {share,equity}=direct(h);
  for(const removed of ['JhTs','8h7h']){
    assert.equal(action(response,removed,'C').prob,1);
    assert.equal(live([[removed]],h).length,0);
  }
  assert.equal(action(response,'5s5c','F').prob,1);
  assert.equal(pct(equity[1]),23.69);
  assert.equal(pct(direct('6s5s').share[0]),49);
  assert.deepEqual(reply,share.map(pct));
  assert.deepEqual(reply,[53.2,46.67,.12]);
  assert.deepEqual(call,hands.map(c=>pct(action(response,c,'C').prob)));
  const [f,c,r]=share;
  const toy=f*5.7+c*(19.9*equity[1]-7.1)-r*7.1;
  assert.deepEqual(realized,[round(toy,3),...['X','R7.1'].map(code=>round(action(checked9,h,code).ev,3))]);
});
