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
  const candidates=Object.keys(tone).filter(k=>k!==metric&&k!==flow.secondary);
  for(const secondary of [flow.secondary,...candidates]){
    const combo=switchingHand(left.n,right.n,metric,secondary);
    if(combo)return {rows,left,right,flow,combo:{...combo,secondary}};
  }
  return {rows,left,right,flow,combo:null};
}

export const ratePair=(a,b)=>percent(a)+' → '+percent(b);
export function evComparison(combo,first,second,names){
  if(!combo||combo.loss.includes(null))return '';
  const [a,b]=combo.loss;
  const phrase=x=>Math.abs(x)<.005?'兩種打法的 EV 接近':first+' 的 EV 比'+second+(x>0?'高':'低')+' '+Math.abs(x).toFixed(3)+'bb';
  if(Math.max(Math.abs(a),Math.abs(b))<.005)return '兩邊這兩種打法的 EV 都很接近，混合比例的變動可能包含收斂誤差。';
  return names[0]+' 時，'+phrase(a)+'。換成 '+names[1]+'，'+phrase(b)+'。';
}

export function ladderInsight(items,active,focus){
  const index=items.findIndex(x=>x.depth===active);
  if(index<0)return '';
  const keys={jam:'直接推',open:'小開',limp:'補盲',fold:'棄牌'};
  const choices=[items[index-1],items[index+1]].filter(Boolean);
  const selected=items[index];
  const compare=choices.map(other=>{
    const [a,b]=other.depth<active?[other,selected]:[selected,other];
    const delta=k=>b.rates[k]-a.rates[k];
    const order=Object.keys(keys).sort((x,y)=>delta(y)-delta(x));
    return {a,b,gain:order[0],loss:order.at(-1),change:delta(order[0])};
  }).sort((x,y)=>y.change-x.change)[0];
  if(!compare)return '';
  const {a,b,gain,loss,change}=compare;
  if(Math.max(change,Math.abs(b.rates[loss]-a.rates[loss]))<.005){
    const best=Object.keys(keys).sort((x,y)=>selected.rates[y]-selected.rates[x])[0];
    return `${focus}在 ${active}bb 和相鄰碼量都以${keys[best]}為主，行動比例相差不到半個百分點。`;
  }
  const both=k=>ratePair(100*a.rates[k],100*b.rates[k]);
  return `${a.depth}bb → ${b.depth}bb，${focus}的${keys[loss]}減少（${both(loss)}），增加最多的是${keys[gain]}（${both(gain)}）。`;
}
