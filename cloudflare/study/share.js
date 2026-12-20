export function share(path){
  if(!/^[a-zA-Z0-9_+./-]+$/.test(path))return '';
  return `<span hidden data-link="/study/${path}" data-markdown="/study/${path}.md"></span>`;
}

function manualCopy(text){
  const dialog=document.createElement('dialog');
  dialog.className='manual-copy';
  dialog.innerHTML='<label>瀏覽器未允許複製，請手動複製以下文章。<textarea readonly></textarea></label><button type="button" class="secondary">關閉</button>';
  const field=dialog.querySelector('textarea');
  field.value=text;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  field.focus();
  field.select();
}

export function enableCopy(studyText,signal){
  let reset;
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-copy-article]');
    if(!button)return;
    const label=button.querySelector('span');
    const view=document.getElementById('view');
    const path=location.hash?view.querySelector('[data-link]')?.dataset.link:location.pathname.replace(/\/$/,'');
    // Generate the same text as the public .md route during the original user gesture.
    const text=(path&&studyText(path))||view.innerText+'\n\n'+location.href;
    clearTimeout(reset);
    try{
      await navigator.clipboard.writeText(text);
      label.textContent='已複製 ✓';
    }catch{
      manualCopy(text);
    }
    reset=setTimeout(()=>{label.textContent='複製文章';},2200);
  },{signal});
}
