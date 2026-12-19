import {share as aiShare} from './share.js';
import {extra,extraPreset,allocationTable,table} from "./extra.js";
import nodes from './data.js';
import {seats,matrix,selectControl,prompt} from './pair-grid.js';
import {renderEvidence,actionName,matrixCells} from './evidence.js';

const responses={flat:'跟注',raise:'非全下加注',shove:'直接推',fold:'棄牌'};
const levels={'2':'面對非全下 open','2jam':'面對 open jam','3':'面對 3bet','3jam':'面對 3bet jam','4':'面對 4bet','4jam':'面對 4bet jam'};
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
  return 100*node.actions.reduce((total,a)=>{
    const type=a.code==='C'?'flat':a.code==='F'?'fold':a.jam?'shove':'raise';
    return type===kind?total+a.freq:total;
  },0);
}
const summary=n=>n.actions.map(a=>`<div><span>${actionName(a)}</span><b>${(100*a.freq).toFixed(1)}%</b></div>`).join('');


export function alternatives(s){
  return (s.axis==='depth'?depths:seats).filter(x=>x!==s[s.axis]).map(x=>{
    const d={...s,[s.axis]:x};
    return versus(d.depth,d.opener,d.defender,d.level);
  }).filter(Boolean);
}

const axes={opener:'不同開池者',defender:'不同回應者',depth:'不同碼量'};
const actorPct=v=>v==null?'—':v.toFixed(2)+'%';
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
    `### ${name} · ${n.actor} 決策 · ${n.gametype}`,
    `${n.line[0]} · 底池 ${n.pot}bb`,
    allocationTable(n,hand),
    `[節點明細](${base}spot/${id}/${hand}.md) · [GTO Wizard 原解](${n.url})`
  ].join('\n\n');
}

export function pairText(parts){
  const s=pairPreset(parts);
  if(!s)return null;
  const {depth,opener,defender,level,axis,metric,hand}=s;
  const id=versus(depth,opener,defender,level);
  const rows=seats.slice(0,-1).map((a,i)=>[a,...seats.slice(1).map((b,j)=>
    i>j?'·':actorPct(share(nodes[versus(depth,a,b,level)],metric))
  )]);
  return [
    `# 翻前攻防 · ${depth}bb ${opener} × ${defender} · ${levels[level]} · ${hand}`,
    `GTO Wizard，MTT ChipEV 八人等碼。非盲位未開池不 limp，SB ${nodes['c'+depth+'-SB'].actions.some(a=>a.code==='C')?'可補盲':'只能推或蓋'}。F 棄牌、C 跟注、R 加到指定 bb、RAI 全下。取主要非全下尺寸，全下另列。`,
    `## ${levels[level]} · 全範圍${responses[metric]}頻率`,
    '列是開池者，欄是第一次回應者。面對 3bet 時輪到開池者，面對 4bet 則換回第一次回應者。百分比以輪到該玩家為條件，跟到全下仍計入跟注。· 表示座次不適用，— 表示未收錄，0.00% 可能源自四捨五入。',
    table(['開池 ↓',...seats.slice(1)],rows),
    `## 鎖定 ${hand} · 比較${axes[axis]}`,
    '第一組為選取的情境。精確手牌以同節點最高 EV 減該行動 EV，單位 bb。約值按 5 個百分點分配，可能略去低頻行動。— 表示缺資料或未達取樣門檻。切換座位或深度時，尺寸和範圍可能同時改變。',
    ...[id,...alternatives(s)].map(key=>comparisonText(key,hand)),
    '[開啟互動對照]('+base+pairPath(s,hand)+')'
  ].join('\n\n');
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
    el.innerHTML=`<section class="atlas"><div class="eyebrow">PREFLOP　/　8 MAX</div>
      <h1>先看他會跟什麼，再決定拿什麼加注</h1>
      <p id="intro"></p>
      <div class="choose">${[['pair','開池與再加注'],['b','盲注戰'],['sq','Squeeze'],['cold','第三家面對 3bet']].map(([k,t])=>`<button class="secondary" data-cat="${k}" aria-pressed="${category===k}">${t}</button>`).join('')}</div>
      <div id="range-view"></div></section>`;
    el.querySelector('#intro').textContent=feedback;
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
    const compare=alternatives(s);
    view.innerHTML=`<div class="filters controls">
      ${selectControl(s,'depth','等碼',Object.fromEntries(depths.map(d=>[d,d+'bb'])))}
      ${selectControl(s,'level','決策點',options)}${selectControl(s,'metric','顯示頻率',responses)}
      ${selectControl(s,'axis','鎖住手牌，比較',axes)}</div>
      <div class="duo"><div>${matrix(s,(a,b)=>share(nodes[versus(depth,a,b,level)],metric))}
      <small>列是最初開池的位置，欄是回應者。面對 3bet 換開池者決策，4bet 再換回來。數字為全範圍的百分比，— 未收錄該分支，0.0 可能是四捨五入。</small>
      <p>以每一步有採用的主要非全下尺寸取樣，另列全下回應。比如從跟注換到 3bet，先問會打掉哪些比自己差的牌，再看原本跟注有多少 EV。</p></div>
      <aside><div class="eyebrow">${depth}bb · ${opener} open × ${defender}</div>
      ${node?`<h3>${node.actor} ${levels[level]}</h3><div class="line-code">${node.line[0]}</div><div class="facts">${summary(node)}</div>
      <p>點下方牌型，切換開池者、回應者或深度。這裡的比例是輪到 ${node.actor} 時的分配，不能當成整桌有幾成的手牌會走到這裡。</p>`:'<p>這個位置組合沒有收錄該線。可能是前一手已經打光，或是進到這個分支的手牌太少。請換下面有資料的分支。</p>'}
      <div class="choose">${available.map(k=>`<button class="secondary" aria-pressed="${k===level}" data-level="${k}">${levels[k]}</button>`).join('')}</div></aside></div>
      <div class="pair-share"></div><div class="node-data"></div>`;
    if(id){
      function selectHand(k){
        hand=k;
        view.querySelector('.pair-share').innerHTML=aiShare(pairPath(s,hand));
      }
      selectHand(hand||Object.keys(node.hands)[0]);
      renderEvidence(view.querySelector('.node-data'),[id,...compare],hand,false,selectHand);
    }
    view.querySelectorAll('[data-filter]').forEach(select=>select.onchange=()=>{
      const k=select.dataset.filter;
      s[k]=k==='depth'?+select.value:select.value;
      if(k==='level'&&s.level.endsWith('jam'))s.metric='flat';
      render();
    });
    view.querySelectorAll('[data-pair],[data-level]').forEach(button=>button.onclick=()=>{
      if(button.dataset.pair)[s.opener,s.defender]=button.dataset.pair.split(':');
      if(button.dataset.level)s.level=button.dataset.level;
      if(s.level.endsWith('jam')&&['shove','raise'].includes(s.metric))s.metric='flat';
      render();
      el.querySelector('.pair-grid [aria-pressed=true]')?.focus({preventScroll:true});
      if(innerWidth<800)el.querySelector('.duo aside').scrollIntoView({block:'nearest'});
    });
  }
  let feedback='';
  if(preset||selected){render();return;}
  prompt(el,'30bb 大盲，面對哪一家更想推？','UTG 跟 BTN 都開到 2.1bb。哪一家開池時，BB 直接 3bet jam 的比例比較高？',['UTG','BTN'],i=>{
    const rates=['UTG','BTN'].map(p=>share(nodes[versus(30,p,'BB','2')],'shove'));
    feedback=(i===+(rates[1]>rates[0])?'猜對了。':'先看一下差距。')+`UTG 開池時 BB 推 ${rates[0].toFixed(1)}%，BTN 開池時推 ${rates[1].toFixed(1)}%。用下面的矩陣，把同一格換成平跟、非全下 3bet，再看這些全下是從哪裡多出來的。`;
    render();
  });
}
