import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {boardText,replay} from './study/notation.js';
import {readingPage,readerData} from './study/reader.js';
import {sceneAt} from './study/table.js';
import {lookup} from './study/matchups.js';
import matches from './study/matchups.json' with {type:'json'};
import priced from './study/priced-replies.json' with {type:'json'};
import {exampleRows} from './study/opening.js';
import {handClass} from './study/hand-classes.js';
import {range} from './study/content/flop/short-report-study.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

test('an explicit holding belongs to the first illustration and never to the other seats',()=>{
  const entry=articleById.get('ring-four-both-check');
  const {lesson,rows,lead}=readerData(entry.lesson);
  const [hero,...alternatives]=exampleRows(rows,null,lead,lesson.holding);
  assert.equal(hero.hero,'BB');
  assert.equal(hero.holding,'TsTd');
  assert.ok(alternatives.every(row=>!row.holding));
  const view=readingPage(entry.lesson);
  assert.match(view,/class="hero-holding"[^>]*>[\s\S]{0,100}T♠️T🔷/);
  assert.match(articleText(entry),/BB 視角[^\n]*T♠️T🔷[^\n]*輪到 SB/);
});

test('the first flop illustration finishes the call without making up an OOP check',()=>{
  const entry=articleById.get('ring-three-gaps'),l=entry.lesson;
  const {lead,lesson,rows}=readerData(l);
  assert.equal(lead?.board,'Th8d7c');
  assert.equal(lead.hero,'BB');
  assert.equal(lead.actor,'SB');
  assert.deepEqual(lead.line,['F-F-F-F-F-F-R3.5-R9-C','','']);
  assert.equal(rows.length,lesson.nodeIds.length);
  assert.equal(rows[0].actor,'BB');
  assert.equal(rows[0].board,'');
  const table=readingPage(l).split('class="example-table"')[1].split('class="lead-in"')[0];
  assert.match(table,/data-hero="BB"/);
  assert.match(table,/p5 [^"]*"[^>]*>\s*<b>BB<\/b>/);
  assert.match(table,/acting"[^>]*>\s*<b>SB<\/b>/);
  assert.match(articleText(entry),/BB 視角[^\n]+輪到 SB/);
});

test('the first hand is legal and reaches the position named in the introduction',()=>{
  for(const [id,{lesson:l}] of articleById){
    const hand=l.holding;
    if(!hand)continue;
    assert.match(hand,/^(?:[2-9TJQKA][sdhc]){2}$/,id);
    assert.ok(l.intro.includes(boardText(hand)),id);
    const {lesson,lead,rows}=readerData(l);
    const [scene]=exampleRows(rows,null,lead,lesson.holding);
    const first=lesson.nodeIds[0];
    assert.equal(scene.holding,hand,id);
    assert.equal(new Set((hand+scene.board).match(/../g)).size,2+scene.board.length/2,id);
    if(lead){
      const otherOrder=hand.slice(2)+hand.slice(0,2);
      const combos=range(l.matchup,lead.hero,lead.board);
      assert.ok(combos.some(r=>r.combo===hand||r.combo===otherOrder),id);
    }else if(scene.board){
      assert.ok(suitDecision(first,hand)?.reach>0,id);
    }else{
      assert.ok(nodes[first].hands[handClass(hand)]?.reach>0,id);
    }
  }
});

test('the opening scene uses the actual decision street and matches the two-player report when present',()=>{
  for(const [id,{lesson:l}] of articleById){
    if(!id.startsWith('ring-')&&!l.flopLead)continue;
    const {lead,lesson,rows}=readerData(l);
    if(!l.matchup){
      // KTT and QTT are showdown experiments. The solver decision shown
      // first is the BB response to a 4bet, before the board is dealt.
      assert.equal(id,'ring-four-trapped-ten');
      assert.equal(lead,undefined);
      assert.equal(lesson.nodeIds[0],'br-c40-BB-HJ-R9.3-R17');
      const [scene]=exampleRows(rows,null,lead,lesson.holding);
      assert.equal(scene.hero??scene.actor,'BB');
      assert.equal(scene.holding,'KsTc');
      assert.equal(scene.board,'');
      assert.equal(replay(rows[0]).next,'BB');
      continue;
    }
    const {depth,pot,opener,defender}=l.matchup;
    const report=lookup(matches,depth,pot,opener,defender);
    if(l.dealStudy){
      const exact=rows[0];
      assert.equal(lead,undefined,id);
      assert.equal(lesson.nodeIds[0],l.dealStudy.id,id);
      assert.equal(l.holding,l.dealStudy.combo,id);
      assert.equal(exact.gametype,report.gametype,id);
      assert.equal(exact.depth,depth,id);
      assert.equal(exact.line[0],report.line,id);
      assert.equal(exact.line[2],'',id);
      assert.equal(replay(exact).next,exact.actor,id);
      const final=priced[l.dealStudy.id];
      const reply=final&&(priced[final.parent]??final);
      if(reply){
        // The report starts before the OOP bet. Verify that first price
        // even for lessons whose opening scene goes on to a shove.
        const start=nodes[reply.parent],bet=reply.line[1];
        assert.deepEqual(start.line,[report.line,'',''],id);
        assert.equal(start.actor,report.oop.actor,id);
        assert.equal(start.pot,report.potBb,id);
        assert.equal(start.board,exact.board,id);
        assert.equal(reply.board,exact.board,id);
        assert.equal(reply.actor,report.ip.actor,id);
        assert.equal(exact.actor,final.actor,id);
        assert.deepEqual(exact.line,final.line,id);
        assert.ok(start.actions.some(a=>a.code===bet&&a.freq>0),id);
        const before=sceneAt(start).seats.find(s=>s.name===start.actor);
        const amount=reply.pot-report.potBb;
        assert.ok(amount>0&&amount<=before.behind,id);
        assert.equal(bet,amount===before.behind?'RAI':'R'+Number(amount.toFixed(8)),id);
        const scene=sceneAt(reply),paid=scene.seats.find(s=>s.name===start.actor);
        assert.equal(scene.pot,reply.pot,id);
        assert.equal(paid.action.code,bet,id);
        assert.equal(paid.paid,Number(amount.toFixed(8)),id);
        assert.equal(paid.behind,Number((before.behind-amount).toFixed(8)),id);
        const raiser=scene.seats.find(s=>s.name===reply.actor);
        assert.equal(raiser.paid,0,id);
        if(final!==reply){
          assert.equal(final.board,reply.board,id);
          assert.equal(final.actor,start.actor,id);
          assert.equal(final.line[1],bet+'-RAI',id);
          assert.ok(reply.actions.some(a=>a.code==='RAI'&&a.freq>0),id);
          const facing=sceneAt(exact);
          const shove=facing.seats.find(s=>s.name===raiser.name);
          const caller=facing.seats.find(s=>s.name===start.actor);
          assert.equal(shove.action.code,'RAI',id);
          assert.equal(shove.paid,raiser.behind,id);
          assert.equal(shove.behind,0,id);
          assert.equal(caller.paid,paid.paid,id);
          assert.equal(caller.behind,shove.paid-paid.paid,id);
          assert.equal(facing.pot,reply.pot+raiser.behind,id);
        }
        assert.equal(sceneAt(exact).pot,final.pot,id);
      }else{
        assert.equal(exact.line[1],exact.actor===report.oop.actor?'':'X',id);
        assert.equal(sceneAt(exact).pot,report.potBb,id);
      }
      assert.ok(l.intro.includes(boardText(exact.board)),id);
      continue;
    }
    assert.ok(lead,id);
    assert.equal(lead.gametype,report.gametype,id);
    assert.equal(lead.depth,depth,id);
    const oop=replay({...lead,line:[lead.line[0]]}).next;
    assert.equal(oop,report.oop.actor,id);
    const checked=lead.actor!==oop;
    assert.deepEqual(lead.line,[report.line,checked?'X':'',''],id);
    assert.equal(lead.actor,checked?report.ip.actor:oop,id);
    assert.equal(replay(lead).next,lead.actor,id);
    if(checked)assert.equal(sceneAt(lead).seats.find(s=>s.name===oop).action.code,'X',id);
    assert.ok([opener,defender].includes(lead.hero),id);
    assert.match(lead.board,/^(?:[2-9TJQKA][sdhc]){3}$/,id);
    assert.equal(new Set(lead.board.match(/../g)).size,3,id);
    const example=[l.intro,l.question,l.feedback,...l.sections[0].paragraphs].join(' ').replace(/\s/g,'');
    assert.ok(example.includes(boardText(lead.board)),id+' deals a different example');
    const scene=sceneAt(lead);
    assert.equal(scene.pot,report.potBb,id);
    const left=scene.seats.filter(s=>!s.out);
    assert.deepEqual(left.map(s=>s.name),[opener,defender],id);
    assert.equal(left[0].behind,left[1].behind,id);
    assert.ok(left[0].behind>0,id);
    assert.equal(lead.hands,undefined,id);
    assert.equal(lead.actions,undefined,id);
  }
});
