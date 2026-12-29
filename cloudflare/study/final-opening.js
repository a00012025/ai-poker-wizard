import {jamTo} from './notation.js';
import nodes from './data.js';
import {seats} from './pair-grid.js';
import {available} from './final-match.js';
import {pair} from './pressure-pair.js';
import {actionColors} from './action-colors.js';
import {strategyLegend,strategySegments} from './strategy-bars.js';
import {actionLabel} from './evidence.js';
import {actionKind,actionShares,decisionKey} from './strategy-profile.js';
import {finalOpeningStyle} from './final-opening-style.js';

const formats=['Chip EV','一般賽','PKO'];
const labels={fold:'蓋牌',call:'limp',raise:'非全下加注',jam:'全下'};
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
      const label=a.jam?jamTo(cap,n.depth,'全下 '):
        kind==='raise'?actionLabel(a,n):labels[kind];
      const order=kind==='fold'?-2:kind==='call'?-1:a.jam?Infinity:Number(a.code.slice(1));
      if(!choices.has(label))choices.set(label,{kind,label,order,values:entries.map(()=>null)});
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
  return labels[drop.k]+'少 '+delta(drop)+'%，'+labels[gain.k]+'多 '+delta(gain)+'%。';
}

// Rank by the largest change in action mix between adjacent formats. Two
// different raise sizes still belong to one class for this shortlist.
const suggestions=new WeakMap();
function examples(entries){
  const ref=entries.at(-1);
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

function finalOpeningIds(t,spot,reference){
  const seat=seats.indexOf(spot);
  if(t.stage!=='FT'||t.field!==1000||t.remaining!==8||seat<0||seat===7)return null;
  const id=t.lines[spot],regular=nodes[id],chip=nodes[reference];
  if(regular?.gametype!==regularFT||regular.stage!=='FT'||regular.mode!=='ICM'||
    chip?.mode!=='ChipEV'||decisionKey(chip)!==decisionKey(regular,single,''))return null;
  const ids=[reference,id,knockoutId(regular)];
  return ids.every(key=>validSeat(nodes[key],seat,t.stacks))?ids:null;
}

function openingModel(ids,formats,hand){
  const entries=ids.map(key=>nodes[key]);
  if(hand&&!entries.every(n=>hasHand(n,hand)))return null;
  const regular=entries.at(-2),seat=seats.indexOf(regular.actor);
  const cap=Math.min(regular.depth,Math.max(...regular.stacks.slice(seat+1)));
  const rows=sizeRows(entries,hand,cap);
  const heading=regular.actor+' '+regular.depth+'bb · '+(hand||'全範圍');
  const paths=ids.map(key=>'/study/spot/'+key+(hand?'/'+hand:''));
  const notes=[
    '固定八家籌碼，'+(seat?'前面都蓋牌。':'由 UTG 先行動。'),
    ...(cap<regular.depth?['身後最深只有 '+cap+'bb，推到這裡就足以讓每一家面對全下。']:[]),
    ...(rows.some(r=>r.values.includes(null))?['「—」代表無此行動，0% 代表有但沒用到。各解提供的尺寸也會影響策略。']:[]),
  ];
  return {heading,formats,entries,paths,rows,notes,hand};
}

export function finalOpening(t,spot,hand,reference){
  const ids=finalOpeningIds(t,spot,reference);
  const model=ids&&openingModel(ids,formats,hand);
  if(!model)return null;
  const {entries,notes}=model;
  // Keep the precision of the actual size rows for the rounding note.
  const shares=entries.map(n=>actionShares(n,hand,true));
  const moves=shares.slice(1).map((s,i)=>[formats[i]+' → '+formats[i+1],insight(shares[i],s)]);
  notes.push('Chip EV 採 Single Size。一般賽與 PKO 都是千人賽最後八人，RP 只描述一般賽。EV 限同一解內比較。');
  return {...model,title:'同桌開池比較',prompt:'各類行動中，增加與減少最多的是哪一項？',
    hands:examples(entries),moves};
}

function fieldMove(entries,hand,metric){
  const rows=entries.map(n=>actionShares(n,hand,true));
  const action=metric==='call'&&entries[0].actor!=='SB'?'跟注':labels[metric];
  const name=hand||'全範圍';
  const [from,to]=entries.map((n,i)=>available(n,metric)?rows[i][metric]:null);
  const value=pct(from)+' → '+pct(to);
  const points=from==null||to==null?null:100*Math.abs(to-from);
  const note=points===null?'沒有'+action+'這個共同選項':
    from===0&&to===0?'兩場都沒有'+action:
    points===0?'兩場頻率相同':
    points<=.01?'差距在 0.01% 內':
    (to>from?'多 ':'少 ')+(+points.toFixed(2))+'%';
  const text=from==null&&to==null?'兩場都沒有'+action+'這個選項。':value+'，'+note+'。';
  const bars=rows.map((shares,i)=>{
    const field=i?'200 人賽':'千人賽';
    const values=Object.entries(shares).filter(([,p])=>p>0).map(([k,p])=>labels[k]+' '+pct(p));
    return {field,shares,text:field+'，'+name+'，'+values.join('、')};
  });
  return [name+' · '+action,text,bars];
}

function handContrast(entries,hand){
  if(!hand)return '';
  const [a,b]=entries.map(n=>{
    const values=n.hands[hand].freq;
    const top=Math.max(...values);
    const action=n.actions[values.indexOf(top)];
    const label=actionKind(action)==='raise'?actionLabel(action,n):labels[actionKind(action)];
    return {top,label};
  });
  if(Math.min(a.top,b.top)<=.5)return '';
  if(a.label===b.label)return '兩場拿 '+hand+' 都以'+a.label+'為主。';
  const often=({top,label})=>(top===1?'都':top>=.9?'有九成以上':'多半')+label;
  return '拿 '+hand+'，千人賽'+often(a)+'，200 人賽'+often(b)+'。';
}

function fieldOpening(ids,tables,h,v,{hand,metric}){
  const chip=ids.length===3;
  const formats=chip?['Chip EV','千人賽','200 人賽']:['千人賽','200 人賽'];
  const model=openingModel(ids,formats,hand);
  if(!model)return null;
  // Rank suggestions by changes between the two ordinary FTs only. The
  // chip control is useful context but would swamp small field differences.
  const entries=model.entries.slice(-2);
  const hands=examples(entries).filter(k=>!chip||hasHand(model.entries[0],k));
  const focus=hand||hands[0];
  const moves=[fieldMove(entries,'',metric)];
  if(focus)moves.push(fieldMove(entries,focus,metric));
  const rp=tables.map(t=>pair(t,h,v).rp);
  const pressure=rp.every(Number.isFinite)?seats[h]+' 對 '+seats[v]+' 的風險溢價從 '+
    (rp[0]*100).toFixed(2)+' 變成 '+(rp[1]*100).toFixed(2)+'%。':'';
  const prompt='從千人賽換成 200 人賽'+(pressure?'，'+pressure:'。');
  const explain=handContrast(entries,focus);
  model.notes.push((chip?'Chip EV 取 Single Size 解。':'')+
    '兩場都剩八人，獎金結構也會影響策略。EV 限同一解內比較。');
  return {...model,title:'比較兩場決賽桌的開池',prompt:prompt+explain,moves,hands};
}

// These descriptors use metadata only. The two fields and the PKO control
// have independent disclosure states and need no hands until opened.
export function openingStudies(t,match,v,state){
  const studies=[];
  if(match?.kind!=='open'||match.key!==state.spot)return studies;
  const reference=match.reference?.id;
  if(match.peer){
    const fields=[{table:t,id:match.id},match.peer].sort((a,b)=>b.table.field-a.table.field);
    const ids=fields.map(p=>p.id);
    if(reference)ids.unshift(reference);
    studies.push({key:'opening-fields',label:'同桌開池 · 千人賽與 200 人賽',ids,
      read:()=>fieldOpening(ids,fields.map(p=>p.table),match.h,v,state)});
  }
  const ids=finalOpeningIds(t,state.spot,reference);
  if(ids)studies.push({key:'opening-formats',label:'同桌開池比較 · Chip EV、一般賽、PKO',ids,
    read:()=>finalOpening(t,state.spot,state.hand,reference)});
  return studies;
}

export function finalOpeningText(model){
  if(!model)return '';
  const {heading,formats,title,prompt,paths,rows,moves,notes}=model;
  const sources=formats.map((f,i)=>`[${f}](https://ai-poker-wizard.app${paths[i]}.md)`);
  return ['## '+title+' · '+heading,notes.join(''),prompt,
    ...moves.map(([label,desc,bars=[]])=>[label+'　'+desc,...bars.map(b=>'- '+b.text)].join('\n')),
    ['| 行動 | '+sources.join(' | ')+' |','| --- |'+' --- |'.repeat(formats.length),
      ...rows.map(r=>'| '+r.label+' | '+r.values.map(pct).join(' | ')+' |')].join('\n')
  ].join('\n\n');
}

function fieldBars(bars){
  return bars.map(({field,shares,text})=>
    `<span class="fmt-field" role="img" aria-label="${text}">${field}<span>${strategySegments(shares)}</span></span>`
  ).join('');
}

export function finalOpeningPanel(model,metric){
  if(!model)return '<p>這手牌缺少同桌的完整對照。</p>';
  const {heading,formats,prompt,hands,paths,rows,moves,notes,hand}=model;
  const legend=moves.some(([, ,bars])=>bars)?
    strategyLegend(Object.fromEntries(rows.map(r=>[r.kind,labels[r.kind]]))):'';
  const linked=formats.map((f,i)=>`<th scope="col"><a href="${paths[i]}">${f}</a></th>`);
  const body=rows.map(({label,kind,values})=>
    `<tr class="${kind===metric?'chosen':''}" style="--suit:${actionColors[kind]}">
      <th scope="row">${label}</th>
      ${values.map(x=>`<td>${pct(x)}${x===null?'':`<i aria-hidden="true" style="--pct:${100*x}%"></i>`}</td>`).join('')}
    </tr>`);
  return `<style>${finalOpeningStyle}</style><div class="fmt-wrap">
      <h3>${heading}</h3><p class="fmt-prompt">${prompt}</p>
      ${hands.length?`<div class="fmt-hands">比較差異大的手牌
        ${hands.map(h=>`<button type="button" data-format-hand="${h}" aria-pressed="${h===hand}">${h}</button>`).join('')}
      </div>`:''}
      ${legend}<div class="fmt-shifts">${moves.map(([label,text,bars])=>`<p><strong>${label}</strong>${bars?fieldBars(bars):''}${text}</p>`).join('')}</div>
      <table aria-label="${heading} 各尺寸頻率">
        <thead><tr><th scope="col">行動</th>${linked.join('')}</tr></thead>
        <tbody>${body.join('')}</tbody>
      </table>
      <small>點選欄名看原解。${notes.join('')}</small>
    </div>`;
}
