import {actionColor,actionColors} from './action-colors.js';
import {classes,classSize,handFrequency} from './hand-classes.js';
import {nextCell} from './hand-matrix.js';
import {precisePct} from './notation.js';
import {openingGrid,openingCell} from './opening.js';
import {openingHands} from './opening-codec.js';
import {strategy,openingLabel,bookTitle,ladderPath} from './opening-strategy.js';

export const pairSources=['multi','single'];
const order=['open','jam','limp','fold'];
export const pairBooks=({books})=>books.map(b=>({...b,hands:openingHands(b,classes)}));

export function handLines(book,hand){
  let pos=classes.indexOf(hand)*(book.actions.length-1);
  const reach=book.reach[hand]??classSize(hand);
  const fractions=handFrequency(hand,{...book.hands[hand],reach});
  const lines=book.actions.map((action,i)=>{
    const kind=strategy(action);
    const value=kind==='fold'?0:book.ev[pos++];
    const share=book.hands[hand].freq[i],units=reach*fractions[i];
    return {
      kind,label:kind==='jam'?'全下':openingLabel(action),color:actionColor(action),
      count:units>0&&units<.005?'＜0.01':+units.toFixed(2),
      share,rate:precisePct(share),edge:(value>0?'+':'')+value+'bb'
    };
  });
  return lines.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind));
}

function detail(books,hand){
  const type=hand.length===2?'口袋對':hand.endsWith('s')?'同花':'不同花';
  const columns=books.map((book,i)=>{
    const name=pairSources[i];
    const lines=handLines(book,hand);
    const [raise,...others]=lines;
    const parts=lines.filter(r=>r.share>0).map(r=>`<i style="flex:${r.share};background:${r.color}"></i>`).join('');
    return `<span class="op-column" data-pair-side="${name}">
      <b>${i?'Single':'Multi'} <span class="op-price">${raise.label}</span></b>
      <strong>${raise.rate}</strong><span>${raise.count} 組</span><span class="op-edge">EV ${raise.edge}</span>
      <span class="op-meter" aria-hidden="true">${parts}</span>
      ${others.map(r=>`<span class="op-alt"><span style="--chip:${r.color}">${r.label}</span><b>${r.rate}</b>${r.kind==='fold'?'':'<span>'+r.edge+'</span>'}</span>`).join('')}
    </span>`;
  });
  return `<span class="op-hand"><strong>${hand}</strong>${type} · ${classSize(hand)} 組</span>${columns.join('')}`;
}

function ladderLinks({seat,depth},hand){
  return `<span>看 ${seat} 的 ${hand} 在不同碼量怎麼開</span>`+
    pairSources.map(book=>`<a href="/study/${ladderPath(book,seat,depth,hand)}">${bookTitle(book)} →</a>`).join('');
}

function movement({moves,common,net,reader,change}){
  return `<div class="op-swaps">
    <b>非全下開池頻率${change}</b>
    <p>從 Multi 換到 Single，重疊 ${common} 組，${net}。點選下方變化最大的手牌看細節。</p>
    ${moves.map(m=>`<div class="op-move"><span>${m.label} <b>${m.count}</b> 組</span>
      ${m.picks.map(p=>`<button type="button" data-pair-hand="${p.hand}" aria-pressed="${p.hand===reader.hand}"
        aria-label="${p.hand} ${m.label} ${p.delta.slice(1)} 組" style="--magnitude:${p.width}%">
        <b>${p.hand}</b> ${p.delta}</button>`).join('')}
    </div>`).join('')}
  </div>`;
}

export function openingPairFigure(model){
  const {reader,totals,note}=model;
  const {seat,depth,hand}=reader,books=pairBooks(reader);
  const keys=handLines(books[0],hand).map(r=>
    `<span style="--chip:${r.color}">${r.kind==='open'?'加注':r.label}</span>`);
  return `<figure class="opening-pair" data-view="multi">
    <figcaption><strong>${seat} 開池 · ${depth}bb</strong><span>8 人桌對稱碼量 · Chip EV</span></figcaption>
    <div class="op-layout">
      <div class="op-choose" role="group" aria-label="切換開池範圍">
        <span>全範圍的非全下開池頻率 · 點選切換</span>
        ${totals.map((t,i)=>`<button type="button" data-pair-book="${t.book}" aria-pressed="${!i}">
          <b>${bookTitle(t.book)}</b><span>${t.price}bb</span><strong>${t.rate}</strong>
          ${t.others.map(a=>`<small style="--chip:${actionColors[a.kind]}">${a.text}</small>`).join('')}
        </button>`).join('')}
      </div>
      <div class="op-map">
        <div class="hand-matrix range-actions" role="group" aria-label="Multi Size 手牌範圍">${openingGrid(books[0],hand)}</div>
        <div class="op-key">${keys.join('')}</div>
      </div>
      <div class="op-lock">
        <button type="button" data-pair-reset aria-label="回到 Multi Size 的 ${hand}">回到 ${hand}</button>
        <output aria-live="polite" aria-atomic="true">${detail(books,hand)}</output>
        <p>點手牌比較兩邊的打法。兩套解都以棄牌為 0bb，極小的 EV 差距可能來自收斂或取整誤差。</p>
      </div>
    </div>
    ${movement(model)}
    <p class="op-note">${note}</p>
    <div class="op-links">${ladderLinks(reader,hand)}</div>
  </figure>`;
}

function enablePair(root,data){
  const books=pairBooks(data);
  let hand=data.hand,cells;
  const map=root.querySelector('.hand-matrix');
  const tabs=root.querySelectorAll('[data-pair-book]');
  const shortcuts=root.querySelectorAll('[data-pair-hand]');
  const output=root.querySelector('output');
  const links=root.querySelector('.op-links');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function lock(next){
    if(next===hand)return;
    for(const h of [hand,next]){
      const button=map.children[classes.indexOf(h)];
      button.setAttribute('aria-pressed',h===next);
      button.tabIndex=h===next?0:-1;
    }
    hand=next;
    output.innerHTML=detail(books,hand);
    links.innerHTML=ladderLinks(data,hand);
    shortcuts.forEach(b=>b.setAttribute('aria-pressed',b.dataset.pairHand===hand));
  }
  function switchBook(name){
    if(name===root.dataset.view)return;
    // Keep every button in place for keyboard focus and CSS transitions.
    cells??=classes.map(h=>books.map(b=>openingCell(b,h)));
    root.dataset.view=name;
    tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.pairBook===name));
    map.setAttribute('aria-label',bookTitle(name)+' 手牌範圍');
    cells.forEach(([first,second],i)=>{
      const cell=map.children[i],next=name==='multi'?first:second;
      if(first.label!==second.label)cell.setAttribute('aria-label',next.label);
      if(first.mode!==second.mode)cell.dataset.mix=next.mode;
      if(first.fold!==second.fold)cell.toggleAttribute('data-fold',next.fold);
      if(first.ink!==second.ink)cell.style.setProperty('--ink',next.ink);
      if(first.body!==second.body)cell.innerHTML=next.body;
    });
  }
  root.addEventListener('click',event=>{
    const key=event.target.closest('button')?.dataset;
    if(!key)return;
    if(key.slot||key.pairHand)lock(key.slot||key.pairHand);
    if(key.pairHand)output.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
    if(key.pairBook)switchBook(key.pairBook);
    if('pairReset' in key){
      lock(data.hand);
      switchBook('multi');
    }
  });
  map.addEventListener('keydown',event=>{
    const key=nextCell(event);
    if(key){
      lock(key.dataset.slot);
      key.focus({preventScroll:true});
    }
  });
}

export function enableOpeningPairs(view,models){
  view.querySelectorAll('.opening-pair').forEach((el,i)=>enablePair(el,models[i]));
}
