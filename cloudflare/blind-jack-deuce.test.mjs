import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {riverData} from './study/river-study.js';
import {riverOutcomes} from './study/runout.js';
import {deuceReplies} from './study/content/turn/blind-jack-deuce.js';

const paths=['iso','c30-SB'].map(prefix=>prefix+'-Jh9d7c-X-vs-R2-C-2c-X');
const [half,nine,pot]=[6,9,12].map(size=>paths[0]+'-vs-R'+size);
const [openHalf,openNine]=[6,9].map(size=>paths[1]+'-vs-R'+size);
const board='Jh9d7c2c';
const get=slug=>deuceReplies.find(l=>l.id==='blind-deuce-'+slug);
function sections(slug,id,h,refs,actor='SB'){
  const l=get(slug);
  assert.ok(l,slug);
  const {controls}=lessonStudy(l);
  assert.equal(controls.nodeIds[0],id);
  assert.equal(controls.holding,h);
  assert.ok(l.intro.includes(boardText(h)));
  assert.deepEqual(controls.spectrum.slice(3,6),['deal',actor==='SB'?'1':'0',h]);
  assert.equal(nodes[id].actor,actor);
  for(const key of [id,...refs]){
    assert.ok(l.nodeIds.includes(key),key);
    assert.equal(nodes[key].board,board);
    assert.equal(nodes[key].line[0],key.startsWith('iso-')?'F-F-F-F-F-F-C-R3.5-C':'F-F-F-F-F-F-R3.5-C');
    assert.equal(nodes[key].line[1],'X-R2-C');
    for(let ref=nodes[key].parent;nodes[ref]?.board;ref=nodes[ref].parent)assert.ok(l.nodeIds.includes(ref),ref);
  }
  return l.sections;
}
const values=s=>s.chart.rows.map(r=>r[1]);
const results=cards=>[1,0,-1].map(code=>cards.filter(([,r])=>r===code).length);

test('Q3 of clubs mostly folds to 9 but calls 12, with lower high cards contributing most against pot',()=>{
  const s=sections('queen-three',pot,'Qc3c',[half,nine,openNine]);
  assert.deepEqual(values(s[0]),[98,13.5,99]);
  assert.deepEqual(values(s[1]),[25,35.72,30,33.72,33.33,38.23]);
  assert.deepEqual(values(s[2]),[6.82,25,15.91]);
  assert.deepEqual(riverData(s[2].riverStudy).games[0].map(results),[[3,0,41],[11,0,33],[7,0,37]]);
  assert.deepEqual(values(s[3]),[84.3,.3,.2,98.8,98.5,0]);
  assert.deepEqual(values(s[4]),[31.82,93.18,81.82]);
  assert.deepEqual(riverData(s[4].riverStudy).games[0].map(results),[[14,0,30],[41,0,3],[36,0,8]]);
  assert.deepEqual(values(s[5]),[42.09,14.43,36.44,19.7]);
  assert.deepEqual(values(s[6]),[33.72,25.25,38.23,26.45]);
  assert.deepEqual(values(s[7]),[2.572,1.486,1.115,-.015,1.765,.345]);
  assert.deepEqual(values(s[8]),[33.72,32.13,13.5,99.2]);
});

test('below 0.005 combination rows cannot be discarded in the rare half-pot line',()=>{
  const q=get('queen-three');
  const rows=jointDeal(half).find(p=>p.pos==='BB').rows.filter(r=>!r.combo.includes('Qc')&&!r.combo.includes('3c'));
  let m=0,p=0,partial=0,points=0;
  for(const {combo,reach} of rows){
    for(const {result} of riverOutcomes(board,q.holding,combo)){
      const won=reach*(1+result)/2;
      m+=reach;
      p+=won;
      if(reach>=.005){partial+=reach;points+=won;}
    }
  }
  assert.equal(+(100*points/partial).toFixed(2),34.07);
  assert.equal(+(100*p/m).toFixed(2),values(q.sections[1])[1]);
});

test('T9 against half-pot meets just as many straights but a different set of nines in the two lines',()=>{
  const s=sections('ten-nine',openHalf,'Ts9c',[half]);
  assert.deepEqual(values(s[0]),[57.9,38.4,3.5,.2,.7,99]);
  assert.deepEqual(values(s[1]),[14.33,14.33,59,55.84]);
  assert.deepEqual(values(s[2]),[0,0,89,100]);
  assert.deepEqual(values(s[3]),[15.91,50,86.36]);
  assert.deepEqual(riverData(s[3].riverStudy).games[0].map(results),[[7,0,37],[0,44,0],[35,6,3]]);
  assert.deepEqual(values(s[4]),[.149,.002,.002,.444,.751,2.132]);
  assert.deepEqual(values(s[5]),[17.22,68.75,59,53.66]);
  assert.deepEqual(values(s[6]),[.5,97.6,100,.1]);
  assert.deepEqual(values(s[7]),[47.76,49.31,28.29,25.93]);
  assert.deepEqual(get('ten-nine').replyStudy,{id:openHalf+'-vs-RAI',combo:'Ts9c'});
  assert.deepEqual(values(s.at(-1)),[-.162,-.249,.167,.194]);
});

test('the larger set of nines removes calls, not folds, and slowplaying it earns more',()=>{
  const jam=openNine+'-vs-RAI';
  const s=sections('sevens',openNine,'7s7h',[jam]);
  assert.equal(nodes[jam].actor,'BB');
  assert.equal(nodes[jam].pot,45.5);
  assert.equal(nodes[jam].line[2],'X-R9-RAI');
  assert.deepEqual(values(s[0]),[91.34,91.74,100,.2]);
  assert.deepEqual(values(s[1]),[90.91,70.45,95.45,75]);
  const [sevens,nines]=riverData(s[1].riverStudy).games;
  assert.deepEqual(sevens.map(results),[[40,0,4],[31,0,13]]);
  assert.deepEqual(nines.map(results),[[42,0,2],[33,0,11]]);
  assert.deepEqual(values(s[2]),[4.102,.754,3.288,1.215,2.27,1.085]);
  assert.deepEqual(values(s[3]),[17.5,29.087,17.5,25.731]);
  assert.deepEqual(values(s[4]),[37.56,40.48,88.66,88.92]);
  assert.deepEqual(values(s[5]),[7.888,18.471,8.501,17.7]);
  assert.deepEqual(values(s[6]),[18.402,25.975,26.359,18.523,26.407,26.201]);
  assert.deepEqual(values(s[7]),[.384,-.206,-.165]);
  const n=jointDeal(jam).find(p=>p.pos==='SB').rows.find(r=>r.combo==='9s9h');
  assert.ok(n.reach>0&&n.reach<.005);
});

test('three club semibluffs supply the margin to call with 9s8d despite facing more made straights',()=>{
  const id=openHalf+'-vs-RAI',s=sections('club-eight',id,'9s8d',[openHalf],'BB');
  assert.equal(nodes[id].pot,42.5);
  assert.deepEqual(values(s[0]),[30.33,29.84,30.36,30.33,30.36]);
  assert.deepEqual(values(s[1]),[.051,.2061,1.1075,1.3866]);
  assert.deepEqual(values(s[2]),[13.8363,13.8363,.0227,.4533]);
  assert.deepEqual(values(s[3]),[75,75,13.64,13.64]);
  assert.deepEqual(values(s[4]),[3.41,69.32,69.32,76.14]);
  assert.deepEqual(riverData(s[4].riverStudy).games[0].map(results),[[0,3,41],[29,3,12],[29,3,12],[32,3,9]]);
  assert.deepEqual(values(s[5]),[-.281,-.481,.017]);
  assert.deepEqual(values(s[6]),[.017,-.146,-.146,-.149,.108]);
  assert.deepEqual(values(s[7]),[-.297,.017,.004,.02]);
});

test('all 117 shared SB shoves leave both eights with the same number of wins and ties',()=>{
  const common=jointDeal(openHalf+'-vs-RAI').find(p=>p.pos==='SB').rows
    .filter(r=>!['9s','8d','8c'].some(c=>r.combo.includes(c)));
  assert.equal(common.length,117);
  const tally=(hand,v)=>riverOutcomes(board,hand,v).reduce((a,{result})=>{a[1-result]++;return a;},[0,0,0]);
  for(const {combo} of common)assert.deepEqual(tally('9s8d',combo),tally('9s8c',combo),combo);
});

test('a second straight draw flips the 9bb shove between the two tables, with both actual ranges of calls',()=>{
  const s=sections('eight-six',openNine,'8c6c',[nine,nine+'-vs-RAI',openNine+'-vs-RAI']);
  assert.deepEqual(values(s[0]),[1.9,98.2,50.6,6.5]);
  assert.deepEqual(values(s[1]),[34.09,29.55,13.64,34.09,29.55,13.64]);
  for(const hand of riverData(s[1].riverStudy).games)
    assert.deepEqual(hand.map(results),[[15,0,29],[13,0,31],[6,0,38]]);
  assert.deepEqual(values(s[2]),[33.48,34.87,31.57,30.3]);
  assert.deepEqual(values(s[3]),[7.032,-3.487,7.323,-3.921]);
  assert.deepEqual(values(s[4]),[3.545,3.582,3.402,3.365]);
  assert.deepEqual(values(s[5]),[33.48,33.63,34.87,34.73]);
  assert.deepEqual(values(s[6]),[61.6,1.7,100,100]);
  assert.deepEqual(values(s[7]),[.548,.851,1.087,.412]);
  assert.deepEqual(values(s[8]),[-.038,.037,.012,-.068]);
});

test('all river comparisons are legal on the main line and full shove calculations reproduce the action EV',()=>{
  for(const l of deuceReplies){
    for(const {riverStudy:river} of l.sections){
      if(!river)continue;
      assert.equal(river.board,board);
      assert.equal(river.seats[0],nodes[l.spectrum].actor);
      for(const [i,hands]of river.hands.entries()){
        const p=jointDeal(l.spectrum).find(p=>p.pos===river.seats[i]);
        for(const h of hands)assert.ok(p.rows.some(r=>r.combo===h&&r.reach>0),l.id+' '+h);
      }
    }
  }
  // The jam components are calculated from responder weights and rivers.
  // Check their sum against the small blind's own action values.
  const pairs=[
    ['sevens',5,6,2,5],
    ['eight-six',3,4,0,2],
  ];
  for(const [slug,component,choice,left,right] of pairs){
    const s=get(slug).sections,parts=values(s[component]),direct=values(s[choice]);
    assert.ok(Math.abs(parts[0]+parts[1]-direct[left])<.0011);
    assert.ok(Math.abs(parts[2]+parts[3]-direct[right])<.0011);
  }
});
