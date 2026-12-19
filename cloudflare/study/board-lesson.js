import equity from './equity.json' with {type:'json'};
import {distribution,points} from './spectrum.js';
import {boardText,inlineCards} from './notation.js';

// Both snapshots precede any action on the flop. The two c-bet charts in
// core-flop.js use a later node, after the BB's leading hands have left.
const boards=['c30-BTN-Ad6s2h','c30-BTN-7d6c5c'].map(key=>equity[key]);
const seats={BTN:'BTN 開池',BB:'BB 平跟'};
const hands={
  BTN:{
    AhKd:`頂對變成兩張高牌。BB 拿 87 時，轉牌來 ${boardText('Kh')} 還能反超。換成 98，轉牌補到 A 或 K 都不夠。`,
    '9h8s':'原本連一對都沒有，換個翻牌就成了最大順。對手還能補成同花，或拿另一組 98 平分底池。',
    '8h8d':'兩邊的權益只差一點。在 A 高面，88 已經輸給 Ax。到了三連面，88 雖然是超對，還得面對兩對和順子，好在自己也能聽順。',
    AsAh:'最大的暗三條換成超對，權益竟然比 88 低。AA 沒擋住 98，也沒有 88 那樣的雙頭順聽牌。'
  },
  BB:{
    '9h8s':'在 A 高面換成 BB 拿 98，對面多了 BTN 會開的 AK 和 AA。換到三連面，兩個位置都能拿到這手最大順。',
    KhQd:`兩個牌面都沒中對。三連面碰上 87，轉牌補到 ${boardText('Ks')} 暫時反超，對方河牌還能靠 4 或 9 成順。`,
    '8h7h':'原本沒中對，換成三連面就有頂對加雙頭順聽牌。對手拿超對時，轉牌來 4 或 9 都可能讓這手牌反超。',
    '4c3c':'在 A 高面，還得等一張 5 成順。到了三連面，已經有順子，還能補同花。BTN 翻前沒開 43s，大盲卻有。'
  }
};
const title='追蹤同一手牌的權益';
const stage='翻牌剛發出，BB 還沒行動。';
const method='先扣掉與公牌衝突的組合，再按每組牌走到翻牌的頻率加權。單手權益與權重取整數百分比，頻率低於 0.5% 的組合未列入。範圍平均取自原解。';
const pct=x=>(100*x).toFixed(1)+'%';
const interval=i=>i*10+'–'+(i===9?100:i*10+9)+'%';
const labels=boards.map(b=>boardText(b.board));
const barHeight=share=>share*100/0.35+'%';
const activeBin=eq=>Math.min(9,Math.floor(eq/10));

function view(seat){
  const players=boards.map(b=>b.players[seat]);
  const bins=players.map(p=>distribution(points(p.rows)));
  const examples=Object.entries(hands[seat]).map(([key,note])=>({
    key,note,values:players.map(p=>p.rows.find(([h])=>h===key)[1]),
  }));
  const strong=seat==='BTN';
  const [a,b]=bins.map(row=>pct((strong?row.slice(8):row.slice(0,3)).reduce((t,x)=>t+x,0)));
  const pattern=strong?`BTN 權益至少八成的牌，從 ${a} 減到 ${b}。在 A 高面，AK 就能進這一段。換成三連面，連 AA 都進不去。`:
    `BB 權益不到三成的牌，從 ${a} 減到 ${b}。不少原本沒中對的低張，現在有一對或聽牌。`;
  return {seat,bins,examples,pattern,averages:players.map(p=>p.equity+'%')};
}

function cards(key){
  return key.match(/../g).map(c=>`<b>${inlineCards(boardText(c))}</b>`).join('');
}
function buttons(items,active){
  return items.map(([key,label])=>`<button type="button" aria-pressed="${key===active}" data-select="${key}">${label}</button>`).join('');
}
const handButtons=(v,example)=>buttons(v.examples.map(({key})=>[key,cards(key)]),example.key);
function row(v,i){
  return `<div class="bl-caption"><span>${cards(boards[i].board)}</span>範圍平均 ${v.averages[i]}</div>`;
}
function bars(v,e,i){
  return `<div class="bl-bars">${v.bins[i].map((x,b)=>
    `<i style="height:${barHeight(x)}" class="${activeBin(e.values[i])===b?'hit':''}"></i>`
  ).join('')}</div>`;
}
const curve=([a,b])=>`M${a} 0 V18 C${a} 64 ${b} 36 ${b} 82 V100`;
const alt=v=>v.seat+' 的平均權益，'+labels.map((l,i)=>l+' 為 '+v.averages[i]).join('，');
const point=value=>`<span class="bl-point" style="left:${value}%"><b class="${value>50?'left':''}">${value}%</b></span>`;
const reading=(v,e)=>`<strong>${v.seat}　${inlineCards(boardText(e.key))}　${e.values.join('% → ')}%</strong>${inlineCards(e.note)}`;
function table(v){
  return `<table><thead><tr><th>手牌權益</th>${labels.map(l=>`<th>${inlineCards(l)}</th>`).join('')}</tr></thead>
    <tbody>${v.bins[0].map((_,i)=>`<tr><th>${interval(i)}</th>${v.bins.map(row=>`<td>${pct(row[i])}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

export function boardLesson(){
  const v=view('BTN'),e=v.examples[0];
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

export function enableBoardLesson(el){
  const root=el.querySelector('.board-lens');
  if(!root)return;
  let v=view('BTN'),current=v.examples[0];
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
      v=view(key);
      current=v.examples.find(e=>e.key===current.key)||v.examples[0];
      handGroup.innerHTML=handButtons(v,current);
      root.querySelector('.bl-plot').setAttribute('aria-label',alt(v));
      root.querySelectorAll('.bl-caption').forEach((caption,i)=>{caption.outerHTML=row(v,i);});
      root.querySelector('.bl-pattern').textContent=v.pattern;
      root.querySelector('.bl-table').innerHTML=table(v);
    }else current=v.examples.find(e=>e.key===key);
    root.querySelectorAll('.bl-bars').forEach((bars,i)=>{
      const hit=activeBin(current.values[i]);
      [...bars.children].forEach((bar,b)=>{
        bar.style.height=barHeight(v.bins[i][b]);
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

export function boardLessonText(){
  const all=Object.keys(seats).map(view);
  const line=row=>'| '+row.join(' | ')+' |';
  const ranges=all.flatMap(v=>labels.map((l,i)=>v.seat+' '+l+' 平均 '+v.averages[i]));
  return [
    '### '+title,stage+method,
    [line(['手牌權益',...ranges]),line(Array(5).fill('---')),
      ...all[0].bins[0].map((_,i)=>line([interval(i),...all.flatMap(v=>v.bins.map(row=>pct(row[i])))]))].join('\n'),
    ...all.map(v=>v.pattern),
    [line(['位置','手牌',...labels,'解讀']),line(Array(5).fill('---')),
      ...all.flatMap(v=>v.examples.map(e=>line([v.seat,boardText(e.key),...e.values.map(x=>x+'%'),e.note])))].join('\n'),
  ].join('\n\n');
}
