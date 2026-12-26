import {openingSource,chipBook} from './opening-strategy.js';
export {bookTitle,ladderPath} from './opening-strategy.js';
import nodes from './data.js';
import {classes,gridCoverage} from './hand-classes.js';

const {positions}=nodes['c30-UTG'];
export const openingSeats=positions.slice(0,-1);

function completeSeat(node,depth,stem,i){
  if(!node||chipBook(node)!=='single'||node.street!=='preflop'||
    node.actor!==openingSeats[i]||node.board||node.line[0]!==Array(i).fill('F').join('-')||
    node.parent!==(i?stem+'-'+openingSeats[i-1]:null)||node.depth!==depth||
    node.positions.length!==8||node.stacks.length!==8||
    !positions.every((p,j)=>node.positions[j]===p&&node.stacks[j]===depth))return false;
  const {actions}=node;
  if(node.actor!=='SB'&&(actions.some(a=>a.code==='C')||!actions.some(a=>a.code==='F'&&a.freq>0)))return false;
  // Both importers check EV and frequency arrays for every reachable hand.
  // Read their coverage here without forcing all lazy hand tables to decode.
  return gridCoverage(node)&&
    (node.fullMass??(node.mass?.length===classes.length&&node.mass.every(m=>m>0)));
}

// A partly fetched table cannot borrow another table's seat, even at the same stack.
export function indexSingleOpenings(source){
  const index=new Map();
  for(const id of Object.keys(source)){
    // Exact Chip EV controls for final-table studies are also Single Size openings.
    const stem=id.match(/^(f(?:t-)?\d+)-UTG$/)?.[1];
    if(!stem)continue;
    const depth=source[id].depth;
    if(openingSeats.every((seat,i)=>completeSeat(source[stem+'-'+seat],depth,stem,i)))index.set(depth,stem);
  }
  return index;
}

export const stems={
  multi:Object.fromEntries(Object.keys(nodes).filter(id=>/^c\d+-UTG$/.test(id)).map(id=>[nodes[id].depth,id.split('-')[0]])),
  single:Object.fromEntries(indexSingleOpenings(nodes)),
};

export const {bookDepths,openingID,openingPoints,bookSwitch,switchBook}=openingSource({stems,nodes});
export const depths=bookDepths('multi');

// The whole-range charts use public action totals. A hand needs the seat
// across every stack and all seats at this stack, including the small blind.
export function ladderDecisionIds({book,seat,depth,hand}){
  const ids=new Set([openingID(book,depth,seat)]);
  if(hand){
    for(const d of bookDepths(book))ids.add(openingID(book,d,seat));
    for(const p of openingSeats)ids.add(openingID(book,depth,p));
  }
  return [...ids];
}
