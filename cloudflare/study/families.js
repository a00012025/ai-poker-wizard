import {boardPicker} from './board.js';
import {familyExplorerPath} from './family-explorer.js';
import reports from './flops-data.json' with {type:'json'};
import {families} from './flops.js';
import {boardText as face} from './notation.js';

// Board, opening hand and title shared with the article and its index tile.
export const familyOpenings={
  trips:['KhKdKc','5d5c','KKK 上拿 55，已經有葫蘆，還需要保護嗎？'],
  pairHigh:['QhQd6h','7d7c','QQ6 只剩兩張 Q，拿 77 還有價值嗎？'],
  pairLow:['Jh8h8d','9d9c','J88、K55 和 992 都是低疊牌面，能一起記嗎？'],
  mono:['Ks7s2s','AsKd','同花面的 K72、764 和 AJT，差別在哪裡？'],
  run:['7d6c5c','8h8d','765、543 和 A32 都是三連，能成順的底牌差幾種？'],
  gap1:['Th8d7c','9d9c','T87 上拿 99，擋到對手多少順子？'],
  gap2:['Jh9d7c','AcKd','J97 和 632 都缺兩個點數，AK 有幾張牌能反超？'],
  broad:['KhTd5h','KdJc','有兩張高牌，頂對該找誰拿價值？'],
  aceDry:['Ad6s2h','KdKc','從 A62 換到 A84，KK 和 65s 下注各想得到什麼？'],
  aceWet:['Ah6d4h','AsKh','A64 多了同花聽牌，延續下注會少很多嗎？'],
  king:['Ks7d2h','Kc9d','K72、Q73 和 A73，哪一手頂對更需要保護？'],
  jack:['Jd5h3h','8d8c','J53 拿 88，最怕轉牌掉什麼？'],
  small:['9h7h3d','AcQd','973 上拿 AQ，打掉一對 3 和打掉 KJ 差在哪？']
};

export function compareLesson(l){
  if(l.flopStudy)return familyExplorerPath(l.flopStudy);
  return familyExplorerPath({family:l.family,hand:l.focus,combo:l.sections[0].followCombo});
}

export function preview(board){
  return (board.match(/../g)||[]).map(([r,s],i)=>`<span class="ink-${s}" style="--tilt:${i-1}">${r}${face(s)}</span>`).join('');
}

export function familyIndex(el,initialBoard){
  const groups=reports['30-BTN-ip'].groups;
  const colors=['var(--mint)','var(--call-light)','var(--coral)','var(--jam-light)'];
  const tiles=Object.keys(families).map((family,i)=>{
    const [board,,title]=familyOpenings[family],id='family-'+family;
    const g=groups[family], color=colors[i<3?0:i<7?1:i<10?2:3];
    return `<a href="#${id}" style="--tint:${color}"><div class="line"><small>F${String(i+1).padStart(2,'0')} / ${families[family]}</small><small>${g.n} 類 ↗</small></div>
      <div class="mini">${preview(board)}</div><strong>${title}</strong></a>`;
  });
  el.innerHTML=`<section class="atlas">
    <h1>翻牌類型</h1>
    <p>從 30bb BTN 對 BB 出發。先看同一類翻牌中，哪些底牌能成為強牌，再換位置、深度或花色，找出需要調整的地方。</p>
    <div id="board-picker"></div><h2>13 種翻牌結構</h2>
    <details><summary>這 13 組怎麼分？</summary>
      <p>每個翻牌面只歸一組，符合前面的條件就停止分類。先看三條、疊牌面（T 以上算高）、同花面。接著看三張牌能不能用兩張底牌組成順子，A 也能當 1，按最短跨度分成三連、缺一或缺兩個點數。</p>
      <p>其餘翻牌中，至少兩張 T 以上歸為多高張。只有一張高牌的話，A high 分為彩虹和聽花面，K high 和 Q 高一組，J high 和 T 高一組。剩下的就是低張散面。每張卡片展示該篇開頭的翻牌。報表中的代表牌面則選用最接近組內平均下注頻率的一張。</p>
    </details>
    <div class="tiles">${tiles.join('')}<a class="more" href="#flops">固定牌面，換位置和碼量比較　→</a></div></section>`;
  boardPicker(el.querySelector("#board-picker"),families,groups,initialBoard);
}
