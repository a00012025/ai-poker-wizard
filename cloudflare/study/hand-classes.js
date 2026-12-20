export const ranks='AKQJT98765432';
export const classes=[...ranks].flatMap((a,i)=>[...ranks].map((b,j)=>i===j?a+b:i<j?a+b+'s':b+a+'o'));

export const classSize=name=>name.length===2?6:name[2]==='s'?4:12;

// The short-blind responses can encode action mass instead of conditional
// frequencies. Only remove a weight when the sum matches this class's reach.
export function handFrequency(name,detail){
  const raw=detail?.freq;
  if(!Array.isArray(raw))return raw;
  const sum=raw.reduce((a,b)=>a+b,0);
  if(!(sum>0)||Math.abs(sum-1)<.00005||!Number.isFinite(detail.reach)||
    Math.abs(sum-detail.reach/classSize(name))>.00005)return raw;
  return raw.map(v=>v/sum);
}

// A deferred grid covers all 169 names. A missing action still has a cell,
// but disqualifies that seat from a complete opening table.
export const hasGridAction=node=>node.fullGrid!==undefined||/\d/.test(node.grid||'');
export function gridCoverage(node){
  if(node.fullGrid!==undefined)return node.fullGrid;
  if(node.grid?.length===classes.length&&hasGridAction(node))return !node.grid.includes('-');
}
export function hasGridHand(node,hand){
  const i=classes.indexOf(hand);
  return i>=0&&(node?.fullGrid!==undefined||i<node?.grid?.length);
}

export function handClass([a,s,b,t]){
  return a===b?a+b:((ranks.indexOf(a)<ranks.indexOf(b)?a+b:b+a)+(s===t?'s':'o'));
}

// Published flop examples used these pairs first. Numeric keys such as
// 33 are reordered by JS when the full range replaces a short hand list.
export function initialClass({hands,board}){
  const names=Object.keys(hands);
  if(!board)return names[0];
  return ['22','55','66','77','88','AA','KK','QQ'].find(k=>hands[k])||
    names.find(k=>k.length===3)||names[0];
}
