import test from "node:test";
import assert from "node:assert/strict";
import {stories} from "./study/content/archive/stories.js";
import {boardText} from "./study/notation.js";

test("each case points to its original Threads post", () => {
  assert.equal(new Set(stories.map(s => s.id)).size, stories.length);
  for (const s of stories) {
    assert.match(s.source, /^https:\/\/www\.threads\.com\/@a00012025\/post\/[\w-]+$/);
  }
});

function check(id, finding, values) {
  const s = stories.find(x => x.id === id);
  assert.ok(s, id);
  assert.match(s.feedback, finding);
  const actual = Object.fromEntries(s.sections.find(x => x.chart).chart.rows);
  for (const [label, expected] of Object.entries(values)) {
    assert.ok(Math.abs(actual[label] - expected) < 0.0005, label);
  }
}

test("EV comparisons distinguish the forgone alternative from absolute hand strength", () => {
  check("squeeze", /跟注.*0\.25bb/, {call: 0.25 - 0.08, squeeze: 0.10 - 0.08});
});

test("66 back jam uses conditional equity and weights fold combos against 26 calls", () => {
  const ev = n => (n * 15.5 + 26 * (55.5 * 0.2955 - 23)) / (26 + n);
  assert.ok(ev(11)<0 && ev(12)>0);
  check("back-jam", /11\.07/, {"8 組": ev(8), "11 組": ev(11), "12 組": ev(12)});
});

test("comparison labels stay paired with original stage, position and depth", () => {
  check("short-ace", /UTG.*ATs.*HJ.*A4s/, {"9bb": 14.1, "14bb": 12.6});
});
test("postflop case studies require heads up play",()=>assert.ok(!stories.some(s=>s.tags.includes("多人池"))));

import reports from "./study/flops-data.json" with {type:"json"};
import nodes from "./study/nodes.json" with {type:"json"};

test("postflop stories use only ChipEV and distinguish group means from individual leads", () => {
  for (const s of stories.filter(s=>s.tags.some(t=>["Flop","Turn"].includes(t)))) {
    assert.ok(s.tags.includes("Chip EV"),s.id);
    assert.doesNotMatch(JSON.stringify(s),/ICM|PKO|決賽桌/i);
  }
  const means={}, peaks={};
  for (const d of [20,30,50]) {
    const group=reports[d+"-HJ-bb"].groups.pairLow;
    means[d+"bb"]=group.bet;
    peaks[boardText(group.max.board)+" · "+d+"bb"]=group.max.bet;
  }
  check("donk", /30bb.*1\.80%/, means);
  const charts=stories.find(s=>s.id==="donk").sections.filter(s=>s.chart);
  assert.deepEqual(Object.fromEntries(charts[1].chart.rows),peaks);
});

test("two pair compares the same raise and call in the LJ ChipEV tree",()=>{
  const n=nodes["c30-LJ-Ad6s2h-XB"];
  assert.equal(n.mode,"ChipEV");
  const ev=(h,a)=>n.hands[h].ev[n.actions.findIndex(x=>x.code===a)];
  const values=Object.fromEntries(["A6o","A2o","62s"].map(h=>[h,+(ev(h,"R5.05")-ev(h,"C")).toFixed(3)]));
  check("two-pair", /62s.*0\.38bb/, values);
});

test("the two squeeze candidates make second and top pair on 8-5-2",()=>{
  const lesson=stories.find(s=>s.id==='squeeze');
  const board=lesson.sections.at(-1).paragraphs.join(' ');
  assert.match(board,/K5o[^。]*中對/);
  assert.match(board,/K8o[^。]*頂對/);
  assert.doesNotMatch(board,/底對/);
});

import {showdownRates} from "./study/runout.js";
import {suitDecisions} from "./study/suit-decisions.js";

function chartRows(id,index,unit) {
  const chart=stories.find(x=>x.id===id).sections.filter(s=>s.chart)[index]?.chart;
  assert.ok(chart,id+" missing comparison "+(index+1));
  assert.equal(chart.unit,unit);
  return chart.rows;
}
const percent=v=>+(100*v).toFixed(1);

test("the opener compares a call to folding while BTN compares getting called to collecting 4.5bb",()=>{
  const stacks=[9,14],pot=stack=>2*stack+2.5;
  assert.deepEqual(chartRows("short-ace",1,"%"),stacks.flatMap(stack=>[
    [stack+"bb · HJ 跟注全下",percent((stack-2)/pot(stack))],
    [stack+"bb · BTN 希望對手跟注",percent((stack+4.5)/pot(stack))],
  ]));
  assert.deepEqual(chartRows("short-ace",2,"bb"),[
    ["全部棄牌",2+2.5],...stacks.map(stack=>[stack+"bb 被跟注",+(.55*pot(stack)-stack).toFixed(3)]),
  ]);
});

test("K8o versus the actual T♠️9♠️ counts each spade only once and removes the eight of spades",()=>{
  const equity=board=>showdownRates(board,"Kh8s",["Ts9s"])[0];
  assert.deepEqual(chartRows("squeeze",1,"%"),[["翻牌",percent(equity("5s8c2c"))],["轉牌",percent(equity("5s8c2c7s"))]]);
  const riverCards=[..."23456789TJQKA"].flatMap(rank=>[..."cdhs"].map(s=>rank+s))
    .filter(c=>!"5s8c2c7sKh8sTs9s".includes(c));
  const spades=riverCards.filter(c=>c[1]==="s").length;
  const nonSpade=ranks=>riverCards.filter(c=>c[1]!=="s"&&ranks.includes(c[0])).length;
  assert.deepEqual(chartRows("squeeze",2," 張"),[
    ["黑桃",spades],["其餘 6、J",nonSpade("6J")],["其餘 T、9",nonSpade("T9")],
    ["K8 仍贏",44*equity("5s8c2c7s")],
  ]);
});

test("a small squeeze precedes a possible fold, and one percentage point of showdown equity can reverse the result",()=>{
  assert.deepEqual(chartRows("back-jam",1,"%"),[
    ["45bb 非全下 3bet",7.2],["45bb 推",2.1],["30bb 非全下 3bet",.7],["30bb 推",8.8],
  ]);
  const paid=23,folds=12,calls=26;
  const threshold=(calls*paid-folds*15.5)/(calls*55.5);
  assert.ok(.2855<threshold&&threshold<.2856);
  assert.deepEqual(chartRows("back-jam",2,"bb"),[28.55,29.55,30.55].map(q=>[
    q+"%",+((folds*15.5+calls*(q/100*55.5-paid))/(folds+calls)).toFixed(3),
  ]));
});

test("766 and 322 isolate individual showdowns on exact two-heart boards reachable at 50bb",()=>{
  const hj=nodes["c50-HJ"],bb=nodes["c50-BB-HJ"];
  assert.equal(bb.parent,"c50-HJ");
  assert.equal(hj.gametype,reports["50-HJ-bb"].tree);
  assert.equal(hj.hands.KQs.freq[hj.actions.findIndex(a=>a.code==="R2.3")],1);
  for(const h of ["87s","98s","54s","A2s"])assert.ok(bb.hands[h].freq[bb.actions.findIndex(a=>a.code==="C")]>0);
  const group=reports["50-HJ-bb"].groups.pairLow;
  assert.equal(group.min.bet,0);
  assert.deepEqual(chartRows("donk",2,"%"),["8c7c","9c8c"].flatMap(h=>{
    const eq=showdownRates(group.max.board,h,["KsQs","KhQh"]);
    return [[h[0]+h[2]+" 對黑桃",percent(eq[0])],[h[0]+h[2]+" 對紅心",percent(eq[1])]];
  }));
  assert.deepEqual(chartRows("donk",3,"%"),["Ac2c","5c4c","8c7c","9c8c"].map(h=>[
    boardText(h),percent(showdownRates(group.min.board,h,["KsQs"])[0]),
  ]));
});

test("remove both BB cards, then weight LJ's AK through AJ by the exact flop price",()=>{
  const source="c30-LJ-Ad6s2h-X",index=nodes[source].actions.findIndex(a=>a.code==="R1.9");
  const highA=suitDecisions(source).filter(x=>/^A.[KQJ]/.test(x.combo));
  const response=nodes[source+"B"],small=response.actions.findIndex(a=>a.code==="R5.05");
  const big=response.actions.findIndex(a=>a.code==="R7.1"),call=response.actions.findIndex(a=>a.code==="C");
  const bottom=response.hands["62s"];
  assert.equal(+(bottom.ev[small]-bottom.ev[big]).toFixed(3),.009);
  const reverse=suitDecisions(source+"B","A6o").find(x=>x.combo==="Ac6d");
  assert.ok(reverse.freq[small]>.88&&reverse.ev[small]<reverse.ev[call]);
  assert.equal(+(reverse.ev[small]-reverse.ev[call]).toFixed(3),-.013);
  const rows=["As6h","As2d","6c2c"].map((h,i)=>{
    const remaining=highA.filter(x=>!x.combo.includes(h.slice(0,2))&&!x.combo.includes(h.slice(2)));
    assert.equal(remaining.length,[24,24,36][i]);
    return [boardText(h),+remaining.reduce((total,r)=>total+r.reach*r.freq[index],0).toFixed(2)];
  });
  assert.deepEqual(chartRows("two-pair",2," 組"),rows);
});

test("on the turn the frequency of a second barrel does not imply the frequency of 5.2bb",()=>{
  const n=nodes["c30-LJ-Ad6s2h9c-X"];
  assert.deepEqual([n.actor,n.line[1],n.line[2],n.pot],["LJ","X-R1.9-C","X",9.5]);
  const hero="As2d",index=n.actions.findIndex(a=>a.code==="R5.2");
  const exposure=["AKo","QJo"].map(h=>suitDecisions("c30-LJ-Ad6s2h9c-X",h)
    .filter(x=>!x.combo.includes(hero.slice(0,2))&&!x.combo.includes(hero.slice(2)))
    .reduce((sum,x)=>sum+x.reach*x.freq[index],0));
  assert.deepEqual(exposure.map(x=>+x.toFixed(2)),[.61,1.60]);
  assert.deepEqual(chartRows("two-pair",3,"%"),["AKo","QJo"].flatMap(h=>{
    const rate=code=>n.hands[h].freq[n.actions.findIndex(a=>a.code===code)];
    return [[h+" 全尺寸",percent(1-rate("X"))],[h+" 5.2bb",percent(rate("R5.2"))]];
  }));
});

test("each Threads figure is reachable in the printed article and its Markdown copy",async()=>{
  const {articleById}=await import("./study/course/library.js");
  const {readingPage}=await import("./study/reader.js");
  const {studyText}=await import("./study/documents.js");
  for(const old of stories){
    const entry=articleById.get(old.id),{lesson}=entry;
    assert.equal(entry.kind,"history");
    const html=readingPage(lesson,entry),md=studyText("/study/lesson/"+lesson.id);
    const charts=lesson.sections.flatMap(s=>s.chart||[]);
    assert.equal(html.match(/<figure\b/g)?.length,charts.length+lesson.sections.filter(s=>s.range).length+lesson.sections.filter(s=>s.comparison).length,lesson.id);
    for(const {chart} of old.sections.filter(s=>s.chart))assert.ok(charts.some(c=>c.label===chart.label),old.id);
    assert.ok(charts.every(chart=>md.includes(chart.label)&&md.includes(chart.insight)),lesson.id);
    assert.ok(html.includes(lesson.source)&&md.includes(lesson.source),lesson.id);
  }
});
