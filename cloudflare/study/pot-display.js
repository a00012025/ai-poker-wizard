function potRow({amount,eligible,paid,ante},i,n,total){
  const label=i===0?'主池':n===2?'邊池':'邊池 '+i;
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
  </span>`;
}

function result({total,refund,pots}){
  const giveBack=refund?refund.seat+' 收回 '+refund.amount+'bb':'全部投入底池';
  return `<span class="pot-total"><span>底池 <strong data-contested>${total}bb</strong></span><span>${giveBack}</span></span>
    ${pots.map((p,i)=>potRow(p,i,pots.length,total)).join('')}`;
}

const choice=(cap,call)=>call?'跟到 '+cap+'bb':'棄牌';

export function potLesson({actor,price,initial,seats,variants}){
  return `<figure class="pots-lab">
    <figcaption>${actor} 推到 ${price}bb，誰能贏哪一池？</figcaption>
    <span class="pot-how">點位置，切換跟注或棄牌。</span>
    <span class="pot-choices">${seats.map(({seat,cap},j)=>{
      const call=!!(initial&(1<<j));
      return `<button type="button" data-pot-call="${seat}" aria-pressed="${call}"><strong>${seat}</strong><span>${choice(cap,call)}</span></button>`;
    }).join('')}</span>
    <output aria-live="polite" aria-atomic="true">${result(variants[initial])}</output>
    <span class="pot-key">各池右側列出能贏這一池的人。灰色部分是前注和棄牌者已投入的籌碼。</span>
    <button data-pot-reset type="button">回到文中情境</button>
  </figure>`;
}

export function enablePots(view,models){
  view.querySelectorAll('.pots-lab').forEach((box,i)=>{
    const {initial,variants,seats}=models[i];
    const buttons=box.querySelectorAll('[data-pot-call]');
    let state=initial;
    function update(mask){
      state=mask;
      buttons.forEach((button,j)=>{
        const call=!!(state&(1<<j));
        button.setAttribute('aria-pressed',String(call));
        button.querySelector('span').textContent=choice(seats[j].cap,call);
      });
      box.querySelector('output').innerHTML=result(variants[state]);
    }
    buttons.forEach((b,j)=>b.addEventListener('click',()=>update(state^(1<<j))));
    box.querySelector('[data-pot-reset]').addEventListener('click',()=>update(initial));
  });
}
