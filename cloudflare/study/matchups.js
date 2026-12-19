import {share} from './share.js';
import matches from './matchups.json' with {type:'json'};
import {pathFor} from './links.js';
import samples from './flops-data.json' with {type:'json'};
import {families} from './flops.js';
import {preview} from './families.js';
import {seats,matrix,selectControl,prompt} from './pair-grid.js';

export const lookup=(rows,depth,pot,opener,defender)=>rows.find(m=>
  m.depth===depth&&m.pot===pot&&m.opener===opener&&m.defender===defender);
export const initiative=m=>m.pot==='3bet'?m.defender:m.opener;
export const spr=m=>(m.depth-Number(m.line.split('-').filter(c=>c.startsWith('R')).at(-1).slice(1)))/m.potBb;
const display={all:'全部翻牌',...families};
const metrics={bet:'下注 %',small:'小注 %',eq:'Equity %'};
const reasons={no_solution:'未取得完整解',incomplete:'部分牌面缺解',mismatch:'位置或底池不符'};
const types=['SRP','3bet','4bet'];
const potNames={SRP:'單加注底池', '3bet':'3bet pot','4bet':'4bet pot'};
const pct=x=>x.toFixed(1)+'%';
const get=(s,a=s.opener,b=s.defender)=>lookup(matches,s.depth,s.pot,a,b);
const empty='尚未收錄這條單挑翻後行動線';

function explain(s,m){
  const role=s.role;
  const player=m[role];
  const g=player.groups[s.family];
  const all=player.groups.all;
  const {n,count}=samples['30-BTN-ip'].groups[s.family];
  const actor=player.actor;
  const lead=initiative(m);
  const play=lead===actor?'c-bet':role==='oop'?'donk':'過牌後偷池';
  const opponent=m[role==='oop'?'ip':'oop'].actor;
  const url=player.url.replace('BOARD',g.board);
  const more=s.family!=='all'?`<a href="#family-${s.family}">回到 BTN vs BB 基準課 · ${display[s.family]} →</a>`:'';
  return `<div class="eyebrow">${actor}　/　${play}　/　${display[s.family]}</div>
    <h3>${m.opener} open　×　${m.defender} 回應</h3>
    <small>${m.depth}bb · ${m.pot} · ${m.gametype} · n = ${n} 類（${count} 種）</small>
    <div class="line-code">${m.line} → ${role==='ip'?opponent+' X → ':''}${actor}</div>
    <div class="facts"><div>底池<b>${m.potBb}bb</b></div><div>SPR<b>${spr(m).toFixed(2)}</b></div><div>Equity<b>${pct(g.eq)}</b></div></div>
    <div class="mix"><b style="width:${g.small}%"></b><i style="width:${g.bet-g.small}%"></i></div>
    <small>小注 ${pct(g.small)}　大於四成 ${pct(g.bet-g.small)}　過牌 ${pct(100-g.bet)}</small>
    <p>${lead} 拿著翻前最後一次加注的範圍。這裡是 ${actor} ${role==='oop'?'第一個說話':'看到 '+opponent+' 過牌後才有行動'}，下注 ${pct(g.bet)}。${s.family==='all'?'試著選一組牌面，看哪些牌帶動這個平均。':`比他的全牌面平均${g.bet>=all.bet?'高':'低'} ${Math.abs(g.bet-all.bet).toFixed(1)} 個百分點。`}</p>
    <div class="mini">${preview(g.board)}</div>
    <a target="_blank" rel="noreferrer" href="${url}">看接近均值的這張面 · 下注 ${pct(g.exampleBet)} ↗</a>${more}`;
}

function contrast(s,m){
  const group=m[s.role].groups[s.family];
  const rows=types.map(p=>lookup(matches,s.depth,p,s.opener,s.defender)).filter(x=>x?.[s.role].groups);
  return `<section class="compare-pots"><h3>固定兩個位置，看誰把底池打大了</h3>
    <p>換成 ${m[s.role].actor} 的角度，${display[s.family]}。SPR 是有效後手除以底池。假設兩邊打算分兩街等比例下注打光，第一街打 p 倍池、被跟之後底池變成原來的 1 + 2p 倍。第二街照打，最後底池就是 (1 + 2p)² 倍。</p>
    <div class="pot-list">${rows.map(x=>{
      const g=x[s.role].groups[s.family];
      return `<button data-pot="${x.pot}" aria-pressed="${x===m}"><b>${x.pot}　/　${initiative(x)} 主動</b>
      <span>SPR ${spr(x).toFixed(2)}　·　兩街各打 ${pct((Math.sqrt(1+2*spr(x))-1)/2)}</span>
      <span>${m[s.role].actor} 下注 ${pct(g.bet)}　·　Equity ${pct(g.eq)}</span></button>`;
    }).join('')}</div>
    <p>這個尺寸只用來估算打光的難度。原解的 ${m[s.role].actor} 在這組有 ${pct(group.small)} 的範圍打小注。再打開翻前的手牌，想想有哪些對子會在 3bet 先回加，到了 4bet pot 反而留在跟注範圍？</p>
    <a href="#line/${pathFor(m)}">回到這條線最後一次跟注前，看看誰願意進翻牌 →</a>
    </section>`;
}

export function matchups(el,preset){
  const s={depth:30,pot:'SRP',role:'ip',family:'all',metric:'bet',opener:'HJ',defender:'BTN'};
  let feedback='';
  function paint(){
    const m=get(s);
    const error=!m?empty:reasons[m[s.role].status];
    const coverage=matches.filter(x=>x.depth===s.depth&&x.pot===s.pot&&x[s.role].groups).length;
    const value=(a,b)=>get(s,a,b)?.[s.role].groups?.[s.family]?.[s.metric];
    el.innerHTML=`<section class="atlas"><div class="eyebrow">HEADS UP　/　CHIP EV　/　8 MAX</div>
      <h1>換一個位置，翻牌還這樣打嗎？</h1><p>${feedback}</p>
      <p>直排看誰先 open，橫向選誰跟進或回加。翻後只有兩家。先分清楚坐在有位置一方（IP）的是誰，再看最後一次加注的人有沒有位置。</p>
      <div class="filters controls">${selectControl(s,'pot','底池',potNames)}
      ${selectControl(s,'depth','碼量',Object.fromEntries([...new Set(matches.map(x=>x.depth))].map(d=>[d,d+'bb'])))}
      ${selectControl(s,'role','行動者',{oop:'OOP 先行',ip:'OOP 過牌後 IP'})}
      ${selectControl(s,'family','翻牌',display)}${selectControl(s,'metric','顯示',metrics)}</div>
      <div class="duo"><div>${matrix(s,value)}
      <small>${coverage} / ${seats.length*(seats.length-1)/2} 組有完整報表。— 缺資料，點格子看原因。每格按 1,755 類中的對應牌面還原花色組合加權，未依手牌移除或過牌率加權。小注 ≤ 40% pot。顯示 0 可能是四捨五入。</small>
      <p>只取各位置有收錄的翻前尺寸，開池深度與加注大小會影響兩家範圍。OOP 先行與 IP 面對過牌是兩個決策點，頻率不能直接相加。</p></div>
      <aside>${error?`<h3>${s.opener} vs ${s.defender} · ${s.pot}</h3><p>${error}。這格不推估策略。若翻前已經打光，翻後不會再有決策。</p>
      ${matches.filter(x=>x.opener===s.opener&&x.defender===s.defender&&x[s.role].groups).map(x=>`<button class="secondary" data-pot="${x.pot}" data-depth="${x.depth}">${x.depth}bb · ${x.pot}</button>`).join('')}`:explain(s,m)}</aside></div>
      ${error?'':share(['report',m.depth,m.pot,m.opener,m.defender,s.role,s.family].join('/'))+contrast(s,m)}</section>`;
  }
  el.onchange=e=>{
    const key=e.target.dataset.filter;
    if(key){s[key]=key==='depth'?+e.target.value:e.target.value;paint();el.querySelector('[data-filter="'+key+'"]').focus({preventScroll:true});}
  };
  el.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||!button.matches("[data-pot],[data-pair]"))return;
    const {pair,pot,depth}=button.dataset;
    if(pair) [s.opener,s.defender]=pair.split(':');
    if(pot)s.pot=pot;
    if(depth)s.depth=+depth;
    paint();
    el.querySelector('.pair-grid [aria-pressed=true]')?.focus({preventScroll:true});
    if(pot||innerWidth<800)el.querySelector('.duo aside').scrollIntoView({block:'nearest'});
  };
  if(preset){Object.assign(s,preset);paint();return;}
  prompt(el,'有位置就能 c-bet 嗎？','30bb HJ open、BTN 加注到 6.3bb，HJ 跟注。Flop HJ 過牌給 BTN。這時誰的下注才叫 c-bet？',['先開池的 HJ','最後加注的 BTN'],i=>{
    feedback=(i?'猜對了。':'再看一次最後的加注。')+' 這個 3bet pot 是 BTN 延續翻前主動權。若 BTN 翻前只跟，看到 HJ check 再打就是另一個決策。固定這兩個位置，換成單加注底池試試。';
    s.pot='3bet';
    paint();
  });
}
