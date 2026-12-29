import nodes from '../../data.js';
import {caller,equity,group,larger,reportExample} from './short-report-study.js';

export const line=(opener,defender,pot,family)=>({opener,defender,pot,family,depth:50,role:'oop'});
export const raiser=m=>nodes[caller(m)].parent;
export const actor=m=>nodes[raiser(m)].actor;
export const opponent=m=>nodes[caller(m)].actor;
export const twoPlus=r=>r.category>=2;
export const hearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';
export const checkdown=(m,board,hero,filter)=>equity(m,opponent(m),board,hero,filter);

// Small and large frequencies have the same full-range denominator.
export function sizing(pair,seat){
  return [['小注',g=>g.small],['較大注',larger]].flatMap(([name,metric])=>
    pair.map(m=>[(seat===actor?'':'對 ')+seat(m)+' '+name,metric(group(m))]));
}

export function fifty(slug,lines,focus,{tags,...body}){
  const [matchup]=lines;
  const positions=new Set(lines.flatMap(m=>[m.opener,m.defender]));
  return {
    id:'fifty-'+slug,matchup,focus,
    nodeIds:lines.flatMap(m=>[caller(m),raiser(m)]),
    tags:['Chip EV','50bb',matchup.pot,...positions,...tags],...reportExample(matchup,body)
  };
}
