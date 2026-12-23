import {boardText,inlineCards,suits} from './notation.js';
import {ranks} from './hand-classes.js';
import {replyPercent} from './reply-equity.js';
import {turnImpact} from './turn-card-impact.js';
import {flopCaption,handChoices} from './hand-compare.js';

const pct=n=>replyPercent(n).toFixed(2)+'%';
const cards=c=>inlineCards(boardText(c));
const note='固定大盲翻牌加到這個尺寸的範圍。每換一張轉牌，先扣掉不可能的底牌，再對每手牌發完 44 張河牌。假設雙方都過牌到底，平分各拿一半。';
const title=({actor,bet,raise})=>actor+' 打 '+bet+'bb，跟了大盲的 '+raise+'bb 加注';
const columns=Object.keys(suits);

function panel(row,turn){
  const after=row.turns[turn];
  return `<span class="ti-hand">
    <span>${cards(row.hero)}<span>${pct(row.equity)} → <strong>${pct(after)}</strong></span></span>
    <i aria-hidden="true"><i style="width:${100*after}%"></i><b style="left:${100*row.equity}%"></b></i>
  </span>`;
}

function matrix(row,turns){
  return `<table><caption>${cards(row.hero)} · 翻牌 ${pct(row.equity)}</caption>
    <thead><tr><th scope="col">轉牌</th>${columns.map(c=>'<th scope="col">'+cards(c)+'</th>').join('')}</tr></thead>
    <tbody>${[...ranks].map(r=>`<tr><th scope="row">${r}</th>${columns.map(c=>{
      const x=row.turns[r+c];
      if(x===undefined)return '<td>—</td>';
      const pick=turns.indexOf(r+c);
      const mark=pick===-1?'':' data-turn-pick="'+(pick+1)+'"';
      return `<td${mark} style="--ti:${(.04+.67*x).toFixed(3)}">${(x*100).toFixed(2)}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`;
}

export function impactFigure(spec,index){
  const data=turnImpact(spec);
  const items=data.turns.map(turn=>({
    label:cards(turn),description:'轉牌 '+boardText(turn)+' 的攤牌權益',
    panel:data.pair.map(row=>panel(row,turn)).join(''),
  }));
  return `<figure class="hand-compare turn-impact">
    ${flopCaption(data,title(data))}
    <div role="group" aria-label="換一張轉牌">${handChoices('impact-'+index,items)}</div>
    <p>白線是翻牌權益。換一張轉牌，看兩手牌的權益各到哪裡。</p>
    <p>${note}</p>
    <details><summary>展開兩手牌各自的轉牌權益</summary>
      <p>單位是百分比。橘框標出選到的轉牌，底色越亮，分到的底池越多。橫線表示這張牌已在桌面、手上或無法發出。</p>
      <div class="ti-grids">${data.pair.map(row=>matrix(row,data.turns)).join('')}</div>
    </details>
  </figure>`;
}

export function impactText(spec){
  const data=turnImpact(spec);
  const {board,depth,pot,pair,turns}=data;
  return ['### '+boardText(board)+' · '+depth+'bb · 底池 '+pot+'bb',
    '大盲過牌，'+title(data)+'。'+note,
    ['牌面 | '+pair.map(r=>boardText(r.hero)).join(' | '),'--- | --- | ---',
    '翻牌 | '+pair.map(r=>pct(r.equity)).join(' | '),
    ...turns.map(t=>boardText(t)+' | '+pair.map(r=>pct(r.turns[t])).join(' | '))].join('\n'),
    ...pair.map(row=>['**'+boardText(row.hero)+' 的轉牌權益**（橫線表示無法發出）',
      ['轉牌 | '+columns.map(c=>suits[c]).join(' | '),'--- | --- | --- | --- | ---',
       ...[...ranks].map(r=>[r,...columns.map(c=>{
         const v=row.turns[r+c];
         return v===undefined?'—':pct(v);
       })].join(' | '))].join('\n')].join('\n\n'))].join('\n\n');
}
