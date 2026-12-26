import {boardText,faceCards,inlineCards} from './notation.js';
import {categories} from './river-display.js';

export const scopeNote='底牌、公共牌和跟注組合都是假設。這裡只示範翻前全下後怎麼分池，不推算多人翻後策略或賞金。';
export const layerName=(i,n)=>i===0?'主池':n===2?'邊池':'邊池 '+i;
const shown=cards=>inlineCards(boardText(cards));

export function amountText(value){
  const n=+value.toFixed(5);
  return (Math.abs(n-value)>1e-9?'約 ':'')+n+'bb';
}

export function winText({winners,share,hand}){
  if(!hand)return winners[0]+' 直接拿下';
  if(winners.length===1)return winners[0]+' 贏 · '+categories[hand.category];
  return winners.join('、')+' 平分，各拿 '+amountText(share);
}

export function winnerRow(layer){
  const best=layer.winners.length===1&&layer.hand?shown(layer.hand.best):'';
  return `<span class="pot-winner"><strong data-pot-win>${winText(layer)}</strong>${best}</span>`;
}

export function boardChoices({boards},walk){
  const river=boards.every(x=>x.board.slice(0,8)===boards[0].board.slice(0,8));
  return `<span class="pot-boards" role="group" aria-label="切換假設的公共牌">
    ${boards.map(({board},i)=>`<button type="button" data-pot-board="${board}"
      aria-pressed="${i===0}" aria-label="第 ${i+1} 副公共牌 ${boardText(board)}"${walk?' disabled':''}>
      ${river?'河牌 '+shown(board.slice(-2)):'第 '+(i+1)+' 副'}
    </button>`).join('')}
  </span>`;
}

export function dealRow(board){
  return board?`<span class="pot-board">${faceCards(board)}</span>`:
    '<span class="pot-how">其他人都棄牌，不發公共牌。</span>';
}

export function stackRows(players){
  const bust=players.filter(p=>!p.final).map(p=>p.seat);
  return `<span class="pot-stacks" role="table" aria-label="各家籌碼結算">
    <span role="row"><span role="columnheader">位置與底牌</span>
      <span role="columnheader">分得</span><span role="columnheader">最後</span></span>
    ${players.map(p=>`<span role="row"${p.folded?' class="pot-fold"':''}>
      <span role="rowheader"><b>${p.seat}</b> ${shown(p.hole)}<small>${p.folded?'棄牌 · ':''}原有 ${p.stack}bb</small></span>
      <span role="cell"${p.won?' class="pot-win"':''}>${amountText(p.won)}</span>
      <strong role="cell">${amountText(p.final)}</strong>
    </span>`).join('')}
  </span>
  <strong class="pot-bust">${bust.length?bust.join('、')+' 出局':'沒有人出局'}</strong>`;
}
