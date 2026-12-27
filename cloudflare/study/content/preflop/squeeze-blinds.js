import nodes from '../../data.js';
import {gap} from '../../frequency.js';

export const bb='sq20-BTN-SB-BB';
export const raise=bb+'-raise',jam=bb+'-jam',flat=nodes[bb].parent;
export const smallBack='pair-'+raise+'-SB-C',behindJam='pair-'+raise+'-SB-RAI',lastCall='pair-'+jam+'-SB-C';
export const smallPush='duo-sq20-BB-backjam',btnPush='duo-sq20-BB-btn',both='duo-sq20-BB-both';
export const single='duo-sq20-BTN-F',threeWay='duo-sq20-BTN-C';
export const tags=['20bb','Chip EV','BTN','SB','BB','squeeze','擠壓'];
export const byHand=(list,read)=>list.map(h=>[h,read(h)]);
export const value=(id,list,code='C')=>byHand(list,h=>gap(id,h,code,'F'));
