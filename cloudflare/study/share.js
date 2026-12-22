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
  let reset,latest=0;
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-copy-article]');
    if(!button)return;
    const attempt=++latest;
    const url=location.href;
    const current=()=>attempt===latest&&!signal?.aborted&&button.isConnected&&location.href===url;
    const label=button.querySelector('span');
    const view=document.getElementById('view');
    const path=location.hash?view.querySelector('[data-link]')?.dataset.link:location.pathname.replace(/\/$/,'');
    const text=(path&&studyText(path))||view.innerText+'\n\n'+url;
    clearTimeout(reset);
    label.textContent='複製文章';
    let data;
    try{
      if(typeof text==='string')await navigator.clipboard.writeText(text);
      else if(navigator.clipboard?.write&&typeof ClipboardItem==='function'){
        // Start the write during the click. Checking after write() resolves
        // would let an older download overwrite the newer clipboard first.
        data=text.then(t=>{
          if(!current())throw new DOMException('Copy superseded','AbortError');
          return new Blob([t],{type:'text/plain'});
        });
        await navigator.clipboard.write([new ClipboardItem({'text/plain':data})]);
      }else{
        const body=await text;
        if(!current())return;
        await navigator.clipboard.writeText(body);
      }
      if(!current())return;
      label.textContent='已複製 ✓';
    }catch{
      // Permission can be denied before the browser reads the data promise.
      data?.catch(()=>{});
      // A failed download cannot be replaced with the currently visible
      // excerpt. Keep the clipboard intact and let the reader retry.
      const body=await Promise.resolve(text).catch(()=>null);
      if(!current())return;
      if(body===null){
        label.textContent='重試複製';
        return;
      }
      manualCopy(body);
    }
    reset=setTimeout(()=>{label.textContent='複製文章';},2200);
  },{signal});
}
