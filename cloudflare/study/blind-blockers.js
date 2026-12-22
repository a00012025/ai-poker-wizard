import {precisePct as pct} from './notation.js';
import {available,classSize} from './hand-classes.js';

const show=x=>x>0&&x<.001?'不到 0.001':+x.toFixed(3);


// Keep identical conditional strategies on both sides. Using the displayed
// solver aggregate as the "before" mass would mix in its own rounding.
export function blindBlockers({actions,hands,complete},hero){
  if(!complete)return null;
  const rows=actions.map(a=>({label:a.label,fold:a.fold,before:0,after:0}));
  for(const [name,{reach,freq}] of Object.entries(hands)){
    const left=reach*available(hero,name)/classSize(name);
    for(const [i,r] of rows.entries()){
      r.before+=reach*freq[i];
      r.after+=left*freq[i];
    }
  }
  const before=rows.reduce((sum,r)=>sum+r.before,0);
  const after=rows.reduce((sum,r)=>sum+r.after,0);
  if(!after)return null;
  // Even when the rounded reach grid looks complete it can hide actions
  // played by very small fractions of a combo. Require the reconstructed
  // baseline to agree with the source within a quarter of a percentage point.
  if(rows.some((r,i)=>Math.abs(r.before/before-actions[i].rate)>.0025))return null;
  for(const r of rows){
    r.base=r.before/before;
    r.share=r.after/after;
  }
  const biggest=rows.filter(r=>!r.fold&&r.before>0)
    .sort((a,b)=>Math.abs(b.share-b.base)-Math.abs(a.share-a.base))[0];
  if(!biggest)return null;
  const {label,base,share}=biggest;
  const desc=pct(base)===pct(share)?'仍約 '+pct(share):'從 '+pct(base)+' 變成 '+pct(share);
  const summary='拿掉 '+hero+' 這兩張牌，'+label+'的比例'+desc+'。';
  const line='原本共 '+show(before)+' 組，現在還有 '+show(after)+' 組。其中'+label+'的牌從 '+show(biggest.before)+' 組變成 '+show(biggest.after)+' 組。';
  return {summary,line,rows};
}

export const blockerNote='兩邊都依逐手頻率與到達組數重算，只移除與你撞牌的組合，未估前六家棄牌對牌堆的影響。';

export function blockerInfo(model){
  if(!model)return '<small class="blind-unavailable">逐手資料不足以重算阻擋效果，只列原解。</small>';
  const {summary,line,rows}=model;
  return `<details class="blind-blockers">
    <summary>${summary}</summary>
    <div>${line}</div>
    <table><thead><tr><th>對手行動</th><th>扣牌前</th><th>扣牌後</th></tr></thead>
      <tbody>${rows.filter(r=>r.before).map(r=>`<tr><th>${r.label}</th><td>${pct(r.base)}<small>${show(r.before)} 組</small></td><td>${pct(r.share)}<small>${show(r.after)} 組</small></td></tr>`).join('')}</tbody>
    </table>
    <small>${blockerNote}</small>
  </details>`;
}
