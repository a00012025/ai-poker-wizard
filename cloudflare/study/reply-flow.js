import nodes from './data.js';
import {replyEquity,replyPercent} from './reply-equity.js';
import {replySizes} from './reply-sizes.js';
import {weightPercent} from './equity-note.js';
import {actionLabel,frequencyText} from './evidence.js';
import {boardText,inlineCards} from './notation.js';
import {orderedPlayers} from './equity-lines.js';
import charts from './equity.json' with {type:'json'};
import {actionColors,actionColor} from './action-colors.js';

function responseFor(menu){
  if(!menu?.combo||menu.current.reason)return null;
  const {id,rate,move,jam}=menu.current;
  const response=replyEquity(id,menu.combo);
  if(!response)return null;
  const {fold}=response;
  const denied=fold.mass?fold.share*(1-fold.equity):0;
  const raises=nodes[id].actions.filter(a=>a.code.startsWith('R'));
  const jamOnly=raises.length>0&&raises.every(a=>a.jam||a.code==='RAI');
  return {...response,move,shove:jam,jamOnly,rate,denied,priced:menu.priced};
}

export function replyFlow(id,seat,combo,requested=''){
  return responseFor(replySizes(id,seat,combo,requested));
}

function branches(r){
  const list=[['fold','棄牌'],['call','跟注']];
  if(!r.shove)list.push(['raise',r.jamOnly?'全下':'加注']);
  return list.map(([key,label])=>{
    const x=r[key],color=actionColors[key==='raise'&&r.jamOnly?'jam':key];
    return {key,label,color,mass:mass(x.mass),share:pct(x.share),equity:pct(x.equity)};
  });
}
const exact=x=>x==null?'—':+(100*x).toFixed(3)+'%';
function pct(x){
  if(x==null)return '—';
  const q=replyPercent(x);
  if(x>0&&q===0)return '＜0.01%';
  if(x<1&&q===100)return '＞99.99%';
  return q.toFixed(2)+'%';
}
const mass=x=>x>0&&x<.001?'＜0.001':String(+x.toFixed(3));
const intro=r=>r.hero+' 拿 '+boardText(r.combo)+'，面對 '+r.actor+' 原本的範圍有 '+pct(r.total.equity)+' 勝率。';
function sample(r){
  const deals=r.runouts===44?'44 種河牌':'990 種轉牌與河牌的組合';
  return '扣掉公共牌和手上的兩張牌，把對手每一組底牌的到達權重乘上回應頻率。逐組算完 '+deals+'，平分底池各算一半，再按權重平均。';
}
const caveat=r=>r.shove?'面對全下只剩跟注或棄牌。跟注後直接發完公共牌，這時的勝率還要配合投入的籌碼和最後的底池，才能換算成 EV。':
  '這裡假設發完公共牌直接攤牌。實戰還有後續下注和棄牌的可能，不能把這個數字直接當成下注的 EV。';
function cutoff(r){
  let note='';
  if(r.priced){
    const rows=charts[r.id].players[r.hero].rows;
    const [, ,weight]=rows.find(([cards])=>cards===r.combo);
    note=r.hero+' 選擇這個尺寸後，'+boardText(r.combo)+' 的到達權重只有 '+weightPercent(weight)+'，低於 0.005 組。';
  }
  if(r.keptShare>=.99||r.keptEquity==null)return note;
  return note+'如果只納入到達權重至少 0.5% 的組合，扣掉手上的牌後，只會留下 '+r.actor+' 原有權重的 '+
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
  const change=Math.abs(diff)<.05?'和原本幾乎一樣':'比原本'+(diff<0?'少 ':'多 ')+Math.abs(diff).toFixed(1)+'%';
  return '只留下 '+r.actor+' 會'+tag+'的牌，'+boardText(r.combo)+' 的勝率變成 '+pct(x.equity)+'，'+change+'。'+
    (x.mass<.1?'這批'+tag+'牌加權後只有 '+mass(x.mass)+' 組，對平均勝率影響很小。':k==='raise'&&!r.jamOnly?'這裡把各種加注尺寸合在一起看。':'');
}

// The three ribbons begin at their true share of the responding range.
// All ribbons taper by the same ratio. Hit targets stay the same size.
export function replyFork(r){
  const split=branches(r),width=300/split.length;
  let edge=0;
  const paths=split.map(({key:k,color},i)=>{
    const start=edge;
    edge+=r[k].share*300;
    if(!r[k].mass)return '';
    const center=(i+.5)*width,half=.47*width*r[k].share;
    const left=center-half,right=center+half;
    return `<path fill="${color}" d="M${start} 0 H${edge} V8 C${edge} 38 ${right} 30 ${right} 66 H${left} C${left} 30 ${start} 38 ${start} 8 Z"/>`;
  }).join('');
  const fan=`<svg class="reply-fan" aria-hidden="true" viewBox="0 0 300 66" preserveAspectRatio="none">${paths}</svg>`;
  return {split,fan};
}

function panel(r,k,selected){
  const x=r[k];
  return `<div class="reply-detail" data-response="${k}" ${selected?'':'hidden'}>
    <p>${inlineCards(note(r,k))}</p>
    ${x.mass?`<div class="reply-tug" aria-hidden="true"><i style="width:${100*x.equity}%"></i></div>
      <div class="reply-labels"><span>${r.hero} ${pct(x.equity)}</span><span>${r.actor} ${pct(1-x.equity)}</span></div>`:''}
    </div>`;
}

export function replyFlowHTML(r,preferred){
  if(!r)return '';
  const n=nodes[r.id],{split,fan}=replyFork(r);
  const selected=split.some(({key:k})=>k===preferred&&r[k].mass)?preferred:
    r.call.mass?'call':r.raise.mass?'raise':'fold';
  const choices=split.map(({key:k,label,color,share})=>`<button type="button" data-response-pick="${k}" style="--reply:${color}" aria-pressed="${selected===k}" ${r[k].mass?'':'disabled'}>
    <b>${label}</b><span>${share}</span></button>`).join('');
  const ip=orderedPlayers(charts[r.id])[0][0]===r.hero;
  const sides=ip?'--p1:var(--mint);--p2:var(--coral)':'--p1:var(--coral);--p2:var(--mint)';
  const rows=r.actions.map((a,i)=>`<tr><th><i style="--reply:${actionColor(n.actions[i],n)}"></i>${actionLabel(n.actions[i],n)}</th><td>${mass(a.mass)}</td><td>${exact(a.share)}</td><td>${exact(a.equity)}</td></tr>`).join('');
  return `<section class="reply-flow" style="${sides}">
    <small>${r.move} · ${inlineCards(boardText(r.combo))} 採用率 ${frequencyText(r.rate)}</small>
    <strong>${headline(r)}</strong><p>${inlineCards(intro(r))}</p>
    ${cutoff(r)?'<p class="reply-thin">'+cutoff(r)+'</p>':''}
    <div class="reply-art">
      <b>${r.actor} 會怎麼回應？</b>
      ${fan}<div class="reply-buttons" role="group" aria-label="指定對手的回應">${choices}</div>
      ${split.map(({key:k})=>panel(r,k,selected===k)).join('')}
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

function guide({combo,seat}){
  if(!combo)return '點選一組花色，對照這手牌換個尺寸後，對手會怎麼回應。';
  return '只列有回應資料的尺寸。頻率以 '+seat+' 這一步的所有行動為分母。';
}
const heading=menu=>menu.seat+' 換個尺寸，'+nodes[menu.current.id].actor+' 怎麼回應？';
const labels={zero:'這手牌沒這樣打',thin:'權重低於 0.5%',boundary:'接近門檻，未收錄回應',absent:'這手牌沒有樣本',missing:'未收錄回應'};
function unavailable({combo,seat,current,options}){
  if(!combo||!current.reason)return '';
  const note={
    zero:'這手牌在原解中選這個動作的頻率是 0%。',
    thin:options.length>1?'這手牌走到這個尺寸的權重估計低於 0.5%。':'這手牌的到達權重太低，未達收錄門檻。',
    boundary:'推算的到達權重剛好是 0.5%，但行動頻率經過四捨五入，光看顯示值無法確認是否達到門檻。這組花色未收錄在後續範圍裡，',
    absent:'這一步沒有收錄 '+seat+' 拿這組花色的策略。',
    missing:'這個尺寸沒有收錄這手牌的後續資料。'
  }[current.reason];
  return current.move+' · '+boardText(combo)+'　'+note+'無法顯示對手的回應。';
}

export function replyViewHTML(menu,preferred){
  if(!menu)return '';
  const {combo,options,current,from}=menu;
  const flow=replyFlowHTML(responseFor(menu),preferred);
  const warning=unavailable(menu);
  const empty=warning?'<p class="reply-empty" role="status">'+inlineCards(warning)+'</p>':'';
  if(options.length===1)return empty+flow;
  const title='<strong>'+heading(menu)+'</strong>';
  if(!combo)return `<section class="reply-prices">${title}<p>${options.map(v=>v.verb+' '+frequencyText(v.range)).join('　·　')}</p><small>${guide(menu)}</small></section>`;
  const cards=inlineCards(boardText(combo));
  const n=nodes[from];
  const rows=options.map(v=>{
    const color=actionColor(n.actions[v.index],n);
    const state=v.reason?'disabled aria-description="'+labels[v.reason]+'"':'';
    const note=v!==current&&v.rate&&v.reason?'<small>'+labels[v.reason]+'</small>':'';
    return `<button type="button" data-reply-price="${v.id}" aria-pressed="${v===current}" ${state} style="--action:${color}">
      <b>${v.verb}</b><span>${v.rate==null?'—':frequencyText(v.rate)}</span><span>${frequencyText(v.range)}</span>
      ${note}
    </button>`;
  }).join('');
  return `<section class="reply-prices">${title}
    <small>${guide(menu)}</small>
    <div class="price-rows" role="group" aria-label="${menu.seat} 選擇尺寸">
      <div><span>動作</span><span>${cards}</span><span>全範圍</span></div>
      ${rows}
    </div>${empty}
  </section>`+flow;
}

export function replyViewText(menu,link,md){
  if(!menu)return '';
  const {combo,options,current}=menu;
  const blocks=[];
  if(options.length>1){
    const header=['動作','全範圍頻率'];
    if(combo)header.push(boardText(combo)+' 頻率','行動 EV','回應');
    const rows=options.map(v=>{
      const row=[v.verb,exact(v.range)];
      if(combo){
        const status=v.reason?labels[v.reason]:'['+(v===current?'目前尺寸':'查看回應')+']('+link(v.id)+')';
        row.push(exact(v.rate),v.ev==null?'—':v.ev+'bb',status);
      }
      return row;
    });
    blocks.push('## '+heading(menu),guide(menu),md(header,rows));
  }
  blocks.push(unavailable(menu),replyFlowText(responseFor(menu)));
  return blocks.filter(Boolean).join('\n\n');
}
