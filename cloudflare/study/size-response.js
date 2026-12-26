import nodes from './data.js';
import {describe,events} from './notation.js';
import {frequencies,percent,response,tone} from './comparison-insights.js';
import {bar,keyItems} from './pair-grid.js';
import {actionColors} from './action-colors.js';

const actions={fold:'棄牌',flat:'跟注',raise:'非全下加注',shove:'全下'};
const palette=Object.fromEntries(Object.entries(tone).map(([k,t])=>[k,actionColors[t]]));
const detail='三種調整，從 AJo、JJ 看到 AA';
const total=(a,n)=>a.jam?n.depth:Number(a.code.slice(1));

// This view only compares equal-stack, heads-up raise / reraise paths.
// The last aggressor can be the same on both paths, e.g. after a 4bet jam.
export function sizeComparison(ids,hand){
  if(ids.length<2)return null;
  const paths=ids.map(id=>events(nodes[id]).filter(a=>a.code.startsWith('R')));
  const differs=(_,i)=>paths.some(path=>path[i].code!==paths[0][i].code);
  const rows=ids.map((id,i)=>{
    const n=nodes[id],path=paths[i],sizes=path.filter(differs);
    const last=path.findLast(a=>a.seat===n.actor);
    const paid=last?total(last,n):n.actor==='SB'?.5:n.actor==='BB'?1:0;
    const call=+(total(path.at(-1),n)-paid).toFixed(3);
    return {id,label:sizes.map(describe).join(' → '),size:total(sizes[0],n),call,
      range:frequencies(n),hand:hand?frequencies(n,hand):null};
  }).sort((a,b)=>a.size-b.size);
  const n=nodes[ids[0]],actor=n.actor;
  const link=ids.some(k=>/^br-c40-BB-HJ-R(?:9\.3|14)(?:-RAI)?$/.test(k))?'/study/lesson/three-hijack-sizes':'';
  const first=rows[0],last=rows.at(-1),jam=paths[0].at(-1).jam;
  const cost=rows.map(r=>r.label+'，'+actor+' 還要補 '+r.call+'bb').join('。')+'。';
  const effect=jam?
    '面對同樣的全下，前面投入越多，這次跟注要補的錢就越少。兩條線拿來跟注全下的起始範圍也不同。':
    '比較同一手牌時，跟注成本和對手拿來加注的牌都會變。';
  const change='整體跟注從 '+percent(first.range.flat)+' 變成 '+percent(last.range.flat)+'。';
  const gaps=rows.map(row=>{
    const {actions,hands}=nodes[row.id];
    const call=actions.findIndex(a=>response(a)==='flat');
    const jam=actions.findIndex(a=>response(a)==='shove');
    if(!row.hand||call<0||jam<0)return null;
    const {ev}=hands[hand];
    return Math.abs(ev[call]-ev[jam]);
  });
  const evNote=gaps.every(x=>x!==null&&x<.005)&&rows.some(x=>x.hand.shove>0&&x.hand.flat>0)?
    hand+' 在這幾個尺寸下，跟注和全下的 EV 最多差 '+Math.max(...gaps).toFixed(3)+'bb。混合比例容易受收斂誤差影響，實戰先看哪兩種打法都能保留 EV。':'';
  return {rows,link,cost,actor,change,effect,evNote};
}

function summary(rates){
  if(!rates)return '到達權重不足或未收錄';
  return Object.entries(actions).filter(([k])=>rates[k]>0).map(([k,v])=>v+' '+percent(rates[k])).join('、');
}

export function sizeText(view,hand){
  if(!view)return '';
  return [`## 固定位置，換加注尺寸 · ${view.actor} 拿 ${hand}`,
    view.cost,view.change+view.effect,...view.rows.map(x=>`- ${x.label} · ${hand}　${summary(x.hand)}`),
    view.evNote,view.link?`[${detail}](https://ai-poker-wizard.app${view.link}.md)`:''].filter(Boolean).join('\n\n');
}

export function sizePanel(view,hand,active){
  if(!view)return '';
  const {rows,actor,cost,change,effect,link}=view;
  const used=Object.fromEntries(Object.entries(actions).filter(([k])=>rows.some(r=>r.hand?.[k]>0)));
  return `<section class="size-study"><h3>固定位置，換加注尺寸</h3>
    <p>${cost}${change}${effect}</p>
    <strong>${actor} 拿 ${hand}</strong>${keyItems(used,palette)}
    <div class="size-rows">${rows.map(r=>`<button class="size-option" data-size-path="${r.id}" aria-pressed="${r.id===active}">
      <b>${r.label}</b>${r.hand?bar(r.hand,palette):''}<small>${summary(r.hand)}</small></button>`).join('')}</div>
    ${view.evNote?`<p>${view.evNote}</p>`:''}
    ${link?`<a href="${link}">${detail} →</a>`:''}</section>`;
}
