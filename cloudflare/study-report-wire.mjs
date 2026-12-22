// A solver report repeats the same set of measurements across hundreds of
// seats. Keep the same digit of the same family together so gzip and zstd
// can exploit the small differences in neighbouring rates and equities.
const scale=new Map([
  ['bet',100],['small',100],['eq',100],['exampleBet',100],['ev',1000],['board',0],
  ['n',1],['count',1],['min',-1],['max',-1]
]);

function code(value,factor,cards){
  // An extremum travels as one six-digit (board, frequency) pair.
  if(factor===-1){
    if(!value||JSON.stringify(Object.keys(value))!=='["board","bet"]')return;
    const board=code(value.board,0,cards),bet=code(value.bet,100,cards);
    if(board&&bet)return [...board,...bet];
    return;
  }
  if(factor===0){
    if(typeof value!=='string'||value.length!==6)return;
    const indices=[0,2,4].map(i=>cards.indexOf(value.slice(i,i+2)));
    if(!indices.includes(-1))return indices;
    return;
  }
  if(!factor||!Number.isFinite(value)||Object.is(value,-0))return;
  const n=Math.round(value*factor);
  if(n>=0&&n<64**3&&Object.is(n/factor,value))return [n>>12,(n>>6)&63,n&63];
}

// Keep ordinary ordered columns for a seat with extra precision, an unknown
// field, or missing data. An exception consumes no space in the packed rows.
export function packReport(data,layouts,{append,cards,digits}){
  const blocks=new Map();
  function packSeat(seat){
    if(!seat?.groups)return seat;
    const rows=Object.values(seat.groups);
    if(!rows.length||rows.some(row=>!row||typeof row!=='object'||Array.isArray(row)))return seat;
    const families=Object.keys(seat.groups),fields=Object.keys(rows[0]);
    if(families.includes('__proto__')||fields.includes('__proto__'))return seat;
    const order=JSON.stringify(fields);
    if(rows.some(row=>JSON.stringify(Object.keys(row))!==order))return seat;
    const layout=layouts.index([families,fields]);
    const values=[];
    for(const field of fields)for(const row of rows){
      const triplet=code(row[field],scale.get(field),cards);
      if(!triplet)return {...seat,groups:[layout,...fields.map(k=>rows.map(r=>r[k]))]};
      values.push(...triplet);
    }
    if(!blocks.has(layout))blocks.set(layout,[]);
    const slot=blocks.get(layout).push(values)-1;
    return {...seat,groups:[layout,slot]};
  }

  const result=Array.isArray(data)
    ?data.map(m=>({...m,oop:packSeat(m.oop),ip:packSeat(m.ip)}))
    :Object.fromEntries(Object.entries(data).map(([id,seat])=>[id,packSeat(seat)]));
  for(const [layout,rows] of blocks){
    const spec=layouts.values[layout];
    const columns=rows[0].map((_,i)=>rows.map(r=>digits[r[i]]).join(''));
    spec.push(spec[1].map(key=>scale.get(key)),rows.length,append(columns.join('')));
  }
  return result;
}
