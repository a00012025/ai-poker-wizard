import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById, chapters, routeByKey, seriesByKey} from './study/catalog.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {jointActions} from './study/preflop-joint.js';
import {opposition} from './study/opposition.js';
import {lessons} from './study/course/pko/index.js';
import {rates} from './study/course/pko/figures.js';

const basics=chapters.find(c=>c.key==='pko').units;
const sourceIds=[...basics,...routeByKey.get('pko').topics]
  .flatMap(group=>group.list.map(l=>l.id));

test('PKO preserves the three starting decisions and gives each existing case one destination',()=>{
  const entries=basics.map(u=>u.list[0].id);
  assert.deepEqual(lessons.filter(l=>l.id===l.unit).map(l=>l.id),entries);
  const destinations=lessons.flatMap(({unit,id,sources})=>{
    assert.ok(entries.includes(unit),id);
    return [id,...sources.flatMap(key=>key.startsWith('@')
      ?seriesByKey.get(key.slice(1)).list.map(l=>l.id):[key])];
  });
  assert.deepEqual(destinations.sort(),sourceIds.sort());
});

test('PKO readable comparisons point to reachable actions for both sides',()=>{
  for(const lesson of lessons){
    const actors=new Set();
    for(const {range,chart,comparison,paragraphs} of lesson.sections){
      if(range){
        assert.equal(range.labels.length,range.ids.length,lesson.id);
        assert.equal(new Set(range.labels).size,range.labels.length,lesson.id);
        for(const id of range.ids){
          const n=nodes[id];
          assert.ok(n?.hands[range.hand]?.reach>0,lesson.id+' / '+id+' / '+range.hand);
          actors.add(n.actor);
        }
      }
      for(const figure of [range,chart,comparison].filter(Boolean)){
        assert.ok((figure.after??0)>=0&&(figure.after??0)<paragraphs.length,lesson.id);
      }
      for(const [,freqs] of comparison?.rows??[]){
        assert.equal(freqs.length,comparison.columns.length-1,lesson.id);
        assert.ok(freqs.every(p=>Number.isFinite(p)&&p>=0&&p<=1),lesson.id);
      }
      for(const [,value] of chart?.rows??[])assert.ok(Number.isFinite(value),lesson.id);
    }
    assert.ok(actors.size>=2,lesson.id);
  }
});

test('A BB who covers the SB pays 9bb only once and earns the bounty only on elimination',()=>{
  const [lesson]=lessons;
  const opening=lesson.sections[0];
  const before=opening.paragraphs.slice(0,opening.chart.after+1).join('');
  const stages=['k11587','k11969','k17128'].map(t=>nodes[t+'-SB']);
  const values=stages.map(n=>n.bounties[n.positions.indexOf('SB')]);
  assert.deepEqual(opening.chart.rows.map(r=>r[1]),values);
  for(const [stage] of opening.chart.rows)assert.ok(before.includes(stage),stage);
  assert.ok(before.includes(values[0]+'bb'));
  const [bare,...prizes]=lesson.sections.find(s=>s.chart?.unit==='%').chart.rows;
  assert.equal(bare[1],42.86);
  assert.deepEqual(prizes.map(([,p])=>p),['k11587','k11969','k17128'].map(t=>{
    const blind=nodes[t+'-SB'];
    const award=blind.bounties[blind.positions.indexOf('SB')];
    return +(900/(21+award)).toFixed(2);
  }));
});

test('只看 BB 平跟的 equity，和 HJ、CO 實際拿 54s 開池的收益是不同問題',()=>{
  const lesson=lessons.find(l=>l.id==='core-pko-open');
  const section=lesson.sections.find(s=>s.chart?.rows.some(([label])=>label==='CO 54s')&&s.chart.unit==='%');
  const ids=['HJ','CO'];
  assert.deepEqual(ids.map(pos=>nodes['p25-'+pos].hands['54s'].freq[1]),[1,0]);
  const eq=['54s','K4s'].flatMap(h=>ids.map(pos=>
    opposition(nodes['p25-BB-'+pos],h).find(r=>r.code==='C').eq));
  assert.deepEqual(section.chart.rows.map(r=>r[1]),eq.map(p=>+(100*p).toFixed(2)));
  for(const p of eq)assert.ok(section.paragraphs[0].includes((100*p).toFixed(1)+'%'));
  const bbRaises=ids.map(pos=>nodes['p25-BB-'+pos].actions.filter(a=>a.code.startsWith('R')).reduce((s,a)=>s+a.freq,0));
  for(const p of bbRaises)assert.ok(section.paragraphs[1].includes((100*p).toFixed(1)+'%'));
  const [small,jam]=['course-p25-BB-HJ-R8','course-p25-BB-HJ-R34'];
  assert.ok(section.range?.ids.includes(small)&&section.range.ids.includes(jam));
  const partial=nodes[small].hands['54s'].freq[nodes[small].actions.findIndex(a=>a.code==='C')];
  assert.ok(section.paragraphs.join('').includes((100*partial).toFixed(1)+'%'));
  for(const [id,h] of [[small,'K4s'],[jam,'54s'],[jam,'K4s']]){
    assert.equal(nodes[id].hands[h].freq[nodes[id].actions.findIndex(a=>a.code==='F')],1);
  }
  for(const h of ['54s','K4s']){
    const eq=opposition(nodes['p25-BB-HJ'],h).find(r=>r.code==='R8').eq;
    assert.ok(section.paragraphs.join('').includes((100*eq).toFixed(1)+'%'));
  }
});

test('PKO replays use the featured hand on the actual decision facing the player',()=>{
  for(const l of lessons){
    const key=l.nodeIds?.[0];
    assert.ok(nodes[key]?.hands[l.focus]?.reach>0,l.id);
    assert.equal(handClass(l.holding),l.focus,l.id);
    assert.ok(nodes[key].bounties.some(p=>p>0),l.id);
  }
  const opener=id=>nodes[lessons.find(l=>l.id===id).nodeIds[0]];
  const small=opener('core-pko-bubble');
  assert.equal(small.actor,'UTG');
  assert.equal(small.line[0].split('-').at(-2),'R10');
  const bb=opener('bubble-hunt-ten-nine');
  assert.equal(bb.actor,'BB');
  assert.equal(bb.line[0].split('-').at(-1),'R2.25');
});

test('KJo opens more from CO, but counting the intervening BTN reverses who calls SB more often',()=>{
  const l=lessons.find(l=>l.id==='core-pko-bubble');
  const section=l.sections.find(s=>s.chart?.unit===' 組');
  assert.deepEqual(section.chart.rows.map(([,count])=>count),[0,11.32,8.3]);
  const {holding}=l;
  assert.equal(handClass(holding),'KJo');
  const chance=(...line)=>jointActions(holding,line).mass/[1,1225,1225*1128,1225*1128*1035][line.length];
  const prefix='cold-11969-CO-';
  const fold=[prefix+'BTN','F'],shove=[prefix+'SB','R10'];
  // The BB has only two options. Subtracting the rarer one enumerates
  // far fewer hands than materialising every BTN fold / SB shove / BB fold.
  assert.deepEqual(nodes[prefix+'BB'].actions.map(a=>a.code),['F','R15']);
  const bbFolds=chance(fold,shove)-chance(fold,shove,[prefix+'BB','R15']);
  const fromButton=chance(['cold-11969-BTN-SB','R10'],['cold-11969-BTN-BB','F']);
  const [co,btn]=['CO','BTN'].map(seat=>{
    const open=nodes['k11969-'+seat],reply=nodes['cold-11969-'+seat+'-back'];
    assert.equal(reply.hands.KJo.freq[reply.actions.findIndex(a=>a.code==='C')],1);
    return open.hands.KJo.freq[open.actions.findIndex(a=>a.code==='R2')];
  });
  const expected=[[co,btn],[co*chance(fold),btn],[co*bbFolds,btn*fromButton]];
  const original=articleById.get(l.id).lesson.sections.flatMap(s=>s.paragraphs).join('');
  for(const p of [co*chance(shove,[prefix+'BB','F']),co*bbFolds,btn*fromButton]){
    assert.ok(section.paragraphs.join('').includes((100*p).toFixed(2)+'%'));
    assert.ok(original.includes((100*p).toFixed(2)+'%'),l.id+' 原始牌例漏算 BTN');
  }
  assert.ok(co*chance(shove,[prefix+'BB','F'])>btn*fromButton);
  assert.ok(co*bbFolds<btn*fromButton);
  assert.deepEqual(section.comparison?.rows.map(([,rates])=>rates),
    expected.map(row=>row.map(p=>+p.toFixed(6))));
});

test('Multiway illustrations keep the cards and actor shown in the opening replay',()=>{
  const examples=lessons.flatMap(l=>l.sections.filter(s=>s.potStudy).map(s=>[l,s.potStudy]));
  assert.deepEqual(examples.map(([,p])=>p.calls.length),[2,4]);
  for(const [l,p] of examples){
    assert.equal(p.id,l.nodeIds[0],l.id);
    assert.equal(p.holdings[nodes[p.id].actor],l.holding,l.id);
  }
});

test('a call for the last chip is never a raise when comparing PKO jams',()=>{
  const id='k11969-BB-CO-jam';
  const call=nodes[id].actions.find(a=>a.code==='C');
  assert.equal(call.jam,true);
  const figure=action=>rates('BB',[id],['CO'],[['BB',action]],'').rows;
  assert.equal(figure('C')[0][1][0],call.freq);
  assert.throws(()=>figure('jam'),/missing action/i);
});

test('BTN with 99 facing one jam folds to the blinds far more in the regular event than in PKO',()=>{
  const late=lessons.find(l=>l.id==='pko-cold-nines');
  const calls=late.sections.slice(0,2).map(({range})=>{
    assert.ok(range?.ids?.length===3);
    return range.ids.map(id=>{
      const n=nodes[id];
      assert.equal(n.actor,'BTN');
      return Math.round(100*n.hands['99'].freq[n.actions.findIndex(a=>a.code==='C')]);
    });
  });
  assert.deepEqual(calls,[[100,6,0],[100,100,100]]);
});

test('After limping at 16 players, 96s calls the small raise while 96o folds to both sizes',()=>{
  const l=lessons.find(l=>l.id==='prize-comparisons-sevens');
  const row=hand=>l.sections.flatMap(s=>s.comparison?.rows??[])
    .find(([label,,tint])=>label===hand&&tint==='call')?.[1];
  assert.deepEqual(row('96s'),[1,0]);
  assert.deepEqual(row('96o'),[0,0]);
});

test('BB 98o reaches the 3bb branch, continues against 6bb and cannot call 17bb',()=>{
  const guide=lessons.find(l=>l.id==='covered-final-limp-kickers');
  const range=guide.sections.find(s=>s.range?.hand==='98o')?.range;
  assert.ok(range?.ids?.length===2);
  const calls=range.ids.map(k=>{
    const n=nodes[k], row=n.hands[range.hand];
    assert.equal(n.actor,'BB');
    assert.ok(row.reach>0);
    return Math.round(row.freq[n.actions.findIndex(a=>a.code==='C')]*100);
  });
  assert.deepEqual(calls,[100,0]);
});
