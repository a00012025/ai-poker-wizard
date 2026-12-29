import {events,seatOrder} from './notation.js';
import {decisionKey} from './strategy-profile.js';

// A saved parent can be the opener, or a seat that folded on the way.
// Verify the observed actions without requiring nodes for intervening folds.
function reachable(node,opener,nodes){
  const codes=node.line[0].split('-');
  let end=codes.length;
  while(end>opener){
    const parent=nodes[node.parent];
    const i=seatOrder.indexOf(parent?.actor);
    if(i<opener||i>=end||parent.board||parent.mode!==node.mode||
      parent.gametype!==node.gametype||parent.stage!==node.stage||
      String(parent.stacks)!==String(node.stacks)||String(parent.positions)!==String(seatOrder)||
      parent.line[0]!==codes.slice(0,i).join('-')||
      !parent.actions.some(a=>a.code===codes[i]&&!a.jam&&a.freq>0))return false;
    node=parent;
    end=i;
  }
  return true;
}

// Only this tool groups these first responses. Do not add them to the
// shared pressure tables or fall back to an equal-stack Multi Size price.
export function defenceIndex(nodes){
  const index=new Map();
  for(const [id,node] of Object.entries(nodes)){
    if(node.board||node.street!=='preflop'||node.actor==='BB'||node.pot!==4.5||
      node.mode!==(node.stage?'ICM':'ChipEV')||String(node.positions)!==String(seatOrder))continue;
    const codes=node.line[0].split('-');
    const opener=codes.indexOf('R2');
    if(opener<0||codes.some((code,i)=>i!==opener&&code!=='F')||
      seatOrder[codes.length]!==node.actor||!reachable(node,opener,nodes))continue;
    const key=decisionKey(node);
    // Ambiguous aliases cannot establish a unique strategy.
    index.set(key,index.has(key)?null:{id,node});
  }
  return index;
}

export function* firstResponses(index,tables,steps){
  const {stacks}=tables[0];
  for(let a=1;a<seatOrder.indexOf('BB');a++){
    const actor=seatOrder[a];
    for(let i=0;i<a;i++){
      const codes=Array(a).fill('F');
      codes[i]='R2';
      const target={actor,stacks,line:[codes.join('-'),'','']};
      const points=[];
      for(const step of steps){
        const table=tables.find(t=>String(t.remaining)===step);
        if(step!=='chip'&&(!table||String(table.stacks)!==String(stacks)))continue;
        const tree=table?'MTTGeneral_ICM8m1000PT'+table.stage:'MTTGeneral_8m';
        const match=index.get(decisionKey(target,tree,table?.stage??''));
        if(match)points.push({...match,step,table});
      }
      if(points.length)yield {spot:actor+'-'+seatOrder[i],points};
    }
  }
}

// Additional equal-stack tables cover only openings and BB's first decision.
// Use the native opening action at each stage, especially when SB's size
// changes. Never look up a different game by depth or substitute Multi Size.
export function openingDepthTables(nodes,profiles){
  if(!profiles.length)return [];
  const game=table=>'MTTGeneral_ICM8m1000PT'+table.stage;
  const games=new Set(['MTTGeneral_8m',...profiles.map(game)]);
  const index=new Map();
  for(const [id,node] of Object.entries(nodes)){
    if(!games.has(node.gametype)||node.board||node.street!=='preflop'||
      node.mode!==(node.stage?'ICM':'ChipEV')||String(node.positions)!==String(seatOrder))continue;
    const key=decisionKey(node);
    index.set(key,index.has(key)?null:{id,node});
  }
  function decisions(stacks,tree,stage){
    const find=(actor,codes)=>index.get(decisionKey({actor,stacks,line:[codes.join('-'),'','']},tree,stage));
    const lines={};
    for(const [i,seat] of seatOrder.slice(0,-1).entries()){
      const start=find(seat,Array(i).fill('F'));
      if(!start)continue;
      lines[seat]=start.id;
      const options=start.node.actions.filter(a=>a.freq>0&&!a.jam);
      const raises=options.filter(a=>a.code.startsWith('R'));
      for(const {code} of options){
        const limp=seat==='SB'&&code==='C';
        if(!limp&&!(raises.length===1&&raises[0].code===code))continue;
        const codes=Array(7).fill('F');
        codes[i]=code;
        const reply=find('BB',codes);
        if(reply&&reachable(reply.node,i,nodes))lines[limp?'BB-limp':'BB-'+seat]=reply.id;
      }
    }
    return lines;
  }
  const chip=new Map();
  return profiles.map(t=>{
    const key=String(t.stacks);
    if(!chip.has(key))chip.set(key,decisions(t.stacks,'MTTGeneral_8m',''));
    return {...t,lines:decisions(t.stacks,game(t),t.stage),chipLines:chip.get(key)};
  });
}

// A reader switching sides stays at both selected stages. Check each parent
// before offering the switch, without touching the other side's hand data.
export function openingSides(lines,spot,step,ref){
  const seat=spot==='BB-limp'?'SB':spot.startsWith('BB-')?spot.slice(3):spot;
  if(!seatOrder.slice(0,-1).includes(seat))return [];
  const point=(key,at)=>lines.get(key)?.points.find(p=>p.step===at);
  const choices=[{spot:seat,title:seat+' 開池',short:seat+' 開池'}];
  const targets=['BB-'+seat];
  if(seat==='SB')targets.push('BB-limp');
  for(const key of targets){
    const moves=[step,ref].map(at=>{
      const open=point(seat,at),reply=point(key,at);
      if(!open||!reply||reply.node.parent!==open.id)return;
      const action=events(reply.node).find(a=>a.code!=='F');
      if(!action||action.seat!==seat||action.jam||(action.code==='C')!==(key==='BB-limp'))return;
      if(open.node.actions.some(a=>a.code===action.code&&a.freq>0&&!a.jam))return action;
    });
    if(!moves.every(Boolean))continue;
    const {code,verb}=moves[0];
    const price=code==='C'?'limp':code.slice(1)+'bb';
    choices.push({spot:key,title:'BB 面對 '+seat+' '+verb,short:'BB 對 '+price});
  }
  return choices.length>1&&choices.some(c=>c.spot===spot)?choices:[];
}
