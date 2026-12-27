import checks from './report-checks.json' with {type:'json'};
import {spreadRoute} from './report-routes.js';
import {boardText,inlineCards,precisePct} from './notation.js';

// A zero-check board has no IP decision. These separate, conditional
// summaries must never become cells in a full-board comparison.
export function checkedReport(m,role){
  if(role!=='ip'||m?.ip?.status!=='incomplete'||m.ip.groups)return;
  const p=checks[spreadRoute(m)];
  if(!p||p.line!==m.line||p.gametype!==m.gametype||p.actor!==m.ip.actor||p.oop!==m.oop.actor)return;
  return p;
}

const fmt=n=>n.toLocaleString('en-US');
export function sampleNote({n,count}){
  return fmt(n)+' 類、'+fmt(count)+' 種實體翻牌';
}

function detail(p,e){
  const bets=e.actions.map(a=>(a.jam?'全下':a.bb+'bb')+' 占 '+precisePct(a.freq)).join('、');
  return boardText(e.board)+' · '+p.oop+' 的下注分布為 '+bets+'。這一類有 '+e.count+' 種花色排列。';
}

export function checkedScope(p,family){
  const group=p.groups[family],all=p.groups.all;
  const here=e=>family==='all'||e.family===family;
  const skipped=p.excluded.filter(here);
  const anomaly=p.diagnostics.overOne.filter(here).map(e=>
    boardText(e.board)+' 的兩家權益相加為 '+e.sum+'%，偏離 100%。組內平均沿用原報表，這張牌的權益不適合用來推論兩家牌力。');
  const scope=family==='all'?'全部翻牌':'這個翻牌類型';
  const removed={n:skipped.length,count:skipped.reduce((n,e)=>n+e.count,0)};
  const title=skipped.length?
    p.oop+' 從不過牌的牌面共 '+sampleNote(removed):
    '這組 '+sampleNote(group)+'都有過牌後的解';
  const reason=skipped.length?
    p.actor+' 在這裡沒有面對過牌的決策。計算下注頻率時要把這些牌面扣掉，不能當成 '+p.actor+' 下注 0%。':
    '其他家族有 '+p.excluded.length+' 類翻牌沒有過牌後的決策。';
  const sample=scope+'計入 '+sampleNote(group)+'。'+(family==='all'?'':'整份報表計入 '+sampleNote(all)+'。')+
    '每種實體翻牌各算一次，沒有再按手牌移除或過牌率加權。這份結果和全數 1,755 類的報表分開列出。';
  return {title,reason,sample,anomaly,skipped:skipped.map(e=>({text:detail(p,e),url:e.url}))};
}

export function checkedPanel(p,family){
  const {title,reason,sample,skipped,anomaly}=checkedScope(p,family);
  return `<section data-checked-flops class="check-scope">
    <div class="eyebrow">只看有過牌的翻牌</div>
    <h3>${title}</h3><p>${reason}</p><p>${sample}</p>
    ${anomaly.map(note=>`<p class="report-caution">${inlineCards(note)}</p>`).join('')}
    ${skipped.length?`<details class="compare-note" ${skipped.length===1?'open':''}><summary>哪些牌面只會下注？</summary>
    ${skipped.map(e=>`<p>${inlineCards(e.text)} <a target="_blank" rel="noreferrer" href="${e.url}">查看 ${p.oop} 的解 ↗</a></p>`).join('')}</details>`:''}
  </section>`;
}
