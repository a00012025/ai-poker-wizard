import base from './nodes.json' with {type:'json'};
export const seats=base['c30-UTG'].positions;
export function selectControl(state,key,title,entries){
  return `<label>${title}<select aria-label="${title}" data-filter="${key}">
    ${Object.entries(entries).map(([id,name])=>`<option value="${id}" ${id===String(state[key])?'selected':''}>${name}</option>`).join('')}</select></label>`;
}
export function matrix(s,value){
  return `<table class="pair-grid"><thead><tr><th>開池↓</th>${seats.slice(1).map(p=>`<th scope="col">${p}</th>`).join('')}</tr></thead>
    <tbody>${seats.slice(0,-1).map((a,i)=>`<tr><th scope="row">${a}</th>${seats.slice(1).map((b,j)=>{
      if(i>j) return '<td></td>';
      const n=value(a,b);
      const selected=s.opener===a&&s.defender===b;
      const color=n==null?'#131c29':`hsl(${210-n*.55} 48% ${16+n*.27}%)`;
      return `<td><button style="background:${color}" data-pair="${a}:${b}" aria-pressed="${selected}" aria-label="${a} vs ${b} · ${n==null?'未收錄':n.toFixed(1)+'%'}">${n==null?'—':n.toFixed(1)}</button></td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`;
}

export function prompt(el,title,question,options,start){
  el.innerHTML=`<section class="narrow atlas"><div class="eyebrow">8 MAX　/　CHIP EV</div>
    <h1>${title}</h1><div class="challenge"><h2>${question}</h2><div class="choices">
    ${options.map((o,i)=>`<button><span>${'ABC'[i]}</span>${o}</button>`).join('')}</div></div></section>`;
  el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>start(i));
}
