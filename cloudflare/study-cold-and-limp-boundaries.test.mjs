import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import rare from './study/content/preflop/rare-responses.json' with {type:'json'};
import {planReplay} from './study/replay-motion.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {versus,percent} from './study/content/core/defence-ranges.js';

function lesson(id){
  const entry=articleById.get(id);
  assert.equal(entry?.kind,'advanced',id);
  return entry.lesson;
}

const rows=(id,i)=>lesson(id).sections[i].chart.rows.map(([,v])=>v);

test('after UTG and LJ, 66 and TT are not ordered by the equity against all 3bets',()=>{
  const id='cold-early-sixes';
  const spots=lesson(id).nodeIds.slice(0,5).map(key=>nodes[key]);
  assert.deepEqual(spots.map(n=>n.actor),['HJ','CO','BTN','SB','BB']);
  assert.ok(spots.every(n=>!n.actions.some(a=>a.code==='C')));
  assert.deepEqual(rows(id,1),[-.92,-.736,-.621,-.186,-.01]);
  assert.deepEqual(rows(id,2),[40.53,46.38]);
});

test('a blind discounts the cost of matching the CO raise without closing the action',()=>{
  const id='cold-quarter-kings';
  assert.deepEqual(rows(id,0),[6.1,5.6,5.1]);
  assert.deepEqual(rows(id,2),[.001,.002,.013,.29,.49,.594]);
  assert.deepEqual(rows('cold-later-jacks',0),[.1,.64,.32,.42]);
});

test('when CO makes it 6.9bb the 40bb and 50bb cold decisions have different menus',()=>{
  assert.deepEqual(rows('cold-button-ace-jack',0),[1.37,.06,.18]);
  assert.deepEqual(rows('cold-queens-fifty',0),[15,16,16]);
  for(const d of [25,30,40,50]){
    const l=lesson(({25:'cold-quarter-kings',30:'cold-later-jacks',40:'cold-button-ace-jack',50:'cold-queens-fifty'})[d]);
    const spots=l.nodeIds.slice(0,3).map(k=>nodes[k]);
    assert.deepEqual(spots.map(n=>n.actor),['BTN','SB','BB']);
    for(const n of spots){
      assert.equal(n.depth,d);
      const replay=planReplay(n).steps.at(-1);
      assert.equal(replay.seats.find(a=>a.name==='LJ').paid,d<=30?2.1:2.3);
      assert.equal(n.actions.some(a=>a.code.startsWith('R')&&!a.jam),d===50);
    }
  }
});

test('a limp shove compares the actual folds and calls after each BB raise',()=>{
  const id='limp-eight-price';
  assert.deepEqual(rows(id,0),[96.97,3.03,0,100]);
  assert.deepEqual(rows(id,2),[59.1,79.25,36.75,42.9]);
  assert.deepEqual(rows('limp-nine-call',0),[41.18,42.11,42.86,44]);
  assert.deepEqual(rows('limp-ten-off',0),[2.88,10.272]);
  assert.deepEqual(rows('limp-king-ten',0),[100,100,84.58,0]);
  assert.deepEqual(rows('limp-three-way',0),[29.75,1.39,2.08,8.14]);
  assert.deepEqual(rows('limp-suited-wheel',0),[0,92,10]);
});

test('limp-raise articles distinguish the actor and do not round away the rare 10bb raise',()=>{
  assert.deepEqual(rows('limp-fours-size',0),[100,100,100,98.86,0,97.45]);
  assert.deepEqual(rows('limp-ten-price',0),[100,75.58,5.91]);
  assert.deepEqual(rows('limp-seventeen-pot',0),[.66,.324,.32,.288]);
  assert.deepEqual(rows('limp-fourteen-back',0),[.036,.084]);
  assert.deepEqual(rows('limp-tiny-ten',0),[.0136,.0407,.0027]);
});

test('BB 拿 ATo，SB 加到 10bb 的 TT 組數變多，占比卻下降。把更大的對子加回來，方向又反過來',()=>{
  const raises=[35,40].map(d=>versus('br-c'+d+'-SB-C-R3.5','ATo','R10'));
  const counts=raises.map(g=>{
    const sum=hands=>g.kept.filter(k=>hands.includes(k.name)).reduce((s,k)=>s+k.w,0);
    const t=sum(['TT']),big=sum(['TT','JJ','QQ','KK','AA']);
    return [+g.weight.toFixed(3),+t.toFixed(3),percent(t/g.weight),percent(big/g.weight)];
  });
  assert.deepEqual(counts,[[4.26,.33,7.75,10],[16.316,.768,4.71,15]]);
  const l=lesson('limp-ten-price');
  assert.deepEqual(rows(l.id,2),[7.75,4.71,10,15]);
  const body=l.sections[2].paragraphs.join('');
  for(const value of ['4.26 組','16.32 組','JJ','QQ','10%','15%'])assert.ok(body.includes(value),value);
});

test('35bb 的 A9o 加到 10bb 和遇到 17bb，兩次顯示的組數有落差',()=>{
  const start='br-c35-SB-C-R3.5';
  const n=nodes[start],a=n.hands.A9o;
  const first=+(a.reach*a.freq[n.actions.findIndex(x=>x.code==='R10')]).toFixed(3);
  assert.deepEqual([first,nodes[start+'-R10-R17'].hands.A9o.reach],[.312,.288]);
  const text=lesson('limp-seventeen-pot').sections[0].paragraphs.join('');
  for(const value of ['A9o','0.312 組','0.288 組'])assert.ok(text.includes(value),value);
});

test('35bb BB 第一次加到 10bb，最後只有 72o 和 83o 棄牌，合計仍占三分之一以上',()=>{
  const n=nodes['br-c35-SB-C-R10-RAI'];
  assert.equal(n.actor,'BB');
  const fold=Object.entries(n.hands).filter(([,h])=>h.freq[0]);
  assert.deepEqual(fold.map(([h,k])=>[h,k.reach,k.freq[0],k.ev[1]]),[
    ['72o',.12,1,-5.912],['83o',.072,1,-4.684]
  ]);
  const total=Object.values(n.hands).reduce((s,k)=>s+k.reach,0);
  const folded=fold.reduce((s,[,k])=>s+k.reach,0);
  assert.equal(percent(1-folded/total),64.44);
  const body=lesson('limp-tiny-ten').sections[1].paragraphs.join('');
  for(const clue of ['72o','83o','0.192 組','0.54 組','64.44%'])assert.ok(body.includes(clue),clue);
});

test('at 8bb the BB folds more combinations to T9s but less often after the bigger raise',()=>{
  const folds=[2.5,3.5].map(q=>versus('bc8-C-R'+q+'-RAI','T9s','F'));
  const mass=folds.map(g=>+g.weight.toFixed(2));
  assert.deepEqual(mass,[28.32,66.39]);
  assert.deepEqual(folds.map(g=>percent(g.share)),[40.9,20.75]);
  const p=lesson('limp-eight-price').sections[2].paragraphs.at(-1);
  assert.deepEqual([...p.matchAll(/([\d.]+) 組/g)].map(m=>+m[1]),mass);
});

test('after the 8bb BB isolates to 3.5bb the better of calling or jamming J4o still loses',()=>{
  const n=nodes['bc8-C-R3.5'];
  const [fold,call,jam]=n.hands.J4o.ev;
  assert.ok(fold>call&&call>jam);
  const pct=percent(n.hands.J4o.freq[n.actions.findIndex(a=>a.code==='F')]);
  assert.ok(lesson('limp-eight-price').sections[4].paragraphs.some(p=>p.includes(pct+'%')&&p.includes('棄牌')));
});

test('25bb 73o and 62o fold to the entire limp jam range, but surrender different equity against A2s',()=>{
  const id='br-bc25-C-R7-RAI',group=versus(id,'A2s','F');
  const hands=['73o','62o'];
  assert.deepEqual(hands.map(h=>nodes[id].hands[h].freq),[[1,0],[1,0]]);
  assert.deepEqual(hands.map(h=>nodes[id].hands[h].ev),[[0,-3.233],[0,-3.957]]);
  assert.deepEqual(hands.map(h=>+group.kept.find(k=>k.name===h).w.toFixed(2)),[1.08,.9]);
  const section=lesson('limp-suited-wheel').sections[2];
  assert.deepEqual(rows('limp-suited-wheel',2),[35.74,32.89,32.88]);
  assert.doesNotMatch([...section.paragraphs,section.chart.insight].join(' '),/概算|概略|缺少逐手/);
  for(const h of hands){
    const r=group.kept.find(k=>k.name===h);
    const loss=(-nodes[id].hands[h].ev[1]).toFixed(2);
    assert.ok(section.paragraphs.some(p=>p.includes(h)&&p.includes(loss+'bb')&&p.includes((100*(1-r.eq)).toFixed(1)+'%')));
  }
});

test('40bb BB calls the limp jam more often after 6bb but 44 faces fewer pairs among those calls',()=>{
  const groups=[3.5,6].map(size=>versus('br-c40-SB-C-R'+size+'-RAI','44','C'));
  const pairs=groups.map(g=>g.kept.filter(r=>r.name.length===2).reduce((s,r)=>s+r.w,0)/g.weight);
  assert.deepEqual(pairs.map(percent),[41.56,24.62]);
  assert.deepEqual(rows('limp-fours-size',1),[26.81,43.05,38.2,44.07]);
  const {paragraphs,chart}=lesson('limp-fours-size').sections[1];
  assert.doesNotMatch(chart.insight,/範圍圖近似|概略/);
  for(const pair of pairs)assert.ok(paragraphs.join('').includes((100*pair).toFixed(1)+'%'));
});

test('50bb ATo in BB faces a smaller share of reraises to 10bb than to 15bb',()=>{
  const id='bc50-C-R3.5';
  const rates=['R10','R15'].map(code=>percent(versus(id,'ATo',code).share));
  assert.deepEqual(rates,[3.52,4.35]);
  const p=lesson('limp-fifty-jack').sections[4].paragraphs.join('');
  assert.deepEqual([...p.matchAll(/([\d.]+)%/g)].map(m=>+m[1]),rates);
});

for(const [id,i,node,size] of [
  ['limp-fifty-jack',3,'bc50-C-R6-R14',14],
  ['limp-six-half',2,'br-c100-SB-C-R3.5-R18',18]
]){
  test(id+' SB reraise leaves chips behind until the BB shoves',()=>{
    const bb=nodes[node],sb=nodes[node+'-RAI'];
    assert.equal(bb.actor,'BB');
    assert.equal(sb.actor,'SB');
    assert.equal(sb.pot,bb.depth+size+1);
    const p=lesson(id).sections[i].paragraphs.join('');
    assert.doesNotMatch(p,new RegExp('遇到 '+size+'bb 全下|面對 '+size+'bb 推'));
    assert.ok(p.includes('推 '+bb.depth+'bb'));
  });
}

test('the same AJo changes roles, including a limp-raise and a BB facing it',()=>{
  assert.deepEqual(rows('limp-fifty-jack',0),[11.28,11.28,.72]);
  assert.deepEqual(rows('limp-fifty-jack',1),[22.31,21.61]);
  assert.deepEqual(rows('limp-nineteen',0),[3.984,3.624]);
  assert.deepEqual(rows('limp-nine-bluff',0),[.144,.12,.48,.36]);
  assert.deepEqual(rows('limp-tens-return',0),[14.48,67.95]);
});

test('deeper blind routes keep the original iso, limp-raise and all-in alternatives',()=>{
  assert.deepEqual(rows('limp-six-half',0),[99.56,100,25,14.97]);
  assert.deepEqual(rows('limp-final-price',0),[13.07,68.03]);
  assert.deepEqual(rows('limp-thirty-four',0),[61.82,9.03]);
  assert.deepEqual(rows('limp-forty-response',0),[90.05,6.45,0]);
});

test('100bb 先補再加到 25bb 的 TT 會跟注全下，但遇到大盲加到 10bb 並不直接推',()=>{
  const id='br-c100-SB-C-R10',start=nodes[id],reply=nodes[id+'-R25-RAI'];
  assert.deepEqual(start.hands.TT.freq,[0,.31971,.68029,0]);
  assert.deepEqual(reply.hands.TT.freq,[0,1]);
  const [fold,,raise,jam]=start.hands.TT.ev;
  assert.deepEqual([raise-fold,jam-fold,+(raise-jam).toFixed(3)],[6.752,6.339,.413]);
  const ajo=[nodes[id+'-R25'],nodes[id+'-RAI']].map(n=>n.hands.AJo.freq[n.actions.findIndex(a=>a.code==='C')]);
  assert.deepEqual(ajo,[.83333,0]);
  assert.deepEqual(Object.keys(start.hands).filter(k=>start.hands[k].freq.at(-1)>0),['AQo']);
  const allIn=versus(id+'-R25','TT','RAI');
  assert.deepEqual([+allIn.weight.toFixed(3),percent(allIn.eq)],[.356,49.56]);
  const tens=lesson('limp-final-price');
  assert.deepEqual(rows(tens.id,1),[.027,-.014,-.010,.002,.024,.006]);
  assert.deepEqual(rows(tens.id,3),[0,100,0,100,80,100,70,10]);
  const text=tens.sections[3].paragraphs.join('');
  for(const clue of ['AA','KK','AQo','0.413bb','0.0325%'])assert.ok(text.includes(clue),clue);
  assert.equal(nodes[id+'-RAI'].hands.J9s.ev[1],-2.213);
  assert.ok(text.includes('2.213bb'));
});

test('the 60bb BB also raises QQ to 26bb even though only AKs has individual call details',()=>{
  const id='br-c60-SB-C-R6-R15',bb=nodes[id],reply=nodes[id+'-R26-RAI'];
  const raise=bb.actions.findIndex(a=>a.code==='R26');
  assert.deepEqual(Object.keys(reply.hands),['AKs']);
  assert.equal(reply.actions.find(a=>a.code==='C').freq,1);
  const queens=bb.hands.QQ;
  const combos=+(queens.reach*queens.freq[raise]).toFixed(3);
  assert.equal(combos,.012);
  const section=lesson('limp-tens-return').sections[1];
  assert.ok(section.paragraphs.some(p=>p.includes('QQ')&&p.includes(combos+' 組')));
});

test('cold and limp comparisons render on their named Chip EV branches, including zero-frequency holdings',()=>{
  for(const key of ['cold-early-sixes','cold-call-ace-king','cold-forty-jacks','cold-fifty-jacks','limp-eight-price','limp-three-way','limp-single-fives','limp-ten-price','limp-fifty-jack','limp-six-half']){
    for(const l of articleById.get(key).chapter.list){
      assert.ok(nodes[l.nodeIds[0]].hands[l.focus]?.reach>0,l.id);
      for(const id of l.nodeIds){
        const n=nodes[id];
        assert.equal(n.mode,'ChipEV',id);
        assert.equal(n.street,'preflop',id);
        assert.notEqual(n.line[0].split('-').slice(0,6).find(a=>a!=='F'),'C',id);
      }
      for(const {chart,paragraphs} of l.sections){
        assert.ok(chart.after<paragraphs.length);
        assert.ok(chart.rows.every(([label,value])=>label&&Number.isFinite(value)),chart.label);
        if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,chart.label);
      }
    }
  }
});

test('A4s is a cold decision in the big blind, not an opener responding to the same raise',()=>{
  const id='cold-raise-price';
  assert.deepEqual(rows(id,0),[-.137,.281,-.679,.265]);
  assert.deepEqual(rows(id,2),[40.48,41.29,53.2,54.72]);
  assert.deepEqual(rows(id,3),[-1.81,-.264,-.496,1.287]);
});

test('a cold all-in reopens two decisions, including a losing UTG call with offsuit AK',()=>{
  const id='cold-call-ace-king';
  const [utg,lj,bb]=lesson(id).nodeIds.map(key=>nodes[key]);
  assert.deepEqual([utg,lj,bb].map(n=>n.actor),['UTG','LJ','BB']);
  assert.equal(utg.line[0],bb.line[0]+'-RAI');
  assert.equal(lj.line[0],utg.line[0]+'-F');
  assert.deepEqual(rows(id,0),[41.15,37.26]);
  assert.deepEqual(rows(id,1),[42.98,45.78,43.57]);
  assert.deepEqual(rows(id,2),[-1.004,1.221,-.004]);
});

test('after UTG folds, the LJ call range reverses the comparison of 66 and 99',()=>{
  const id='cold-call-sixes';
  const [u1,l1,u2,l2]=lesson(id).nodeIds.slice(2).map(k=>nodes[k]);
  assert.equal(u1.line[0],'R2.1-F-R6.3-RAI-F-F-F-F');
  assert.equal(u2.line[0],'R2.1-F-R6.3-F-F-F-F-RAI');
  assert.equal(l1.line[0],u1.line[0]+'-F');
  assert.equal(l2.line[0],u2.line[0]+'-F');
  assert.deepEqual(rows(id,0),[9.24,9.62,10.06]);
  assert.deepEqual(rows(id,1),[51.07,53.05,51.73]);
  assert.deepEqual(rows(id,2),[31.51,31.31,33.1]);
  assert.deepEqual(rows(id,4),[100,100,4.7,100]);
});

test('facing the button 4bet, JJ folds in LJ but shoves in CO after the opener folds',()=>{
  const id='cold-fifty-jacks';
  const [lj,co,btn]=lesson(id).nodeIds.map(key=>nodes[key]);
  assert.equal(lj.line[0],btn.line[0]+'-R15-F-F');
  assert.equal(co.line[0],lj.line[0]+'-F');
  assert.deepEqual(rows(id,0),[32.23,23.28]);
  assert.deepEqual(rows(id,1),[41.12,47.8,47.63]);
  assert.deepEqual(rows(id,2),[-.876,-1.335,2.12,3.184]);
});

test('facing 15bb, a smaller pair can earn more by calling despite lower showdown equity',()=>{
  const id='cold-fifty-sixes';
  assert.deepEqual(rows(id,0),[.852,1.068,1.872,1.776,1.704]);
  assert.deepEqual(rows(id,1),[1.031,.741,.426,.394,.185]);
  assert.deepEqual(rows(id,2),[11.6,12.23,13.08]);
});

test('the CO 5bet bluff can disappear against SB even when its equity against the whole 4bet range rises',()=>{
  const id='cold-fifty-wheel';
  assert.deepEqual(rows(id,0),[80.44,0]);
  assert.deepEqual(rows(id,1),[33.6,33.83]);
  assert.deepEqual(rows(id,2),[67.98,42.6]);
  assert.deepEqual(rows(id,3),[.003,-.524,-.087,-.904]);
});

test('the price and the cold range both change when BB instead of SB raises to 16bb',()=>{
  const id='cold-fifty-tens';
  assert.deepEqual(rows(id,0),[25.07,25.42]);
  assert.deepEqual(rows(id,1),[3.35,5.74,2.78,4.8,1.97,3.98]);
  assert.deepEqual(rows(id,2),[35.08,35.12,37.61,38.84,42.92,45.74]);
  assert.deepEqual(rows(id,3),[-2.296,-2.419,-.307,-.001,.809,.922]);
  assert.deepEqual(rows(id,4),[-.244,-.005,4.231,6.552]);
});

test('the opening replay uses the size and stack described before the first chart',()=>{
  for(const [id,depth,seat,path] of [
    ['limp-tiny-ten',40,'SB','F-F-F-F-F-F-C-R10'],
    ['limp-fifty-jack',50,'BB','F-F-F-F-F-F-C-R3.5-R15'],
    ['cold-raise-price',40,'BB','F-F-F-F-R2.3-F-R8.6'],
  ]){
    const spot=nodes[lesson(id).nodeIds[0]];
    assert.deepEqual([spot.depth,spot.actor,spot.line[0]],[depth,seat,path],id);
  }
  assert.deepEqual(rows('limp-tiny-ten',3),[2.5394,.009,0]);
});

test('all sub-threshold excerpts retain the seat, price and conditional share of the linked decision',()=>{
  const cases={
    'br-c100-SB-C-R10-R25-R40-RAI':['limp-rare-jack','BB',4],
    'br-c100-SB-C-R6.5-R19-R34-RAI':['limp-rare-jack','BB',10],
    'br-d20-HJ-BTN-3-RAI':['short-return-five-rare','BTN',1],
    'br-c100-SB-R4-R12-R27-R43-RAI':['blind-rare-forty-three','BB',4],
    'sq25-BB-R8.1-UTG-C-RAI-F':['squeeze-quarter-big-nines','UTG',14,'-RAI-F'],
    'sq25-BB-R8.1-UTG-C-RAI-C':['squeeze-quarter-big-nines','UTG',14,'-C']
  };
  assert.deepEqual(Object.keys(rare).sort(),Object.keys(cases).sort());
  for(const [key,info] of Object.entries(rare)){
    const [id,actor,count,suffix='-RAI']=cases[key],parentIds=lesson(id).nodeIds;
    const parent=nodes[info.parent];
    assert.ok(parentIds.includes(info.parent),id);
    assert.equal(parentIds.includes(key),Boolean(nodes[key]),key);
    assert.equal(info.line[0],parent.line[0]+suffix);
    assert.equal(info.actor,actor);
    assert.equal(new URL(info.url).searchParams.get('preflop_actions'),info.line[0]);
    const hands=Object.values(info.hands);
    assert.equal(hands.length,count);
    const total=hands.reduce((sum,h)=>sum+h.reach,0);
    const call=hands.reduce((sum,h)=>sum+h.reach*h.freq[1],0)/total;
    assert.ok(Math.abs(call-info.actions[1].freq)<1e-6);
    if(nodes[key]){
      if(actor==='UTG'){
        assert.deepEqual(Object.keys(nodes[key].hands).sort(),Object.keys(info.hands).sort());
        assert.deepEqual(nodes[key].hands['77'],info.hands['77']);
      }else assert.deepEqual(Object.keys(nodes[key].hands),['AKs']);
      assert.equal(nodes[key].actions[1].freq,info.actions[1].freq);
    }
  }
});

test('the 100bb limp raises retain both rare prices and their exact call EVs',()=>{
  const id='limp-rare-jack';
  assert.deepEqual(rows(id,0),[2.4,.012,.072,.012]);
  assert.deepEqual(rows(id,1),[.06,.054,.024,.018]);
  assert.deepEqual(rows(id,2),[32.84,28.95,29.85,29.48]);
  assert.deepEqual(rows(id,3),[7.535,14.513,28.949,57.144,-1.375,28.429]);
  assert.deepEqual(rows(id,4),[-.737,-3.819,35.401,75.846]);
});

test('the rounded 100bb weights cannot replace solver EV, even with zero equity when called',()=>{
  const id='limp-rare-queen';
  assert.deepEqual(rows(id,0),[2.168,2.177,1.034,.727]);
  assert.deepEqual(rows(id,1),[.046,.045,.018,.015]);
  assert.deepEqual(rows(id,2),[73.88,74.59,25.51,28.02]);
  assert.deepEqual(rows(id,3),[19.091,2.177,26.133,.727]);
  assert.deepEqual(rows(id,4),[45.45,53.85]);
  const [,,fold,call]=rows(id,1);
  const floor=(66*fold-75*call)/(fold+call);
  assert.equal(+floor.toFixed(3),1.909);
  assert.ok(floor>rows(id,0)[3]);
});

test('the single-size 30bb branch compares the equity lost to folds with equity when called',()=>{
  const id='limp-single-fives';
  assert.deepEqual(rows(id,0),[100,82.16,.12,.16]);
  assert.deepEqual(rows(id,1),[44.34,44.57,44.62,46.55]);
  assert.deepEqual(rows(id,2),[39.78,36.08,34.15,29]);
  assert.deepEqual(rows(id,3),[.33058,.0101,-.18432,-.27403,-2.8099]);
});

test('A9o faces a different shove after the SB and BB each raise once',()=>{
  const id='limp-single-nine';
  const [bb,sb]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(bb.actor,'BB');
  assert.equal(sb.actor,'SB');
  assert.equal(sb.line[0],bb.line[0].replace(/RAI$/,'R8.25-RAI'));
  assert.deepEqual(rows(id,0),[44.26,35.66]);
  assert.deepEqual(rows(id,1),[42.56,2.73]);
  assert.deepEqual(rows(id,3),[44.25,35.31]);
});

test('the 30bb SB A9o reach before facing the isolation is distinct from its subsequent jam mass',()=>{
  const ids=['fu-7979-SB-C-R3','bc30-C-R3.5'];
  const jams=ids.map(id=>{
    const n=nodes[id];
    return n.hands.A9o.freq[n.actions.findIndex(a=>a.code==='RAI')];
  });
  assert.deepEqual(jams.map(percent),[.01,85.65]);
  assert.deepEqual(jams.map((f,i)=>+(nodes[ids[i]].hands.A9o.reach*f*7/12).toFixed(5)),[.00003,2.842]);
  const p=lesson('limp-single-nine').sections[4].paragraphs.at(-1);
  assert.deepEqual([...p.matchAll(/([\d.]+)%/g)].map(m=>+m[1]),jams.map(percent));
  assert.match(p,/2\.84 組/);
});

test('40bb JJ in LJ sees a worse price but more small pairs when the shove comes from SB',()=>{
  const id='cold-forty-jacks';
  const [lj,co,sbLJ,sbCO,btn,sb]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(lj.line[0],btn.line[0]+'-RAI-F-F');
  assert.equal(sbLJ.line[0],sb.line[0]+'-RAI-F');
  assert.equal(co.line[0],lj.line[0]+'-F');
  assert.equal(sbCO.line[0],sbLJ.line[0]+'-F');
  assert.deepEqual(rows(id,0),[42.17,42.41,39.03,39.26]);
  assert.deepEqual(rows(id,1),[3.12,3.75,0,1.89,3.06,5.91]);
  assert.deepEqual(rows(id,2),[46.08,43.22,46.53,42.08]);
  assert.deepEqual(rows(id,3),[-.051,.261,5.862,6.102]);
  assert.deepEqual(rows(id,4),[46.53,50.27,42.08,43.42]);
});

test('40bb CO can call with 66 more often than 99 but reaches the decision with only 0.12 combinations',()=>{
  const id='cold-forty-sixes';
  assert.deepEqual(rows(id,0),[.12,.636,1.86,.48]);
  assert.deepEqual(rows(id,1),[100,50.94,1.93,0]);
  assert.deepEqual(rows(id,2),[38.61,38.58,38.59,38.54]);
  assert.deepEqual(rows(id,3),[37.38,37.31,38.8,37.3,38.73,37.25]);
  assert.deepEqual(rows(id,4),[.093,-1.043,.006,-.017,-.087,-.171,1.402,1.408]);
  assert.deepEqual(rows(id,5),[39.22,39.94,40.01,39.95]);
});

test('AQs in CO loses its equity margin against BB if both dominated suited hands leave the shove range',()=>{
  const id='cold-forty-queen';
  const [co,lj,bb]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(lj.line[0],bb.line[0]+'-RAI');
  assert.equal(co.line[0],lj.line[0]+'-F');
  assert.deepEqual(rows(id,0),[39.03,39.26,39.5]);
  assert.deepEqual(rows(id,1),[0,0,0,.855,2.505,2.745]);
  assert.deepEqual(rows(id,2),[38.58,38.58,39.31,38.67,42.64,39.46]);
  assert.deepEqual(rows(id,3),[-.585,.039,2.55]);
  assert.deepEqual(rows(id,4),[-2.715,.508,2.434]);
});


test('a 25bb BTN shove with KQs induces more CO folds than AQo despite lower equity against the calls',()=>{
  const id='cold-quarter-folds';
  const [btn,lj,co]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(lj.line[0],btn.line[0]+'-RAI-F-F');
  assert.equal(co.line[0],lj.line[0]+'-F');
  assert.deepEqual(rows(id,0),[20.145,20.145,22.935]);
  assert.deepEqual(rows(id,1),[52.48,55.76,57.32]);
  assert.deepEqual(rows(id,2),[51.02,29.35,35.5]);
  assert.deepEqual(rows(id,3),[31.89,32.13,32.58]);
  assert.deepEqual(rows(id,4),[1.103,.576,.433]);
  assert.deepEqual(rows(id,5),[.002,-.664,-.667]);
});


test('moving the BTN shove from 25bb to 30bb reverses 55 vs 99 because the extra CO folds differ',()=>{
  const id='cold-late-fives';
  assert.deepEqual(rows(id,0),[3.92,3.91]);
  assert.deepEqual(rows(id,1),[.6,0,.66,.324,.12,.012,.612,0]);
  assert.deepEqual(rows(id,2),[29.16,34.55,31.33,31.99]);
  assert.deepEqual(rows(id,3),[13.956,12.502,31.784,28.132]);
  assert.deepEqual(rows(id,4),[-.432,.89,1.17,.754]);
  assert.deepEqual(rows(id,5),[39.86,37.8,48.07,45.05]);
  assert.deepEqual(rows(id,6),[-1.105,-.115,-.015,-.463]);
});


test('30bb CO facing BB, removing AJs leaves even seven offsuit AQ combinations near break-even',()=>{
  const id='cold-late-queen';
  const [co,lj,bb]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(lj.line[0],bb.line[0]+'-RAI');
  assert.equal(co.line[0],lj.line[0]+'-F');
  assert.deepEqual(rows(id,0),[36.69,37.26]);
  assert.deepEqual(rows(id,1),[34.52,37.53]);
  assert.deepEqual(rows(id,2),[36.07,37.05,37.91]);
  assert.deepEqual(rows(id,3),[35.28,36.34,37.26]);
  assert.deepEqual(rows(id,4),[-6.601,-5.259,-1.75,.009]);
  assert.deepEqual(rows(id,5),[46.57,45.69]);
});


test('after the 40bb cold call, 22 has two live set cards and TT can have none',()=>{
  const id='cold-forty-deuces';
  const [lj,btn,co]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(lj.line[0],btn.line[0]+'-C-F-F');
  assert.equal(btn.line[0],co.line[0]+'-R6.9');
  assert.deepEqual(rows(id,0),[1.362,1.184,1.18,.586,.89]);
  assert.deepEqual(rows(id,1),[40.93,33.61,48.05,38.12]);
  assert.deepEqual(rows(id,2),[11.76,12.75,6.52,0]);
  assert.deepEqual(rows(id,3),[92.14,6.6,1.26]);
  assert.deepEqual(rows(id,4),[12.75,12.75,12.72,12.18,11.74]);
  const [bound,actual]=rows(id,5);
  assert.ok(bound<actual&&bound>.50);
  assert.equal(actual,.776);
});

test('the 40bb LJ shove example counts two possible holdings as one event if both have JJ',()=>{
  const id='cold-forty-kicker';
  assert.deepEqual(rows(id,0),[41.5,87.5,30.5]);
  assert.deepEqual(rows(id,1),[47.68,25.19,12.31]);
  assert.deepEqual(rows(id,2),[17.44,8.68,16.91]);
  assert.deepEqual(rows(id,3),[39.06,35.44,45.16,47.75]);
  assert.deepEqual(rows(id,4),[-.064,.717,1.973]);
  assert.deepEqual(rows(id,5),[.065,.12,-.014]);
});


test('after the 50bb CO shove, more discarded hands can represent a smaller fraction of a wider cold 4bet',()=>{
  const id='cold-final-wheel';
  const [co,btn,sbCO,sb]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.equal(btn.line[0],co.line[0]+'-RAI');
  assert.equal(sb.line[0],sbCO.line[0]+'-RAI');
  assert.deepEqual(rows(id,0),[8.566,18.138,9.056,22.002]);
  assert.deepEqual(rows(id,1),[29.68,29.92]);
  assert.deepEqual(rows(id,2),[30.99,32.08,30.42,29.16]);
  assert.deepEqual(rows(id,3),[.419,.558,-.495,-.386]);
  assert.deepEqual(rows(id,4),[.419,-1.94,.323,-1.756]);
});


test('the BB calls all suited AQ, but fewer combinations than the SB calls against the 50bb rejam',()=>{
  const id='cold-final-queen';
  const [btn,sb,bb]=lesson(id).nodeIds.map(k=>nodes[k]);
  assert.deepEqual([btn,sb,bb].map(n=>n.actor),['BTN','SB','BB']);
  assert.deepEqual(rows(id,0),[33.4,32.6,32.76]);
  assert.deepEqual(rows(id,1),[0,39.36,100]);
  assert.deepEqual(rows(id,2),[2.24,0,2.256,.888,.584,.584]);
  assert.deepEqual(rows(id,3),[33.44,31.75,33.67,32.07]);
  assert.deepEqual(rows(id,4),[-.328,.032,-.007,.686,.476,.721]);
});

test('a BB 4bet made with TT removes five sixths of the TT jams but none when held by JJ',()=>{
  const id='cold-final-tens';
  const first=nodes[lesson(id).nodeIds.at(-1)];
  assert.deepEqual(first.actions.map((a,i)=>[a.code,first.hands.TT.freq[i]]),[
    ['F',0],['C',.716],['R6.9',.284],['RAI',0]]);
  assert.deepEqual(rows(id,0),[.146,.876,.876]);
  assert.deepEqual(rows(id,1),[33.76,33.67,38.21,36.59]);
  assert.deepEqual(rows(id,2),[.686,.721,3.635,5.29]);
  assert.deepEqual(rows(id,3),[.956,5.736,5.736]);
  assert.deepEqual(rows(id,4),[27.41,30.82,41.47]);
  assert.deepEqual(rows(id,5),[-2.411,1.117,6.552]);
});


test('estimated 4bettor folds carry the action color while the break-even comparison is neutral',()=>{
  const c=lesson('cold-final-wheel').sections[2].chart;
  assert.deepEqual(c.rows.map((_,j)=>chartColor(c,j)),[null,actionColors.fold,null,actionColors.fold]);
});
