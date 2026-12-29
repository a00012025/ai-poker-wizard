import assert from 'node:assert/strict';
import test from 'node:test';
import {lessons} from './study/course/flop/index.js';
import {articleById} from './study/catalog.js';
import {assign,casePassage} from './study/course/compile.js';
import {rangeData} from './study/course/range-data.js';
import {riverOutcomes} from './study/runout.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {boardText} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';

const {owners,drafts}=assign(lessons);
function passage(id){
  const guide=drafts.get(owners.get(id));
  const s=guide.sections[casePassage(guide,articleById.get(id).lesson)-1];
  assert.ok(s,id+' should link to its argument');
  return s;
}

test('用原圖做比較時，牌例回到相同的判斷及對手，並保留圖表分母',()=>{
  for(const [id,index] of [
    ['ring-three-double-queen',2],['ring-three-red-kings-low',2],
    ['check-reach-sevens',2],['check-reach-nines',3],['fifty-middle',2],['ring-four-lead',3],
    // Shared preflop nodes also exist in the opening paragraph. The example belongs under its own comparison.
    ['priced-three-already-in',4],['lj-3bet-top',2],['reraise-depth-bb-small-kicker',4],
    ['ring-three-jack-of-hearts-price',2],['sb-four-jacks',1],['deep-reply-kings',0],
    ['fourbet-texture-checked',1],['ring-four-rare-kings',1],['ring-four-nine-last-price',6],
  ]){
    const a=passage(id).chart;
    assert.ok(a,id);
    const b=articleById.get(id).lesson.sections[index].chart;
    assert.equal(a.unit,b.unit,id);
    assert.deepEqual(a.rows,b.rows,id);
  }
});

test('把跟完 4bet 的 100bb 大盲，和只打到 3bet 的聽花牌面分清楚',()=>{
  for(const id of ['reraise-depth-bb-middle','reraise-depth-bb-lead']){
    assert.equal(drafts.get(owners.get(id)).unit,'core-fourbet');
    const p=passage(id);
    assert.ok(p.paragraphs.some(x=>x.includes('100bb')),id);
  }
});

test('同一對 KK 在 AAJT 遇到 AQ 或 JJ，能靠 A 反超的只有後者',()=>{
  const article=drafts.get('ring-three-jacks-under');
  assert.equal(article?.holding,'KsKh');
  const evidence=passage(article.id).chart;
  for(const [hand,code,n] of [['A♠️Q♠️','AsQs',2],['J♠️J🔷','JsJd',4]]){
    const river=riverOutcomes('AdAcJhTs',article.holding,code);
    const wins=river.filter(x=>x.result>0);
    assert.equal(wins.length,n);
    assert.equal(wins.filter(x=>x.card[0]==='A').length,n-2);
    assert.equal(evidence.rows.find(([label])=>label===hand)?.[1],+(100*n/44).toFixed(2));
  }
});

test('兩家在 AJ6T 都有 KQ，只剩平分的 35 張要折半',()=>{
  assert.ok(drafts.has('ring-three-double-nine'));
  const section=passage('ring-three-shared-nuts');
  const river=riverOutcomes('AhJd6cTh','KsQd','KhQh');
  assert.equal(river.filter(x=>x.result===0).length,35);
  assert.equal(river.filter(x=>x.result<0).length,9);
  assert.equal(section.chart.rows.find(([label])=>label==='K❤️Q❤️')?.[1],39.77);
});

test('HJ 跟注後 JT9 的順子分布不能導向 BTN 面對翻牌全下',()=>{
  const id='reraise-depth-broadway';
  const s=passage(id);
  assert.ok(s.range.ids.includes('d40-HJ-BTN-2'));
  assert.ok(s.paragraphs.some(t=>t.includes('KQ')&&t.includes('HJ')));
});

test('4bet 底池 A7 遇到公對，對 AK 和 77 的勝率高低會反轉',()=>{
  const id='ring-four-seven-kicker';
  const article=drafts.get(id);
  assert.equal(article?.unit,'core-fourbet');
  const chart=passage(id).chart;
  for(const [holding,wins,chops,label] of [['AdKd',2,3,'對方塊 AK'],['7d7h',4,0,'對 77']]){
    const rivers=riverOutcomes('Ah9d7c9s',article.holding,holding);
    assert.equal(rivers.filter(r=>r.result===1).length,wins);
    assert.equal(rivers.filter(r=>r.result===0).length,chops);
    assert.equal(chart.rows.find(([name])=>name===label)?.[1],+(100*(wins+chops/2)/44).toFixed(2));
  }
  const s=passage('ring-four-second-boat');
  assert.ok(s.paragraphs.some(x=>x.includes('TT')&&x.includes('AA')&&x.includes('9🔷')));
});

test('765 的高牌跟注不能把 CO 直接推、對手加注全下和轉牌全下混為一談',()=>{
  const unit='priced-four-queen-clubs';
  const price='f80-co-btn-7d6c5c';
  for(const [key,node] of [
    [unit,price+'-vs-RAI'],
    ['priced-four-fifty-three','f80-lj-sb-7d6c5c-B-vs-RAI'],
    ['deep-reply-bluff-catch',price+'-9c-B'],
  ]){
    assert.equal(owners.get(key),unit);
    assert.ok(passage(key).range?.ids.includes(node),key);
  }
  const section=passage(unit);
  const ev=new Map(section.chart.rows);
  assert.ok(ev.get('全下 AQ')>0);
  assert.ok(ev.get('全下 KQ')<0);
});

test('765 轉牌 9☘️，AJ 過牌與 AQ 跟注都要延續翻牌的 CO 和 BTN',()=>{
  for(const id of ['deep-reply-shove','deep-reply-bluff-catch']){
    const original=articleById.get(id).lesson;
    const seats=new Set(original.nodeIds.map(key=>nodes[key].actor));
    const mentions=new Set(original.sections.flatMap(section=>
      section.paragraphs.join('').match(/UTG(?:\+1)?|LJ|HJ|CO|BTN|SB|BB/g)??[]));
    assert.deepEqual(mentions,seats,id);
    assert.ok(passage(id).range.ids.some(key=>nodes[key].board==='7d6c5c9c'));
  }
});

test('4bet 同花面檢查對方實際留下的同花，並辨認兩張能補同花順的河牌',()=>{
  const guide='ring-four-shared-flush';
  assert.equal(drafts.get(guide)?.unit,'core-fourbet');
  const rows=new Map(passage(guide).chart.rows);
  assert.equal(rows.get('大盲紅心 KJ'),0.04);
  assert.equal(rows.get('大盲紅心 A8'),0);
  const s=passage('priced-four-two-tens');
  const rivers=riverOutcomes('Jh8h8d9h','ThTc','AhKh');
  const wins=rivers.filter(r=>r.result===1);
  assert.deepEqual(wins.filter(r=>r.card.endsWith('h')).map(r=>r.card).sort(),['7h','Qh']);
  assert.equal(s.chart.rows.find(([label])=>label==='BTN J88 紅心')?.[1],+(100*wins.length/44).toFixed(2));
});

test('翻牌改換決策時，牌例、第一個動作與實際位置一起切換',async()=>{
  const {compile}=await import('./study/course/compile.js');
  for(const [source,owner,seat,board,line] of [
    ['ring-three-double-queen','ring-three-offsuit-king','CO','JhTd9c',''],
    ['late-3bet-wheel','reraise-depth-bb-second-pair','BB','AdKh9h',''],
    ['check-reach-nines','check-reach-sevens','SB','Th7d7c',''],
    ['priced-three-check-draw','priced-three-spade-queen','BB','Ks7s2s','X-R1.8'],
    ['fourbet-texture-run','ring-four-lead','BB','7h6d5c',''],
    ['priced-four-heart-or-club','priced-four-black-tens','BTN','9h7h3d','R11.1'],
    ['ring-four-low-flush','ring-four-two-sizes','SB','8h7h5h',''],
    ['ring-four-high-boat','ring-four-rare-kings','SB','AdAc8h',''],
  ]){
    assert.equal(owners.get(source),owner,source);
    const lesson=compile(drafts.get(owner));
    const first=lesson.flopLead??nodes[lesson.nodeIds[0]];
    assert.deepEqual([first.hero??first.actor,first.board,first.line[1]],[seat,board,line],source);
    passage(source);
  }
});

test('4bet 低連張先比較翻前 3bet 的不同再看跟注，TT 在 973 要對照 c-bet 和過牌後下注',()=>{
  const grid=passage('fourbet-texture-run').range;
  assert.equal(grid?.hand,'76s');
  for(const seat of ['CO','BTN']){
    assert.ok(grid.ids.includes('d80-UTG+1-'+seat+'-2'));
    assert.ok(grid.ids.includes('d80-UTG+1-'+seat+'-4'));
  }
  const pair=passage('priced-four-black-tens').range;
  assert.equal(pair?.hand,'TT');
  const answers=pair.ids.map(id=>nodes[id]);
  assert.ok(answers.some(n=>n.board==='9h7h3d'&&n.actor==='CO'&&n.line[1]==='X-R11.1'));
  assert.ok(answers.some(n=>n.board==='9h7h3d'&&n.actor==='BTN'&&n.line[1]==='R11.1'));
});

test('單 A 彩虹面和低疊牌的牌例，直達正確的攻守雙方與下注價格',()=>{
  for(const [source,actor,board,hand,prices] of [
    ['blind-price-eight-four','BB','Ah6d3c','84s',[
      'srp50-lj-bb-Ah6d3c-X-vs-R1p2','srp50-lj-bb-Ah6d3c-X-vs-R2',
    ]],
    ['blind-price-jacks','BTN','Jh8h8d','QQ',[
      'c20-BTN-Jh8h8d-vs-R1p8','c30-BTN-Jh8h8d-vs-R1p9',
    ]],
  ]){
    const section=passage(source);
    for(const id of prices){
      assert.ok(section.range?.ids.includes(id),source+' '+id);
      const node=nodes[id];
      assert.deepEqual([node.actor,node.board],[actor,board]);
      assert.ok(node.hands[hand].reach>0);
    }
  }
});

test('低張散面換一張公牌，盲戰換成雙重聽牌，分別回到強聽牌組合和同花 J9 的比較',()=>{
  const small=passage('button-depth-nines');
  assert.ok(small.chart.rows.some(([label])=>label.includes('JT')));
  assert.ok(small.paragraphs.some(p=>p.includes('932')&&p.includes('963')));
  const blind=passage('ring-three-ace-ten');
  assert.ok(blind.range.ids.includes('br-c40-SB-R3.5-R9'));
  assert.ok(blind.paragraphs.some(p=>p.includes('K❤️Q❤️')&&p.includes('AT5')));
});

test('多高張用整類的 equity 與下注率，KQ5 只比較扣除公牌後兩家的範圍占比',async()=>{
  const {default:reports}=await import('./study/matchups.json',{with:{type:'json'}});
  const {lookup}=await import('./study/matchups.js');
  const s=drafts.get('report-first-size').sections.find(x=>x.range?.ids.includes('d50-UTG-BB-3'));
  const opener=['UTG','BTN'];
  for(const pos of opener)for(const id of ['d50-'+pos+'-BB-3','c50-BB-'+pos])assert.ok(s.range.ids.includes(id),id);
  // Enumerated independently over the legal suits remaining on Ks Qd 5h.
  // KQ + KK alone are 3.44 and 10.67. QQ, 55, K5 and Q5 count too.
  assert.deepEqual(s.chart?.rows.map(([,v])=>v),[6.87,6.90,24.96,11.05]);
  assert.equal(s.chart.unit,'%');
  const note=s.paragraphs.find(p=>p.includes('多高張'));
  assert.ok(note);
  for(const pos of opener){
    const {bet,eq}=lookup(reports,50,'3bet',pos,'BB').oop.groups.broad;
    for(const x of [bet,eq])assert.ok(note.includes(x+'%'),pos+' '+x);
  }
});

test('三黑桃 K72 的平跟底池，兩家都能查 QJs 在 HJ 過牌後的回應',()=>{
  const chart=passage('core-board-queen-flush').range;
  assert.equal(chart?.hand,'QJs');
  for(const node of ['hj-Ks7s2s','hj-Ks7d2h','hj-Ks7s2s-X'])assert.ok(chart.ids.includes(node),node);
  assert.equal(nodes['hj-Ks7s2s-X'].actor,'BTN');
});

test('973 的黑色 TT 對照過牌後下注與過牌加注，並區分下注和跟推範圍',async()=>{
  const {fraction}=await import('./study/content/flop/ring-four-spot.js');
  const hand=drafts.get('priced-four-black-tens').holding;
  assert.equal(hand,'TsTc');
  const s=passage('priced-four-black-tens');
  const prose=s.paragraphs.join('');
  for(const id of ['f80-co-btn-9h7h3d-X','f80-lj-sb-9h7h3d-X']){
    const j=nodes[id].actions.findIndex(a=>a.code==='X');
    const rate=+(100*(1-suitDecision(id,hand).freq[j])).toFixed(1);
    assert.ok(prose.includes(rate+'%'),id+' '+rate+'%');
    const jj=+(100*fraction(id,hand,r=>r.key==='JJ')).toFixed(2);
    assert.ok(prose.includes(jj+'%'),id+' JJ '+jj+'%');
  }
  for(const id of ['f80-co-btn-9h7h3d-vs-R11p1','f80-co-btn-9h7h3d-X-vs-R11p1']){
    for(const keep of [
      r=>/^[AKQJ]{2}[so]$/.test(r.key),
      r=>r.key==='88'||/^(?:[AKQJT]9|9[86542])[so]$/.test(r.key),
    ]){
      const share=+(100*fraction(id,hand,keep)).toFixed(2);
      assert.ok(prose.includes(share+'%'),id+' '+share+'%');
    }
  }
});

test('三連張和低張領打牌例回到真正有 3bet 和 4bet 留牌比例的判斷',()=>{
  for(const [id,position,re] of [
    ['lj-connected','ring-three-offsuit-king',/KQ/],
    ['four-lead','ring-four-lead',/76s/],
    ['report-four-lead','sb-four-ace-ten',/JJ/],
  ]){
    assert.equal(owners.get(id),position);
    const s=passage(id);
    assert.match(s.title,re);
    assert.ok(s.chart||s.range||s.comparison);
  }
});

test('比較同一手牌面對不同下注，盲戰和單 A 面要能直接看見自己的兩種回應',()=>{
  for(const [id,hand,keys] of [
    ['after-check-six-clubs','A6o',['c30-SB-Ks7s2s-X-vs-R1','c30-SB-Ks7s2s-X-vs-R2']],
    ['after-check-six-kicker','A6o',['c30-SB-QhQd6h-X-vs-R2','c30-SB-QhQd6h-X-vs-R4']],
    ['after-check-kings-full','44',['hj3-KhKdKc-X-vs-R1p5','hj3-KhKdKc-X-vs-R3p8']],
    ['ace-nine-second','T9o',['srp80-lj-bb-Ah9d6c-X-vs-R6p1','srp80-btn-bb-Ah9d6c-X-vs-R6p1']],
  ]){
    const s=passage(id);
    for(const key of keys){
      assert.ok(s.range?.ids.includes(key),id+' missing '+key);
      assert.ok(nodes[key].hands[hand].reach>0);
      assert.ok(articleById.get(id).lesson.nodeIds.includes(key));
    }
  }
});

test('A96 滿池拿價值，圖表必須把頂對跟注分別扣除 AA、99、66 的底牌',()=>{
  const s=passage('ace-nine-sets');
  assert.deepEqual(s.chart?.rows.map(([,v])=>v),[31.23,93.73,93.73]);
  assert.ok(s.range.ids.includes('srp80-lj-bb-Ah9d6c-X'));
  const n=nodes['srp80-lj-bb-Ah9d6c-X-vs-R6p1'];
  assert.ok(s.range.ids.includes('srp80-lj-bb-Ah9d6c-X-vs-R6p1'));
  assert.ok(n.hands.K9o.freq[n.actions.findIndex(a=>a.code==='C')]>.84);
});

test('20bb TT8 先算領打，互補的 CO 先打不可套用小盲已過牌的分母',()=>{
  const s=passage('short-report-tens');
  assert.deepEqual(s.chart?.rows,[['SB TT2',0],['SB TT8',65.31],['CO TT2',87.43],['CO TT8',20.28]]);
  assert.ok(s.range.ids.includes('d20-CO-SB-2'));
  assert.equal(s,passage('short-report-low'));
  assert.equal(s,passage('short-report-oct'));
});

test('35bb QT4 暗三條留給小盲的頂對跟注量，須同時看 HJ 的下注和小盲面對 2.1bb 的回應',()=>{
  const s=passage('same-board-one-royal');
  assert.deepEqual(s.chart?.rows.slice(0,3).map(([,n])=>n),[15.404,15.404,5.355]);
  assert.equal(s,passage('same-board-fourth-queen'));
  const [hj,lj]=['hj','lj'].map(pos=>'srp35-'+pos+'-sb-QhTd4h-X-vs-R2p1');
  const open=articleById.get('same-board-fourth-queen').lesson.nodeIds[0];
  for(const key of ['srp35-hj-sb-QhTd4h-X',open,hj,lj]){
    assert.ok(s.range?.ids.includes(key),key);
  }
  for(const hand of ['QsQc','QsQd']){
    const rate=100*suitDecision(open,hand).freq[nodes[open].actions.findIndex(a=>a.code==='X')];
    assert.ok(s.paragraphs.some(p=>p.includes(boardText(hand))&&p.includes(+rate.toFixed(1)+'%')),hand);
  }
  for(const combo of ['QsTc','QsTh']){
    assert.ok(s.paragraphs.some(t=>t.includes(boardText(combo))));
    assert.ok(suitDecision(hj,combo)?.reach>0);
    assert.equal(suitDecision(lj,combo),null);
    assert.ok(s.range.label.includes(handClass(combo)),combo+' 對應的牌格');
  }
  // The suited class reaches both flops and would hide the preflop difference.
  assert.ok(nodes[hj].hands.QTs.reach>0&&nodes[lj].hands.QTs.reach>0);
  const call=seat=>{
    const n=nodes['d35-'+seat+'-SB-2'];
    return n.hands.QTo.freq[n.actions.findIndex(a=>a.code==='C')];
  };
  assert.ok(s.range.label.includes((100*call('HJ')).toFixed(1)+'%'));
  assert.equal(call('LJ'),0);
});

for(const [example,action,reply,spots] of [
  ['middle-deep-which-straight','R1.95','-vs-R1p95',[
    ['srp35-hj-bb-7h5d4c','6s3s'],['srp35-hj-bb-5d4c2h','6s3s'],
  ]],
  ['same-board-two-big-hearts','X','-vs-R3p8',[
    ['srp35-hj-btn-QhTd4h-X','AhKh'],['srp35-hj-btn-QhTd4h-X','KhJh'],
    ['srp35-lj-btn-QhTd4h-X','AhKh'],['srp35-lj-btn-QhTd4h-X','KhJh'],
  ]],
]){
  test(example+' 的主文能核對同位置、同花色的單牌面頻率與對手回應',()=>{
    const section=passage(example),text=section.paragraphs.join('');
    for(const [key,hand] of spots){
      assert.ok(section.range.ids.includes(key),key);
      assert.ok(section.range.ids.includes(key+reply),key+reply);
      assert.ok(text.includes(boardText(hand)),hand);
      const i=nodes[key].actions.findIndex(a=>a.code===action);
      const rate=+(100*suitDecision(key,hand).freq[i]).toFixed(1);
      assert.ok(text.includes(rate+'%'),key+' '+hand);
    }
  });
}

test('AJ8 的 CO 過牌後面對 5.9bb 和小盲過牌後面對 5.5bb 能查到各自的跟注',()=>{
  for(const [example,key,hand] of [
    ['same-board-fifth-club','srp60-co-btn-AhJd8c-X-vs-R5p9','8s8d'],
    ['same-board-three-black-hands','srp60-co-sb-AhJd8c-X-vs-R5p5','Ts9s'],
  ]){
    const part=passage(example);
    assert.ok(part.range.ids.includes(key),key);
    const rate=100*suitDecision(key,hand).freq[nodes[key].actions.findIndex(a=>a.code==='C')];
    assert.ok(part.paragraphs.some(p=>p.includes(boardText(hand))&&p.includes(+rate.toFixed(1)+'%')),hand);
  }
  const {spots,hand}=rangeData(passage('same-board-three-black-hands').range);
  for(const s of spots){
    const example=s.example??hand;
    assert.equal(example,s.actor==='SB'?'T9s':'AKo',s.id);
    assert.ok(s.hands[example],s.id);
  }
});

test('973 的 TT 和 AA 都能向第二對拿價值，保護大小要另外比較',async()=>{
  const {replyEquity}=await import('./study/reply-equity.js');
  const s=passage('ring-single-small-stab');
  const key='c30-LJ-9h7h3d-X-vs-R4p75',n=nodes[key];
  assert.ok(s.range.ids.includes(key));
  const prose=s.paragraphs.join('');
  for(const h of ['87s','Q7s']){
    assert.equal(n.hands[h].freq[n.actions.findIndex(a=>a.code==='C')],1,h);
    assert.ok(prose.includes(h));
  }
  const paid=['TsTc','AsAc'].map(h=>replyEquity(key,h));
  for(const r of paid){
    assert.ok(prose.includes((100*r.call.equity).toFixed(1)+'%'));
    assert.ok(prose.includes((100*(1-r.fold.equity)).toFixed(1)+'%'));
  }
  assert.ok(paid[0].fold.equity<paid[1].fold.equity);
});

test('30bb 765 的小盲自己開池與 limp-call 分開，能看見兩家先後的防守',()=>{
  const s=passage('core-board-blind-size');
  assert.equal(s,passage('blind-flop-jam'));
  for(const key of ['c30-SB-7d6c5c','c30-SB-7d6c5c-vs-R8','c30-SB-7d6c5c-B','c30-SB-7d6c5c-XB']){
    assert.ok(s.range.ids.includes(key),key);
  }
  const prose=s.paragraphs.join('');
  assert.match(prose,/9☘️8☘️/);
  assert.match(prose,/TT/);
});

test('高疊牌面少一組 T9s 的影響要連第二槍一起看，TT9 的假設不能當成實際打法',()=>{
  const id='ring-single-missing-nine';
  const s=passage(id);
  const prose=s.paragraphs.join('');
  assert.match(prose,/T♠️9♠️/);
  assert.match(prose,/假設/);
  assert.match(prose,/20bb/);
  const payoff=articleById.get(id).lesson.sections[4].chart.rows.map(([,v])=>v);
  for(const v of [payoff[1],payoff[3],payoff[4]]){
    assert.ok(prose.includes(Math.abs(v).toFixed(2)+'bb'),v);
  }
  assert.ok(payoff[1]>0&&payoff[3]<0&&payoff[4]>0);
});

test('盲戰的 A64 與 KT5 都從小盲過牌面對 2bb 觀察，換牌面後比較正確的手牌與加注 EV',()=>{
  const s=passage('blind-high-low-heart'),spots=rangeData(s.range).spots;
  for(const [prefix,delta] of [['iso-',-.106],['c30-SB-',.013]]){
    const a=spots.find(x=>x.id===prefix+'Ah6d4h-X-vs-R2');
    const b=spots.find(x=>x.id===prefix+'KhTd5h-X-vs-R2');
    assert.equal(s.range.hand,'QTo');
    assert.ok(a?.hands.QTo);
    assert.ok(b?.hands.A3o);
    const hand=suitDecision(b.id,'Ad3h'),index=code=>nodes[b.id].actions.findIndex(x=>x.code===code);
    assert.equal(+(hand.ev[index('R8.6')]-hand.ev[index('C')]).toFixed(3),delta);
    assert.ok(s.paragraphs.some(p=>p.includes(Math.abs(delta)+'bb')));
  }
});
