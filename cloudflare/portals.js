export function initPortals(){
  for(const button of document.querySelectorAll('#mcp button[hidden]')){
    const value=button.previousElementSibling;
    const feedback=document.createElement('span');
    feedback.setAttribute('role','status');
    button.after(feedback);
    button.hidden=false;
    let timer;
    button.addEventListener('click',async()=>{
      clearTimeout(timer);
      try{
        await navigator.clipboard.writeText(value.textContent);
        feedback.textContent='已'+button.textContent;
        timer=setTimeout(()=>feedback.textContent='',2200);
      }catch{
        const range=document.createRange();
        range.selectNodeContents(value);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        feedback.textContent='請手動複製選取的文字';
      }
    });
  }
}
