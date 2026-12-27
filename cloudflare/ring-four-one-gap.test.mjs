import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};

const pair=board=>[35,40].map(depth=>'f'+depth+'-sb-bb-'+board);
const ace=pair('AhKhJd'),jack=pair('JhTh8d'),all=[...ace,...jack];
const after=id=>id+'-X';
const six='6s6c',aq='AsQs',kk='KsKc',qq='QsQc',aa='AsAc';
const pct=n=>+(100*n).toFixed(2),sum=rows=>rows.reduce((s,[,w])=>s+w,0);
const get=(id,seat='SB',hero='')=>JSON.parse(deals[id].players[seat].rows)
  .filter(([h])=>!hero||(!h.includes(hero.slice(0,2))&&!h.includes(hero.slice(2))));
const move=(id,h,code,ev=false)=>{
  const {actions,rows}=suits[id],i=actions.indexOf(code);
  const r=JSON.parse(rows).find(([c])=>c===h);
  assert.ok(r&&i>=0,id+' '+h+' '+code);
  const n=r[3+i+(ev?actions.length:0)];
  return ev?+(n/1e5).toFixed(3):n/1000;
};
const pocket=(h,r)=>h[0]===r&&h[2]===r;
const lesson=slug=>{
  const l=articleById.get('ring-four-'+slug)?.lesson;
  assert.ok(l,slug);
  return l;
};
const charts=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,n])=>n));

test('the two-gap lesson leads into exact single-gap decisions at both stack sizes',()=>{
  const previous=lesson('two-missing');
  assert.equal(previous.sections.filter(s=>s.chart).length,8);
  assert.match(previous.sections.at(-1).paragraphs.join(' '),/AKJ.*JT8/);
  for(const [slug,id,h,ids] of [
    ['single-gap',ace[0],six,all],['queen-turns',after(ace[0]),aq,ace],['kings-or-queens',jack[1],kk,jack],
  ]){
    const l=lesson(slug),c=lessonStudy(l).controls;
    assert.equal(l.matchup.family,'gap1');
    assert.deepEqual([c.nodeIds[0],c.spectrum[5],c.holding],[id,h,h]);
    for(const root of ids){
      assert.ok(c.nodeIds.includes(root)&&c.nodeIds.includes(after(root)),root);
      assert.equal(nodes[after(root)].parent,root);
      assert.deepEqual([nodes[root].actor,nodes[after(root)].actor],['SB','BB']);
    }
    for(const part of [boardText(h),boardText(nodes[id].board),'3.5bb','9bb',nodes[id].pot+'bb'])
      assert.ok(l.intro.includes(part),part);
    for(const s of l.sections){
      assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight);
      assert.ok(s.chart.rows.length>=2&&s.chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
    }
  }
});

test('even the same suits check in opposite directions, including the tiny SB holdings absent from the selector',()=>{
  const rows=charts('single-gap');
  assert.deepEqual(rows[0],all.map(id=>move(id,six,'X')));
  assert.deepEqual(rows[0],[51.7,.4,1,98.6]);
  const compare=([short,deep])=>{
    const from=get(short),to=get(deep);
    const totals=new Map(to),checks=new Map(get(after(deep)));
    let mixed=0;
    for(const [c,w] of from){
      assert.ok(totals.get(c)>0,c);
      mixed+=w*(checks.get(c)??0)/totals.get(c);
    }
    return [sum(get(after(short)))/sum(from),mixed/sum(from),sum(get(after(deep)))/sum(to)].map(pct);
  };
  assert.deepEqual(rows[1],[...compare(ace),...compare(jack)]);
  assert.deepEqual(rows[1],[21.53,2.58,.74,1.51,59.1,53.78]);
  assert.deepEqual(rows[2],['AhKhJd','JhTh8d'].flatMap(b=>Array.from(showdownRates(b,six,['As6d','Ts8c']),pct)));
  assert.deepEqual(rows[3],jack.flatMap(id=>{
    const legal=get(id,'BB',six);
    return [c=>/^A.[2346]/.test(c)&&c[1]!==c[3],c=>pocket(c,'A')]
      .map(matches=>pct(sum(legal.filter(([c])=>matches(c)))/sum(legal)));
  }));
  assert.deepEqual(rows[3],[23.44,13.55,3.51,24.96]);
  assert.deepEqual(rows[4],jack.flatMap((id,i)=>['X',i?'R3.5':'R3.1'].map(k=>move(id,six,k,true))));
  assert.deepEqual(rows[5],checks(jack,'As6d'));
  assert.deepEqual(rows[5],[1.43,1.42,53.8,44.7]);
});

function checks(ids,h){
  return ids.flatMap(id=>{
    const x=sum(get(after(id),'SB',h))/sum(get(id,'SB',h));
    return [pct(x),pct(x*move(after(id),h,'X')/100)];
  });
}

test('AKT distinguishes report estimates from the chance of two checks with AsQs',()=>{
  const line=pair('AhKdTc'),article=lesson('two-missing');
  const report=charts('two-missing')[4].slice(-2);
  const held=checks(line,aq);
  assert.deepEqual(report,[.84,25.05]);
  assert.deepEqual(held,[1.46,.38,57.07,40.97]);
  const text=article.sections.slice(4).flatMap(s=>s.paragraphs).join(' ');
  for(const v of [...held,...line.map(id=>move(after(id),aq,'X'))]){
    assert.ok(text.includes(v+'%'),aq+' '+v);
  }
});

test('AKT compares the same exact BB hand before and after the SB check at both depths',()=>{
  const line=pair('AhKdTc'),tt='TsTd';
  for(const [slug,hand] of [['two-missing',aq],['both-check',tt]]){
    const ids=lessonStudy(lesson(slug)).controls.nodeIds;
    for(const id of line){
      assert.ok(ids.includes(after(id)),slug+' '+id);
      assert.equal(nodes[after(id)].actor,'BB');
      assert.ok(get(after(id),'BB').some(([c,w])=>c===hand&&w>0));
    }
  }
  const shares=line.flatMap(id=>[id,after(id)].map(k=>pct(get(k,'BB').find(([h])=>h===aq)[2])));
  assert.deepEqual(charts('two-missing').at(-1),shares);
  assert.ok(shares[0]<shares[2]&&shares[1]>shares[3]);
  assert.deepEqual(charts('both-check').at(-1),checks(line,tt));
});

test('JT9 can check through with a straight, a set or a draw despite the same KK blockers',()=>{
  const root=pair('JhTd9h')[1],id=after(root);
  const c=lessonStudy(lesson('missed-queen')).controls;
  assert.ok(c.nodeIds.includes(root)&&c.nodeIds.includes(id));
  assert.equal(move(root,kk,'X'),42.3);
  const hands=['Qc8h','8h7s','TsTh','AhQh'];
  const legal=get(id,'BB',kk);
  for(const h of hands)assert.ok(legal.some(([c,w])=>h===c&&w>0),h);
  assert.deepEqual(charts('missed-queen').at(-1),hands.map(h=>move(id,h,'X')));
  const size=(code,accept)=>sum(legal.filter(([h])=>accept(h)).map(([h,w])=>[h,w*move(id,h,code)/100]));
  const straight=h=>['Q8','87'].includes(h[0]+h[2]);
  const small=size('R3.5',()=>true),large=size('R8.75',()=>true);
  assert.equal(+small.toFixed(2),8.47);
  assert.equal(+size('R3.5',straight).toFixed(2),1.76);
  assert.equal(size('R8.75',straight),0);
  assert.equal(pct(size('R8.75',h=>pocket(h,'A'))/large),71.66);
});

test('the same 88 checks have different denominators before the BB sees AQ and after card removal',()=>{
  const rows=charts('queen-turns');
  assert.deepEqual(rows[0],ace.flatMap(id=>[id,after(id)].map(k=>pct(get(k,'BB').find(([c])=>c===aq)[2]))));
  assert.deepEqual(rows[1],ace.flatMap((id,i)=>['X',i?'R8.75':'R7.75'].map(k=>pct(nodes[id].actions.find(a=>a.code===k).freq))));
  for(const [i,id] of ace.entries()){
    const before=get(id),x=get(after(id)),legal=get(after(id),'SB',aq);
    const eight=rows=>sum(rows.filter(([c])=>pocket(c,'8')));
    assert.deepEqual(rows[2].slice(i*2,i*2+2),[pct(eight(before)/sum(before)),pct(eight(x)/sum(before))]);
    assert.deepEqual(rows[3].slice(i*2,i*2+2),
      ['8','K'].map(r=>pct(sum(legal.filter(([c])=>pocket(c,r)))/sum(legal))));
    for(const h of ['8s8c',kk,'TsTc'])assert.ok(legal.some(([c,w])=>c===h&&w>0));
  }
  assert.deepEqual(rows[3],[43.93,13.77,21.29,13.67]);
  assert.deepEqual(rows[5],ace.flatMap((id,i)=>['X',i?'R3.5':'R3.1'].map(k=>move(after(id),aq,k,true))));
  assert.deepEqual(rows[6],checks(ace,aq));
  assert.deepEqual(rows[6],[23.59,0,.86,.01]);
});

test('direct jams on JT8 are separate from BB jams after checks, including SB sets among all surviving checks',()=>{
  const slug='kings-or-queens',rows=charts(slug),parts=lesson(slug).sections;
  assert.deepEqual(rows[0],jack.flatMap(id=>['X','RAI'].map(k=>move(id,kk,k))));
  assert.deepEqual(rows[0],[.2,71.6,44.5,9.9]);
  assert.deepEqual(rows[1],jack.flatMap((id,i)=>['X',i?'R3.5':'R3.1','RAI'].map(k=>pct(nodes[id].actions.find(a=>a.code===k).freq))));
  assert.deepEqual(rows[2],[28.51,13.2,4.51,25.33]);
  assert.ok(!get(jack[0]).some(([c])=>pocket(c,'Q')));
  assert.equal(move(jack[1],qq,'RAI'),94.7);
  assert.deepEqual(rows[3],[kk,qq].flatMap(h=>Array.from(showdownRates('JhTh8d',h,[aa,'TsTc','Qd8s']),pct)));
  assert.deepEqual(rows[5],[kk,qq].flatMap(h=>['X','RAI'].map(k=>move(jack[1],h,k,true))));
  assert.deepEqual(rows[6],jack.flatMap(id=>{
    const legal=get(after(id),'SB',aa);
    return [pct(sum(legal.filter(([c])=>'JT8'.includes(c[0])&&pocket(c,c[0])))/sum(legal)),
      pct(get(after(id),'BB').find(([c])=>c===aa)[2])];
  }));
  assert.deepEqual(rows[6],[32.06,59.79,7.11,74.65]);
  assert.deepEqual(rows[7],jack.flatMap(id=>['X','RAI'].map(k=>move(after(id),aa,k))));
  for(const i of [0,5,7])assert.deepEqual(parts[i].chart.colors,['call','jam','call','jam']);
});

test('the imputed SB mix keeps the sub-0.5% fives and each opponent actually reaches the comparison',()=>{
  for(const [i,id] of all.entries()){
    const sb=get(id),bb=get(id,'BB');
    const classes=rows=>new Set(rows.map(([c])=>c[0]+c[2]));
    const cards=[...classes(sb),...classes(bb)];
    for(const key of i<2?['QT']:['Q9','97'])assert.ok(!cards.includes(key),id+' '+key);
    for(const h of ['As6d','Ts8c',aa,...(i===3?['Qd8s','TsTc']:[])])
      assert.ok(bb.some(([v,w])=>v===h&&w>0),id+' '+h);
    const prior=nodes[nodes[id].parent],facingNine=nodes[prior.parent];
    assert.equal(prior.hands.AA.freq[prior.actions.findIndex(a=>a.code==='C')],1);
    assert.equal(nodes[id].pot,i%2?35:31);
    const raiseIndex=facingNine.actions.findIndex(a=>a.code===(i%2?'R17':'R15'));
    const qqReach=facingNine.hands.QQ.reach*facingNine.hands.QQ.freq[raiseIndex];
    assert.equal(+qqReach.toFixed(3),i%2?3.636:0);
    if(i%2===0){
      assert.deepEqual(sb.filter(([h])=>pocket(h,'5')).map(([,w])=>w),Array(6).fill(.004));
      assert.ok(!JSON.parse(suits[id].rows).some(([h])=>pocket(h,'5')));
    }
  }
  const deck=riverOutcomes('JhTh8dQs',six,'As6d');
  assert.equal(deck.filter(r=>r.result===1).length,33);
  assert.deepEqual(deck.filter(r=>!r.result).map(r=>r.card[0]),Array(4).fill('9'));
});

test('removing 88 from the checks changes the BB share without reweighting other SB hands twice',()=>{
  const shares=ace.map(id=>{
    const rest=get(after(id),'SB',aq).filter(([h])=>!pocket(h,'8'));
    const scores=showdownRates('AhKhJd',aq,rest.map(([h])=>h));
    return pct(rest.reduce((s,[,w],i)=>s+w*scores[i],0)/sum(rest));
  });
  assert.deepEqual(shares,[59.48,71.88]);
  for(const x of shares)assert.ok(lesson('queen-turns').resolution.includes(x+'%'));
});

test('a queen on AKJ, a ten for AQ and a nine on JT8 each leave different splits on the river',()=>{
  for(const [slug,i,board,hands,expected] of [
    ['single-gap',2,'AhKhJdQs',[[six],['As6d','Ts8c']],[[1,4],[0,3]]],
    ['queen-turns',4,'AhKhJdTd',[[aq],['8s8c',kk,'TsTc']],[[41,3],[32,3],[32,3]]],
    ['kings-or-queens',4,'JhTh8d9d',[[kk,qq],[aa,'TsTc','Qd8s']],[[6,4],[6,4],[3,0],[42,2],[32,2],[0,44]]]
  ]){
    const s=lesson(slug).sections[i],r=s.riverStudy;
    assert.equal(r.board,board);
    assert.deepEqual(r.hands,hands);
    const [heroes,others]=hands;
    assert.deepEqual(heroes.flatMap(h=>others.map(v=>{
      const cards=riverOutcomes(board,h,v);
      return [1,0].map(n=>cards.filter(c=>c.result===n).length);
    })),expected);
    if(i===4)assert.deepEqual(s.chart.rows.map(([,v])=>v),expected.map(([w,t])=>pct((w+t/2)/44)));
  }
});
