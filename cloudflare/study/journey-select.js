import catalogue from './solutions.json' with {type:'json'};
import {bookTitle} from './opening-book.js';
import {seats} from './pair-grid.js';
import {modeLabel,stageText} from './notation.js';
import {hasGridAction} from './hand-classes.js';
import nodes from './data.js';
import {preflopIndex,buildPreflopIndex,preflopEdge} from './preflop-index.js';

const equal=(a,b)=>a?.length===b.length&&b.every((v,i)=>a[i]===v);
const groups=new Map(catalogue.map(g=>[g.gametype,g]));
const stack=(row,seat)=>row.stacks[seats.indexOf(seat)];
// Opening ids end in the acting seat. The table part can contain a dash
// (ft-18776). A fold-through blind entry instead names the previous branch.
const treeOf=id=>id.startsWith('br-')?id.split('-')[1]:id.slice(0,id.lastIndexOf('-'));

function isOpener(n){
  if(n?.street!=='preflop'||n.board||!equal(n.positions,seats))return false;
  const i=seats.indexOf(n.actor);
  return i>=0&&i<seats.length-1&&n.line?.[0]===Array(i).fill('F').join('-')&&
    n.stacks?.length===seats.length&&n.depth===n.stacks[i]&&n.actions?.length>=2&&
    (n.actor==='SB'||!n.actions.some(a=>a.code==='C'))&&
    hasGridAction(n)&&(n.hasMass??n.mass?.some(m=>m>0));
}

// The id of a Chip EV reference can refer to the ICM table it was compared to.
// Identify the solution by its actual game and ordered stacks, never by suffix.
function describe(n,key){
  const {mode,stage,stacks,gametype}=n;
  const g=groups.get(gametype);
  const known=g?.mode===mode&&g.solutions.some(s=>equal(s.stacks,stacks));
  const field=known&&g.field,remaining=known&&g.remaining;
  const size=known?bookTitle(g.size):'';
  const ref=mode==='ChipEV'&&/^s\d+$/.test(key);
  const fieldLabel=field?field.toLocaleString('en-US')+' 人賽':'';
  const event=stageText(n).split(' · ').at(-1);
  const bubble=stage?.startsWith('BUBBLE');
  const percentage=remaining?+(remaining*100/field).toFixed(1)+'%':'';
  const phaseLabel=mode==='ChipEV'?size||'不分賽程':
    bubble&&remaining?'泡沫 '+percentage:event;
  const phase=mode==='ChipEV'?g?.size||'other':[field||'',stage].join('-');
  const schedule=!remaining||stage==='START'?stage&&event:
    bubble||stage.startsWith('PCT')?(bubble?'泡沫期 · ':'')+'剩 '+remaining+' 人（'+percentage+'）':
    event+' '+remaining+' 人';
  const shape=stacks.every(v=>v===stacks[0])?'equal':'unequal';
  const book=[modeLabel(mode),size,ref?'對照組':''].filter(Boolean).join(' · ');
  const title=[book,mode!=='ChipEV'&&phaseLabel].filter(Boolean).join(' · ');
  const name=[book,fieldLabel,schedule].filter(Boolean).join(' · ');
  const distribution=shape==='equal'?'對稱碼量 '+stacks[0]+'bb':
    '非對稱碼量 · '+seats.map((p,i)=>p+' '+stacks[i]+'bb').join(' / ');
  return {key,mode,gametype,stage,phase,phaseLabel,fieldLabel,field,remaining,shape,stacks,
    title,name:name+' · '+distribution,roots:{}};
}

function sameTable(row,n){
  if(row.mode!==n.mode||row.stage!==n.stage||!equal(n.stacks,row.stacks))return false;
  // The multi-size SB root can be separate from a nonblind raise-only tree.
  return row.gametype===n.gametype||row.mode==='ChipEV'&&
    [row.gametype,n.gametype].every(k=>groups.get(k)?.size==='multi');
}

// Most same-depth choices differ by blind stacks. If both blinds match,
// include a seat that actually distinguishes these rotations.
function tableChoices(list,seat){
  const columns=['SB','BTN','CO','HJ','LJ','UTG','UTG+1'].filter(s=>s!==seat);
  const label=(r,s)=>s+' '+stack(r,s)+' · BB '+stack(r,'BB');
  const col=columns.find(s=>new Set(list.map(r=>label(r,s))).size===list.length);
  return new Map(list.map((r,i)=>[r.key,col?label(r,col):'第 '+(i+1)+' 桌 · BB '+stack(r,'BB')]));
}

function options(rows,{row,seat}){
  const modes=[...new Set(rows.map(r=>r.mode))].sort();
  const available=rows.filter(r=>r.mode===row.mode);
  const phases=[...new Map(available.map(r=>[r.phase,r])).values()].sort((a,b)=>
    b.field-a.field||b.remaining-a.remaining);
  const samePhase=available.filter(r=>r.phase===row.phase);
  const distribution=row.mode==='ChipEV'?available:samePhase;
  const shapes=['equal','unequal'].filter(s=>distribution.some(r=>r.shape===s));
  const cohort=samePhase.filter(r=>r.shape===row.shape&&r.roots[seat]);
  const depths=new Map();
  for(const r of cohort.sort((a,b)=>stack(a,seat)-stack(b,seat))){
    const d=stack(r,seat);
    depths.set(d,(depths.get(d)||0)+1);
  }
  const tables=tableChoices(cohort.filter(r=>stack(r,seat)===stack(row,seat)),seat);
  return {modes,phases,shapes,depths,tables};
}

function change(rows,current,field,value){
  const {row,seat}=current;
  if(field==='seat')return Object.hasOwn(row.roots,value)?{row,seat:value}:current;
  const depth=stack(row,seat);
  let list=rows;
  if(field!=='mode')list=list.filter(r=>r.mode===row.mode);
  if(!['mode','phase'].includes(field)&&!(field==='shape'&&row.mode==='ChipEV'))
    list=list.filter(r=>r.phase===row.phase);
  if(['depth','key'].includes(field))list=list.filter(r=>r.shape===row.shape&&r.roots[seat]);
  if(field==='key')list=list.filter(r=>stack(r,seat)===depth);
  list=list.filter(r=>field==='depth'?stack(r,seat)===+value:r[field]===value);
  if(!list.length)return current;
  // Preserve phase between ICM and PKO. From Chip EV, prefer a matched FT if
  // several phases use the very same eight stacks.
  const prefer=fn=>{
    const match=list.filter(fn);
    if(match.length)list=match;
  };
  prefer(r=>r.phase===row.phase);
  prefer(r=>r.shape===row.shape);
  prefer(r=>r.roots[seat]);
  prefer(r=>equal(row.stacks,r.stacks));
  if(row.mode==='ChipEV'&&row.shape==='unequal')prefer(r=>r.stage==='FT');
  const distance=r=>Math.abs(stack(r,seat)-depth);
  const next=list.reduce((a,b)=>distance(a)<=distance(b)?a:b);
  return {row:next,seat:next.roots[seat]?seat:Object.keys(next.roots)[0]};
}

export function indexStarts(source){
  const tables=new Map(),origins=new Map(),children=new Map(),via=new Map();
  function connect(parent,id){
    if(!children.has(parent))children.set(parent,[]);
    children.get(parent).push(id);
  }
  for(const [id,n] of Object.entries(source)){
    if(n?.parent)connect(n.parent,id);
    if(!isOpener(n))continue;
    const key=treeOf(id);
    if(!tables.has(key))tables.set(key,describe(n,key));
    const row=tables.get(key);
    if(!sameTable(row,n))continue;
    row.roots[n.actor]=id;
    origins.set(id,{row,seat:n.actor});
  }
  const rows=[...tables.values()];
  // Check only the selected path instead of replaying every table on entry.
  const valid=(from,to)=>source[to].board||preflopEdge(source[from],source[to]);
  function previous(id){
    const parent=via.get(id)||source[id]?.parent;
    if(parent&&valid(parent,id))return parent;
  }
  function origin(id){
    const seen=new Set();
    while(id&&!origins.has(id)){
      // A rejected first-in seat is unavailable, even if a previous player
      // has a valid decision. Never pass off that player as its opener.
      const n=source[id];
      if(!n||seen.has(id)||!n.board&&/^(F-)*F?$/.test(n.line?.[0]||''))return null;
      seen.add(id);
      id=previous(id);
    }
    return origins.get(id)||null;
  }
  // Keep the shortcut from the raiser and also show the intervening
  // decision when a later sample supplies that player's fold.
  const folds=(source===nodes?preflopIndex:buildPreflopIndex(source)).afterFold;
  for(const [id,reply] of folds){
    if(source[reply].parent===id)continue;
    const first=origin(id);
    if(!first||origin(reply)!==first)continue;
    connect(id,reply);
    via.set(reply,id);
  }
  return {origin,previous,starts:[...origins.keys()],trees:Object.fromEntries(rows.map(r=>[r.key,r.name])),
    childrenOf:id=>origin(id)?(children.get(id)||[]).filter(to=>valid(id,to)):[],
    openingId:(tree,seat)=>tables.get(tree)?.roots[seat],
    options:current=>options(rows,current),
    change:(current,field,value)=>change(rows,current,field,value)};
}

export function treeControls(index,current,moves){
  const {row,seat}=current;
  const {modes,phases,shapes,depths,tables}=index.options(current);
  const option=(value,text,chosen)=>`<option value="${value}" ${chosen===value?'selected':''}>${text}</option>`;
  const menu=(name,title,items,locked=false)=>`<label>${title}<select data-tree-filter="${name}" ${locked?'disabled':''}>${items}</select></label>`;
  const fields=new Set(phases.map(r=>r.fieldLabel));
  const schedule=[...fields].map(label=>{
    const choices=phases.filter(r=>r.fieldLabel===label).map(r=>option(r.phase,r.phaseLabel,row.phase)).join('');
    return label?`<optgroup label="${label}">${choices}</optgroup>`:choices;
  }).join('');
  const phaseTitle=row.mode==='ChipEV'?'解庫':['賽程',row.fieldLabel].filter(Boolean).join(' · ');
  const depthOptions=[...depths].map(([d,n])=>option(d,d+'bb'+(n>1?' · '+n+' 桌':''),stack(row,seat))).join('');
  const table=tables.size>1?menu('key','桌別',[...tables].map(([k,v])=>option(k,v,row.key)).join('')):
    '<b>點選開池位置</b>';
  const buttons=seats.map((p,i)=>{
    const inactive=!row.roots[p],info=p==='BB'?'無法率先入池':inactive?'未收錄開池':'開池起點';
    const value=row.stacks[i]+'bb';
    return `<button data-tree-seat="${p}" aria-label="${p} ${value}，${info}" aria-pressed="${seat===p}" ${inactive?'disabled':''}>
      ${p}${row.shape==='equal'?'':'<span>'+value+'</span>'}</button>`;
  }).join('');
  const partial=Object.keys(row.roots).length<seats.length-1;
  const tip=partial?'虛線位置未收錄開池，請選其他起點。':
    moves.some(m=>m.actor==='BB')?'看 BB 防守，從下方分支選開池行動。':
    moves.some(m=>m.code!=='F')?'下方分支可查看其他位置的回應。':
    '未收錄 '+seat+' 入池後的回應。';
  return `<div class="filters">
    ${menu('mode','賽制',modes.map(m=>option(m,modeLabel(m),row.mode)).join(''))}
    ${menu('phase',phaseTitle,schedule,phases.length===1)}
    ${menu('shape','碼量分布',shapes.map(s=>option(s,s==='equal'?'對稱碼量':'非對稱碼量',row.shape)).join(''),shapes.length===1)}
    ${menu('depth',seat+' 起始碼量',depthOptions,depths.size===1)}
  </div>
  <div class="tree-seat-head">${table}<button data-tree-reset>回到起點</button></div>
  <div class="tree-seats" role="group" aria-label="起點">${buttons}</div>
  <small>${tip}</small>`;
}
