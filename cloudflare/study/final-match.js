import {seatOrder as seats,frequencyText,events} from './notation.js';
import {actionKind,actionShares,lineName} from './strategy-profile.js';
import {pair,exposure} from './pressure-pair.js';

const single='MTTGeneral_8m';
const game=field=>'MTTGeneral_ICM8m'+field+'PTFT';
const directional=(s,other)=>s+' 對 '+other;
const pct=x=>(x*100).toFixed(1);
export const available=(n,metric)=>n.actions.some(a=>actionKind(a)===metric);
export const finalLabels=n=>({
  fold:'棄牌',
  call:n.actions.some(a=>a.code==='X')?'過牌':
    n.actor==='SB'&&!n.line[0].includes('R')?'補盲':'跟注',
  raise:'非全下加注',jam:'全下',
});

// The saved parent may be the opener, or another seat that folded before
// this defender. Confirm every recorded step without assuming that skipped
// folds have their own decision in the library.
function offer(n,nodes,codes,i){
  let j=codes.length;
  while(j>i){
    const p=nodes[n.parent],at=seats.indexOf(p?.actor);
    if(at<i||at>=j||p.board||p.gametype!==n.gametype||p.stage!==n.stage||
       String(p.positions)!==String(seats)||String(p.stacks)!==String(n.stacks)||
       p.line[0]!==codes.slice(0,at).join('-'))return;
    const action=p.actions.find(a=>a.code===codes[at]&&a.freq>0);
    if(!action)return;
    if(at===i){
      const {code,jam,freq}=action;
      const limp=code==='C';
      if(limp?at!==6||jam:!code.startsWith('R'))return;
      const amount=limp?1:code==='RAI'?p.depth:Number(code.slice(1));
      const cap=Math.min(p.depth,Math.max(...p.stacks.slice(i+1)));
      if(!Number.isFinite(amount)||(!limp&&(amount<=1||amount>cap||jam!==(amount===cap))))return;
      const primary=p.actions.filter(a=>a.code.startsWith('R')&&!a.jam).sort((a,b)=>b.freq-a.freq)[0];
      const suffix=jam?'-jam':primary?.code!==code?'-size'+amount:'';
      const title=limp?'補盲':jam?(amount<p.depth?'有效全下 ':'全下到 ')+amount+'bb':'開到 '+amount+'bb';
      return {i,amount,jam,freq,limp,title:p.actor+' '+title,key:limp?'limp':p.actor+suffix};
    }
    n=p;
    j=at;
  }
}

function route(n,nodes){
  if(n.street!=='preflop'||String(n.positions)!==String(seats)||n.stacks.length!==8||!Number.isFinite(n.pot)||
     n.depth!==n.stacks[seats.indexOf(n.actor)]||n.line.slice(1).some(Boolean))return;
  const codes=n.line[0].split('-').filter(Boolean),live=codes.filter(c=>c!=='F');
  const h=seats.indexOf(n.actor);
  if(!live.length){
    if(h!==codes.length||h===7||(h!==6&&n.actions.some(a=>a.code==='C')))return;
    return {key:n.actor,h,kind:'open',price:'first'};
  }
  // Keep earlier 3bet/4bet links, with a reference only on an identical history.
  if(live.length>1){
    const actions=events(n).filter(a=>a.code!=='F');
    const rival=seats.indexOf(actions.at(-1).seat);
    // A shove can use the same RAI code at very different effective prices.
    const price=[n.line[0],n.pot,...actions.map(a=>a.jam)].join('/');
    return {kind:'later',price,h,rival};
  }
  if(h!==codes.length)return;
  const open=offer(n,nodes,codes,codes.indexOf(live[0]));
  if(!open||Math.abs(n.pot-open.amount-(open.i===6?2:2.5))>.000001)return;
  const key=n.actor+'-'+open.key;
  return {key,kind:'reply',h,open,price:[open.i,open.amount,open.jam].join('/')};
}

// Build on metadata only. A numeric shove and an all-in code can encode
// the same price; neither is an alternative for a raise with chips behind.
export function finalIndex(tables,nodes){
  const byTable=new Map(tables.filter(t=>t.stage==='FT'&&t.remaining===8)
    .map(t=>[game(t.field)+'/'+t.stacks,t]));
  const stacks=new Set([...byTable.values()].map(t=>String(t.stacks)));
  const references=new Map(),known=new Map(),menus=new WeakMap(),bbReplies=new Set();
  for(const [id,n] of Object.entries(nodes)){
    if(n.board||!stacks.has(String(n.stacks)))continue;
    const t=byTable.get(n.gametype+'/'+n.stacks);
    if(t?n.stage!=='FT'||n.mode!=='ICM':n.mode!=='ChipEV'||n.gametype!==single||n.stage||id.startsWith('x-'))continue;
    const meta=route(n,nodes);
    if(!meta)continue;
    const k=[n.stacks,n.actor,meta.price].join('/');
    if(!t){
      references.set(k,references.has(k)?null:{id,...meta});
      continue;
    }
    if(meta.key){
      if(!menus.has(t))menus.set(t,{...t.lines});
      menus.get(t)[meta.key]??=id;
    }
    if(meta.h===7&&meta.open)bbReplies.add(t.id+'/'+meta.open.i);
    known.set(id,{...meta,id,k});
  }
  // FT defences are specific to this view. The general pressure timeline
  // and its separate approach tool retain their original line namespaces.
  const lines=t=>menus.get(t)??t.lines;
  function match(t,spot){
    const row=known.get(lines(t)?.[spot]);
    if(!row)return;
    const n=nodes[row.id];
    if(t.stage!=='FT'||t.remaining!==8||game(t.field)!==n.gametype||String(t.stacks)!==String(n.stacks))return;
    // The two regular fields can share a stack layout without sharing the
    // payouts. Only compare first-in decisions, never a reply at another price.
    let peer;
    if(row.kind==='open'&&(t.field===200||t.field===1000)){
      const field=t.field===200?1000:200;
      const table=byTable.get(game(field)+'/'+t.stacks);
      const other=table&&known.get(lines(table)?.[row.key]);
      if(other?.kind==='open'&&other.k===row.k&&nodes[other.id].gametype===game(field)){
        peer={id:other.id,table};
      }
    }
    return {...row,peer,hasBB:bbReplies.has(t.id+'/'+row.h),reference:references.get(row.k)??undefined};
  }
  return {lines,match};
}

export function finalTitle(match,spot){
  return match?.open?directional(seats[match.h],match.open.title):lineName(spot);
}

export function finalDirection(match,h,v){
  if(match?.kind==='later')return [match.h,match.rival];
  if(match?.kind==='open')return [match.h,v>match.h?v:7];
  return match?.open?[match.h,match.open.i]:[h,v];
}

function riskLine(t,h,v){
  const stack=t.stacks[h],other=t.stacks[v];
  const forward=pair(t,h,v).rp,reverse=pair(t,v,h).rp;
  if(!Number.isFinite(forward)||!Number.isFinite(reverse))return '';
  const cover=exposure(t,h,v);
  if(stack===other&&forward===reverse)
    return cover+'雙方的 RP 都是 '+pct(forward)+' 個百分點。';
  return cover+'RP 是 '+directional(seats[h],seats[v])+' '+pct(forward)+'、'+
    directional(seats[v],seats[h])+' '+pct(reverse)+' 個百分點。';
}

function change(n,chip,hand,metric){
  if(hand&&(!n.hands[hand]||!chip.hands[hand]))return '';
  const from=actionShares(chip,hand),to=actionShares(n,hand);
  const chosen=finalLabels(n)[metric];
  const label=(hand||'全範圍')+' 的'+chosen;
  const missing=[chip,n].filter(d=>!available(d,metric));
  if(missing.length)return missing.length===2?'兩邊都沒有'+chosen+'這個選項。':
    missing[0].mode+' 沒有'+chosen+'這個選項，無法直接比較這個行動。';
  const diff=to[metric]-from[metric];
  return label+'頻率'+(Math.abs(diff)<.0005?'相近，差距不到 0.1 個百分點。':
    (diff>0?'多 ':'少 ')+pct(Math.abs(diff))+' 個百分點。');
}

const rate=p=>p<.0001?'不到 0.01%':p<=.005?(p*100).toFixed(2)+'%':frequencyText(p);

// Compare conditional frequencies. Never transfer a risk premium to the
// current pot odds, or subtract chip EV from tournament EV.
export function finalReading(t,match,nodes,h,v,{hand,metric}){
  if(!match||match.kind==='later')return;
  const n=nodes[match.id],chip=nodes[match.reference?.id],opening=match.open;
  const title=opening?directional(n.actor,opening.title):n.actor+' '+n.depth+'bb 開池';
  const missing=h===7&&match.h===v&&!opening&&!match.hasBB?
    'BB 對 '+n.actor+' 的回應尚未收錄。先看 '+n.actor+' 拿什麼牌開池。':'';
  const risk=missing+riskLine(t,...finalDirection(match,h,v));
  if(!chip)return {title,risk,note:opening?
    '沒有同桌、同價的 ChipEV 回應，只列這條線的 ICM 策略。':'沒有相同八家籌碼的 ChipEV 單一尺寸開池解。'};
  const delta=change(n,chip,hand,metric);
  let note='固定八個座位與籌碼。兩種解可用的加注尺寸可能不同。';
  if(opening){
    const other=match.reference.open;
    const verb=opening.limp?'補盲':'使用這個尺寸';
    note=seats[opening.i]+' '+verb+'的頻率，ChipEV 是 '+rate(other.freq)+'，ICM 是 '+rate(opening.freq)+'。';
    note+=Math.min(other.freq,opening.freq)<=.005?'至少一邊很少走到這裡，先別把這條線推廣到其他尺寸。':
      '即使價格一樣，對手走到這裡的範圍也可能不同。';
  }
  return {title,risk,delta:delta&&'ChipEV → ICM　'+delta,note};
}
