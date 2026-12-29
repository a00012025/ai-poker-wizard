import {rankDraws} from '../../postcombo.js';
import {caller,count,opening,range,sample,reportExample} from './short-report-study.js';

export function button(depth,family,role='oop',spread='matched'){
  return {depth,pot:'SRP',opener:'BTN',defender:'BB',role,family,spread};
}

export function buttonLesson(slug,matchup,focus,{depths=[],extra=[],seat='BB',tags,...body}){
  const lines=[matchup.depth,...depths].map(depth=>({...matchup,depth}));
  return {
    id:'button-depth-'+slug,matchup,focus,
    tags:['Chip EV','SRP','BTN','BB',...lines.map(m=>m.depth+'bb'),...tags],
    nodeIds:[...lines.flatMap(m=>[caller(m),opening(m)]),...extra],
    ...(seat==='BTN'?{replayFrom:opening(matchup)}:{}),...reportExample(matchup,body),
  };
}

// Rank draws include the double gutshot. They count a hand once and
// deliberately do not assume that a straight would win on either out.
export function draws(m){
  const {peer,item}=sample(m);
  return [peer,item].flatMap(({board})=>{
    const live=new Map(),label=board.replace(/[shdc]/g,'');
    const two=({hand})=>{
      if(!live.has(hand))live.set(hand,rankDraws(board,hand).next.length===2);
      return live.get(hand);
    };
    return ['BTN','BB'].map(s=>[label+' '+s,count(range(m,s,board),two)]);
  });
}
