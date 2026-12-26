import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reportCourse} from './study/content/flop/report-course.js';
import nodes from './study/data.js';
import {classes,handClass,ranks} from './study/hand-classes.js';
import {boardText} from './study/notation.js';
import {reportFor} from './study/links.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import {lessonEquity} from './study/equity-lines.js';
import {suitComparison} from './study/suit-trail.js';

const lesson=id=>reportCourse.find(l=>l.id==='report-'+id);
function example(id,...facts){
  const l=lesson(id),paragraphs=[...l.sections.flatMap(s=>s.paragraphs),l.resolution];
  const found=paragraphs.some(p=>facts.every(x=>x instanceof RegExp?x.test(p):p.includes(x)));
  assert.ok(found,[id,...facts].join(' '));
}
const pct=x=>(100*x).toFixed(1)+'%';
const index=(n,code)=>n.actions.findIndex(a=>a.code===code);
const freq=(n,hand,code)=>n.hands[hand].freq[index(n,code)];

// Deal all 1,326 physical hands. A known card removes only the combinations
// that contain it, before any player acts on the flop.
function flats(id,known){
  const n=nodes[id],call=index(n,'C'),cards=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));
  const mass=new Map();
  for(const [i,a] of cards.entries())for(const b of cards.slice(i+1)){
    const name=handClass(a+b);
    if(!mass.has(name))mass.set(name,{all:0,live:0});
    const entry=mass.get(name);
    entry.all++;
    if(!known.includes(a)&&!known.includes(b))entry.live++;
  }
  const rows=classes.map((name,i)=>{
    const {live,all}=mass.get(name),h=n.hands[name];
    if(n.mass[i]>0)assert.ok(h,id+' '+name+' needs a detailed frequency');
    const called=h?h.reach*h.freq[call]:0;
    return {name,weight:called*live/all};
  });
  return (re=/./)=>rows.reduce((sum,x)=>sum+(re.test(x.name)?x.weight:0),0);
}

test('the two UTG opens use different trees and AJ removes the second ace from both AQ classes',()=>{
  const ids=['c20-BB-UTG','c30-BB-UTG'];
  assert.deepEqual(ids.map(id=>reportFor(id).gametype),['MTTMRonlyGeneral','MTTGeneral']);
  const [short,deep]=ids.map(id=>flats(id,'Ah6d3cAsJd'));
  assert.equal(short(/^AQo$/),0);
  assert.equal(deep(/^AQo$/),6*.89);
  example('first-size','2bb','2.1bb',/解庫|行動樹/);
  example('first-size',boardText('AsJd'),...([short,deep].map(range=>range(/^AQ/).toFixed(2)+' 組')));
});

test('on 995 the big blind has more trips but fewer full houses and quads per flat',()=>{
  const ranges=['d80-LJ-SB-2','c80-BB-LJ'].map(id=>flats(id,'9h9d5h'));
  const made=ranges.map(r=>r(/^(99|55|95[so])$/));
  const trips=ranges.map(r=>r(/9/)-r(/^(99|95[so])$/));
  const rates=amounts=>amounts.map((a,i)=>pct(a/ranges[i]()));
  assert.deepEqual(rates(trips),['5.9%','9.3%']);
  assert.deepEqual(rates(made),['2.4%','1.0%']);
  example('low-pair','三條',...rates(trips));
  example('low-pair','葫蘆','四條',...rates(made));
  example('low-pair','三條',...trips.map(v=>v.toFixed(2)+' 組'));
  example('low-pair',...ranges.map(r=>Math.round(r())+' 組'),/扣.*公共牌/);
});

test('after removing AsKc on KhQd3c the larger BTN value count makes up a smaller share',()=>{
  const ranges=['UTG','BTN'].map(seat=>flats('d50-'+seat+'-BB-3','KhQd3cAsKc'));
  const ahead=ranges.map(r=>r(/^(AA|KK|QQ|33|KQ[so]|K3[so]|Q3[so])$/));
  assert.ok(ahead[0]<ahead[1]);
  assert.deepEqual(ranges.map(r=>r(/^33$/).toFixed(2)),['0.70','0.00']);
  for(const [i,r] of ranges.entries()){
    example('weights',['UTG','BTN'][i],ahead[i].toFixed(2),String(Math.round(r())),pct(ahead[i]/r()));
  }
  example('weights',/翻前/,/權重/,/其他人|蓋牌/);
});

test('the marginal rates bound how often the BB can bet without assuming independent checks',()=>{
  for(const depth of [30,50]){
    const m=reportFor('d'+depth+'-SB-BB-3');
    const lead=m.oop.groups.aceDry.bet,bet=m.ip.groups.aceDry.bet;
    const lower=Math.max(0,bet-lead),upper=Math.min(100-lead,bet);
    example('bvb',depth+'bb',lower.toFixed(2)+'%',upper.toFixed(2)+'%');
  }
  example('bvb',/報表/,/權重|加權/,/實戰|實際/);
});

test('JTs and KJs leave by different actions while only suited QJ calls either 3bet',()=>{
  const sb=nodes['d30-CO-SB-2'];
  assert.equal(freq(sb,'JTs','RAI'),1);
  assert.equal(freq(sb,'KJs','C'),1);
  for(const depth of [30,80]){
    const co=nodes['d'+depth+'-CO-SB-3'];
    assert.equal(freq(co,'QJs','C'),1);
    assert.equal(freq(co,'QJo','F'),1);
  }
  example('sb-three',/JTs.{0,12}(全下|推)/,/KJs.{0,12}平跟/);
  example('sb-three','QJs','QJo',/棄牌|蓋/);
});

test('more suited KJ hides a decrease in all KJ while CO keeps more KQ on a king-high board',()=>{
  const [shallow,deep]=[30,80].map(d=>nodes['d'+d+'-CO-SB-2']);
  const kj=(n,code)=>12*freq(n,'KJo',code)+4*freq(n,'KJs',code);
  const totals=[kj(shallow,'R7.5'),kj(deep,'R10.3')];
  assert.ok(totals[0]>totals[1]);
  example('sb-three','KJo','KJs',...totals.map(x=>x.toFixed(2)+' 組'));
  const kq=[30,80].map(d=>flats('d'+d+'-CO-SB-3','')(/^KQ/));
  example('sb-three','KQ',...kq.map(x=>x.toFixed(2)+' 組'));
});

test('AQs and A9s survive more often on the button even though AQo moves the other way',()=>{
  const rows=['HJ','BTN'].map(seat=>flats('d80-UTG-'+seat+'-4',''));
  for(const hand of ['AQs','A9s']){
    const amounts=rows.map(r=>r(new RegExp('^'+hand+'$')));
    assert.ok(amounts[0]<amounts[1]);
    example('four-open',hand,...amounts.filter(x=>x>0).map(x=>x.toFixed(2)+' 組'));
  }
  const twopair=flats('d80-UTG-BTN-4','Ad9h4hAsQc')(/^A9s$/);
  example('four-open',boardText('AsQc'),boardText('Ac9c'),twopair.toFixed(2)+' 組');
});

test('QQ suit comparison opens the SB response to LJ betting one tenth pot, after SB checks',()=>{
  const l=lesson('four-lead'),id='f80-lj-sb-7d6c5c-B',n=nodes[id];
  assert.equal(n.line[1],'X-R4.6');
  assert.equal(n.actor,'SB');
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(lessonEquity(l),[id,'QQ','80','curve','1','QsQc']);
  const jam=index(n,'RAI'),call=index(n,'C');
  const queens=suitDecisions(id,'QQ'),club=queens.filter(c=>c.combo.includes('Qc'));
  assert.deepEqual(club.map(c=>pct(c.freq[jam])).sort(),['26.1%','28.2%','28.2%']);
  assert.equal(queens.filter(c=>!c.combo.includes('Qc')&&!c.freq[jam]).length,3);
  assert.ok(queens.every(c=>c.ev[call]>c.ev[jam]));
  assert.equal(suitDecisions(id,'98s').filter(c=>c.freq[call]===1).length,4);
  example('four-lead','4.6bb','98s','QQ',...club.map(c=>pct(c.freq[jam])));
  const {current:q,peer}=suitComparison(id,l.focus,n.actor,lessonEquity(l).at(-1));
  assert.equal(peer.combo,'QsQd');
  example('four-lead',boardText(peer.combo),boardText(q.combo),pct(peer.equity),pct(q.equity));
  example('four-lead',boardText(q.combo),(q.ev[call]-q.ev[jam]).toFixed(2)+'bb',/收斂/);
});

test('the club queen removes an offsuit AQ bet but not the nut flush draw or a suited AQ 4bet',()=>{
  const pre=nodes['d80-LJ-SB-3'],id='f80-lj-sb-7d6c5c-X';
  for(const key of ['AQs','KQs','QJs'])assert.equal(freq(pre,key,'C'),1);
  for(const combo of ['AhQc','AcKc'])assert.ok(suitDecision(id,combo).freq[index(nodes[id],'R4.6')]>0);
  example('four-lead','AQs','KQs','QJs',boardText('AhQc'),boardText('AcKc'));
});
