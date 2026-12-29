import {blindOptions} from './blind-options.js';
import {thinRange} from './insights.js';
import {residual} from './residual.js';
import {modeLabel,events,historyText,stageText} from './notation.js';
import {share} from './share.js';
import nodes from './data.js';
import {withDecisions} from './on-demand.js';
import {preflopIndex} from './preflop-index.js';
import {bookTitle,chipBook} from './opening-strategy.js';
import {selectControl,seats,note,keyItems} from './pair-grid.js';
import {renderEvidence,actionLabel,approximate,strategyRows,pct} from './evidence.js';
import {classes,hasGridHand,handFrequency,weightNote,estimateNote} from './hand-classes.js';
import {squeezeOpening} from './coverage.js';
import {actionColors} from './action-colors.js';
import {squeezeComparison,squeezeLabels} from './squeeze-compare.js';

const filters={
  cold:{model:'賽制',setup:'階段與碼量',opener:'開池',aggressor:'3bet',actor:'再行動'},
  sq:{model:'賽制',setup:'階段與碼量',opener:'開池',caller:'平跟',defender:'再行動'},
  b:{model:'賽制',setup:'階段與碼量',first:'小盲起手',actor:'輪到誰'}
};

function describe(id,n,kind){
  const line=n.line[0].split('-');
  const caller=seats[line.indexOf('C')]||n.actor;
  const squeezeIndex=line.findIndex((a,i)=>i>line.indexOf('C')&&a.startsWith('R'));
  const defender=kind==='sq'&&line.includes('C')?(seats[squeezeIndex]||n.actor):null;
  const aggressor=seats[line.findLastIndex(a=>a.startsWith('R'))];
  const opener=seats[n.line[0].split('-').findIndex(c=>c.startsWith('R'))];
  const depth=new Set(n.stacks).size===1?n.stacks[0]+'bb':n.stacks.join('/');
  // The existing Multi selection uses the depth as its control value.
  const book=chipBook(n);
  const stage=stageText({stage:n.stage,gametype:n.gametype});
  const setupTitle=[stage,depth,book&&bookTitle(book)].filter(Boolean).join(' · ');
  const setup=book==='multi'?depth:setupTitle;
  const history=events(n);
  const actions=history.filter(a=>a.code!=='F');
  const path=history.filter(a=>a.code!=='F'||actions.some(b=>b.seat===a.seat))
    .map(({seat,verb})=>seat+' '+verb);
  const first=!actions.length?'未入池':actions[0].jam?'SB 全下':actions[0].code==='C'?'SB limp':'SB 加注';
  const pattern=actions.map(a=>a.seat+' '+(a.jam?'jam':a.code[0])).join(' ');
  return {id,model:n.mode,setup,setupTitle,opener,caller,aggressor,defender:defender||'跟注前',first,actor:n.actor,
    label:[...path,'輪到 '+n.actor].join(' → '),pattern,squeeze:kind==='sq'&&squeezeOpening(n)};
}

// Pair comparisons share this module but never need the three branch menus.
const menus=new Map();
function menu(kind){
  if(!menus.has(kind))menus.set(kind,Array.from(preflopIndex.extras[kind],id=>describe(id,nodes[id],kind)));
  return menus.get(kind);
}

export function drill(kind,id){
  const all=menu(kind);
  const row=all.find(x=>x.id===id);
  const keys=Object.keys(filters[kind]);
  let lines=all;
  const choices={};
  for(const key of keys){
    choices[key]=[...new Set(lines.map(x=>x[key]))];
    if(key==='setup')choices[key].sort((a,b)=>a.localeCompare(b,'zh-TW',{numeric:true}));
    if(['opener','caller','defender'].includes(key))choices[key].sort((a,b)=>seats.indexOf(a)-seats.indexOf(b));
    lines=lines.filter(x=>x[key]===row[key]);
  }
  function destination(key,value){
    let available=all;
    for(const k of keys){
      const matching=available.filter(x=>x[k]===(k===key?value:row[k]));
      if(matching.length)available=matching;
    }
    return available.find(x=>x.label===row.label)||available.find(x=>x.pattern===row.pattern)||available[0];
  }
  function change(key,value){
    const chosen=destination(key,value);
    // Changing the stack in a squeeze must not quietly replace the flat caller
    // or switch to a return decision when this trio has no matching solve.
    if(key==='setup'&&kind==='sq'&&(row.pattern!==chosen.pattern||row.actor!==chosen.actor))return null;
    return chosen.id;
  }
  const {extras,beforeFold,afterFold}=preflopIndex;
  const prior=beforeFold.get(id)||nodes[id].parent;
  const parent=extras[kind].has(prior)?prior:undefined;
  const next=all.filter(x=>nodes[x.id].parent===id).map(x=>x.id);
  const fold=afterFold.get(id);
  if(extras[kind].has(fold)&&!next.includes(fold))next.push(fold);
  // The opener's response belongs to the 3bet lesson, not the cold menu.
  const reply=fold&&!extras[kind].has(fold)?fold:null;
  const peers=lines.filter(x=>x.id!==id&&x.id!==parent&&x.id!==nodes[id].parent&&!next.includes(x.id));
  const depths=row.squeeze?all
    .filter(x=>x.actor===row.actor&&x.squeeze?.seats===row.squeeze.seats)
    .map(x=>({id:x.id,depth:nodes[x.id].depth,price:x.squeeze.price}))
    .sort((a,b)=>a.depth-b.depth):[];
  return {row,choices,lines,change,parent,next,peers,reply,depths,destination};
}

const actorPct=v=>v==null?'—':v.toFixed(2)+'%';
export function table(head,rows){
  return [head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
}

export function allocationTable(n,hand){
  const rows=strategyRows(n,hand);
  const mix=rows?null:approximate(n,hand);
  const data=n.actions.map((action,i)=>{
    const row=rows?.[i];
    const freq=row?actorPct(100*row.freq):mix?'約 '+actorPct(100*mix[i]):'—';
    return [actionLabel(action,n),actorPct(100*action.freq),freq,
      row?.ev?.toFixed(3)??'—',row?.loss?.toFixed(3)??'—'];
  });
  return table(['行動','全範圍',hand,'EV '+n.unit,'比最佳少 '+n.unit],data)+
    (mix?'\n\n'+hand+' 的'+estimateNote:'');
}

const names={b:'BvB',sq:'多人攻防與 Squeeze',cold:'第三家面對 3bet'};
const base='https://ai-poker-wizard.app/study/';
const extraPath=(kind,id,hand)=>['extra',kind,id,hand].join('/');

export function extraPreset(parts){
  if(!Array.isArray(parts)||parts.length!==4||!parts.every(p=>typeof p==='string'))return null;
  const [page,kind,id,hand]=parts;
  if(page!=='extra'||!Object.hasOwn(preflopIndex.extras,kind)||!preflopIndex.extras[kind].has(id))return null;
  const n=nodes[id];
  if(!hasGridHand(n,hand))return null;
  return {kind,id,hand};
}

function branchText(kind,id,hand,title){
  const n=nodes[id];
  const row=menu(kind).find(x=>x.id===id);
  const url=base+'spot/'+id+'/'+hand+'.md';
  const links=[`[節點明細](${url})`,`[GTO Wizard 原解](${n.url})`];
  if(row)links.unshift(`[這條攻防線](${base}${extraPath(kind,id,hand)}.md)`);
  return [
    `## ${title} · ${row?.label||n.actor+' 決策'}`,
    `${historyText(n)} · 底池 ${n.pot}bb`,
    ...[thinRange(n),weightNote(n),weightNote(n,hand),residual(n,hand)].filter(Boolean),
    allocationTable(n,hand),links.join(' · ')
  ].join('\n\n');
}

export function branchInsight(n,hand){
  const sample=n.hands[hand];
  const mix=handFrequency(hand,sample)||approximate(n,hand);
  if(!mix||sample&&!(sample.reach>0))return hand+' 在這條線上沒有足夠的到達權重，先換一手牌比較。';
  const order=n.actions.map((_,i)=>i).sort((a,b)=>mix[b]-mix[a]);
  const i=order[0],j=order[1];
  const action=actionLabel(n.actions[i],n);
  const next=j!=null&&mix[j]>=.05?'，另有 '+pct(mix[j])+' '+actionLabel(n.actions[j],n):'';
  return `${n.actor} 整個範圍有 ${pct(n.actions[i].freq)} 會${action}。拿 ${hand} 時，${action}的頻率是${sample?'':'約'} ${pct(mix[i])}${next}。`;
}

function guide(kind,n){
  if(kind==='b')return '比較小盲 limp-jam，和一開始就加注、再跟對手全下。兩條線都可能打光，最後留下的範圍有什麼不同？';
  const history=events(n);
  const active=history.filter(e=>e.code!=='F');
  const [open,second,squeeze,reply]=active;
  const options=blindOptions(n,active);
  if(options)return options+(second.jam?second.seat+' 已全下。'+open.seat+' 如果也跟注，就得同時贏過兩家才能獨拿底池。':'');
  if(kind==='cold'){
    if(second.jam)return `${second.seat} 已全下。${n.actor} 要考慮 ${open.seat} 也跟注的情況。多一家入池，底池會變大，但這手牌得同時贏過兩家才能獨拿底池。`;
    return `${open.seat} 還能再加注。${n.actor} 跟注前，先想好如果開池方直接推，這手牌還願不願意跟到底。`;
  }
  if(!second)return `${n.actor} 平跟後，後面的玩家還能加注。先看哪些牌願意平跟，再接著看碰到 squeeze 時能留下多少。`;
  if(open.jam)return '前面有人全下又有人跟。先算三人池需要多少勝率，再看前兩家各自用什麼牌進來。';
  if(!squeeze)return `${open.seat} 開池，${second.seat} 平跟。${n.actor} 想靠加注直接拿下底池，得讓兩家都棄牌。`+
    (n.actor==='BB'?'大盲跟注就能結束這輪行動，可以拿這個選項和加注比較。':'如果選擇平跟，還得考慮身後有人再加注的風險。');
  if(!reply&&n.actor===open.seat)return `${open.seat} 跟注後，${second.seat} 還要行動。先分開看單挑和三人池，再評估這手牌跟注的代價。`;
  if(n.actor===second.seat&&history.some(e=>e.seat===open.seat&&e.code==='F'))
    return `${open.seat} 已棄牌。輪到 ${second.seat} 再做決定，先看這手牌對 ${squeeze.seat} 加注範圍的勝率。先前平跟的籌碼已經在底池裡，這次的成本只算還要補多少。`;
  return '沿著行動順序看誰還留在底池。每多一次加注或跟注，都要重新估計這些玩家還有哪些手牌。';
}

const oneDepth='這三個位置目前只有一種碼量收齊 169 種手牌的明細。';
const squeezeCost='EV 差是同一手牌、同一碼量下，這個行動比最佳選擇少賺多少 bb。極小的差距可能來自求解或取整誤差。';
const cost=m=>m.loss==null?'—':m.loss>0&&m.loss<.0005?'＜0.001':m.loss.toFixed(3);

function depthText(depths,id,hand){
  const {rows,insight,note}=squeezeComparison(depths,id,hand);
  const data=rows.map(({id,depth,tree,price,raises,jamOnly,moves})=>[
    '['+depth+'bb]('+base+extraPath('sq',id,hand)+'.md)',tree,price+'bb',
    raises.map(s=>s+'bb').join('、')||(jamOnly?'未提供（限全下）':'未提供'),
    moves.map(m=>m.label+' '+actorPct(m.freq*100)).join(' · ')||'—',
    moves.map(m=>m.label+' '+cost(m)).join(' · ')||'—'
  ]);
  return ['## 固定三個位置，換碼量看 '+nodes[id].actor+' 的 '+hand,insight,note,squeezeCost,
    table(['籌碼','解樹','開池','非全下加注尺寸','手牌分配','EV 差（bb）'],data)].join('\n\n');
}

// All depths for this opener and caller arrive in the same request.
function depthControls(el,depths,id,hand,draw){
  const {rows,insight,note}=squeezeComparison(depths,id,hand);
  const label=m=>m.label+' '+pct(m.freq);
  const buttons=rows.map(({id:key,depth,tree,price,raises,jamOnly,moves,lead},index)=>{
    const text=moves.map(label).join('、')||'未收錄';
    const header=rows[index-1]?.tree===tree?'':`<h4 class="sq-tree">${tree}</h4>`;
    const sizes=raises.join('、')||(jamOnly?'限全下':'—');
    const mix=moves.filter(m=>m.freq>0).map(m=>`<i style="flex:${m.freq};background:${m.color}"></i>`).join('');
    return `${header}<button type="button" data-sq="${key}" aria-pressed="${key===id}"
        aria-label="${tree} ${depth}bb，開到 ${price}bb，${raises.length?'':'未提供非全下加注，'}${hand} ${text}">
      <b>${depth}bb</b><span>${price} → ${sizes}</span>
      <span aria-hidden="true" class="mix">${mix}</span>
      <strong>${lead?squeezeLabels[lead.kind]+' '+pct(lead.freq):'未收錄'}</strong></button>`;
  });
  const detail=rows.map(({depth,moves})=>`<div><b>${depth}bb</b><span>${moves.map(m=>
    `<span><i style="background:${m.color}"></i>${label(m)}<span>差 ${cost(m)}bb</span></span>`).join('')||'未收錄'}</span></div>`);
  const open=el.querySelector('details')?.open;
  el.innerHTML=`<p class="sq-reading">${insight}</p>
    ${keyItems(squeezeLabels,actionColors)}
    <div class="sq-switch">
      <div aria-hidden="true"><span>碼量</span><span>開到 → 加到 (bb)</span><span>最常用的打法</span></div>
      ${buttons.join('')}
    </div>
    <small>${note}</small>
    <details ${open?'open':''}><summary>逐項比較行動頻率與 EV 差</summary>
    <small>${squeezeCost}</small>
    <div class="sq-moves">${detail.join('')}</div></details>`;
  for(const b of el.querySelectorAll('[data-sq]'))b.onclick=()=>draw(b.dataset.sq);
}

export function extraText(parts){
  const preset=extraPreset(parts);
  if(!preset)return null;
  const {kind,id,hand}=preset;
  const {row,parent,next,peers,reply,depths}=drill(kind,id);
  const n=nodes[id];
  const output=[
    `# ${names[kind]} · ${row.label} · ${hand}`,
    `GTO Wizard 8 人桌，${modeLabel(n.mode)}，${row.setupTitle}。座位與起始籌碼依序為 ${seats.map((p,i)=>p+' '+n.stacks[i]+'bb').join('、')}。`,
    '每一節以當前行動者的範圍為分母。鎖定同一手牌是在不同位置分別觀察，每一家各自獨立決策。',
    'EV 差是這手牌最高的 EV 減去各行動的 EV。ICM 與 PKO 沿用原解的單位，不能跨決策直接相減。— 表示無資料或到達權重不足。',
    branchInsight(n,hand),guide(kind,n),
    branchText(kind,id,hand,'選取節點')
  ];
  if(depths.length>1)output.push(depthText(depths,id,hand));
  if(depths.length===1)output.push(oneDepth);
  if(parent||n.parent)output.push(branchText(kind,parent||n.parent,hand,'上一步'));
  next.forEach(k=>output.push(branchText(kind,k,hand,'後續取樣')));
  if(reply)output.push(branchText(kind,reply,hand,n.actor+' 棄牌後'));
  if(!next.length&&!reply)output.push('這條教學線沒有收錄下一個決策，不代表實戰沒有其他行動。');
  if(peers.length)output.push('## 同條件其他分支',peers.map(x=>`- [${x.label}](${base}${extraPath(kind,x.id,hand)}.md)`).join('\n'));
  output.push(`[開啟互動攻防](${base}${extraPath(kind,id,hand)})`);
  return output.join('\n\n');
}

export function extra(view,kind,state={}){
  const squeeze=kind==='sq';
  const all=menu(kind);
  const setupNames=new Map(all.map(r=>[r.setup,r.setupTitle]));
  function draw(id,filter,depth=false){
    // Tabs share their last selection even if its details are still in flight.
    state.id=id;
    withDecisions(view,[id],()=>{
      if(state.id!==id)return;
      const open=depth&&view.querySelector('.sq-depths details')?.open;
      paint(id);
      if(depth){
        view.querySelector('.sq-depths details').open=open;
        view.querySelector('[data-sq][aria-pressed=true]').focus({preventScroll:true});
      }
      if(filter)view.querySelector('[data-filter="'+filter+'"]')?.focus({preventScroll:true});
    });
  }
  function paint(id){
    const {row,choices,peers,parent,next,change,reply,depths,destination}=drill(kind,id);
    const controls=Object.entries(filters[kind]).map(([k,title])=>
      selectControl(row,k,title,Object.fromEntries(choices[k].map(x=>[x,k==='setup'?setupNames.get(x):modeLabel(x)]))));
    const n=nodes[id];
    const branch=k=>preflopIndex.afterFold.get(id)===k?n.actor+' 棄牌 → 輪到 '+nodes[k].actor:
      all.find(x=>x.id===k).label.split(' → ').slice(-2).join(' → ');
    const prev=parent?`<button data-id="${parent}">← 回到 ${nodes[parent].actor}</button>`:
      n.parent&&kind!=='b'?`<a href="#line/${n.parent}">← 看 ${nodes[n.parent].actor} 的決策</a>`:'';
    view.innerHTML=`<div class="filters controls">${controls.join('')}</div>
      ${squeeze?'<div class="sq-unavailable" role="status"></div>':''}
      ${new Set(n.stacks).size===1?'':'<small>籌碼從 UTG 到 BB 排列，單位為 bb。</small>'}
      <div class="branch-path">
        <div class="eyebrow">${names[kind]}</div>
        <h3>${row.label}</h3>${thinRange(n)?`<div class="tree-caution">${thinRange(n)}</div>`:''}<p class="highlight-copy"></p><p>${guide(kind,n)}</p>
        ${depths.length===1?'<small>'+oneDepth+'</small>':''}
        ${depths.length>1?`<div class="sq-depths">
          <label class="sq-hand">換碼量看 ${n.actor} 怎麼打
            <select aria-label="固定手牌比較碼量">${classes.map(h=>'<option>'+h+'</option>').join('')}</select>
          </label>
          <div class="sq-chart"></div>
        </div>`:''}
        <div class="branches">${prev}
          ${next.map(k=>`<button data-id="${k}">${branch(k)}</button>`).join('')}
          ${reply?`<a href="#line/${reply}">${n.actor} 棄牌 → 輪到 ${nodes[reply].actor}</a>`:''}
          ${next.length||reply?'':'<small>這條線尚未收錄下一個決策。</small>'}</div>
        ${peers.length?note('比較同條件的其他分支（'+peers.length+'）',`<div class="choose">${peers.map(x=>`<button data-id="${x.id}">${x.label}</button>`).join('')}</div>`):''}
      </div><div class="extra-share"></div><div class="node-data"></div>`;
    view.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{
      const key=s.dataset.filter;
      const target=change(key,s.value);
      if(target)return draw(target,key);
      const other=destination(key,s.value);
      s.value=row.setup;
      const hint=view.querySelector('.sq-unavailable');
      hint.innerHTML=`<p>${other.setupTitle} 尚未收錄相同位置的這條線。目前仍是 ${row.setupTitle}，${row.label}。</p>
        <button class="secondary">改看 ${other.label}</button>`;
      hint.querySelector('button').onclick=()=>draw(other.id,key);
    });
    view.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>draw(b.dataset.id));
    const pick=view.querySelector('.sq-hand select');
    function selectHand(hand){
      state.hand=hand;
      if(pick){
        pick.value=hand;
        depthControls(view.querySelector('.sq-chart'),depths,id,hand,k=>draw(k,null,true));
      }
      view.querySelector('.highlight-copy').textContent=branchInsight(n,hand);
      view.querySelector('.extra-share').innerHTML=share(extraPath(kind,id,hand));
    }
    function showHand(hand){
      selectHand(hand);
      renderEvidence(view.querySelector('.node-data'),[id],hand,false,selectHand);
    }
    if(pick)pick.onchange=()=>showHand(pick.value);
    showHand(state.hand||(pick?'A7o':Object.keys(n.hands)[0]));
  }
  draw(state.id||(kind==='cold'?all[0].id:squeeze?'sq30-CO-BTN-BB':'bc30-C-R3.5'));
}
