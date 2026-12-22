import {inlineCards} from './notation.js';

const item=(attribute,label,selected)=>'<button type="button" '+attribute+' aria-pressed="'+selected+'">'+label+'</button>';
const depths=(games,chosen)=>games.length<2?'':`<div class="growth-picks" role="group" aria-label="起始碼量">${games.map((g,i)=>
  item('data-depth="'+i+'"',g.depth+'bb',i===chosen)).join('')}</div>`;
const bets=({options},selected)=>options.map(({stack,bet},i)=>item('data-bet="'+i+'"'+(stack?'':' data-all-in'),
  bet===0?'都過牌':stack===0?'全下':bet+'bb',i===selected)).join('');

function nextStreet(o){
  if(!o.stack)return '<b>已經打光</b><span>兩人都不再下注，直接發完轉牌和河牌。</span>';
  return '<span>轉牌直接推 <b>'+o.shove+'%</b> 底池</span><span>分兩街各打 <b>'+o.even+'%</b> 底池</span>';
}

const seats=g=>g.actor+' 和 '+g.other+' · '+inlineCards(g.board)+' · '+g.depth+'bb';
const start=g=>'底池 '+g.pot+'bb，兩人各剩 '+g.stack+'bb';
const compare=(g,o)=>o.bet?g.actor+' 打 '+o.bet+'bb，'+g.other+' 跟注':'兩家都過牌';
const outcome=o=>['後手 '+o.stack+'bb','底池 '+o.pot+'bb','後手 '+o.stack+'bb'];
const size=(g,o)=>100*o.stack/(g.pot+2*g.stack)+'%';

export function growthFigure(games){
  const g=games[0],o=g.options[g.initial];
  return `<figure data-pot-growth>
    <figcaption>翻牌打多少，轉牌還剩多少？</figcaption>
    ${depths(games,0)}
    <div class="growth-spot">${seats(g)}</div>
    <p class="growth-start">${start(g)}</p>
    <div class="growth-picks" role="group" aria-label="翻牌下注尺寸" data-sizes>${bets(g,g.initial)}</div>
    <output aria-live="polite" aria-atomic="true">
      <span data-line>${compare(g,o)}</span>
      <span class="growth-piles" style="--behind:${size(g,o)}" aria-hidden="true"><i></i><i></i></span>
      <span class="growth-labels">${outcome(o).map(s=>'<span>'+s+'</span>').join('')}</span>
      <span class="growth-next">${nextStreet(o)}</span>
    </output>
    <small>按這手牌可用的尺寸試算。分兩街假設每次都被跟，按當街底池的相同比例下注，剛好在河牌打光。</small>
  </figure>`;
}

export function enableGrowth(root,all){
  root.querySelectorAll('[data-pot-growth]').forEach((el,j)=>{
    const games=all[j],find=s=>el.querySelector(s);
    let g=games[0];
    el.onclick=event=>{
      const btn=event.target.closest('button');
      if(!btn)return;
      let pick=Number(btn.dataset.bet);
      if(btn.hasAttribute('data-depth')){
        g=games[Number(btn.dataset.depth)];
        pick=g.initial;
        find('.growth-spot').innerHTML=seats(g);
        find('.growth-start').textContent=start(g);
        find('[data-sizes]').innerHTML=bets(g,pick);
      }
      for(const b of btn.parentElement.children)b.setAttribute('aria-pressed',String(b===btn));
      const o=g.options[pick],labels=outcome(o);
      find('[data-line]').textContent=compare(g,o);
      find('.growth-piles').style.setProperty('--behind',size(g,o));
      Array.from(find('.growth-labels').children).forEach((a,i)=>a.textContent=labels[i]);
      find('.growth-next').innerHTML=nextStreet(o);
    };
  });
}
