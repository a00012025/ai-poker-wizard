export function share(path){
  if(!/^[a-zA-Z0-9_+./-]+$/.test(path))return '';
  const href='/study/'+path;
  return `<div class="ai-share"><button type="button" data-link="${href}">複製連結</button><a href="${href}.md" target="_blank" rel="noopener">Markdown</a><button type="button" data-copy="${href}.md">複製給 AI</button></div>`;
}

export function enableCopy(){
  document.addEventListener('click',async event=>{
    const btn=event.target.closest('[data-copy],[data-link]');
    if(!btn)return;
    event.stopPropagation();
    btn.disabled=true;
    btn.textContent='整理中…';
    try{
      let text;
      if(btn.dataset.link)text=location.origin+btn.dataset.link;
      else {
        const response=await fetch(btn.dataset.copy);
        if(!response.ok)throw new Error();
        text=await response.text();
      }
      try{
        await navigator.clipboard.writeText(text);
        btn.textContent=btn.dataset.link?'已複製連結 ✓':'已複製圖文 ✓';
      }catch{
        const field=document.createElement('textarea');
        field.value=text;
        field.setAttribute('aria-label','供 AI 閱讀的圖文');
        btn.parentElement.querySelector('textarea')?.remove();
        btn.after(field);
        field.select();
        btn.textContent='已選取，請手動複製';
      }
    }catch{btn.textContent='讀取失敗，請重試';}
    btn.disabled=false;
    setTimeout(()=>{btn.textContent=btn.dataset.link?'複製連結':'複製給 AI';},3000);
  },true);
}
