import {actionColors} from './action-colors.js';
import {familyBoards,familyCompare,familySpots} from './family-compare.js';
import {equityNote} from './equity-note.js';
import {classes,handClass} from './hand-classes.js';
import {boardText,inlineCards,optionCards,pct} from './notation.js';
import {rankDraws,shapes} from './postcombo.js';
import {suitDecisions} from './suit-decisions.js';
import nodes from './data.js';
import {share} from './share.js';
import {withDecisions} from './on-demand.js';

const base='https://ai-poker-wizard.app/study/';
const root='compare-flops';
const defaults={axis:'board',spot:'c30-BTN',family:'aceDry',role:'ip',hand:'all',combo:''};
const scope='每個家族只選一張實際翻牌。色條是單一牌面的策略，整組加權平均請看家族報表。';
const bands=[
  ['small','小注','var(--raise-light)'],
  ['large','大注',actionColors.raise],
  ['jam','全下',actionColors.jam],
  ['check','過牌',actionColors.call],
];
const name=(s)=>s.combo?boardText(s.combo):s.hand==='all'?'全範圍':s.hand;
const subject=(r,s)=>s.hand==='all'?r:r.pick;
const byBoard=s=>s.axis==='board';
const key=(r,s)=>byBoard(s)?r.spot.id:r.family.id;
const caption=(r,s)=>byBoard(s)?r.spot.label:r.family.face+' · '+r.family.label;
const checkRate=r=>r.priorCheck>0&&r.priorCheck<.01?(+(100*r.priorCheck).toFixed(2)||'＜0.01')+'%':pct(r.priorCheck);
const rare=r=>r.role==='ip'&&r.priorCheck!=null&&r.priorCheck<.01;
const money=x=>Number(x.toFixed(5))+'bb';
const roleText=r=>r.role==='oop'?r.actor+' 先行':r.status==='no-check'?r.spot.oop+' 未過牌':
  (r.status==='conditional'?'若 ':'')+r.spot.oop+' 過牌後，輪到 '+r.actor;
const statusText={
  missing:'尚無這個決策的資料',conditional:'尚無先行資料，過牌後的策略待確認',
  'no-check':'前手沒有過牌，走不到這裡',blocked:'底牌與公牌重複',
  absent:'這手牌未達收錄門檻',unavailable:'尚無這手牌的資料',
};

export function familyExplorerPath(input={}){
  const {axis,spot,family,role,combo}=Object.assign({},defaults,input);
  const hand=input.hand||(combo?handClass(combo):'all');
  return [root,axis,spot,family,role,hand,...(combo?[combo]:[])].join('/');
}

function state(parts){
  if(!parts||parts.length===1&&parts[0]===root)return {...defaults};
  if(parts[0]!==root||![6,7].includes(parts.length))return null;
  const [,axis,spot,family,role,hand,combo='']=parts;
  if(!['spot','board'].includes(axis)||!['ip','oop'].includes(role)||!spot||!family||
     hand!=='all'&&!classes.includes(hand)||parts.length===7&&(!combo||hand==='all'))return null;
  return {axis,spot,family,role,hand,combo};
}

function split(actions){
  const out={check:0,small:0,large:0,jam:0};
  for(const a of actions)out[a.code==='X'?'check':a.jam?'jam':a.ratio<=.4?'small':'large']+=a.freq;
  return out;
}

function describe(r,s){
  const data=subject(r,s);
  const status=r.status==='ready'?data.status:r.status;
  const ready=status==='ready';
  // Only an unusually rare check needs a closer look at the opponent's
  // weights. Ordinary whole-range views can keep all suit tables compressed.
  const notice=equityNote(r.id,{inspectWeights:rare(r)});
  return {r,data,ready,reason:statusText[status],mix:ready?split(data.actions):null,notice};
}

function selection(s){
  const result=s&&familyCompare(s);
  return result&&{s,chosen:result.current,visible:ordered(result,s)};
}

function view({s,chosen,visible}){
  const rows=visible.map(r=>describe(r,s));
  const current=rows.find(x=>x.r===chosen);
  const peer=counterpart(current,rows,s);
  return {s,current,rows,peer,alternate:variant(current,s),insight:explain(current,peer,s)};
}

function ordered(result,s){
  if(!byBoard(s)){
    const families=[...new Set(pairs.flat().concat(result.byFamily.map(x=>x.family.id)))];
    return result.byFamily.slice().sort((a,b)=>families.indexOf(a.family.id)-families.indexOf(b.family.id));
  }
  const seats=new Map();
  for(const row of result.bySpot){
    const k=row.spot.ip+'/'+row.spot.oop;
    if(!seats.has(k))seats.set(k,[]);
    seats.get(k).push(row);
  }
  return [...seats.values()].flatMap(group=>group.sort((x,y)=>
    Number(x.spot.kind!=='SRP')-Number(y.spot.kind!=='SRP')||x.spot.depth-y.spot.depth));
}

const pairs=[['aceDry','aceWet'],['king','mono'],['pairHigh','pairLow'],['pairHigh','trips'],
  ['run','gap1'],['gap1','gap2'],['jack','small'],['broad','king']];

// Prefer a comparison that changes just one table parameter. Never silently
// substitute a different hand, an unsolved decision or an unreachable check.
function counterpart({r,ready,mix},rows,s){
  if(!ready||rare(r))return null;
  const eligible=rows.filter(x=>x.ready&&!rare(x.r)&&key(x.r,s)!==key(r,s));
  if(byBoard(s)){
    const a=r.spot;
    const same=eligible.filter(({r:{spot:b}})=>a.kind===b.kind&&a.ip===b.ip&&a.oop===b.oop);
    // At identical positions the total can be unchanged while the sizes move.
    const distance=x=>bands.reduce((d,[k])=>d+Math.abs(mix[k]-x.mix[k]),0);
    if(same.length)return same.sort((x,y)=>distance(y)-distance(x))[0];
    return eligible.find(({r:{spot:b}})=>a.depth===b.depth&&a.kind===b.kind&&(a.ip===b.ip||a.oop===b.oop))||
      eligible.find(({r:{spot:b}})=>a.depth===b.depth&&a.ip===b.ip&&a.oop===b.oop);
  }
  for(const pair of pairs){
    const match=pair.includes(r.family.id)&&eligible.find(x=>pair.includes(x.r.family.id));
    if(match)return match;
  }
  return eligible.find(x=>x.r.family.id==='aceDry')||eligible[0];
}

function explain(current,peer,s){
  const {r,data,ready,reason,mix,notice}=current;
  if(!ready)return reason+'。'+(r.pick?.status==='blocked'?
    '換一張翻牌或換底牌的花色，再看同一條行動線。':'空白不代表下注率為零，也不能當成全部過牌。');
  if(notice.thin)return notice.thin;
  if(rare(r))return r.spot.oop+' 在這張翻牌極少過牌。'+r.actor+
    ' 面對的是極少走到這裡的範圍，不能把這個下注率當成平常的打法。';
  if(!peer){
    const group=bands.reduce((a,b)=>mix[a[0]]>=mix[b[0]]?a:b);
    return roleText(r)+'。'+name(s)+' 最常選'+group[1]+'。'+
      (s.hand==='all'?'先找一手會留在過牌範圍的牌，再對照它和整體的分配。':'白線標示整體下注率，色條標示這手牌的打法。');
  }
  const other=peer.r,all=s.hand==='all';
  const label=x=>byBoard(s)?(r.spot.ip===other.spot.ip&&r.spot.oop===other.spot.oop&&r.spot.kind===other.spot.kind?
    x.spot.depth+'bb':x.spot.label):x.family.face;
  const a=label(r),b=label(other),gap=data.bet-peer.data.bet;
  const dEq=data.equity==null||peer.data.equity==null?null:data.equity-peer.data.equity;
  const change=k=>mix[k]-peer.mix[k];
  const size=bands.slice(0,3).reduce((x,y)=>Math.abs(change(x[0]))>=Math.abs(change(y[0]))?x:y);
  const delta=Math.abs(change(size[0]));
  if(!all&&Math.abs(gap)>.05&&gap*(r.bet-other.bet)<0&&Math.abs(r.bet-other.bet)>.02)
    return a+' 和 '+b+' 相比，整體下注更'+(gap>0?'少':'多')+'，'+name(s)+' 卻更'+(gap>0?'常下注':'常過牌')+'。看白線和色條往哪邊移動，就能分開這兩件事。';
  if(Math.abs(gap)<.04&&delta>.08){
    const [big,small]=change(size[0])>0?[current,peer]:[peer,current];
    const less=bands.slice(0,3).sort(([x],[y])=>(big.mix[x]-small.mix[x])-(big.mix[y]-small.mix[y]))[0];
    return a+' 和 '+b+' 的下注率接近。'+label(big.r)+' 的'+size[1]+'占 '+pct(big.mix[size[0]])+
      '，'+label(small.r)+' 只有 '+pct(small.mix[size[0]])+'。後者反而更常選'+less[1]+'，兩邊的過牌率變化很小。';
  }
  if(Number.isFinite(dEq)&&Math.abs(dEq)>.03&&Math.abs(gap)>.05&&gap*dEq<0)
    return (gap>0?a:b)+' 的下注率較高，攤牌權益反而較低。打開兩張勝率圖，比較最強的那一段有多少牌，別只用平均權益決定下注。';
  if(data.bet<.01&&peer.data.bet<.01)return a+' 和 '+b+' 都幾乎全過牌。比較兩邊的勝率圖，找出隨著過牌留下來的強牌。';
  if(Math.abs(gap)<.04)return a+' 和 '+b+' 的下注率相差不到四個百分點。'+
    (all?'選一手牌追蹤，確認哪些手牌也接近。':'下注頻率相近，還要比較過牌的價值和可用的下注尺寸。');
  const high=gap>0?a:b,low=gap>0?b:a;
  const direction=change(size[0])*gap>0;
  return high+' 比 '+low+' 更常下注。'+(direction?'差距最大的是'+size[1]+'，這一段多了 ':'先看'+size[1]+'，這一段反而少了 ')+
    (delta*100).toFixed(1)+' 個百分點。'+(byBoard(s)?'翻前留下的範圍與可用尺寸也可能不同。':'先用同一手底牌檢查，換了牌面後它能向哪些較弱的牌收錢。');
}

// One concrete card can make a flush draw private. Three cards on a
// monotone board alone do not give the player a personal backdoor draw.
function suitNote({r,data},s){
  if(!s.combo)return '';
  const exact=shapes(nodes[r.id],s.hand).find(x=>x.sourceCombo===data.combo);
  if(!exact)return '';
  const board=r.family.board.match(/../g),hole=s.combo.match(/../g);
  const counts=(codes,suit)=>codes.filter(c=>c[1]===suit).length;
  const suit=board.map(c=>c[1]).find(k=>counts([...board,...hole],k)>=3);
  if(!suit)return '手上的牌即使連補兩張同花色，也還湊不滿五張。';
  const what={s:'黑桃',h:'紅心',d:'方塊',c:'梅花'}[suit];
  const amount=['零','一','兩','三'];
  const total='公牌'+amount[counts(board,suit)]+'張'+what+'加上手裡'+amount[counts(hole,suit)]+'張'+what;
  if(exact.flush)return total+'，湊齊五張，已經成花。';
  if(exact.draw)return total+'，已有四張，是同花聽牌。再一張'+what+'就成花。';
  if(exact.back)return total+'，只有三張。轉牌和河牌都要發'+what+'，才能補成後門同花。';
  return '手裡沒有'+what+'。即使接下來連發兩張'+what+'，也只能用五張公牌組成同花。';
}

function handNote(row,s){
  const {r,ready,data}=row;
  if(!ready||s.hand==='all')return '';
  const {made,next}=rankDraws(r.family.board,s.hand);
  const diff=data.bet-r.bet;
  const chance=next.length?'。下一張 '+next.join(' 或 ')+' 能補順':'';
  const rank=name(s)+' 只看點數是'+made+chance+'。';
  const change=Math.abs(diff)<.01?'下注率跟整體範圍很接近。':
    '下注率比整體範圍'+(diff>0?'高':'低')+' '+Math.abs(100*diff).toFixed(1)+' 個百分點。';
  return rank+suitNote(row,s)+change;
}

// A shortcut among same-class hands is a reading aid. It never changes
// the selected stake, the betting line or the cards on the board.
function variant({r,data,ready},s){
  if(!s.combo||!ready)return null;
  const check=r.actions.findIndex(a=>a.code==='X');
  if(check===-1)return null;
  const oneCard=s.combo.match(/../g);
  let best=null;
  for(const {combo,freq} of suitDecisions(r.id,s.hand)){
    if(combo===data.combo||s.hand[2]!=='s'&&!oneCard.some(c=>combo.includes(c)))continue;
    const bet=1-freq[check],gap=Math.abs(bet-data.bet);
    if(gap<.15||best&&gap<=best.gap)continue;
    best={combo,gap,caption:'換成 '+boardText(combo)+'，下注 '+pct(bet)};
  }
  return best;
}

const subjectName=s=>s.hand==='all'?name(s):name(s)+' · '+(s.combo?'指定花色':'所有已收錄花色');
const prior=({r,notice})=>!notice.thin&&r.role==='ip'&&r.priorCheck!=null&&r.status!=='no-check'?
  r.spot.oop+' 過牌率 '+(r.priorCheck===0&&r.status==='ready'?'接近 0%':checkRate(r))+'，'+r.actor+' 面對過牌。':roleText(r)+'。';
const reportLine='每列的百分比以該決策為分母。小注為底池四成以內，大注超過四成，全下另列。';
const exact=a=>a.jam?'全下 '+a.bb+'bb':a.label;
const link=(title,path)=>'['+title+']('+base+path+'.md)';
const detailLinks=({r,ready},s)=>[
  ...(r.equityPath&&ready?[[s.hand==='all'?'兩家勝率圖':'看這手牌的勝率圖',r.equityPath]]:[]),
  ...(r.spotPath?[['完整範圍',s.hand==='all'?'spot/'+r.id:r.spotPath]]:[]),
  ...(r.reportPath?[['家族加權報表',r.reportPath]]:[]),
];

function decisionText(row,s){
  const {r,data,ready,reason}=row;
  if(!ready)return reason+'。空白不代表過牌率為 100%。';
  return subjectName(s)+'　下注率 '+pct(data.bet)+(data.equity==null?'':'　攤牌權益 '+pct(data.equity))+
    (s.hand==='all'?'':'　整體下注率 '+pct(r.bet)+'　到達權重 '+Number(data.reach.toFixed(5))+' 組');
}

function rowText(row,s,alreadyShown){
  const {r,data,ready,notice}=row;
  const lines=['### '+caption(r,s)+' · '+roleText(r),r.spot.history+'。底池 '+r.spot.pot+'bb。'+prior(row),decisionText(row,s)];
  if(ready)lines.push(data.actions.map(a=>'- '+exact(a)+'　'+pct(a.freq)+
    (a.ev==null?'':'　EV '+money(a.ev))).join('\n'));
  if(!alreadyShown){
    if(notice.text)lines.push(notice.text);
    else if(rare(r)&&ready)lines.push('這一列只看極少出現的過牌，請勿直接外推。');
  }
  const links=detailLinks(row,s).map(([label,path])=>link(label,path));
  if(links.length)lines.push(links.join(' · '));
  return lines.join('\n\n');
}

export function familyExplorerText(parts){
  const selected=selection(state(parts));
  if(!selected)return null;
  const {current,s,rows,insight,alternate}=view(selected),{r}=current;
  return ['# 翻牌實例對照 · '+r.family.face+' · '+r.spot.label,
    '單挑 ChipEV。'+scope,prior(current)+decisionText(current,s),handNote(current,s)+insight,
    ...(current.ready&&current.notice.replay?[current.notice.replay]:[]),
    ...(alternate?[link(alternate.caption,familyExplorerPath({...s,combo:alternate.combo}))]:[]),
    '## '+(byBoard(s)?'固定 '+r.family.face+'，換對局':'固定 '+r.spot.label+'，換翻牌'),
    reportLine+(s.role==='ip'?'後行玩家的策略只適用於前手已過牌時。':'只看先行玩家剛拿到翻牌的決策。'),
    ...(s.hand==='all'?[]:['選手牌時按已收錄花色組合的到達權重計算。單一組合到達權重低於 0.5% 時不顯示。EV 只比較同一決策內的選項，細微差距可能來自收斂或取整。']),
    ...rows.map(row=>rowText(row,s,row===current&&row.ready)),
    '[重開這組比較]('+base+familyExplorerPath(s)+')'].join('\n\n');
}


const reversed=c=>c.slice(2)+c.slice(0,2);
function choices(hand){
  const order='shdc',rows=[];
  for(const suit of order)for(const second of order){
    if(hand.length===2?order.indexOf(suit)>=order.indexOf(second):(hand[2]==='s')!==(suit===second))continue;
    rows.push(hand[0]+suit+hand[1]+second);
  }
  return rows;
}

function options(rows,current){
  return rows.map(([id,label,disabled])=>`<option value="${id}" ${disabled?'disabled':''} ${id===current?'selected':''}>${optionCards(label)}</option>`).join('');
}
const tab=(field,key,title,chosen)=>`<button type="button" data-fx-${field}="${key}" aria-pressed="${key===chosen}">${title}</button>`;
const select=(key,title,items,value)=>`<select data-fx-select="${key}" aria-label="${title}">${options(items,value)}</select>`;
const axisTitle=s=>byBoard(s)?'固定翻牌':'固定對局';

function tools(s){
  const pinned=byBoard(s)?'family':'spot';
  const items=byBoard(s)?familyBoards.map(b=>[b.id,b.face+'　'+b.label]):familySpots.map(a=>[a.id,a.label]);
  const quick=['all','QQ','AKs','98s'];
  const hands=[['','其他底牌',true],...classes.map(h=>[h,h])];
  let combo='';
  if(s.hand!=='all'){
    const variants=choices(s.hand);
    const pick=s.combo&&!variants.includes(s.combo)?reversed(s.combo):s.combo;
    combo=select('combo','選擇底牌花色',[['','不分花色'],...variants.map(c=>[c,boardText(c)])],pick);
  }
  return `<div class="fx-tools">
    <div class="fx-tabs" role="group" aria-label="比較方向">
      ${tab('axis','board','同牌面，換對局',s.axis)}${tab('axis','spot','同對局，換翻牌',s.axis)}
    </div>
    <label class="fx-pin"><span>${axisTitle(s)}</span>${select(pinned,axisTitle(s),items,s[pinned])}</label>
    <div class="fx-tabs fx-role" role="group" aria-label="行動順序">
      ${tab('role','oop','先行 OOP',s.role)}${tab('role','ip','過牌後 IP',s.role)}
    </div>
  </div>
  <div class="fx-options" role="group" aria-label="指定底牌">
    <span>追蹤底牌</span>
    <div class="fx-quick">${quick.map(h=>tab('hand',h,h==='all'?'全範圍':h,s.hand)).join('')}</div>
    <div class="fx-choose">${select('hand','選擇任意底牌',hands,quick.includes(s.hand)?'':s.hand)}${combo}</div>
  </div>`;
}

function cards(board){
  return `<span class="fx-cards" aria-label="${boardText(board)}">${board.match(/../g).map(c=>
    `<span class="ink-${c[1]}" aria-hidden="true"><b>${c[0]}</b><i>${boardText(c[1])}</i></span>`).join('')}</span>`;
}

const note=({r,notice})=>rare(r)&&r.status==='ready'?'<em>罕見過牌</em>':notice.replay?'<em>權益重算</em>':'';
const dot=color=>`<i aria-hidden="true" style="background:${color}"></i>`;
const color=a=>a.jam?actionColors.jam:a.code==='X'?actionColors.call:a.ratio<=.4?'var(--raise-light)':actionColors.raise;
function legend(s){
  return `<div class="fx-legend">${bands.map(([,label,shade])=>`<span>${dot(shade)}${label}</span>`).join('')}
    ${s.hand==='all'?'':'<span class="fx-key">整體下注率</span>'}</div>`;
}

// All bars start at zero on the left. Folding the layers over one another
// keeps the 100% scale fixed while a new combo animates into place.
function track({r,data,mix},s){
  const mark=s.hand==='all'?'':`<i class="fx-mark" style="left:clamp(1px,${100*r.bet}%,100% - 1px)"></i>`;
  const bars=[[data.bet,actionColors.jam],[data.bet-mix.jam,actionColors.raise],[mix.small,'var(--raise-light)']];
  return `<span class="fx-track" aria-hidden="true">${bars.map(([v,c])=>
    `<i class="fx-fill" style="background:${c};transform:scaleX(${Math.max(0,Math.min(1,v))})"></i>`).join('')}${mark}</span>`;
}

function line(x,output){
  const {s,current}=output,{r,ready,data,reason,mix}=x;
  const a=r.spot;
  const content=byBoard(s)?
    `<strong>${a.depth}bb · ${a.ip} × ${a.oop}</strong><small>${a.kind} · ${r.actor} 行動${note(x)}</small>`:
    `<strong>${inlineCards(r.family.face)}</strong><small>${r.family.label}${note(x)}</small>`;
  const hint=ready?bands.map(([k,v])=>v+' '+pct(mix[k])).join('、'):reason;
  const labelled=caption(r,s)+'，'+roleText(r)+'，'+name(s)+'，'+(ready?'下注率 '+pct(data.bet)+'，':'')+hint;
  const unavailable=r.status!=='ready'?{missing:'待收錄',conditional:'待確認','no-check':'無過牌'}[r.status]:
    r.pick?.status==='blocked'?'公牌阻擋':'未收錄';
  return `<button class="fx-row" type="button" data-fx-row="${key(r,s)}" aria-pressed="${x===current}" aria-label="${labelled}">
    <span class="fx-cell">${content}</span>
    ${ready?track(x,s)+`<span class="fx-rate">${pct(data.bet)}</span>`:`<span class="fx-empty">${unavailable}</span>`}
    <svg aria-hidden="true" width="14" height="16" viewBox="0 0 14 16"><path d="m5 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>
  </button>`;
}

function list(output,compact){
  const {s,rows}=output;
  return `<section class="fx-list" aria-label="逐列比較">
    <div class="fx-guide"><div><b>${byBoard(s)?'對局':'翻牌'}</b><button type="button" data-fx-compact aria-pressed="${compact}">${compact?'展開解說':'只看色條'}</button><span>${inlineCards(name(s))} 下注率</span></div>${legend(s)}</div>
    ${rows.map(x=>line(x,output)).join('')}
    <p class="fx-foot">${scope}小注不超過四成池，大注超過四成池，全下另列。</p>
  </section>`;
}

function details({r,data,ready},s){
  if(!ready)return '';
  const picked=s.hand!=='all';
  const check=data.actions.find(a=>a.code==='X');
  const note=picked?'到達權重 '+Number(data.reach.toFixed(4))+' 組。比較同一手牌相對過牌的 EV 差，細微差距可能來自求解收斂。':'';
  const sizes=data.actions.map(a=>{
    const delta=picked&&check&&a!==check&&Number.isFinite(a.ev)&&Number.isFinite(check.ev)?a.ev-check.ev:null;
    const label=delta==null?'—':(delta>0?'+':'')+money(delta);
    return `<tr><th scope="row">${dot(color(a))}${exact(a)}</th><td>${pct(a.freq)}</td>${picked?`<td>${label}</td>`:''}</tr>`;
  });
  return `<details class="fx-details"><summary>逐個尺寸看頻率${picked?'與 EV 差':''}</summary>
    <div class="fx-basis">${r.spot.history}。翻牌底池 ${r.spot.pot}bb，雙方各剩 ${r.spot.behind}bb。</div>
    <table><thead><tr><th>行動</th><th>頻率</th>${picked?'<th>比過牌</th>':''}</tr></thead>
    <tbody>${sizes.join('')}</tbody></table>
    <p>${note}小注不超過四成池，全下單獨計算。</p>
  </details>`;
}

function guide(output){
  const {s,current,peer,insight,alternate}=output,{r,data,ready}=current;
  const head=`<div class="fx-lead">
    ${cards(r.family.board)}
    <div><small>${r.family.label} · ${r.spot.kind}</small>
      <h2>${r.spot.depth}bb　${r.spot.ip} × ${r.spot.oop}</h2>
      <p>${roleText(r)}</p></div>
  </div>`;
  const low=!current.notice.thin&&r.role==='ip'&&r.priorCheck!=null&&r.priorCheck<.1&&r.status==='ready';
  const warning=(low?prior(current):'')+current.notice.replay;
  const rate=warning?`<p class="fx-rare">${warning}</p>`:'';
  const stats=!ready?'':`<div class="fx-stats"><span>${inlineCards(name(s))} 下注 <strong>${pct(data.bet)}</strong></span>
    ${data.equity==null?'':`<span>攤牌權益 <strong>${pct(data.equity)}</strong></span>`}</div>
    ${track(current,s)}
    <div class="fx-parts">${bands.map(([k,label,c])=>`<span>${dot(c)}${label} <b>${pct(current.mix[k])}</b></span>`).join('')}</div>`;
  const peerButton=!peer?'':`<button type="button" class="fx-peer" data-fx-peer="${key(peer.r,s)}">
    對照 ${inlineCards(caption(peer.r,s))} <span>→</span></button>`;
  const more=detailLinks(current,s).map(([label,path])=>`<a href="/study/${path}">${label} ↗</a>`).join('');
  const selected=handNote(current,s);
  const alternateButton=alternate?`<button type="button" class="fx-alt" data-fx-variant="${alternate.combo}">${inlineCards(alternate.caption)} →</button>`:'';
  return `<aside class="fx-read" aria-label="目前選擇" tabindex="-1">
    <div class="fx-focus" aria-live="polite">${head}${stats}${rate}</div>
    <div class="fx-clue">${selected?`<p>${inlineCards(selected)}</p>`:''}${alternateButton}<p>${inlineCards(insight)}</p>${peerButton}</div>
    ${details(current,s)}
    ${more?`<div class="fx-links">${more}</div>`:''}
  </aside>`;
}

function paint(el,output,compact=false){
  const {s}=output;
  const opened=el.querySelector('.fx-details')?.open;
  const prev=new Map();
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const row of el.querySelectorAll('[data-fx-row]')){
      prev.set(row.dataset.fxRow,Array.from(row.querySelectorAll('.fx-fill'),bar=>bar.style.transform));
    }
  }
  el.innerHTML=`<section class="fx">
    <header class="fx-title"><h1>翻牌實例對照</h1><span>單挑 · ChipEV</span></header>
    <p class="fx-intro">每組一張翻牌，點一列看下注尺寸。</p>
    ${tools(s)}
    <div class="fx-body" data-dense="${compact}">${guide(output)}${list(output,compact)}</div>
    ${share(familyExplorerPath(s))}
  </section>`;
  if(opened&&el.querySelector('.fx-details'))el.querySelector('.fx-details').open=true;
  for(const row of el.querySelectorAll('[data-fx-row]')){
    const from=prev.get(row.dataset.fxRow);
    if(!from)continue;
    row.querySelectorAll('.fx-fill').forEach((bar,i)=>{
      if(from[i]&&from[i]!==bar.style.transform)bar.animate(
        [{transform:from[i]},{transform:bar.style.transform}],{duration:220,easing:'cubic-bezier(.22,.68,.32,1)'});
    });
  }
}

export function familyExplorer(el,parts){
  let shown,requested,compact=false;
  // Until the new rows arrive, keep both selections. Labels describe the
  // visible chart, while another control refines the pending request. A
  // failed request clears aria-busy, so subsequent edits use the visible view.
  const current=()=>el.hasAttribute('aria-busy')?requested:shown.s;
  function load(next,focus,show=false){
    const selected=selection(next);
    if(!selected){
      el.innerHTML='<p class="quiet">找不到這組對照。<a href="/study/compare-flops">回到翻牌實例</a></p>';
      return;
    }
    requested=next;
    const ids=next.hand==='all'?[]:selected.visible.map(r=>r.id).filter(Boolean);
    return withDecisions(el,ids,()=>{
      shown=view(selected);
      if(show)compact=false;
      paint(el,shown,compact);
      if(focus)el.querySelector(focus)?.focus({preventScroll:true});
      if(show&&window.matchMedia('(max-width:850px)').matches){
        const row=el.querySelector('[data-fx-row][aria-pressed="true"]');
        // The legend wraps with the viewport width and the selected suits.
        row.style.scrollMarginTop=Math.ceil(el.querySelector('.fx-guide').getBoundingClientRect().height)+'px';
        row.scrollIntoView({block:'start'});
      }
    });
  }
  function change(field,value,focus,show){
    if(!value)return;
    const next={...current(),[field]:value};
    if(field==='hand')next.combo='';
    load(next,focus,show);
  }
  el.onchange=e=>{
    const k=e.target.dataset.fxSelect;
    if(!k)return;
    const next=e.target.value;
    // Until the whole axis is ready, the label must match the visible bars.
    e.target.value=e.target.querySelector('[selected]').value;
    change(k,next,'[data-fx-select="'+k+'"]');
  };
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const {fxRow,fxPeer,fxHand,fxAxis,fxRole}=b.dataset;
    if(b.hasAttribute('data-fx-compact')){
      compact=!compact;
      load(current(),'[data-fx-compact]');
    }else if(b.dataset.fxVariant)change('combo',b.dataset.fxVariant,'.fx-read');
    else if(fxRow||fxPeer){
      const small=window.matchMedia('(max-width:850px)').matches;
      change(byBoard(shown.s)?'spot':'family',fxRow||fxPeer,small||fxPeer?'.fx-read':'[data-fx-row][aria-pressed="true"]',true);
    }else if(fxHand)change('hand',fxHand,'[data-fx-hand="'+fxHand+'"]');
    else if(fxAxis)change('axis',fxAxis,'[data-fx-axis="'+fxAxis+'"]');
    else if(fxRole)change('role',fxRole,'[data-fx-role="'+fxRole+'"]');
  };
  return load(state(parts));
}
