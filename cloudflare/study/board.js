import partition from './partition.json' with {type:'json'};
import {families,flopText} from './flops.js';
import {share} from './share.js';
import {suits,inlineCards} from './notation.js';

import {ranks} from './hand-classes.js';
export const deck=Object.keys(suits).flatMap(s=>Array.from(ranks,r=>r+s));

export function classify(cards){
  if(cards.length!==3||new Set(cards).size!==3||cards.some(c=>!deck.includes(c)))return;
  const key=cards.map(c=>c[0]).sort((a,b)=>ranks.indexOf(b)-ranks.indexOf(a)).join('');
  return partition[key+new Set(cards.map(c=>c[1])).size];
}

const face=([r,s])=>`<span class="ink-${s}">${r}${suits[s]}</span>`;

function parseBoard(value){
  if(typeof value!=='string'||value.length!==6)return null;
  const cards=value.match(/../g);
  return cards&&classify(cards)?cards:null;
}

function rationale(cards,family){
  const points=cards.map(c=>c[0]);
  const pair=points.find((r,i)=>points.indexOf(r)!==i);
  const colors=new Set(cards.map(c=>c[1])).size;
  const texture=['','三同花','兩同花','彩虹'][colors];
  if(family==='trips')return '三張都是 '+pair+'，牌堆裡只剩一張 '+pair+' 能組成四條。';
  if(pair)return '疊到的是 '+pair+'，按點數歸為'+families[family]+'（'+(family==='pairHigh'?'T 以上':'9 以下')+'）。另外一張是 '+points.find(r=>r!==pair)+'，三張牌是'+texture+'面。';
  if(family==='mono')return '三張都是 '+suits[cards[0][1]]+'，優先歸為三同花。即使兩張底牌能補成順子，也只計入這一組。';
  const sequence=['run','gap1','gap2'].indexOf(family);
  if(sequence!==-1)return texture+'面。A 可以當 1 或 14，把這三張牌排進順子，從最小到最大至少跨 '+(3+sequence)+' 個點數（含頭尾）。有些底牌在翻牌就能成順。';
  const high=points.filter(r=>'AKQJT'.includes(r));
  return texture+'面，三張牌的點數都不同，沒有任何兩張底牌能直接補成順子。'+(high.length?'T 以上的牌有 '+high.join('、')+'。':'三張都小於 T。');
}

export function boardText(parts){
  if(parts.length!==2||parts[0]!=='board')return null;
  const cards=parseBoard(parts[1]);
  if(!cards)return null;
  const family=classify(cards);
  const base='https://ai-poker-wizard.app/study/';
  const path=['flop','30','BTN','ip','families',family,'bet'];
  return [
    '# 翻牌分類 · '+cards.map(([r,s])=>r+suits[s]).join(' ')+' · '+families[family],
    rationale(cards,family),
    '這三張牌用來判斷翻牌類型。下表列出整組的加權平均與代表牌面，不能把平均值直接套用到選定的翻牌。',
    '[重開選定翻牌]('+base+parts.join('/')+') · [這組牌面怎麼打]('+base+'lesson/family-'+family+'.md) · [加權報表]('+base+path.join('/')+'.md)',
    flopText(path)
  ].join('\n\n');
}

export function boardPicker(el,families,groups,initialBoard){
  const board=parseBoard(initialBoard)||['7d','6c','5c'];
  let slot=0;
  function render(){
    const family=classify(board);
    const group=groups[family];
    el.innerHTML=`<section class="picker">
      <div>
        <div class="eyebrow">選一張公牌，再從下方換牌</div>
        <div class="deal">${board.map((c,i)=>`<button data-slot="${i}" aria-pressed="${slot===i}">${face(c)}</button>`).join('')}</div>
        <small>點上方要換的牌，再從牌堆挑一張。</small>
        <div class="deck">${deck.map(c=>`<button data-card="${c}" ${board.includes(c)?'disabled':''}>${face(c)}</button>`).join('')}</div>
      </div>
      <div aria-live="polite"><h2>${families[family]}</h2>
        <p>${inlineCards(rationale(board,family))}</p>
        <p>這組共有 ${group.n} 類、${group.count.toLocaleString()} 種翻牌。30bb，BTN 開到 2.1bb，只有 BB 跟。翻牌 BB 過牌後，BTN 在這組平均下注 <b>${group.bet}%</b>，組內最低 ${group.min.bet}%，最高 ${group.max.bet}%。</p>
        <small>這是整組的統計。換一張牌但仍屬於同一組時，數字會維持不變。</small>
        <p><a class="secondary" href="#family-${family}">拆解這一組 →</a></p>
        ${share('board/'+board.join(''))}
      </div>
    </section>`;
  }
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.slot!==undefined)slot=+b.dataset.slot;
    else if(b.dataset.card){board[slot]=b.dataset.card;slot=(slot+1)%3;}
    else return;
    render();
    el.querySelector('[data-slot="'+slot+'"]').focus({preventScroll:true});
  };
  render();
}
