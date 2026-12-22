import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {boardText} from './study/notation.js';
import {reportFor,reportHash,reportPreset} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

function article(id){
  const entry=articleById.get(id);
  assert.ok(entry,'Missing lesson '+id);
  return entry;
}
const charts=id=>article(id).lesson.sections.map(({chart})=>chart.rows.map(([,v])=>v));

for(const [slug,topic,decision,combo,response,family,opener='HJ'] of [
  ['sixes','oop_field','srp80-utg-btn-As7d2c','6s6d','-vs-R2p35','aceDry','UTG'],
  ['king-queen','ip_field','hj-Jh9d7c-X','KdQd','-vs-R2p2','gap2'],
  ['same-rate','oop_field','hj-KhTd5h','TsTc','-vs-R1p35','broad'],
  ['diamond-jack','oop_field','hj-9h7h3d','QdJd','-vs-R2p2','small']
]){
  test(slug+' opens the right side of the BTN flat, then follows that exact suit to the opposite action',()=>{
    const entry=article('core-board-'+slug),l=entry.lesson;
    const {nodeIds,examples,spectrum}=lessonStudy(l).controls;
    assert.equal(entry.unit.topic,topic);
    assert.deepEqual([nodeIds[0],spectrum[0],spectrum[5]],[decision,decision,combo]);
    assert.ok(suitDecision(decision,combo).reach>0);
    assert.deepEqual(l.replyStudy,{id:decision+response,combo});
    assert.ok(nodeIds.includes(decision+response));
    for(const [i,id] of nodeIds.entries())assert.ok(nodes[id].hands[examples[i]]?.reach>0,id);
    const {depth,actor,board}=nodes[decision];
    const role=topic==='ip_field'?'ip':'oop';
    assert.equal(actor,role==='ip'?'BTN':opener);
    assert.deepEqual(l.matchup,{depth,pot:'SRP',opener,defender:'BTN',role,family});
    const markdown=articleText(entry);
    assert.ok(markdown.includes('/report/'+depth+'/SRP/'+opener+'/BTN/'+role+'/'+family));
    for(const text of [markdown,readingPage(l,entry).replace(/<[^>]*>/g,'')]){
      assert.ok(text.includes(boardText(board)));
      assert.ok(text.includes(boardText(combo)));
    }
  });
}

test('66 bets less on A72 even with more folds, and removing the same Ax ranks from each calling range reverses the equity gap',()=>{
  const [both,flat,fold,call,omit,family]=charts('core-board-sixes');
  assert.deepEqual(both,[52.42,74.76,37.5,75.4]);
  assert.deepEqual(flat,[0,56,70.5,86.5,100]);
  assert.deepEqual(fold,[30.88,19.76,26.24,23.8]);
  assert.deepEqual(call,[32.8,45.3,8.44,73.88]);
  assert.deepEqual(omit,[32.8,45.3,44.25,37.11]);
  assert.deepEqual(family,[68.14,64.06,58.55,58.92]);
});

test('KQ and AQ have similar equity after the HJ check but remove different ace-high folds, and moving to T87 reverses KQ by seat',()=>{
  const [both,fold,examples,aces,continueVs,faces,flat]=charts('core-board-king-queen');
  assert.deepEqual(both,[43.38,43.02,80.3,11.3]);
  assert.deepEqual(fold,[30.54,29.59,50.76,60.46]);
  assert.deepEqual(examples,[99.7,0,0,96.2]);
  assert.deepEqual(aces,[36.76,66.58]);
  assert.deepEqual(continueVs,[40.89,35.77,37.7,35.42]);
  assert.deepEqual(faces,[80.3,14,64.3,83.5]);
  assert.deepEqual(flat,[0,100,96.5,73.5]);
});

for(const [slug,depth,opener,hand,family,left,right,series='nines'] of [
  ['nines',20,'CO','A9o','small','7h5d2c','9h5d2c'],
  ['paired',80,'HJ','KJo','pairHigh','AdAc9h','AdAcKh'],
  ['straight',80,'CO','J9s','gap1','Th8d7c','Th9d7c'],
  ['hearts',40,'HJ','KJo','mono','QhJhTh','AhQhTh','hearts'],
  ['ace-nine',60,'HJ','A9o','aceDry','Ah6d5c','Ah9c6d','hearts'],
  ['two-pair',100,'HJ','KQo','run','QhJdTc','JdTc9h','hearts'],
  ['jack-ten',35,'CO','JTs','jack','Jh9d3c','Jh3c2d','jack-ten'],
  ['five-kicker',40,'CO','87s','pairLow','9h5d5c','5d5c2h','jack-ten'],
  ['king-high',100,'CO','J9s','pairLow','Ah9d9c','Th9d9c','jack-ten'],
  ['middle-king',20,'LJ','ATo','broad','KhQd7c','AdKh7c','middle-king'],
  ['lower-hearts',60,'LJ','98s','broad','AhKd2h','AhKd8h','middle-king'],
  ['threes',100,'LJ','53s','pairLow','5h5d3h','5h3d3h','middle-king'],
  ['royal',20,'UTG','AJo','gap1','KhJdTh','KhQdTh','royal'],
  ['nine-kicker',35,'UTG','22','pairLow','Kh9d9c','9d9c2h','royal'],
  ['eight-hearts',60,'UTG','Q8s','mono','AhKh8h','AhKh2h','royal'],
  ['free-card',100,'UTG','KQo','pairLow','Ah6h6d','9h6h6d','royal']
]){
  test(slug+' restores the exact BTN flat and the matched board pair from both article formats',()=>{
    const id='opener-btn-'+slug,entry=article(id),l=entry.lesson;
    const {nodeIds,examples}=lessonStudy(l).controls;
    const expected={depth,pot:'SRP',opener,defender:'BTN',role:'oop',family,spread:'matched'};
    assert.deepEqual(l.matchup,expected);
    assert.equal(entry.chapter.key,'opener-btn-'+series);
    const first='d'+depth+'-'+opener+'-BTN-2',n=nodes[first];
    assert.deepEqual([nodeIds[0],examples[0]],[first,hand]);
    assert.ok(n.hands[hand].freq[n.actions.findIndex(a=>a.code==='C')]>0);
    assert.ok(nodeIds.includes(n.parent));
    assert.equal(nodeIds.length,new Set(nodeIds).size);
    for(const [i,node] of nodeIds.entries())assert.ok(nodes[node].hands[examples[i]]?.reach>0,node);
    const m=reportFor(first),{peer,item}=distribution(m,'oop',family,'matched');
    assert.deepEqual([peer.board,item.board],[left,right]);
    const hash=reportHash(m,'oop',family,'bet','matched');
    assert.deepEqual(reportPreset(hash.slice(1)),{...expected,metric:'bet'});
    const md=articleText(entry);
    assert.ok(md.includes('/report/'+depth+'/SRP/'+opener+'/BTN/oop/'+family));
    assert.ok(md.includes('/spot/'+first+'/'+hand+'.md'));
    for(const text of [md,readingPage(l,entry).replace(/<[^>]*>/g,'')]){
      assert.ok(text.includes(boardText(left))&&text.includes(boardText(right)));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,value] of chart.rows)assert.ok(label&&Number.isFinite(value));
    }
  });
}

test('UTG keeps twenty straights on KJT and KQT but BTN adds almost all AJo and removing only that holding shrinks the AK equity gap',()=>{
  const [size,flat,straight,exact,removed,mono,deep]=charts('opener-btn-royal');
  assert.deepEqual(size,[75.72,39.92,23.59,0]);
  assert.deepEqual(flat,[0,62.6,99.5,100]);
  assert.deepEqual(straight,[20,6.5,20,19.94]);
  assert.deepEqual(exact,[83.84,8.94,8.94,83.84]);
  assert.deepEqual(removed,[71.97,65.27,71.31,70.25]);
  assert.deepEqual(mono,[98.46,17.72,6.24,6.45]);
  assert.deepEqual(deep,[12.76,12.46,12.44,11.5]);
});

test('the nine of spades blocks the only K9s on K99, but keeping the hearts helps on 992 and taking away 22 reverses the gap',()=>{
  const [size,flat,full,block,select,omit,forty]=charts('opener-btn-nine-kicker');
  assert.deepEqual(size,[76.45,22.12,20.77,32.13]);
  assert.deepEqual(flat,[5.5,68,84,100,100]);
  assert.deepEqual(full,[2.31,.91,.42,1.99]);
  assert.deepEqual(block,[.165,.845,3,3]);
  assert.deepEqual(select,[69.82,66.44,55.63,58.08]);
  assert.deepEqual(omit,[69.82,55.63,69.82,72.7]);
  assert.deepEqual(forty,[65.63,29.58,22.23,27.93]);
});

test('taking the eight of hearts off the board creates big and small flushes and a straight flush redraw on AK2',()=>{
  const [size,paired,flushed,flat,counts,equity,wheel,control]=charts('opener-btn-eight-hearts');
  assert.deepEqual(size,[48.68,4.89,6.09,1.03]);
  assert.deepEqual(paired,[13.18,5.75,8.37,4.51]);
  assert.deepEqual(flushed,[3.3,5.1,4.16,7.38]);
  assert.deepEqual(flat,[49.8,68.2,100,94.2,79]);
  assert.deepEqual(counts,[.706,1.886,3.644,5.434]);
  assert.deepEqual(equity,[83.7,73.43,82.42,87.55]);
  assert.deepEqual(wheel,[.1,0,99.9,95.56]);
  assert.deepEqual(control,[31.93,61.51,62.95,98.19]);
});

test('a free card costs more on 966 than A66 for the same BTN overcards and only the actual check branch can lead to a stab',()=>{
  const [raw,full,trips,top,hands,miss,live,flow]=charts('opener-btn-free-card');
  assert.deepEqual(raw,[56.96,55.43,1.4,41.28]);
  assert.deepEqual(full,[3.18,1.38,1.98,1.35]);
  assert.deepEqual(trips,[.46,3.98,1.42,4.75]);
  assert.deepEqual(top,[79.24,74.26]);
  assert.deepEqual(hands,[1.87,24.04,5.51,30.1]);
  assert.deepEqual(miss,[42.21,53.19,3.82,18.3]);
  assert.deepEqual(live,[33.79,48.79,35.91,48.79]);
  assert.deepEqual(flow,[21.48,25.15,77.12,33.57]);
});

test('a nine takes 88 below top pair but leaves TT ahead, and removing 9x nearly erases the change',()=>{
  const [bets,flat,top,pairs,without,first,depths]=charts('opener-btn-nines');
  assert.deepEqual(bets,[74.16,0.93,69.24,0.07]);
  assert.deepEqual(flat,[0,0,0,59.5]);
  assert.deepEqual(top,[7.95,3.74,13.18,20.78]);
  assert.deepEqual(pairs,[66.47,51.9,69.47,67.36]);
  assert.deepEqual(without,[66.47,51.9,63.95,63.35]);
  assert.deepEqual(first,[14.41,61.01,11.43,38.06]);
  assert.deepEqual(depths,[24.08,30.97,43.25,33.77]);
});

test('AAK gives HJ a bigger lead in full houses than AA9 but removes most of the cheap bets and weakens QQ',()=>{
  const [bets,boats,opening,queens,omit,frequency,utg]=charts('opener-btn-paired');
  assert.deepEqual(bets,[85.75,28.18,5.75,19.31]);
  assert.deepEqual(boats,[3.49,1.7,3.63,0.26]);
  assert.deepEqual(opening,[9,71.5,70.5,61.5]);
  assert.deepEqual(queens,[76.64,61.88,93.02,93.04]);
  assert.deepEqual(omit,[76.64,61.88,73.68,75.09]);
  assert.deepEqual(frequency,[87.69,46.99,79.68,30.84]);
  assert.deepEqual(utg,[99.33,39.62,56.55,57.26]);
});

test('the T87 edge is partly J9o, while LJ makes more straights on QT9 and still bets less',()=>{
  const [bets,straights,subset,queens,hj,lj]=charts('opener-btn-straight');
  assert.deepEqual(bets,[58.18,16.94,52.01,51.07]);
  assert.deepEqual(straights,[17.24,3.3,8,5.94]);
  assert.deepEqual(subset,[9.24,4,4,0]);
  assert.deepEqual(queens,[70.9,70.72,34.52,44.67]);
  assert.deepEqual(hj,[6.38,4.24,2.62,3.61]);
  assert.deepEqual(lj,[18.44,20,10.088,14.968]);
});

test('a backdoor diamond turns a losing flop call into a winning one with seven clean rivers against KcQs',()=>{
  const id='opener-btn-backdoor',entry=article(id),l=entry.lesson;
  const {nodeIds,spectrum}=lessonStudy(l).controls;
  assert.deepEqual([nodeIds[0],spectrum[5]],['hj-QhQd6h-X-vs-R1p35','Ac5c']);
  assert.ok(nodeIds.includes('hj-QhQd6h-vs-R1p35'));
  assert.ok(articleText(entry).includes(boardText('QhQd6h')));
  const [before,eq,gain,turns,rivers,path,opposite]=charts(id);
  assert.deepEqual(before,[98.9,29.7,47.8]);
  assert.deepEqual(eq,[37.38,40.15,59.02]);
  assert.deepEqual(gain,[2.163,-.114,2.425,.304]);
  assert.deepEqual(turns,[39.48,39.62,37.93,50.34]);
  assert.deepEqual(rivers,[0,7,8,11]);
  assert.deepEqual(path,[70.2,76.5,12.11,20.74]);
  assert.deepEqual(opposite,[37.38,31.37,99.5,56.2]);
});

test('44 and 55 account for almost all the A72 equity gap between 33 and 66 in position, yet more such pairs on K72 do not mean more raises',()=>{
  const id='opener-btn-underpairs',entry=article(id),l=entry.lesson;
  const {nodeIds,spectrum}=lessonStudy(l).controls;
  assert.deepEqual([nodeIds[0],spectrum[5]],['srp80-utg-btn-As7d2c-vs-R2p35','3s3d']);
  assert.ok(nodeIds.includes('srp50-utg-btn-As7d2c-vs-R2p35'));
  assert.ok(articleText(entry).includes(boardText('As7d2c')));
  const [pairs,fixed,between,omit,raises,price,depth]=charts(id);
  assert.deepEqual(pairs,[32.7,20.93,6.98,1.45]);
  assert.deepEqual(fixed,[41.8,1.3,22.7,.1]);
  assert.deepEqual(between,[8.38,90,4.07,4.1]);
  assert.deepEqual(omit,[30.9,34.52,31.86,32.14]);
  assert.deepEqual(raises,[103,87,87,87]);
  assert.deepEqual(price,[.0044,-.1496,-.0712,-.732]);
  assert.deepEqual(depth,[28.5,41.8,1.1,22.7]);
});

test('HJ has fewer flushes on both monotone flops while straights flip, and KhJd has a redraw even without BTN made flushes',()=>{
  const [bets,flush,straight,remove,fixed,opposed,twotone,reversed]=charts('opener-btn-hearts');
  assert.deepEqual(bets,[49.59,6.4,45.88,5.53]);
  assert.deepEqual(flush,[6.67,8.07,5.31,6.28]);
  assert.deepEqual(straight,[27.24,5.895,15,13.8]);
  assert.deepEqual(remove,[12.28,7.435,1,0]);
  assert.deepEqual(fixed,[76.71,90.21,82.6,93.01]);
  assert.deepEqual(opposed,[50,68.18,31.82,66.26]);
  assert.deepEqual(twotone,[3.93,33.04,53.18,52.28]);
  assert.deepEqual(reversed,[30.64,10.55,4.33,5.73]);
});

test('seven offsuit A9 combos change the 60bb two-pair lead; at 100bb removing them still leaves HJ ahead on A97',()=>{
  const [bets,flat,top,omit,holding,pair,deep]=charts('opener-btn-ace-nine');
  assert.deepEqual(bets,[30.58,56.02,51.15,52.89]);
  assert.deepEqual(flat,[23.9,13.6,0,0]);
  assert.deepEqual(top,[4.41,4.64,6.12,4.55]);
  assert.deepEqual(omit,[4.41,6.12,4.53,4.07]);
  assert.deepEqual(holding,[78.87,89.92,85.01,84.71]);
  assert.deepEqual(pair,[32.77,50.2,29.62,53.41]);
  assert.deepEqual(deep,[50,24.23,4.84,4.15]);
});

test('HJ has 24 straights on each connected board; turning bottom two into top two reverses the range trend for JsTs',()=>{
  const [bets,straight,nuts,paired,omit,depth,short]=charts('opener-btn-two-pair');
  assert.deepEqual(bets,[56.53,18.79,22.33,0.43]);
  assert.deepEqual(straight,[24,7.9,24,16.26]);
  assert.deepEqual(nuts,[16,1.92,16,11.44]);
  assert.deepEqual(paired,[69.16,71.6,19.4,63.1]);
  assert.deepEqual(omit,[71.72,71.76,71.57,77.07]);
  assert.deepEqual(depth,[73.23,31.94,68.98,71.05]);
  assert.deepEqual(short,[68.87,43.64,4.51,7.19]);
});

test('after a CO open, nearly all JTs starts calling by 35bb, yet the total JT flats shrink once offsuit combos are counted',()=>{
  const id='opener-btn-jack-ten',entry=article(id);
  const [flats,gap,called,mass,onBoard,redraw,frequency,remove,control]=charts(id);
  assert.deepEqual(flats,[0,99,98.6,59.1]);
  assert.deepEqual(gap,[.062,-.022,-.21,-.672]);
  assert.deepEqual(called,[22.49,22.49,37.56,34.27]);
  assert.deepEqual(mass,[0,11.88,3.94,7.08]);
  assert.deepEqual(onBoard,[8.91,7.95,0,1]);
  assert.deepEqual(redraw,[48.18,19.49,42.22,14.95]);
  assert.deepEqual(frequency,[3.31,16.64,3.35,16.63]);
  assert.deepEqual(remove,[74.03,75.37,76.64,75.85]);
  assert.deepEqual(control,[27.87,6.9,77.02,82.49]);
  for(const d of [30,40]){
    const m=reportFor('d'+d+'-CO-BTN-2');
    assert.equal(m.oop.groups.jack.board,'Jd8h4h');
  }
  assert.ok(lessonStudy(entry.lesson).controls.nodeIds.includes('d30-CO-BTN-3jam'));
});

test('65 outruns A5 on 955 until only made hands remain, and putting 87s back alone flips this comparison again',()=>{
  const [size,trips,made,all,redraw,omit,reinsert,low]=charts('opener-btn-five-kicker');
  assert.deepEqual(size,[81.33,35.15,76.48,30.24]);
  assert.deepEqual(trips,[4.6,3.15,4.06,3.43]);
  assert.deepEqual(made,[33.99,29.24,19.53,19.04]);
  assert.deepEqual(all,[92.57,93.3,62.79,29.96]);
  assert.deepEqual(redraw,[81.77,94.7,83.28,83.03]);
  assert.deepEqual(omit,[92.76,93.26,92.86,93.25]);
  assert.deepEqual(reinsert,[86.44,85.9,86.2,86.46]);
  assert.deepEqual(low,[94.82,95.16,84.86,83.44]);
});

test('A99 and T99 both retain the same CO trips mass, but a turned jack fills up J9 and completes KQ against 98',()=>{
  const [size,strong,high,whole,trips,turn,flow]=charts('opener-btn-king-high');
  assert.deepEqual(size,[89.69,34.36,5.43,22.7]);
  assert.deepEqual(strong,[43.2,11.97,43.2,14.295]);
  assert.deepEqual(high,[23.11,17.61,13.85,16.47]);
  assert.deepEqual(whole,[45.42,47.56,70.24,79.73]);
  assert.deepEqual(trips,[1.76,12.43,2.79,22.82]);
  assert.deepEqual(turn,[.76,14.49,0,77.27]);
  assert.deepEqual(flow,[24.94,50.38,1.22,21.63]);
});

test('turning KQ7 into AK7 leaves LJ more two pair but far fewer small bets, and the same jack turns KJ into a winner or a loser',()=>{
  const [sizes,top,flats,miss,all,omit,turn,deep]=charts('opener-btn-middle-king');
  assert.deepEqual(sizes,[83.3,4.58,3.52,19.7]);
  assert.deepEqual(top,[8.33,8.53,9.56,7.44]);
  assert.deepEqual(flats,[0,0,26,100]);
  assert.deepEqual(miss,[39.5,48.52,25.27,23.89]);
  assert.deepEqual(all,[72.81,53.65,79.68,91.2]);
  assert.deepEqual(omit,[76.13,55.41,68.58,70.94]);
  assert.deepEqual(turn,[76.97,18.38,9.09,72.73]);
  assert.deepEqual(deep,[53.65,63.28,65.5,66.45]);
});

test('a board eight removes more small hearts than king-high draws, yet excluding all flush draws leaves most of the equity change',()=>{
  const [sizes,top,hero,hearts,fixed,without,compare,depth]=charts('opener-btn-lower-hearts');
  assert.deepEqual(sizes,[2.8,21.78,24.65,28.99]);
  assert.deepEqual(top,[7.63,4.12,9.03,4.15]);
  assert.deepEqual(hero,[61.14,58.62,39.01,35.49]);
  assert.deepEqual(hearts,[4.935,4.025,9.155,5.31]);
  assert.deepEqual(fixed,[12.42,83.64,0,100]);
  assert.deepEqual(without,[58.63,52.64,61.36,58.96]);
  assert.deepEqual(compare,[75.96,53.05,59.3,59.47]);
  assert.deepEqual(depth,[26.8,45.26,59.24,57.09]);
});

test('moving the diamond from five to three keeps BTN 53s but reverses its full-house matchup and changes how often BTN acts first',()=>{
  const [bets,strong,trips,omit,aces,full,redraw,flow]=charts('opener-btn-threes');
  assert.deepEqual(bets,[9.39,43.25,52.19,52.79]);
  assert.deepEqual(strong,[2.13,5.41,2.05,3.14]);
  assert.deepEqual(trips,[5.96,1.53,1.08,1.08]);
  assert.deepEqual(omit,[4.91,2.62,2.55,3.28]);
  assert.deepEqual(aces,[85.8,87.93,88.02,87.92]);
  assert.deepEqual(full,[97.69,97.19,87.21,44.8]);
  assert.deepEqual(redraw,[100,4.44]);
  assert.deepEqual(flow,[50.61,50.23,45.86,28.5]);
});

test('the four opening seats diverge on broadway flops and converge on low flops, even as AA and TT swap actions on the HJ boards',()=>{
  const [open,broad,high,small,low,hands,block,response,depth]=charts('core-board-same-rate');
  assert.deepEqual(open,[19,25.3,29.6,37.2]);
  assert.deepEqual(broad,[70.5,44.83,33.1,19.36]);
  assert.deepEqual(high,[30.87,21.19,22.82,21.77]);
  assert.deepEqual(small,[35.37,31.7,32.76,30.97]);
  assert.deepEqual(low,[12.64,6.69,7.59,13.95]);
  assert.deepEqual(hands,[78.1,27.9,7.1,76.8]);
  assert.deepEqual(block,[30.86,11.87,22.62,24.93]);
  assert.deepEqual(response,[99.5,14.1,2.3,100]);
  assert.deepEqual(depth,[42.63,43.25,43.36,33.77]);
});

test('QdJd and QsJs reverse the betting order between two-tone boards and a profitable 973 call becomes a fold without diamonds',()=>{
  const [bet,eq,called,price,ev,turn,first]=charts('core-board-diamond-jack');
  assert.deepEqual(bet,[6.7,81.8,41.6,1.7]);
  assert.deepEqual(eq,[47.16,29.51,44.72,25.92]);
  assert.deepEqual(called,[98.5,94.3,80.3,0]);
  assert.deepEqual(price,[19.82,29.25,25.91]);
  assert.deepEqual(ev,[.157,-.265,2.402,1.659]);
  assert.deepEqual(turn,[36.27,19.81,20.42,20.63]);
  assert.deepEqual(first,[16.88,69.47,13.65,28.67]);
  for(const id of ['hj-9h7h3d-X-vs-R2p2','hj-KhTd5h-X-vs-R3p7']){
    assert.ok(lessonStudy(article('core-board-diamond-jack').lesson).controls.nodeIds.includes(id));
  }
});
