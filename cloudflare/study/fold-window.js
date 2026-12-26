const seats=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
const pc=v=>(100*v).toFixed(3)+'%';
const payoff=v=>(v>0?'+':'')+v.toFixed(3)+'bb';
const labels={0:'只看兩家',4:'前四家',6:'全部六家'};
const uncertainty=x=>x.margin?'抽樣誤差約 ±'+(100*x.margin).toFixed(4)+'%':'兩家底牌固定後，逐一計算全部公共牌';

export function foldSource(lesson){
  if(lesson.foldedCards)
    return '各位置的行動與獎金 EV 來自 GTO Wizard。考慮其他人棄牌後的攤牌勝率、平分與出局機率，以及身後有人跟注的機會，由本站獨立試算。無法據此確認解庫怎麼處理其他玩家的底牌。';
  if(lesson.sections.some(s=>s.chart?.folds))
    return '各位置的行動頻率與原解 EV 來自 GTO Wizard。棄牌對勝率和跟注盈虧的影響由本站獨立試算，無法據此確認解庫如何處理暗牌。';
}

export function foldDetails(models){
  return Object.values(models).flat().map(x=>
    '，打平門檻 '+pc(x.price)+'，跟注盈虧 '+payoff(x.profit)+'，'+uncertainty(x));
}

function lineup(opener,seat,count,hero){
  return seats.map((p,i)=>{
    const role=p===opener?'hero':p===seat?'jam':'out';
    const known=role==='out'&&(count===6||count===4&&i<4);
    const name=role==='hero'?hero:role==='jam'?'推':known?'已棄牌':'未知';
    return `<span class="fc-${role}" data-known="${known}"><b>${p}</b><i></i><small>${name}</small></span>`;
  }).join('');
}
function result(x){
  const amount=payoff(x.profit);
  return `<div><span>估計勝率</span><b>${pc(x.equity)}</b></div>
    <div><span>打平門檻</span><b>${pc(x.price)}</b></div>
    <div><span>跟注盈虧</span><b data-loss="${x.profit<0}">${amount}</b></div>
    <small>${uncertainty(x)}</small>`;
}

export function foldWindow(models,hand='AJo',seat='BTN',opener='CO'){
  const byHand=Object.hasOwn(models,hand);
  const selected=byHand?hand:seat;
  const first=models[selected].at(-1);
  return `<div class="fold-window" data-hero-hand="${hand}" data-opener="${opener}" data-jam-seat="${seat}">
    <div class="fold-controls">
      <div role="group" aria-label="${byHand?opener+' 底牌':'全下位置'}"><span>${byHand?opener+' 底牌':'誰推？'}</span>${Object.entries(models).map(([key,rows])=>
        `<button type="button" data-${byHand?'holding':'jammer'}="${key}" data-model='${JSON.stringify(rows)}' aria-pressed="${key===selected}">${key}</button>`).join('')}</div>
      <div role="group" aria-label="計入哪些棄牌"><span>計入</span>${Object.entries(labels).map(([k,label])=>
        `<button type="button" data-folds="${k}" aria-pressed="${+k===first.count}">${label}</button>`).join('')}</div>
    </div>
    <div class="fold-field">${lineup(opener,seat,first.count,hand)}</div>
    <output aria-live="polite">${result(first)}</output>
    <small>這手牌另外六家都已經棄牌。選「未知」時，試算把他們各自的底牌當成隨機兩張，忽略棄牌透露的資訊。</small>
  </div>`;
}

export function enableFolds(el){
  for(const box of el.querySelectorAll('.fold-window')){
    box.onclick=e=>{
      const hit=e.target.closest('button');
      if(!hit||hit.getAttribute('aria-pressed')==='true')return;
      hit.parentElement.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      hit.setAttribute('aria-pressed','true');
      const choice=box.querySelector('[data-model][aria-pressed=true]').dataset;
      const {opener,heroHand,jamSeat}=box.dataset;
      const count=+box.querySelector('[data-folds][aria-pressed=true]').dataset.folds;
      const focus=JSON.parse(choice.model).find(r=>r.count===count);
      box.querySelector('.fold-field').innerHTML=lineup(opener,choice.jammer??jamSeat,count,choice.holding??heroHand);
      box.querySelector('output').innerHTML=result(focus);
    };
  }
}
