import {riverData} from './study/river-study.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {reportFor,reportPreset} from './study/links.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {classify} from './study/board.js';
import {boardText,searchText} from './study/notation.js';
import {equity,range} from './study/content/flop/short-report-study.js';
import {riverOutcomes} from './study/runout.js';
import paired from './study/content/flop/blind-check-comparison.json' with {type:'json'};
import {ringFourGroups as topics} from './study/content/flop/ring-four-groups.js';

const articles=topics.flatMap(t=>t.list);
function articleFor(slug){
  const matches=articles.filter(l=>l.id==='ring-four-'+slug);
  assert.equal(matches.length,1,slug);
  return matches[0];
}

const replayGames=(lesson,index)=>riverData(lesson.sections[index].riverStudy).games;
const riversFor=(rows,result)=>rows.filter(r=>r[1]===result).map(r=>r[0]).sort();
const values=(slug,i)=>articleFor(slug).sections.at(i).chart.rows.map(([,x])=>x);

function checkReports(examples){
  for(const [depth,opener,defender,board] of examples){
    test(`${depth}bb ${opener} vs ${defender} has one primary 4bet lesson for ${board}`,()=>{
      const matches=articles.filter(({matchup:m})=>m?.depth===depth&&m.opener===opener&&m.defender===defender);
      assert.equal(matches.length,1);
      const [article]=matches;
      const {controls,report}=lessonStudy(article);
      const preset=reportPreset(report.replace('report/','matchups/'));
      assert.equal(preset.pot,'4bet');
      assert.equal(preset.family,classify(board.match(/../g)));
      const [id,parent]=controls.nodeIds;
      const line=reportFor(id);
      assert.equal(nodes[id].parent,parent);
      assert.equal(line[preset.role].groups[preset.family].board,board);
      assert.deepEqual([line.depth,line.opener,line.defender],[depth,opener,defender]);
      const raise=line.line.split('-').filter(c=>c.startsWith('R')).at(-1);
      [id,parent].forEach((key,i)=>{
        const n=nodes[key];
        const action=n.actions.findIndex(a=>a.code===(i?raise:'C'));
        assert.ok(n.hands[controls.examples[i]]?.freq[action]>0,key+' '+controls.examples[i]);
      });
      const copy=[article.intro,...article.sections.flatMap(s=>s.paragraphs)].join('');
      assert.ok(copy.includes(boardText(board)));
      for(const {paragraphs,chart} of article.sections){
        assert.ok(paragraphs[chart.after]&&chart.insight);
        assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
        assert.ok(chart.rows.every(([label,x])=>label&&Number.isFinite(x)));
      }
    });
  }
}
checkReports([
  [50,'UTG','UTG+1','Ah9d2c'],[50,'UTG','CO','AhQhTh'],[50,'UTG','BTN','6h5h4d'],
  [50,'UTG+1','LJ','AhAdAc'],[50,'UTG+1','HJ','JhTd9c'],[50,'UTG+1','CO','9h3h3d'],
  [50,'LJ','HJ','8d4h2h'],[50,'LJ','CO','QhJd9c'],[50,'LJ','BTN','AhQdQc'],
  [50,'HJ','CO','Qh6d4h'],[50,'HJ','BTN','Ah9d5h'],
  [80,'UTG','UTG+1','Kh7h6h'],[80,'UTG','LJ','9h9d8h'],[80,'UTG','CO','9h6h4d'],
  [80,'UTG','BTN','5h4d3c'],[80,'UTG+1','LJ','Ah8d5c'],[80,'UTG+1','HJ','JhTd7c'],
  [80,'UTG','SB','5h5d5c'],[80,'UTG+1','SB','Jd6h5h'],[80,'UTG+1','BB','7h6d5c'],
  [80,'LJ','BB','8d8c7h'],[80,'HJ','SB','AhQhJd'],[80,'HJ','BB','KdJhTh'],
  [80,'CO','BB','Qh7h2d'],[80,'BTN','SB','JhJdJc'],[80,'BTN','BB','Th9d8c'],
  [100,'UTG','BB','6h3d2c'],
  [100,'UTG+1','BB','Th9h2h'],
  [100,'LJ','BB','7d7c3h'],
  [100,'HJ','BB','Td4h2h'],
  [100,'CO','BB','AdTh6h'],
  [60,'UTG','BB','KhQh9h'],
  [60,'UTG+1','BB','Kh9d4h'],
  [60,'LJ','BB','Ah6d4c'],
  [60,'CO','BB','QhJh9d'],
  [60,'BTN','BB','KhQdQc'],
  [50,'SB','BB','Jh7h4d'],[60,'SB','BB','Kh7h7d'],[100,'SB','BB','Ah9d5c'],
]);

test('a king of hearts removes potential callers while leaving every AA available',()=>{
  assert.deepEqual(values('calls',0),[6,6,2.822,1.67]);
  assert.deepEqual(values('calls',-1),[18.02,19.35,24.76,27.04]);
});
test('QQ can only beat KK on AAA with both remaining queens, plus two chops',()=>{
  assert.equal(values('queens',2)[0],.20);
});

test('QTs makes a king-high straight on QJ9-K while LJ can still have AT',()=>{
  const lesson=articleFor('double');
  const turn=lesson.flopLead.board+'Kh';
  const ats=range(lesson.matchup,'LJ',turn,lesson.holding).filter(r=>r.hand==='ATo');
  assert.equal(ats.length,9);
  for(const {combo} of ats){
    const rivers=riverOutcomes(turn,lesson.holding,combo);
    assert.ok(rivers.every(r=>r.result===(r.card[0]==='A'?0:-1)),combo);
  }
  const example=lesson.sections.flatMap(s=>s.paragraphs).find(p=>p.includes(boardText('Kh')));
  assert.match(example,/K\s*(?:高|high)\s*順/);
});

test('555 and 765 require different actors to check before IP can make the first bet',()=>{
  assert.deepEqual(values('fives',-1),[45.05,50.6,4.35]);
  assert.deepEqual(values('lead',-1),[55.1,27.29,38.24,40.53]);
});

test('the last queen of spades blocks suited QJ while removing either ace costs the same AJ mass',()=>{
  assert.deepEqual(values('last-jack',0),[.766,2.298,2.298,2.298]);
  assert.deepEqual(values('last-jack',1),[.536,0,4.988,4.452]);
});

test('two runner cards give TT an extra straight on J72 and J5 an extra straight on J74',()=>{
  assert.deepEqual(values('five',1),[21.62,20,18.38,20]);
});

test('60bb checks occur on A88 far more often than on another low paired board',()=>{
  assert.deepEqual(values('lower-pair',0),[98.72,98.8,78.33,99.99]);
  assert.deepEqual(values('lower-pair',-1),[78.33,8.56,13.11]);
});

test('100bb BB first bets are conditioned on SB checking each exact flop',()=>{
  assert.deepEqual(values('hundred',2),[0,1.98,0,1.23]);
  assert.deepEqual(values('hundred',4),[.81,24.59,59.67,70.33]);
});

test('a paired turn can leave the larger full house to the player with the better pocket kicker',()=>{
  const rivers=slug=>{
    const example=articleFor(slug).sections.find(s=>s.riverStudy);
    assert.ok(example,slug);
    return riverData(example.riverStudy).games[0][0];
  };
  const boats=rivers('boats');
  assert.deepEqual(riversFor(boats,1),['Kc','Kh','Ks']);
  assert.deepEqual(boats.filter(r=>r[1]<0).map(r=>r[0]),['Qh']);
  assert.deepEqual(riversFor(rivers('nines'),1),['9c','9s','Ad']);
});

function blindLesson(slug,depth,family){
  const lesson=articleFor(slug);
  const {controls,report}=lessonStudy(lesson);
  const path=reportPreset(report.replace('report/','matchups/'));
  assert.deepEqual([path.depth,path.pot,path.opener,path.defender,path.role,path.family],
    [depth,'4bet','SB','BB','oop',family]);
  for(const offset of [0,2]){
    const [bb,sb]=controls.nodeIds.slice(offset,offset+2);
    const match=reportFor(bb);
    assert.equal(nodes[bb].parent,sb);
    assert.equal(match.depth,offset?75-depth:depth);
    assert.ok(match.oop.groups[family]);
    const raise=match.line.split('-').at(-2);
    [bb,sb].forEach((id,j)=>{
      const node=nodes[id],hand=controls.examples[offset+j];
      const ix=node.actions.findIndex(a=>a.code===(j?raise:'C'));
      assert.ok(node.hands[hand]?.freq[ix]>0,id+' '+hand);
    });
  }
  return lesson;
}

test('35bb AK on K64 fares worse with more AA and K6 in the 40bb calling range',()=>{
  blindLesson('rare-kings',35,'all');
  assert.deepEqual(values('rare-kings',2),[.978,2.898,0,.53]);
  assert.deepEqual(values('rare-kings',3),[8.16,41.88,8.53,41.96]);
  assert.deepEqual(values('rare-kings',4),[84.49,75.87,97.52,90.79]);
});

test('BB checks on each physical board, on actual opportunities and from the start use three denominators',()=>{
  blindLesson('both-check',40,'all');
  assert.deepEqual(values('both-check',0),[97.52,90.79,97.43,90.65]);
  assert.deepEqual(values('both-check',2),[62.69,53.38,49.4,37.21]);
  assert.deepEqual(values('both-check',3),[1.61,1.27,4.99,3.48]);
  assert.deepEqual(values('both-check',4),[16.42,5,.84,25.05]);
});

test('A98 gives TT three backdoor straights that it loses on A93',()=>{
  const lesson=blindLesson('dry-nine',35,'aceDry');
  assert.deepEqual(values('dry-nine',1),[1.304,1.684,3.346,3.346]);
  assert.deepEqual(values('dry-nine',2),[86.36,91.21,77.62,94.49]);
  const [[tt,j8]]=replayGames(lesson,3);
  assert.deepEqual(riversFor(tt,-1),
    ['7c','7d','7h','7s','Qc','Qd','Qh','Qs','Td','Ts']);
  assert.deepEqual(riversFor(j8,1),
    ['9c','9h','9s','Ac','Ad','Kc','Kd','Kh']);
  assert.deepEqual(values('dry-nine',4),[25.28,.34,16.71,58.88]);
});

test('the ace of hearts can remove all SB flush draws except a sliver of KJs at 40bb',()=>{
  const lesson=blindLesson('wet-two',40,'aceWet');
  assert.deepEqual(values('wet-two',1),[.12,0,1.094,.004]);
  assert.deepEqual(values('wet-two',2),[74.64,85.64,76.9,87.24]);
  const [[kj,ak]]=replayGames(lesson,3);
  assert.deepEqual(kj.filter(r=>r[1]!==1).map(r=>r[0]).sort(),['Tc','Td','Ts']);
  assert.deepEqual(ak.filter(r=>r[1]!==1).map(r=>r[0]).sort(),['Kc','Kd']);
  assert.deepEqual(values('wet-two',4),[6.52,11.13,5.95,4.11]);
});

test('with K5 the last five is the only rescue against KK, while Q8 and 87 add trips on K88',()=>{
  blindLesson('little-boat',40,'pairLow');
  assert.deepEqual(values('little-boat',0),[.125,.525,0,0]);
  assert.deepEqual(values('little-boat',2),[1.224,.6,0,1.176]);
  assert.deepEqual(values('little-boat',4),[1.68,.24,1.6,15.67]);
});

test('a backdoor royal flush adds a runout against four kings, yet unblocks AKs on KKQ',()=>{
  const lesson=blindLesson('ace-blocks',35,'pairHigh');
  assert.deepEqual(values('ace-blocks',1),[0,3.636,0,1.818]);
  assert.deepEqual(values('ace-blocks',2),[.508,.254,.836,1.672]);
  const [[clubs],[hearts]]=replayGames(lesson,3);
  assert.ok(clubs.every(r=>r[1]===-1));
  assert.deepEqual(hearts.filter(r=>r[1]!==-1).map(r=>r[0]),['Th']);
  assert.deepEqual(values('ace-blocks',4),[8.08,.47,.58,22.54]);
});

test('on three hearts the same straight can win every river, chop one river or lose all other rivers',()=>{
  const lesson=blindLesson('three-hearts',40,'mono');
  assert.deepEqual(values('three-hearts',0),[0,.004,0,0]);
  assert.deepEqual(values('three-hearts',2),[29.88,92.36,22.18,92.59]);
  const [[red,black,set]]=replayGames(lesson,3);
  assert.ok(red.every(r=>r[1]===-1));
  assert.deepEqual(black.filter(r=>r[1]!==1).map(r=>r.slice(0,2)),[['8h',0]]);
  assert.equal(set.filter(r=>r[1]===-1).length,10);
  assert.deepEqual(riversFor(set,0),['8h']);
  assert.deepEqual(values('three-hearts',4),[25.51,18.2,.55,20.05]);
});

test('on JT9 changing the heart in Q8 switches one lost full house for one lost chop',()=>{
  const lesson=blindLesson('missed-queen',35,'run');
  assert.deepEqual(values('missed-queen',0),[0,0,.624,2.352]);
  assert.deepEqual(values('missed-queen',1),[84.61,78.89,63.38,50.96]);
  assert.deepEqual(values('missed-queen',2),[15.32,19.62,23.96,21.08]);
  const [[queen,eight,low]]=replayGames(lesson,3);
  const result=(rows,card)=>rows.find(r=>r[0]===card)[1];
  assert.deepEqual([result(queen,'Th'),result(eight,'Th'),result(eight,'Qh'),result(low,'Qh')],[-1,1,-1,0]);
  assert.deepEqual(values('missed-queen',4),[6.36,1.43,6.84,26.19]);
});

test('the same two tens are physically available on the representative and both comparison flops',()=>{
  const lesson=articleFor('both-check');
  const cards=searchText(lesson.intro).match(/t[shdc]t[shdc]/)?.[0]?.replaceAll('t','T');
  assert.ok(cards);
  const {matchup:m}=lesson;
  for(const {board} of paired.groups.all.examples){
    assert.equal(new Set((cards+board).match(/../g)).size,5,cards+' on '+board);
  }
  const initial=reportFor(lesson.nodeIds[0]).oop.groups.all.board;
  assert.equal(equity(m,'SB',initial,cards),49.46);
});

test('a checked AKT running out a jack leaves TT only ten winners against QQ but forty against 88',()=>{
  const lesson=articleFor('both-check'),study=lesson.sections.at(-1).riverStudy;
  assert.equal(study?.board,'AhKdTcJh');
  assert.deepEqual(study.seats,['BB','SB']);
  const [[eights,queens]]=riverData(study).games;
  assert.equal(riversFor(eights,1).length,40);
  assert.deepEqual(riversFor(eights,0),['Qc','Qd','Qh','Qs']);
  assert.equal(riversFor(queens,1).length,10);
  assert.deepEqual(riversFor(queens,0),['Qd','Qh']);
});

test('the report opens on KT9 with the BB, then T96 gives 87s a straight and two straight-flush outs',()=>{
  const l=articleFor('second-heart');
  const {hero,actor,board}=l.flopLead;
  assert.deepEqual([hero,actor,board],['BB','BB','KhTd9h']);
  assert.deepEqual(values('second-heart',1),[.596,1.748,.66,.66]);
  assert.deepEqual(values('second-heart',2),[31.4,52.49,90.38,93.86]);
  const winners=replayGames(l,3)[0].map(rivers=>riversFor(rivers,1));
  assert.deepEqual(winners,[['5h'],['Th'],['5h','Th']]);
  assert.deepEqual(values('second-heart',4),[0,92.41,49.28,26.36]);
});

function decision(slug,id,cards){
  const l=articleFor(slug);
  const {controls,report}=lessonStudy(l);
  assert.ok(controls.nodeIds.includes(id));
  assert.equal(controls.nodeIds[0],id);
  assert.equal(l.holding,cards);
  assert.equal(controls.spectrum[0],id);
  assert.equal(controls.spectrum[3],'deal');
  assert.equal(controls.spectrum[4],nodes[id].actor==='BB'?'0':'1');
  assert.equal(controls.spectrum[5],cards);
  const preset=reportPreset(report.replace('report/','matchups/'));
  assert.equal(preset.role,'oop');
  assert.equal(preset.family,classify(nodes[id].board.match(/../g)));
  assert.equal(preset.depth,nodes[id].depth);
  return l;
}
test('35bb KK on AT5 has no two-heart opponent yet the king of hearts adds nine winning rivers',()=>{
  const l=decision('backdoor-king','f35-sb-bb-AhTh5d','KhKc');
  assert.deepEqual(values('backdoor-king',0),[38.37,41.9,68.6,54.4]);
  assert.deepEqual(values('backdoor-king',1),[0,0,3.772,3.59]);
  const [[black],[red]]=replayGames(l,2);
  assert.deepEqual(riversFor(black,1),['Jc','Jd','Js','Kd']);
  assert.equal(red.filter(r=>r[1]===1).length,13);
  assert.deepEqual(values('backdoor-king',3),[4.42659,4.42736,6.42446,6.42212]);
});

test('AT and TT have close equity on AT5 but differ in AA removal and frequency of the small bet',()=>{
  const l=decision('similar-equity','f40-sb-bb-AhTh5d','AsTc');
  assert.deepEqual(values('similar-equity',0),[80.26,80.07,98.7,66.1]);
  assert.deepEqual(values('similar-equity',1),[.966,2.898,.668,0]);
  assert.deepEqual(values('similar-equity',2),[17.16,16.16,55.21,55.53]);
  const [[diamonds,off]]=replayGames(l,3);
  assert.equal(diamonds.filter(r=>r[1]===-1&&r[0][1]==='d').length,9);
  assert.equal(off.filter(r=>r[1]===0).length,44);
  assert.deepEqual(values('similar-equity',4),[43.2,51.6,98.7,66.1]);
});

test('the LJ example on A85 calls 20.9bb with an offsuit ace-king, leaving the two eights and an ace as chops',()=>{
  const l=articleFor('turn-eight');
  const [id]=l.nodeIds;
  const example=searchText(l.intro).match(/a[shdc]k[shdc]/)?.[0];
  assert.ok(example);
  const key=example[1]===example[3]?'AKs':'AKo';
  const call=nodes[id].actions.findIndex(a=>a.code==='C');
  assert.ok(nodes[id].hands[key].freq[call]>0);
  assert.deepEqual(values('turn-eight',1),[98.86,7.95,90.91,98.86]);
});

test('A9 keeps Q8 and J8 available on AKT, while A8 loses 23 river cards against A9 after a deuce',()=>{
  const l=decision('third-kicker','f40-sb-bb-AhKdTc','As9d');
  assert.deepEqual(values('third-kicker',0),[99.9,91.9,93.4,0]);
  assert.deepEqual(values('third-kicker',1),[1.75,2.1,3.378,2.548]);
  assert.deepEqual(values('third-kicker',2),[50,37.42,62.58,58.54]);
  const [[nine],[eight]]=replayGames(l,2);
  assert.equal(nine.filter(r=>r[1]===0).length,44);
  assert.deepEqual([1,0,-1].map(v=>eight.filter(r=>r[1]===v).length),[3,18,23]);
  assert.deepEqual(values('third-kicker',3),[16.49115,16.48815,15.15089,14.94219]);
  assert.deepEqual(values('third-kicker',4),[1.3,82,.7,93.6]);
});

test('A8 jams JT9 despite less raw equity than A9 and keeps more of the pot against strong hands',()=>{
  decision('bottom-or-draw','f35-sb-bb-JhTd9h','As8d');
  assert.deepEqual(values('bottom-or-draw',0),[42.17,45.66,100,0]);
  assert.deepEqual(values('bottom-or-draw',1),[23.78,3.53,67.73,93.78]);
  assert.deepEqual(values('bottom-or-draw',2),[28.48,20.3,28.23,21.8]);
  assert.deepEqual(values('bottom-or-draw',3),[11.48671,11.53369,8.23615,8.0864]);
  assert.deepEqual(values('bottom-or-draw',4),[0,0,1.764,2.352]);
});

test('on JT9 after the ten of hearts, one more heart can make two different straight flushes',()=>{
  const l=decision('high-straight','f40-sb-bb-JhTd9h','KhQs');
  assert.deepEqual(values('high-straight',0),[0,0,.62,0]);
  assert.deepEqual(values('high-straight',1),[94.32,17.2,62.98,21.46]);
  assert.deepEqual(values('high-straight',2),[87.8,97.7,97.1,42.3]);
  const [[black],[red]]=replayGames(l,3);
  assert.deepEqual([black,red].map(cards=>cards.filter(r=>r[1]===-1).length),[9,1]);
  assert.deepEqual([black,red].map(cards=>cards.find(r=>r[0]==='Qh')[1]),[-1,1]);
  assert.equal(red.find(r=>r[0]==='7h')[1],-1);
  assert.deepEqual(values('high-straight',4),[47.34749,46.3489,16.13554,16.0327]);
});

test('the fourth heart makes QQ a flush, unless AA fills up on that heart or holds the ace of hearts',()=>{
  const l=articleFor('ace-fills');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','KhJh7h','QhQs']);
  assert.deepEqual(values('ace-fills',0),[5.25,4.6,6,0]);
  assert.deepEqual(values('ace-fills',1),[11.36,42.73,5.56,7.78]);
  const [,[black,red]]=replayGames(l,2);
  assert.equal(riversFor(black,1).length,10);
  assert.ok(!riversFor(black,1).includes('Ah'));
  assert.deepEqual(riversFor(red,1),['Qc','Qd']);
  assert.deepEqual(values('ace-fills',3),[16.98,38.22,12.41,16.78]);
  assert.deepEqual(values('ace-fills',4),[76.34,2.82,11.09,92.94]);
});

test('the hero in each replay opens the matching hand class in their preflop decision',()=>{
  const mismatches=[];
  for(const l of articles){
    if(!l.flopLead||!l.holding)continue;
    const {controls}=lessonStudy(l);
    const raiser=l.matchup.pot==='3bet'?l.matchup.defender:l.matchup.opener;
    const index=l.flopLead.hero===raiser?1:0;
    const decision=nodes[controls.nodeIds[index]];
    assert.equal(decision.actor,l.flopLead.hero,l.id);
    if(controls.examples[index]!==handClass(l.holding))mismatches.push(l.id);
  }
  assert.deepEqual(mismatches,[]);
});

test('555 after the ace of diamonds leaves one possible higher quad, removed by A5',()=>{
  const l=articleFor('fives');
  assert.equal(l.holding,'6s5s');
  const [[six],[ace],[four]]=replayGames(l,2);
  assert.deepEqual([six,ace,four].map(r=>riversFor(r,-1)),[['As'],[],['As']]);
  assert.deepEqual(values('fives',2),[.51,1.02,1.02]);
});

test('the BB can hold all the sixes while LJ has more boats on K66 than on 866',()=>{
  const l=articleFor('last-six');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','8h6d6c','6s5s']);
  assert.deepEqual(values('last-six',0),[1.01,.66,0,0]);
  assert.deepEqual(values('last-six',1),[0,.09,.93,.51]);
  const [[eights,aces]]=replayGames(l,2);
  assert.deepEqual(riversFor(eights,-1),['8c']);
  assert.ok(aces.every(r=>r[1]===1));
  assert.deepEqual(values('last-six',2),[4.34,4.34,8.69,.15]);
  assert.deepEqual(values('last-six',3),[93.89,88.53,55.85,44]);
  assert.deepEqual(values('last-six',4),[58.59,.13,27.32,95.26]);
});

test('facing a check, J7 leaves more 88 to fold on AT5 despite fewer rivers to make a straight',()=>{
  const l=decision('unblock-eights','f35-sb-bb-AhTh5d-X','Jc7s');
  assert.deepEqual(values('unblock-eights',0),[6.62,7.81,91,4.9]);
  assert.deepEqual(values('unblock-eights',1),[.084,.042,.006,.01]);
  assert.deepEqual(values('unblock-eights',2),[17.79,13.45,5.46,15.18]);
  const [[seven],[eight]]=replayGames(l,3);
  const ranks=rows=>riversFor(rows,1).map(card=>card[0]).join('');
  assert.deepEqual([ranks(seven),ranks(eight)],['8888','7777QQQQ']);
  assert.deepEqual(values('unblock-eights',4),[1.36956,1.79027,.6716,.61593]);
});

test('the queen that beats JT on T859 becomes a winning river on J859 against KJ',()=>{
  const l=articleFor('queen-river');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','Th8d5c','JsTs']);
  assert.deepEqual(values('queen-river',0),[4.188,.09,3.069,1.41]);
  assert.deepEqual(values('queen-river',1),[1.215,.81,.06,.13]);
  const [[ace,king]]=replayGames(l,2);
  const [[other]]=replayGames(l,3);
  assert.deepEqual([ace,king,other].map(run=>run.find(r=>r[0]==='Qh')[1]),[0,-1,1]);
  assert.deepEqual([ace,king,other].map(run=>run.filter(r=>r[1]===1).length),[33,33,11]);
  assert.deepEqual(values('queen-river',4),[57.07,54.39,21.56,21.56]);
  assert.deepEqual(values('queen-river',5),[99.19,55.6,.34,21.1]);
});

test('K5 removes identical KK mass before a check, different KK after it, and reverses the flush race',()=>{
  const l=decision('heart-five','f40-sb-bb-AhTh5d-X','Kh5s');
  assert.deepEqual(values('heart-five',0),[23.34,21.65,98.7,32.5]);
  assert.deepEqual(values('heart-five',1),[1.578,1.578,.158,.27]);
  assert.deepEqual(values('heart-five',2),[10.31,8.89,10.28]);
  const [[king,clean],[five,other]]=replayGames(l,3);
  assert.deepEqual([king,clean,five,other].map(rows=>rows.filter(r=>r[1]===1).length),[15,16,7,16]);
  assert.deepEqual([king,five].map(rows=>rows.find(r=>r[0]==='Qh')[1]),[1,-1]);
  assert.deepEqual(values('heart-five',4),[6.5265,7.55614,4.16089,4.65704]);
});

test('fixed TT does not inherit two averaged check rates and can chop only on Broadway against the higher set of kings',()=>{
  const l=decision('paired-denominator','f40-sb-bb-AhKdTc-X','TsTd');
  assert.deepEqual(values('paired-denominator',0),[54.57,56.68,54.07,65.54]);
  assert.deepEqual(values('paired-denominator',1),[1.672,0,.747,0]);
  assert.deepEqual(values('paired-denominator',2),[87.42,87.15,5.15,5.15]);
  const [[kings]]=replayGames(l,2);
  assert.equal(kings.filter(r=>r[1]===0).length,4);
  assert.deepEqual(riversFor(kings,1),['Th']);
  assert.deepEqual(values('paired-denominator',3),[61.9,40.8,99,42.8]);
  assert.deepEqual(values('paired-denominator',4),[23.27,4.02,1.33,23.14]);
});

test('at 60bb the two overpairs left against A9 on 988 are TT and JJ below AA',()=>{
  assert.deepEqual(values('lower-pair',3),[91.57,20.3,91.26,87.4]);
  const [id]=articleFor('lower-pair').nodeIds;
  const call=nodes[id].actions.findIndex(a=>a.code==='C');
  assert.deepEqual(['TT','JJ','QQ','KK','AA'].map(h=>nodes[id].hands[h].freq[call]>0),[true,true,false,false,true]);
});

test('AKT after checking contains more absolute 88 at 40bb but far less as a share against 99',()=>{
  const l=decision('rare-check','f35-sb-bb-AhKdTc-X','9s9c');
  assert.deepEqual(values('rare-check',0),[24.79,59.92,21.06,21.9]);
  assert.deepEqual(values('rare-check',1),[54.16,1.31,20.24,15.36]);
  assert.deepEqual(values('rare-check',2),[89.44,25.03,89.44,21]);
  const [[eights,kings]]=replayGames(l,3);
  assert.deepEqual([1,0,-1].map(v=>eights.filter(r=>r[1]===v).length),[36,6,2]);
  assert.ok(kings.every(r=>r[1]===-1));
  assert.deepEqual(values('rare-check',4),[16.01819,16.48843,16.52933,14.32863]);
});

test('T9 makes a boat on AT99 but still needs the last nine against either flopped set',()=>{
  const l=articleFor('second-boat');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','AhTd9h','Ts9s']);
  assert.deepEqual(values('second-boat',0),[1.78,0,0,.49]);
  assert.deepEqual(values('second-boat',1),[1.89,.03,1.89,1.845]);
  const [[aces,tens,two,ak]]=replayGames(l,2);
  assert.deepEqual([riversFor(aces,1),riversFor(tens,1)],[['9d'],['9d']]);
  assert.deepEqual([two,ak].map(cards=>riversFor(cards,1).length),[41,42]);
  assert.deepEqual(values('second-boat',3),[65.38,17.57,82.07,72.66]);
  assert.deepEqual(values('second-boat',4),[24.23,.84,43.11,96.35]);
});

test('on JT9 removing TT makes second pair overtake top pair despite weaker equity against both subsets',()=>{
  const l=decision('hidden-set','f35-sb-bb-JhTd9h-X','AsTc');
  assert.deepEqual(values('hidden-set',0),[44.51,65.88,47.41,60.95]);
  assert.deepEqual(values('hidden-set',1),[7.54,18.75,21.84]);
  assert.deepEqual(values('hidden-set',2),[3.48,4.71,70.97,73.93]);
  const [[ten],[jack]]=replayGames(l,3);
  assert.deepEqual(ten.filter(r=>r[1]!==-1).map(r=>r[0]).sort(),['Jc','Js']);
  assert.equal(jack.filter(r=>r[1]===1).length,7);
  assert.deepEqual(values('hidden-set',4),[23.70905,23.89786,23.87156]);
  assert.deepEqual(values('hidden-set',5),[65.88,60.95,50.2,52.52]);
});

test('on JT92 against QQ, the same seven rivers beat 87 and chop against Q8',()=>{
  const l=decision('seven-rivers','f40-sb-bb-JhTd9h-X','Qs8h');
  assert.deepEqual(values('seven-rivers',0),[84.72,79.04,34,95.2]);
  assert.deepEqual(values('seven-rivers',1),[1.163,2.237,.434,.574]);
  const [[high,kq],[low,lowKq]]=replayGames(l,2);
  const againstQueens=['8c','8d','8s','Kc','Kd','Kh','Ks'];
  assert.deepEqual(riversFor(high,0),againstQueens);
  assert.deepEqual(riversFor(low,-1),againstQueens);
  assert.deepEqual(riversFor(kq,0),['Kd','Kh','Ks']);
  assert.equal(riversFor(lowKq,-1).length,44);
  assert.deepEqual(values('seven-rivers',3),[81.57,67.76,8.13,2.62]);
  assert.deepEqual(values('seven-rivers',4),[40.00625,39.93451,35.96731,35.96072]);
});

test('AKT 77 leaves more J8 than 88, and the eight of clubs can block an extra offsuit T8',()=>{
  const l=decision('club-eight','f35-sb-bb-AhKdTc','7s7c');
  assert.deepEqual(values('club-eight',0),[15.87,14.51,96,84]);
  assert.deepEqual(values('club-eight',1),[1.296,.648,.084,.168]);
  assert.deepEqual(values('club-eight',2),[59.29,68.48,11.15,11.47]);
  const [[seven],[eight]]=replayGames(l,3);
  assert.deepEqual([seven,eight].map(run=>run.filter(r=>r[1]===-1).length),[12,11]);
  assert.deepEqual([seven,eight].map(run=>run.find(r=>r[0]==='8h')[1]),[-1,1]);
  assert.deepEqual(values('club-eight',4),[.864,.384,.48]);
  assert.deepEqual(values('club-eight',5),[2.83421,1.47869,.59679,-.91922]);
});

test('a seven of hearts puts a straight flush on the board but a held eight beats that board',()=>{
  const l=articleFor('shared-flush');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','6h5h4h','KhJh']);
  assert.deepEqual(values('shared-flush',0),[3.65,.73,1.71,.64]);
  assert.deepEqual(values('shared-flush',1),[.184,.04,0,.144]);
  const [[redEight,redAce,black]]=replayGames(l,2);
  assert.deepEqual([redEight,redAce,black].map(rows=>rows.find(r=>r[0]==='7h')[1]),[-1,0,0]);
  assert.deepEqual([redEight,redAce,black].map(rows=>rows.find(r=>r[0]==='2h')[1]),[0,0,0]);
  assert.deepEqual(values('shared-flush',3),[92.78,94.91,100,88.17]);
  assert.deepEqual(values('shared-flush',4),[76.01,0,13.79,99.23]);
});

test('KTs on K94 loses to every actual top pair and on Q94 makes a straight on the jack of diamonds',()=>{
  const l=articleFor('weaker-king');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','Kh9d4c','KsTs']);
  assert.deepEqual(values('weaker-king',0),[1.365,.708,.495,.198]);
  assert.deepEqual(values('weaker-king',1),[13.74,43.3,50.97,63.06]);
  const [[diamond,dry]]=replayGames(l,2);
  assert.deepEqual([diamond,dry].map(r=>r.filter(x=>x[1]===1).length),[5,7]);
  const [[nutDraw,noDraw]]=replayGames(l,3);
  assert.deepEqual([nutDraw,noDraw].map(r=>r.filter(x=>x[1]===1).length),[33,41]);
  assert.deepEqual([diamond,dry,nutDraw,noDraw].map(r=>r.find(x=>x[0]==='Td')[1]),[-1,1,-1,-1]);
  assert.deepEqual(values('weaker-king',4),[63.06,22.73,36.41,93.82]);
  assert.deepEqual(values('weaker-king',5),[5.63,5.98,55.92,0]);
  assert.deepEqual(values('weaker-king',6),[55.92,0,44.07,99.98]);
});

test('A7 on A979 wins more often against 77 than AK, while on A645 both AA and AK offer eight different wins',()=>{
  const l=articleFor('seven-kicker');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','Ah9d7c','As7s']);
  assert.deepEqual(values('seven-kicker',0),[1.04,.28,.08]);
  assert.deepEqual(values('seven-kicker',1),[6.59,8.36,1.01,1.87]);
  assert.deepEqual(values('seven-kicker',2),[70.2,9.09,91.62,96.16,85.62]);
  const [[king,boat]]=replayGames(l,3);
  assert.deepEqual(riversFor(king,1),['7d','7h']);
  assert.deepEqual(riversFor(king,0),['9c','9h','Ac']);
  assert.deepEqual(riversFor(boat,1),['9c','9h','Ac','Ad']);
  assert.deepEqual(values('seven-kicker',4),[0,.1,3.23]);
  const [[aces,diamonds]]=replayGames(l,4);
  assert.deepEqual(riversFor(aces,1),['3c','3d','3h','3s','8c','8d','8h','8s']);
  assert.deepEqual(riversFor(diamonds,1),['3c','3h','3s','7c','7h','8c','8h','8s']);
  assert.deepEqual(values('seven-kicker',5),[24.83,25,43.56,1.21]);
  assert.deepEqual(values('seven-kicker',6),[.70,.66,.83]);
});

test('60bb HJ has a 4bet jam but no small 4bet, whereas CO can raise to 20bb and never does it with AA',()=>{
  const l=articleFor('missing-hijack');
  const {report,controls:{nodeIds}}=lessonStudy(l);
  assert.equal(reportPreset(report.replace('report/','matchups/')).pot,'3bet');
  assert.deepEqual([l.flopLead.hero,l.flopLead.actor,l.flopLead.board,l.holding],['HJ','BB','Ah9d5h','KsKc']);
  const [hj,bb,jam,lj,co,vsLJ,vsCO]=nodeIds.map(id=>nodes[id]);
  assert.equal(hj.parent,nodeIds[1]);
  assert.equal(bb.actor,'BB');
  assert.deepEqual(hj.actions.map(a=>a.code),['F','C','RAI']);
  assert.equal(jam.parent,nodeIds[0]);
  assert.ok(jam.actions.find(a=>a.code==='C').jam);
  assert.deepEqual([vsLJ.parent,vsCO.parent],[nodeIds[3],nodeIds[4]]);
  assert.deepEqual([lj.actions[2].code,co.actions[2].code,co.hands.AA.freq[2]],['R20.1','R20',0]);
  assert.deepEqual(values('missing-hijack',0),[46.13,46.7,7.17]);
  assert.deepEqual(values('missing-hijack',1),[4.56,1.44,6,0]);
  assert.deepEqual(values('missing-hijack',2),[3.03,.12,.18,0]);
  assert.deepEqual(values('missing-hijack',3),[27.11,39.11,40.73]);
  assert.deepEqual(values('missing-hijack',4),[5.62,9.17,2.19,4.11]);
  assert.deepEqual(values('missing-hijack',5),[4.24,8.79,55.15,58.82]);
  const runs=replayGames(l,5);
  assert.deepEqual(runs.flat().map(g=>g.filter(([,r])=>r===1).length),[1,0,10,8]);
  assert.deepEqual(runs[1].map(g=>g.find(([c])=>c==='9h')[1]),[1,-1]);
});

test('97 makes a straight flush on JT88, but the queen of hearts can improve both straight flushes at once',()=>{
  const l=articleFor('two-flushes');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','JhTh8d','9h7h']);
  assert.deepEqual(values('two-flushes',0),[1.44,.23,1.2,0]);
  assert.deepEqual(values('two-flushes',1),[63.99,73.64,86.52,86.81]);
  const [[royal,wheel,queens]]=replayGames(l,2);
  assert.deepEqual(riversFor(royal,-1),['Qh']);
  assert.ok([wheel,queens].every(g=>g.every(r=>r[1]===1)));
  const [[aceKing,aceTwo,secondSet]]=replayGames(l,3);
  assert.deepEqual([aceKing,aceTwo,secondSet].map(g=>g.filter(r=>r[1]===1).length),[0,1,35]);
  assert.deepEqual([aceKing,aceTwo,secondSet].map(g=>g.find(r=>r[0]==='8h')[1]),[-1,1,1]);
  assert.deepEqual(values('two-flushes',4),[.48,21.85,3.33,21.43]);
  assert.deepEqual(values('two-flushes',5),[86.81,42.57,60.31,85.37]);
  assert.deepEqual(values('two-flushes',6),[6.49,11.84,50.67,.01]);
});

test('on AKK one king eliminates all AKs, while on KKQ the suit changes only one of the 990 runouts against AKs',()=>{
  const l=articleFor('last-king');
  assert.deepEqual([l.flopLead.hero,l.flopLead.board,l.holding],['BB','AhKdKc','KsQs']);
  assert.deepEqual(values('last-king',0),[4,1.74,5.9,5.76]);
  assert.deepEqual(values('last-king',1),[.006,.024,.012,.012]);
  assert.deepEqual(values('last-king',2),[0,.012,.006,.012]);
  assert.deepEqual(values('last-king',3),[99.04,95.45,97.73]);
  const [[queens]]=replayGames(l,3);
  assert.deepEqual(riversFor(queens,0),['Tc','Td','Th','Ts']);
  assert.equal(riversFor(queens,1).length,40);
  assert.deepEqual(values('last-king',4),[99.04,66.03,89.7,89.76]);
  assert.deepEqual(values('last-king',5),[82.83,82.93,88.64,90.91]);
  const [[royal,boat]]=replayGames(l,5);
  assert.deepEqual(riversFor(royal,-1),['Ac','Ad','As','Th']);
  assert.deepEqual(riversFor(royal,0),['Qc','Qd']);
  assert.equal(riversFor(boat,1).length,44);
  assert.deepEqual(values('last-king',6),[11.55,12.59,69.21,.06]);
});

test('the only 17bb HJ hand can face KTo on KTT and QTT, but cannot face it on KKT',()=>{
  const l=articleFor('trapped-ten');
  const {report,controls}=lessonStudy(l);
  assert.equal(report,undefined);
  assert.deepEqual(controls.examples,['KTo','KK','KTo','KK']);
  const [bb,hj]=controls.nodeIds.map(id=>nodes[id]);
  assert.deepEqual([bb.actor,hj.actor,l.holding],['BB','HJ','KsTc']);
  assert.equal(bb.line[0],'F-F-F-R2.3-F-F-F-R9.3-R17');
  const column=hj.actions.findIndex(a=>a.code==='R17');
  const active=Object.keys(hj.hands).filter(h=>hj.hands[h].reach*hj.hands[h].freq[column]>0);
  assert.deepEqual(active,['KK']);
  const ev=code=>bb.hands.KTo.ev[bb.actions.findIndex(a=>a.code===code)];
  assert.equal(+(ev('F')-ev('C')).toFixed(3),.338);
  assert.equal(bb.hands.QQ.freq[bb.actions.findIndex(a=>a.code==='C')],.876);
  assert.deepEqual(values('trapped-ten',0),[5.7,.3,0,.66,5.34]);
  assert.deepEqual(values('trapped-ten',1),[1.44,.408,.408,.16]);
  assert.deepEqual(values('trapped-ten',2),[.15,.05,.05,0]);
  assert.deepEqual(values('trapped-ten',3),[93.74,89.29,88.64,70.45]);
  const [[plain,heart]]=replayGames(l,3);
  assert.equal(riversFor(plain,0).length,8);
  assert.equal(riversFor(heart,0).length,6);
  assert.deepEqual(riversFor(heart,-1),
    ['2h','3h','4h','5h','6h','7h','8h','9h','Ah','Kc']);
  assert.deepEqual(values('trapped-ten',4),[4.44,4.34,100,97.73]);
  const [[eight],[king]]=replayGames(l,4);
  assert.deepEqual(riversFor(eight,-1),['Ks']);
  assert.ok(king.every(r=>r[1]===1));
  assert.deepEqual(values('trapped-ten',5),[.2,0,4.55,0]);
  const [[red],[black]]=replayGames(l,5);
  assert.deepEqual(riversFor(red,1),['9h','Ah']);
  assert.ok(black.every(r=>r[1]===-1));
});

test('for AQs, a second gap reverses the order of family rates and contributions per ten thousand matched flops',()=>{
  const slug='two-missing';
  const lesson=blindLesson(slug,40,'gap2');
  assert.equal(lesson.flopLead.board,'AhQhTd');
  assert.equal(lesson.holding,'AsQs');
  assert.deepEqual(values(slug,0),[8.17,7.12,7.97,6.44,3.17]);
  assert.deepEqual(values(slug,1),[588,1212,1680,1132,4164]);
  assert.deepEqual(values(slug,2),[22.44,40.32,62.6,34.09,61.6]);
  assert.deepEqual(values(slug,3),[16.39,25.1,47.14,18.71,19.04]);
  assert.deepEqual(values(slug,4),[2.92,1.06,.84,25.05]);
  assert.deepEqual(values(slug,5),[.136,0,1.122,2.091,.936]);
  assert.deepEqual(values(slug,6),[77.91,75.72,53.14,64.04]);
  for(const i of [1,2,3])assert.ok(lesson.sections[i].chart.unit!=='%');
});
