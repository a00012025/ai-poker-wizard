import {suits,boardText,inlineCards,faceCards} from './notation.js';

const deck=Object.keys(suits).flatMap(s=>[...'AKQJT98765432'].map(r=>r+s));
export const categories=['高牌','一對','兩對','三條','順子','同花','葫蘆','四條','同花順'];
const tones=['rv-lost','rv-tied','rv-won'];
const shown=c=>inlineCards(boardText(c));
const outcome=(seats,value)=>value===0?'平分底池':seats[value>0?0:1]+' 贏';

export function riverStats(rows){
  let won=0,tied=0;
  for(const [,result] of rows){
    if(result>0)won++;
    if(result===0)tied++;
  }
  return [won,tied,rows.length-won-tied,((won+tied/2)*100/rows.length).toFixed(2)+'%'];
}

export function describeRiver(seats,[card,result,c1,h1,c2,h2]){
  return boardText(card)+' · '+outcome(seats,result)+'。'+
    seats[0]+' 用 '+boardText(h1)+' 組成'+categories[c1]+'，'+
    seats[1]+' 用 '+boardText(h2)+' 組成'+categories[c2]+'。';
}

function showRiver({board,seats},[card,result,c1,h1,c2,h2]){
  const five=(i,k,h)=>`<span><span>${seats[i]} · ${categories[k]}</span><strong>${shown(h)}</strong></span>`;
  return `<span class="rv-board">${faceCards(board)}${faceCards(card)}</span>
    <b class="${tones[result+1]}">${outcome(seats,result)}</b>
    <span class="rv-five">${five(0,c1,h1)}${five(1,c2,h2)}</span>`;
}

function counts(label,rows){
  const [won,tied,lost,equity]=riverStats(rows);
  return `<strong>${label} 權益 ${equity}</strong>
    <span class="rv-won">贏 ${won}</span><span class="rv-tied">平 ${tied}</span><span class="rv-lost">輸 ${lost}</span>`;
}

function options({hands,seats}){
  return hands.map((group,i)=>`<div class="rv-holes" role="group" aria-label="${seats[i]} 的底牌">
    <b>${seats[i]}</b>${group.map((h,j)=>`<button type="button" data-hole="${h}" aria-pressed="${j===0}">${shown(h)}</button>`).join('')}
  </div>`).join('');
}

function riverCards(seats,rows,chosen){
  const choices=new Map(rows.map(([c,r])=>[c,r]));
  return Object.keys(suits).map((s,i)=>`<span class="rv-suit" aria-hidden="true">${shown(s)}</span>`+
    deck.slice(i*13,i*13+13).map(c=>{
      if(!choices.has(c))return '<span class="rv-used" aria-hidden="true">×</span>';
      const result=choices.get(c);
      return `<button type="button" data-river-card="${c}" class="${tones[result+1]}" tabindex="${c===chosen?0:-1}"
        aria-label="${boardText(c)}，${outcome(seats,result)}" aria-pressed="${c===chosen}">${c[0]}</button>`;
    }).join('')).join('');
}

function matchup({seats,board,games},[a,b],chosen){
  const rows=games[a][b];
  const row=rows.find(r=>r[0]===chosen)??rows[0];
  return {card:row[0],summary:counts(seats[0],rows),grid:riverCards(seats,rows,row[0]),
    result:showRiver({seats,board},row)};
}

export function riverLesson(data){
  const {summary,grid,result}=matchup(data,[0,0],data.initial);
  return `<figure class="rv-lab" aria-label="逐張比較河牌">
    <figcaption>換一張河牌，看看誰會贏</figcaption>
    <div class="rv-pairs">${options(data)}</div>
    <output aria-live="polite" aria-atomic="true">${result}</output>
    <div class="rv-count">${summary}</div>
    <div class="rv-deck" role="group" aria-label="按花色排列的河牌，可用方向鍵切換">${grid}</div>
    <small>點選底牌或河牌。× 是已知的牌。固定雙方底牌後，剩下 44 張等機會發出，平分時權益各算一半。</small>
  </figure>`;
}

function enableRiver(el,data){
  const hands=[0,0];
  let card=data.initial;
  const deckEl=el.querySelector('.rv-deck');
  const output=el.querySelector('output');
  const choose=button=>{
    const last=deckEl.querySelector('[aria-pressed="true"]');
    last.tabIndex=-1;
    last.setAttribute('aria-pressed','false');
    button.tabIndex=0;
    button.setAttribute('aria-pressed','true');
    card=button.dataset.riverCard;
    const rows=data.games[hands[0]][hands[1]];
    output.innerHTML=showRiver(data,rows.find(r=>r[0]===card));
  };
  el.querySelectorAll('.rv-holes').forEach((group,i)=>{
    group.addEventListener('click',e=>{
      const b=e.target.closest('[data-hole]');
      if(!b||b.getAttribute('aria-pressed')==='true')return;
      hands[i]=data.hands[i].indexOf(b.dataset.hole);
      group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed','false');
      b.setAttribute('aria-pressed','true');
      const now=matchup(data,hands,card);
      card=now.card;
      output.innerHTML=now.result;
      el.querySelector('.rv-count').innerHTML=now.summary;
      deckEl.innerHTML=now.grid;
    });
  });
  deckEl.addEventListener('click',e=>{
    const b=e.target.closest('[data-river-card]');
    if(b)choose(b);
  });
  deckEl.addEventListener('keydown',e=>{
    const step={ArrowDown:13,ArrowUp:-13,ArrowRight:1,ArrowLeft:-1}[e.key];
    if(!step||!e.target.dataset.riverCard)return;
    e.preventDefault();
    let index=deck.indexOf(card);
    for(let i=0;i<52;i++){
      index=(index+step+52)%52;
      const next=deckEl.querySelector('[data-river-card="'+deck[index]+'"]');
      if(next){
        choose(next);
        next.focus({preventScroll:true});
        return;
      }
    }
  });
}

export function enableRivers(view,models){
  view.querySelectorAll('.rv-lab').forEach((el,i)=>enableRiver(el,models[i]));
}
