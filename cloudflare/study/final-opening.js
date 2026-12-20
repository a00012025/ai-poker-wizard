import nodes from './data.js';
import {seats} from './pair-grid.js';
import {actionColors} from './action-colors.js';
import {actionLabel} from './evidence.js';
import {actionKind,actionShares,decisionKey} from './strategy-profile.js';
import {finalOpeningStyle} from './final-opening-style.js';

const formats=['ChipEV','一般賽','PKO'];
const labels={fold:'蓋牌',call:'補盲',raise:'非全下加注',jam:'全下'};
const regularFT='MTTGeneral_ICM8m1000PTFT';
const pkoFT='MTTGeneral_ICMPKO8m1000PTFT';
const single='MTTGeneral_8m';
let knockouts;
function knockoutId(regular){
  if(!knockouts){
    knockouts=new Map();
    for(const [id,n] of Object.entries(nodes)){
      if(n.mode==='PKO'&&!n.board&&n.gametype===pkoFT)knockouts.set(decisionKey(n),id);
    }
  }
  return knockouts.get(decisionKey(regular,pkoFT));
}

function validSeat(n,seat,stacks){
  if(!n||n.board||n.street!=='preflop'||n.actor!==seats[seat]||n.depth!==stacks[seat]||
     n.positions.length!==seats.length||n.stacks.length!==seats.length||
     !seats.every((p,i)=>p===n.positions[i]&&stacks[i]===n.stacks[i])||
     n.line[0]!==Array(seat).fill('F').join('-')||n.line.slice(1).some(Boolean))return false;
  return n.actor==='SB'||!n.actions.some(a=>a.code==='C');
}

function hasHand(n,hand){
  const h=n.hands[hand];
  return h?.reach>0&&h.freq.length===n.actions.length&&h.freq.every(Number.isFinite);
}

const pct=p=>p==null?'—':p>0&&p<.00005?'＜0.01%':p<1&&p>.99995?'＞99.99%':+(p*100).toFixed(2)+'%';

function sizeRows(entries,hand,cap){
  const choices=new Map();
  for(const [col,n] of entries.entries()){
    n.actions.forEach((a,j)=>{
      const kind=actionKind(a);
      const label=a.jam?(cap<n.depth?'有效全下 ':'全下 ')+cap+'bb':
        kind==='raise'?actionLabel(a,n):labels[kind];
      const order=kind==='fold'?-2:kind==='call'?-1:a.jam?Infinity:Number(a.code.slice(1));
      if(!choices.has(label))choices.set(label,{kind,label,order,values:[null,null,null]});
      choices.get(label).values[col]=hand?n.hands[hand].freq[j]:a.freq;
    });
  }
  return [...choices.values()].sort((a,b)=>a.order-b.order);
}

function insight(a,b){
  const moves=Object.keys(labels).map(k=>({k,diff:b[k]-a[k]})).sort((x,y)=>x.diff-y.diff);
  const drop=moves[0],gain=moves.at(-1);
  const delta=x=>+(100*Math.abs(x.diff)).toFixed(2);
  if(drop.diff===0&&gain.diff===0)return '各類行動的占比相同。';
  // A rounded solver distribution can total 99.99%. Never describe that last
  // 0.01% as a move out of an action the player could not have taken.
  if(!delta(drop)||!delta(gain)||Math.max(-drop.diff,gain.diff)<=.0001+Number.EPSILON)
    return '各類行動的占比幾乎相同，微小差距可能來自四捨五入。';
  return labels[drop.k]+'少 '+delta(drop)+' 個百分點，'+labels[gain.k]+'多 '+delta(gain)+' 個百分點。';
}

// Rank by the largest change in action mix between adjacent formats. Two
// different raise sizes still belong to one class for this shortlist.
const suggestions=new WeakMap();
function examples(entries){
  const ref=entries[1];
  if(suggestions.has(ref))return suggestions.get(ref);
  const candidates=[];
  for(const hand of Object.keys(ref.hands)){
    if(!entries.every(n=>hasHand(n,hand)))continue;
    const maps=entries.map(n=>actionShares(n,hand));
    const changesByFormat=maps.slice(1).map((m,i)=>
      Object.keys(labels).reduce((sum,k)=>sum+Math.abs(m[k]-maps[i][k]),0)/2);
    const movement=Math.max(...changesByFormat);
    if(movement>.005)candidates.push({hand,movement});
  }
  const selected=candidates.sort((a,b)=>b.movement-a.movement).slice(0,3).map(x=>x.hand);
  suggestions.set(ref,selected);
  return selected;
}

export function finalOpeningIds(t,spot,reference){
  const seat=seats.indexOf(spot);
  if(t.stage!=='FT'||t.field!==1000||t.remaining!==8||seat<0||seat===7)return null;
  const id=t.lines[spot],regular=nodes[id],chip=nodes[reference];
  if(regular?.gametype!==regularFT||regular.stage!=='FT'||regular.mode!=='ICM'||
    chip?.mode!=='ChipEV'||decisionKey(chip)!==decisionKey(regular,single,''))return null;
  const ids=[reference,id,knockoutId(regular)];
  return ids.every(key=>validSeat(nodes[key],seat,t.stacks))?ids:null;
}

export function finalOpening(t,spot,hand,reference){
  const ids=finalOpeningIds(t,spot,reference);
  if(!ids)return null;
  const entries=ids.map(key=>nodes[key]);
  if(hand&&!entries.every(n=>hasHand(n,hand)))return null;
  const regular=entries[1],seat=seats.indexOf(spot);
  const cap=Math.min(regular.depth,Math.max(...t.stacks.slice(seat+1)));
  const rows=sizeRows(entries,hand,cap);
  // Keep the precision of the actual size rows for the rounding note.
  const shares=entries.map(n=>actionShares(n,hand,true));
  const heading=spot+' '+regular.depth+'bb · '+(hand||'全範圍');
  const paths=ids.map(key=>'/study/spot/'+key+(hand?'/'+hand:''));
  const moves=shares.slice(1).map((s,i)=>[formats[i]+' → '+formats[i+1],insight(shares[i],s)]);
  const notes=[
    '固定八家籌碼，'+(seat?'前面都蓋牌。':'由 UTG 先行動。')+
      'ChipEV 採 Single Size。一般賽與 PKO 都是千人賽最後八人，RP 只描述一般賽。EV 限同一解內比較。',
    ...(cap<regular.depth?['身後最深只有 '+cap+'bb，推到這裡就足以讓每一家面對全下。']:[]),
    ...(rows.some(r=>r.values.includes(null))?['「—」代表沒有這個選項，0% 代表有但沒用到。各解提供的尺寸也會影響策略。']:[]),
  ];
  return {heading,entries,paths,rows,moves,notes,hand};
}

export function finalOpeningText(model){
  if(!model)return '';
  const {heading,paths,rows,moves,notes}=model;
  const sources=formats.map((f,i)=>`[${f}](https://ai-poker-wizard.app${paths[i]}.md)`);
  return ['## 同桌開池比較 · '+heading,notes.join(''),'各類行動中，增加與減少最多的是哪一項？',
    ...moves.map(([label,desc])=>label+'　'+desc),
    ['| 行動 | '+sources.join(' | ')+' |','| --- | --- | --- | --- |',
      ...rows.map(r=>'| '+r.label+' | '+r.values.map(pct).join(' | ')+' |')].join('\n')
  ].join('\n\n');
}

export function finalOpeningPanel(model,metric){
  if(!model)return '<p>這手牌缺少同桌三種賽制的完整對照。</p>';
  const {heading,entries,paths,rows,moves,notes,hand}=model;
  const linked=formats.map((f,i)=>`<th scope="col"><a href="${paths[i]}">${f}</a></th>`);
  const body=rows.map(({label,kind,values})=>
    `<tr class="${kind===metric?'chosen':''}" style="--suit:${actionColors[kind]}">
      <th scope="row">${label}</th>
      ${values.map(x=>`<td>${pct(x)}${x===null?'':`<i aria-hidden="true" style="--pct:${100*x}%"></i>`}</td>`).join('')}
    </tr>`);
  const hands=examples(entries);
  return `<style>${finalOpeningStyle}</style><div class="fmt-wrap">
      <h3>${heading}</h3>
      ${hands.length?`<div class="fmt-hands">比較差異大的手牌
        ${hands.map(h=>`<button type="button" data-format-hand="${h}" aria-pressed="${h===hand}">${h}</button>`).join('')}
      </div>`:''}
      <div class="fmt-shifts" aria-label="占比增加與減少最多的行動">${moves.map(([label,text])=>`<p><strong>${label}</strong>${text}</p>`).join('')}</div>
      <table aria-label="${heading} 各尺寸頻率">
        <thead><tr><th scope="col">行動</th>${linked.join('')}</tr></thead>
        <tbody>${body.join('')}</tbody>
      </table>
      <small>點選欄名看原解。${notes.join('')}</small>
    </div>`;
}
