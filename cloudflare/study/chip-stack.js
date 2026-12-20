// Stack height indicates the amount paid on this street. These bands let
// 0.5bb and 80bb share a small table. The pot ledger retains exact values.
const bands=[0,.5,1,2.5,5,10,20,40,80];
const tiers=paid=>bands.filter(limit=>paid>limit).length;
const stamp=level=>'<span class="token t'+level+'" style="--z:'+level+'"></span>';
const layers=bands.map((_,i)=>stamp(i));
export const fallingChips=layers.map(()=>'<i class="flying-chip"></i>').join('');
export function wager(paid){
  const n=tiers(paid);
  return n?'<span class="tower" style="--steps:'+(n-1)+'">'+layers.slice(0,n).join('')+'</span>':'';
}

// One set of discs for the table. Reusing it lets a paused raise be resized
// or scrubbed backwards without any independent timers or CSS animations.
export function stackDrop(flying,from,to,color){
  const target=tiers(to);
  const prior=tiers(from);
  const start=Math.min(prior,target-1);
  const moving=target-start;
  if(!target)return ()=>{};
  for(let i=0;i<moving;i++){
    const chip=flying[i];
    chip.innerHTML=layers[start+i];
    chip.classList.toggle('cap',i===moving-1);
    chip.style.setProperty('--steps',target-1);
    chip.style.setProperty('--move',color);
  }
  return (wager,x,y,phase)=>{
    const slide=Math.min(1,Math.max(0,(phase-.08)/.15));
    const done=phase>=.58;
    // Existing chips stay underneath the new ones. A small raise in the
    // same band exchanges just the top disc.
    if(prior){
      const lift=done?0:slide*(target-prior)/2;
      wager.style.transform='translateY(calc(var(--step)*'+lift+'))';
    }
    for(let j=0;j<moving;j++){
      const chip=flying[j];
      const stagger=moving===1?0:j/(moving-1);
      const t=(phase-.065-stagger*.173)/.257;
      chip.style.visibility=done||t<=0?'hidden':'visible';
      if(done||t<=0)continue;
      const u=Math.min(1,t);
      const drop=(1-u)*(1+.82*u);
      const rebound=Math.max(0,1-Math.abs(t-1.16)/.16);
      const distance=drop*(19+stagger*3)+1.6*rebound*(2-rebound);
      chip.style.opacity=Math.min(1,t*3.8);
      chip.style.transform='translate3d('+x+'px,'+(y-distance)+'px,0)';
    }
  };
}
