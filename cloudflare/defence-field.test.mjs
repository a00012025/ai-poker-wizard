import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import tables from './study/icm.json' with {type:'json'};
import {boardText,replay,seatOrder} from './study/notation.js';
import {articleText} from './study/documents.js';
import {finalDefenceTopics} from './study/content/final/defence-field-topics.js';

const direct=[
  ['t17311-BB-UTG+1','t17311-BB-LJ','t17311-BB-HJ','t17311-BB-CO','t17468-BB-UTG','t17468-BB-LJ'],
  ['t17257-BB-UTG','t17257-BB-UTG+1','t17257-BB-LJ','t17257-BB-HJ','t17574-BB-UTG+1','t17574-BB-CO'],
  ['t17190-BB-UTG+1','t17190-BB-CO','t17458-BB-UTG','t17458-BB-UTG+1','t17458-BB-LJ','t17458-BB-HJ','t17458-BB-CO'],
  ['t17488-BB-UTG','t17488-BB-UTG+1','t17488-BB-LJ','t17488-BB-HJ','t17488-BB-CO'],
  ['t17687-BB-UTG','t17687-BB-UTG+1','t17657-BB-LJ'],
  ['t1219-BB-UTG','t1219-BB-UTG+1','t1219-BB-LJ','t1219-BB-HJ','t1219-BB-CO','t1219-BB-HJ-jam','t1219-BB-CO-jam'],
  ['t1382-BB-UTG','t1382-BB-UTG-jam','t1382-BB-UTG+1','t1382-BB-LJ','t1382-BB-HJ','t1382-BB-CO'],
  ['t1053-BB-UTG','t1053-BB-UTG+1','t1053-BB-HJ','t1560-BB-UTG+1','t1560-BB-LJ','t1560-BB-HJ','t1560-BB-CO','t1377-BB-UTG','t1377-BB-UTG+1','t1377-BB-HJ'],
  ['ft-18776-SB-BB-C','t17468-BB-limp','t17687-BB-limp','t17257-BB-limp','t17574-BB-limp'],
  ['t17190-BB-limp','t17458-BB-limp','t17488-BB-limp','t1053-BB-limp','t1560-BB-limp','t1377-BB-limp'],
  ['t1219-BB-limp','t1382-BB-limp'],
  ['t17311-BB-SB','t17687-BB-SB','t1219-BB-SB','t1382-BB-SB','t1219-BB-SB-jam','t1382-BB-SB-jam'],
  ['t17257-BB-SB','t17257-BB-SB-jam','t17190-BB-SB','br-t17190-SB-R35','t17458-BB-SB','t17488-BB-SB'],
  ['t1053-BB-SB','t1560-BB-SB','t1377-BB-SB'],
  ['ft-19254-SB-BB-R3p5','ft-19254-SB-BB-R30','bift-R4.5-R11.5-R30'],
  ['br-t17574-BTN-R25-F','br-t1377-BTN-RAI-F','t17574-BTN-BB3-jam','t17657-BTN-BB3-jam'],
  ['ift-BB-BTN4','ift-BB-BTN4-jam','t17574-BB-BTN4','t17190-BB-BTN4','t17190-BB-BTN4-jam','t17458-BB-BTN4','t17458-BB-BTN4-jam','t17458-BTN-BB3'],
  ['t1053-BB-BTN4','t1377-BB-BTN4','t1560-BB-BTN4','t1560-BB-BTN4-jam','t1560-BTN-BB3'],
  ['t1382-BB-BTN4','t1382-BB-BTN4-jam','t1382-BTN-BB3','t1219-BTN-BB3','t1219-BB-BTN4-jam','t17687-BB-BTN4-jam','t17657-BB-BTN4-jam'],
  ['cold-17636-CO-SB','cold-17636-CO-BB','cold-17636-CO-back','cold-17636-UTG-BB'],
  ['cold-17658-BTN-SB','cold-17658-BTN-BB','cold-17658-BTN-back','cold-17658-BTN-jam-BB','cold-17658-BTN-jam-back','cold-17658-BTN-catch'],
  ['cold-17657-UTG-catch','cold-17658-UTG-catch'],
].flat();
const all=finalDefenceTopics.flatMap(c=>c.list);
function read(key){
  const l=all.find(l=>l.id==='defence-field-'+key);
  assert.ok(l,key);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('117 FT responses retain the acting seat, holding, selected stack payout, and actual bet history',()=>{
  const reached=new Set();
  for(const chapter of finalDefenceTopics)for(const l of chapter.list){
    const md=articleText({lesson:l,chapter,related:[]}),lead=nodes[l.nodeIds[0]];
    const {hero,villain,id}=l.rotation,t=tables.find(t=>t.id===id);
    assert.equal(lead.actor,seatOrder[hero]);
    assert.notEqual(hero,villain);
    assert.ok(Number.isFinite(t.rp[hero*8+villain]));
    assert.equal(lead.gametype,'MTTGeneral_ICM8m'+t.field+'PTFT');
    assert.deepEqual(t.stacks,lead.stacks);
    assert.equal(handClass(l.holding),l.focus);
    assert.ok(l.intro.includes(boardText(l.holding)),l.id);
    for(const i of l.nodeIds){
      const a=nodes[i],h=l.focusByNode?.[i]||l.focus;
      assert.equal(a.actor,replay(a).next);
      assert.ok(a.stage==='FT'&&a.mode==='ICM'&&a.hands[h]?.reach>0&&md.includes('/spot/'+i),l.id+' '+i+' '+h);
      if(!direct.includes(i))continue;
      const p=nodes[a.parent],code=a.line[0].split('-')[p.line[0].split('-').filter(Boolean).length];
      assert.ok(p.actions.some(b=>b.code===code&&b.freq>0),i);
      assert.deepEqual(a.stacks,p.stacks);
      reached.add(i);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.after<paragraphs.length&&paragraphs.length>=2&&md.includes(chart.label)&&md.includes(chart.insight),l.id);
      for(const [label,v] of chart.rows){
        const unit=chart.unit===' 個百分點'?'%':chart.unit;
        assert.ok(Number.isFinite(v)&&md.includes('- '+label+'　'+Number(v.toFixed(5))+unit),l.id+' '+chart.label+' '+label);
      }
    }
  }
  assert.equal(new Set(direct).size,117);
  assert.deepEqual(direct.filter(i=>!reached.has(i)),[]);
});

test('risking all ten blinds with Q6s is conditional on the open size, not a percentage of all deals',()=>{
  const v=read('queen-six');
  assert.deepEqual(v[0],[7.48,6.92,6.6,6.88,11.81,12.72]);
  assert.deepEqual(v[1],[2.49,93.21,.3,0,0,0]);
  assert.deepEqual(v[2],[34.57,34.59,34.09,35.12,33.87,34.71]);
});

test('given Q6s, HJ folds more than LJ to a shove but the calls have higher equity',()=>{
  const v=read('queen-six');
  assert.deepEqual(v[4],[26.26,25.67]);
  assert.deepEqual(v[5],[63.98,64.15,64.7,65.62]);
  const entry=all.find(l=>l.id==='defence-field-queen-six');
  for(const s of ['LJ','HJ']){
    const id='final-17311-back-'+s;
    assert.ok(entry.nodeIds.includes(id));
    assert.equal(entry.focusByNode[id],'A6o');
    assert.equal(nodes[id].hands.A6o.freq[1],0);
  }
});

test('A9o sees the shove only after opening to two, and the BB range excludes hands reraising to four',()=>{
  const v=read('nine-again');
  assert.deepEqual(v[0],[12,1.672]);
  assert.deepEqual(v[1],[0,0,100,0,8.25,100]);
  assert.deepEqual(v[2],[3.728,3.626,.012,3.177]);
  assert.deepEqual(v[3],[1.976,8.45]);
  assert.deepEqual(v[4],[46.79,49.95,52.55,47.19,50.4,53.49]);
  assert.deepEqual(v[5],[-.54348,-.13209,.28015,-.40784,-.00194,.54486]);
  const entry=all.find(l=>l.id==='defence-field-nine-again');
  assert.deepEqual(entry.rotation,{id:'t17311',hero:2,villain:7,metric:'rp'});
  for(const [i,s] of ['LJ','HJ'].entries()){
    const id='final-17311-back-'+s,n=nodes[id],h=n.hands.A9o;
    assert.equal(entry.nodeIds[i],id);
    assert.equal(n.pot,13.5);
    assert.equal(n.parent,'t17311-BB-'+s);
    assert.ok(Math.abs(h.reach*h.freq[1]-[0,.137907][i])<1e-7);
  }
});

test('the same BB prices produce different calls, small reraises and shoves',()=>{
  assert.deepEqual(read('five-kicker')[0],[0,.12,50.32,100,99.94,100]);
  assert.deepEqual(read('nine-kicker')[1],[0,0,0,0,5.88,11.87,17.69]);
  assert.deepEqual(read('king-four')[0],[2.82,16.13,58.17,44.28,33.46]);
  assert.deepEqual(read('seventeen')[0],[20.98,100,0]);
  assert.deepEqual(read('deep-nine')[0],[100,100,100,100,0,0,100]);
  const rare=read('four-hands');
  assert.equal(rare[0][1],.25);
  assert.equal(read('deep-blind')[0][6],52.92);
});

test('limped pots count checking separately and compare a raise with checking, never with folding',()=>{
  assert.deepEqual(read('late-nine')[0],[.17,.41,4.23,27.84,57.03]);
  assert.deepEqual(read('seven-two')[0],[12.43,1.68,0,99.04,10.98,10.74]);
  const a=read('free-jack');
  assert.deepEqual(a[0],[100,2.28]);
  assert.deepEqual(a[1],[0,97.72]);
  assert.deepEqual(a[2],[.05509,.02481]);
});
test('blind price comparisons preserve rare but nonzero actions and the last reraise cost',()=>{
  assert.deepEqual(read('nine-price')[0],[0,100,100,100,0,0]);
  assert.equal(read('rare-queen')[0][3],.0025);
  assert.deepEqual(read('ace-jack')[0],[5.11,82.55,92.91]);
  assert.deepEqual(read('raise-again')[1],[12.74,99.01,100]);
});

test('button shoves far below 0.01% stay visible, and the same kicker can face two 4bet sizes',()=>{
  const a=read('rare-button');
  assert.deepEqual(a[0].slice(0,2),[.0012,.0014]);
  assert.deepEqual(read('ace-four')[0],[85.62,76.02,91.74,67.51]);
  assert.deepEqual(read('ten-suited')[0],[2.83,1.196,1.549]);
  const two=read('two-prices');
  assert.deepEqual(two[0],[54.81,1.3]);
  assert.deepEqual(two[1],[.57,7.262]);
  assert.deepEqual(two[2],[.057,.057,8.943,8.943]);
  assert.deepEqual(two[3],[37.11,36.97,34.95,36.35]);
});
test('neither an all-in call nor an overcall may be presented as a cold raise',()=>{
  const sevens=read('squeeze-sevens');
  assert.deepEqual(sevens[0],[100,0]);
  assert.deepEqual(sevens[2],[242.944,160.525]);
  assert.deepEqual(sevens[5],[100,100,100,100]);
  const between=read('between-blinds');
  assert.deepEqual(between[0],[52.61,65.93,0]);
  assert.deepEqual(between[3],[48.38,100,98.89,2.58]);
  assert.deepEqual(between[5],[-.70927,-.30444,.05001]);
});
test('the final SB call uses current reach and the SB side of the risk premium',()=>{
  const tens=read('tens-again');
  assert.deepEqual(tens[0],[1.794,.198]);
  assert.deepEqual(tens[1],[7.82,13.13]);
  assert.deepEqual(tens[3],[48.63,39.66,55.62,43.58]);
  assert.deepEqual(tens[4],[.25448,-.43803,.34114,-.91835]);
});

test('blind rows distinguish SB depth from the amount SB actually opened to',()=>{
  for(const slug of ['late-nine','seven-two','free-jack','ace-jack','nine-price']){
    const l=all.find(l=>l.id==='defence-field-'+slug);
    const rows=l.sections[0].chart.rows;
    l.nodeIds.forEach((id,i)=>{
      const n=nodes[id],[sb,bb]=n.stacks.slice(-2);
      if(sb===bb&&slug!=='nine-price')return;
      const [label]=rows[i];
      assert.equal(+label.match(/BB (\d+)bb/)?.[1],bb,id+' '+label);
      if(slug==='nine-price'){
        const code=n.line[0].split('-').at(-1);
        const action=nodes[n.parent].actions.find(a=>a.code===code);
        const to=action.jam?Math.min(sb,bb):+code.slice(1);
        const m=label.match(/SB (開|推) (\d+(?:\.\d+)?)bb/);
        assert.deepEqual([m?.[1],+m?.[2]],[action.jam?'推':'開',to],id+' '+label);
      }else{
        assert.equal(+label.match(/SB (\d+)bb/)?.[1],sb,id+' '+label);
      }
    });
  }
});
