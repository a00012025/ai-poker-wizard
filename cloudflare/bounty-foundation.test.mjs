import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {boardText} from './study/notation.js';
import {riverOutcomes} from './study/runout.js';
import {opposition} from './study/opposition.js';
import {rate} from './study/third-weights.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import {bountyLessons} from './study/content/core/bounty-lessons.js';

const lesson=slug=>bountyLessons.find(l=>l.id===(slug?'core-pko-'+slug:'core-pko'));
const values=(slug,index)=>lesson(slug).sections[index].chart.rows.map(([,v])=>v);

test('PKO examples use reachable hands, complete chart data and matching tournament controls',()=>{
  assert.ok(lesson(''),'No introductory PKO lesson');
  const insights=new Set();
  for(const l of bountyLessons){
    assert.equal(l.topic,'pko');
    assert.ok(l.aim&&l.focus&&l.nodeIds.length,l.id);
    assert.equal(l.nodeIds.length,new Set(l.nodeIds).size,l.id);
    const group=l.nodeIds.map(id=>nodes[id]);
    assert.equal(group[0].mode,'PKO');
    for(const [i,n] of group.entries()){
      const id=l.nodeIds[i],hand=l.focusByNode?.[id]??l.focus;
      assert.ok(n?.hands[hand]?.reach>0,id+' '+hand);
      assert.equal(n.street,'preflop');
      if(n.mode!=='PKO'){
        assert.ok(group.some(p=>p.mode==='PKO'&&p.actor===n.actor&&p.line[0]===n.line[0]&&
          p.stacks.join('/')===n.stacks.join('/')&&
          (n.mode==='ChipEV'||p.gametype.replace('ICMPKO','ICM')===n.gametype)),id);
      }
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows')?.get,l.id);
      assert.ok(chart.insight&&!insights.has(chart.insight)&&paragraphs[chart.after],l.id);
      insights.add(chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,chart.label);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('The big blind pays nine more, can win only the small blind bounty and cannot rely on the shortcut alone',()=>{
  assert.deepEqual(values('',0),[5.951,1.587,1.429]);
  assert.deepEqual(values('',1),[42.86,33.39,39.85,40.13]);
  // 65o clears the simplified price at 750 left, but calling still loses tournament EV.
  assert.deepEqual(values('',2),[35.7,36.39,39.29,40.49]);
  assert.deepEqual(values('',3),[-.07312,-.1659,.18882,.39381]);
  assert.equal(lesson('').sections[3].chart.unit,' GTOW EV');
});

test('At equal depth a profitable reshove can be a losing call against the other sizing',()=>{
  assert.deepEqual(values('deep',2),[55.05,59.8,64.61,69.66,83.24]);
  assert.deepEqual(values('deep',3),[.1045,.01199,-.09634,-.88685]);
  assert.deepEqual(values('wheel',2),[97.72,.15]);
  assert.deepEqual(values('wheel',4),[-.56838,.60451,-1.14388,-.0542]);
});

test('Changing seats changes the last caller and the maximum amount he can match',()=>{
  assert.deepEqual(values('open',2),[.008,-.02718,.02202,-.00141]);
  assert.deepEqual(values('open',4),[40.34,41.12,52.05,54.41]);
  assert.deepEqual(values('effective',1),[14,14,31.5,31.5]);
  assert.deepEqual(values('effective',3),[41.89,48.67,42.87,42.78]);
});

test('A5s 和 A9s 的攤牌試算，20bb 和 30bb 都依 169 種逐手策略加權',()=>{
  const ids=['k11587-CO','k11587-BTN','k3226-BB-BTN','k3185-BB-BTN'];
  const detail=ids.map(id=>Object.values(nodes[id].hands).filter(h=>h.freq?.length).length);
  assert.deepEqual(detail,[169,169,169,169]);
  assert.deepEqual(values('wheel',3),[46.05,50.78,44.97,49.39]);
  const note=slug=>lesson(slug).sections[3].paragraphs.join(' ');
  assert.match(note('effective'),/169/);
  assert.doesNotMatch(note('effective'),/按範圍圖近似/);
  assert.match(note('wheel'),/20bb[^。]*30bb[^。]*169/);
  assert.doesNotMatch(note('wheel'),/缺少明細|近似/);
});

test('30bb 舊解只有 45 種手牌明細時，缺格仍能用原本的範圍圖估計',()=>{
  // k3185-BB-BTN in 9909157d. Keep exactly the old list of detailed hands
  // with the original grid, mixes and reach, without mutating the live range.
  const n=nodes['k3185-BB-BTN'];
  const known=('22 33 44 55 66 77 88 99 TT QQ AA A4s A5s A9o ATo AQo AKo K5o K8o K6s KJo Q9o QJo '+
    'JTs 96o 87s 76s 65o JJ KK AKs AQs AJs ATs A2s A9s KQs KJs KQo QJs T9s 98s 54s AJo KTs').split(' ');
  const old={...n,hands:Object.fromEntries(known.map(h=>[h,n.hands[h]]))};
  assert.equal(Object.keys(old.hands).length,45);
  assert.equal(old.hands.J7o,undefined);
  const projected=['A5s','A9s'].map(h=>opposition(old,h).find(a=>a.code==='RAI'));
  assert.deepEqual(projected.map(a=>+(100*a.eq).toFixed(2)),[45.13,49.54]);
  const weight=state=>opposition(state,'A5s').find(a=>a.code==='R7.5').kept.find(h=>h.name==='J7o').w;
  assert.equal(+weight(old).toFixed(4),3.6);
  assert.equal(+weight(n).toFixed(4),3.8892);
});

test('The same 27 extra offsuit eights dominate 98s but lose to K8o when both pair the eight',()=>{
  const examples=lesson('effective').sections[3].paragraphs.join(' ');
  const eights=['Q8o','J8o','T8o'];
  for(const h of eights){
    assert.ok(examples.includes(h));
    assert.equal(rate('k11587-CO','R20',h),0);
  }
  for(const hand of ['K8o','98s']){
    const jam=opposition(nodes['k11587-BTN'],hand).find(a=>a.code==='R15');
    const sameRank=jam.kept.filter(r=>eights.includes(r.name));
    assert.deepEqual(sameRank.map(r=>r.w),[9,9,9]);
    const equity=sameRank.reduce((sum,r)=>sum+r.w*r.eq,0)/27;
    assert.ok(examples.includes(Math.round(100*equity)+'%'));
  }
});

test('The opener’s exact all-in and the prior flat determine which hands can call back',()=>{
  assert.deepEqual(values('reraise',3),[29.87,35.92,28.07,33.36]);
  assert.deepEqual(values('reraise',4),[-.45759,.18815,-.79184,-.35007]);
  assert.deepEqual(values('squeeze',1),[9.49,97.97,100]);
  assert.deepEqual(values('squeeze',3),[-.71542,.37523]);
  assert.deepEqual(values('squeeze',4),[.01,100,100]);
});

test('Removing only the SB’s reached calls with 66 after BTN folds has opposite effects on 55 and 77',()=>{
  const small=nodes['sqp25-BTN-SB-BB-jam-F'];
  assert.equal(small.hands['66'].reach,4.9422);
  assert.deepEqual(values('squeeze',5),[44.42,51.54,59.96,53.74]);
  assert.equal(lesson('squeeze').sections[5].chart.unit,'%');
});

test('BB faces 34, not 33.9, after squeezing to 8.5 and seeing BTN fold',()=>{
  const id='after25-PKO-BTN-SB-BB-raise-F-jam-BB',s='sqp25-BTN-SB-BB';
  const n=nodes[id],l=lesson('squeeze');
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual([n.actor,n.line[0],n.pot],['BB','F-F-F-F-F-R2-C-R8.5-F-R34',45.5]);
  assert.equal(n.pot+34-8.5,71);
  assert.deepEqual(['R33.9','R34'].map(a=>rate(s+'-raise-F',a,'55')),[49.03,49.34]);
  for(const h of ['A6o','A8o','A9o'])assert.equal(n.hands[h].reach,+(12*rate(s,'R8.5',h)/100).toFixed(4));
  assert.deepEqual(values('squeeze',6),[0,10.74,99.2]);
  const pair=h=>opposition(nodes[s+'-raise-F'],h).find(g=>g.code==='R34').kept;
  assert.deepEqual(['A8o','A9o'].map(h=>+(100*pair(h).find(r=>r.name==='55').eq).toFixed(2)),[44.75,44.71]);
  assert.deepEqual(values('squeeze',7),[39.84,41.3]);
  assert.ok(n.hands.A8o.ev[1]<0&&n.hands.A9o.ev[1]>0);
});

test('A limp/raise reaches the last call with a fraction of the original offsuit kings',()=>{
  assert.deepEqual(values('limp',2),[1.31,3.1,.72]);
  assert.deepEqual(values('limp',4),[-1.36816,-1.18734,1.39294]);
});

test('Opener position changes the 10bb shove range while the price stays fixed',()=>{
  assert.deepEqual(values('bubble',1),[8.53,16.23,19.15]);
  assert.deepEqual(values('bubble',3),[32.84,37.5,40.47]);
  assert.deepEqual(values('bubble',4),[0,11.32,8.3]);
});

test('A three-way all-in can pay BTN two bounties, just the BB bounty or half the SB bounty',()=>{
  const spot=nodes['cold-11969-BTN-BB'];
  assert.deepEqual(spot.stacks.slice(-3),[20,10,15]);
  const [sb,bb]=spot.bounties.slice(-2);
  const scenario=lesson('bubble').sections[5];
  assert.ok(scenario,'Show who wins the 31bb main pot and 10bb side pot');
  const body=scenario.paragraphs.join(' ');
  const hands=['AsKs','ThTd','AdJc'];
  for(const [i,id,hand,code] of [[0,'k11969-BTN','AKs','R2'],[1,'cold-11969-BTN-SB','TT','R10'],[2,'cold-11969-BTN-BB','AJo','R15']]){
    assert.ok(rate(id,code,hand)>0);
    assert.ok(body.includes(boardText(hands[i])));
  }
  for(const [board,results] of [['Kh8d6s4c2c',[1,1]],['Kh8d6sTc2c',[-1,1]],['AhQhQdQc2s',[1,0]]]){
    assert.ok(body.includes(boardText(board)));
    const compare=other=>riverOutcomes(board.slice(0,8),hands[0],other).find(r=>r.card===board.slice(8)).result;
    assert.deepEqual(hands.slice(1).map(compare),results);
  }
  assert.equal(scenario.chart.unit,'bb');
  assert.deepEqual(values('bubble',5),[+(sb+bb).toFixed(3),bb,sb/2]);
});

test('The final table keeps both the button and small blind fixed and tracks a 4bb stack moving into BB',()=>{
  assert.deepEqual(values('final',1),[37.29,31.95,37.65,37.04]);
  assert.deepEqual(values('final',2),[-.00177,-.02561,.00042,-.09085]);
  assert.deepEqual(values('final',3),[0,100,100,0]);
});

test('Each linked PKO comparison reopens a measured hand in both tournament models',()=>{
  for(const l of bountyLessons){
    assert.equal(l.bountyStudy?.hand,l.focus,l.id);
    const {current}=bountyView(bountyPath(l.bountyStudy).split('/'));
    for(const sample of [current.regular,current.knockout]){
      assert.ok(l.nodeIds.includes(sample?.id)&&Number.isFinite(sample.value)&&!sample.approx,l.id);
    }
  }
});
