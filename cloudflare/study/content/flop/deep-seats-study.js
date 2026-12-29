import {caller,opening,reportExample} from './short-report-study.js';

export const openers=['UTG','CO','BTN'];
export function spot(depth,opener,family,role='ip',spread){
  return {depth,pot:'SRP',opener,defender:'BB',role,family,...(spread?{spread}:{})};
}

// Pick up only the price used in the published heads-up pot. Preserve the
// first decision as the BB's actual choice even when comparing other seats.
export function lesson(slug,matchup,focus,{compare,tags,...body}){
  const lines=[matchup,...compare];
  return {
    id:'deep-seats-'+slug,matchup,focus,
    tags:[...new Set(['Chip EV','SRP','BB',...lines.flatMap(m=>[m.opener,m.depth+'bb']),...tags])],
    nodeIds:[...new Set(lines.flatMap(m=>[caller(m),opening(m)]))],...reportExample(matchup,body)
  };
}
