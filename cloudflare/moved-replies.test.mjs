import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';
import {movedBlinds} from './study/content/final/moved-blinds.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {priceToContinue} from './study/approach-returns.js';
import {strategyTables,strategyLines} from './study/strategy-panel.js';

const lessons=movedBlinds.flatMap(g=>g.list);
const reward=' GTOW EV';
function question(key,hole,first,price,otherPrices={}){
  const l=lessons.find(l=>l.id==='ft-'+key);
  assert.ok(l,key);
  const n=nodes[first],state=lessonStudy(l).controls,p=state.pressure;
  assert.deepEqual([state.nodeIds[0],state.holding,state.examples[0]],[first,hole,handClass(hole)]);
  const t=strategyTables().find(t=>t.id===p.id);
  assert.deepEqual(t.stacks,n.stacks);
  assert.deepEqual([n.positions[p.hero],n.positions[p.villain]],[n.actor,nodes[n.parent].actor]);
  if(l.strategyStudy){
    assert.equal(strategyLines(t)[p.spot],first);
    assert.equal(p.link,l.strategyStudy);
  }
  const prices={[first]:price,...otherPrices};
  for(const [id,expected] of Object.entries(prices)){
    assert.ok(l.nodeIds.includes(id),id);
    const {cost,final,refund,behind,closed}=priceToContinue(nodes[id]);
    assert.deepEqual([cost,final,refund,behind.join(','),closed],expected,id);
  }
  for(const [k,id] of state.nodeIds.entries()){
    assert.ok(nodes[id].hands[state.examples[k]]?.reach>0,id+' '+state.examples[k]);
  }
  return (section,expected,colors,unit=colors?'%':reward)=>{
    const z=l.sections[section].chart;
    assert.deepEqual(z.rows.map(([,v])=>v),expected,z.label);
    assert.deepEqual(z.colors||null,colors||null,z.label);
    assert.equal(z.unit,unit,z.label);
  };
}

test('11bb BTN calls the same effective price vs 12 and 13 but 88 is still different from AJo',()=>{
  const check=question('button-eight','8d8s','ft-17469-CO-BTN-R12',[11,24.5,1,'SB,BB',true],{
    'ft-17469-CO-BTN-R13':[11,24.5,2,'SB,BB',true],
  });
  check(0,[0,2.53,100,100,74.41,72.5,100,100],'call');
  check(1,[.93,8.01,1.74,7.17,.07,2.93,.27,2.73],['raise','jam','raise','jam','raise','jam','raise','jam'],' 組');
  check(2,[46.28,41.09,54.02,55.2,59,60.24,56.68,56.56],null,'%');
  check(3,[10.58,24.72,14.47,28.04],null,'%');
  check(4,[0,.15,6,6,8.93,8.7,12,12],'call',' 組');
  check(5,[-.19075,-.04561,.27094,.3813,-.47169,-.47052,.00758,.01727,.61133,.40224]);
  check(6,[10.74,9.32,10.49],null,' 個百分點');
});
test('AA accounts for six of 6.0008 BB jams over CO 12 with 1 left and a 16bb blind',()=>{
  const check=question('one-more','AcAd','ft-17469-CO-BB-R12',[11,25.5,0,'',false],{
    'ft-17469-CO-BB-R13':[12,27.5,0,'',true],
  });
  check(0,[6,0,0,0,0,0,0,.0004,.0004],'jam',' 組');
  check(1,[.02107,-.00789,-.01321,-.02309,-.03498,-.00678,-.01748,-.00916,-.01559]);
  check(2,[0,100,100,100,96.44,100,2.01,0,89.3,99.16],'call');
  check(3,[4.87,4.13,5.21,2.06,1.87,1.14,1.24,10.68],['raise','jam','raise','jam','raise','jam','raise','jam'],' 組');
  check(4,[53.76,52.99,56.68,56.56,56.62,57.3],null,'%');
  check(5,[.03745,.02608,.47949,.48826,.07638,.09419,-.22412,-.14568]);
});
test('19bb SB isolates to 16 vs two different amounts with 16bb BB behind',()=>{
  const check=question('small-isolate','AsAh','ft-17469-CO-SB-R12',[11.5,26,0,'BB',false],{
    'ft-17469-CO-SB-R13':[12.5,28,0,'BB',true],
  });
  check(0,[100,.06,0,68.38,.03,59.89,57.31,6.63],'jam');
  check(1,[28,3,40,6],null,'bb');
  check(2,[.01787,-.00116,-.00901,.0004,-.01153,.00072,.00023,-.00113]);
  check(3,[21.04,99.99,69.17,100,79.73,58.43,4.53,95.91],'jam');
  check(4,[2.52,12,2.77,4,9.57,7.01,.18,3.84],'jam',' 組');
  check(5,[-.00096,.00138,.00064,.0015,.00166,.00048,-.00441,.00122]);
  check(6,[53.78,50.85,100,99.99,10.82,.03],'call');
  check(7,[-.0128,.00904,.23441,.31705,-.047,-.06474]);
});

test('7bb BB with KTs pays six both ways but sees KQ and AT more often in CO jam',()=>{
  const check=question('seven-king','KhTh','ft-17312-CO-BB-R12',[6,15.5,5,'',true],{
    'ft-17312-CO-BB-R13':[6,15.5,6,'',true],
  });
  check(0,[100,100,52.69,0,0,0,82.08,100],'call');
  check(1,[3.6,4.33,1.32,10.68,1.88,10.12,0,8.65],['raise','jam','raise','jam','raise','jam','raise','jam'],' 組');
  check(2,[6.71,15.16,6.09,21.15,6.7,4.61],null,'%');
  check(3,[52.41,49.36,49.08,45.01,52.49,51.83,55.83,57.65],null,'%');
  check(4,[.24007,.07118,.09637,-.23904,-.23995,-.57575,.12643,.09049]);
  check(5,[2.11,0,1.76,.29,3.69,4,4.99,4.98],'call',' 組');
  check(6,[.0707,-.06488,.19168,.05921,.06721,-.04743]);
});
test('14bb SB: ATs flips toward a call as 99 moves away; 12bb BTN cannot keep the last blind',()=>{
  const check=question('small-nine','9c9s','ft-17312-CO-SB-R12',[11.5,26,0,'BB',false],{
    'ft-17312-CO-SB-R13':[12.5,28,0,'BB',true],
    'ft-17312-CO-BTN-R12':[12,26.5,0,'SB,BB',true],
    'ft-17312-CO-BTN-R13':[12,26.5,1,'SB,BB',true],
  });
  check(0,[41.47,4.47,100,100,0,71.77,51.17,25.26],'call');
  check(1,[5.03,14.82,27.7,47.46,4.85,2.89],null,'%');
  check(2,[62.81,62.23,65.96,66.9,58.28,59.78,58.76,59.67],null,'%');
  check(3,[.10506,-.13415,.60585,.64669,-.2418,.00164,-.01069,.01179]);
  check(4,[6,1.01,0,0,0],'jam',' 組');
  check(5,[0,0,77.31,100,1.51,.25,72.6,70.62],'call');
  check(6,[-.3717,-.48532,.17474,.32417,-.09636,-.00417,-.04344,.0418]);
  check(7,[15.68,15.17,11.78],null,' 個百分點');
});

test('Two BB seats face CO minraise: 22 and QQ still raise but 55 moves to calling',()=>{
  const check=question('blind-deuces','2s2d','ft-17312-CO-BB-R2',[1,5.5,0,'',false],{
    'ft-17469-CO-BB-R2':[1,5.5,0,'',false],
  });
  check(0,[14.71,27.33,17.91,7.48],['call','call','jam','jam']);
  check(1,[100,88.74,100,97.38,100,.85,100,0,100,42.58,100,4.7],'jam');
  check(2,[0,2.29,0,.46,0,.91,0,0,0,6,0,6],'raise',' 組');
  check(3,[.34314,.00291,.32845,.01086,.29642,-.02009,.20046,-.03751,.15871,-.00049]);
  check(4,[100,0,100,0,0,0,0,0],'call');
  check(5,[.11992,.12363,.12933,.08365,.00148,-.08002]);
  check(6,[-.30046,-.08971,-.02151,.01374,.03471,.073]);
});
test('BB 16 K2o and A2o 3bet to 5 more often than A3o and K2s, compare jam and call prices',()=>{
  const check=question('blind-king-two','Kd2c','ft-17469-CO-BB-R2',[1,5.5,0,'',false]);
  check(0,[75.23,66.48,0,89.14,25.76,29.53,.11],'raise');
  check(1,[9.03,7.98,10.7,11.78,12,6,0],'raise',' 組');
  check(2,[0,0,.18,.22,0,0,6],'jam',' 組');
  check(3,[3,6,6,3,6,6],'raise',' 組');
  check(4,[.00191,.00198,.01502,.00398,.00389,.00418]);
  check(5,[-.11976,-.1035,.04505,-.01436,.00089,-.00071]);
  check(6,[-.03763,-.03837,.06104,-.02376,-.01311,-.00015]);
});

test('BTN facing 2 uses both 4 and direct shove, AJo takes the opposite direction from ATo',()=>{
  const check=question('button-jack','AhJc','ft-17312-CO-BTN-R2',[2,6.5,0,'SB,BB',false],{
    'ft-17469-CO-BTN-R2':[2,6.5,0,'SB,BB',false],
  });
  check(0,[.09,.08,1.92,1.49,8.16,10.26],['call','call','raise','raise','jam','jam']);
  check(1,[99.92,97.59,98.1,25.98,56.63,11.95,29.46,32.97],'raise');
  check(2,[6,5.86,3.92,1.04,6.8,1.43,3.54,3.96],'raise',' 組');
  check(3,[0,0,1.9,74.02,11.6,86.29,.3,0],'jam');
  check(4,[-.43371,-.2046,-.01108,.00424,.00313,.00051,-.00389,-.09535]);
  check(5,[15.68,10.74,15.91,11.7,7.46,11.26],null,' 個百分點');
  check(6,[-.26782,.03737,.01594,.25488,.00708,.10076,-.00538,-.10272]);
});
test('SB faces the same 2, A5o shifts from jam to reraise, 12 is not 16',()=>{
  const check=question('small-five','Ad5h','ft-17312-CO-SB-R2',[1.5,6,0,'BB',false],{
    'ft-17469-CO-SB-R2':[1.5,6,0,'BB',false],
  });
  check(0,[3.62,.3,3.87,10.06,13.83,3.6],['call','call','raise','raise','jam','jam']);
  check(1,[2.85,71.26,68.95,38.25,16.65,53.87,4.36,100],'raise');
  check(2,[11.66,0,1.93,2.58,4.61,2.38,5.74,0],'jam',' 組');
  check(3,[.02274,-.10746,-.00229,-.01134,.00583,-.00865,.0051,-.10349]);
  check(4,[0,33.66,26.28,62.97,51.82,63.63],'raise');
  check(5,[-.0027,-.00274,-.004,-.00176,-.00007]);
  check(6,[15.17,9.32,6.69,12.29],null,' 個百分點');
});

test('4bb BB vs covering 14 has 65s and T5o on the edge; FT small blind cannot limp here',()=>{
  const first='ft-17530-SB-BB-R4',price=[3,9,0,'',true];
  const check=question('last-four','6d5d',first,price,{'br-as20-BTN-F-R4':price,'br-ai20-BTN-F-R4':price});
  assert.deepEqual(nodes[nodes[first].parent].actions.map(a=>a.code),['F','R4']);
  check(0,[81.9,84.03,100],'jam');
  check(1,[86.12,70.44,42.86],'call');
  check(2,[39.51,39.81,41.46,40.35,40.84,43.13,38.94,39.42,43.51,39.72,40.26,44.24],null,'%');
  check(3,[.00553,.02281,.35067,.40637,.38085,.45142],null,'bb');
  check(4,[-.22606,-.23284,-.03598,.00286,-.00515,.03464]);
  check(5,[100,0,100,0,100,0,100,100],'call');
  check(6,[4.87,20.22],null,' 個百分點');
  check(7,[.1001,-.58783,.01448,-.70189,.39482,-.1407,.63235,.19987]);
});

test('KQo heads-up estimate rises in both prize spots but only the 7bb BB still calls',()=>{
  const check=question('matched-king','KdQc','ft-17312-CO-BB-R13',[6,15.5,6,'',true],{
    'call-8069-CO-BB':[6,15.5,6,'',true],
    'ft-17469-CO-BB-R13':[12,27.5,0,'',true],
    'call-8055-CO-BB':[12,27.5,0,'',true],
  });
  check(0,[32.43,14.41,23.33,8.44],'call');
  check(1,[277.8,225.85,275.12,88.45],null,' 組');
  check(2,[47.45,60.08,42.53,16.11],null,' 組');
  check(3,[17.08,26.6,15.46,18.21,6.17,4.61,6.54,3.62],null,'%');
  check(4,[47.99,51.83,48.35,49.08,50.66,54.19,51.03,51.54],null,'%');
  check(5,[1.35016,1.31223,1.75561,2.05141,1.43495,1.47635,.62602,.0524],null,'bb');
  check(6,[.09049,-.53999,.37856,-.24884,.07118,-.83569,-.57575,-1.61557]);
});
test('22 sees fewer higher pairs but proportion doubles at 16bb, price to close stays fixed inside each pair',()=>{
  const check=question('matched-pair','2h2d','ft-17469-CO-BB-R13',[12,27.5,0,'',true]);
  check(0,[100,0,100,0,100,62.59,100,0,100,100,100,0],'call');
  check(1,[42.82,41.66,41.55,27.26],null,' 組');
  check(2,[299.14,245.98,295.24,97.2],null,' 組');
  check(3,[14.32,16.94,14.07,28.04,8.46,11.05,8.14,12.99],null,'%');
  check(4,[46.38,45.32,46.41,41.51,56.07,55.36,56.14,55.2],null,'%');
  check(5,[.95226,.43308,1.98105,2.26437,2.28542,2.83983,2.5917,3.45655],null,'bb');
  check(6,[-.87304,-1.65864,.00981,-.41113,.28104,-.14568,.55819,.09419]);
});

const ftFourteen='ft-17531-SB-BB-R14',allIn=[13,29,0,'',true];
test('QJo picks up dominated Qx and Jx while SB pushes much wider, but BB only calls some KTo',()=>{
  const check=question('wide-queen','QsJc',ftFourteen,allIn,{'ft-7965-SB-BB-RAI':allIn});
  check(0,[25.69,52.78,31.84,16.08],['jam','jam','call','call']);
  check(1,[0,99.63,0,99.92,14.61,100,.8,99.88],'jam');
  check(2,[17.49,133.82,324.53,635.68],null,' 組');
  check(3,[47.28,53.34,50.19,55.75,51.69,55.59,52.92,56.8],null,'%');
  check(4,[.75373,1.55162,2.04408,2.44071],null,'bb');
  check(5,[0,0,43.13,100,100],'call');
  check(6,[-.28704,-.01472,-.00023,.16293,.26169]);
});
test('66 loses equity vs wider SB jam while QJo improves, chip-equivalent equity is a separate calculation',()=>{
  const check=question('wide-sixes','6h6c',ftFourteen,allIn);
  check(0,[61.48,58.53,47.28,53.34],null,'%');
  check(1,[24,24,0,17.93,314.66,660.28],null,' 組');
  check(2,[0,99.88,0,99.89,0,99.09,0,0],'jam');
  check(3,[100,0,100,.01,100,100],'call');
  check(4,[3.05169,3.83042,4.58305,.75373],null,'bb');
  check(5,[58.44,55.35,61.48,58.04,64.15,60.63,47.28,47.43],null,'%');
  check(6,[12.63,10.72],null,' 個百分點');
  check(7,[-.27023,-.01681,.3002,-.01472,.04888]);
});

const ftComplete='ft-17531-SB-BB-C',checked=[0,3,0,'',false];
test('SB has less than five weighted limps, not five hand classes, and the 3bb raise starts near JJ',()=>{
  const check=question('limp-tens','ThTd',ftComplete,checked,{'ft-7965-SB-BB-C':checked});
  const n=nodes[nodes[ftComplete].parent],index=n.actions.findIndex(a=>a.code==='C');
  const played=Object.values(n.hands).filter(g=>g.reach*g.freq[index]>0);
  assert.equal(played.length,73);
  assert.equal(+played.reduce((sum,g)=>sum+g.reach*g.freq[index],0).toFixed(4),4.9872);
  check(0,[.2964,.2496,.1062,.105,0],'call',' 組');
  check(1,[1.28,4.6,1.3,4.56,1.34,4.58,.72,2.93],null,'%');
  check(2,[64.66,62.15,74.26,70.81,77.78,73.44,81.49,78.85],null,'%');
  check(3,[55.98,63.58,30.39,26.95,3.91,9.71,9.46],['call','call','raise','raise','raise','jam','jam']);
  check(4,[100,0,100,1.87,100,91.25,100,100],'raise');
  check(5,[.1125,.49405,.44352,.33066],null,'bb');
  check(6,[-.12683,-.02934,.00567,.0951]);
  check(7,[-.10803,-.10072,-.0993,-.10914]);
});
test('72o targets a limp with 3bb while 72s checks, even though identical Q7o/52s combinations remain',()=>{
  const check=question('limp-seven','7d2c',ftComplete,checked);
  check(0,[99.99,.09,94.16,17.68,40.95,56.52],'raise');
  check(1,[.1845,.1845,.1707,.1707,.2112,.2112],null,' 組');
  check(2,[33.5,32.37,37.11,35.97,33.13,32.34,32.08,31.36],null,'%');
  check(3,[61.92,37.99,0,0,55.81,43.49,.54,1.66],'raise');
  check(4,[.00279,.00232,-.0647,-.20524,.00042,-.00033,-.00278,-.00219],null,'bb');
  check(5,[.00822,-.02274,.00531,-.00656,.00353,-.00087]);
  check(6,[0,0,.01,.01,24.51,16.08],'jam');
  check(7,[-.05212,-.04625,-.03544,-.03624,.00409,-.00156]);
});

const ftOpen='ft-17531-SB-BB-R2p5',flop=[1.5,6,0,'',false];
test('66 sees fewer two-overcard matchups facing SB 2.5, unlike SB jam, and 22 is the pressure edge',()=>{
  const check=question('raise-sixes','6s6d',ftOpen,flop,{'ft-7965-SB-BB-R2p5':flop,[ftFourteen]:allIn,'ft-7965-SB-BB-RAI':allIn});
  check(0,[26.25,40.35,54.67,35.82,.65,5.73,18.42,18.1],['fold','fold','call','call','raise','raise','jam','jam']);
  check(1,[1.08,0,2.62,0,1.83,0,3.06,5.92,4.82,6],'raise',' 組');
  check(2,[0,11.98,3.62,11.84,6.38,11.6,5.13,11.15],'raise',' 組');
  check(3,[48.07,33.81,26.16,36.98],null,'%');
  check(4,[52.51,56.61,61.48,58.53],null,'%');
  check(5,[100,50,100,.16,100,.02,8.85,0,.02,0],'jam');
  check(6,[.22654,.18111,.07005,-.00036,-.10785],null,'bb');
  check(7,[.00035,-.01155,-.04084,-.07184,-.1166]);
});
test('AK prefers 5bb where AQ shoves, while two kings remove more K8o and K9o than aces',()=>{
  const check=question('raise-king','AsKd',ftOpen,flop);
  check(0,[0,100,39.24,100,0,0,35.12,.03],'raise');
  check(1,[100,0,60.72,0,100,100,.3,99.97],'jam');
  check(2,[.05794,-.00177,.02902,-.02395],null,'bb');
  check(3,[-.03662,-.06847,.07527,.03279]);
  check(4,[89.52,68.38,.01,67.87],'raise');
  check(5,[32.43,16.21,32.43,24.32,32.43],null,' 組');
  check(6,[-.00002,.00004,-.01868,.00185]);
  check(7,[-.10765,-.16875,-.39402,-.41988]);
});
test('98o and 98s remove the same 2.5bb K8o K9o hands, only offsuit raises to five',()=>{
  const check=question('raise-nine','9d8s',ftOpen,flop);
  check(0,[82.62,0,81.21,62.04,0,0],'raise');
  check(1,[8.98,8.98,6.64,6.64,29.67,29.67],null,' 組');
  check(2,[39.54,40.84,42.75,43.99,47.7,48.11,50.41,50.89],null,'%');
  check(3,[-.08582,-.09077,-.03041,-.01012,-.01809,-.06494],null,'bb');
  check(4,[.0028,.11496,-.01043,-.04449,.18618,.31301]);
  check(5,[.00308,.00416,-.00049,-.00053,.02267,.02371]);
  check(6,[0,0,0,0,94.76,.21],'jam');
  check(7,[-.07105,-.05193,-.01262,-.0154,.00033,-.01005]);
});

const shortButton='ft-17530-BTN-BB-R2',coverButton='ft-17531-BTN-BB-R2',smallPrice=[1,5.5,0,'',false];
test('4bb BB K9o has weaker kickers 33.54 percent vs BTN but 9.27 vs CO opening 2',()=>{
  const check=question('short-nine','Kd9h','ft-17530-CO-BB-R2',smallPrice,{[shortButton]:smallPrice});
  check(0,[31.36,32.67,48.83,41.67,19.81,25.66],['fold','fold','call','call','jam','jam']);
  check(1,[3.37,12,0,12,0,12,12,0,11.89,0],'raise',' 組');
  check(2,[22.22,60.3,34.26,9.37,239.54,179.78],null,' 組');
  check(3,[9.27,33.54,14.3,5.21],null,'%');
  check(4,[41.71,48.65,38.73,44.73,42.96,44.62,49.14,51.34],null,'%');
  check(5,[0,100,0,100,.12,100,99.96,17.01],'jam');
  check(6,[-.02176,.00766,-.06907,.01538,-.00279,.00512,.00078,-.00014]);
  check(7,[.0131,-.01629,-.00948,.00456]);
});
test('same BTN 2bb, 16bb BB pushes 22 through 88, calls all 99, pushes TT and raises KK to four',()=>{
  const check=question('cover-nine','9s9d',coverButton,smallPrice,{[shortButton]:smallPrice});
  check(0,[32.67,52.86,41.67,18.42,25.66,21],['fold','fold','call','call','jam','jam']);
  check(1,[1.34,100,92.84,100,.05,100,65.42,0,100,100],'jam');
  check(2,[12,9.35,6.84,2.16,0,0],'raise',' 組');
  check(3,[151.53,146.11,152.79,146.21],null,' 組');
  check(4,[17.92,18.59,15.71,12.31],null,'%');
  check(5,[.09096,.04123,-.03461,.03261,.05156]);
  check(6,[0,0,70.67,100,100],'raise');
  check(7,[.01489,.00982,.00021,-.03765,-.27154]);
});

const effectiveFour='ft-17530-CO-BB-R14',coJam='ft-17531-CO-BB-R4';
const eleven='ft-17530-BTN-BB-R11',extra='ft-17530-BTN-BB-R12',twelve='ft-17531-BTN-BB-R12';
const threeBack=refund=>[3,9.5,refund,'',true];
test('CO shoves 14 or 4, both BB seats call three for 9.5, but only the short BB risks elimination',()=>{
  const check=question('switch-four','5s4s',coJam,threeBack(0),{
    [effectiveFour]:threeBack(10),'br-as20-CO-R14-F-F':threeBack(10),'ft-7965-CO-BB-RAI':threeBack(0),
  });
  check(0,[14.34,10.59,48.72,33.03],'jam');
  check(1,[77.37,38.82,82.8,52.92],'call');
  check(2,[0,6,0,6,0,12,0,12,3.25,6],'jam',' 組');
  check(3,[5.1,2.41,2.41,5.1],null,' 個百分點');
  check(4,[37.22,37.69,38.8,38.45,35.87,35.42,32.85,34.82],null,'%');
  check(5,[0,100,31.1,100,0,92.12,0,100],'call');
  check(6,[.45461,.44288,.50785,.47642,.33569,.38684,.22342,.79294],null,'bb');
  check(7,[-.07032,.04913,-.00103,.06643,-.12774,.00001,-.25049,.00357]);
});
test('4bb short stack treats BTN 11 and 12 as equal price but a very different sample size',()=>{
  const check=question('switch-eight','9s8d',eleven,threeBack(7),{[extra]:threeBack(8),[effectiveFour]:threeBack(10)});
  check(0,[38.82,44.52,44.68],'call');
  check(1,[105931,217003,20],['jam','raise','jam'],' 次');
  check(2,[13.67,37.66,134.21,270.76],null,' 組');
  check(3,[10.19,13.91,11.86],null,'%');
  check(4,[38.89,38.22,38.1,41.92,41.47,41.32,36.45,39.24,38.95],null,'%');
  check(5,[100,.04,18.2,100,100,100,0,100,100],'call');
  check(6,[.01403,-.00405,.00325,.19601,.19234,.19965,-.04297,.12931,.10212]);
  check(7,[82.8,67.33,43.93,17.18,16.47,59.77],'call');
  check(8,[.00265,-.01927,.00307,-.03714,-.00465,.01959]);
});
test('BTN 11 into short BB and 12 into 16 put KJs at opposite prices, with a thin edge vs KQo at 16',()=>{
  const check=question('switch-jack','KhJh',twelve,[11,25.5,0,'',true],{[eleven]:threeBack(7)});
  check(0,[4.57,8.55,2.74,11.71],null,' 個百分點');
  check(1,[2.12,12,3.51,1.52,3.85,6,0,2.84],['raise','jam','raise','jam','raise','jam','raise','jam'],' 組');
  check(2,[23.63,22.14,4.22,10.14,4.22,10.14],null,' 組');
  check(3,[48.38,49.28,51.03,51.93,51.18,51.51,53.61,53.96],null,'%');
  check(4,[100,0,100,68.2,100,0,100,100],'call');
  check(5,[.68027,-.25196,.8301,-.00163,.8406,-.02245,.97973,.21187]);
  check(6,[0,100,0,100,0,100],'call');
  check(7,[-.11897,.05188,-.09392,.06713,-.19477,.06609]);
});

test('14bb SB vs BTN holds 99: folds to 2 with the covering BB, but never folds to 12',()=>{
  const check=question('small-button-nine','9h9c','ft-17531-BTN-SB-R2',[1.5,6,0,'BB',false],{
    'ft-17530-BTN-SB-R2':[1.5,6,0,'BB',false],
    'ft-17531-BTN-SB-R12':[11.5,26,0,'BB',true],
  });
  check(0,[9.51,9.51,2.57,12.63],null,' 個百分點');
  check(1,[79.39,0,99.86,52.89,99.43,99.59,100,.2,100,92.46],'jam');
  check(2,[.23293,-.04239,.18268,-.00017,.13866,.01151,.12133,-.01249,.15094,.00297]);
  check(3,[0,42,0,30,0,36],['raise','jam','raise','jam','raise','jam'],' 組');
  check(4,[18.59,.92,17.52,4.66,17.92,2.83],null,'%');
  check(5,[57.35,63.71,53.05,57.64,54.74,60.48],null,'%');
  check(6,[-.01444,.53264,-.00819,-.12112,-.00637,.18822]);
  check(7,[0,89.69,99.59,0,52.89,1.9],'jam');
});
test('SB A9s vs a 12bb BTN jam: only BB can match the last 2, A8s and A9o still fold',()=>{
  const check=question('small-button-ace','Ah9h','ft-17531-BTN-SB-R12',[11.5,26,0,'BB',true]);
  check(0,[99.93,.55,5.44,98.1,98.28,74.49,62.28,2.1],'call');
  check(1,[26,2,37,4],null,'bb');
  check(2,[6,9,3,3,8.45,5.63,3,4,3,4],'jam',' 組');
  check(3,[54.2,54.01,56.41,58.97,61.05,61.17],null,'%');
  check(4,[-.05817,-.05511,.19776,.52597,.74413,.80115]);
  check(5,[-.00035,.00022,.00009,-.00045,-.00046,-.00009,-.00008,.00025]);
});

test('A9o has higher equity vs the 16bb blind shove but pays 11 and can bust, while A7o calls the short blind',()=>{
  const check=question('nine-reopen','Ah9c','return-17312-CO-R2-F-F-R7',[5,15.5,0,'',true],{
    'return-17469-CO-R2-F-F-R13':[11,27.5,0,'',true],
  });
  check(0,[11.7,11.6,11.99,12,6.91,11.97,6.31,8.91,4.46,.12],'raise',' 組');
  check(1,[32.26,40],null,'%');
  check(2,[0,0,0,0,6,0,6,6,6,6,6,5.32],'jam',' 組');
  check(3,[9,0,9,.17,9,7.32,9,0,7,0,9,0,8.86,0],'jam',' 組');
  check(4,[46.37,51.42,43,50.47,39.84,49.43,37.43,47.18,51.27,54.36],null,'%');
  check(5,[7.06,12.49,11.78,10.49],null,' 個百分點');
  check(6,[.75753,-.00756,.44649,-.12532,.16153,-.23774,-.04774,-.50639,1.21615,.41238]);
  check(7,[11.7,1.65,11.99,0,6.91,0,.79,0,4.46,.12],'call',' 組');
});

test('Same CO ATs folds to BTN 11 but shoves over SB 12 and calls BB 13. The extra blind and better aces are separate',()=>{
  const check=question('ten-return','AsTs','return-17469-CO-R2-R11-F-F',[9,24.5,0,'',true],{
    'return-17469-CO-R2-F-R12-F':[10,26,0,'',false],
    'return-17469-CO-R2-F-F-R13':[11,27.5,0,'',true],
  });
  check(0,[36.73,38.46,40],null,'%');
  check(1,[9,0,0,9,3.55,.17,7.77,2.37,7.32,2.58,0,0],['jam','raise','jam','jam','raise','jam','jam','raise','jam','jam','raise','jam'],' 組');
  check(2,[28.96,8.62,9],null,'%');
  check(3,[46.31,52.77,55.75,58.1,56.76,59.29],null,'%');
  check(4,[46.31,55.75,56.76,43.31,53.43,54.36,49.62,58.31,60.86],null,'%');
  check(5,[9.52,12.95,12.49],null,' 個百分點');
  check(6,[-.00383,.60594,.71744,-.35423,.31923,.41238,.45772,.93957,1.44182]);
  check(7,[78.76,0,0,100,.01,0,0,0,0],'fold');
  check(8,[.00228,.00261,.00298,.00217,.00098]);
});
test('SB raises to 12 without shoving. CO folds 66, flats 77 to JJ and reraises QQ despite a narrow EV gap',()=>{
  const check=question('leave-one','7h7d','return-17469-CO-R2-F-R12-F',[10,26,0,'',false]);
  check(0,[2.29,.46,.91,6,6,6],'raise',' 組');
  check(1,[3.95,3.82,2.96,2.9,1.27,3.11,.42,0,0,0],'raise',' 組');
  check(2,[13.8,12.37,9.95,17.28,6.2,21.09],null,'%');
  check(3,[53.29,56.54,59.62,66.65,69.99,73.87],null,'%');
  check(4,[-.21603,.21784,.64041,1.59819,2.06412,2.64031]);
  check(5,[.02,99.66,99.99,99.83,99.86,2.54],'call');
  check(6,[0,0,0,.17,.14,97.46,98.08,100],'jam');
  check(7,[-.00874,-.00288,-.00462,-.00195,-.00052,.00031,.00011,.00017]);
  check(8,[-.13363,-.21603,.11769,-.04133,.21784,.38413,.06801,.64041,.55839]);
});

test('AJs clears 50% at the first BTN price and falls short at the second but calls only when it can keep 2bb',()=>{
  const check=question('button-return','AhJh','return-17312-CO-R2-R12-F-F',[10,26.5,0,'',true],{
    'return-17469-CO-R2-R11-F-F':[9,24.5,0,'',true],
  });
  check(0,[.3,4,3.89,4,1.42,8,6,6,11.7,11.6,4.46,.12],'raise',' 組');
  check(1,[37.74,36.73],null,'%');
  check(2,[.7,5.18,2.97,2.58,8.54,9,.06,2.22,9,9,2.55,3],'jam',' 組');
  check(3,[0,0,5.97,6,5.99,6,2.87,3,3.95,4.15,0,5.75],'jam',' 組');
  check(4,[50.76,49.62,56.14,55.73,61.87,59.94,63.98,67.35,42.52,40.58,45.19,43.31],null,'%');
  check(5,[14.39,9.52,15.68,10.74],null,' 個百分點');
  check(6,[-.29438,.45772,.63534,1.23639,1.72108,1.83084,1.29789,2.21873,-1.65146,-.71634,-1.19459,-.35423]);
  check(7,[0,4,3.89,4,1.42,8,6,6,0,0,0,0],'call',' 組');
});

test('SB 4 then BB fold costs CO two for ten either way but AA and AJs flat much more at a 14bb SB',()=>{
  const check=question('four-return','AdJd','return-17312-CO-R2-F-R4-F',[2,10,0,'',false],{
    'return-17469-CO-R2-F-R4-F':[2,10,0,'',false],
  });
  check(0,[6,6,6,6,6,6,.3,4,3.89,4,1.42,8],'raise',' 組');
  check(1,[3,3,.26,6,0,6,0,2.45,.09,.93],'raise',' 組');
  check(2,[3,3,1.47,9,1.87,3.27,1,3.23,6.21,3.44,2.88,8.06],'raise',' 組');
  check(3,[88.07,86.2,65.69,72.85,62.82,64.71,55.67,54.19,60.2,57.52,63.96,62.17],null,'%');
  check(4,[83.31,23.52,0,0,5.7,0,100,0,5.74,0,0,0],'call');
  check(5,[-.0625,.00259,.11469,.08413,.04309,.20236,-.31882,.06742,.13093,.27624,.62761,.4299]);
  check(6,[81.34,9.83,8.21,3.6],'call');
  check(7,[-.0274,.14037,.01054,-.0082]);
});
test('Q8s and T9s move over BB 5 while K6s does not follow the higher equity. CO faces SB 4 at the same table',()=>{
  const check=question('five-return','Qs8s','return-17469-CO-R2-F-F-R5',[3,11.5,0,'',false],{
    'return-17469-CO-R2-F-R4-F':[2,10,0,'',false],
  });
  check(0,[2.45,2.6,.99,1.66,.81,.37],'raise',' 組');
  check(1,[6,6,6,6,3,3,12,12,3.27,8.83,8.06,0],'raise',' 組');
  check(2,[.71,10.7,.06,9.03,.47,7.98,3.94,0],'raise',' 組');
  check(3,[38.84,42.23,38.68,41.4,38.27,40.29,37.07,39.1,35.66,37.1,37.06,40.64],null,'%');
  check(4,[.00866,.00596,.0241,.01875,.02709,-.01199,-.01836,-.00684,.05845,.01419,.13088,.18907]);
  check(5,[.03083,-.0061,.04489,.02406,.0438,-.00183,-.00071,-.03255,.08727,.06146,.08354,.20159]);
  check(6,[.02217,-.01206,.02079,.00531,.01671,.01016,.01765,-.02571,.02882,.04727,-.04734,.01252]);
  check(7,[84.06,62.07,89.78,83.44,56.4,55.71,36.81,4.35,68.71,98.98,0,89.81],'jam');
});

test('CO with one blind left can still fold A9o to BB 13 but A9s and ATo earn the call',()=>{
  const id='return-17469-CO-R12-F-F-R13';
  const check=question('last-ace','As9d',id,[1,27.5,0,'',true]);
  const here=Object.entries(nodes[id].hands);
  assert.equal(here.length,39);
  assert.deepEqual(here.filter(([,h])=>h.freq[0]>0).map(([h])=>h),['A9o']);
  const total=here.reduce((s,[,h])=>s+h.reach,0);
  assert.equal(+total.toFixed(4),78.5984);
  assert.equal(+(100*.3648*.4978/total).toFixed(2),.23);
  check(0,[3.04,28.66,19.33,20.75,12.03,9.75,80.15],'raise');
  check(1,[.36,1.15,2.32,2.49,1.44,.58,3.21],'raise',' 組');
  check(2,[6,.0004,.0004,3,.0003,.0003],'jam',' 組');
  check(3,[6.19,11.54,8.13,6.85,8,17.83,22.15],null,'%');
  check(4,[.7,2.17,1.24,.88,1.2,3.9,5.09],null,'bb');
  check(5,[-.01628,.70195,.29058,.13032,.1962,1.43638,2.15737]);
  check(6,[50.22,100,100,100,100,100,100],'call');
});

test('7bb BB cannot win the side pot and calls only AA. CO closing for one now keeps A9o vs SB',()=>{
  const id='return-17312-CO-R12-F-R13';
  const check=question('last-kings','KsKd',id,[6,22,1,'CO',true],{
    [id+'-F']:[1,28,0,'',true],
    'return-17469-CO-R12-F-F-R13':[1,27.5,0,'',true],
  });
  assert.deepEqual(Object.keys(nodes[id].hands).filter(h=>nodes[id].hands[h].freq[1]>0),['AA']);
  check(0,[22,22,10,12,1,0],null,'bb');
  check(1,[1,1.01,6,.17,6,1.01,3,.51],'jam',' 組');
  check(2,[66.09,18.86,18.37,10.19,15.33,17.42],null,'%');
  check(3,[2.1244,-4.76183,-4.84739,-6.04265,-5.27118,-5.0234]);
  check(4,[3,3,0,1.01,3,3,0,.51],'jam',' 組');
  check(5,[6.19,11.75,11.54,16.69,6.85,10.19,8,13.51,17.83,17.89,22.15,22],null,'%');
  check(6,[-.01628,.98903,.70195,1.83619,.13032,.536,.1962,1.13881,1.43638,1.47453,2.15737,2.31581]);
});

const afterOpen='return-17531-SB-R2p5-R',afterChip='return-7965-SB-R2p5-R';
test('same SB 11.5 for 29, KTo overtakes 50% approximate equity but no longer calls in FT',()=>{
  const check=question('return-ten','KsTd',afterOpen+'14',[11.5,29,0,'',true],{
    [afterChip+'14']:[11.5,29,0,'',true],
  });
  check(0,[.39,.39,1.74,3.42,6.38,11.6,3.16,4.14,3.06,5.92,.09,3.3],'raise',' 組');
  check(1,[12,0,12,12,6,.01,0,11.37,3.94,11.17],'jam',' 組');
  check(2,[9,0,28.6,45.77,0,11.59],'jam',' 組');
  check(3,[45.1,50.77,42.37,45.52,35.1,39.78,39.88,38.99,69.06,68.64,69.8,71.03],null,'%');
  check(4,[1.58,.79,-1.32,.07,8.53,8.74],null,'bb');
  check(5,[1.55946,.79404,-1.60156,-.77238,7.53321,9.41645],null,'bb');
  check(6,[-.37831,-1.02702,-1.7398,-2.1887,1.55675,2.59215]);
  check(7,[100,0,100,0,0,0,0,0,100,100,100,100],'call');
});

test('94s and 52s have near-identical showdown estimates but not the same 4bet decision',()=>{
  const check=question('return-fours','9h4h',afterOpen+'5',[2.5,11,0,'',false],{
    [afterChip+'5p62']:[3.12,12.24,0,'',false],
    [afterOpen+'14']:[11.5,29,0,'',true],
  });
  check(0,[.72,3.14,1.36,1.31,.57,3.85,1.57,1.12,.02,2.89,.68,3.77],'raise',' 組');
  check(1,[0,12,0,4.07,0,5.37,0,9.92,0,9.75,.3,7.44,.63,2.73],'raise',' 組');
  check(2,[33.94,33.77,34.16,34.1,33.67,33.08,33.8,34.27,35.58,36.2,34.15,34.14],null,'%');
  check(3,[.01518,.01512,-.03405,.05405,.45558,.24174],null,'bb');
  check(4,[81.4,0,53.82,0,2.8,0,91.83,0,99.98,.03,99.86,0],'call');
  check(5,[-.13077,-.128,-.15905,-.0715,.05046,-.04269]);
  check(6,[-.10831,-.07821,-.11908,-.05658,.12478,.00729]);
  check(7,[.05,.01,0,.77,99.97,73.77],'jam');
});

test('K6o puts in a fourth bet more often than K8o. Stopping at jam versus flat hides the option to fold',()=>{
  const check=question('return-six','Kc6h',afterOpen+'5',[2.5,11,0,'',false],{
    [afterOpen+'14']:[11.5,29,0,'',true],
  });
  check(0,[8.85,11.98,2.71,2.25,.9,3.28,11.6],'raise',' 組');
  check(1,[50.13,49.04,47.13,46.96,45.93,44.58,43.53],null,'%');
  check(2,[7.44,7.44,9.92,9.92,5.8,5.8,5.8,4.51],'raise',' 組');
  check(3,[.00226,-.02838,-.05697,-.05325,-.08349,-.07451,-.11088]);
  check(4,[.02874,.03008,.1203,.04932,.02253,.05343,.05234]);
  check(5,[.031,.0017,.06333,-.00393,-.06096,-.02108,-.05854]);
  check(6,[99.69,60.16,100,23.01,.01,.02,0],'jam');
  check(7,[8.82,7.21,2.71,.52,0,0,0],'jam',' 組');
  check(8,[-.74907,-.97502,-1.31162,-1.41875,-1.51436,-1.63822,-1.7398]);
});

const complete='return-17531-SB-C-R',completeChip='return-7965-SB-C-R';

test('rare completed K9s, KTs and KQs can all have 55% against the BB shove but only one usually calls',()=>{
  const id=complete+'14';
  const check=question('return-king','Kd9d',id,[13,29,0,'',true],{
    [completeChip+'14']:[13,29,0,'',true],
    [complete+'3']:[2,7,0,'',false],
  });
  const root=nodes['f17531-SB'];
  const initial=Object.values(root.hands).filter(h=>h.freq[1]>0);
  const follow=Object.values(nodes[id].hands);
  assert.deepEqual([initial.length,follow.length],[73,38]);
  assert.equal(+initial.reduce((s,h)=>s+h.reach*h.freq[1],0).toFixed(4),4.9872);
  assert.equal(+follow.reduce((s,h)=>s+h.reach,0).toFixed(4),4.4762);
  check(0,[2.05,.25,1.89,.13,3.42,.02,4,.09,4,.13,2.05,.1],'call',' 組');
  check(1,[6,.06,6,0,6,0,12,1.29,.26,7.02,0,3.48,.12,6.91],'jam',' 組');
  check(2,[50.23,55.13,51.83,57.35,51.86,58.57,54.99,58.52,49.05,54.66,46.06,52.01],null,'%');
  check(3,[1.4844,2.15753,2.27194,2.99549,1.3356,.52201],null,'bb');
  check(4,[-.43913,-.06259,.11003,.24862,-.40856,-.7236]);
  check(5,[100,0,100,.92,100,99.21,100,100,100,0,100,0],'call');
  check(6,[82.14,99.82,0,74.87,75.46,99.99],'call');
  check(7,[-.01757,-.03241,.13202,.00284,-.02144,-.03959]);
});

test('SB 64s versus Q4o after a limp, both 3bb and jam compared under the original payoffs',()=>{
  const check=question('return-suited','6s4s',complete+'3',[2,7,0,'',false],{
    [completeChip+'3']:[2,7,0,'',false],[complete+'14']:[13,29,0,'',true],
  });
  check(0,[4,.11,.2,.03,3.98,.07,3.32,.23,6.87,.3,8.38,.16],'call',' 組');
  check(1,[12,12,8.74,8.74,7.13,7.13,7.48,7.48],'raise',' 組');
  check(2,[38.21,41.84,40.45,43.97,37.53,40.09,36.05,38.3,46,50.45,44.65,49.36],null,'%');
  check(3,[.22189,.45427,.21954,.07058,-.00022,-.07565],null,'bb');
  check(4,[.01177,.07638,.0208,-.02195,-.02712,-.05761]);
  check(5,[-.1553,-.14413,-.17279,-.17777,-.01237,-.07905]);
  check(6,[100,99.98,98.59,100,100,99.89,100,0,.79,0,0,0],'call');
  check(7,[-2.51241,-2.42502,-2.74555,-3.10703,-2.02706,-2.48629]);
});

test('same limp and 3bb, KK and QQ pick 6bb in FT and 99 rarely pushes',()=>{
  const check=question('return-pair','QcQs',complete+'3',[2,7,0,'',false],{
    [completeChip+'3']:[2,7,0,'',false],
  });
  check(0,[2.16,.11,4.1,.11,2.98,.04,2.94,.08,4.17,.05,4.97,.03],'call',' 組');
  check(1,[6,6,6,6,6,5.47,6,.11,6,0,4.93,0],'raise',' 組');
  check(2,[82.04,82.56,77.78,78.68,74.36,75.71,71.03,72.68,67.11,70.32,57.35,63.8],null,'%');
  check(3,[-.44478,-.20433,-.00441,.12405,.17848,.28845],null,'bb');
  check(4,[.17502,.06048,-.03715,-.00615,-.0542,-.06432]);
  check(5,[-.0009,.03821,-.00974,-.01322,-.02846,.04766]);
  check(6,[100,100,.03,19.76,0,0],'raise');
  check(7,[0,0,0,0,21.44,39.92,99.46,24.67,91.49,.4,99.8,99.99],'jam');
});

test('on a 7bb big blind the deuce river awards both pots to CO, a blank holds the side for SB',()=>{
  const article=lessons.find(l=>l.id==='ft-last-kings');
  const spec=article.sections.find(s=>s.potStudy)?.potStudy;
  assert.equal(spec?.id,'ft-17312-CO-SB-R12');
  const trial=potData(spec);
  assert.deepEqual(trial.seats.map(p=>p.seat),['BB','CO']);
  assert.equal(trial.initial,3);
  for(const [index,final] of [[0,[0,13,22]],[1,[34,1,0]],[2,[0,35,0]]]){
    assert.deepEqual(settlePots(trial,trial.initial,index).players.map(p=>p.final),final);
  }
  assert.deepEqual(settlePots(trial,1,1).players.map(p=>p.final),[1,12,22]);
});

const overTwelve='return-17469-CO-R12-F-R16',overTwo='return-17469-CO-R2-F-R16';
test('16bb big blind versus SB 16, the same side pot but very different CO dead money and AJ exposure',()=>{
  const check=question('side-king','KhKd',overTwelve,[15,45,0,'CO',true],{
    [overTwo]:[15,35,0,'CO',true],
  });
  check(0,[35,45,40,6],null,'bb');
  check(1,[6,0,6,0,6,0,6,0,4,0,8,2.49,4,0,0,6.49],'raise',' 組');
  check(2,[0,6,0,0,0,0,.67,3.44,0,2.77,0,2.52,0,3.57,2.38,9.57],'jam',' 組');
  check(3,[1.19,6.57,2.38,13.13,2.38,13.13,1.79,9.85],'jam',' 組');
  check(4,[2.6,46.41,5.02,52.13,5.05,47.15,3.84,50.83],null,'%');
  check(5,[83.94,85.3,77.04,59.24,74.36,58.03,70.62,48.2,62.1,55.86,60.25,53.78,60.44,51.41],null,'%');
  check(6,[40,0,6,0,46,0,0,0,46],null,'bb');
  check(7,[3.84212,4.38877,2.55654,.43014,1.91518,.01848,1.34353,-1.62378,.24617,-.86681,-.04714,-1.30019,-.00561,-1.68274]);
  check(8,[100,100,100,100,100,38.42,100,0,100,0,61.18,0,94.19,0],'call');
  const lesson=lessons.find(l=>l.id==='ft-side-king');
  const spec=lesson.sections.find(s=>s.potStudy)?.potStudy;
  assert.equal(spec?.id,'ft-17469-CO-SB-R12');
  const game=potData(spec);
  assert.equal(game.initial,3);
  for(const [index,final] of [[0,[40,3,6]],[1,[0,49,0]],[2,[0,3,46]]]){
    assert.deepEqual(settlePots(game,3,index).players.map(p=>p.final),final);
  }
});

test('76o can gain raw equity when BB isolates larger. 5.5 exists only in the same stacks chip game',()=>{
  const check=question('limp-seven-six','7c6h',complete+'3',[2,7,0,'',false],{
    [completeChip+'3']:[2,7,0,'',false],[completeChip+'5p5']:[4.5,12,0,'',false],
  });
  assert.equal(nodes['ft-17531-SB-BB-C'].actions.some(a=>a.code==='R5.5'),false);
  check(0,[11.18,.07,9.35,.09,8.84,.2,4.97,.03,4.17,.05,4,.09,2.05,.25],'call',' 組');
  check(1,[6,0,6,0,0,5.67,0,11.94,4.79,7.1,6.7,5.22,7.43,4.56],'raise',' 組');
  check(2,[38.78,43.89,40.21,43.69,43.41,44.16,57.35,63.87,67.11,73.38,55.89,50.32,54.77,50.61],null,'%');
  check(3,[-.00043,-.01581,.07602,1.54802,2.91467,2.16538,1.48353],null,'bb');
  check(4,[-.01986,-.03638,-.00171,.39964,.56692,.50075,.20164]);
  check(5,[-.08885,-.29335,-.28165,3.67762,6.16901,1.24353,1.02077],null,'bb');
  check(6,[-.90946,-.80406,-.71938,.25643,.01315,.12305,.34591],null,'bb');
  check(7,[0,0,0,0,0,0,99.8,100,91.49,98.6,100,100,0,100],'jam');
});

test('98o is a five blind bluff. Count the folds, then compare K8o and K6o only against hands that call',()=>{
  const last=afterOpen+'5-R14';
  const check=question('call-five','9h8c',last,[9,29,0,'',true],{
    [afterOpen+'5']:[2.5,11,0,'',false],
  });
  const hands=Object.entries(nodes[last].hands);
  assert.equal(hands.length,17);
  assert.deepEqual(hands.filter(([,h])=>h.freq[1]>0).map(([k])=>k).sort(),['AA','AKo','AKs','JJ','QQ']);
  check(0,[9.92,7.44,9.75,7.74,2.49,12,4,5.37,4.1,4.07],'raise',' 組');
  check(1,[8.8214,7.2055,2.712,0,3.8508,2.8887,2.7823,.0016],'jam',' 組');
  check(2,[33.09,31.78,32.68,34.41,35.13,56.78,58.81,59.14,65.34,83.76],null,'%');
  check(3,[-1.35154,-1.48987,-1.36265,-1.05373,-.98965,2.00299,2.21535,1.60262,2.31233,4.90987]);
  check(4,[0,0,0,0,0,100,100,100,100,100],'call');
  check(5,[41.3,41.3,43.47,41.88,41.38,42.5,43.12],'fold',' 組');
  check(6,[61.78,61.78,62.98,62.11,58.34,58.99,59.34],'fold');
  check(7,[23.56,23.39,23.67,23.56,27.07,29.11,30.64],null,'%');
  check(8,[.031,.0017,.06333,-.00393,-.10831,.00729,.12478]);
});

const shortOver='return-17312-CO-R2-F-R13';
test('7bb BB faces CO 2 and SB 13. AJo mixes despite the larger single seat equity and cannot win the 12bb side',()=>{
  const check=question('side-jack','AdJc',shortOver,[6,17,6,'CO',true],{
    [overTwo]:[15,35,0,'CO',true],
  });
  check(0,[17,35,22,40,12,6],null,'bb');
  check(1,[0,0,5.74,0,6,0,10.04,0,9.51,2.91,1.48,0,11.66,0,7.33,3.9,5.13,1.74],'jam',' 組');
  check(2,[41.17,0,41.17,0,41.17,0,41.17,0,53.63,0,51.24,0],'jam',' 組');
  check(3,[26.36,0,26.37,0,29.49,0,29.46,0],null,'%');
  check(4,[56.45,55.12,58.68,57.39,56.94,54.35,59.96,58.44,60.19,54.93,58.23,51.43,55.03,48.37],null,'%');
  check(5,[.05304,-.83897,.39197,-.48082,.18091,-.96572,.51278,-.32009,.23503,-.96183,.07875,-1.44714,-.25647,-1.91333]);
  check(6,[32.05,0,100,0,99.99,0,100,0,100,0,98.38,0,0,0],'call');
  check(7,[100,100,100,56.63,100,0,100,0,98.38,0],'call');
});

test('CO closing against two SB shoves of 13 and 16 actually pays the same 11 for 28. ATo flips',()=>{
  const check=question('side-ten','AsTh',shortOver+'-F',[11,28,0,'',true],{
    [overTwo+'-F']:[11,28,3,'',true],[overTwelve+'-F']:[1,28,3,'',true],
  });
  check(0,[4.46,.12,11.7,11.6,11.99,12,.3,4,3.89,4,1.42,8],'raise',' 組');
  check(1,[19.24,3.97,62.17,7.25],'jam',' 組');
  check(2,[12.74,9.69,41.16,17.7],null,'%');
  check(3,[54.66,51.95,51.76,47.53,50.37,45.98,58.68,57.39,62.01,60.44,64.1,60.25],null,'%');
  check(4,[16.48,12.95,15.17,9.32],null,' 個百分點');
  check(5,[-.14509,.09311,-.68527,-.62253,-.85334,-.8299,.53274,.86584,1.15354,1.36027,1.6109,1.3262]);
  check(6,[0,.12,0,0,0,0,.3,4,3.89,4,1.42,8],'call',' 組');
  check(7,[23.57,47.53,53.78,60.25],null,'%');
  check(8,[2.3976,-.62253,6.84004,1.3262]);
});

test('SB facing a 4bet to 13 after raising to 4 pays the same but AJo folds only on the 14bb stack',()=>{
  const check=question('close-jack','AhJd','return-17312-CO-R2-F-R4-F-R13',[9,28,0,'',true],{
    'return-17469-CO-R2-F-R4-F-R13':[9,28,0,'',true],
  });
  check(0,[2,6.47,1.06,3.96,8.27,4.59,.35,3.04,2.49,4.36,4,4,3.84,10.75],'raise',' 組');
  check(1,[1,4.59,6,6,5.66,6,1.42,8,0,4,9.03,3.41],'jam',' 組');
  check(2,[12.16,23.29,11.27,10.85],'jam',' 組');
  check(3,[35.45,36.3,32.87,16.91],null,'%');
  check(4,[46.24,43.49,49.02,46.54,45.82,40.14,48.58,43.46,50.48,47.68,52.94,50.41,33.87,34.36],null,'%');
  check(5,[-.0949,.32204,.30562,.66217,-.13943,-.04713,.25737,.3105,.72092,.82265,1.13795,1.13276,-2.46114,-.82211]);
  check(6,[.06,100,100,100,0,1.73,100,100,100,100,100,100,0,0],'call');
  check(7,[0,6.47,1.06,3.96,0,.08,.35,3.04,2.49,4.36,4,4,0,0],'call',' 組');
});

test('calling the CO shove with K2o at 29.57% fails. Q8s leaves more BB folds and lower equity than K8s',()=>{
  const check=question('close-deuce','Kd2s','return-17469-CO-R2-F-F-R5-R13',[8,27.5,0,'',true],{
    'return-17469-CO-R2-F-R4-F-R13':[9,28,0,'',true],
  });
  check(0,[.06,9.03,.47,7.98,.71,10.7,3.02,5.22,1.59,2.05,4.36,11.78,4,4],'raise',' 組');
  check(1,[.56,.8,2.06,1.52,.56,.55,2.33,2.17],'jam',' 組');
  check(2,[28.93,29.57,29.65,30.18,32.61,32.95,33.76,34.15,35,35.34,47.68,47.9,50.41,50.6],null,'%');
  check(3,[-1.45928,-1.30459,-1.38405,-1.22595,-.8876,-.64905,-.77192,-.52407,-.64734,-.39447,.82265,1.2475,1.13276,1.56614]);
  check(4,[0,0,0,0,0,0,0,0,0,0,100,100,100,100],'call');
  check(5,[60.52,42.83,58.61,42.78,58.61,42.78,58.61,42.78],'call',' 組');
  check(6,[51.75,54.26,50.9,51.51,50.63,51.04,50.8,51.47],'fold');
  check(7,[30.56,27.66,30.45,29.58,30.9,30,30.81,29.85],null,'%');
  check(8,[.08727,.06146,.03083,-.0061,.0438,-.00183,.04489,.02406]);
});

const fourCO='return-17530-CO-R2-F-F-R4',fourBTN='return-17530-BTN-R2-F-R4';
const fourLive='return-17531-BTN-R2-F-R4',coverBTN='return-17531-BTN-R2-F-R12';
const payTwo=[2,9.5,0,'',true],playTwo=[2,9.5,0,'',false],payTen=[10,25.5,0,'',true];

test('K8o can close for 2bb twice but folds to the live 3bet offering the same pot',()=>{
  const check=question('close-king-eight','Ks8d',fourCO,payTwo,{[fourBTN]:payTwo,[fourLive]:playTwo});
  for(const [id,k] of [[fourCO,38],[fourBTN,36]]){
    const hands=Object.values(nodes[id].hands);
    assert.equal(hands.length,k);
    assert.ok(hands.every(h=>h.freq[1]===1));
  }
  check(0,[3.37,12,8.64,12,10.69,12,12,3.31,4.83,12,.81,2.84,2.26,4,1.46],'raise',' 組');
  check(1,[6,6,.02,6,6,6,0,12,0,12,12,12],'jam',' 組');
  check(2,[33.31,36.55,42.8,34.4,39.25,43.65,39.44,43.47,43.13,42.04,45.48,44.88,36.16,38.58,43.01],null,'%');
  check(3,[100,100,0,100,100,8.59,100,100,16.32,100,100,0,100,100,5.59],'call');
  check(4,[.35075,.51582,-.0658,.39904,.63103,-.00572,.63246,.89626,.02122,.7264,.97597,.08481,.45805,.60836,.03406]);
  check(5,[0,0,83.13,100,94.41],'jam');
  check(6,[-.17504,-.08029,.03062,.13024,.04106]);
});

test('T9o can call the live raise while 99 would remove precisely the folds to a shove',()=>{
  const check=question('close-ten-nine','Tc9h',fourLive,playTwo,{[coverBTN]:payTen});
  check(0,[6,0,6,0,0,0,0,6,0,6,3.9,0,3.59,0,12,0],['raise','jam','raise','jam','raise','jam','raise','jam','raise','jam','raise','jam','raise','jam','raise','jam'],' 組');
  check(1,[43.65,45.14,41.28,42.57,41.87,40.49,41.23,40.05,42.8,43.2,40.89,41.36],null,'%');
  check(2,[8.59,.48,19.29,86.31,0,98.32],'call');
  check(3,[1.03,.04,1.32,1.86,0,.32],'call',' 組');
  check(4,[-.00572,-.00495,-.00299,.00437,-.0658,.11903]);
  check(5,[-.8695,-1.20829,-1.45576,-1.54191,-1.11295,-1.53697]);
  check(6,[98.18,90.4,100.24,97.5],'fold',' 組');
  check(7,[64.8,61.87,65.61,66.68],'fold');
});

test('A6o leaves seven A6o opponents and its three alternatives are virtually tied',()=>{
  const check=question('close-ace-five','As5d',fourLive,playTwo,{[coverBTN]:payTen});
  check(0,[4,.26,.74,12,2.84,3.27,2.49,4.83],'raise',' 組');
  check(1,[39.1,.66,99.98,19.82,0,16.23,.96,16.32],'call');
  check(2,[60.9,99.34,.02,53.68,100,83.77,99.04,83.13],'jam');
  check(3,[2.44,.26,0,6.44,2.84,2.74,2.46,4.02],'jam',' 組');
  check(4,[3,3,3,3,9,9,9,9,9,7,9,9],null,' 組');
  check(5,[.31775,.30695,.09377,.00034,.13024,.08198,.06394,.03062]);
  check(6,[.00339,.03177,-.01459,.00091,.04543,.01289,.01458,.0094]);
  check(7,[.54004,.24542,.25987,-.25977,-.27505,-.42988,-.53423,-.63536]);
});

test('BTN calls A8s only against BB, despite a better price after SB receives 2bb back',()=>{
  const check=question('close-ace-eight','Ah8h','return-17531-BTN-R2-R14-F',[10,26,2,'',true],{
    [coverBTN]:payTen,'return-17530-BTN-R2-R12-F':[10,26,0,'',true],
  });
  check(0,[38.46,39.22],null,'%');
  check(1,[5.98,6,3.17,6,0,0,4.86,6,0,6,8.21,0,0,0,0,9,0,12,0,4],'jam',' 組');
  check(2,[35.24,24.75,18,53.04,116.24,240.51],null,' 組');
  check(3,[30.32,10.29,15.49,22.05],null,'%');
  check(4,[42.31,51.97,45.46,54.55,43.76,52.36,49.7,59.57,53.62,62.24,59.9,64.27],null,'%');
  check(5,[0,100,0,100,0,100,96.97,100,100,100,100,100],'call');
  check(6,[-.91712,.25987,-.54937,.54004,-.75385,.24542,.01239,1.17901,.5706,1.54165,1.40613,1.80084]);
  check(7,[6,3.16,4,4,.99,0,2.15,0,0,4,0,.74,0,.26],'raise',' 組');
  check(8,[.48683,.75703,1.22301,1.20134,-1.71081]);
});
