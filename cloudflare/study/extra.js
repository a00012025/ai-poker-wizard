import {share} from './share.js';
import nodes from './data.js';
import {selectControl,seats} from './pair-grid.js';
import {renderEvidence,actionName,approximate,strategyRows,matrixCells} from './evidence.js';

function stageLabel(stage){
  const bubble=stage.match(/^BUBBLE(\d+)PT$/);
  if(bubble)return '泡沫 '+Number(bubble[1])/10+'%';
  return stage.replace(/^PCT(\d+)$/,'剩 $1%').replace(/^T(\d+)$/,'剩 $1 桌').replace(/^FT$/,'決賽桌');
}
const filters={
  cold:{setup:'階段與碼量',opener:'開池',aggressor:'3bet',actor:'再行動'},
  sq:{model:'賽制',setup:'階段與碼量',opener:'開池',caller:'平跟',defender:'再行動'},
  b:{model:'賽制',setup:'階段與碼量',first:'小盲起手',actor:'輪到誰'}
};

function describe(id,n,kind){
  const line=n.line[0].split('-');
  const caller=seats[line.indexOf('C')]||n.actor;
  const squeezeIndex=line.findIndex((a,i)=>i>line.indexOf('C')&&a.startsWith('R'));
  const defender=kind==='sq'&&line.includes('C')?(seats[squeezeIndex]||n.actor):null;
  const aggressor=seats[line.findLastIndex(a=>a.startsWith('R'))];
  const opener=seats[n.line[0].split('-').findIndex(c=>c.startsWith('R'))];
  const depth=new Set(n.stacks).size===1?n.stacks[0]+'bb':n.stacks.join('/');
  const setup=[stageLabel(n.stage),depth].filter(Boolean).join(' · ');
  const path=[];
  for(let child=n;child.parent;){
    const parent=nodes[child.parent];
    const code=child.line[0].split('-')[parent.line[0].split('-').filter(Boolean).length];
    if(kind==='b'&&child.line[0]==='F-F-F-F-F-F')break;
    const action=parent.actions.find(a=>a.code===code);
    const name=code==='C'&&parent.actor==='SB'&&kind==='b'?'Limp':actionName(action||{code});
    path.unshift(parent.actor+' '+name);
    if(kind!=='b'&&parent.actor===opener&&parent.line[0].split('-').every(c=>!c||c==='F'))break;
    child=parent;
  }
  const first=path.length?path[0].replace(/R[\d.]+/,'Raise'):'未入池';
  return {id,model:n.mode,setup,opener,caller,aggressor,defender:defender||'跟注前',first,actor:n.actor,
    label:[...path,n.actor+'？'].join(' → '),pattern:path.join(' ').replace(/R[\d.]+/g,'R')};
}

const catalog={sq:[],b:[],cold:[]};
for(const [id,n] of Object.entries(nodes)){
  if(n.board)continue;
  if(id.startsWith('x-')&&n.line[0].split('-').length<8&&(n.line[0].match(/R/g)||[]).length===2)catalog.cold.push(describe(id,n,'cold'));
  else if(id.startsWith('sq')||id.startsWith('x-')&&n.line[0].includes('C')&&!n.line[0].startsWith('F-F-F-F-F-F'))catalog.sq.push(describe(id,n,'sq'));
  else if(n.line[0].startsWith('F-F-F-F-F-F'))catalog.b.push(describe(id,n,'b'));
}

export function drill(kind,id){
  const all=catalog[kind];
  const row=all.find(x=>x.id===id);
  const keys=Object.keys(filters[kind]);
  let lines=all;
  const choices={};
  for(const key of keys){
    choices[key]=[...new Set(lines.map(x=>x[key]))];
    if(key==='setup')choices[key].sort((a,b)=>a.localeCompare(b,'zh-TW',{numeric:true}));
    if(['opener','caller','defender'].includes(key))choices[key].sort((a,b)=>seats.indexOf(a)-seats.indexOf(b));
    lines=lines.filter(x=>x[key]===row[key]);
  }
  function change(key,value){
    let available=all;
    for(const k of keys){
      const matching=available.filter(x=>x[k]===(k===key?value:row[k]));
      if(matching.length)available=matching;
    }
    return (available.find(x=>x.pattern===row.pattern)||available[0]).id;
  }
  const parent=all.find(x=>x.id===nodes[id].parent)?.id;
  const next=all.filter(x=>nodes[x.id].parent===id).map(x=>x.id);
  return {row,choices,lines,change,parent,next};
}

const actorPct=v=>v==null?'—':v.toFixed(2)+'%';
export function table(head,rows){
  return [head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
}

export function allocationTable(n,hand){
  const rows=strategyRows(n,hand);
  const mix=rows?null:approximate(n,hand);
  const data=n.actions.map((action,i)=>{
    const row=rows?.[i];
    const freq=row?actorPct(100*row.freq):mix?'約 '+actorPct(100*mix[i]):'—';
    return [action.code+' '+actionName(action),actorPct(100*action.freq),freq,
      row?.ev?.toFixed(3)??'—',row?.loss?.toFixed(3)??'—'];
  });
  return table(['行動','全範圍',hand,'EV '+n.unit,'比最佳少 '+n.unit],data);
}

const names={b:'盲注戰',sq:'多人攻防與 Squeeze',cold:'第三家面對 3bet'};
const base='https://ai-poker-wizard.app/study/';
const extraPath=(kind,id,hand)=>['extra',kind,id,hand].join('/');

export function extraPreset(parts){
  if(!Array.isArray(parts)||parts.length!==4||!parts.every(p=>typeof p==='string'))return null;
  const [page,kind,id,hand]=parts;
  if(page!=='extra'||!Object.hasOwn(catalog,kind)||!catalog[kind].some(x=>x.id===id))return null;
  const n=nodes[id];
  if(!n.grid||!matrixCells(n).some(c=>c.name===hand))return null;
  return {kind,id,hand};
}

function branchText(kind,id,hand,title){
  const n=nodes[id];
  const row=catalog[kind].find(x=>x.id===id);
  const url=base+'spot/'+id+'/'+hand+'.md';
  const links=[`[節點明細](${url})`,`[GTO Wizard 原解](${n.url})`];
  if(row)links.unshift(`[這條攻防線](${base}${extraPath(kind,id,hand)}.md)`);
  return [
    `## ${title} · ${row?.label||n.actor+' 決策'}`,
    `${n.gametype} · ${n.line[0]||'未開池'} · 底池 ${n.pot}bb · ${n.actor} 決策`,
    allocationTable(n,hand),links.join(' · ')
  ].join('\n\n');
}

export function extraText(parts){
  const preset=extraPreset(parts);
  if(!preset)return null;
  const {kind,id,hand}=preset;
  const {row,next,lines}=drill(kind,id);
  const n=nodes[id];
  const output=[
    `# ${names[kind]} · ${row.label} · ${hand}`,
    `GTO Wizard 八人桌，${n.mode}，${row.setup}。座位與起始籌碼依序為 ${seats.map((p,i)=>p+' '+n.stacks[i]+'bb').join('、')}。`,
    'F 棄牌，C 跟注或補盲，X 過牌，R 加到指定 bb，RAI 全下。每一節以當前行動者的範圍為分母。鎖定同一手牌是在不同位置分別觀察，每一家各自獨立決策。',
    'EV 差距取同手牌在該節點的最佳 EV 減去該行動 EV。ICM 與 PKO 使用解庫原單位，不能跨節點直接相減。約值按 5 個百分點分配，— 表示缺資料或到達權重不足。',
    branchText(kind,id,hand,'選取節點')
  ];
  if(n.parent)output.push(branchText(kind,n.parent,hand,'上一步'));
  next.forEach(k=>output.push(branchText(kind,k,hand,'後續取樣')));
  if(!next.length)output.push('這條教學線沒有收錄下一個決策，不代表實戰沒有其他行動。');
  const peers=lines.filter(x=>x.id!==id);
  if(peers.length)output.push('## 同條件其他分支',peers.map(x=>`- [${x.label}](${base}${extraPath(kind,x.id,hand)}.md)`).join('\n'));
  output.push(`[開啟互動攻防](${base}${extraPath(kind,id,hand)})`);
  return output.join('\n\n');
}

export function extra(view,kind,state={}){
  const squeeze=kind==='sq';
  const all=catalog[kind];
  function draw(id){
    const {row,choices,lines,parent,next,change}=drill(kind,id);
    const controls=Object.entries(filters[kind]).map(([k,title])=>
      selectControl(row,k,title,Object.fromEntries(choices[k].map(x=>[x,x]))));
    const branch=k=>all.find(x=>x.id===k).label.split(' → ').slice(-2).join(' → ');
    view.innerHTML=`<h2>${squeeze?'有人 flat 了，這時候再加注有什麼差？':'小盲先補半個，想把哪些牌留給對方加注？'}</h2>
      <p>${squeeze?'固定開池跟平跟的位置，換第三家。假如在 BB 可以跟，但在 SB 卻想推，先看 SB 身後的 BB 有多少牌能再加注。':'SB 補盲後面對加注再推是 limp jam。先加注再跟對方的回加是 raise call。兩條線都可能打光，走到最後的範圍卻不同。'}</p>
      <div class="filters controls">${controls.join('')}</div>
      <div class="choose">${lines.map(x=>`<button data-id="${x.id}" aria-pressed="${id===x.id}">${x.label}</button>`).join('')}</div>
      <small>非等碼按 UTG 到 BB 依序列出各家 bb。R 代表加到幾個 bb。略去中間蓋牌的位置，只列有取樣的分支。</small>
      <div class="branches">${parent?`<button data-id="${parent}">← 回到 ${nodes[parent].actor}</button>`:
        squeeze?`<a href="#line/${nodes[id].parent}">← 看 ${nodes[nodes[id].parent].actor} 的起手範圍</a>`:''}
        ${next.map(k=>`<button data-id="${k}">${branch(k)}</button>`).join('')}
        ${next.length?'':'<small>這條教學線到這裡。</small>'}</div>
      <div class="extra-share"></div><div class="node-data"></div>`;
    if(kind==='cold'){
      view.querySelector('h2').textContent='還沒入池就遇到 3bet，跟注後誰還能再加？';
      view.querySelector('p').textContent='開池的人還在後面。現在跟，他有機會再推。直接冷 4bet，則要考慮兩家各有多少牌願意打光。先選兩個加注位置，再比較第三家面對小尺寸與全下的決策。';
      view.querySelector('.branches').insertAdjacentHTML('afterbegin',`<a href="#line/${nodes[id].parent}">← 回到 ${row.aggressor} 的 3bet 決策</a>`);
    }
    if(squeeze&&nodes[id].line[0].includes('RAI-C')){
      view.querySelector('h2').textContent='前面有人全下又有人接，第三家需要多少勝率？';
      view.querySelector('p').textContent='兩家都已經打光，這手沒有加注空間。先算三人分池的打平門檻，再回去看前面各自用什麼牌進來。';
    }
    view.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>draw(change(s.dataset.filter,s.value)));
    view.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>draw(b.dataset.id));
    function selectHand(hand){
      state.hand=hand;
      view.querySelector('.extra-share').innerHTML=share(extraPath(kind,id,hand));
    }
    state.id=id;
    selectHand(state.hand||Object.keys(nodes[id].hands)[0]);
    renderEvidence(view.querySelector('.node-data'),[id],state.hand,false,selectHand);
  }
  draw(state.id||(kind==='cold'?all[0].id:squeeze?'sq30-CO-BTN-BB':'bc30-C-R3.5'));
}
