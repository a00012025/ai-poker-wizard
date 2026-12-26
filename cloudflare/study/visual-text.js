import {inDeal,dealPhases,equitySegments} from './equity-route.js';
import tables from './icm.json' with {type:'json'};
import equity from './equity.json' with {type:'json'};
import {checkedReport,checkedScope} from './checked-report.js';
import {depthNote} from './report-depth.js';
import reports from './matchups.json' with {type:'json'};
import nodes from './data.js';
import {modeLabel,historyText,boardText,stageText} from './notation.js';
import {actionLabel} from './evidence.js';
import {seats} from './pair-grid.js';
import {families} from './flops.js';
import {pair,trajectory,pressurePreset} from './pressure.js';
import {rotationText} from './seat-rotation.js';
import {baseline,selection,strategyLines,finalSeats} from './strategy-panel.js';
import {equityPath,equityTrail,orderedPlayers,sceneChoices} from './equity-lines.js';
import {comboMass,curveCaution,curveMethod,weightPercent} from './equity-note.js';
import {pairedView,tailMass} from './deal-projection.js';
import {dealText,fraction} from './deal-story.js';
import {replyViewText} from './reply-flow.js';
import {priorPrice,replySizes,trailPrice} from './reply-sizes.js';
import {suitText} from './suit-action.js';
import {equityInsight} from './spectrum.js';
import {initiative,lookup,spr,reportSample,reportTrend,raiseNote} from './matchups.js';
import {hasSpread,reportHash,reportMetrics,reportPreset} from './links.js';
import {distribution,spreadText} from './report-outliers.js';

const site='https://ai-poker-wizard.app/study';
const pct=x=>+(x*100).toFixed(3)+'%';
const md=(head,rows)=>[head,head.map(()=>'---'),...rows].map(r=>'| '+r.join(' | ')+' |').join('\n');
const chips='GTO Wizard 8 人桌。';
const order='翻前第一輪順序為 '+seats.join(' → ')+'。';
const number=(x,scale=1)=>Number.isFinite(x)?+((x*scale).toFixed(5)):'—';

function pressureText(parts){
  const preset=pressurePreset(parts);
  if(!preset)return null;
  const {id,hero:h,villain:v,final,pressureMetric}=preset;
  const t=tables.find(t=>t.id===id);
  const forward=seats[h]+' → '+seats[v],reverse=seats[v]+' → '+seats[h];
  const values=(x,i,j)=>{
    const {bf,rp}=pair(x,i,j);
    return [number(bf),number(rp,100)];
  };
  const output=[
    `# ICM 對位壓力 · ${forward} · 剩 ${t.remaining} 人 · ${final?'決賽桌':t.track?'賽程比較':'泡沫期'} · ${pressureMetric.toUpperCase()}`,
    `GTO Wizard 8 人桌，${t.field} 人賽，${stageText(t)}，${new Set(t.stacks).size===1?'對稱碼量':'非對稱碼量'}。籌碼以 bb 表示，已扣 ante。`,
    md(seats,[t.stacks]),
    'Bubble factor（BF）是雙方打光時，輸牌損失的獎金 EV 除以贏牌增加的獎金 EV。Risk premium（RP）表示相對 Chip EV 多需要的勝率，以 % 表示。數字描述籌碼配置，不能直接加到任一行動線的底池賠率上。— 表示自己對自己或缺值。',
    md(['方向','BF（倍）','RP（%）'],[
      [forward,...values(t,h,v)],[reverse,...values(t,v,h)]
    ])
  ];
  for(const [key,title] of [['bf','BF（倍）'],['rp','RP（%）']]){
    output.push('## '+title+' · 橫列為自己，直欄為對手',
      md(['位置',...seats],seats.map((a,i)=>[a,...seats.map((_,j)=>number(pair(t,i,j)[key],key==='rp'?100:1))])));
  }
  const rotation=final&&rotationText(t,h,v,pressureMetric);
  if(rotation)output.push(rotation);
  if(t.track){
    output.push('## 固定八家籌碼的賽程比較',
      '同為千人賽，場外籌碼與剩餘獎金分布可能不同。RP 以 % 表示。',
      md(['階段','剩餘人數',forward+' BF','RP',reverse+' BF','RP'],
        trajectory(tables,t).map(x=>[stageText(x),x.remaining,...values(x,h,v),...values(x,v,h)])));
  }
  const rows=[];
  const menu=strategyLines(t,final);
  for(const [key,nodeId] of Object.entries(menu)){
    for(const k of [nodeId,baseline(t,key)]){
      if(!k)continue;
      const n=nodes[k];
      const mix=n.actions.map(a=>actionLabel(a,n)+' '+pct(a.freq)).join('、');
      rows.push([modeLabel(n.mode),n.actor,historyText(n),mix,'[原解]('+n.url+')']);
    }
  }
  if(rows.length){
    output.push('## 同桌翻前行動',chips+order+'全範圍頻率以到達該決策點為條件。'+
      (final?'Chip EV 採同一座位順序與籌碼的 Single Size 解，防守只比對相同的開池價格與全下類別。':'僅列有解的節點和八家籌碼相符的 Chip EV 對照，允許的尺寸可能不同。'),
      md(['計分','行動者','翻前歷史','行動分配','來源'],rows));
    if(final){
      const {spot}=selection(t,h,v);
      const n=nodes[menu[spot]];
      if(n.actor===seats[h]&&finalSeats(t,spot,v)?.[1]===v&&baseline(t,spot)){
        const metric=h>v?'call':'raise';
        output.push(`[比較這組對位的 Chip EV 和 ICM](${site}/strategy/${id}/${h}/${v}/${spot}/all/${metric}.md)`);
      }
    }
  }
  output.push('[互動壓力圖]('+[site,...parts].join('/')+')');
  return output.join('\n\n');
}

function equityText(id,key,cut,mode='curve',side='0',combo='',price=''){
  const path=equityPath(id,key,cut,mode,side,combo,price);
  if(!path)return null;
  const scene=equity[id];
  const seat=orderedPlayers(scene)[side][0];
  const menu=replySizes(id,seat,combo,price);
  const {steps,next,branches,effect,notes}=equityTrail(id,key,side,combo,trailPrice(menu,price));
  const {lanes}=sceneChoices(id);
  const sizeLink=child=>site+'/'+equityPath(id,key,cut,mode,side,combo,child)+'.md';
  const related=(k,label)=>{
    const previous=combo&&nodes[k]?.actor===seat&&priorPrice(k,id);
    const path=equityPath(k,key,cut,mode,side,combo,previous)||equityPath(k,key,cut,mode,side);
    return k===id?label+'（目前）':'['+label+']('+site+'/'+path+'.md)';
  };
  const paired=inDeal(mode);
  const print=v=>fraction(v/100,3);
  const title=paired?dealPhases[mode]:mode==='bins'?'分布直方圖':'權益曲線';
  const players=pairedView(id,mode);
  const names=players.map(p=>p.pos);
  const selected=combo?players.flatMap(p=>p.list.filter(c=>c.combo===combo)
    .map(c=>`${p.pos} 勝率 ${print(c.eq)}，到達權重 ${weightPercent(c.w)}`)):[];
  const output=[
    `# 權益光譜 · ${names.join(' × ')} · ${boardText(scene.board)} · ${key}`,
    `${title} · ${names[side]} 矩陣 · 勝率門檻 ${cut}%`,
    ...(combo?[`選取 **${boardText(combo)}** · 圖上約為 ${selected.join(' ／ ')}`]:[]),
    `${chips}${order}${scene.depth}bb，${modeLabel(scene.mode)}，${families[scene.family]}。行動依街為 ${historyText({...scene,actor:next})}。`,
    paired?dealText(id,mode,side,key,combo,md):curveMethod(id)+curveCaution(id),
    ...(lanes.length>1?['固定轉牌，比較翻牌的行動　'+lanes.map(l=>related(l.id,l.label)).join(' ／ ')]:[]),
    ...(steps.length>1?[
      '## 固定公共牌，觀察 '+names[side]+' 的範圍',
      md(['動作','接著輪到','範圍勝率', (combo?boardText(combo):key)+' 勝率','近似組合數'],
        steps.map(s=>[related(s.id,s.action),s.next,fraction(s.equity/100,1),s.hand==null?'—':fraction(s.hand/100,1),s.mass?comboMass(s.mass):'—'])),
      ...notes,
      '範圍勝率考慮兩家的合法配牌。手牌勝率依各花色自己的到達權重加權。沒有到達的花色以破折號表示。',
      ...(effect?[effect.text]:[]),
      ...branches.map(b=>'另一條行動線　'+related(b.id,b.action))
    ]:notes),
    ...(paired?[]:[equityInsight(id,key,cut,side,combo,players)]),
    ...suitText(id,key,names[side],combo,site,md),
    ...[replyViewText(menu,sizeLink,md)].filter(Boolean),
    paired?'占比依目前的配牌方式換算。': '阻擋比例以對手原本落在指定勝率區間的到達權重為分母，計算和所選底牌衝突的權重。各組勝率維持原值。未指定花色時，按手牌的到達權重平均，或明列兩種花色比較。',
    md(['位置',paired&&mode!=='joint'?'各自的到達率平均':'平均勝率','組合數','勝率 ≥ '+cut+'% 的範圍佔比'],
      players.map(p=>[p.pos,print(p.equity),p.list.length,fraction(tailMass(p,+cut),3)])),
    '## 勝率直方圖',
    '區間含下界、不含上界，最後一格包含 100%。',
    md(['勝率',...names],Array.from({length:10},(_,i)=>[i*10+'–'+(i+1)*10+'%',...players.map(p=>fraction(p.bins[i],3))])),
    '## 權益曲線分位點',
    '各自依勝率由低到高排列，累積'+(mode==='joint'?'合法配牌的機率':'自己的到達權重')+'。相同分位的組合未必互相對打。',
    md(['分位',...names],Array.from({length:21},(_,i)=>['P'+5*i,...players.map(p=>{
      const point=p.list.find(c=>c.x+c.p/2>=i/20-1e-12)||p.list.at(-1);
      return print(point.eq);
    })])),
    '## '+key+' 的組合',
    '— 表示沒有到達或可用樣本。百分位取該組合在曲線上的權重中點。',
    md(['位置','手牌','勝率','到達權重','範圍佔比','百分位'],players.flatMap(p=>{
      const seen=p.list.filter(c=>c.key===key);
      return seen.length?seen.map(c=>[p.pos,boardText(c.combo),print(c.eq),weightPercent(c.w),fraction(c.p,3),fraction(c.x,3)]):[[p.pos,'—','—','—','—','—']];
    })),
    `[GTO Wizard 原解](${scene.url}) · [互動權益光譜](${site}/${path})`
  ];
  return output.join('\n\n');
}

function reportText(parts){
  const state=reportPreset(['matchups',...parts].join('/'));
  if(!state)return null;
  const {depth,pot,opener,defender,role,family,metric,spread}=state;
  const m=lookup(reports,depth,pot,opener,defender);
  const subset=checkedReport(m,role);
  const p=subset??m?.[role],g=p?.groups?.[family];
  if(!g)return null;
  const view=spread&&distribution(m,role,family,spread);
  if(spread&&!view)return null;
  const url=mark=>site+reportHash(m,role,family,metric,mark).replace('#matchups/','/report/');
  const extra=view?[spreadText(view,mark=>url(mark)+'.md')]:
    hasSpread(m,role)?['[比較同一家族的下注頻率分布與實際牌面]('+url('mean')+'.md)']:[];
  const trend=subset?{rows:[]}:reportTrend(m,role,family,metric),warning=raiseNote(m);
  const stack=subset?null:depthNote(state);
  const group=reportSample(family);
  const title=family==='all'?'全部翻牌':families[family];
  const heading=`# 翻牌報表 · ${title} · ${depth}bb ${opener} × ${defender} ${pot}`;
  const opening=`${chips}${order}Chip EV。翻後單挑，翻前最後加注者為 ${initiative(m)}。${historyText(m)}，${role==='ip'?m.oop.actor+' 過牌，':''}輪到 ${p.actor}（${role.toUpperCase()}）。`;
  if(subset){
    const scope=checkedScope(p,family);
    return [heading,opening,warning,'## '+scope.title,scope.reason,scope.sample,
      `${p.actor} 的${reportMetrics[metric]}為 ${g[metric]}%。下注 ${g.bet}%，其中小注占完整範圍 ${g.small}%，小注指不超過四成底池。攤牌權益 ${g.eq}%，EV ${g.ev}bb。`,
      ...scope.anomaly,...scope.skipped.map(e=>e.text+' [查看先行者的解]('+e.url+')'),
      `在 ${boardText(g.board)} 下注 ${g.exampleBet}%。[查看這張翻牌](${p.url.replace('BOARD',g.board)}) · [互動報表](${url()})`
    ].filter(Boolean).join('\n\n');
  }
  const matching=reports.filter(x=>x.opener===opener&&x.defender===defender&&x[role].groups?.[family]);
  const compare=rows=>md(['碼量','底池類型','翻前行動','底池 bb','SPR','下注','小注','過牌','Equity','EV bb'],
    rows.map(x=>{
      const a=x[role].groups[family];
      return [x.depth+'bb',x.pot,historyText(x),x.potBb,spr(x).toFixed(2),a.bet+'%',a.small+'%',+(100-a.bet).toFixed(2)+'%',a.eq+'%',a.ev];
    }));
  return [
    heading,
    ...(warning?[warning]:[]),
    `${p.actor} 的${reportMetrics[metric]}為 ${g[metric]}%，全部翻牌平均為 ${p.groups.all[metric]}%。`,
    opening,
    `這組有 ${group.n.toLocaleString('en-US')} 類、${group.count.toLocaleString('en-US')} 種實體翻牌。每份完整報表使用 1,755 類，還原組合數加權，未按手牌移除或 OOP 過牌率加權。OOP 先行，IP 只看面對過牌的節點。`,
    '小注為不超過 40% 底池的下注，佔全範圍的比例，已包含在總下注內。SPR 是有效後手除以底池。僅列已取得完整報表的組合，深度、加注尺寸與範圍可能一起改變。',
    ...(trend.rows.length?[trend.title,trend.headline,trend.detail,trend.context,
      md(['位置',reportMetrics[metric]],trend.rows.map(r=>[r.key,r.value+'%']))]:[]),
    '## 同一底池類型換碼量',
    ...(stack?[stack.headline,stack.detail]:[]),
    compare(matching.filter(x=>x.pot===pot).sort((a,b)=>a.depth-b.depth)),
    '## 同一碼量換底池類型',
    compare(matching.filter(x=>x.depth===m.depth)),
    `${p.actor} 在全部翻牌平均下注 ${p.groups.all.bet}%。本組平均 ${g.bet}%，其中接近平均的例子 ${boardText(g.board)} 下注 ${g.exampleBet}%。組內其他牌面可能不同。`,
    ...extra,
    `[GTO Wizard 例子](${p.url.replace('BOARD',g.board)}) · [互動報表](${url(spread)})`
  ].join('\n\n');
}

export function visualText(parts){
  if(!Array.isArray(parts)||!parts.every(s=>typeof s==='string'))return null;
  const [type,...args]=parts;
  if(type==='pressure')return pressureText(parts);
  if(type==='equity'&&equitySegments(args))return equityText(...args);
  if(type==='report'&&!args.some(s=>s.includes('/')))return reportText(args);
  return null;
}
