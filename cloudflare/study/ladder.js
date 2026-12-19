import {ladderInsight} from './comparison-insights.js';
import {actionColors} from './action-colors.js';
import nodes from './data.js';
import {share} from './share.js';
import {selectControl,seats,keyItems,bar,facts,note} from './pair-grid.js';
import {renderEvidence,matrixCells,approximate} from './evidence.js';

const options = {fold:'棄牌',limp:'補盲',open:'小開',jam:'直接推'};
const colors={fold:actionColors.fold,limp:actionColors.call,open:actionColors.raise,jam:actionColors.jam};
export const depths=Object.keys(nodes).filter(id=>/^c\d+-UTG$/.test(id)).map(id=>nodes[id].depth).sort((a,b)=>a-b);
const key=(d,p)=>'c'+d+'-'+p;
const display=x=>(100*x).toFixed(1)+'%';

const strategy=a=>a.code==='F'?'fold':a.code==='C'?'limp':a.jam?'jam':'open';
const available=(n,k)=>n.actions.some(a=>strategy(a)===k);

export function parts(n,hand){
  if(!n)return null;
  const frequencies=hand&&(n.hands[hand]?.freq||approximate(n,hand));
  if(hand&&!frequencies)return null;
  const out={fold:0,open:0,jam:0,limp:0};
  n.actions.forEach((a,i)=>{
    const k=strategy(a);
    out[k]+=hand?frequencies[i]:a.freq;
  });
  return out;
}

const seatList=seats.slice(0,-1);
const samples=matrixCells(nodes['c30-BTN']).map(cell=>cell.name);
function parseLadder(path){
  const [page,seat,d,hand]=path;
  if(path.length!==4||page!=='ladder'||!seatList.includes(seat)||
    !depths.some(depth=>String(depth)===d)||!nodes[key(d,seat)]||
    !(hand==='all'||samples.includes(hand)))return null;
  return {seat,depth:+d,hand:hand==='all'?'':hand};
}

function trend(seat,depth,hand){
  const rows=depths.map(d=>({depth:d,rates:parts(nodes[key(d,seat)],hand)})).filter(r=>r.rates);
  return ladderInsight(rows,depth,seat+' '+(hand||'全範圍')+' ');
}

export function ladderText(path){
  const state=parseLadder(path);
  if(!state)return null;
  const {seat,depth,hand}=state;
  const line=(p,d)=>{
    const n=nodes[key(d,p)];
    const v=parts(n,hand);
    const label='- '+p+' '+d+'bb　';
    if(!v)return label+'未收錄';
    const approx=hand&&!n.hands[hand]?'（近似）':'';
    return label+Object.entries(options).map(([k,name])=>name+' '+
      (!available(n,k)?'無此選項':display(v[k]))).join('、')+approx;
  };
  return ['# ChipEV 八人等碼 · '+seat+' '+depth+'bb · '+(hand||'全範圍'),
    '前面的人都已棄牌。非盲位不允許 open limp，SB 依原解決定是否提供補盲。小開合計所有非全下加注。不同深度的可選尺寸可能改變。近似列以 5 個百分點為一格，0% 或 100% 仍可能有混合策略。',
    trend(seat,depth,hand),
    '## 固定 '+seat+'，比較碼量',depths.map(d=>line(seat,d)).join('\n'),
    '## 固定 '+depth+'bb，換到不同位置',seatList.map(p=>line(p,depth)).join('\n'),
    '[GTO Wizard 原解]('+nodes[key(depth,seat)].url+')',
    '[互動頁](https://ai-poker-wizard.app/study/'+path.join('/')+')'].join('\n\n');
}

export function ladder(el,path){
  const preset=path&&parseLadder(path);
  const state=preset||{seat:'BTN',hand:'',depth:17};
  const names=items=>Object.fromEntries(items.map(v=>[v,v]));
  function draw(keepPicker=false){
    const {seat,hand,depth}=state;
    const id=key(depth,seat),n=nodes[id];
    const values=parts(n,hand);
    const playable=depths.filter(d=>nodes[key(d,seat)]);
    const visible=Object.fromEntries(Object.entries(options).filter(([k])=>available(n,k)));
    const series=(d,p,byDepth)=>{
      const row=nodes[key(d,p)],mix=parts(row,hand);
      const label=p+' '+d+'bb · '+(mix?Object.entries(options).filter(([k])=>mix[k]>0).map(([k,v])=>v+' '+display(mix[k])).join('、'):'未收錄')+(hand&&!row.hands[hand]?'（近似）':'');
      return `<button class="depth-row" ${byDepth?'data-d="'+d+'"':'data-seat="'+p+'"'} aria-pressed="${seat===p&&depth===d}" title="${label}" aria-label="${label}">
        ${byDepth?'':'<b>'+p+'</b>'}${mix?bar(mix,colors):'—'}${byDepth?'<b>'+d+'</b>':''}</button>`;
    };
    if(!keepPicker)el.innerHTML=`<section class="atlas"><div class="depth-view"></div><div class="node-data"></div></section>`;
    const view=el.querySelector('.depth-view');
    view.innerHTML=`<div class="eyebrow">翻前開池　/　ChipEV 等碼</div>
      <h1>不同碼量的開池策略</h1>
      <div class="filters controls">${selectControl(state,'seat','位置',names(seatList))}
        ${selectControl(state,'hand','觀察對象',{'':'整個範圍',...names(samples)})}</div>
      <div class="duo"><div class="depth-map">
        <h3>${seat} · ${hand||'全範圍'} 的開池策略</h3>
        <small>從左到右，籌碼逐漸加深。點選一個碼量（bb），看各種打法的比例。</small>
        ${keyItems(options,colors)}
        <div class="depth-columns">${playable.map(d=>series(d,seat,true)).join('')}</div>
        <p class="highlight-copy">${trend(seat,depth,hand)}</p>
        ${hand&&playable.some(d=>!nodes[key(d,seat)].hands[hand])?'<small>部分牌型每 5 個百分點取近似值，低頻行動可能不會顯示。</small>':''}
        ${note('不同碼量可以選哪些尺寸？',`小開合計所有非全下加注。這組解在 2 到 5bb 時只提供全下和棄牌，6bb 開始能小開，小盲從 8bb 開始還可以補盲。下方範圍表會列出 ${depth}bb 可選的尺寸。`)}
      </div><aside>
        <h3>${seat} · ${depth}bb · ${hand||'全範圍'}${hand&&!n.hands[hand]?'（近似）':''}</h3>
        ${values?facts(Object.keys(visible).map(k=>[options[k],values[k],colors[k]])):'沒有這手的明細'}
        <h3>同樣剩 ${depth}bb，換個位置呢？</h3>
        ${seatList.map(p=>series(depth,p,false)).join('')}
        <small>SB 已投入半個盲注，只剩 BB 能再加注。${!available(nodes[key(depth,'SB')],'limp')?'這個碼量的解沒有補盲選項。':seat!=='SB'?'點 SB 比較補盲的比例。':'翻後由 SB 先行。'}</small>
      </aside></div>${share(['ladder',seat,depth,hand||'all'].join('/'))}`;
    if(!keepPicker)renderEvidence(el.querySelector('.node-data'),[id],hand,false,k=>{state.hand=k;draw(true);});
    view.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{
      state[s.dataset.filter]=s.value;draw();
      el.querySelector('[data-filter="'+s.dataset.filter+'"]').focus({preventScroll:true});
    });
    view.querySelectorAll('.depth-row').forEach(b=>b.onclick=()=>{
      if(b.dataset.d)state.depth=+b.dataset.d;
      if(b.dataset.seat)state.seat=b.dataset.seat;
      draw();
      el.querySelector((b.dataset.d?'[data-d]':'[data-seat]')+'[aria-pressed=true]').focus({preventScroll:true});
      if(innerWidth<800)el.querySelector('.duo aside').scrollIntoView({block:'nearest'});
    });
  }
  draw();
}
