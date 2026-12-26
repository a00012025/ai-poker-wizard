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
      return `所有人都棄牌的機率 ${pct(folds)}　·　偷盲 EV ${signed(ev)}`;
    }
  },
  'post-price':{
    title:'下注和過牌的 EV 差多少？',
    controls:[['底池 3bb，下注',.25,6,.25,1,'bb'],['對方蓋牌',0,100,1,30,'%'],['假設過牌 EV',0,3,.1,.4,'bb']],
    explain:'先假設對手只要繼續，我們就輸掉這筆下注。把過牌的 EV 從零慢慢調高，看看對手要多常棄牌，下注才比過牌好。計算對手的跟注門檻時，假設跟注後直接攤牌，不計抽水。',
    result:(bet,fold,check)=>{
      const x=price(3,bet,fold/100,check);
      return `打平所需棄牌率 ${pct(x.threshold)}　·　對手跟注門檻 ${pct(x.call)}<br>下注 EV − 過牌 EV　${signed(x.net)}`;
    }
  },
  'back-jam':{
    title:'如果 BB 少棄幾組牌，全下還能獲利嗎？',
    controls:[['BB 會 squeeze 再蓋牌的組合數',0,24,1,12,' 組']],
    explain:'假設 BB 會用同樣的 26 組牌跟注全下，我們被跟注時的勝率也不變。把滑桿往左移 4 組。如果我們高估了 BB 的詐唬組合數，全下的 EV 會少多少？這裡只算 Chip EV。',
    result:n=>`棄牌率 ${pct(n/(26+n))}　·　全下 EV − 棄牌 EV　${signed(jamEV(n))}`
  },
};

export function experiment(el,id){
  const {controls,title,explain,result}=experiments[id];
  el.innerHTML=`<div class="eyebrow">${title}</div>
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
