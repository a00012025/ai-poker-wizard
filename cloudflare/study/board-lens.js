import {boardText,inlineCards} from './notation.js';

export const boards=['Ad6s2h','7d6c5c'];
export const pct=x=>(100*x).toFixed(1)+'%';
export const interval=(i,exact=false)=>i*10+'–'+(i===9?100:i*10+(exact?10:9))+'%';
export const labels=boards.map(boardText);
const barHeight=(view,share)=>share*100/view.ceiling+'%';
export const activeBin=eq=>Math.max(0,Math.min(9,Math.floor(eq/10)));
const bucket=(e,i)=>e.bins?.[i]??activeBin(e.values[i]);

function cards(key){
  return key.match(/../g).map(c=>`<b>${inlineCards(boardText(c))}</b>`).join('');
}
function buttons(items,active){
  return items.map(([key,label])=>`<button type="button" aria-pressed="${key===active}" data-select="${key}">${label}</button>`).join('');
}
const handButtons=(v,example)=>buttons(v.examples.map(({key})=>[key,cards(key)]),example.key);
function row(v,i){
  return `<div class="bl-caption"><span>${v.labels?inlineCards(v.labels[i]):cards(boards[i])}</span>範圍平均 ${v.averages[i]}</div>`;
}
function bars(v,e,i){
  return `<div class="bl-bars">${v.bins[i].map((x,b)=>
    `<i style="height:${barHeight(v,x)}" class="${bucket(e,i)===b?'hit':''}"></i>`
  ).join('')}</div>`;
}
const curve=([a,b])=>`M${a} 0 V18 C${a} 64 ${b} 36 ${b} 82 V100`;
const alt=v=>v.seat+' 的平均權益，'+(v.labels??labels).map((l,i)=>l+' 為 '+v.averages[i]).join('，');
const point=value=>`<span class="bl-point" style="left:${value}%"><b class="${value>50?'left':''}">${value}%</b></span>`;
const reading=(v,e)=>`<strong>${v.seat}　${inlineCards(boardText(e.key))}　${e.values.join('% → ')}%</strong>${inlineCards(e.note)}`;
function table(v){
  return `<table><thead><tr><th>手牌權益</th>${(v.labels??labels).map(l=>`<th>${inlineCards(l)}</th>`).join('')}</tr></thead>
    <tbody>${v.bins[0].map((_,i)=>`<tr><th>${interval(i,!!v.labels)}</th>${v.bins.map(row=>`<td>${pct(row[i])}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

export function boardLens(v,{title,stage,method,seats}){
  const e=v.examples[0];
  return `<figure class="board-lens">
    <figcaption>${title}</figcaption>
    <div class="bl-sub">${stage}越往右，權益越高。長條越長，這類牌越多。</div>
    <div class="bl-controls" hidden>
      <div role="group" aria-label="選擇範圍">${buttons(Object.entries(seats),v.seat)}</div>
      <div role="group" aria-label="追蹤手牌">${handButtons(v,e)}</div>
    </div>
    <div class="bl-plot" role="img" aria-label="${alt(v)}">
      ${row(v,0)}
      ${bars(v,e,0)}
      <div class="bl-link">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${curve(e.values)}" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/></svg>
        ${e.values.map(point).join('')}
      </div>
      ${bars(v,e,1)}
      <div class="bl-axis"><span>0%</span><span>20%</span><span>40%</span><span>60%</span><span>80%</span><span>100%</span></div>
      ${row(v,1)}
    </div>
    <output aria-live="polite">${reading(v,e)}</output>
    <div class="bl-pattern">${v.pattern}</div>
    <details><summary>各權益區間佔範圍多少？</summary><div class="bl-table">${table(v)}</div>${method}</details>
  </figure>`;
}

export function enableBoardLesson(el,views){
  const root=el.querySelector('.board-lens');
  if(!root)return;
  let v=Object.values(views)[0],current=v.examples[0];
  const controls=root.querySelector('.bl-controls');
  controls.hidden=false;
  const [seatGroup,handGroup]=controls.children;
  function choose(button){
    if(button.getAttribute('aria-pressed')==='true')return;
    const group=button.parentElement;
    group.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    const key=button.dataset.select;
    if(group===seatGroup){
      v=views[key];
      current=v.examples.find(e=>e.key===current.key)||v.examples[0];
      handGroup.innerHTML=handButtons(v,current);
      root.querySelector('.bl-plot').setAttribute('aria-label',alt(v));
      root.querySelectorAll('.bl-caption').forEach((caption,i)=>{caption.outerHTML=row(v,i);});
      root.querySelector('.bl-pattern').textContent=v.pattern;
      root.querySelector('.bl-table').innerHTML=table(v);
    }else current=v.examples.find(e=>e.key===key);
    root.querySelectorAll('.bl-bars').forEach((bars,i)=>{
      const hit=bucket(current,i);
      [...bars.children].forEach((bar,b)=>{
        bar.style.height=barHeight(v,v.bins[i][b]);
        bar.classList.toggle('hit',hit===b);
      });
    });
    root.querySelector('.bl-link path').setAttribute('d',curve(current.values));
    root.querySelectorAll('.bl-point').forEach((marker,i)=>{
      marker.style.left=current.values[i]+'%';
      marker.firstElementChild.textContent=current.values[i]+'%';
      marker.firstElementChild.classList.toggle('left',current.values[i]>50);
    });
    root.querySelector('output').innerHTML=reading(v,current);
  }
  controls.onclick=event=>{
    const button=event.target.closest('button');
    if(button)choose(button);
  };
  controls.onkeydown=event=>{
    const step={ArrowLeft:-1,ArrowRight:1}[event.key];
    if(!step)return;
    const buttons=[...event.target.parentElement.children];
    const next=buttons[(buttons.indexOf(event.target)+step+buttons.length)%buttons.length];
    event.preventDefault();
    choose(next);
    next.focus();
  };
}
