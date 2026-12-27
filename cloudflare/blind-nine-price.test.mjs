import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {suitDecision} from './study/suit-decisions.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {connectedNines} from './study/content/flop/blind-connected-nines.js';

const board='9h7h3d',start='iso-'+board;
const faceLead=start+'-vs-R6',faceBet=start+'-X-vs-R6';
const bbJam=faceLead+'-vs-RAI',sbJam=faceBet+'-vs-RAI',sbRaise=faceBet+'-vs-R17';

function lesson(slug,id,hand){
  const article=connectedNines.find(a=>a.id==='blind-connected-'+slug);
  assert.ok(article,slug);
  assert.deepEqual(article.dealStudy,{id,combo:hand});
  assert.equal(article.holding,hand);
  for(let ref=id;ref!==start;ref=nodes[ref].parent)assert.ok(article.nodeIds.includes(ref),ref);
  assert.ok(article.nodeIds.includes(start));
  return article;
}

const numbers=article=>article.sections.map(s=>s.chart.rows.map(([,n])=>n));
const round=(value,places=2)=>+value.toFixed(places);

// Check each concrete hand against the preceding decision, even when it
// represents too little of a combination to have its own next decision.
function reach(id,hand,code){
  const row=suitDecision(id,hand);
  const weight=row.reach*row.freq[nodes[id].actions.findIndex(a=>a.code===code)];
  assert.ok(weight>0,id+' '+hand+' '+code);
  return weight;
}

function rivers(article,opponent){
  const {riverStudy:s}=article.sections.find(section=>section.riverStudy?.hands[1].includes(opponent));
  return s.hands[0].map(h=>riverOutcomes(s.board,h,opponent));
}

test('973 at the same all-in price QT wins more against SB air than against BB air',()=>{
  const h='QhTc',article=lesson('queen-ten-price',sbJam,h),rows=numbers(article);
  assert.ok(article.nodeIds.includes(bbJam)&&article.nodeIds.includes(faceLead));
  assert.deepEqual([nodes[sbJam].actor,nodes[bbJam].actor],['BB','SB']);
  assert.deepEqual([reach(start+'-X',h,'R6'),reach(start,h,'R6')].map(v=>round(v,5)),[.16113,.14364]);
  assert.deepEqual(rows[0],[37.77,27.09,33.61]);
  assert.deepEqual(rows[1],[37.56,17.47]);
  assert.deepEqual(rows[2],[26.69,28.16,56.19,22.02]);
  reach(faceBet,'JcTh','RAI');
  reach(faceLead,'AsTh','RAI');
  assert.deepEqual(rivers(article,'JcTh')[0].filter(r=>r.result===-1).map(r=>r.card).sort(),
    ['8c','8d','8h','8s','Jd','Jh','Js']);
  assert.deepEqual(rivers(article,'AsTh')[0].filter(r=>r.result===1).map(r=>r.card).sort(),['Qc','Qd','Qs']);
  assert.deepEqual(rows[5],[2.542,-3.977]);
  assert.deepEqual(rows[6],[37.77,31.4]);
});

test('973 the 17bb raise adds 11bb to call, leaving a 9.5bb decision that check-down equity misses',()=>{
  const a='8s8c',b='8s8h',article=lesson('eights-price',sbRaise,a),rows=numbers(article);
  assert.ok(article.nodeIds.includes(sbJam));
  assert.deepEqual([nodes[sbRaise].pot,nodes[sbJam].pot],[31,40.5]);
  assert.deepEqual(rows[0],[26.19,33.61]);
  assert.deepEqual(rows[1],[33.23,35.01,32.61,33.61]);
  assert.deepEqual(rows[2],[2.957,-.209,3.706,.826]);
  assert.deepEqual(rows[3],[99.3,.4,.3,0,66.9,33.1]);
  assert.deepEqual(article.sections[3].chart.colors,['fold','call','jam','fold','call','jam']);
  for(const h of [a,b])reach(start+'-X',h,'R6');
  for(const v of ['9c6c','JhTc'])reach(faceBet,v,'R17');
  assert.deepEqual(rivers(article,'9c6c').map(r=>r.filter(x=>x.result===1).length),[2,11]);
  assert.deepEqual(rivers(article,'JhTc').map(r=>r.find(x=>x.card==='6h').result),[-1,-1]);
  assert.deepEqual(rows.at(-1),[-.607,.004]);
});

test('973 bottom pair leaves different AJ shoves, including less than 0.005 of a combination',()=>{
  const a='Ad3s',b='Ac3s',article=lesson('three-jack-blocker',bbJam,a),rows=numbers(article);
  assert.deepEqual(rows[0],[8.3,9.9]);
  assert.deepEqual(rows[1],[.15139,-.01884]);
  const aj=[reach(faceLead,'AcJh','RAI'),reach(faceLead,'AdJh','RAI')];
  assert.deepEqual(aj.map(v=>round(v,5)),[.32144,.00392]);
  assert.deepEqual(rows[2],[1.297,1.147,.682,.7,.321,.004,.06,.067]);
  assert.deepEqual(rows[3],[32.8,.4]);
  assert.deepEqual(rivers(article,'AcJh')[0].filter(x=>x.result===-1).map(x=>x.card).sort(),['Jc','Jd','Js']);
  assert.deepEqual(rivers(article,'Ac9c')[0].filter(x=>x.result===1).map(x=>x.card).sort(),['3c','3h']);
  // Delete the named hand by subtracting just its points and weight from
  // the complete legal deal, independently of the article's filtered runouts.
  const [bb,sb]=jointDeal(bbJam);
  const revised=[a,b].map((h,i)=>{
    const hero=sb.rows.find(r=>r.combo===h),villain=['AcJh','AdJh'][i];
    const q=showdownRates(board,h,[villain])[0];
    assert.ok(Math.abs(bb.rows.find(r=>r.combo===villain).reach-aj[i])<1e-6);
    return round(100*(hero.available*hero.equity-aj[i]*q)/(hero.available-aj[i]));
  });
  assert.deepEqual(rows.at(-1),[33.85,33.58,...revised]);
  assert.ok(revised[0]<revised[1]&&revised[1]<100*20.5/61);
});
