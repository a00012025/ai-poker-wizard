import {share} from './share.js';
import data from './equity.json' with {type:'json'};
import {preview} from './families.js';
import {families} from './flops.js';
import {chartColors,plot} from './particles.js';
import {shapes} from './postcombo.js';
import {boardText as face,inlineCards,optionCards,describe,events,historyText} from './notation.js';

const ranks='AKQJT98765432';
export function handClass([a,s,b,t]){
  return a===b?a+b:((ranks.indexOf(a)<ranks.indexOf(b)?a+b:b+a)+(s===t?'s':'o'));
}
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

const scenes=Object.entries(data);
const initial='c30-BTN-Ks7s2s';
const type=n=>['','','SRP','3bet','4bet'][1+n.line[0].split('-').filter(a=>a.startsWith('R')).length];
const matchup=n=>[n.depth+'bb',Object.keys(n.players).join(' × '),type(n)].join(' · ');
const groups=new Map();
for(const entry of scenes){
  const name=matchup(entry[1]);
  if(!groups.has(name))groups.set(name,[]);
  groups.get(name).push(entry);
}
const pct=n=>(n*100).toFixed(1)+'%';
function deal(series,colors=[]){
  return Object.entries(series.players).map(([pos,player],i)=>{
    const list=points(player.rows);
    const byClass={};
    for(const p of list)(byClass[p.key]??=[]).push(p);
    return {list,byClass,pos,equity:player.equity,...colors[i],bins:distribution(list)};
  });
}

const classes=[...ranks].flatMap((a,i)=>[...ranks].map((b,j)=>i===j?a+b:i<j?a+b+'s':b+a+'o'));
function aggregate(list=[]){
  const w=list.reduce((sum,p)=>sum+p.w,0);
  const equity=w?list.reduce((sum,p)=>sum+p.w*p.eq,0)/w:0;
  return {w,equity};
}
function range(player,focus){
  return classes.map(key=>{
    const {w,equity}=aggregate(player.byClass[key]);
    const reach=w/(key.length===2?600:key.endsWith('s')?400:1200);
    const desc=w?equity.toFixed(1)+'% · '+(w/100).toFixed(2)+' 組':'未到達或無樣本';
    const style=`--strength:${8+equity*.31}%;--reach:${Math.min(100,100*reach)}%`;
    return `<button style="${style}" data-rank="${key}" aria-pressed="${focus===key}" title="${key} · ${desc}" aria-label="${key} · ${desc}" ${w?'':'disabled'}>${key}</button>`;
  }).join('');
}

function readout(players,focus,combo){
  return players.map(({pos,byClass,color},i)=>{
    const list=byClass[focus]||[];
    const {w,equity}=aggregate(list);
    const selected=list.find(p=>p.combo===combo);
    const value=combo?selected?.eq:equity.toFixed(1);
    const title=`<strong>${pos}　${combo?inlineCards(face(combo)):focus}</strong>`;
    const count=selected?'到達權重約 '+selected.w+'%':'約 '+(w/100).toFixed(2)+' 組';
    const summary=value!=null&&w?`<b>${value}%</b><small>${count}</small>`:'<small>無可用樣本</small>';
    return `<div style="--side:${color}"><div class="eq-class">${title}${summary}</div>
      <div class="combos">${list.map(p=>`<button data-combo="${p.combo}" data-owner="${i}" aria-pressed="${p.combo===combo}" title="到達權重約 ${p.w}%">${inlineCards(face(p.combo))} <b>${p.eq}%</b></button>`).join('')}</div></div>`;
  }).join('');
}
const tailMass=(player,cut)=>player.list.reduce((s,p)=>p.eq>=cut?s+p.p:s,0);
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
  if(x.flush!==y.flush)return (x.flush?'前者':'後者')+'已經成花，想取價還要看對手剩下哪些小同花。';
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
    return first+`${name} 沒進這一段。考慮打大底池時，先比較它和 ${a.pos} 的 ${strong} 能向哪些牌取價。`;
  }
  return first+name+(active.every(p=>p.eq>=cut)?
    ' 也在這一段，想打大底池得先找到願意跟注的次強牌。':
    ' 只有部分花色達到門檻，面對加注時要分開評估。');
}

function actionHint(active){
  const {equity}=aggregate(active);
  if(equity>=65)return '想下注取價，先看更差的牌願意跟多大的注。';
  if(equity<=35)return '想拿這手牌詐唬，還得看擋到的是跟注牌還是棄牌。';
  return '考慮下注前，先看哪些更差的牌會跟，哪些更好的牌會棄。';
}

export function equityInsight(id,key,cut,side='0',combo='',players=deal(data[id])){
  const holding=combo?face(combo):key;
  const has=p=>p.byClass[key]?.some(row=>!combo||row.combo===combo);
  const hero=has(players[side])?players[side]:players.find(has);
  if(!hero)return `兩家都沒有 ${holding} 的樣本。先確認公牌有沒有用掉底牌，再看前面的行動會不會把這手牌篩掉。`;
  const opponent=players.find(p=>p!==hero);
  const upper=cut>=50;
  const target=opponent.list.filter(p=>(p.eq>=cut)===upper);
  const region='勝率'+(upper?'達 ':'低於 ')+cut+'% 的牌';
  const band=opponent.pos+' '+region;
  const active=hero.byClass[key].filter(p=>!combo||p.combo===combo);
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
  if(Math.abs(after-before)<.01)return result+'扣掉所有衝突組合，這段牌的占比變化不到一個百分點。'+actionHint(active);
  const reason=after>before?'其他牌被擋掉的比例更高':'這一段被擋掉的比例比其他牌高';
  return result+`${reason}，所以這段牌在 ${opponent.pos} 範圍裡的占比從 ${pct(before)} ${after>before?'升':'降'}到 ${pct(after)}。`;
}

// Keep the exact board when possible, then the same flop before trying a different one.
export function sceneChoices(id){
  const scene=data[id];
  const matches=Array.from(groups,([label,group])=>{
    const same=group.find(([,n])=>n.board===scene.board)
      ||group.find(([,n])=>n.board===scene.board.slice(0,6))
      ||group[0];
    return {label,id:same[0]};
  });
  const boards=groups.get(matchup(scene)).map(([id,n])=>({
    id,label:(n.board.length===6?'Flop　':'Turn　')+face(n.board),
  }));
  return {matches,boards};
}

function controls(id){
  const {matches,boards}=sceneChoices(id);
  const select=(name,label,options)=>`<label>${label}<select data-eq="${name}" aria-label="${label}">
    ${options.map(o=>`<option value="${o.id}" ${id===o.id?'selected':''}>${optionCards(o.label)}</option>`).join('')}
    </select></label>`;
  return select('match','位置與底池',matches)+select('board','公牌',boards);
}

function boardInfo(id){
  const scene=data[id];
  const key=scene.board.slice(0,6);
  const twins=scenes.filter(([k,n])=>k!==id&&matchup(n)===matchup(scene)&&
    (n.board.startsWith(key)||n.board.replace(/[cdhs]/g,'')===scene.board.replace(/[cdhs]/g,'')));
  const choices=twins.map(([k,n])=>{
    const turn=n.board.length>6;
    const text=turn?'轉牌 '+face(n.board.slice(6)):n.board===key?'回到翻牌':'換成 '+face(n.board);
    return `<button data-scene="${k}">${inlineCards(text)}</button>`;
  });
  const prior=events(scene).filter(e=>e.street===1).map(describe);
  return `<div class="mini">${preview(scene.board)}</div>
    <div class="eq-alternates"><span>${families[scene.family]} · ${scene.mode}</span>${choices.join('')}</div>
    ${scene.line[1]?`<small>翻牌　${prior.join(' → ')}</small>`:''}`;
}

export function equityPath(id,key,cut,mode='curve',side='0',combo=''){
  if(!Object.hasOwn(data,id)||!classes.includes(key)||!/^(0|[1-9][0-9]?|100)$/.test(cut)||
    !['curve','bins'].includes(mode)||!['0','1',0,1].includes(side))return null;
  const path=['equity',id,key,cut];
  if(mode!=='curve'||+side||combo)path.push(mode,side);
  if(combo){
    if(!Object.values(data[id].players).some(p=>p.rows.some(([s])=>s===combo&&handClass(s)===key)))return null;
    path.push(combo);
  }
  return path.join('/');
}

function shell(mode,cut){
  return `<section class="spectrum">
    <div class="eq-top"><div class="eq-controls"></div><div class="eq-line"></div></div>
    <div role="status" class="eq-notice"></div>
    <div class="eq-insight"></div>
    <div class="spectrum-layout">
      <div class="eq-graph">
        <div class="eq-toggle"><button data-mode="curve" aria-pressed="${mode==='curve'}">權益曲線</button><button data-mode="bins" aria-pressed="${mode==='bins'}">分布直方圖</button></div>
        <div class="eq-legend"></div>
        <canvas role="img"></canvas>
        <div class="cursor-tip"></div>
        <label>勝率門檻 <input type="range" min="0" max="100" step="1" value="${cut}"><output></output></label>
        <small>勝率達到門檻的手牌，占各自範圍的比例</small>
        <div class="tail-panel"></div>
      </div>
      <div class="eq-picker">
        <div class="eq-head"><div class="eq-sides"></div><select aria-label="手牌" data-eq="hand"></select></div>
        <div class="eq-cells"></div>
        <small>底色越亮，勝率越高。底線越長，留下的組合越多。灰格無樣本。右上同花，左下不同花。</small>
      </div>
    </div>
    <div class="eq-detail">
      <strong>同一手牌，換個花色</strong>
      <small>點選一組底牌，在圖上追蹤它的位置。再點一次回到平均勝率。</small>
      <div class="eq-hands"></div>
      <button data-return>回到權益圖 ↑</button>
    </div>
    <details><summary>怎麼讀這張圖？</summary>
      <p>每一個點是一組實際花色。橫軸把各家從最低到最高 equity 排列，每組占的寬度按到達這個決策的權重計算。縱軸是它對另一家當前範圍的 equity，含平分底池。兩條曲線在同一個百分位上的組合不一定會互相對打。</p>
      <p>直方圖把 equity 每 10 個百分點分一組，比較兩邊有多少範圍落在裡面。最後一組含 100%。調整門檻只改變你觀察的區段，不會改變對手範圍或重新求解。80% 是方便比較的門檻，不能直接當作 nuts。</p>
      <p>圖上方先固定每組牌原本的勝率，再看對手落在指定區間的牌裡，有多少組和你手上的牌衝突。門檻設在 50% 以上時看達標的牌，低於 50% 時改看門檻下方。比較花色時會挑出阻擋比例差距大的兩組，其餘情況按到達權重平均。這些牌面對下注會不會繼續，還要另外查行動策略。</p>
      <p>整體數字取 GTOW 原始 total equity。個別花色的 equity 與到達權重取整至 1%，排除權重低於 0.5% 的組合及與公牌衝突的牌。圖形與尾端占比使用這批近似點，和整體 equity 的加權方式可能略有差異。換 Turn 還會帶入前一街的行動篩選。</p>
      <div class="eq-origin"></div>
    </details>
    <div class="eq-share"></div>
  </section>`;
}

export function renderSpectrum(el,start=initial,focus='QQ',initialCut=80,mode='curve',initialSide='0',combo=''){
  if(!equityPath(start,focus,initialCut,mode,initialSide,combo)){
    el.textContent='這個牌面或手牌組合沒有可用資料。';
    return;
  }
  let id=start,side=+initialSide,cut=Number(initialCut),players;
  el.innerHTML=shell(mode,cut);
  const $=q=>el.querySelector(q);
  const theme=chartColors($('canvas'));
  const graph=plot($('canvas'),$('.cursor-tip'),point=>{
    focus=point.key;combo=point.combo;side=point.side;
    redraw();
  },theme);
  function threshold(){
    $('output').textContent=cut+'%';
    $('.tail-panel').innerHTML=comparison(players,cut);
    $('.eq-insight').innerHTML=inlineCards(equityInsight(id,focus,cut,side,combo,players));
    const path=equityPath(id,focus,cut,mode,side,combo);
    $('.eq-share').innerHTML=path?share(path):'';
    graph(players,mode,focus,combo,cut);
  }
  function redraw(){
    $('.eq-sides').innerHTML=players.map((p,i)=>`<button data-side="${i}" aria-pressed="${side===i}" style="--side:${p.color}">${p.pos}</button>`).join('');
    $('.eq-cells').innerHTML=range(players[side],focus);
    $('.eq-picker').style.setProperty('--side',players[side].color);
    $('[data-eq=hand]').value=focus;
    $('.eq-hands').innerHTML=readout(players,focus,combo);
    $('canvas').setAttribute('aria-label',mode==='bins'?'每 10 個百分點勝率區間的範圍占比':'兩家按到達權重排序的手牌勝率');
    threshold();
  }
  function update(previous){
    const scene=data[id];
    players=deal(scene,theme.sides);
    const notes=[];
    if(previous&&matchup(previous)!==matchup(scene)&&previous.board!==scene.board){
      notes.push('這組對抗沒有 '+face(previous.board)+' 的資料，已換成 '+face(scene.board)+'。');
    }
    if(combo&&!players.some(p=>p.byClass[focus]?.some(c=>c.combo===combo))){
      notes.push(face(combo)+' 沒有可用樣本，改看 '+focus+'。');
      combo='';
    }
    $('.eq-notice').innerHTML=inlineCards(notes.join(''));
    $('.eq-controls').innerHTML=controls(id);
    $('.eq-line').innerHTML=boardInfo(id);
    $('.eq-legend').innerHTML='<small>整體勝率</small>'+players.map(p=>`<b style="--side:${p.color}">${p.pos} ${p.equity}%</b>`).join('');
    $('.eq-origin').innerHTML=`<p>${inlineCards(historyText({...scene,actor:players[1].pos}))}</p>
      <a href="#family-${scene.family}">${families[scene.family]}教學 →</a>　<a href="${scene.url}" target="_blank" rel="noreferrer">GTO Wizard 原解 ↗</a>`;
    $('[data-eq=hand]').innerHTML=classes.map(key=>
      `<option ${players.some(p=>p.byClass[key])?'':'disabled'}>${key}</option>`).join('');
    redraw();
  }
  $('input').oninput=e=>{cut=+e.target.value;threshold();};
  el.onchange=e=>{
    const control=e.target.dataset.eq;
    if(!control)return;
    if(control==='hand'){
      focus=e.target.value;combo='';
      if(!players[side].byClass[focus])side=1-side;
      redraw();
    }else{
      const previous=data[id];
      id=e.target.value;update(previous);
      $('[data-eq='+control+']').focus({preventScroll:true});
    }
  };
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.closest('.eq-share'))return;
    const d=b.dataset;
    if('return' in d){$('.eq-graph').scrollIntoView({block:'start'});return;}
    if(d.scene){id=d.scene;update();return;}
    if(d.rank){focus=d.rank;combo='';}
    if(d.combo){combo=combo===d.combo?'':d.combo;side=+d.owner;}
    if(d.side)side=+d.side;
    if(d.mode){
      mode=d.mode;
      el.querySelectorAll('[data-mode]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    }
    redraw();
    if(d.rank)$('[data-rank="'+focus+'"]').focus({preventScroll:true});
    if(d.side)$('[data-side="'+side+'"]').focus({preventScroll:true});
    if(d.combo)$('[data-owner="'+side+'"][data-combo="'+d.combo+'"]').focus({preventScroll:true});
  };
  update();
}

export function spectrum(el,...preset){
  el.innerHTML=`<section class="atlas"><h1>兩家範圍的勝率分布</h1>
    <p>選一手牌，再換張公牌。跟著白圈看勝率怎麼變，再看這手牌擋掉對方哪些組合。</p>
    <div id="demo"></div></section>`;
  renderSpectrum(el.querySelector('#demo'),...preset);
}
