// Let native anchors handle deep links, back/forward and keyboard focus.
export function initCompass(){
  const nav=document.querySelector('.compass');
  const links=Array.from(nav.querySelectorAll('a'));
  const sections=links.map(link=>document.querySelector(link.hash));
  let previous=scrollY,active=-1,pending=false;
  function update(){
    pending=false;
    const start=sections[0].getBoundingClientRect().top;
    nav.hidden=start>innerHeight*.14;
    if(nav.hidden)return;
    const y=scrollY;
    const distance=document.documentElement.scrollHeight-innerHeight-y;
    const current=distance<2?sections.length-1:
      sections.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.3);
    if(active!==current){
      links[active]?.removeAttribute('aria-current');
      links[current].setAttribute('aria-current','location');
      nav.style.setProperty('--index',current);
      active=current;
    }
    nav.style.setProperty('--read',Math.max(0,-start)/Math.max(1,distance-start));
    if(Math.abs(y-previous)>12){
      nav.classList.toggle('compact',y>previous&&distance>12);
      previous=y;
    }
  }
  function schedule(){
    if(!pending)requestAnimationFrame(update);
    pending=true;
  }
  new ResizeObserver(schedule).observe(document.body);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  nav.addEventListener('click',event=>{
    if(!event.target.closest('a'))return;
    const root=document.documentElement;
    root.classList.add('sail');
    requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('sail')));
  });
  update();
}

export function initPreviews(){
  const viewer=document.querySelector('.preview');
  const photo=viewer.querySelector('img');
  for(const image of document.querySelectorAll('.story img, #install img')){
    image.tabIndex=0;
    image.setAttribute('role','button');
    image.setAttribute('aria-haspopup','dialog');
    image.setAttribute('aria-label','放大圖片，'+image.alt);
    image.title='點擊放大';
    image.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){
        event.preventDefault();
        image.click();
      }
    });
    image.addEventListener('click',()=>{
      photo.src=image.getAttribute('src');
      photo.alt=image.alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click',()=>viewer.close());
}
