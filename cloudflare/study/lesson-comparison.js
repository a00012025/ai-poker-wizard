import {actionColors} from './action-colors.js';
import {pct} from './notation.js';
import {rowHTML,rowMarkdown} from './course/range-links.js';

// A baseline only applies when each row follows one decision across stages.
export function comparison(label,columns,read,note,{after=0,columnColors,unit='%',baseline=false}={}){
  let values;
  return {label,columns,note,after,columnColors,unit,baseline,get rows(){return values??=read()}};
}

function cellText(value,unit){
  if(unit!=='組')return pct(value);
  const count=value.toFixed(1);
  return (value>0&&count==='0.0'?'＜0.1':count)+' 組';
}

function change(v,ref){
  const d=+(Math.abs(v-ref)*100).toFixed(1);
  if(!d)return {direction:'flat',text:v===ref?'相同':'≈ 0%'};
  const up=v>ref;
  return {direction:up?'up':'down',text:(up?'+':'−')+d+'%'};
}

function cell(v,i,values,color,{columnColors,unit,baseline},max,link){
  // The ASCII signs fit six position columns even on a 320px phone.
  const text=rowHTML(cellText(v,unit).replace('＜','&lt;').replace('＞','&gt;'),link);
  if(baseline){
    if(!i)return `<td data-change="base">${text}</td>`;
    const {direction,text:delta}=change(v,values[0]);
    return `<td data-change="${direction}">${text}<small>${delta}</small></td>`;
  }
  const tint=actionColors[columnColors?.[i]??color]??'var(--mint)';
  return `<td style="--tint:${tint};--fraction:${(v*100/max).toFixed(2)}%">${text}</td>`;
}

export function comparisonFigure(table){
  const {label,columns,rows,note,baseline}=table;
  const max=table.unit==='組'?Math.max(1,...rows.flatMap(([,values])=>values)):1;
  return `<figure class="lesson-comparison">
    <table><caption>${label}${baseline?`<small>第二行是跟 ${columns[1]} 的頻率差</small>`:''}</caption>
      <thead><tr>${columns.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([name,values,color='raise'],r)=>
        `<tr><th scope="row">${rowHTML(name,table.links?.[r])}</th>${values.map((v,i)=>
          cell(v,i,values,color,table,max,table.cellLinks?.[r][i])).join('')}</tr>`).join('')}</tbody>
    </table>
    <figcaption>${note}</figcaption>
  </figure>`;
}

export function comparisonText({label,columns,rows,note,unit,baseline,links,cellLinks}){
  const lines=[columns,columns.map(()=> '---'),...rows.map(([name,values],r)=>[rowMarkdown(name,links?.[r]),...values.map((v,i)=>
    rowMarkdown(cellText(v,unit),cellLinks?.[r][i])+(baseline&&i?'（'+change(v,values[0]).text+'）':''))])];
  const legend=baseline?['括號內為與 '+columns[1]+' 的頻率差。']:[];
  return ['### '+label,...legend,lines.map(c=>'| '+c.join(' | ')+' |').join('\n'),note].join('\n\n');
}
