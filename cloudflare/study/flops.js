import {flopCss} from './flop-style.js';
import {share} from './share.js';
import {boardText,inlineCards} from './notation.js';
import reports from "./flops-data.json" with {type:"json"};

const positions = ["UTG","UTG+1","LJ","HJ","CO","BTN"];
const depths = [20,30,50];
export const families = {
  trips:"三條", pairHigh:"高疊對", pairLow:"低疊對", mono:"三同花",
  run:"三連", gap1:"單缺口", gap2:"雙缺口", broad:"多高張",
  aceDry:"單 A 彩虹", aceWet:"單 A 兩同花", king:"單 K / Q", jack:"單 J / T", small:"低張散面",
};
const textures = {
  all:"全牌面", rainbow:"彩虹", two:"兩同花", mono:"三同花",
  A:"A 高", KQ:"K / Q 高", JT:"J / T 高", low:"9 高以下",
  paired:"一對", trips:"三條", straight:"可成順", other:"無對無順",
};
const metricNames = {bet:"總下注",small:"小注 ≤40% pot",eq:"Equity"};
const get = (depth, pos, role) => reports[depth+"-"+pos+"-"+role];
const pct = n => n.toFixed(2)+"%";
function cards(board) {
  return board.match(/../g).map(([r,s]) =>
    `<i class="ink-${s}">${r}${boardText(s)}</i>`).join("");
}

function control(key, value, text, selected) {
  return `<button type="button" data-${key}="${value}" aria-pressed="${selected}">${text}</button>`;
}

const shortPct = n => n>0 && n<.05 ? '＜0.1%' : n<100 && n>99.95 ? '＞99.9%' : +n.toFixed(1)+'%';
const titleOf = s => (s.mode==='families'?families:textures)[s.texture];
const decision = s => s.role==='ip'?'BB 過牌後 '+s.pos+' 下注':'BB 對 '+s.pos+' 領打';
const captions = {bet:'下注率',small:'小注率',eq:'範圍 equity'};

function explanation({metric,texture},g,all){
  if(texture==='all')return '把全牌面的平均當作基準。選一組牌面，看看同樣兩家交手，哪些牌面上的策略差異最大。';
  const delta=+(g[metric]-all[metric]).toFixed(2);
  const change=Math.abs(delta)<.05?'和全部翻牌的平均相差不到 0.05 個百分點。':
    `比全部翻牌的平均${delta>0?'高':'低'} ${+Math.abs(delta).toFixed(1)} 個百分點。`;
  const small=g.small-all.small;
  const large=g.bet-all.bet-small;
  if(metric==='small'){
    return change+(g.bet>0?`只看這組有下注的牌，約 ${shortPct(100*g.small/g.bet)} 用四成池以內的小注。`:'整組平均下注率接近零，無法比較各種尺寸的占比。');
  }
  if(metric==='eq'){
    if(Math.abs(g.bet-all.bet)<.1)return change+'這組的總下注率則與全部翻牌相近。';
    return change+`這組的總下注率${(g.bet-all.bet)*delta<0?'反而':'則'}比較${g.bet>all.bet?'高':'低'}。可以切到下注率，對照兩種排序。`;
  }
  if(small>.1&&large<-.1)return change+'小注變多，超過四成池的下注卻變少。';
  if(small<-.1&&large>.1)return change+'小注變少，超過四成池的下注卻變多。';
  if(Math.abs(delta)<.1)return change+'再比較組內的極端牌面，看看平均背後的差距。';
  return change+`變化較大的是${Math.abs(small)>Math.abs(large)?'四成池以內的小注':'超過四成池的下注'}。`;
}

function studyCaption(s){
  const {size}=get(s.depth,s.pos,s.role);
  return `${s.depth}bb，${s.pos} 開到 ${size}bb，只有 BB 跟。${s.role==='ip'?'BB 過牌，輪到 '+s.pos+'。':'翻牌由 BB 先行。'}`;
}

function controls(s){
  const fields=[
    ['role','行動者',[['ip','開池者 c-bet'],['bb','BB 領打']]],
    ['mode','分類',[['families','13 組牌面'],['cuts','按特徵看']]],
    ['metric','指標',[['bet','下注率'],['small','小注率'],['eq','Equity']]]
  ];
  const switches=fields.map(([key,label,choices])=>
    `<div class="fr-tabs" role="group" aria-label="${label}">${choices.map(([k,t])=>control(key,k,t,s[key]===k)).join('')}</div>`);
  return `<div class="fr-controls">
    <div class="fr-line"><label>開池 <select data-seat aria-label="開池位置">${positions.map(p=>
      `<option ${s.pos===p?'selected':''}>${p}</option>`).join('')}</select></label>
      <div class="fr-tabs" role="group" aria-label="碼量">${depths.map(d=>control('depth',d,d+'bb',d===s.depth)).join('')}</div>
    </div>
    ${switches.join('')}
  </div>`;
}

function overview(s){
  const entry=get(s.depth,s.pos,s.role);
  const {all}=entry.groups,g=entry.groups[s.texture];
  const {metric}=s;
  const actor=s.role==='ip'?s.pos:'BB';
  const pairs=metric==='eq'?
    [[actor,g.eq],[s.role==='ip'?'BB':s.pos,100-g.eq]]:
    [['小注',g.small],['大注',g.bet-g.small],['過牌',100-g.bet]];
  const progress=pairs.map(([,v])=>`<b style="width:${v}%"></b>`).join('');
  const source=entry.url.replace('BOARD',g.board).replaceAll('&','&amp;');
  return `<section class="fr-overview" data-measure="${metric}" aria-live="polite" tabindex="-1">
    <div class="fr-heading">
      <div><h3>${titleOf(s)}</h3><small>${g.n.toLocaleString('en-US')} 類 · ${g.count.toLocaleString('en-US')} 種翻牌</small></div>
      <a class="fr-hand" title="點代表牌面看原解" href="${source}" target="_blank" rel="noopener noreferrer" aria-label="代表牌面 ${boardText(g.board)}，前往 GTO Wizard 原解">${cards(g.board)}</a>
    </div>
    <div class="fr-reading" data-reading="${g[metric]}" data-baseline="${all[metric]}">
      <div><small>${actor} ${captions[metric]}</small><strong>${shortPct(g[metric])}</strong></div>
      ${s.texture==='all'?'':`<span>全部翻牌 ${shortPct(all[metric])}</span>`}
    </div>
    <p>${explanation(s,g,all)}</p>
    <div class="fr-stack" aria-hidden="true">${progress}</div>
    <div class="fr-key">${pairs.map(([label,v])=>`<span>${label} ${shortPct(v)}</span>`).join('')}</div>
    <small>${metric==='eq'?'依雙方到達這一步的範圍計算，假設一路攤牌。':'小注至多四成池，分母是整個範圍。'}</small>
    ${families[s.texture]&&s.texture!==s.familyKey?`<a class="fr-learn" href="#family-${s.texture}">${s.depth===30&&s.pos==='BTN'&&s.role==='ip'?'':'改看 '}30bb，BB 過牌後 BTN 怎麼打？&nbsp;→</a>`:''}
  </section>`;
}

const cuts=[
  ['全部',['all']],['依花色',['rainbow','two','mono']],
  ['依最高牌',['A','KQ','JT','low']],['依點數結構',['paired','trips','straight','other']]
];

function rowButton(key,value,name,v,active,max=100,baseline){
  const reference=baseline===undefined?'':`<i style="left:${baseline*100/max}%"></i>`;
  return `<button type="button" data-${key}="${value}" aria-pressed="${active}">
    <span>${name}</span>
    <span class="fr-track" aria-hidden="true"><b style="width:${v*100/max}%"></b>${reference}</span>
    <span>${shortPct(v)}</span></button>`;
}

function ranking(s){
  const {groups}=get(s.depth,s.pos,s.role);
  const labels=s.mode==='families'?families:textures;
  const value=k=>groups[k][s.metric];
  const baseline=value('all');
  const high=Math.max(baseline,...Object.keys(labels).map(value));
  // BB's lead rate can be below 1% across most boards. Show the actual scale.
  const max=high<=25?Math.max(5,Math.ceil(high/5)*5):100;
  const series=s.mode==='families'?[['',Object.keys(labels)]]:cuts;
  const sections=series.map(([name,keys])=>{
    const rows=[...keys].sort((a,b)=>value(b)-value(a)).map(key=>
      `<tr><td>${rowButton('cell',s.pos+':'+key,labels[key],value(key),s.texture===key,max,baseline)}</td></tr>`
    ).join('');
    return `<tbody>${name&&name!=='全部'?`<tr><th scope="rowgroup">${name}</th></tr>`:''}${rows}</tbody>`;
  });
  return `<section class="fr-ranking">
    <h3>${s.mode==='families'?'比較 13 組牌面':'按特徵比較'} · ${captions[s.metric]}</h3>
    <small>${s.mode==='families'?'每張翻牌只分到一組。':'不同分類會重疊。'}點選一組看差異。</small>
    <div class="fr-axis"><span>0%</span><span>全部翻牌 ${shortPct(baseline)}</span><span>${max}%</span></div>
    <table aria-label="${decision(s)} · ${captions[s.metric]}">${sections.join('')}</table>
  </section>`;
}

function comparisons(s){
  const row=(key,d,p)=>rowButton(key,key==='pos'?p:d,key==='pos'?p:d+'bb',
    get(d,p,s.role).groups[s.texture][s.metric],d===s.depth&&p===s.pos);
  return `<details class="fr-comparison" data-part="cross">
    <summary>換位置或碼量 · ${captions[s.metric]}</summary>
    <h4>${s.depth}bb，換開池位置</h4>
    ${positions.map(p=>row('pos',s.depth,p)).join('')}
    <h4>${s.pos} 開池，換碼量</h4>
    ${depths.map(d=>row('depth',d,s.pos)).join('')}
    <small>每列都看${titleOf(s)}。換碼量也會改變開池尺寸和翻前範圍。</small>
  </details>`;
}

function examples(s,entry,g){
  const rows=[['最低',g.min],['近平均',{board:g.board,bet:g.exampleBet}],['最高',g.max]];
  return `<details data-part="examples" class="fr-examples">
    <summary>同一組內，哪張面下注最多？</summary>
    <small>${decision(s)}的比例。點牌面看 GTO Wizard 原解。</small>
    ${rows.map(([label,x])=>
      `<a href="${entry.url.replace('BOARD',x.board).replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">
        <span>${label}</span><span class="fr-hand">${cards(x.board)}</span><span>${pct(x.bet)} ↗</span></a>`
    ).join('')}
    <p>把最低和最高的兩張面放在一起。哪些手牌只在其中一面能做成強牌或有強聽牌？</p>
  </details>`;
}

function detail(s){
  const entry=get(s.depth,s.pos,s.role);
  const g=entry.groups[s.texture];
  const exact=[['總下注',g.bet],['小注',g.small],['超過四成池',g.bet-g.small],['過牌',100-g.bet],['Equity',g.eq]];
  const next=families[s.texture]||s.texture==='all';
  return `<div class="fr-more">
    ${examples(s,entry,g)}
    ${comparisons(s)}
    <details data-part="exact"><summary>精確數值與 EV</summary>
      <dl>${exact.map(([key,v])=>`<dt>${key}</dt><dd>${pct(v)}</dd>`).join('')}
        <dt>EV</dt><dd>${g.ev.toFixed(3)}bb</dd></dl>
      <small>超過四成池的下注包含全下。報表沒有另外拆出全下率。EV 是行動者在這組牌面的範圍平均。</small>
    </details>
    ${next?`<a class="fr-learn" href="#matchups/${s.depth}/SRP/${s.pos}/BB/${s.role==='bb'?'oop':'ip'}/${s.texture}">保留牌面，換底池比較 →</a>`:''}
    ${share(flopPath(s))}
  </div>`;
}

function reveal() {
  const {mono,rainbow} = get(30,"BTN","ip").groups;
  return `<p>30bb 時，BTN 的平均 equity 從彩虹面的 ${pct(rainbow.eq)} 降到三同花的 ${pct(mono.eq)}，c-bet 頻率卻從 ${pct(rainbow.bet)} 升到 ${pct(mono.bet)}。</p>
    <p>多出來的下注用在哪個尺寸？四成池以內的小注，從彩虹面的 ${pct(rainbow.small)} 增加到三同花的 ${pct(mono.small)}。超過四成池的下注卻從 ${pct(rainbow.bet-rainbow.small)} 降到 ${pct(mono.bet-mono.small)}。所以三同花雖然打得更頻繁，大注反而用得更少。</p>
    `;
}

function lesson() {
  const {low,A} = get(30,"BTN","ip").groups;
  const bb = get(30,"BTN","bb").groups;
  return `<h3>K❤️7❤️3❤️ 上拿 AQ，帶不帶紅心差多少？</h3><p>A❤️Q☘️ 跟 A♠️Q☘️ 現在都是 A 高。A❤️Q☘️ 再來一張紅心就能做出最大的同花，還擋住 BB 所有帶 A❤️ 的成花。A♠️Q☘️ 被過牌加注，既沒擋住這批強牌，又不能靠轉牌一張紅心反超。要比較兩手牌的下注頻率，可以打開這一面的原解，分別看帶 A❤️ 和不帶 A❤️ 的 AQ。</p>
    <p>彩虹面可能有疊對，三同花不可能有。想單獨比較花色的影響，可以把 K❤️7❤️3❤️ 換成 K❤️7🔷3☘️，讓三張牌的點數維持不變。</p>
    <h3>換到大盲，什麼時候該先向高張收錢？</h3>
    <p>同樣是 30bb，BB 過牌後，BTN 在 A 高面平均下注 ${pct(A.bet)}，9 高以下只打 ${pct(low.bet)}。如果 BB 拿一對，想靠過牌加注打掉兩張高牌，碰到後一組就更常遇到 BTN 跟著過牌，免費看轉牌。</p>
    <p>回頭看 BB 的第一個行動，A 高面領打 ${pct(bb.A.bet)}，9 高以下則是 ${pct(bb.low.bet)}。在低張面先打小注，有機會讓兩張高牌付錢或放棄追牌。實戰拿到底對，還得看對手會拿哪些高張過牌、哪些面對小注願意蓋，才能判斷搶先下注有沒有好處。</p>`;
}

export function flopPreset(parts){
  if(!Array.isArray(parts)||parts.length!==7||!parts.every(p=>typeof p==='string'))return null;
  const [kind,d,pos,role,mode,texture,metric]=parts;
  if(kind!=='flop'||!depths.some(n=>String(n)===d)||!positions.includes(pos))return null;
  if(!['ip','bb'].includes(role)||!['families','cuts'].includes(mode))return null;
  if(!Object.hasOwn(mode==='families'?families:textures,texture)||!Object.hasOwn(metricNames,metric))return null;
  return {depth:+d,pos,role,mode,texture,metric};
}

function flopPath({depth,pos,role,mode,texture,metric}){
  return ['flop',depth,pos,role,mode,texture,metric].join('/');
}

function markdown(head,rows){
  return [head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
}

export function flopText(parts){
  const s=flopPreset(parts);
  if(!s)return null;
  const {depth,pos,role,mode,texture,metric}=s;
  const entry=get(depth,pos,role);
  const g=entry.groups[texture];
  const labels=mode==='families'?families:textures;
  const actor=decision(s);
  const matrixRows=Object.entries(labels).map(([k,label])=>{
    const {n,count}=entry.groups[k];
    return [label,n,count,...positions.map(p=>pct(get(depth,p,role).groups[k][metric]))];
  });
  const lines=depths.map(d=>{
    const report=get(d,pos,role),group=report.groups[texture];
    return [d+'bb',report.size+'bb',pct(group.bet),pct(group.small),
      pct(group.bet-group.small),pct(100-group.bet),pct(group.eq),group.ev.toFixed(3)];
  });
  const examples=[['最低',g.min],['最接近平均',{board:g.board,bet:g.exampleBet}],['最高',g.max]];
  return [
    `# 翻牌報表 · ${labels[texture]} · ${depth}bb ${pos} 對 BB · ${actor}`,
    `GTO Wizard MTT ChipEV 八人等碼，前注合計 1bb。${pos} 開到 ${entry.size}bb，BB 跟注，單加注底池，翻後單挑。這組牌面有 ${g.n.toLocaleString('en-US')} 類、${g.count.toLocaleString('en-US')} 種實體翻牌。`,
    explanation(s,g,entry.groups.all),
    `## ${depth}bb 各開池位置 · ${metricNames[metric]}`,
    (role==='bb'?'每欄都看 BB 面對該位置開池時，翻牌第一個行動的策略。':'每欄是開池者看到 BB 過牌後的決策。')+
      (mode==='families'?'13 組互斥，依序優先歸入三條、疊對、三同花、可成順、高張及其餘類別。':'交叉切面按花色、最高牌和點數結構分別統計。同一面會出現在不同分類下，不能跨分類相加。'),
    markdown(['牌面','類數','實體數',...positions],matrixRows),
    `## 固定 ${pos} 對 BB，對照不同碼量的${labels[texture]}策略`,
    markdown(['等碼','開池','下注','小注','其餘下注','過牌','Equity','EV bb'],lines),
    '小注指底池 40% 以內的下注，已經計入總下注。其餘下注包含全下，報表未另列全下率。各行動比例都以走到這一步的完整範圍為分母。換碼量時，開池尺寸和翻前範圍也會變。EV 是行動者整個範圍的期望值。要算單手牌選錯行動的損失，得比較該手牌各行動的 EV。',
    `## ${depth}bb 的組內下注率例子`,
    markdown(['相對位置','牌面','總下注','來源'],examples.map(([name,x])=>[
      name,boardText(x.board),pct(x.bet),'[GTO Wizard 原解]('+entry.url.replace('BOARD',x.board)+')'
    ])),
    '每份完整報表用 1,755 類翻牌按花色組合數還原 22,100 種等權翻牌，未額外按翻前手牌移除或 BB 過牌率加權。BB 領打和 IP 下注位於不同決策點，不能直接相加。小於 0.005% 的頻率可能顯示為 0.00%。',
    '[互動翻牌報表](https://ai-poker-wizard.app/study/'+flopPath(s)+')'
  ].join('\n\n');
}

function method(){
  return `<details data-part="method"><summary>統計怎麼算？</summary>
    <p>GTO Wizard MTT ChipEV 8 人等碼，前注合計 1bb。20bb 採用最小加注開池的策略，開到 2bb。30bb 開到 2.1bb，50bb 開到 2.3bb。換碼量時，開池尺寸、後手與底池的比值（SPR）和翻前範圍都會變，不能把差異全歸因於後手。</p>
    <p>每份報表涵蓋完整的 1,755 類翻牌，依花色組合數還原成 22,100 種等權翻牌。沒有另外按翻前手牌擋住哪些公牌，或 BB 在各面過牌的機率調整權重。BB 領打和 IP 面對過牌下注是兩個決策，頻率不能直接相加。EV 指行動者當下整個範圍的期望值。要看選錯動作損失多少 bb，得比較同一手牌各行動的 EV。</p>
    <p>13 組互斥分類依序比對，第一個符合就停止。先取三條、TT 以上疊對、99 以下疊對，再取三同花。其餘點數若落在連續 3、4、5 格內，分別叫三連、單缺口、雙缺口，A 能當 1 或 14。接著取至少兩張 T 以上的牌面。剩下按最高牌分組，單 A 再按花色拆分。</p>
    <p>交叉切面則是花色、最高牌、點數結構各自分組。可成順表示不重複的三個點數能用兩張底牌補成順，含 A2345。分組之間有交集，單一維度內才可加總樣本。小於 0.005% 可能顯示為 0.00%。</p>
  </details>`;
}

function explore(state){
  return `<header>
    <small><span>單加注底池　·　</span>八人等碼　·　ChipEV</small>
    <h2>翻牌報表</h2>
  </header>
  <div class="fr-grid">
    ${controls(state)}
    <p class="fr-caption">${studyCaption(state)}</p>
    ${overview(state)}
    ${ranking(state)}
    ${detail(state)}
  </div>`;
}

export function renderFlops(el,familyKey,parts){
  const preset=flopPreset(parts);
  const texture=Object.hasOwn(families,familyKey)?familyKey:'mono';
  const state=preset||{depth:30,pos:'BTN',mode:'families',texture,role:'ip',metric:'bet',familyKey};
  function paint(){
    const opened=Array.from(el.querySelectorAll?.('[data-part][open]')||[],t=>t.dataset.part);
    const body=`${explore(state)}
      <details data-part="lesson"><summary>30bb，BTN 為什麼在三同花比彩虹面更常下注？</summary>${reveal()}${inlineCards(lesson())}</details>
      ${method()}`;
    el.innerHTML=`<style>${flopCss}</style><section class="fr-lab">${body}</section>`;
    for(const id of opened)el.querySelector(`[data-part="${id}"]`).open=true;
  }
  paint();
  el.onchange=event=>{
    const seat=event.target;
    if(!seat.matches('[data-seat]')||!positions.includes(seat.value))return;
    state.pos=seat.value;
    paint();
    el.querySelector('[data-seat]').focus({preventScroll:true});
  };
  el.onclick=event=>{
    const button=event.target.closest('button');
    if(!button||button.dataset.copy||button.dataset.link)return;
    const {mode,cell,depth,role,metric,pos}=button.dataset;
    if(mode){
      state.mode=mode;
      if(!Object.hasOwn(mode==='families'?families:textures,state.texture))state.texture='mono';
    }
    if(cell)[state.pos,state.texture]=cell.split(':');
    if(depth)state.depth=+depth;
    if(pos)state.pos=pos;
    if(role)state.role=role;
    if(metric)state.metric=metric;
    const compare=button.closest?.('.fr-comparison');
    paint();
    if(!button.attributes)return;
    const result=el.querySelector('.fr-overview');
    if(cell&&result.getBoundingClientRect().top<0){
      result.focus({preventScroll:true});
      result.scrollIntoView({block:'nearest'});
      return;
    }
    const attr=Array.from(button.attributes).find(a=>a.name.startsWith('data-'));
    if(attr)el.querySelector(`${compare?'.fr-comparison ':''}[${attr.name}="${attr.value}"]`)?.focus({preventScroll:true});
  };
}
