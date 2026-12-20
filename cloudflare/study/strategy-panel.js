import {share} from './share.js';
import tables from './icm.json' with {type:'json'};
import nodes from './data.js';
import {seats,selectControl} from './pair-grid.js';
import {renderEvidence,matrixCells} from './evidence.js';
import {actionShares} from './strategy-profile.js';
import {finalOpening,finalOpeningPanel,finalOpeningText} from './final-opening.js';
export {actionShares};

import {actionColors} from './action-colors.js';
import {events,describe,historyText,stageText} from './notation.js';

const numeric=x=>(x*100).toFixed(1)+'%';
const labels={fold:'蓋牌',call:'跟注／補盲／過牌',raise:'非全下加注',jam:'全下'};
const exact=new Map();
const index=new Map(tables.map(t=>['MTTGeneral_ICM8m'+t.field+'PT'+t.stage+'/'+t.stacks,t]));

export function lineKey(n){
  const actions=n.line[0].split('-');
  const live=actions.filter(x=>x&&x!=='F');
  if(!live.length)return n.actor;
  const first=seats[actions.indexOf(live[0])];
  if(live.length===1&&live[0]==='C'&&n.actor==='BB')return 'BB-limp';
  if(live.some(c=>!c.startsWith('R')))return;
  const parent=nodes[n.parent];
  const code=live.at(-1);
  const primary=parent?.actions.filter(a=>a.code.startsWith('R')&&!a.jam)
    .sort((a,b)=>b.freq-a.freq)[0];
  const suffix=parent?.actions.find(a=>a.code===code)?.jam?'-jam':
    primary&&primary.code!==code?'-size'+code.slice(1):'';
  if(live.length===1&&n.actor==='BB')return 'BB-'+first+suffix;
  if(first!=='BTN'||actions[6]!=='F')return;
  if(live.length===2&&n.actor==='BTN')return 'BTN-BB3'+suffix;
  if(live.length===3&&n.actor==='BB'&&!parent?.line[0].includes('RAI'))return 'BB-BTN4'+suffix;
}

for(const [id,n] of Object.entries(nodes)){
  if(n.board)continue;
  const key=lineKey(n);
  if(!key)continue;
  const table=index.get(n.gametype+'/'+n.stacks);
  if(table)table.lines[key]??=id;
  if(n.mode==='ChipEV'&&!id.startsWith('x-'))exact.set(n.stacks+'/'+key,id);
}

export function baseline(t,key){
  return exact.get(t.stacks+'/'+key);
}

export function lineName(key){
  const [seat,other]=key.split('-');
  if(!other)return seat+' 開池決策';
  if(other==='limp')return 'BB 對 SB 補盲';
  const size=key.split('-size')[1];
  if(size)return lineName(key.split('-size')[0])+'到 '+size+'bb';
  const jam=key.endsWith('-jam');
  if(other==='BB3'||other==='BTN4'){
    return seat+' 對 '+(other==='BB3'?'BB 3bet':'BTN 4bet')+(jam?' 全下':'');
  }
  return seat+' 對 '+other+(jam?' 直接推':' 開池');
}

function variants(t,final,key){
  const ref=baseline(t,key);
  const result=ref?[{id:ref,title:'ChipEV',table:null}]:[];
  const others=tables.filter(x=>x.lines[key]&&x.field===t.field&&x.id!==t.id&&
    (final?x.stage==='FT'&&(x.track||x.stacks[5]===t.stacks[5]):x.track===t.track));
  if(!final)others.sort((a,b)=>b.remaining-a.remaining);
  for(const x of [t,...others]){
    const title=final?(x.stacks.every(s=>s===x.stacks[0])?'等碼 '+x.stacks[0]+'bb':x.stacks.join(' / ')):'剩 '+x.remaining+' 人';
    result.push({id:x.lines[key],title,table:x});
  }
  return result;
}

function row({id,title,table},t,hand,h,v,metric){
  const n=nodes[id],s=actionShares(n,hand);
  const mix=s?Object.entries(s).map(([k,x])=>`<i style="background:${actionColors[k]};width:${x*100}%"></i>`).join(''):'';
  const rp=table?.rp[h*8+v];
  const caption=table===t?'ICM':title;
  const line=events(n).filter(a=>a.code!=='F').map(describe).join(' → ')||'未開池';
  const approx=hand&&!n.hands[hand]?'約 ':'';
  const value=s?approx+numeric(s[metric]):'—';
  const distribution=s?Object.entries(s).filter(([,p])=>p>0).map(([a,p])=>labels[a]+' '+numeric(p)).join('，'):'沒有資料';
  return `<button data-review="${id}" class="icm-row" aria-label="${caption}，${approx}${distribution}，查看範圍與 EV">
    <span>${caption}<small>${n.actor} ${n.depth}bb · ${line}${rp!=null?' · RP '+(100*rp).toFixed(1):''}</small></span>
    <span class="icm-bar" title="${distribution}">${mix}</span><b>${value}</b></button>`;
}

export function comparison(t,h,v,final,{spot,hand,metric}){
  const data=variants(t,final,spot);
  const render=d=>row(d,t,hand,h,v,metric);
  const primary=data.filter(d=>!d.table||d.table===t);
  const more=data.filter(d=>d.table&&d.table!==t);
  const formats=final?finalOpeningPanel(finalOpening(t,spot,hand,baseline(t,spot)),metric):'';
  const detail=final?'各組籌碼依 UTG 到 BB 排列，另列三組基準桌及 BTN 碼量相同的配置。':'固定八家籌碼，對照各階段有收錄的解。';
  return primary.map(render).join('')+formats+(more.length?`<details class="risk-extra" data-panel="variants"><summary>${final?'其他決賽桌配置':'其他賽程階段'} · ${more.length} 組</summary>
    <small>${detail}</small>${more.map(render).join('')}</details>`:'');
}

const samples=Object.fromEntries(matrixCells(nodes['c30-UTG']).map(({name})=>[name,name]));
const base='https://ai-poker-wizard.app/study/';

export function selection(t,h,v,preferred={}){
  const lines=Object.keys(t.lines);
  const opener=seats[h===7?v:h];
  const defaults=h===7?'BB-'+opener:opener;
  return {
    spot:[preferred.spot,defaults].find(k=>lines.includes(k))||lines[0],
    hand:Object.hasOwn(samples,preferred.hand)?preferred.hand:'',
    metric:Object.hasOwn(labels,preferred.metric)?preferred.metric:'raise'
  };
}

export function strategyPreset(parts){
  if(!Array.isArray(parts)||![7,8].includes(parts.length)||!parts.every(p=>typeof p==='string'))return null;
  const [kind,id,h,v,spot,hand,metric,view]=parts;
  if(kind!=='strategy'||h===v||![h,v].every(x=>/^[0-7]$/.test(x)))return null;
  const t=tables.find(x=>x.id===id);
  if(!t||!Object.hasOwn(t.lines,spot)||!Object.hasOwn(labels,metric))return null;
  if(hand!=='all'&&!Object.hasOwn(samples,hand))return null;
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
  const table=tables.find(t=>t.id===id);
  const preset=selection(table,hero,villain,{hand:lesson.focus,metric:lesson.bountyStudy?.metric});
  return {id,hero,villain,pressureMetric,...preset,link:path(table,hero,villain,true,preset)};
}

export function strategyText(parts){
  const s=strategyPreset(parts);
  if(!s)return null;
  const {id,spot,hand,metric,hero:h,villain:v,final}=s;
  const t=tables.find(x=>x.id===id);
  const frequencies=x=>(100*x).toFixed(2)+'%';
  const header=['情境','UTG 到 BB 籌碼','行動線','行動者','BF','RP 百分點',...Object.values(labels),'資料'];
  const rows=variants(t,final,spot).map(({id:key,table})=>{
    const n=nodes[key],mix=actionShares(n,hand);
    const bf=table?.bf[h*8+v],rp=table?.rp[h*8+v];
    const approx=hand&&!n.hands[hand]?'約 ':'';
    const source=base+'spot/'+key+(hand?'/'+hand:'')+'.md';
    return [table?(table===t?'◆ ':'')+stageText(n)+' · 剩 '+table.remaining+' 人':'ChipEV',
      n.stacks.join(' / '),historyText(n),n.actor,bf??'—',rp==null?'—':(100*rp).toFixed(3),
      ...Object.keys(labels).map(k=>mix?approx+frequencies(mix[k]):'—'),'[節點]('+source+')'];
  });
  const formats=final?finalOpeningText(finalOpening(t,spot,hand,baseline(t,spot))):'';
  return [
    `# ICM 翻前比較 · ${lineName(spot)} · ${hand||'全範圍'} · ${labels[metric]}`,
    `GTO Wizard 八人桌，${t.field} 人賽，${stageText(t)}，剩 ${t.remaining} 人。◆ 選定桌，碼量以 bb 計，座位順序為 ${seats.join(' → ')}。`,
    `選定的壓力方向為 ${seats[h]} → ${seats[v]}。BF 是打光時損失與收益的獎金期望比值。RP 是相對 ChipEV 額外需要的勝率，單位百分點。策略欄是輪到行動者時的分配，會受其餘玩家影響，不能單靠這一對的 RP 推論。`,
    '## '+(final?'決賽桌籌碼分布':'固定八家籌碼看不同賽程'),
    [header,header.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'),
    '全下包含有效全下。跟到全下仍計入跟注。約值取 5 個百分點一格，— 表示缺資料或無足夠樣本。',
    (final?'比較有節點的基準桌和 BTN 同碼量的例子。':'保留相同的八個位置籌碼，只列有對應節點的階段。')+
      'ChipEV 只採用八家碼量相同且行動類型一致的解。可選尺寸與到達範圍可能不同。',
    ...(formats?[formats]:[]),
    '[同桌壓力矩陣]('+base+'pressure/'+id+'/'+h+'/'+v+(t.stage==='FT'&&!final?'/timeline':'')+'.md) · [互動策略比較]('+base+path(t,h,v,final,s)+')'
  ].join('\n\n');
}

export function strategyPanel(el,t,h,v,final,preferred={}){
  const lines=Object.keys(t.lines);
  if(!lines.length){
    el.innerHTML='<p>這桌只收錄對位壓力。要比較翻前範圍，請在千人賽勾選「只看附策略的配置」。</p>';
    return;
  }
  const state=selection(t,h,v,preferred);
  function draw(){
    const {spot}=state;
    const id=t.lines[spot];
    const n=nodes[id];
    const ref=baseline(t,spot);
    const desc=ref?'ChipEV 對照保持八家籌碼相同。'+(nodes[ref].gametype==='MTTGeneral_8m'?'非等碼採 Single Size 解。':'')+
      '下注尺寸和到達範圍可能不同。':'沒有相同籌碼分布和行動類型的 ChipEV 解。';
    const filters=selectControl(state,'spot','行動線',Object.fromEntries(lines.map(k=>[k,lineName(k)])))+
      selectControl(state,'hand','手牌',{'':'全範圍',...samples})+
      selectControl(state,'metric','比較行動',labels);
    const allOpen=el.querySelector('[data-panel=variants]')?.open;
    const wasOpen=el.querySelector('.risk-details')?.open;
    el.innerHTML=`<section class="risk-compare">
      <h2>這桌的翻前策略</h2>
      <p>現在輪到 ${n.actor} 決定。表裡的 RP 只算 ${seats[h]} 對 ${seats[v]} 的壓力，策略還要考慮其他玩家。</p>
      <div class="risk-controls lines">${filters}</div>
      <div class="risk-key">${Object.entries(labels).map(([k,l])=>`<span><i style="background:${actionColors[k]}"></i>${l}</span>`).join('')}</div>
      <small>${desc}點選一列查看範圍和 EV。</small>
      <div class="icm-rows"></div>
      <details class="risk-extra risk-details"><summary>查看範圍與 EV</summary><div class="node-data"></div></details>
      <details class="risk-extra"><summary>數據怎麼算？</summary>
        <p>RP 單位是百分點。右側數字是選定行動的頻率，含有效全下的下注都歸在「全下」。例如 BTN 有 20bb，兩盲最多只剩 15bb，推到 15bb 就已經足夠。跟全下仍算跟注。</p>
        <p>「約」表示沒有該手的個別 EV，策略以 5 個百分點一格近似。長條顏色代表各種行動的比例。— 表示沒有可用樣本。</p>
      </details><div class="strategy-share"></div></section>`;
    const details=el.querySelector('.risk-details');
    function refreshComparison(open){
      el.querySelector('.strategy-share').innerHTML=share(path(t,h,v,final,state));
      el.querySelector('.icm-rows').innerHTML=comparison(t,h,v,final,state);
      const others=el.querySelector('[data-panel=variants]');
      if(others)others.open=!!open;
      const formats=el.querySelector('[data-panel=opening-formats]');
      if(formats){
        formats.open=!!preferred.formatsOpen;
        formats.ontoggle=()=>{preferred.formatsOpen=formats.open};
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
      preferred[key]=state[key]=s.value;
      draw();
      el.querySelector(`[data-filter="${key}"]`).focus({preventScroll:true});
    });
    el.querySelector('.icm-rows').onclick=e=>{
      const pick=e.target.closest('[data-format-hand]');
      if(pick){
        preferred.formatsOpen=true;
        changeHand(pick.dataset.formatHand);
        if(details.open)review(id);
        el.querySelector('[data-format-hand][aria-pressed=true]')?.focus({preventScroll:true});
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
