import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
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
