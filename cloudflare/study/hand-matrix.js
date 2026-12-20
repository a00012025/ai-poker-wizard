// Every cell has a fixed address. Skip missing hands along the chosen
// row or column without wrapping the two ends of adjacent rows together.
export function nextCell(event){
  const step={ArrowUp:-13,ArrowDown:13,ArrowLeft:-1,ArrowRight:1}[event.key];
  if(!step)return;
  const matrix=event.target.closest('.hand-matrix');
  if(!matrix)return;
  event.preventDefault();
  const cells=matrix.children;
  const start=Array.prototype.indexOf.call(cells,event.target);
  if(start<0)return;
  for(let slot=start+step;cells[slot];slot+=step){
    if(Math.abs(step)===1&&Math.floor(slot/13)!==Math.floor(start/13))return;
    if(cells[slot].matches('button:enabled'))return cells[slot];
  }
}

export function rangeMix(frequencies,colors){
  if(!frequencies||frequencies.filter(f=>f>0).length<2)return '';
  const slices=frequencies.map((f,i)=>f>0?`<i style="flex:${f};background:${colors[i]}"></i>`:'');
  return `<span class="range-mix" aria-hidden="true">${slices.join('')}</span>`;
}
