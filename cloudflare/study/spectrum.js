import {yieldTask} from '../study-store.mjs';
import {inDeal} from './equity-route.js';
import {firstBoard} from './tool-starts.js';
import {dealPanel,dealControls,dealPlayback} from './deal-panel.js';
import {pairedView,tailMass} from './deal-projection.js';
import {fraction,dealMethod} from './deal-story.js';
import {replyViewHTML,pickReply} from './reply-flow.js';
import {priorPrice,replyChild,replySizes,trailPrice} from './reply-sizes.js';
import {suitPanel} from './suit-action.js';
import {withDecisions} from './on-demand.js';
import {share} from './share.js';
import data from './equity.json' with {type:'json'};
import {preview} from './families.js';
import {families} from './flops.js';
import {chartColors,plot} from './particles.js';
import {shapes} from './postcombo.js';
import {modeLabel,boardText as face,inlineCards,optionCards,historyText,replay} from './notation.js';
import {classes,handClass} from './hand-classes.js';
import {prepareDeals,sceneChoices,sameRoute,equityTrail,equityPath} from './equity-lines.js';
import {comboMass,curveCaution,curveMethod,weightPercent} from './equity-note.js';

export function points(rows){
  const mass=rows.reduce((t,row)=>t+row[2],0);
  let sum=0;
  return rows.map(([combo,eq,w])=>{
    const x=(sum+w/2)/mass;
    sum+=w;
    return {x,eq,w,combo,key:handClass(combo),p:w/mass};
  });
}
export function distribution(list){
  const bins=Array(10).fill(0);
  for(const pt of list)bins[Math.min(9,Math.floor(pt.eq/10))]+=pt.p;
  return bins.map(n=>+n.toFixed(8));
}

const pct=n=>fraction(n,1);

function aggregate(list=[]){
  const w=list.reduce((sum,p)=>sum+p.w,0);
  const probability=list.reduce((sum,p)=>sum+p.p,0);
  const equity=probability?list.reduce((sum,p)=>sum+p.p*p.eq,0)/probability:0;
  return {w,equity};
}
function range(player,focus){
  return classes.map(key=>{
    const {w,equity}=aggregate(player.byClass[key]);
    const reach=w/(key.length===2?600:key.endsWith('s')?400:1200);
    const desc=w?pct(equity/100)+' · '+comboMass(w/100)+' 組':'未到達或無樣本';
    const style=`--strength:${8+equity*.31}%;--reach:${Math.min(100,100*reach)}%`;
    return `<button style="${style}" data-rank="${key}" aria-pressed="${focus===key}" title="${key} · ${desc}" aria-label="${key} · ${desc}" ${w?'':'disabled'}>${key}</button>`;
  }).join('');
}

function readout(players,focus,combo){
  return players.map(({pos,byClass,color},i)=>{
    const list=byClass[focus]||[];
    const {w,equity}=aggregate(list);
    const selected=list.find(p=>p.combo===combo);
    const value=combo?selected&&fraction(selected.eq/100,3):pct(equity/100);
    const title=`<strong>${pos}　${combo?inlineCards(face(combo)):focus}</strong>`;
    const count=selected?'到達權重 '+weightPercent(selected.w):comboMass(w/100)+' 組';
    const summary=value!=null&&w?`<b>${value}</b><small>${count}</small>`:'<small>無可用樣本</small>';
    return `<div style="--side:${color}"><div class="eq-class">${title}${summary}</div>
      <div class="combos">${list.map(p=>`<button data-combo="${p.combo}" data-owner="${i}" aria-pressed="${p.combo===combo}" title="到達權重 ${weightPercent(p.w)}">${inlineCards(face(p.combo))} <b>${pct(p.eq/100)}</b></button>`).join('')}</div></div>`;
  }).join('');
}
function comparison(players,cut){
  return players.map(({list,pos,color})=>{
    const tail=tailMass({list},cut);
    return `<div style="--side:${color}"><span>${pos}</span>
      <div class="tail"><i style="width:${tail*100}%"></i></div>
      <b>${pct(tail)}</b></div>`;
  }).join('');
}

// Keep each player's original equity buckets fixed. Only remove impossible
// combinations from the opponent's reach mass, once even if both cards match.
function blocked(holding,rows){
  const a=holding.slice(0,2),b=holding.slice(2);
  let removed=0;
  for(const row of rows)if(row.combo.includes(a)||row.combo.includes(b))removed+=row.w;
  return removed;
}

function blockedText(part){
  if(part===0)return '一組也沒擋到';
  if(part===1)return '全部擋住';
  if(part<.01)return '擋掉不到 1%';
  if(part>.99)return '擋掉超過 99%';
  return '擋掉約 '+Math.round(100*part)+'%';
}

function suitEffect(scene,key,a,b){
  const variants=shapes(scene,key);
  const [x,y]=[a,b].map(combo=>variants.find(v=>v.combo===combo||v.combo===combo.slice(2)+combo.slice(0,2)));
  if(x.draw&&y.draw)return '兩組都能聽花，決定要不要半詐唬時，還要比較擋掉了哪些跟注牌。';
  if(x.flush!==y.flush)return (x.flush?'前者':'後者')+'已經成花，要拿價值，還得看對手有多少更小的同花願意跟注。';
  if(x.draw!==y.draw)return (x.draw?'前者':'後者')+'還能聽花，面對加注時多了反超的機會。';
  return '就算底牌點數一樣，評估對手還能拿哪些牌繼續時也要區分花色。';
}

function examples(rows){
  const mass=new Map();
  for(const p of rows)mass.set(p.key,(mass.get(p.key)||0)+p.w);
  return [...mass].sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>k).join('、');
}

function splitTail(players,cut,hero,holding,active){
  if(cut<65)return '';
  const [a,b]=players.map(p=>({...p,share:tailMass(p,cut)})).sort((a,b)=>b.share-a.share);
  if(a.share-b.share<.03||a.equity>b.equity+2)return '';
  const average=Math.abs(a.equity-b.equity)<=2?'兩家平均勝率很接近':b.pos+' 平均勝率較高';
  const first=`${average}，但勝率達 ${cut}% 的牌在 ${a.pos} 占 ${pct(a.share)}，在 ${b.pos} 只占 ${pct(b.share)}。`;
  const name=hero.pos+' 的 '+holding;
  if(active.every(p=>p.eq<cut)){
    const strong=examples(a.list.filter(p=>p.eq>=cut));
    return first+`${name} 沒進這一段。考慮打大底池時，先比較它和 ${a.pos} 的 ${strong} 能向哪些牌拿價值。`;
  }
  return first+name+(active.every(p=>p.eq>=cut)?
    ' 也在這一段，想打大底池得先找到願意跟注的次強牌。':
    ' 只有部分花色達到門檻，面對加注時要分開評估。');
}

function actionHint(active){
  const {equity}=aggregate(active);
  if(equity>=65)return '想做價值下注，先看較弱的牌願意跟注到多大的尺寸。';
  if(equity<=35)return '想拿這手牌詐唬，還得看擋到的是跟注牌還是棄牌。';
  return '考慮下注前，先看哪些更差的牌會跟，哪些更好的牌會棄。';
}

export function equityInsight(id,key,cut,side='0',combo='',players=pairedView(id,'curve')){
  const holding=combo?face(combo):key;
  const hero=players[side];
  const opponent=players.find(p=>p!==hero);
  const matches=row=>!combo||row.combo===combo;
  const active=hero.byClass[key]?.filter(matches);
  if(!active?.length){
    if(!opponent.byClass[key]?.some(matches))return `兩家都沒有 ${holding} 的樣本，無法估算勝率。先確認公共牌有沒有用掉底牌，再看前面的行動會不會把這手牌篩掉。`;
    const next=combo&&hero.byClass[key]?.length?
      `想看 ${hero.pos} 的 ${key}，可以改選其他花色。`:`切換到 ${opponent.pos}，可以看這手牌在對手範圍裡的表現。`;
    return `這裡沒有收錄 ${hero.pos} 拿 ${holding} 的到達權重，無法估算勝率。${next}`;
  }
  const upper=cut>=50;
  const target=opponent.list.filter(p=>(p.eq>=cut)===upper);
  const region='勝率'+(upper?'達 ':'低於 ')+cut+'% 的牌';
  const band=opponent.pos+' '+region;
  const split=splitTail(players,cut,hero,holding,active);
  if(!target.length)return split||`${opponent.pos} 目前沒有${region}。把門檻往中間移，才能看出 ${hero.pos} 的 ${holding} 擋到對方哪些牌。`;
  const total=target.reduce((s,p)=>s+p.w,0);
  const warning=total<100?'這一段加權後不到一組，少數花色就能大幅改變占比。':'';
  const rows=hero.byClass[key].map(p=>({...p,part:blocked(p.combo,target)/total}));
  const selected=combo?rows.find(p=>p.combo===combo):rows.reduce((a,b)=>b.part>a.part?b:a);
  const gap=p=>Math.abs(p.part-selected.part);
  const other=rows.reduce((a,b)=>gap(b)>gap(a)?b:a);
  if(gap(other)>=.05){
    const first=`${band}裡，${hero.pos} 拿 ${face(selected.combo)} ${blockedText(selected.part)}，換成 ${face(other.combo)} ${blockedText(other.part)}。`;
    return first+(warning||suitEffect(data[id],key,selected.combo,other.combo));
  }
  if(split)return split;
  const sample=combo?[selected]:rows;
  const weight=active.reduce((s,p)=>s+p.w,0);
  const part=sample.reduce((s,p)=>s+p.w*p.part,0)/weight;
  if(!part){
    const use=upper?actionHint(active):'評估小注能逼走多少牌，可以從這些組合查起。';
    return `${hero.pos} 拿 ${holding}，沒擋到 ${opponent.pos} 任何一組${region}，包括 ${examples(target)}。`+(warning||use);
  }
  const result=`${band}，${hero.pos} 拿 ${holding} ${active.length>1&&part<1?'平均':''}${blockedText(part)}。`;
  if(warning)return result+warning;
  if(part===1)return result+'要判斷對手還有哪些牌能繼續，得改看門檻'+(upper?'下':'上')+'的組合。';
  const rest=opponent.list.filter(p=>(p.eq>=cut)!==upper);
  const remaining=rest.reduce((s,p)=>s+p.w,0);
  const removed=active.reduce((s,p)=>s+p.w*blocked(p.combo,rest),0)/weight;
  const before=total/(total+remaining),after=total*(1-part)/(total*(1-part)+remaining-removed);
  if(Math.abs(after-before)<.01)return result+'扣掉所有衝突組合，這段牌的占比變化不到 1%。'+actionHint(active);
  const reason=after>before?'其他牌被擋掉的比例更高':'這一段被擋掉的比例比其他牌高';
  return result+`${reason}，所以這段牌在 ${opponent.pos} 範圍裡的占比從 ${pct(before)} ${after>before?'升':'降'}到 ${pct(after)}。`;
}

// Keep the exact board when possible, then the same flop before trying a different one.
function controls(id,{matches,cards,lanes}){
  const select=(name,label,options)=>`<label>${label}<select data-eq="${name}" aria-label="${label}">
    ${options.map(o=>`<option value="${o.id}" ${id===o.id?'selected':''}>${optionCards(o.label)}</option>`).join('')}
    </select></label>`;
  return select('match','位置與底池',matches)+select('board','公共牌',cards)
    +(lanes.length>1?select('lane','翻牌怎麼打',lanes):'');
}

function boardInfo(id,{cards}){
  const scene=data[id];
  const flop=scene.board.slice(0,6);
  const choices=cards.filter(c=>c.id!==id&&(c.board.startsWith(flop)
    ||c.board.replace(/[cdhs]/g,'')===scene.board.replace(/[cdhs]/g,''))).map(c=>{
    const text=c.board.length>6?'轉牌 '+face(c.board.slice(6)):c.board===flop?'回到翻牌':'換成 '+face(c.board);
    return `<button data-scene="${c.id}">${inlineCards(text)}</button>`;
  });
  return `<div class="mini">${preview(scene.board)}</div>
    <div class="eq-alternates"><span>${families[scene.family]} · ${modeLabel(scene.mode)}</span>${choices.join('')}</div>`;
}

function rail(el,id,focus,side,combo,price){
  const {seat,steps,next,previous,branches,effect,notes}=equityTrail(id,focus,side,combo,price);
  const key=[steps.at(-1).id,focus,side,combo].join('/');
  if(el.railKey===key){
    for(const button of el.querySelectorAll('.eq-walk-track button')){
      button.setAttribute('aria-pressed',String(button.dataset.scene===id));
    }
    el.querySelector('.eq-next').textContent=next;
    const text=el.querySelector('.eq-effect');
    if(text)text.textContent=effect?.text||'';
    return;
  }
  el.railKey=key;
  const heading=previous?'翻牌　'+previous:'';
  const title=combo?inlineCards(face(combo)):focus;
  const forks=branches.map(b=>`<button data-scene="${b.id}">改看 ${b.action} →</button>`).join('');
  const note=`<div class="eq-current"><small>${heading}${heading?'　·　':''}現在輪到 <span class="eq-next">${next}</span></small>${forks}</div>`;
  const disclosures=notes.map(s=>`<p class="tree-caution">${s}</p>`).join('');
  el.innerHTML=steps.length<2?note+disclosures:`${note}<div class="eq-walk" style="--player:var(--${+side?'coral':'mint'})">
    <div class="eq-walk-head"><strong>每多一個動作，${seat} 的勝率怎麼變？</strong>
    <small><i></i>整體範圍　<b></b>拿 ${title}</small></div>
    <div class="eq-walk-track" style="--steps:${steps.length}">
      ${steps.map(s=>`<button data-scene="${s.id}" aria-pressed="${s.id===id}">
        <span>${s.action}</span>
        <span class="eq-step-meter"><i style="--pct:${s.equity/100}"></i><strong>${pct(s.equity/100)}</strong></span>
        <span class="eq-step-meter">${s.hand==null?'':`<b style="--pct:${s.hand/100}"></b>`}<strong>${s.hand==null?'無樣本':pct(s.hand/100)}</strong></span>
      </button>`).join('')}
    </div>
    <div class="eq-effect" aria-live="polite">${effect?.text||''}</div>
    ${disclosures}
  </div>`;
}

function shell(mode,cut){
  return `<section class="spectrum">
    <div class="eq-top"><div class="eq-controls"></div><div class="eq-line"></div></div>
    <div role="status" class="eq-notice"></div>
    <div class="eq-history"></div>
    <div class="spectrum-layout">
      <div class="eq-graph">
        <div class="eq-toggle"><button data-mode="curve" aria-pressed="${mode==='curve'}">權益曲線</button><button data-mode="bins" aria-pressed="${mode==='bins'}">分布直方圖</button><button data-mode="deal" aria-pressed="${inDeal(mode)}">配牌推演</button></div>
        ${dealControls()}
        <div class="eq-legend"></div>
        <canvas role="img"></canvas>
        <div class="cursor-tip"></div>
        <div class="deal-readout" aria-live="polite" hidden></div>
        <label>勝率門檻 <input type="range" min="0" max="100" step="1" value="${cut}"><output></output></label>
        <small class="eq-cut-label"></small>
        <div class="tail-panel"></div>
        <div class="eq-insight"></div>
      </div>
      <div class="eq-picker">
        <div class="eq-head"><div class="eq-sides"></div><select aria-label="手牌" data-eq="hand"></select></div>
        <div class="eq-cells hand-matrix" role="group" aria-label="手牌勝率分布"></div>
        <small>底色越亮，勝率越高。底線越長，留下的組合越多。灰格無樣本。右上同花，左下不同花。</small>
      </div>
    </div>
    <div class="eq-detail">
      <strong>同一手牌，換個花色</strong>
      <small>點選一組底牌，在圖上追蹤它的位置。再點一次回到平均勝率。</small>
      <div class="eq-hands"></div>
      <div class="eq-decision"></div>
      <div class="eq-reply"></div>
      <button data-return>回到權益圖 ↑</button>
    </div>
    <details><summary>怎麼讀這張圖？</summary>
      <p>每一個點是一組實際花色。橫軸把各家從最低到最高 equity 排列，每組占的寬度按到達這個決策的權重計算。縱軸是它對另一家當前範圍的 equity，含平分底池。兩條曲線在同一個百分位上的組合不一定會互相對打。</p>
      <p>直方圖把 equity 每 10% 分一組，比較兩邊有多少範圍落在裡面。最後一組含 100%。調整門檻只改變你觀察的區段，不會改變對手範圍或重新求解。80% 是方便比較的門檻，不能直接當作 nuts。</p>
      <p>行動比較裡的 70% 是方便觀察的分界。先依行動前的勝率圈出這批牌，接著用行動前後的到達權重比較它們占該家範圍的比例。</p>
      <p>門檻下方的分析固定每組牌原本的勝率，再看對手落在指定區間的牌裡，有多少組和你手上的牌衝突。門檻設在 50% 以上時看達標的牌，低於 50% 時改看門檻下方。比較花色時會挑出阻擋比例差距大的兩組，其餘情況按到達權重平均。這些牌面對下注會不會繼續，還要另外查行動策略。</p>
      <p class="eq-method"></p>
      <p>配牌推演怎麼算？${dealMethod}前兩步以各自的到達率計算占比，最後一步才一起配牌。行動頻率和 EV 表仍使用 0.5% 的收錄門檻。</p>
      <div class="eq-origin"></div>
    </details>
    <div class="eq-share"></div>
  </section>`;
}

function withScene(el,id,mode,ready){
  return withDecisions(el,Object.hasOwn(data,id)?[id]:[],ready,[],mode,()=>prepareDeals(id,yieldTask));
}

export function renderSpectrum(el,start=firstBoard,...selection){
  // A pinned combo is validated against actual rows, after its flop has loaded.
  return withScene(el,start,selection[2]??'curve',()=>openSpectrum(el,start,...selection));
}

function openSpectrum(el,start,focus='QQ',initialCut=80,mode='curve',initialSide='0',combo='',price=''){
  if(!equityPath(start,focus,initialCut,mode,initialSide,combo,price)){
    el.textContent='這個牌面或手牌組合沒有可用資料。';
    return;
  }
  let id=start,side=+initialSide,cut=Number(initialCut),players;
  let origin=start,pinned=!!price,suffix='',menu;
  const embedded=!!el.closest?.('[data-material=equity]');
  el.innerHTML=shell(mode,cut);
  const $=q=>el.querySelector(q);
  const playback=dealPlayback(el,choose);
  const theme=chartColors($('canvas'));
  const graph=plot($('canvas'),$('.cursor-tip'),point=>{
    playback.stop();focus=point.key;combo=point.combo;side=point.side;
    redraw();
  },theme);
  function shareChart(){
    const path=equityPath(id,focus,cut,mode,side,combo,suffix);
    const link=embedded&&menu?.combo?`<a href="/study/${path}" data-open-price>開啟大圖 ↗</a>`:'';
    $('.eq-share').innerHTML=path?share(path)+link:'';
  }
  function threshold(){
    $('output').textContent=cut+'%';
    $('.tail-panel').innerHTML=comparison(players,cut);
    $('.eq-insight').innerHTML=inDeal(mode)?'':inlineCards(equityInsight(id,focus,cut,side,combo,players));
    shareChart();
    graph(players,mode,focus,combo,cut,false,side);
  }
  function showResponses(preferred){
    if(origin!==id){
      price=priorPrice(id,origin)||'';
      pinned=!!price;
      origin=id;
    }
    const seat=players[side].pos;
    const requested=price&&replyChild(id,seat,price);
    menu=replySizes(id,seat,combo,requested);
    // Keep a chosen wager across rank, suit and display changes, even if
    // the new hand has zero weight. A different actor has their own menu.
    if(menu?.combo&&menu.from===id)price=menu.current.id;
    suffix=menu?.combo&&(pinned&&requested||menu.current!==menu.original)?menu.current.id:'';
    rail($('.eq-history'),id,focus,side,combo,trailPrice(menu,suffix));
    $('.eq-reply').innerHTML=replyViewHTML(menu,preferred);
  }
  let ranked,marked;
  function picker(){
    const player=players[side];
    if(player===ranked){
      if(focus===marked)return;
      $('[data-rank="'+marked+'"]').setAttribute('aria-pressed','false');
      $('[data-rank="'+focus+'"]').setAttribute('aria-pressed','true');
      marked=focus;
      return;
    }
    ranked=player;
    marked=focus;
    $('.eq-sides').innerHTML=players.map((p,i)=>`<button data-side="${i}" aria-pressed="${side===i}" style="--side:${p.color}">${p.pos}</button>`).join('');
    $('.eq-cells').innerHTML=range(player,focus);
    $('.eq-picker').style.setProperty('--side',player.color);
  }
  function redraw(){
    showResponses();
    picker();
    $('[data-eq=hand]').value=focus;
    $('.eq-hands').innerHTML=readout(players,focus,combo);
    $('.eq-decision').innerHTML=suitPanel(id,focus,players[side].pos,combo);
    drawChart();
  }
  function drawChart(){
    if(inDeal(mode)){
      const scene=dealPanel(id,mode,side,focus,combo,theme.sides);
      $('.deal-readout').innerHTML=scene.body;
      $('.eq-legend').innerHTML=scene.legend;
      $('canvas').setAttribute('aria-label',scene.accessible);
    }else $('canvas').setAttribute('aria-label',mode==='bins'?'每 10% 勝率區間的範圍占比':'兩家按到達權重排序的手牌勝率');
    threshold();
  }
  function choose(next){
    withScene(el,id,next,()=>{
      mode=next;
      update(undefined,true);
    });
  }
  function changeScene(next,previous,after){
    withScene(el,next,mode,()=>{
      id=next;
      update(previous);
      after?.();
    });
  }
  // One scene has only three distinct projections. Curve/bins share reach
  // weights, deal/solo also need grid slots, and joint uses legal pair mass.
  const views=new Map();
  function update(previous,modeOnly=false){
    const scene=data[id];
    const paired=inDeal(mode);
    if(!modeOnly)views.clear();
    const projection=mode==='joint'?'joint':paired?'solo':'curve';
    if(!views.has(projection))views.set(projection,pairedView(id,mode,theme.sides));
    const samePlayers=players===views.get(projection);
    players=views.get(projection);
    $('.eq-cut-label').textContent=paired?
      (mode==='joint'?'達標手牌占所有合法配牌的比例。':'達標手牌占各自範圍的比例。'):
      '平均勝率考慮兩家的合法配牌。達標占比按各家自己的到達權重計算。';
    $('.deal-steps').hidden=$('.deal-readout').hidden=!paired;
    el.querySelectorAll('[data-mode]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.mode===(paired?'deal':mode))));
    el.querySelectorAll('[data-deal-step]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.dealStep===mode)));
    if(samePlayers){
      drawChart();
      return;
    }
    const notes=[];
    if(previous&&(previous.depth!==scene.depth||previous.line[0]!==scene.line[0])&&previous.board!==scene.board){
      notes.push('這組對抗沒有 '+face(previous.board)+' 的資料，已換成 '+face(scene.board)+'。');
    }
    if(previous&&previous.board.length===scene.board.length&&!sameRoute(previous,scene)){
      notes.push('這裡沒有完全相同的行動線與尺寸，已改看 '+replay(scene).next+' 的決策。請先核對下方的行動順序。');
    }
    // Changing boards replaces the child id. Carry the exact wager only
    // between matching decisions, never the same menu index or nearby size.
    if(previous&&pinned&&menu?.from===origin&&sameRoute(previous,scene)){
      const {code,verb}=menu.current;
      price=replyChild(id,players[side].pos,code)||'';
      pinned=!!price;
      origin=id;
      if(!price)notes.push('這裡沒有收錄「'+verb+'」的回應。請重新確認這個牌局可看的尺寸。');
    }
    if(combo&&!players.some(p=>p.byClass[focus]?.some(c=>c.combo===combo))){
      notes.push(face(combo)+' 沒有可用樣本，改看 '+focus+'。');
      combo='';
    }
    if(!paired)notes.push(curveCaution(id));
    $('.eq-notice').innerHTML=inlineCards(notes.join(''));
    if(!paired)$('.eq-legend').innerHTML='<small>平均勝率</small>'+players.map(p=>`<b style="--side:${p.color}">${p.pos} ${pct(p.equity/100)}</b>`).join('');
    if(modeOnly){
      picker();
      $('.eq-hands').innerHTML=readout(players,focus,combo);
      drawChart();
      return;
    }
    $('.eq-method').textContent=curveMethod(id);
    const scenes=sceneChoices(id);
    $('.eq-controls').innerHTML=controls(id,scenes);
    $('.eq-line').innerHTML=boardInfo(id,scenes);
    $('.eq-origin').innerHTML=`<p>${inlineCards(historyText({...scene,actor:replay(scene).next}))}</p>
      <a href="#family-${scene.family}">${families[scene.family]}教學 →</a>　<a href="${scene.url}" target="_blank" rel="noreferrer">GTO Wizard 原解 ↗</a>`;
    $('[data-eq=hand]').innerHTML=classes.map(key=>
      `<option ${players.some(p=>p.byClass[key])?'':'disabled'}>${key}</option>`).join('');
    redraw();
  }
  $('input').oninput=e=>{cut=+e.target.value;threshold();};
  el.onchange=e=>{
    const control=e.target.dataset.eq;
    if(!control)return;
    playback.stop();
    if(control==='hand'){
      focus=e.target.value;combo='';
      if(!players[side].byClass[focus])side=1-side;
      redraw();
    }else{
      const next=e.target.value;
      e.target.value=id;
      changeScene(next,control==='lane'?undefined:data[id],()=>{
        $('[data-eq='+control+']')?.focus({preventScroll:true});
      });
    }
  };
  el.onclick=e=>{
    if(e.target.closest('[data-deal-play]')){playback.toggle();return}
    playback.stop();
    const step=e.target.closest('a[data-suit-to]');
    if(step){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
      e.preventDefault();
      withScene(el,step.dataset.suitTo,mode,()=>{
        id=step.dataset.suitTo;
        combo=step.pathname.split('/').at(-1);
        update();
        el.dispatchEvent(new Event('study-hand',{bubbles:true}));
        $('.eq-detail').scrollIntoView({block:'start'});
        $('.suit-choice[aria-pressed=true]')?.focus({preventScroll:true});
      });
      return;
    }
    const b=e.target.closest('button');
    if(!b||!b.closest('.spectrum')||b.closest('.eq-share'))return;
    const d=b.dataset;
    if(d.replyPrice){
      if(d.replyPrice===menu?.current.id)return;
      const before=$('.eq-share [data-link]').dataset.link;
      price=d.replyPrice;pinned=true;
      showResponses($('[data-response-pick][aria-pressed=true]')?.dataset.responsePick);
      shareChart();
      if(embedded)el.dispatchEvent(new CustomEvent('study-price',{bubbles:true,
        detail:{before,after:$('.eq-share [data-link]').dataset.link}}));
      $('.price-rows [aria-pressed=true]')?.focus({preventScroll:true});
      return;
    }
    if(d.responsePick){pickReply(b);return;}
    if('return' in d){$('.eq-graph').scrollIntoView({block:'start'});return;}
    if(d.scene){
      const fork=!!b.closest('.eq-current');
      const previous=b.closest('.eq-line')?data[id]:undefined;
      changeScene(d.scene,previous,()=>{
        if(fork||!b.isConnected&&b.hasAttribute('aria-pressed'))$('.eq-history [aria-pressed=true]')?.focus({preventScroll:true});
      });
      return;
    }
    if(d.rank){focus=d.rank;combo='';}
    if(d.pickSuit)combo=d.pickSuit;
    if('actorSide' in d)side=1-side;
    if(d.combo){combo=combo===d.combo?'':d.combo;side=+d.owner;}
    if(d.side)side=+d.side;
    if(d.mode||d.dealStep){choose(d.mode||d.dealStep);return;}
    redraw();
    if(d.pickSuit||'actorSide' in d)($('.suit-choice[aria-pressed=true]')||$('.suit-choice'))?.focus({preventScroll:true});
    if(d.rank)$('[data-rank="'+focus+'"]').focus({preventScroll:true});
    if(d.side)$('[data-side="'+side+'"]').focus({preventScroll:true});
    if(d.combo)$('[data-owner="'+side+'"][data-combo="'+d.combo+'"]').focus({preventScroll:true});
  };
  update();
}

export function spectrum(el,...preset){
  el.innerHTML=`<section class="atlas"><h1>兩家範圍的勝率分布</h1>
    <p>點選牌局中的動作，看哪些牌留下來。白圈會跟著你選的手牌移動。</p>
    <div id="demo"></div></section>`;
  return renderSpectrum(el.querySelector('#demo'),...preset);
}
