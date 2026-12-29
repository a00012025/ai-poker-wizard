import nodes from './data.js';
import {actionLabel,bar,pct,frequencyText} from './evidence.js';
import {actionColor} from './action-colors.js';
import {boardText as face,inlineCards} from './notation.js';
import {rankDraws,sharedStraight,shapes} from './postcombo.js';
import {suitComparison,suitTrace} from './suit-trail.js';
import {suitOutcome} from './suit-rows.js';

const exact=x=>+(x*100).toFixed(3)+'%';
const weight=x=>x>0&&x<.000005?'不到 0.001%':exact(x);
const label=(n,i)=>actionLabel(n.actions[i],n);
const peak=r=>r.freq.indexOf(Math.max(...r.freq));
const value=x=>String(+x.toFixed(5)).replace('-','−');
const heading=({actor,hand,pinned})=>pinned?actor+' 的 '+hand+' 會怎麼打？':actor+' 的 '+hand+'，拆開花色看';
const cutoff='一般範圍圖的行動頻率和 EV 只列到達權重至少 0.5% 的花色。';
const precision='表內勝率取到 0.1%，對象是對手目前的整個範圍。圖上的分布先按原始權重與勝率計算，最後才取整。';
const mixNote='兩個行動的 EV 很接近時，頻率仍可能差很大。極小的 EV 差也可能來自收斂或取整誤差。';

function dominant(n,row){
  const {top,leaders}=row.leaders?row:suitOutcome(row);
  const names=leaders.map(i=>actionLabel(n.actions[i],n));
  return names.join('、')+(names.length>1?' 各 ':' ')+pct(top);
}

function texture(n,{current,peer,hand}){
  const variants=shapes(n,hand);
  const variant=row=>variants.find(c=>c.sourceCombo===row.combo);
  const a=variant(current),b=peer&&variant(peer);
  if(!a||!b)return '';
  const hole=face(current.combo),other=face(peer.combo);
  if(a.flush!==b.flush)return (a.flush?hole:other)+' 已經成花，'+(a.flush?other:hole)+' 還沒有。拿到同花時，對手還有多少更小的同花或聽牌願意跟注。';
  if(a.draw!==b.draw){
    const more=a.draw?hole:other;
    const kind=rankDraws(n.board,hand);
    const {next}=kind;
    if(kind.shared.length)return sharedStraight(kind)+more+' 還有同花聽牌，成花時就能贏過順子。';
    return next.length?'兩手都等 '+next.join(' 或 ')+' 成順，'+more+' 還多了同花聽牌。能同時補成順子和同花的牌，算勝張時只能算一次。':
      more+' 多了同花聽牌。考慮把底池造大，除了看能否逼走更好的牌，也得估計被跟後還能靠哪些牌反超。';
  }
  if(a.back!==b.back)return (a.back?hole:other)+' 有後門花的機會，轉牌先補到同花聽牌，河牌才可能成花。這個差異會影響哪些轉牌還能繼續。';
  return '';
}

function differences(n,v){
  const a=label(n,v.to),b=label(n,v.from);
  function cost(row,delta){
    const d=delta===0?'的 EV 相同':'，EV '+(delta>0?'多 ':'少 ')+Math.abs(delta)+'bb';
    return face(row.combo)+' 選'+a+'，和'+b+'相比'+d+'。';
  }
  return cost(v.current,v.currentGap*v.sign)+(v.peer?cost(v.peer,v.peerGap*v.sign):'');
}

function missing(step,cards){
  if(step.reason==='board')return (cards||face(step.card))+' 已經在手上，不能再當轉牌。';
  if(step.reason==='zero')return '這手牌在原解中沒有走這個動作。';
  if(step.reason==='thin')return '採取這個動作後，估計權重只剩 '+weight(step.estimate)+'，低於 0.5% 的收錄門檻。';
  return '這一站沒有這組花色的資料。';
}

function previousStep(step){
  const {row,index,reason}=step;
  const start='上一次輪到 '+nodes[step.id].actor+' 時，'+face(row.combo)+' 的到達權重是 '+weight(row.reach)+'。';
  const detail='其中 '+exact(row.freq[index])+' 選擇'+label(nodes[step.id],index)+'。';
  return start+detail+(reason?missing(step):'');
}

const continuation=step=>step.label.split(' → ').slice(1).join(' → ')||step.label;

function missingBranches(steps){
  const cards=[...new Set(steps.map(s=>s.card).filter(Boolean))].map(face).join('、');
  const first=steps[0];
  if(first.reason==='board')return missing(first,cards);
  const lines=steps.filter(s=>!s.card).map(continuation);
  if(cards)lines.push('轉牌 '+cards);
  return lines.join(' 或 ')+' 沒有這手牌的資料。'+missing(first);
}

function nextSteps(trace,current){
  const result=[];
  for(const step of trace.next){
    let group=result.find(g=>g.index===step.index);
    if(!group){
      const ratio=weight(current.reach)+' × '+exact(step.freq);
      group={index:step.index,ratio,entries:[],skipped:{}};
      result.push(group);
    }
    // Reach is shared by the action, but a turn can be in the player's hand.
    if(['thin','zero','board'].includes(step.reason)){
      (group.skipped[step.reason]??=[]).push(step);
    }else group.entries.push(step);
  }
  return result.map(({skipped,...group})=>({...group,notes:Object.values(skipped).map(missingBranches)}));
}

function context(id,hand,seat,combo){
  const v=suitComparison(id,hand,seat,combo);
  if(!v)return null;
  const n=nodes[id];
  if(v.reason==='opponent'){
    const note='目前看的是 '+seat+' 的範圍，這一步輪到 '+n.actor+' 行動。';
    return {note,switchable:!!suitComparison(id,hand,n.actor,combo).current};
  }
  if(!v.current){
    const previous=combo?suitTrace(id,combo)?.previous:null;
    const note=cutoff+n.actor+' 拿 '+(combo?face(combo):hand)+' 在這一步沒有收錄行動資料，不能把它當作頻率或 EV 為零。';
    return {note,previous};
  }
  const rows=[v.current,v.peer].filter(Boolean).sort((a,b)=>b.equity-a.equity||a.combo.localeCompare(b.combo));
  v.to=Math.max(v.first,v.second);
  v.from=Math.min(v.first,v.second);
  v.sign=v.first===v.to?1:-1;
  const intro=v.current.priced?n.actor+' 拿這組底牌走到這一步的權重不足 0.005 組。為了核對下注尺寸，這裡補列原解的頻率和 EV，不計入一般範圍圖。':
    cutoff+(v.peer?(v.pinned?'拿你選的手牌，對照打法差最多的另一種花色。':'先看打法差距最大的兩組花色，點選底牌可以在圖上追蹤。'):'這裡只有一組花色達到門檻。');
  const trace=suitTrace(id,v.current.combo);
  return {n,v,rows,intro,story:texture(n,v),cost:differences(n,v),
    previous:trace.previous,groups:nextSteps(trace,v.current)};
}

function choice(n,row,v){
  const selected=v.pinned&&v.current===row;
  return `<button type="button" class="suit-choice" data-pick-suit="${row.combo}" aria-pressed="${selected}">
    <span><b>${inlineCards(face(row.combo))}</b><small>勝率 ${frequencyText(row.equity)}</small></span>
    ${bar(n,row.freq)}
    <strong><i style="--action:${actionColor(n.actions[peak(row)],n)}"></i>${dominant(n,row)}</strong>
    </button>`;
}

function costChart({n,v,rows,cost}){
  const max=Math.max(Math.abs(v.currentGap),Math.abs(v.peerGap));
  const scale=Math.max(.25,Math.ceil(max*4)/4);
  const from=label(n,v.from),to=label(n,v.to);
  const bars=rows.map(row=>{
    const delta=(row===v.current?v.currentGap:v.peerGap)*v.sign;
    const action=n.actions[delta>=0?v.to:v.from];
    const width=50*Math.abs(delta)/scale;
    const short=!delta?'0':(delta>0?'+':'−')+(Math.abs(delta)<.0005?'＜0.001':+Math.abs(delta).toFixed(3));
    return `<div class="edge-row">
      <b>${inlineCards(face(row.combo))}</b>
      <span class="edge-scale"><i ${delta<0?'data-negative':''} style="--action:${actionColor(action,n)};left:${delta<0?50-width:50}%;width:${width}%"></i></span>
      <span>${short}</span></div>`;
  }).join('');
  const near=v.peer&&Math.abs(v.currentGap)>Math.abs(v.peerGap)?v.peer:v.current;
  const far=near===v.current?v.peer:v.current;
  const insight=max<.02?'這兩個動作的 EV 很接近。實戰拿到這手牌，可以先想想兩種打法各自想從哪些牌獲利。':
    v.peer&&Math.min(Math.abs(v.currentGap),Math.abs(v.peerGap))<.02&&max>=.2?
      face(near.combo)+' 的兩種打法只差不到 0.02bb。拿 '+face(far.combo)+' 時，這個選擇就重要得多。':'';
  return `<div class="suit-cost">
    <b>從${from}改成${to}，EV 變多少？</b>
    <div role="img" aria-label="${cost}">${bars}</div>
    <small>中線是 0，向左少賺，向右多賺。兩側各 ${scale}bb。</small>
    ${insight?'<p>'+inlineCards(insight)+'</p>':''}
    ${details(rows,n,cost)}
  </div>`;
}

function details(rows,n,cost){
  return `<details class="suit-values"><summary>比較每個動作的頻率與 EV</summary>
    <table><thead><tr><th>動作</th>${rows.map(r=>'<th>'+inlineCards(face(r.combo))+'</th>').join('')}</tr></thead>
    <tbody>${n.actions.map((a,i)=>`<tr><th><i style="--action:${actionColor(a,n)}"></i>${actionLabel(a,n)}</th>
      ${rows.map(r=>`<td><b>${exact(r.freq[i])}</b><span>${value(r.ev[i])}bb</span></td>`).join('')}</tr>`).join('')}</tbody></table>
    <p>${inlineCards(cost)}</p>
    <small>${precision}${mixNote}</small></details>`;
}

function link(step,content){
  return `<a data-suit-to="${step.id}" href="/study/${step.path}">${content}</a>`;
}

function earlier(step){
  if(!step)return '';
  return `<div class="suit-before">${link(step,inlineCards('← 回看 '+step.label))}<small>${inlineCards(previousStep(step))}</small></div>`;
}

function outcome(step){
  const {row,id}=step;
  if(!row)return missing(step);
  return '勝率 '+frequencyText(row.equity)+' · '+dominant(nodes[id],row);
}
// Keep each separator with the preceding action if the whole route is too long.
function phrases(text,separator){
  const parts=text.split(' '+separator+' ');
  return '<span>'+parts.map((part,i)=>
    '<span>'+inlineCards(part)+(i===parts.length-1?'':' '+separator)+'</span>'
  ).join(' ')+'</span>';
}

function onwardEntry(step){
  const path=phrases(continuation(step),'→');
  const label=outcome(step)+(step.path?' →':'');
  const result=step.row?phrases(label,'·'):'<span>'+inlineCards(label)+'</span>';
  const content=path+' '+result;
  return step.path?link(step,content):'<small>'+content+'</small>';
}

function onward({groups,n,v}){
  if(!groups.length)return '';
  return `<div class="suit-next">
    <b>${inlineCards(face(v.current.combo))} 還會走到哪裡？</b>
    <small>把原本的權重乘上行動頻率，就能估計有多少組會留下來。以下只列有後續資料的行動。</small>
    ${groups.map(g=>`<div class="suit-leg"><strong>${label(n,g.index)}</strong>　${g.ratio}
      ${g.entries.map(onwardEntry).join('')}${g.notes.map(note=>'<p>'+inlineCards(note)+'</p>').join('')}</div>`).join('')}</div>`;
}

export function suitPanel(id,hand,seat,combo){
  const c=context(id,hand,seat,combo);
  if(!c)return '';
  if(c.note)return `<p>${inlineCards(c.note)}</p>${c.switchable?
    '<button type="button" data-actor-side>看 '+nodes[id].actor+' 怎麼打 →</button>':''}${earlier(c.previous)}`;
  const {n,v,rows,story}=c;
  return `<strong>${heading(v)}</strong><small>${c.intro}</small>
    <div class="suit-pair">${rows.map(row=>choice(n,row,v)).join('')}</div>
    ${story?'<p>'+inlineCards(story)+'</p>':''}
    ${costChart(c)}
    ${earlier(c.previous)}${onward(c)}`;
}

export function suitText(id,hand,seat,combo,site,md){
  const c=context(id,hand,seat,combo);
  if(!c)return [];
  const ref=(step,text)=>`[${text}](${site}/${step.path}.md)`;
  const prior=c.previous?[ref(c.previous,'回看 '+c.previous.label)+'　'+previousStep(c.previous)]:[];
  if(c.note)return [c.note,...prior];
  const {n,v,rows,story}=c;
  const table=md(['動作',...rows.map(r=>face(r.combo)+' 頻率與 EV')],
    n.actions.map((a,i)=>[actionLabel(a,n),...rows.map(r=>exact(r.freq[i])+' · '+r.ev[i]+'bb')]));
  const next=c.groups.flatMap(g=>[
    face(v.current.combo)+' '+label(n,g.index)+' 的估計權重　'+g.ratio,
    ...g.entries.map(step=>(step.path?ref(step,step.label):step.label)+'　'+outcome(step)),
    ...g.notes]);
  return [
    '## '+heading(v),c.intro,
    ...rows.map(r=>face(r.combo)+' 勝率 '+frequencyText(r.equity)+'，到達權重 '+weight(r.reach)+'，'+dominant(n,r)+'。'),
    story,c.cost,table,precision+mixNote,...prior,...next
  ].filter(Boolean);
}
