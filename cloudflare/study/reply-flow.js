import nodes from './data.js';
import {replyEquity,hasReplyEquity} from './reply-equity.js';
import {suitDecision} from './suit-decisions.js';
import {actionLabel,frequencyText} from './evidence.js';
import {replyLine} from './reply-weights.js';
import {boardText,inlineCards,describe} from './notation.js';
import {orderedPlayers} from './equity-lines.js';
import charts from './equity.json' with {type:'json'};
import {actionColors,actionColor} from './action-colors.js';

const choices=new Map();
for(const id of Object.keys(nodes).filter(hasReplyEquity)){
  const {from,hero,index,last}=replyLine(id,nodes);
  if(!choices.has(from))choices.set(from,[]);
  choices.get(from).push({id,hero,index,move:describe(last),jam:last.jam});
}

// Enter from either end of this exact bet. Never apply the response to
// a different opening position, a neighbouring size or an unplayed suit.
export function replyFlow(id,seat,combo){
  if(!combo)return null;
  const from=nodes[id]?.actor===seat?id:nodes[id]?.parent;
  const candidates=choices.get(from)??[];
  for(const line of candidates){
    if(line.hero!==seat||from!==id&&line.id!==id)continue;
    const response=replyEquity(line.id,combo);
    if(!response)continue;
    const rate=suitDecision(from,combo)?.freq[line.index];
    if(!(rate>0))continue;
    const {fold}=response;
    const denied=fold.mass?fold.share*(1-fold.equity):0;
    const raises=nodes[line.id].actions.filter(a=>a.code.startsWith('R'));
    const jamOnly=raises.length>0&&raises.every(a=>a.jam||a.code==='RAI');
    return {...response,move:line.move,shove:line.jam,jamOnly,rate,denied};
  }
  return null;
}

function branches(r){
  const list=[['fold','棄牌'],['call','跟注']];
  if(!r.shove)list.push(['raise',r.jamOnly?'全下':'加注']);
  return list;
}
const ink=(r,k)=>actionColors[k==='raise'&&r.jamOnly?'jam':k];
const exact=x=>x==null?'—':+(100*x).toFixed(3)+'%';
function pct(x){
  if(x==null)return '—';
  const q=Math.round(+(10000*x).toFixed(8));
  if(x>0&&q===0)return '＜0.01%';
  if(x<1&&q===10000)return '＞99.99%';
  return (q/100).toFixed(2)+'%';
}
const mass=x=>x>0&&x<.001?'＜0.001':String(+x.toFixed(3));
const intro=r=>r.hero+' 拿 '+boardText(r.combo)+'，面對 '+r.actor+' 原本的範圍有 '+pct(r.total.equity)+' 勝率。';
function sample(r){
  const deals=r.runouts===44?'44 種河牌':'990 種轉牌與河牌的組合';
  return '扣掉公牌和手上的兩張牌，把對手每一組底牌的到達權重乘上回應頻率。逐組算完 '+deals+'，平分底池各算一半，再按權重平均。';
}
const caveat=r=>r.shove?'面對全下只剩跟注或棄牌。跟注後直接發完公牌，這時的勝率還要配合投入的籌碼和最後的底池，才能換算成 EV。':
  '這裡假設發完公牌直接攤牌。實戰還有後續下注和棄牌的可能，不能把這個數字直接當成下注的 EV。';
function cutoff(r){
  if(r.keptShare>=.99||r.keptEquity==null)return '';
  return '如果只納入到達權重至少 0.5% 的組合，扣掉手上的牌後，只會留下 '+r.actor+' 原有權重的 '+
    frequencyText(r.keptShare)+'，算出來的勝率是 '+frequencyText(r.keptEquity)+'。把低頻組合也算回來，'+r.hero+' 的勝率才是 '+frequencyText(r.total.equity)+'。';
}
function conclusion(r){
  if(!r.fold.mass&&r.shove)return r.actor+' 全部跟注。';
  if(!r.fold.mass)return r.actor+' 沒有棄牌。這個尺寸沒辦法靠對方棄牌直接收池，接著比較被跟和被加注時各能贏多少。';
  return r.actor+' 棄了 '+pct(r.fold.share)+' 的牌。這一批牌如果能看到攤牌，平均可以分到 '+pct(1-r.fold.equity)+' 的底池。'+
    '兩個比例相乘，光是這一批棄牌，原本就能替 '+r.actor+' 分到整個底池的 '+pct(r.denied)+'。';
}
function headline(r){
  if(r.shove)return '推完被跟，還有幾成勝率？';
  if(r.jamOnly)return '跟注和推回來的牌，哪一邊比較強？';
  const {call,raise}=r;
  if(!call.mass||!raise.mass)return '哪些牌會留下來？';
  return call.equity>raise.equity?'被跟還有幾成勝率？被加注呢？':'被加注，勝率一定會比被跟低嗎？';
}
function note(r,k){
  const x=r[k];
  if(!x.mass)return '這個動作沒有可用的組合。';
  if(k==='fold')return conclusion(r);
  const tag=k==='call'?'跟注':r.jamOnly?'全下':'加注';
  const diff=100*(x.equity-r.total.equity);
  const change=Math.abs(diff)<.05?'和原本幾乎一樣':'比原本'+(diff<0?'少 ':'多 ')+Math.abs(diff).toFixed(1)+' 個百分點';
  return '只留下 '+r.actor+' 會'+tag+'的牌，'+boardText(r.combo)+' 的勝率變成 '+pct(x.equity)+'，'+change+'。'+
    (x.mass<.1?'這批'+tag+'牌加權後只有 '+mass(x.mass)+' 組，對整體勝率影響很小。':k==='raise'&&!r.jamOnly?'這裡把各種加注尺寸合在一起看。':'');
}

// The three ribbons begin at their true share of the responding range.
// All ribbons taper by the same ratio. Hit targets stay the same size.
function fork(r,split){
  const width=300/split.length;
  let edge=0;
  const paths=split.map(([k],i)=>{
    const start=edge;
    edge+=r[k].share*300;
    if(!r[k].mass)return '';
    const center=(i+.5)*width,half=.47*width*r[k].share;
    const left=center-half,right=center+half;
    return `<path fill="${ink(r,k)}" d="M${start} 0 H${edge} V8 C${edge} 38 ${right} 30 ${right} 66 H${left} C${left} 30 ${start} 38 ${start} 8 Z"/>`;
  }).join('');
  return `<svg class="reply-fan" aria-hidden="true" viewBox="0 0 300 66" preserveAspectRatio="none">${paths}</svg>`;
}

function panel(r,k,selected){
  const x=r[k];
  return `<div class="reply-detail" data-response="${k}" ${selected?'':'hidden'}>
    <p>${inlineCards(note(r,k))}</p>
    ${x.mass?`<div class="reply-tug" aria-hidden="true"><i style="width:${100*x.equity}%"></i></div>
      <div class="reply-labels"><span>${r.hero} ${pct(x.equity)}</span><span>${r.actor} ${pct(1-x.equity)}</span></div>`:''}
    </div>`;
}

export function replyFlowHTML(r){
  if(!r)return '';
  const n=nodes[r.id],selected=r.call.mass?'call':r.raise.mass?'raise':'fold';
  const split=branches(r);
  const choices=split.map(([k,title])=>`<button type="button" data-response-pick="${k}" style="--reply:${ink(r,k)}" aria-pressed="${selected===k}" ${r[k].mass?'':'disabled'}>
    <b>${title}</b><span>${pct(r[k].share)}</span></button>`).join('');
  const ip=orderedPlayers(charts[r.id])[0][0]===r.hero;
  const sides=ip?'--p1:var(--mint);--p2:var(--coral)':'--p1:var(--coral);--p2:var(--mint)';
  const rows=r.actions.map((a,i)=>`<tr><th><i style="--reply:${actionColor(n.actions[i],n)}"></i>${actionLabel(n.actions[i],n)}</th><td>${mass(a.mass)}</td><td>${exact(a.share)}</td><td>${exact(a.equity)}</td></tr>`).join('');
  return `<section class="reply-flow" style="${sides}">
    <small>${r.move}　·　${inlineCards(boardText(r.combo))} 選這個動作的頻率 ${frequencyText(r.rate)}</small>
    <strong>${headline(r)}</strong><p>${inlineCards(intro(r))}</p>
    ${cutoff(r)?'<p class="reply-thin">'+cutoff(r)+'</p>':''}
    <div class="reply-art">
      <b>${r.actor} 會怎麼回應？</b>
      ${fork(r,split)}<div class="reply-buttons" role="group" aria-label="指定對手的回應">${choices}</div>
      ${split.map(([k])=>panel(r,k,selected===k)).join('')}
    </div>
    <small>上方比例是 ${r.actor} 的行動頻率，點選一個動作，看雙方的攤牌勝率。${caveat(r)}</small>
    <details><summary>逐個尺寸比較組合數和勝率</summary>
      <table><thead><tr><th>回應</th><th>組合</th><th>占比</th><th>${r.hero} 勝率</th></tr></thead><tbody>${rows}</tbody></table>
      <p>${sample(r)}</p>
    </details></section>`;
}

export function pickReply(button){
  const el=button.closest('.reply-flow');
  for(const b of el.querySelectorAll('[data-response-pick]'))b.setAttribute('aria-pressed',String(b===button));
  for(const p of el.querySelectorAll('[data-response]'))p.hidden=p.dataset.response!==button.dataset.responsePick;
}

export function replyFlowText(r){
  if(!r)return '';
  const n=nodes[r.id];
  return ['## '+r.move+'，'+headline(r),intro(r),boardText(r.combo)+' 選這個動作的頻率為 '+exact(r.rate)+'。',cutoff(r),'',
    '| '+r.actor+' 的回應 | 有效組合 | 動作占比 | '+r.hero+' 勝率 |',
    '| --- | --- | --- | --- |',
    ...r.actions.map((a,i)=>'| '+[actionLabel(n.actions[i],n),mass(a.mass),exact(a.share),exact(a.equity)].join(' | ')+' |'),
    '',note(r,'call'),...(r.shove?[]:[note(r,'raise')]),conclusion(r),sample(r),caveat(r)].join('\n');
}
