import spreads from './report-spread.json' with {type:'json'};
import reports from './matchups.json' with {type:'json'};
import {spreadId} from './report-routes.js';
import {spreadNames} from './links.js';
import {families} from './flops.js';
import {boardText,inlineCards,faceCards} from './notation.js';
import {classes} from './hand-classes.js';
import {rankDraws} from './postcombo.js';
import {withDecisions} from './on-demand.js';
import {actionColors,raiseShade} from './action-colors.js';
import {spreadCss} from './report-outliers-style.js';
import {flowMarkup,flowText,flowMethod} from './report-flow.js';

const pct=n=>+n.toFixed(2)+'%';
const delta=n=>+Math.abs(n).toFixed(2);
const big=x=>+(x.bet-x.small).toFixed(2);
const countWords=n=>n.toLocaleString('en-US');
const edges=i=>i===9?'90% 到 100%':(i*10)+'% 到未滿 '+(i*10+10)+'%';
const width=g=>g.bins.filter(n=>n>0).length;
const extent=g=>g.examples[2].bet-g.examples[0].bet;

// "All flops" is an overview, not a fourteenth family. Pick the family
// occupying the most bins, breaking ties by observed range, then course order.
function widest(groups){
  return Object.keys(families).filter(f=>groups[f]).sort((a,b)=>
    width(groups[b])-width(groups[a])||extent(groups[b])-extent(groups[a]))[0];
}

export function distribution(m,role,selected,mark){
  const sets=spreads[spreadId(m,role)];
  if(!sets)return;
  const family=selected==='all'?widest(sets):selected;
  const group=sets[family],average=m[role].groups[family]?.bet;
  if(!group||average==null)return;
  const {bins,examples:[low,mean,high],matched}=group;
  const count=bins.reduce((n,x)=>n+x,0);
  const rows={low,mean,high,...(matched?{matched}:{})};
  const flat=high.bet===low.bet;
  const picks=flat?['mean']:Object.keys(rows).filter(k=>k==='mean'||k==='matched'||rows[k].board!==mean.board);
  const far=average-low.bet>=high.bet-average?'low':'high';
  if(mark!=null&&!Object.hasOwn(rows,mark))return;
  const focus=mark==null?(matched?'matched':flat?'mean':far):picks.includes(mark)?mark:'mean';
  const item=rows[focus];
  const peer=focus==='matched'?group.examples[matched.anchor]:focus==='mean'?rows[far]:mean;
  const peak=bins.indexOf(Math.max(...bins));
  return {family,average,count,bins,peak,picks,focus,rows,item,peer,flat,selected,role,flow:group.flow,
    oopSeat:m.oop.actor,ipSeat:m.ip.actor,
    context:m.depth+'bb '+m.pot+' · '+m.opener+' 對 '+m.defender,
    position:role==='ip'?m.oop.actor+' 過牌後，'+m.ip.actor+' 行動':m.oop.actor+' 先行'};
}

// Compare changes in made hands by rank only. Look for holdings that trade
// places, without treating either as part of an observed preflop range.
function handChange(a,b){
  const ranks=x=>x.board.match(/../g).map(c=>c[0]).join('');
  const left=ranks(a),right=ranks(b);
  if(left===right)return '三張點數相同，變的是花色關係。先看哪兩張牌同花，再問哪些底牌能同時成對和聽花。';
  const possible=(hand,board)=>hand[0]!==hand[1]||[...board].filter(r=>r===hand[0]).length<3;
  const hands=classes.filter(h=>!h.endsWith('s')&&possible(h,left)&&possible(h,right));
  let best,reverse;
  const types=['順子','葫蘆','四條','兩對','暗三條'];
  for(const hand of hands){
    const x=rankDraws(a.board,hand).made,y=rankDraws(b.board,hand).made;
    if(x===y)continue;
    const score=types.findIndex(t=>t===x||t===y);
    if(score<0)continue;
    if(!best||score<best.score){
      best={hand,x,y,score};
      reverse=null;
    }else if(!reverse&&best.x===y&&best.y===x)reverse=hand;
    if(best.score===0&&reverse)break;
  }
  if(!best)return '';
  const {hand,x,y}=best;
  const strong=types[best.score];
  const result=`只看點數，${hand.slice(0,2)} 從${x}變成${y}。`;
  if(reverse)return result+`${reverse.slice(0,2)} 剛好相反。哪一家在翻前更常留下這兩手牌，會影響${strong}集中在哪一邊。`;
  return result+`要判斷這對策略有多大影響，還得回頭看兩邊翻前各會留下幾組 ${hand.slice(0,2)}。`;
}

function change(label,n){
  if(delta(n)<.01)return label+'接近不變';
  return label+(n>0?'多':'少')+'了 '+delta(n)+' 個百分點';
}

function reading(d){
  const {item:b,peer:a,flat,focus}=d;
  if(flat)return ['三個例子的下注率在報表精度內相同。這一組看不出明顯的頻率差距，不能據此推斷每張翻牌都用相同的底牌下注。'];
  const bet=b.bet-a.bet,small=b.small-a.small,large=big(b)-big(a),eq=b.eq-a.eq;
  const changeSize=large*small<0&&Math.min(delta(large),delta(small))>=.25;
  const first=changeSize&&Math.abs(large)>Math.abs(small)?['超過四成池的下注',large,'小注',small]:['小注',small,'超過四成池的下注',large];
  const sizes=change(first[0],first[1])+'，'+change(first[2]+(changeSize?'反而':''),first[3])+'。';
  const direction=bet*eq<0&&Math.min(delta(eq),delta(bet))>=.25?'勝率較高的牌面，反而下得較少。':'';
  const swapped=(a,b)=>boardText(a.board.match(/../g).find(c=>!b.board.includes(c)));
  const move=focus==='matched'?`把 ${swapped(a,b)} 換成 ${swapped(b,a)}`:
    `從 ${boardText(a.board)} 換到 ${boardText(b.board)}`;
  const narrow=width(d)===1?'全部翻牌都落在同一個區間。':'';
  return [
    narrow+move+'，'+change('下注',bet)+'。',
    sizes+`這一方的整體勝率從 ${pct(a.eq)} 變成 ${pct(b.eq)}。${direction}`,
    handChange(a,b)
  ].filter(Boolean);
}

const method='每張翻牌按等價的實體花色組合數加權。用原始下注率分組，最後一格含 100%。小注不超過四成池。各尺寸都以當下完整範圍為分母，沒有另外按過牌率加權。';
const caveat='報表只提供範圍策略。底牌用來說明牌力變化，無法據此確認這手牌實際有沒有進池、怎麼打，或斷定下注率改變的原因。';
const description=d=>`${d.position} · ${families[d.family]} · ${countWords(d.count)} 種實體翻牌`;
const amount=(d,i)=>pct(100*d.bins[i]/d.count);
const binLabel=(d,i)=>`下注率 ${edges(i)}，${countWords(d.bins[i])} 種，占 ${amount(d,i)}`;
const sizeText=x=>`小注 ${pct(x.small)}，超過四成池 ${pct(big(x))}，過牌 ${pct(100-x.bet)}`;
const title=(d,k)=>d.flat?'同頻例子':spreadNames[k];
const selection=d=>d.selected==='all'?'先看下注率分布橫跨最多區間的一組。':'';

export function spreadText(d,linkFor){
  const examples=d.picks.map(k=>{
    const x=d.rows[k];
    return `- [${title(d,k)} · ${boardText(x.board)}](${linkFor(k)})　下注 ${pct(x.bet)}，${sizeText(x)}，整體勝率 ${pct(x.eq)}。`;
  });
  return [
    '## 同一家族的下注率分布',
    selection(d)+description(d)+'，平均下注率 '+pct(d.average)+'。',
    method,
    d.bins.map((n,i)=>'- '+binLabel(d,i)).join('\n'),
    examples.join('\n'),
    ...reading(d),...flowText(d),caveat
  ].join('\n\n');
}

export function spreadPanel(open){
  return `<style>${spreadCss}</style><details data-spread-panel class="rsp"${open?' open':''}>
    <summary>同一家族裡，下注率能差多少？</summary>
    <div class="rsp-body"></div>
  </details>`;
}

function histogram(d){
  const max=d.bins[d.peak];
  const bars=d.bins.map((n,i)=>`<button type="button" data-bin="${i}" aria-label="${binLabel(d,i)}"
    aria-pressed="${d.peak===i}" tabindex="${d.peak===i?0:-1}">
    ${n?`<i style="height:${100*n/max}%"></i>`:''}</button>`).join('');
  return `<section class="rsp-plot">
    <div class="rsp-label"><b>翻牌數量</b><span>平均下注 ${pct(d.average)}</span></div>
    <div class="rsp-bars" role="group" aria-label="依下注率分組，方向鍵可切換區間"
      style="--mean:${d.average}%">${bars}</div>
    <div class="rsp-axis"><span>0%</span><span>下注率 50%</span><span>100%</span></div>
    <output aria-live="polite">${binLabel(d,d.peak)}</output>
  </section>`;
}

function sizeBar(x,name){
  const parts=[x.small,big(x),100-x.bet];
  const label=sizeText(x);
  return `<div class="rsp-size">
    ${faceCards(x.board)}
    <div>
      <div><b>${name}</b><strong>${pct(x.bet)}</strong></div>
      <div class="rsp-mix" role="img" aria-label="${label}" title="${label}">
        ${parts.map(w=>`<i style="width:${w}%"></i>`).join('')}
      </div>
    </div>
  </div>`;
}

function compareExamples(d,expanded=false){
  const anchor=Object.keys(d.rows).find(k=>d.rows[k]===d.peer);
  const boards=d.flat?[d.item]:[d.peer,d.item];
  const picks=d.picks.map(k=>`<button type="button" data-spread-pick="${k}"
    aria-pressed="${k===d.focus}" tabindex="${k===d.focus?0:-1}">${title(d,k)}</button>`).join('');
  const [headline,...details]=reading(d);
  const {chart,warning}=flowMarkup(d);
  return `<div class="rsp-examples">
    <div role="group" aria-label="選一張翻牌比較，方向鍵可切換" class="rsp-picks">${picks}</div>
    <div class="rsp-pair" style="--small:${raiseShade(0,2)};--large:${actionColors.raise};--pass:${actionColors.call}">
      ${d.flat?'':sizeBar(d.peer,title(d,anchor))}
      ${sizeBar(d.item,title(d,d.focus))}
      <div class="rsp-key"><span>小注</span><span>超過四成池</span><span>過牌</span></div>
    </div>
  </div>
  <div class="rsp-insight" aria-live="polite">
    ${warning}
    <strong>${inlineCards(headline)}</strong>
    ${details.map(t=>`<p>${inlineCards(t)}</p>`).join('')}
    <details data-spread-sizes class="compare-note"${expanded?' open':''}><summary>查看各尺寸的比例</summary>
      ${boards.map(x=>`<div>${inlineCards(boardText(x.board))}　${sizeText(x)}。</div>`).join('')}
    </details>
  </div>
  ${chart}`;
}

function content(d){
  const family=Object.entries(families).map(([f,label])=>
    `<option value="${f}"${d.family===f?' selected':''}>${label}</option>`).join('');
  return `<div class="rsp-header">
    <select data-spread-family aria-label="比較翻牌家族">${family}</select>
    <div>${d.context}<small>${d.position} · ${countWords(d.count)} 種實體翻牌</small></div>
    ${d.selected==='all'?`<small>${selection(d)}</small>`:''}
  </div>
  <div class="rsp-grid">${histogram(d)}<div class="rsp-result">${compareExamples(d)}</div></div>
  <small>${caveat}</small>
  <details class="compare-note"><summary>怎麼看這張圖？</summary>
    高度代表落在這段下注率的翻牌數。點長條或用方向鍵查看占比。${method}
    「接近平均」選的是最接近家族平均下注率的牌面。
    ${d.rows.matched?'「只換一張」從最低或最高下注率的例子出發，保留兩張牌與花色關係，換一張點數，挑出下注率相差最大的一組。':''}
    ${d.flow?flowMethod:''}
  </details>`;
}

function move(e){
  if(!e.target.matches('[data-bin],[data-spread-pick]'))return;
  const buttons=[...e.target.parentNode.children];
  const at=buttons.indexOf(e.target);
  const index={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:buttons.length-1}[e.key];
  if(!Number.isInteger(index))return;
  e.preventDefault();
  buttons[(index+buttons.length)%buttons.length].click();
}

// Only fetch the report's depth and pot after opening it. The containing
// report owns the family and canonical URL, including on embedded pages.
export function mountSpread(panel,m,state,selectFamily,selectExample){
  const body=panel.querySelector('.rsp-body');
  const key=reports.$spreads?.[spreadId(m,state.role)];
  const get=mark=>distribution(m,state.role,state.family,mark);
  const initial=panel.open;
  let d;
  function draw(){
    if(!panel.open)return;
    d=get(state.spread)??get();
    if(!d)return;
    body.innerHTML=content(d);
    selectExample(d.focus);
    if(!initial||(!window.scrollY&&!panel.closest('.reader'))){
      requestAnimationFrame(()=>{
        if(panel.open&&panel.isConnected)panel.scrollIntoView({block:'start'});
      });
    }
  }
  function toggle(){
    if(!panel.open){
      selectExample(undefined);
      return;
    }
    if(d)return selectExample(d.focus);
    if(!body.hasAttribute('aria-busy'))withDecisions(body,[],draw,key?[key]:[]);
  }
  panel.ontoggle=toggle;
  body.onkeydown=move;
  body.onchange=e=>{
    if(e.target.matches('[data-spread-family]'))selectFamily(e.target.value);
  };
  body.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||!d)return;
    if(button.matches('[data-bin]')){
      for(const b of body.querySelectorAll('[data-bin]')){
        b.tabIndex=b===button?0:-1;
        b.setAttribute('aria-pressed',String(b===button));
      }
      body.querySelector('output').textContent=binLabel(d,+button.dataset.bin);
      button.focus({preventScroll:true});
    }
    if(button.matches('[data-spread-pick]')){
      d=get(button.dataset.spreadPick);
      const result=body.querySelector('.rsp-result');
      result.innerHTML=compareExamples(d,result.querySelector('[data-spread-sizes]').open);
      result.querySelector('[data-spread-pick][aria-pressed=true]').focus({preventScroll:true});
      selectExample(d.focus);
    }
  };
  if(initial)toggle();
}
