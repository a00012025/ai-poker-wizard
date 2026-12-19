import {events,historyText,stageText} from './notation.js';
import {share} from './share.js';
import nodes from './data.js';
import {selectControl,seats,note} from './pair-grid.js';
import {renderEvidence,actionLabel,approximate,strategyRows,matrixCells,pct} from './evidence.js';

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
  const setup=[stageText({stage:n.stage}),depth].filter(Boolean).join(' · ');
  const actions=events(n).filter(a=>a.code!=='F');
  const path=actions.map(({seat,verb})=>seat+' '+verb);
  const first=!actions.length?'未入池':actions[0].jam?'SB 全下':actions[0].code==='C'?'SB 補盲':'SB 加注';
  const pattern=actions.map(a=>a.seat+' '+(a.jam?'jam':a.code[0])).join(' ');
  return {id,model:n.mode,setup,opener,caller,aggressor,defender:defender||'跟注前',first,actor:n.actor,
    label:[...path,'輪到 '+n.actor].join(' → '),pattern};
}

const catalog={sq:[],b:[],cold:[]};
for(const [id,n] of Object.entries(nodes)){
  if(n.board)continue;
  if(id.startsWith('x-')&&n.line[0].split('-').length<8&&(n.line[0].match(/R/g)||[]).length===2)catalog.cold.push(describe(id,n,'cold'));
  else if(id.startsWith('sq')||/^a[is]30-(?:BTN$|.+-sq(?:-|$))/.test(id)||id.startsWith('x-')&&n.line[0].includes('C')&&!n.line[0].startsWith('F-F-F-F-F-F'))catalog.sq.push(describe(id,n,'sq'));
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
    return [actionLabel(action,n),actorPct(100*action.freq),freq,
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
    `${historyText(n)} · 底池 ${n.pot}bb`,
    allocationTable(n,hand),links.join(' · ')
  ].join('\n\n');
}

export function branchInsight(n,hand){
  const sample=n.hands[hand];
  const mix=sample?.freq||approximate(n,hand);
  if(!mix||sample&&!(sample.reach>0))return hand+' 在這條線上沒有足夠的到達權重，先換一手牌比較。';
  const order=n.actions.map((_,i)=>i).sort((a,b)=>mix[b]-mix[a]);
  const i=order[0],j=order[1];
  const action=actionLabel(n.actions[i],n);
  const next=j!=null&&mix[j]>=.05?'，也有 '+pct(mix[j])+' 走'+actionLabel(n.actions[j],n):'';
  return `${n.actor} 整個範圍有 ${pct(n.actions[i].freq)} 選${action}。換成 ${hand}，${action}佔${sample?'':'約'} ${pct(mix[i])}${next}。`;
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
    '每一節以當前行動者的範圍為分母。鎖定同一手牌是在不同位置分別觀察，每一家各自獨立決策。',
    'EV 差距取同手牌在該節點的最佳 EV 減去該行動 EV。ICM 與 PKO 使用解庫原單位，不能跨節點直接相減。約值按 5 個百分點分配，— 表示缺資料或到達權重不足。',
    branchInsight(n,hand),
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
    const n=nodes[id];
    const prev=parent?`<button data-id="${parent}">← 回到 ${nodes[parent].actor}</button>`:
      n.parent&&kind!=='b'?`<a href="#line/${n.parent}">← 看 ${nodes[n.parent].actor} 的決策</a>`:'';
    const guide=kind==='cold'?'開池的人還能再加注。跟注前先想，他若直接推，手上的牌能不能跟到底？':
      !squeeze?'比較小盲補盲後再推，和一開始就加注、再跟對手全下。兩條線都可能打光，最後留下的範圍有什麼不同？':
      n.line[0].includes('RAI-C')?'前面有人全下又有人跟。先算三人底池需要多少勝率，再看前兩家各自用什麼牌進來。':
      '固定開池和平跟的位置，換成另一個盲位。小盲跟注後，大盲還能再加注。這會讓哪些牌改成先推？';
    const peers=lines.filter(x=>x.id!==id);
    view.innerHTML=`<div class="filters controls">${controls.join('')}</div>
      ${new Set(n.stacks).size===1?'':'<small>籌碼從 UTG 到 BB 排列，單位為 bb。</small>'}
      <div class="branch-path">
        <div class="eyebrow">${names[kind]}</div>
        <h3>${row.label}</h3><p class="highlight-copy"></p><p>${guide}</p>
        <div class="branches">${prev}
          ${next.map(k=>`<button data-id="${k}">${branch(k)}</button>`).join('')}
          ${next.length?'':'<small>這條線尚未收錄下一個決策。</small>'}</div>
        ${peers.length?note('比較同條件的其他分支（'+peers.length+'）',`<div class="choose">${peers.map(x=>`<button data-id="${x.id}">${x.label}</button>`).join('')}</div>`):''}
      </div><div class="extra-share"></div><div class="node-data"></div>`;
    view.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>draw(change(s.dataset.filter,s.value)));
    view.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>draw(b.dataset.id));
    function selectHand(hand){
      state.hand=hand;
      view.querySelector('.highlight-copy').textContent=branchInsight(n,hand);
      view.querySelector('.extra-share').innerHTML=share(extraPath(kind,id,hand));
    }
    state.id=id;
    selectHand(state.hand||Object.keys(nodes[id].hands)[0]);
    renderEvidence(view.querySelector('.node-data'),[id],state.hand,false,selectHand);
  }
  draw(state.id||(kind==='cold'?all[0].id:squeeze?'sq30-CO-BTN-BB':'bc30-C-R3.5'));
}
