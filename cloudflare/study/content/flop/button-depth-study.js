import {caller,opening} from './short-report-study.js';

export function button(depth,family,role='oop',spread='matched'){
  return {depth,pot:'SRP',opener:'BTN',defender:'BB',role,family,spread};
}

export function buttonLesson(slug,matchup,focus,{depths=[],seat='BB',tags,...body}){
  const lines=[matchup.depth,...depths].map(depth=>({...matchup,depth}));
  return {
    id:'button-depth-'+slug,matchup,focus,
    tags:['ChipEV','SRP','BTN','BB',...lines.map(m=>m.depth+'bb'),...tags],
    nodeIds:lines.flatMap(m=>[caller(m),opening(m)]),
    ...(seat==='BTN'?{replayFrom:opening(matchup)}:{}),...body,
  };
}
