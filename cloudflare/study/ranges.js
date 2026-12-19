import {frequencies,nearby,tone,response,percent,ratePair,evComparison} from './comparison-insights.js';
import {historyText} from './notation.js';
import {actionColor,actionColors} from './action-colors.js';
import {share as aiShare} from './share.js';
import {extra,extraPreset,allocationTable,table} from "./extra.js";
import nodes from './data.js';
import {seats,matrix,selectControl,facts,note,sweep,bar,keyItems,positionControls,updateFilter} from './pair-grid.js';
import {renderEvidence,actionLabel,matrixCells} from './evidence.js';

const responses={flat:'跟注',raise:'非全下加注',shove:'直接推',fold:'棄牌'};
const levels={'2':'面對一般開池','2jam':'面對 open jam','3':'面對 3bet','3jam':'面對 3bet jam','4':'面對 4bet','4jam':'面對 4bet jam'};
import {depths} from './ladder.js';
const additional=new Map();
for(const [id,n] of Object.entries(nodes)){
  if(!id.startsWith('x-')||n.mode!=='ChipEV')continue;
  const actions=n.line[0].split('-');
  const players=seats.filter((_,i)=>actions[i]?.startsWith('R'));
  if(actions.length===8&&!actions.includes('C')&&players.length===2&&players[0]===n.actor){
    additional.set(['d'+n.depth,...players,actions.includes('RAI')?'3jam':'3'].join('-'),id);
  }
}
export function versus(depth,a,b,level){
  const primary=level===(depth<=10?'2jam':'2')&&b==='BB'?'c'+depth+'-BB-'+a:
    depth===30&&a==='BTN'&&b==='BB'&&level==='3'?'c30-BTN-BB3':
    ['d'+depth,a,b,level].join('-');
  const id=nodes[primary]?primary:additional.get(primary);
  const node=nodes[id];
  if(!node)return;
  const jam=node.line[0].split('-').includes('RAI');
  return jam===level.endsWith('jam')?id:undefined;
}

export function share(node,kind){
  if(!node)return;
  return node.actions.some(a=>response(a)===kind)?frequencies(node)[kind]:null;
}

function comparisonRows(s){
  return (s.axis==='depth'?depths:seats).flatMap(key=>{
    const d={...s,[s.axis]:key};
    const id=versus(d.depth,d.opener,d.defender,d.level);
    if(!id)return [];
    const n=nodes[id],price=n.line[0].split('-').filter(c=>c.startsWith('R')).at(-1);
    const prior=nodes[n.parent]?.actions.find(a=>a.code===price);
    return [{key,id,n,price,prior,rates:frequencies(n),offered:n.actions.some(a=>response(a)===s.metric)}];
  });
}
export function alternatives(s){
  return comparisonRows(s).filter(r=>r.key!==s[s.axis]).map(r=>r.id);
}
const metricName=(level,metric)=>metric==='raise'?'非全下 '+(+level[0]+1)+'bet':responses[metric];
const label=(s,r)=>r.key+(s.axis==='depth'?'bb':'');
function priceLabel(r){
  return r.price==='RAI'?'全下':r.price.slice(1)+'bb';
}

export function pairAnalysis(s){
  const result=nearby(comparisonRows(s),s[s.axis],s.metric);
  const {left:a,right:b,flow:f,combo}=result;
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
  const total=(+s.level[0]+1)+'bet';
  const change=Math.abs(f.delta)<.1?'幾乎不變':up?'增加':'減少';
  let headline=axis+'，'+first+(first.endsWith('bet')?' ':'')+change;
  let detail=first+' '+both(f.primary)+'，'+second+' '+both(f.secondary)+'。';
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
      '對手開得更寬，直接推能逼有勝率的牌棄牌。是否值得多冒風險，還要看被跟時的勝率。':
      '這次增加的是非全下加注。小尺寸能留住一部分面對全下會棄牌的弱牌，還要考慮被反推時怎麼接。';
  }
  if(!context&&s.axis==='defender'&&s.level==='2'&&a.n.actor==='SB'&&b.n.actor==='BB'){
    context='小盲只投了半個盲注，跟注後還可能被大盲再加注。大盲能用更低的價格跟注，還能結束這輪行動。';
  }
  let example='',ev='';
  if(combo){
    const pair=k=>ratePair(...combo.rates.map(r=>r[k]));
    const alt=metricName(s.level,combo.secondary);
    example=combo.name+' 的'+first+' '+pair(f.primary)+'，'+alt+' '+pair(combo.secondary)+'。';
    ev=evComparison(combo,first,alt,names);
  }
  return {...result,chartTitle,headline,detail,context,example,ev,names};
}

const axes={opener:'不同開池者',defender:'不同回應者',depth:'不同碼量'};
const actorPct=v=>v===null?'未提供':v===undefined?'—':v.toFixed(2)+'%';
const base='https://ai-poker-wizard.app/study/';

function pairPath({depth,opener,defender,level,axis,metric},hand){
  return ['pair',depth,opener,defender,level,axis,metric,hand].join('/');
}

export function pairPreset(parts){
  if(!Array.isArray(parts)||parts.length!==8||!parts.every(p=>typeof p==='string'))return null;
  const [kind,d,opener,defender,level,axis,metric,hand]=parts;
  if(kind!=='pair'||!depths.some(x=>String(x)===d))return null;
  if(!seats.includes(opener)||seats.indexOf(defender)<=seats.indexOf(opener))return null;
  if(!Object.hasOwn(levels,level)||!Object.hasOwn(axes,axis)||!Object.hasOwn(responses,metric))return null;
  if(level.endsWith('jam')&&['shove','raise'].includes(metric))return null;
  const depth=+d;
  const n=nodes[versus(depth,opener,defender,level)];
  if(!n?.grid||!matrixCells(n).some(c=>c.name===hand))return null;
  return {depth,opener,defender,level,axis,metric,hand};
}

function comparisonText(id,hand){
  const n=nodes[id];
  const actions=n.line[0].split('-');
  const [a,b]=seats.filter((_,i)=>actions[i]?.startsWith('R'));
  const name=`${n.depth}bb ${a} × ${b||n.actor}`;
  return [
    `### ${name} · ${n.actor} 決策`,
    `${historyText(n)} · 底池 ${n.pot}bb`,
    allocationTable(n,hand),
    `[節點明細](${base}spot/${id}/${hand}.md) · [GTO Wizard 原解](${n.url})`
  ].join('\n\n');
}

export function pairText(parts){
  const s=pairPreset(parts);
  if(!s)return null;
  const {depth,opener,defender,level,axis,metric,hand}=s;
  const id=versus(depth,opener,defender,level);
  const insight=pairAnalysis(s);
  const rows=seats.slice(0,-1).map((a,i)=>[a,...seats.slice(1).map((b,j)=>
    i>j?'·':actorPct(share(nodes[versus(depth,a,b,level)],metric))
  )]);
  return [
    `# 翻前攻防 · ${depth}bb ${opener} × ${defender} · ${levels[level]} · ${hand}`,
    `GTO Wizard，MTT ChipEV 八人等碼。非盲位未開池不 limp，SB ${nodes['c'+depth+'-SB'].actions.some(a=>a.code==='C')?'可補盲':'只能推或蓋'}。取主要非全下尺寸，全下另列。`,
    `## ${levels[level]} · 全範圍${responses[metric]}頻率`,
    '列是開池者，欄是第一次回應者。面對 3bet 時輪到開池者，面對 4bet 則換回第一次回應者。百分比以輪到該玩家為條件，跟到全下仍計入跟注。· 表示座次不適用，— 表示未收錄，未提供表示這個解沒有該行動，0.00% 可能源自四捨五入。',
    table(['開池 ↓',...seats.slice(1)],rows),
    ...[insight.headline,insight.detail,insight.context,insight.example,insight.ev].filter(Boolean),
    `## 鎖定 ${hand} · 比較${axes[axis]}`,
    '第一組為選取的情境。精確手牌以同節點最高 EV 減該行動 EV，單位 bb。約值按 5 個百分點分配，可能略去低頻行動。— 表示缺資料或未達取樣門檻。切換座位或深度時，尺寸和範圍可能同時改變。',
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
  const s=preset||{depth:30,level:'2',metric:'shove',opener:'BTN',defender:'BB',axis:'opener'};
  let hand=preset?.hand;
  let category=selected?.kind||'pair';
  function render(){
    const showGrid=el.querySelector('.spot-grids')?.open;
    el.innerHTML=`<section class="atlas"><div class="eyebrow">翻前　/　八人桌</div>
      <h1>不同位置的翻前攻防</h1>
      <div class="choose">${[['pair','開池與再加注'],['b','盲注戰'],['sq','Squeeze'],['cold','第三家面對 3bet']].map(([k,t])=>`<button class="secondary" data-cat="${k}" aria-pressed="${category===k}">${t}</button>`).join('')}</div>
      <div id="range-view"></div></section>`;
    el.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;render();});
    const view=el.querySelector('#range-view');
    if(category!=='pair'){extra(view,category,views[category]??={});return;}
    const options=Object.fromEntries(Object.entries(levels).filter(([level])=>
      seats.some(a=>seats.some(b=>versus(s.depth,a,b,level)))));
    if(!options[s.level]&&Object.keys(options).length)s.level=Object.keys(options)[0];
    if(s.level.endsWith('jam')&&['shove','raise'].includes(s.metric))s.metric='flat';
    const {depth,opener,defender,level,metric}=s;
    const id=versus(depth,opener,defender,level);
    const node=nodes[id];
    const available=Object.keys(levels).filter(k=>versus(depth,opener,defender,k));
    const insight=pairAnalysis(s);
    const compare=insight.rows.map(r=>r.id).filter(k=>k!==id);
    const visible=level.endsWith('jam')?{flat:responses.flat,fold:responses.fold}:responses;
    const branches=available.map(k=>`<button class="secondary" aria-pressed="${k===level}" data-level="${k}">${levels[k]}</button>`).join('');
    view.innerHTML=`<div class="filters controls">
      ${selectControl(s,'depth','等碼',Object.fromEntries(depths.map(d=>[d,d+'bb'])))}
      ${positionControls(s)}
      ${selectControl(s,'level','決策點',options)}
      ${selectControl(s,'metric','比較頻率',visible)}
      ${selectControl(s,'axis','換哪個條件',axes)}</div>
      <div class="duo"><div>${movementPanel(s,insight)}</div>
      <aside><div class="eyebrow">${depth}bb · ${opener} 對 ${defender}</div>
      ${node?`<h3>${node.actor} ${levels[level]}</h3>
        ${examplePanel(insight)}
        ${insight.combo?note('查看 '+node.actor+' 整個範圍的分配',`<p>${historyText(node)}。</p>${facts(node.actions.map(a=>[actionLabel(a,node),a.freq,actionColor(a,node)]))}`):
          `<p>${historyText(node)}。</p>${facts(node.actions.map(a=>[actionLabel(a,node),a.freq,actionColor(a,node)]))}`}
        ${available.length>1?note('同一組位置的其他決策',`<div class="choose">${branches}</div>`):''}`
        :`<p>這組位置尚未收錄此分支。${branches?'可以換個決策點。':'請換個位置或碼量。'}</p><div class="choose">${branches}</div>`}</aside></div>
      <details class="spot-grids compare-note" ${showGrid?'open':''}><summary>展開完整位置矩陣 · ${metricName(level,metric)}</summary>
        ${matrix(s,(a,b)=>share(nodes[versus(depth,a,b,level)],metric),'全範圍 · '+metricName(level,metric),tone[metric])}
        <small>面對開池時，先看後面這家怎麼接。面對 3bet 輪到開池者，面對 4bet 再換回來。各步取一個主要的非全下尺寸，全下另列。</small></details>
      <div class="pair-share"></div><div class="node-data"></div>`;
    if(id){
      function selectHand(k){
        hand=k;
        view.querySelector('.pair-share').innerHTML=aiShare(pairPath(s,hand));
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
      render();
      el.querySelector('[data-filter="'+k+'"]').focus({preventScroll:true});
    });
    view.querySelectorAll('[data-sweep]').forEach(button=>button.onclick=()=>{
      s[s.axis]=s.axis==='depth'?+button.dataset.sweep:button.dataset.sweep;
      render();
      el.querySelector('[data-sweep][aria-pressed=true]')?.focus({preventScroll:true});
    });
    view.querySelectorAll('[data-pair],[data-level],[data-metric]').forEach(button=>button.onclick=()=>{
      if(button.dataset.pair)[s.opener,s.defender]=button.dataset.pair.split(':');
      if(button.dataset.level)s.level=button.dataset.level;
      if(button.dataset.metric)s.metric=button.dataset.metric;
      render();
      el.querySelector('[data-sweep][aria-pressed=true]')?.focus({preventScroll:true});
      el.querySelector('.duo').scrollIntoView({block:'start'});
    });
  }
  render();
}
