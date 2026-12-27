import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {sceneAt} from './study/table.js';
import {articleText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {equityPath} from './study/equity-lines.js';
import {riverOutcomes} from './study/runout.js';
import {replyEquity} from './study/reply-equity.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {answers} from './study/content/turn/turn-responses.js';

const roots=['lj','hj'].map(s=>'srp35-'+s+'-bb-9h7h3d-X');
const line=tail=>roots.map(id=>id+'-vs-'+tail);
const small=line('R1p95-vs-R5p2'),mid=line('R3p25-vs-R7p35');
const parent=id=>nodes[id].parent;
const across=(ids,hs,read)=>ids.flatMap(id=>hs.map(h=>read(id,h)));
const round=(v,d=2)=>+v.toFixed(d),pct=x=>round(100*x);
function read(id,h,act,ev=false){
  const {actions,rows}=suits[id],i=actions.indexOf(act);
  const r=JSON.parse(rows).find(([c])=>c===h);
  assert.ok(i>=0&&r,id+' '+h+' '+act);
  return r[3+i+(ev?actions.length:0)]/1e5;
}
const action=(id,h,code)=>pct(read(id,h,code));
const gain=(id,h,code,base='F')=>round(read(id,h,code,true)-read(id,h,base,true),4);
const cards=(id,seat,h)=>JSON.parse(deals[id].players[seat].rows)
  .filter(([c])=>!h||(!c.includes(h.slice(0,2))&&!c.includes(h.slice(2))));
const other=(id,h)=>cards(id,nodes[nodes[id].parent].actor,h);
const total=rows=>rows.reduce((s,[,w])=>s+w,0);
const eq=(id,h)=>cards(id,nodes[id].actor).find(([c])=>c===h)[2];

const result=(ids,hs,code)=>across(ids,hs,(id,h)=>action(id,h,code));

const extra=(ids,hs,code,base)=>across(ids,hs,(id,h)=>gain(id,h,code,base));
const rawEq=(ids,hs)=>across(ids,hs,(id,h)=>pct(eq(id,h)));
const blocked=(ids,hs,keep)=>across(ids,hs,(id,h)=>round(total(other(id,h).filter(([c])=>keep(c))),3));
const hearts=c=>c[1]==='h'&&c[3]==='h';
const QJ=['QsJc','QhJc'],top=['As7s','Qs9s','As9s'],two=['7s3s','9s3s'];
const sets=['3s3c','7s7d','9s9c'],kings=['KdKc','KhKd'];
function entry(slug){
  const e=articleById.get('nines-small-'+slug);
  assert.ok(e,slug);
  return e;
}
function trace(slug,id,h){
  const e=entry(slug),l=e.lesson,{controls:c}=lessonStudy(l);
  assert.equal(e.chapter,articleById.get('middle-nines-heart').chapter);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[id,h,h]);
  assert.ok(equityPath(...c.spectrum));
  const scene=sceneAt(readerData(l).rows[0]),low=small.includes(id);
  const [bet,to]=low?[1.95,5.2]:[3.25,7.35];
  assert.deepEqual([scene.actor,scene.board,scene.pot,nodes[id].line[1]],
    [nodes[id].actor,'9h7h3d',low?13.05:16.5,'X-R'+bet+'-R'+to]);
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.behind),low?[30.85,27.6]:[29.55,25.45]);
  for(const line of [l.title,l.question,l.transfer,...l.sections.flatMap(s=>s.paragraphs)])assert.doesNotMatch(line,/付 \d+(?:\.\d+)?bb/);
  const doc=articleText(e),html=readingPage(l,e).replace(/<[^>]*>/g,'');
  for(const word of [boardText('9h7h3d'),boardText(h),'35bb','2.2bb','5.9bb',bet+'bb',to+'bb']){
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&html.includes(word),slug+' '+word);
  }
  const pair=low?small:mid;
  for(const ref of [...pair,...pair.map(parent),...roots])assert.ok(c.nodeIds.includes(ref)&&doc.includes('/spot/'+ref+'/'),slug+' '+ref);
  for(const s of l.sections){
    assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
    assert.ok(s.chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
    if(Array.isArray(s.chart.colors))assert.equal(s.chart.colors.length,s.chart.rows.length);
  }
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}
function game(slug,i,id,turn,hands,results){
  const {riverStudy:r}=entry(slug).lesson.sections[i];
  const board=nodes[id].board+turn;
  assert.deepEqual([r.board,r.seats,r.hands],[board,[nodes[id].actor,'BB'],hands]);
  for(const h of hands[1])assert.ok(action(parent(id),h,small.includes(id)?'R5.2':'R7.35')>0);
  const matches=hands[0].flatMap(h=>hands[1].map(v=>riverOutcomes(board,h,v)));
  assert.deepEqual(matches.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),results);
  return results.map(([w,t])=>pct((w+t/2)/44));
}
function reply(id,h,keep,pick){
  return round(answers(id,h).filter(r=>keep(r.combo)).reduce((s,r)=>
    s+r.reach*(pick?pick(r.freq):1),0),3);
}

test('QJ needs to realise its equity after a 7.35bb check-raise. A heart can save eight rivers against two pair',()=>{
  const slug='one-heart',rows=trace(slug,mid[0],QJ[0]);
  assert.deepEqual(rows[0],result(mid,QJ,'C'));
  assert.deepEqual(rows[0],[0,99.9,0,100]);
  assert.deepEqual(rows[1],rawEq(mid,QJ));
  assert.deepEqual(rows[2],blocked(mid,QJ,hearts));
  assert.deepEqual(rows[3],game(slug,3,mid[0],'2h',[QJ,['6s6d','7s3s']],[[6,0],[0,0],[14,0],[8,0]]));
  assert.deepEqual(rows[4],extra(mid,QJ,'C','F'));
  assert.deepEqual(rows[5],mid.flatMap(id=>[()=>true,c=>'AKQJT'.includes(c[0])&&'AKQJT'.includes(c[2])&&c[0]!==c[2],c=>c[0]+c[2]==='QJ']
    .map(keep=>reply(id,'6s6d',keep,f=>f[0]))));
  assert.deepEqual(rows[6],extra(small,QJ,'C','F'));
});

test('73 leaves in the top pairs. Neither seat meaningfully folds a second pair, even if BB were holding 93',()=>{
  const rows=trace('seven',mid[1],'Qs9s');
  assert.deepEqual(rows[0],result(mid,top,'C'));
  assert.deepEqual(rows[1],result(mid.map(parent),two,'R7.35'));
  const pair=rank=>c=>c.includes(rank)&&!c.includes(rank==='9'?'7':'9')&&!c.includes('3')&&c[0]!==c[2];
  for(const [i,rank] of ['7','9'].entries()){
    const mass=(pick)=>across(mid,two,(id,h)=>reply(id,h,pair(rank),pick));
    assert.deepEqual(rows[i+2],mass(i?f=>f.slice(2).reduce((s,x)=>s+x):f=>f[1]));
    if(!i)assert.deepEqual(rows[2],mass());
  }
  assert.deepEqual(rows[4],extra(mid,['Qs9s','As9s'],'RAI','C'));
  assert.deepEqual(rows[5],mid.flatMap(id=>['call','raise'].map(k=>pct(replyEquity(id,'7s3s')[k].equity))));
  assert.deepEqual(rows[6],game('seven',6,mid[1],'Ac',[top,['7c3c']],[[42,0],[8,0],[40,0]]));
});

test('the short 5.2bb raise leaves enough room for a third bet, but LJ rarely arrives with bottom set',()=>{
  const rows=trace('return',small[0],sets[0]);
  const {lesson:l}=entry('return');
  const pre=roots.map(id=>parent(parent(parent(id))));
  assert.deepEqual(pre,['c35-LJ','c35-HJ']);
  for(const id of pre)assert.ok(l.nodeIds.includes(id));
  const open=pre.map(id=>nodes[id].hands['33'].freq[nodes[id].actions.findIndex(a=>a.code==='R2.2')]);
  const reach=roots.map(id=>cards(id,nodes[id].actor).find(([c])=>c==='3s3c')[1]);
  assert.deepEqual(open,[.075,1]);
  assert.deepEqual(reach.map(v=>round(v,3)),[.076,1]);
  const caveat=l.sections[1].paragraphs.join('');
  assert.ok(caveat.includes(pct(open[0])+'%')&&caveat.includes(round(reach[0],3)+' 組'));
  assert.equal(round(reach[0]*read(roots[0],sets[0],'R1.95'),6),.026676);
  assert.deepEqual(rows[0],roots.flatMap(id=>['R1.95','R3.25'].map(k=>pct(nodes[id].actions.find(a=>a.code===k).freq))));
  assert.deepEqual(rows[1],across(small,sets,(id,h)=>round(cards(id,nodes[id].actor).find(([c])=>c===h)[1],4)));
  assert.deepEqual(rows[2],result(small,sets,'R10.6'));
  assert.deepEqual(rows[3],extra(small,sets,'R10.6','C'));
  assert.deepEqual(rows[4],result(mid,sets,'C'));
  for(const [i,r] of ['9','7'].entries()){
    assert.deepEqual(rows[5+i],blocked(small,sets,c=>c.includes(r)&&!c.includes(r==='9'?'7':'9')&&!c.includes('3')&&c[0]!==c[2]));
  }
  assert.deepEqual(rows[7],blocked(small,sets,hearts));
  const oneSeven=c=>c.includes('7')&&!c.includes('9')&&!c.includes('3')&&c[0]!==c[2];
  for(const id of reraised){
    assert.ok(l.nodeIds.includes(id));
    assert.equal(nodes[id].actor,'BB');
    assert.ok(sets.every(h=>read(parent(id),h,'R10.6')>0));
  }
  const called=across(reraised,sets,(id,h)=>reply(id,h,oneSeven,f=>f[suits[id].actions.indexOf('C')]));
  assert.deepEqual(called,[9.867,3.403,9.867,6.903,2.152,6.903]);
  assert.deepEqual(rows[8],called);
});

test('two ways to move kings all in differ when one king removes heart draws',()=>{
  const rows=trace('kings',small[1],'KhKd');
  assert.deepEqual(rows[0],result(roots,kings,'R1.95'));
  assert.deepEqual(rows[1],result(small,kings,'RAI'));
  assert.deepEqual(rows[2],blocked(small,kings,hearts));
  assert.deepEqual(rows[3],rawEq(small,kings));
  assert.deepEqual(rows[4],extra(small,kings,'R10.6','RAI'));
  assert.deepEqual(rows[5],game('kings',5,small[1],'2h',[kings,['8h6h','7s3s']],[[0,0],[8,0],[5,0],[16,0]]));
  assert.deepEqual(rows[6],result(mid,kings,'RAI'));
});

const jams=mid.map(id=>id+'-vs-RAI'),reraised=small.map(id=>id+'-vs-R10p6');
function lastBet(slug,pair,h){
  const e=entry(slug),l=e.lesson,{controls:c}=lessonStudy(l);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[pair[0],h,h]);
  assert.ok(equityPath(...c.spectrum));
  const scene=sceneAt(readerData(l).rows[0]),allIn=pair===jams;
  assert.deepEqual([scene.actor,scene.board,scene.pot],['BB','9h7h3d',allIn?46.05:21.7]);
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.behind),allIn?[0,25.45]:[22.2,27.6]);
  const doc=articleText(e),html=readingPage(l,e).replace(/<[^>]*>/g,'');
  const prices=allIn?['3.25bb','7.35bb','32.8bb']:['1.95bb','5.2bb','10.6bb'];
  for(const word of [boardText('9h7h3d'),boardText(h),'35bb','2.2bb','5.9bb',...prices]){
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&html.includes(word),slug+' '+word);
  }
  for(const ref of [...pair,...pair.map(parent),...pair.map(id=>parent(parent(id)))])
    assert.ok(c.nodeIds.includes(ref)&&doc.includes('/spot/'+ref+'/'),slug+' '+ref);
  return l.sections.map(s=>{
    assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
    assert.ok(s.chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
    if(Array.isArray(s.chart.colors))assert.equal(s.chart.colors.length,s.chart.rows.length);
    return s.chart.rows.map(([,v])=>v);
  });
}
const queens=['Qd9c','Qc9c'];
test('Q9 without a backdoor flush changes the number of queens left in an all-in, including thin HJ weight',()=>{
  const rows=lastBet('last-queen',jams,queens[0]);
  assert.deepEqual(rows[0],result(mid.map(parent),queens,'R7.35'));
  assert.deepEqual(rows[1],blocked(jams,queens,c=>c[0]+c[2]==='QQ'));
  assert.deepEqual(rows[1],[.661,.499,.445,.353]);
  assert.deepEqual(rows[2],across(mid,['QhQc','QhQd','QsQc','QsQd'],(id,h)=>action(id,h,'RAI')));
  assert.deepEqual(rows[3],blocked(jams,queens,c=>c[0]+c[2]==='Q9'));
  assert.deepEqual(rows[4],rawEq(jams,queens));
  const reported=rows[5].filter((v,i)=>i%2);
  assert.deepEqual(reported,extra([jams[0]],queens,'C','F'));
  assert.deepEqual(reported,[-.4002,.0086]);
  assert.deepEqual(thin[jams[1]].rows.find(([c])=>c==='Qd9c').slice(2),[1,0]);
  assert.deepEqual(rows[6],result(jams,['6s6d','Jd9c','7s3s'],'C'));
  assert.deepEqual(rows[7],extra(jams,['6s6d','Jd9c','7s3s'],'C','F'));
});

test('10.6bb after a small opening bet: J9 pushes more than Q9 but moving all in does not beat calling in both seats',()=>{
  const pair=['Qc9c','Jc9c'],opener=['3s3c','KhKd'];
  const rows=lastBet('second-nine',reraised,pair[0]);
  assert.deepEqual(rows[0],result(small.map(parent),pair,'R5.2'));
  assert.deepEqual(rows[1],result(reraised,pair,'RAI'));
  assert.deepEqual(rows[1],[.2,57.3,0,56.4]);
  assert.deepEqual(rows[2],rawEq(reraised,pair));
  assert.deepEqual(rows[3],extra(reraised,pair,'RAI','C'));
  const oneNine=c=>c.includes('9')&&!c.includes('7')&&!c.includes('3')&&c[0]!==c[2];
  for(const [i,code] of ['C','RAI'].entries())assert.deepEqual(rows[i+4],
    across(reraised,opener,(id,h)=>reply(id,h,oneNine,f=>f[suits[id].actions.indexOf(code)])));
  assert.deepEqual(rows[6],across(reraised,opener,(id,h)=>reply(id,h,hearts,f=>f.at(-1))));
  // The saved precision is 0.001 percentage point. 83.345 must round up.
  const milli=across(reraised,opener,(id,h)=>Math.round(1e5*replyEquity(id,h).actions.at(-1).equity));
  assert.equal(milli[0],83345);
  assert.deepEqual(rows[7],milli.map(m=>Math.round(m/10)/100));
});

test('973 examples that reach each price, and the two illustrative hands that do not',()=>{
  // A BB 93 raise is a card-removal illustration. None of the sets in the
  // second exercise is presented as an opener shove.
  assert.deepEqual(result(mid.map(parent),['7s3s','9s3s','7c3c'],'R7.35'),[100,0,100,100,0,100]);
  assert.deepEqual(result(mid,['3h3c','7d7c','9s9c'],'C'),[100,100,100,100,100,100]);
  assert.deepEqual(result([parent(mid[0])],['QhTh','Qh5h','QhJh'],'R7.35'),[73.4,53.6,23.9]);
  assert.deepEqual(result([parent(small[1])],['Kh5h','KhQh'],'R5.2'),[25.5,0]);
  assert.deepEqual(result([mid[0]],['QsQh','Qd9d'],'RAI'),[24.9,10.7]);
  for(const id of reraised){
    for(const h of ['Kh5h','As9s'])assert.ok(action(id,h,'RAI')>90);
    assert.ok(action(id,'8h6h','C')>70);
  }
});
