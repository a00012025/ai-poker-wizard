import {rareRaise,reportMetrics} from './links.js';
import {sweep} from './pair-grid.js';
import {checkedReport} from './checked-report.js';
import matches from './matchups.json' with {type:'json'};

const sameSeats=(s,x)=>x.opener===s.opener&&x.defender===s.defender;
const caption=x=>x.depth+'bb · '+x.pot;
const byStack=(a,b)=>a.depth-b.depth;
const byDistance=s=>(a,b)=>Math.abs(a.depth-s.depth)-Math.abs(b.depth-s.depth)||byStack(a,b);
const pct=x=>x.toFixed(1)+'%';

// Guide the reader to existing data only through an explicit choice. A
// missing role or line must never silently inherit another formation's EV.
export function nearby(s,missing){
  const {role,family,depth,pot,opener,defender}=s;
  const options=matches.filter(x=>x[role].groups?.[family]||checkedReport(x,role));
  const cost=x=>Number(x.pot!==pot)*4+Number(x.opener!==opener)+Number(x.defender!==defender);
  const seats=options.filter(x=>x.depth===depth&&!sameSeats(s,x))
    .sort((a,b)=>cost(a)-cost(b)).slice(0,4);
  const pairs=options.filter(x=>sameSeats(s,x)).sort(byDistance(s)).sort((a,b)=>cost(a)-cost(b));
  const offers=(rows,title,label)=>rows.length?`<small>${title}</small>${rows.map(x=>
      `<button class="secondary" data-pair="${x.opener}:${x.defender}" data-pot="${x.pot}" data-depth="${x.depth}">${label(x)}${checkedReport(x,role)?' · 有過牌':''}</button>`
    ).join('')}`:'';
  const available=pairs.slice(0,5);
  const more=pairs.length>5?`<details class="compare-note"><summary>更多相同位置</summary>${offers(pairs.slice(5),'其他碼量或底池',caption)}</details>`:'';
  return `<div class="report-nearby"><h3>${opener} vs ${defender} · ${caption(s)}</h3>
    <p>${missing}。保留目前的牌面和比較項目，選一組有資料的對局。</p>
    ${offers(seats,'同樣是 '+depth+'bb',x=>x.opener+' 對 '+x.defender+' · '+x.pot)}
    ${offers(available,'同樣是 '+opener+' 對 '+defender,caption)}${more}</div>`;
}

function pair(rows,current){
  const normal=rows.filter(r=>!r.thin);
  if(current.thin||normal.length<2)return;
  const index=normal.indexOf(current),neighbors=normal.slice(Math.max(0,index-1),index+2).filter(r=>r!==current);
  const other=neighbors.sort((a,b)=>Math.abs(current.value-b.value)-Math.abs(current.value-a.value))[0];
  return [current,other].sort((a,b)=>a.key-b.key);
}

export function depthNote(s){
  const {family,role,metric}=s;
  const rows=matches.filter(x=>sameSeats(s,x)&&x.pot===s.pot&&x[role].groups?.[family])
    .sort(byStack).map(x=>({key:x.depth,label:x.depth+'bb',value:x[role].groups[family][metric],
      group:x[role].groups[family],thin:rareRaise(x),spot:x}));
  const current=rows.find(r=>r.key===s.depth);
  if(!current||rows.length<2)return;
  const title=s.opener+' 對 '+s.defender+' · 換碼量看 '+current.spot[role].actor+' 的'+reportMetrics[metric];
  const adjacent=pair(rows,current);
  const unusual=rows.filter(r=>r.thin);
  const limit=unusual.length?'其中 '+unusual.map(r=>r.label).join('、')+' 的翻前加注尺寸使用率低於 1%，不納入相鄰碼量的比較。':'';
  if(!adjacent)return {rows,title,headline:'先檢查翻前使用這個尺寸的頻率',detail:limit};
  const [a,b]=adjacent;
  const gap=b.value-a.value;
  const change=Math.abs(gap)<.05?'相差不到 0.05 個百分點':(gap>0?'增加':'減少')+' '+Math.abs(gap).toFixed(1)+' 個百分點';
  const headline=a.label+' → '+b.label+'，'+reportMetrics[metric]+change;
  const lastBet=r=>Number(r.spot.line.split('-').filter(v=>v[0]==='R').at(-1).slice(1));
  const amount=lastBet(a)===lastBet(b)?'翻前最後一次加注都是 '+lastBet(a)+'bb。':
    '翻前最後一次加注也從 '+lastBet(a)+'bb 換到 '+lastBet(b)+'bb。';
  const other=metric==='eq'||metric==='small'?['總下注率',r=>r.group.bet]:['大於四成池的下注',r=>r.group.bet-r.group.small];
  const detail=other[0]+'從 '+pct(other[1](a))+' 變成 '+pct(other[1](b))+'。'+amount+limit;
  return {rows,title,headline,detail};
}

export function depthPanel(s,palette){
  const note=depthNote(s);
  if(!note)return '';
  const {rows,title,headline,detail}=note;
  return `<section class="match-depth">
    ${sweep(rows,s.depth,null,title,palette)}
    <div class="spot-trend"><h3>${headline}</h3><p>${detail}</p></div>
    <small>點選柱狀圖可切換碼量。每一桌各自還原翻前行動與到達翻牌的範圍。</small>
  </section>`;
}

export function checkedLinks(s){
  const choices=matches.filter(x=>x.depth===s.depth&&x.pot===s.pot&&checkedReport(x,s.role));
  if(!choices.length)return '';
  return `<div class="report-nearby"><small>以下對局只統計有過牌的翻牌，另列在矩陣外</small>
    ${choices.map(x=>`<button class="secondary" aria-pressed="${sameSeats(x,s)}" data-pair="${x.opener}:${x.defender}">${x.opener} 對 ${x.defender}</button>`).join('')}
    </div>`;
}
