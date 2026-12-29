import {actionColors} from './action-colors.js';
import {classes} from './hand-classes.js';
import {nextCell} from './hand-matrix.js';
import {openingGrid} from './opening.js';
import {openingHands} from './opening-codec.js';
import {parts,strategy} from './opening-strategy.js';
import {pct} from './notation.js';

function decode(books){
  return books.map(book=>({actions:book.actions,hands:openingHands(book,classes)}));
}

const size=n=>n.actions.find(a=>strategy(a)==='open').code.slice(1)+'bb';
const title=(seat,n)=>seat==='SB'?'SB 開到 '+size(n):seat+' 最小加注到 '+size(n);
const stageName=(label,i)=>i?'剩 '+label:label;
const isBlind=seat=>seat==='SB';

function legend(seat,n){
  const actions=isBlind(seat)?[['raise','開到 '+size(n)],['call','limp'],['jam','open jam']]:[['raise','最小加注']];
  return [...actions,['fold','棄牌']].map(([color,name])=>
    `<span style="--chip:${actionColors[color]}">${name}</span>`).join('');
}

function grid(books,index,hand){
  // Mark substantial changes to the opening action, not the share of
  // hands entering the pot. In the SB many raises become limps.
  const change=h=>{
    const delta=parts(books[index],h).open-parts(books[0],h).open;
    return delta>=.25?'up':delta<=-.25?'down':'';
  };
  return openingGrid(books[index],hand,change);
}

function readout({labels},books,seat,index,hand){
  const rows=isBlind(seat)?[['開池','open'],['limp','limp'],['open jam','jam'],['棄牌','fold']]:[['最小加注','open']];
  const columns=books.map(b=>parts(b,hand));
  return `<table><thead><tr><th>${hand}</th>${labels.map((label,i)=>
    `<th scope="col"${i===index?' class="current"':''}>${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,action])=>`<tr><th scope="row">${name}</th>${columns.map((r,i)=>
      `<td${i===index?' class="current"':''}>${pct(r[action])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export function stageRangeFigure(model){
  const {seat,index,hand,labels}=model;
  const choices=Object.keys(model.books);
  const books=decode(model.books[seat]),n=books[index];
  return `<figure class="stage-range">
    <figcaption><strong>${title(seat,n)}</strong><span>30bb 對稱碼量</span></figcaption>
    ${choices.length>1?`<div class="stage-seats" role="group" aria-label="開池位置">${choices.map(s=>
      `<button type="button" data-rfi-seat="${s}" aria-pressed="${s===seat}">${s}</button>`).join('')}</div>`:''}
    <div role="group" class="stage-picks" aria-label="各階段的${isBlind(seat)?'開池':'最小加注'}頻率">
      ${books.map((b,i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===index}">
        <span>${stageName(labels[i],i)}</span><b>${pct(parts(b).open)}</b>${isBlind(seat)?`<small>${size(b)}</small>`:''}
      </button>`).join('')}
    </div>
    <div class="open-legend">${legend(seat,n)}</div>
    <div class="hand-matrix range-actions" role="group" aria-label="${seat} · ${stageName(labels[index],index)} 開池範圍">${grid(books,index,hand)}</div>
    <div class="stage-key"><span>相較 Chip EV，開池頻率相差至少 25 個百分點</span><b>▲ 多開</b><b>▼ 少開</b></div>
    <output aria-live="polite" aria-atomic="true">${readout(model,books,seat,index,hand)}</output>
    <p>點選手牌看各階段的頻率。格子底部的色條是混合策略。${isBlind(seat)?'開池和 open jam 分開計算。':''}</p>
  </figure>`;
}

export function enableStageRange(root,model){
  let {seat,index,hand}=model;
  let books=decode(model.books[seat]);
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
      books=decode(model.books[seat]);
      for(const b of root.querySelectorAll('[data-rfi-seat]'))b.setAttribute('aria-pressed',b===button);
    }
    if(phase!==undefined)index=Number(phase);
    root.querySelectorAll('[data-phase]').forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===index);
      b.querySelector('b').textContent=pct(parts(books[i]).open);
    });
    root.querySelector('figcaption strong').textContent=title(seat,books[index]);
    root.querySelector('.open-legend').innerHTML=legend(seat,books[index]);
    map.setAttribute('aria-label',seat+' · '+stageName(model.labels[index],index)+' 開池範圍');
    map.innerHTML=grid(books,index,hand);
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
