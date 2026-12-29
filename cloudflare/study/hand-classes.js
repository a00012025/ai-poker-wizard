export const ranks='AKQJT98765432';
export const classes=[...ranks].flatMap((a,i)=>[...ranks].map((b,j)=>i===j?a+b:i<j?a+b+'s':b+a+'o'));

export const classSize=name=>name.length===2?6:name[2]==='s'?4:12;

export const estimateNote='頻率以 5% 為單位估算，低頻行動可能顯示為 0%。';
export const rangeEstimateNote='部分手牌的'+estimateNote;

// A hand's action frequencies and EVs are reported directly. Computing
// counts or blocker effects additionally needs a physically valid range.
// Keep the Multi 1% rounding allowance used by PublishedDetails.replay.
export function excessWeight(node){
  if(node?.street!=='preflop'||!node.mass)return null;
  const {hands,mass}=node;
  let count=0,ratio=1,name,reach;
  classes.forEach((key,i)=>{
    const weight=hands?.[key]?.reach??mass[i]/100,r=weight/classSize(key);
    if(r>1+1e-6)count++;
    if(r>ratio){ratio=r;name=key;reach=weight;}
  });
  return ratio>1.01+1e-8?{count,name,reach}:null;
}

export function requireUsableWeights(node){
  const issue=excessWeight(node);
  if(issue)throw new RangeError('Invalid combination weight for '+node.actor+' '+issue.name);
}

export function weightNote(node,key){
  if(node?.street!=='preflop'||!node.mass)return '';
  const explain=(name,mass)=>name+' 實際只有 '+classSize(name)+' 組，原解加權後卻有 '+(+mass.toFixed(5))+' 組。';
  if(key){
    const mass=node.hands?.[key]?.reach??node.mass[classes.indexOf(key)]/100;
    return mass>classSize(key)+1e-6?explain(key,mass):'';
  }
  const issue=excessWeight(node);
  return issue?'這裡有 '+issue.count+' 種手牌的權重超過實際組數。例如 '+explain(issue.name,issue.reach)+
    '頻率和 EV 沿用原解。這張表無法可靠地估算各行動的組合數或扣掉底牌後的勝率。':'';
}

export function available(hero,k){
  const [a,b]=k;
  const remaining=r=>4-Number(hero[0]===r)-Number(hero[1]===r);
  if(a===b)return remaining(a)*(remaining(a)-1)/2;
  const matching=Number(a===hero[0]||b===hero[0])+Number(a===hero[1]||b===hero[1]);
  const suited=4-(hero[2]==='s'?Math.min(1,matching):matching);
  return k[2]==='s'?suited:remaining(a)*remaining(b)-suited;
}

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
