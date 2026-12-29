import assert from 'node:assert/strict';
import test from 'node:test';
import {classify} from './study/board.js';
import {casePassage} from './study/course/compile.js';
import {articleById as sourceById,chapters,routeByKey,seriesByKey} from './study/catalog.js';
import nodes from './study/data.js';
import {families} from './study/board-preview.js';
import {rangeData} from './study/course/range-data.js';
import {suitDecision} from './study/suit-decisions.js';
import {lessons} from './study/course/flop/index.js';

const chapter=chapters.find(c=>c.key==='4');
const units=chapter.units.map(u=>u.list[0].id);
const byId=id=>lessons.find(l=>l.id===id);

test('each flop decision keeps one main lesson and every source reaches one relevant lesson',()=>{
  assert.deepEqual(lessons.filter(l=>l.id===l.unit).map(l=>l.id),units);
  const previous=[...chapter.list,...routeByKey.get('flop').topics.flatMap(t=>t.list)];
  const assigned=new Map();
  for(const {id,unit,sources} of lessons){
    assert.ok(units.includes(unit),id);
    const mapped=sources.flatMap(s=>s.startsWith('@')?seriesByKey.get(s.slice(1)).list.map(x=>x.id):s);
    for(const src of new Set([id,...mapped])){
      assert.ok(!assigned.has(src),src+' appears in '+assigned.get(src)+' and '+id);
      assigned.set(src,id);
    }
  }
  assert.deepEqual([...assigned.keys()].sort(),previous.map(l=>l.id).sort());
  for(const family of Object.keys(families))assert.equal(assigned.get('family-'+family),'family-'+family);
});

test('翻牌家族按照實際牌面分組，同系列的彩虹、聽花、疊牌與三連面分開歸類',()=>{
  const sources=new Map();
  for(const lesson of lessons.filter(l=>l.family)){
    for(const s of lesson.sources){
      const keys=s.startsWith('@')?seriesByKey.get(s.slice(1)).list.map(l=>l.id):[s];
      for(const id of keys)sources.set(id,lesson.family);
    }
  }
  for(const [id,cards] of [
    ['button-depth-kings','Kh8d2h'],['button-depth-hearts','QhJhTh'],
    ['blind-price-eight-four','Ah6d3c'],['blind-price-heart-six','Ah6d4h'],
    ['middle-deep-broadway','KhJdTc'],['middle-deep-heartblock','Ah9h7h'],
    ['middle-deep-sevens','6h5d2c'],['blind-price-king-nine','QhQd6h'],
    ['blind-price-jacks','Jh8d8c'],['blind-price-trip-kings','KhKdKc'],
    ['button-depth-nines','9d3h2h'],['button-depth-fours','6h4d4c'],
    ['button-depth-queens','KhQhQd'],['button-depth-wheel','Ah4d3c'],
    ['button-depth-gaps','6h4d2c'],
  ])assert.equal(sources.get(id),classify(cards.match(/../g)),id);
  for(const [id,family] of sources){
    const solved=sourceById.get(id).lesson.nodeIds?.map(key=>nodes[key].board).filter(Boolean);
    if(solved?.length)assert.ok(solved.some(b=>classify(b.match(/../g))===family),id);
  }
});

test('直接引用原比對圖時，從牌例回到能看見相同數值的段落',()=>{
  for(const [guide,id] of [
    ['core-oop-field','core-board-same-rate'],['core-three-ip','core-board-three-suits'],
    ['family-aceDry','button-depth-aces'],['family-small','core-middle-deep-nines'],
    ['family-pairLow','middle-deep-boats'],['family-jack','family-jack'],
    ['report-first-size','report-bvb'],['deal-total','deal-cutoff'],
    ['lj-reopened-aces','raise-last-six'],
    ['middle-nines-block','middle-nines-twopair'],['middle-nines-block','middle-nines-jacks'],
    ['middle-nines-block','middle-nines-ten-price'],['blind-flop-tens','blind-connected-queen-ten-price'],
    ['blind-connected-double-high','blind-connected-queen-again'],['blind-connected-double-high','blind-connected-four-diamonds'],
  ]){
    const lesson=byId(guide),source=sourceById.get(id).lesson;
    const n=casePassage(lesson,source);
    const rows=lesson.sections[n-1]?.chart?.rows;
    assert.ok(rows?.length&&source.sections.some(s=>s.chart?.rows===rows),id);
  }
});

test('a range opens on a hand available at the current decision, including when the actor changes',()=>{
  const missing=[];
  for(const {id,sections} of lessons)for(const {range} of sections){
    if(!range)continue;
    const {spots,index,hand}=rangeData(range);
    if(!spots[index].hands[hand])missing.push([id,hand,spots[index].id]);
  }
  assert.deepEqual(missing,[]);
});

test('K72 checks the BB raise range against the exact K9o, not an unrelated deal',()=>{
  const article=byId('family-king');
  const key='c30-BTN-Ks7d2h-X-vs-R1p15-vs-R3p8';
  const section=article.sections.find(s=>s.range?.ids.includes(key));
  assert.equal(article.holding,'Kc9d');
  assert.ok(section.chart);
  const values=section.chart.rows.map(([,pct])=>pct);
  assert.deepEqual(values,[45.43,4.26,25.63,20.6,4.08]);
});

test('765 removes both eights from the preflop BB flatting range, preserving the rare 98s',()=>{
  const article=byId('family-run');
  const key='c30-BTN-7d6c5c';
  const section=article.sections.find(s=>s.range?.ids.includes(key));
  assert.ok(section.chart);
  const rows=section.chart.rows.map(([,v])=>v);
  assert.deepEqual(rows,[12.08,6.04,4,2,16,16]);
});

test('T87 bottom pair draws to a straight with a 9 only, unlike an open-ended draw',()=>{
  const article=byId('blind-connected-king-seven');
  const section=article.sections.find(s=>s.chart?.rows.some(([label])=>label==='5♠️'));
  assert.ok(section);
  assert.deepEqual(section.chart.rows,[['5♠️',13],['9♠️',40.5],['6♠️',34],['7♠️',42]]);
});

test('平跟和盲戰兩堂課從該位置留下的確切底牌開始播放',()=>{
  for(const [id,actor,hand] of [['core-ip-field','BTN','6d6c'],['core-bvb','SB','AhKh']]){
    const article=byId(id),node=article.nodeIds[0];
    assert.equal(nodes[node].actor,actor);
    assert.equal(article.holding,hand);
    assert.ok(suitDecision(node,hand).reach>0);
  }
});

test('翻牌報表的牌局要播到翻牌，主角的底牌確實沿著翻前行動抵達',async()=>{
  const {compile}=await import('./study/course/compile.js');
  const {range}=await import('./study/content/flop/short-report-study.js');
  const {replay}=await import('./study/notation.js');
  const {default:reports}=await import('./study/matchups.json',{with:{type:'json'}});
  for(const draft of lessons){
    const {id,holding,nodeIds,flopLead}=compile(draft);
    if(!flopLead){
      assert.ok(nodes[nodeIds[0]].board,id);
      assert.ok(suitDecision(nodeIds[0],holding)?.reach>0,id);
      continue;
    }
    const {line,depth,board,hero}=flopLead;
    assert.equal(board.length,6,id);
    const oop=replay({...flopLead,line:[line[0]]}).next;
    assert.equal(replay(flopLead).next,flopLead.actor,id);
    assert.deepEqual(line.slice(1),[flopLead.actor===oop?'':'X',''],id);
    const report=reports.find(m=>m.line===line[0]&&m.depth===depth);
    assert.ok(report,id);
    assert.equal(oop,report.oop.actor,id);
    if(line[1])assert.equal(flopLead.actor,report.ip.actor,id);
    const reverse=holding.slice(2)+holding.slice(0,2);
    assert.ok(range(report,hero,board).some(r=>[holding,reverse].includes(r.combo)),id);
    if(id==='ring-single-value-ace')assert.deepEqual([hero,depth,board,holding],['CO',35,'Ah7d2c','AsTs']);
    if(id==='fifty-low')assert.deepEqual([hero,report.defender,board],['HJ','SB','8d7h3h']);
  }
});

test('面對 c-bet 或過牌加注時，動畫要包含剛才對手的下注',async()=>{
  const {compile}=await import('./study/course/compile.js');
  for(const [id,seat,line] of [['core-blinds-ip','BB','X-R1.9'],['family-king','BTN','X-R1.15-R3.8']]){
    const n=nodes[compile(byId(id)).nodeIds[0]];
    assert.deepEqual([n.actor,n.line[1]],[seat,line],id);
  }
});

test('switching flop tabs never inserts or removes an equity chart above the matrix',()=>{
  const mixed=[];
  for(const {id,sections} of lessons)for(const {range} of sections){
    if(!range||range.allInReply)continue;
    if(new Set(range.ids.map(key=>Boolean(nodes[key].board))).size>1)mixed.push([id,range.label]);
  }
  assert.deepEqual(mixed,[]);
});

test('跨系列牌例連回相同的決策者、位置與價格，避免只因牌面相同就去別張圖',()=>{
  for(const [sourceId,guide,id] of [
    ['same-flop-jack','family-jack','c30-LJ-Jd5h3h-X'],
    ['core-middle-deep-trap','lj-reopened-aces','c30-LJ-9h7h3d-X-vs-R4p75'],
    ['equity-draw','reply-faces','c30-LJ-Ad6s2h-XB'],
    ['postrange-draw','core-three-oop','c30-BB3-7d6c5c-B'],
    ['reply-check-raise','core-blinds-ip','c30-BTN-7d6c5c-XB'],
    ['middle-flat-two-tens','middle-flat-five-raises','srp35-hj-co-QhTd4h-X'],
    ['middle-flat-ace-jack','middle-flat-five-raises','srp35-hj-co-QhTd4h-vs-R5p75'],
    ['middle-flat-two-backdoors','same-board-two-more-queens','srp35-lj-co-QhTd4h-vs-R1p4'],
  ]){
    const lesson=byId(guide),source=sourceById.get(sourceId).lesson;
    const assigned=lesson.sources.some(s=>s===sourceId||
      s.startsWith('@')&&seriesByKey.get(s.slice(1)).list.some(v=>v.id===sourceId));
    assert.ok(assigned,sourceId);
    const section=lesson.sections[casePassage(lesson,source)-1];
    assert.ok(section?.range?.ids.includes(id)&&source.nodeIds.includes(id),sourceId);
  }
});

test('舊報表的牌例按實際翻牌結構分類，回到說明該比較的圖',()=>{
  for(const [id,guide] of [
    ['ring-single-under-seven','family-aceDry'],
    ['ring-single-close-aces','family-aceWet'],
    ['ring-single-second-queen','family-king'],
    ['ring-single-four-king','family-broad'],
    ['ring-single-nine-cut','family-jack'],
    ['ring-single-change-eight','family-small'],
    ['ring-single-off-jack','family-pairHigh'],
    ['ring-single-short-nine','family-pairLow'],
    ['ring-single-last-ten','family-trips'],
    ['ring-single-red-five','family-mono'],
    ['ring-single-king-end','family-run'],
    ['ring-single-same-straights','family-gap1'],
    ['ring-single-little-six','family-gap2'],
  ]){
    const source=sourceById.get(id).lesson,lesson=byId(guide);
    const assigned=lesson.sources.some(s=>s===id||s.startsWith('@')&&seriesByKey.get(s.slice(1)).list.some(v=>v.id===id));
    assert.ok(assigned,id);
    assert.equal(classify(source.flopLead.board.match(/../g)),lesson.family,id);
    const s=lesson.sections[casePassage(lesson,source)-1];
    assert.ok(s?.chart&&source.sections.some(old=>old.chart?.rows===s.chart.rows),id);
  }
});

test('同一種順子，可能是整段保留、混合開池，或兩家都沒有',()=>{
  const open=nodes['c17-UTG+1'],flat=nodes['d100-UTG-UTG+1-2'];
  const played=(n,key,code)=>n.hands[key].freq[n.actions.findIndex(a=>a.code===code)];
  assert.equal(played(open,'KQo','R2'),1);
  assert.equal(played(open,'87s','R2'),0);
  const count=4*played(open,'Q8s','R2');
  assert.equal(count,1.4);
  const run=byId('family-run').sections.find(s=>s.explains?.includes('ring-single-king-end'));
  assert.ok(run.paragraphs.some(p=>p.includes('Q8s')&&p.includes(String(count))));
  assert.equal(played(flat,'64s','C')+played(nodes['c100-UTG'],'64s','R2.3'),0);
  assert.ok(played(flat,'54s','C')>.2);
});

test('研究翻牌報表從首局第一次下注的位置打開，不把防守或重加注當成主動下注',async()=>{
  const {lessonStudy}=await import('./study/lesson-study.js');
  const {compile}=await import('./study/course/compile.js');
  const {default:reports}=await import('./study/matchups.json',{with:{type:'json'}});
  for(const [id,side,actor] of [
    ['utg-threebet-nines','oop','UTG'],['ring-three-small-wheel','ip','LJ'],
    ['core-blinds-ip','ip','BTN'],['priced-three-ten-eight','oop','BB'],
    ['ring-four-rare-kings','oop','SB'],['ring-four-backdoor-king','ip','BB'],
    ['lj-reopened-aces','ip','LJ'],
  ]){
    const lesson=compile(byId(id)),n=nodes[lesson.nodeIds[0]],m=lesson.matchup;
    const row=reports.find(r=>r.line===n.line[0]&&r.depth===n.depth);
    assert.equal(row?.[side].actor,actor,id);
    assert.deepEqual(m,{depth:row.depth,pot:row.pot,opener:row.opener,defender:row.defender,role:side},id);
    const study=lessonStudy(lesson);
    assert.equal(study.report,['report',n.depth,row.pot,row.opener,row.defender,side,'all'].join('/'));
    assert.deepEqual(study.controls.matchup,m);
  }
  // A limp or a different open size must not inherit an ordinary SRP by position alone.
  for(const id of ['blind-flop-pair','middle-nines-block','family-pairHigh']){
    assert.equal(byId(id).matchup,undefined,id);
  }
});


test('從報表回到手牌，不能只用四個牌面的平均下注率推論 QT 和 76 怎麼打',()=>{
  const guide=byId('report-first-size');
  const section=id=>guide.sections[casePassage(guide,sourceById.get(id).lesson)-1];
  const freq=(id,combo)=>suitDecision(id,combo).freq[nodes[id].actions.findIndex(a=>a.code==='X')];
  for(const [id,combo,a,b] of [
    ['flop-depth-gaps','QcTc','Jh9d7c','Th8d7c'],
    ['flop-depth-seven','7d6d','Jd5h3h','9h7h3d'],
  ]){
    const grid=section(id)?.range;
    assert.ok(grid,id);
    const rate=(d,board)=>{
      const k=grid.ids.find(x=>nodes[x].board===board&&nodes[x].depth===d&&nodes[x].actor==='BTN');
      assert.ok(k,board);
      return freq(k,combo);
    };
    assert.ok(rate(20,a)>rate(50,a)+.5);
    assert.equal(rate(20,a)>rate(20,b),combo==='QcTc');
  }
  const [rare,common]=section('rare-fourbet').range.ids.map(id=>nodes[id]);
  assert.ok(rare.actions.find(a=>a.code==='R18').freq<.00011);
  assert.ok(common.actions.find(a=>a.code==='R22').freq>.026);
  assert.ok(common.hands.AKs.freq[common.actions.findIndex(a=>a.code==='R22')]>.99);
});

test('非盲位平跟，辨認哪一家靠不同花牌多出頂兩對、最大順，及過牌加注時分母怎麼改變',()=>{
  const cases=[
    ['core-board-cold-call','opener-btn-ace-nine','A9o','c60-HJ','d60-HJ-BTN-2'],
    ['core-board-cold-call','opener-btn-straight','J9o','c80-CO','d80-CO-BTN-2'],
    ['core-board-cold-call','opener-btn-two-pair','KQo','c100-HJ','d100-HJ-BTN-2'],
    ['short-report-jacks','deep-flat-queens','KK','c80-HJ','d80-HJ-CO-2'],
    ['short-report-jacks','short-report-straight','KQo','d20-LJ-HJ-2','d80-LJ-HJ-2'],
    ['short-report-jacks','deep-flat-broadway','QJo','d80-LJ-HJ-2','c80-LJ'],
  ];
  for(const [name,src,hand,a,b] of cases){
    const guide=byId(name);
    const grid=guide.sections[casePassage(guide,sourceById.get(src).lesson)-1]?.range;
    assert.equal(grid?.hand,hand,src);
    assert.ok([a,b].every(id=>grid.ids.includes(id)),src);
  }
  const guide=byId('core-board-cold-call');
  const [start,stab,reply]=guide.sections[casePassage(guide,sourceById.get(guide.id).lesson)-1].range.ids;
  assert.equal(nodes[start].actor,'HJ');
  assert.equal(nodes[stab].actor,'BTN');
  assert.equal(nodes[reply].line[1],'X-R1.35');
  assert.ok(suitDecision(start,'QsQc').freq[0]<.71);
  const call=nodes[reply].actions.findIndex(a=>a.code==='C');
  assert.ok(suitDecision(reply,'QsQc').freq[call]<.04&&suitDecision(reply,'AsAd').freq[call]>.61);
});
