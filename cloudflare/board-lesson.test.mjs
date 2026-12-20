import test from 'node:test';
import assert from 'node:assert/strict';
import {flopCourse} from './study/content/core/core-flop.js';
import {boardText} from './study/notation.js';
import nodes from './study/nodes.json' with {type:'json'};
import equity from './study/equity.json' with {type:'json'};

const lesson=flopCourse.find(l=>l.id==='core-ip-blinds');
const keys=['c30-BTN-Ad6s2h','c30-BTN-7d6c5c'];

test('the two initial ranges are introduced before the first c-bet comparison',()=>{
  const i=lesson.sections.findIndex(s=>s.boardLesson);
  assert.ok(i>=0,'missing inline equity comparison');
  assert.ok(lesson.sections[i].paragraphs.join(' ').includes('權益'));
  const next=lesson.sections[i+1];
  assert.deepEqual(next.chart.rows,[['A🔷6♠️2❤️',100],['7🔷6☘️5☘️',48.5]]);
  const discussion=next.paragraphs.join(' ');
  for(const key of keys){
    assert.deepEqual(equity[key].line,[nodes[keys[0]].line[0],'','']);
    assert.equal(equity[key].mode,'ChipEV');
    assert.equal(equity[key].depth,30);
    const after=nodes[key+'-X'];
    assert.equal(after.line[1],'X');
    assert.ok(discussion.includes((after.equity.BTN*100).toFixed(1)+'%'),key);
  }
});

test('the chart follows one exact BTN combo before BB acts, with the checked equity kept outside',async()=>{
  const {boardLesson}=await import('./study/board-lesson.js');
  const html=boardLesson();
  assert.ok(html.includes('BB 還沒行動'));
  for(const key of keys){
    const player=equity[key].players.BTN;
    const hand=player.rows.find(([name])=>name==='AhKd');
    assert.ok(html.includes(player.equity+'%'));
    assert.ok(html.includes(hand[1]+'%'));
  }
  assert.ok(!html.includes('52.5%'));
});

test('Markdown preserves the two weighted distributions and all eight hand comparisons',async()=>{
  const {boardLessonText}=await import('./study/board-lesson.js');
  const md=boardLessonText();
  const table=md.split('\n').filter(row=>row.startsWith('|')).map(s=>s.split('|').slice(1,-1).map(c=>c.trim()));
  const ranges=['BTN','BB'].flatMap(seat=>keys.map(k=>equity[k].players[seat]));
  for(const [i,p] of ranges.entries()){
    const total=p.rows.reduce((sum,r)=>sum+r[2],0);
    assert.ok(md.includes(p.equity+'%'));
    for(let low=0;low<100;low+=10){
      const hi=low===90?100:low+9;
      const only=p.rows.filter(([,eq])=>low<=eq&&eq<=hi);
      const expected=only.reduce((sum,r)=>sum+r[2],0)/total;
      const row=table.find(r=>r[0]===low+'–'+hi+'%');
      assert.equal(row?.[1+i],(100*expected).toFixed(1)+'%',p.equity+' / '+low);
    }
  }
  const examples=table.filter(([seat])=>seat==='BTN'||seat==='BB');
  assert.equal(examples.length,8);
  assert.equal(new Set(examples.map(r=>r.slice(0,2).join(' '))).size,8);
  for(const [seat,cards,a,b,note] of examples){
    const expected=keys.map(k=>equity[k].players[seat].rows.find(([h])=>boardText(h)===cards)[1]+'%');
    assert.deepEqual([a,b],expected,cards);
    assert.ok(note);
  }
});
