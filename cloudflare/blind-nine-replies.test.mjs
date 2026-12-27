import assert from 'node:assert/strict';
import test from 'node:test';
import {blindNineReplies} from './study/content/turn/blind-nine-replies.js';
import {lessonStudy} from './study/lesson-study.js';
import {jointDeal} from './study/deal-mass.js';
import {boardText} from './study/notation.js';
import {riverData} from './study/river-study.js';
import {madeCategory,riverOutcomes} from './study/runout.js';
import nodes from './study/data.js';

const open='c30-SB-Th8d7c-vs-R6-C-9s',small=open+'-vs-R2';
const board='Th8d7c9s';
const lesson=slug=>blindNineReplies.find(l=>l.id==='blind-nine-'+slug);
function sections(slug,id,combo){
  const l=lesson(slug);
  assert.ok(l,slug);
  assert.equal(l.spectrum,id);
  const player=nodes[id].actor;
  assert.deepEqual(lessonStudy(l).controls.spectrum.slice(3,6),['deal',player==='SB'?'1':'0',combo]);
  assert.ok(l.intro.includes(boardText(combo)));
  assert.equal(lessonStudy(l).controls.holding,combo);
  assert.equal(lessonStudy(l).controls.nodeIds[0],id);
  assert.ok(l.nodeIds.includes(small)&&l.nodeIds.includes(open));
  for(const key of l.nodeIds){
    assert.ok(nodes[key],key);
    if(!nodes[key].board)continue;
    assert.equal(nodes[key].line[0],'F-F-F-F-F-F-R3.5-C',key);
    if(nodes[key].board.length===8)assert.equal(nodes[key].line[1],'R6-C',key);
  }
  return l.sections;
}
const values=s=>s.chart.rows.map(r=>r[1]);
const outcomes=cards=>[1,0,-1].map(v=>cards.filter(([,r])=>r===v).length);

test('the queen-high straight wins less often than its equity and earns more by waiting',()=>{
  const s=sections('queen',small,'QhJh');
  assert.deepEqual(values(s[0]),[100,0,1.1,98.9]);
  assert.deepEqual(values(s[1]),[16,1.603,1.468]);
  assert.deepEqual(values(s[2]),[96.59,93.18,96.59,93.18]);
  const [first]=riverData(s[2].riverStudy).games;
  assert.deepEqual(first.map(outcomes),[[41,3,0],[41,0,3],[41,3,0],[41,0,3]]);
  assert.deepEqual(values(s[3]),[.31,.32,.14,1.22]);
  assert.deepEqual(values(s[4]),[93.37,4.63,2,95.68]);
  assert.deepEqual(values(s[5]),[20.964,32.19,17.71,23.771]);
  assert.deepEqual(values(s[6]),[55.08,9.57]);
  assert.deepEqual(values(s[7]),[-1.486,-2.272,.019,-.411]);
});

test('all 44 rivers against every legal 2bb bet reproduce the loss and tie rates, including thin bets',()=>{
  const hero='QhJh';
  const rows=jointDeal(small).find(r=>r.pos==='SB').rows
    .filter(r=>!r.combo.includes('Qh')&&!r.combo.includes('Jh'));
  assert.ok(rows.some(r=>r.reach<.005));
  const stats=[0,0,0];
  for(const {combo,reach} of rows){
    for(const {result} of riverOutcomes(board,hero,combo))stats[1-result]+=reach;
  }
  const all=stats.reduce((a,b)=>a+b);
  assert.deepEqual(values(lesson('queen').sections[4]).slice(0,3),stats.map(v=>+(100*v/all).toFixed(2)));
});

test('holding a board card removes a full-house out and also removes potential calls',()=>{
  const s=sections('clubs',small,'Jc7s');
  assert.deepEqual(values(s[0]),[98.9,99.4,.8,0]);
  assert.deepEqual(values(s[1]),[6.82,54.55,3.41,50]);
  const [king,ace]=riverData(s[1].riverStudy).games;
  assert.deepEqual(king.map(outcomes),[[3,0,41],[4,40,0]]);
  assert.deepEqual(ace.map(outcomes),[[0,3,41],[0,44,0]]);
  assert.deepEqual(values(s[2]),[87.5,87.5,89.77,87.5,87.5,89.77]);
  const [,nine,seven]=riverData(s[2].riverStudy).games;
  assert.deepEqual(nine.map(outcomes),[[38,3,3],[37,3,4]]);
  assert.deepEqual(seven.map(outcomes),[[37,3,4],[38,3,3]]);
  assert.deepEqual(values(s[3]),[3.868,.18,3.178,.045,3.48,.18]);
  assert.deepEqual(values(s[4]),[12.57,10.47,11.02]);
  assert.deepEqual(values(s[5]),[5.925,6.162,5.967]);
  assert.deepEqual(values(s[6]),[.745,.645,.658,.655]);
  assert.deepEqual(values(s[7]),[68.95,31.05,72.62,27.38,73.77,26.23,69.78,30.22]);
  assert.deepEqual(values(s.at(-1)),[.019,.049,-.063,-.137,-.017]);
});

test('the lower straight has no weaker straight to charge, and some sixes cannot lose to it',()=>{
  const s=sections('six',small,'6h5h');
  assert.deepEqual(values(s[0]),[33.11,58.56,89.45,57.1]);
  assert.deepEqual(values(s[1]),[99.5,.1,35.2]);
  assert.deepEqual(values(s[2]),[31.62,7.28,33.87,6.87]);
  const [scores]=riverData(s[3].riverStudy).games;
  assert.deepEqual(scores.map(outcomes),[[0,44,0],[0,40,4],[37,7,0],[37,3,4]]);
  assert.deepEqual(values(s[3]),[50,45.45,92.05,87.5]);
  assert.deepEqual(values(s[4]),[12,0,13.091,-.718,1.909,6.643,3,5.925]);
  assert.deepEqual(values(s[5]),[100,100,99.8,100]);
  assert.deepEqual(values(s[6]),[17.38,56.66,34.14,55.25,32.17]);
  assert.deepEqual(values(s.at(-1)),[.035,-.113,-.015]);
});

const back=small+'-vs-R9p9';
test('the 9.9bb raise contains no QJ and QQ needs fewer one-pair raises than AA to break even at showdown',()=>{
  const s=sections('overpair',back,'QsQh');
  assert.deepEqual(nodes[back].line[2],'R2-R9.9');
  assert.equal(nodes[back].actor,'SB');
  assert.equal(nodes[back].pot,31.9);
  assert.deepEqual(values(s[0]),[72,88.6,97.8,25.76,21.09,22.78]);
  assert.deepEqual(values(s[1]),[0,24.158,12.979,7.596,18.771]);
  assert.deepEqual(values(s[2]),[15.558,5.364,7.71,2.708]);
  assert.deepEqual(values(s[3]),[12.5,6.82,84.09,7.95,3.41,79.55]);
  const [queens,kings]=riverData(s[3].riverStudy).games;
  assert.deepEqual(queens.map(outcomes),[[4,3,37],[3,0,41],[35,4,5]]);
  assert.deepEqual(kings.map(outcomes),[[0,7,37],[0,3,41],[31,8,5]]);
  assert.deepEqual(values(s[4]),[32.2,10.4,29.85,7.11,27.98,6.58]);
  assert.deepEqual(values(s[5]),[19.85,23.19,20.57,19.12]);
  assert.deepEqual(values(s[6]),[35.04,46.75,53.57]);
  assert.deepEqual(values(s[7]),[4.914,1.209,3.982,.011,3.237,-1.049]);
  assert.deepEqual(values(s[8]),[0,100,0,44.1,24.5,31.4,100,0,0]);
});

test('each pair shown in the river selector survives this exact action line on both sides',()=>{
  for(const l of blindNineReplies){
    const players=jointDeal(l.spectrum);
    for(const {riverStudy:river} of l.sections){
      if(!river)continue;
      assert.equal(river.board,nodes[l.spectrum].board);
      assert.equal(river.seats[0],nodes[l.spectrum].actor);
      for(const [i,cards] of river.hands.entries()){
        const player=players.find(p=>p.pos===river.seats[i]);
        for (const combo of cards){
          const r=player.rows.find(r=>r.combo===combo);
          assert.ok(r?.reach>0,l.id+' '+player.pos+' '+combo);
        }
      }
    }
  }
});

test('BB can inspect SB replies to the raise with hearts, including the blocking effect of a rarely raised 96s',()=>{
  const six=lesson('six');
  assert.deepEqual(six.replyStudy,{id:back,combo:'6h5h'});
  assert.ok(six.nodeIds.includes(back));
  const big=jointDeal(back).find(r=>r.pos==='BB').rows;
  for(const [combo,mass] of [['6h5h',.995],['9c6c',.001]]){
    assert.ok(Math.abs(big.find(r=>r.combo===combo).reach-mass)<1e-6);
  }
  assert.equal(big.some(r=>r.combo==='QhJh'||r.combo==='Jc7s'),false);
});

test('removing just one pair of eights also puts KK below the price',()=>{
  const big=jointDeal(back).find(r=>r.pos==='BB').rows;
  const expected=['QsQh','KsKd','AhAd'].map(h=>{
    let mass=0,points=0;
    for(const {combo,reach} of big){
      if(combo.includes(h.slice(0,2))||combo.includes(h.slice(2)))continue;
      if(combo.includes('8')&&madeCategory(board,combo)===1)continue;
      for(const {result} of riverOutcomes(board,h,combo)){
        mass+=reach;
        points+=reach*(1+result)/2;
      }
    }
    return +(100*points/mass).toFixed(2);
  });
  assert.deepEqual(expected,[21.52,19.11,17.97]);
  for(const x of expected)assert.ok(lesson('overpair').resolution.includes(x+'%'));
});
