import {actionOverlap} from './action-overlap.js';
import {actionColors} from './action-colors.js';

// Use the original conditional reach, even after the opener acts again.
const count=x=>x>0&&x<.005?'＜0.01':x.toFixed(2);
const change=r=>r.after-r.before;
const abs=r=>Math.abs(change(r));
// Sub-hundredth noise in a full 169-hand table is not a change of range.
const reached=r=>Math.abs(r.afterReach-r.beforeReach)>=.005;
const method='每手牌的到達組數乘上選這個行動的比例。兩邊取較小的組數算重疊，多出來的才算增加或減少。';
const caution='兩邊走到這一步的牌不同，組數的變化也包含前面幾步的影響。';

export function topMoves(rows,dir,limit=3){
  return rows.filter(r=>dir*change(r)>=.005).sort((a,b)=>abs(b)-abs(a)).slice(0,limit);
}

function series({row,other}){
  if(!other)return [];
  const n=row.n,blind=n.actor==='SB'&&!n.line[0].includes('R');
  const labels={jam:'全下',raise:'非全下加注',call:blind?'limp':'跟注'};
  const groups=[];
  for(const [kind,label] of Object.entries(labels)){
    const values=actionOverlap(other.n,n,kind);
    if(!values||Math.max(values.before,values.after)<.005)continue;
    groups.push({...values,kind,label,less:topMoves(values.rows,-1),more:topMoves(values.rows,1)});
  }
  return groups;
}

function handLine(info,hand){
  if(hand==='all')return '';
  const r=info.rows.find(h=>h.hand===hand);
  const weight=reached(r)?'這手牌的到達組數從 '+count(r.beforeReach)+' 變成 '+count(r.afterReach)+' 組。':'';
  const delta=abs(r)<1e-9?'兩邊相同':(change(r)>0?'多了 ':'少了 ')+count(abs(r))+' 組';
  return hand+' 的'+info.label+'從 '+count(r.before)+' 組變成 '+count(r.after)+' 組，'+delta+'。'+weight;
}

export function movesText(state){
  const list=series(state);
  if(!list.length)return '';
  const keys=rows=>rows.map(r=>r.hand+' '+count(abs(r))+' 組').join('、');
  const rows=list.map(d=>[
    d.label+'有 '+count(d.common)+' 組重疊，少了 '+count(d.lost)+' 組，多了 '+count(d.added)+' 組。',
    d.less.length&&'減少最多的牌有 '+keys(d.less)+'。',
    d.more.length&&'增加最多的牌有 '+keys(d.more)+'。',
    handLine(d,state.hand),
  ].filter(Boolean).join(' '));
  return ['## 哪些牌多了，哪些牌少了？',method+' 從對照組看到目前這桌。'+
    (list[0].rows.some(reached)?caution:''),...rows].join('\n\n');
}

function headline(d){
  const net=d.after-d.before;
  if(Math.min(d.lost,d.added)>=1&&Math.abs(net)<.25*Math.max(d.added,d.lost)){
    return d.label+'的總量只差 '+count(Math.abs(net))+' 組。拆開看，少了 '+count(d.lost)+' 組，又多了 '+count(d.added)+' 組。';
  }
  if(!d.before)return '對照組沒有'+d.label+'，這桌有 '+count(d.after)+' 組。';
  if(!d.after)return '對照組有 '+count(d.before)+' 組'+d.label+'，這桌都不這樣打。';
  return '原本有 '+count(d.before)+' 組'+d.label+'，其中 '+count(d.common)+' 組在這桌也會'+d.label+'。';
}

function chart(d,hand){
  const span=d.lost+d.common+d.added;
  const section=(name,value)=>`<i class="mv-${name}" style="flex-grow:${value/span}"></i>`;
  const shared=section('shared',d.common),empty=amount=>section('space',amount);
  const labels=['減少','重疊','增加'].map((label,i)=>
    `<div>${label}<b>${count([d.lost,d.common,d.added][i])} 組</b></div>`).join('');
  const stack=(title,body)=>`<div class="mv-track"><span>${title}</span><div>${body}</div></div>`;
  const picks=(title,rows,sign)=>`<div><small>${title}最多的牌</small>
    ${rows.map(r=>`<button type="button" data-move-hand="${r.hand}" aria-pressed="${r.hand===hand}">
        <b>${r.hand}</b>${sign}${count(abs(r))}</button>`).join('')||'<p>差異都小於 0.01 組</p>'}
  </div>`;
  return `<div class="mv-body" style="--move:${actionColors[d.kind]}">
    <div><p class="mv-lead">${headline(d)}</p><div class="mv-key">${labels}</div>
      <div class="mv-plot" aria-hidden="true">
        ${stack('對照',section('lost',d.lost)+shared+empty(d.added))}
        ${stack('目前',empty(d.lost)+shared+section('added',d.added))}
      </div>
      <small>${method}${d.rows.some(reached)?caution:''}</small>
    </div>
    <div><div class="mv-picks">${picks('減少',d.less,'−')}${picks('增加',d.more,'+')}</div>
      <p data-move-locked>${handLine(d,hand)||'選一手牌，看看它佔了幾組。'}</p>
    </div>
  </div>`;
}

export function showMoves(el,state,mode){
  const list=series(state);
  el.hidden=!list.length;
  if(el.hidden)return;
  const choice=list.find(d=>d.kind===mode)||list[0];
  const buttons=list.length<2?'':`<div class="mv-modes">${list.map(d=>
    `<button type="button" data-move-mode="${d.kind}" aria-pressed="${d===choice}">${d.label}</button>`).join('')}</div>`;
  el.innerHTML=`<div class="mv-head"><h2>哪些牌多了，哪些牌少了？</h2>${buttons}</div>${chart(choice,state.hand)}`;
  return choice.kind;
}
