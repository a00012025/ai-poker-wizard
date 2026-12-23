// Each illustration occupies a 200-unit square of the abilities atlas.
const spells=[
  '<path class="leaf" d="M100 124 Q128 67 177 66 L188 108 Q130 99 100 124Z" fill="#ffdb81" fill-opacity=".55"/>',
  '<g class="loupe"><ellipse cx="109" cy="54" rx="51" ry="31" transform="rotate(-29 109 54)"/><path d="M110 18Q155 7 161 44" stroke-width="4"/></g>',
  '<g class="impact"><path d="M32 19L168 178M163 22L42 177" stroke-width="2"/><path d="M61 99H143M102 55V142M83 105L124 91"/></g>',
  '<g transform="rotate(-21 100 100)"><path class="sand" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7 2 4" d="M100 77V147"/><path d="M82 151L100 143L119 151" fill="#ff9e21"/></g>',
  '<g class="iris"><ellipse cx="100" cy="93" rx="18" ry="18" stroke="#ffb832" stroke-width="3"/><ellipse cx="100" cy="93" rx="6" ry="16" fill="#230c02"/><circle cx="95" cy="86" r="3" fill="white"/></g>',
  '<path class="bearing" d="M107 93L149 61L118 105L73 136Z" fill="#fb501c"/>'
];

function seal(){
  const rays=Array.from({length:12},(_,i)=>`<g transform="rotate(${30*i} 150 150)">
    <path d="M150 7L156 25L150 35L144 25Z M150 35V53"/>
    <circle cx="150" cy="25" r="2" fill="#ffe899"/></g>`).join('');
  return `<svg class="seal" viewBox="0 0 300 300" aria-hidden="true">
    <g fill="none" stroke="currentColor">
      <circle cx="150" cy="150" r="140"/><circle cx="150" cy="150" r="131" stroke-dasharray="1 3" stroke-width="6"/>
      <circle cx="150" cy="150" r="109"/><circle cx="150" cy="150" r="103"/>
      <path d="M150 23L260 214H40ZM150 277L40 86H260Z"/>
      ${rays}
    </g>
  </svg>`;
}

export function initArcana(){
  const grid=document.querySelector('.arcana');
  const cards=[...grid.querySelectorAll('a')];
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)target.classList.toggle('casting',isIntersecting);
  });
  grid.classList.add('enchanted');
  grid.insertAdjacentHTML('beforeend','<div class="summon" aria-hidden="true">'+seal()+'</div>');
  const ring=grid.lastElementChild;
  for(const [i,a] of cards.entries()){
    a.querySelector('small').insertAdjacentHTML('afterend',`<i aria-hidden="true">
      <svg viewBox="0 0 200 200" fill="none" stroke="#fff7bb">${spells[i]}</svg></i>`);
    visible.observe(a);
    a.addEventListener('pointermove',e=>{
      if(!motion.matches||e.pointerType!=='mouse')return;
      const box=a.getBoundingClientRect();
      a.style.setProperty('--px',(e.clientX-box.left)/box.width-.5);
      a.style.setProperty('--py',(e.clientY-box.top)/box.height-.5);
    });
    a.addEventListener('pointerleave',()=>{
      a.style.removeProperty('--px');
      a.style.removeProperty('--py');
    });
  }
  // Measure the unmoving grid, never the animated card bounds. Each row
  // independently fans out from its centre, including the one-column hand.
  let frame=0;
  function deal(){
    frame=0;
    if(!motion.matches)return;
    const {top,height,width}=grid.getBoundingClientRect();
    if(top>innerHeight||top+height<0)return;
    let best=0;
    for(const a of cards){
      const delta=width/2-a.offsetLeft-a.offsetWidth/2;
      const side=delta/width;
      const entry=(innerHeight-top-a.offsetTop)/Math.min(innerHeight*.64,a.offsetHeight*.95);
      const p=Math.min(1,Math.max(0,entry-.26*Math.abs(side)));
      const progress=p*p*(3-2*p);
      const power=Math.sin(p*Math.PI);
      if(power>best){
        best=power;
        ring.style.top=a.offsetTop+a.offsetHeight*.28+'px';
        ring.style.setProperty('--phase',progress);
      }
      a.classList.toggle('landed',p===1);
      a.style.setProperty('--draw',1-progress);
      a.style.setProperty('--origin-x',delta+'px');
      a.style.setProperty('--fan',(side*70||-12)+'deg');
    }
    ring.style.opacity=best;
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(deal);
  }
  new ResizeObserver(schedule).observe(grid);
  motion.addEventListener('change',schedule);
  addEventListener('resize',schedule);
  addEventListener('scroll',schedule,{passive:true});
  schedule();
}
