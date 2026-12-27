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
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};

const pair=board=>['lj','hj'].map(seat=>'srp35-'+seat+'-bb-'+board);
const sevens=pair('7h5d4c'),fives=pair('5d4c2h'),kings=pair('Kh7d3c');
const [lj,hj]=sevens;
const low=[...sevens,...fives],check=id=>id+'-X';
const two='5s4s',six='6s6c',eight='8s8c',pockets=[six,eight];
const round=(v,d=2)=>+v.toFixed(d),pct=x=>round(100*x);
const read=(id,h,action,ev=false)=>{
  const {actions,rows}=suits[id],i=actions.indexOf(action);
  const row=JSON.parse(rows).find(([c])=>h===c);
  assert.ok(i>=0&&row,id+' '+h+' '+action);
  return row[3+i+(ev?actions.length:0)]/1e5;
};
const cards=(id,seat,h)=>JSON.parse(deals[id].players[seat].rows)
  .filter(([c])=>!h||(!c.includes(h.slice(0,2))&&!c.includes(h.slice(2))));
const total=rows=>rows.reduce((s,[,w])=>s+w,0);
const eq=(id,h)=>cards(id,nodes[id].actor).find(([c])=>c===h)[2];
const example=slug=>{
  const entry=articleById.get('middle-deep-'+slug);
  assert.ok(entry,slug);
  return entry;
};
const values=slug=>example(slug).lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
function trace(slug,id,h,refs){
  const entry=example(slug),l=entry.lesson;
  const {controls:c,report}=lessonStudy(l);
  assert.equal(report,undefined,slug+' is an exact flop, not a family report');
  assert.equal(entry.chapter,example('fours').chapter);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[id,h,h]);
  assert.ok(equityPath(...c.spectrum));
  const {rows}=readerData(l),scene=sceneAt(rows[0]);
  assert.deepEqual([scene.actor,scene.board,scene.pot],[nodes[id].actor,nodes[id].board,5.9]);
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.behind),[32.8,32.8]);
  const doc=articleText(entry),text=readingPage(l,entry).replace(/<[^>]*>/g,'');
  for(const word of [boardText(nodes[id].board),boardText(h),'35bb','2.2bb','5.9bb'])
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&text.includes(word),slug+' '+word);
  for(const k of refs)assert.ok(c.nodeIds.includes(k)&&doc.includes('/spot/'+k+'/'),slug+' '+k);
  for(const s of l.sections){
    assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
    assert.ok(s.chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
  }
  return l;
}

test('the same LJ open has different straight draws on 754 than on K73, without inventing a BB flat with 88 against HJ',()=>{
  const slug='six-or-eight',l=trace(slug,lj,six,[kings[0],'c35-BB-LJ','c35-BB-HJ']);
  const rows=values(slug);
  assert.deepEqual(rows[0],[lj,kings[0]].flatMap(id=>pockets.map(h=>pct(read(id,h,'R1.95')))));
  assert.deepEqual(rows[0],[81.2,.3,0,0]);
  const flat=ids=>ids.flatMap(id=>pockets.map(h=>{
    const n=nodes[id],r=n.hands[h[0]+h[2]];
    return round(r.reach*r.freq[n.actions.findIndex(a=>a.code==='C')],3);
  }));
  assert.deepEqual(rows[1],flat(['c35-BB-LJ','c35-BB-HJ']));
  assert.deepEqual(rows[1],[5.58,.93,4.08,0]);
  assert.deepEqual(rows[2],pockets.flatMap(h=>[/^8.6/,/^7.6/,/^9.8/].map(re=>
    round(total(cards(lj,'LJ',h).filter(([c])=>re.test(c))),3))));
  assert.deepEqual(rows[2],[.272,1,4,.272,3,2]);
  for(const [i,turn,results] of [
    [3,'2s',[[10,0],[6,0]]],[4,'6d',[[10,0],[0,3]]]
  ]){
    const r=l.sections[i].riverStudy;
    const hand=i===3?'KsKc':'9h8h';
    assert.deepEqual([r.board,r.seats,r.hands],['7h5d4c'+turn,['BB','LJ'],[pockets,[hand]]]);
    assert.ok(cards(lj,'LJ').some(([c,n])=>c===hand&&n>0));
    const games=pockets.map(h=>riverOutcomes(r.board,h,hand));
    assert.deepEqual(games.map(g=>[1,0].map(n=>g.filter(r=>r.result===n).length)),results);
    assert.deepEqual(rows[i],pockets.map(h=>pct(showdownRates(r.board,h,[hand])[0])));
  }
  assert.deepEqual(rows[5],[lj,kings[0]].flatMap(id=>pockets.map(h=>pct(eq(id,h)))));
  assert.deepEqual(rows[5],[69.17,67.54,48.29,52.7]);
  assert.deepEqual(rows[6],[lj,kings[0]].flatMap(id=>pockets.map(h=>round(read(id,h,'R1.95',true)-read(id,h,'X',true),4))));
});

test('the earlier two-pair lesson keeps both full reports and leads into the verified 35bb single flops',()=>{
  const {lesson}=example('fours'),last=lesson.sections.at(-1);
  assert.deepEqual(values('fours')[6],[36.56,3.75,40.63,11.38]);
  assert.doesNotMatch(last.chart.insight,/沒有這組翻牌解|只有翻前/);
  assert.match(last.chart.insight,/LJ.*HJ/);
  assert.ok(last.paragraphs.join('').includes(boardText(six)));
});

const variants=[two,'5h4h'],aces=['AsAc','AsAh'],ljBoards=[lj,fives[0]];
const price='R1.95';
test('54 on both rainbow boards loses redraws against AA but not KK, and one heart in hand is insufficient',()=>{
  const slug='two-red-cards',l=trace(slug,fives[0],two,[lj,'c35-LJ']);
  const rows=values(slug),flops=[...ljBoards].reverse();
  assert.deepEqual(rows[0],flops.flatMap(id=>[
    pct(nodes[id].actions.find(a=>a.code===price).freq),...variants.map(h=>pct(read(id,h,price)))
  ]));
  assert.deepEqual(rows[0],[11.78,22.8,39.3,42.6,78.4,82.7]);
  const left=(id,re)=>round(total(cards(id,'LJ',two).filter(([h])=>re.test(h))),3);
  assert.deepEqual(rows[1],[left(lj,/^(?:7.7|5.5|4.4)/),left(lj,/^(?:8.6|6.3)/),
    left(fives[0],/^(?:2.2|5.5|4.4)/),left(fives[0],/^(?:A.3|6.3)/)]);
  assert.deepEqual(rows[1],[5,.544,2,4]);
  assert.deepEqual(rows[2],['KsKc','AsAc'].flatMap(h=>ljBoards.map(id=>pct(showdownRates(nodes[id].board,two,[h])[0]))));
  assert.deepEqual(rows[2],[72.93,72.93,71.31,62.83]);
  for(const [i,board,expected] of [
    [3,'5d4c2h3h',[[4,6],[4,6],[13,4],[12,5]]],[4,'7h5d4c3h',[[28,4],[28,4],[31,3],[30,3]]]
  ]){
    const spec=l.sections[i].riverStudy;
    assert.deepEqual([spec.board,spec.seats,spec.hands],[board,['BB','LJ'],[variants,aces]]);
    const games=variants.flatMap(h=>aces.map(v=>riverOutcomes(board,h,v)));
    assert.deepEqual(games.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),expected);
    assert.deepEqual(rows[i],expected.map(([win,tie])=>pct((win+tie/2)/44)));
  }
  const hands=['5s4s','5h4s','5s4h','5h4h'];
  assert.deepEqual(rows[5],hands.map(h=>pct(read(fives[0],h,price))));
  assert.deepEqual(rows[5],[22.8,23.2,24.5,39.3]);
  assert.deepEqual(rows[6],ljBoards.flatMap(id=>variants.map(h=>pct(eq(id,h)))));
  assert.deepEqual(rows[6],[83.28,83.9,82.76,83.4]);
  assert.deepEqual(rows[7],ljBoards.flatMap(id=>variants.map(h=>round(read(id,h,price,true)-read(id,h,'X',true),4))));
});

function adjusted54(keep,from,change){
  const ss=id=>cards(id,nodes[nodes[nodes[id].parent].parent].actor,two);
  const base=new Map(ss(keep)),changed=new Map(ss(from));
  const all=[...new Set([...base.keys(),...changed.keys()])];
  const equity=showdownRates(nodes[keep].board,two,all);
  let n=0,p=0;
  for(const [i,h] of all.entries()){
    const w=(change.test(h)?changed:base).get(h)??0;
    p+=w*equity[i];
    n+=w;
  }
  return pct(p/n);
}
test('swapping only the 86s opens reverses the LJ comparison, but a second change is needed to reverse the HJ comparison',()=>{
  const slug='one-more-seven',l=trace(slug,hj,two,[lj,...fives,'c35-LJ','c35-HJ']);
  const rows=values(slug),H=[hj,fives[1]];
  assert.deepEqual(rows[0],low.map(id=>pct(eq(id,two))));
  assert.deepEqual(rows[0],[83.28,82.17,82.76,82.79]);
  assert.deepEqual(rows[1],low.map(id=>round(total(cards(id,nodes[nodes[nodes[id].parent].parent].actor,two)
    .filter(([c])=>/^8.6/.test(c))),3)));
  assert.deepEqual(rows[1],[.544,4,.544,4]);
  assert.deepEqual(rows[2],[17.83,66.29,70.57,90.29]);
  assert.deepEqual(rows[3],low.map((id,i)=>adjusted54(id,low[i^1],/^8.6/)));
  assert.deepEqual(rows[3],[82.55,82.8,82.58,82.94]);
  for(const [i,id,wins] of [[4,hj,4],[5,fives[1],36]]){
    const r=l.sections[i].riverStudy,board=nodes[id].board+'Qh';
    assert.deepEqual([r.board,r.seats,r.hands],[board,['BB','HJ'],[[two],['Qd7d']]]);
    const games=riverOutcomes(board,two,'Qd7d');
    assert.deepEqual([1,0].map(n=>games.filter(g=>g.result===n).length),[wins,0]);
    assert.deepEqual(rows[i],[nodes[id].board,board].map(b=>pct(showdownRates(b,two,['Qd7d'])[0])));
  }
  assert.deepEqual(rows[6],[/^8.6/,/^(8.6|Q.7)/,/^(8.6|[QJ].7)/].flatMap(re=>H.map((id,i)=>adjusted54(id,ljBoards[i],re))));
  assert.deepEqual(rows[6],[82.8,82.94,82.9,82.86,83,82.78]);
  assert.deepEqual(rows[7],low.flatMap(id=>[pct(nodes[id].actions.find(a=>a.code===price).freq),pct(read(id,two,price))]));
  assert.deepEqual(rows[7],[42.6,78.4,31.82,68.3,11.78,22.8,21.56,37.7]);
});

const straight='6s3s',nuts='8s6s',wheel='As3s';
test('63 blocks the same spade 86 as the nuts but differs by 32 splits on Kh, and gains two splits versus red 86 on 542',()=>{
  const slug='which-straight',l=trace(slug,hj,straight,[lj,...fives,...['c35-BB-HJ','c35-HJ']]);
  const rows=values(slug);
  assert.deepEqual(rows[0],low.map(id=>pct(read(id,straight,price))));
  assert.deepEqual(rows[0],[52.9,14,64.1,75.6]);
  assert.deepEqual(rows[1],low.flatMap((id,i)=>[straight,i<2?nuts:wheel].map(h=>{
    const re=i<2?/^8.6/:/^A.3/;
    return round(total(cards(id,i%2?'HJ':'LJ',h).filter(([c])=>re.test(c))),3);
  })));
  assert.deepEqual(rows[1],[.408,.408,3,3,3,3,3,3]);
  const H=[hj,fives[1]],other=['8h6h','Ah3h'],both=H.map((_,i)=>[straight,i?wheel:nuts]);
  assert.deepEqual(rows[2],H.flatMap((id,i)=>both[i].map(h=>pct(showdownRates(nodes[id].board,h,[other[i]])[0]))));
  assert.deepEqual(rows[2],[6.52,47.73,89.39,47.73]);
  for(const [i,id,expected] of [[0,hj,[[0,3],[33,2],[0,35],[35,0]]],[1,fives[1],[[30,2],[33,2],[30,0],[0,35]]]]){
    const r=l.sections[3+i].riverStudy;
    assert.deepEqual([r.board,r.seats,r.hands],[nodes[id].board+'Kh',['BB','HJ'],[both[i],other]]);
    for(const [seat,combos] of [['BB',both[i]],['HJ',other]])
      assert.ok(combos.every(h=>cards(id,seat).some(([c,w])=>c===h&&w>0)),seat);
    const games=both[i].flatMap(h=>other.map(v=>riverOutcomes(r.board,h,v)));
    assert.deepEqual(games.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),expected);
    assert.deepEqual(rows[3+i],expected.map(([w,t])=>pct((w+t/2)/44)));
  }
  const Hread=f=>H.flatMap((id,i)=>both[i].map(h=>f(id,h)));
  assert.deepEqual(rows[5],Hread((id,h)=>pct(eq(id,h))));
  assert.deepEqual(rows[5],[92.86,95.04,95.84,92.43]);
  assert.deepEqual(rows[6],Hread((id,h)=>pct(read(id,h,price))));
  assert.deepEqual(rows[6],[14,37,75.6,9.2]);
  assert.deepEqual(rows[7],Hread((id,h)=>round(read(id,h,price,true)-read(id,h,'X',true),4)));
});

const acesBlack='AsAc',overpairs=[eight,acesBlack],ljCheck=check(lj);
const group=(id,h,re)=>cards(id,'BB',h).filter(([c])=>re.test(c));
const handWeight=(id,h,re)=>round(total(group(id,h,re)),3);
const chance=(id,h)=>total(cards(check(id),'BB',h))/total(cards(id,'BB',h));
const direct=(id,h,re)=>{
  const groupRows=group(id,h,re);
  const s=showdownRates(nodes[id].board,h,groupRows.map(([c])=>c));
  return pct(groupRows.reduce((a,[,w],i)=>a+w*s[i],0)/total(groupRows));
};
test('after BB checks, the same 88 bets from LJ and blocks more of the 76 straight draws than AA does',()=>{
  const slug='eight-check',l=trace(slug,ljCheck,eight,[lj,'c35-LJ']);
  const rows=values(slug);
  assert.equal(nodes[ljCheck].line[1],'X');
  assert.equal(nodes[ljCheck].actor,'LJ');
  assert.deepEqual(rows[0],[pct(read(lj,eight,price)),...overpairs.map(h=>pct(1-read(ljCheck,h,'X')))]);
  assert.deepEqual(rows[0],[.3,100,45.7]);
  assert.deepEqual(rows[1],overpairs.flatMap(h=>[pct(chance(lj,h)),pct(chance(lj,h)*(1-read(ljCheck,h,'X')))]));
  assert.deepEqual(rows[1],[58.09,58.09,57.09,26.09]);
  assert.deepEqual(rows[2],overpairs.flatMap(h=>[lj,ljCheck].map(id=>handWeight(id,h,/^8.6/))));
  assert.deepEqual(rows[2],[8,3.847,16,7.957]);
  assert.deepEqual(rows[3],overpairs.flatMap(h=>[/^7.6/,/^K.Q/].map(re=>direct(ljCheck,h,re))));
  assert.deepEqual(rows[3],[69.71,77.22,53.73,96.03]);
  const v=['7s6s','KdQc'],r=l.sections[4].riverStudy;
  assert.deepEqual([r.board,r.seats,r.hands],['7h5d4c2s',['LJ','BB'],[overpairs,v]]);
  const games=overpairs.flatMap(h=>v.map(k=>{
    assert.ok(group(ljCheck,h,new RegExp('^'+k+'$')).length);
    return riverOutcomes(r.board,h,k);
  }));
  const tally=games.map(g=>g.filter(x=>x.result===1).length);
  assert.deepEqual(tally,[36,38,31,44]);
  assert.deepEqual(rows[4],tally.map(x=>pct(x/44)));
  assert.deepEqual(rows[5],overpairs.flatMap(h=>['R3.25','R4.9','R7.4'].map(k=>pct(read(ljCheck,h,k)))));
  assert.deepEqual(rows[5],[16,59.5,24,30.2,13.4,0]);
  assert.deepEqual(rows[6],overpairs.flatMap(h=>['R3.25','R4.9','R7.4'].map(k=>
    round(read(ljCheck,h,k,true)-read(ljCheck,h,'X',true),4))));
});

const allChecked=low.map(check),turnFor=i=>i<2?'2h':'7h';
test('the identical 7542 turn filters different BB ranges after two checks, excluding both turn blockers and held cards',()=>{
  const slug='which-card-came-first',l=trace(slug,check(fives[1]),wheel,[...allChecked.slice(0,3),...low]);
  const rows=values(slug);
  assert.deepEqual(rows[0],allChecked.map(id=>pct(read(id,wheel,'X'))));
  assert.deepEqual(rows[0],[96.2,98.4,15.4,18]);
  assert.deepEqual(rows[1],low.map(id=>pct(chance(id,wheel)*read(check(id),wheel,'X'))));
  const turn=(id,i)=>group(check(id),wheel,/.*/).filter(([c])=>!c.includes(turnFor(i)));
  const ranges=low.map(turn);
  for(const [i,id] of low.entries()){
    const after=new Map(ranges[i]);
    for(const c of ['8h6h','6h3h','Ad3d','Kd8c','Kh8h']){
      const w=group(id,wheel,new RegExp('^'+c+'$'))[0][1];
      assert.ok(Math.abs(after.get(c)-w*read(id,c,'X'))<.00001,id+' '+c);
    }
    const initial=key=>group(low[key],wheel,/.*/).filter(([c])=>!c.includes(turnFor(key))).map(([c,n])=>[c,n]).sort();
    assert.deepEqual(initial(i),initial(i^2));
  }
  assert.deepEqual(rows[2],low.flatMap(id=>[round(total(group(check(id),wheel,/.*/)),3),round(total(ranges[low.indexOf(id)]),3)]));
  const straights=ranges.map(rs=>total(rs.filter(([c])=>/^(86|63)/.test(c[0]+c[2]))));
  assert.deepEqual(rows[3],straights.map(n=>round(n,3)));
  assert.deepEqual(rows[3],[9.162,11.396,14.234,11.02]);
  assert.deepEqual(rows[4],ranges.map((rs,i)=>pct(straights[i]/total(rs))));
  assert.deepEqual(rows[4],[2.68,2.64,2.66,2.17]);
  const r=l.sections[5].riverStudy;
  assert.deepEqual([r.board,r.seats,r.hands],['5d4c2h7h',['HJ','BB'],[[wheel],['8h6h','6h3h','Ad3d','Kd8c','Kh8h']]]);
  const outcomes=board=>r.hands[1].map(v=>riverOutcomes(board,wheel,v).map(x=>x.result));
  const games=outcomes(r.board);
  assert.deepEqual(games,outcomes('7h5d4c2h'));
  assert.deepEqual(games.map(g=>[1,0].map(n=>g.filter(x=>x===n).length)),[[0,0],[0,3],[0,44],[40,0],[32,0]]);
  assert.deepEqual(rows[5],games.map(g=>pct(g.reduce((a,n)=>a+(n+1)/2,0)/44)));
  assert.deepEqual(rows[6],ranges.map(rs=>{
    const gains=showdownRates('7h5d4c2h',wheel,rs.map(([c])=>c));
    return pct(rs.reduce((a,[,n],i)=>a+n*gains[i],0)/total(rs));
  }));
  assert.deepEqual(rows[6],[90.46,90.52,89.61,90.61]);
  assert.deepEqual(rows[7],fives.flatMap(id=>['R1.95','R4.9','R7.4'].map(k=>
    round(read(check(id),wheel,k,true)-read(check(id),wheel,'X',true),4))));
});

test('66 changes from a pair below the seven to an overpair while similar checkdown equities hide the cost of checking back',()=>{
  const slug='over-fives',l=trace(slug,check(fives[1]),six,[...allChecked.slice(0,3),...low]);
  const rows=values(slug),HJ=[hj,fives[1]],villains=['Ad7s','Ad5s','8h6h'];
  const pass=id=>nodes[id].actions.find(a=>a.code==='X').freq;
  assert.deepEqual(rows[0],low.flatMap(id=>[pct(1-pass(check(id))),pct(pass(id)*(1-pass(check(id))))]));
  assert.deepEqual(rows[0],[46.86,26.89,47.96,32.7,42.41,37.41,45.19,35.45]);
  assert.deepEqual(rows[1],allChecked.map(id=>pct(eq(id,six))));
  assert.deepEqual(rows[1],[73.78,73.24,73.36,74.09]);
  assert.deepEqual(rows[2],allChecked.map(id=>pct(1-read(id,six,'X'))));
  assert.deepEqual(rows[2],[36,39.6,100,100]);
  const re=[/^(?:7.[^754]|[^754].7)/,/^(?:5.[^542]|[^542].5)/];
  assert.deepEqual(rows[3],allChecked.map((id,i)=>handWeight(id,six,re[i>>1])));
  assert.deepEqual(rows[4],allChecked.map((id,i)=>direct(id,six,re[i>>1])));
  assert.deepEqual(rows[4],[36.14,36.42,79.13,78.94]);
  for(const [i,id] of HJ.entries()){
    const r=l.sections[5+i].riverStudy;
    assert.deepEqual([r.board,r.hands,r.seats],[nodes[id].board+'Kd',[[six],villains],['HJ','BB']]);
    const games=villains.map(v=>{
      assert.ok(group(check(id),six,new RegExp('^'+v+'$')).length);
      return riverOutcomes(r.board,six,v);
    });
    assert.deepEqual(games.map(g=>[1,0].map(n=>g.filter(x=>x.result===n).length)),i?[[38,0],[39,0],[33,4]]:[[10,0],[39,0],[0,3]]);
    assert.deepEqual(rows[5+i],Array.from(showdownRates(r.board,six,villains),pct));
  }
  assert.deepEqual(rows[7],allChecked.flatMap(id=>['R4.9','R7.4'].map(code=>pct(read(id,six,code)))));
  assert.deepEqual(rows[8],allChecked.flatMap(id=>['R4.9','R7.4'].map(code=>round(read(id,six,code,true)-read(id,six,'X',true),4))));
});

test('search tags follow each opener and all seven comparisons stay with the original two-pair article',()=>{
  const keys=['six-or-eight','two-red-cards','one-more-seven','which-straight','eight-check','which-card-came-first','over-fives'];
  let entry=example('fours');
  for(const key of keys){
    const l=example(key).lesson;
    assert.equal(entry.next,l,key);
    assert.ok(l.tags.includes('LJ')&&l.tags.includes('BB'),key);
    assert.equal(l.tags.includes('HJ'),!['two-red-cards','eight-check'].includes(key),key);
    entry=example(key);
  }
});
