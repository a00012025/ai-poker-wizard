import {flopCss} from './flop-style.js';
import {share} from './share.js';
import {boardText,inlineCards} from './notation.js';
import {percent as shortPct} from './comparison-insights.js';
import {fineRate,rareRaiseNote} from './report-warning.js';
import {depths,positions,get,captions,comparison,studyCaption,boardExamples,exampleNote,turnSizing} from './flop-comparison.js';

export const families = {
  trips:"三條", pairHigh:"高疊牌面", pairLow:"低疊牌面", mono:"同花面",
  run:"三連", gap1:"單缺口", gap2:"雙缺口", broad:"多高張",
  aceDry:"單 A 彩虹", aceWet:"單 A 聽花面", king:"單 K / Q", jack:"單 J / T", small:"低張散面",
};
export const textures = {
  all:"全牌面", rainbow:"彩虹", two:"聽花面", mono:"同花面",
  A:"A high", KQ:"K / Q high", JT:"J / T high", low:"9 高以下",
  paired:"一對", trips:"三條", straight:"可成順", other:"無對無順",
};
// Every family is a subset of its selected feature. For the reverse jump
// prefer the family the reader was studying before widening the filter.
const featureFor={
  trips:'trips',pairHigh:'paired',pairLow:'paired',mono:'mono',run:'straight',gap1:'straight',
  gap2:'straight',broad:'other',aceDry:'A',aceWet:'A',king:'KQ',jack:'JT',small:'low'
};
const familyFor={all:'mono',rainbow:'aceDry',two:'aceWet'};
for(const [family,feature] of Object.entries(featureFor))familyFor[feature]??=family;
const switchTexture=s=>(s.mode==='cuts'?familyFor:featureFor)[s.texture];
export const firstFlop={depth:30,pos:'BTN',mode:'families',texture:'mono',role:'ip',metric:'bet'};
const metricNames = {bet:"總下注",small:"小注 ≤40% pot",eq:"Equity"};
const pct = n => n.toFixed(2)+"%";
function cards(board) {
  return board.match(/../g).map(([r,s]) =>
    `<i class="ink-${s}">${r}${boardText(s)}</i>`).join("");
}

function control(s,key,value,text) {
  const missing=key==='role'&&!get(s.depth,s.pos,value)?.groups[s.texture];
  return `<button type="button" data-${key}="${value}" aria-pressed="${s[key]===value}"
    ${missing?'disabled title="未收錄"':''}>${text}</button>`;
}

const titleOf = s => groupLabels(s)[s.texture];
const decision = s => s.role==='ip'?'BB 過牌後 '+s.pos+' 下注':'BB 對 '+s.pos+' 領打';

function explanation({metric,texture},groups){
  const g=groups[texture],{all}=groups;
  if(texture==='all')return `同一桌，A high 牌面的${captions[metric]}是 ${shortPct(groups.A[metric])}，9 高以下是 ${shortPct(groups.low[metric])}。兩組都包含疊牌面和同花面。`;
  const delta=+(g[metric]-all[metric]).toFixed(2);
  const change=Math.abs(delta)<.05?'和全部翻牌的平均相差不到 0.05%。':
    `比全部翻牌的平均${delta>0?'高':'低'} ${+Math.abs(delta).toFixed(1)}%。`;
  const small=g.small-all.small;
  const large=g.bet-all.bet-small;
  if(metric==='small'){
    if(g.bet>0&&g.bet<1)return change+`總下注頻率只有 ${pct(g.bet)}，四捨五入會影響小注占所有下注的比例。`;
    return change+(g.bet>0?`只看這組有下注的牌，約 ${shortPct(100*g.small/g.bet)} 用 40% 底池以內的小注。`:'整組平均下注頻率接近零，無法比較各種尺寸的占比。');
  }
  if(metric==='eq'){
    if(Math.abs(g.bet-all.bet)<.1)return change+'這組的總下注頻率則與全部翻牌相近。';
    return change+`這組的總下注頻率${(g.bet-all.bet)*delta<0?'反而':'則'}比較${g.bet>all.bet?'高':'低'}。可以切到下注頻率，對照兩種排序。`;
  }
  if(small>.1&&large<-.1)return change+'小注變多，超過 40% 底池的下注卻變少。';
  if(small<-.1&&large>.1)return change+'小注變少，超過 40% 底池的下注卻變多。';
  if(Math.abs(delta)<.1)return change+'再比較組內的極端牌面，看看平均背後的差距。';
  return change+`變化較大的是${Math.abs(small)>Math.abs(large)?'40% 底池以內的小注':'超過 40% 底池的下注'}。`;
}

const groupLabels=s=>s.mode==='families'?families:textures;
export const cuts=[
  ['全部',['all']],['依花色',['rainbow','two','mono']],
  ['依最高牌',['A','KQ','JT','low']],['依點數結構',['paired','trips','straight','other']]
];
const groupsFor=s=>s.mode==='families'?[['',Object.keys(families)]]:cuts;
const source=(entry,board)=>entry.url.replace('BOARD',board).replaceAll('&','&amp;');

function controls(s,table){
  const option=(value,label,selected,missing)=>`<option value="${value}" ${selected?'selected':''}
    ${missing?'disabled':''}>${label}${missing?' · '+missing:''}</option>`;
  const categories=groupsFor(s).map(([name,keys])=>{
    const choices=keys.map(k=>option(k,groupLabels(s)[k],s.texture===k)).join('');
    return name?`<optgroup label="${name}">${choices}</optgroup>`:choices;
  });
  const fields=[
    ['mode','分類',[['families','13 組牌面'],['cuts','按特徵看']]],
    ['role','行動者',[['ip','開池方 c-bet'],['bb','BB 領打']]],
    ['metric','指標',[['bet','下注頻率'],['small','小注率'],['eq','Equity']]]
  ];
  const switches=fields.map(([key,label,choices])=>
    `<div class="fr-tabs" role="group" aria-label="${label}">${choices.map(([k,t])=>control(s,key,k,t)).join('')}</div>`);
  return `<div class="fr-controls">
    <div class="fr-line">
      <label>開池位置<select data-seat aria-label="開池位置">${table.rows[depths.indexOf(s.depth)].map(
        x=>option(x.pos,x.pos,x.pos===s.pos,x.missing)).join('')}</select></label>
      <label>有效籌碼<select data-stack aria-label="有效籌碼">${table.stack.map(
        x=>option(x.depth,x.depth+'bb',x.depth===s.depth,x.missing)).join('')}</select></label>
      <label>${s.mode==='families'?'翻牌類型':'牌面特徵'}<select data-group>${categories.join('')}</select></label>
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
    [['小注',g.small],['超過 40% 底池',g.bet-g.small],['過牌',100-g.bet]];
  const progress=pairs.map(([,v])=>`<b style="width:${v}%"></b>`).join('');
  return `<section class="fr-overview" data-measure="${metric}" aria-live="polite" tabindex="-1">
    <div class="fr-focus">
      <h3>${titleOf(s)}</h3>
      <small>${g.n.toLocaleString('en-US')} 類 · ${g.count.toLocaleString('en-US')} 種翻牌</small>
      <div class="fr-reading" data-reading="${g[metric]}" data-baseline="${all[metric]}">
        <div><small>${actor} ${captions[metric]}</small><strong>${shortPct(g[metric])}</strong></div>
        ${s.texture==='all'?'':`<span>全部翻牌 ${shortPct(all[metric])}</span>`}
      </div>
      <div class="fr-stack" aria-hidden="true">${progress}</div>
      <div class="fr-key">${pairs.map(([label,v])=>`<span>${label} ${shortPct(v)}</span>`).join('')}</div>
      <p>${explanation(s,entry.groups)}</p>
      <small>${metric==='eq'?'以雙方在這一步行動前的範圍，計算一路攤牌的權益。':'小注不超過 40% 底池。每個比例都以輪到 '+actor+' 時的完整範圍計算。'}</small>
      ${families[s.texture]&&s.texture!==s.familyKey?`<a class="fr-learn" href="#family-${s.texture}">${s.depth===30&&s.pos==='BTN'&&s.role==='ip'?'':'改看 '}30bb，BB 過牌後 BTN 怎麼打？&nbsp;→</a>`:''}
    </div>
    ${examples(s,entry,g)}
  </section>`;
}

function rowButton(value,name,v,active,max,baseline){
  return `<button type="button" data-cell="${value}" aria-pressed="${active}">
    <span>${name}</span>
    <span class="fr-track" aria-hidden="true"><b style="width:${v*100/max}%"></b><i style="left:${baseline*100/max}%"></i></span>
    <span>${shortPct(v)}</span></button>`;
}

function groupScope({mode,texture},groups){
  if(mode==='cuts')return '花色、最高牌和點數結構分開統計。同一面可以同時是 A high、聽花面和疊牌面。';
  const feature=featureFor[texture];
  if(feature===texture)return '每張翻牌只分到一組。想分開看花色和點數，切換到「按特徵看」。';
  return `${families[texture]}的 ${groups[texture].n} 類都算在「${textures[feature]}」的 ${groups[feature].n.toLocaleString('en-US')} 類裡。切換到「按特徵看」就能放在一起比較。`;
}

function ranking(s){
  const {groups}=get(s.depth,s.pos,s.role);
  const labels=groupLabels(s);
  const value=k=>groups[k][s.metric];
  const baseline=value('all');
  const high=Math.max(baseline,...Object.keys(labels).map(value));
  // BB's lead rate can be below 1% across most boards. Show the actual scale.
  const max=high<=25?Math.max(5,Math.ceil(high/5)*5):100;
  const sections=groupsFor(s).map(([name,keys])=>{
    const rows=[...keys].sort((a,b)=>value(b)-value(a)).map(key=>
      `<tr><td>${rowButton(s.pos+':'+key,labels[key],value(key),s.texture===key,max,baseline)}</td></tr>`
    ).join('');
    return `<tbody>${name&&name!=='全部'?`<tr><th scope="rowgroup">${name}</th></tr>`:''}${rows}</tbody>`;
  });
  return `<section class="fr-ranking">
    <h3>${s.mode==='families'?'比較 13 組牌面':'按特徵比較'} · ${captions[s.metric]}</h3>
    <small>${groupScope(s,groups)}</small>
    <div class="fr-axis"><span>0%</span><span>全部翻牌 ${shortPct(baseline)}</span><span>${max}%</span></div>
    <table aria-label="${decision(s)} · ${captions[s.metric]}">${sections.join('')}</table>
  </section>`;
}

function thinMessage({depth,thin}){
  return `${depth}bb ${thin.seat} 開到 ${thin.price}bb 只占 ${fineRate(thin.rate)}，不列入趨勢比較。`;
}

function heatSpot(cell,{current,lo,hi}){
  const {depth,pos,value,missing,thin}=cell;
  const name=`${depth}bb，${pos} 開池`;
  const key=`data-spot="${depth}:${pos}"`;
  if(missing)return `<td><button type="button" ${key} disabled title="${name} · ${missing}"
    aria-label="${name} · ${missing}">—</button></td>`;
  const tone=Math.round((value-lo)*6/(hi-lo));
  const selected=cell===current;
  const marked=depth===current.depth||pos===current.pos;
  const label=name+' · '+pct(value)+(thin?' · 翻前開池不到 1%':'');
  return `<td><button type="button" ${key} aria-pressed="${selected}" title="${label}" aria-label="${label}"
    data-tone="${tone}" ${marked?'data-guide':''} ${thin?'data-rare':''} tabindex="${selected?0:-1}">
    <span>${shortPct(value).slice(0,-1)}</span></button></td>`;
}

function comparisons(s,table){
  const {rows,lo,hi,thin,current}=table;
  const name=titleOf(s)+' · '+(s.role==='ip'?'開池方':'大盲')+captions[s.metric];
  const scale=Array.from({length:7},(_,i)=>`<i data-tone="${i}"></i>`).join('');
  return `<section class="fr-comparison">
    <h3>${name}</h3>
    <small>橫看 ${s.depth}bb，直看 ${s.pos}。點一格換對局，數字單位是 %。</small>
    <div class="fr-scale"><span>${lo}%</span><span aria-hidden="true">${scale}</span><span>${hi}%</span><span>— 無報表</span></div>
    <table class="fr-heat" aria-label="${name}，欄為開池位，列為碼量，方向鍵換對局">
      <thead><tr><th scope="col">bb</th>${positions.map(pos=>
        `<th scope="col" ${s.pos===pos?'data-guide':''}>${pos}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row=>`<tr>
        <th scope="row" ${s.depth===row[0].depth?'data-guide':''}>${row[0].depth}</th>
        ${row.map(x=>heatSpot(x,table)).join('')}
      </tr>`).join('')}</tbody>
    </table>
    <output aria-live="polite">${s.depth}bb · ${s.pos} 對 BB　${captions[s.metric]} ${pct(current.value)}</output>
    <small>色塊越亮，數值越高。10bb 的 CO 只會全下或棄牌，沒有開池後 BB 跟注的翻牌。</small>
    ${thin.map(x=>`<small class="fr-rare">${x===current?'這次開池的頻率不到 1%，先單獨看這一桌。':thinMessage(x)}</small>`).join('')}
  </section>`;
}

function examples(s,entry,g){
  const rows=boardExamples(g);
  const gap=g.max.bet-g.min.bet;
  const heading=gap<.05?'這組的總下注頻率幾乎一樣':`同一組，總下注頻率相差 ${gap.toFixed(1)}%`;
  return `<section class="fr-examples">
    <h3>${heading}</h3>
    <small>${decision(s)}的比例。點選牌面看原解。</small>
    ${rows.map(({label,board,bet,clue})=>
      `<a href="${source(entry,board)}" target="_blank" rel="noopener noreferrer">
        <span>${label}</span><span class="fr-hand">${cards(board)}</span><span>${pct(bet)} ↗</span>
        <small>${inlineCards(clue)}</small></a>`
    ).join('')}
    <small>${exampleNote(g)||'先扣掉桌上的三張牌，再回到翻前，看看誰會拿這些牌開池或跟注。'}</small>
  </section>`;
}

function detail(s){
  const entry=get(s.depth,s.pos,s.role);
  const g=entry.groups[s.texture];
  const exact=[['總下注',g.bet],['小注',g.small],['超過 40% 底池',g.bet-g.small],['過牌',100-g.bet],['Equity',g.eq]];
  const next=families[s.texture]||s.texture==='all';
  const metric=s.metric==='bet'?'':'/'+s.metric;
  const links=`#matchups/${s.depth}/SRP/${s.pos}/BB/${s.role==='bb'?'oop':'ip'}/${s.texture}${metric}`;
  return `<div class="fr-more">
    <details data-part="exact"><summary>精確數值與 EV</summary>
      <dl>${exact.map(([key,v])=>`<dt>${key}</dt><dd>${pct(v)}</dd>`).join('')}
        <dt>EV</dt><dd>${g.ev.toFixed(3)}bb</dd></dl>
      <small>超過 40% 底池的下注包含全下。報表沒有另外拆出全下率。EV 是行動者在這組牌面的範圍平均。</small>
    </details>
    ${next?`<a class="fr-learn" href="${links}">保留牌面，換底池比較 →</a>`:''}
    ${share(flopPath(s))}
  </div>`;
}

function reveal() {
  const {mono,rainbow} = get(30,"BTN","ip").groups;
  return `<p>30bb 時，BTN 的平均 equity 從彩虹面的 ${pct(rainbow.eq)} 降到同花面的 ${pct(mono.eq)}，c-bet 頻率卻從 ${pct(rainbow.bet)} 升到 ${pct(mono.bet)}。</p>
    <p>多出來的下注用在哪個尺寸？40% 底池以內的小注，從彩虹面的 ${pct(rainbow.small)} 增加到同花面的 ${pct(mono.small)}。超過 40% 底池的下注卻從 ${pct(rainbow.bet-rainbow.small)} 降到 ${pct(mono.bet-mono.small)}。所以同花面雖然打得更頻繁，大注反而用得更少。</p>
    `;
}

function lesson() {
  const {low,A} = get(30,"BTN","ip").groups;
  const bb = get(30,"BTN","bb").groups;
  return `<h3>K❤️7❤️3❤️ 上拿 AQ，帶不帶紅心差多少？</h3><p>A❤️Q☘️ 跟 A♠️Q☘️ 現在都是 A high。A❤️Q☘️ 再來一張紅心就能做出最大的同花，還擋住 BB 所有帶 A❤️ 的成花。A♠️Q☘️ 被過牌加注，既沒擋住這批強牌，又不能靠轉牌一張紅心反超。要比較兩手牌的下注頻率，可以打開這一面的原解，分別看帶 A❤️ 和不帶 A❤️ 的 AQ。</p>
    <p>彩虹面可能有疊牌面，同花面不可能有。想單獨比較花色的影響，可以把 K❤️7❤️3❤️ 換成 K❤️7🔷3☘️，讓三張牌的點數維持不變。</p>
    <h3>換到大盲，什麼時候該先向高牌收費？</h3>
    <p>同樣是 30bb，BB 過牌後，BTN 在 A high 牌面平均下注 ${pct(A.bet)}，9 高以下只打 ${pct(low.bet)}。如果 BB 拿一對，想靠過牌加注打掉兩張高牌，碰到後一組就更常遇到 BTN check back，免費看轉牌。</p>
    <p>回頭看 BB 的第一個行動，A high 牌面領打 ${pct(bb.A.bet)}，9 高以下則是 ${pct(bb.low.bet)}。在低張面先打小注，可以讓拿兩張高牌的對手付出跟注成本，或是直接棄牌。實戰拿到底對，還得看對手會拿哪些高張過牌、哪些面對小注會棄牌，才能判斷搶先下注有沒有好處。</p>`;
}

export function flopPreset(parts){
  if(!Array.isArray(parts)||parts.length!==7||!parts.every(p=>typeof p==='string'))return null;
  const [kind,d,pos,role,mode,texture,metric]=parts;
  if(kind!=='flop'||!depths.some(n=>String(n)===d)||!positions.includes(pos))return null;
  if(!['ip','bb'].includes(role)||!['families','cuts'].includes(mode))return null;
  if(!Object.hasOwn(mode==='families'?families:textures,texture)||!Object.hasOwn(metricNames,metric))return null;
  if(!get(+d,pos,role)?.groups[texture])return null;
  return {depth:+d,pos,role,mode,texture,metric};
}

function flopParts({depth,pos,role,mode,texture,metric}){
  return ['flop',String(depth),pos,role,mode,texture,metric];
}
const flopPath=s=>flopParts(s).join('/');
const studyBase='https://ai-poker-wizard.app/study/';
export const flopLink=(s,title)=>'['+title+']('+studyBase+flopPath(s)+'.md)';

function readingChoices(s,table){
  const link=(changes,label)=>flopLink({...s,...changes},label);
  const row=(title,links)=>links.length?'- '+title+'　'+links.join(' · '):'';
  const seats=table.rows[depths.indexOf(s.depth)].filter(x=>!x.missing&&x.pos!==s.pos);
  const stacks=table.stack.filter(x=>!x.missing&&x.depth!==s.depth);
  const role=s.role==='ip'?'bb':'ip';
  const other={mode:s.mode==='families'?'cuts':'families',texture:switchTexture(s)};
  const alternate=other.mode==='cuts'?'按特徵看':'從 13 組牌面細看';
  return [
    '## 固定其他條件，再換一項比較',
    [
      get(s.depth,s.pos,role)?.groups[s.texture]&&row('換行動者',[
        link({role},role==='bb'?'BB 先行':'BB 過牌後輪到 '+s.pos)
      ]),
      row('換指標',Object.keys(metricNames).filter(k=>k!==s.metric).map(metric=>link({metric},captions[metric]))),
      row('換開池位置',seats.map(({pos})=>link({pos},pos))),
      row('換碼量',stacks.map(({depth})=>link({depth},depth+'bb'))),
      row('換牌面',Object.entries(groupLabels(s)).filter(([k])=>k!==s.texture).map(([texture,label])=>link({texture},label))),
      row(alternate,[link(other,titleOf(other))])
    ].filter(Boolean).join('\n')
  ].join('\n\n');
}

function markdown(head,rows){
  return [head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
}

export function flopText(parts,{embedded=false}={}){
  const s=flopPreset(parts);
  if(!s)return null;
  const {depth,pos,role,mode,texture,metric}=s;
  const entry=get(depth,pos,role);
  const g=entry.groups[texture];
  const labels=groupLabels(s);
  const actor=decision(s);
  const table=comparison(s);
  const matrixRows=Object.entries(labels).map(([k,label])=>{
    const {n,count}=entry.groups[k];
    return [label,n,count,...positions.map(p=>{
      const row=get(depth,p,role)?.groups[k];
      return row?pct(row[metric]):'—';
    })];
  });
  const lines=table.stack.map(x=>{
    const group=x.group;
    if(!group)return [x.depth+'bb',x.missing,...Array(7).fill('—')];
    return [x.depth+'bb',x.size+'bb',x.spr.toFixed(2),pct(group.bet),pct(group.small),
      pct(group.bet-group.small),pct(100-group.bet),pct(group.eq),group.ev.toFixed(3)];
  });
  const heat=table.rows.map(row=>[row[0].depth+'bb',...row.map(x=>x.missing?'—':pct(x.value))]);
  const examples=boardExamples(g);
  return [
    `# 翻牌報表 · ${labels[texture]} · ${depth}bb ${pos} 對 BB · ${actor}`,
    'GTO Wizard MTT Chip EV 8 人桌對稱碼量，前注合計 1bb。'+studyCaption(s,table.current),
    rareRaiseNote(entry.$thinRaise),
    `這組牌面有 ${g.n.toLocaleString('en-US')} 類、${g.count.toLocaleString('en-US')} 種實體翻牌。`+
      `${labels[texture]}的${captions[metric]}為 ${pct(g[metric])}。`+explanation(s,entry.groups),
    `## ${depth}bb 各開池位置 · ${metricNames[metric]}`,
    (role==='bb'?'每欄都看 BB 面對該位置開池時，翻牌第一個行動的策略。':'每欄是開池方看到 BB 過牌後的決策。')+
      (mode==='families'?'13 組互斥，依序優先歸入三條、疊牌面、同花面、可成順、高張及其餘類別。':'不同分類有交集，不能跨分類相加。')+groupScope(s,entry.groups),
    markdown(['牌面','類數','實體數',...positions],matrixRows),
    table.sameDepth,
    `## 固定${labels[texture]}，比較位置與碼量 · ${metricNames[metric]}`,
    markdown(['對稱碼量',...positions],heat),
    '— 代表沒有這份報表。10bb 的 CO 只會全下或棄牌，沒有開池後 BB 跟注的翻牌。',
    ...table.thin.map(thinMessage),
    `## 固定 ${pos} 對 BB，對照不同碼量的${labels[texture]}策略`,
    table.sameSeat,
    markdown(['對稱碼量','開池','SPR','下注','小注','其餘下注','過牌','Equity','EV bb'],lines),
    turnSizing(table.current),
    '小注指底池 40% 以內的下注，已經計入總下注。其餘下注包含全下，報表未另列全下率。各行動比例都以走到這一步的完整範圍為分母。換碼量時，開池尺寸和翻前範圍也會變。EV 是行動者整個範圍的 EV。要算單手牌選錯行動的損失，得比較該手牌各行動的 EV。',
    `## ${depth}bb 的組內下注頻率例子`,
    exampleNote(g),
    markdown(['相對位置','牌面','總下注','只扣公共牌後可檢查的底牌','來源'],examples.map(x=>[
      x.label,boardText(x.board),pct(x.bet),x.clue,'[GTO Wizard 原解]('+entry.url.replace('BOARD',x.board)+')'
    ])),
    '每份完整報表用 1,755 類翻牌按組合數還原 22,100 種等權翻牌，未額外按翻前手牌移除或 BB 過牌率加權。BB 領打和 IP 下注位於不同決策點，不能直接相加。小於 0.005% 的頻率可能顯示為 0.00%。',
    embedded?flopLink(s,'完整報表與同桌比較'):readingChoices(s,table),
    !embedded&&families[texture]&&`[讀${families[texture]}的教學 · 30bb BTN 對 BB](${studyBase}lesson/family-${texture}.md)`,
    '[互動翻牌報表]('+studyBase+flopPath(s)+') · [全部牌面與對局索引]('+studyBase+'index/flops.md)'
  ].filter(Boolean).join('\n\n');
}

function method(current){
  return `<details data-part="method"><summary>統計怎麼算？</summary>
    <p>GTO Wizard MTT Chip EV 8 人桌對稱碼量，前注合計 1bb。翻牌底池是兩筆開池金額，加上小盲的 0.5bb 和前注。後手除以底池得到 SPR。換碼量時，開池尺寸和翻前範圍也可能改變。</p>
    <p>${turnSizing(current)}</p>
    <p>每份報表涵蓋完整的 1,755 類翻牌，依組合數還原成 22,100 種等權翻牌。沒有另外按翻前手牌擋住哪些公共牌，或 BB 在各面過牌的機率調整權重。BB 領打和 IP 面對過牌下注是兩個決策，頻率不能直接相加。EV 指行動者當下整個範圍的 EV。要看選錯動作損失多少 bb，得比較同一手牌各行動的 EV。</p>
    <p>13 組互斥分類依序比對，第一個符合就停止。先取三條、TT 以上疊牌面、99 以下疊牌面，再取同花面。其餘點數若落在連續 3、4、5 格內，分別叫三連、單缺口、雙缺口，A 能當 1 或 14。接著取至少兩張 T 以上的牌面。剩下按最高牌分組，單 A 再按花色拆分。</p>
    <p>交叉切面則是花色、最高牌、點數結構各自分組。可成順表示不重複的三個點數能用兩張底牌補成順，含 A2345。分組之間有交集，單一維度內才可加總樣本。小於 0.005% 可能顯示為 0.00%。</p>
  </details>`;
}

function explore(state){
  const table=comparison(state);
  const warning=rareRaiseNote(table.current.thin);
  return `<header>
    <small><span>單次加注底池　·　</span>8 人桌對稱碼量　·　Chip EV</small>
    <h2>翻牌報表</h2>
  </header>
  <div class="fr-grid">
    ${controls(state,table)}
    <div class="fr-caption">${studyCaption(state,table.current)}
      ${warning?`<p class="fr-warning">${warning}</p>`:''}
    </div>
    ${overview(state)}
    ${comparisons(state,table)}
    ${table.sameDepth||table.sameSeat?`<div class="fr-pattern">
      ${table.sameDepth?`<section><h3>固定 ${state.depth}bb，換開池位置</h3><p>${table.sameDepth}</p></section>`:''}
      ${table.sameSeat?`<section><h3>固定 ${state.pos}，換碼量</h3><p>${table.sameSeat}</p></section>`:''}
    </div>`:''}
    ${ranking(state)}
    ${detail(state)}
  </div>
  <details data-part="lesson"><summary>30bb，BTN 為什麼在同花面比彩虹面更常下注？</summary>${reveal()}${inlineCards(lesson())}</details>
  ${method(table.current)}`;
}

function moveSpot(el,button,key){
  const step={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[key];
  if(!step)return;
  const [d,p]=button.dataset.spot.split(':');
  let i=depths.indexOf(+d),j=positions.indexOf(p);
  while(true){
    i+=step[0];j+=step[1];
    if(!depths[i]||!positions[j])return;
    const target=el.querySelector('[data-spot="'+depths[i]+':'+positions[j]+'"]');
    if(!target.disabled)return target;
  }
}

export function renderFlops(el,familyKey,parts){
  const preset=flopPreset(parts);
  if(parts&&!preset){
    el.innerHTML='<p>找不到這份翻牌報表。<a href="#flops">回到翻牌報表</a></p>';
    return;
  }
  const texture=Object.hasOwn(families,familyKey)?familyKey:firstFlop.texture;
  const state=preset||{...firstFlop,texture,familyKey};
  let previousGroup;
  function paint(){
    const opened=Array.from(el.querySelectorAll?.('[data-part][open]')||[],t=>t.dataset.part);
    el.innerHTML=`<style>${flopCss}</style><section class="fr-lab">${explore(state)}</section>`;
    for(const id of opened)el.querySelector(`[data-part="${id}"]`).open=true;
  }
  function change(next){
    const candidate={...state,...next};
    if(!flopPreset(flopParts(candidate)))return false;
    if(candidate.mode!==state.mode)previousGroup=state.texture;
    else if(candidate.texture!==state.texture)previousGroup=undefined;
    Object.assign(state,next);
    paint();
    return true;
  }
  paint();
  el.onchange=event=>{
    const field=event.target;
    const key=field.matches('[data-seat]')?'seat':field.matches('[data-stack]')?'stack':field.matches('[data-group]')?'group':null;
    if(!key)return;
    const patch={seat:{pos:field.value},stack:{depth:+field.value},group:{texture:field.value}}[key];
    if(change(patch))el.querySelector('[data-'+key+']').focus({preventScroll:true});
  };
  el.onkeydown=event=>{
    if(!event.target.matches('[data-spot]')||!event.key.startsWith('Arrow'))return;
    event.preventDefault();
    moveSpot(el,event.target,event.key)?.click();
  };
  el.onclick=event=>{
    const button=event.target.closest('button');
    if(!button||button.disabled||button.dataset.copy||button.dataset.link)return;
    const {mode,cell,depth,role,metric,pos,spot}=button.dataset;
    const next={};
    if(mode&&mode!==state.mode){
      next.mode=mode;
      next.texture=previousGroup??switchTexture(state);
    }
    if(cell)[next.pos,next.texture]=cell.split(':');
    if(depth)next.depth=+depth;
    if(pos)next.pos=pos;
    if(role)next.role=role;
    if(metric)next.metric=metric;
    if(spot){
      const [d,p]=spot.split(':');
      next.depth=+d;
      next.pos=p;
    }
    const before=spot&&button.getBoundingClientRect?.().top;
    if(!change(next)||!button.attributes)return;
    if(spot){
      // Keep the chosen cell under the pointer, even when an infrequent
      // open adds a notice or a tied family only needs one example above.
      const chosen=el.querySelector('[data-spot][aria-pressed=true]');
      chosen.focus({preventScroll:true});
      window.scrollBy(0,chosen.getBoundingClientRect().top-before);
      if(before<0||before+chosen.offsetHeight>window.innerHeight)chosen.scrollIntoView({block:'nearest'});
      return;
    }
    const result=el.querySelector('.fr-overview');
    if(cell&&result.getBoundingClientRect().top<0){
      result.focus({preventScroll:true});
      result.scrollIntoView({block:'nearest'});
      return;
    }
    const attr=Array.from(button.attributes).find(a=>a.name.startsWith('data-'));
    if(attr)el.querySelector(`[${attr.name}="${attr.value}"]`)?.focus({preventScroll:true});
  };
}
