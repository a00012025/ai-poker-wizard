import {articleById} from '../catalog.js';

export const source=id=>articleById.get(id).lesson;

// Keep the original unit, palette, dropdown model and any computed rows.
export function exhibit(id,index,insight,after=0,label){
  const chart=source(id).sections[index].chart;
  if(!chart)throw Error('Missing source chart '+id+' '+index);
  const {colors,unit,folds,splits}=chart;
  return {label:label??chart.label,after,insight,colors,unit,folds,splits,get rows(){return chart.rows}};
}

export function range(label,hand,choices,after=0){
  return {label,hand,ids:Object.values(choices),labels:Object.keys(choices),after};
}
