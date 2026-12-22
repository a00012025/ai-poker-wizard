import nodes from './data.js';
import {boardText,faceCards} from './notation.js';
import {actionColors} from './action-colors.js';
import {rangeSwap} from './range-swap.js';

const trim=x=>String(+x.toFixed(3));
const handChange=r=>r.toPct-r.fromPct;
const sign=x=>x<0?'down':'up';
const cache=new WeakMap();

function signed(value,places=3){
  const abs=+Math.abs(value).toFixed(places);
  if(!abs)return Math.abs(value)<1e-9?'0':'≈0';
  return (value>0?'+':'−')+abs;
}

function shift(difference){
  if(Math.abs(difference)<1e-9)return '相同';
  if(Math.abs(difference)<.005)return '差不到 0.01 個百分點';
  return signed(difference,2)+' 個百分點';
}

// A dramatic change in one hand need not move the average. Show it next
// to the largest contribution, then reveal the hands offsetting that gain.
function examples(rows,hand){
  const focus=rows.find(r=>r.hand===hand);
  if(!focus)throw Error('Unavailable range swap hand '+hand);
  const ranked=rows.slice().sort((a,b)=>b.pp-a.pp);
  const largest=ranked.reduce((a,b)=>Math.abs(handChange(a))>=Math.abs(handChange(b))?a:b);
  const falling=ranked.filter(r=>r.pp<0).slice(-2);
  return [...new Set([focus,largest,ranked[0],...falling,...ranked])].slice(0,5);
}

function view(spec){
  if(cache.has(spec))return cache.get(spec);
  const left=nodes[spec.from],right=nodes[spec.to];
  const {from,to,borrowedPct,rows}=rangeSwap(left,right);
  const {actor:a,board,depth,pot}=left,b=right.actor;
  const first=borrowedPct-from.pct,last=to.pct-borrowedPct;
  const stages=[
    {name:a+' 原解',cards:from.count+' 格 · '+trim(from.mass)+' 組',pct:from.pct},
    {name:'改用 '+b+' 下注率',cards:'保留 '+a+' 每格的組數',pct:borrowedPct,delta:first},
    {name:b+' 原解',cards:to.count+' 格 · '+trim(to.mass)+' 組',pct:to.pct,delta:last}
  ];
  const note='每格合計所有花色與下注尺寸，增減都和上一步比。第 2 步是試算，沒有重新求解。';
  const summary='換完 '+from.count+' 格，總下注率是 '+borrowedPct.toFixed(2)+'%。';
  const picks=examples(rows,spec.hand).map(r=>({
    ...r,onePct:(from.pct+r.pp).toFixed(Math.abs(r.pp)<.01?3:2)+'%'
  }));
  const result={a,b,board,depth,pot,stages,note,summary,mass:trim(from.mass),picks};
  cache.set(spec,result);
  return result;
}

function meter(pct){
  return `<span class="rs-meter" aria-hidden="true" style="--freq:${trim(pct)}%"></span>`;
}

function handPanel({a,b,mass,summary},r,id,selected){
  const key=id+'-'+r.hand,impact=signed(r.pp);
  return `<input type="radio" name="${id}" id="${key}" ${selected?'checked':''}>
    <label for="${key}" data-shift="${sign(r.pp)}"><b>${r.hand}</b><span>${impact}</span></label>
    <output for="${key}" aria-label="${r.hand} 對整體下注率的影響" data-shift="${sign(r.pp)}">
      <span class="rs-bars">
        <span>${a}</span>${meter(r.fromPct)}<b>${trim(r.fromPct)}%</b>
        <span>${b}</span>${meter(r.toPct)}<b>${trim(r.toPct)}%</b>
      </span>
      <span class="rs-equation">
        <span><span>該格差距</span><strong>${signed(handChange(r))}</strong>個百分點</span>
        <i>×</i>
        <span><span>${a} 權重</span><b>${trim(r.fromMass)} 組</b><b>${mass} 組</b></span>
        <i>≈</i>
        <span><span>整體變化</span><strong>${impact==='≈0'?'0':impact}</strong>個百分點</span>
      </span>
      <span class="rs-one">只換 ${r.hand}，${a} 的總下注率是 <b>${r.onePct}</b>。<span>${summary}</span></span>
    </output>`;
}

// Native radio groups work by touch and keyboard. Only the five visible
// examples are published, and each passage has its own independent group.
export function rangeSwapFigure(spec,index){
  const data=view(spec);
  const {board,depth,pot,stages,note,picks}=data;
  return `<figure class="range-swap" style="--bet:${actionColors.raise}">
    <figcaption>${faceCards(board)}<span><strong>開池方的總下注率</strong>
      <small>${depth}bb · 底池 ${pot}bb · BB 過牌</small></span></figcaption>
    <ol>${stages.map(({name,cards,pct,delta},i)=>`<li>
      <span class="rs-num">${i+1}</span>
      <span><b>${name}</b><small>${cards}</small></span>
      ${meter(pct)}
      <span class="rs-rate"><strong>${pct.toFixed(2)}%</strong>${i?`<small data-shift="${sign(delta)}">${shift(delta)}</small>`:''}</span>
    </li>`).join('')}</ol>
    <p>${note}</p>
    <fieldset>
      <legend>只換一格，總下注率變動幾個百分點？</legend>
      <div class="rs-picks" style="--picks:${picks.length}">
        ${picks.map((r,i)=>handPanel(data,r,'rs-'+index,!i)).join('')}
      </div>
    </fieldset>
  </figure>`;
}

export function rangeSwapText(spec){
  const {a,b,board,depth,pot,stages,note,summary,picks,mass}=view(spec);
  const steps=[['步驟','採用的範圍','總下注率','增減'],Array(4).fill('---'),
    ...stages.map(({name,cards,pct,delta},i)=>[(i+1)+'. '+name,cards,pct.toFixed(2)+'%',i?shift(delta):'—'])];
  const table=[
    ['手牌',a+' 組數',a+' 下注率',b+' 下注率','該格差距（百分點）','整體變化（百分點）','只換這一格的總下注率'],
    Array(7).fill('---'),
    ...picks.map(r=>[r.hand,trim(r.fromMass),trim(r.fromPct)+'%',trim(r.toPct)+'%',signed(handChange(r)),signed(r.pp),r.onePct])
  ];
  return [
    '### '+boardText(board)+' · '+depth+'bb · 底池 '+pot+'bb',
    'BB 過牌後，兩個位置的總下注率都按組數加權。'+note,
    steps.map(line=>line.join(' | ')).join('\n'),
    '一手牌的貢獻（百分點）＝（'+b+' 下注率 − '+a+' 下注率，以百分點計）× 這手在 '+a+' 的組數 ÷ '+mass+'。'+summary,
    table.map(line=>line.join(' | ')).join('\n')
  ].join('\n\n');
}
