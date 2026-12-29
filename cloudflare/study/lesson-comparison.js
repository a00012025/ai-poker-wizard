import {actionColors} from './action-colors.js';
import {pct} from './notation.js';

// Keep solver probabilities and weighted combo counts in their original units.
export function comparison(label,columns,read,note,{after=0,columnColors,unit='%'}={}){
  let values;
  return {label,columns,note,after,columnColors,unit,get rows(){return values??=read()}};
}

const cellText=(v,unit)=>unit==='組'?v.toFixed(1)+' 組':pct(v);

export function comparisonFigure({label,columns,rows,note,columnColors,unit}){
  const max=unit==='組'?Math.max(1,...rows.flatMap(([,values])=>values)):1;
  return `<figure class="lesson-comparison">
    <table><caption>${label}</caption>
      <thead><tr>${columns.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([name,values,color='raise'])=>
        `<tr><th scope="row">${name}</th>${values.map((v,i)=>{
          const tint=actionColors[columnColors?.[i]??color]??'var(--mint)';
          return `<td style="--tint:${tint};--fraction:${(v*100/max).toFixed(2)}%">${cellText(v,unit)}</td>`;
        }).join('')}</tr>`).join('')}</tbody>
    </table>
    <figcaption>${note}</figcaption>
  </figure>`;
}

export function comparisonText({label,columns,rows,note,unit}){
  const lines=[columns,columns.map(()=> '---'),...rows.map(([name,values])=>[name,...values.map(v=>cellText(v,unit))])];
  return ['### '+label,lines.map(c=>'| '+c.join(' | ')+' |').join('\n'),note].join('\n\n');
}
