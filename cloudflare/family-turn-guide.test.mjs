import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {familyLessons} from './study/content/flop/family-lessons.js';
import {familyTurnGuide,familyTurnGuideText} from './study/family-turn-guide.js';
import {boardText} from './study/notation.js';
import {turnCompare,turnRoots} from './study/turn-compare.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const base='https://ai-poker-wizard.app/study';
// A turn can appear after either player bet 1.9bb. Pick the actual bettor
// first, then use the physical hand to guard the seat and the observed action.
const cases={
  trips:[
    ['Ks','kings-nuts','BTN','Ac8d','R5.2',99.2],
    ['Ah','kings-pairs','BTN','6d6c','X',0.3]],
  pairHigh:[
    ['6d','paired-six','BB','7c6c','R1.6',91.5],
    ['Ah','paired-kicker','BTN','Ac6s','X',67.1]],
  pairLow:[
    ['Jc','paired-jack','BB','Tc9d','R4',92.8],
    ['Ah','paired-heart','BTN','KhQd','X',99.4]],
  mono:[
    ['As','suits-queen','BTN','QsJs','R1.6',94.2],
    ['7c','suits-four','BB','Jc4s','R1.6',96.8]],
  run:[
    ['7s','seven-trips','BB','Ac7h','X',99.4],
    ['Ac','seven-flush','BB','3c2c','X',97.5]],
  gap1:[
    ['8c','links-pair','BTN','Td7d','X',100],
    ['Ac','links-draw','BB','KcQc','X',100]],
  gap2:[
    ['8d','links-ten','BTN','Th8h','X',56.2],
    ['Ac','links-low','BTN','6s5s','R6.65',90.6]],
  broad:[
    ['2h','suits-heart','BTN','Ah6d','X',0.2],
    ['As','suits-five','BTN','9d5d','R6.65',86.1]],
  aceDry:[
    ['6c','wheel-lead','BB','6h5d','R6',97.5],
    ['4h','wheel-straight','BTN','7h5h','X',99.2]],
  aceWet:[
    ['2h','ace-flush','BTN','6h5h','X',95.5],
    ['6c','ace-trips','BTN','6h5h','R3.95',98.2]],
  king:[
    ['7c','kings-kicker','BTN','Kd2d','X',99.2],
    ['Ac','kings-deuce','BB','Ad2d','X',100]],
  jack:[
    ['2c','draws-jacks','BTN','JsJc','X',98.4],
    ['Kh','draws-diamond','BTN','Qd2d','X',0.3]],
  small:[
    ['Ts','draws-straight','BTN','Jd8c','X',0],
    ['2h','draws-ten','BTN','Tc5c','X',0.2]]
};
const visible=markup=>markup.replace(/<[^>]*>/g,'').trim();

test('each family keeps its own flop and a real priced line from each hand to its article',()=>{
  const roots=turnRoots().map(id=>turnCompare(id).current).filter(r=>r.spot.id==='c30-BTN');
  assert.equal(familyLessons.length,13);
  for(const l of familyLessons){
    const html=familyTurnGuide(l),md=familyTurnGuideText(l,base);
    const flop=nodes[l.spectrum].board;
    const anchors=[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
    const links=[...md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];
    const rows=cases[l.family];
    assert.equal(anchors.length,rows.length,l.id);
    assert.equal(links.length,rows.length,l.id);
    assert.ok(visible(html).includes(boardText(flop))&&md.includes(boardText(flop)),l.id);
    for(const [i,[turn,chapter,seat,hand,code,rate]] of rows.entries()){
      const [,href,content]=anchors[i],path='/study/lesson/'+exampleId('branch-turn-'+chapter);
      assert.equal(href,path);
      assert.equal(links[i][2],base+'/lesson/'+exampleId('branch-turn-'+chapter)+'.md');
      assert.ok(visible(content).includes(boardText(turn)),href);
      assert.ok(links[i][1].includes(boardText(turn)),href);
      assert.ok(visible(content).includes(links[i][1].split('　').at(-1)),href);
      assert.ok(visible(content).includes(seat)&&visible(content).includes(boardText(hand)),href);
      const row=roots.find(r=>r.flop===flop&&r.turn===turn&&r.steps.some(s=>
        s.bb>0&&s.code.startsWith('R')&&html.includes(s.actor+' 打 '+s.bb+'bb')&&md.includes(s.actor+' 打 '+s.bb+'bb')));
      assert.ok(row,href);
      const id=seat==='BB'?row.rootId:row.afterId;
      const value=suitDecision(id,hand);
      assert.ok(value?.reach>0,href);
      const j=nodes[id].actions.findIndex(a=>a.code===code);
      assert.equal(+(value.freq[j]*100).toFixed(1),rate,href);
    }
  }
});

test('ordinary lessons and report filters receive no extra navigation or Markdown',()=>{
  for(const l of [{id:'core-ip-blinds'},{id:'other',flopStudy:{family:'mono'}},{id:'report',family:'king'}]){
    assert.equal(familyTurnGuide(l),'');
    assert.equal(familyTurnGuideText(l,base),'');
  }
});
