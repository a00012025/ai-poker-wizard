import {actionColors} from './action-colors.js';
import {precisePct} from './notation.js';

// Each change starts from the same original range. Keep the raw frequency
// (including hidden decimals in conditional weights) until presentation.
export function shiftRows(reader,choice,rate){
  return reader.hero.map(({hand,weight,won},i)=>{
    const {available,eq:against}=choice.rows[i];
    const delta=available*(rate-choice.rate);
    const eq=(won+delta*against)/(weight+delta);
    return {hand,against,base:won/weight,eq,original:weight,weight:weight+delta,
      before:available*choice.rate,after:available*rate};
  });
}

export const initialRate=choice=>choice.rate<.5?1:0;
const amount=x=>x>0&&x<.00005?'＜0.0001':x.toFixed(x>0&&x<.01?4:2);
const equity=x=>x<.00005||x>.99995?precisePct(x):(x*100).toFixed(2)+'%';
const change=(before,after)=>before+' → '+after;
export function shiftLabels(row){
  const difference=+((row.eq-row.base)*100).toFixed(2);
  return {
    equity:change(equity(row.base),equity(row.eq)),
    delta:(difference>0?'+':'')+difference.toFixed(2)+'%',
    tone:Math.sign(difference),
    total:change(amount(row.original),amount(row.weight)),
    contribution:change(amount(row.before),amount(row.after))
  };
}

function result(reader,choice,rate){
  return shiftRows(reader,choice,rate).map(row=>{
    const r=shiftLabels(row);
    return `<span class="js-row">
      <b>${row.hand}</b><strong>${r.equity}</strong><b data-sign="${r.tone}">${r.delta}</b>
      <span class="js-counts"><span>全下範圍 ${r.total} 組</span><span>其中 ${choice.hand} ${r.contribution} 組</span></span>
    </span>`;
  }).join('');
}

const frequency=(choice,rate)=>choice.hand+' 全下 '+change(precisePct(choice.rate),precisePct(rate));

export function jamShiftFigure({reader,title,method}){
  const first=reader.hands[0],initial=initialRate(first);
  return `<figure class="jam-shift" style="--jam-ink:${actionColors.jam}">
    <figcaption>${title}</figcaption>
    <p>選對手的一手牌，調整全下頻率。換牌時，其他手牌都回到原解。</p>
    <div class="js-pick" role="group" aria-label="對手的手牌">
      ${reader.hands.map(({hand},i)=>`<button type="button" aria-pressed="${!i}">${hand}</button>`).join('')}
    </div>
    <div class="js-rate"><b>${frequency(first,initial)}</b><button type="button">還原</button></div>
    <input type="range" min="0" max="100" step="0.01" value="${initial*100}" aria-label="${first.hand} 全下頻率" aria-valuetext="${precisePct(initial)}">
    <div class="js-head"><span>你拿</span><span>原解 → 假設勝率</span><span>增減</span></div>
    <output aria-live="polite" aria-atomic="true">${result(reader,first,initial)}</output>
    <p>${method}</p>
  </figure>`;
}

function enable(root,reader){
  const options=root.querySelectorAll('.js-pick button');
  const label=root.querySelector('.js-rate b'),slider=root.querySelector('input'),output=root.querySelector('output');
  let choice=reader.hands[0];
  function update(rate){
    label.textContent=frequency(choice,rate);
    slider.setAttribute('aria-valuetext',precisePct(rate));
    output.innerHTML=result(reader,choice,rate);
  }
  options.forEach((button,i)=>button.addEventListener('click',()=>{
    if(choice===reader.hands[i])return;
    options.forEach(b=>b.setAttribute('aria-pressed',b===button));
    choice=reader.hands[i];
    slider.setAttribute('aria-label',choice.hand+' 全下頻率');
    slider.value=initialRate(choice)*100;
    update(initialRate(choice));
  }));
  root.querySelector('.js-rate button').addEventListener('click',()=>{
    slider.value=(choice.rate*100).toFixed(2);
    update(choice.rate);
  });
  slider.addEventListener('input',()=>update(slider.valueAsNumber/100));
}

export function enableJamShifts(view,models){
  view.querySelectorAll('.jam-shift').forEach((root,i)=>enable(root,models[i]));
}
