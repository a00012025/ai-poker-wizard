import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {events,boardText} from './study/notation.js';
import {handClass} from './study/hand-classes.js';
import {extraPreset} from './study/extra.js';
import {articleText} from './study/documents.js';
import {squeezeBigTopics} from './study/content/preflop/squeeze-big-topics.js';

const list=squeezeBigTopics.flatMap(t=>t.list);
function read(slug){
  const lesson=list.find(l=>l.id==='squeeze-big-'+slug);
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('each table from the 90 BB squeezes replays the actual price and seats in the lesson and connected tool',()=>{
  const seen=new Set();
  for(const chapter of squeezeBigTopics)for(const l of chapter.list){
    const md=articleText({lesson:l,chapter,related:[]});
    assert.equal(l.focus,handClass(l.holding));
    assert.ok(l.intro.includes(boardText(l.holding)),l.id);
    assert.deepEqual(extraPreset(l.squeezeStudy.split('/')),{kind:'sq',id:l.nodeIds[0],hand:l.focus});
    assert.ok(md.includes(l.squeezeStudy+'.md)'),l.id);
    for(const id of l.nodeIds){
      const n=nodes[id],[[open,code],[flat,call]]=events(n).filter(a=>a.code!=='F').map(a=>[a.seat,a.code]);
      const size=n.depth===30?2.1:n.depth===35?2.2:2.3;
      assert.deepEqual([n.actor,n.mode,code,call],['BB','ChipEV','R'+size,'C'],id);
      assert.ok(n.stacks.every(x=>x===n.depth)&&md.includes('/spot/'+id),id);
      assert.equal(n.pot,+(size*2+(flat==='SB'?2:2.5)).toFixed(1));
      seen.add([n.depth,open,flat].join('/'));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart?.after<paragraphs.length&&md.includes(chart.insight)&&md.includes(chart.label),l.id);
      for(const [k,v] of chart.rows)assert.ok(Number.isFinite(v)&&md.includes(k)&&md.includes(+v.toFixed(5)+chart.unit),l.id+' '+k);
    }
  }
  const missing=[];
  let count=0;
  function seats(d,flat,openers){
    for(const open of openers.split(' ')){
      const k=[d,open,flat].join('/');
      if(!seen.has(k))missing.push(k);
      count++;
    }
  }
  for(const d of [30,35,40,50,60,80,100]){
    if([40,80,100].includes(d))seats(d,'UTG+1','UTG');
    seats(d,'LJ',d===100?'UTG+1':'UTG UTG+1');
    seats(d,'HJ',d===80?'UTG':d===100?'UTG LJ':d>=50?'UTG UTG+1':'UTG UTG+1 LJ');
    if(d!==30){
      seats(d,'CO',d===100?'UTG UTG+1 LJ HJ':d===80?'UTG UTG+1':[40,50].includes(d)?'UTG LJ':'UTG UTG+1 LJ');
      seats(d,'BTN',({35:'UTG UTG+1 LJ',40:'UTG UTG+1 LJ CO',50:'UTG UTG+1 LJ HJ',60:'UTG UTG+1 LJ HJ CO',80:'UTG UTG+1 HJ',100:'UTG+1 LJ HJ CO'})[d]);
    }
    seats(d,'SB',d===30?'UTG+1':d===40?'UTG+1 LJ':d===80?'UTG+1 LJ HJ CO':'UTG+1 LJ HJ');
  }
  assert.equal(count,90);
  assert.deepEqual(missing,[]);
});

test('30bb AJs gives up little calling against LJ but QJs jams less in exactly that line',()=>{
  const c=read('ace-jack');
  assert.deepEqual(c[0],[0,0,0,0,100]);
  assert.deepEqual(c[1],[-.23,-.219,-.303,-.034,.012]);
  assert.deepEqual(c[2],[22.64,20.72,21.05,19.58,16.37]);
  assert.deepEqual(c[3],[100,100,100,100,20.6]);
  assert.deepEqual(c[4],[-.482,-.001,-.025,.003,.654]);
});
test('35bb JTs moves from no jam to 94.5% while KTs comes close to three equal actions in the fourth game',()=>{
  const c=read('jack-ten');
  assert.deepEqual(c[0],[0,0,0,0,94.5]);
  assert.deepEqual(c[1],[-.335,-.227,-.174,-.076,.03]);
  assert.deepEqual(c[2],[16.61,15.51,15.33,14.2,12]);
  assert.deepEqual(c[3],[.808,.806,.81]);
});
test('40bb TT at the same 10.9bb raise shows how both earlier ranges matter',()=>{
  const c=read('tens');
  assert.deepEqual(c[0],[10.9,10.9,10.4,10.4,10.7,11]);
  assert.deepEqual(c[1],[-.003,.625,.008,1.181,.328,1.576]);
});
test('AQs can jam half at 50bb then always make the smaller reraise, with AK and QQ weighted once',()=>{
  const c=read('two-aces');
  assert.deepEqual(c[0],[0,0,0,49,0,0,0,0]);
  assert.deepEqual(c[1],[-.397,-.225,-.007,0,-1.578,-1.031,-1.076,-.458]);
  assert.deepEqual(c[2],[17.58,16.56,15.35,13.96,19.68,17.17,17.11,14.59]);
});
test('T5s on Tc4s2s excludes all five known cards, and distinguishes a better flush draw from an overpair',()=>{
  const c=read('five');
  assert.deepEqual(c[0],[0,0,0,33.4,0,71,0,84]);
  assert.deepEqual(c[1],[-.04,-.03,-.034,-.002,-.03,0,-.036,.001]);
  assert.deepEqual(c[2],[22.24,20.65,18.34,18.47,21.82,18.21,18.28,14.75]);
  assert.deepEqual(c[3],[13.85,14.1,14.11,13.85,12.3,13.46,12.88,13.4]);
});

test('CO keeps more AK against early raises while AJs in BB flips across 35 and 60bb',()=>{
  const c=read('cutoff-ace');
  assert.deepEqual(c[0],[44,29.5,10,59.2,52,39]);
  assert.deepEqual(c[1],[18.48,17.52,15.15,19.52,17.55,14.6]);
  assert.deepEqual(c[2],[0,.5,100,100,100,18]);
  assert.deepEqual(c[3],[-.296,-.017,.21,.012,.01,.001]);
});
test('the KTs comparison holds 2.3 and 10.4 fixed across both depths, with the exact KTo counterexample',()=>{
  const c=read('cutoff-king');
  assert.deepEqual(c[0],[0,100,0,90.6]);
  assert.deepEqual(c[1],[-.208,.032,-.643,.036]);
  assert.deepEqual(c[2],[16.39,11.83,16.4,11.42]);
  assert.deepEqual(c[3],[27.18,24.27,26.25,24.03]);
  assert.deepEqual(c[4],[-.881,-.564,-1.34,-.566]);
});
test('9h6h3c contains the full set family when starting TT, and overpairs are counted separately',()=>{
  const c=read('cutoff-overpair');
  assert.deepEqual(c[0],[0,.005,-.002,0,.037,.645]);
  assert.deepEqual(c[1],[16.08,14.2,15.94,14.19,12.53,10.41]);
  assert.deepEqual(c[2],[9.84,9.78,9.89,9.6,9.71,9.03]);
  assert.deepEqual(c[3],[17.43,15.38,17.3,15.41,13.54,11.32]);
});

test('AJo can jam in spite of the BTN flat with AA, after excluding unavailable aces in both ranges',()=>{
  const c=read('button-jack');
  assert.deepEqual(c[0],[0,0,67.5,0,0,0,100]);
  assert.deepEqual(c[1],[-.695,-.25,.002,-.986,-.783,-.159,.921]);
  assert.deepEqual(c[2],[0,0,0,0,0,0,20.5]);
  assert.deepEqual(c[3],[16.79,15.3,13.27,16.92,14.93,13.31,9.33]);
});
test('at 50 and 60bb the largest AQs losses from flatting are recorded alongside both AQo and AQs raise options',()=>{
  const c=read('button-queen');
  assert.deepEqual(c[0],[0,.203,1.044,2.044,.009,.004,.241,1.142,2.553]);
  assert.deepEqual(c[1],[14.43,12.4,9.7,7.33,14.95,12.47,10.12,7.99,5.52]);
  assert.deepEqual(c[2],[0,45,76.4,100,0,0,23.5,68.2,81.5]);
  assert.deepEqual(c[3],[-.018,-.007,-.268,-.282,-.714,-.164,-.002,-.416,-.482]);
});
test('99 faces substantially fewer overpairs when BTN calls against CO yet TT and JJ retain real calling weight',()=>{
  const c=read('button-nines');
  assert.deepEqual(c[0],[100,83,21,0,0]);
  assert.deepEqual(c[1],[-.189,-.008,.002,.554,1.958]);
  assert.deepEqual(c[2],[18.6,16,13.25,10.56,7.25,19.11,16.44,11.08]);
  assert.deepEqual(c[3],[64.6,68.5,73.5,56.8,15.5]);
});
test('on Tc6c2d top pair with Th9h loses to higher tens more often after HJ opens than UTG+1',()=>{
  const c=read('button-nine');
  assert.deepEqual(c[0],[48.5,65.5,100,100]);
  assert.deepEqual(c[1],[0,.002,.004,.145]);
  assert.deepEqual(c[2],[14.09,12.28,9.99,7.24]);
  assert.deepEqual(c[3],[13.85,15.93,19.03,17.61]);
  assert.deepEqual(c[4],[-.403,-.43,-.463,-.35]);
});

test('with the SB already in, 77 sees zero higher pairs from that seat against HJ, without ruling out the opener',()=>{
  const c=read('small-sevens');
  assert.deepEqual(c[0],[35.5,0,30,100,0,0]);
  assert.deepEqual(c[1],[.111,-.618,.285,.995,-.501,-.185]);
  assert.deepEqual(c[2],[51,76,28.72,0,68.6,59.5]);
  assert.deepEqual(c[3],[16.72,19.25,14.23,11.21,18.99,15.36]);
});
test('KJs and KQs can reverse the 50bb to 60bb trend while almost tying multiple actions',()=>{
  const c=read('small-kings');
  assert.deepEqual(c[0],[27,0,63,2.2,5,64,0,0,0,0,55.8,0]);
  assert.deepEqual(c[1],[.041,-.304,.002,.001,-.002,.032,-.256,-.263,-.006,-.245,0,-.35]);
  assert.deepEqual(c[2],[14.41,12.44,9.64,14.71,12.88,10.47]);
  assert.deepEqual(c[3],[0,100,97,17,61.5,100]);
});
test('when A2o makes two pair the paired six on the turn gives big aces the lead',()=>{
  const c=read('small-deuce');
  assert.deepEqual(c[0],[-.084,-.044,.038,.176,-.071,-.01,.022]);
  assert.deepEqual(c[1],[29.48,26.67,22.22,16.89,30.3,28.37,23.28]);
  assert.deepEqual(c[2],[6.71,6.4,5.49,4.41,6.45,5.85,5.3]);
  assert.deepEqual(c[3],[23.04,20.66,17.01,12.84,23.75,22.03,17.89]);
});

test('with AcKd heads up on Ah6c2d6s only two deuces win and three rivers play to a split',()=>{
  const c=read('small-deuce');
  assert.deepEqual(c[4],[2,3,39]);
  assert.deepEqual(c[5],[.691,.752,.935,1.148,.707,.828,.973]);
});
