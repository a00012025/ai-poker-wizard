import {describe} from './notation.js';
import {planReplay} from './replay-motion.js';
import {actionColor} from './action-colors.js';
import {icon} from './navigation.js';

const names=['翻前','翻牌','轉牌'];
const round=value=>+value.toFixed(5);

// A raise is a street total. Only the increase since the previous frame enters
// the pot. Do not charge previously paid chips when the next board is dealt.
export function potHistory({steps}){
  const streets=[{street:0,step:0,pot:steps[0].pot,behind:null}];
  const paid=[];
  for(let i=1;i<steps.length;i++){
    const {last,step,pot,seats}=steps[i];
    if(last.deal){
      const active=seats.filter(s=>!s.out);
      const behind=active.length===2?Math.min(...active.map(s=>s.behind)):null;
      streets.push({street:last.street,step,pot,behind});
    }
    const prior=steps[i-1];
    const add=round(pot-prior.pot);
    if(add>0){
      const {street,seat}=last;
      paid.push({step,street,seat,add,total:pot,action:last,previous:prior.seats.find(s=>s.name===seat).paid});
    }
  }
  return {streets,paid};
}

const blinds='起始底池 2.5bb，包含全桌前注 1bb、小盲 0.5bb 和大盲 1bb。';
const ratio=s=>+(s.behind/s.pot).toFixed(2);
const lesson='每一街開始時，把兩家較少的後手除以底池，就是SPR。';

function paymentText(row){
  const action=describe(row.action);
  return row.previous?`${action}，這一街已放 ${row.previous}bb，再補 ${row.add}bb`:`${action}，投入 ${row.add}bb`;
}

export function potText(node){
  const {streets,paid}=potHistory(planReplay(node));
  if(!paid.length)return '';
  const lines=['## 底池怎麼算',blinds];
  for(const s of streets){
    if(s.street)lines.push(`### ${names[s.street]}開始 · 底池 ${s.pot}bb`+
      (s.behind===null?'':` · 有效後手 ${s.behind}bb · SPR ${ratio(s)}`));
    const rows=paid.filter(r=>r.street===s.street);
    if(rows.length)lines.push(rows.map(r=>`- ${paymentText(r)}，底池變成 ${r.total}bb`).join('\n'));
  }
  if(streets.length>1)lines.push(lesson);
  return lines.join('\n\n');
}

function title(s){
  if(!s.street)return '翻前';
  return `${names[s.street]} · 底池 ${s.pot}bb`+
    (s.behind===null?'':` · 後手 ${s.behind}bb · SPR ${ratio(s)}`);
}

function payment(row,final){
  return `<button type="button" data-payment="${row.step}" style="--ink:${actionColor(row.action)}"
    aria-label="重看${paymentText(row)}，底池變成 ${row.total}bb">
    <span>${describe(row.action)}</span><span>+${row.add}bb</span><b>${row.total}bb</b>
    <span class="pot-meter" aria-hidden="true"><i style="width:${(row.total-row.add)/final*100}%"></i><i style="width:${row.add/final*100}%"></i></span>
  </button>`;
}

export function potGuide(plan,open=false){
  const {streets,paid}=potHistory(plan);
  if(!paid.length)return '';
  const final=paid.at(-1).total;
  const chapters=streets.length===1?'':`<div role="group" aria-label="選擇重播起點" class="street-track">
    ${streets.map(({street,step})=>`<button type="button" data-street-start="${street}" data-seek="${step}"
      aria-current="${street===streets.length-1}" aria-label="從${names[street]}開始重播">${names[street]}</button>`).join('')}</div>`;
  return `<div class="pot-nav">${chapters}
    <button type="button" data-pot-toggle aria-expanded="${open}">底池拆解 ${icon('down',16)}</button></div>
    <div class="pot-history" ${open?'':'hidden'}>
      <p>${blinds}</p>
      <p>桌上的籌碼依這一街累計投入的金額分段堆高。側邊的色帶方便比較大小，頂面顯示行動顏色。每次實際放了多少 bb，可以看下表。</p>
      <div class="payment-head"><span>點行動重看</span><span>這次投入</span><span>底池</span></div>
      ${streets.map(s=>`${s.street?'<strong>'+title(s)+'</strong>':''}
        ${paid.filter(p=>p.street===s.street).map(r=>payment(r,final)).join('')}`).join('')}
      ${streets.length>1?'<p>'+lesson+'</p>':''}
    </div>`;
}

// Only update when a chip lands or a board changes, never on a timer.
export function potNavigator(root,onStreet,onPayment){
  let streets=[],payments=[],open=false,visible;
  root.onclick=event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-pot-toggle')){
      open=!open;
      button.setAttribute('aria-expanded',open);
      root.querySelector('.pot-history').hidden=!open;
      if(open)update(visible);
      return;
    }
    // A long history can leave the table offscreen. Make the payment visible
    // before the first animation frame without moving a table already in view.
    const table=root.closest('.replay').querySelector('.snapshot');
    const bounds=table.getBoundingClientRect();
    if(bounds.top<0||bounds.bottom>innerHeight)table.scrollIntoView({block:'nearest',behavior:'instant'});
    if(button.dataset.seek!=null)onStreet(+button.dataset.seek);
    else if(button.dataset.payment)onPayment(+button.dataset.payment);
  };
  function update(scene){
    visible=scene;
    const index=scene.board.length===8?2:scene.board?1:0;
    for(const [i,button] of streets.entries())button.setAttribute('aria-current',i===index);
    if(open)for(const button of payments){
      const step=+button.dataset.payment;
      button.dataset.paid=step<=scene.step;
      button.setAttribute('aria-current',step===scene.step);
    }
  }
  return {
    load(plan){
      root.innerHTML=potGuide(plan,open);
      streets=[...root.querySelectorAll('[data-street-start]')];
      payments=[...root.querySelectorAll('[data-payment]')];
      update(plan.steps.at(-1));
    },
    update,
  };
}
