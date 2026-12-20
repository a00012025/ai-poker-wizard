import assert from 'node:assert/strict';
import test from 'node:test';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import {showdownRates} from './study/runout.js';
import {lessonEquity} from './study/equity-lines.js';
import {blindTurnLessons} from './study/content/turn/blind-turn-lessons.js';

const king='c30-SB-Ad6s2h-B-C-9c-X',larger='c30-SB-Ad6s2h-vs-R4-C-9c-X';
const straight='c30-SB-7d6c5c-X-vs-R4-C-9c',checked='c30-SB-7d6c5c-X-X-9c';
const jacks='c30-BB3-7d6c5c-B-C-9c',dry='c30-BB3-Ad6s2h-B-C-9c';

function lesson(slug){
  const article=blindTurnLessons.find(l=>l.id==='blind-turn-'+slug);
  assert.ok(article,slug);
  return article;
}
const figures=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,n])=>n));
const raw=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const total=rows=>rows.reduce((s,[,w])=>s+w,0);
const legal=(rows,hand)=>rows.filter(([c])=>hand.match(/../g).every(card=>!c.includes(card)));
const round=(x,n=3)=>+x.toFixed(n);
const clubs=([c])=>c[1]==='c'&&c[3]==='c';

test('each turn opens the precise hand on the acting side and every chart fits a reading step',()=>{
  for(const [slug,id,key,side,combo] of [
    ['king-nine',king,'K9o','0','Ks9h'],['ten-eight',straight,'T8o','1','Td8c'],['jacks',jacks,'JJ','1','JsJc']
  ]){
    const l=lesson(slug);
    assert.equal(l.nodeIds[0],id);
    assert.deepEqual(lessonEquity(l),[id,key,'80','curve',side,combo]);
    for(const ref of l.nodeIds)assert.ok(deals[ref]&&decisions[ref],ref);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([name,num])=>name&&Number.isFinite(num)));
    }
  }
});

test('K9 blocks both a king and a nine before counting the worse pairs, including low-weight combos',()=>{
  const [checks,traps,share,gaps]=figures('king-nine');
  assert.deepEqual(checks,[97.8,5.2,58.1]);
  const ranges=[king,larger].map(id=>legal(raw(id,'SB'),'Ks9h'));
  const ranks=([c])=>c[0]+c[2];
  const count=(rows,pattern)=>total(rows.filter(row=>pattern.test(ranks(row))));
  assert.deepEqual(traps,[/^KK$/,/^(AA|66|22|99)$/].flatMap(pattern=>
    ranges.map(rows=>round(count(rows,pattern)))));
  assert.deepEqual(share,ranges.flatMap(rows=>{
    const winning=count(rows,/^A|^(KK|QQ|JJ|TT|99|96|92|66|62|22)$/);
    const pairs=count(rows,/([A962])|^(KK|QQ|JJ|TT|88|77|55|44|33)$/);
    return [pairs-winning-count(rows,/^K9$/),winning].map(v=>round(100*v/total(rows),2));
  }));
  assert.deepEqual(share,[24.73,18.32,36.08,14.22]);
  assert.deepEqual(gaps,[-.151,-.004,.039,.018]);
});

test('the missing non-flush T8 is below the display cut, and the better club blocker flips with the flop action',()=>{
  const [bet,split,blocked,ev,reply]=figures('ten-eight');
  assert.deepEqual(bet,[.6,99.1,10.8]);
  const ranges=[checked,straight].map(id=>raw(id,'BB'));
  const t8=ranges.map(r=>r.filter(([c])=>c[0]==='T'&&c[2]==='8'));
  assert.deepEqual(split,t8.flatMap(r=>[round(total(r.filter(h=>!clubs(h))),4),round(total(r.filter(clubs)),4)]));
  assert.deepEqual(split,[10.4757,0,.0038,.911]);
  assert.ok(t8[1].filter(r=>!clubs(r)).every(([,w])=>w<.005));
  assert.deepEqual(blocked,ranges.flatMap(rows=>['Td8c','Tc8d'].map(c=>round(total(legal(rows,c).filter(clubs))))));
  assert.ok(blocked[0]>blocked[1]&&blocked[2]<blocked[3]);
  assert.deepEqual(ev,[-.147,.083,-.007]);
  assert.deepEqual(reply,[97.4,.9,74.5,97]);
  const singleSeven=raw(straight+'-X','SB').filter(([c])=>{
    const ranks=c[0]+c[2];
    return ranks.includes('7')&&/[^56789]/.test(ranks)&&!clubs([c]);
  });
  assert.deepEqual(['8s7s','As8d'].map(c=>round(total(legal(singleSeven,c)),2)),[1.83,3.42]);
});

test('J8 can outdraw a tied nine-high straight, while T8 already leads',()=>{
  const id=straight+'-X',opponents=['Jd8h','Td8h'];
  assert.ok(opponents.every(c=>raw(id,'SB').some(([hand])=>hand===c)));
  const share=c=>Array.from(showdownRates(deals[id].board,c,opponents),x=>round(44*x));
  // J8 wins four tens vs 87, three vs Ac8. T8 already wins unless a
  // river ten puts the same straight in both hands or BB makes a flush.
  assert.deepEqual(share('8s7s'),[20,1.5]);
  assert.deepEqual(share('Ac8s'),[25,10]);
  const comparison=lesson('ten-eight').sections.at(-1).paragraphs.join(' ');
  for(const card of ['J🔷8❤️','T🔷8❤️','T☘️'])assert.ok(comparison.includes(card),card);
});

test('the shove benchmark uses exact BB equity, not BTN’s mirrored hand or the defender’s price',()=>{
  const [jam,blocked,benchmark,mix,inPosition]=figures('jacks');
  assert.deepEqual(jam,[-.289,.251,.142,-.257]);
  assert.equal(decisions[dry].actor,'BB');
  assert.deepEqual(blocked,['JsJh','JsJc','AsAh','AsAc'].map(c=>{
    const rows=legal(raw(jacks,'BTN'),c);
    return round(100*total(rows.filter(clubs))/total(rows),2);
  }));
  const {rows,actions}=decisions[jacks];
  const hands=JSON.parse(rows),index=3+actions.indexOf('RAI');
  assert.deepEqual(benchmark,['JsJh','JsJc','AsAc'].map(c=>{
    const q=raw(jacks,'BB').find(([combo])=>combo===c)[2];
    const shove=hands.find(([combo])=>combo===c)[index+actions.length]/100000;
    return round(shove-(q*61.5-17.3));
  }));
  assert.deepEqual(benchmark,[.217,-.87,-4.084]);
  assert.deepEqual(mix,['A','K','J'].map(rank=>{
    const matches=hands.filter(([c])=>c[0]===rank&&c[2]===rank);
    assert.equal(matches.length,6);
    return round(matches.reduce((s,r)=>s+r[1]*r[index]/100000,0));
  }));
  assert.deepEqual(inPosition,[.029,-.683,.025,-.894]);
  const checked=decisions[jacks+'-X'];
  const queens=JSON.parse(checked.rows).find(([c])=>c==='QsQh');
  assert.equal(queens[3+checked.actions.indexOf('R2.7')],74100);
});
