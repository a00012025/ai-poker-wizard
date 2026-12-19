import {actionColors} from './action-colors.js';
import base from './nodes.json' with {type:'json'};
export const seats=base['c30-UTG'].positions;
export function selectControl(state,key,title,entries){
  return `<label>${title}<select aria-label="${title}" data-filter="${key}">
    ${Object.entries(entries).map(([id,name])=>`<option value="${id}" ${id===String(state[key])?'selected':''}>${name}</option>`).join('')}</select></label>`;
}

export function positionControls(state){
  const options=list=>Object.fromEntries(list.map(p=>[p,p]));
  return selectControl(state,'opener','開池位置',options(seats.slice(0,-1)))+
    selectControl(state,'defender','回應位置',options(seats.slice(1)));
}

export function updateFilter(s,key,value){
  s[key]=key==='depth'?+value:value;
  if(seats.indexOf(s.opener)<seats.indexOf(s.defender))return;
  if(key==='opener')s.defender='BB';
  else s.opener='UTG';
}

const ramps={
  fold:['#f6f7f9','#e0e4ea','#cbd1db','#b7c0ce','#5d708a','#516178','#394e6e'],
  call:['#f0f7f6','#cee5e1','#abd2cc','#8bc1b9',actionColors.call,'#066254','#064938'],
  raise:['#faf2f3','#efd4d8','#e3b5bd','#d899a4','#bc4d61',actionColors.raise,'#8a1e32'],
  jam:['#f6f3fa','#e3d8ef','#cfbce4','#bca3da','#8b5ebf',actionColors.jam,'#5a2f8e'],
  eq:['#eff4fc','#d6e6ff','#adcafa','#83adf0','#3966ba','#234c9e','#113476']
};
function extent(values){
  const max=Math.max(...values.filter(Number.isFinite),0);
  const step=max<10?1:max<20?2:5;
  return Math.max(step,Math.ceil(max/step)*step);
}
const compact=n=>n>0&&n<.05?'&lt;0.1':n>99.95&&n<100?'&gt;99.9':+n.toFixed(1);
export function matrix(s,value,metric,tone='eq'){
  const ramp=ramps[tone];
  const rows=seats.slice(0,-1).map((a,i)=>seats.slice(1).map((b,j)=>i>j?undefined:value(a,b)));
  const cap=extent(rows.flat());
  const header=(p,active,scope)=>`<th scope="${scope}" class="${p===active?'pair-axis':''}">${p}</th>`;
  return `<div class="pair-map">
    <div class="pair-title"><b>${metric}</b><label><input type="checkbox" data-labels ${s.labels?'checked':''}> 顯示全部數字</label></div>
    <div class="pair-scale"><span>0%</span><i style="background:linear-gradient(to right,${ramp.join(',')})"></i><span>${cap}%</span></div>
    <table class="pair-grid"><thead><tr><th>開池↓</th>${seats.slice(1).map(p=>header(p,s.defender,'col')).join('')}</tr></thead>
    <tbody>${seats.slice(0,-1).map((a,i)=>`<tr>${header(a,s.opener,'row')}${seats.slice(1).map((b,j)=>{
      if(i>j)return '<td></td>';
      const n=rows[i][j];
      const active=s.opener===a&&s.defender===b;
      const visible=s.opener===a||s.defender===b||n==null;
      const scale=n==null?-1:Math.round(n*(ramp.length-1)/cap);
      const style=`background:${ramp[scale]||'var(--paper)'};color:${scale<4?'var(--fg)':'white'}`;
      const unavailable=n===null&&tone!=='eq'&&s.level;
      const label=a+' vs '+b+' · '+(unavailable?'未提供':n==null?'未收錄':metric+' '+compact(n)+'%');
      return `<td><button style="${style}" data-pair="${a}:${b}" aria-pressed="${active}" aria-label="${label}" title="${label}"><span class="${visible?'':'pair-muted'}">${unavailable?'無':n==null?'—':compact(n)}</span></button></td>`;
    }).join('')}</tr>`).join('')}</tbody></table>
    <small>左側是開池者，上方是回應者。點一格，沿著同一列或同一欄比較。${rows.some((row,i)=>row.slice(i).some(n=>n==null))?'「—」表示未收錄。':''}${s.level&&rows.flat().includes(null)?'「無」表示這個解沒有該行動。':''}</small></div>`;
}

export function sweep(rows,selected,compare,title,tone){
  const cap=extent(rows.map(r=>r.value));
  const ink=actionColors[tone]||'var(--mint)';
  return `<div class="sweep" style="--ink:${ink}">
    <div class="sweep-title"><i></i>${title}</div>
    <div class="sweep-series${rows.length>7?' sweep-depth':''}" style="--count:${Math.min(rows.length,7)}">
      ${rows.map(({key,label,value,unavailable})=>{
        const pressed=key===selected;
        const selectedPair=key===compare;
        const amount=unavailable?'未提供':compact(value)+'%';
        return `<button data-sweep="${key}" aria-label="${label} · ${amount}" aria-pressed="${pressed}" class="${selectedPair?'sweep-compare':''}">
          <b>${amount}</b><i><i style="height:${100*value/cap}%"></i></i><strong>${label}</strong>
        </button>`;
      }).join('')}
    </div></div>`;
}

export function keyItems(choices,colors){
  return `<div class="ladder-key">${Object.entries(choices).map(([k,name])=>
    `<span><i style="background:${colors[k]}"></i>${name}</span>`).join('')}</div>`;
}

export function bar(values,colors){
  return `<span aria-hidden="true" class="mix">${Object.keys(colors).map(k=>
    `<i style="flex:${values[k]||0};background:${colors[k]}"></i>`).join('')}</span>`;
}

export function facts(rows){
  return `<div class="facts">${rows.map(([name,freq,color])=>
    `<div><span>${name}</span><i><i style="width:${100*freq}%;background:${color}"></i></i><b>${compact(100*freq)}%</b></div>`).join('')}</div>`;
}

export function note(title,copy){
  return `<details class="compare-note"><summary>${title}</summary>${copy}</details>`;
}
