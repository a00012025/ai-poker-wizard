import {depths} from './ladder.js';
import tables from './icm.json' with {type:'json'};
import {reportHash,reportFor} from './links.js';
import nodes from './data.js';
import {actionName,renderEvidence,strategyRows} from './evidence.js';
import {preview} from './families.js';
import {share} from './share.js';

const entries=Object.entries(nodes);
export const trees={...Object.fromEntries(depths.map(d=>['c'+d,'ChipEV '+d+'bb'])),
  i25:'ICM 剩 25%',i25a:'ICM 剩 25% · 非等碼',p25:'PKO 剩 25% · 非等碼',i15:'ICM 泡沫',ift:'ICM 決賽桌'};
const sequence=n=>n.line.filter(Boolean).flatMap(line=>line.split('-'));
export const starts=entries.filter(([,n])=>!n.board&&sequence(n).every(a=>a==='F')).map(([id])=>id);
for(const id of starts){
  const key=id.split('-')[0];
  if(trees[key])continue;
  const table=tables.find(t=>t.id==='t'+key.slice(1));
  if(table)trees[key]=(key.startsWith('s')?'ChipEV Single':table.stage==='FT'?'決賽桌':'ICM 剩 '+table.remaining+' 人')+' · '+table.stacks.join('/');
}
export const choices=node=>node.actions.map(actionName);

export function steps(id){
  return entries.filter(([,s])=>s.parent===id).map(([key,s])=>{
    const [code,...rest]=sequence(s).slice(sequence(nodes[id]).length);
    const jam=nodes[id].actions.find(a=>a.code===code)?.jam;
    return {id:key,code,jam,rest,board:s.board.slice(nodes[id].board.length),actor:s.actor};
  });
}

const base='https://ai-poker-wizard.app/study/';
const pathFor=(id,hand,pick)=>'tree/'+id+'/'+hand+(pick==null?'':'/'+pick);
const example=n=>['A5s','QJo','88','AKo'].find(k=>n.hands[k])||Object.keys(n.hands)[0];

function preset(parts){
  if(!Array.isArray(parts)||![3,4].includes(parts.length))return null;
  const [kind,id,hand,index]=parts;
  if(kind!=='tree'||typeof id!=='string'||typeof hand!=='string'||!Object.hasOwn(nodes,id))return null;
  const n=nodes[id];
  if(!Object.hasOwn(n.hands,hand))return null;
  if(parts.length===3)return {id,hand};
  const pick=n.actions.findIndex((_,i)=>String(i)===index);
  return pick<0?null:{id,hand,pick};
}

function trail(id){
  const links=[];
  for(let child=nodes[id];child.parent;){
    const parent=nodes[child.parent];
    const [code,...rest]=sequence(child).slice(sequence(parent).length);
    const index=parent.actions.findIndex(a=>a.code===code);
    const board=child.board.slice(parent.board.length);
    const label=parent.actor+' '+actionName(parent.actions[index])+(rest.length?' · 中間全蓋':'')+(board?' · 發出 '+board:'');
    links.unshift('- ['+label+']('+base+pathFor(child.parent,example(parent),index)+'.md)');
    child=parent;
  }
  return links.join('\n');
}

export function treeText(parts){
  const state=preset(parts);
  if(!state)return null;
  const {id,hand,pick}=state;
  const n=nodes[id];
  const rows=strategyRows(n,hand);
  const selected=rows[pick];
  const pct=x=>+(100*x).toFixed(3)+'%';
  const ev=x=>+x.toFixed(5)+' '+n.unit;
  const moves=steps(id);
  const text=['# 行動樹 · '+n.mode+' · '+n.actor+' '+n.depth+'bb · '+hand,
    n.gametype+' · 底池 '+n.pot+'bb · '+(n.board||'翻前'),
    n.positions.map((p,i)=>p+' '+n.stacks[i]+'bb').join(' / '),
    '每一站都從當下行動者的範圍另選示例牌。路徑記錄的是行動，無法從示例牌還原對手底牌。',
    '## 如何走到這裡',trail(id)||'翻前第一家，尚無行動。',
    '## '+n.actor+' 拿 '+hand+' 怎麼打？'];
  if(selected)text.push('已選 '+actionName(selected.action)+'，EV '+ev(selected.ev)+'，與最高 EV 相差 '+ev(selected.loss)+'。');
  text.push(rows.map(({action,range,freq},i)=>
    '- ['+actionName(action)+']('+base+pathFor(id,hand,i)+'.md)　全範圍 '+pct(range)+'，'+hand+' '+pct(freq)).join('\n'),
    'EV 僅限同一節點內比較。翻後合併不同花色，按到達權重取平均。',
    '[完整策略與 EV]('+base+'spot/'+id+'/'+hand+'.md)',
    '## 接下來的取樣分支','各分支可獨立探索，包含與所選行動不同的路線。');
  if(moves.length)text.push(moves.map(m=>{
    const label=actionName(m)+(m.rest.length?' · 中間全蓋':'')+(m.board?' · 發出 '+m.board:'')+' → '+m.actor;
    return '- ['+label+']('+base+pathFor(m.id,example(nodes[m.id]))+'.md)';
  }).join('\n'));
  else text.push('這條教學線沒有再收錄下一步。');
  const report=reportFor(id);
  if(report?.oop.groups)text.push('[跟注後的單挑翻牌報表]('+base+['report',report.depth,report.pot,report.opener,report.defender,'oop','all'].join('/')+'.md)');
  text.push('[開啟互動行動樹]('+base+pathFor(id,hand,pick)+')');
  return text.join('\n\n');
}

function table(n){
  return `<div class="felt"><div class="pot">POT · ${n.pot} bb</div>
    <div class="mini">${preview(n.board)||'PREFLOP'}</div>
    ${n.positions.map((p,i)=>{
      const angle=(i-1.5)*Math.PI/4;
      const folded=n.line[0].split('-')[i]==='F';
      return `<div class="seat ${p===n.actor?'active':folded?'folded':''}" style="left:${50+48*Math.cos(angle)}%;top:${50+51*Math.sin(angle)}%">
        ${p}<b>${n.stacks[i]}bb</b>${n.bounties[i]?`<span>◎${n.bounties[i]}</span>`:''}</div>`;
    }).join('')}</div>`;
}
function branch({id,code,jam,rest,board,actor}){
  return `<button data-go="${id}">${actionName({code,jam})}${rest.length?' · 中間全蓋':''}
    ${board?`<span class="mini">${preview(board)}</span>`:''} → ${actor}</button>`;
}

function review(el,id,key,pick){
  const node=nodes[id];
  const rows=strategyRows(node,key);
  const selected=rows[pick];
  const best=rows.reduce((a,b)=>a.ev>=b.ev?a:b);
  const moves=steps(id);
  const report=reportFor(id);
  const prior=node.parent;
  const delta=selected.freq-selected.range;
  const result=selected.loss===0?'這個行動並列或達到最高 EV':`這個行動跟最高 EV 差 ${selected.loss.toFixed(3)} ${node.unit}`;
  el.innerHTML=`<div class="reaction">
    <div class="eyebrow">${key} · ${actionName(selected.action)}　/　${result}</div>
    <p>如果這裡只看整個 ${node.actor} 的範圍，${actionName(selected.action)} 佔 ${(selected.range*100).toFixed(1)}%。抽出 ${key} 則是 ${(selected.freq*100).toFixed(1)}%，相差 ${(Math.abs(delta)*100).toFixed(1)} 個百分點。</p>
    <p>${actionName(best.action)} 的平均 EV 是 ${best.ev.toFixed(3)} ${node.unit}。如果兩個行動的 EV 幾乎一樣，先看自己想留下哪些牌、打掉哪些牌。翻後同一牌型包含不同花色，這裡不能直接判定某個花色打錯。</p>
  </div>
  ${report?`<p><a class="secondary" href="${reportHash(report)}">假設 ${node.actor} 跟注，進入 ${report.opener} × ${report.defender} 的 ${report.pot} 單挑翻牌報表 →</a></p>`:''}
  <h3>${moves.length?'沿著哪條線往下看？':'這條教學線到這裡'}</h3>
  <small>只列課程取樣的分支。可回到上一個決策改走另一條線。實際可選行動與頻率見下方。</small>
  <div class="branches">${prior?`<button data-go="${prior}">← 回到 ${nodes[prior].actor}</button>`:''}${moves.map(branch).join('')}</div>
  <div class="node-data"></div>`;
  renderEvidence(el.querySelector('.node-data'),[id],key,true);
}

export function journey(el,start,parts){
  const state=preset(parts);
  if(state)start=state.id;
  el.innerHTML=`<div class="atlas"><div class="eyebrow">DECISION TREE　 /　 ${entries.length} 個決策點</div>
    <h1>換到對手的位置，還想這樣打嗎？</h1>
    <p>從翻前未開池開始。先挑一手牌，想想怎麼打，再走進對方的範圍。第一次可以試 30bb BTN 開池、BB 跟注，沿著 765 走到三張不同的 Turn。</p>
    <div class="filters"><select aria-label="解庫">${Object.entries(trees).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
    <select aria-label="起點">${nodes['c30-BTN'].positions.slice(0,-1).map(p=>`<option ${p==='BTN'?'selected':''}>${p}</option>`).join('')}</select>
    <button class="secondary">重新開始</button></div></div>
    <section id="decision"></section>`;
  const [tree,seat]=el.querySelectorAll('select');
  const out=el.querySelector('#decision');
  function show(id,initial){
    const n=nodes[id];
    if(!n){out.innerHTML='<p class="quiet">此深度未收錄這個位置，請選其他位置。</p>';return;}
    const hands=Object.keys(n.hands);
    const chosen=initial?.hand||example(n);
    out.innerHTML=`<div class="battle">${table(n)}
      <div class="decision"><div class="eyebrow">${trees[tree.value]}　/　${n.street.toUpperCase()}</div>
        <h2>${n.actor} 會怎麼打？</h2>
        <p>${n.line.filter(Boolean).join('　/　')||'翻前第一家'} → ${n.actor}</p>
        <small>座位顯示起始籌碼。F 蓋牌、C 跟注、X 過牌、R 加到、RAI 全下。${n.mode==='PKO'?'◎ 為賞金 bb。':''}每個決策獨立從行動者的範圍抽牌。</small>
        <label>挑一手 <select aria-label="挑一手">${hands.map(k=>`<option ${k===chosen?'selected':''}>${k}</option>`).join('')}</select></label>
        <div class="choose">${choices(n).map(c=>`<button class="secondary">${c}</button>`).join('')}</div></div></div>
      <div class="tree-share"></div><div class="review"></div>`;
    const panel=out.querySelector('.review');
    const hand=out.querySelector('select');
    const buttons=out.querySelectorAll('.choose button');
    const updateLink=i=>{out.querySelector('.tree-share').innerHTML=share(pathFor(id,hand.value,i));};
    hand.onchange=()=>{panel.replaceChildren();buttons.forEach(b=>b.removeAttribute('aria-pressed'));updateLink();};
    function choose(i){
      buttons.forEach((c,j)=>c.setAttribute('aria-pressed',String(j===i)));
      updateLink(i);
      review(panel,id,hand.value,i);
      panel.querySelectorAll('[data-go]').forEach(next=>next.onclick=()=>{
        show(next.dataset.go);
        out.scrollIntoView();
      });
    }
    buttons.forEach((b,i)=>b.onclick=()=>{
      choose(i);
      panel.scrollIntoView({block:'start'});
    });
    if(initial?.pick!=null)choose(initial.pick);
    else updateLink();
  }
  tree.value='c30';
  const reset=()=>show(tree.value+'-'+seat.value);
  el.querySelector('.filters button').onclick=tree.onchange=seat.onchange=reset;
  if(start) {

    let first=start;
    while(!starts.includes(first))first=nodes[first].parent;
    tree.value=first.split('-')[0];
    seat.value=nodes[first].actor;
    show(start,state);
  } else reset();
}
