import nodes from '../../data.js';
import {classify,deck} from '../../board.js';
import {handClass,handFrequency} from '../../hand-classes.js';
import {caller,opening,round,sample} from './short-report-study.js';

export const smallBlind=depth=>'d'+depth+'-BTN-SB-2';

function frequency(n,code){
  const col=n.actions.findIndex(a=>a.code===code);
  if(col<0)throw Error('Missing '+n.actor+' action '+code);
  return hand=>handFrequency(hand,n.hands[hand])[col];
}

const pairs=n=>n*(n-1)/2;

// Start with three freshly dealt seats. Their choices come from the exact
// decision after the previous action, but earlier folded seats are ignored.
// Optionally remove a known board before dealing all three hands. This
// computes P(line | board), not P(board | line).
export function buttonCallChance(m,board=''){
  const open=nodes[opening(m)],sb=nodes[smallBlind(m.depth)],bb=nodes[caller(m)];
  if(sb.parent!==opening(m)||bb.parent!==opening(m)||open.actor!=='BTN'||sb.actor!=='SB'||
    bb.actor!=='BB'||sb.line[0]!==open.line[0]+'-R2'||bb.line[0]!==sb.line[0]+'-F')
    throw Error('Expected BTN min-open, SB fold and BB response');
  const raise=frequency(open,'R2'),fold=frequency(sb,'F'),call=frequency(bb,'C');
  if(board&&(board.length!==6||!classify(board.match(/../g))))throw Error('Invalid flop');
  const cards=deck.filter(c=>!board.includes(c)),n=cards.length;
  const small=Array.from({length:n},()=>new Float64Array(n));
  const contains=new Float64Array(n),opens=[],calls=[];
  let mass=0;
  for(let i=0;i<n;i++)for(let j=0;j<i;j++){
    const hand=handClass(cards[i]+cards[j]),r=raise(hand),f=fold(hand),c=call(hand);
    if(r)opens.push({i,j,r});
    if(c)calls.push({a:i,b:j,c});
    mass+=f;
    contains[i]+=f;
    contains[j]+=f;
    small[i][j]=small[j][i]=f;
  }
  let legal=0;
  for(const {i,j,r} of opens){
    const left=mass-contains[i]-contains[j]+small[i][j];
    for(const {a,b,c} of calls){
      if(i===a||i===b||j===a||j===b)continue;
      // Removing four occupied cards subtracts each of their six pairs twice.
      const folds=left-contains[a]-contains[b]+small[a][b]+small[i][a]+small[i][b]+small[j][a]+small[j][b];
      legal+=r*c*folds;
    }
  }
  return legal/(pairs(n)*pairs(n-2)*pairs(n-4));
}

// The 24 rainbow suit permutations of three distinct ranks are equivalent
// under these preflop hand-class averages. Restore their unconditional odds.
export function perMillion(m){
  const {peer,item}=sample(m);
  return [peer,item].map(({board})=>{
    const label=board.replace(/[shdc]/g,'');
    if(new Set(label).size!==3||new Set(board.match(/[shdc]/g)).size!==3)
      throw Error('Expected three distinct ranks and suits');
    return [label+' 彩虹',round(1e6*buttonCallChance(m,board)*24/22100)];
  });
}
