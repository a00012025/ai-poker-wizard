import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {exampleRows} from './study/opening.js';
import {sceneAt} from './study/table.js';
import {boardText} from './study/notation.js';
import {articleText} from './study/documents.js';
import {replySizes} from './study/reply-sizes.js';
import {equityPath} from './study/equity-lines.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import actions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const five='f40-sb-bb-5h5d5c',red='f40-sb-bb-QhJh2d',both=[five,red];
const queen='QsQc';
const tag='ring-four-';
const lesson=slug=>{
  const article=articleById.get(tag+slug);
  assert.ok(article,slug);
  return article.lesson;
};
const round=(v,places=2)=>Number(v.toFixed(places));
const percent=v=>round(100*v);
const graph=(slug,i)=>lesson(slug).sections[i-1].chart.rows.map(([,v])=>v);
const kept=(id,seat,h='',include=()=>true)=>JSON.parse(deals[id].players[seat].rows)
  .filter(([c])=>(!h||!c.includes(h.slice(0,2))&&!c.includes(h.slice(2)))&&include(handClass(c),c));
const sum=rows=>rows.reduce((s,[,w])=>s+w,0);
const amount=(id,p,k,h)=>round(sum(kept(id,p,h,key=>key===k)),3);
const equity=(id,h,include)=>{
  const rows=kept(id,nodes[id].actor==='SB'?'BB':'SB',h,include);
  const scores=showdownRates(nodes[id].board,h,rows.map(([c])=>c));
  return percent(rows.reduce((s,[,w],i)=>s+w*scores[i],0)/sum(rows));
};
const read=(id,h,code,ev=false)=>{
  const {rows,actions:codes}=actions[id],i=codes.indexOf(code);
  assert.ok(i>=0);
  return JSON.parse(rows).find(([c])=>c===h)[3+i+(ev?codes.length:0)]/1e5;
};
const cost=(id,h,code,base)=>round(read(id,h,code,true)-read(id,h,base,true),3);
const river=(board,h,c,result)=>riverOutcomes(board,h,c).filter(r=>r.result===result).map(r=>r.card).sort();

function replay(slug,id,h,line='',chips=0){
  const l=lesson(slug),{lead,lesson:controls,rows}=readerData(l);
  const [first]=exampleRows(rows,null,lead,controls.holding),table=sceneAt(first);
  const seats=['SB','BB'].map(p=>table.seats.find(s=>s.name===p));
  assert.deepEqual([controls.nodeIds[0],first.holding,first.line[0],first.line[1]],
    [id,h,'F-F-F-F-F-F-R3.5-R9-R17-C',line]);
  assert.deepEqual([table.actor,table.board,table.pot,seats.map(s=>s.behind)],
    [line?'BB':'SB',nodes[id].board,35+chips,[23-chips,23]]);
  const html=readingPage(l),doc=articleText(articleById.get(l.id));
  for(const t of [boardText(h),boardText(table.board),'35bb']){
    assert.ok(l.intro.includes(t),slug+' intro '+t);
    assert.ok(doc.includes(t),slug+' Markdown '+t);
  }
  assert.ok(html.includes(table.actor+' 底牌 '+boardText(h)),slug+' replay');
}

test('the two blind 4bet boards open before the SB acts, with their actual bet sizes and preflop traps',()=>{
  replay('two-sizes',five,queen);
  assert.deepEqual(graph('two-sizes',1),both.flatMap(id=>nodes[id].actions.slice(1).map(a=>percent(a.freq))));
  assert.deepEqual(graph('two-sizes',2),['AA','KK','QQ'].flatMap(k=>['SB','BB'].map(p=>amount(five,p,k))));
  assert.deepEqual(graph('two-sizes',2),[0,5.796,3.156,0,3.636,0]);
  assert.deepEqual(graph('two-sizes',3),['AA','K5o','TT'].flatMap(k=>both.map(id=>equity(id,queen,x=>x===k))));
  assert.deepEqual(graph('two-sizes',4),[93.18,2.27]);
  assert.deepEqual(river('5h5d5cQd',queen,'AhAd',-1),['5s','Ac','As']);
  assert.deepEqual(river('5h5d5cQd',queen,'Kh5s',1),['Qh']);
  assert.deepEqual(graph('two-sizes',5),both.flatMap(id=>['R3.5','R8.75','RAI'].map(a=>percent(read(id,queen,a)))));
  assert.deepEqual(graph('two-sizes',6),both.flatMap(id=>['R3.5','R8.75'].map(a=>cost(id,queen,'RAI',a))));
});

const kings=['KsKd','KdKc'],aks=['AsKs','AhKh'];
test('only offsuit kings can make quads, which erases the spade removal effect when excluded',()=>{
  const slug='spade-king';
  replay(slug,five,kings[0]);
  const flat=nodes[five].parent,three=nodes[nodes[flat].parent].parent;
  assert.deepEqual(graph(slug,1),['K5o','K5s'].flatMap(k=>
    ['R9','C'].map(a=>percent(nodes[three].hands[k].freq[nodes[three].actions.findIndex(x=>x.code===a)]))));
  const live=h=>kept(five,'BB',h,(_,c)=>c.includes('5s')).map(([c])=>c).sort();
  assert.deepEqual(live(queen),['Kc5s','Kd5s','Kh5s']);
  assert.deepEqual(kings.map(live),[['Kc5s','Kh5s'],['Kh5s']]);
  assert.deepEqual(graph(slug,2),[...kings,...aks].map(h=>amount(five,'BB','K5o',h)));
  assert.deepEqual(graph(slug,3),[...kings,queen,'TsTc'].map(h=>equity(five,h,key=>key==='K5o')));
  assert.deepEqual(graph(slug,4),kings.flatMap(h=>[equity(five,h),equity(five,h,key=>key!=='K5o')]));
  assert.deepEqual(graph(slug,4),[70.75,71.54,71.14,71.54]);
  assert.deepEqual(graph(slug,5),[93.18,3.41,2.27]);
  const chopped=v=>river('5h5d5c5s',kings[0],v,0);
  assert.deepEqual(chopped('TsTc'),['Ac','Ad','Ah','As','Kc','Kh']);
  assert.deepEqual(chopped('Ac9s'),['Ad','Ah','As']);
  assert.deepEqual(chopped('AhAd'),['Ac','As']);
  const decisions=[...kings,queen,'TsTc','AsKs','AsJs'];
  assert.deepEqual(graph(slug,6),decisions.map(h=>percent(read(five,h,'RAI'))));
  assert.deepEqual(graph(slug,7),decisions.map(h=>cost(five,h,'RAI','R8.75')));
});

const draws=['AhKh','AdKd','AsKs'];
test('the only BB heart draw has just .026 combos and cannot explain the 17.79 point gap in AK',()=>{
  const slug='heart-broadway';
  replay(slug,red,draws[0]);
  assert.deepEqual(graph(slug,1),draws.flatMap(h=>['R3.5','RAI'].map(a=>percent(read(red,h,a)))));
  const hearts=(p,h)=>kept(red,p,h,(_,c)=>/^.h.h$/.test(c));
  assert.deepEqual(['SB','BB'].map(p=>hearts(p).map(([c])=>c)),[['AhKh'],['AhTh']]);
  assert.deepEqual(graph(slug,2),[hearts('SB'),hearts('BB'),hearts('BB','AsKs'),hearts('BB','AhKh')].map(rows=>round(sum(rows),3)));
  assert.deepEqual(graph(slug,3),draws.flatMap(h=>[equity(red,h),equity(red,h,(_,c)=>c!=='AhTh')]));
  assert.deepEqual(graph(slug,4),['TT','AA','JJ'].flatMap(k=>['AsKs','AhKh'].map(h=>equity(red,h,key=>key===k))));
  assert.deepEqual(graph(slug,5),[93.18,2.27,100,77.27,100,100]);
  assert.deepEqual(river('QhJh2d2h','AhKh','AcAd',-1),['2c','2s','As']);
  assert.deepEqual(river('QhJh2d2h','AhKh','JsJc',1),['Th']);
  assert.equal(river('QhJh2d3h','AhKh','JsJc',-1).length,10);
  assert.deepEqual(graph(slug,6),draws.flatMap(h=>[
    equity(red,h,key=>['AA','JJ'].includes(key)),equity(red,h,key=>['AA','JJ','TT'].includes(key))]));
  assert.deepEqual(river('QhJh2dTs','AhKh','AcAd',0),['Kc','Kd','Ks']);
  assert.equal(river('QhJh2dTs','AhKh','AcAd',-1).length,0);
  assert.deepEqual(graph(slug,7),draws.flatMap(h=>['R8.75','RAI'].map(a=>cost(red,h,a,'R3.5'))));
});

// Rebuild the pair mass directly from the two seats' deals. In particular,
// rows absent from the SB action table must not inherit a zero EV.
function weights(id){
  const source=actions[id],sb=kept(id,'SB'),bb=kept(id,'BB');
  const parsed=JSON.parse(source.rows);
  assert.deepEqual(source.actions,['X','R3.5','R8.75','RAI']);
  return sb.map(([c,w])=>{
    const row=parsed.find(([h])=>h===c);
    const legal=bb.filter(([v])=>!v.includes(c.slice(0,2))&&!v.includes(c.slice(2)));
    const freq=row?.slice(3,7).map(f=>f/1e5),ev=row?.slice(-4).map(x=>x/1e5);
    return {c,w,legal:sum(legal)*w,freq,ev,k:handClass(c)};
  });
}
const total=(rs,func)=>rs.reduce((s,r)=>s+func(r),0);
const average=(rs,func)=>total(rs,r=>r.legal*func(r))/total(rs,r=>r.legal);

test('the 22 QJ2 shoves are weighted by how often each hand arrived and pushed, not counted equally',()=>{
  const slug='rare-shove';
  replay(slug,red,'Ad2s');
  const rs=weights(red),push=rs.filter(r=>r.freq?.[3]>0),groups=['AKs','A9o','A2o','AKo','A3o'];
  const dist=rs=>total(rs,r=>r.w*r.freq[3]);
  const loss=r=>Math.max(r.ev[1],r.ev[2])-r.ev[3];
  assert.equal(push.length,22);
  assert.equal(push.filter(r=>r.ev[1]>r.ev[2]).length,10);
  assert.ok(push.every(r=>loss(r)>0));
  assert.deepEqual(graph(slug,1),['Ad2s','As9h','AsKs',queen].map(h=>percent(read(red,h,'RAI'))));
  assert.deepEqual(graph(slug,2),groups.map(k=>round(dist(push.filter(r=>r.k===k)),4)));
  assert.equal(round(dist(push)/total(rs,r=>r.w),6),nodes[red].actions[3].freq);
  assert.deepEqual(graph(slug,3),['As9h','Ac9h','Ad9h','Ah9s','As9d'].map(h=>percent(read(red,h,'RAI'))));
  assert.deepEqual(graph(slug,4),[60.23,40.91]);
  const [nines,other]=lesson(slug).sections[3].riverStudy.hands;
  assert.deepEqual(nines,['As9h']);
  assert.deepEqual(other,['Ac9d','Ah9d']); // change the opponent’s ace alone
  const beats=v=>riverOutcomes('QhJh2dKh','As9h',v).find(r=>r.card==='Th');
  assert.deepEqual([beats('Ac9d').result,beats('Ah9d').result],[1,-1]);
  assert.deepEqual([beats('Ah9d').hero.best,beats('Ah9d').villain.best],['KhQhJhTh9h','AhKhQhJhTh']);
  assert.deepEqual(graph(slug,5),['Ad2s','As9h','AsKs','AdKs','As3h'].map(h=>round(loss(push.find(r=>r.c===h)),3)));
  const byJam=r=>r.legal*r.freq[3];
  const avg=(rs,v)=>total(rs,r=>byJam(r)*v(r))/total(rs,byJam);
  assert.deepEqual(graph(slug,6),groups.map(k=>round(avg(push.filter(r=>r.k===k),loss),4)));
  assert.equal(round(avg(push,loss),4),.0951);
  assert.equal(round(total(push,r=>byJam(r)*loss(r))/total(rs,r=>r.legal),4),.0019);
});

test('a one-size exercise weights all legal deals, distinguishes policy EV from the best action, and discloses omitted KJs',()=>{
  const slug='one-size';
  replay(slug,five,'KsQd');
  const rows=both.map(id=>weights(id)),known=rows.map(rs=>rs.filter(r=>r.ev));
  assert.deepEqual(rows.map(rs=>[...new Set(rs.filter(r=>!r.ev).map(r=>r.k))]),[['KJs'],['KJs']]);
  const mixed=r=>r.ev.reduce((t,x,i)=>t+x*r.freq[i],0);
  const lost=(r,i)=>Math.max(...r.ev)-r.ev[i];
  const split=(rs,fn)=>[1,2,3].map(i=>round(average(rs,r=>fn(r,i)),4));
  assert.deepEqual(graph(slug,1),['KsQd',queen,'As3h'].flatMap(h=>both.map(id=>
    round(read(id,h,'R8.75',true)-read(id,h,'R3.5',true),4))));
  assert.deepEqual(graph(slug,2),known.flatMap((rs,i)=>['KsQd',queen,'As3h'].map(h=>{
    const r=rs.find(r=>r.c===h);
    return round(r.ev[i?1:2]-mixed(r),4);
  })));
  assert.deepEqual(graph(slug,3),known.flatMap(rs=>split(rs,(r,i)=>r.ev[i]-mixed(r))));
  assert.deepEqual(graph(slug,3),[-.1103,.0031,-.0055,-.0009,-.15,-.3657]);
  assert.deepEqual(graph(slug,4),known.flatMap(rs=>split(rs,lost)));
  assert.deepEqual(graph(slug,5),known.flatMap(rs=>[1,2,3].map(i=>percent(average(rs,r=>Number(lost(r,i)>.1))))));
  assert.deepEqual(known[1].filter(r=>lost(r,1)>.1).map(r=>r.c).sort(),['Ac3h','Ad3h','As3h']);
  assert.deepEqual(graph(slug,6),[1,2].map(i=>round(average(known[1],r=>lost(r,r.c.endsWith('3h')?i:1)),4)));
  assert.deepEqual(graph(slug,7),rows.map(rs=>round(81*average(rs,r=>Number(!r.ev)),4)));
  const article=lesson(slug);
  for(const page of [readingPage(article),articleText(articleById.get(article.id))]){
    for(const t of ['0.0031bb','0.0009bb','0.0708bb','0.0569bb'])assert.ok(page.includes(t),t);
  }
});

const tiny=red+'-vs-R3p5',quarters=both.map(id=>id+'-vs-R8p75'),jam=both.map(id=>id+'-vs-RAI');
const pairs=[tiny,...quarters,...jam];
function response(id,h,a,only=()=>true){
  const {rows,actions:codes}=actions[id];
  const weights=new Map(JSON.parse(rows).map(row=>[row[0],row[3+codes.indexOf(a)]/1e5]));
  for(const [c,,...freq] of thin[id].rows)weights.set(c,freq[codes.indexOf(a)]);
  const all=kept(id,nodes[id].actor,h);
  const subset=all.filter(([v])=>only(handClass(v))).map(([v,w])=>[v,w*weights.get(v)]);
  const scores=showdownRates(nodes[id].board,h,subset.map(([v])=>v));
  const mass=sum(subset),share=mass/sum(all);
  return {mass,share,eq:subset.reduce((s,[,w],i)=>s+w*scores[i],0)/mass};
}

test('the five actual replies in the early lessons are attached to the precise hand and size in the reader and Markdown',()=>{
  for(const [slug,id] of [['two-sizes',jam[0]],['spade-king',quarters[0]],['heart-broadway',tiny],
      ['rare-shove',jam[1]],['one-size',quarters[0]]]){
    const l=lesson(slug),{holding:h}=l;
    const {spectrum,nodeIds}=readerData(l).lesson;
    assert.deepEqual(l.replyStudy,{id,combo:h},slug);
    assert.equal(nodes[id].parent,nodeIds[0]);
    assert.ok(nodeIds.includes(id));
    const {current}=replySizes(spectrum[0],'SB',h,spectrum[6]);
    assert.equal(current.id,id);
    assert.ok(current.rate>0&&!current.reason);
    assert.ok(articleText(articleById.get(l.id)).includes('/study/'+equityPath(...spectrum)));
  }
});

test('all five prices preserve the pre-bet BB combinations, while the 555 small bet is below .003 combos total',()=>{
  for(const id of pairs){
    const parent=nodes[id].parent;
    assert.deepEqual(kept(id,'BB').map(r=>r.slice(0,2)),kept(parent,'BB').map(r=>r.slice(0,2)));
    const prior=weights(parent);
    const later=new Map(kept(id,'SB').map(([h,w])=>[h,w]));
    const i=actions[parent].actions.indexOf(nodes[id].line[1]);
    for(const {c,w,freq} of prior)if(freq)assert.ok(Math.abs((later.get(c)??0)-w*freq[i])<1e-7,id+' '+c);
  }
  const rows=weights(five),bets=rows.filter(r=>r.freq?.[1]);
  assert.equal(bets.length,18);
  assert.equal(round(total(bets,r=>r.w*r.freq[1]),6),.002838);
  assert.equal(round(Math.max(...bets.map(r=>r.w*r.freq[1])),6),.00028);
  assert.equal(round(100*average(rows,r=>r.freq?.[1]??0),6),.014366);
  const text=lesson('two-sizes').sections[0].paragraphs.join('');
  assert.ok(text.includes('0.002838')&&text.includes('0.014366%'));
});

test('QQ targets, K5 blockers and AK vs BB’s actual shove all keep the exact opponent weights',()=>{
  const q=graph('two-sizes',7);
  assert.deepEqual(q,['AA','TT','A9o'].flatMap(k=>[tiny,jam[1]].map(id=>
    round(response(id,queen,'C',key=>key===k).mass,3))));
  assert.deepEqual(graph('spade-king',8),kings.flatMap(h=>[
    percent(response(quarters[0],h,'RAI').eq),percent(response(jam[0],h,'C').eq)]));
  assert.deepEqual(graph('heart-broadway',8),draws.flatMap(h=>[
    percent(response(tiny,h,'RAI').share),percent(response(tiny,h,'RAI').eq)]));
  assert.equal(response(tiny,'AhKh','RAI',k=>k==='AA'||k==='JJ').mass,0);
  assert.equal(round(response(tiny,'AhKh','RAI',k=>k==='Q8o').mass,3),.66);
  assert.equal(round(response(tiny,'AhKh','RAI',k=>k==='TT').mass,3),.444);
});

test('A2 shove EV splits into folds and calls while one-size denial counts only the folded share of the old pot',()=>{
  const moved=graph('rare-shove',7);
  assert.deepEqual(moved,['Ad2s','As9h','AsKs'].flatMap(h=>{
    const folds=response(jam[1],h,'F'),calls=response(jam[1],h,'C');
    const win=35*folds.share,called=calls.share*(81*calls.eq-23);
    assert.ok(Math.abs(win+called-read(red,h,'RAI',true))<.001);
    return [round(win),round(called)];
  }));
  assert.deepEqual(graph('one-size',8),[quarters[0],jam[0],tiny].map(id=>{
    const f=response(id,'KsQd','F');
    return round(35*f.share*(1-f.eq));
  }));
});

test('555 KQ folds out better kickers as well as live underdogs. Split only the old pot and preserve both shares in Markdown',()=>{
  const id=quarters[0],h='KsQd',slug='one-size';
  const full=response(id,h,'F');
  const parts=[['A9o','A4o','A6o'],['87o','Q8o','K6o','T8o','KJo','J8o','KTo','QJo','K4o']]
    .map(keys=>response(id,h,'F',k=>keys.includes(k)));
  assert.equal(round(full.mass,6),9.903892);
  assert.deepEqual(parts.map(x=>round(x.mass,6)),[4.813672,5.09022]);
  assert.equal(percent(parts[0].mass/full.mass),48.6);
  assert.deepEqual(parts.map(x=>percent(1-x.eq)),[74.68,24.32]);
  const rows=parts.flatMap(f=>[35*f.share,35*f.share*f.eq,35*f.share*(1-f.eq)].map(x=>round(x,3)));
  assert.deepEqual(graph(slug,9),rows);
  assert.equal(round(rows[2]+rows[5]),graph(slug,8)[0]);
  const chart=lesson(slug).sections[8].chart;
  const doc=articleText(articleById.get(tag+slug));
  for(const [label,value] of chart.rows)assert.ok(doc.includes(label+'　'+value+'bb'));
  for(const s of ['4.814 組','48.60%','74.68%','24.32%'])assert.ok(doc.includes(s));
});

const nines=['Ah9d','Ad9c','Ad9h'];
const eights=['Th8d','Ts8h','Ts8d'];
const replyEV=(id,h)=>round(81*dealShare(id,h)-23,3);
function dealShare(id,h,extra=[]){
  const rows=[...kept(id,'SB',h),...extra];
  const p=showdownRates(nodes[id].board,h,rows.map(([c])=>c));
  return rows.reduce((s,[,w],i)=>s+w*p[i],0)/sum(rows);
}

test('A9o on QJ2 loses every chopping A9 shove to the nine of hearts; adding .5% QQ flips the close ace of hearts',()=>{
  const slug='red-nine',id=jam[1];
  replay(slug,id,nines[0],'RAI',23);
  assert.deepEqual(graph(slug,1),jam.flatMap(j=>nines.map(h=>replyEV(j,h))));
  assert.deepEqual(graph(slug,2),nines.flatMap(h=>[amount(id,'SB','A9o',h),round(sum(kept(id,'SB',h,k=>['AKo','AKs'].includes(k))),3)]));
  assert.equal(kept(id,'SB','Ad9h',k=>k==='A9o').length,0);
  assert.deepEqual(['Ac9d','Ah9d'].map(h=>percent(read(id,h,'C'))),[0,2.6]);
  assert.deepEqual(graph(slug,3),nines.flatMap(h=>[equity(id,h),equity(id,h,k=>k!=='A9o')]));
  assert.deepEqual(graph(slug,4),[89.77,13.64,50]);
  assert.deepEqual(river('5h5d5c9c',nines[0],'AsKs',0),['5s','Ac','Ad']);
  assert.deepEqual(river('5h5d5c9c',nines[0],'TsTc',1),['5s','9h','9s','Ac','Ad','As']);
  assert.deepEqual(graph(slug,5),jam.flatMap(j=>nines.map(h=>percent(read(j,h,'C')))));
  const add=kept(red,'SB',nines[0],k=>k==='QQ');
  assert.equal(kept(id,'SB',nines[0],k=>k==='QQ').length,0);
  assert.deepEqual(graph(slug,6),[0,.002,.005,.01].map(f=>
    round(81*dealShare(id,nines[0],add.map(([c,w])=>[c,w*f]))-23,3)));
  assert.deepEqual(graph(slug,6),[.2,.041,-.193,-.569]);
});

test('T8o meets an identical 22-shove range with all twelve suits. A heart changes the showdown, not the blockers',()=>{
  const slug='eight-of-hearts',id=jam[1];
  replay(slug,id,eights[0],'RAI',23);
  const all=kept(id,'BB','',k=>k==='T8o').map(([h])=>h);
  assert.equal(all.length,12);
  assert.ok(all.every(h=>kept(id,'SB',h).length===22));
  assert.deepEqual(graph(slug,1),eights.map(h=>percent(read(id,h,'C'))));
  assert.deepEqual(graph(slug,2),['AKs','A9o'].flatMap(k=>eights.map(h=>equity(id,h,key=>key===k))));
  assert.deepEqual(graph(slug,3),[36.36,18.18,15.91]);
  assert.equal(river('QhJh2d7h','Th8d','As9h',1).length,16);
  assert.equal(river('QhJh2d7h','Ts8h','As9h',1).length,8);
  assert.deepEqual(graph(slug,4),[93.18,95.45,93.18]);
  assert.deepEqual(river('QhJh2d9h','Ts8h','AsKs',-1),['Tc','Td']);
  assert.equal(riverOutcomes('QhJh2d9h','Ts8h','AsKs').find(r=>r.card==='Th').hero.category,8);
  assert.deepEqual(graph(slug,5),eights.map(h=>replyEV(id,h)));
  assert.deepEqual(graph(slug,6),eights.flatMap(h=>[0,.01].map(f=>{
    const more=kept(red,'SB',h,k=>k==='QQ').map(([c,w])=>[c,w*f]);
    return round(81*dealShare(id,h,more)-23,3);
  })));
  assert.deepEqual(graph(slug,6),[2.993,2.502,2.528,2.057,.277,-.192]);
});

const pairsQ=['6s6c','9s9c','6h6c','9h9c'];
const redSizes=[tiny,quarters[1]];
test('QJ2 66 leaves twice the A9o weight of 99, does not block KK and loses most nine turns',()=>{
  const slug='sixes-first',id=quarters[1];
  replay(slug,id,pairsQ[0],'R8.75',8.75);
  assert.deepEqual(graph(slug,1),redSizes.flatMap(j=>pairsQ.slice(0,2).map(h=>percent(read(j,h,'RAI')))));
  assert.deepEqual(graph(slug,2),['KK','QQ','AKs'].flatMap(k=>redSizes.map(j=>amount(j,'SB',k))));
  assert.deepEqual(graph(slug,3),pairsQ.slice(0,2).flatMap(h=>['KK','A9o'].map(k=>amount(id,'SB',k,h))));
  assert.deepEqual(graph(slug,4),['A9o','AKs','KK'].flatMap(k=>pairsQ.slice(0,2).map(h=>equity(id,h,key=>key===k))));
  assert.deepEqual(graph(slug,5),[4.55,77.27,4.55,100,90.91,86.36]);
  assert.deepEqual(river('QhJh2d9d','6s6c','As9h',1),['6d','6h']);
  assert.deepEqual(river('QhJh2d9d','9s9c','KhKc',-1),['Kd','Ks','Tc','Td','Th','Ts']);
  assert.deepEqual(graph(slug,6),pairsQ.map(h=>percent(read(id,h,'RAI'))));
  assert.deepEqual(graph(slug,7),pairsQ.map(h=>cost(id,h,'RAI','C')));
});

const top=['Qs8d','Qs8h'],aces=['AsAd','AhAd'];
test('Q8 splits only over the small bet. The bigger price removes AhKh outright even before the BB holds Ah',()=>{
  const slug='queen-eight',q=quarters[1];
  replay(slug,tiny,top[0],'R3.5',3.5);
  assert.deepEqual(graph(slug,1),redSizes.flatMap(id=>top.map(h=>percent(read(id,h,'RAI')))));
  const q8=kept(tiny,'BB','',k=>k==='Q8o');
  assert.equal(q8.length,9);
  for(const id of redSizes)assert.ok(nodes[id].actions.some(a=>a.code==='F'&&a.freq>0));
  assert.match(lesson(slug).sections[0].chart.insight,/Q8o[^。]*棄/);
  for(const [h] of q8){
    assert.equal(read(tiny,h,'C'),Number(h.endsWith('8h')));
    assert.equal(read(q,h,'RAI'),1);
  }
  assert.deepEqual(graph(slug,2),redSizes.flatMap(id=>
    [amount(id,'SB','QQ',top[0]),amount(id,'SB','KK',top[0]),
      sum(kept(id,'SB',top[0],(_,c)=>c==='AhKh'))]));
  assert.deepEqual(graph(slug,3),top.flatMap(h=>[equity(tiny,h,k=>k==='AKs'),equity(tiny,h,(k,c)=>k==='AKs'&&c!=='AhKh')]));
  assert.deepEqual(graph(slug,4),[0,0,20.45,0]);
  assert.equal(river('QhJh2dTh','Qs8h','AsKs',1).filter(c=>c[1]==='h').length,9);
  assert.equal(river('QhJh2dTh','Qs8h','AhKh',-1).length,44);
  assert.deepEqual(graph(slug,5),[...top,...aces].map(h=>percent(read(q,h,'RAI'))));
  assert.deepEqual(graph(slug,6),aces.flatMap(h=>[amount(q,'SB','AKs',h),amount(q,'SB','KK',h)]));
  assert.deepEqual(graph(slug,7),[...top,...aces].map(h=>cost(q,h,'RAI','C')));
});

const fLast=quarters[0]+'-vs-RAI',ends=redSizes.map(id=>id+'-vs-RAI');
const side=['KsQd','KhQd','Ad2s'],catchers=['As9h','Ah9d','As9d'];
function reopen(slug,id,h,price){
  const l=lesson(slug),{lead,lesson:controls,rows}=readerData(l);
  const [first]=exampleRows(rows,null,lead,controls.holding),t=sceneAt(first);
  assert.deepEqual([first.line[1],controls.nodeIds[0],t.actor,t.board,first.holding],
    ['R'+price+'-RAI',id,'SB',nodes[id].board,h]);
  assert.equal(t.pot,58+price);
  assert.equal(t.seats.find(s=>s.name==='SB').behind,23-price);
  assert.equal(t.seats.find(s=>s.name==='BB').behind,0);
  const doc=articleText(articleById.get(l.id));
  for(const s of [boardText(h),boardText(nodes[id].board),price+'bb','23bb',(23-price)+'bb']){
    assert.ok(l.intro.includes(s)&&doc.includes(s),slug+' '+s);
  }
}
test('555 after a shove, blocking K5o works for KhQd, while Ad2s cuts AA in half',()=>{
  const slug='block-quads';
  reopen(slug,fLast,side[0],8.75);
  assert.deepEqual(graph(slug,1),side.map(h=>percent(read(five,h,'R8.75'))));
  assert.deepEqual(graph(slug,2),side.flatMap(h=>['K5o','AA'].map(k=>amount(fLast,'BB',k,h))));
  assert.deepEqual(graph(slug,3),side.flatMap(h=>[equity(fLast,h),equity(fLast,h,k=>k!=='K5o')]));
  assert.deepEqual(graph(slug,4),[0,15.91,17.05,1.14,9.09,87.5]);
  assert.deepEqual(river('5h5d5c2c','Ad2s','AhAc',0),['5s']);
  assert.deepEqual(river('5h5d5c2c','Ad2s','AhTc',-1),['Td','Th','Ts']);
  assert.deepEqual(graph(slug,5),side.map(h=>cost(fLast,h,'C','F')));
  assert.deepEqual(graph(slug,6),side.map(h=>percent(read(fLast,h,'C'))));
  for(const h of side)assert.ok(Math.abs(equity(fLast,h)*.81-14.25-cost(fLast,h,'C','F'))<.005);
});

test('an A9 that bet 3.5 or 8.75 must compare the amount still due against the shoving range for that size',()=>{
  const slug='nine-last-price';
  reopen(slug,ends[0],catchers[0],3.5);
  const l=lesson(slug);
  assert.ok(l.nodeIds.includes(ends[1]));
  assert.deepEqual(graph(slug,1),[3.5,8.75].map(p=>percent((23-p)/81)));
  assert.deepEqual(graph(slug,2),redSizes.flatMap(id=>catchers.map(h=>percent(response(id,h,'RAI').share))));
  assert.deepEqual(graph(slug,3),['Q8o','TT','AA'].flatMap(k=>ends.map(id=>amount(id,'BB',k,catchers[0]))));
  assert.deepEqual(graph(slug,4),catchers.slice(0,2).flatMap(h=>['AA','99'].map(k=>amount(ends[1],'BB',k,h))));
  assert.deepEqual(graph(slug,5),[36.36,31.82,38.64,31.82,22.73,18.18]);
  assert.equal(riverOutcomes('QhJh2dTh','As9h','TsTc').find(r=>r.card==='2h').result,-1);
  assert.deepEqual(graph(slug,6),ends.flatMap(id=>catchers.map(h=>equity(id,h))));
  assert.deepEqual(graph(slug,7),ends.flatMap(id=>catchers.map(h=>cost(id,h,'C','F'))));
  assert.deepEqual(graph(slug,8),ends.flatMap(id=>catchers.map(h=>percent(read(id,h,'C')))));
  assert.deepEqual(graph(slug,9),catchers.map(h=>cost(red,h,'R8.75','R3.5')));
  const example=l.sections[8].paragraphs.join('');
  for(const a of ['R3.5','R8.75'])assert.ok(example.includes(round(read(red,catchers[0],a,true),3)+'bb'));
  assert.ok(example.includes(round(8.75-read(ends[1],catchers[0],'C',true),2)+'bb'));
});

test('if the BB shoves over either size the reader fixes BB cards and measures only the SB response',()=>{
  for(const [slug,id] of [['sixes-first',ends[1]],['queen-eight',ends[0]]]){
    const l=lesson(slug),h=l.holding;
    assert.deepEqual(l.replyStudy,{id,combo:h});
    const {spectrum,nodeIds}=readerData(l).lesson;
    assert.ok(nodeIds.includes(id));
    const {current}=replySizes(spectrum[0],'BB',h,spectrum[6]);
    assert.equal(current.id,id);
    assert.ok(current.rate>0&&!current.reason);
    assert.ok(articleText(articleById.get(l.id)).includes('/study/'+equityPath(...spectrum)));
  }
});

test('66 can fold out more A9o than 99. Reconstruct both payouts from SB folds and calls after betting 8.75',()=>{
  const slug='sixes-first',id=ends[1],black=pairsQ.slice(0,2);
  assert.deepEqual(graph(slug,8),black.flatMap(h=>['F','C'].map(a=>round(response(id,h,a,k=>k==='A9o').mass,3))));
  assert.deepEqual(graph(slug,9),black.flatMap(h=>{
    const call=response(id,h,'C');
    return [round(43.75*(1-call.share),3),round((81*round(call.eq,5)-23)*call.share,3)];
  }));
});

test('Q8o facing 3.5 and 8.75 cannot count its showdown equity against the hands that fold to the shove',()=>{
  const h=top[0],slug='queen-eight';
  assert.deepEqual(graph(slug,8),ends.flatMap(id=>[
    percent(response(id,h,'F').share),percent(round(response(id,h,'C').eq,5))]));
  for(const id of ends){
    const call=response(id,h,'C'),pot=nodes[nodes[id].parent].pot;
    const ev=pot*(1-call.share)+(81*call.eq-23)*call.share;
    assert.ok(Math.abs(ev-read(nodes[id].parent,h,'RAI',true))<.001);
  }
});

test('the three suited AK combinations in the original check on the small bet actually call after a shove',()=>{
  assert.ok(lesson('heart-broadway').nodeIds.includes(ends[0]));
  assert.deepEqual(draws.map(h=>read(ends[0],h,'C')),[1,1,1]);
  assert.equal(round(response(tiny,'AhKh','RAI').mass,3),1.697);
});
