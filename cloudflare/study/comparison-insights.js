// Percentages use the range reaching this decision, never the full table.
export const tone={fold:'fold',flat:'call',raise:'raise',shove:'jam'};
export const response=a=>a.code==='F'?'fold':['C','X'].includes(a.code)?'flat':a.jam||a.code==='RAI'?'shove':'raise';
export const percent=n=>n>0&&n<.05?'＜0.1%':n<100&&n>99.95?'＞99.9%':+n.toFixed(1)+'%';
export function frequencies(n,hand){
  const data=hand&&n.hands[hand];
  if(hand&&(!data||!(data.reach>0)))return null;
  const rates={fold:0,flat:0,raise:0,shove:0};
  n.actions.forEach((a,i)=>rates[response(a)]+=100*(data?data.freq[i]:a.freq));
  return rates;
}

export function movement(a,b,primary){
  const change=k=>b[k]-a[k];
  const delta=change(primary);
  const others=Object.keys(a).filter(k=>k!==primary&&delta*change(k)<=0);
  const aggression=change('raise')+change('shove');
  const reversal=['raise','shove'].includes(primary)&&delta*aggression<0&&Math.min(Math.abs(delta),Math.abs(aggression))>=.1;
  const secondary=reversal?(primary==='shove'?'raise':'shove'):others.sort((x,y)=>Math.abs(change(y))-Math.abs(change(x)))[0];
  return {primary,secondary,delta,other:change(secondary),aggression,reversal};
}

// EV differences only compare two unique actions in the SAME solution.
function loss(n,name,primary,secondary){
  const pick=k=>n.actions.flatMap((a,i)=>response(a)===k?[n.hands[name].ev[i]]:[]);
  const a=pick(primary),b=pick(secondary);
  if(a.length!==1||b.length!==1||![a[0],b[0]].every(Number.isFinite))return null;
  return a[0]-b[0];
}

export function switchingHand(a,b,primary,secondary){
  const delta=frequencies(b)[primary]-frequencies(a)[primary];
  let best=null;
  for(const name of Object.keys(a.hands)){
    const rates=[frequencies(a,name),frequencies(b,name)];
    if(rates.includes(null))continue;
    const x=rates[1][primary]-rates[0][primary],y=rates[1][secondary]-rates[0][secondary];
    if(x*y>=0||x*delta<0)continue;
    const score=Math.min(Math.abs(x),Math.abs(y));
    if(score<5||best?.score>=score)continue;
    best={name,score,rates,loss:[a,b].map(n=>loss(n,name,primary,secondary))};
  }
  return best;
}

// Anchor every statement on the selected row. Prefer a like-priced neighbor,
// then a reversal between one raise size and aggregate aggression.
export function nearby(rows,selected,metric){
  const current=rows.findIndex(r=>r.key===selected);
  if(current<0||rows.length<2)return {rows};
  const neighbors=[];
  for(const i of [current-1,current]){
    if(!rows[i]||!rows[i+1])continue;
    const left=rows[i],right=rows[i+1];
    const flow=movement(left.rates,right.rates,metric);
    neighbors.push({left,right,flow,samePrice:left.price===right.price});
  }
  neighbors.sort((a,b)=>b.samePrice-a.samePrice||b.flow.reversal-a.flow.reversal||
    Math.abs(b.flow.delta)-Math.abs(a.flow.delta)||Math.abs(b.flow.other)-Math.abs(a.flow.other));
  const {left,right,flow}=neighbors[0];
  return {rows,left,right,flow};
}

// The winner depends only on action totals. Inspect the two hand tables once chosen.
export function exampleHand({left,right,flow}){
  const metric=flow.primary;
  const candidates=Object.keys(tone).filter(k=>k!==metric&&k!==flow.secondary);
  for(const secondary of [flow.secondary,...candidates]){
    const combo=switchingHand(left.n,right.n,metric,secondary);
    if(combo)return {...combo,secondary};
  }
  return null;
}

export const ratePair=(a,b)=>percent(a)+' → '+percent(b);
export function evComparison(combo,first,second,names){
  if(!combo||combo.loss.includes(null))return '';
  const [a,b]=combo.loss;
  const phrase=x=>Math.abs(x)<.005?'兩種打法的 EV 接近':first+' 的 EV 比'+second+(x>0?'高':'低')+' '+Math.abs(x).toFixed(3)+'bb';
  if(Math.max(Math.abs(a),Math.abs(b))<.005)return '在這兩個情境下，兩種打法的 EV 都很接近，混合比例的變動可能包含收斂誤差。';
  return names[0]+' 時，'+phrase(a)+'。換成 '+names[1]+'，'+phrase(b)+'。';
}

function sizingNote(a,b){
  if(!a.offered||!b.offered)return '';
  if(!a.offered.includes('limp')&&b.offered.includes('limp')){
    return `${a.depth}bb 的解不允許 limp。${b.depth}bb 時，SB 可以補 0.5bb limp，再看 BB 怎麼回應。這個差異來自兩個解允許的行動不同。`;
  }
  if(!a.offered.includes('open')&&b.price){
    return `${a.depth}bb 的解沒有開池。${b.depth}bb 可以開到 ${b.price}bb，實際採用的比例是 ${percent(b.rates.open*100)}。`;
  }
  if(a.price&&b.price&&a.price!==b.price){
    if(!a.rates.open&&!b.rates.open)return `兩邊可選的開池尺寸不同（${a.price}bb、${b.price}bb），這手牌在兩邊都沒有開池。`;
    const threshold=({price,posted,pot})=>100*(price-posted)/(price-posted+pot);
    const blind=a.posted?'SB 已投入 0.5bb，只計算開池還要投入的籌碼。':'';
    return `開池也從 ${a.price}bb 改成 ${b.price}bb。${blind}假設只要有人繼續就賠掉這筆投入，偷盲的打平門檻是 ${ratePair(threshold(a),threshold(b))}。實際還要算被跟注和再加注後的 EV。`;
  }
  if(a.menu!==b.menu)return `入池選項也有變化。${a.depth}bb 能${a.menu}，${b.depth}bb 能${b.menu}。`;
  return a.tree!==b.tree?'這兩個碼量的開池選項相同，但後續下注的尺寸限制可能不同，無法把差異全歸因於碼量。':'';
}

export function ladderInsight(items,active,focus){
  const index=items.findIndex(x=>x.depth===active);
  if(index<0)return '';
  const keys={jam:'直接推',open:'開池',limp:'limp',fold:'棄牌'};
  const choices=[items[index-1],items[index+1]].filter(Boolean);
  const selected=items[index];
  const compare=choices.map(other=>{
    const [a,b]=other.depth<active?[other,selected]:[selected,other];
    const delta=k=>b.rates[k]-a.rates[k];
    const order=Object.keys(keys).sort((x,y)=>delta(y)-delta(x));
    return {a,b,gain:order[0],loss:order.at(-1),change:delta(order[0])};
  }).sort((x,y)=>y.change-x.change)[0];
  if(!compare)return '這組目前只有 '+active+'bb。固定碼量，換個位置觀察範圍。';
  const {a,b,gain,loss,change}=compare;
  const difference=sizingNote(a,b);
  if(Math.max(change,Math.abs(b.rates[loss]-a.rates[loss]))<.005){
    const best=Object.keys(keys).sort((x,y)=>selected.rates[y]-selected.rates[x])[0];
    return `${focus} 在 ${a.depth}bb 和 ${b.depth}bb 都以${keys[best]}為主，行動比例相差不到 0.5%。`+difference;
  }
  const both=k=>[a,b].map(row=>row.offered&&!row.offered.includes(k)?'無此行動':percent(100*row.rates[k])).join(' → ');
  return `${a.depth}bb → ${b.depth}bb，${focus} ${keys[loss]}的頻率下降（${both(loss)}），增加最多的是${keys[gain]}（${both(gain)}）。`+difference;
}
