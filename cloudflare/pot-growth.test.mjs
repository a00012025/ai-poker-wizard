import test from 'node:test';
import assert from 'node:assert/strict';
import {library,neighbors} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';

const find=id=>library.find(l=>l.id===id);
const cases=id=>readerData(find(id)).growth?.[0];

test('The actual 3bet size is paid by both players exactly once, including the effective shove',()=>{
  const [game]=cases('core-three-oop');
  assert.deepEqual([game.actor,game.other,game.pot,game.stack],['BB','BTN',17.9,21.8]);
  const {options}=game;
  assert.deepEqual(options.map(o=>o.bet),[0,1.8,4.5,8.95,13.4,21.8]);
  const [check,,quarter,half]=options;
  assert.equal(check.stack,21.8);
  assert.equal(quarter.pot,26.9);
  assert.equal(quarter.stack,17.3);
  assert.equal(half.pot,35.8);
  assert.equal(half.stack,12.85);
  assert.equal(options.at(-1).pot,61.5);
  assert.equal(options.at(-1).stack,0);
  assert.equal(options.at(-1).shove,null);
  assert.equal(options.at(-1).even,null);
});

test('Use a geometric bet on each remaining street and keep the one-street price separate',()=>{
  const header=readingPage(find('core-fourbet')).split('class="growth-spot">')[1].split('</div>')[0];
  assert.match(header,/class="spade">♠️/);
  const [game]=cases('core-fourbet');
  const pick=game.options[game.initial];
  assert.deepEqual([game.pot,game.stack,pick.bet,pick.pot,pick.stack,pick.shove],
    [44.5,59,11.1,66.7,47.9,71.8]);
  const models=library.flatMap(l=>l.sections.some(s=>s.growth)?cases(l.id):[]);
  assert.ok(models.length>=5);
  for(const {pot,stack,options} of models){
    for(const o of options){
      assert.ok(Math.abs(pot+2*stack-o.pot-2*o.stack)<1e-6);
      if(!o.stack)continue;
      const final=o.pot*(1+o.even/50)**2;
      assert.ok(Math.abs(final-(pot+2*stack))<.3);
      assert.equal(o.shove,+(100*o.stack/o.pot).toFixed(1));
    }
  }
});

test('A learner can compare the same button flop at 20, 30 and 50 blinds. AI gets every price without JS',()=>{
  const l=find('post-stacks'),m=cases(l.id);
  assert.deepEqual(m.map(g=>[g.depth,g.stack,g.pot,g.options[g.initial].bet]),
    [[20,18,5.5,3],[30,27.9,5.7,3.15],[50,47.7,6.1,3.35]]);
  const md=articleText(neighbors(l));
  for(const {options} of m){
    for(const v of options.filter(o=>o.stack>0&&o.bet>0)){
      assert.ok(md.includes([v.bet+'bb',v.pot+'bb',v.stack+'bb',v.shove+'%',v.even+'%'].join(' | ')),v.bet);
    }
  }
  assert.ok(readingPage(l).includes('data-pot-growth'));
  assert.equal(readerData(find('core-rfi')).growth,undefined);
});
