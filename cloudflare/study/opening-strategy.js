export const options = {fold:'棄牌',limp:'補盲',open:'小開',jam:'直接推'};
export const nodeID=(d,p)=>'c'+d+'-'+p;
export const strategy=a=>a.code==='F'?'fold':a.code==='C'?'limp':a.jam?'jam':'open';
export const openingLabel=a=>strategy(a)==='open'?'開到 '+Number(a.code.slice(1))+'bb':options[strategy(a)];

export function parts(n,hand){
  if(!n)return null;
  const frequencies=hand&&n.hands[hand]?.freq;
  if(hand&&!frequencies)return null;
  const out={fold:0,open:0,jam:0,limp:0};
  n.actions.forEach((a,i)=>{
    const k=strategy(a);
    out[k]+=hand?frequencies[i]:a.freq;
  });
  return out;
}
