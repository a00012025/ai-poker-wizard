const scale=100000;

// One hex digit per hand identifies the actions with positive frequency.
// Omit only a last frequency that is exact in integer units. A row rounded
// to e.g. 99.999% must keep all its original values, not be normalized.
export function packOpening({hands,actions},keys){
  let frequencies='';
  const extra=[];
  for(const key of keys){
    const row=hands[key].freq;
    const start=extra.length;
    let mask=0,total=0;
    for(let i=0;i<row.length;i++){
      const value=row[i];
      if(value===0)continue;
      const units=Math.round(value*scale);
      if(units/scale!==value){mask=0;break}
      mask|=1<<i;
      extra.push(units);
      total+=units;
    }
    if(mask&&total===scale&&row.length===actions.length&&row.length<=4){
      frequencies+=mask.toString(16);
      extra.pop();
    }else{
      frequencies+='-';
      extra.length=start;
      extra.push(row);
    }
  }
  return {frequencies,extra};
}

export function openingHands({frequencies,extra,actions},keys){
  let next=0;
  return Object.fromEntries(keys.map((key,i)=>{
    const digit=frequencies[i];
    if(digit==='-')return [key,{freq:extra[next++]}];
    let mask=parseInt(digit,16),left=scale;
    const freq=actions.map(()=>{
      const selected=mask&1;
      mask>>=1;
      if(!selected)return 0;
      const units=mask?extra[next++]:left;
      left-=units;
      return units/scale;
    });
    return [key,{freq}];
  }));
}
