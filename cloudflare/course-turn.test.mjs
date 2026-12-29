import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chapters,routeByKey,seriesByKey} from './study/catalog.js';
import nodes from './study/data.js';
import {suitDecision} from './study/suit-decisions.js';
import {jointDeal} from './study/deal-mass.js';
import {rangeData} from './study/course/range-data.js';
import {lessons} from './study/course/turn/index.js';

const foundation=chapters.find(chapter=>chapter.key==='5');
const previous=[...foundation.list,...routeByKey.get('turn').topics.flatMap(t=>t.list)];
const sources=l=>[l.id,...l.sources.flatMap(item=>item.startsWith('@')
  ?seriesByKey.get(item.slice(1)).list.map(example=>example.id):[item])];
const lessonFor=id=>lessons.find(lesson=>sources(lesson).includes(id));
const figures=l=>l.sections.filter(s=>s.range).map(s=>s.range);

test('轉牌的每個舊網址只有一個去向，四條主線各自保有能獨立閱讀的起點',()=>{
  const ids=lessons.flatMap(sources);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual([...ids].sort(),previous.map(l=>l.id).sort());
  const starts=foundation.units.map(u=>u.list[0].id);
  assert.deepEqual(lessons.filter(l=>l.unit===l.id).map(l=>l.id),starts);
  for(const l of lessons)assert.ok(starts.includes(l.unit),l.id);
});

test('翻牌雙過、下注被跟、過牌加注被跟，三張相同的轉牌不能拿錯行動線或決策者',()=>{
  for(const [id,actor,line] of [
    ['core-turn-xx','BB','X-X'],['core-turn-bc','BTN','X-R1.9-C'],['core-turn-xrc','BB','X-R1.9-R7.1-C'],
  ]){
    const article=lessonFor(id);
    const panel=figures(article).find(r=>r.ids.length===3&&r.ids.some(k=>nodes[k].board==='7d6c5c2h'));
    assert.ok(panel,id);
    const points=panel.ids.map(k=>nodes[k]);
    assert.deepEqual(points.map(n=>n.board).sort(),['7d6c5c2h','7d6c5c9c','7d6c5cKd']);
    for(const n of points){
      assert.equal(n.actor,actor);
      assert.equal(n.line[1],line);
    }
  }
});

test('同花面第二槍與防守放在同一篇，BB 先下注則另篇處理',()=>{
  const article=lessonFor('street-line-spade-queen');
  assert.equal(lessonFor('street-line-spade-seven').id,article.id);
  assert.notEqual(lessonFor('street-line-spade-lead').id,article.id);
  const ids=figures(article).flatMap(figure=>figure.ids);
  const barrel='c30-BTN-Ks7s2s-XB-C-9c-X',defend=barrel+'-vs-R5p2';
  assert.ok(ids.includes(barrel)&&ids.includes(defend));
  const values=article.sections.flatMap(s=>s.chart?.rows.map(([,v])=>v)??[]);
  for(const combo of ['Qs7h','Qh7c']){
    const {ev}=suitDecision(defend,combo);
    const index=code=>nodes[defend].actions.findIndex(a=>a.code===code);
    const delta=ev[index('C')]-ev[index('F')];
    assert.ok(values.some(v=>Math.abs(delta-v)<.005),combo);
  }
});

test('轉牌單值圖與多欄位的比較表各自能用原本的呈現方式讀出資料',()=>{
  for(const l of lessons)for(const s of l.sections){
    const path=l.id+' '+s.title;
    for(const figure of [s.chart,s.comparison,s.range].filter(Boolean)){
      assert.ok(figure.after>=0&&figure.after<s.paragraphs.length,path);
    }
    if(s.range){
      assert.equal(s.range.labels.length,s.range.ids.length,path);
      for(const key of s.range.ids)assert.ok(nodes[key]?.actions?.length,path+' '+key);
    }
    if(s.chart)for(const [,value] of s.chart.rows)assert.ok(Number.isFinite(value),path);
    if(s.comparison)for(const [,values] of s.comparison.rows){
      assert.equal(values.length,s.comparison.columns.length-1,path);
      assert.ok(values.every(Number.isFinite),path);
    }
  }
});

test('50bb 大盲打 7.6bb 以後，顯示 CO 回應，跟注範圍跟著大盲手中的牌改變',()=>{
  const article=lessonFor('core-turn-king-probe');
  const key='srp50-co-bb-Ks7d2h-X-X-9c-vs-R7p6';
  assert.ok(figures(article).some(r=>r.ids.includes(key)));
  const n=nodes[key];
  assert.equal(n.actor,'CO');
  assert.equal(n.board,'Ks7d2h9c');
  assert.equal(n.pot,13.7);
  const table=article.sections.find(s=>s.range?.ids.includes(key)).comparison;
  assert.equal(figures(article).find(s=>s.ids.includes(key)).hand,'87s');
  const [,shares]=table.rows.find(([k])=>k==='K🔷T❤️');
  assert.ok(Math.abs(shares[0]-.83294)<.0001);
  assert.ok(Math.abs(shares[1]-.50660)<.0001);
});

test('轉牌 13×13 比較一開啟就看得到正文指定的手牌',()=>{
  const missing=[];
  for(const article of lessons)for(const range of figures(article)){
    const {spots,index,hand}=rangeData(range);
    if(!spots[index].hands[hand])missing.push(article.id+' '+hand+' '+spots[index].id);
    for(const spot of spots){
      if(!spot.hands[spot.example??hand])missing.push(article.id+' 切換至 '+spot.id+' 看不到 '+hand);
    }
  }
  assert.deepEqual(missing,[]);
});

test('7659 上圖表的棄牌率來自黑桃 AK 和紅心 AQ，範圍圖則合併 AKs 的花色',()=>{
  const reply='c30-BB3-7d6c5c-B-C-9c-X-vs-R2p7';
  const s=lessonFor('seven-path-tenth').sections.find(s=>s.range?.ids.includes(reply));
  const {hand,spots}=rangeData(s.range);
  assert.equal(hand,'AKs');
  assert.equal(spots.find(x=>x.id===nodes[reply].parent).example,'KJs');
  const fold=nodes[reply].actions.findIndex(a=>a.code==='F');
  assert.equal(suitDecision(reply,'AsKs').freq[fold],.814);
  assert.equal(suitDecision(reply,'AhQh').freq[fold],.905);
  assert.equal(suitDecision(reply,'AcKc').freq[fold],0);
  assert.ok(Math.abs(spots.find(x=>x.id===reply).hands[hand][fold]-.7108)<.0001);
  assert.ok(s.chart.insight.includes('A♠️K♠️')&&s.chart.insight.includes('A❤️Q❤️'));
});

test('HJ 領打 2.7bb 的 87s，從 BTN 手上拿走 A♠️Q♠️ 再計算占比',()=>{
  const id='hj3-Ad6s2h-X-vs-R1p5-C-9c-vs-R2p7';
  const s=figures(lessonFor('hijack-turn-queen-high')).find(s=>s.ids.includes(id));
  assert.equal(rangeData(s).spots.find(x=>x.id===nodes[id].parent).example,'87s');
  const rows=jointDeal(id).find(p=>p.pos==='HJ').rows.filter(r=>!/As|Qs/.test(r.combo));
  const mass=rs=>rs.reduce((s,r)=>s+r.reach,0);
  assert.ok(Math.abs(mass(rows.filter(r=>r.key==='87s'))/mass(rows)-.1109)<.0001);
});

test('同一張 2❤️ 上，BTN 的 85s 由多半跟注轉成每次全下，不能把 3.15bb 的回應套到兩倍池',()=>{
  const ids=['xx-2h-vs-R3p15','xx-2h-vs-R11p4'];
  const r=figures(lessonFor('core-turn-xx')).find(f=>f.ids.includes(ids[1]));
  assert.deepEqual(r?.ids,ids);
  const {spots}=rangeData(r);
  const current=(i,code)=>spots[i].hands['85s'][nodes[ids[i]].actions.findIndex(a=>a.code===code)];
  assert.ok(Math.abs(current(0,'C')-.672)<.001);
  assert.equal(current(1,'RAI'),1);
  assert.ok(previous.find(l=>l.id==='core-turn-xx').nodeIds.includes(ids[1]));
});

test('BTN 加到 26.5bb，CO 的棄牌率要扣掉 BTN 手上的兩張牌，且保留給 55 和 AA 兩個牌例',()=>{
  const id='f80-co-btn-Ad6s2h-9c-B-vs-R26p5';
  const s=lessonFor('turn-trap').sections.find(s=>s.range?.ids.includes(id));
  assert.ok(s);
  const table=new Map(s.comparison.rows);
  for(const [hand,fold] of [['A♠️A❤️',.4239],['6🔷6☘️',.2980],['5♠️5🔷',.2924],['8♠️8🔷',.2808]]){
    const [f,c,j]=table.get(hand);
    assert.ok(Math.abs(f-fold)<.0001,hand);
    assert.ok(Math.abs(f+c+j-1)<1e-5);
  }
  for(const source of ['turn-punt','turn-trap'])assert.ok(previous.find(l=>l.id===source).nodeIds.includes(id));
});

test('轉牌動畫的主角拿得到指定花色，翻牌雙過和盲戰都從開場說明的行動開始',async()=>{
  const {compile}=await import('./study/course/compile.js');
  const {handClass}=await import('./study/hand-classes.js');
  const starts=new Map([
    ['core-turn-ace-delay',['UTG','As7d2c4h','KhKd','X-X','X']],
    ['branch-turn-seven-king',['BB','7d6c5c2h','Qh7h','R1.9-C','']],
    ['blind-jack-queen-ten',['SB','Jh9d7c8s','Th6h','X-R2-C','']],
    ['blind-ten-check-raise',['BB','Th8d7c2s','AcJh','R6-C','X-R2-RAI']],
  ]);
  for(const draft of lessons){
    const {id,nodeIds,focus,holding}=compile(draft);
    const key=nodeIds[0],n=nodes[key];
    assert.ok(holding&&suitDecision(key,holding)?.reach>0,id+' '+key+' '+holding);
    assert.equal(handClass(holding),focus,id);
    if(starts.has(id))assert.deepEqual([n.actor,n.board,holding,...n.line.slice(1)],starts.get(id),id);
  }
});

test('轉牌課文能比較兩家範圍，切換翻牌行動和碼量時仍對應所選的手牌',()=>{
  for(const l of lessons){
    const turn=figures(l).flatMap(r=>r.ids).filter(k=>nodes[k].street==='turn');
    const roles=turn.map(k=>jointDeal(k).findIndex(s=>s.pos===nodes[k].actor));
    assert.deepEqual(new Set(roles),new Set([0,1]),l.id);
  }
  for(const [id,key,hand] of [
    ['turn-depth-probe','c50-BTN-7d6c5c-X-X-9c','A6o'],
    ['street-line-draw-removed','c20-BTN-Ad6s2h-XB-C-9c-X','A5s'],
    ['blind-ten-seven','iso-Th8d7c-vs-R6-C-2s-vs-R10','K9o'],
    ['turn-price-reraised-small-raise','hj3-Ad6s2h-X-vs-R1p5-C-9c-X','JJ'],
    ['branch-turn-paired-six','c30-BTN-QhQd6h-X-vs-R1p15-C-Ah-X','A5o'],
    ['branch-turn-paired-jack','c30-BTN-Jh8h8d-X-X-Jc-X','77'],
    ['ace-four-raise','srp80-co-bb-As7d2c-X-vs-R2-vs-R7p55-C-4h-X','A5s'],
    ['core-mixed-flop','c30-BB3-7d6c5c-X-X-9c-vs-R1p8','98s'],
  ]){
    const grids=figures(lessonFor(id));
    assert.ok(grids.some(r=>r.ids.includes(key)&&r.hand===hand),id);
  }
  const price='iso-Th8d7c-vs-R6-C-2s-vs-R10';
  const jam=nodes[price].actions.findIndex(a=>a.code==='RAI');
  assert.ok(suitDecision(price,'Kc9h').freq[jam]>.99);
  assert.ok(nodes[price].hands.K9o.freq[jam]<.12);
});

test('KJ 在 8🔷 極少打大注，面對全下的圖沒列出該組合時也要能查到上一個決定',()=>{
  const first='srp35-lj-bb-9h7h3d-X-vs-R1p95-C-8d-X';
  const second=first+'-vs-R8p15-vs-RAI';
  const panels=figures(lessonFor('nines-diamond-facing'));
  const large=nodes[first].actions.findIndex(a=>a.code==='R8.15');
  assert.ok(panels.some(r=>r.ids.includes(first)));
  assert.ok(panels.some(r=>r.ids.includes(second)));
  assert.equal(suitDecision(first,'KdJd').freq[large],.008);
  assert.ok(!suitDecision(second,'KdJd'));
});

test('A62 領打後換 BTN 防守，固定同一個 LJ 開池時能改變第二槍尺寸另比較 87s',()=>{
  const donk='c30-BTN-Ad6s2h6c-vs-R1p9';
  assert.ok(figures(lessonFor('branch-turn-wheel-lead')).some(r=>r.ids.includes(donk)));
  const call=nodes[donk].actions.findIndex(a=>a.code==='C');
  assert.equal(suitDecision(donk,'KdJh').freq[call],1);
  assert.equal(suitDecision(donk,'QdJh').freq[call],0);
  const small='c30-LJ-Ad6s2h9c-X-vs-R5p2',large='c30-LJ-Ad6s2h9c-X-vs-R7p9';
  const compare=figures(lessonFor('core-turn-barrel-depth')).find(r=>r.ids.includes(small));
  assert.ok(compare?.ids.includes(large));
  const raise=id=>nodes[id].hands['87s'].freq.slice(2).reduce((s,v)=>s+v,0);
  assert.ok(raise(small)>.58&&raise(large)<.11);
});

test('翻牌雙過後追蹤轉牌先下注和面對下注的兩家，包含 3bet、4bet 以及隔離加注',()=>{
  for(const [id,start,bet] of [
    ['core-turn-check-blinds','iso-7d6c5c-X-X-9c-X','4'],
    ['hijack-turn-queen-high','hj3-Ad6s2h-X-X-9c','7p55'],
    ['turn-price-reraised-club','hj3-7d6c5c-X-X-9c','3p8'],
    ['seven-path-tenth','c30-BB3-7d6c5c-X-X-9c-X','4p5'],
    ['turn-price-reraised-queens','c30-BB3-Ad6s2h-X-X-9c','8p95'],
    ['turn-trap','f80-co-btn-Ad6s2h-X-X-9c-X','22p25'],
    ['core-mixed-club-ten','f80-co-btn-7d6c5c-X-X-9c-X','11p1'],
    ['core-mixed-ace-five','f80-lj-sb-Ad6s2h-X-X-9c-X','4p6'],
    ['seated-turn-straight','f80-lj-sb-7d6c5c-X-X-9c','11p5'],
  ]){
    const ids=figures(lessonFor(id)).flatMap(r=>r.ids),reply=start+'-vs-R'+bet;
    assert.ok(ids.includes(start)&&ids.includes(reply),id);
    assert.notEqual(nodes[start].actor,nodes[reply].actor,id);
    assert.equal(nodes[reply].line[1],'X-X',id);
  }
});

test('K5 的跟注要分清楚大小盲，87 和 QT 要比較被跟注時各自的勝率',()=>{
  const limp='limp-Ad6s2h-X-X-9c-X-vs-R1',turn='limp-Ad6s2h-vs-R1-C-9c-X-vs-R3p3';
  const chart=figures(lessonFor('limp-turn-gutter')).find(r=>r.ids.includes(limp));
  assert.ok(chart?.ids.includes(turn));
  assert.ok(suitDecision(limp,'Kh5c').freq[1]>.99);
  assert.equal(suitDecision(turn,'Kh5c').freq[1],0);
  const h=lessonFor('hijack-turn-queen-high').sections.find(s=>s.range?.ids.includes('hj3-Ad6s2h-X-X-9c-vs-R7p55'));
  assert.ok(h);
  const replies=lessonFor('hijack-turn-queen-high').sections.flatMap(s=>s.chart?.rows??[]);
  assert.ok(replies.some(([key,value])=>key.includes('8❤️7❤️')&&Math.abs(value-18.25)<.03));
  assert.ok(replies.some(([key,value])=>key.includes('Q🔷T🔷')&&Math.abs(value-1.09)<.03));
});

test('K72 極低頻過牌，QQ 要把六組花色都算回去，不能把單組當成全範圍',()=>{
  const flop='srp80-utg-bb-Ks7d2h-X';
  assert.equal(nodes[flop].actions.find(a=>a.code==='X').freq,.001379);
  const tables=lessonFor('core-turn-king-queens').sections.flatMap(s=>s.comparison?.rows??[]);
  for(const [card,label,n,total] of [['9c','9☘️',193,.259278],['Ac','A☘️',182,.243076]]){
    const [utg]=jointDeal(flop+'-X-'+card+'-X');
    assert.equal(utg.rows.length,n);
    assert.ok(Math.abs(utg.mass-total)<1e-6);
    assert.deepEqual(utg.rows.filter(r=>r.reach>=.005).map(r=>r.combo),['QsQh']);
    const row=tables.find(([k])=>k===label);
    assert.ok(row,card);
    const [single,pair]=row[1];
    assert.ok(Math.abs(single-.005/total)<1e-6);
    assert.ok(Math.abs(pair-.022/total)<1e-6);
  }
});

test('80bb UTG 的 AQ、AJ 和整段強弱牌，用雙方都能拿到的組合核對兩張轉牌',async()=>{
  const {default:deals}=await import('./study/deals.json',{with:{type:'json'}});
  const id='core-turn-king-queens';
  const readers=[lessonFor(id),previous.find(l=>l.id===id)];
  for(const [i,card] of ['9c','Ac'].entries()){
    const scene=deals['srp80-utg-bb-Ks7d2h-X-X-'+card+'-X'].players;
    const bb=JSON.parse(scene.BB.rows);
    let all=0,aces=0,points=0,strong=0,weak=0;
    for(const [h,w,e] of JSON.parse(scene.UTG.rows)){
      const [a,b]=h.match(/../g);
      for(const [v,t] of bb){
        if(v.includes(a)||v.includes(b))continue;
        const pair=w*t;
        all+=pair;
        if(/^A.[QJ]/.test(h)){aces+=pair;points+=pair*e}
        if(e>=.9)strong+=pair;
        if(e<.25)weak+=pair;
      }
    }
    for(const reader of readers){
      const figure=reader.sections.find(s=>s.comparison?.rows.some(([name])=>name.includes('90%')))?.comparison;
      assert.ok(figure,card);
      assert.equal(figure.columns[i+1],i?'A☘️':'9☘️');
      for(const [j,f] of [aces/all,points/aces,strong/all,weak/all].entries()){
        assert.ok(Math.abs(figure.rows[j][1][i]-f)<1e-7,figure.rows[j][0]+' '+card);
      }
    }
  }
});

test('CO 拿 TT、QQ 延遲下注，向大盲收費與打掉哪些牌要逐手扣牌重算',async()=>{
  const {answers}=await import('./study/content/turn/turn-responses.js');
  const {showdownRates}=await import('./study/runout.js');
  const id='srp50-co-bb-Ks7d2h-X-X-9c-X-vs-R7p6',n=nodes[id];
  const a=lessonFor('king-check-tens');
  const section=a.sections.find(s=>s.range?.ids.includes(id));
  assert.ok(section);
  assert.equal(n.hands[section.range.hand].freq[1],.3315);
  const legacy=previous.find(l=>l.id==='king-check-tens');
  assert.ok(legacy.nodeIds.includes(id));
  assert.equal(legacy.focusByNode[id],'QJo');
  const legacyTable=legacy.sections.find(s=>s.comparison)?.comparison;
  assert.deepEqual(legacyTable?.rows,section.comparison.rows);
  const [co]=jointDeal(id);
  for(const [i,h] of ['TdTc','QsQh'].entries()){
    const reached=co.rows.find(r=>r.combo===h).reach;
    assert.ok(reached>0&&reached<.005);
    const rows=answers(id,h);
    const eq=showdownRates(n.board,h,rows.map(r=>r.combo));
    for(const [j,accept] of [a=>a.code==='F',a=>a.code==='C',a=>a.code.startsWith('R')].entries()){
      let mass=0,points=0;
      for(const [k,r] of rows.entries()){
        const w=n.actions.reduce((v,a,b)=>v+(accept(a)?r.freq[b]*r.reach:0),0);
        mass+=w;
        points+=w*eq[k];
      }
      assert.ok(Math.abs(section.comparison.rows[i][1][j]-points/mass)<.00001,h+' '+j);
    }
  }
});

test('CO 翻牌雙過，面對大盲打超池的 TT 擋住比 87 更多的順子聽牌',()=>{
  const key='srp50-co-bb-Ks7d2h-X-X-9c-vs-R7p6';
  const prices=lessonFor('core-turn-king-probe').sections.flatMap(s=>s.comparison?.unit==='組'?s.comparison.rows:[]);
  for(const [label,draws,kings] of [['T♠️T🔷',6.763,2.335],['8♠️7♠️',12.653,4.985]]){
    const row=prices.find(([k])=>k===label);
    assert.ok(row,label);
    assert.ok(Math.abs(row[1][0]-draws)<.001);
    assert.ok(Math.abs(row[1][1]-kings)<.001);
  }
  assert.ok(nodes[key].hands.TT.freq[1]<.11);
  assert.equal(nodes[key].hands['87s'].freq[1],1);
});

test('LJ 跟小盲的 23bb probe 和 8.3bb 領打，分開翻牌歷史也要能換手牌',()=>{
  for(const [id,flop,reply,keep,hand,expected] of [
    ['core-mixed-ace-five','X-X','f80-lj-sb-Ad6s2h-X-X-9c-vs-R23','KsKd','JsJd',-.602],
    ['seated-turn-straight','X-R4.6-C','f80-lj-sb-7d6c5c-9c-vs-R8p3','AhKs','AcKs',26.149],
  ]){
    assert.ok(figures(lessonFor(id)).some(r=>r.ids.includes(reply)),id);
    const node=nodes[reply];
    assert.equal(node.actor,'LJ');
    assert.equal(node.line[1],flop);
    const call=node.actions.findIndex(a=>a.code==='C');
    assert.ok(suitDecision(reply,keep).ev[call]>0);
    assert.ok(Math.abs(suitDecision(reply,hand).ev[call]-expected)<.001);
  }
});

test('3bet pot 的 2.7bb 和 6.7bb，BTN 拿 Q9 推以後大盲要跟不同金額',()=>{
  const ids=figures(lessonFor('core-turn-barrel-three')).flatMap(r=>r.ids);
  for(const [size,freq,amount] of [['2p7',.369,14.6],['6p7',.986,10.6]]){
    const bet='c30-BB3-7d6c5c-B-C-9c-vs-R'+size,response=bet+'-vs-RAI';
    assert.ok(ids.includes(bet)&&ids.includes(response),bet);
    assert.equal(suitDecision(bet,'Qd9d').freq.at(-1),freq);
    assert.ok(Math.abs(nodes[response].pot+amount-61.5)<1e-6);
  }
});

test('4bet pot 的延遲下注和第二槍，不能把剛好都是 9☘️ 的兩桌回應混用',()=>{
  for(const [id,line,action,response,pot] of [
    ['turn-trap', 'f80-co-btn-Ad6s2h-9c','','-B',53.4],
    ['core-mixed-club-ten','f80-co-btn-7d6c5c-X-X-9c','','-vs-R22p25',44.5],
    ['core-mixed-ace-five','f80-lj-sb-Ad6s2h-9c','-X','-B',55.2],
    ['core-mixed-ace-five','f80-lj-sb-7d6c5c-X-X-9c','-X','-X-vs-R4p6',46],
    ['core-mixed-ace-five','f80-lj-sb-Ad6s2h-9c','','-vs-R8p3',55.2],
  ]){
    const ids=figures(lessonFor(id)).flatMap(r=>r.ids);
    const key=line+action,reply=line+response;
    assert.ok(ids.includes(key)&&ids.includes(reply),reply);
    assert.equal(nodes[key].pot,pot);
    assert.notEqual(nodes[key].actor,nodes[reply].actor);
    assert.equal(nodes[key].line[1],nodes[reply].line[1]);
  }
});

test('765 的第二槍，三張轉牌都能換到 BB，A7 同一組花色分別全下、跟注、棄牌',()=>{
  const levels=[['2h','7p9','RAI'],['Kd','5p2','C'],['9c','3p15','F']];
  const chart=figures(lessonFor('core-turn-bc')).find(r=>r.ids.includes('c30-BTN-7d6c5c9c-X-vs-R3p15'));
  for(const [card,size,code] of levels){
    const id='c30-BTN-7d6c5c'+card+'-X-vs-R'+size;
    assert.ok(chart.ids.includes(id),id);
    assert.equal(nodes[id].actor,'BB');
    assert.ok(suitDecision(id,'Ah7s').freq[nodes[id].actions.findIndex(a=>a.code===code)]>.99);
  }
});

test('平跟者轉牌才下注或連打兩槍，HJ 的 44 和頂對有不同跟注意願',()=>{
  for(const [course,start,after,hand,first,second] of [
    ['hijack-turn-queen-high','hj-Ad6s2h-X-X-9c-X-vs-R1p35','hj-Ad6s2h-X-vs-R1p35-C-9c-X-vs-R7p8','44',.9985,.1406],
    ['hijack-turn-jam','hj-7d6c5c-X-X-9c-X-vs-R2p2','hj-7d6c5c-X-vs-R2p2-C-9c-X-vs-R3p65','Jh9h',.991,.057],
  ]){
    const grid=figures(lessonFor(course)).find(g=>g.ids.includes(start));
    assert.ok(grid?.ids.includes(after),course);
    for(const [id,value] of [[start,first],[after,second]]){
      const n=nodes[id];
      assert.equal(n.actor,'HJ');
      const h=hand.length===4?suitDecision(id,hand):n.hands[hand];
      assert.ok(Math.abs(h.freq[n.actions.findIndex(a=>a.code==='C')]-value)<.001,id);
    }
  }
});

test('UTG 翻牌打過 K72，轉 A 過牌後，能核對 BTN 33 打超池真正打掉的 44 與 99',()=>{
  const reply='srp80-utg-btn-Ks7d2h-vs-R2p35-C-Ac-X-vs-R14p75';
  const ids=figures(lessonFor('core-turn-king-second')).flatMap(r=>r.ids);
  assert.ok(ids.includes(reply));
  assert.equal(nodes[reply].actor,'UTG');
  const fold=nodes[reply].actions.findIndex(a=>a.code==='F');
  assert.equal(nodes[reply].hands['44'].freq[fold],1);
  assert.ok(Math.abs(nodes[reply].hands['99'].freq[fold]-.8902)<.001);
});

test('7659 兩成池、三分之一池不能混為同一種 probe，也要分清大盲翻牌打過和跟過',()=>{
  for(const [id,ids,prices] of [
    ['turn-depth-probe',['c20-BTN-7d6c5c-X-X-9c-vs-R1p8','c50-BTN-7d6c5c-X-X-9c-vs-R1p2'],[1.8,1.2]],
    ['turn-depth-lead',['c20-BTN-7d6c5c-XB-C-9c-vs-R4p55','c20-BTN-7d6c5c-vs-R1p8-C-9c-vs-R3'],[4.55,3]],
  ]){
    const grid=figures(lessonFor(id)).find(r=>r.ids.includes(ids[0]));
    assert.ok(grid?.ids.includes(ids[1]),id);
    assert.deepEqual(ids.map(k=>nodes[k].line[2]),prices.map(v=>'R'+v));
    assert.ok(ids.every(k=>nodes[k].actor==='BTN'));
    if(prices[0]===1.8)assert.ok(ids.every(k=>nodes[k].pot===7.3));
    else assert.notEqual(nodes[ids[0]].line[1],nodes[ids[1]].line[1]);
  }
});

test('K72 大盲過牌加注兩次，開池方要能看到各自面對全下的 QQ 和它實際有幾組',()=>{
  const grids=figures(lessonFor('core-turn-raise-seats'));
  for(const [seat,mass,call] of [['BTN',.02578,.01],['LJ',3.7455,.7255]]){
    const bet='c30-'+seat+'-Ks7d2h-X-vs-R1p15-vs-R3p8-C-9c-X',jam=bet+'-vs-R7p3-vs-RAI';
    assert.ok(grids.some(g=>g.ids.includes(bet)&&g.hand==='QQ'),bet);
    assert.ok(grids.some(g=>g.ids.includes(jam)&&g.hand==='QQ'),jam);
    const n=nodes[jam];
    assert.ok(Math.abs(n.hands.QQ.freq[n.actions.findIndex(a=>a.code==='C')]-call)<.001);
    const qq=jointDeal(jam)[0].rows.filter(r=>/^Q.Q.$/.test(r.combo));
    const total=qq.reduce((s,r)=>s+r.reach,0);
    assert.ok(Math.abs(total-mass)<.0001,seat+' '+total);
    const shown=qq.filter(r=>r.reach>=.005);
    assert.equal(shown.length,seat==='BTN'?1:6);
    const combo=suitDecision(jam,'QsQc');
    assert.ok(Math.abs(combo.ev[n.actions.findIndex(a=>a.code==='C')]-(seat==='BTN'?-.675:.131))<.001);
  }
});

test('盲戰 J978 的再全下不到 1%，8🔷7🔷 仍常跟，但 61bb 底池賠率不足',()=>{
  const root='iso-Jh9d7c-X-vs-R2-C-8s-X-vs-R3-vs-R8p95',reply=root+'-vs-RAI';
  const grids=figures(lessonFor('blind-jack-queen-ten'));
  assert.ok(grids.some(g=>g.ids.includes(root)&&g.ids.includes(reply)));
  const jam=nodes[root].actions.find(a=>a.code==='RAI');
  assert.ok(Math.abs(jam.freq-.0089)<.0001);
  const move=suitDecision(reply,'8d7d'),call=nodes[reply].actions.findIndex(a=>a.code==='C');
  assert.ok(move.freq[call]>.67);
  assert.ok(Math.abs(move.ev[call]+2.035)<.001);
  const owed=61-nodes[reply].pot;
  assert.ok(owed/61>.254&&owed/61<.255);
});

test('J97 的 A、8、2 對應的盲戰加注和全下，輪到誰防守不能混用',()=>{
  const iso='iso-Jh9d7c-X-vs-R2-C-',open='c30-SB-Jh9d7c-X-vs-R2-C-';
  for(const [slug,key,actor] of [
    ['blind-jack-straight',iso+'Ad-X-vs-R6-vs-R13p9-vs-RAI','SB'],
    ['blind-jack-straight',iso+'Ad-X-vs-R9-vs-RAI','BB'],
    ['blind-jack-queen-ten',open+'8s-X-vs-R6-vs-R13p9-vs-RAI','SB'],
    ['blind-deuce-queen-three',open+'2c-X-vs-R9','SB'],
    ['blind-deuce-queen-three',iso+'2c-X-vs-R9-vs-RAI','BB'],
  ]){
    assert.ok(figures(lessonFor(slug)).some(g=>g.ids.includes(key)),key);
    assert.equal(nodes[key].actor,actor);
  }
});

test('盲戰 87 不排除低權重組合，兩種花色逐張河牌重算的權益都與原解一致',async()=>{
  const {showdownRates}=await import('./study/runout.js');
  const {casePassage}=await import('./study/course/compile.js');
  const source=previous.find(l=>l.id==='blind-jack-seven-block');
  const l=lessonFor(source.id),section=l.sections[casePassage(l,source)-1];
  const jam='iso-Jh9d7c-X-vs-R2-C-8s-X-vs-R3-vs-R8p95-vs-RAI';
  const [bb,sb]=jointDeal(jam);
  const sum=(a,f)=>a.reduce((s,r,i)=>s+f(r,i),0);
  const values=[];
  for(const [holding,mass,j7] of [['8d7d',.21332,.09962],['8h7s',.17794,.06422]]){
    const live=bb.rows.filter(r=>!holding.includes(r.combo.slice(0,2))&&!holding.includes(r.combo.slice(2)));
    assert.equal(live.length,64);
    assert.equal(live.filter(r=>r.reach>=.005).length,10);
    const reach=sum(live,r=>r.reach);
    assert.ok(Math.abs(reach-mass)<.00001);
    assert.ok(Math.abs(sum(live,r=>r.key.startsWith('J7')?r.reach:0)-j7)<.00001);
    const rates=showdownRates(nodes[jam].board,holding,live.map(r=>r.combo));
    const equity=sum(live,(r,i)=>r.reach*rates[i])/reach;
    const solver=sb.rows.find(r=>r.combo===holding).equity;
    assert.ok(Math.abs(equity-solver)<1e-6);
    assert.ok(Math.abs(equity*61-15.55-suitDecision(jam,holding).ev[1])<.0001);
    values.push(100*equity);
  }
  const evidence=section.chart?.rows.map(([,f])=>f);
  assert.ok(evidence?.length===3);
  [...values,100*15.55/61].forEach((value,i)=>assert.ok(Math.abs(evidence[i]-value)<.005));
});

test('換位比較薄價值和加注，從舊牌例回讀直接看到自己的防守點或下注比較',async()=>{
  const {casePassage}=await import('./study/course/compile.js');
  const start='iso-Th8d7c-vs-R6-C-9s-vs-R5';
  for(const [id,ids] of [
    ['blind-ten-spade',[start]],
    ['blind-ten-eight-calls',[start+'-vs-RAI']],
    ['seven-path-over',['c30-SB-7d6c5c-X-X-9c-X','c30-SB-7d6c5c-B-C-9c-X']],
    ['street-line-queen-nine',['c30-SB-Ad6s2h-X-X-9c-X-vs-R4']],
    ['street-line-iso-king',['iso-Ad6s2h-X-vs-R2-C-9c-vs-R2p4']],
    ['blind-ten-jack-eight',['c30-SB-Th8d7c-vs-R6-C-Kd-X','iso-Th8d7c-vs-R6-C-Kd-X']],
    ['blind-ten-ace-nine',['iso-Th8d7c-vs-R6-C-2s-X','iso-Th8d7c-vs-R6-C-Kd-X']],
    ['blind-deuce-ten-nine',['c30-SB-Jh9d7c-X-vs-R2-C-2c-X-vs-R6','iso-Jh9d7c-X-vs-R2-C-2c-X-vs-R6']],
    ['seven-path-king-check',['xr-Kd-X-vs-R4']],
    ['seven-path-rare',['xr-Kd-vs-R4','xr-Kd-vs-RAI']],
    ['seven-path-ten',['c30-LJ-7d6c5c9c-vs-R1p9']],
    ['blind-jack-queen-seat',['c30-SB-Jh9d7c-X-vs-R2-C-Ad-vs-R6','c30-SB-Jh9d7c-X-vs-R2-C-Ad-X-vs-R6']],
    ['turn-price-reraised-shoves',['c30-BB3-7d6c5c-B-C-9c-vs-RAI','hj3-7d6c5c-X-vs-R3p8-C-9c-vs-RAI']],
  ]){
    const lesson=lessonFor(id),source=previous.find(l=>l.id===id);
    const here=lesson.sections[casePassage(lesson,source)-1];
    for(const key of ids)assert.ok(here?.range?.ids.includes(key),id+' '+key);
  }
});

test('每一則轉牌牌例都回到某一段解說，原網址與整併後文章同名也不例外',async()=>{
  const {casePassage,workedHand}=await import('./study/course/compile.js');
  const missing=[];
  for(const source of previous){
    const guide=lessonFor(source.id);
    const example=workedHand(source,source.id===guide.id?'case-'+source.id:source.id);
    const section=guide.sections[casePassage(guide,example)-1];
    if(!section?.paragraphs.length)missing.push(source.id);
  }
  assert.deepEqual(missing,[]);
});

test('舊文先發給讀者的牌和後面要追蹤的對手、另一種花色可以不同',async()=>{
  const {lessonStudy}=await import('./study/lesson-study.js');
  const {workedHand}=await import('./study/course/compile.js');
  for(const [slug,actor,hole,hand,follow] of [
    ['depth-ace','BTN','Ad8d','A8s','As8d'],
    ['depth-straight','BTN','Ad8d','A8s','Ac8d'],
    ['blinds-gutshot','BB','4c3c','43s','4s3s'],
    ['seats-diamond','BB','Jh7h','J7s','KdJd'],
    ['seats-jacks','SB','JsJh','JJ','KhKd'],
    ['reraised-shoves','BTN','AsAd','AA','KsKh'],
    ['reraised-kickers','BTN','Ts9s','T9s','AsAd'],
  ]){
    const source=previous.find(l=>l.id==='turn-price-'+slug);
    const {controls,ranges}=lessonStudy(workedHand(source));
    const start=controls.nodeIds[0];
    assert.deepEqual([nodes[start].actor,controls.holding,controls.examples[0]],[actor,hole,hand],slug);
    assert.ok(suitDecision(start,hole).reach>0,slug);
    assert.equal(controls.spectrum[5],follow,slug);
    assert.equal(ranges[0].hand,hand,slug);
  }
});

test('7659 的 QQ 保護和同花面 A8 的延遲下注，換深度能比到同一組牌',()=>{
  const grid=figures(lessonFor('seven-path-depth-pair')).find(g=>g.ids.includes('c50-BTN-7d6c5c-X-X-9c-X'));
  assert.equal(grid.hand,'JTs');
  const last=rangeData(grid).spots.at(-1);
  assert.ok(Math.abs(last.hands.JTs[0]-.7828)<.0001);
  assert.equal(suitDecision(last.id,'JcTc').freq[0],.26);
  const flop='c50-BTN-7d6c5c-X-vs-R3p35-C-9c-X';
  assert.ok(figures(lessonFor('seven-path-charge')).some(g=>g.ids.includes(flop)&&g.ids.includes(flop+'-vs-R4p2')));
  const ace=figures(lessonFor('turn-price-depth-ace')).find(g=>g.hand==='A8s');
  assert.ok(ace);
  for(const [i,d] of [20,30,50].entries()){
    const id='c'+d+'-BTN-Ks7s2s-X-X-9c-X';
    assert.ok(ace.ids.includes(id),id);
    const h=suitDecision(id,'Ad8d');
    const index=nodes[id].actions.findIndex(a=>a.code===['R3','R3.15','R3.35'][i]);
    assert.ok(Math.abs(h.reach*h.freq[index]-[.055,.019,.035][i])<.0005,id);
  }
});

test('轉牌原例切換位置後仍能選到文中指定的手牌，不因對手拿不到它就改成任意一手',async()=>{
  const {lessonSequence,lessonExample}=await import('./study/learning.js');
  const missing=[];
  for(const l of previous){
    const ids=lessonSequence(l),group=ids.map(id=>nodes[id]);
    const example=lessonExample(l,group);
    for(const [i,n] of group.entries()){
      const intended=l.focusByNode?.[ids[i]]??l.focus;
      if(!n.hands[intended]?.reach||example(n)!==intended){
        missing.push([l.id,ids[i],n.actor,intended,example(n)]);
      }
    }
  }
  assert.equal(missing.length,0,JSON.stringify(missing.slice(0,8)));
});
