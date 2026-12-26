import {actionColors} from './action-colors.js';
import {classes,classSize} from './hand-classes.js';
import {nextCell,rangeMix} from './hand-matrix.js';
import {precisePct} from './notation.js';

export const portionNames={common:'兩桌都開',lost:'甲桌多開',added:'乙桌多開'};
export const portionKeys=Object.keys(portionNames);

// A 0.08% shove with 55 contributes 0.0048 combos to the intersection.
export function comboText(x){
  if(x>0&&x<.00005)return '＜0.0001';
  return String(+x.toFixed(x<.01||Math.abs(x-Math.round(x))<.005?4:2));
}

export const totalText=x=>x>0&&x<.01?comboText(x):x.toFixed(2);

function side(count,reach,jam){
  const fraction=count/reach;
  const rate=Math.abs(1-fraction)<1e-12?1:fraction;
  const raise=Math.abs(rate-jam)<1e-12?0:rate-jam;
  return {count,raise,jam,rate:precisePct(rate),kind:jam>raise?'jam':'raise'};
}

export function handBreakdown(reader,hand){
  const size=classSize(hand);
  const [common,lost,added,jamA,jamB]=reader.hands[hand]||[0,0,0,0,0];
  return {
    hand,size,portions:{common,lost,added},
    sides:[side(common+lost,size,jamA),side(common+added,size,jamB)]
  };
}

function tile({hand,size,portions,sides:[left,right]},key){
  const amount=portions[key];
  const label=hand+'，'+portionNames[key]+' '+comboText(amount)+' 組';
  if(!amount)return {label,mode:'fold',style:'',body:hand};
  const a=key==='added'?right:left,b=key==='lost'?left:right;
  const split=a.kind!==b.kind;
  const fraction=Math.min(amount/size,1);
  const mixed=fraction<1-1e-12;
  const style='--ink:'+actionColors[a.kind]+(split?';--second:'+actionColors[b.kind]:'')+
    (mixed?';--oo-weight:'+(15+42*fraction).toFixed(2)+'%':'');
  const bar=mixed?rangeMix([fraction,1-fraction],['var(--fg)','var(--surface)']):'';
  return {label,style,mode:split?'split':a.kind,body:hand+bar};
}

function cell(reader,key,hand){
  const row=tile(handBreakdown(reader,hand),key);
  const selected=hand===reader.hand;
  return `<button type="button" data-slot="${hand}" tabindex="${selected?0:-1}" aria-pressed="${selected}"
    aria-label="${row.label}" data-mix="${row.mode}" ${row.mode==='fold'?'data-fold':''} style="${row.style}">${row.body}</button>`;
}

function detail(reader,hand){
  const {size,portions,sides}=handBreakdown(reader,hand);
  const type=hand.length===2?'口袋對':hand.endsWith('s')?'同花':'不同花';
  return `<span class="oo-hand"><strong>${hand}</strong>${type} · ${size} 組</span>
    <span class="oo-sides">${sides.map(({rate,count,raise,jam},i)=>`<span>
      <b>${i?'乙桌':'甲桌'} · ${reader.seats[i]}</b>
      <strong>${rate}</strong><span>開池 ${comboText(count)} 組</span>
      <span class="oo-raise">加注 ${precisePct(raise)}</span>
      <span class="oo-jam">全下 ${precisePct(jam)}</span>
    </span>`).join('')}</span>
    <span class="oo-counts">${portionKeys.map(k=>`<span data-amount="${k}">${portionNames[k]}<b>${comboText(portions[k])} 組</b></span>`).join('')}</span>`;
}

export function openingOverlapFigure(model){
  const {reader,tables,method}=model;
  const tags=items=>items.map(t=>'<span>'+t+'</span>').join(' ');
  const {portions}=handBreakdown(reader,reader.hand);
  const key=portionKeys.reduce((a,b)=>portions[a]>=portions[b]?a:b);
  return `<figure class="opening-overlap" data-view="${key}" style="--oo-raise:${actionColors.raise};--oo-jam:${actionColors.jam}">
    <figcaption>
      <strong>兩桌各開哪些牌？</strong>
      <span class="oo-tables">${tables.map(t=>`<span>
        <b>${t.name}</b><span class="oo-tags">${tags(t.source)}</span>
        <span><strong>${t.rate}</strong> ${t.count} 組</span>
        <span class="oo-tags">${tags(t.prices)}</span>
      </span>`).join('')}</span>
    </figcaption>
    <p>${method}</p>
    <div class="oo-tabs" role="group" aria-label="切換開池範圍">
      ${portionKeys.map(k=>`<button type="button" data-portion="${k}" aria-pressed="${k===key}">
        ${portionNames[k]}<b>${totalText(model[k])} 組</b></button>`).join('')}
    </div>
    <div class="oo-layout">
      <div class="oo-grid">
        <div class="hand-matrix range-actions" role="group" aria-label="${portionNames[key]}的手牌">
          ${classes.map(h=>cell(reader,key,h)).join('')}
        </div>
        <div class="oo-key"><span class="oo-raise">加注</span><span class="oo-jam">全下</span><span>深灰為零組</span></div>
      </div>
      <output aria-live="polite" aria-atomic="true">${detail(reader,reader.hand)}</output>
    </div>
    <p>選一格比較兩桌。底色顯示開池時較常用的動作，兩桌不同時左邊看甲桌、右邊看乙桌。只算進一部分時，底色變淡，格底白線標出占這手牌的比例。</p>
  </figure>`;
}

function enableOverlap(root,reader){
  const matrix=root.querySelector('.hand-matrix');
  const output=root.querySelector('output');
  const tabs=root.querySelectorAll('[data-portion]');
  let chosen=reader.hand;
  function pick(hand){
    if(hand===chosen)return;
    for(const name of [chosen,hand]){
      const button=matrix.children[classes.indexOf(name)];
      button.tabIndex=name===hand?0:-1;
      button.setAttribute('aria-pressed',name===hand);
    }
    chosen=hand;
    output.innerHTML=detail(reader,hand);
  }
  function show(key){
    if(root.dataset.view===key)return;
    root.dataset.view=key;
    tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.portion===key));
    matrix.setAttribute('aria-label',portionNames[key]+'的手牌');
    // Keep the focused cell, and every other coordinate, in the same place.
    classes.forEach((hand,i)=>{
      const button=matrix.children[i],row=tile(handBreakdown(reader,hand),key);
      button.setAttribute('aria-label',row.label);
      button.dataset.mix=row.mode;
      button.toggleAttribute('data-fold',row.mode==='fold');
      button.style.cssText=row.style;
      if(row.body!==hand||button.childElementCount)button.innerHTML=row.body;
    });
  }
  root.addEventListener('click',event=>{
    const data=event.target.closest('button')?.dataset;
    if(data?.slot)pick(data.slot);
    if(data?.portion)show(data.portion);
  });
  matrix.addEventListener('keydown',event=>{
    const next=nextCell(event);
    if(next){
      pick(next.dataset.slot);
      next.focus({preventScroll:true});
    }
  });
}

export function enableOpeningOverlaps(view,models){
  view.querySelectorAll('.opening-overlap').forEach((root,i)=>enableOverlap(root,models[i]));
}
