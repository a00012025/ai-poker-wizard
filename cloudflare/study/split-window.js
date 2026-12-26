// Normalise the values of a win and an elimination to 100 and 0. The value
// of surviving with half the pot is a sensitivity input, not a solver EV.
export function splitScore({win,split},value){
  return +(100*win+value*split).toFixed(2);
}

export function outcomeRows({base,baseSplit,steps}){
  const results={0:{win:base-baseSplit/2,split:baseSplit,loss:1-base-baseSplit/2}};
  for(const {folds,win,split,loss} of steps)results[folds]={win,split,loss};
  for(const count of [0,4,6]){
    const row=results[count];
    if(!row||Object.values(row).some(n=>!Number.isFinite(n)||n<0)||
      Math.abs(row.win+row.split+row.loss-1)>1e-8)
      throw Error('Incomplete showdown results after '+count+' folds');
  }
  return results;
}

const choices={0:'只看兩家',4:'前四家',6:'全部六家'};
const labels={win:'獨贏',split:'平分',loss:'出局'};
const pc=x=>(100*x).toFixed(2)+'%';

function comparison(models,count,value){
  return Object.entries(models).map(([hand,stages])=>{
    const row=stages[count];
    return `<div class="split-line">
      <div><strong>${hand}</strong><b>${splitScore(row,value).toFixed(2)} 分</b></div>
      <div class="split-bar" aria-hidden="true">${Object.keys(labels).map(key=>
        `<i class="chance-${key}" style="width:${pc(row[key])}"></i>`).join('')}</div>
      <div class="split-odds">${Object.entries(labels).map(([key,label])=>
        `<span><i class="chance-${key}"></i>${label}<b>${pc(row[key])}</b></span>`).join('')}</div>
    </div>`;
  }).join('');
}

export function splitWindow(models){
  return `<div class="split-window" data-outcomes='${JSON.stringify(models)}'>
    <div class="fold-controls"><div role="group" aria-label="試算納入哪些人的棄牌資訊">
      ${Object.entries(choices).map(([count,label])=>
        `<button type="button" data-count="${count}" aria-pressed="${count==='6'}">${label}</button>`).join('')}
    </div></div>
    <small>打到大盲時，六家都已經棄牌。切換上方選項，只改變試算時納入哪些人的棄牌範圍。</small>
    <div class="split-pair" aria-live="polite">${comparison(models,6,50)}</div>
    <label>平分算幾分？<output>50 分</output>
      <input type="range" min="50" max="100" value="50" aria-label="平分底池的分數" aria-valuetext="50 分">
    </label>
    <div class="split-ends"><span>只看籌碼</span><span>只看能否留下來</span></div>
  </div>`;
}

export function enableSplits(el){
  for(const box of el.querySelectorAll('.split-window')){
    const models=JSON.parse(box.dataset.outcomes);
    const slider=box.querySelector('input');
    const field=box.querySelector('output');
    const group=box.querySelector('[role="group"]');
    const pair=box.querySelector('.split-pair');
    const selected=()=>group.querySelector('[aria-pressed=true]');
    function draw(){
      const value=slider.valueAsNumber;
      field.textContent=value+' 分';
      slider.setAttribute('aria-valuetext',field.textContent);
      pair.innerHTML=comparison(models,selected().dataset.count,value);
    }
    slider.oninput=draw;
    group.onclick=e=>{
      const button=e.target.closest('button');
      if(!button||button===selected())return;
      selected().setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      draw();
    };
  }
}

export function splitDetails(models){
  return Object.entries(choices).flatMap(([count,description])=>
    Object.entries(models).map(([hand,stages])=>{
      const r=stages[count];
      return '- '+description+' · '+hand+'　獨贏 '+pc(r.win)+'、平分 '+pc(r.split)+'、出局 '+pc(r.loss)+
        '。平分分別算 50、75、100 分時，平均為 '+[50,75,100].map(v=>splitScore(r,v)+' 分').join('、')+'。';
    })).join('\n');
}
