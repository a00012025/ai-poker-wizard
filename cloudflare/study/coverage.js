import {modeLabel} from './notation.js';
import {bookTitle,chipBook} from './opening-strategy.js';

const labels={
  first:'未開池，含 SB',open:'非盲位開池後的首次回應',blind:'BvB後續',
  three:'開池方面對 3bet',four:'面對 4bet 或更高加注',cold:'第三家面對 3bet',
  multi:'平跟後的多人攻防'
};
const modes=['ChipEV','ICM','PKO'];

export function category(line){
  const actions=line.split('-');
  const active=actions.filter(x=>x&&x!=='F');
  if(!active.length)return 'first';
  if(line.startsWith('F-F-F-F-F-F-'))return 'blind';
  if(active.length===1)return 'open';
  if(active.includes('C'))return 'multi';
  if(actions.length<8)return 'cold';
  return active.length===2?'three':'four';
}

// Only the first squeeze after one non-all-in open and one flat. A return
// to the opener or a later call is a different decision, even at equal depth.
// Seat indexes are stable across prices, legacy IDs and new branch IDs.
export function squeezeOpening(n){
  if(n.board||chipBook(n)!=='multi'||!n.stacks.every(d=>d===n.depth))return;
  const codes=n.line[0].split('-');
  const active=codes.filter(code=>code!=='F');
  if(active.length!==2||!active[0].startsWith('R')||active[1]!=='C')return;
  const price=Number(active[0].slice(1));
  if(price>0&&price<n.depth)return {seats:codes.indexOf(active[0])+'-'+codes.indexOf('C'),price};
}

export function census(nodes){
  const rows=Object.fromEntries(Object.keys(labels).map(k=>[k,{ChipEV:0,ICM:0,PKO:0}]));
  const seen=new Set();
  for(const n of nodes){
    if(n.board||seen.has(n.url))continue;
    seen.add(n.url);
    rows[category(n.line[0])][n.mode]++;
  }
  return {rows,total:seen.size};
}

function depthSummary(book,values){
  return values.length?bookTitle(book)+' 共 '+values.length+' 個深度（'+values[0]+' 到 '+values.at(-1)+'bb）':'';
}

// The builder imports census before bundling the snapshots. Use the rendered
// site's own opening index instead of loading a second copy at build time.
export function coverage({rows,total},bookDepths){
  const books=['multi','single'].map(book=>depthSummary(book,bookDepths(book)));
  return `<details class="policy"><summary>翻前共 ${total.toLocaleString('en-US')} 個決策點　·　查看收錄範圍</summary>
    <p>固定解庫、全桌籌碼、牌局階段和行動線，輪到一個位置決策就算一個 spot。同一個 spot 在不同篇出現只算一次，169 種手牌也只算一次。</p>
    <table class="counts"><thead><tr><th>翻前行動線</th>${modes.map(m=>`<th>${modeLabel(m)}</th>`).join('')}</tr></thead>
    <tbody>${Object.entries(rows).map(([k,row])=>`<tr><th>${labels[k]}</th>${modes.map(m=>`<td>${row[m]}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <p>Chip EV 對稱碼量開池按尺寸分開，${books.filter(Boolean).join('，')}。首次回應包含面對主要非全下尺寸與直接推。後續加注、多人攻防和獎金賽選取部分分支。0 代表尚沒有這類決策的資料。</p>
    <a href="#ranges">看翻前攻防 →</a>　<a href="#payout">比較獎金壓力 →</a>
  </details>`;
}
