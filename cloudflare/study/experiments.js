import {jamEV,price,steal} from './learning.js';

const pct=x=>(100*x).toFixed(1)+'%';
const signed=x=>`<b style="color:var(--${x<0?'coral':'mint'})">${x>0?'+':''}${x.toFixed(3)}bb</b>`;
export const experiments={
  'first-in':{
    title:'先只改後面的人數',
    controls:[['後面還有幾家',1,7,1,7,' 家'],['假設每家繼續的頻率',0,60,1,20,'%']],
    explain:'假設開池投入 2bb，各家獨立決策，只要有人跟注或再加注就損失 2bb。剩一家也維持相同成本，刻意排除小盲已投入的半個 bb。試著從七家一路減到兩家，在哪裡開始有賺？',
    result:(behind,defend)=>{
      const {folds,ev}=steal(behind,defend/100);
      return `大家都蓋 ${pct(folds)}　·　偷盲 EV ${signed(ev)}`;
    }
  },
  'post-price':{
    title:'多打一槍，跟 check 差多少？',
    controls:[['底池 3bb，下注',.25,6,.25,1,'bb'],['對方蓋牌',0,100,1,30,'%'],['假設過牌 EV',0,3,.1,.4,'bb']],
    explain:'假設被繼續就放棄。先把過牌 EV 拉到零，再慢慢加回來。跟注需要的勝率另外假設這是最後一槍，沒有後續投入或抽水。',
    result:(bet,fold,check)=>{
      const x=price(3,bet,fold/100,check);
      return `打平所需蓋牌率 ${pct(x.threshold)}　·　對手跟注門檻 ${pct(x.call)}<br>下注 EV − 過牌 EV　${signed(x.net)}`;
    }
  },
  'back-jam':{
    title:'假設他少蓋幾組',
    controls:[['BB 會 squeeze 再蓋牌的組合數',0,24,1,12,' 組']],
    explain:'固定會接的 26 組和被接時的勝率。拖動滑桿，看看高估 4 組詐唬要付多少代價。這裡還沒算獎金壓力。',
    result:n=>`蓋牌率 ${pct(n/(26+n))}　·　推相對於蓋 ${signed(jamEV(n))}`
  },
};

export function experiment(el,id){
  const {controls,title,explain,result}=experiments[id];
  el.innerHTML=`<div class="eyebrow">WHAT IF　/　${title}</div>
    ${controls.map(([name,min,max,step,value,unit])=>`<label>${name}　<b></b>${unit}
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}
    <output></output><p>${explain}</p>`;
  const fields=[...el.querySelectorAll('input')];
  el.oninput=()=>{
    const values=fields.map(input=>{
      input.parentElement.querySelector('b').textContent=input.value;
      return Number(input.value);
    });
    el.querySelector('output').innerHTML=result(...values);
  };
  el.oninput();
}
