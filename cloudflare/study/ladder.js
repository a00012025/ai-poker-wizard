import {firstLadder} from './tool-starts.js';
import {options,parts,strategy,openingLabel,menus,depthLayout} from './opening-strategy.js';
import {ladderInsight} from './comparison-insights.js';
import {actionColors} from './action-colors.js';
import nodes from './data.js';
import {withDecisions} from './on-demand.js';
import {share} from './share.js';
import {selectControl,keyItems,bar,facts,note} from './pair-grid.js';
import {renderEvidence,frequencyText} from './evidence.js';
import {classes as samples} from './hand-classes.js';
import {openingSeats as seatList,bookDepths,bookTitle,openingID,ladderPath,switchBook,openingPoints,bookSwitch} from './opening-book.js';
export {depths} from './opening-book.js';

const colors={fold:actionColors.fold,limp:actionColors.call,open:actionColors.raise,jam:actionColors.jam};
const display=frequencyText;
const available=(n,k)=>n.actions.some(a=>strategy(a)===k);

function parseLadder(path){
  const [page,seat,d,hand,suffix]=path;
  const book=suffix==='single'?'single':'multi';
  if(path.length!==(book==='single'?5:4)||page!=='ladder'||!seatList.includes(seat)||
    !bookDepths(book).some(depth=>String(depth)===d)||!nodes[openingID(book,+d,seat)]||
    !(hand==='all'||samples.includes(hand)))return null;
  return {book,seat,depth:+d,hand:hand==='all'?'':hand};
}

function trend({book,seat,depth,hand}){
  return ladderInsight(openingPoints(book,seat,hand),depth,seat+(hand?' 拿 '+hand:''));
}

const bookNote='Multi Size 是課程主線，Single Size 補充其他碼量。即使開池大小相同，後續可選的再加注尺寸也可能不同。';

export function ladderText(path){
  const state=parseLadder(path);
  if(!state)return null;
  const {book,seat,depth,hand}=state;
  const alternate={...state};
  switchBook(alternate,book==='single'?'multi':'single');
  const line=(p,d)=>{
    const n=nodes[openingID(book,d,p)];
    const v=parts(n,hand);
    const label='- '+p+' '+d+'bb　';
    if(!v)return label+'未收錄';
    const ev=hand?n.hands[hand].ev:[];
    const scores=n.actions.map((a,i)=>openingLabel(a)+' '+ev[i]+'bb');
    return label+Object.entries(options).map(([k,name])=>name+' '+
      (!available(n,k)?'無此選項':display(v[k]))).join('、')+(hand?'。EV　'+scores.join('、'):'。入池選項　'+menus(n));
  };
  return ['# ChipEV 八人等碼 · '+bookTitle(book)+' · '+seat+' '+depth+'bb · '+(hand||'全範圍'),
    bookNote,
    '前面的人都已棄牌。非盲位不允許 open limp，SB 依原解決定是否提供補盲。小開合計所有非全下加注。不同深度的可選尺寸可能改變。每個位置都收錄 169 種起手牌。估值接近時，最高頻行動與 EV 排名的差異可能來自求解精度。',
    trend(state),
    '## 固定 '+seat+'，比較碼量',bookDepths(book).map(d=>line(seat,d)).join('\n'),
    '## 固定 '+depth+'bb，換到不同位置',seatList.map(p=>line(p,depth)).join('\n'),
    '[GTO Wizard 原解]('+nodes[openingID(book,depth,seat)].url+')',
    '[互動頁](https://ai-poker-wizard.app/study/'+path.join('/')+')',
    alternate.book!==book&&'[切換到 '+bookTitle(alternate.book)+' · '+seat+' '+alternate.depth+'bb](https://ai-poker-wizard.app/study/'+
      ladderPath(alternate.book,seat,alternate.depth,hand)+'.md)'].filter(Boolean).join('\n\n');
}

export function ladder(el,path){
  const preset=path&&parseLadder(path);
  const state=preset||{...firstLadder};
  const names=items=>Object.fromEntries(items.map(v=>[v,v]));
  function draw({picker,focus,scroll}={}){
    const {book,seat,hand,depth}=state;
    const id=openingID(book,depth,seat);
    const ids=new Set([id]);
    if(hand){
      for(const d of bookDepths(book))ids.add(openingID(book,d,seat));
      for(const p of seatList)ids.add(openingID(book,depth,p));
    }
    withDecisions(el,[...ids],()=>{
      paint(id,picker===id);
      if(focus)el.querySelector(focus)?.focus({preventScroll:true});
      if(scroll&&innerWidth<800)el.querySelector('.duo aside').scrollIntoView({block:'nearest'});
    });
  }
  function paint(id,keepPicker){
    const {book,seat,hand,depth}=state;
    const n=nodes[id];
    const values=parts(n,hand);
    const playable=bookDepths(book);
    const visible=Object.fromEntries(Object.entries(options).filter(([k])=>available(n,k)));
    const series=(d,p,byDepth)=>{
      const row=nodes[openingID(book,d,p)],mix=parts(row,hand);
      const label=bookTitle(book)+' · '+p+' '+d+'bb · '+(mix?Object.entries(options).filter(([k])=>mix[k]>0).map(([k,v])=>v+' '+display(mix[k])).join('、'):'未收錄');
      return `<button class="depth-row" ${byDepth?'data-d="'+d+'"':'data-seat="'+p+'"'} aria-pressed="${seat===p&&depth===d}" title="${label}" aria-label="${label}">
        ${byDepth?'':'<b>'+p+'</b>'}${mix?bar(mix,colors):'—'}${byDepth?'<b>'+d+'</b>':''}</button>`;
    };
    if(!keepPicker)el.innerHTML=`<section class="atlas"><div class="depth-view"></div><div class="node-data"></div></section>`;
    const view=el.querySelector('.depth-view');
    view.innerHTML=`<div class="eyebrow">翻前開池　/　ChipEV 等碼</div>
      <h1>不同碼量的開池策略</h1>
      <div class="filters controls">${selectControl(state,'seat','位置',names(seatList))}
        ${selectControl(state,'hand','觀察對象',{'':'整個範圍',...names(samples)})}</div>
      ${bookSwitch(book)}
      <div class="duo"><div class="depth-map">
        <h3>${bookTitle(book)} · ${seat} · ${hand||'全範圍'}</h3>
        <small>點選碼量（bb），查看各種打法的比例。${bookNote}</small>
        ${keyItems(options,colors)}
        <div class="depth-columns" ${depthLayout(playable.length)}>${playable.map(d=>series(d,seat,true)).join('')}</div>
        <p class="highlight-copy">${trend(state)}</p>
        ${note('不同碼量可以選哪些尺寸？','小開合計所有非全下加注。'+(book==='multi'?'這組解在 2 到 5bb 時只提供全下和棄牌，6bb 開始能小開，小盲從 8bb 開始還可以補盲。':'同一個解庫裡，小開的大小也會隨位置和碼量改變。')+'下方列出目前能選的打法。顯示 0% 代表可以這樣打，但原解沒有採用。')}
      </div><aside>
        <h3>${bookTitle(book)} · <span>${seat} ${depth}bb · ${hand||'全範圍'}</span></h3>
        <small>能用的入池方式　${menus(n)}</small>
        ${values?facts(Object.keys(visible).map(k=>[options[k],values[k],colors[k]])):'沒有這手的明細'}
        <h3>同樣剩 ${depth}bb，換個位置呢？</h3>
        ${seatList.map(p=>series(depth,p,false)).join('')}
        <small>${depth===1?'BB 已用大盲強制全下，無法再棄牌或加注。':'SB 已投入半個盲注，只剩 BB 能再加注。'+(!available(nodes[openingID(book,depth,'SB')],'limp')?'這個碼量的解沒有補盲選項。':seat!=='SB'?'點 SB 比較補盲的比例。':'翻後由 SB 先行。')}</small>
      </aside></div>${share(ladderPath(book,seat,depth,hand))}`;
    if(!keepPicker)renderEvidence(el.querySelector('.node-data'),[id],hand,false,k=>{state.hand=k;draw({picker:id});});
    view.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{
      if(b.dataset.book===state.book)return;
      switchBook(state,b.dataset.book);
      draw({focus:'[data-book][aria-pressed=true]'});
    });
    view.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{
      state[s.dataset.filter]=s.value;
      draw({focus:'[data-filter="'+s.dataset.filter+'"]'});
    });
    view.querySelectorAll('.depth-row').forEach(b=>b.onclick=()=>{
      // Until a book switch resolves, these depths belong to the displayed book.
      switchBook(state,book);
      if(b.dataset.d)state.depth=+b.dataset.d;
      if(b.dataset.seat)state.seat=b.dataset.seat;
      draw({focus:(b.dataset.d?'[data-d]':'[data-seat]')+'[aria-pressed=true]',scroll:true});
    });
  }
  draw();
}
