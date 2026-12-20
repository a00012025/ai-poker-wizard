import {handFrequency} from './hand-classes.js';
import catalogue from './solutions.json' with {type:'json'};
import nodes from './data.js';
import {actionShares,actionKind,decisionKey,lineKey,lineName,handOptions} from './strategy-profile.js';
import {withDecisions} from './on-demand.js';
import {actionColors} from './action-colors.js';
import {selectControl,seats} from './pair-grid.js';
import {events,historyText} from './notation.js';
import {approximate,pct,actionLabel,renderEvidence} from './evidence.js';
import {share} from './share.js';

const base='https://ai-poker-wizard.app/study/';
const defaultSpot={id:'k11969-BTN',metric:'enter'};
export const bountyPath=({id,hand,metric})=>['bounty',id,hand||'all',metric].join('/');
const labels={enter:'進池',raise:'非全下加注',jam:'全下',call:'跟注',fold:'棄牌'};
const formats={regular:'一般賽',knockout:'PKO'};
const types={ASYMMETRIC_NEAR:'碼量相近',ASYMMETRIC_FAR:'碼量分散',ASYMMETRIC_BIGSTACK:'大碼集中'};
const unit=n=>n.field+' 人賽 · '+(n.left===n.field?'開賽':n.left===8?'決賽桌 8 人':'剩 '+n.left+' 人');

export function bountyTable(field,{stacks,shape}){
  const average=stacks.reduce((sum,x)=>sum+x,0)/stacks.length;
  const even=stacks.every(s=>s===stacks[0]);
  const band=field+' 人 · '+average+'bb';
  const name=even?'全桌 '+average+'bb':(types[shape]||'非等碼')+' · '+stacks.slice(5).join(' / ');
  // Sorting is only for finding a rotation. Pairing a control uses seat order.
  const distribution=field+'/'+[...stacks].sort((a,b)=>a-b).join('/');
  return {name,band,average,distribution,field,stacks,shape};
}

// The standard categories cover heads-up responses. A third player can
// face the same final size behind different opens or intervening callers.
function bountyLine(n){
  return lineKey(n)??'multi-'+n.actor+'-'+events(n).filter(e=>e.code!=='F')
    .map(e=>e.seat+e.code).join('.');
}

function order(line){
  if(line.startsWith('multi-'))return 22;
  const [seat,opener]=line.split('-');
  if(!opener)return seats.indexOf(seat);
  if(opener==='BB3'||opener==='BTN4')return opener==='BB3'?20:21;
  return 8+(opener==='limp'?7:seats.indexOf(opener));
}

// A category (e.g. BTN facing a non-all-in 3bet) determines the timeline.
// Only an identical action history qualifies for the control in a given row.
function catalogueIndex(){
  const groups=new Map(),regular=new Map(),byId=new Map(),tables=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(!n.board&&n.mode==='ICM')regular.set(decisionKey(n),id);
  }
  for(const {gametype,mode,field,remaining:left,solutions} of catalogue){
    if(mode!=='PKO')continue;
    for(const s of solutions){
      const key=field+'/'+s.stacks;
      if(!groups.has(key))groups.set(key,{...bountyTable(field,s),slots:[]});
      const group=groups.get(key);
      const slot={field,left,lines:new Map()};
      group.slots.push(slot);
      tables.set(gametype+'/'+s.stacks,{group,slot});
    }
  }
  for(const [id,n] of Object.entries(nodes)){
    if(n.mode!=='PKO'||n.board)continue;
    const line=bountyLine(n);
    const table=tables.get(n.gametype+'/'+n.stacks);
    if(!table)continue;
    const {group,slot}=table;
    const pair=regular.get(decisionKey(n,n.gametype.replace('ICMPKO','ICM')));
    const record={id,line,pair,left:slot.left,group};
    slot.lines.set(line,record);
    byId.set(id,record);
  }
  const choices=[...groups.values()].filter(g=>g.slots.some(t=>t.lines.size))
    .sort((a,b)=>b.field-a.field||a.average-b.average||a.shape.localeCompare(b.shape)||a.stacks[5]-b.stacks[5]);
  for(const g of choices){
    g.slots=g.slots.filter(t=>t.lines.size).sort((a,b)=>b.left-a.left);
  }
  return {choices,byId};
}
let cache;
const index=()=>cache??=catalogueIndex();
function metrics(line){
  if(line.endsWith('-jam'))return {call:labels.call,fold:labels.fold};
  const opening=!line.includes('-');
  const call=line==='SB'?'補盲':line==='BB-limp'?'過牌':'跟注';
  const result={...labels,call};
  if(!opening)delete result.enter;
  if(opening&&line!=='SB')delete result.call;
  if(line==='BB-limp')delete result.fold;
  return result;
}

function possible(row){
  const actions=[...nodes[row.id].actions,...(nodes[row.pair]?.actions||[])];
  return Object.fromEntries(Object.entries(metrics(row.line)).filter(([key])=>
    key==='enter'||actions.some(a=>actionKind(a)===key)));
}

function sample(id,hand,metric){
  if(!id)return null;
  const n=nodes[id],parts=actionShares(n,hand);
  const available=metric==='enter'||n.actions.some(a=>actionKind(a)===metric);
  const approx=!!hand&&!!parts&&!n.hands[hand];
  const value=!parts||!available?null:metric==='enter'?1-parts.fold:Math.min(1,parts[metric]);
  const label=value==null?(available?'無樣本':'無此行動'):(approx?'約 ':'')+pct(value);
  return {id,n,parts,value,approx,label};
}

function decision({id,line}){
  if(line.startsWith('multi-'))return historyText(nodes[id]);
  const n=nodes[id],last=events(n).filter(e=>e.code!=='F').at(-1);
  if(!last)return n.actor+' 首入池';
  if(last.code==='C')return lineName(line);
  const level=line.includes('BB3')?'3bet ':line.includes('BTN4')?'4bet ':'';
  const size=last.code==='RAI'?'':last.code.slice(1)+'bb';
  return n.actor+' 對 '+last.seat+' '+level+(last.jam?'全下 ':level?'':'開到 ')+size;
}

function rotations({group,current,n,line,metric,hand}){
  if(current.left!==8||!current.pair)return [];
  const results=[];
  for(const peer of index().choices){
    if(peer===group||peer.distribution!==group.distribution)continue;
    const slot=peer.slots.find(t=>t.left===8);
    if(!slot)continue;
    function add(keep,other){
      const row=slot.lines.get(other);
      if(!row?.pair||!Object.hasOwn(metrics(other),metric))return;
      const target=nodes[row.id];
      if(keep==='seat'&&target.line[0]!==n.line[0])return;
      results.push({id:row.id,pair:row.pair,keep,hand,metric,n:target});
    }
    add('seat',line);
    // Only first-in decisions can follow the same stack to a different seat.
    const sameStack=seats[peer.stacks.indexOf(n.depth)];
    if(!line.includes('-')&&sameStack!==n.actor&&sameStack!=='BB'&&
      peer.stacks.filter(d=>d===n.depth).length===1)add('stack',sameStack);
  }
  return results;
}

// Find the exact controls and seat rotations without looking at a single hand.
function selection(parts){
  if(parts.length!==4||parts[0]!=='bounty')return null;
  const [,id,key,metric]=parts,record=index().byId.get(id);
  if(!record||!Object.hasOwn(metrics(record.line),metric)||key!=='all'&&!Object.hasOwn(handOptions,key))return null;
  const hand=key==='all'?'':key;
  const {group,line}=record;
  const series=group.slots.map(({field,left,lines})=>{
    const r=lines.get(line);
    return {field,left,id:r?.id,pair:r?.pair};
  });
  const current=series.find(row=>row.id===id);
  if(!current)return null;
  const slot=group.slots.find(t=>t.left===current.left);
  const lines=Object.fromEntries([...slot.lines.values()].sort((a,b)=>order(a.line)-order(b.line))
    .map(r=>[r.line,decision(r)]));
  const n=nodes[id];
  const folded=new Set(events(n).filter(e=>e.code==='F').map(e=>e.seat));
  const prizes=seats.flatMap((seat,i)=>folded.has(seat)||!Number.isFinite(n.bounties?.[i])?[]:[[seat,n.bounties[i]]]);
  // Preserve older links even when the chosen action isn't in either tree.
  const action=metrics(line)[metric];
  const v={line,lines,id,group,metric,hand,series,current,action,n,folded,prizes,
    actions:{...possible(record),[metric]:action}};
  return {...v,rotations:rotations(v)};
}

function measured(v){
  const {hand,metric}=v;
  const read=r=>({...r,knockout:sample(r.id,hand,metric),regular:sample(r.pair,hand,metric)});
  const series=v.series.map(read);
  const current=series.find(r=>r.id===v.id);
  const timeline=series.filter(r=>r.knockout?.value!=null||r.regular?.value!=null).length>1;
  return {...v,series,current,timeline,rotations:v.rotations.map(read)};
}

export function bountyView(parts){
  const chosen=selection(parts);
  return chosen&&measured(chosen);
}

const reminder=v=>!v.current.regular?
  '對照需要相同的賽事人數、階段、各席碼量及先前的下注尺寸。缺少對照時以「—」表示，不能當作 0%。':
  v.current.left===8?'決賽桌只剩這八位玩家。一般賽和 PKO 逐席配對籌碼與先前的下注尺寸，兩邊走到這裡的範圍和可選尺寸仍可能不同。'+(v.timeline?'決賽桌之前，兩場比賽的場外籌碼分布也會不同。':''):
  '對照時固定賽事人數、剩餘人數、八家起始碼量和先前的下注尺寸。場外籌碼分布、先前的範圍和可選尺寸可能不同，差距不能全歸因於賞金。';
function notes({current,timeline,series,rotations}){
  const shown=(timeline?series:[current]).concat(rotations);
  const rounded=shown.some(r=>r.knockout?.approx||r.regular?.approx);
  const hint=rounded?'手牌頻率前標有「約」時，該格缺少逐手明細，以 5 個百分點為一格估算。':'';
  return '跟全下歸入跟注。差距先計算再四捨五入。'+hint+'EV 只在各自的決策內比較。';
}
const diff=(a,b)=>Math.abs(a-b)*100;
const pushFold=row=>[row.regular,row.knockout].every(s=>s&&
  s.n.actions.some(a=>actionKind(a)==='jam')&&s.n.actions.every(a=>['fold','jam'].includes(actionKind(a))));
function observation({current,hand,action,metric,n,line}){
  const {knockout:k,regular:r}=current;
  const who=n.actor+(hand?' 拿 '+hand:'');
  if(!r)return '一般賽未收錄相同尺寸的行動線，這裡只列出 PKO 的策略。';
  if(!k.parts||!r.parts)return '這手牌在其中一邊沒有到達這裡的樣本。先回到前一步，看看它是否已經換了打法。';
  if(k.value==null&&r.value==null&&pushFold(current))return '兩邊的解都只有棄牌或全下。想比較進池的範圍，直接看全下頻率即可。';
  if(k.value==null||r.value==null)return '至少一邊沒有提供這個行動。可以從下方的尺寸分配，查看這個解允許哪些選擇。';
  const gap=diff(k.value,r.value);
  if(hand&&!k.approx&&!r.approx&&metric==='enter'&&k.value===1&&r.value===1){
    const pure=s=>amounts(s,hand).find(a=>a.mix===1)?.name;
    const before=pure(r),after=pure(k);
    if(before&&after&&before!==after)return who+'，兩邊都會進池，差在怎麼進。一般賽'+before+'，PKO 則'+after+'。';
  }
  if(gap===100&&hand&&!k.approx&&!r.approx){
    const usual=s=>s.parts.fold===1?'蓋牌':s.parts.call===1?(n.actor==='SB'&&!n.line[0].includes('R')?'補盲':n.line[0].includes('R')?'跟注':'過牌'):s.parts.jam===1?'全下':s.parts.raise===1?'加注':'混合多種打法';
    const last=events(n).filter(e=>e.jam).at(-1);
    const note=last&&n.stacks[seats.indexOf(last.seat)]>n.depth&&metric==='call'?
      '先往前看，'+last.seat+' 的全下範圍換了哪些牌？':'';
    return who+'，在一般賽會'+usual(r)+'，換成 PKO 就會'+usual(k)+'。'+note;
  }
  const delta=!gap?'兩邊都是 '+k.label:gap<.05?'兩者相差不到 0.05 個百分點':'PKO 比一般賽'+(k.value>r.value?'高':'低')+'約 '+Number(gap.toFixed(1))+' 個百分點';
  const main=who+' 的'+action+'頻率，'+delta+'。';
  const shifts=Object.keys(k.parts).filter(key=>key!==metric&&!(metric==='enter'&&key==='fold'))
    .map(key=>[key,k.parts[key]-r.parts[key]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const [key,x]=shifts[0];
  if(Math.abs(x)<.01||k.n.actions.length<3&&r.n.actions.length<3)return main;
  const label=metrics(line)[key]||labels[key];
  return main+'把其他行動拆開看，變化最大的是'+label+'，從一般賽的 '+pct(r.parts[key])+' 變成 PKO 的 '+pct(k.parts[key])+'。';
}

function amounts(s,hand){
  if(!s?.parts)return [];
  const {n}=s;
  const freq=hand&&(handFrequency(hand,n.hands[hand])||approximate(n,hand));
  return n.actions.map((a,i)=>({
    name:actionLabel(a,n),key:actionKind(a),mix:hand?freq[i]:a.freq,ev:hand?n.hands[hand]?.ev[i]:undefined
  }));
}
const summary=v=>v.n.actor+' '+v.n.depth+'bb · '+(v.hand||'全範圍')+' · '+v.action;
const stacks=v=>seats.map((seat,i)=>seat+' '+v.n.stacks[i]+'bb').join('、');
const caption=(row,fmt)=>row[fmt]?.label||'—';
const fixed=v=>v.n.line[0].includes('R')?'每個階段取對應的行動類型。換階段時，請先確認前面的加注尺寸。':'';

const prizeText=v=>v.prizes.map(([seat,amount])=>seat+' '+amount+'bb').join('、');
const prizeNote='只有淘汰對手才拿得到賞金。這是解庫折算的價值，不會增加底池或可下注的籌碼。';
function coverage({n,folded}){
  const live=seats.filter(s=>s!==n.actor&&!folded.has(s));
  const depth=s=>n.stacks[seats.indexOf(s)];
  const covered=live.filter(s=>depth(s)<=n.depth);
  const threat=live.filter(s=>depth(s)>=n.depth);
  const names=list=>list.map(s=>s+' '+depth(s)+'bb').join('、');
  const others=live.length>2?'其餘 '+live.length+' 家':names(live);
  if(live.every(s=>depth(s)===n.depth))return '每位對手都跟 '+n.actor+' 等碼。打光時，雙方都有機會淘汰對方。';
  if(!threat.length)return '若打光，'+n.actor+' 能淘汰 '+others+'，輸了仍有籌碼。';
  if(!covered.length)return n.actor+' 無法淘汰 '+others+'。打光時，只有對方有機會拿到賞金。';
  if(live.length>2)return '還有 '+live.length+' 家對手。若打光，'+n.actor+' 有機會淘汰其中 '+covered.length+' 家，有 '+threat.length+' 家能淘汰 '+n.actor+'。';
  return '若打光，'+n.actor+' 能淘汰 '+names(covered)+'。能淘汰 '+n.actor+' 的對手是 '+names(threat)+'。';
}

function rotationTitle({n},r){
  if(r.keep==='stack')return '固定 '+n.depth+'bb，'+n.actor+' → '+r.n.actor;
  return '固定 '+n.actor+'，'+n.depth+'bb'+(r.n.depth===n.depth?'':' → '+r.n.depth+'bb');
}
const blindStacks=n=>'SB '+n.stacks[6]+'bb · BB '+n.stacks[7]+'bb';
const values=r=>'一般賽 '+caption(r,'regular')+'　PKO '+caption(r,'knockout');

function rotationNote(v){
  const peer=v.rotations.find(r=>r.keep==='seat');
  const stack=v.rotations.find(r=>r.keep==='stack');
  const diff=row=>row.knockout.value-row.regular.value;
  const deep=n=>Math.max(...n.stacks.slice(6));
  if(peer&&v.line==='BTN'&&!v.hand&&v.metric==='enter'&&
    [v.n,peer.n].every(n=>n.depth>deep(n))&&diff(v.current)*diff(peer)<0&&
    [v.current,peer].every(r=>Math.abs(diff(r))>=.005)){
    const gap=r=>(diff(r)>0?'高 ':'低 ')+Number((100*Math.abs(diff(r))).toFixed(1))+' 個百分點';
    const main='兩桌的 BTN 都能淘汰雙盲。相較一般賽，PKO 進池率卻從'+gap(v.current)+'變成'+gap(peer)+'。';
    const forced=[v.current,peer].filter(pushFold);
    if(forced.length===1){
      const n=forced[0].knockout.n;
      return main+'雙盲只剩 '+n.stacks[6]+'bb 和 '+n.stacks[7]+'bb 的那桌，兩個解都只提供棄牌或有效全下到 '+deep(n)+'bb。';
    }
    return main+'比較兩邊全下與小加注的分配，再看對手各有多少籌碼。';
  }
  if(stack){
    const behind=n=>7-seats.indexOf(n.actor);
    return '固定 '+v.n.depth+'bb，從 '+v.n.actor+' 換到 '+stack.n.actor+'，身後要面對的對手從 '+behind(v.n)+' 家變成 '+behind(stack.n)+' 家。';
  }
  return '比較'+(v.hand||'全範圍')+'的'+v.action+'頻率。換座後，留意尚未行動的玩家和誰能淘汰誰。';
}

export function bountyText(parts){
  const v=bountyView(parts);
  if(!v)return null;
  const {current,series,hand}=v;
  const doc=['# PKO 和一般賽的翻前範圍 · '+summary(v),unit(current),stacks(v),historyText(v.n),
    coverage(v),values(current),observation(v)];
  if(v.prizes.length)doc.push('PKO 賞金折算（仍在局中）　'+prizeText(v)+'。'+prizeNote);
  if(v.timeline)doc.push('## 各個階段的'+v.action+'頻率',fixed(v),
    ...series.map(r=>'- '+unit(r)+'　'+values(r)+(r.knockout?'　'+historyText(r.knockout.n):'')));
  if(v.rotations.length)doc.push('## 同一組籌碼，換個座次',rotationNote(v),
    ...v.rotations.map(r=>'- ['+rotationTitle(v,r)+']('+base+bountyPath(r)+'.md)　'+blindStacks(r.n)+'　'+values(r)));
  for(const [key,title] of Object.entries(formats)){
    const s=current[key];
    if(!s)continue;
    doc.push('## '+title+' · '+(hand||'全範圍')+(s.approx?'（近似）':''),
      ...amounts(s,hand).map(a=>'- '+a.name+'　'+pct(a.mix)+(a.ev==null?'':'　EV '+a.ev+' '+s.n.unit)),
      '[查看完整決策]('+base+'spot/'+s.id+(hand?'/'+hand:'')+'.md)');
  }
  doc.push(reminder(v),notes(v),'[互動圖表]('+base+bountyPath(v)+')');
  return doc.filter(Boolean).join('\n\n');
}

function race(v){
  if(!v.timeline)return '';
  const {series,current}=v;
  const high=Math.max(0,...series.flatMap(r=>[r.regular?.value||0,r.knockout?.value||0]));
  const cap=Math.max(.1,Math.ceil(high*10)/10);
  const level=value=>100*(1-value/cap);
  const line=key=>series.map((r,i)=>{
    const val=r[key]?.value;
    if(val==null)return '';
    const move=series[i-1]?.[key]?.value==null?'M':'L';
    return move+(i+.5)*100/series.length+' '+level(val);
  }).join(' ');
  const dot=(r,key)=>r[key]?.value==null?'':`<i class="${key}" style="--score:${100-level(r[key].value)}%"></i>`;
  return `<div class="ko-timeline">
    <div class="ko-head">剩餘人數<span class="regular">一般賽</span><span class="knockout">PKO</span></div>
    <div class="ko-plot"><small>${pct(cap)}</small><small>0%</small>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="regular" d="${line('regular')}"/><path class="knockout" d="${line('knockout')}"/>
      </svg>
      ${series.map(r=>{
        const label=unit(r)+'，一般賽 '+caption(r,'regular')+'，PKO '+caption(r,'knockout');
        return `<button data-ko-stage="${r.knockout?.id||''}" ${r.knockout?'':'disabled'} aria-label="${label}" title="${label}" aria-pressed="${r===current}">
          ${dot(r,'regular')}${dot(r,'knockout')}<b>${r.left}</b></button>`;
      }).join('')}
    </div>
    <small>點人數換階段。沒有圓點代表缺少同條件的數值。${fixed(v)}</small>
  </div>`;
}

function split(v,key){
  const sample=v.current[key];
  const amountsHere=amounts(sample,v.hand);
  return `<section class="ko-half ${key}">
    <div><b>${formats[key]}</b><strong>${caption(v.current,key)}</strong></div>
    ${amountsHere.length?`<div class="ko-distribution" aria-hidden="true">${amountsHere.map(a=>`<i style="background:${actionColors[a.key]};flex:${a.mix}"></i>`).join('')}</div>
    ${amountsHere.map(a=>`<p><i style="background:${actionColors[a.key]}"></i>${a.name}<b>${pct(a.mix)}</b></p>`).join('')}`:
      `<p>${sample?'這手牌沒有到達這裡的樣本。':'沒有同尺寸的對照解。'}</p>`}
    ${sample?.approx?'<small>這手的頻率為近似值。</small>':''}
  </section>`;
}

function settings(v){
  const {choices}=index();
  const state={...v,band:v.group.band,group:choices.indexOf(v.group),phase:'left'+v.current.left};
  const bands=Object.fromEntries(choices.map(g=>[g.band,g.band]));
  const tables=Object.fromEntries(choices.flatMap((g,i)=>g.band===state.band?[[i,g.name]]:[]));
  const phases=Object.fromEntries(v.group.slots.map(t=>['left'+t.left,
    t.left===8?'決賽桌 8 人':t.left===t.field?'開賽':'剩 '+t.left+' 人']));
  return `<div class="ko-filters filters controls">
    ${selectControl(state,'band','賽事與平均碼量',bands)}
    ${selectControl(state,'group','籌碼分布 · BTN / SB / BB（bb）',tables)}
    ${selectControl(state,'phase','賽事階段',phases)}
    ${selectControl(state,'line','當前階段的決策',v.lines)}
    ${selectControl(state,'hand','手牌',{'':'全範圍',...handOptions})}
    ${selectControl(state,'metric','比較行動',v.actions)}
  </div>`;
}

// Choose a phase before a line. Missing decisions cannot change the requested
// phase just because they happen to exist elsewhere in the tournament.
export function changeBounty(v,key,value){
  if(key==='stage'||key==='rotate')return {...v,id:value};
  if(key==='hand'||key==='metric')return {...v,[key]:value};
  const {choices}=index();
  let group=key==='group'?choices[+value]:v.group;
  if(key==='band'){
    const matches=choices.filter(g=>g.band===value);
    const atStage=matches.filter(g=>g.slots.some(t=>t.left===v.current.left));
    const list=atStage.length?atStage:matches;
    group=list.find(g=>g.shape===v.group.shape)||list[0];
  }
  const left=key==='phase'?Number(value.slice(4)):v.current.left;
  const slot=group.slots.find(t=>t.left===left)||group.slots.find(t=>t.left===152)||group.slots[0];
  const row=slot.lines.get(key==='line'?value:v.line)||slot.lines.get(v.n.actor)||
    slot.lines.get('BTN')||slot.lines.values().next().value;
  const actions=possible(row);
  const metric=[v.metric,'enter','call','raise','jam','fold'].find(k=>Object.hasOwn(actions,k));
  return {id:row.id,hand:v.hand,metric};
}

function seatStrip({n,folded}){
  const high=Math.max(...n.stacks);
  return seats.map((seat,i)=>{
    const role=seat===n.actor?'ko-actor':folded.has(seat)?'ko-folded':'';
    return `<span class="${role}">${seat}<b>${n.stacks[i]}bb</b><i style="width:${100*n.stacks[i]/high}%"></i></span>`;
  }).join('');
}

function rotationPanel(v){
  if(!v.rotations.length)return '';
  return `<section class="ko-rotation">
    <h3>同一組籌碼，換個座次</h3>
    <p>${rotationNote(v)}</p>
    <div>${v.rotations.map(r=>`<button data-ko-rotate="${r.id}">
      <b>${rotationTitle(v,r)} <span aria-hidden="true">↗</span></b>
      <small>${blindStacks(r.n)}</small>
      <span>${values(r)}</span>
    </button>`).join('')}</div>
  </section>`;
}

export function bountyLab(el,parts){
  let choice=selection(parts?.length>1?parts:bountyPath(defaultSpot).split('/'));
  let open=false,prices=false;
  function draw(notice='',key){
    const v=choice;
    open=el.querySelector('.ko-evidence')?.open??open;
    prices=el.querySelector('.ko-prizes')?.open??prices;
    const ids=v.hand?[...v.series,...v.rotations].flatMap(r=>[r.id,r.pair]).filter(Boolean):[];
    el.innerHTML=`<section class="ko-lab atlas">
      <div class="eyebrow">翻前對照　／　ICM 與 PKO</div>
      <h1>加上賞金，<span>哪些牌換了打法？</span></h1>
      ${settings(v)}
      ${share(bountyPath(v))}
      ${notice?`<p class="ko-notice" role="status">${notice}</p>`:''}
      <div class="ko-seats">${seatStrip(v)}</div>
      <div class="ko-data"></div>
    </section>`;
    withDecisions(el,ids,()=>{
      results(measured(v));
      if(key==='stage')el.querySelector('[data-ko-stage][aria-pressed=true]')?.focus({preventScroll:true});
    });
  }
  function results(v){
    const {current,hand,n}=v;
    const data=[current.knockout,current.regular].filter(Boolean);
    el.querySelector('.ko-data').innerHTML=`
      <div class="ko-reading${v.timeline?'':' ko-single'}">
        <div class="ko-result" aria-live="polite">
          <div class="eyebrow">${unit(current)}　／　${historyText(n)}</div>
          <h2>${summary(v)}</h2>
          <p>${observation(v)}</p>
          <p class="ko-coverage">${coverage(v)}</p>
          ${v.prizes.length?`<details class="ko-prizes" ${prices?'open':''}>
            <summary>查看仍在局中的 PKO 賞金</summary>
            <b>${prizeText(v)}</b><p>${prizeNote}</p>
          </details>`:''}
        </div>
        <div class="ko-grid">
          ${race(v)}
          <div class="ko-split">${split(v,'regular')}${split(v,'knockout')}</div>
        </div>
      </div>
      ${rotationPanel(v)}
      <details class="ko-evidence"><summary>逐手比較範圍與 EV</summary><div></div></details>
      <div class="ko-foot"><p>${reminder(v)}</p><p>${notes(v)}</p></div>`;
    const panel=el.querySelector('.ko-evidence');
    panel.ontoggle=()=>{
      const body=panel.querySelector('div');
      if(panel.open&&!body.childElementCount)renderEvidence(body,data.map(s=>s.id),hand);
    };
    panel.open=!!open;
  }
  function change(key,value){
    const before=choice;
    choice=selection(bountyPath(changeBounty(before,key,value)).split('/'));
    const v=choice;
    const changed=[];
    if(['band','group'].includes(key)&&before.current.left!==v.current.left)changed.push(unit(v.current));
    if(['band','group','phase'].includes(key)&&before.line!==v.line)changed.push(v.lines[v.line]);
    if(['band','group','phase'].includes(key)&&before.metric!==v.metric)changed.push(v.action+'頻率');
    draw(changed.length?'原條件沒有收錄，已切換至 '+changed.join('，')+'。':'',key);
    if(key==='rotate')el.querySelector('.ko-seats').scrollIntoView({block:'start'});
    else if(key!=='stage')el.querySelector(`.ko-filters [data-filter="${key}"]`)?.focus({preventScroll:true});
  }
  el.onchange=e=>{
    if(e.target.closest('.ko-filters'))change(e.target.dataset.filter,e.target.value);
  };
  el.onclick=e=>{
    const button=e.target.closest('[data-ko-stage],[data-ko-rotate]');
    if(button?.dataset.koStage)change('stage',button.dataset.koStage);
    if(button?.dataset.koRotate)change('rotate',button.dataset.koRotate);
  };
  draw();
}
