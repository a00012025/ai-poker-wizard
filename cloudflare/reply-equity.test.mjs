import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {legalReplies,encodeReply,weightReply,withThinReplies,encodeKept} from './study/reply-weights.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' vs '+b);
const codes=['F','C','R6.5','RAI'];
test('a known hand blocks both card positions before fractional ranges are weighted',()=>{
  const replies=legalReplies('AsKd',[
    {combo:'AcKh',reach:1,freq:[.2,.6,.2,0]},
    {combo:'AhKs',reach:.5,freq:[.4,0,.2,.4]},
    {combo:'As2d',reach:1,freq:[1,0,0,0]},
    {combo:'AdKd',reach:1,freq:[0,1,0,0]},
  ]);
  assert.deepEqual(replies.map(r=>r.combo),['AcKh','AhKs']);
  const saved=encodeReply(codes,replies,new Float64Array([.25,1]));
  assert.deepEqual(saved,[62500,25000,50000,100000]);
  const result=weightReply(codes,replies,saved);
  assert.deepEqual(result.actions.map(a=>a.code),codes);
  close(result.fold.mass,.4);
  close(result.call.share,.4);
  close(result.raise.mass,.5);
  close(result.raise.share,1/3);
  close(result.raise.equity,.7);
  close(result.total.equity,.5);
  close(result.total.mass,1.5);
});

test('an unavailable raise is distinct from a tiny positive mix and zero showdown equity',()=>{
  const replies=[{combo:'8c7c',reach:.005,freq:[.5,.49999,.00001,0]}];
  const saved=encodeReply(codes,replies,[0]);
  assert.deepEqual(saved,[0,0,0,null]);
  const result=weightReply(codes,replies,saved);
  close(result.raise.mass,.005*.00001);
  assert.equal(result.raise.equity,0);
  assert.equal(result.actions[3].equity,null);
  const empty=weightReply(codes,[],[null,null,null,null]);
  assert.deepEqual(empty.total,{mass:0,share:0,equity:null});
  assert.throws(()=>weightReply(codes,replies,[0,0,null,0]),/equity/);
  assert.throws(()=>encodeReply(codes,replies,[]),/equity/);
});

test('coverage is measured after blockers and before the opponent splits its range',()=>{
  const meta={board:'QsJsTs',actor:'BB',actions:codes};
  const heavy=[{combo:'AdKd',reach:.005,freq:[0,1,0,0]},{combo:'3s2s',reach:1,freq:[1,0,0,0]}];
  const extra={...meta,rows:[['AhKh',.002,0,0,1,0],['AsKs',.003,0,0,0,1]]};
  const legal=legalReplies('3s5d',withThinReplies(meta,heavy,extra));
  const rates=[.246785,.75,1];
  const kept=encodeKept(legal,rates);
  assert.equal(kept,24679);
  const result=weightReply(codes,legal,encodeReply(codes,legal,rates),kept);
  close(result.keptShare,.5);
  close(result.keptEquity,.24679);
  close(result.raise.equity,.9);
  assert.throws(()=>weightReply(codes,legal,[null,24679,75000,100000],null),/equity/);
  assert.throws(()=>weightReply(codes,legal,[null,24679,75000,100000],100001),/equity/);
  const thin=legalReplies('Ad3s',legal);
  assert.equal(encodeKept(thin,[.75,1]),null);
  assert.throws(()=>withThinReplies(meta,heavy,{...extra,actions:codes.toReversed()}),/thin/);
  assert.throws(()=>withThinReplies(meta,heavy,{...extra,rows:[['KdAd',.003,0,1,0,0]]}),/thin/);
});

function offlineExport(t){
  const dir=mkdtempSync(join(tmpdir(),'build-reply-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const json=(name,data)=>writeFileSync(join(dir,name),JSON.stringify(data));
  const js=(name,text)=>writeFileSync(join(dir,name),text);
  json('package.json',{type:'module'});
  const out=join(dir,'output.json');
  return ({nodes,charts,decisions,thin})=>{
    js('data.js','export default '+JSON.stringify(nodes));
    js('suit-decisions.js','export const suitDecisions=id=>('+JSON.stringify(decisions)+')[id]');
    json('equity.json',charts);
    json('thin-replies.json',thin);
    execFileSync(process.execPath,[fileURLToPath(new URL('./build-reply-equity.mjs',import.meta.url)),
      '--source',dir,'--output',out,'--cache',dir,'--workers','2'],{stdio:'pipe'});
    return JSON.parse(readFileSync(out,'utf8'));
  };
}

test('the offline export follows the bettor’s rows and resumes only matching input',t=>{
  const run=offlineExport(t);
  const pre='F-F-F-F-F-R2-F-C',spot={mode:'ChipEV',board:'QsJsTs',depth:30,line:[pre,'X-R2','']};
  const node={...spot,actor:'BB',parent:'bet',actions:['F','C','RAI'].map(code=>({code}))};
  const bet={...spot,actor:'BTN',line:[pre,'X',''],actions:[{code:'X'},{code:'R2'}]};
  const chart={...spot,players:{BB:{rows:[['AdKd',90,100],['AsKs',100,100]]},
    BTN:{rows:[['2d2c',10,50],['AsKs',100,30]]}}};
  const replies=[{combo:'AdKd',reach:1,freq:[.5,.5,0]},{combo:'AsKs',reach:1,freq:[0,0,1]}];
  const thin={actor:'BB',board:spot.board,actions:['F','C','RAI'],rows:[]};
  const build=()=>run({nodes:{spot:node,bet},charts:{spot:chart,bet:{...chart,line:bet.line}},
    decisions:{spot:replies},thin:{spot:thin}});
  const original=build();
  assert.deepEqual(Object.keys(original),['spot']);
  assert.equal(original.spot.hero,'BTN');
  assert.deepEqual(original.spot.actions,['F','C','RAI']);
  assert.deepEqual(original.spot.rows[1],[100000,100000,null]);
  assert.equal(original.spot.kept[1],100000);
  assert.equal(original.spot.rows[0][2],0);
  assert.deepEqual(build(),original);
  chart.players.BTN.rows.reverse();
  assert.deepEqual(build().spot.rows,original.spot.rows.toReversed());
  thin.rows.push(['3c2h',.004,0,0,1]);
  assert.equal(build().spot.rows[0][2],100000);
});

test('an 80bb four-bet line uses 990 runouts, then 44 rivers and only fold or call against the shove',async t=>{
  const {default:source}=await import('./study/data.js');
  const run=offlineExport(t),flop='f80-co-btn-7d6c5c-B',turn='f80-co-btn-7d6c5c-9c-B';
  const fixture={nodes:{},charts:{},decisions:{},thin:{}};
  for(const id of [flop,turn]){
    const node=source[id],{board,mode,depth,line,actor,parent}=node;
    const actions=node.actions.map(a=>a.code);
    fixture.nodes[id]=node;
    fixture.nodes[parent]=source[parent];
    fixture.charts[id]={board,mode,depth,line,players:{
      CO:{rows:[['AcAd',id===flop?52:60,100]]},BTN:{rows:[['AhAs',id===flop?48:40,100]]},
    }};
    fixture.decisions[id]=[{combo:'AhAs',reach:1,freq:actions.map(a=>a==='C'?.75:a==='F'?.25:0)}];
    fixture.thin[id]={actor,board,actions,rows:[]};
  }
  const result=run(fixture);
  // With identical pairs the club ace wins only by completing the flush.
  // Flop: C(10,2) = 45 wins, 945 ties. Turn: nine winning clubs, 35 ties.
  const before=Math.round(100000*(45+945/2)/990),after=Math.round(100000*(9+35/2)/44);
  assert.deepEqual(result[flop].rows,[[before,before,null,null]]);
  assert.deepEqual(result[turn].actions,['F','C']);
  assert.deepEqual(result[turn].rows,[[after,after]]);
  const r=weightReply(result[turn].actions,fixture.decisions[turn],result[turn].rows[0],after);
  assert.deepEqual(r.raise,{mass:0,share:0,equity:null});
  close(r.total.equity,after/100000);
  // The same board, player and shove size do not identify the flop history.
  const from=source[turn].parent,p=source[from];
  fixture.nodes[from]={...p,line:[p.line[0],'R4.45-C','']};
  assert.throws(()=>run(fixture),/reply line/i);
});

test('the public query follows the bettor, handles reversed cards and restores thin responses',async()=>{
  const {replyEquity,hasReplyEquity}=await import('./study/reply-equity.js');
  const id='c30-SB-Ad6s2h-XB',sb=replyEquity(id,'Ac8c');
  assert.equal(hasReplyEquity(id),true);
  assert.deepEqual(replyEquity(id,'8cAc'),sb);
  assert.deepEqual([sb.hero,sb.actor,sb.combo],['BB','SB','Ac8c']);
  assert.ok(sb.keptShare<.4&&sb.keptEquity>.96&&sb.total.equity<.91);
  const three=replyEquity('c30-BB3-Ad6s2h-XB','QdJh');
  assert.ok(three.keptShare<.65&&three.keptEquity<.15&&three.total.equity>.21);
  for(const invalid of ['Ad8c','AcAc','A8s',null])assert.equal(replyEquity(id,invalid),null);
  for(const invalid of ['c30-BTN-Ks7s2s-X','unknown','constructor']){
    assert.equal(hasReplyEquity(invalid),false);
    assert.equal(replyEquity(invalid,'AcQs'),null);
  }
});

test('a stale board, action column or bettor row cannot silently change a displayed equity',async()=>{
  const {replyEquity}=await import('./study/reply-equity.js');
  const {default:entries}=await import('./study/reply-equity.json',{with:{type:'json'}});
  const id='xr-call',entry=entries[id];
  const query=()=>replyEquity(id,'Tc8d');
  assert.equal(query().hero,'BB');
  assert.equal(query().runouts,990);
  const {default:nodes}=await import('./study/data.js');
  const parent=nodes[nodes[id].parent];
  const snapshot={...parent};
  for(const changed of [{actor:'BTN'},{board:'Ad6s2h'},{depth:80},{actions:parent.actions.filter(a=>a.code!=='R7.1')},
    {line:[parent.line[0],'X-R3.15','']}]){
    try{Object.assign(parent,changed);assert.throws(query,/reply line/i)}finally{Object.assign(parent,snapshot)}
  }
  for(const [key,value] of [['board','Ad6s2h'],['hero','BTN'],['actions',entry.actions.toReversed()],
    ['combos',entry.combos.match(/..../g).toReversed().join('')]]){
    const old=entry[key];
    try{entry[key]=value;assert.throws(query,/reply/i)}finally{entry[key]=old}
  }
});

test('every reached bettor combination reconstructs the chart from the weighted branches',async()=>{
  const {replyEquity}=await import('./study/reply-equity.js');
  const {default:charts}=await import('./study/equity.json',{with:{type:'json'}});
  const {default:nodes}=await import('./study/data.js');
  const {default:entries}=await import('./study/reply-equity.json',{with:{type:'json'}});
  const ids=Object.keys(charts).filter(id=>{
    const codes=nodes[id].actions.map(a=>a.code);
    return codes.includes('C')&&codes.includes('F');
  });
  assert.deepEqual(Object.keys(entries),ids);
  for(const id of ids){
    const chart=charts[id];
    const hero=Object.keys(chart.players).find(s=>s!==nodes[id].actor);
    for(const [combo,pct] of chart.players[hero].rows){
      const reply=replyEquity(id,combo);
      assert.equal(reply.combo,combo);
      assert.equal(reply.hero,hero);
      assert.equal(reply.runouts,chart.board.length===6?990:44);
      const {fold,call,raise,total}=reply;
      close(fold.share+call.share+raise.share,1);
      close(fold.mass+call.mass+raise.mass,total.mass);
      assert.ok(reply.keptShare>=0&&reply.keptShare<=1);
      // The chart is rounded to integer percentages. Allow 0.001 additional
      // percentage point for the independently rounded frequencies and equities.
      assert.ok(Math.abs(100*total.equity-pct)<=.501,id+' '+combo);
    }
  }
});

test('QdJh against a rare BB check agrees with direct enumeration for every size',async()=>{
  const {replyEquity}=await import('./study/reply-equity.js');
  const {suitDecisions}=await import('./study/suit-decisions.js');
  const {showdownRates}=await import('./study/runout.js');
  const {default:thin}=await import('./study/thin-replies.json',{with:{type:'json'}});
  const id='c30-BB3-Ad6s2h-XB',r=replyEquity(id,'QdJh');
  const hands=suitDecisions(id).map(({combo,reach,freq})=>[combo,reach,...freq]);
  const legal=hands.concat(thin[id].rows).filter(([combo])=>!combo.match(/../g).some(c=>c==='Qd'||c==='Jh'));
  const eq=showdownRates('Ad6s2h','QdJh',legal.map(row=>row[0]));
  for(const [a,action] of r.actions.entries()){
    let mass=0,points=0;
    for(const [i,row] of legal.entries()){
      const weight=row[1]*row[a+2];
      points+=weight*eq[i];
      mass+=weight;
    }
    close(action.mass,mass);
    assert.ok(Math.abs(action.equity-points/mass)<=.000005,action.code);
  }
});

test('QQ6 after 1.8bb preserves the source but rounds both bettor hands on the enumerated side of the boundary',async()=>{
  const {default:charts}=await import('./study/equity.json',{with:{type:'json'}});
  const {default:deals}=await import('./study/deals.json',{with:{type:'json'}});
  const id='c30-BB3-QhQd6h-X-vs-R1p8',chart=charts[id];
  const ranges=JSON.parse(deals[id].players.BTN.rows);
  for(const [combo,exact,rounded] of [['KcJc',.41497753362810036,41],['As4s',.4949579206757879,49]]){
    close(ranges.find(r=>r[0]===combo)[2],exact);
    assert.equal(chart.players.BTN.rows.find(r=>r[0]===combo)[1],rounded);
  }
  assert.deepEqual(chart.reportedEquity,{BB:.39302475,BTN:.606975949});
});

test('A63 keeps the exported half-thousandth when rounding equity against BB folds',async()=>{
  const {replyEquity,replyPercent}=await import('./study/reply-equity.js');
  const {fold}=replyEquity('srp80-lj-bb-Ah6d3c-X-vs-R2','Ks7s');
  assert.equal(fold.equity,67665/100000);
  assert.equal(replyPercent(fold.equity),67.67);
  assert.equal(replyPercent(.6766499),67.66);
});
