// Both the range bars and the per-combination flow use full solver equity.
export const bandLabels=['＜25%','25–50%','50–75%','≥75%'];
export const bandIndex=equity=>Math.min(3,Math.max(0,Math.floor(4*equity)));

// At most two URL-safe characters per tenths-of-a-point value. The first
// 40 characters stand alone. The remaining 24 introduce a base-64 digit.
// 0..1001 covers proportions and the rounded-up tail. 1002..1501 stores
// negatives down to -500 (the most any band can subtract from 50%).
const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const invalid=()=>{throw new Error('Invalid turn shape')};

// Put the group's rounding residual in place of one large value. A bias
// of 12 keeps even seven rounded tails (each off by at most 1.5) within
// one character. Repeating the transform restores the original values.
function residual(values){
  const row=values.slice();
  row[1]=1000+12-values.reduce((s,v)=>s+v,0);
  return row;
}

export function packTurnShape([ip,oop,effects,bet]){
  const fields=[...ip,...oop].flatMap(residual);
  return fields.concat(effects,bet).map(value=>{
    if(value!==null&&(!Number.isInteger(value)||value< -500||value>1001))invalid();
    const n=value===null?1502:value<0?1001-value:value;
    return n<40?alphabet[n]:alphabet[40+(n>>6)]+alphabet[n&63];
  }).join('');
}

export function unpackTurnShape(row){
  const fields=[];
  for(let i=0;i<row.length;i++){
    let n=alphabet.indexOf(row[i]);
    if(n>=40){
      const low=alphabet.indexOf(row[++i]);
      if(low<0)invalid();
      n=(n-40)*64+low;
    }
    if(n<0||n>1502)invalid();
    fields.push(n===1502?null:n>1001?1001-n:n);
  }
  if(fields.length!==25)invalid();
  const side=i=>[residual(fields.slice(i,i+4)),residual(fields.slice(i+4,i+11))];
  return [side(0),side(11),fields.slice(22,24),fields[24]];
}
