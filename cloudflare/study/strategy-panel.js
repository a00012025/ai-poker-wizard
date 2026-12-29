import {share} from './share.js';
import tables from './icm.json' with {type:'json'};
import nodes from './data.js';
import {seats,selectControl} from './pair-grid.js';
import {renderEvidence} from './evidence.js';
import {estimateNote} from './hand-classes.js';
import {withDecisions} from './on-demand.js';
import {actionShares,lineKey,lineName,handOptions} from './strategy-profile.js';
import {chipBook,bookTitle} from './opening-strategy.js';
import {openingStudies,finalOpeningPanel,finalOpeningText} from './final-opening.js';
import {available,finalIndex,finalDirection,finalLabels,finalReading,finalTitle} from './final-match.js';
export {actionShares,lineKey,lineName};

import {finalAlternatives,seatingPanel,seatingText} from './final-arrangement.js';
import {strategyLegend,strategySegments} from './strategy-bars.js';
import {events,describe,historyText,stageText} from './notation.js';

const numeric=x=>(x*100).toFixed(1)+'%';
const estimate='標示「約」的'+estimateNote;
const labels={fold:'蓋牌',call:'跟注／limp／過牌',raise:'非全下加注',jam:'全下'};
// The tool can be imported while the pressure table array is still empty.
// Join each exact table only after the selected route has supplied the data.
let exact,singleSize,finals;
const finalRoute=(t,key)=>finals?.match(t,key);
export function strategyTables(){
  if(!exact&&tables.length){
    exact=new Map();
    singleSize=new Map();
    const index=new Map(tables.map(t=>['MTTGeneral_ICM8m'+t.field+'PT'+t.stage+'/'+t.stacks,t]));
    for(const [id,n] of Object.entries(nodes)){
      if(n.board||n.mode==='PKO')continue;
      const key=lineKey(n);
      if(!key)continue;
      const table=index.get(n.gametype+'/'+n.stacks);
      if(table)table.lines[key]??=id;
      const book=chipBook(n);
      if(!book||id.startsWith('x-'))continue;
      // Keep the equal-stack Multi reference when Single adds the same depth.
      // A Single-only depth (e.g. 15bb) still has a valid comparison.
      const path=n.stacks+'/'+key;
      if(book==='single'&&!singleSize.has(path))singleSize.set(path,id);
      if(book==='multi'&&!n.stacks.every(d=>d===n.depth))continue;
      if(book==='multi'||!exact.has(path))exact.set(path,id);
    }
    finals=finalIndex(tables,nodes);
  }
  return tables;
}

export function strategyLines(t,final=true){
  strategyTables();
  return final&&finals?finals.lines(t):t.lines;
}

export function baseline(t,key,preferSingle=false){
  strategyTables();
  if(t.stage==='FT'&&t.lines)return finalRoute(t,key)?.reference?.id;
  const path=t.stacks+'/'+key;
  return (preferSingle&&singleSize?.get(path))||exact?.get(path);
}

const counts=new WeakMap();
const paired=(r,scope)=>scope==='fields'?!!r?.peer:
  !!r?.reference&&r.kind===(scope==='replies'?'reply':'open');
export function finalCoverage(t){
  strategyTables();
  if(!counts.has(t)){
    const routes=Object.keys(strategyLines(t)||{}).map(key=>finalRoute(t,key));
    const count=scope=>routes.filter(r=>paired(r,scope)).length;
    counts.set(t,{openings:routes.filter(r=>r?.kind==='open').length,
      open:count('open'),replies:count('replies'),fields:count('fields')});
  }
  return counts.get(t);
}

// If a table filter promises a matching defence, start with the selected
// pair when possible. Do not leave an unrelated opening selected below it.
export function matchedDecision(t,h,v,scope,preferred){
  strategyTables();
  const choices=Object.keys(strategyLines(t)).map(spot=>({spot,r:finalRoute(t,spot)}))
    .filter(({r})=>paired(r,scope));
  const row=choices.find(({spot})=>spot===preferred)||
    choices.find(({r})=>r.h===h&&r.open?.i===v)||choices.find(({r})=>r.h===v&&r.open?.i===h)||
    choices.find(({r})=>r.h===(r.kind==='open'&&h===7?v:h))||choices[0];
  return row?.spot;
}

export function finalSeats(t,spot,v){
  const r=finalRoute(t,spot);
  if(!r)return;
  return finalDirection(r,r.h,v);
}

function variants(t,final,key){
  const ref=baseline(t,key);
  const original=final&&finalRoute(t,key);
  const result=ref?[{id:ref,title:'Chip EV',table:null}]:[];
  const matches=tables.filter(x=>x.field===t.field&&x.id!==t.id&&strategyLines(x,final)[key]&&
    (final?original&&x.stage==='FT'&&finalRoute(x,key)?.price===original.price:
      t.track&&x.track===t.track&&String(x.stacks)===String(t.stacks)));
  const others=original?finalAlternatives(matches,t,original.h):
    matches.sort((a,b)=>b.remaining-a.remaining).map(table=>({table}));
  for(const {table:x,group} of [{table:t},...others]){
    const title=final?(x.stacks.every(s=>s===x.stacks[0])?'對稱碼量 '+x.stacks[0]+'bb':x.stacks.join(' / ')):'剩 '+x.remaining+' 人';
    result.push({id:strategyLines(x,final)[key],title,table:x,group});
  }
  return result;
}

// Non-final comparisons match the decision type, not necessarily its price.
// List all sizes contributing to the non-all-in column, including options
// such as a covering BTN's 14.9bb raise before a 15bb effective all-in.
const prices=list=>list.filter(a=>a.code.startsWith('R')&&!a.jam).map(a=>a.code.slice(1)+'bb');
function offeredSizes(n){
  const sizes=prices(n.actions);
  return sizes.length?(/[CR]/.test(n.line[0])?'加到 ':'開到 ')+sizes.join('、'):'';
}

function sizeCaution(data,t,final){
  if(final)return '';
  // On identical stacks a shove has the same effective price whether one
  // source records the stack or uses its all-in code. Earlier opens can vary.
  const signature=({id})=>prices(events(nodes[id])).join('/')+'|'+offeredSizes(nodes[id]);
  const selected=signature(data.find(d=>d.table===t));
  const diff=data.find(d=>signature(d)!==selected);
  const limit=diff?(diff.table?'其他階段若':'這兩列的')+'開池或加注尺寸不同，不能把頻率差異全歸因於 ICM。':'';
  const mixed=data.some(({id})=>prices(nodes[id].actions).length>1);
  return limit+(mixed?'「非全下加注」是各個加注尺寸的頻率合計。':'');
}

function row({id,title,table},t,hand,h,v,metric,final){
  const n=nodes[id],s=actionShares(n,hand);
  const mix=s?strategySegments(s):'';
  const rp=table?.rp[h*8+v];
  const caption=table===t?'ICM':title;
  const earlier=events(n).filter(a=>a.code!=='F').map(describe).join(' → ');
  const line=[earlier,!final&&offeredSizes(n)].filter(Boolean).join(' · ')||'未開池';
  const approx=hand&&s&&!n.hands[hand]?'約 ':'';
  const value=s&&(!final||available(n,metric))?approx+numeric(s[metric]):'—';
  const names=final?finalLabels(n):labels;
  const distribution=s?Object.entries(s).filter(([,p])=>p>0).map(([a,p])=>names[a]+' '+numeric(p)).join('，'):'沒有資料';
  const seat=n.actor+' '+n.depth+'bb';
  const risk=rp!=null?' · RP '+(100*rp).toFixed(1):'';
  const detail=final?`<small>${seat} · ${line}${risk}</small>`:
    ` <small class="icm-seat">${seat}${risk?risk+'%':''}</small><small>${line}</small>`;
  return {approx,html:`<button data-review="${id}" class="icm-row" aria-label="${caption}，${line}，${approx}${distribution}，查看範圍與 EV">
    <span>${caption}${detail}</span>
    <span class="icm-bar" title="${approx}${distribution}">${mix}</span><b>${value}</b></button>`};
}

export function comparison(t,h,v,final,state,panel=(_ids,render)=>render()){
  const {spot,hand,metric}=state;
  const data=variants(t,final,spot);
  const route=final&&finalRoute(t,spot);
  const [actor,opponent]=finalDirection(route,h,v);
  const render=d=>row(d,t,hand,actor,opponent,metric,final);
  const primary=data.filter(d=>!d.table||d.table===t);
  const more=data.filter(d=>d.table&&d.table!==t&&!d.group);
  const seatsPanel=seatingPanel(primary.at(-1),data.filter(d=>d.group),actor,opponent,state,panel);
  const formats=openingStudies(t,route,opponent,{spot,hand,metric}).map(({key,label,ids,read})=>
    `<details class="risk-extra opening-formats" data-panel="${key}">
    <summary>${label}</summary>${panel(ids,()=>finalOpeningPanel(read(),metric))}</details>`).join('');
  const detail=final?'基準桌依 UTG 到 BB 列出籌碼。輪到你時的碼量可能不同。':'固定八家籌碼，對照各階段有收錄的解。';
  const group=items=>panel(hand?items.map(d=>d.id):[],()=>{
    const r=items===primary&&finalReading(t,route,nodes,h,v,{hand,metric});
    const lead=r?`<div class="ft-contrast">
      ${r.delta?`<b>${r.delta}</b>`:`<strong>${r.title}</strong>`}
      ${r.risk?`<p>${r.risk}</p>`:''}<small>${r.note}</small></div>`:'';
    const rows=items.map(render);
    return lead+rows.map(r=>r.html).join('')+(rows.some(r=>r.approx)?'<small>'+estimate+'</small>':'');
  });
  const caution=sizeCaution(data,t,final);
  return (caution?`<small>${caution}</small>`:'')+group(primary)+seatsPanel+formats+(more.length?`<details class="risk-extra" data-panel="variants"><summary>${final?'其他決賽桌配置':'其他賽程階段'} · ${more.length} 組</summary>
    <small>${detail}</small>${group(more)}</details>`:'');
}

const base='https://ai-poker-wizard.app/study/';

export function selection(t,h,v,preferred={},final=true){
  const menu=strategyLines(t,final);
  const lines=Object.keys(menu);
  const opener=seats[h===7?v:h];
  const defaults=h===7?'BB-'+opener:opener;
  const response=final&&t.stage==='FT'&&h>v&&lines.find(k=>{
    const r=finalRoute(t,k);
    return r?.h===h&&r.open?.i===v&&!r.open.jam&&!r.open.limp;
  });
  const other=final&&t.stage==='FT'&&h>v&&lines.find(k=>{
    const r=finalRoute(t,k);
    return r?.h===h&&r.open?.i===v;
  });
  const standalone=!final&&!t.track;
  const jam=standalone&&h===7&&defaults+'-jam';
  const fallback=(final||standalone)&&h===7&&opener;
  const spot=[preferred.spot,response,other,defaults,jam,fallback].find(k=>lines.includes(k))||lines[0];
  const node=nodes[menu[spot]];
  const initial=standalone&&node&&['raise','jam','call'].find(k=>available(node,k));
  return {
    spot,
    hand:Object.hasOwn(handOptions,preferred.hand)?preferred.hand:'',
    metric:Object.hasOwn(labels,preferred.metric)?preferred.metric:initial||'raise'
  };
}

export function strategyPreset(parts){
  if(!Array.isArray(parts)||![7,8].includes(parts.length)||!parts.every(p=>typeof p==='string'))return null;
  const [kind,id,h,v,spot,hand,metric,view]=parts;
  if(kind!=='strategy'||h===v||![h,v].every(x=>/^[0-7]$/.test(x)))return null;
  const t=strategyTables().find(x=>x.id===id);
  if(!t||!Object.hasOwn(strategyLines(t,!view),spot)||!Object.hasOwn(labels,metric))return null;
  if(hand!=='all'&&!Object.hasOwn(handOptions,hand))return null;
  if(parts.length===8&&(view!=='timeline'||t.stage!=='FT'||!t.track))return null;
  return {id,hero:+h,villain:+v,spot,hand:hand==='all'?'':hand,metric,final:t.stage==='FT'&&!view};
}

function path(t,h,v,final,{spot,hand,metric}){
  const suffix=t.stage==='FT'&&!final?'/timeline':'';
  return ['strategy',t.id,h,v,spot,hand||'all',metric].join('/')+suffix;
}

// The pressure axis (BF or RP) and the action axis have independent units.
export function featuredStrategy(lesson){
  const {id,hero,villain,metric:pressureMetric}=lesson.rotation;
  const table=strategyTables().find(t=>t.id===id);
  const linked=strategyPreset(lesson.strategyStudy?.split('/'));
  const same=linked?.final&&linked.id===id&&linked.hero===hero&&linked.villain===villain&&linked.hand===lesson.focus;
  const preset=selection(table,hero,villain,same?linked:{hand:lesson.focus,metric:lesson.bountyStudy?.metric});
  return {id,hero,villain,pressureMetric,...preset,link:path(table,hero,villain,true,preset)};
}

export function strategyText(parts){
  const s=strategyPreset(parts);
  if(!s)return null;
  const {id,spot,hand,metric,hero:h,villain:v,final}=s;
  const t=tables.find(x=>x.id===id);
  const route=final&&finalRoute(t,spot);
  const [actor,opponent]=finalDirection(route,h,v);
  const reading=finalReading(t,route,nodes,h,v,s);
  const frequencies=x=>(100*x).toFixed(2)+'%';
  const names=final?finalLabels(nodes[strategyLines(t)[spot]]):labels;
  const header=['情境','UTG 到 BB 籌碼','行動線','行動者','BF','RP %',...Object.values(names),'資料'];
  const data=variants(t,final,spot);
  const choices=data.filter(d=>d.group);
  let estimated=false;
  const rows=data.map(({id:key,table,group})=>{
    const n=nodes[key],mix=actionShares(n,hand);
    const bf=table?.bf[actor*8+opponent],rp=table?.rp[actor*8+opponent];
    const approx=hand&&mix&&!n.hands[hand]?'約 ':'';
    if(approx)estimated=true;
    const source=base+'spot/'+key+(hand?'/'+hand:'')+'.md';
    const tag=table===t?'◆ ':group?'對照桌 '+(choices.findIndex(d=>d.id===key)+1)+' · ':'';
    return [table?tag+stageText(n)+' · 剩 '+table.remaining+' 人':'Chip EV',
      n.stacks.join(' / '),[historyText(n),!final&&offeredSizes(n)].filter(Boolean).join(' · '),
      n.actor,bf??'—',rp==null?'—':(100*rp).toFixed(3),
      ...Object.keys(names).map(k=>mix&&(!final||available(n,k))?approx+frequencies(mix[k]):'—'),'[節點]('+source+')'];
  });
  const reference=baseline(t,spot);
  const formats=openingStudies(t,route,opponent,s).map(study=>finalOpeningText(study.read())).filter(Boolean);
  return [
    `# ICM 翻前比較 · ${finalTitle(route,spot)} · ${hand||'全範圍'} · ${names[metric]}`,
    `GTO Wizard 8 人桌，${t.field} 人賽，${stageText(t)}，剩 ${t.remaining} 人。◆ 選定桌，碼量以 bb 計，座位順序為 ${seats.join(' → ')}。`,
    `表中的壓力方向為 ${seats[actor]} → ${seats[opponent]}。BF 是打光時損失與收益的獎金 EV 比值。RP 是相對 Chip EV 額外需要的勝率，以 % 表示。策略欄是輪到行動者時的分配，會受其餘玩家影響，不能單靠這一對的 RP 推論。`,
    ...(reading?[reading.delta,reading.risk,reading.note].filter(Boolean):[]),
    '## '+(final?'決賽桌籌碼分布':t.track?'固定八家籌碼看不同賽程':'同桌 ICM 與 Chip EV'),
    [header,header.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'),
    '全下這一欄只計主動推的頻率。跟注全下仍算跟注。'+(estimated?estimate:'')+'— 表示無此行動或缺少資料。'+
      (final&&reference?'同桌 Chip EV 使用 Single Size 解，EV 只在同一解內比較。':''),
    (final?'決賽桌只列同一賽事規模、相同行動與價格的比較。保留行動者碼量、同一批籌碼換座位的配置優先，另列有解的基準桌。':'保留相同的八個位置籌碼，只列有對應節點的階段。')+
      (reading?'':referenceNote(reference,final))+sizeCaution(data,t,final),
    ...seatingText(data.find(d=>d.table===t),choices,actor,opponent,s),
    ...formats,
    '[同桌壓力矩陣]('+base+'pressure/'+id+'/'+h+'/'+v+(t.stage==='FT'&&!final?'/timeline':'')+'.md) · [互動策略比較]('+base+path(t,h,v,final,s)+')'
  ].join('\n\n');
}

function referenceNote(id,final){
  return id?'Chip EV 對照採用 '+bookTitle(chipBook(nodes[id]))+'，八家籌碼與行動類型相同。'+
    (final?'可選尺寸和到達範圍可能不同。':''):
    '沒有相同籌碼分布和行動類型的 Chip EV 解。';
}

export function strategyPanel(el,t,h,v,final,preferred={},onSpot){
  const state=selection(t,h,v,preferred,final);
  const menu=strategyLines(t,final);
  const lines=Object.keys(menu);
  if(!lines.length){
    el.innerHTML='<p>這桌只收錄對位壓力。可從配置選單找有翻前策略的牌桌。</p>';
    return;
  }
  function draw(){
    const {spot}=state;
    const id=menu[spot];
    const n=nodes[id];
    const ref=baseline(t,spot);
    const route=final&&finalRoute(t,spot);
    const [actor,opponent]=finalDirection(route,h,v);
    const names=final?finalLabels(n):labels;
    const desc=route&&route.kind!=='later'?'':referenceNote(ref,final);
    const filters=selectControl(state,'spot','行動線',Object.fromEntries(lines.map(k=>{
      const r=final&&finalRoute(t,k);
      return [k,finalTitle(r,k)+(r?.open&&r.reference?' · 同價':'')];
    })))+
      selectControl(state,'hand','手牌',{'':'全範圍',...handOptions})+
      selectControl(state,'metric','比較行動',names);
    const allOpen=el.querySelector('[data-panel=variants]')?.open;
    const wasOpen=el.querySelector('.risk-details')?.open;
    el.innerHTML=`<section class="risk-compare">
      <h2 tabindex="-1">這桌的翻前策略</h2>
      ${route?.open?'':`<p>現在輪到 ${n.actor} 決定。表裡的 RP 只算 ${seats[actor]} 對 ${seats[opponent]} 的壓力，策略還要考慮其他玩家。</p>`}
      <div class="risk-controls lines">${filters}</div>
      ${strategyLegend(names)}
      ${desc?`<small>${desc}點選一列查看範圍和 EV。</small>`:''}
      <div class="icm-rows"></div>
      <details class="risk-extra risk-details"><summary>查看範圍與 EV</summary><div class="node-data"></div></details>
      <details class="risk-extra"><summary>數據怎麼算？</summary>
        <p>RP 以 % 表示。右側數字是選定行動的頻率，含全下有效籌碼的下注都歸在「全下」。例如 BTN 有 20bb，兩盲最多只剩 15bb，推到 15bb 就已經足夠。跟注全下仍算跟注。</p>
        <p>長條顏色代表各種行動的比例。— 表示無此行動或缺少資料。${final&&ref?'同桌 Chip EV 使用 Single Size 解，EV 只在同一解內比較。':''}</p>
      </details><div class="strategy-share"></div></section>`;
    const details=el.querySelector('.risk-details');
    function refreshComparison(open){
      el.querySelector('.strategy-share').innerHTML=share(path(t,h,v,final,state));
      const rows=el.querySelector('.icm-rows');
      const groups=[];
      rows.innerHTML=comparison(t,h,v,final,{...state,compared:preferred.compared},(ids,render)=>{
        groups.push({ids,render});
        return `<div data-comparison="${groups.length-1}"></div>`;
      });
      const choose=rows.querySelector('[data-seating]');
      if(choose)choose.onchange=()=>{
        preferred.compared=choose.value;
        preferred.seating=true;
        const top=choose.getBoundingClientRect().top;
        refreshComparison(rows.querySelector('[data-panel=variants]')?.open);
        const next=rows.querySelector('[data-seating]');
        next.focus({preventScroll:true});
        window.scrollBy({top:next.getBoundingClientRect().top-top,behavior:'instant'});
      };
      for(const box of rows.querySelectorAll('[data-comparison]')){
        const {ids,render}=groups[box.dataset.comparison];
        const show=()=>withDecisions(box,ids,()=>{
          box.innerHTML=render();
          box.style.removeProperty('min-height');
        });
        const section=box.parentElement;
        if(section===rows){show();continue;}
        const key=section.dataset.panel;
        section.open=!!(key==='variants'?open:preferred[key]);
        section.ontoggle=()=>{
          if(key!=='variants')preferred[key]=section.open;
          if(section.open&&!box.childElementCount)show();
        };
        if(section.open)show();
      }
    }
    function changeHand(hand){
      preferred.hand=state.hand=hand;
      el.querySelector('[data-filter=hand]').value=hand;
      refreshComparison(el.querySelector('[data-panel=variants]')?.open);
    }
    function review(start){
      const list=variants(t,final,spot).map(d=>d.id);
      renderEvidence(details.querySelector('.node-data'),[start,...list.filter(k=>k!==start)],state.hand,false,changeHand);
    }
    refreshComparison(allOpen);
    details.ontoggle=()=>{
      if(details.open&&!details.querySelector('.node-data').childElementCount)review(id);
    };
    details.open=!!wasOpen;
    el.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{
      const key=s.dataset.filter;
      const beforeY=final&&s.getBoundingClientRect().top;
      const height=final&&el.querySelector('.icm-rows>[data-comparison]')?.offsetHeight;
      preferred[key]=state[key]=s.value;
      if(key==='spot'&&!final&&!t.track)state.metric=selection(t,h,v,preferred,final).metric;
      const replaced=key==='spot'&&onSpot?.(s.value);
      if(!replaced)draw();
      const panel=replaced||el;
      const control=panel.querySelector(`[data-filter="${key}"]`);
      control.focus({preventScroll:true});
      if(final){
        // The rotation above can change height. Reserve the previous chart
        // until its replacement arrives so the page doesn't clamp to its end.
        const box=panel.querySelector('.icm-rows>[data-comparison]');
        if(height&&box&&!box.querySelector('[data-review]'))box.style.minHeight=height+'px';
        window.scrollBy({top:control.getBoundingClientRect().top-beforeY,behavior:'instant'});
      }
    });
    el.querySelector('.icm-rows').onclick=e=>{
      const pick=e.target.closest('[data-format-hand]');
      if(pick){
        const key=pick.closest('[data-panel]').dataset.panel;
        preferred[key]=true;
        changeHand(pick.dataset.formatHand);
        if(details.open)review(id);
        el.querySelector(`[data-panel="${key}"] [data-format-hand][aria-pressed=true]`)?.focus({preventScroll:true});
        return;
      }
      const b=e.target.closest('[data-review]');
      if(!b)return;
      review(b.dataset.review);
      details.open=true;
      details.scrollIntoView({block:'start'});
    };
  }
  draw();
}
