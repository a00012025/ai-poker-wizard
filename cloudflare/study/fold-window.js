const seats=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
const pc=v=>(100*v).toFixed(3)+'%';
const payoff=v=>(v>0?'+':'')+v.toFixed(3)+'bb';
const labels={0:'只看兩家',4:'前四家',6:'全部六家'};

function lineup(seat,count,hero){
  return seats.map((p,i)=>{
    const role=p==='CO'?'hero':p===seat?'jam':'out';
    const known=role==='out'&&(count===6||count===4&&i<4);
    const name=role==='hero'?hero:role==='jam'?'推':known?'已蓋':'未知';
    return `<span class="fc-${role}" data-known="${known}"><b>${p}</b><i></i><small>${name}</small></span>`;
  }).join('');
}
function result(x){
  const amount=payoff(x.profit);
  const sample=x.margin?'抽樣誤差約 ±'+(100*x.margin).toFixed(4)+' 個百分點':'兩家底牌固定後，逐一計算全部公牌';
  return `<div><span>估計勝率</span><b>${pc(x.equity)}</b></div>
    <div><span>打平門檻</span><b>${pc(x.price)}</b></div>
    <div><span>跟注盈虧</span><b data-loss="${x.profit<0}">${amount}</b></div>
    <small>${sample}</small>`;
}

export function foldWindow(models,hand='AJo',seat='BTN'){
  const first=models[seat].at(-1);
  return `<div class="fold-window" data-hero-hand="${hand}">
    <div class="fold-controls">
      <div role="group" aria-label="全下位置"><span>誰推？</span>${Object.entries(models).map(([pos,rows])=>
        `<button type="button" data-jammer="${pos}" data-model='${JSON.stringify(rows)}' aria-pressed="${pos===seat}">${pos}</button>`).join('')}</div>
      <div role="group" aria-label="計入哪些棄牌"><span>計入</span>${Object.entries(labels).map(([k,label])=>
        `<button type="button" data-folds="${k}" aria-pressed="${+k===first.count}">${label}</button>`).join('')}</div>
    </div>
    <div class="fold-field">${lineup(seat,first.count,hand)}</div>
    <output aria-live="polite">${result(first)}</output>
    <small>六家始終都蓋了。「未知」表示試算時把他們的底牌當成隨機兩張，忽略蓋牌透露的資訊。</small>
  </div>`;
}

export function enableFolds(el){
  for(const box of el.querySelectorAll('.fold-window')){
    box.onclick=e=>{
      const hit=e.target.closest('button');
      if(!hit||hit.getAttribute('aria-pressed')==='true')return;
      hit.parentElement.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      hit.setAttribute('aria-pressed','true');
      const jammer=box.querySelector('[data-jammer][aria-pressed=true]').dataset;
      const count=+box.querySelector('[data-folds][aria-pressed=true]').dataset.folds;
      const focus=JSON.parse(jammer.model).find(r=>r.count===count);
      box.querySelector('.fold-field').innerHTML=lineup(jammer.jammer,count,box.dataset.heroHand);
      box.querySelector('output').innerHTML=result(focus);
    };
  }
}
