import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {figure} from './study/figures.js';
import {readerData} from './study/reader.js';
import {approachState} from './study/approach-model.js';
import {bubbleStrategy} from './study/content/icm/bubble-strategy.js';

test('four preflop lines hold every seat and betting history fixed, including the ChipEV reference',()=>{
  for(const lesson of bubbleStrategy){
    const rows=lesson.nodeIds.slice(0,5).map(id=>nodes[id]);
    assert.deepEqual(rows.map(n=>n.mode),['ChipEV','ICM','ICM','ICM','ICM']);
    assert.deepEqual(rows.slice(1).map(n=>n.stage),['PCT25','BUBBLE180PT','BUBBLE160PT','BUBBLE152PT']);
    for(const n of rows){
      assert.deepEqual(n.stacks,rows[0].stacks);
      assert.deepEqual(n.line,rows[0].line);
      assert.equal(n.actor,rows[0].actor);
    }
  }
});
test('charts preserve small blind limp, CO minraise, BTN open jam and BB reshove denominators',()=>{
  const endpoints=[[52.8,56.4,83.4],[35.2,31.4,19.9],[24.7,23.5,36.1],[8.2,8.2,8.3]];
  for(const [i,l] of bubbleStrategy.entries()){
    const rows=l.sections[i===2?1:0].chart.rows;
    assert.deepEqual([rows[0][1],rows[1][1],rows[4][1]],endpoints[i]);
  }
});
test('the putative mix shifts compare actions within the same EV units',()=>{
  const [sb,co,btn,bb]=bubbleStrategy.map(l=>nodes[l.nodeIds[4]].hands);
  assert.ok(Math.abs(sb.K5o.ev[1]-sb.K5o.ev[2])<.0002);
  assert.ok(co['44'].ev[1]<0&&co['55'].ev[1]>0);
  assert.ok(btn['76s'].ev[2]>btn['76s'].ev[1]&&btn.A9o.ev[1]>btn.A9o.ev[2]);
  assert.ok(bb['44'].ev[1]>bb['44'].ev[3]&&bb.TT.ev[1]<bb.TT.ev[3]);
});

test('14.9bb open is not included in the effective jam percentage',()=>{
  const l=bubbleStrategy[2];
  const n=nodes[l.nodeIds[2]];
  assert.equal(n.actions.find(a=>a.code==='R14.9').jam,false);
  assert.equal(l.sections[1].chart.rows[2][1],13.5);
});

test('compare the two BTN actions at one node before tracking the BB response by stage',()=>{
  const sections=bubbleStrategy[2].sections;
  assert.deepEqual(sections[0].chart.rows.map(([,v])=>v),[.25139,.24742,.0438,.06663]);
  assert.deepEqual(sections[2].chart.rows.map(([,v])=>v),[25.1,16.6,12.7,10.3,11]);
  assert.equal(sections[3].chart.rows.at(-1)[1],67.3);
});

test('bubble BB flats against six unopened 2bb raises separate short stack exceptions from the deeper tables',()=>{
  const stages=['PCT25','BUBBLE180PT','BUBBLE160PT','BUBBLE152PT'];
  const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
  const chart=bubbleStrategy.find(l=>l.id==='bubble-defend').sections[1].chart;
  const expected=[];
  for(const depth of [30,34,15]){
    for(const [i,opener] of seats.entries()){
      const line=Array.from({length:7},(_,j)=>i===j?'R2':'F').join('-');
      const rows=stages.map(stage=>{
        const matches=Object.values(nodes).filter(n=>n.mode==='ICM'&&n.stage===stage&&n.stacks[7]===depth&&
          !n.board&&n.actor==='BB'&&n.line[0]===line&&n.pot===4.5);
        assert.equal(matches.length,1);
        return matches[0];
      });
      const freq=code=>rows.map(n=>n.actions.find(a=>a.code===code).freq);
      const calls=freq('C'),folds=freq('F');
      const trends=v=>v.slice(1).map((x,j)=>Math.sign(x-v[j]));
      const direction=depth!==15||opener==='BTN'?[1,1]:opener==='CO'?[-1,1]:[-1,-1];
      const initialCall=depth===15?-1:depth===34?[-1,1,1,1,-1,1][i]:1;
      // A smaller 3bet range can leave more calls and more folds at the same time.
      const initialFold=depth===34&&opener==='UTG+1'?1:-initialCall;
      assert.deepEqual(trends(calls),[initialCall,...direction]);
      assert.deepEqual(trends(folds),[initialFold,...direction.map(x=>-x)]);
      for(const [j,n] of rows.entries()){
        assert.deepEqual(n.stacks,rows[0].stacks);
        if(opener==='UTG'||(depth===15&&opener==='BTN')){
          expected.push([depth+' '+opener+' · '+[250,180,160,152][j],+(100*calls[j]).toFixed(1)]);
        }
      }
    }
  }
  assert.deepEqual(chart.rows,expected);
});

test('the four-phase heat map actually renders its 25%-left column in each stack matchup',()=>{
  const lesson=bubbleStrategy.find(l=>l.id==='bubble-defend');
  const chart=lesson.sections[1].chart;
  const html=figure(lesson,{...chart,insight:''});
  assert.deepEqual([...html.matchAll(/<th scope="col">(\d+) 人/g)].map(m=>Number(m[1])),[250,180,160,152]);
  assert.deepEqual([...html.matchAll(/<td data-value="([.\d]+)"/g)].map(m=>Number(m[1])),chart.rows.map(([,v])=>v));
});

test('research links keep the same hand, actor and stack when comparing 15.2% to 25% left',()=>{
  for(const l of bubbleStrategy){
    const s=approachState(l.approachStudy?.split('/'));
    assert.equal(s?.hand,l.focus,l.id);
    assert.equal(s.current.id,l.nodeIds[4]);
    assert.equal(s.reference.id,l.nodeIds[1]);
    assert.equal(readerData(l).lesson.nodeIds[0],s.current.id,l.id);
  }
});

const rates=(id,i)=>bubbleStrategy.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);
test('conditional K5o raises decrease but limp-reraises per 100 K5o deals increase',()=>{
  // The 3bb branch must remove one K and one 5, and exclude the tiny 30bb rejam.
  assert.deepEqual(rates('bubble-complete',4),[95.1,37.6]);
  assert.deepEqual(rates('bubble-complete',5),[10.46,9.95,35.55,13.37]);
});
test('CO comparison keeps the same 7bb price for both hands and separates all-in EV from equity',()=>{
  assert.deepEqual(rates('bubble-cutoff',3),[99.91,7.22,0.02,7.07]);
  assert.deepEqual(rates('bubble-cutoff',4),[50.83,54.38]);
});
test('KQo equity against the exact BTN 15bb shove includes blockers and can isolate weak kings',()=>{
  assert.deepEqual(rates('bubble-steal',4),[51.4,53.62,56.47,60.11]);
  assert.deepEqual(rates('bubble-steal',5),[56.47,56.3,60.11,59.23]);
});
test('the small first change in BB flat frequency conceals opposite changes for JJ and A6o',()=>{
  assert.deepEqual(rates('bubble-defend',3),[.11,95.17,49.14,6.98]);
});

test('the 3bb reference in the comparison tool and the 3.5bb reference in the article give opposite K5o limp adjustments',()=>{
  const l=bubbleStrategy[0],s=approachState(l.approachStudy.split('/'));
  const chip=s.points.find(p=>p.step==='chip').id;
  assert.equal(chip,'f7979-SB');
  const ids=[chip,s.reference.id,l.nodeIds[0],s.current.id];
  assert.ok(ids.every(id=>l.nodeIds.includes(id)));
  assert.deepEqual(ids.map(id=>nodes[id].actions[2].code),['R3','R3','R3.5','R3.5']);
  assert.deepEqual(rates(l.id,6),[57.81,25.51,25.93,97.47]);
  assert.deepEqual(ids.map(id=>+(100*nodes[id].hands.K5o.freq[1]).toFixed(2)),rates(l.id,6));
});

test('BB aces leave UTG more 4bets than calls against a shove at 152, with the reverse ordering at 250',()=>{
  const l=bubbleStrategy.at(-1);
  const prices=[9572,11601].flatMap(t=>['R5','R15'].map(size=>'fu-'+t+'-UTG-BB-'+size));
  assert.ok(prices.every(id=>l.nodeIds.includes(id)));
  // Given two aces, AA has one of six combos left, and every other Ax class loses half.
  const ratesWithAA=(id,action)=>{
    const n=nodes[id],i=n.actions.findIndex(a=>a.code===action);
    let mass=0,act=0;
    for(const [h,{reach,freq}] of Object.entries(n.hands)){
      const remain=reach*(h==='AA'?1/6:h[0]==='A'?.5:1);
      mass+=remain;
      act+=remain*freq[i]/freq.reduce((a,b)=>a+b);
    }
    return +(100*act/mass).toFixed(2);
  };
  assert.deepEqual(rates(l.id,4),[33.41,42.02,28.94,25.1]);
  assert.deepEqual(rates(l.id,4),prices.map((id,i)=>ratesWithAA(id,i%2?'C':'R15')));
  assert.equal(ratesWithAA(prices[2],'C'),22.93);
  for(const hand of ['T9s','A5s']){
    assert.ok(nodes[prices[2]].hands[hand].freq[2]>.99);
    assert.equal(nodes[prices[3]].hands[hand].freq[0],1);
  }
  assert.deepEqual(rates(l.id,5),[71.5,72.48,50.08,35.71]);
  const {TT,44:low}=nodes['t11601-BB-UTG'].hands;
  assert.ok(TT.ev[3]>TT.ev[2]&&low.ev[3]<low.ev[1]);
});
