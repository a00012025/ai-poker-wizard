import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from './study/content/preflop/index.js';
import nodes from './study/data.js';
import {events} from './study/notation.js';
import {extraPreset} from './study/extra.js';
import {opposition} from './study/opposition.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

const chapter=topics.find(t=>t.key==='field-squeeze-ato');
function lesson(slug){
  const entry=chapter?.list.find(l=>l.id==='field-squeeze-'+slug);
  assert.ok(entry,'Missing squeeze lesson for '+slug);
  return entry;
}
const values=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('the lesson and its interactive squeeze table start at the same paid price, caller and hero',()=>{
  const examples=[
    ['ato',40,'HJ','CO','BTN','ATo','R7.3'],
    ['queens',40,'UTG','HJ','CO','AQs','R8'],
    ['deuces',40,'UTG','UTG+1','LJ','22','R8'],
    ['jack',40,'HJ','CO','SB','AJs','R8.8'],
    ['eights',40,'HJ','BTN','BB','88','R9.3'],
    ['ten',50,'LJ','HJ','BTN','T9s','R8.1'],
    ['suited',50,'UTG+1','CO','BB','QJs','R10.4'],
    ['king',50,'CO','BTN','SB','KJs','R9.8'],
    ['offsuit',50,'BTN','SB','BB','AJo','R10.3'],
    ['menu',50,'UTG','UTG+1','BTN','99','R8.1'],
    ['depth',50,'CO','SB','BB','KTs','R10.3'],
  ];
  for(const [slug,depth,open,caller,hero,hand,size] of examples){
    const l=lesson(slug),id=l.nodeIds[0],n=nodes[id];
    assert.equal(n.depth,depth);
    assert.deepEqual(events(n).filter(a=>a.code!=='F').map(a=>[a.seat,a.code]),[[open,'R2.3'],[caller,'C']]);
    assert.equal(n.actor,hero);
    assert.ok(n.actions.some(a=>a.code===size));
    assert.equal(l.focus,hand);
    assert.ok(l.nodeIds.every(k=>nodes[k]?.gametype==='MTTGeneral'&&nodes[k].mode==='ChipEV'));
    assert.deepEqual(extraPreset(l.squeezeStudy.split('/')),{kind:'sq',id,hand});
    const entry={lesson:l,chapter,related:[]},html=readingPage(l,entry),md=articleText(entry);
    assert.ok(html.includes('/study/'+l.squeezeStudy)&&md.includes('/study/'+l.squeezeStudy+'.md)'));
    for(const {chart} of l.sections){
      assert.ok(html.includes(chart.label)&&md.includes(chart.insight),slug);
      assert.ok(chart.rows.every(([,x])=>Number.isFinite(x)),slug);
    }
  }
  assert.equal(chapter.list.length,examples.length);
});

test('ATo and AJo raise similarly often but differ in the value of overcalling and the pairs they remove',()=>{
  const [squeeze,overcall,blocked,suited,jam]=values('ato');
  assert.deepEqual(squeeze,[0,51,55.5,0]);
  assert.deepEqual(overcall,[-.402,-.003,.285,1.815]);
  assert.deepEqual(blocked,[1.035,2.07,1.44,.72]);
  assert.deepEqual(suited,[100,100,0,3.5,66,0]);
  assert.deepEqual(jam,[-.388,-.474,-.603]);
  const first=nodes[lesson('ato').nodeIds[0]];
  assert.deepEqual(first.hands.ATo.freq,[.49,0,.51,0]);
  assert.deepEqual(first.hands.AJo.freq,[0,.445,.555,0]);
  assert.deepEqual(first.hands.ATo.ev,[0,-.003,-.001,-.603]);
});

test('CO gains more by shoving AQs than by flatting as the opener moves, while HJ flats fewer AK combinations',()=>{
  const [opens,calls,ak,margin,neighbor]=values('queens');
  assert.deepEqual(opens,[19.06,21.83,25.6]);
  assert.deepEqual(calls,[87,.2,0]);
  assert.deepEqual(ak,[4.59,3.312,3.285]);
  assert.deepEqual(margin,[-.219,.012,.071]);
  assert.deepEqual(neighbor,[-.143,-.132,-.086]);
  const group=lesson('queens').nodeIds.slice(0,3).map(id=>nodes[id]);
  assert.deepEqual(group.map(n=>n.actions[2].code),['R8','R8','R8.1']);
  assert.deepEqual(group.map(n=>n.hands.AJs.freq[1]),[1,1,1]);
});

test('22 and 54s improve differently as seats behind disappear, even with the same caller and price',()=>{
  const [flats,first,pairs,connectors,history]=values('deuces');
  assert.deepEqual(flats,[0,.073,.237,.457]);
  assert.deepEqual(first,[0,-.798,-2.07]);
  assert.deepEqual(pairs,[24,5.88,15.18,3.36]);
  assert.deepEqual(connectors,[-.176,-.002,-.003,-.002,-.004,-.002,.004]);
  assert.deepEqual(history,[29.5,48,54.5]);
  for(const id of lesson('deuces').nodeIds.slice(0,4))assert.equal(nodes[id].pot,7.1);
});

test('the small blind adds middle suited aces to the squeeze, switching sizes at a similar EV',()=>{
  const [margin,suited,remaining,neighbors,history]=values('jack');
  assert.deepEqual(margin,[-.004,.144,.219]);
  assert.deepEqual(suited,[8.14,0,5.86,8.74,8.48,3.52]);
  assert.deepEqual(remaining,[1.69,1.42,1.37]);
  assert.deepEqual(neighbors,[.143,.003,-.126]);
  assert.deepEqual(history,[95.4,92.2,21.5]);
  assert.deepEqual(lesson('jack').sections[1].chart.colors,['raise','jam','raise','jam','raise','jam']);
  const rows=lesson('jack').sections[1].chart.rows;
  assert.deepEqual(rows.map(([label])=>label),['BTN 7.3bb','BTN 全下','SB 8.8bb','SB 全下','BB 9.3bb','BB 全下']);
});

test('about nine larger pairs give different shares of CO and BTN flats after removing both eights',()=>{
  const [jam,higher,mass,share,edges]=values('eights');
  assert.deepEqual(jam,[-.001,.685,1.674]);
  assert.deepEqual(higher,[9.45,9.3,0]);
  assert.deepEqual(mass,[145.6,218.995,151.15]);
  assert.deepEqual(share,[6.49,4.25,0]);
  assert.deepEqual(edges,[-.243,.546,1.674]);
  const first=nodes[lesson('eights').nodeIds[0]];
  assert.deepEqual(first.hands['88'].ev,[0,2.332,3.017,3.017]);
});

test('T9s and 98s remove the same 99 but different TT and 88 when HJ closes the betting',()=>{
  const [ev,actions,folds,removed,equity]=values('ten');
  assert.deepEqual(ev,[.094,.093,.16,.161]);
  assert.deepEqual(actions,[67.7,12.07,15.22,79.75]);
  assert.deepEqual(folds,[98.2,76.57,100,74.37,100,0]);
  assert.deepEqual(removed,[1.572,3.144,1.848,1.848,3.672,1.836]);
  assert.deepEqual(equity,[40.82,43.68,28.25,34.56]);
  const id=lesson('ten').nodeIds[0];
  assert.equal(nodes[id+'-raise-F'].line[0],'F-F-R2.3-C-F-R8.1-F-F-F');
  assert.equal(nodes[id+'-jam-F'].line[0],'F-F-R2.3-C-F-RAI-F-F-F');
});

test('a shove folds out AQo for the opener but leaves 30% of the caller’s AQo in play',()=>{
  const [jams,edge,open,folded,equity]=values('suited');
  assert.deepEqual(jams,[100,0,100,100]);
  assert.deepEqual(edge,[-.008,-.008,.179,.009]);
  assert.deepEqual(open,[-.324,-2.896,-1.737,-4.896]);
  assert.deepEqual(folded,[9,2.898,3,2.238,3,3,3,2.91]);
  assert.deepEqual(equity,[30.83,41.19,31.83,41.42,29.87,40.02]);
  const id=lesson('suited').nodeIds[0];
  const opener=nodes[id+'-jam'];
  assert.deepEqual(['QJs','KJs'].map(h=>opposition(opener,h).find(a=>a.code==='C').weight),[43,40]);
  assert.equal(nodes[id+'-jam-F'].hands.AQo.reach,5.52);
  assert.equal(nodes[id+'-jam-F'].hands.AQo.freq[1],.3);
});

test('the same two opponents play KJs and AJo differently against each blind’s squeeze',()=>{
  const [edge,reshove,call,blocked,compare]=values('king');
  assert.deepEqual(edge,[.12,-.004,.171,.325]);
  assert.deepEqual(reshove,[22,0,62.2,0]);
  assert.deepEqual(call,[0,0,100,100,.6,97.83,0,99.73]);
  assert.deepEqual(blocked,[.054,4.86,.072,6.48]);
  assert.deepEqual(compare,[35.34,40.22,35.27,40.49]);
  const id=lesson('king').nodeIds[0];
  assert.equal(nodes[id+'-jam'].line[0],'F-F-F-F-R2.3-C-RAI-F');
  assert.equal(nodes[id+'-jam-F'].line[0],'F-F-F-F-R2.3-C-RAI-F-F');
});

test('AJo has value targets even at 50bb, unlike A9o, with action reach counted exactly once',()=>{
  const [margin,calls,targets,equity,reply]=values('offsuit');
  assert.deepEqual(margin,[-.094,.002,.09,-.31]);
  assert.deepEqual(calls,[0,0,100,33,100,100,100,100]);
  assert.deepEqual(targets,[9,1.584,3,3,7,4.13]);
  assert.deepEqual(equity,[33.93,38.13,38.22,44.4,44.02,55.3]);
  assert.deepEqual(reply,[1,100,100,100,0,37.5]);
  assert.equal(nodes[lesson('offsuit').nodeIds[0]+'-jam-F'].hands.ATo.reach,2.112);
});

test('a missing overcall in five 50bb trees has neither a rate nor an EV to compare',()=>{
  const [menus,raises,otherCall,hands,blind]=values('menu');
  assert.deepEqual(menus,[51,5]);
  assert.deepEqual(raises,[-.834,-.021,.001,.085,.959]);
  assert.deepEqual(otherCall,[.457,.584,1.058,1.232,1.873,2.056]);
  assert.deepEqual(hands,[9.864,6.144,9.4,6.048]);
  assert.deepEqual(blind,[1.626,1.905,2.053,2.389]);
  const id=lesson('menu').nodeIds[0];
  assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','R8.1','RAI']);
  assert.deepEqual(nodes[id].hands['99'].ev,[0,.085,-.86]);
  assert.ok(lesson('menu').nodeIds.some(id=>nodes[id].actor==='BB'&&nodes[id].hands['99'].freq[1]===.99));
});

test('matching each trio shows a decline in all 56 shove rates while CO–SB–BB KTs moves the other way',()=>{
  const [fell,tens,overall,margin,flat]=values('depth');
  assert.deepEqual(fell,[51,52,56]);
  assert.deepEqual(tens,[52,43,33,13]);
  assert.deepEqual(overall,[15.89,10.71,8.13,3.13]);
  assert.deepEqual(margin,[-.065,-.217,-.216,.085]);
  assert.deepEqual(flat,[6.78,7.794,4.44,4.26,6.69,5.376]);
  const [id,other]=lesson('depth').nodeIds;
  assert.deepEqual(nodes[id].hands.KTs.freq,[0,0,0,1]);
  assert.deepEqual(nodes[other].hands.KTs.freq,[0,1,0,0]);
  assert.equal(nodes[id].line[0],nodes[other].line[0]);
});

test('the 50bb BTN call is missing even though the two prior ranges contain about as many overpairs as at 40bb',()=>{
  assert.deepEqual(values('menu')[5],[24.71,24.65,22.79]);
  assert.deepEqual(values('depth')[5],[10.94,15.6,10.87,15.87]);
});

test('a flopped ace exposes ATo to AJ, while AQ keeps some AJ no matter who opens',()=>{
  assert.deepEqual(values('ato')[5],[16.23,10.73,7.03]);
  assert.deepEqual(values('queens')[5],[7.09,8.81,5.93,8.55,5.34,7.88]);
});

test('a flopped bottom set faces more sets but fewer top two pairs on 982 than on AK2',()=>{
  assert.deepEqual(values('deuces')[5],[3.14,8.76,9.93,.91]);
});

test('two bets using the same fraction of a growing heads-up pot exactly fit the three stacks',()=>{
  const percentages=values('jack')[5];
  assert.deepEqual(percentages,[54.54,48.1,46.71]);
  for(const [i,[pot,stack]] of [[19.4,32.7],[21.9,31.2],[22.4,30.7]].entries()){
    const fraction=percentages[i]/100;
    assert.ok(Math.abs(pot*fraction+pot*(1+2*fraction)*fraction-stack)<.005);
  }
});

test('moving the initial flat to SB removes its traps without removing the original HJ open',()=>{
  assert.deepEqual(values('eights')[5],[15.67,13.63,9.86]);
});

test('LJ and HJ rarely both fold to 8.1bb, yet the price of abandoning every called shove is higher still',()=>{
  assert.deepEqual(values('ten')[5],[53.29,8.02,87.57,71.4]);
  assert.deepEqual(values('ten')[6],[71.65,76.03,73.54,73.05]);
});

test('the two fold rates barely separate QJ from KJ but the unblocked AK changes their showdown ordering',()=>{
  assert.deepEqual(values('suited')[5],[69.11,69.53,69.25]);
  assert.deepEqual(values('suited')[6],[31.83,27.89,30.83,31.33]);
  assert.deepEqual(values('king')[5],[69.29,69.58,68.21,68.23]);
});

test('removing ATo hurts AJo against both seats, and changing to AJs reverses the price ranking',()=>{
  assert.deepEqual(values('offsuit')[5],[44.02,41.51,55.3,53.85]);
  assert.deepEqual(values('offsuit')[6],[.09,-.31]);
});

test('同一張回應圖裡，根本沒開池的牌算零組，缺尺寸和有權重但缺明細都不能算零',async()=>{
  const {combinations}=await import('./study/content/preflop/field-squeeze-evidence.js');
  const noOpen='cold-8026-cold-CO';
  assert.equal(combinations(noOpen,'R20',['AJo','KQo'],'AKo'),0);
  assert.equal(combinations(noOpen,'R20',['QQ','AJo','KQo'],'AKo'),6);
  assert.throws(()=>combinations(noOpen,'R9',['KQo'],'AKo'),RangeError);
  assert.throws(()=>combinations(noOpen,'R20',['KQ'],'AKo'),RangeError);
  const source=nodes[noOpen],hands=source.hands;
  source.hands={...hands};
  delete source.hands.QQ;
  try{
    assert.throws(()=>combinations(noOpen,'R20',['QQ'],'AKo'),RangeError);
  }finally{source.hands=hands}
  assert.throws(()=>combinations('br-d40-CO-SB-2-R8.6','C',['A8s'],'AKo'),RangeError);
  assert.throws(()=>combinations('br-d40-CO-SB-2-R8.6','C',['AA'],'AKo'),RangeError);
});

test('公開的 squeeze 連結都能回到同一位置的實際行動，只有開池和防守的 8bb JTs 仍可查單手',async()=>{
  const {articleById,exampleId}=await import('./study/course/library.js');
  for(const {lesson:l} of articleById.values()){
    if(!l.squeezeStudy)continue;
    assert.deepEqual(extraPreset(l.squeezeStudy.split('/')),{kind:'sq',id:l.nodeIds[0],hand:l.focus},l.id);
  }
  const entry=articleById.get(exampleId('short-flat-suited'));
  assert.ok(articleText(entry).includes('/study/spot/d8-CO-SB-2/JTs.md'));
});
