import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {exampleRows} from './study/opening.js';
import {sceneAt} from './study/table.js';
import {articleById} from './study/catalog.js';
import {equityPath} from './study/equity-lines.js';
import {boardText} from './study/notation.js';
import {showdownRates,riverOutcomes} from './study/runout.js';
import actions from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const quarter=['f35-sb-bb-AhKhJd-vs-R7p75','f40-sb-bb-AhKhJd-vs-R8p75'];
const small=['f35-sb-bb-JhTh8d-vs-R3p1','f40-sb-bb-JhTh8d-vs-R3p5'];
const jam=['f35-sb-bb-JhTh8d-vs-RAI','f40-sb-bb-JhTh8d-vs-RAI'];
const parent=id=>nodes[id].parent;
const six='6s6c',qq='QsQc',kk='KsKc';
const round=(v,d=2)=>+v.toFixed(d),pct=v=>round(100*v);
const t8=['Th8c','Ts8h','Ts8c'],aces=['As6d','As6h','Ah6d'],sixes=['6h6d','6s6d'],draws=['AsQs','AhQh'];
const available=(h,c)=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2));
const read=(id,h,act,ev=false)=>{
  const {actions:codes,rows}=actions[id],i=codes.indexOf(act);
  const row=JSON.parse(rows).find(([c])=>h===c);
  if(!ev&&!row&&i>=0){
    const small=thin[id]?.rows.find(([combo])=>h===combo);
    if(small)return small[2+i];
  }
  assert.ok(i>=0&&row,id+' '+h+' '+act);
  return row[3+i+(ev?codes.length:0)]/1e5;
};
const held=(id,pos)=>JSON.parse(deals[id].players[pos].rows);
const eq=(id,h)=>held(id,nodes[id].actor).find(([c])=>c===h)[2];
const pair=(ids,hs,calc)=>ids.flatMap(id=>hs.map(h=>calc(id,h)));
const wagers=(ids,hs,act)=>pair(ids,hs,(id,h)=>pct(read(id,h,act)));
const total=rs=>rs.reduce((s,[,w])=>s+w,0);
const reach=(id,h)=>held(id,'SB').filter(([c])=>available(h,c));
const lesson=slug=>{
  const l=articleById.get('ring-four-'+slug)?.lesson;
  assert.ok(l,slug);
  return l;
};
const values=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,n])=>n));

function facing(id,h,act,filter=()=>true){
  const {actions:codes,rows}=actions[id];
  const i=codes.indexOf(act);
  assert.ok(i>=0);
  const rs=[...JSON.parse(rows).map(row=>[row[0],row[1],row[3+i]/1e5]),
    ...thin[id].rows.map(row=>[row[0],row[1],row[2+i]])]
    .filter(([c])=>available(h,c)&&filter(c));
  const scores=showdownRates(nodes[id].board,h,rs.map(([c])=>c));
  const mass=rs.reduce((s,[,w,f])=>s+w*f,0);
  return {mass,share:mass/total(rs),equity:rs.reduce((s,[,w,f],j)=>s+w*f*scores[j],0)/mass};
}

test('the reader opens at the exact first wager, before the BB responds, and preserves the earlier check and SB turns',()=>{
  for(const [slug,id,who,line,paid,pot,sbLeft,bbLeft] of [
    ['single-gap',parent(quarter[0]),'SB','',0,31,20,20],
    ['queen-turns',parent(quarter[0])+'-X','BB','X',0,31,20,20],
    ['kings-or-queens',parent(jam[1]),'SB','',0,35,23,23],
    ['ten-heart',quarter[0],'BB','R7.75',7.75,38.75,12.25,20],
    ['small-six',small[1],'BB','R3.5',3.5,38.5,19.5,23],
    ['six-heart',jam[1],'BB','RAI',23,58,0,23],
    ['high-draw',small[0],'BB','R3.1',3.1,34.1,16.9,20],
  ]){
    const l=lesson(slug),{lead,lesson:controls,rows}=readerData(l);
    const [first]=exampleRows(rows,null,lead,controls.holding);
    assert.equal(controls.nodeIds[0],id);
    assert.equal(first.line[1],line,slug);
    const table=sceneAt(first),sb=table.seats.find(s=>s.name==='SB'),bb=table.seats.find(s=>s.name==='BB');
    assert.deepEqual([table.board,table.actor,first.holding,table.pot],[nodes[id].board,who,l.holding,pot],slug);
    assert.deepEqual([sb.paid,bb.paid,sb.behind,bb.behind],[paid,0,sbLeft,bbLeft],slug);
    assert.equal(sb.action?.code,line||undefined,slug);
    const html=readingPage(l).split('class="example-table"')[1].split('class="lead-in"')[0];
    assert.ok(html.includes('data-hero="'+who+'"')&&html.includes('底池 '+pot+'bb'),slug);
    assert.ok(html.includes(who+' 底牌 '+boardText(first.holding)),slug);
    if(paid){
      const shove=line==='RAI';
      assert.ok(l.intro.includes(paid+'bb'),slug);
      assert.ok(html.includes('<b>SB</b><span>'+(shove?'全下':'下注 ')+paid+'bb</span>'),slug);
      const price=shove?'全下':'下注 '+paid+'bb';
      const doc=articleText(articleById.get(l.id));
      assert.ok(doc.includes('翻牌 '+boardText(table.board)+'，SB '+price+'，輪到 BB]'),slug);
    }
  }
});

test('all six decisions replay the BB responding to an SB bet with the named suits and correct price',()=>{
  for(const [slug,id,h,refs] of [
    ['ten-heart',quarter[0],t8[0],quarter],['small-six',small[1],aces[2],small],
    ['six-heart',jam[1],sixes[0],jam],['high-draw',small[0],draws[0],small],
  ]){
    const l=lesson(slug),{controls:c}=lessonStudy(l),n=nodes[id];
    assert.deepEqual([c.nodeIds[0],c.holding,c.spectrum[5]],[id,h,h]);
    assert.ok(equityPath(...c.spectrum));
    for(const word of [boardText(n.board),boardText(h),'3.5bb','9bb',nodes[n.parent].pot+'bb'])
      assert.ok(l.intro.includes(word),slug+' '+word);
    for(const k of refs){
      assert.ok(c.nodeIds.includes(k)&&c.nodeIds.includes(parent(k)));
      assert.deepEqual([nodes[parent(k)].actor,nodes[k].actor],['SB','BB']);
      const cost=nodes[k].pot-nodes[parent(k)].pot;
      const expected=quarter.includes(k)?1/6:small.includes(k)?1/12:k===jam[0]?20/71:23/81;
      assert.ok(Math.abs(cost/(nodes[k].pot+cost)-expected)<1e-9);
    }
    for(const s of l.sections){
      assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight);
      assert.ok(s.chart.rows.every(([name,v])=>name&&Number.isFinite(v)));
    }
  }
  for(const [slug,id,h] of [['single-gap',quarter[0],six],['kings-or-queens',jam[1],kk]]){
    const c=lessonStudy(lesson(slug)).controls;
    assert.ok(c.nodeIds.includes(id)&&equityPath(...c.spectrum));
    assert.deepEqual(c.spectrum.slice(5),[h,id]);
  }
});

test('the heart ten outranks the heart nine on four hearts, but the heart eight does not',()=>{
  const l=lesson('ten-heart'),rows=values('ten-heart');
  assert.deepEqual(rows[0],wagers(quarter,t8,'C'));
  assert.deepEqual(rows[0],[71,.5,0,41,6.6,0]);
  assert.deepEqual(rows[1],pair(quarter,t8,(id,h)=>pct(eq(id,h))));
  const r=l.sections[2].riverStudy;
  assert.deepEqual([r.board,r.seats,r.hands],['AhKhJdQh',['BB','SB'],[t8.slice(0,2),['As9h','As9d']]]);
  const games=r.hands[0].flatMap(h=>r.hands[1].map(v=>riverOutcomes(r.board,h,v)));
  assert.deepEqual(games.map(g=>[1,0].map(s=>g.filter(t=>t.result===s).length)),[[41,3],[41,3],[34,2],[42,2]]);
  assert.deepEqual(games.map(g=>g.find(t=>t.card==='Th')?.result),[undefined,undefined,-1,1]);
  assert.deepEqual(rows[3],pair(quarter,t8.slice(0,2),(id,h)=>{
    const pool=reach(id,h),high=h==='Th8c'?/[JQ]h/ : /[9TJQ]h/;
    return pct(total(pool.filter(([c])=>high.test(c)))/total(pool));
  }));
  assert.deepEqual(rows[3],[0,13.37,12.23,21.18]);
  assert.deepEqual(rows[4],pair(quarter,t8,(id,h)=>round(read(id,h,'C',true),3)));
  assert.deepEqual(rows[5],wagers(quarter,['TsTc','ThTc'],'C'));
  assert.deepEqual(rows[6],pair(quarter,[/^9.9/,/^T.T/,/^T.8/],(id,re)=>round(facing(id,six,'F',c=>re.test(c)).mass,3)));
  assert.deepEqual(rows[6],[.756,.142,.919,1.26,1.27,.613]);
});

test('known SB sixes remove half the offsuit ace-six combinations, and rare bets still have responders',()=>{
  const rows=values('small-six');
  assert.deepEqual(rows[0],wagers(small,aces,'C'));
  assert.deepEqual(rows[1],pair(small,aces,(id,h)=>round(read(id,h,'C',true),3)));
  const game=lesson('small-six').sections[2].riverStudy;
  assert.deepEqual(game.hands,[aces,[kk,'KhKc']]);
  assert.deepEqual(rows[2],aces.flatMap(h=>Array.from(showdownRates('JhTh8d2h',h,game.hands[1]),pct)));
  const low=c=>/^A.[2346]/.test(c)&&c[1]!==c[3];
  assert.deepEqual(rows[4],small.flatMap(id=>['F','C'].map(a=>round(facing(id,six,a,low).mass,3))));
  assert.deepEqual(rows[4],[2.991,.393,.331,.485]);
  assert.deepEqual(rows[5],small.flatMap(id=>['F','C','RAI'].map(a=>pct(facing(id,six,a).share))));
  assert.deepEqual(rows[5],[23.52,38.22,38.26,5.93,57.83,36.24]);
  assert.equal(round(held(small[1],'SB').find(([c])=>c===six)[1],5),.00196);
  assert.deepEqual(lesson('small-six').sections[5].chart.colors,['fold','call','jam','fold','call','jam']);
});

test('BB sixes face the same shove range with or without the heart and only the all-in closes the action',()=>{
  const rows=values('six-heart');
  assert.deepEqual(rows[0],wagers(jam,sixes,'C'));
  assert.deepEqual(rows[0],[0,0,97.3,0]);
  assert.deepEqual(rows[1],pair(jam,sixes,(id,h)=>{
    assert.deepEqual(reach(id,sixes[0]),reach(id,sixes[1]));
    const cost=id===jam[0]?20:23;
    const profit=eq(id,h)*(nodes[id].pot+cost)-cost;
    assert.ok(Math.abs(profit-read(id,h,'C',true))<.00002);
    return round(profit,3);
  }));
  assert.deepEqual(rows[1],[-.488,-2.255,-.037,-2.03]);
  const r=lesson('six-heart').sections[3].riverStudy;
  assert.deepEqual([r.board,r.hands],['JhTh8d2h',[sixes,[kk,'KhKc']]]);
  assert.deepEqual(rows[3],sixes.flatMap(h=>Array.from(showdownRates(r.board,h,r.hands[1]),pct)));
  assert.deepEqual(rows[3],[25,4.55,4.55,2.27]);
  assert.deepEqual(rows[5],[kk,qq].flatMap(h=>[pct(facing(jam[1],h,'F').share),pct(facing(jam[1],h,'C').equity)]));
  assert.deepEqual(rows[5],[13.46,43.16,19.2,52.44]);
  assert.deepEqual(rows[6],[kk,qq].flatMap(h=>{
    const {equity,share}=facing(jam[1],h,'C'),direct=(1-share)*35,show=share*(81*equity-23);
    assert.ok(Math.abs(direct+show-read(parent(jam[1]),h,'RAI',true))<.0001);
    return [round(direct),round(show)];
  }));
});

test('the same spade AQ switches from a raise to a call without losing its equity against the small bet',()=>{
  const rows=values('high-draw');
  assert.deepEqual(rows[0],wagers(small,draws,'RAI'));
  assert.deepEqual(rows[0],[96,0,.1,0]);
  assert.deepEqual(rows[1],pair(small,draws,(id,h)=>pct(eq(id,h))));
  assert.deepEqual(rows[1],[39.44,59.17,41.11,62.18]);
  assert.deepEqual(rows[2],small.flatMap(id=>{
    const pool=reach(id,draws[0]);
    return [/^K.K/,/^8.8|^T.T/].map(re=>pct(total(pool.filter(([c])=>re.test(c)))/total(pool)));
  }));
  assert.deepEqual(rows[4],small.flatMap(id=>['C','RAI'].map(a=>round(read(id,draws[0],a,true),3))));
  assert.deepEqual(lesson('high-draw').sections[4].chart.colors,['call','jam','call','jam']);
});

test('the eight of hearts pairs the board but makes the one straight flush that beats a T-full house',()=>{
  const r=lesson('high-draw').sections[3].riverStudy;
  assert.deepEqual([r.board,r.hands],['JhTh8d9h',[draws,[kk,'TsTc']]]);
  for(const h of draws){
    const card=riverOutcomes(r.board,h,'TsTc').find(t=>t.card==='8h');
    assert.deepEqual([card.result,card.hero.category,card.villain.category],h==='AsQs'?[-1,4,6]:[1,8,6]);
  }
  for(const slug of ['high-draw','small-six','six-heart','ten-heart']){
    const l=lesson(slug),{hands,board}=l.sections.find(s=>s.riverStudy).riverStudy;
    const id=l.nodeIds[0];
    assert.ok(board.startsWith(nodes[id].board));
    for(const h of hands[1]){
      assert.ok(held(id,'SB').some(([c,w])=>c===h&&w>0),slug+' '+h);
    }
  }
});

test('after BB raises all in with spade AQ, the SB pays only the balance and the BB wager is counted once',()=>{
  const l=lesson('high-draw'),c=lessonStudy(l).controls;
  const raised=small.map(id=>id+'-vs-RAI');
  for(const [i,id] of raised.entries()){
    assert.ok(c.nodeIds.includes(id),id);
    const n=nodes[id];
    assert.deepEqual([n.actor,n.parent],['SB',small[i]]);
    assert.equal(round(n.pot),i?61.5:54.1);
    const due=(i?81:71)-n.pot;
    assert.equal(round(due),i?19.5:16.9);
    assert.equal(read(id,six,'F'),1);
    assert.equal(read(id,kk,'C'),1);
  }
  assert.deepEqual(c.spectrum.slice(5),['AsQs',raised[0]]);
  const defense=values('small-six').at(-1);
  assert.deepEqual(defense,raised.flatMap((id,i)=>[six,sixes[0]].map(h=>{
    const due=i?19.5:16.9;
    assert.equal(read(id,h,'F'),1);
    return round((nodes[id].pot+due)*eq(id,h)-due,3);
  })));
  assert.deepEqual(defense,[-2.625,-.595,-2.794,-.419]);
  const rows=values('high-draw');
  assert.deepEqual(rows[5],small.flatMap((id,i)=>{
    const hero='AsQs';
    const fold=facing(raised[i],hero,'F'),called=facing(raised[i],hero,'C');
    return [pct(fold.share),pct(called.equity)];
  }));
  assert.deepEqual(rows[5],[15.59,37.02,10.05,37.96]);
  for(const [i,id] of raised.entries()){
    const folds=facing(id,'AsQs','F');
    assert.equal(round(folds.mass,6),i?.177624:.137236);
    assert.equal(round(held(id,'BB').find(([c])=>c==='AsQs')[1],6),i?.000072:.1248);
    assert.ok(!held(id,'BB').some(([c])=>c==='AhQh'));
  }
  for(const [i,x] of pair(raised,draws,(id,h)=>100*facing(id,h,'F').equity).entries())
    assert.ok(Math.abs(rows[7][i]-x)<.0056);
  for(const [i,id] of raised.entries()){
    for(const h of held(id,'SB').map(([c])=>c)){
      if(!available('AsQs',h))continue;
      const ranks=h[0]+h[2];
      const folded=(i?['44','55','66','A2','A3','A7']:['55','66']).includes(ranks);
      assert.equal(read(id,h,'F'),+folded,id+' '+h);
    }
  }
  assert.deepEqual(rows[6],small.flatMap((id,i)=>{
    const hero='AsQs',all=i?23:20;
    const {share,equity}=facing(raised[i],hero,'C');
    const direct=nodes[id].pot*(1-share),paid=share*((i?81:71)*equity-all);
    assert.ok(Math.abs(direct+paid-read(id,hero,'RAI',true))<.001);
    return [round(direct),round(paid)];
  }));
});
