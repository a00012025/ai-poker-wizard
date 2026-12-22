import assert from 'node:assert/strict';
import test from 'node:test';
import {core,neighbors} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {suitDecisions} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';
import thin from './study/thin-replies.json' with {type:'json'};

const find=slug=>core.find(l=>l.id==='core-turn-barrel-'+slug);
test('only legal rivers are dealt to both seats and their counterfeited two pairs are described in the copied lesson',()=>{
  const next=find('nines');
  assert.ok(next);
  assert.equal(neighbors(find('position')).next.id,next.id);
  const html=readingPage(next);
  assert.equal(html.match(/data-river-card=/g)?.length,44);
  assert.doesNotMatch(html,/data-river-card="(?:Ad|6s|2h|9c|Qh|Qd|Ac|7d)"/);
  const md=articleText(neighbors(next));
  for(const line of [
    'Q❤️Q🔷 | A☘️7🔷 | 2 | 0 | 42 | 4.55%',
    'K❤️9❤️ | A☘️7🔷 | 5 | 0 | 39 | 11.36%',
    'Q❤️Q🔷 | 9🔷6☘️ | 8 | 0 | 36 | 18.18%',
    'K❤️9❤️ | 9🔷6☘️ | 6 | 0 | 38 | 13.64%'
  ])assert.ok(md.includes(line),line);
  assert.ok(md.includes('A♠️')&&md.includes('兩對'));
  // A tiny amount of LJ QQ survived both bets, below the per-suit cutoff.
  assert.ok(md.includes('0.0062'));
});

for(const [slug,rows] of [
  ['check-spade',[
    '8❤️8🔷 | A♠️5❤️ | 32 | 0 | 12 | 72.73%',
    '8♠️8🔷 | A♠️5❤️ | 33 | 0 | 11 | 75.00%',
    '8❤️8🔷 | K🔷T☘️ | 2 | 0 | 42 | 4.55%',
    '8♠️8🔷 | K🔷T☘️ | 11 | 0 | 33 | 25.00%'
  ]],
  ['raise-seats',[
    '9❤️8❤️ | A❤️Q♠️ | 38 | 0 | 6 | 86.36%',
    '9❤️6❤️ | A❤️Q♠️ | 38 | 0 | 6 | 86.36%',
    '9❤️8❤️ | J♠️T♠️ | 31 | 0 | 13 | 70.45%',
    '9❤️6❤️ | J♠️T♠️ | 30 | 0 | 14 | 68.18%'
  ]]
]){
  test(slug+' contrasts the rivers changed by a single blocker in both matchups',()=>{
    const l=core.find(l=>l.id==='core-turn-'+slug);
    assert.equal(readingPage(l).match(/data-river-card=/g)?.length,44);
    const md=articleText(neighbors(l));
    for(const row of rows)assert.ok(md.includes(row),row);
  });
}

test('a board straight can split the pot, while a fourth club makes a flush for just one player',()=>{
  const shared=find('three');
  const md=articleText(neighbors(shared));
  assert.ok(md.includes('8☘️'));
  assert.ok(md.includes('同花')&&md.includes('平分'));
  assert.equal(readingPage(shared).match(/data-river-card=/g)?.length,44);
});

test('The K9 lesson follows the changing BB range from the initial raise through the two distinct shove prices',()=>{
  const values=l=>find(l).sections.filter(s=>s.chart).map(s=>s.chart.rows.map(row=>row[1]));
  const nines=values('nines');
  assert.deepEqual(nines[0],[28.5,31.8,29.5]);
  assert.deepEqual(nines[1],[97.1,0,0,25.1]);
  assert.deepEqual(nines[2],[69.6,16.7,0,48.6]);
  assert.deepEqual(nines.at(-1),[-.957,.709,-.664]);
  const shove=values('shove');
  assert.deepEqual(shove[0],[20.8,17.8]);
  assert.deepEqual(shove[1],[100,0,0]);
  assert.deepEqual(shove[2],[89.8,16.5,91.8,15.9]);
  assert.deepEqual(shove[3],[16.49,15.95,10.01,10.24]);
  assert.deepEqual(shove[4],[7.008,-6.302,6.001,-6.814]);
  assert.deepEqual(shove[5],[19.1,20.8,19.8,17.8]);
  assert.deepEqual(shove[6],[.709,.707,-.664,-.814]);
});

test('removing all 87 from K9 callers is valid even for very rare suits in both seats',()=>{
  const ids=find('shove').nodeIds.filter(id=>id.endsWith('-vs-RAI'));
  const shares=ids.map(id=>{
    const draws=['87s','87o'].flatMap(key=>suitDecisions(id,key));
    for(const [combo,reach,...freq] of thin[id].rows)
      if(combo[0]+combo[2]==='87')draws.push({combo,reach,freq});
    for(const row of draws)assert.deepEqual(row.freq,[0,1],row.combo);
    const mass=draws.reduce((total,r)=>total+r.reach,0);
    return +(100*mass/replyEquity(id,'Kh9h').call.mass).toFixed(2);
  });
  assert.deepEqual(shares,[9.02,7.97]);
});

test('an eight beats KJ but can no longer save K8 from two pair, while JT still has eight clean outs',()=>{
  const l=core.find(l=>l.id==='core-turn-raise-trap');
  assert.equal(readingPage(l).match(/data-river-card=/g)?.length,44);
  const md=articleText(neighbors(l));
  for(const line of [
    'K❤️J🔷 | K🔷8❤️ | 41 | 0 | 3 | 93.18%',
    'K❤️9🔷 | K🔷8❤️ | 44 | 0 | 0 | 100.00%',
    'K❤️J🔷 | J♠️T❤️ | 36 | 0 | 8 | 81.82%',
    'K❤️9🔷 | J♠️T❤️ | 36 | 0 | 8 | 81.82%'
  ])assert.ok(md.includes(line),line);
});

for(const [lesson,reply,values] of [
  ['core-turn-xx','xx-2h-vs-R3p15',[.954,.008,1.77,.989]],
  ['core-turn-bc','c30-BTN-7d6c5c9c-X-vs-R3p15',[2.269,-.114,5.082,4.996]],
  ['core-turn-xrc','xr-2h-vs-RAI',[-7.086,1.171,13.261]]
]){
  test(lesson+' follows the actual responding range, with future bets only when money remains behind',()=>{
    const page=core.find(l=>l.id===lesson);
    assert.ok(page.nodeIds.includes(reply));
    const figure=page.sections.filter(s=>s.chart).at(-1).chart;
    assert.equal(figure.unit,'bb');
    assert.deepEqual(figure.rows.map(r=>r[1]),values);
  });
}

test('the seven of clubs fills up 76, but the same card cannot save A7 from the T8 flush',()=>{
  const page=core.find(l=>l.id==='core-turn-xrc');
  assert.equal(readingPage(page).match(/data-river-card=/g)?.length,44);
  const md=articleText(neighbors(page));
  for(const value of [
    'T☘️8☘️ | 7❤️6❤️ | 14 | 0 | 30 | 31.82%',
    'T☘️8☘️ | A♠️7❤️ | 21 | 0 | 23 | 47.73%',
    'T♠️8♠️ | A♠️7❤️ | 14 | 0 | 30 | 31.82%',
    'T♠️8♠️ | 7❤️6❤️ | 8 | 0 | 36 | 18.18%'
  ])assert.ok(md.includes(value),value);
});
