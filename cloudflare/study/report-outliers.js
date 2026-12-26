import spreads from './report-spread.json' with {type:'json'};
import reports from './matchups.json' with {type:'json'};
import {spreadId} from './report-routes.js';
import {spreadNames,pathFor} from './links.js';
import {families} from './flops.js';
import {boardText,inlineCards,faceCards} from './notation.js';
import {reportArrivals,survivingPairs} from './report-arrivals.js';
import nodes from './data.js';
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

// Authoring and raw snapshot tests read the same arrivals as the builder.
// Packed readers, including reports with missing data, never open preflop.
function arrivals(m,sets){
  if(Object.hasOwn(sets,'$arrivals'))return sets.$arrivals;
  const caller=nodes[pathFor(m)];
  return reportArrivals(m,caller,nodes[caller?.parent]);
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
    arrivals:arrivals(m,sets),
    oopSeat:m.oop.actor,ipSeat:m.ip.actor,
    context:m.depth+'bb '+m.pot+' · '+m.opener+' 對 '+m.defender,
    position:role==='ip'?m.oop.actor+' 過牌後，'+m.ip.actor+' 行動':m.oop.actor+' 先行'};
}

function structure(board){
  const cards=board.match(/../g),ranks=cards.map(c=>c[0]);
  const texture=['','同花面','聽花面','彩虹'][new Set(cards.map(c=>c[1])).size];
  const paired=ranks.find((r,i)=>ranks.indexOf(r)!==i);
  const rank=!paired?ranks[0]+' 高':new Set(ranks).size===1?'三條 '+paired:'一對 '+paired;
  return rank+'的'+texture+'面';
}

function count(n){
  return n>0&&n<.01?'不到 0.01':String(Math.round(n*100+1e-8)/100);
}

const knownWeight=counts=>counts.reduce((sum,n)=>n==null?sum:sum+n,0);
function movement(name,x,y){
  if(x==null||y==null)return name+' 缺少這手牌的明細';
  const a=count(x),b=count(y);
  if(x===0&&y===0)return name+' 在這條線留下 0 組';
  return name+(a===b?' 在兩個牌面各有 '+a+' 組':' 從 '+a+' 組變成 '+b+' 組');
}

function drawText(draw){
  return draw.next.length?'轉牌出 '+draw.next.join(' 或 ')+' 能成順':'轉牌沒辦法直接成順';
}

function madeText(hand,a,b){
  const {name,x,y,left,right}=hand;
  if(x.made===y.made)return `${name} 在兩個牌面都是${x.made}。原本${drawText(x)}，換牌後${drawText(y)}。`;
  const change=`${name} 從${x.made}變成${y.made}`;
  if(x.straight&&y.next.length)return change+'，'+drawText(y)+'。';
  const removed=a.match(/../g).filter(c=>!b.includes(c));
  if(removed.length===1&&knownWeight(left)<knownWeight(right)-.01&&y.made==='高牌'){
    return change+`。公共牌少了一張 ${removed[0][0]}，原本被擋掉的 ${name} 又能出現，組數反而增加。`;
  }
  return change+'。';
}

// A memorable example needs material weight on both boards, not just the
// theoretical ability to make a strong hand. Never infer a missing class.
function handChange(d){
  const a=d.peer.board,b=d.item.board;
  const candidates=[];
  for(const row of survivingPairs(d.arrivals?.rows??[],a,b)){
    const support=Math.min(knownWeight(row.left),knownWeight(row.right));
    if(support<1)continue;
    const x=rankDraws(a,row.name),y=rankDraws(b,row.name);
    if(x.made!==y.made||String(x.next)!==String(y.next))candidates.push({...row,x,y,support});
  }
  candidates.sort((a,b)=>b.support-a.support);
  const straight=candidates.find(h=>h.x.straight!==h.y.straight);
  const top=straight??candidates.find(h=>h.x.made!==h.y.made)??candidates[0];
  const out=[];
  if(['run','gap1','gap2'].includes(d.family)&&!straight)
    out.push('這兩張翻牌都已經可能有人拿到順子。');
  if(!top){
    const start=structure(a),end=structure(b);
    out.push(start===end?'兩張翻牌都是 '+start+'。':'從 '+start+' 換到 '+end+'。');
    return out;
  }
  const {x,y,left,right}=top;
  const counts=[d.oopSeat,d.ipSeat].map((seat,i)=>movement(seat,left[i],right[i]));
  out.push(madeText(top,a,b)+counts.join('，')+'。');
  const reverse=x.made!==y.made&&candidates.find(h=>h.x.made===y.made&&h.y.made===x.made);
  if(reverse){
    const amounts=[d.oopSeat,d.ipSeat].map((seat,i)=>{
      const n=reverse.right[i];
      return n==null?seat+' 缺少這手牌的明細':seat+' 有 '+count(n)+' 組';
    });
    out.push(`${reverse.name} 剛好相反，在 ${boardText(b)} ${x.made==='高牌'?'只剩':'成了'}${x.made}。這個牌面上，${amounts.join('，')}。`);
  }
  const {aggressor,price,caller}=d.arrivals;
  out.push(`組數依翻前 ${aggressor} 加到 ${price}bb、${caller} 跟注的頻率估算，已扣掉公共牌擋住的組合，還沒按 ${d.oopSeat} 的過牌策略篩選。`);
  return out;
}

function change(label,n){
  if(delta(n)<.01)return label+'接近不變';
  return label+(n>0?'多':'少')+'了 '+delta(n)+'%';
}

function reading(d){
  const {item:b,peer:a,flat,focus}=d;
  if(flat)return ['三個例子的下注頻率在報表精度內相同。這一組看不出明顯的頻率差距，不能據此推斷每張翻牌都用相同的底牌下注。'];
  const bet=b.bet-a.bet,small=b.small-a.small,large=big(b)-big(a),eq=b.eq-a.eq;
  const changeSize=large*small<0&&Math.min(delta(large),delta(small))>=.25;
  const first=changeSize&&Math.abs(large)>Math.abs(small)?['超過 40% 底池的下注',large,'小注',small]:['小注',small,'超過 40% 底池的下注',large];
  const sizes=change(first[0],first[1])+'，'+change(first[2]+(changeSize?'反而':''),first[3])+'。';
  const direction=bet*eq<0&&Math.min(delta(eq),delta(bet))>=.25?'勝率較高的牌面，反而下得較少。':'';
  const swapped=(a,b)=>boardText(a.board.match(/../g).find(c=>!b.board.includes(c)));
  const move=focus==='matched'?`把 ${swapped(a,b)} 換成 ${swapped(b,a)}`:
    `從 ${boardText(a.board)} 換到 ${boardText(b.board)}`;
  const narrow=width(d)===1?'全部翻牌都落在同一個區間。':'';
  return [
    narrow+move+'，'+change('下注',bet)+'。',
    sizes+`這一方的平均勝率從 ${pct(a.eq)} 變成 ${pct(b.eq)}。${direction}`,
    ...handChange(d)
  ].filter(Boolean);
}

const method='每張翻牌按等價的實體組合數加權。用原始下注頻率分組，最後一格含 100%。小注不超過 40% 底池。各尺寸都以當下完整範圍為分母，沒有另外按過牌率加權。';
const caveat='報表的下注頻率代表整段範圍，無法據此確認單手打法，或只憑這兩張翻牌斷定下注頻率改變的原因。';
const description=d=>`${d.position} · ${families[d.family]} · ${countWords(d.count)} 種實體翻牌`;
const amount=(d,i)=>pct(100*d.bins[i]/d.count);
const binLabel=(d,i)=>`下注頻率 ${edges(i)}，${countWords(d.bins[i])} 種，占 ${amount(d,i)}`;
const sizeText=x=>`小注 ${pct(x.small)}，超過 40% 底池 ${pct(big(x))}，過牌 ${pct(100-x.bet)}`;
const title=(d,k)=>d.flat?'同頻例子':spreadNames[k];
const selection=d=>d.selected==='all'?'先看下注頻率分布橫跨最多區間的一組。':'';

export function spreadText(d,linkFor){
  const examples=d.picks.map(k=>{
    const x=d.rows[k];
    return `- [${title(d,k)} · ${boardText(x.board)}](${linkFor(k)})　下注 ${pct(x.bet)}，${sizeText(x)}，平均勝率 ${pct(x.eq)}。`;
  });
  return [
    '## 同一家族的下注頻率分布',
    selection(d)+description(d)+'，平均下注頻率 '+pct(d.average)+'。',
    method,
    d.bins.map((n,i)=>'- '+binLabel(d,i)).join('\n'),
    examples.join('\n'),
    ...reading(d),...flowText(d),caveat
  ].join('\n\n');
}

export function spreadPanel(open){
  return `<style>${spreadCss}</style><details data-spread-panel class="rsp"${open?' open':''}>
    <summary>同一家族裡，下注頻率能差多少？</summary>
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
    <div class="rsp-bars" role="group" aria-label="依下注頻率分組，方向鍵可切換區間"
      style="--mean:${d.average}%">${bars}</div>
    <div class="rsp-axis"><span>0%</span><span>下注頻率 50%</span><span>100%</span></div>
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
      <div class="rsp-key"><span>小注</span><span>超過 40% 底池</span><span>過牌</span></div>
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
    <select data-spread-family aria-label="比較翻牌類型">${family}</select>
    <div>${d.context}<small>${d.position} · ${countWords(d.count)} 種實體翻牌</small></div>
    ${d.selected==='all'?`<small>${selection(d)}</small>`:''}
  </div>
  <div class="rsp-grid">${histogram(d)}<div class="rsp-result">${compareExamples(d)}</div></div>
  <small>${caveat}</small>
  <details class="compare-note"><summary>怎麼看這張圖？</summary>
    高度代表落在這段下注頻率的翻牌數。點長條或用方向鍵查看占比。${method}
    「接近平均」選的是最接近家族平均下注頻率的牌面。
    ${d.rows.matched?'「只換一張」從最低或最高下注頻率的例子出發，保留兩張牌與花色關係，換一張點數，挑出下注頻率相差最大的一組。':''}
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
