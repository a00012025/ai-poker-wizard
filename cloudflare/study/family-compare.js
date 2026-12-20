import nodes from './data.js';
import charts from './equity.json' with {type:'json'};
import selectedFlops from './selected-flops.json' with {type:'json'};
import {families} from './flops.js';
import {classes,handClass} from './hand-classes.js';
import {orderedPlayers,sceneChoices,equityPath} from './equity-lines.js';
import {suitDecision,suitDecisions} from './suit-decisions.js';
import {boardText,describe} from './notation.js';
import {planReplay} from './replay-motion.js';
import {reportFor,reportHash} from './links.js';
import {actionLabel} from './evidence.js';

// Every line shares this flop. Use the reader's existing seat order and labels,
// but identify each line by its precise preflop parent, tree, depth and actions.
const anchor='c30-BTN-Ad6s2h';
const signature=n=>[n.parent,n.gametype,n.depth,n.line[0]].join('/');
const lineIndex=new Map();
let decisions;

// Keep the public arrays available to lesson authors. A preflop-only
// visit needs neither replay plans nor the cross-board decision index.
export const familySpots=[],familyBoards=[];
function indexBoards(){
  if(familySpots.length||!charts[anchor])return;
  for(const [key,scene] of Object.entries(charts)){
    // Individually chosen examples, even Ad6s2h itself, don't establish
    // coverage of a complete 13-board comparison series.
    if(scene.board.length!==6||scene.line[1]||Object.hasOwn(selectedFlops,key))continue;
    if(scene.board===charts[anchor].board)familySpots.push(spotFor(key,scene));
    if(nodes[key].parent===nodes[anchor].parent){
      const {family,board}=scene;
      familyBoards.push({id:family,label:families[family],board,face:boardText(board)});
    }
  }
}
// Authors have a full snapshot at import time. In the browser the reports
// can share this module before the first single-board catalogue arrives.
indexBoards();

let labels;
function spotFor(key,scene){
  const n=nodes[key],id=key.slice(0,-scene.board.length-1);
  let details;
  function read(){
    if(details)return details;
    labels??=new Map(sceneChoices(anchor).matches.map(m=>[m.id,m.label]));
    const label=labels.get(key);
    const [[ip],[oop]]=orderedPlayers(scene);
    const {steps,beats}=planReplay(n);
    const final=steps.at(-1);
    if(!label||n.actor!==oop||n.line[1]||n.pot!==final.pot){
      throw new Error('Inconsistent family anchor '+key);
    }
    const behind=final.seats.find(s=>s.name===oop).behind;
    const history=beats.map(b=>b.action).filter(a=>a.street===0&&a.code!=='F').map(describe).join(' → ');
    return details={label,ip,oop,kind:label.split(' · ').at(-1),behind,history};
  }
  const spot={
    id,
    get label(){return read().label},
    get ip(){return read().ip},
    get oop(){return read().oop},
    get kind(){return read().kind},
    depth:n.depth,pot:n.pot,
    get behind(){return read().behind},
    get history(){return read().history},
    parent:n.parent,
  };
  const line=signature(n);
  if(lineIndex.has(line))throw new Error('Inconsistent family anchor '+key);
  lineIndex.set(line,spot);
  return spot;
}

function indexDecisions(){
  if(decisions)return decisions;
  const roots=new Map(),checked=new Map();
  for(const [id,scene] of Object.entries(charts)){
    if(scene.board.length!==6||!['','X'].includes(scene.line[1])||Object.hasOwn(selectedFlops,id))continue;
    const n=nodes[id],after=scene.line[1]==='X';
    const root=after?nodes[n.parent]:n;
    const spot=lineIndex.get(signature(root));
    if(!spot||n.mode!=='ChipEV'||n.actor!==(after?spot.ip:spot.oop)||
       n.board!==scene.board||root.board!==scene.board||root.line[1]||n.pot!==spot.pot||
       n.depth!==spot.depth||n.gametype!==root.gametype||n.line[0]!==root.line[0]||
       n.line.join('/')!==scene.line.join('/')||n.url!==scene.url){
      throw new Error('Inconsistent family decision '+id);
    }
    const index=after?checked:roots;
    const key=after?n.parent:spot.id+'/'+n.board;
    if(index.has(key))throw new Error('Duplicate family decision '+id);
    index.set(key,id);
  }
  return decisions={roots,checked};
}

// An actual IP decision proves the check can occur even when its printed
// frequency has rounded down to zero. A missing OOP chart proves nothing.
export function familyStep(root,after,role){
  if(role==='oop')return {status:root?'ready':'missing',priorCheck:null};
  if(!root)return {status:'conditional',priorCheck:null};
  const priorCheck=root.actions.find(a=>a.code==='X')?.freq??0;
  return {status:after?'ready':priorCheck>0?'missing':'no-check',priorCheck};
}

function reportPath(spot,family,role){
  const report=reportFor(spot.parent);
  if(!report?.[role].groups?.[family.id]||report[role].actor!==spot[role]||
     report.potBb!==spot.pot||lineIndex.get([spot.parent,report.gametype,report.depth,report.line].join('/'))!==spot)return null;
  return reportHash(report,role,family.id).replace('#matchups/','report/');
}

export function actionsFor(node,spot){
  return node.actions.map(a=>{
    const bb=a.code==='X'?0:a.jam?spot.behind:Number(a.code.slice(1));
    return {...a,bb,ratio:bb/spot.pot,label:actionLabel(a,node)};
  });
}

export const betRate=actions=>+(1-(actions.find(a=>a.code==='X')?.freq??0)).toFixed(6);

function pickFor(row,hand,combo){
  const blank={hand,combo,reach:null,equity:null,bet:null,actions:[]};
  if(!row.id)return {...blank,status:'unavailable'};
  const board=row.family.board.match(/../g);
  const blocked=combo?combo.match(/../g).some(c=>board.includes(c)):
    hand.length===2&&board.every(c=>c[0]===hand[0]);
  if(blocked)return {...blank,status:'blocked'};
  const sample=combo?suitDecision(row.id,combo):nodes[row.id].hands[hand];
  if(!sample)return {...blank,status:'absent'};
  const actions=row.actions.map((a,i)=>({...a,freq:sample.freq[i],ev:sample.ev[i]}));
  let equity=sample.equity;
  if(!combo){
    // Use the same displayed reach cutoff as the reader's hand class.
    // This is a mean over physical suits, never an average over flop families.
    const rows=suitDecisions(row.id,hand);
    const mass=rows.reduce((sum,r)=>sum+r.reach,0);
    equity=mass?rows.reduce((sum,r)=>sum+r.reach*r.equity,0)/mass:null;
  }
  return {status:'ready',hand,combo:sample.combo||'',reach:sample.reach,equity,
    bet:betRate(actions),actions};
}

function decision(spot,family,role,hand,combo){
  const {roots,checked}=indexDecisions();
  const first=roots.get(spot.id+'/'+family.board);
  const next=checked.get(first);
  const id=(role==='oop'?first:next)??null;
  const actor=spot[role],node=nodes[id];
  const step=familyStep(nodes[first],nodes[next],role);
  const actions=id?actionsFor(node,spot):[];
  const row={spot,family,role,actor,id,...step,actions,bet:id?betRate(actions):null,
    equity:node?.equity[actor]??null,reportPath:reportPath(spot,family,role)};
  // The visible ids are known before their hand and suit tables arrive.
  // Whole-range comparisons and their links only need the summaries.
  let sample;
  return {...row,
    get pick(){return hand==='all'?null:sample??=pickFor(row,hand,combo)},
    get equityPath(){
      const pick=this.pick;
      const pinned=pick?.status==='ready'?pick.combo:'';
      return id?equityPath(id,pick?.hand??'QQ',80,'curve',role==='oop'?1:0,pinned):null;
    },
    get spotPath(){return id?'spot/'+id+(this.pick&&node.hands[hand]?'/'+hand:''):null}
  };
}

/** One exact example per family. Frequencies and equities are fractions;
 * reach is weighted combinations. IP frequencies are conditional on OOP checking. */
export function familyCompare({spot='c30-BTN',family='aceDry',role='oop',hand,combo=''}={}){
  indexBoards();
  const selected=familySpots.find(s=>s.id===spot);
  const example=familyBoards.find(b=>b.id===family);
  if(!selected||!example||!['ip','oop'].includes(role))return null;
  if(typeof combo!=='string'||combo&&(!/^(?:[2-9TJQKA][cdhs]){2}$/.test(combo)||
    combo.slice(0,2)===combo.slice(2)))return null;
  const focus=hand??(combo?handClass(combo):'QQ');
  if((focus!=='all'&&!classes.includes(focus))||combo&&handClass(combo)!==focus)return null;
  const current=decision(selected,example,role,focus,combo);
  let spots,boards;
  return {current,
    get bySpot(){return spots??=familySpots.map(s=>s===selected?current:decision(s,example,role,focus,combo))},
    get byFamily(){return boards??=familyBoards.map(b=>b===example?current:decision(selected,b,role,focus,combo))}
  };
}
