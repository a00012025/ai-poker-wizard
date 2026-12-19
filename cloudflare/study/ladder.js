import nodes from './data.js';
import {share} from './share.js';
import {selectControl,seats,prompt} from './pair-grid.js';
import {renderEvidence,matrixCells,approximate} from './evidence.js';

const options = {fold:'蓋牌',limp:'補盲',open:'小開',jam:'推'};
const colors={fold:'#425369',limp:'#65e6bc',open:'#ffb577',jam:'#ef86bb'};
export const depths=Object.keys(nodes).filter(id=>/^c\d+-UTG$/.test(id)).map(id=>nodes[id].depth).sort((a,b)=>a-b);
const key=(d,p)=>'c'+d+'-'+p;
const display=x=>(100*x).toFixed(1)+'%';

export function parts(n,hand){
  if(!n)return null;
  const frequencies=hand&&(n.hands[hand]?.freq||approximate(n,hand));
  if(hand&&!frequencies)return null;
  const out={fold:0,open:0,jam:0,limp:0};
  n.actions.forEach((a,i)=>{
    const k=a.code==='F'?'fold':a.code==='C'?'limp':a.jam?'jam':'open';
    out[k]+=hand?frequencies[i]:a.freq;
  });
  return out;
}

function bar(n,hand){
  const values=parts(n,hand);
  if(!values)return '未收錄';
  return Object.keys(options).map(k=>`<i style="width:${values[k]*100}%;background:${colors[k]}"></i>`).join('');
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
      (k==='limp'&&!n.actions.some(a=>a.code==='C')?'無此選項':display(v[k]))).join('、')+approx;
  };
  return ['# ChipEV 八人等碼 · '+seat+' '+depth+'bb · '+(hand||'全範圍'),
    '前面都蓋到行動者。非盲位不允許 open limp，SB 依原解決定是否提供補盲。小開合計所有非全下加注。不同深度的可選尺寸可能改變。近似列以 5 個百分點為一格，0% 或 100% 仍可能有混合策略。',
    '## 固定 '+seat+'，比較碼量',depths.map(d=>line(seat,d)).join('\n'),
    '## 固定 '+depth+'bb，換到不同位置',seatList.map(p=>line(p,depth)).join('\n'),
    '[GTO Wizard 原解]('+nodes[key(depth,seat)].url+')',
    '[互動頁](https://ai-poker-wizard.app/study/'+path.join('/')+')'].join('\n\n');
}

export function ladder(el,path){
  const preset=path&&parseLadder(path);
  const state=preset||{seat:'BTN',hand:'',depth:17};
  const names=items=>Object.fromEntries(items.map(v=>[v,v]));
  let verdict='';
  function draw(){
    const {seat,hand,depth}=state;
    const id=key(depth,seat),n=nodes[id];
    const values=parts(n,hand);
    const playable=depths.filter(d=>nodes[key(d,seat)]);
    el.innerHTML=`<section class="atlas">
      <div class="eyebrow">STACK DEPTH　/　${playable.length} 組等碼 · ChipEV</div>
      <h1>哪個碼量開始適合直接推？</h1>
      ${share(['ladder',seat,depth,hand||'all'].join('/'))}
      <p>${verdict}　選定一手牌，沿著碼量比較小開、直接推和棄牌的比例。固定碼量後，再看換個位置會有什麼不同。</p>
      <div class="filters controls">${selectControl(state,'seat','位置',names(seatList))}
        ${selectControl(state,'hand','觀察對象',{'':'整個範圍',...names(samples)})}</div>
      ${hand&&!n?.hands[hand]?'<p>這手牌使用每格 5 個百分點的近似分配。顯示 0% 或 100% 仍可能混合其他打法。</p>':''}
      <div class="ladder-key">${Object.entries(options).map(([k,v])=>`<span style="color:${colors[k]}">■ <b>${v}</b></span>`).join('')}</div>
      <div class="duo"><div>
        ${playable.map(d=>{
          const example=nodes[key(d,seat)];
          const series=parts(example,hand);
          return `<button class="depth-row" data-d="${d}" aria-pressed="${depth===d}"><b>${d}bb</b>
            <span>${bar(example,hand)}</span><b>${series?'推 '+display(series.jam):'—'}</b></button>`;
        }).join('')}
      </div>
      <aside><div class="eyebrow">${seat}　·　${depth}bb　/　${hand||'全範圍'}</div>
        <div class="facts">${values?Object.entries(values).map(([k,v])=>
          `<div>${options[k]}<b>${k==='limp'&&!n.actions.some(a=>a.code==='C')?'無此選項':display(v)}</b></div>`).join(''):'沒有這手的明細'}</div>
        <p>${seat==='SB'?'SB 放了 0.5bb，補齊後只剩一家能加注。先看解裡有沒有 limp 這個選項，再看 BB 怎麼回應。':'這一欄從未開池開始，非盲位統一採 no-limp。和 SB 比時，已投入的成本、剩餘對手和翻後位置都變了。'}</p>
        <p>固定 ${depth}bb，換到別的位置</p>
        ${seatList.map(p=>`<button class="depth-row" data-seat="${p}" aria-pressed="${seat===p}"><b>${p}</b><span>${bar(nodes[key(depth,p)],hand)}</span></button>`).join('')}
        <small>點任一列看精確節點。色帶表示策略佔比。小開合計所有非全下加注，顯示 0.0% 可能是四捨五入。不同深度的可選尺寸也可能不同。</small>
      </aside></div>
      <div class="node-data"></div>
    </section>`;
    if(n)renderEvidence(el.querySelector('.node-data'),[id],hand);
    el.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{
      state[s.dataset.filter]=s.value;draw();
    });
    el.querySelectorAll('.depth-row').forEach(b=>b.onclick=()=>{
      if(b.dataset.d)state.depth=+b.dataset.d;
      if(b.dataset.seat)state.seat=b.dataset.seat;
      draw();
      if(innerWidth<800)el.querySelector('.duo aside').scrollIntoView({block:'nearest'});
    });
  }
  if(preset)return draw();
  prompt(el,'BTN 剩 10bb 跟 30bb，開池策略差在哪？','八人桌前面蓋到 BTN。只看 BTN 整體範圍，哪個深度會更常直接推？',['10bb','30bb'],i=>{
    const [short,deep]=[10,30].map(d=>parts(nodes[key(d,'BTN')]).jam);
    verdict=(i===+(deep>short)?'猜對了。':'先看兩個比例。')+`10bb 直接推 ${display(short)}，30bb 推 ${display(deep)}。`;
    draw();
  });
}
