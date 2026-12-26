import {settlePots} from './pot-layers.js';
import {boardChoices,dealRow,layerName,scopeNote,stackRows,winnerRow} from './pot-showdown.js';

function potRow({amount,eligible,paid,ante},i,n,total,layer){
  const label=layerName(i,n);
  const chips=Object.entries(paid);
  if(ante)chips.push(['前注',ante]);
  const shares=chips.map(([s,v])=>`<i class="${eligible.includes(s)?'live':'dead'}" style="flex:${v}"></i>`);
  const groups=new Map();
  for(const [seat,value] of chips){
    const key=eligible.includes(seat)?value:seat;
    groups.set(key,groups.has(key)?groups.get(key)+1:1);
  }
  const terms=[...groups].map(([key,count])=>typeof key==='number'?
    (count>1?count+' × ':'')+key:key==='前注'?'前注 '+ante:key+' 已放 '+paid[key]);
  return `<span data-pot-layer>
    <span class="pot-title"><b>${label} · ${amount}bb</b><span>${eligible.join('、')}</span></span>
    <span class="pot-lane" aria-hidden="true"><span style="width:${100*amount/total}%">${shares.join('')}</span></span>
    <span class="pot-sum">${terms.join(' ＋ ')} bb</span>
    ${layer?winnerRow(layer):''}
  </span>`;
}

function result(data,mask,board){
  const {total,refund,pots}=data.variants[mask];
  const deal=data.showdown?settlePots(data,mask,board):null;
  const giveBack=refund?refund.seat+' 收回 '+refund.amount+'bb':'全部投入底池';
  return `${deal?dealRow(deal.board):''}
    <span class="pot-total"><span>底池 <strong data-contested>${total}bb</strong></span><span>${giveBack}</span></span>
    ${pots.map((p,i)=>potRow(p,i,pots.length,total,deal?.layers[i])).join('')}
    ${deal?stackRows(deal.players):''}`;
}

const choice=(cap,call)=>call?'跟到 '+cap+'bb':'棄牌';

export function potLesson(data){
  const {actor,price,initial,seats,variants,showdown}=data;
  const walk=variants[initial].pots[0].eligible.length===1;
  return `<figure class="pots-lab">
    <figcaption>${actor} 推到 ${price}bb，誰能贏哪一池？</figcaption>
    ${showdown?`<span class="pot-how">${scopeNote}</span>`:''}
    <span class="pot-how pot-hint">點位置，切換跟注或棄牌。</span>
    <span class="pot-choices">${seats.map(({seat,cap},j)=>{
      const call=!!(initial&(1<<j));
      return `<button type="button" data-pot-call="${seat}" aria-pressed="${call}" disabled><strong>${seat}</strong><span>${choice(cap,call)}</span></button>`;
    }).join('')}</span>
    ${showdown?boardChoices(showdown,walk):''}
    <output aria-live="polite" aria-atomic="true">${result(data,initial,0)}</output>
    ${showdown&&!walk?`<noscript>${showdown.boards.slice(1).map((_,i)=>
      `<details><summary>第 ${i+2} 副公共牌的結果</summary><output>${result(data,initial,i+1)}</output></details>`).join('')}</noscript>`:''}
    <span class="pot-key">每一池都列出有資格贏的人。灰色部分是前注和棄牌者已投入的籌碼。</span>
    ${showdown?'<span class="pot-key">「分得」只算主池和邊池。「最後」也包含退回的籌碼。平分時不計零頭。</span>':''}
    <button data-pot-reset type="button">回到文中情境</button>
  </figure>`;
}

export function enablePots(view,models){
  view.querySelectorAll('.pots-lab').forEach((box,i)=>{
    const data=models[i];
    const {initial,variants,seats}=data;
    const buttons=box.querySelectorAll('[data-pot-call]');
    const boards=box.querySelectorAll('[data-pot-board]');
    let state=initial,board=0;
    function update(mask,index){
      state=mask;
      board=index;
      buttons.forEach((button,j)=>{
        const call=!!(state&(1<<j));
        button.setAttribute('aria-pressed',String(call));
        button.querySelector('span').textContent=choice(seats[j].cap,call);
      });
      boards.forEach((button,j)=>{
        button.disabled=variants[state].pots[0].eligible.length===1;
        button.setAttribute('aria-pressed',String(j===board));
      });
      box.querySelector('output').innerHTML=result(data,state,board);
    }
    buttons.forEach((b,j)=>{
      b.disabled=false;
      b.addEventListener('click',()=>update(state^(1<<j),board));
    });
    boards.forEach((b,j)=>b.addEventListener('click',()=>update(state,j)));
    box.querySelector('[data-pot-reset]').addEventListener('click',()=>update(initial,0));
    box.classList.add('pot-ready');
  });
}
