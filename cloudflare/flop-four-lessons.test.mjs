import assert from 'node:assert/strict';
import test from 'node:test';
import {flopFourLessons} from './study/content/flop/flop-four-lessons.js';
import nodes from './study/data.js';
import {familyBoards,familyCompare} from './study/family-compare.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {boardText} from './study/notation.js';
import {suitDecisions} from './study/suit-decisions.js';

const article=key=>flopFourLessons.find(l=>l.id==='flop-four-'+key);
const figures=key=>{
  const l=article(key);
  assert.ok(l,'missing 4bet lesson '+key);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
};

test('K72 rainbow separates the 21bb and 22bb reraises, discounted ranges and four-bettor EVs',()=>{
  assert.equal(nodes['d80-CO-BTN-4'].hands.AA.freq[1],1);
  assert.equal(nodes['d80-LJ-SB-4'].hands.AA.freq[1],.27);
  assert.deepEqual(figures('price'),[
    [1.33,1.26,.72,.67],
    [28.2,13.83,43.5,9.88],
    [99.9759,27.7442,1.7589,99.7322],
    [.3047,-1.5479,.4423,-3.2757],
  ]);
});

test('Q of spades removes made flushes from the SB checks but does not remove the ace draw',()=>{
  assert.deepEqual(figures('spade'),[
    [8.06,58.43,20.65,47.87],
    [50.5,69.4,55,73.1],
    [9.61,6.87,5.51,5.99],
    [-.0064,-.3848,.7245,.7017],
  ]);
});

for(const [key,ref,hand,heroes,section] of [
  ['spade','f80-lj-sb-Ks7s2s','KQs',['QhQc','QsQc'],1],
  ['spade','f80-lj-sb-Ks7s2s','JJ',['QhQc','QsQc'],1],
  ['jack','f80-co-btn-Jd5h3h-X','AQs',['AsJc'],2],
]){
  test(key+' · '+hand+' examples can actually be dealt against the featured hand',()=>{
    const l=article(key),text=[l.feedback,...l.sections[section].paragraphs].join('');
    const examples=suitDecisions(ref,hand).filter(r=>text.includes(boardText(r.combo)));
    assert.ok(examples.length,hand);
    for(const {combo} of examples)for(const hero of heroes){
      const cards=(combo+hero).match(/../g);
      assert.equal(new Set(cards).size,4,hero+' vs '+combo);
    }
  });
}

test('K♠Q♣ on QQ6 removes all checked KQ from SB but gives BTN more weight of offsuit KQ',()=>{
  assert.deepEqual(figures('pairs'),[
    [100,87.2,27],
    [2,2.45,2.33,0],
    [35.9,91.2,36.7,36.5],
    [.6624,-2.9055,.1631,-1.6307],
  ]);
});

test('AA removes one-pair aces below AK from A62, and pays much more for a half-pot bet on A64',()=>{
  assert.deepEqual(figures('aces'),[
    [98.2,41.5,70.8,88.4],
    [10.66,20.17,8.87,16.99],
    [88.7,11.3,13.8,86.2],
    [-2.8222,-.0649,-2.4012,-.1059],
  ]);
});

test('the dry ace example follows both actual ten-percent bets before citing the responses of AJ',()=>{
  const articleA=article('aces'),p=articleA.sections[2].paragraphs;
  for(const [id,actor,history,code,expected] of [
    ['f80-co-btn-Ad6s2h-B','BTN','R4.45','R22.05',.245],
    ['f80-lj-sb-Ad6s2h-B','SB','X-R4.6','R22.8',.091],
  ]){
    const n=nodes[id],sample=suitDecisions(id,'AJs').find(r=>r.combo==='AhJh');
    const i=n.actions.findIndex(a=>a.code===code);
    assert.deepEqual([n.actor,n.line[1],sample.freq[0],+(sample.ev[1]-sample.ev[i]).toFixed(3)],
      [actor,history,0,expected]);
    assert.ok(articleA.nodeIds.includes(id),id);
    assert.ok(p.some(text=>text.includes(expected+'bb')));
  }
});

test('T87 and J97 reverse lead jams, and the checked range against two queens keeps different traps',()=>{
  assert.deepEqual(figures('gaps'),[
    [21.61,.11,1.91,10.33],
    [8.64,.97,6.67,2.16],
    [.86,8.92,9.46,4.43],
    [.0599,-.6075,-.0005,.2435],
  ]);
});

test('TT after checks: the similar share of higher pairs on 765 hides quite different JJ and AK on 973',()=>{
  assert.deepEqual(figures('low'),[
    [68.5,30.1,84.2,23.8],
    [33.77,20,23.02,20.07],
    [.24,7.46,20.65,10.75],
    [-.0134,-1.3639,-4.0294,-1.5888],
  ]);
});

test('AJ removes nut draws on J53 but has just a gutshot on KT5 and cannot use the same half-pot price',()=>{
  const {chart,paragraphs}=article('jack').sections[1];
  assert.equal(chart.unit,'%');
  assert.match(chart.label,/占|比例|百分比/);
  const pairs=[...paragraphs.join('').matchAll(/([\d.]+) ÷ ([\d.]+)/g)].map(([,h,n])=>[+h,+n]);
  assert.deepEqual(pairs,[[7.116,50.848],[4.394,51.18]]);
  assert.deepEqual(pairs.map(([h,n])=>+(100*h/n).toFixed(2)),figures('jack')[1].slice(0,2));
  assert.deepEqual(figures('jack'),[
    [71.5,.1,.8,.2],
    [13.99,8.59,14.31,8.66],
    [-.04,-.2232,-.169,-.2244],
    [-.3818,-.1136,-2.3986,-1.4755],
  ]);
});

test('the seven lesson links preserve physical cards, seat, price and all 52 decisions',()=>{
  const anchors=[
    ['price','co-btn','king','oop','QhQc','QQ'],
    ['spade','lj-sb','mono','ip','QsQc','QQ'],
    ['pairs','lj-sb','pairHigh','ip','KsQc','KQo'],
    ['aces','co-btn','aceDry','oop','AsAc','AA'],
    ['gaps','lj-sb','gap2','oop','JsTs','JTs'],
    ['low','co-btn','small','ip','TsTd','TT'],
    ['jack','co-btn','jack','oop','AsJc','AJo'],
  ];
  const plan=[
    ['co-btn','F-F-F-F-R2.3-R8-F-F-R21-C','CO','BTN',44.5],
    ['lj-sb','F-F-R2.3-F-F-F-R10.3-F-R22-C','SB','LJ',46],
  ];
  const ids=new Set(flopFourLessons.flatMap(l=>l.nodeIds));
  const expected=new Set();
  for(const {board} of familyBoards)for(const [pot,line,oop,ip,amount] of plan){
    for(const after of [false,true]){
      const id='f80-'+pot+'-'+board+(after?'-X':'');
      expected.add(id);
      const n=nodes[id];
      assert.deepEqual([n.mode,n.depth,n.board,n.pot,n.actor,n.line[0],n.line[1]],
        ['ChipEV',80,board,amount,after?ip:oop,line,after?'X':''],id);
      assert.ok(suitDecisions(id).length,id);
    }
  }
  assert.equal(expected.size,52);
  assert.deepEqual(ids,new Set([...expected,'f80-co-btn-Ad6s2h-B','f80-lj-sb-Ad6s2h-B',
    'f80-co-btn-Ah6d4h-vs-R4p45','f80-lj-sb-Ah6d4h-X-vs-R4p6',
    'f80-co-btn-9h7h3d-X-vs-R11p1','f80-lj-sb-9h7h3d-X-vs-R4p6']));
  assert.equal(flopFourLessons.length,anchors.length);
  for(const [key,line,family,role,combo,hand] of anchors){
    const l=article(key);
    assert.deepEqual(l.flopStudy,{axis:'board',spot:'f80-'+line,family,role,hand,combo},key);
    const {current}=familyCompare(l.flopStudy);
    assert.equal(current.pick.status,'ready',key);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[current.id,current.id,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(equityPath(...lessonEquity(l)),actorChart(current.id,hand,combo),key);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],key);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('a lower ten-percent bet frequency with LJ aces hides a check, while the cost of checking AK is larger',()=>{
  const l=article('aces'),id='f80-lj-sb-Ad6s2h-X',n=nodes[id];
  const i=n.actions.findIndex(a=>a.code==='X'),j=n.actions.findIndex(a=>a.code==='R4.6');
  const body=l.sections[0].paragraphs.join(' ');
  for(const [key,c] of [['AA','AsAc'],['AKs','AsKs']]){
    const sample=suitDecisions(id,key).find(r=>r.combo===c);
    const delta=sample.ev[j]-sample.ev[i];
    assert.equal(delta>0,key==='AKs');
    for(const s of [boardText(c),(100*sample.freq[i]).toFixed(1)+'%',Math.abs(delta).toFixed(3)+'bb']){
      assert.ok(body.includes(s),s);
    }
  }
});
