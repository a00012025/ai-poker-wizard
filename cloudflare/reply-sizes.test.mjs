import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import charts from './study/equity.json' with {type:'json'};
import priced from './study/priced-replies.json' with {type:'json'};
import replies from './study/reply-equity.json' with {type:'json'};
import {handClass} from './study/hand-classes.js';
import {listedSuitDecision,suitDecision,suitDecisions} from './study/suit-decisions.js';
import {suitPanel} from './study/suit-action.js';
import {replyEquity} from './study/reply-equity.js';
import {replyFlow,replyViewHTML} from './study/reply-flow.js';
import {priorPrice,replySizes} from './study/reply-sizes.js';
import {equityPath,equityTrail,lessonEquity,sceneChoices,sameRoute} from './study/equity-lines.js';
import {studyText} from './study/documents.js';
const from='c30-BTN-7d6c5c-X',small=from+'B',big=from+'-vs-R3p15';
const route=[from,'Q8s','73','bins',0,'Qc8c'],base='equity/'+route.join('/');

test('an exact child or action code selects the bettor’s own price, including when the cards are reversed',()=>{
  const old=replyFlow(from,'BTN','Qc8c');
  assert.equal(old.id,small);
  assert.equal(old.rate,.281);
  const selected=replyFlow(from,'BTN','Qc8c',big);
  assert.equal(selected.id,big);
  assert.equal(selected.rate,.683);
  assert.deepEqual(selected.call,replyEquity(big,'Qc8c').call);
  assert.deepEqual([old.call.equity,selected.call.equity],[.64973,.63658]);
  assert.deepEqual([old,selected].map(r=>[r.fold.share,r.call.share,r.raise.share,r.raise.equity]
    .map(x=>+x.toFixed(5))),[[.30353,.56492,.13154,.5804],[.42702,.45473,.11825,.56892]]);
  assert.deepEqual(replyFlow(from,'BTN','8cQc','R3.15'),selected);
  assert.deepEqual(replyFlow(big,'BTN','Qc8c'),selected);
  for(const invalid of ['R3.1','R3.150','xr-call','c30-LJ-7d6c5c-XB','unknown']){
    assert.equal(replyFlow(from,'BTN','Qc8c',invalid),null,invalid);
  }
  assert.equal(replyFlow(small,'BTN','Qc8c',big),null);
  assert.equal(replyFlow(small,'BB','Ac9c',small),null);
});

test('a BB lead shows the actual all-in amount, with no raise left after switching away from a small bet',()=>{
  const root='c20-BTN-7d6c5c',jam=root+'-vs-RAI';
  const bet=replyFlow(root,'BB','Kd9h','R1.8');
  assert.equal(bet.rate,.641);
  assert.equal(bet.call.equity,.42273);
  assert.ok(bet.raise.mass>0);
  const menu=replySizes(root,'BB','Kd9h','RAI');
  assert.equal(menu.current.id,jam);
  assert.equal(menu.current.rate,.265);
  const html=replyViewHTML(menu,'raise');
  assert.match(html,/全下 18bb/);
  assert.doesNotMatch(html,/data-response-pick="raise"/);
  assert.match(html,/data-response-pick="call"[^>]+aria-pressed="true"/);
  const path=equityPath(root,'K9o','80','curve',1,'Kd9h','RAI');
  assert.ok(path.endsWith('/'+jam));
  const text=studyText('/study/'+path);
  assert.match(text,/BB 全下 18bb/);
  assert.match(text,/29\.672%/);
  assert.doesNotMatch(text,/42\.273%/);
});

test('an unpriced link chooses a reachable size, but requesting the old size never shows the new reply',()=>{
  const options=replySizes(from,'BTN','9s9d');
  assert.equal(options.current.id,big);
  assert.equal(options.current.rate,.917);
  assert.equal(replyFlow(from,'BTN','9s9d').call.equity,.68753);
  assert.equal(replyFlow(from,'BTN','9s9d',small),null);
  const unavailable=replySizes(from,'BTN','9s9d',small);
  assert.equal(unavailable.current.reason,'zero');
  assert.doesNotMatch(replyViewHTML(unavailable),/reply-fan/);
});

test('each priced response binds the lesson, actor, action and URL to its own exact child',()=>{
  for(const [id,n] of Object.entries(priced)){
    const p=nodes[n.parent],hero=p.actor;
    const row=charts[id].players[hero].rows[0];
    const combo=row[0],focus=handClass(combo);
    const move=n.line[n.board.length===6?1:2].split('-').at(-1);
    const i=p.actions.findIndex(x=>x.code===move);
    const source=suitDecision(n.parent,combo);
    const l={spectrum:n.parent,nodeIds:[n.parent,id],focus,replyStudy:{id,combo}};
    const args=lessonEquity(l);
    assert.equal(args.at(-1),id,id);
    assert.ok(equityPath(...args)?.endsWith('/'+combo+'/'+id),id);
    const choice=replySizes(n.parent,hero,combo,move).current;
    assert.equal(choice.id,id,id);
    assert.equal(choice.range,p.actions[i].freq,id);
    assert.equal(choice.rate,source.freq[i],id);
    assert.equal(choice.ev,source.ev[i],id);
    const reply=replyFlow(n.parent,hero,combo,id);
    assert.equal(reply.actor,n.actor,id);
    assert.equal(reply.hero,hero,id);
    assert.equal(reply.combo,combo,id);
    assert.deepEqual(reply.actions.map(a=>a.code),n.actions.map(a=>a.code),id);
    assert.ok(Math.abs(reply.fold.share+reply.call.share+reply.raise.share-1)<1e-9,id);
  }
});

test('two thin turn wagers retain each verified bettor decision, outside the published class grid',()=>{
  for(const [id,count,cards,rate,ev] of [
    ['xr-Kd-vs-R4',17,'Td9c',.337,1.27584],
    ['srp80-utg-bb-Ks7d2h-X-X-Ac-X-vs-R12p2',114,'6c5c',.136,2.66464]
  ]){
    const n=nodes[id],parent=n.parent,p=nodes[parent];
    const shown=new Set(suitDecisions(parent).map(r=>r.combo));
    const extra=charts[id].players[p.actor].rows.filter(([c])=>!shown.has(c));
    assert.equal(extra.length,count);
    for(const [combo,,weight] of extra){
      const source=suitDecision(parent,combo);
      assert.ok(source?.reach>0&&source.reach<.005,combo);
      assert.equal(listedSuitDecision(parent,combo),null);
      assert.equal(suitDecision(parent,combo.slice(2)+combo.slice(0,2)),source);
      const price=replySizes(parent,p.actor,combo,id).current;
      assert.equal(price.reason,'',combo);
      assert.equal(+(weight/100/source.reach).toFixed(5),price.rate,combo);
      const flow=replyFlow(parent,p.actor,combo,id);
      assert.deepEqual([flow.hero,flow.actor,flow.combo],[p.actor,n.actor,combo]);
    }
    const menu=replySizes(parent,p.actor,cards,id);
    assert.deepEqual([menu.current.rate,menu.current.ev],[rate,ev]);
    const path=equityPath(parent,handClass(cards),80,'curve',p.actor==='BB'?1:0,cards,id);
    const doc=studyText('/study/'+path);
    assert.ok(doc.includes(ev+'bb'),id);
    assert.ok(!doc.includes('沒有收錄行動資料'),id);
    assert.equal(doc.match(/補列原解/g)?.length,1,id);
    assert.ok(doc.includes(cards==='Td9c'?'0.038%':'0.0087%'),id);
    for(const text of [doc,replyViewHTML(menu),suitPanel(parent,handClass(cards),p.actor,cards)]){
      assert.ok(text.includes('0.005 組'),id);
      assert.ok(text.includes(p.actor+' '),id);
    }
  }
  // 9c8c has positive reach and a microscopic predicted bet, but is absent
  // in the actual returned 4bb branch. It must not be added by interpolation.
  assert.equal(suitDecision('xr-Kd','9c8c'),null);
  assert.equal(replyFlow('xr-Kd','BB','9c8c','R4'),null);
});

test('a menu works with the published combo index before adjacent row tables have been expanded',t=>{
  // Mirror a sliced page with its response catalogue and the selected
  // parent loaded. Do not decode every sibling's full range to list prices.
  const player=charts[big].players.BTN,rows=player.rows;
  t.after(()=>{player.rows=rows;});
  player.rows=undefined;
  const menu=replySizes(from,'BTN','Qc8c',small);
  assert.equal(menu.options.find(o=>o.id===big).reason,'');
  assert.equal(replySizes(from,'BTN','9c8c',big).current.reason,'thin');
  // Adjacent two-card holdings in the packed index cannot make a new hand.
  const index=replies[big].combos;
  assert.equal(index.indexOf('JcTc')%4,2);
  assert.equal(replySizes(from,'BTN','JcTc',big).current.reason,'thin');
});

test('a fixed price has no response for zero frequency or a missing low-weight combo',()=>{
  for(const [cards,rate] of [['Qd8d',0],['9c8c',.003]]){
    const row=suitDecision(from,cards);
    assert.equal(row.freq[3],rate);
    assert.ok(replyEquity(small,cards));
    assert.equal(replyEquity(big,cards),null);
    assert.equal(replyFlow(from,'BTN',cards,big),null);
  }
});

test('two hands shown at the 0.5% cutoff need not both have replies',()=>{
  const root='c20-BTN-Jh8h8d-X',target=root+'-vs-R1p8';
  const one=replySizes(root,'BTN','AsKs',target);
  const two=replySizes(root,'BTN','Ts9d',target);
  assert.equal(one.current.rate,.005);
  assert.equal(two.current.rate,.005);
  assert.equal(replyFlow(root,'BTN','AsKs',target),null);
  assert.equal(replyFlow(root,'BTN','Ts9d',target).id,target);
  const md=studyText('/study/'+equityPath(root,'AKs','80','curve',0,'AsKs',target));
  for(const text of [replyViewHTML(one),md]){
    assert.match(text,/0\.5%/);
    assert.match(text,/四捨五入|取整|顯示精度/);
    assert.doesNotMatch(text,/reply-fan|有效組合 \| 動作占比/);
  }
});

test('the menu uses original frequencies, keeps the selected response when possible and distinguishes missing samples',()=>{
  const menu=replySizes(from,'BTN','Qc8c',big);
  const both=menu.options.filter(row=>[small,big].includes(row.id));
  assert.deepEqual(both.map(({id,range,rate})=>[id,range,rate]),[[small,.188584,.281],[big,.23998,.683]]);
  assert.equal(menu.current.ev,6.87824);
  assert.equal(priorPrice(from,'xr-call'),small);
  assert.equal(priorPrice(from,big),big);
  assert.equal(priorPrice(from,'c30-LJ-7d6c5c-XB'),undefined);
  assert.match(replyViewHTML(menu,'fold'),/data-response-pick="fold"[^>]*aria-pressed="true"/);
  for(const [combo,reason] of [['Qd8d','zero'],['9c8c','thin']]){
    const options=replySizes(from,'BTN',combo,big);
    assert.equal(options.current.reason,reason);
    assert.equal(options.original.id,small);
    const markup=replyViewHTML(options);
    assert.ok(markup.includes('data-reply-price="'+big+'" aria-pressed="true" disabled'));
    assert.match(markup,/disabled aria-description="[^"]+"/);
    assert.doesNotMatch(markup,/reply-fan/);
  }
});

test('a shareable price validates the parent, seat and physical cards, then follows the selected street',()=>{
  assert.equal(equityPath(...route),base);
  assert.equal(equityPath(...route,big),base+'/'+big);
  assert.equal(equityPath(...route,'R3.15'),base+'/'+big);
  for(const args of [[...route,'R3.14'],[...route,'xr-call'],[small,...route.slice(1),big],
    [...route.slice(0,4),1,'Qc8c',big],[...route.slice(0,5),'',big]]){
    assert.equal(equityPath(...args),null);
    assert.equal(studyText('/study/equity/'+args.join('/')),null);
  }
  const trail=equityTrail(from,'Q8s',0,'Qc8c',big);
  assert.equal(trail.steps.find(s=>nodes[s.id].parent===from).id,big);
  assert.ok(trail.branches.some(s=>s.id===small));
  const lesson={spectrum:from,focus:'Q8s',nodeIds:[from,big],sections:[{followCombo:'Qc8c'}],
    replyStudy:{id:big,combo:'Qc8c'}};
  assert.equal(equityPath(...lessonEquity(lesson)),['equity',from,'Q8s',80,'curve',0,'Qc8c',big].join('/'));
});

test('an unplayed shove stays an alternative until the exact wager is requested',()=>{
  const url='/study/equity/xr-2h/98o/80/curve/1/9d8c';
  const step=md=>md.split('\n').find(line=>line.startsWith('| [BB '));
  assert.equal(replySizes('xr-2h','BB','9d8c').current.rate,0);
  assert.match(step(studyText(url)),/\/xr-2h-X\//);
  assert.match(step(studyText(url+'/xr-2h-vs-RAI')),/\/xr-2h-vs-RAI\//);
});

test('changing boards retains an available price, and calls to different bets are distinct turn routes',()=>{
  const other='c30-BTN-Ah6d4h-X-vs-R3p15';
  assert.equal(sceneChoices(big).cards.find(b=>b.board==='Ah6d4h').id,other);
  // The 20bb solve offers 3bb, but the chosen 3.15bb does not exist.
  assert.equal(sceneChoices(big).matches.find(b=>b.id.startsWith('c20-BTN')).id,'c20-BTN-7d6c5c-X');
  const turn='c30-BTN-Ad6s2h9c-X',peer='c30-BTN-7d6c5c9c-X';
  assert.equal(sceneChoices(turn).cards.find(c=>c.board==='7d6c5c9c').id,peer);
  assert.equal(sameRoute(charts[turn],charts['c30-BB3-7d6c5c9c-X']),false);
  assert.equal(sameRoute(charts[turn],charts[peer]),true);
  const {lanes}=sceneChoices(peer);
  assert.ok([peer,'xx-9c-X','xr-9c-X'].every(id=>lanes.some(row=>row.id===id)));
  for(const [id,node] of Object.entries(charts)){
    if(node.board.length!==8)continue;
    const rows=sceneChoices(id).lanes;
    assert.equal(new Set(rows.map(r=>r.label)).size,rows.length,id);
  }
});

test('the copied chart gives the original frequency at each price, links in both directions, and only one reply',()=>{
  const alternate=studyText('/study/'+base+'/'+big);
  assert.ok(alternate?.includes('BTN 下注 3.15bb'));
  assert.equal(studyText('/study/'+base+'/R3.15'),alternate);
  assert.match(alternate,/28\.1%/);
  assert.match(alternate,/68\.3%/);
  assert.ok(alternate.includes('/'+base+'/'+small+'.md)'));
  assert.equal((alternate.match(/有效組合 \| 動作占比/g)||[]).length,1);
  const back=studyText('/study/equity/'+big+'/Q8s/73/bins/0/Qc8c');
  assert.ok(back.includes('/'+base+'/'+big+'.md)'));
  const original=studyText('/study/'+base);
  assert.ok(original.includes('/'+base+'/'+big+'.md)'));
  assert.match(original,/## BTN 下注 1\.9bb/);
  const overview=studyText('/study/equity/'+from+'/Q8s/73');
  assert.match(overview,/3\.15bb.*23\.998%/);
  assert.doesNotMatch(overview,/有效組合 \| 動作占比/);
  for(const [hand,cards,detail] of [['Q8s','Qd8d',/0%/],['98s','9c8c',/0\.5%/]]){
    const blocked=studyText('/study/equity/'+[from,hand,73,'bins',0,cards,big].join('/'));
    assert.ok(blocked?.includes('3.15bb'));
    assert.match(blocked,detail);
    assert.doesNotMatch(blocked,/有效組合 \| 動作占比|NaN|undefined/);
  }
});
