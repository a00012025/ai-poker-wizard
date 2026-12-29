import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,routeByKey} from './study/catalog.js';
import {lessons} from './study/course/preflop/index.js';
import nodes from './study/data.js';
import {distribution} from './study/course/preflop/evidence.js';

const sections=chapters.filter(c=>['1','2'].includes(c.key)).flatMap(c=>c.units);
const books=routeByKey.get('preflop').topics;
const primary=sections.map(u=>u.list[0].id);
const byId=new Map(lessons.map(l=>[l.id,l]));
const originals=l=>l.additional?l.sources:[l.id,...l.sources];
const origin=new Map(lessons.flatMap(l=>originals(l).map(id=>[id,l.id])));
const matrix=(l)=>l.sections.flatMap(s=>s.range?.ids??[]);

test('每個 Chip EV 翻前舊網址只對應一篇新課，14 個核心決策都有主課',()=>{
  const before=new Set([...sections,...books].flatMap(u=>u.list.map(l=>l.id)));
  assert.equal(before.size,841);
  assert.equal(primary.length,14);
  assert.equal(byId.size,lessons.length);
  const seen=new Map();
  for(const l of lessons){
    assert(primary.includes(l.unit),l.id);
    if(l.additional)assert(!before.has(l.id),l.id);
    for(const id of originals(l)){
      assert(!seen.has(id),id+' appears in '+seen.get(id)+' and '+l.id);
      seen.set(id,l.id);
    }
  }
  assert.deepEqual(new Set(origin.keys()),before);
  for(const id of primary)assert.equal(byId.get(id)?.unit,id);
});

test('對稱開池按位置、牌型、深度和尺寸分四課，25bb squeeze 按六種決策重編',()=>{
  const targets=list=>new Set(list.map(l=>origin.get(l.id)));
  assert.equal(targets(sections.find(s=>s.key==='rfi').list).size,4);
  const quarter=books.filter(b=>b.key.startsWith('squeeze-quarter-')).flatMap(b=>b.list);
  assert.equal(quarter.length,38);
  assert.equal(targets(quarter).size,6);
});

test('小盲面對開池要能換開池者並對照全下後兩家各自的回應',()=>{
  const l=byId.get('core-open');
  const ids=matrix(l);
  for(const seat of ['CO','UTG']){
    const baseline='d30-'+seat+'-SB-';
    for(const key of ['2','3jam'])assert(ids.includes(baseline+key),baseline+key);
    assert.equal(nodes[baseline+'3jam'].actor,seat);
  }
});

test('範圍圖和比較圖須能對到已收錄的決策與數值，換深度不會出現無資料的預選牌',()=>{
  for(const l of lessons){
    assert.ok(new Set(matrix(l).map(id=>nodes[id].actor)).size>=2,l.id+' 須對照雙方範圍');
    for(const {range,chart,comparison,paragraphs} of l.sections){
      for(const f of [range,chart,comparison].filter(Boolean))
        assert((f.after??0)<paragraphs.length,l.id+' figure falls outside paragraph list');
      if(range){
        assert.equal(range.labels.length,range.ids.length,l.id);
        for(const id of range.ids){
          const n=nodes[id];
          assert.equal(n?.street,'preflop',l.id+' '+id);
          assert(n.hands[range.hand]?.reach>0,l.id+' '+id+' '+range.hand);
        }
      }
      if(chart)for(const [,v] of chart.rows)assert(Number.isFinite(v),l.id);
      if(comparison)for(const [,values] of comparison.rows){
        assert.equal(values.length+1,comparison.columns.length,l.id);
        assert(values.every(v=>v>=0&&Number.isFinite(v)&&(comparison.unit==="組"||v<=1.0001)),l.id);
      }
    }
  }
});

test('首課能用同一手牌從 UTG 換位置、再比較不同深度',()=>{
  const l=byId.get('core-rfi');
  assert.equal(l.nodeIds[0],'c30-UTG');
  assert.equal(l.focus,'A9o');
  assert(l.sections[0].openingGrid);
  assert(l.sections.at(-1).depthTrack);
});

test('跟注全下是跟注，不可和自己主動全下一起計入',()=>{
  const rows=distribution('面對加注',{小盲:'d30-CO-SB-2',CO:'d30-CO-SB-3jam'},{跟注:'call',全下:'jam'},'').rows;
  assert.deepEqual(rows[1][1],[nodes['d30-CO-SB-3jam'].actions[1].freq,0]);
  assert.equal(rows[0][1][1],nodes['d30-CO-SB-2'].actions[3].freq);
});

test('50bb LJ 全下後同時呈現 HJ 棄牌和跟注時的 BTN 回應，不混用兩個範圍',()=>{
  const l=byId.get('field-squeeze-ten');
  assert(l);
  const alternatives=l.sections.find(s=>s.range?.ids.includes('course-sq50-btn'));
  assert(matrix(l).includes('course-sq50-hj'));
  assert.deepEqual(alternatives.range.ids,['course-sq50-btn','course-sq50-btn-multi']);
  const blockers=l.sections.find(s=>s.comparison?.unit==='組').comparison;
  assert.deepEqual(blockers.rows,[['ATs',[30.192,27.744]],['AJs',[29.056,29.604]]]);
  assert.deepEqual(l.sections.find(s=>s.comparison?.columns?.length===4).comparison.rows.map(([,values])=>values.map(v=>Math.round(1e4*v))),[
    [3127,3055,1904],[3320,3008,2077]
  ]);
});

test('非對稱小盲的三十五個情境都能回到各自的主課，大小盲和開池者的角色不能混用',()=>{
  const ids=books.filter(g=>['moved-small-suited-ten','moved-small-sevens','moved-small-fifteen','moved-blind-four','third-short-connectors'].includes(g.key))
    .flatMap(g=>g.list.map(a=>a.id));
  ids.push('core-asym-blind-limp','core-asym-blind-raise','core-blind-last-three');
  const mapped=new Set();
  for(const key of ids){
    const l=byId.get(origin.get(key));
    assert.ok(l,key);
    assert(['core-chip-open','core-chip-bvb-preflop'].includes(l.unit),key);
    mapped.add(l);
  }
  for(const l of mapped){
    const roles=new Set(matrix(l).map(key=>nodes[key].actor));
    assert(roles.has('SB')&&roles.size>1,l.id);
    if(l.unit==='core-chip-bvb-preflop')assert(roles.has('BB'),l.id);
  }
});

test('PKO 大盲比較 88 和 TT 時，能回到同桌看 BTN 的 Q9s、T9s 與 99 如何回應兩個尺寸',()=>{
  const bb=nodes['p25-BB-BTN'];
  const part=byId.get('icm-big-blind').sections.find(s=>s.range?.hand==='Q9s');
  assert.ok(part);
  const {ids}=part.range;
  assert.equal(ids.length,2);
  const [small,jam]=ids.map(id=>nodes[id]);
  for(const [n,size] of [[small,8],[jam,32]]){
    assert.equal(n.actor,'BTN');
    assert.equal(n.line[0],bb.line[0]+'-R'+size);
    assert.deepEqual(n.stacks,bb.stacks);
    assert.deepEqual(n.bounties,bb.bounties);
  }
  const freq=(n,h,code)=>n.hands[h].freq[n.actions.findIndex(a=>a.code===code)];
  for(const h of ['Q9s','T9s']){
    assert.equal(freq(small,h,'C'),1);
    assert.equal(freq(jam,h,'F'),1);
  }
  assert.equal(freq(jam,'99','C'),1);
  assert.equal(freq(bb,'88','R32'),1);
  assert.equal(freq(bb,'TT','R8'),1);
  assert.deepEqual(part.chart.rows.map(r=>r[1]),[-.01985,.00013,.02126,-.01914,-.13981]);
});

test('極短碼的最小加注保留 8bb 與 9bb 同一位置的回應，避免把未入池誤讀成小盲已跟注',()=>{
  const range=byId.get('short-flat-fives').sections.find(s=>s.range?.hand==='JTs')?.range;
  assert(range);
  const calls=range.ids.map(id=>nodes[id]).map(n=>{
    assert.equal(n.actor,'SB');
    assert.equal(n.line[0],'F-F-F-F-R2-F');
    return n.hands.JTs.freq[n.actions.findIndex(a=>a.code==='C')];
  });
  assert.deepEqual(calls,[1,0]);
});

test('40bb 比較 HJ 開池後哪一家平跟。BTN 平跟時大盲 88 剩下的頻率都是非全下加注',()=>{
  const range=byId.get('core-squeeze-sixes').sections.find(s=>s.range?.hand==='88')?.range;
  assert(range);
  assert.deepEqual(range.ids.map(id=>nodes[id].line[0]),[
    'F-F-F-R2.3-C-F-F','F-F-F-R2.3-F-C-F','F-F-F-R2.3-F-F-C'
  ]);
  const btn=nodes[range.ids[1]];
  assert.equal(btn.actor,'BB');
  const ev=code=>btn.hands['88'].ev[btn.actions.findIndex(a=>a.code===code)];
  assert.equal(ev('RAI'),ev('R9.3'));
  assert(ev('RAI')>ev('C')+0.68);
});

test('小盲先平跟後面對大盲擠壓，分開 BTN 已棄牌和 BTN 已全下的回應',()=>{
  const multi=byId.get('squeeze-return-kings').sections.find(s=>s.range?.hand==='AA').range;
  const after=nodes[multi.ids[1]];
  assert.deepEqual(Object.keys(after.hands).filter(h=>after.hands[h].freq[1]>0),['AA']);
  const blind=byId.get('squeeze-return-king-eight').sections.find(s=>s.range?.ids.includes('sq30-BTN-SB-BB-raise-F')).range;
  const deep=blind.ids.map(id=>nodes[id]).find(n=>n.depth===50);
  assert(deep);
  assert.equal(deep.actor,'SB');
  assert(deep.hands.A8o.freq[0]>0.99);
  assert(deep.hands.A8s.freq[1]>0.99);
});

test('比較大盲的 3bet、隔離和冷推，牌表應分得出行動者與對手，並保留關鍵手牌',()=>{
  const cases=[
    ['core-defence-opener-six','K6s',['BB','CO','BTN']],
    ['cold-wheel','A5s',['BB','CO','LJ']],
    ['moved-big-sixteen','A9o',['BB','UTG','UTG+1']],
    ['moved-big-jack-eight','K8o',['BB','HJ','BTN']],
    ['moved-big-isolate-fives','55',['SB','BB','CO','BTN']],
  ];
  for(const [id,hand,players] of cases){
    const l=byId.get(id);
    const visible=new Set(matrix(l).map(node=>nodes[node].actor));
    for(const seat of players)assert(visible.has(seat),id+' '+seat);
    const grid=l.sections.find(s=>s.range?.hand===hand)?.range;
    assert(grid,id+' '+hand);
    for(const key of grid.ids)assert(nodes[key].hands[hand].reach>0,id+' '+key+' '+hand);
  }
});

test('30bb 大盲的同花 K 比較要顯示 K8s、K7s 的全下頻率，不能取到 ATo 的 EV',()=>{
  const {sections}=byId.get('core-structure-big-shoves');
  const pair=sections.find(s=>s.paragraphs.some(p=>p.includes('K8s')&&p.includes('K7s')));
  const expected=['K8s','K7s'].flatMap(hand=>['CO','BTN'].map(pos=>{
    const n=nodes['c30-BB-'+pos];
    const jam=n.actions.findIndex(a=>a.code==='RAI');
    return [hand+' 對 '+pos,100*n.hands[hand].freq[jam]];
  }));
  assert.equal(pair.chart.unit,'%');
  assert.deepEqual(pair.chart.rows,expected);
});

test('25bb CO 開池，大盲面對小盲跟注的 squeeze 少於棄牌。切到小盲全下後，T9s 不能再推',()=>{
  const range=byId.get('core-defence-sb-depth').sections.find(s=>s.range?.ids.some(id=>nodes[id].actor==='BB'))?.range;
  assert.ok(range);
  const [flat,jam]=range.ids.map(id=>nodes[id]);
  assert.equal(flat.actor,'BB');
  assert.equal(flat.depth,25);
  assert.equal(flat.line[0],'F-F-F-F-R2.1-F-C');
  assert.equal(jam.line[0],'F-F-F-F-R2.1-F-RAI');
  const action=(n,code)=>n.actions.findIndex(a=>a.code===code);
  assert.ok(flat.actions[action(flat,'RAI')].freq<flat.actions[action(flat,'F')].freq);
  assert.equal(range.hand,'T9s');
  assert.equal(flat.hands[range.hand].freq[action(flat,'RAI')],1);
  assert.equal(jam.hands[range.hand].freq[action(jam,'F')],1);
});

test('25bb UTG+1 開池後，推比平跟少約 0.13bb 的是 BTN 的 KQs，LJ 的 KJs 只差 0.009bb',()=>{
  const part=byId.get('core-field-first').sections.find(s=>s.chart?.rows.some(([name])=>name==='LJ KQs'));
  assert.ok(part);
  const hands=['KQs','KJs'];
  assert.deepEqual(part.range.ids,['d25-UTG+1-LJ-2','d25-UTG+1-BTN-2']);
  assert.equal(part.chart.unit,'bb');
  const expected=part.range.ids.flatMap(id=>hands.map(hand=>{
    const n=nodes[id];
    const value=code=>n.hands[hand].ev[n.actions.findIndex(a=>a.code===code)];
    return [n.actor+' '+hand,+(value('RAI')-value('C')).toFixed(3)];
  }));
  assert.deepEqual(part.chart.rows,expected);
});

test('2–5bb 開池分清 BTN 先推和 BB 跟注，換到 UTG+1 的 4、5bb 須對上另一組跟注範圍',()=>{
  const l=byId.get('core-short-rfi-micro');
  const visible=new Set(matrix(l));
  for(const [seat,depths] of [['BTN',[2,3,4,5]],['UTG+1',[4,5]]]){
    for(const d of depths){
      const opener='c'+d+'-'+seat,caller='c'+d+'-BB-'+seat;
      assert.ok(visible.has(opener),opener);
      assert.ok(visible.has(caller),caller);
      const start=nodes[opener],end=nodes[caller];
      assert.equal(start.actor,seat);
      assert.equal(end.actor,'BB');
      assert.deepEqual(end.actions.map(a=>a.code),['F','C']);
      assert.equal(end.line[0],start.line[0]+'-RAI'+'-F'.repeat(seat==='BTN'?1:5));
      if(seat==='BTN'&&d===2){
        assert.equal(start.hands['65s'].freq[1],0);
        assert.equal(start.hands.T8o.freq[1],1);
        assert.equal(end.hands['72o'].freq[1],1);
      }
    }
  }
});

test('CO 開池後兩種深度的 4bet jam，對照大盲跟注範圍前要保留各自的 3bet 尺寸',()=>{
  const l=byId.get('core-rfi-deep');
  const hero=l.sections.find(s=>s.range?.hand==='AQo')?.range;
  const replies=l.sections.find(s=>s.range?.hand==='AJs')?.range;
  assert.ok(hero&&replies);
  assert.equal(hero.ids.length,2);
  assert.deepEqual(replies.ids,hero.ids.map(id=>id+'-RAI'));
  for(const [i,id] of hero.ids.entries()){
    const begin=nodes[id],end=nodes[replies.ids[i]];
    assert.equal(begin.actor,'CO');
    assert.equal(end.actor,'BB');
    assert.equal(end.line[0],begin.line[0]+'-RAI');
    assert.equal(begin.line[0],'F-F-F-F-R2.3-F-F-'+['R9.2','R11.5'][i]);
    assert.equal(begin.hands.AQo.freq.at(-1),i?0:1);
    assert.equal(end.hands.AJs.freq[1],i?0:1);
    assert.ok(end.hands.AJs.reach>0);
  }
});

test('非對稱碼量，固定 BTN 25bb 和 BB 45bb。SB 10bb 時 BTN 的 44 全下，T9s 從 SB 15bb 開始全下',()=>{
  const lesson=byId.get('core-asym-small-blind-open');
  const open=lesson.sections.find(s=>s.range?.hand==='44'&&nodes[s.range.ids[0]].actor==='BTN');
  const small=lesson.sections.find(s=>s.range?.hand==='T9s');
  const expected=[[0,1],[0.4276,0.5724],[0.8992,0.1008]];
  assert.ok(open.comparison);
  assert.deepEqual(open.comparison.rows.map(([,values])=>values),expected);
  for(let i=0;i<3;i++){
    const o=nodes[open.range.ids[i]],s=nodes[small.range.ids[i]];
    assert.deepEqual(s.stacks,o.stacks);
    assert.deepEqual(o.stacks.slice(-3),[25,10+5*i,45]);
    assert.deepEqual(o.hands['44'].freq.slice(1),expected[i]);
    const value=code=>s.hands.T9s.ev[s.actions.findIndex(a=>a.code===code)];
    assert.equal(value('RAI')>value('C'),i>0);
  }
});

test('舊牌例重組成多桌比較時，第一個桌面仍要從正文開場的座位和碼量開始',async()=>{
  const {compile}=await import('./study/course/compile.js');
  const scenarios=[
    ['core-short-rfi-ace-nine','LJ',10,'A9o','F-F-R2-F-F-RAI-F-F'],
    ['short-return-twenty','UTG',17,'ATs','R2-F-F-RAI-F-F-F-F'],
    ['short-return-queen-hijack','UTG',25,'ATs','R2.1-RAI-F-F-F-F-F-F'],
    ['core-field-four','UTG+1',100,'TT','R2.3-R8-F-F-F-F-F-F-RAI'],
    ['last-price-nine','BTN',20,'A9s','F-F-R2-F-F-R5-F-F-RAI'],
    ['last-price-higher','CO',80,'TT','R2.3-F-F-F-R8-F-F-F-RAI'],
    ['deep-return-small-four','UTG',60,'AA','R2.3-F-F-F-F-R7.5-F-F'],
    ['three-button-price','BTN',10,'K8o','F-F-F-F-F-R2-F-RAI'],
    ['moved-field-queen-back','HJ',30,'AQo','F-F-F-R2-F-F-R6.5-F'],
    ['squeeze-quarter-price','BB',25,'KJs','R2.1-F-F-C-F-F-F'],
    ['squeeze-quarter-ten-block','BTN',25,'TT','F-R2.1-F-C-R7.1'],
    ['squeeze-quarter-twice','HJ',25,'99','F-R2.1-F-C-R7.1-F-F-F-F'],
    ['squeeze-quarter-open-stays','CO',25,'AQo','F-R2.1-F-C-R7.1-F-F-F-F-RAI'],
    ['squeeze-return-king-eight','BTN',20,'A8o','F-F-F-F-F-R2-C-R6'],
    ['squeeze-small-two-eights','SB',30,'88','F-F-R2.1-C-F-F'],
    ['core-field-squeeze-price','BB',40,'AJo','F-F-F-F-F-R2.3-C'],
    ['squeeze-thirty-five-ten','BB',30,'T9s','F-F-F-R2.1-F-C-F'],
    ['squeeze-deep-field-king-ten','HJ',60,'KTs','R2.3-F-C'],
    ['hundred-squeeze-deuces','BTN',60,'JTs','F-R2.3-C-F-F'],
    ['open-blind-depth','SB',40,'AA','F-F-F-F-F-F'],
    ['limp-eight-price','SB',10,'JTs','F-F-F-F-F-F-C-R2.5'],
    ['core-bvb-limp-ace-king','BB',50,'AJo','F-F-F-F-F-F-C-R6-R14'],
    ['blind-bounty','SB',30,'AQo','F-F-F-F-F-F-R3.5-RAI'],
    ['core-chip-bb','BB',15,'96o','R2-F-F-F-F-F-F'],
    ['core-chip-threebet','BTN',20,'A5s','F-F-F-F-F-R2-F-RAI'],
    ['moved-big-nine-six','BB',18,'96o','F-F-F-F-R2-F-F'],
    ['core-asym-short-squeeze','SB',10,'ATo','F-F-F-F-R2-C'],
    ['squeeze-flat-eights','HJ',25,'88','F-R2-C'],
    ['icm-big-blind','BB',30,'96o','R2.1-F-F-F-F-F-F'],
    ['core-asym-isolate-eight','CO',17,'A8o','F-F-F-RAI'],
    ['single-level-nines','BB',20,'99','R2-F-F-F-F-F-F'],
    ['core-structure-big-deep','BB',50,'A2o','F-F-F-F-F-R2.3-F'],
    ['utg-flat','UTG+1',30,'KQo','R2.1'],
    ['tiny-price-six-jack','UTG+1',6,'QJo','F-R2-F-F-F-F-RAI-F'],
    ['tiny-price-seven-ace','LJ',7,'A7o','F-F-R2-F-RAI-F-F-F'],
    ['tiny-price-button-ten','BTN',8,'T9o','F-F-F-F-F-R2-F-RAI'],
    ['core-chip-short-rfi','BTN',12,'98s','F-F-F-F-F'],
    ['core-asym-cutoff-depth','CO',64,'22','F-F-F-F'],
    ['core-asym-last-orbit','CO',4,'Q4o','F-F-F-F'],
    ['single-moved-queen-jack','HJ',23,'QTs','F-F-F'],
  ];
  for(const [id,seat,stack,hand,line] of scenarios){
    const article=compile(byId.get(id));
    const node=nodes[article.nodeIds[0]];
    assert.deepEqual([node.actor,node.stacks[node.positions.indexOf(node.actor)],article.focus,node.line[0]],
      [seat,stack,hand,line],id);
    assert.ok(node.hands[hand]?.reach>0,id);
  }
});

test('從另一桌的決策開始播放，原牌例的其他決策仍依原順序保留',async()=>{
  const {compile}=await import('./study/course/compile.js');
  const {source}=await import('./study/course/review-tools.js');
  const id='core-field-four';
  const previous=source(id).nodeIds;
  const opening='br-d100-UTG-UTG+1-2-R8-F-F-F-F-F-F-RAI';
  const guide=compile(byId.get(id));
  assert.equal(guide.nodeIds[0],opening);
  assert.deepEqual(guide.nodeIds.filter(key=>previous.includes(key)),previous);
  assert.equal(new Set(guide.nodeIds).size,guide.nodeIds.length);
});

test('非對稱開池的 BB 回應要配到同一桌，LJ 12bb 的 QJo 面對直接推跟面對 2bb 方向相反',()=>{
  const cases=[
    ['core-chip-rfi',['f8051-BTN','f7941-BTN','f7949-BTN'],['RAI']],
    ['core-chip-short-rfi',['as20-BTN','f7965-BTN'],['R2','RAI']],
    ['single-moved-switch',['f7803-UTG+1','f7923-UTG+1'],['R2']],
    ['single-moved-queen-jack',['f8055-LJ'],['R2','RAI']],
  ];
  for(const [id,openers,actions] of cases){
    const charts=matrix(byId.get(id));
    for(const opener of openers){
      assert.ok(charts.includes(opener),id+' '+opener);
      const {line,stacks,actor,positions}=nodes[opener];
      for(const action of actions){
        const toBB=line[0]+'-'+action+'-F'.repeat(positions.length-positions.indexOf(actor)-2);
        const reply=charts.map(key=>nodes[key]).find(n=>n.actor==='BB'&&n.line[0]===toBB&&n.stacks.every((s,i)=>s===stacks[i]));
        assert.ok(reply,id+' '+opener+' '+action);
        if(actor==='LJ'){
          const hand=reply.hands.QJo;
          assert.equal(hand.freq[action==='R2'?1:0],1);
          assert.equal(hand.ev[1]>0,action==='R2');
          for(const h of ['AQo','AJo','A9o'])assert.equal(reply.hands[h].freq[0],0);
        }
      }
    }
  }
});

test('HJ 對 CO 的 30bb 反推案例，文內的 3bet 尺寸要對得上 AJo 和 ATo 的實際決策',()=>{
  const {sections}=books.flatMap(t=>t.list).find(l=>l.id==='hj-co-ace');
  const text=sections.find(s=>s.paragraphs.some(p=>p.includes('0.894bb'))).paragraphs.join(' ');
  const {actions,hands}=nodes['d30-HJ-CO-2'];
  const sizes=actions.filter((a,i)=>a.code.startsWith('R')&&!a.jam&&hands.AJo.freq[i]&&hands.ATo.freq[i]).map(a=>a.code.slice(1));
  assert.deepEqual([...new Set([...text.matchAll(/加到 ([\d.]+)bb/g)].map(m=>m[1]))],sizes);
});

test('翻前分界｜30bb 的 87s 不直接推，3bet 後面對 BTN 全下卻每次跟注',()=>{
  const lesson=byId.get('core-structure-big-shoves');
  const {range}=lesson.sections.find(s=>s.range?.hand==='87s')??{};
  assert.ok(range);
  const [open,jam]=range.ids.map(id=>nodes[id]);
  assert.equal(jam.line[0],open.line[0]+'-R8.2-RAI');
  assert.equal(open.hands['87s'].freq[open.actions.findIndex(a=>a.jam)],0);
  assert.equal(jam.hands['87s'].freq[1],1);
  const [fold,call]=jam.hands['87s'].ev;
  assert.equal(+(call-fold).toFixed(3),1.405);
});

test('翻前分界｜10bb 小盲已補盲後，32s 與 43s 面對加到 2.5bb 的回應不同',()=>{
  const ids=matrix(byId.get('core-bvb-tree'));
  assert.ok(ids.includes('bc10-C-R2.5'));
  const {hands}=nodes['bc10-C-R2.5'];
  assert.equal(hands['32s'].freq[0],1);
  assert.equal(hands['43s'].freq[1],1);
  assert.equal(hands['32s'].ev[1],-0.06);
  assert.equal(hands['43s'].ev[1],0.069);
});

test('翻前分界｜6、8、9bb 推 22 的比較圖要呈現被跟注後的權益和全下相對平跟的收益',()=>{
  const charts=byId.get('blind-two-deuces').sections.flatMap(s=>s.chart?[s.chart]:[]);
  const values=unit=>charts.filter(c=>c.unit===unit).map(c=>Object.fromEntries(c.rows));
  assert.ok(values('%').some(c=>c['6bb']===36.4&&c['9bb']===26.07));
  assert.ok(values('bb').some(c=>c['6bb']===-0.12&&c['8bb']===0.117&&c['9bb']===0.087));
});

test('翻前分界｜17bb SB 的 A2o 推、A2s 補盲，加深到 20bb，BB 的 A2s 不能再跟',()=>{
  const ids=matrix(byId.get('blind-ace-deuce'));
  for(const id of ['c17-SB','c20-SB','bc17-RAI','bc20-RAI'])assert.ok(ids.includes(id),id);
  assert.equal(nodes['c17-SB'].hands.A2o.freq.at(-1),1);
  assert.equal(nodes['c17-SB'].hands.A2s.freq[1],1);
  assert.deepEqual([17,20].map(d=>nodes['bc'+d+'-RAI'].hands.A2s.ev[1]),[0.726,-0.392]);
});

test('翻前分界｜80bb BB 拿 KJo 面對小盲 limp 再加到 11bb 與 18bb，後者才會棄牌',()=>{
  const lesson=byId.get('open-blind-depth');
  const {range}=lesson.sections.find(s=>s.range?.hand==='KJo')??{};
  assert.ok(range);
  const replies=range.ids.map(id=>nodes[id]);
  assert.deepEqual(replies.map(n=>n.pot),[15.5,22.5]);
  assert.deepEqual(replies.map(n=>n.hands.KJo.freq[0]),[0,0.73]);
  assert.deepEqual(replies.map(n=>n.hands.KQo.freq[0]),[0,0]);
});

test('翻前分界｜10bb 的 44 加到 4bb 再跟注全下，12bb 則直接推',()=>{
  const ids=matrix(byId.get('core-bvb-isolate'));
  for(const id of ['c10-BB-limp','c12-BB-limp','bc10-C-R4-RAI'])assert.ok(ids.includes(id),id);
  assert.equal(nodes['c10-BB-limp'].hands['44'].freq[2],1);
  assert.equal(nodes['c12-BB-limp'].hands['44'].freq.at(-1),1);
  assert.equal(nodes['bc10-C-R4-RAI'].hands['44'].ev[1],2.677);
});

test('跨碼量的盲戰範圍圖預設選到正文正在討論的玩家和決策',()=>{
  const examples=[
    ['blind-two-deuces','J8s','SB',9,'R2-RAI'],
    ['blind-ace-deuce','A2s','SB',17,'F'],
    ['blind-ace-deuce','A2o','BB',17,'F-RAI'],
  ];
  for(const [id,hand,actor,depth,action] of examples){
    const {range}=byId.get(id).sections.find(s=>s.range?.hand===hand);
    const node=nodes[range.ids[range.index??0]];
    assert.equal(node.actor,actor);
    assert.equal(node.depth,depth);
    assert.ok(node.line[0].endsWith(action));
  }
});
