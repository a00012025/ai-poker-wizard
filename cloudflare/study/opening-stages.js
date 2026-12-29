import {actionColors,actionColor} from './action-colors.js';
import {classes} from './hand-classes.js';
import {nextCell,rangeMix} from './hand-matrix.js';
import {openingGrid} from './opening.js';
import {openingHands} from './opening-codec.js';
import {parts,strategy} from './opening-strategy.js';
import {pct} from './notation.js';

function decode(books){
  return books.map(book=>({actions:book.actions,hands:openingHands(book,classes)}));
}

const size=n=>n.actions.find(a=>strategy(a)==='open').code.slice(1)+'bb';
const title=(seat,n,model)=>model.opener?seat+' 面對 '+model.opener+' 開到 '+model.price+'bb':
  seat==='SB'?'SB 開到 '+size(n):seat+' 最小加注到 '+size(n);
const stageName=label=>label==='Chip EV'?label:'剩 '+label;
const isBlind=seat=>seat==='SB';
const booksFor=(model,seat)=>decode(model.opener?model.books:model.books[seat]);
const replyLabel=a=>a.code==='F'?'棄牌':a.code==='C'?'平跟':a.jam?'全下':'加到 '+a.code.slice(1)+'bb';

function legend(seat,n,reply){
  if(reply)return n.actions.map(a=>
    `<span style="--chip:${actionColor(a)}">${replyLabel(a)} <b>${pct(a.freq)}</b></span>`).join('');
  const actions=isBlind(seat)?[['raise','開到 '+size(n)],['call','limp'],['jam','open jam']]:[['raise','最小加注']];
  return [...actions,['fold','棄牌']].map(([color,name])=>
    `<span style="--chip:${actionColors[color]}">${name}</span>`).join('');
}

function responseCell(n,hand){
  const {freq}=n.hands[hand];
  const colors=n.actions.map(a=>actionColor(a));
  const best=freq.indexOf(Math.max(...freq));
  const action=n.actions[best];
  const labels=n.actions.flatMap((a,i)=>freq[i]?[replyLabel(a)+' '+pct(freq[i])]:[]);
  const main=action.code==='F'?'fold':action.code==='C'?'call':action.jam?'jam':'raise';
  return {label:hand+'，'+labels.join('、'),ink:colors[best],fold:main==='fold',
    mode:labels.length===1?main:'mixed',body:hand+rangeMix(freq,colors)};
}

function grid(books,index,hand,reply){
  if(reply)return openingGrid(books[index],hand,{cell:responseCell});
  // Mark substantial changes to the opening action, not the share of
  // hands entering the pot. In the SB many raises become limps.
  const change=h=>{
    const delta=parts(books[index],h).open-parts(books[0],h).open;
    return delta>=.25?'up':delta<=-.25?'down':'';
  };
  return openingGrid(books[index],hand,{change});
}

function readout({labels,opener},books,seat,index,hand){
  const rows=opener?[['棄牌',0],['平跟',1],['3bet',2],['全下',3]]:
    isBlind(seat)?[['開池','open'],['limp','limp'],['open jam','jam'],['棄牌','fold']]:[['最小加注','open']];
  const columns=books.map(b=>opener?b.hands[hand].freq:parts(b,hand));
  return `<table><thead><tr><th>${hand}</th>${labels.map((label,i)=>
    `<th scope="col"${i===index?' class="current"':''}>${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,action])=>`<tr><th scope="row">${name}</th>${columns.map((r,i)=>
      `<td${i===index?' class="current"':''}>${pct(r[action])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export function stageRangeFigure(model){
  const {seat,index,hand,labels,opener}=model;
  const choices=opener?[]:Object.keys(model.books);
  const books=booksFor(model,seat),n=books[index];
  const metric=opener?seat+' 的回應':isBlind(seat)?'開池頻率':'最小加注頻率';
  return `<figure class="${opener?'reply-range':'stage-range'} rfi-matrix">
    <figcaption><strong>${title(seat,n,model)}</strong><span>30bb 對稱碼量</span></figcaption>
    ${choices.length>1?`<div class="stage-seats" role="group" aria-label="開池位置">${choices.map(s=>
      `<button type="button" data-rfi-seat="${s}" aria-pressed="${s===seat}">${s}</button>`).join('')}</div>`:''}
    <div role="group" class="stage-picks" aria-label="比較各階段${metric}">
      ${books.map((b,i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===index}">
        <span>${stageName(labels[i])}</span>${opener?'':'<b>'+pct(parts(b).open)+'</b>'}${isBlind(seat)?`<small>${size(b)}</small>`:''}
      </button>`).join('')}
    </div>
    <div class="open-legend">${legend(seat,n,opener)}</div>
    <div class="hand-matrix range-actions" role="group" aria-label="${matrixLabel(model,seat,index)}">${grid(books,index,hand,opener)}</div>
    ${opener?'':'<div class="stage-key"><span>相較 Chip EV，開池頻率相差至少 25 個百分點</span><b>▲ 多開</b><b>▼ 少開</b></div>'}
    <output aria-live="polite" aria-atomic="true">${readout(model,books,seat,index,hand)}</output>
    ${opener?'':'<p>點選手牌看各階段的頻率。格子底部的色條是混合策略。'+(isBlind(seat)?'開池和 open jam 分開計算。':'')+'</p>'}
  </figure>`;
}

function matrixLabel(model,seat,index){
  return seat+' · '+stageName(model.labels[index])+(model.opener?' 回應範圍':' 開池範圍');
}

export function enableStageRange(root,model){
  let {seat,index,hand}=model;
  let books=booksFor(model,seat);
  const map=root.querySelector('.hand-matrix');
  const output=root.querySelector('output');
  const showHand=()=>{output.innerHTML=readout(model,books,seat,index,hand)};
  function select(key){
    for(const name of [hand,key]){
      const cell=map.children[classes.indexOf(name)];
      cell.setAttribute('aria-pressed',name===key);
      cell.tabIndex=name===key?0:-1;
    }
    hand=key;
    showHand();
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const {rfiSeat,phase,slot}=button.dataset;
    if(slot)return select(slot);
    if(rfiSeat){
      seat=rfiSeat;
      books=booksFor(model,seat);
      for(const b of root.querySelectorAll('[data-rfi-seat]'))b.setAttribute('aria-pressed',b===button);
    }
    if(phase!==undefined)index=Number(phase);
    root.querySelectorAll('[data-phase]').forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===index);
      if(rfiSeat)b.querySelector('b').textContent=pct(parts(books[i]).open);
    });
    root.querySelector('figcaption strong').textContent=title(seat,books[index],model);
    root.querySelector('.open-legend').innerHTML=legend(seat,books[index],model.opener);
    map.setAttribute('aria-label',matrixLabel(model,seat,index));
    map.innerHTML=grid(books,index,hand,model.opener);
    showHand();
  });
  map.addEventListener('keydown',event=>{
    const cell=nextCell(event);
    if(cell){
      select(cell.dataset.slot);
      cell.focus({preventScroll:true});
    }
  });
}
