import nodes from './data.js';
import published from './third.json' with {type:'json'};
import {thirdStyle} from './third-style.js';
import {amount,buttonReturn,coldIndex,connectReplies,openers,replyNote,replySteps,stack} from './third-replies.js';
import {movesText,showMoves} from './range-moves.js';
import {blindOptions} from './blind-options.js';
import {events,historyText,pct,seatOrder} from './notation.js';
import {actionLabel,bar,renderEvidence} from './evidence.js';
import {classes,handFrequency} from './hand-classes.js';
import {actionKind} from './strategy-profile.js';
import {actionColor} from './action-colors.js';
import {table} from './table.js';
import {withDecisions} from './on-demand.js';
import {share} from './share.js';

const start=['third','11601','CO-SB','all','model'];
const base='https://ai-poker-wizard.app/study/';
const stages={PCT25:'剩 250 人',BUBBLE180PT:'剩 180 人',BUBBLE160PT:'剩 160 人',BUBBLE152PT:'剩 152 人',FT:'決賽桌'};
const first=seatOrder.slice(0,-1);
const openerStep=slot=>openers.includes(slot.split('-')[0])&&/-(SB|BB|back|catch)$/.test(slot);
const groupKey=n=>[n.positions,n.stacks].join('/');
const model=n=>[n.mode,stages[n.stage]].filter(Boolean).join(' · ');
const blinds=n=>new Set(n.stacks).size===1?'等碼 '+n.depth+'bb':n.stacks.slice(-2).join('/')+'bb';
const handName=hand=>hand==='all'?'全範圍':hand;
const coldFloor=slot=>(slot==='cold-CO'||buttonReturn(slot))&&'到達權重低於 0.5%';
const known=(n,key)=>Object.hasOwn(n.hands,key)&&n.hands[key].reach>0;
const segment=(n,key)=>key==='all'?n.actions.map(a=>a.freq):known(n,key)?handFrequency(key,n.hands[key]):null;

// The public index arrives with this tool. Do not touch it at module load,
// or read any hand, URL or reach until the selected decisions are available.
let registry;
function tables(){
  if(registry)return registry;
  const seen=new Map(),index=coldIndex(nodes);
  for(const [key,slots] of Object.entries(published)){
    const rows=new Map();
    for(const [slot,id] of Object.entries(slots)){
      const n=nodes[id];
      if(!n)continue;
      rows.set(slot,{key,slot,id,n,moves:events(n)});
    }
    connectReplies(rows,nodes,index);
    if(rows.size)seen.set(key,rows);
  }
  return registry=seen;
}

// RAI and a numeric effective shove sometimes name the same investment.
// Compare the wager itself, including the player, rather than its ordinal.
function signature(row,changeOpener){
  const {moves,n}=row;
  const opener=changeOpener&&moves.find(e=>e.code!=='F')?.seat;
  return moves.filter(e=>!changeOpener||e.code!=='F').map(e=>{
    const seat=e.seat===opener?'open':e.seat;
    const value=e.code.startsWith('R')?(e.jam?'jam':'raise')+amount(e.code,stack(n,e.seat)):e.code;
    return seat+value;
  }).join('/');
}

function candidates(row,axis){
  const {slot,key,n}=row,bySeat=axis==='opener';
  let list;
  if(bySeat){
    if(!openerStep(slot))return [];
    const role=slot.slice(slot.indexOf('-')+1);
    list=openers.map(p=>tables().get(key).get(p+'-'+role));
  }else{
    list=Array.from(tables().values(),t=>t.get(slot));
  }
  return list.filter(other=>other&&other!==row&&groupKey(other.n)===groupKey(n));
}

function choices(row,axis){
  const bySeat=axis==='opener',n=row.n;
  const exact=candidates(row,axis).filter(other=>{
    if(other.n.depth!==n.depth||(!bySeat&&other.n.actor!==n.actor))return false;
    return signature(row,bySeat)===signature(other,bySeat);
  });
  if(bySeat)return exact;
  // Prefer the matched ordinary payout when studying bounties, otherwise
  // start from the same eight stacks priced in chips.
  function priority({n:p}){
    if(n.mode==='PKO'&&n.stage===p.stage&&p.mode==='ICM')return 0;
    if(p.mode==='ChipEV')return 1;
    if(p.stage===n.stage)return 2;
    if(n.mode==='ChipEV'&&p.mode==='ICM'&&p.stage==='BUBBLE152PT')return 3;
    return 4+Object.keys(stages).indexOf(p.stage);
  }
  return exact.sort((a,b)=>priority(a)-priority(b));
}

const peerKey=(r,axis)=>axis==='opener'?r.slot.split('-')[0]:r.key;
function resolve(parts){
  if(!parts||(parts.length===1&&parts[0]==='third'))parts=start;
  if(!Array.isArray(parts)||parts[0]!=='third')return;
  const via=parts.at(-1)?.startsWith?.('via-')&&parts.at(-1).slice(4);
  const core=via?parts.slice(0,-1):parts;
  if(![5,6].includes(core.length))return;
  const [,key,slot,hand,axis,peer]=core;
  const row=tables().get(key)?.get(slot);
  if(!row||!(hand==='all'||classes.includes(hand))||!['model','opener'].includes(axis))return;
  if(axis==='opener'&&!openerStep(slot))return;
  const routes=paths(key);
  const route=routes.find(l=>(!via||l.code===via)&&l.steps.includes(row));
  if(!route)return;
  const options=choices(row,axis);
  const other=core.length===5?options[0]:options.find(r=>peerKey(r,axis)===peer);
  if(core.length===6&&!other)return;
  return {row,other,hand,options,axis,parts,peer,route,routes};
}

const ids=state=>state?[state.row.id,...state.other?[state.other.id]:[]]:[];
export function thirdIds(parts){return ids(resolve(parts));}

function name(r,axis){
  if(axis==='model')return model(r.n);
  const p=peerKey(r,axis);
  return p+' '+stack(r.n,p)+'bb 開';
}

function terms({n,moves}){
  const started=moves.some(e=>e.code.startsWith('R'));
  return n.actions.map((a,i)=>{
    const kind=actionKind(a);
    const size=a.code.startsWith('R')?amount(a.code,n.depth):0;
    const title=kind==='jam'?'全下到 '+size+'bb':
      kind==='raise'&&!started&&n.actor!=='SB'?'開到 '+size+'bb':actionLabel(a,n);
    return {i,title,kind,size,color:actionColor(a,n)};
  });
}
const ranks=['fold','call','raise','jam'];
const leader=(row,v)=>terms(row).reduce((a,b)=>v[a.i]>=v[b.i]?a:b);
const rate=(x,hand)=>{
  if(x==null)return '—';
  if(hand==='all')return pct(x);
  if(x>0&&x<.00005)return '＜0.01%';
  if(x<1&&x>.99995)return '＞99.99%';
  return +(100*x).toFixed(2)+'%';
};
const magnitude=(x,hand)=>Math.abs(x)<1e-9?'0':rate(Math.abs(x),hand).slice(0,-1);
function shift(x,hand){
  if(x==null)return '—';
  const size=magnitude(x,hand);
  if(size==='0')return size;
  if(/^[＜＞]/.test(size))return (x>0?'↑':'↓')+size;
  return (x>0?'+':'−')+size;
}

function read(row,hand){
  if(!row)return;
  return {row,values:segment(row.n,hand),terms:terms(row)};
}

function contrast({row,other,hand}){
  const left=read(other,hand),right=read(row,hand);
  const both=[left,right].filter(Boolean);
  const all=new Map(both.flatMap(x=>x.terms.map(t=>[t.title,t])));
  const lines=[...all.values()].sort((a,b)=>ranks.indexOf(a.kind)-ranks.indexOf(b.kind)||a.size-b.size)
    .map(term=>{
      const get=side=>side?.values?.[side.terms.find(t=>t.title===term.title)?.i];
      const a=get(left),b=get(right);
      return {...term,a,b,delta:a==null||b==null?null:b-a};
    });
  return {left,right,both,lines};
}

export function thirdLinks(){
  const links=[];
  for(const [key,steps] of tables())for(const [slot,row] of steps){
    if(slot!==row.slot)continue; // Reused short-stack jam, already indexed.
    const axis=buttonReturn(slot)?'model':['model','opener'].find(a=>choices(row,a).length)||
      (openerStep(slot)&&!published[key][slot]?'model':null);
    if(axis)links.push({path:['third',key,slot,'all',axis].join('/'),id:row.id});
  }
  return links;
}

const lanes=[
  ['CO','CO 開，BTN 棄',['CO','CO-BTN','CO-SB','CO-BB','CO-back']],
  ...first.filter(p=>openers.includes(p)&&p!=='CO').map(p=>[p,p+' 開池',[p,p+'-SB',p+'-BB',p+'-back']]),
  ['sq','CO 開，BTN 跟',['CO','CO-BTN','sq-SB','sq-BB','sq-CO','sq-BTN']],
  ['cold','CO 開，BTN 加',['CO','CO-BTN','cold-SB','cold-BB','cold-CO']],
  ['first','前面都棄牌',first],
];
function paths(key){
  const rows=tables().get(key);
  return lanes.flatMap(([code,label,slots])=>{
    const steps=slots.map(k=>rows.get(k)).filter(Boolean);
    const valid=code==='first'?steps.length:steps.some(r=>r.slot.startsWith(code+'-'));
    const title=code==='CO'&&!rows.has('CO-SB')?'CO 開池':label;
    if(!valid)return [];
    if(code==='cold')return [{code,label,steps},...[...rows.values()].filter(r=>buttonReturn(r.slot))
      .map(r=>({code:r.slot,label:condition(r),steps:[...steps,r]}))];
    const main={code,label:title,steps},sb=rows.get(code+'-SB');
    if(!sb||!openers.includes(code))return [main];
    if(rows.has(code+'-catch'))steps.push(rows.get(code+'-catch'));
    const alternates=replySteps(sb,rows).flatMap(({next})=>{
      if(!next||steps.includes(next))return [];
      const lane=next.slot.slice(0,-3),price=next.moves.at(-1);
      const branch=steps.slice(0,steps.indexOf(sb)+1);
      branch.push(next,...[rows.get(lane+'-back'),rows.get(lane+'-catch')].filter(Boolean));
      return [{code:lane,label:code+' 開，'+condition(next),steps:branch,price:!price.jam&&next}];
    });
    const big=rows.get(code+'-BB');
    if(alternates.length&&big)main.label=code+' 開，'+condition(big);
    return [main,...alternates];
  });
}
// CO's opening decision and BTN facing the open occur in three timelines.
// Retain the chosen continuation while revisiting their shared ancestors.
function destination(state,next,via=state.route.code,peer=state.peer){
  const axis=state.axis==='opener'&&!openerStep(next.slot)?'model':state.axis;
  const target=['third',next.key,next.slot,state.hand,axis];
  if(peer&&choices(next,axis).some(r=>peerKey(r,axis)===peer))target.push(peer);
  const valid=paths(next.key).filter(l=>l.steps.includes(next));
  const branch=valid.find(l=>l.code===via);
  if(branch&&branch!==valid[0]&&(!buttonReturn(via)||
    signature(state.route.steps.at(-1))===signature(branch.steps.at(-1))))target.push('via-'+via);
  return target;
}

function precision({lines,left},hand){
  if(!left)return '';
  const missing=lines.some(t=>t.delta==null);
  const rounded=hand==='all'&&lines.some(({a,b,delta})=>delta!=null&&
    (Math.round(1000*b)-Math.round(1000*a)!==Math.round(1000*delta)||
      [a,b,Math.abs(delta)].some(x=>x>0&&x<.0005||x>.9995&&x<1)));
  return [missing&&'「—」表示缺少該尺寸或手牌明細。',rounded&&'差值先相減，再四捨五入。'].filter(Boolean).join('');
}

function examples({row,other}){
  if(!other)return [];
  const out=[],seen=new Set();
  const handList=new Set(['T9s','JTs','AA','55','A5s','ATo','QJo','KJs','99','AQs',...classes]);
  for(const hand of handList){
    const a=segment(other.n,hand),b=segment(row.n,hand);
    if(!a||!b)continue;
    const old=leader(other,a),now=leader(row,b);
    const route=old.kind+'-'+now.kind;
    if(old.kind===now.kind||seen.has(route)||a[old.i]<.55||b[now.i]<.55)continue;
    seen.add(route);
    out.push({hand,old,now});
    if(out.length===3)break;
  }
  return out;
}

function scope({row,other,hand,axis}){
  const peers=[row,other].filter(Boolean);
  const tournament=peers.some(r=>r.n.mode!=='ChipEV')?
    'ICM 與 PKO 採 1,000 人賽的解。即使八家籌碼相同，其他桌的籌碼和先前的範圍仍可能不同。':
    'ChipEV 只比較籌碼期望值。';
  const locked=hand==='all'?'全範圍只算走到這一步的牌，換到下一家就換了計算對象。':
    '鎖定 '+hand+' 後，每一步都看輪到的那一家拿這手牌怎麼打。';
  const notes=[tournament,locked];
  if(axis==='model'&&other)notes.push('八家籌碼與先前的加注金額相同。輪到這家時，可選的加注尺寸仍可能不同。');
  for(const {n,moves} of peers.filter(r=>r.n.mode==='PKO')){
    const out=new Set(moves.filter(e=>e.code==='F').map(e=>e.seat));
    const cash=n.positions.flatMap((p,i)=>!out.has(p)&&Number.isFinite(n.bounties?.[i])?[p+' '+n.bounties[i]+'bb']:[]);
    if(cash.length)notes.push(model(n)+' 的賞金折算為 '+cash.join('、')+'。只有淘汰對手才能領賞金，不能把它直接加進底池。');
  }
  return notes;
}

function reason({row,other,axis,hand}){
  const {n,slot,moves}=row;
  const active=moves.filter(e=>e.code!=='F');
  const raise=active.at(-1);
  const opener=active[0]?.seat;
  const different=axis==='opener'&&other&&stack(n,opener)!==stack(n,other.moves.find(e=>e.code!=='F').seat);
  const note=different?'換開池位置時，開池者的碼量也跟著換，不能把差距全算在位置上。':'';
  const options=blindOptions(n,active);
  if(options)return options+note;
  const reply=(openerStep(slot)||buttonReturn(slot))&&replyNote(row);
  if(reply)return reply+note;
  if(note)return note;
  if(slot==='sq-SB')return 'BTN 已經跟了 2bb，現在 SB 再加注就是 squeeze。多了跟注的籌碼可爭，也多一家可能繼續，BB 還沒表態。';
  if(slot==='CO-BTN')return 'BTN 平跟能在翻後取得位置，但 SB 和 BB 都還有機會再加注，也可能讓你付了 2bb 卻看不到翻牌。';
  if(slot==='sq-BTN')return 'CO 已經棄牌。BTN 先前跟的 2bb 留在底池裡，只要計算現在還得補多少。';
  if(n.actor===opener&&raise?.code.startsWith('R')){
    const cost=Math.min(n.depth,amount(raise.code,stack(n,raise.seat)))-2;
    const behind=slot==='sq-CO';
    return '前面開的 2bb 已經在池裡，現在跟注再補 '+cost+'bb。'+(behind?'BTN 還有行動權。':raise.jam?'跟完直接攤牌。':'跟完還有翻後要打。');
  }
  if(slot.endsWith('-SB')&&opener){
    const covered=stack(n,opener)>=n.depth&&stack(n,'BB')>=n.depth;
    if(row.id==='cold-11601-CO-SB'&&other?.id==='cold-8026-CO-SB'){
      if(hand==='JTs')return '跟注還要等 BB 表態，直接推則有機會逼兩家棄牌。實戰要特別留意 CO 和 BB 會用哪些牌接推。';
      if(hand==='AA')return 'AA 只加到 4bb，可能讓一些不想接 10bb 的弱牌跟進。換成 JTs，留住這些牌就未必划算。';
      if(hand==='all')return 'CO 有 40bb，BB 有 15bb，都能淘汰 SB。泡沫期少跟的牌去了哪裡？T9s 直接棄，JTs 卻有約七成推。';
    }
    if(n.mode==='PKO'){
      if(stack(n,opener)>n.depth)return '就算贏下對 '+opener+' 的全下，SB 也拿不到他的賞金。先看誰能淘汰誰，再想 BB 還能不能跟進。';
      return 'SB 有 '+n.depth+'bb，'+opener+' 有 '+stack(n,opener)+'bb。SB 能淘汰開池者，但 BB 還沒表態，不能先把賞金當成已經贏到的籌碼。';
    }
    return 'SB 跟注只要再補 1.5bb，卻還要過 BB 這一關。'+(covered?'兩家都能打光 SB 的籌碼。':'就算看到翻牌，SB 也得先行動。');
  }
  if(!active.length)return n.actor==='SB'?'前面都棄牌，SB 還能補盲，翻後由 SB 先說話。':
    '後面還有 '+(n.positions.length-n.positions.indexOf(n.actor)-1)+' 家能行動。先看誰能讓你打光，再分開看小加注和全下。';
  return '換到下一家時，'+(hand==='all'?'全範圍只算走到這一步的牌。':'同一手牌改拿在新位置，兩家不會同時拿它。');
}

const unit=n=>n.unit==='bb'?'bb':' 個獎金 EV 單位';
function valueGap({right},hand){
  if(hand==='all'||!right.values)return '';
  const n=right.row.n,h=n.hands[hand];
  const [best,runner]=[...right.terms].sort((a,b)=>h.ev[b.i]-h.ev[a.i]);
  const gap=+(h.ev[best.i]-h.ev[runner.i]).toFixed(5);
  const result=gap?'比「'+runner.title+'」多 '+gap+unit(n):'和「'+runner.title+'」的 EV 相同';
  const caveat=right.values[runner.i]>right.values[best.i]?'頻率與 EV 排序不同，微小差距可能來自解算收斂誤差。':'';
  return '這一桌，「'+best.title+'」'+result+'。'+caveat;
}

function takeaway(state,info){
  const {hand,row,axis,other}=state;
  const {both,left,right,lines}=info;
  const missing=both.filter(s=>!s.values);
  if(missing.length){
    const zero=s=>s.row.n.mass?.[classes.indexOf(hand)]===0;
    const absent=missing.filter(zero);
    const notes=missing.filter(s=>!zero(s)).map(s=>name(s.row,axis)+' 的 '+hand+' 未收錄精確策略，無法計算這手的差距。');
    if(absent.length){
      const {row:r}=absent[0],previous=r.moves.find(m=>m.seat===r.n.actor);
      const who=absent.length===2?'兩組的':name(r,axis)+' 的';
      const seat=absent.some(s=>s.row.n.actor!==r.n.actor)?'開池者':r.n.actor;
      const cue=previous?'請先看 '+seat+' 拿這手牌會不會'+previous.verb+'。':'這手牌在前面的行動就已經很少出現。';
      const why=coldFloor(r.slot)||'在這一步的到達組數四捨五入後為 0';
      notes.push(who+' '+hand+' '+why+'。'+cue);
    }
    return notes.join('');
  }
  if(!left)return '目前只有這一組解。'+(candidates(row,axis).length?'其他組的加注金額或決策者碼量不同，分開看。':'');
  if(hand!=='all'){
    const before=leader(other,left.values),after=leader(row,right.values);
    if(before.title===after.title)return '拿 '+hand+'，兩邊都最常'+after.title+'。';
    return '拿 '+hand+'，最常用的打法從「'+before.title+'」變成「'+after.title+'」。';
  }
  const differences=lines.filter(a=>a.delta!=null&&a.kind!=='fold').sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
  const biggest=differences[0];
  if(!biggest||Math.abs(biggest.delta)<.0005)return '兩邊相同尺寸的行動比例接近，仍可換一手牌比較。';
  const next=differences[1];
  const change=a=>a.title+(a.title.endsWith('bb')?' ':'')+(a.delta>0?'增加':'減少')+' '+magnitude(a.delta,hand)+' 個百分點';
  return change(biggest)+(next&&Math.abs(next.delta)>.005?'，'+change(next):'')+'。';
}

const source=r=>'[GTO Wizard · '+model(r.n)+' · '+historyText(r.n)+']('+r.n.url+')';
const link=(title,parts)=>'['+title+']('+base+parts.join('/')+')';
const evText=(s,hand)=>{
  const n=s.row.n;
  return s.terms.map(t=>t.title+' '+n.hands[hand].ev[t.i]+unit(n)).join('、');
};
function condition({n,moves,slot}){
  const active=moves.filter(e=>e.code!=='F');
  if(!active.length)return '率先入池';
  if(active.length===1&&slot!=='CO-SB')return '面對 '+active[0].seat+' 開池';
  const event=moves.at(-1);
  if(event.code==='F')return event.seat+' 已棄牌';
  if(event.code==='C')return event.seat+' 已跟注';
  return event.seat+(event.jam?' 推 ':' 加 ')+amount(event.code,stack(n,event.seat))+'bb';
}

// At CO → BTN a fold, call and 3bet lead to distinct SB decisions. Show
// only children in the table's index and carry the selected hand forward.
function branches(state){
  const {row,routes}=state;
  if(row.slot!=='CO-BTN')return [];
  return routes.flatMap(r=>{
    if(r.code.startsWith('CO-')||buttonReturn(r.code))return [];
    const i=r.steps.indexOf(row);
    const next=i>=0&&r.steps[i+1];
    if(!next||next.n.actor!=='SB')return [];
    const action=next.moves[row.moves.length];
    if(action?.seat!=='BTN')return [];
    return [{next,title:condition(next),via:r.code,path:destination(state,next,r.code)}];
  });
}

function replies(state){
  const {row}=state;
  if(!openerStep(row.slot)&&row.slot!=='cold-CO')return [];
  return replySteps(row,tables().get(row.key)).map(({title,next})=>({
    title,path:next&&destination(state,next),
  }));
}

function reverse(state){
  const {row,other,axis,route}=state,from=peerKey(row,axis);
  const via=axis==='opener'?peerKey(other,axis)+route.code.slice(from.length):route.code;
  return destination(state,other,via,from);
}

// Show the range overlap, but don't turn a below-threshold hand into 0%.
function moveSelection(state){
  const {row,other,hand}=state;
  if(other&&hand!=='all'&&(!known(row.n,hand)||!known(other.n,hand)))return {...state,hand:'all'};
  return state;
}

export function thirdText(parts){
  const state=resolve(parts);
  if(!state)return null;
  const {row,other,hand,axis}=state,{n}=row;
  const info=contrast(state);
  const {both,lines}=info;
  const {route}=state;
  const head=['行動',...both.map(s=>name(s.row,axis)),...other?['變化（百分點）']:[]];
  const tr=cells=>'| '+cells.join(' | ')+' |';
  const notes=[
    '# 翻前三家攻防 · '+n.actor+' '+n.depth+'bb · '+handName(hand),
    model(n)+' · '+historyText(n)+'。底池 '+n.pot+'bb。',
    '各家起始籌碼（已扣前注）'+n.positions.map((p,i)=>p+' '+n.stacks[i]+'bb').join('、')+'。',
    [tr(head),tr(head.map(()=>'---')),...lines.map(t=>tr(other?
      [t.title,rate(t.a,hand),rate(t.b,hand),shift(t.delta,hand)]:[t.title,rate(t.b,hand)]))].join('\n'),
    [takeaway(state,info),valueGap(info,hand),reason(state)].filter(Boolean).join(' '),
    precision(info,hand),
    hand==='all'?examples(state).map(({hand,old,now})=>link(hand,[...state.parts.slice(0,3),hand,...state.parts.slice(4)])+' '+old.title+' → '+now.title).join(' · '):
      both.filter(s=>s.values).map(s=>name(s.row,axis)+' 的 '+hand+'　'+evText(s,hand)).join('\n\n'),
    hand!=='all'&&'EV 限同一桌的行動間比較，極小的差距可能受解算收斂精度影響。',
    movesText(moveSelection(state)),
    '## '+route.label,
    route.steps.map(s=>link('輪到 '+s.n.actor+' · '+condition(s),destination(state,s))).join(' · '),
    branches(state).map(b=>link(b.title+'，看 SB 回應',b.path)).join(' · '),
    replies(state).map(b=>b.path?link(b.title,b.path):b.title).join(' · '),
    other&&link('改從對照組看這手牌',reverse(state)),
    '## 比較條件與來源',...scope(state),...both.map(s=>source(s.row)),link('開啟互動比較',state.parts),
  ];
  return notes.filter(Boolean).join('\n\n');
}

const opt=(key,value,active)=>`<option value="${key}" ${key===active?'selected':''}>${value}</option>`;
const input=(key,title,options)=>`<label>${title}<select data-third-${key} aria-label="${title}">${options}</select></label>`;
function entry(steps,row){
  const [opener]=row.slot.split('-');
  if(buttonReturn(row.slot)){
    const same=steps.get(row.slot);
    if(same&&signature(same)===signature(row))return same;
    return steps.get('cold-CO')||steps.get('cold-BB')||steps.get('cold-SB')||steps.get('CO-BTN')||steps.get('CO');
  }
  if(openerStep(row.slot)){
    // On a 10bb table the original -BB and -back already follow a shove.
    // If the other table has no such decision, return to SB's choices.
    const pushed=r=>r?.moves.some(m=>m.seat==='SB'&&m.jam);
    const jam=pushed(row);
    const slot=jam?opener+'-jam-'+row.slot.split('-').at(-1):row.slot;
    const next=steps.get(slot);
    if(next&&signature(next)===signature(row))return next;
    if(steps.has(opener+'-SB'))return steps.get(opener+'-SB');
  }
  return steps.get(row.slot)||steps.get(opener)||steps.get('CO')||steps.values().next().value;
}

function controls(state){
  const {row,hand,routes,route}=state;
  const options=Array.from(tables().values(),t=>entry(t,row)).sort((a,b)=>
    stack(a.n,'SB')-stack(b.n,'SB')||a.n.mode.localeCompare(b.n.mode)||
    Object.keys(stages).indexOf(a.n.stage)-Object.keys(stages).indexOf(b.n.stage))
    .map(t=>opt(t.key,model(t.n)+' · '+blinds(t.n)+(t.slot===row.slot?'':' · 另看 '+t.n.actor),row.key)).join('');
  const open=route.code==='first';
  const hands=[['口袋對',2],['同花','s'],['不同花','o']].map(([title,type])=>
    '<optgroup label="'+title+'">'+classes.filter(k=>(k[2]||2)===type).map(k=>opt(k,k,hand)).join('')+'</optgroup>');
  return `<div class="third-filters">
    ${input('table','賽制與階段 · SB / BB',options)}
    ${input('route','翻前路線',routes.map(r=>opt(r.code,r.label,route.code)).join(''))}
    ${input('hand','鎖定手牌',opt('all','全範圍',hand)+hands.join(''))}
  </div>
  <div class="third-flow" role="group" data-count="${route.steps.length}" aria-label="${open?'率先入池的位置':'沿行動順序切換決策'}">
    ${route.steps.map(r=>`<button data-third-step="${r.slot}" ${r===row?'aria-current="step"':''}>
      <span>${open?'':'輪到 '}${r.n.actor}</span><small>${open?r.n.depth+'bb':condition(r)}</small>
    </button>`).join(open?'':'<i aria-hidden="true">→</i>')}
  </div>`;
}

function summary(state){
  const {row,other,axis,options,hand}=state,{n}=row;
  const info=contrast(state);
  const {lines,both}=info;
  const samples=examples(state),next=branches(state),notes=precision(info,hand);
  const onward=replies(state);
  const explanation=[valueGap(info,hand),reason(state)].filter(Boolean).join(' ');
  const switcher=openerStep(row.slot)?`<div class="third-axis">${['model','opener'].map(a=>
    `<button data-third-axis="${a}" aria-pressed="${axis===a}">${a==='model'?'換賽制或階段':'換開池位置'}</button>`).join('')}</div>`:'';
  const peer=options.length>1?input('peer','對照',options.map(o=>opt(peerKey(o,axis),name(o,axis),peerKey(other,axis))).join('')):'';
  const empty=coldFloor(row.slot)||'到達組數約 0';
  const side=s=>`<div class="third-side">${s.row===other&&peer?peer:'<strong><small>'+(s.row===other?'對照':'目前')+'</small><b>'+name(s.row,axis)+'</b></strong>'}
    ${s.values?bar(s.row.n,s.values):s.row.n.mass?.[classes.indexOf(hand)]===0?'<small>'+empty+'</small>':'<small>未收錄 '+hand+' 明細</small>'}</div>`;
  const grid=lines.map(t=>`<tr><th scope="row"><i style="background:${t.color}"></i>${t.title}</th>
    ${other?'<td>'+rate(t.a,hand)+'</td>':''}<td>${rate(t.b,hand)}</td>
    ${other?`<td style="color:var(--${t.kind}-light)">${shift(t.delta,hand)}</td>`:''}</tr>`).join('');
  return `<div class="third-caption"><h2>${n.actor} ${n.depth}bb · ${handName(hand)}</h2>${switcher}</div>
    <p class="third-history">${historyText(n)}</p>
    ${onward.length?`<div class="third-replies" role="group" aria-label="沿行動看回應">${onward.map(b=>b.path?
      `<button data-third-reply="${b.path[2]}">${b.title}</button>`:`<small>${b.title}</small>`).join('')}</div>`:''}
    <div class="third-bars">${both.map(side).join('')}</div>
    <table class="third-values"><thead><tr><th>行動</th>${other?'<th>對照</th>':''}<th>目前</th>
      ${other?'<th>變化<span>（百分點）</span></th>':''}</tr></thead><tbody>${grid}</tbody></table>
    ${notes?'<small>'+notes+'</small>':''}
    <div class="third-take"><strong>${takeaway(state,info)}</strong><p>${explanation}</p></div>
    ${samples.length?'<small>比較最常用的行動　對照 → 目前</small>':''}
    <div class="third-hands">${hand!=='all'?'<button data-third-pick="all">全範圍</button>':''}
    ${samples.map(({hand:key,old,now})=>`<button data-third-pick="${key}" aria-pressed="${hand===key}"><b>${key}</b>${old.title} → ${now.title}</button>`).join('')}</div>
    ${next.length?`<div class="third-next">接著看 SB${next.map(b=>`<button data-third-next="${b.via}">${b.title} →</button>`).join('')}</div>`:''}
    <div class="third-links">${other?'<button data-third-swap>與對照組互換</button>':''}<small>GTO Wizard</small>${both.map(s=>`<a href="${s.row.n.url}" target="_blank" rel="noopener noreferrer">${s.row===row?'目前':'對照'}原解 ↗</a>`).join('')}</div>
    <details class="third-note"><summary>比較條件${both.some(s=>s.row.n.mode==='PKO')?'與賞金':''}</summary>
      ${scope(state).map(s=>'<p>'+s+'</p>').join('')}</details>`;
}

export function third(el,parts,embedded=false){
  let mode;
  function open(path,focus){
    const state=resolve(path);
    if(!state){el.innerHTML='<p>找不到這組對照。<a href="#third">回到翻前三家攻防</a></p>';return;}
    withDecisions(el,ids(state),()=>paint(state,focus));
  }
  function paint(state,focus){
    const {row,route}=state;
    el.innerHTML=`<style>${thirdStyle}</style><section class="third">
      ${embedded?'':'<h1>翻前三家攻防</h1>'}
      <div class="third-config"></div>
      <div class="third-study">
        <div class="third-table"><button type="button" aria-expanded="false" aria-controls="third-board">看牌桌與行動重播</button><div id="third-board"></div></div>
        <section class="third-summary" aria-live="polite"></section>
      </div>
      <section class="range-moves" aria-label="比較手牌組數" hidden></section>
      <div class="third-link"></div>
      <details class="third-evidence"><summary>展開${state.other?'兩組':'目前的'}手牌範圍與 EV</summary><div></div></details>
    </section>`;
    const root=el.querySelector('.third');
    const get=q=>root.querySelector(q);
    const demo=get('.third-table>button'),extra=get('.third-evidence');
    function update(){
      get('.third-config').innerHTML=controls(state);
      get('.third-summary').innerHTML=summary(state);
      mode=showMoves(get('.range-moves'),moveSelection(state),mode);
      const path=state.parts.join('/');
      get('.third-link').innerHTML=share(path)+(embedded?
        '<a class="back" href="/study/'+path+'">單獨開啟這個比較 →</a>':'');
    }
    function pick(hand){
      state.hand=hand;
      state.parts=[...state.parts];
      state.parts[3]=hand;
      update();
    }
    update();
    table(get('#third-board'),[row.n]);
    demo.onclick=()=>demo.setAttribute('aria-expanded',String(demo.getAttribute('aria-expanded')!=='true'));
    extra.ontoggle=()=>{
      if(extra.open)renderEvidence(extra.querySelector('div'),ids(state),state.hand==='all'?undefined:state.hand,true,pick);
    };
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const {thirdStep:step,thirdAxis:a,thirdPick:h,thirdNext:via,moveMode,moveHand}=b.dataset;
      if(moveMode){
        mode=showMoves(get('.range-moves'),moveSelection(state),moveMode);
        get('[data-move-mode="'+mode+'"]').focus({preventScroll:true});
      }
      if(moveHand){
        const path=[...state.parts];
        path[3]=moveHand;
        open(path,'[data-move-hand="'+moveHand+'"]');
      }
      if(via)open(branches(state).find(b=>b.via===via).path,'[aria-current=step]');
      if(b.dataset.thirdReply)open(replies(state).find(r=>r.path?.[2]===b.dataset.thirdReply).path,'[aria-current=step]');
      if(b.hasAttribute('data-third-swap'))open(reverse(state),'[data-third-swap]');
      if(step)open(destination(state,tables().get(row.key).get(step)),'[aria-current=step]');
      if(a)open([...state.parts.slice(0,4),a,...state.parts.filter(p=>p.startsWith('via-'))],'[data-third-axis="'+a+'"]');
      if(h)open([...state.parts.slice(0,3),h,...state.parts.slice(4)],'[data-third-hand]');
    };
    root.onchange=e=>{
      const input=e.target,v=input.value;
      if(input.matches('[data-third-table]'))open(destination(state,entry(tables().get(v),row)),'[data-third-table]');
      if(input.matches('[data-third-route]')){
        const {steps,price}=state.routes.find(l=>l.code===v);
        const next=buttonReturn(v)?steps.at(-1):price||steps.find(r=>r.n.actor==='SB'&&r.slot!=='SB')||steps.find(r=>r.slot.startsWith(v+'-'))||steps[0];
        open(destination(state,next,v),'[data-third-route]');
      }
      if(input.matches('[data-third-hand]'))open([...state.parts.slice(0,3),v,...state.parts.slice(4)],'[data-third-hand]');
      if(input.matches('[data-third-peer]'))open(destination(state,row,route.code,v),'[data-third-peer]');
    };
    if(focus)get(focus)?.focus({preventScroll:true});
  }
  open(parts);
}
