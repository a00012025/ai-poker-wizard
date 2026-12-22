import {rareRaise,reportMetrics} from './links.js';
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
  const title=s.opener+' 對 '+s.defender+' · '+current.spot[role].actor+' 的'+reportMetrics[metric];
  const adjacent=pair(rows,current);
  const unusual=rows.filter(r=>r.thin);
  const limit=unusual.length?'* 標記的 '+unusual.map(r=>r.label).join('、')+' 的翻前加注尺寸使用率低於 1%，不納入相鄰碼量的比較。':'';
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
  return {rows,title,headline,detail,peer:current===a?b.key:a.key};
}

function scale(rows){
  const values=rows.map(r=>r.value);
  const step=Math.max(5,Math.ceil((Math.max(...values)-Math.min(...values))/10)*5);
  const center=Math.round((Math.max(...values)+Math.min(...values))/2);
  const lo=Math.max(0,Math.min(Math.floor(Math.min(...values)),center-step,100-2*step));
  const hi=Math.min(100,Math.max(Math.ceil(Math.max(...values)),lo+step*2));
  return {lo,hi};
}

// Seat, pot and board family stay fixed. Axis spacing is ordinal: only
// observed stack sizes are selectable. The guide marks the current row.
function curve(rows,selected,metric,peer){
  const {lo,hi}=scale(rows);
  const current=rows.find(r=>r.key===selected);
  const points=rows.map(({value},i)=>[100*i/(rows.length-1),100*(hi-value)/(hi-lo)]);
  const axis=[hi,(hi+lo)/2,lo].map(v=>`<span>${v}%</span>`).join('');
  const path=points.map(p=>p.join(',')).join(' ');
  const marker=(r,i)=>{
    const [x,y]=points[i];
    const state=r.key===selected?' is-current':peer===r.key?' is-peer':r.thin?' is-thin':'';
    return `<i class="depth-mark${state}" style="left:${x}%;top:${y}%" title="${r.label} · ${pct(r.value)}" data-depth-mark="${r.key}"></i>`;
  };
  const key=r=>`<button type="button" data-sweep="${r.key}" aria-label="${r.label} · ${pct(r.value)}" aria-pressed="${r===current}"
    ${r.key===peer?'class="depth-peer"':''}>${r.label}${r.thin?'*':''}</button>`;
  const [x]=points[rows.indexOf(current)];
  return `<div class="depth-chart${metric==='eq'?' depth-eq':''}">
    <div class="depth-cap"><span>有效碼量</span><b data-current-depth>${current.label} · ${pct(current.value)}</b></div>
    <div class="depth-plot" data-range-axis aria-hidden="true">
      <div class="depth-scale">${axis}</div>
      <div class="depth-line">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="0" y1="50" x2="100" y2="50" stroke="var(--stroke)" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>
          <line x1="${x}" y1="0" x2="${x}" y2="100" stroke="var(--ink)" stroke-opacity=".45" vector-effect="non-scaling-stroke"/>
          <polygon points="0,100 ${path} 100,100" fill="var(--ink)" opacity=".09"/>
          <polyline points="${path}" fill="none" stroke="var(--ink)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
        </svg>
        ${rows.map(marker).join('')}
        <span class="depth-start">${rows[0].label}</span><span class="depth-end">${rows.at(-1).label}</span>
      </div>
    </div>
    <div class="depth-choices" style="--n:${Math.min(rows.length,6)}" role="group" aria-label="比較碼量">${rows.map(key).join('')}</div>
  </div>`;
}

export function depthPanel(s){
  const note=depthNote(s);
  if(!note)return '';
  const {rows,title,headline,detail,peer}=note;
  return `<section class="match-depth">
    <h3>${title}</h3>${curve(rows,s.depth,s.metric,peer)}
    <div class="spot-trend"><h3>${headline}</h3><p>${detail}</p></div>
    <small>橫軸按有解的碼量等距排列。點選任一碼量，對照相鄰兩桌。每桌的翻前範圍也會改變。</small>
  </section>`;
}

export function checkedLinks(s){
  const choices=matches.filter(x=>x.depth===s.depth&&x.pot===s.pot&&checkedReport(x,s.role));
  if(!choices.length)return '';
  return `<div class="report-nearby"><small>以下對局只統計有過牌的翻牌，另列在矩陣外</small>
    ${choices.map(x=>`<button class="secondary" aria-pressed="${sameSeats(x,s)}" data-pair="${x.opener}:${x.defender}">${x.opener} 對 ${x.defender}</button>`).join('')}
    </div>`;
}
