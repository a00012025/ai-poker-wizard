import {spot} from './deep-seats-study.js';
import {caller,opening,reportExample} from './short-report-study.js';

// In the short-stack tree a small open can be less common than a shove.
// Always follow the branch that actually led to the reported pot.
export const versusBlind=(depth,seat,family,role='oop')=>spot(depth,seat,family,role,'matched');
export function middleLesson(slug,matchup,focus,{also=[],extra=[],tags,topic,series='middle-short',...article}){
  const lines=[matchup,...also];
  const basics=topic?{topic}:{};
  const paths=lines.flatMap(m=>[caller(m),opening(m)]);
  return {
    id:(topic?'core-':'')+series+'-'+slug,...basics,matchup,focus,
    tags:[...new Set(['翻牌','Chip EV','SRP','BB',...lines.flatMap(m=>[m.depth+'bb',m.opener]),...tags])],
    nodeIds:[...new Set([...paths,...extra])],...reportExample(matchup,article)
  };
}

export const leading=versusBlind(10,'HJ','king');
export const triples=versusBlind(10,'HJ','run');
