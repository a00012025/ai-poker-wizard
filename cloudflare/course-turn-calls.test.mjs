import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from './study/course/turn/index.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {rangeData} from './study/course/range-data.js';
import {jointDeal} from './study/deal-mass.js';
import nodes from './study/data.js';
import suits from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

function segment(id,key){
  const lesson=lessons.find(l=>l.id===id);
  const part=lesson.sections.find(s=>s.range?.ids.includes(key));
  assert.ok(part,id+' should show '+key);
  return part;
}

// Sum visible and sub-threshold physical responses independently of the
// reader’s cached class frequencies, including the bettor's two blockers.
function replies(key,hero){
  const {actions,rows}=suits[key];
  const result=JSON.parse(rows).map(([c,w,,...values])=>[c,w,...values.slice(0,actions.length).map(f=>f/100000)]);
  return result.concat(thin[key].rows).filter(([c])=>!c.includes(hero.slice(0,2))&&!c.includes(hero.slice(2)))
    .map(([c,w,...mix])=>({c,w,f:Object.fromEntries(actions.map((a,i)=>[a,mix[i]]))}));
}

test('四條 K，拿 A8 或 AQ 要比 Q 踢腳會跟多少，不能直接用過牌的 Q 當作跟注',()=>{
  const tree='c30-BTN-KhKdKc-X-vs-R1p9-C-Ks-X-vs-R5p2';
  const part=segment('branch-turn-kings-nuts',tree);
  assert.equal(nodes[tree].actor,'BB');
  assert.equal(part.range.hand,'QJo');
  const paid=['Ac8d','AcQd'].map(hero=>{
    const all=replies(tree,hero);
    const queens=all.filter(r=>r.c.includes('Q')&&!r.c.includes('A'));
    const total=all.reduce((n,r)=>n+r.w,0);
    const called=queens.reduce((n,r)=>n+r.w*r.f.C,0);
    return called/total;
  });
  assert.ok(paid[0]>paid[1]);
  const sections=lessons.find(l=>l.id==='branch-turn-kings-nuts').sections;
  const {comparison}=sections[sections.indexOf(part)+1];
  assert.deepEqual(comparison.rows.slice(0,2).map(([,values])=>values[0]),paid);
  assert.deepEqual(comparison.rows.map(([,values])=>values.map(p=>Math.round(1000*p)/10)),
    [[32.4,29.2],[26.7,34.1],[34.9,21.5]]);
  const call=nodes[tree].actions.findIndex(a=>a.code==='C');
  assert.ok(nodes[tree].hands.QJo.freq[call]>.96&&nodes[tree].hands.Q9o.freq[call]<.47);
});

test('A724 比較 50bb 和 80bb 的價值下注，從 BB 過牌後的回應看 CO 能留下哪些牌',()=>{
  const ip='srp80-co-bb-As7d2c-X-vs-R2-vs-R7p55-C-4h-X';
  const shallow=ip.replace('80','50')+'-vs-R7';
  const deep=ip+'-vs-R17p6';
  const same=ip+'-vs-R7';
  const part=segment('ace-four-raise',deep);
  assert.deepEqual(part.range.ids,[shallow,same,deep]);
  assert.deepEqual(part.range.ids.map(k=>[nodes[k].actor,nodes[k].line[2]]),[['BB','X-R7'],['BB','X-R7'],['BB','X-R17.6']]);
  assert.equal(nodes[deep].pot,38.8);
  const index=nodes[deep].actions.findIndex(a=>a.code==='C');
  assert.deepEqual(['ATo','ATs','A9o'].map(k=>Math.round(nodes[deep].hands[k].freq[index]*1000)),[875,844,707]);
  const small=replies(same,'Ad7h');
  assert.equal(Math.round(1000*small.reduce((s,r)=>s+r.w*r.f.C,0)/small.reduce((s,r)=>s+r.w,0)),485);
  assert.deepEqual(['ATo','ATs','A9o'].map(k=>Math.round(nodes[same].hands[k].freq[index]*1000)),[991,990,1000]);
  const legal=replies(deep,'Ad7h');
  const reach=legal.reduce((s,r)=>s+r.w,0);
  const share=legal.reduce((s,r)=>s+r.w*r.f.C,0)/reach;
  assert.equal(Math.round(share*1000),340);
});

test('四張黑桃，BTN 持有 J♠️ 時，BB 可以用來跟 6.65bb 的同花要重新計算',()=>{
  const root='c30-BTN-Ks7s2s-X-vs-R1p15-C-As-X';
  const [small,large]=['R1p6','R6p65'].map(p=>root+'-vs-'+p);
  const part=segment('branch-turn-suits-queen',large);
  assert.deepEqual(part.range.ids,[small,large]);
  assert.deepEqual(part.range.ids.map(k=>[nodes[k].actor,nodes[k].line[2]]),[['BB','X-R1.6'],['BB','X-R6.65']]);
  const calls=(k,hero,pick)=>replies(k,hero).filter(r=>pick(r.c)).reduce((n,r)=>n+r.w*r.f.C,0);
  const jack=c=>c.includes('Js');
  assert.equal(calls(large,'QsJs',jack),0);
  assert.ok(calls(large,'Qs8c',jack)>0);
  const ten=c=>c.includes('Ts');
  assert.ok(calls(small,'QsJs',ten)<calls(large,'QsJs',ten));
  const noSpade=c=>!c.includes('s');
  const three=c=>c.includes('3s')&&!c.replace('3s','').includes('s');
  const freq=(key,pick)=>{
    const denom=replies(key,'QsJs').filter(r=>pick(r.c)).reduce((n,r)=>n+r.w,0);
    return Math.round(1000*calls(key,'QsJs',pick)/denom);
  };
  assert.deepEqual([small,large].map(k=>freq(k,noSpade)),[649,170]);
  assert.equal(freq(large,three),997);
  const lesson=lessons.find(l=>l.id==='branch-turn-suits-queen');
  const group=lesson.sections.find(s=>s.comparison?.rows.some(([,v])=>Math.round(v[0]*1000)===649));
  assert.ok(group);
  assert.deepEqual(group.comparison.rows.map(([,v])=>v.map(f=>Math.round(f*1000))),[
    [587,994],[989,997],[988,353],[649,170]
  ]);
});

test('UTG 在 K72 轉 A 打兩倍池，照顧到拿價值與詐唬兩端，三倍池無回應不可混算',()=>{
  const wager='srp80-utg-bb-Ks7d2h-X-X-Ac-X-vs-R12p2';
  const part=segment('core-turn-king-queens',wager);
  assert.deepEqual(part.range.ids,[wager]);
  assert.equal(nodes[wager].pot,18.3);
  const frequency=(hero,key,code,allCalls=false)=>{
    const data=replies(wager,hero);
    const target=data.filter(({c})=>[c[0],c[2]].filter(r=>'AK72'.includes(r)).join('')===key);
    const sum=rows=>rows.reduce((s,r)=>s+r.w*(allCalls?r.f.C:1),0);
    return Math.round(1000*target.reduce((s,r)=>s+r.w*r.f[code],0)/sum(allCalls?data:target));
  };
  assert.deepEqual(['A','K'].map(r=>frequency('AhKh',r,'C',true)),[546,268]);
  assert.equal(frequency('5s5h','7','F'),939);
  assert.equal(frequency('5s5h','K','F'),605);
});

test('7652 由 BB 連打，BTN 拿 A♠️8♠️ 對全下能跟，不能把 14 張勝張直接計成棄牌收益',()=>{
  const lead='c30-BTN-7d6c5c-vs-R1p9-C-2h';
  const jam=lead+'-vs-RAI',bet=lead+'-vs-R7p9';
  const section=segment('branch-turn-seven-king',jam);
  assert.deepEqual(section.range.ids,[bet,jam]);
  assert.deepEqual([bet,jam].map(k=>[nodes[k].actor,nodes[k].pot]),[['BTN',17.4],['BTN',35.5]]);
  const withEight=replies(jam,'Qh7h').find(r=>r.c==='As8s');
  assert.ok(withEight.f.C>0.9);
  const draw=replies(jam,'Qh7h').find(r=>r.c==='Ts8h');
  assert.equal(draw.f.C,0);
  assert.equal(replies(bet,'Qc7c').find(r=>r.c==='Ts8h').f.C,1);
  const board=nodes[jam].board;
  const heroes=['As8s','Ts8h'];
  assert.deepEqual(Array.from(showdownRates(board,'Qh7h',heroes),p=>Math.round(p*44)),[30,30]);
  const invested=nodes[jam].pot-nodes[lead].pot;
  const pool=jointDeal(jam).find(p=>p.pos==='BB').rows;
  const metrics=heroes.map(h=>{
    const legal=pool.filter(r=>!r.combo.includes(h.slice(0,2))&&!r.combo.includes(h.slice(2)));
    const rates=showdownRates(board,h,legal.map(r=>r.combo));
    const eq=legal.reduce((s,r,i)=>s+r.reach*rates[i],0)/legal.reduce((s,r)=>s+r.reach,0);
    return [Math.round(eq*1000),Math.round(100*(eq*(nodes[jam].pot+invested)-invested))];
  });
  assert.deepEqual(metrics,[[442,118],[275,-911]]);
});

test('A724 大盲超池遇上 CO 全下，不能把所有 54 直接算成棄牌',()=>{
  const k='srp80-co-bb-As7d2c-X-vs-R2-vs-R7p55-C-4h-vs-R26p5-vs-RAI';
  const section=segment('ace-four-raise',k);
  assert.equal(nodes[k].actor,'BB');
  assert.equal(section.range.hand,'54s');
  const combos=replies(k,'AcKd').filter(r=>r.c[0]==='5'&&r.c[2]==='4');
  assert.ok(combos.length>1);
  const fold=combos.reduce((s,r)=>s+r.w*r.f.F,0)/combos.reduce((s,r)=>s+r.w,0);
  assert.equal(Math.round(fold*1000),997);
  const full=replies(k,'AcKd');
  const turns=full.reduce((s,r)=>s+r.w*r.f.C,0);
  const eq=showdownRates(nodes[k].board,'AcKd',full.map(r=>r.c));
  assert.equal(Math.round(1000*turns/full.reduce((s,r)=>s+r.w,0)),475);
  assert.equal(Math.round(1000*full.reduce((s,r,i)=>s+r.w*r.f.C*eq[i],0)/turns),123);
});

test('翻牌過牌加注，轉 K 過牌跟注，A9s 的 8☘️ 不能同時計成同花和分池',()=>{
  const id='xr-Kd-X-vs-R4';
  const part=segment('core-turn-xrc',id);
  const results=(hero,opponent)=>riverOutcomes(nodes[id].board,hero,opponent);
  const wins=deals=>deals.filter(r=>r.result>0).length;
  const ties=deals=>deals.filter(r=>r.result===0).map(r=>r.card).sort();
  const spades=results('As9s','9h8d'),clubs=results('Ac9c','9h8d');
  assert.deepEqual([wins(spades),ties(spades)],[0,['8c','8h','8s']]);
  assert.deepEqual([wins(clubs),ties(clubs)],[9,['8h','8s']]);
  assert.equal(clubs.find(r=>r.card==='8c').result,1);
  assert.deepEqual(['As9s','Ac9c'].map(h=>wins(results(h,'Jc8d'))),[34,35]);
  const value=part.paragraphs.find(p=>p.includes('9❤️8🔷'));
  assert.match(value,/8☘️/);
  assert.match(value,/[兩二2]張[^。]*平分/);
});

test('765 轉 9☘️，面對 20bb 大盲的領打，A☘️6♠️ 必須扣掉會讓 T🔷8☘️ 成同花順的 7☘️',()=>{
  const id='c20-BTN-7d6c5c-XB-C-9c-vs-R4p55';
  const part=segment('turn-depth-lead',id);
  const outcomes=riverOutcomes(nodes[id].board,'Ac6s','Td8c');
  assert.equal(outcomes.filter(r=>r.result>0).length,7);
  const special=outcomes.find(r=>r.card==='7c');
  assert.equal(special.result,-1);
  assert.equal(special.villain.category,8);
  const value=part.paragraphs.find(p=>p.includes('T🔷8☘️'));
  assert.match(value,/7☘️[^。]*同花順/);
  assert.match(value,/[七7]張/);
});

test('翻牌雙過，總共十二組 98o 只留約 0.01 組的是 BTN，不是開頭的 BB',()=>{
  const n=nodes['c30-BTN-7d6c5c-X'];
  const remain=n.hands['98o'].reach*n.hands['98o'].freq[n.actions.findIndex(a=>a.code==='X')];
  assert.deepEqual([n.actor,+remain.toFixed(2)],['BTN',.01]);
  const section=lessons.find(l=>l.id==='core-turn-xx').sections[0];
  const voice=section.paragraphs.find(p=>p.includes('98o')&&p.includes('同花聽牌'));
  assert.match(voice,/BTN[^。]*98o/);
});

test('50bb 沒有梅花的 QQ 被跟不足四成，保護的價值須看棄牌機率、對方勝率和原底池',()=>{
  const id='c50-BTN-7d6c5c-X-vs-R3p35-C-9c-X';
  const answer=id+'-vs-R4p2';
  const part=segment('core-turn-bc',answer);
  const chart=rangeData(part.range);
  assert.deepEqual([chart.hand,chart.spots[1].example],['QQ','A9s']);
  const pre=nodes['c50-BB-BTN'];
  assert.equal(pre.hands.QQ.freq[pre.actions.findIndex(a=>a.code==='R9.8')],1);
  assert.ok(part.paragraphs.some(p=>p.includes('QQ')&&p.includes('9.8bb')));
  const cases=['QsQh','9h8d'].map(h=>{
    const rows=replies(answer,h);
    const equity=showdownRates(nodes[id].board,h,rows.map(r=>r.c));
    const sum=f=>rows.reduce((v,r,i)=>v+r.w*f(r,i),0);
    const folds=sum(r=>r.f.F);
    const denial=sum((r,i)=>r.f.F*(1-equity[i]));
    return [+(folds/sum(()=>1)*100).toFixed(1),+(denial/folds*100).toFixed(1),+(denial/sum(()=>1)*nodes[id].pot).toFixed(2)];
  });
  assert.deepEqual(cases,[[25.7,18.6,.61],[30.1,4.7,.18]]);
  const body=part.paragraphs.join(' ');
  assert.match(body,/25\.7%.*18\.6%.*0\.61bb/);
  assert.match(body,/(假設|試算|如果)[^。]*9❤️8🔷/);
});

test('BTN 的 TT 在 50bb 翻前少，跟過四分之一池後卻比 30bb 多',()=>{
  const points=['c30-BB3-7d6c5c-B','three50-btn-bb-7d6c5c-vs-R5p3'];
  const rows=points.map(id=>[id,id+'-C-9c'].map(k=>+jointDeal(k).find(p=>p.pos==='BTN')
    .rows.reduce((s,r)=>s+(r.key==='TT'?r.reach:0),0).toFixed(2)));
  assert.deepEqual(rows,[[6,.34],[.84,.83]]);
  const part=segment('core-mixed-flop',points[1]);
  const reading=part.paragraphs.find(p=>p.includes('0.83'));
  assert.match(reading,/30bb/);
  assert.match(reading,/50bb/);
});
