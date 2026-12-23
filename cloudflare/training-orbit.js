// Points are shared by the pentagram, progress arc and clickable seals.
function drawRing(wheel,steps){
  const points=steps.map((button,index)=>{
    const angle=2*Math.PI*index/steps.length;
    const x=50+40*Math.sin(angle),y=50-40*Math.cos(angle);
    button.style.left=x+'%';
    button.style.top=y+'%';
    return [x,y].join(',');
  });
  wheel.insertAdjacentHTML('afterbegin',`
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g class="orbit-runes">
        <circle cx="50" cy="50" r="48" stroke-dasharray=".15 1.35" pathLength="300" stroke-width="2"/>
        <circle cx="50" cy="50" r="45.5" stroke-dasharray="5 .5 .5 .5"/>
        <circle cx="50" cy="50" r="43" stroke-dasharray=".25 4.75" pathLength="100" stroke-width="2.5"/>
      </g>
      <polygon points="${points.join(' ')}"/>
      <polygon points="${[0,2,4,1,3].map(i=>points[i]).join(' ')}"/>
      <circle cx="50" cy="50" r="40"/>
      <circle cx="50" cy="50" r="32" stroke-dasharray=".2 .6"/>
      <circle class="orbit-path" cx="50" cy="50" r="40" pathLength="5" transform="rotate(-90 50 50)"/>
    </svg>`);
}

export function initOrbit(){
  const root=document.querySelector('#training');
  const wheel=root.querySelector('.orbit-wheel');
  const panels=[...wheel.querySelectorAll('[data-stage]')];
  const steps=panels.map((panel,index)=>{
    const button=document.createElement('button');
    button.textContent=panel.dataset.stage;
    button.addEventListener('click',()=>{
      if(root.classList.contains('pinned')){
        const {top,height}=root.getBoundingClientRect();
        scrollBy({top:top+(height-stage.offsetHeight)*index/(panels.length-1),behavior:'instant'});
      }
      select(index);
    });
    wheel.append(button);
    return button;
  });
  const stage=root.querySelector('.orbit-stage');
  drawRing(wheel,steps);
  root.classList.add('enchanted');
  let current=-1;
  function select(index){
    if(current===index)return;
    current=index;
    steps.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      button.classList.toggle("lit",i<index);
      panels[i].hidden=i!==index;
    });
    wheel.style.setProperty('--phase',index);
    wheel.style.setProperty("--arc",index===steps.length-1?steps.length:index);
  }
  function sync(){
    if(!root.classList.contains('pinned'))return;
    const {top,height}=root.getBoundingClientRect();
    const progress=Math.min(1,Math.max(0,-top/(height-stage.offsetHeight)));
    select(Math.round(progress*(panels.length-1)));
  }
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:600px)');
  function layout(){
    root.classList.toggle('pinned',motion.matches);
    if(stage.offsetHeight>innerHeight+1)root.classList.remove('pinned');
    sync();
  }
  select(location.hash==='#diagnosis'?1:0);
  layout();
  motion.addEventListener('change',layout);
  addEventListener('resize',layout);
  addEventListener('scroll',sync,{passive:true});
  addEventListener('hashchange',()=>{
    if(!root.classList.contains('pinned')&&location.hash==='#diagnosis')select(1);
  });
}
