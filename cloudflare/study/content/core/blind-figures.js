import nodes from '../../data.js';
import {opposition} from '../../opposition.js';

export const depths=(sizes,read)=>sizes.map(d=>[d+'bb',read(d)]);
export const percent=v=>+(100*v).toFixed(2);
export const rangeGroup=(id,hand,action)=>opposition(nodes[id],hand).find(g=>g.code===action);
