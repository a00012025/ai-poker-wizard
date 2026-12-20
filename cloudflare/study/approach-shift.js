import {kindRate,conditionalMix} from './approach-model.js';
import {actionKind} from './strategy-profile.js';
import {actionLabel} from './evidence.js';
import {pct} from './notation.js';

export const shiftNames={fold:'棄牌',call:'平跟',raise:'加注',jam:'全下'};

function mixAt(point,hand){
  const {node,opener}=point;
  const stack=node.stacks[node.positions.indexOf(opener)];
  const freq=hand?(node.hands?.[hand]?conditionalMix(node,hand)?.freq:null):node.actions.map(a=>a.freq);
  const rates=Object.fromEntries(Object.keys(shiftNames).map(k=>[k,kindRate(node,freq,k)]));
  const size=kind=>node.actions.filter(a=>actionKind(a)===kind)
    .map(a=>(a.code==='RAI'?node.depth:a.code.slice(1))+'bb').join('／');
  const detail=freq?node.actions.map((a,i)=>actionLabel(a,node)+' '+Number((freq[i]*100).toFixed(4))+'%').join('、'):'缺少逐手資料';
  return {...point,stack,freq,rates,detail,raises:size('raise'),jam:size('jam')};
}

function conditions(a,b){
  const changes=[];
  if(a.stack!==b.stack)changes.push('開池者從 '+a.stack+'bb 換成 '+b.stack+'bb');
  if(a.raises!==b.raises)changes.push(a.raises&&b.raises?'非全下 3bet 從 '+a.raises+' 變成 '+b.raises:'可用的 3bet 尺寸不同');
  if(a.jam!==b.jam)changes.push('全下金額不同');
  return changes.length?changes.join('，')+'，不能只用位置解釋。':'';
}

const points=delta=>(Math.abs(delta)*100).toFixed(1)+' 個百分點';
const nameOf=k=>k==='raise'?'非全下 3bet 頻率':shiftNames[k]+'率';
// Compare the same action in both ranges, even if some other action
// accounts for more of the movement. Do not invent a zero for a missing size.
function insight(rows,d){
  const k=d.metric;
  const eligible=rows.filter(r=>r.rates[k]!=null);
  if(eligible.length<2)return '能比較'+nameOf(k)+'的開池位置不足兩個。';
  let a=eligible[0],b=eligible[1];
  for(let i=0;i<eligible.length;i++)for(const right of eligible.slice(i+1)){
    const left=eligible[i];
    if(Math.abs(right.rates[k]-left.rates[k])>Math.abs(b.rates[k]-a.rates[k])){
      a=left;b=right;
    }
  }
  const delta=b.rates[k]-a.rates[k];
  const subject=d.byHand?d.hand:d.current.node.actor;
  const caveat=conditions(a,b);
  if(Math.abs(delta)<.0005){
    return subject+' 對這些開池者的'+nameOf(k)+'相差不到 0.1 個百分點。'+
      (caveat?'比較 '+a.opener+' 和 '+b.opener+' 時，'+caveat:'可以換一個行動，看其他選擇怎麼分配。');
  }
  const total=row=>kindRate(row.node,row.node.actions.map(x=>x.freq),k);
  const baseline=d.byHand?'整體'+nameOf(k)+'從 '+pct(total(a))+' 變成 '+pct(total(b))+'。':'';
  const reversal=d.byHand&&(total(b)-total(a))*delta<0&&Math.abs(total(b)-total(a))>.005;
  const main='從 '+a.opener+' 換成 '+b.opener+' 開池，'+baseline+subject+' 的'+nameOf(k)+
    (reversal?'反而':'')+(delta>0?'增加':'減少')+' '+points(delta);
  const shifts=Object.keys(shiftNames).filter(key=>a.rates[key]!=null&&b.rates[key]!=null)
    .map(key=>({key,delta:b.rates[key]-a.rates[key]})).filter(r=>r.delta*delta<0);
  const other=shifts.sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta))[0]?.key;
  const second=other?'，'+(delta>0?'減少':'增加')+'最多的是'+shiftNames[other]:'';
  if(caveat)return main+second+'。'+caveat;
  const active=k==='fold'?other:k;
  const why=active==='jam'?'先想哪些有勝率的牌會被逼走，再看被接時還能贏誰。':
    active==='raise'?'先算加完還剩幾個大盲，再看遇到反推要補多少，哪些牌還能棄。':
    a.node.actor==='SB'?'平跟只要補 1.5bb，還得考慮大盲會不會再加。':'平跟仍要付 2bb，還得考慮身後的擠壓。';
  return main+second+'。'+why;
}

// Some 10bb blinds can raise to 4, 9.9 or 10. Preserve the action
// categories and also show how often this seat risks all but 0.1bb.
function committed(row,d){
  if(!row?.freq)return;
  const {node,freq,opener}=row;
  const at=node.actions.findIndex(a=>actionKind(a)==='raise'&&
    Math.abs(node.depth-Number(a.code.slice(1))-.1)<1e-6);
  if(at<0||!node.actions.some(a=>actionKind(a)==='jam'))return;
  const size=Number(node.actions[at].code.slice(1));
  const left=+(node.depth-size).toFixed(2);
  const rates=node.actions.flatMap((a,i)=>{
    const kind=actionKind(a);
    if(kind!=='raise'&&kind!=='jam')return [];
    return [{action:a,amount:kind==='jam'?node.depth:Number(a.code.slice(1)),freq:freq[i]}];
  });
  const rate=rates.reduce((sum,r)=>sum+(r.amount>=size?r.freq:0),0);
  const split=rates.map(r=>r.amount+'bb '+pct(r.freq)).join('、');
  const who=d.byHand?d.hand:node.actor+' 的全範圍';
  const subject=who+' 對 '+opener;
  const message='加到 '+size+'bb 還留 '+left+'bb，所以這筆算在非全下加注裡。';
  const note=subject+'，各尺寸的頻率為 '+split+'。'+message+'合計有 '+pct(rate)+' 投入至少 '+size+'bb。';
  return {size,left,rate,rates,node,subject,message,note};
}

export function openerComparison(d){
  if(d.openers.length<2)return;
  const rows=d.openers.map(p=>mixAt(p,d.byHand?d.hand:null));
  return {rows,insight:insight(rows,d),commitment:committed(rows.find(p=>p.spot===d.spot),d)};
}
