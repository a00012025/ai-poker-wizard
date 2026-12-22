import nodes from './data.js';
import {events,seatOrder as seats} from './notation.js';
import {arrangedTables} from './seat-rotation.js';
import {pair} from './pressure-pair.js';
import {available,finalLabels} from './final-match.js';
import {actionShares} from './strategy-profile.js';
import {strategySegments} from './strategy-bars.js';

// The caller has already checked the field, decision, price and jam status.
// Retain a table only once, under its strongest comparison.
export function finalAlternatives(rows,t,h){
  const rotated=arrangedTables(rows,t,h);
  const same=x=>x.stacks[h]===t.stacks[h];
  const other=rows.filter(x=>!rotated.includes(x));
  const hero=seats[h]+' '+t.stacks[h]+'bb';
  return [
    ...rotated.filter(same).map(table=>({table,group:'同一批籌碼，固定 '+hero})),
    ...other.filter(same).map(table=>({table,group:'固定 '+hero+'，換其他人的籌碼'})),
    ...rotated.filter(x=>!same(x)).map(table=>({table,group:'同一批籌碼，'+seats[h]+' 也換了碼量'})),
    ...other.filter(x=>x.track&&!same(x)).map(table=>({table}))
  ];
}

const move=(a,b)=>a+' → '+b;
const amount=x=>Number.isFinite(x)?(x*100).toFixed(2):'—';

const movement=values=>move(...values.map(amount));
function explain(pressure,hero){
  if(!pressure.every(r=>r.forward.every(Number.isFinite)))return '';
  const delta=({forward:[a,b]})=>b-a;
  const largest=[...pressure].sort((a,b)=>Math.abs(delta(b))-Math.abs(delta(a)))[0];
  if(!largest||amount(Math.abs(delta(largest)))==='0.00')return '';
  const fixed=pressure.find(r=>r.selected&&delta(r)===0);
  const unchanged=fixed?' 對 '+fixed.seat+' 的 RP 不變，':'';
  return hero+unchanged+(fixed?'對 ':' 對 ')+largest.seat+' 的 RP '+
    (delta(largest)>0?'增加':'減少')+'約 '+amount(Math.abs(delta(largest)))+' 個百分點。';
}

function coverage(hero,before,after){
  const list=indices=>indices.map(i=>seats[i]).join('、');
  const active=indices=>indices.length===1?'只有 '+list(indices)+' 能':list(indices)+' 都能';
  if(String(before)===String(after))return before.length?
    '兩桌能淘汰 '+hero+' 的對手都是 '+list(before)+'。':'兩桌剩下的對手都比 '+hero+' 短。';
  const start='原桌'+(before.length?active(before):'沒有人能')+'淘汰 '+hero+'。';
  return start+'換桌後，'+(after.length?active(after)+'。':'沒有人能淘汰他。');
}

function range(n,hand,metric){
  const shares=actionShares(n,hand);
  const approx=hand&&!n.hands[hand]?'約 ':'';
  const value=shares&&available(n,metric)?approx+amount(shares[metric])+'%':'—';
  return {shares,value};
}

function rangeContext(decisions,mixes,hand,metric){
  if(!hand)return '';
  if(!decisions.every(n=>available(n,metric)))return '缺少這個行動時，不能把空白當成 0%。';
  const label=finalLabels(decisions[0])[metric];
  const whole=decisions.map(n=>range(n,'',metric));
  const diff=([a,b])=>b.shares[metric]-a.shares[metric];
  // A coarse hand estimate cannot reliably show a reversal. Leave small
  // changes (less than 0.1 point) in the numbers, without a directional claim.
  const exact=decisions.every(n=>n.hands[hand])&&mixes.every(m=>m.shares);
  const single=exact?diff(mixes):0,overall=diff(whole);
  const opposite=single*overall<0&&Math.min(Math.abs(single),Math.abs(overall))>=.001;
  const rates=move(...whole.map(x=>x.value));
  const reversal=single>0&&metric!=='raise'?hand+' 卻更常'+label:
    hand+' 選擇'+label+'的比例反而'+(single>0?'上升':'下降');
  return '全範圍的'+label+'頻率為 '+rates+(opposite?'，'+reversal:'')+'。';
}

function seating(current,choice,h,v,{hand,metric}){
  const origin=current.table,next=choice.table;
  const n=nodes[current.id],other=nodes[choice.id];
  const actions=events(n);
  const folded=new Set(actions.filter(a=>a.code==='F').map(a=>a.seat));
  const live=seats.map((_,i)=>i).filter(i=>i!==h&&!folded.has(seats[i]));
  const cover=t=>live.filter(i=>t.stacks[i]>=t.stacks[h]);
  const before=cover(origin),after=cover(next);
  const positions=seats.map((seat,i)=>{
    const old=origin.stacks[i],now=next.stacks[i];
    const role=i===h?'hero':folded.has(seat)?'folded':after.includes(i)?'cover':'';
    return {seat,role,amount:old===now?now:move(old,now)};
  });
  const change=(a,b)=>[pair(origin,a,b).rp,pair(next,a,b).rp];
  const pressure=live.map(i=>({seat:seats[i],forward:change(h,i),reverse:change(i,h),selected:v===i}));
  const exposure=coverage(seats[h],before,after)+explain(pressure,seats[h]);
  const caption=seats[h]+' 的'+finalLabels(n)[metric];
  const decisions=[n,other],mixes=decisions.map(d=>range(d,hand,metric));
  const wider=rangeContext(decisions,mixes,hand,metric);
  const sizing=hand&&decisions.every(d=>d.hands[hand]&&available(d,'raise')&&available(d,'jam'))&&
    mixes.every(({shares:s})=>s&&!s.fold&&!s.call)&&
    amount(mixes[0].shares.jam)!==amount(mixes[1].shares.jam);
  const note=sizing?'這手牌在兩桌都會加注，差在加小和全下怎麼分。':
    actions.some(a=>a.code!=='F')?'面對相同價格，對手走到這裡的範圍仍可能不同。':
    '先看身後還有誰，再對照開池。其餘位置和可選的加注尺寸也可能改變。';
  return {hero:seats[h],positions,exposure,pressure,mixes,caption,wider,note};
}

// The tint uses one scale across both directions and all final tables.
function heat(values){
  return move(...values.map(value=>Number.isFinite(value)?
    `<span style="--risk:${Math.min(40,160*value).toFixed(2)}%">${amount(value)}</span>`:'—'));
}

function seatingView(current,choice,h,v,state){
  const {hero,positions,exposure,pressure,mixes,caption,wider,note}=seating(current,choice,h,v,state);
  const order=positions.map(({seat,role,amount})=>
    `<span class="${role}">${seat}<strong>${String(amount).replaceAll(' ','')}</strong></span>`).join('');
  const rows=pressure.map(({seat,forward,reverse,selected})=>
    `<tr class="${selected?'selected':''}"><th scope="row">${seat}</th><td>${heat(forward)}</td><td>${heat(reverse)}</td></tr>`).join('');
  const bars=mixes.map(({shares,value},i)=>
    `<div class="ft-mix">${i?'對照桌':'原桌'}<span class="icm-bar">${shares?strategySegments(shares):''}</span><strong>${value}</strong></div>`).join('');
  return `<div class="ft-order">${order}</div><p>${exposure}</p>
    <div class="ft-sides"><div><strong>風險溢價 RP · 百分點</strong><small>底色越亮，打光需要的額外勝率越高。</small>
      <table><thead><tr><th>對手</th><th>${hero} → 對手</th><th>對手 → ${hero}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div><strong>${state.hand||'全範圍'} · ${caption}</strong>${bars}<small>${wider}${note}</small>
      <button type="button" data-review="${choice.id}">查看對照桌的範圍與 EV ↓</button></div></div>`;
}

export function seatingPanel(current,choices,h,v,state,panel){
  if(!choices.length)return '';
  const choice=choices.find(c=>c.table.id===state.compared)||choices[0];
  const menu=choices.map(({table,group},i)=>{
    const start=i===0||choices[i-1].group!==group?'<optgroup label="'+group+'">':'';
    const end=choices[i+1]?.group===group?'':'</optgroup>';
    return start+`<option value="${table.id}" ${table===choice.table?'selected':''}>${i+1} · ${seats[h]} ${table.stacks[h]}bb · 兩盲 ${table.stacks.slice(-2).join('/')}bb</option>`+end;
  }).join('');
  const control=choices.length===1?'':`<label>選擇對照桌<select data-seating>${menu}</select></label>`;
  return `<details class="risk-extra" data-panel="seating"><summary>換一桌，${seats[h]} 怎麼打？ · ${choices.length} 組</summary>
    <div class="ft-seating">${control}<h3>${choice.group}</h3>
      <small>原桌 → 對照桌 · 籌碼以 bb 計。灰色位置已蓋牌，橘色位置在對照桌能淘汰你。</small></div>
      ${panel(state.hand?[current.id,choice.id]:[],()=>seatingView(current,choice,h,v,state))}</details>`;
}

export function seatingText(current,choices,h,v,state){
  return choices.map((choice,i)=>{
    const {hero,positions,exposure,pressure,mixes,caption,wider,note}=seating(current,choice,h,v,state);
    const changes=positions.filter(p=>typeof p.amount==='string').map(p=>p.seat+' '+p.amount);
    return [
      '### 對照桌 '+(i+1)+' · '+choice.group,
      '原桌 → 對照桌，變動的籌碼（bb）有 '+changes.join('、')+'。'+exposure,
      ['| 對手 | '+hero+' → 對手 RP（百分點） | 對手 → '+hero+' RP（百分點） |',
        '| --- | --- | --- |',...pressure.map(p=>'| '+p.seat+' | '+movement(p.forward)+' | '+movement(p.reverse)+' |')].join('\n'),
      (state.hand||'全範圍')+' · '+caption+'頻率為 '+move(...mixes.map(m=>m.value))+'。'+wider+note
    ].join('\n\n');
  });
}
