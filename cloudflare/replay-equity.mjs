// Offline stdin: {board, players: {seat: [[combo, reach], ...], ...}}.
// The caller has already conditioned each range on the action history.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {legalReplies} from './study/reply-weights.js';
import {showdownRates} from './study/runout.js';

function range(rows){
  if(!Array.isArray(rows)||!rows.length)throw new Error('Empty range');
  const seen=new Set();
  let largest=0;
  const hands=rows.map(row=>{
    if(!Array.isArray(row)||row.length!==2)throw new Error('Invalid row');
    const [combo,reach]=row;
    if(typeof combo!=='string'||combo.length!==4||!Number.isFinite(reach)||reach<=0||reach>1){
      throw new Error('Invalid cards or reach');
    }
    if(seen.has(combo)||seen.has(combo.slice(2)+combo.slice(0,2))){
      throw new Error('Duplicate physical hand');
    }
    seen.add(combo);
    largest=Math.max(largest,reach);
    return {combo,reach,mass:0,share:0};
  });
  // A common multiplier cancels in all conditional and joint averages.
  // Scale before multiplying two extremely rare ranges, without dropping rows.
  for(const hand of hands)hand.reach/=largest;
  return hands;
}

function summarize(rows){
  const hands={};
  let mass=0,share=0;
  for(const row of rows){
    if(!row.mass)throw new Error('Hand has no legal opponent');
    hands[row.combo]=row.share/row.mass;
    // Each hand may face a different amount of unblocked opposing reach.
    // The probability of a legal pair is proportional to both reaches.
    mass+=row.reach*row.mass;
    share+=row.reach*row.share;
  }
  if(!mass)throw new Error('No representable joint mass');
  return {equity:share/mass,hands};
}

export function replayEquity({board,players}){
  if(!players||typeof players!=='object'||Array.isArray(players))throw new Error('Invalid seats');
  const names=Object.keys(players);
  if(names.length!==2||names.some(s=>!/^(?:UTG(?:\+1)?|LJ|HJ|CO|BTN|SB|BB)$/.test(s))){
    throw new Error('Expected two distinct MTT seats');
  }
  const [a,b]=names.map(seat=>range(players[seat]));
  for(const hero of a){
    const facing=legalReplies(hero.combo,b);
    const rates=showdownRates(board,hero.combo,facing.map(v=>v.combo));
    for(let i=0;i<facing.length;i++){
      const villain=facing[i],equity=rates[i];
      // A split gives each hand half. Reuse the same runouts for both hands.
      hero.mass+=villain.reach;
      hero.share+=villain.reach*equity;
      villain.mass+=hero.reach;
      villain.share+=hero.reach*(1-equity);
    }
  }
  return {[names[0]]:summarize(a),[names[1]]:summarize(b)};
}

function main(){
  try{
    const input=JSON.parse(readFileSync(0,'utf8'));
    const output=replayEquity(input);
    process.stdout.write(JSON.stringify(output)+'\n');
  }catch{
    process.stderr.write('Cannot compute heads-up equity for the supplied board and ranges.\n');
    process.exitCode=1;
  }
}

if(process.argv[1]===fileURLToPath(import.meta.url))main();
