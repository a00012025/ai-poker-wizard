import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {core} from './study/content/core/index.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {suitDecision} from './study/suit-decisions.js';

const lesson=id=>core.find(l=>l.id==='core-'+id);
const cards=s=>s.match(/[2-9TJQKA](?:♠️|🔷|❤️|☘️)/gu)??[];

test('the A9o reverse implied odds example deals the flop and turn to the hand from UTG',()=>{
  const l=lesson('rfi');
  const hole=cards(l.intro);
  const scenario=l.sections.flatMap(s=>s.paragraphs).find(p=>/HJ/.test(p)&&/88/.test(p)&&/AJ/.test(p));
  const board=cards(scenario);
  assert.deepEqual(hole.map(c=>c[0]),['A','9']);
  assert.deepEqual(board.map(c=>c[0]),['A','7','2','3']);
  assert.equal(new Set([...hole,...board]).size,6);
});

test('after UTG opens 22 and BTN calls, the button can show up with A7s or a higher set but cannot c-bet',()=>{
  const l=lesson('rfi-deep');
  const id='d100-UTG-BTN-2',n=nodes[id];
  assert.ok(l.nodeIds.includes(id));
  const call=n.actions.findIndex(a=>a.code==='C');
  assert.equal(n.actor,'BTN');
  for(const h of ['A7s','77'])assert.ok(n.hands[h].freq[call]>0);
  const example=l.sections.find(s=>s.paragraphs.some(p=>p.includes('A7')));
  assert.doesNotMatch(example.paragraphs.join(''),/(?:承受|面對)(?:對手的)?(?:延續下注|c-?bet)/i);
});

test('the two AJs losses compare different 4bets at 40bb and 100bb',()=>{
  const lessonData=lesson('rfi-cutoff-ace');
  for(const [id,size,label] of [['br-c40-BB-CO-R9.2','RAI','40bb AJs'],['br-c100-BB-CO-R11.5','R24','BB AJs']]){
    const n=nodes[id];
    const ev=code=>n.hands.AJs.ev[n.actions.findIndex(a=>a.code===code)];
    const difference=+(ev(size)-ev('C')).toFixed(3);
    const section=lessonData.sections.find(s=>s.chart?.rows.some(([name,value])=>name===label&&value===difference));
    assert.ok(section,id);
    const amount=section.paragraphs.join('').match(/AJs[^。]*少賺(?:超過|約)\s*([\d.]+)bb/);
    assert.ok(amount,id);
    const precision=amount[1].split('.')[1]?.length??0;
    assert.equal(+amount[1],+(-difference).toFixed(precision),id);
  }
});

test('on A92, the two overcards that missed against 44 actually 3bet from BB at 40bb',()=>{
  const l=lesson('opening-early-low'),id='ft-8032-UTG-BB-R2';
  const n=nodes[id];
  assert.ok(l.nodeIds.includes(id));
  const spot=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes('44')&&p.includes('A♠️9❤️2☘️'));
  const hand=spot.match(/沒中的 ([KQJT][QJT][so]?)/)[1];
  const classes=hand.length===2?[hand+'s',hand+'o']:[hand];
  const action=n.actions.findIndex(a=>a.code==='R8.5');
  assert.ok(classes.some(h=>n.hands[h].freq[action]>0),hand);
});

test('BTN risks two more blinds when it shoves 10bb, the half-blind change is in net loss only',()=>{
  const l=lesson('short-rfi-connectors');
  const section=l.sections.find(s=>s.chart?.unit==='bb'&&s.chart.label.includes('65s')&&s.chart.label.includes('BB'));
  const lossFor=depth=>section.chart.rows.find(([label])=>label===depth+'bb')[1];
  assert.equal(nodes['c10-BB-BTN'].pot-nodes['c8-BB-BTN'].pot,2);
  assert.equal(+(lossFor(8)-lossFor(10)).toFixed(2),.53);
  assert.doesNotMatch(section.paragraphs.join(''),/多投入約?半個大盲/);
});

test('at 10bb BTN does not call a shove with A3s, it jams over the 2bb open',()=>{
  const l=lesson('short-rfi-ace-nine');
  for(const [id,code] of [['d10-LJ-BTN-2','RAI'],['d10-LJ-BTN-2jam','F']]){
    const n=nodes[id];
    assert.ok(l.nodeIds.includes(id));
    assert.equal(n.hands.A3s.freq[n.actions.findIndex(a=>a.code===code)],1);
  }
  const example=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes('A3s')&&p.includes('0.135bb'));
  assert.doesNotMatch(example,/願意跟注你? 10bb 全下/);
});

test('SB flats are about 1.78% of deals at 14bb, or 7.58% conditional on continuing',()=>{
  const l=lesson('defence-sb-depth'),id='d14-CO-SB-2';
  const n=nodes[id];
  const call=n.actions.find(a=>a.code==='C').freq;
  const defend=1-n.actions.find(a=>a.code==='F').freq;
  assert.ok(call<.02&&call/defend>.075);
  const intro=l.sections[0].paragraphs[0];
  assert.doesNotMatch(intro,/其中[^。]{0,8}不到 2%/);
  assert.ok(intro.includes((100*call/defend).toFixed(2)+'%'));
});

test('20bb CO QJs loses the kicker to both AJo and KJs, which HJ calls and UTG folds',()=>{
  const l=lesson('field-cutoff');
  for(const pos of ['UTG','HJ']){
    const n=nodes['d20-'+pos+'-CO-3jam'];
    for(const h of ['AJo','KJs'])assert.equal(n.hands[h].freq[n.actions.findIndex(a=>a.code==='C')],pos==='HJ'?1:0);
  }
  const text=l.sections.flatMap(s=>s.paragraphs).find(p=>['AJo','KJs','QJs'].every(h=>p.includes(h)));
  assert.doesNotMatch(text,/QJs.{0,8}讓你拿價值/);
});

test('BTN never releases 55 to BB at 30bb, both sizes are called and the jam has no fold equity against 55',()=>{
  const l=lesson('bb');
  for(const id of ['c30-BTN-BB3','d30-BTN-BB-3jam']){
    const n=nodes[id];
    assert.equal(n.hands['55'].freq[n.actions.findIndex(a=>a.code==='C')],1);
  }
  const example=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes('55')&&p.includes('81%'));
  assert.doesNotMatch(example,/直接拿下底池/);
});

test('at 50bb CO 4bets to 15 and compares both flats and shoves, only the shove can close the action before the flop',()=>{
  const l=lesson('defence-four-ak');
  const s=l.sections.find(s=>s.chart?.rows.some(([label])=>label==='AKs 對反推'));
  assert.deepEqual(s.chart.rows.map(([h])=>h).sort(),['AKs','AKo'].flatMap(h=>[h+' 對反推',h+' 對平跟']).sort());
  assert.doesNotMatch(s.paragraphs.join(''),/只重建.{0,10}推回/);
});

test('at 30bb BTN raises to 6.3 less than UTG+1 but 3bets more often with all-ins included',()=>{
  const l=lesson('field-return-jack');
  const responses=['UTG+1','BTN'].map(seat=>nodes['d30-UTG-'+seat+'-2'].actions);
  const [smallEarly,smallLate]=responses.map(actions=>actions.find(a=>a.code==='R6.3').freq);
  const [allEarly,allLate]=responses.map(actions=>actions.filter(a=>a.code.startsWith('R')).reduce((s,a)=>s+a.freq,0));
  assert.ok(smallEarly>smallLate&&allEarly<allLate);
  assert.match(l.title,/6\.3bb|非全下/);
});

test('the SB ATo chart distinguishes flats at 12 and 14bb from the new 5.5bb raise at 20bb',()=>{
  const l=lesson('field-cold-jack');
  const chart=l.sections.find(s=>s.chart?.rows.some(([label,v])=>label==='14bb'&&v===30.5)).chart;
  for(const d of [12,14,17,20]){
    const n=nodes['d'+d+'-UTG-SB-2'];
    assert.equal(n.actions.some(a=>a.code==='R5.5'),d>=17);
    assert.equal(n.hands.ATo.freq[n.actions.findIndex(a=>a.code==='R5.5')]??0,d===20?.145:0);
  }
  assert.match(chart.insight,/20bb/);
});

test('BTN can shove 88 because SB squeezed to 8.1 at 30bb, and BB cannot flop another pocket pair with A7o',()=>{
  const l=lesson('squeeze-king-nine');
  const n=nodes['sq30-CO-BTN-SB-raise-F'];
  assert.equal(n.actor,'BTN');
  assert.ok(n.line[0].includes('R8.1'));
  const vals=n.hands['88'].ev;
  const example=l.sections.find(s=>s.paragraphs.some(p=>p.includes('88')&&p.includes('A7o')));
  const call=n.actions.findIndex(a=>a.code==='C'),jam=n.actions.findIndex(a=>a.code==='RAI');
  assert.equal(+(vals[jam]-vals[call]).toFixed(2),.02);
  assert.doesNotMatch(example.paragraphs.join(''),/面對小盲全下|組成.{0,10}口袋對/);
});

test('the shallower AJo jam costs BTN more than calling the 80bb BB squeeze to 11.5',()=>{
  const l=lesson('field-squeeze-price');
  const amounts=l.sections[0].paragraphs.join('').match(/補 [\d.]+bb/g)??[];
  for(const [stack,code] of [[40,'RAI'],[80,'R11.5']]){
    const id='br-d'+stack+'-BTN-SB-2-C';
    assert.ok(l.nodeIds.includes(id));
    const n=nodes[id];
    assert.equal(n.line[0].split('-').at(-2),'R2.3');
    const call=(code==='RAI'?stack:11.5)-2.3;
    assert.ok(amounts.includes('補 '+call.toFixed(1)+'bb'));
    assert.equal(n.hands.AJo.freq[n.actions.findIndex(a=>a.code===code)],1);
  }

});

for (const [id,flop,misread] of [
  ['bvb-tree','K♠️7♠️4❤️',/只剩 3 高/],
  ['bvb-deep-deuces','9♠️8🔷4❤️',/只有七高/]
])test('on '+flop+' the highest card on the board plays ahead of both hole cards',()=>{
  const l=lesson(id);
  const example=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes(flop));
  assert.doesNotMatch(example,misread);
});

test('BB holds K8o when weighing a call against the 14bb SB shove',()=>{
  const l=lesson('bvb-ace'),n=nodes['bc14-RAI'];
  assert.equal(n.actor,'BB');
  const delta=n.hands.K8o.ev[1]-n.hands.K8o.ev[0];
  const example=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes('K8o')&&p.includes(delta.toFixed(3)+'bb'));
  assert.doesNotMatch(example,/遇到 K8o/);
});

test('86s and 87s call both limp 3bets, but only the fraction that first raised to 6bb gets to decide',()=>{
  const l=lesson('bvb-limp-ace-king');
  const fifty=nodes['bc50-C-R6-R14'];
  const jam=nodes['bc50-C-R6-RAI'];
  const first=nodes['br-c60-SB-C'];
  const sixty=nodes['br-c60-SB-C-R6-R15'];
  const paragraphs=l.sections.flatMap(s=>s.paragraphs);
  assert.ok(paragraphs.some(p=>/50bb[^。]*86s/.test(p)));
  assert.ok(paragraphs.some(p=>/50bb[^。]*直接推[^。]*86s[^。]*棄牌/.test(p)));
  for(const [hand,raise] of [['86s',.08],['87s',.07]]){
    assert.equal(jam.hands[hand].freq[jam.actions.findIndex(a=>a.code==='F')],1);
    assert.equal(first.hands[hand].freq[first.actions.findIndex(a=>a.code==='R6')],raise);
    assert.equal(sixty.hands[hand].reach,4*raise);
    for(const n of [fifty,sixty]){
      assert.equal(n.actor,'BB');
      assert.equal(n.hands[hand].freq[n.actions.findIndex(a=>a.code==='C')],1);
    }
    assert.ok(paragraphs.some(p=>p.includes('60bb')&&p.includes(hand)&&
      p.includes(sixty.hands[hand].reach+' 組')&&p.includes('15bb')),hand);
  }
});

test('changing the suit of the king only compares AK against the same middle pair on the same flop',()=>{
  const text=lesson('bvb-limp-ace-king').sections.flatMap(s=>s.paragraphs)
    .find(p=>p.includes('Q♠️8❤️4♠️')&&p.includes('8🔷6🔷'));
  assert.ok(text);
  for(const [hand,shown] of [['AsKd','A♠️K🔷'],['AsKs','A♠️K♠️']]){
    const [equity]=showdownRates('Qs8h4s',hand,['8d6d']);
    assert.ok(text.split('。').some(s=>s.includes(shown)&&s.includes((100*equity).toFixed(2)+'%')),shown);
  }
});

test('after a 2bb LJ open and SB flat, both BB stacks have room to shove',()=>{
  const l=lesson('coverage-pairs');
  const legal=l.nodeIds.filter(id=>id.includes('-LJ-SB-')).map(id=>{
    const n=nodes[id];
    const bb=n.stacks[n.positions.indexOf('BB')];
    const raised=Number(n.line[0].split('-').find(x=>x.startsWith('R')).slice(1));
    return bb-raised;
  });
  assert.deepEqual(legal,[2,14]);
  const paragraph=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes('44 平跟'));
  assert.doesNotMatch(paragraph,/多了一個能推/);
});

test('BTN 64s becomes a rare open at 750 and disappears only at 500',()=>{
  const l=lesson('stage-button');
  const opens=['t10261-BTN','t10200-BTN'].map(id=>nodes[id].hands['64s'].freq[1]);
  assert.deepEqual(opens,[.0051,0]);
  assert.doesNotMatch(l.title,/就不開/);
});
test('the 98s comparison against the BB at 152 is hypothetical',()=>{
  const l=lesson('bubble-early');
  const n=nodes['i15-UTG'];
  assert.equal(n.hands['98s'].freq[n.actions.findIndex(a=>a.code==='R2')],0);
  const s=l.sections.find(s=>s.chart?.rows.some(([label])=>label.includes('98s')));
  assert.match(s.paragraphs[0],/假設|假如|試算/);
});

test('on the 34bb squeeze a jack and ten block only half of the TT that each opponent brought',()=>{
  const l=lesson('icm-squeeze');
  const tt=['ai30-CO-sq-jam','ai30-BTN-sq-jam'].map(id=>nodes[id].hands.TT.reach);
  assert.deepEqual(tt,[6,1.662]);
  const section=l.sections.find(s=>s.paragraphs.some(p=>p.includes('62.2%')));
  assert.match(section.paragraphs.join(''),new RegExp((tt[1]/2).toFixed(2).replace('.','\\.')+' 組'));
});
test('a 10bb SB still has a small limp frequency even with AA',()=>{
  const l=lesson('bubble-short-blind'),n=nodes['t11601-SB'];
  const limp=n.hands.AA.freq[n.actions.findIndex(a=>a.code==='C')];
  assert.equal(limp,.0006);
  assert.doesNotMatch(l.question,/AA 都不補/);
  assert.doesNotMatch(l.title,/突然不見/);
});

test('switching perspective after HJ shoves 87s does not imply a fold',()=>{
  const l=lesson('final-table');
  const h=nodes['f17465-HJ'];
  assert.equal(h.hands['87s'].freq[h.actions.findIndex(a=>a.code==='R11')],1);
  assert.equal(nodes['ft-17465-HJ-CO-R11'].line[0],'F-F-F-R11');
  const paragraphs=l.sections.flatMap(s=>s.paragraphs).join('');
  assert.doesNotMatch(paragraphs,/棄牌起來|(EV)\s*簡寫成\s*\1/);
});

test('winning the head-to-head 11bb wager puts BB first in chips, safe from busting on the very next hand',()=>{
  const l=lesson('final-table');
  const n=nodes['f17465-HJ'];
  const stacks=[...n.stacks];
  const bb=n.positions.indexOf('BB');
  stacks[n.positions.indexOf('HJ')]-=stacks[bb];
  stacks[bb]*=2;
  assert.deepEqual(stacks.sort((a,b)=>b-a).slice(0,2),[22,13]);
  assert.doesNotMatch(l.sections[0].paragraphs.join(''),/仍有可能下一手.*出局/);
});

test('BB A5s flat-calls the 2bb open but folds to a 25bb open shove',()=>{
  const l=lesson('final-button-blinds');
  const call=amount=>{const n=nodes['ft-17213-BTN-BB-R'+amount];return n.hands.A5s.freq[n.actions.findIndex(a=>a.code==='C')]};
  assert.deepEqual([call(2),call(25)],[1,0]);
  const s=l.sections.find(s=>s.chart.label.includes('A5s'));
  assert.doesNotMatch(s.paragraphs[0],/大盲[^。]*都跟注全下/);
});

test('PKO 54s compares absolute changes in the price and the frequency of calling',()=>{
  const {sections}=lesson('pko');
  const threshold=sections[1].chart, calls=sections[4];
  const changes=[
    [threshold.insight, threshold.rows[0][1]-threshold.rows[1][1]],
    [threshold.insight, threshold.rows[0][1]-threshold.rows[3][1]],
    [calls.paragraphs[0], calls.chart.rows[1][1]-calls.chart.rows[0][1]],
  ];
  for (const [description,diff] of changes) {
    const points=Array.from(description.matchAll(/相差約 ([0-9.]+)%/g),m=>Number(m[1]));
    assert.ok(points.some(p=>Math.abs(p-diff)<0.11),description);
  }
});

test('the fourth spade locks up opposite results against the same Q9 in the A7 comparison',()=>{
  const paragraph=lesson('board-suits').sections[2].paragraphs.find(p=>p.includes('3♠️'));
  assert.ok(paragraph?.includes('44'));
  for(const [holding,result] of [['As7c',1],['Ah7c',-1]]){
    const outcomes=riverOutcomes('Ks7s2s3s',holding,'Qs9d');
    assert.equal(outcomes.filter(r=>r.result===result).length,44);
  }
});

test('A63 separates BTN-only bets from extra copies of hand classes already opened by LJ',()=>{
  const l=lesson('ace-mix');
  const [lj,btn]=l.nodeIds.slice(0,2).map(id=>nodes[id].hands);
  for(const [common,total] of [[true,298],[false,354.85]]){
    const hands=Object.entries(btn).filter(([h])=>Object.hasOwn(lj,h)===common);
    const count=hands.reduce((sum,[,row])=>sum+row.reach,0);
    const bets=hands.reduce((sum,[,row])=>sum+row.reach*(1-row.freq[0]),0);
    assert.equal(+count.toFixed(2),total);
    const text=l.sections[1].paragraphs.join('');
    assert.ok(text.includes(total+' 組'));
    assert.ok(text.includes((100*bets/count).toFixed(2)+'%'));
  }
});

test('the KJ flush draw in the straight comparison returns to the two-club 765',()=>{
  const l=lesson('board-straight-gaps');
  const text=l.sections[2].paragraphs.find(p=>p.includes('K☘️J☘️'));
  const named=cards(text);
  assert.deepEqual(named.filter(c=>'765'.includes(c[0])),['7🔷','6☘️','5☘️']);
  assert.equal(named.filter(c=>c.includes('☘️')).length,4);
});

test('A62 retains the actual BTN call branch after HJ raises to 4.45, including the QJs exception',()=>{
  const l=lesson('oop-field'),id='hj-Ad6s2h-X-vs-R1p35-vs-R4p45',n=nodes[id];
  assert.ok(l.nodeIds.includes(id));
  assert.equal(n.actor,'BTN');
  assert.deepEqual(n.line.slice(1),['X-R1.35-R4.45','']);
  assert.equal(n.pot,12.5);
  const calls=n.actions.findIndex(a=>a.code==='C');
  const rows=l.sections.at(-1).chart.rows;
  assert.deepEqual(rows.map(([,x])=>x),[97.35,11.86,99.56,99.78]);
  for (const [h,x] of rows) {
    assert.equal(x,+(100*n.hands[h].freq[calls]).toFixed(2));
    assert.ok(n.hands[h].reach>0);
  }
  assert.ok(n.hands.QJs.reach<.43 && n.hands.QJo.reach>3.8);
});

test('K72 distinguishes BTN facing a c-bet from HJ facing the identical stab after a check',()=>{
  const l=lesson('board-queen-flush'),id='hj-Ks7s2s-X-vs-R1p35';
  assert.ok(l.nodeIds.includes(id));
  const [bet,stab]=[nodes['hj-Ks7s2s-vs-R1p35'],nodes[id]];
  assert.deepEqual([bet.actor,stab.actor],['BTN','HJ']);
  assert.deepEqual([bet.line[1],stab.line[1]],['R1.35','X-R1.35']);
  assert.ok(!l.sections.flatMap(s=>s.paragraphs).some(p=>p.includes('領打')));
  const calls=l.sections.slice(-2).map(s=>s.chart.rows.map(([,x])=>x));
  assert.deepEqual(calls,[[99.8,98.7,78.9],[42.8,97.8,68.4]]);
});

test('T87 half-pot pressure is separate from the frequency of checking after the 8.2bb 3bet',()=>{
  const l=lesson('board-missed-sets');
  const [main,low]=l.nodeIds.map(id=>nodes[id]);
  assert.deepEqual([main.board,low.board],['Th8d7c','9h7h3d']);
  const pct=n=>+(100*n.actions.find(a=>a.code==='X').freq).toFixed(1);
  assert.deepEqual([pct(main),pct(low)],[62,12.1]);
  assert.ok(l.question.includes(pct(main)+'%'));
});

test('AT on 933 plays the public pair and A9s makes two pair even though the HJ flat excludes A9o',()=>{
  const l=lesson('bb-three-ranges');
  const n=nodes[l.nodeIds.find(id=>id.startsWith('br-'))];
  const i=n.actions.findIndex(a=>a.code==='C');
  assert.deepEqual(['ATo','A9o','A9s'].map(h=>n.hands[h].freq[i]),[.93,0,1]);
  const text=l.sections[4].paragraphs[0];
  assert.doesNotMatch(text,/AT[^。]*A high/);
  assert.match(text,/A9s[^。]*兩對/);
  assert.match(text,/一對 3|公對 3/);
});

test('after the CO 50bb 4bet jam KQo folds and AKo calls from the range which raised to 6.9bb',()=>{
  const l=lesson('fourbet'),id='d50-CO-BTN-4jam';
  assert.ok(l.nodeIds.includes(id));
  const n=nodes[id], call=n.actions.findIndex(a=>a.code==='C');
  assert.equal(n.actor,'BTN');
  assert.equal(n.pot,59.4);
  assert.deepEqual(['KQo','AJo','AKo'].map(h=>[n.hands[h].reach,n.hands[h].freq[call]]),
    [[4.584,0],[5.376,.45536],[12,1]]);
  const text=l.sections[3].paragraphs.join('');
  assert.match(text,/KQo[^。]*棄牌/);
  assert.match(text,/AKo[^。]*跟注/);
  assert.ok(text.includes('45.5%'));
});

test('on 7659 with three clubs Q8s can be a made flush as well as a straight',()=>{
  const l=lesson('turn-check-blinds'),id='iso-7d6c5c-X-X-9c';
  assert.ok(l.nodeIds.includes(id));
  const i=nodes[id].actions.findIndex(a=>a.code==='R6');
  const text=l.sections.flatMap(s=>s.paragraphs).join('');
  for(const [hand,label,rate] of [['Qc8c','Q☘️8☘️',.559],['Qs8s','Q♠️8♠️',.02]]){
    const row=suitDecision(id,hand);
    assert.ok(row.reach>0);
    assert.equal(row.freq[i],rate);
    const sentence=text.split('。').find(s=>s.includes(label));
    assert.ok(sentence?.includes(+(rate*100).toFixed(1)+'%'));
  }
});

test('the AK and 96 counterexamples are kept outside the actual BB vs BTN turn raise',()=>{
  const l=lesson('turn-barrel-nines');
  const first=nodes['c30-BB-BTN'],call=first.actions.findIndex(a=>a.code==='C');
  for (const h of ['AKs','AKo']) assert.equal(first.hands[h].freq[call],0);
  const key=seat=>'c30-'+seat+'-Ad6s2h9c-X-vs-R7p9';
  const raised=seat=>suitDecision(key(seat),'9d6c').freq[nodes[key(seat)].actions.findIndex(a=>a.code==='R16.25')];
  assert.equal(raised('BTN'),0);
  assert.equal(raised('LJ'),.253);
  const text=l.sections[1].paragraphs.join('');
  assert.match(text,/AK[^。]*翻前|翻前[^。]*AK/);
  assert.ok(l.sections[2].paragraphs.some(p=>p.includes('LJ')));
});

test('the final straight-vs-flush counterexample switches Aces to a suit that never shoves on this turn',()=>{
  const l=lesson('turn-barrel-three');
  const id=l.nodeIds[0],jam=nodes[id].actions.findIndex(a=>a.code==='RAI');
  assert.deepEqual(['AsAh','AcAh'].map(h=>suitDecision(id,h).freq[jam]),[.799,0]);
  assert.match(l.resolution,/0%|不會[直接]*推|沒有[用選擇]*全下/);
});

test('JTs or JTo on K729 needs one of two inside ranks, unlike the open-ended draw with 86',()=>{
  const l=lesson('turn-raise-trap'),id=l.nodeIds[1],n=nodes[id];
  assert.equal(n.board,'Ks7d2h9c');
  assert.ok(suitDecision(id,'JsTh').freq[n.actions.findIndex(a=>a.code==='R7.3')]>0);
  const wins=riverOutcomes(n.board,'JsTh','Kh9d').filter(r=>r.result===1);
  assert.deepEqual(wins.map(r=>r.card[0]).sort(),[...'8888QQQQ']);
  const text=l.sections[0].paragraphs.join('');
  assert.match(text,/雙卡順/);
  assert.doesNotMatch(text,/雙頭順/);
});

test('the 4bet pot comparisons express equity and folding-rate differences in percentage points',()=>{
  const s=lesson('mixed-club-ten').sections[6];
  const [[,noClub],[,withClub],[,called],[,calledClub]]=s.chart.rows;
  const price=162.5*(calledClub-called)/100;
  assert.equal(+price.toFixed(1),3.1);
  assert.ok(s.paragraphs.join('').includes((withClub-noClub).toFixed(1)+'%'));
  const a=lesson('mixed-ace-five');
  const ak=suitDecision('f80-lj-sb-7d6c5c-X','AhKh').equity;
  const headUp=100-a.sections[1].chart.rows[2][1];
  const points=(ak*100-headUp).toFixed(1);
  assert.equal(points,'31.2');
  assert.ok(a.sections[3].paragraphs.join('').includes(points+'%'));
});
