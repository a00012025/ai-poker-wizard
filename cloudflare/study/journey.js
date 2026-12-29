import {firstLine} from './tool-starts.js';
import {boundary,thinRange} from './insights.js';
import {rankDraws,sharedStraight} from './postcombo.js';
import {modeLabel,events,boardText,historyText,inlineCards} from './notation.js';
import {potText} from './pot-history.js';
import {table} from './table.js';
import {actionColor} from './action-colors.js';
import {indexStarts,treeControls} from './journey-select.js';
import {reportHash,reportFor} from './links.js';
import {handFrequency,weightNote} from './hand-classes.js';
import nodes from './data.js';
import {actionLabel,renderEvidence,strategyRows,pct as rate} from './evidence.js';
import {preview} from './board-preview.js';
import {share} from './share.js';
import {withDecisions} from './on-demand.js';

let cachedIndex;
export function journeyIndex(){
  return cachedIndex??=indexStarts(nodes);
}
const sequence=n=>n.line.filter(Boolean).flatMap(line=>line.split('-'));
export const choices=node=>node.actions.map(a=>actionLabel(a,node));

export function steps(id){
  return journeyIndex().childrenOf(id).map(key=>{
    const s=nodes[key];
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
  const {previous}=journeyIndex();
  let child=nodes[id];
  for(let prior=previous(id);prior;prior=previous(prior)){
    const parent=nodes[prior];
    const [code,...rest]=sequence(child).slice(sequence(parent).length);
    const index=parent.actions.findIndex(a=>a.code===code);
    const board=child.board.slice(parent.board.length);
    const label=parent.actor+' '+actionLabel(parent.actions[index],parent)+(rest.length?' · 中間全部棄牌':'')+(board?' · 發出 '+boardText(board):'');
    links.unshift('- ['+label+']('+base+pathFor(prior,example(parent),index)+'.md)');
    child=parent;
  }
  return links.join('\n');
}

const round=x=>Math.abs(x)<.0005?'不到 0.001':String(+Math.abs(x).toFixed(3));

function comparison(n,hand,rows,pick){
  const common=rows.reduce((a,b)=>a.freq>=b.freq?a:b);
  const selected=rows[pick]||common;
  const others=rows.filter(r=>r!==selected);
  const best=others.reduce((a,b)=>a.ev>b.ev||a.ev===b.ev&&a.freq>b.freq?a:b);
  const passive=others.find(r=>['X','C'].includes(r.action.code));
  const alternative=selected!==common?common:selected.action.code.startsWith('R')&&passive?passive:best;
  const action=actionLabel(selected.action,n),other=actionLabel(alternative.action,n);
  const delta=selected.ev-alternative.ev;
  const unit=n.unit==='bb'?'bb':' 個獎金 EV 單位';
  const margin=delta===0?'兩者的平均 EV 相同':
    `比較兩者的平均 EV，${delta>0?action:other}高出${Math.abs(delta)<.0005?'':' '}${round(delta)}${unit}`;
  const mixed=selected.freq>0&&alternative.freq>0;
  let summary=`拿 ${hand} 時，${action} ${rate(selected.freq)}，${other} ${rate(alternative.freq)}。${margin}。`;
  if(mixed&&delta===0)summary+='兩種打法都會用到這手牌。';
  if(common.loss>0){
    summary+=n.board?'最常用的打法和最高平均 EV 不同，合併花色與解算收斂誤差都可能影響結果。':
      '最常用的打法和最高 EV 不同，差距可能來自解算收斂誤差。';
  }
  return summary;
}

function context(n,key){
  if(n.board){
    if(!n.actions.some(a=>a.code==='X'))return {};
    const flop=n.board.length===6;
    const street=flop?'轉牌':'河牌';
    return {tip:n.line[flop?1:2]==='X'?
      `對手已經過牌，check back 就能免費看${street}。拿 ${key} 想多拿一些價值，得先找出哪些較差的牌願意跟。`:
      `輪到你先行。想讓 ${key} 免費看${street}，過牌後還得等對手表態。先想好面對哪個尺寸能繼續。`};
  }
  const history=events(n).filter(e=>e.code!=='F');
  if(!history.length&&n.actor!=='SB'){
    const count=n.positions.length-n.positions.indexOf(n.actor)-1;
    const who=count===2?'兩盲':'後面 '+count+' 家';
    const price=n.actions.filter(a=>a.code.startsWith('R')).length>1?'加大開池尺寸，能立刻贏到的籌碼也一樣。':
      '拿這手牌開池，要一起考慮碰到再加注還能不能跟。';
    return {tip:`只要${who}都棄牌，就能直接拿下 ${n.pot}bb。${price}`};
  }
  const [first]=history;
  if(n.actor==='BB'&&history.length===1&&first.code.startsWith('R')&&n.actions.some(a=>a.code==='C')){
    const price=first.code==='RAI'?n.stacks[n.positions.indexOf(first.seat)]:Number(first.code.slice(1));
    const cost=Math.min(price,n.depth)-1;
    if(!(cost>0)||price>n.depth)return {};
    const size=+(n.pot+cost).toFixed(2);
    const rest=first.jam||cost+1===n.depth?'跟完直接攤牌。':first.seat==='SB'?'跟完就能看到翻牌，下一街還有位置。':'跟完就能看到翻牌，但下一街還得先行動。';
    return {tip:`大盲已經放了 1bb，再補 ${+cost.toFixed(2)}bb 就能爭 ${size}bb 的底池。${rest}`};
  }
  return {};
}

function lesson(n,key){
  const reach=n.hands[key].reach;
  if(reach<.1)return {tip:`走到這一步，${key} 只剩約 ${+reach.toFixed(5)} 組。這裡的打法只適用於留下來的這一小部分。`};
  if(n.board){
    const kind=rankDraws(n.board,key);
    if(kind.shared.length)return {tip:sharedStraight(kind)};
    if(kind.next.length)return {tip:`只看點數，${key} 目前是${kind.made}，下一張出 ${kind.next.join(' 或 ')} 可以成順。若同時完成對手的同花或更大順子，這張牌就未必能讓你贏。`};
  }
  const pair=boundary(n,key);
  if(pair){
    const peer=pair.keys[1];
    const name=actionLabel(pair.action,n);
    const [a,b]=pair.freq;
    return {peer,tip:`換成 ${peer}，${name}的比例從 ${rate(a)} 變成 ${rate(b)}。`};
  }
  const h=n.hands[key];
  const twin=key[2]&&key.slice(0,2)+(key[2]==='s'?'o':'s');
  if(n.hands[twin]){
    const first=n.board?h.freq:handFrequency(key,h);
    const other=n.board?n.hands[twin].freq:handFrequency(twin,n.hands[twin]);
    const shifts=other.map((p,i)=>Math.abs(p-first[i]));
    const i=shifts.indexOf(Math.max(...shifts));
    if(shifts[i]>=.1)return {peer:twin,tip:(n.board?context(n,key).tip||'':'')+`只換花色搭配，${key} ${actionLabel(n.actions[i],n)}的比例是 ${rate(first[i])}，${twin} 則是 ${rate(other[i])}。`};
  }
  return context(n,key);
}

export function treeText(parts){
  const state=preset(parts);
  if(!state)return null;
  const {id,hand,pick}=state;
  const index=journeyIndex();
  const origin=index.origin(id);
  if(!origin)return null;
  const n=nodes[id];
  const rows=strategyRows(n,hand);
  const selected=rows[pick];
  const pct=x=>+(100*x).toFixed(3)+'%';
  const ev=x=>+x.toFixed(5)+' '+n.unit;
  const moves=steps(id);
  const text=['# 行動樹 · '+modeLabel(n.mode)+' · '+n.actor+' '+n.depth+'bb · '+hand,
    index.trees[origin.row.key],
    '起點 '+origin.seat+' · 底池 '+n.pot+'bb · '+(boardText(n.board)||'翻前'),
    potText(n),
    '每一站都從當下行動者的範圍另選示例牌。路徑記錄的是行動，無法從示例牌還原對手底牌。',
    '## 如何走到這裡',historyText(n),trail(id),
    '## '+n.actor+' 拿 '+hand+' 的行動頻率與 EV',comparison(n,hand,rows,pick)];
  const note=thinRange(n)+weightNote(n)+weightNote(n,hand);
  if(note)text.push(note);
  const {peer,tip}=lesson(n,hand);
  if(tip)text.push(tip+(peer?' [比較 '+peer+']('+base+pathFor(id,peer)+'.md)':''));
  if(selected)text.push('已選 '+actionLabel(selected.action,n)+'，EV '+ev(selected.ev)+'，與最高 EV 相差 '+ev(selected.loss)+'。');
  text.push(rows.map(({action,range,freq},i)=>
    '- ['+actionLabel(action,n)+']('+base+pathFor(id,hand,i)+'.md)　全範圍 '+pct(range)+'，'+hand+' '+pct(freq)).join('\n'),
    'EV 僅限同一節點內比較。翻後合併不同花色，按到達權重取平均。',
    '[完整策略與 EV]('+base+'spot/'+id+'/'+hand+'.md)',
    '## 接下來的取樣分支','各分支可獨立探索，包含與所選行動不同的路線。');
  if(moves.length)text.push(moves.map(m=>{
    const label=actionLabel(m,n)+(m.rest.length?' · 中間全部棄牌':'')+(m.board?' · 發出 '+boardText(m.board):'')+' → '+m.actor;
    return '- ['+label+']('+base+pathFor(m.id,example(nodes[m.id]))+'.md)';
  }).join('\n'));
  else text.push('這條教學線沒有再收錄下一步。');
  const report=reportFor(id);
  if(report?.oop.groups)text.push('[跟注後的單挑翻牌報表]('+base+['report',report.depth,report.pot,report.opener,report.defender,'oop','all'].join('/')+'.md)');
  text.push('[開啟互動行動樹]('+base+pathFor(id,hand,pick)+')');
  return text.join('\n\n');
}

function branch({id,rest,board,actor}){
  const skipped=rest.length?events(nodes[id]).slice(-rest.length).map(e=>e.seat):[];
  const label=skipped.length>2?skipped[0]+' 到 '+skipped.at(-1):skipped.join('、');
  return `<button data-go="${id}">
    ${label?`<span>${label} 棄牌</span>`:''}
    ${board?`<span class="mini">${preview(board)}</span>`:''}
    <b>看 ${actor} →</b></button>`;
}

function branchList(id,pick){
  const n=nodes[id],moves=steps(id),report=reportFor(id);
  const prior=journeyIndex().previous(id);
  const choices=n.actions.flatMap((a,i)=>{
    const options=moves.filter(m=>m.code===a.code);
    if(!options.length)return [];
    return [`<div class="tree-group" style="--move:${actionColor(a,n)}" ${pick===i?'data-highlight':''}>
      <strong>${n.actor} ${actionLabel(a,n)}</strong><div>${options.map(branch).join('')}</div></div>`];
  });
  const selected=n.actions[pick];
  const missing=selected&&!moves.some(m=>m.code===selected.code);
  const lead=!moves.length?'這條線的解庫資料到這裡。'+(prior?'可以回上一步，換一條線比較。':'可以換個開池位置。'):
    missing?`沒有收錄${actionLabel(selected,n)}後的決策。也可以觀察下列分支，換到下一位玩家的角度。`:
    '選一條已收錄的路線，手牌會切換成下一位玩家的示例牌。';
  return `<div class="tree-next-head"><h2>${moves.length?'後續行動與決策位置':'這條線的最後一個決策'}</h2>
      ${prior?`<button data-go="${prior}">← 回到 ${nodes[prior].actor}</button>`:''}</div>
    <p>${lead}</p>
    ${choices.join('')}
    ${report?`<a href="${reportHash(report)}">如果 ${n.actor} 跟注，對照 ${report.opener} 和 ${report.defender} 的 ${report.pot} 翻牌報表 →</a>`:''}`;
}

function strategy(n,key,pick){
  const rows=strategyRows(n,key);
  const {peer,tip}=lesson(n,key);
  const note=thinRange(n)+weightNote(n)+weightNote(n,key);
  const selected=rows[pick];
  const mix=x=>`<span><i aria-hidden="true" style="--amount:${x*100}%"></i>${rate(x)}</span>`;
  return `<div class="tree-heading">
      <h2>${n.actor} 的策略</h2>
      <label>比較手牌 <select data-tree-hand>${Object.keys(n.hands).map(k=>`<option ${k===key?'selected':''}>${k}</option>`).join('')}</select></label>
    </div>
    ${note?`<div class="tree-caution">${note}</div>`:''}
    <div class="tree-actions" role="group" aria-label="比較行動">
      <div class="tree-row"><span>行動</span><span>全範圍</span><span>${key}</span></div>
      ${rows.map(({action,range,freq},i)=>`<button class="tree-row" data-action="${i}"
        aria-pressed="${pick===i}" style="--move:${actionColor(action,n)}">
        <span>${actionLabel(action,n)}</span>${mix(range)}${mix(freq)}</button>`).join('')}
    </div>
    <div class="tree-takeaway" aria-live="polite">
      <p>${comparison(n,key,rows,pick)}</p>
      ${selected?`<p>${actionLabel(selected.action,n)}的 EV 是 ${+selected.ev.toFixed(3)} ${n.unit}。${selected.loss?`與最高平均 EV 相差 ${round(selected.loss)} ${n.unit}。`:''}</p>`:''}
      ${tip?`<p>${tip}${peer?`<button data-swap="${peer}">改看 ${peer} →</button>`:''}</p>`:''}
    </div>
    <small>點選任一行動比較 EV。${n.board?'同手牌不同花色按到達權重取平均。':''}</small>`;
}

export function journey(el,start,parts){
  const index=journeyIndex();
  el.innerHTML=`<div class="atlas tree-start">
    <h1>翻前到轉牌的行動樹</h1>
    <p>先看一手牌怎麼打，再沿著下注或跟注的分支，看下一位玩家用哪些牌繼續。</p>
    <div class="tree-controls"></div>
  </div><section id="decision"></section>`;
  const controls=el.querySelector('.tree-controls');
  const out=el.querySelector('#decision');
  const remembered=new Map();
  let current;

  function show(id,move=false,initial){
    const origin=index.origin(id);
    if(!origin){out.innerHTML='<p class="quiet">尚未收錄這個位置的決策。</p>';return;}
    if(current!==origin)controls.innerHTML=treeControls(index,origin,steps(origin.row.roots[origin.seat]));
    current=origin;
    // Keep the previous panel's height while loading. Its buttons belong to
    // the previous seat, but the table and seat selectors remain available.
    for(const child of out.children)child.inert=true;
    withDecisions(out,[id],()=>{
      const previous=preset(initial)||remembered.get(id);
      draw(id,origin,previous);
      if(move){
        out.querySelector('[data-tree-hand]').focus({preventScroll:true});
        out.scrollIntoView({block:'start'});
      }
    });
  }

  function draw(id,origin,previous){
    const n=nodes[id];
    let key=previous&&Object.hasOwn(n.hands,previous.hand)?previous.hand:example(n),pick=previous?.pick;
    out.innerHTML=`<div class="tree-stage"><span>${origin.row.title}</span>
      <span>${n.board.length===8?"轉牌":n.board?"翻牌":"翻前"} · 底池 ${n.pot}bb</span></div>
      <div class="tree-work">
        <details class="tree-demo">
          <summary><span>${inlineCards(historyText(n))}</span>查看牌局推演</summary>
          <div class="table-slot"></div>
        </details>
        <div class="tree-strategy"></div>
      </div>
      <section class="tree-next"></section>
      <details class="tree-more"><summary>對照手牌範圍與完整 EV</summary><div></div></details>
      <div class="tree-share"></div>`;
    const demo=out.querySelector('.tree-demo'),slot=demo.querySelector('.table-slot');
    demo.ontoggle=()=>{if(demo.open&&!slot.firstChild)table(slot,[n]);};
    // Lay out the desktop table before the next decision measures its scroll target.
    if(matchMedia('(min-width:951px)').matches){
      demo.open=true;
      table(slot,[n]);
    }
    const panel=out.querySelector('.tree-strategy');
    const next=out.querySelector('.tree-next');
    const extra=out.querySelector('.tree-more');

    function render(){
      remembered.set(id,{hand:key,pick});
      panel.innerHTML=strategy(n,key,pick);
      next.innerHTML=branchList(id,pick);
      out.querySelector('.tree-share').innerHTML=share(pathFor(id,key,pick));
    }
    function details(){
      if(extra.open)renderEvidence(extra.querySelector('div'),[id],key,true,k=>{
        if(!Object.hasOwn(n.hands,k))return;
        key=k;
        pick=undefined;
        render();
      });
    }
    extra.ontoggle=details;
    function swap(hand){
      key=hand;
      pick=undefined;
      render();
      details();
      panel.querySelector('select').focus({preventScroll:true});
    }
    panel.onchange=e=>swap(e.target.value);
    panel.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.dataset.swap){swap(b.dataset.swap);return;}
      const i=+b.dataset.action;
      pick=pick===i?undefined:i;
      render();
      panel.querySelector(`[data-action="${i}"]`).focus({preventScroll:true});
    };
    next.onclick=e=>{
      const b=e.target.closest('[data-go]');
      if(!b)return;
      show(b.dataset.go,true);
    };
    render();
  }
  function reset(next){
    const id=next.row.roots[next.seat];
    const hand=next.seat===current.seat&&remembered.get(current.row.roots[current.seat])?.hand;
    remembered.clear();
    if(hand)remembered.set(id,{hand});
    show(id);
  }
  controls.onchange=e=>{
    const field=e.target.dataset.treeFilter;
    reset(index.change(current,field,e.target.value));
    controls.querySelector(`[data-tree-filter="${field}"]`)?.focus({preventScroll:true});
  };
  controls.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-tree-reset'))return reset(current);
    reset(index.change(current,'seat',b.dataset.treeSeat));
    controls.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  const target=parts?.[0]==='tree'&&Object.hasOwn(nodes,parts[1])?parts[1]:start;
  show(target||firstLine,false,parts);
}
