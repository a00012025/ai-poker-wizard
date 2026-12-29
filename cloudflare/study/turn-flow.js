import {listedSuitDecision} from './suit-decisions.js';
import {madeCategory} from './runout.js';
import {jointDeal} from './deal-mass.js';
import {bandIndex,bandLabels} from './turn-shape-codec.js';
import {turnPair} from './turn-shape-reading.js';
import {equityPath} from './equity-lines.js';
import {boardText,frequencyText} from './notation.js';

export const destinations=[...bandLabels,'轉牌擋住','未到達'];
export const baseNote='把 A 的全範圍當成 100%，逐手保留原來的合法配牌權重。右側只追蹤這批牌在 B 的去向，無法代表 B 的整體分布。';

// Match physical cards without requiring the solver to list them in the
// same order. Only A supplies probability, including below the action cutoff.
export function alignHoldings(origin,peer,turn){
  const lookup=new Map(peer.filter(r=>r.p>0).map(r=>[r.combo,r]));
  const groups=bandLabels.map((label,i)=>({
    label,p:0,cells:destinations.map((label,j)=>({from:i,to:j,label,p:0,hands:[]}))
  }));
  for(const a of origin){
    if(!(a.p>0))continue;
    const first=a.combo.slice(0,2),last=a.combo.slice(2);
    const b=lookup.get(a.combo)||lookup.get(last+first)||null;
    const dest=b?bandIndex(b.equity):first===turn||last===turn?4:5;
    const group=groups[bandIndex(a.equity)],cell=group.cells[dest];
    group.p+=a.p;
    cell.p+=a.p;
    cell.hands.push({a,b});
  }
  return groups;
}

// A changed band makes the best first example. If no hand crosses a
// boundary, show a real departure or a surviving group instead.
export function highlight(cells){
  const score=c=>c.p?c.p+Number(c.from!==c.to)+Number(c.to<4&&c.from!==c.to):0;
  return cells.reduce((best,c)=>score(c)>score(best)?c:best);
}

export function example(hands){
  const score=({a,b})=>a.p+Number(a.reach>=.005&&(!b||b.reach>=.005));
  return hands.reduce((best,h)=>score(h)>score(best)?h:best);
}

export function turnFlow(a,b){
  const pair=turnPair(a,b);
  if(!pair)return null;
  const {rows,axis}=pair,actor=rows[0].actor;
  const [source,target]=rows.map(r=>jointDeal(r.id).find(s=>s.pos===actor));
  if(!source||!target)return null;
  const origins=alignHoldings(source.rows,target.rows,rows[1].turn);
  const targets=destinations.map((label,to)=>({
    label,to,p:origins.reduce((sum,o)=>sum+o.cells[to].p,0)
  })).filter(c=>c.to<4||c.p);
  const labels=rows.map(r=>axis==='line'?r.label:boardText(r.turn));
  return {actor,rows,axis,labels,origins,targets};
}

export function flowShare(p){
  if(!p)return '0%';
  if(p<.0000005)return '＜0.0001%';
  if(p>.99995&&p<1-1e-12)return '＞99.99%';
  return (p*100).toFixed(p<.0001?4:2)+'%';
}

function cardLink(row,hand){
  return equityPath(row.id,hand.key,'80','joint',row.role==='ip'?0:1,hand.combo);
}

const bandName=i=>i===0?'不到 25%':i===3?'至少 75%':'落在 '+bandLabels[i];

export function flowSentence(model,cell){
  const {actor,origins,rows}=model;
  const amount=flowShare(cell.p),start=origins[cell.from];
  const scope='在 A，'+actor+' 有 '+flowShare(start.p)+' 的牌勝率'+bandName(cell.from)+'。';
  if(cell.to===4)return scope+'當中拿著 '+boardText(rows[1].turn)+' 的牌占 A 全範圍 '+amount+'，換成 B 就會撞牌。';
  if(cell.to===5)return scope+'其中沒走到 B 的牌占 A 全範圍 '+amount+'，不能算成勝率 0%。';
  const to=cell.to===3?'75% 以上':cell.label;
  const change=cell.from===cell.to?'留在同一段':cell.to===0?'跌破 25% ':(cell.from>cell.to?'降到 ':'升到 ')+to+' ';
  return scope+'換成 B，其中'+change+'的牌占 A 全範圍 '+amount+'。';
}

// Round a close result less aggressively if one decimal place would
// display a hand in the next band. A true boundary is in that next band.
export function flowEquity(x){
  const edge=(bandIndex(x)+1)*25;
  if(edge<100&&Number((x*100).toFixed(1))===edge){
    const finer=(x*100).toFixed(2);
    return (Number(finer)===edge?'＜'+edge:finer)+'%';
  }
  return frequencyText(Math.min(1,Math.max(0,x)));
}

const made=['高牌','一對','兩對','三條','順子','同花','葫蘆','四條','同花順'];
export function holding(row,h){
  if(!h)return null;
  const mix=listedSuitDecision(row.id,h.combo);
  const rate=test=>mix?row.actions.reduce((s,a,i)=>s+(test(a)?mix.freq[i]:0),0):null;
  const bet=rate(a=>a.code!=='X'),jam=rate(a=>a.jam);
  const strategy=mix?'下注 '+frequencyText(bet)+(jam?'，含全下 '+frequencyText(jam):''):
    h.reach<.005?'不足 0.005 組，僅看勝率':'未收錄行動';
  return {bet,jam,strategy,category:made[madeCategory(row.board,h.combo)],
    equity:flowEquity(h.equity),link:cardLink(row,h)};
}

// Condition on these exact two cards. Each legal opponent retains their
// reach once, not their marginal p (which pairs them with all hero cards).
function betterCategory(row,h,level){
  const other=jointDeal(row.id).find(seat=>seat.pos!==row.actor);
  const a=h.combo.slice(0,2),b=h.combo.slice(2);
  let mass=0;
  for(const {combo,reach} of other.rows){
    if(combo.includes(a)||combo.includes(b))continue;
    if(madeCategory(row.board,combo)>level)mass+=reach;
  }
  return mass/h.available;
}

export function explainHand({rows,axis},hand,[left,right]){
  if(!right)return hand.a.combo.includes(rows[1].turn)?
    '手上已經有 '+boardText(rows[1].turn)+'，B 不可能再發這張牌。':
    '這兩張牌和公共牌相容，但沒有走到 B 的決策點。';
  const shift=hand.b.equity-hand.a.equity;
  if(left.category===right.category&&Math.abs(shift)>.02){
    const level=made.indexOf(left.category);
    const a=betterCategory(rows[0],hand.a,level),b=betterCategory(rows[1],hand.b,level);
    if(Math.abs(b-a)>=.025){
      const other=rows[0].role==='oop'?rows[0].spot.ip:rows[0].spot.oop;
      const read=(b-a)*shift>0?'對方的強牌'+(b>a?'變多，你的勝率卻提高了':'變少，你的勝率卻降低了')+'。再看同牌型比大小，以及河牌反超的機會。':
        Math.max(left.bet??1,right.bet??1)<.05?'即使在勝率比較高的那邊，這手牌也很少下注。有哪些較弱的牌願意跟注？':
        '再往下看，對手也拿'+left.category+'時，哪些牌還能贏你？';
      return '固定這兩張底牌，'+other+' 拿到'+made[level+1]+'以上的比例從 A 的 '+frequencyText(a)+' 變成 B 的 '+frequencyText(b)+'。'+read;
    }
  }
  if(left.bet!=null&&right.bet!=null&&Math.abs(shift)>.05){
    if((right.bet-left.bet)*Math.sign(shift)<-.05){
      return '勝率較高的那邊反而更常過牌。試著分開想，現在領先哪些牌，下注又能讓哪些落後的牌跟進？';
    }
    if(Math.max(left.bet,right.bet)<.05){
      return '這手牌的勝率變了，兩邊卻都幾乎只過牌。假設一路攤牌能贏多少，和下注時有多少弱牌願意跟注，是兩個問題。';
    }
  }
  if(axis==='line')return '底牌和公共牌都相同。回頭看對方在翻牌做了什麼，哪些比這手牌強或弱的組合還留得下來？';
  if(left.category===right.category)return '兩邊都拿到'+left.category+'。換張牌，再看對手新成了哪些牌，還有哪些河牌能讓落後的一方反超。';
  return '這手牌從'+left.category+'變成'+right.category+'。先找出自己多贏或少贏哪些牌，再想對方碰到下注會用哪一段繼續。';
}
