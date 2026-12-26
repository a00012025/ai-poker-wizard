import {firstPair} from './tool-starts.js';
import {frequencies,nearby,exampleHand,tone,response,percent,ratePair,evComparison} from './comparison-insights.js';
import {historyText} from './notation.js';
import {sizeComparison,sizeText,sizePanel} from './size-response.js';
import {thinRange} from './insights.js';
import {actionColor,actionColors} from './action-colors.js';
import {share as aiShare} from './share.js';
import {extra,extraPreset,allocationTable,table} from "./extra.js";
import nodes from './data.js';
import {withDecisions} from './on-demand.js';
import {preflopIndex,pairIds} from './preflop-index.js';
import {seats,matrix,selectControl,facts,note,sweep,bar,keyItems,positionControls,updateFilter} from './pair-grid.js';
import {renderEvidence,actionLabel} from './evidence.js';
import {hasGridHand} from './hand-classes.js';

const responses={flat:'跟注',raise:'非全下加注',shove:'直接推',fold:'棄牌'};
const levels=Object.fromEntries([...preflopIndex.availableLevels].sort((a,b)=>parseInt(a)-parseInt(b)||a.length-b.length).map(k=>[
  k,k==='2'?'面對一般開池':k==='2jam'?'面對 open jam':'面對 '+parseInt(k)+'bet'+(k.endsWith('jam')?' jam':'')
]));
import {depths} from './ladder.js';

export function versus(depth,a,b,level,variant){
  const ids=pairIds(depth,a,b,level);
  return ids.includes(variant)?variant:ids[0];
}

function sizeLabels(ids){
  const view=sizeComparison(ids);
  return view?Object.fromEntries(view.rows.map(row=>[row.id,row.label])):null;
}

export function share(node,kind){
  if(!node)return;
  return node.actions.some(a=>response(a)===kind)?frequencies(node)[kind]:null;
}

function comparisonRows(s){
  return (s.axis==='depth'?depths:seats).flatMap(key=>{
    const d={...s,[s.axis]:key};
    const id=versus(d.depth,d.opener,d.defender,d.level,d.variant);
    if(!id)return [];
    const n=nodes[id],price=n.line[0].split('-').filter(c=>c.startsWith('R')).at(-1);
    const prior=nodes[n.parent]?.actions.find(a=>a.code===price);
    return [{key,id,n,price,prior,rates:frequencies(n),offered:n.actions.some(a=>response(a)===s.metric)}];
  });
}
export function alternatives(s){
  return comparisonRows(s).filter(r=>r.key!==s[s.axis]).map(r=>r.id);
}
const metricName=(level,metric)=>metric==='raise'?'非全下 '+(parseInt(level)+1)+'bet':responses[metric];
const label=(s,r)=>r.key+(s.axis==='depth'?'bb':'');
function priceLabel(r){
  return r.price==='RAI'?'全下':r.price.slice(1)+'bb';
}

const neighbors=s=>nearby(comparisonRows(s),s[s.axis],s.metric);
export function pairAnalysis(s,result=neighbors(s)){
  const {left:a,right:b,flow:f}=result;
  const here=result.rows.find(r=>r.key===s[s.axis]);
  const rare=[here,a,b].find(r=>r&&thinRange(r.n));
  if(rare)result.caution=(rare!==here?'比較到 '+label(s,rare)+' 時要留意。':'')+thinRange(rare.n);
  const target=metricName(s.level,s.metric);
  const who=s.axis==='depth'?s.opener+' 對 '+s.defender+'，換碼量':
    s.axis==='opener'?'固定 '+s.defender+'，換開池位置':'固定 '+s.opener+' 開池，換回應位置';
  const chartTitle=who+' · '+target;
  if(result.rows.length&&result.rows.every(r=>!r.offered)){
    const choices=Object.keys(responses).filter(k=>result.rows.every(r=>r.n.actions.some(act=>response(act)===k)));
    return {...result,chartTitle,unavailable:true,choices,headline:'這組解沒有提供'+target,
      detail:'這些位置共同可選的行動有'+choices.map(k=>metricName(s.level,k)).join('、')+'。換個行動來比較。'};
  }
  if(!a)return {...result,chartTitle};
  const names=[label(s,a),label(s,b)];
  const axis=names.join(' → ');
  const first=metricName(s.level,f.primary),second=metricName(s.level,f.secondary);
  const up=f.delta>0;
  const both=k=>ratePair(a.rates[k],b.rates[k]);
  const raise=r=>r.rates.shove+r.rates.raise;
  const total=(parseInt(s.level)+1)+'bet';
  const change=Math.abs(f.delta)<.1?'幾乎不變':up?'增加':'減少';
  let headline=axis+'，'+first+(first.endsWith('bet')?' ':'')+change;
  let detail=first+' '+both(f.primary)+'，'+second+' '+both(f.secondary)+'。';
  if(rare)return {...result,chartTitle,headline:axis+'，先確認這條線有多常見',detail,combo:null};
  if(f.reversal){
    headline+='，合計 '+total+' 卻'+(up?'更少':'更多');
    detail=first+' '+both(f.primary)+'，'+second+' '+both(f.secondary)+'。兩種 '+total+' 合計 '+ratePair(raise(a),raise(b))+'。';
  }else if(Math.abs(f.delta)<.1&&Math.abs(f.other)<.1){
    detail='這兩個情境的行動比例都很接近。';
  }
  let context='';
  if(!a.offered||!b.offered){
    const noAction=names.filter((_,i)=>![a,b][i].offered).join('、');
    headline=noAction+' 的解沒有提供'+target;
    detail=second+' '+both(f.secondary)+'。';
    context='可選的行動不同，無法把整段差距都歸因於策略偏好。';
    return {...result,chartTitle,headline,detail,context,combo:null};
  }
  else if(a.price!==b.price)context='這兩組面對的尺寸也從 '+priceLabel(a)+' 變成 '+priceLabel(b)+'，比較時要把跟注成本一起算進去。';
  else if(s.axis==='opener'&&s.level==='2'&&a.prior&&b.prior){
    context='同樣開到 '+priceLabel(a)+'，'+names[0]+' 用這個尺寸開 '+percent(100*a.prior.freq)+'，'+names[1]+' 開 '+percent(100*b.prior.freq)+'。';
    if(f.reversal&&f.aggression>0&&b.prior.freq>a.prior.freq)context+=b.rates.shove>a.rates.shove?
      '對手開得更寬，直接推能逼有勝率的牌棄牌。是否值得多冒風險，還要看被跟注時的勝率。':
      '這次增加的是非全下加注。小尺寸能留住一部分面對全下會棄牌的弱牌，還要考慮對手再全下時，哪些牌能跟注。';
  }
  if(!context&&s.axis==='defender'&&s.level==='2'&&a.n.actor==='SB'&&b.n.actor==='BB'){
    context='小盲只投了半個盲注，跟注後還可能被大盲再加注。大盲能用更低的價格跟注，還能結束這輪行動。';
  }
  const combo=exampleHand(result);
  let example='',ev='';
  if(combo){
    const pair=k=>ratePair(...combo.rates.map(r=>r[k]));
    const alt=metricName(s.level,combo.secondary);
    example=combo.name+' 的'+first+' '+pair(f.primary)+'，'+alt+' '+pair(combo.secondary)+'。';
    ev=evComparison(combo,first,alt,names);
  }
  return {...result,chartTitle,headline,detail,context,combo,example,ev,names};
}

const axes={opener:'不同開池方',defender:'不同回應者',depth:'不同碼量'};
const actorPct=v=>v===null?'未提供':v===undefined?'—':v.toFixed(2)+'%';
const base='https://ai-poker-wizard.app/study/';

function pairPath({depth,opener,defender,level,axis,metric,variant},hand){
  return ['pair',depth,opener,defender,level,axis,metric,hand,...(variant?[variant]:[])].join('/');
}

export function pairPreset(parts){
  if(!Array.isArray(parts)||![8,9].includes(parts.length)||!parts.every(p=>typeof p==='string'))return null;
  const [kind,d,opener,defender,level,axis,metric,hand,variant]=parts;
  if(kind!=='pair'||!depths.some(x=>String(x)===d))return null;
  if(!seats.includes(opener)||seats.indexOf(defender)<=seats.indexOf(opener))return null;
  if(!Object.hasOwn(levels,level)||!Object.hasOwn(axes,axis)||!Object.hasOwn(responses,metric))return null;
  if(level.endsWith('jam')&&['shove','raise'].includes(metric))return null;
  const depth=+d;
  const id=versus(depth,opener,defender,level,variant);
  if(variant!==undefined&&id!==variant)return null;
  const n=nodes[id];
  if(!hasGridHand(n,hand))return null;
  return {depth,opener,defender,level,axis,metric,hand,variant};
}

function comparisonText(id,hand){
  const n=nodes[id];
  const actions=n.line[0].split('-');
  const [a,b]=seats.filter((_,i)=>actions[i]?.startsWith('R'));
  const name=`${n.depth}bb ${a} × ${b||n.actor}`;
  return [
    `### ${name} · ${n.actor} 決策`,
    `${historyText(n)} · 底池 ${n.pot}bb`,
    ...(thinRange(n)?[thinRange(n)]:[]),
    allocationTable(n,hand),
    `[節點明細](${base}spot/${id}/${hand}.md) · [GTO Wizard 原解](${n.url})`
  ].join('\n\n');
}

export function pairText(parts){
  const s=pairPreset(parts);
  if(!s)return null;
  const {depth,opener,defender,level,axis,metric,hand}=s;
  const id=versus(depth,opener,defender,level,s.variant);
  const sizes=sizeLabels(pairIds(depth,opener,defender,level));
  const insight=pairAnalysis(s);
  const rows=seats.slice(0,-1).map((a,i)=>[a,...seats.slice(1).map((b,j)=>
    i>j?'·':actorPct(share(nodes[versus(depth,a,b,level,s.variant)],metric))
  )]);
  return [
    `# 翻前攻防 · ${depth}bb ${opener} × ${defender} · ${levels[level]} · ${hand}`,
    ...(sizes?['選定尺寸　'+sizes[id],...Object.keys(sizes).filter(k=>k!==id).map(variant=>
      '[改看 '+sizes[variant]+']('+base+pairPath({...s,variant},hand)+'.md)')]:[]),
    `GTO Wizard，MTT Chip EV 8 人桌對稱碼量。非盲位未開池不 limp，SB ${nodes['c'+depth+'-SB'].actions.some(a=>a.code==='C')?'可 limp':'只能全下或棄牌'}。每組位置顯示一條行動線，全下另列。`,
    ...[insight.caution,sizeText(sizeComparison(pairIds(depth,opener,defender,level),hand),hand)].filter(Boolean),
    `## ${levels[level]} · 全範圍${responses[metric]}頻率`,
    '列是開池方，欄是第一次回應者。面對 3bet 時輪到開池方，面對 4bet 則換回第一次回應者，繼續加注時兩人輪流決策。百分比以輪到該玩家為條件，跟到全下仍計入跟注。· 表示座次不適用，— 表示未收錄，未提供表示這個解沒有該行動，0.00% 可能源自四捨五入。',
    table(['開池 ↓',...seats.slice(1)],rows),
    ...[insight.headline,insight.detail,insight.context,insight.example,insight.ev].filter(Boolean),
    `## 鎖定 ${hand} · 比較${axes[axis]}`,
    '第一組為選取的情境。精確手牌以同節點最高 EV 減該行動 EV，單位 bb。約值按 5% 分配，可能略去低頻行動。— 表示缺資料或未達取樣門檻。切換座位或深度時，尺寸和範圍可能同時改變。',
    ...[id,...alternatives(s)].map(key=>comparisonText(key,hand)),
    '[開啟互動對照]('+base+pairPath(s,hand)+')'
  ].join('\n\n');
}

const palette=Object.fromEntries(Object.entries(tone).map(([k,t])=>[k,actionColors[t]]));
function movementPanel(s,insight){
  const {rows,chartTitle,left,right,headline,detail,context}=insight;
  if(insight.unavailable)return `<div class="spot-trend"><h3>${headline}</h3><p>${detail}</p>
    <div class="choose">${insight.choices.map(k=>`<button class="secondary" data-metric="${k}">${metricName(s.level,k)}</button>`).join('')}</div></div>`;
  if(!rows.length)return '<p>這條線缺少可比較的資料。請換碼量或位置。</p>';
  const focus=s[s.axis];
  const entries=rows.map(r=>({key:r.key,label:s.axis==='depth'?r.key:label(s,r),value:r.rates[s.metric],unavailable:!r.offered}));
  const title=chartTitle+(s.axis==='depth'?'（bb）':'');
  const comparison=left?.key===focus?right:left;
  return sweep(entries,focus,comparison?.key,title,tone[s.metric])+(headline?
    `<div class="spot-trend"><h3>${headline}</h3><p>${detail}</p>${context?`<small>${context}</small>`:''}</div>`:
    '<p>目前選取的條件沒有其他樣本可以直接對照。請換一個比較方向。</p>');
}

function examplePanel({combo,names,example,ev}){
  if(!combo)return '';
  const labels=Object.fromEntries(Object.entries(responses).filter(([k])=>combo.rates.some(r=>r[k]>0)));
  return `<div class="spot-example"><strong>${combo.name}</strong><b>${names.join(' → ')}</b><button data-example="${combo.name}">看這手牌 ↓</button></div>
    ${keyItems(labels,palette)}
    ${combo.rates.map((r,i)=>`<div class="spot-slices"><b>${names[i]}</b>${bar(r,palette)}</div>`).join('')}
    <p>${example}</p><small>${ev}</small>`;
}

export function ranges(el,parts){
  const preset=pairPreset(parts);
  const selected=extraPreset(parts);
  const views={};
  if(selected)views[selected.kind]=selected;
  const s=preset||{...firstPair};
  let hand=preset?.hand;
  let category=selected?.kind||'pair';
  function render(){
    el.innerHTML=`<section class="atlas"><div class="eyebrow">翻前　/　8 人桌</div>
      <h1>不同位置的翻前攻防</h1>
      <div class="choose">${[['pair','開池與再加注'],['b','BvB'],['sq','Squeeze'],['cold','第三家面對 3bet']].map(([k,t])=>`<button class="secondary" data-cat="${k}" aria-pressed="${category===k}">${t}</button>`).join('')}</div>
      <div id="range-view"></div></section>`;
    el.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;render();});
    const view=el.querySelector('#range-view');
    if(category!=='pair'){extra(view,category,views[category]??={});return;}
    refresh(view);
  }
  function refresh(view,focus,scroll){
    const options=Object.fromEntries(Object.entries(levels).filter(([level])=>
      seats.some(a=>seats.some(b=>versus(s.depth,a,b,level)))));
    if(!options[s.level]&&Object.keys(options).length)s.level=Object.keys(options)[0];
    if(s.level.endsWith('jam')&&['shove','raise'].includes(s.metric))s.metric='flat';
    // Totals and the full sweep are in metadata. Only the two compared
    // decisions and alternate sizes for this pair need hand-level EVs.
    const ids=new Set(pairIds(s.depth,s.opener,s.defender,s.level));
    if(!ids.has(s.variant))delete s.variant;
    const adjacent=neighbors(s);
    for(const row of [adjacent.left,adjacent.right])if(row)ids.add(row.id);
    withDecisions(view,[...ids],()=>{
      if(el.querySelector('#range-view')!==view)return;
      paint(view,options,pairAnalysis(s,adjacent));
      if(focus)view.querySelector(focus)?.focus({preventScroll:true});
      if(scroll)view.querySelector('.duo').scrollIntoView({block:'start'});
    });
  }
  function paint(view,options,insight){
    const showGrid=view.querySelector('.spot-grids')?.open;
    const {depth,opener,defender,level,metric}=s;
    const displayed={depth,opener,defender,level,metric,axis:s.axis,variant:s.variant};
    const sizes=sizeLabels(pairIds(depth,opener,defender,level));
    const id=versus(depth,opener,defender,level,s.variant);
    const node=nodes[id];
    const available=Object.keys(levels).filter(k=>versus(depth,opener,defender,k));
    const compare=insight.rows.map(r=>r.id).filter(k=>k!==id);
    const visible=level.endsWith('jam')?{flat:responses.flat,fold:responses.fold}:responses;
    const branches=available.map(k=>`<button class="secondary" aria-pressed="${k===level}" data-level="${k}">${levels[k]}</button>`).join('');
    view.innerHTML=`<div class="filters controls">
      ${selectControl(s,'depth','對稱碼量',Object.fromEntries(depths.map(d=>[d,d+'bb'])))}
      ${positionControls(s)}
      ${selectControl(s,'level','決策點',options)}
      ${sizes?selectControl({variant:id},'variant','下注尺寸',sizes):''}
      ${selectControl(s,'metric','比較頻率',visible)}
      ${selectControl(s,'axis','換哪個條件',axes)}</div>
      ${insight.caution?`<div class="tree-caution">${insight.caution}</div>`:''}
      <div class="duo"><div>${movementPanel(s,insight)}</div>
      <aside><div class="eyebrow">${depth}bb · ${opener} 對 ${defender}</div>
      ${node?`<h3>${node.actor} ${levels[level]}</h3>
        ${examplePanel(insight)}
        ${insight.combo?note('查看 '+node.actor+' 整個範圍的分配',`<p>${historyText(node)}。</p>${facts(node.actions.map(a=>[actionLabel(a,node),a.freq,actionColor(a,node)]))}`):
          `<p>${historyText(node)}。</p>${facts(node.actions.map(a=>[actionLabel(a,node),a.freq,actionColor(a,node)]))}`}
        ${available.length>1?note('同一組位置的其他決策',`<div class="choose">${branches}</div>`):''}`
        :`<p>這組位置尚未收錄此分支。${branches?'可以換個決策點。':'請換個位置或碼量。'}</p><div class="choose">${branches}</div>`}</aside></div>
      <details class="spot-grids compare-note" ${showGrid?'open':''}><summary>展開完整位置矩陣 · ${metricName(level,metric)}</summary>
        ${matrix(s,(a,b)=>share(nodes[versus(depth,a,b,level,s.variant)],metric),'全範圍 · '+metricName(level,metric),tone[metric])}
        <small>面對開池時，先看後面這家怎麼防守。面對 3bet 輪到開池方，面對 4bet 再換回來，之後輪流決策。每格顯示一條行動線。點選有多個尺寸的位置，就能切換下注尺寸。</small></details>
      ${sizes?'<div class="size-comparison"></div>':''}
      <div class="pair-share"></div><div class="node-data"></div>`;
    if(id){
      function selectHand(k){
        hand=k;
        if(sizes){
          const box=view.querySelector('.size-comparison');
          box.innerHTML=sizePanel(sizeComparison(Object.keys(sizes),hand),hand,id);
          box.querySelectorAll('[data-size-path]').forEach(button=>button.onclick=()=>{
            Object.assign(s,displayed,{variant:button.dataset.sizePath});
            refresh(view,'[data-size-path][aria-pressed=true]');
          });
        }
        view.querySelector('.pair-share').innerHTML=aiShare(pairPath(displayed,hand));
      }
      selectHand(hand||insight.combo?.name||Object.keys(node.hands)[0]);
      const evidence=view.querySelector('.node-data');
      renderEvidence(evidence,[id,...compare],hand,false,selectHand);
      const example=view.querySelector('[data-example]');
      if(example)example.onclick=()=>{
        selectHand(example.dataset.example);
        renderEvidence(evidence,[id,...compare],hand,false,selectHand);
        evidence.scrollIntoView({block:'start'});
      };
    }
    view.querySelector('[data-labels]').onchange=e=>s.labels=e.target.checked;
    view.querySelectorAll('[data-filter]').forEach(select=>select.onchange=()=>{
      const k=select.dataset.filter;
      updateFilter(s,k,select.value);
      refresh(view,'[data-filter="'+k+'"]');
    });
    view.querySelectorAll('[data-sweep]').forEach(button=>button.onclick=()=>{
      // In-flight filters may already describe another axis. Interpret
      // a click using the labels still visible in this chart.
      Object.assign(s,displayed);
      s[s.axis]=s.axis==='depth'?+button.dataset.sweep:button.dataset.sweep;
      refresh(view,'[data-sweep][aria-pressed=true]');
    });
    view.querySelectorAll('[data-pair],[data-level],[data-metric]').forEach(button=>button.onclick=()=>{
      Object.assign(s,displayed);
      if(button.dataset.pair)[s.opener,s.defender]=button.dataset.pair.split(':');
      if(button.dataset.level)s.level=button.dataset.level;
      if(button.dataset.metric)s.metric=button.dataset.metric;
      refresh(view,'[data-sweep][aria-pressed=true]',true);
    });
  }
  render();
}
