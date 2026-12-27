import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {sceneAt} from './study/table.js';
import {articleText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {equityPath} from './study/equity-lines.js';
import {showdownRates,riverOutcomes} from './study/runout.js';
import {replyEquity} from './study/reply-equity.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};

const [mono,pair,kings,nine]=['c30-SB-Ks7s2s-X','c30-SB-QhQd6h-X','hj3-KhKdKc-X','f80-co-btn-9h7h3d-X'];
const lines=(id,...sizes)=>sizes.map(s=>id+'-vs-R'+String(s).replace('.','p'));
const [m,q,k,n]=[lines(mono,1,2),lines(pair,2,4),lines(kings,1.5,3.8),lines(nine,11.1,22.25)];
const red='Ad6c',spade='As6c',queen='AdQc',king='Kd6c',forty='4h4d',aj='AsJc',ten='TsTd',ace='AsKc';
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
function entry(slug){
  const e=articleById.get('after-check-'+slug);
  assert.ok(e,slug);
  return e;
}
function trace(slug,ids,first,h,expected){
  const e=entry(slug),l=e.lesson,{controls:c}=lessonStudy(l);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[first,h,h]);
  assert.ok(equityPath(...c.spectrum));
  const scene=sceneAt(readerData(l).rows[0]),child=nodes[first],parent=nodes[child.parent];
  assert.deepEqual([scene.actor,scene.board,scene.pot,child.line[1]],[expected[0],child.board,...expected.slice(1)]);
  const doc=articleText(e),html=readingPage(l,e).replace(/<[^>]*>/g,'');
  for(const word of [boardText(child.board),boardText(h),child.depth+'bb',parent.pot+'bb',(child.pot-parent.pot).toFixed(2).replace(/\.?0+$/,'')+'bb']){
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&html.includes(word),slug+' '+word);
  }
  for(const id of [...ids,child.parent,parent.parent])assert.ok(c.nodeIds.includes(id)&&doc.includes('/spot/'+id+'/'),slug+' '+id);
  for(const s of l.sections){
    assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
    assert.ok(s.chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
    if(Array.isArray(s.chart.colors))assert.equal(s.chart.colors.length,s.chart.rows.length);
  }
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}
function game(slug,i,board,seats,hands,results){
  const {riverStudy:r}=entry(slug).lesson.sections[i];
  assert.deepEqual([r.board,r.seats,r.hands],[board,seats,hands]);
  const matches=hands[0].flatMap(h=>hands[1].map(v=>riverOutcomes(board,h,v)));
  assert.deepEqual(matches.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),results);
  return results.map(([w,t])=>pct((w+t/2)/44));
}
for(const [id,key,price,h,code] of [
  ['bb-flop-flush',m[0],'1bb',red,'C'],['bb-flop-sevens',q[1],'4bb',king,'C'],
  ['hj-kings',k[0],'1.5bb',forty,'C'],['flop-four-low',n[1],'22.25bb',ace,'F']
]){
  test(id+' uses the exact answer to '+price+' after checking',()=>{
    const text=articleById.get(id).lesson.sections.flatMap(s=>s.paragraphs).join(' ');
    assert.ok(text.includes(price)&&text.includes(boardText(h))&&text.includes(action(key,h,code)+'%'));
    assert.doesNotMatch(text,/還不能推到 22\.25bb|假設 BTN 把注碼加大到半池|若只打 1bb，對手要防的範圍也會變|得把那個價格的跟注和加注也算進來/);
  });
}

test('K72 monotone separates AQ from A6, including the only straight flush against As',()=>{
  const slug='six-clubs',rows=trace(slug,m,m[0],red,['SB',9,'X-R1']);
  assert.deepEqual(rows[0],m.flatMap(id=>[red,queen,spade].map(h=>action(id,h,'C'))));
  assert.deepEqual(rows[0],[75.2,100,87.1,13.6,99.2,98.6]);
  assert.deepEqual(rows[1],m.flatMap(id=>[red,queen,spade].map(h=>pct(eq(id,h)))));
  assert.deepEqual(rows[1],[34.11,40.71,60.7,35.92,40.36,61.9]);
  assert.deepEqual(rows[2],m.flatMap(id=>[red,spade].map(h=>round(total(other(id,h).filter(([c])=>c[1]+c[3]==='ss')),3))));
  assert.deepEqual(rows[2],[10.475,8.549,15.744,13.157]);
  assert.deepEqual(rows[3],game(slug,3,'Ks7s2s3s',['SB','BB'],[[red,spade],['5c4c','5s4s']],[[27,9],[0,0],[44,0],[43,0]]));
  assert.deepEqual(rows[4],m.flatMap(id=>[red,queen].map(h=>gain(id,h,'C'))));
  assert.deepEqual(rows[5],m.flatMap(id=>['fold','call','raise'].map(a=>pct(replyEquity(id,'5c4c')[a].share))));
  assert.deepEqual(rows[5],[12.8,76.08,11.12,22.96,71.19,5.85]);
  assert.deepEqual(rows[6],m.flatMap(id=>['5c4c','5s4s'].map(h=>gain(mono,h,nodes[id].line[1].slice(2),'X'))));
});

test('QQ6 separates a rare half-pot bet, a marginal raise and a real kicker contest',()=>{
  const slug='six-kicker',rows=trace(slug,q,q[1],red,['SB',12,'X-R4']),six=[red,king];
  assert.deepEqual(rows[0],q.flatMap(id=>six.map(h=>action(id,h,'C'))));
  assert.deepEqual(rows[0],[6.7,82.7,0,98]);
  assert.deepEqual(rows[1],q.flatMap(id=>six.map(h=>round(total(other(id,h)),3))));
  assert.deepEqual(rows[1],[203.07,202.689,2.993,2.978]);
  assert.deepEqual(rows[2],q.flatMap(id=>six.map(h=>round(total(other(id,h).filter(([c])=>c[0]+c[2]==='A6')),3))));
  assert.deepEqual(rows[2],[3.675,4.87,0.132,0.17]);
  assert.deepEqual(rows[3],game(slug,3,'QhQd6h2s',['SB','BB'],[six,['7d7c','As6s']],[[5,0],[0,44],[5,0],[3,3]]));
  assert.deepEqual(rows[4],q.flatMap((id,i)=>six.map(h=>gain(id,h,['R5.95','R9.3'][i],'C'))));
  assert.deepEqual(rows[5],q.flatMap(id=>['fold','call','raise'].map(a=>pct(replyEquity(id,'7d7c')[a].share))));
  assert.deepEqual(rows[6],q.flatMap(id=>['call','raise'].map(a=>pct(replyEquity(id,'7d7c')[a].equity))));
  assert.deepEqual(rows[6],[62.72,52.36,58.54,49.89]);
  assert.deepEqual(['As6s','7d7c'].map(h=>action(pair,h,'R4')),[1.6,0.5]);
});

test('KKK explains losing a full house on A and the two ways to beat the fourth king',()=>{
  const slug='kings-full',rows=trace(slug,k,k[0],forty,['HJ',16.6,'X-R1.5']),hh=[forty,aj];
  assert.deepEqual(rows[0],k.flatMap(id=>['F','C'].map(code=>action(id,forty,code))));
  assert.deepEqual(rows[1],k.flatMap(id=>hh.map(h=>pct(eq(id,h)))));
  assert.deepEqual(rows[1],[38.14,47.45,38.16,46.22]);
  assert.deepEqual(rows[2],k.flatMap(id=>hh.map(h=>round(total(other(id,h).filter(([c])=>['AA','JJ'].includes(c[0]+c[2]))),3))));
  assert.deepEqual(rows[2],[1.903,1.056,3.574,1.685]);
  assert.deepEqual(rows[3],game(slug,3,'KhKdKcAd',['HJ','BTN'],[hh,['JhJd','AhQh']],[[0,4],[0,1],[43,1],[0,44]]));
  const section=entry(slug).lesson.sections[3];
  const chops=riverOutcomes(section.riverStudy.board,aj,'AhQh');
  const ranks=r=>r.hero.best.replace(/[cdhs]/g,'');
  const changes=chops.filter(r=>ranks(r)!=='KKKAA');
  assert.deepEqual(changes.map(r=>[r.card,ranks(r)]).sort(),[['Ac','AAAKK'],['Ks','KKKKA']]);
  for(const r of changes)assert.ok(section.paragraphs.at(-1).includes(boardText(r.card)),r.card);
  assert.deepEqual(rows[4],k.flatMap((id,i)=>hh.map(h=>gain(id,h,['R7.45','R11.3'][i],'C'))));
  assert.deepEqual(rows[5],k.flatMap(id=>['fold','call','raise'].map(a=>pct(replyEquity(id,'Ks7s')[a].share))));
  assert.deepEqual(rows[6],game(slug,6,'KhKdKcQh',['HJ','BTN'],[['AsAh','AhTh','AhJh'],['Ks7s']],[[0,0],[1,0],[1,0]]));
  for(const h of ['AsAh','AhTh','AhJh']){
    assert.equal(Math.round(990*showdownRates('KhKdKc',h,['Ks7s'])[0]),1);
    assert.ok(k.every(id=>action(id,h,'C')>0));
  }
});

const percentStored=x=>Math.round(+(1e4*x).toFixed(4))/100;
const river=n[1]+'-vs-RAI',draws=[ace,'AsKh','AhKs','AhKh'],jacks=['AsJd','AhJd','AdJd'];
const flushes=(id,h)=>total(other(id,h).filter(([c])=>c[1]+c[3]==='hh'));
test('973 distinguishes the table fold rate from folds after removing TT or AK',()=>{
  const {sections}=entry('two-overs').lesson;
  for(const [section,h,ids] of [[1,ten,n],[4,ace,[river]]]){
    const {paragraphs,chart}=sections[section];
    const text=paragraphs.join(' ');
    for(const id of ids){
      const aggregate=pct(nodes[id].actions.find(a=>a.code==='F').freq);
      const blocked=pct(replyEquity(id,h).fold.share);
      assert.notEqual(aggregate,blocked);
      assert.ok(text.includes(aggregate+'%'),id+' without a fixed holding');
      assert.ok(text.includes(blocked+'%')&&chart.rows.some(([,v])=>v===blocked),id+' facing '+h);
    }
  }
});

test('973 quarter and half-pot bets give AK different incentives to check-shove',()=>{
  const slug='two-overs',rows=trace(slug,[...n,river],n[1],ace,['CO',66.75,'X-R22.25']);
  assert.deepEqual(rows[0],n.flatMap(id=>['F','C','RAI'].map(code=>action(id,ace,code))));
  assert.deepEqual(rows[1],n.flatMap(id=>['fold','call','raise'].map(a=>pct(replyEquity(id,ten)[a].share))));
  assert.deepEqual(rows[2],draws.map(h=>round(flushes(n[1],h),3)));
  assert.deepEqual(rows[2],[0.278,0.087,0.191,0]);
  assert.deepEqual(rows[3],game(slug,3,'9h7h3d2h',['CO','BTN'],[draws,[ten]],[[6,0],[14,0],[14,0],[44,0]]));
  assert.deepEqual(rows[4],draws.map(h=>pct(replyEquity(river,h).fold.share)));
  assert.deepEqual(rows[5],draws.map(h=>percentStored(replyEquity(river,h).call.equity)));
  assert.deepEqual(rows[6],draws.flatMap(h=>['C','RAI'].map(code=>gain(n[1],h,code))));
  const exact=pct(showdownRates(nodes[nine].board,'AhKh',[ten])[0]);
  assert.equal(exact,54.14);
  assert.ok(articleText(entry(slug)).includes(exact+'%'));
  for(const h of draws){
    const {fold,call}=replyEquity(river,h);
    assert.ok(Math.abs(fold.share*66.75+call.share*(162.5*call.equity-59)-gain(n[1],h,'RAI'))<0.001);
  }
});

test('973 after a half-pot bet, BTN owes only the difference and can win even with a single heart',()=>{
  const slug='last-bet',rows=trace(slug,[...n,nine],river,ten,['BTN',125.75,'X-R22.25-RAI']);
  const all=[ten,...jacks];
  assert.deepEqual(rows[0],n.flatMap(id=>['call','raise'].map(a=>percentStored(replyEquity(id,ten)[a].equity))));
  assert.deepEqual(rows[1],['AK','JJ+'].map(key=>round(total(other(river,ten).filter(([c])=>key==='AK'?c[0]+c[2]==='AK':['JJ','QQ','KK','AA'].includes(c[0]+c[2]))),3)));
  assert.deepEqual(rows[2],all.map(h=>pct(eq(river,h))));
  assert.deepEqual(rows[2],[45.33,20.57,22.77,25.69]);
  assert.deepEqual(rows[3],jacks.map(h=>round(flushes(river,h),5)));
  assert.deepEqual(rows[4],game(slug,4,'9h7h3d2h',['BTN','CO'],[jacks,['AcKc','KsKc']],[[3,0],[3,0],[11,0],[12,0],[3,0],[3,0]]));
  assert.deepEqual(rows[5],game(slug,5,'9h7h3d2d',['BTN','CO'],[jacks,['AcKc','KsKc']],[[3,0],[3,0],[3,0],[3,0],[12,0],[12,0]]));
  assert.deepEqual(rows[6],all.map(h=>action(river,h,'C')));
  assert.deepEqual(rows[6],[100,0,43,100]);
  // The suit decision stores EV to 1e-5 bb, independently of the runout table.
  for(const [i,h] of all.entries())assert.ok(Math.abs(rows[7][i]-(eq(river,h)*162.5-36.75))<0.00015);
  assert.deepEqual(rows[7],all.map(h=>gain(river,h,'C')));
});
