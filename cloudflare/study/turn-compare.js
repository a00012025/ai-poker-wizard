import nodes from './data.js';
import charts from './equity.json' with {type:'json'};
import {boardText,describe} from './notation.js';
import {planReplay} from './replay-motion.js';
import {groupFor,signature} from './equity-lines.js';
import {actionsFor,betRate,familyStep} from './family-compare.js';

const initial='c30-BTN-Ks7s2s-X-X-9c';
const kinds={'X-X':'xx','X-R-C':'xc','R-C':'lead','X-R-R-C':'xr'};
const order=Object.values(kinds);

function invalid(id){
  throw Error('Inconsistent turn history at '+id);
}

function validOpening(actions){
  const codes=new Set(actions.map(a=>a.code));
  return codes.has('X')&&codes.size===actions.length&&actions.every(a=>
    Number.isFinite(a.freq)&&a.freq>=0&&a.freq<=1&&
    (a.jam?a.code==='RAI':a.code==='X'||/^R\d+(?:\.\d+)?$/.test(a.code)));
}

// Read only the board menu. A paid reply on the turn can have the same
// board and flop history as an opening, but has a different decision.
function verify(id,root,actor,street,flopLine,turnLine,pot){
  const n=nodes[id],chart=charts[id];
  const board=root.board.slice(0,street==='turn'?8:6);
  if(!n||!chart||n.mode!=='ChipEV'||n.unit!=='bb'||n.street!==street||
    n.depth!==root.depth||n.gametype!==root.gametype||n.actor!==actor||
    n.positions.join('/')!==root.positions.join('/')||n.stacks.join('/')!==root.stacks.join('/')||
    n.line[0]!==root.line[0]||n.line[1]!==flopLine||n.line[2]!==turnLine||
    n.board!==board||n.pot!==pot||n.url!==chart.url||chart.board!==board||
    chart.depth!==n.depth||chart.mode!==n.mode||chart.line.join('/')!==n.line.join('/')||
    Object.keys(n.equity).length!==2||Object.keys(chart.players).length!==2||
    !Object.keys(root.equity).every(seat=>Number.isFinite(n.equity[seat])&&chart.players[seat])){
    invalid(id);
  }
  if(street==='turn'&&!validOpening(n.actions))invalid(id);
  return n;
}

function routeLabel(kind,steps){
  const oop=steps[0].actor;
  if(kind==='xx')return '雙方過牌';
  if(kind==='xc')return oop+' 過牌跟注 '+steps[1].bb+'bb';
  if(kind==='lead')return oop+' 下注 '+steps[0].bb+'bb 被跟';
  return steps[1].actor+' 下注 '+steps[1].bb+'bb，'+oop+' 過牌加到 '+steps[2].bb+'bb 被跟';
}

// Walk backwards from an actual turn, checking the pre-action pot and seat
// at each exact price. In particular a raise to 7.1 after a bet of 1.9 leaves
// only 5.2 to call. Replaying the history needs no preflop decision assets.
function trace(id){
  const n=nodes[id],line=n.line[1],kind=kinds[signature(line)];
  if(!kind||!/^([2-9TJQKA][cdhs]){4}$/.test(n.board)||new Set(n.board.match(/../g)).size!==4)invalid(id);
  const {seats:[ip,oop],kind:potKind,label}=groupFor(charts[id]);
  const plan=planReplay(n),end=plan.steps.at(-1);
  const live=end.seats.filter(s=>!s.out);
  if(live.length!==2||!live.every(s=>[ip,oop].includes(s.name)&&s.behind>0))invalid(id);
  verify(id,n,oop,'turn',line,'',end.pot);
  const codes=line.split('-');
  const moves=plan.beats.filter(b=>b.action.street===1&&!b.action.deal);
  let parent=n.parent;
  const steps=[];
  for(let i=codes.length-1;i>=0;i--){
    const {action,from,to}=moves[i],actor=action.seat,code=codes[i];
    const prior=verify(parent,n,actor,'flop',codes.slice(0,i).join('-'),'',from.pot);
    const choice=prior.actions.find(a=>a.code===code);
    if(!choice||choice.jam||!Number.isFinite(choice.freq)||choice.code!==action.code)invalid(parent);
    const bb=+(to.pot-from.pot).toFixed(5);
    if(code.startsWith('R')&&bb!==Number(code.slice(1)))invalid(parent);
    steps.unshift({id:parent,actor,code,bb,freq:choice.freq,label:describe(action)});
    parent=prior.parent;
  }
  const flop=n.board.slice(0,6),flopId=steps[0].id;
  if(!parent||!flopId.endsWith('-'+flop))invalid(id);
  const spot={id:flopId.slice(0,-7),label,ip,oop,kind:potKind,depth:n.depth,parent};
  return {
    spot,flopId,flop,turn:n.board.slice(6),pot:n.pot,behind:Math.min(...live.map(s=>s.behind)),
    line,kind,steps,label:routeLabel(kind,steps),history:steps.map(s=>s.label).join(' → '),
  };
}

function byPrice(a,b){
  return order.indexOf(a.kind)-order.indexOf(b.kind)||
    (a.steps[0].bb-b.steps[0].bb)||(a.steps[1].bb-b.steps[1].bb)||
    (a.kind==='xr'?a.steps[2].bb-b.steps[2].bb:0);
}

let index;
function catalogue(){
  if(index)return index;
  const spots=new Map(),byId=new Map(),roots=[],checks=[];
  for(const [id,scene] of Object.entries(charts)){
    if(scene.board.length!==8)continue;
    if(scene.line[2]==='X'){checks.push(id);continue}
    if(scene.line[2])continue;
    const n=nodes[id];
    if(!n)invalid(id);
    const entry=trace(id);
    const {spot,flop,flopId,line,turn}=entry;
    let group=spots.get(spot.id);
    if(!group){
      group={spot,game:n.gametype,pre:n.line[0],flops:new Map(),items:[]};
      spots.set(spot.id,group);
    }
    if(spot.parent!==group.spot.parent||spot.label!==group.spot.label||
       n.gametype!==group.game||n.line[0]!==group.pre)invalid(id);
    let board=group.flops.get(flop);
    if(!board){
      board={flop,flopId,routes:new Map(),turns:new Map(),items:[]};
      group.flops.set(flop,board);
    }
    if(board.flopId!==flopId)invalid(id);
    let route=board.routes.get(line);
    if(!route){
      route={...entry,spot:group.spot,records:new Map()};
      board.routes.set(line,route);
    }
    if(route.records.has(turn)||route.steps.at(-1).id!==n.parent||
       route.pot!==entry.pot||route.behind!==entry.behind)invalid(id);
    const record={rootId:id,afterId:null,turn,group,board,route};
    if(!board.turns.has(turn))board.turns.set(turn,[]);
    board.turns.get(turn).push(record);
    group.items.push(record);
    board.items.push(record);
    route.records.set(turn,record);
    roots.push(id);
    byId.set(id,record);
  }
  for(const id of checks){
    const parent=nodes[id]?.parent,record=byId.get(parent);
    if(!record||record.rootId!==parent||record.afterId)invalid(id);
    const {route,group}=record;
    verify(id,nodes[parent],group.spot.ip,'turn',route.line,'X',route.pot);
    record.afterId=id;
    byId.set(id,record);
  }
  // A different tool can import this module before meta-boards arrives.
  // Never retain that empty menu, or a partially validated index.
  const built={spots,byId,roots};
  if(roots.length)index=built;
  return built;
}

function row(route,turn,role){
  const record=route.records.get(turn);
  const {flopId,flop,kind,label,history,steps,spot}=route;
  const {rootId=null,afterId=null}=record||{};
  const status=familyStep(nodes[rootId],nodes[afterId],role);
  const id=role==='oop'?rootId:afterId,actor=spot[role],n=nodes[id];
  const actions=n?actionsFor(n,route):[];
  return {
    id,rootId,afterId,actor,role,spot,flopId,flop,turn,board:flop+turn,
    kind,label,history,steps,...status,
    pot:record?route.pot:null,behind:record?route.behind:null,spr:record?route.behind/route.pot:null,
    equity:n?.equity[actor]??null,bet:n?betRate(actions):null,
    check:actions.find(a=>a.code==='X')?.freq??null,actions,
  };
}

// Only a menu can choose another observed board. A comparison cell never
// borrows an available price or the other seat's decision to fill a gap.
function menuId(items,selected,role){
  const score=r=>(r.board.flop===selected.board.flop?16:0)+(r.turn===selected.turn?8:0)+
    (r.route.line===selected.route.line?4:0)+(r.route.kind===selected.route.kind?2:0)+
    (role==='ip'&&r.afterId?1:0);
  const best=items.reduce((a,b)=>score(b)>score(a)?b:a);
  return role==='ip'&&best.afterId?best.afterId:best.rootId;
}

/** Actual OOP turn ids for navigation and discovery. Includes incomplete pairs. */
export function turnRoots(){
  return catalogue().roots.slice();
}

/** Anchor on an actual turn id. Role defaults to its actor. byRoute holds the
 * four board cards fixed; byTurn locks the complete, priced flop line.
 * Frequencies and actor equity are fractions. A step's frequency belongs to
 * its own acting range, not the combined reach of both players.
 * Pot, effective chips behind,
 * and step.bb (chips paid on that action) are in bb. SPR = behind / pot.
 * A missing decision has no id or strategy. The menu id may be its OOP
 * parent, so preserve the requested role when navigating to an IP gap. */
export function turnCompare(id=initial,role){
  const {byId,spots}=catalogue(),selected=byId.get(id);
  if(!selected)return null;
  const {group,board,route,turn}=selected;
  if(role===undefined)role=id===selected.rootId?'oop':'ip';
  if(role!=='ip'&&role!=='oop')return null;
  const current=row(route,turn,role);
  const option=(value,label,items)=>({id:menuId(items,selected,role),label,value});
  return {
    current,
    byRoute:[...board.routes.values()].sort(byPrice).map(r=>r===route?current:row(r,turn,role)),
    byTurn:[...board.turns.keys()].map(c=>c===turn?current:row(route,c,role)),
    spots:[...spots.values()].map(g=>option(g.spot.id,g.spot.label,g.items)),
    flops:[...group.flops.values()].map(b=>option(b.flop,boardText(b.flop),b.items)),
    turns:[...board.turns].map(([card,items])=>option(card,boardText(card),items)),
  };
}
