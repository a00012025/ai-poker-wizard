import {boardText,inlineCards} from './notation.js';

// A positive but tiny route is different from a reported zero. Never infer
// how IP would play from the displayed strategy at an unreachable node.
const amount=n=>n>0&&n<.01?'＜0.01':n<100&&n>99.99?'＞99.99':String(+n.toFixed(2));
const perHundred=n=>amount(n)+' 次';
const heading='每 100 次這類翻牌，誰先下注？';
export const flowMethod='每張翻牌先算「OOP 過牌率 × IP 下注率」，再按花色組合數加權。直接相乘兩個家族平均，會漏掉哪些牌面比較常過牌。次數為策略頻率換算的約數，未按雙方手牌移除調整，四捨五入後可能不剛好合計 100。';

function split(lead,after){
  return [lead,after,100-lead-after];
}

function paired(d){
  const {lead,after,ip}=d.flow??{};
  if(![lead,after,ip].every(Number.isFinite))return;
  const reach=100-lead;
  const {oopSeat:oop,ipSeat:late}=d;
  const names=[oop+' 先下','過到 '+late+' 才下','雙方過牌'];
  const summary=split(lead,after);
  let explanation;
  if(reach<1){
    const chance=reach===0?'在報表精度下為 0':'不到 1%';
    explanation=`${oop} 過牌的機會${chance}。這條路很少走到，先別用它推論 ${late} 應該怎麼打。`;
  }else{
    // The joint value was computed by the report generator before grouping.
    // E[check * bet] generally differs from E[check] * E[bet].
    const conditional=100*after/reach;
    explanation=`${oop} 過牌約 ${perHundred(reach)}。只看這些機會，${late} 下注 ${amount(conditional)}%。報表的 ${amount(ip)}% 只按翻牌的花色組合數平均，沒有再考慮 ${oop} 在哪些牌面更常過牌。`;
  }
  const boards=[];
  const thin=[],zero=[];
  for(const x of d.flat?[d.item]:[d.peer,d.item]){
    if(!Number.isFinite(x.other))continue;
    const [first,second]=d.role==='ip'?[x.other,x.bet]:[x.bet,x.other];
    const board=boardText(x.board);
    const values=split(first,(100-first)*second/100);
    if(first===100)zero.push(board);
    else if(first>99)thin.push(board);
    boards.push({board,values});
  }
  const notes=[];
  if(zero.length)notes.push(`${zero.join('、')} 的過牌率在報表精度下為 0，無法判斷 ${late} 面對過牌會怎麼打。`);
  if(thin.length)notes.push(`${thin.join('、')} 上，${oop} 過牌不到 1%。${late} 的條件下注率只供參考。`);
  return {names,summary,explanation,boards,notes};
}

const counts=(names,values)=>names.map((name,i)=>name+' '+perHundred(values[i])).join('，');

export function flowText(d){
  const f=paired(d);
  if(!f)return [];
  const {names,summary,explanation,boards,notes}=f;
  return [
    '### '+heading,
    counts(names,summary)+'。',
    explanation,
    ...boards.map(({board,values})=>`- ${board} 每 100 次，${counts(names,values)}。`),
    ...notes,flowMethod
  ];
}

function segments(names,values){
  const text=counts(names,values);
  return `<div class="rsp-segments" role="img" aria-label="${text}" title="${text}">
    ${values.map(value=>`<i style="width:${value}%"></i>`).join('')}
  </div>`;
}

export function flowMarkup(d){
  const f=paired(d);
  if(!f)return {chart:'',warning:''};
  const {names,summary,explanation,boards,notes}=f;
  const warn=notes.map(t=>`<small class="rsp-warning">${inlineCards(t)}</small>`).join('');
  const chart=`<section class="rsp-flow" data-first-bettor>
    <div>
      <h3>${heading}</h3>
      ${segments(names,summary)}
      <div class="rsp-counts">${names.map((name,i)=>`<div><span>${name}</span><b>${amount(summary[i])}</b> 次</div>`).join('')}</div>
    </div>
    <div>
      <p>${explanation}</p>
      ${boards.length?`<div class="rsp-each">
        <div><span>各發 100 次</span><span>${names[1]}</span></div>
        ${boards.map(({board,values})=>`<div>${inlineCards(board)}
          ${segments(names,values)}
          <b>${perHundred(values[1])}</b>
        </div>`).join('')}
      </div>`:''}
      ${d.role==='oop'?warn:''}
    </div>
  </section>`;
  // In IP mode the caveat belongs beside the conditional strategy itself.
  return {chart,warning:d.role==='ip'?warn:''};
}
