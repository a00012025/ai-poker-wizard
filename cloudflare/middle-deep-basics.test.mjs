import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {riverData} from './study/river-study.js';
import {riverStats} from './study/river-display.js';
import {boardText} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const bet='c30-LJ-9h7h3d-X',reply=bet+'-vs-R4p75';
function article(slug){
  const entry=articleById.get('core-middle-deep-'+slug);
  assert.ok(entry,'Missing foundation lesson '+slug);
  return entry;
}
const values=slug=>article(slug).lesson.sections.map(({chart})=>chart.rows.map(([,v])=>v));

test('both sides of the 4.75bb bet on 973 open their own exact decision before the depth comparisons',()=>{
  for(const [slug,topic,id,h,seat] of [
    ['overpair','ip_blinds',bet,'TsTc','LJ'],['trap','blinds_ip',reply,'As9s','BB']
  ]){
    const entry=article(slug),{lesson:l,unit}=entry;
    const {controls:{nodeIds,spectrum,examples}}=lessonStudy(l);
    assert.equal(unit.topic,topic);
    assert.deepEqual([nodeIds[0],nodes[id].actor,spectrum[0],spectrum[5]],[id,seat,id,h]);
    assert.ok(suitDecision(id,h).reach>0);
    for(const [i,key] of nodeIds.entries())assert.ok(nodes[key].hands[examples[i]]?.reach>0,key);
    for(const text of [articleText(entry),readingPage(l,entry).replace(/<[^>]*>/g,'')]){
      assert.ok(text.includes(boardText(nodes[id].board)));
      assert.ok(text.includes(boardText(h)));
      assert.ok(text.includes('4.75bb'));
    }
  }
  assert.deepEqual(article('overpair').lesson.replyStudy,{id:reply,combo:'TsTc'});
});

test('TT and AA face nearly equal calling equity but the folded share retained by TT is worth twice as much',()=>{
  const [bet,examples,folds,increment,ev,depth,positions]=values('overpair');
  assert.deepEqual(bet,[75.1,48.3,6.3]);
  assert.deepEqual(examples,[24.34,4.75,24.75,3.13]);
  assert.deepEqual(folds,[49.91,48.09,17.64,9.46]);
  assert.deepEqual(increment,[.502,.259,.832,.904]);
  assert.deepEqual(ev,[.505,.344,.26,.108,.004]);
  assert.deepEqual(depth,[23.04,34.19,40.51,46.75,50.72,49.11,44.79]);
  assert.deepEqual(positions,[50.52,50.72,50.66,43.16,44.79,46.38]);
});

test('the same 973 flop at 35bb preserves the large bet with TT when the opener moves to HJ',()=>{
  const lesson=article('overpair').lesson;
  for(const seat of ['lj','hj']){
    const id='srp35-'+seat+'-bb-9h7h3d';
    assert.ok(lesson.nodeIds.includes(id)&&lesson.nodeIds.includes(id+'-X'));
    assert.equal(nodes[id+'-X'].pot,5.9);
  }
  const [, , , , , , , sizes,change]=values('overpair');
  assert.deepEqual(sizes,[75.1,72,71.5,48.3,46.6,58.1]);
  assert.deepEqual(change,[.457,.678,.002,.002]);
});

test('the big blind raises A9 and flats 97 while a diamond turn gives Ad9d nine extra winning rivers',()=>{
  const [actions,range,equity,suits,hearts,price,ev,depth]=values('trap');
  assert.deepEqual(actions,[0,39.9,50.6,100]);
  assert.deepEqual(range,[18.64,20.03,39.74,42.88]);
  assert.deepEqual(equity,[74.65,93.43,20.2,71.31,45.35,62.93]);
  assert.deepEqual(suits,[50.6,50.6,0,33.76]);
  assert.match(article('trap').lesson.title,/A9s/);
  assert.deepEqual(hearts,[6.8,3.94]);
  assert.deepEqual(price,[26.63,50.92,73.68]);
  assert.deepEqual(ev,[.302,.303,-1.13,-1.624]);
  assert.deepEqual(depth,[0,0,.42,5.37,5.61]);
  const entry=article('trap');
  assert.ok(entry.lesson.nodeIds.includes('c35-BB-LJ'));
  assert.match(articleText(entry),/35bb[^。]*翻牌[^。]*未提供/);
  const spec=article('trap').lesson.sections.find(s=>s.riverStudy).riverStudy;
  assert.equal(spec.board,'9h7h3dQd');
  for(const [i,hands] of spec.hands.entries())for(const h of hands){
    assert.ok(suitDecision(i?bet:reply,h)?.reach>0);
  }
  const rivers=riverData(spec).games.map(side=>side.map(h=>riverStats(h).slice(0,3)));
  assert.deepEqual(rivers,[[[5,0,39],[4,0,40]],[[36,0,8],[28,0,16]],[[14,0,30],[13,0,31]]]);
});

test('holding the ace of hearts takes away the nut draw and the ten of hearts still loses to a straight flush',()=>{
  const l=article('trap').lesson;
  const spec=l.sections.find(s=>s.riverStudy?.board==='9h7h3dKh')?.riverStudy;
  assert.ok(spec);
  const rows=riverData(spec).games;
  assert.deepEqual(rows.map(g=>riverStats(g[0]).slice(0,3)),[[0,0,44],[6,0,38]]);
  const ten=rows[1][0].find(r=>r[0]==='Th');
  assert.deepEqual([ten[1],ten[2],ten[4]],[-1,5,8]);
  assert.equal(suitDecision(reply,'Ah9s').freq[1],.997);
});

test('942 to 982 replaces small bets and leaves a very different price despite fewer bets',()=>{
  const entry=article('nines'),{lesson:l,unit}=entry;
  assert.equal(unit.topic,'ip_blinds');
  const {report,controls:{nodeIds,examples}}=lessonStudy(l);
  assert.equal(report,'report/35/SRP/UTG+1/BB/ip/small/spread/matched');
  assert.deepEqual([nodeIds[0],examples[0]],['c35-UTG+1','AKs']);
  for(const [i,id] of nodeIds.entries()){
    const n=nodes[id];
    assert.ok(n.hands[examples[i]].freq[n.actions.findIndex(a=>a.code===(n.actor==='BB'?'C':n.depth===35?'R2.2':'R2.3'))]>0);
  }
  for(const s of [articleText(entry),readingPage(l,entry).replace(/<[^>]*>/g,'')]){
    for(const b of ['9d4h2h','9d8h2h'])assert.ok(s.includes(boardText(b)));
  }
  const [bet,sets,draws,price,cards,overpairs,position]=values('nines');
  assert.deepEqual(bet,[90.58,59.55,18.42,54.12]);
  assert.deepEqual(sets,[1.56,3.08,2.15,3.15]);
  assert.deepEqual(draws,[5.5,34.98]);
  assert.deepEqual(price,[74.04,50.61,43.94,30.3]);
  assert.deepEqual(cards,[55.27,48.36,74.14,69.81]);
  assert.deepEqual(overpairs,[60.71,43.74,61.31,51.52]);
  assert.deepEqual(position,[21.94,92.11,20.34,90.88]);
  const [drawsAtHJ,pricesAtHJ]=values('nines').slice(7);
  assert.deepEqual(drawsAtHJ,[16,41.16,15.136,42.288,14.14,37.28]);
  assert.deepEqual(pricesAtHJ,[94.98,96.88,93.71,22.87,43.97,29.43]);
  for(const d of [40,60,100]){
    assert.ok(nodeIds.includes('c'+d+'-BB-HJ'));
    assert.ok(nodeIds.includes('c'+d+'-HJ'));
  }
  const spec=l.sections.find(s=>s.riverStudy).riverStudy;
  assert.equal(spec.board,'9d8h2hTd');
  const games=riverData(spec).games;
  assert.deepEqual(games.map(g=>riverStats(g[0]).slice(0,3)),[[0,0,44],[10,0,34]]);
});

test('each middle-seat foundation links its worked extension in both reading formats',()=>{
  for(const [from,to] of [['overpair','eights'],['nines','boats'],['trap','broadway']]){
    const e=article(from);
    const target='/study/lesson/middle-deep-'+to;
    for(const text of [articleText(e),readingPage(e.lesson,e)]){
      assert.ok(text.includes(target),from+' → '+to);
    }
  }
});

test('two overcards with free-showdown odds can fold, and even KdQd calls only the small raise',()=>{
  const l=article('trap').lesson,small=reply+'-vs-R9p75',jam=reply+'-vs-RAI';
  assert.ok(l.nodeIds.includes(small)&&l.nodeIds.includes(jam));
  const s=values('trap');
  assert.deepEqual(s[8],[-.659,.675,9.533]);
  assert.deepEqual(s[9],[100,100,.5,28.2,71.3]);
  assert.deepEqual(s[10],[-3.716,-.414,8.372]);
});

test('35bb blind responses match both opening positions for As9s versus 97 on a nine-high flop',()=>{
  const s=values('trap'),{nodeIds}=article('trap').lesson;
  for(const a of ['lj','hj'])assert.ok(nodeIds.includes('srp35-'+a+'-bb-9h7h3d-X-vs-R4p9'));
  assert.deepEqual(s[11],[94,74.2,100,100]);
  assert.deepEqual(s[12],[.475,.478,-1.337,-1.521]);
});
