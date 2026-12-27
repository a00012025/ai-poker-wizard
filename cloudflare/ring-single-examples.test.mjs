import assert from 'node:assert/strict';
import test from 'node:test';
import {ringSingleGroups} from './study/content/flop/ring-single-groups.js';
import {range,count,equity,sample} from './study/content/flop/short-report-study.js';
import {boardText} from './study/notation.js';
import {riverOutcomes} from './study/runout.js';
import {deck} from './study/board.js';

const cases=new Map(ringSingleGroups.flatMap(g=>g.list).map(l=>[l.id.slice(12),l]));

test('J64 cannot treat the two one-pair semi-bluffs as the whole shove range',()=>{
  const {matchup,holding,sections,rule}=cases.get('king-shove');
  const pair=r=>r.combo.includes('Kh')&&r.category===1;
  const share=f=>equity(matchup,'HJ','Jh6h4h',holding,f);
  const bare=share(pair),withStrong=share(r=>pair(r)||[3,5].includes(r.category));
  const price=sections[0].chart.rows.at(-1)[1];
  assert.deepEqual([bare,price,withStrong],[43.81,41.44,29.95]);
  assert.ok(rule.includes('同花')&&rule.includes('暗三條')&&rule.includes(withStrong+'%'));
});

test('the seventh-rank straight draws on 865 exclude 77 as well as other 97s',()=>{
  const {matchup,holding,sections}=cases.get('seven-price');
  const rows=range(matchup,'BTN','8h6d5c',holding).filter(r=>r.hand.includes('7'));
  const pairs=count(rows,r=>r.hand==='77'),draws=count(rows,r=>r.hand!=='77'&&r.category!==4);
  assert.deepEqual([count(rows,()=>true),pairs,count(rows,r=>r.category===4),draws],[14.285,2.475,2.88,8.93]);
  const explanation=sections[2].paragraphs.join('');
  assert.ok(explanation.includes(pairs+' 組')&&explanation.includes(draws+' 組'));
});

test('a rounded T52 summary reports the whole CO range, not a KK-specific frequency',()=>{
  const {matchup,flopLead,rule}=cases.get('button-trap');
  const {item,peer}=sample(matchup);
  const board=[item,peer].find(x=>x.board===flopLead.board);
  assert.equal(board.bet,0);
  assert.ok(rule.includes(board.bet+'%')&&/整體|範圍/.test(rule));
});

test('on a red eight the only missing card to make a royal is the ten already in the other hand',()=>{
  const {chart,riverStudy:{board,hands}}=cases.get('ten-below').sections.at(-1);
  const hero=hands[0][0],opponent='KhKs';
  assert.ok(hands[1].includes(opponent));
  const x=riverOutcomes(board,hero,opponent).find(r=>r.card==='8h');
  assert.deepEqual([x.hero.best,x.villain.best],['QhJhTh9h8h','AhKhQhJh8h']);
  const royal=['Ah','Kh','Qh','Jh','Th'].filter(c=>!x.villain.best.includes(c));
  assert.deepEqual(royal,['Th']);
  assert.ok(hero.includes(royal[0]));
  assert.ok(chart.insight.includes('皇家同花順')&&chart.insight.includes(boardText(royal[0])));
});

test('against T8 the 976 flop already has no wins, and a jack raises the straight by one rank',()=>{
  const {paragraphs,riverStudy:{board,hands}}=cases.get('same-straights').sections.at(-1);
  const hero=hands[0][0],opponent='Th8h',flop=board.slice(0,6);
  const runouts=deck.filter(c=>!(flop+hero+opponent).includes(c))
    .flatMap(c=>riverOutcomes(flop+c,hero,opponent));
  assert.equal(runouts.filter(x=>x.result>0).length,0);
  assert.equal(runouts.filter(x=>x.result===0).length,2*129);
  const turn=riverOutcomes(board,hero,opponent);
  assert.equal(turn.filter(x=>x.result===0).length,3);
  const blank=turn.find(x=>x.card==='2s');
  assert.deepEqual([blank.hero.best[0],blank.villain.best[0]],['9','J']);
  assert.ok(paragraphs.join('').includes(blank.hero.best[0]+' 高順'));
});

test('KQ on AJ4 wins at the queen kicker against K9 and the best five include the ace',()=>{
  const {sections}=cases.get('gutshot-four');
  const x=riverOutcomes('AhJd4c2s','KsQs','Kc9c').find(r=>r.card==='7h');
  assert.deepEqual([x.result,x.hero.best,x.villain.best],[1,'AhKsQsJd7h','AhKcJd9c7h']);
  assert.ok(sections[0].paragraphs.join('').includes('K9'));
  assert.doesNotMatch(sections[3].paragraphs.join(''),/K 高/);
});

test('on AQ4 one pair of queens is a different call range from keeping all hands with a heart',()=>{
  const {matchup,sections}=cases.get('ace-or-kings');
  const keep=r=>r.category>=2||r.hand.startsWith('A')||r.hand.includes('Q');
  const share=equity(matchup,'HJ','AhQh4h','KhKs',keep);
  assert.equal(share,49.18);
  const {rows,insight}=sections[2].chart;
  for(const amount of [share,...rows.slice(-2).map(([,n])=>n)])assert.ok(insight.includes(amount+'%'));
});

test('all 44 rivers lose against queens full of aces, including the remaining jacks',()=>{
  const {chart,riverStudy:{board,hands}}=cases.get('off-jack').sections.at(-1);
  const rows=riverOutcomes(board,hands[0][0],'AsQc');
  assert.equal(rows.filter(x=>x.result===-1).length,44);
  const jack=rows.find(x=>x.card[0]==='J');
  const boat=p=>p.best[0]+' 滿 '+p.best[6];
  for(const p of [jack.hero,jack.villain])assert.ok(chart.insight.includes(boat(p)));
});

test('on 432 the ace and six turns have different theoretical higher straights absent from this UTG open',()=>{
  const {matchup,resolution}=cases.get('wheel-lead');
  for(const [card,combo,high] of [['Ac','6c5c','6'],['6c','7c5c','7']]){
    const turn='4h3h2d'+card;
    const blank=riverOutcomes(turn,'5s4s',combo).find(x=>x.card==='9d');
    assert.deepEqual([blank.result,blank.villain.category,blank.villain.best[0]],[-1,4,high]);
    const ranks=high+'5';
    assert.ok(!range(matchup,'UTG',turn,'5s4s').some(r=>r.hand.startsWith(ranks)));
    assert.ok(resolution.includes(ranks),ranks);
  }
});
