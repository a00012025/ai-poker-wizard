import {postflopFrequency} from './postcombo.js';
import {rangeMix} from './hand-matrix.js';
import {classes,ranks} from './hand-classes.js';
import {actionColor} from './action-colors.js';
import {actionLabel,pct} from './evidence.js';

export function postGrid(node,key,rank){
  const reach=classes.filter(k=>node.hands[k]);
  const options=[...ranks].filter(r=>reach.some(h=>h.includes(r)));
  const active=options.includes(rank)?rank:options[0];
  const colors=node.actions.map(a=>actionColor(a,node));
  const legend=node.actions.map((a,i)=>`<span><i style="--ink:${colors[i]}"></i>${actionLabel(a,node)}</span>`).join('');
  const buttons=classes.map(name=>{
    const h=node.hands[name];
    if(!h)return `<i data-absent aria-hidden="true"></i>`;
    const freq=postflopFrequency(node,name);
    const i=freq.indexOf(Math.max(...freq));
    const text=node.actions.flatMap((a,j)=>freq[j]>0?[actionLabel(a,node)+' '+pct(freq[j])]:[]).join('、');
    const label=`${name} · ${text} · 加權 ${+h.reach.toFixed(3)} 組`;
    const fold=node.actions[i].code==='F'?' data-fold':'';
    return `<button type="button" data-hand="${name}"${fold}
      style="--ink:${colors[i]}" tabindex="${name===key?0:-1}"
      aria-label="${label}" title="${label}" aria-pressed="${name===key}">${name}${rangeMix(freq,colors)}</button>`;
  }).join('');
  const select=`<label class="rank-filter">比較點數<select aria-label="比較含指定點數的手牌和全範圍" data-post-rank>
    ${options.map(r=>`<option value="${r}" ${active===r?'selected':''}>含 ${r} 的牌 · ${reach.filter(h=>h.includes(r)).length} 種</option>`).join('')}
  </select></label>`;
  return `<div class="ev-head">${node.actor} 翻後範圍圖</div>
    <small>收錄 ${reach.length} 種手牌。各格只計到達權重至少 0.5% 的花色，按權重取平均。斜線格缺少明細，全範圍頻率仍包含未列出的牌。</small>
    <div class="ev-legend">${legend}</div>${select}
    <div class="post-tendency" aria-live="polite">${tendency(node,active)}</div>
    <div class="ev-hands ev-matrix post-grid hand-matrix range-actions" role="group" aria-label="${node.actor} 翻後手牌範圍">${buttons}</div>`;
}

// Rank groups overlap. Each rate has its own denominator, the mass of
// sampled physical combinations carrying that rank at this decision.
export function rankContrast(node,rank){
  const rows=Object.entries(node.hands).filter(([h])=>h.includes(rank));
  const reach=rows.reduce((s,[,v])=>s+v.reach,0);
  if(!reach)return null;
  const choices=node.actions.map((action,i)=>{
    const rate=rows.reduce((s,[,v])=>s+v.reach*v.freq[i],0)/reach;
    return {action,rate,whole:action.freq,gap:Math.abs(rate-action.freq)};
  });
  const largest=choices.reduce((a,b)=>b.gap>a.gap?b:a);
  const close=largest.gap<.01;
  const focus=close?choices.reduce((a,b)=>b.whole>a.whole?b:a):largest;
  const name=actionLabel(focus.action,node);
  const similar=Math.abs(focus.rate-focus.whole)<.01;
  return {...focus,rank,reach,name,thin:reach<1,
    comparison:similar?'接近全範圍':focus.rate>focus.whole?'高於全範圍':'低於全範圍'};
}

function sparse(group){
  return `含 ${group.rank} 的牌加權後不到一組。前面的行動幾乎把它們都篩掉了。`;
}

export function rankText(node,key){
  const g=rankContrast(node,key[0]);
  if(!g)return '';
  if(g.thin)return sparse(g);
  return `含 ${g.rank} 的牌依到達權重約有 ${+g.reach.toFixed(2)} 組，${g.name}頻率約 ${pct(g.rate)}，${node.actor} 全範圍是 ${pct(g.whole)}。`;
}

export function tendency(node,rank){
  const g=rankContrast(node,rank);
  if(!g)return '';
  if(g.thin)return '<small>'+sparse(g)+'</small>';
  const track=(name,value,ink)=>`<div style="--ink:${ink}"><span>${name}</span><i><i style="width:${value*100}%"></i></i><b>${pct(value)}</b></div>`;
  return `<strong>含 ${rank} 的牌，${g.name}頻率${g.comparison}</strong>
    ${track('含 '+rank,g.rate,actionColor(g.action,node))}
    ${track('全範圍',g.whole,'var(--dim)')}`;
}
