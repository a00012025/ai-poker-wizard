import nodes from './data.js';
import {boardText,pct} from './notation.js';
import {turnPath,turnView} from './turn-study.js';
import {turnFlow,highlight,example,flowShare,holding,explainHand,baseNote} from './turn-flow.js';
import {turnShapeText} from './turn-shape-reading.js';
import {
  condition,handName,massText,measureTurns,method,missingTurn,money,multiple,precision,rate,
  rowLabel,scene,spectrumLink,turnInsight,
} from './turn-reading.js';

const base='https://ai-poker-wizard.app/study/';
const table=cells=>'| '+cells.join(' | ')+' |';
const link=(title,path)=>'['+title+']('+base+path+')';

function report(v,row){
  const cells=[rowLabel(row,v.axis),money(row.pot),multiple(row.spr)];
  if(v.current.role==='ip')cells.push(rate(row.priorCheck));
  if(row.detail||v.hand!=='all')cells.push(massText(row.detail?.mass),massText(row.detail?.strategyMass));
  return table([...cells,rate(row.equity),rate(row.bet),rate(row.check),missingTurn[row.status]||'']);
}

function detail(v,row){
  const parts=['### '+rowLabel(row,v.axis),row.history+' → 轉牌 '+boardText(row.turn)+'，剩餘有效籌碼 '+money(row.behind)];
  if(row.status!=='ready')parts.push(missingTurn[row.status]);
  if(row.actions.length){
    const metrics=['行動','占底池','頻率'];
    if(row.detail)metrics.push('EV（bb）');
    parts.push([table(metrics),table(metrics.map(()=> '---')),...row.actions.map(a=>{
      const cells=[a.jam?'全下 '+money(a.bb):a.label,a.bb?pct(a.ratio):'—',rate(a.freq)];
      if(row.detail)cells.push(Number.isFinite(a.ev)?String(a.ev):'—');
      return table(cells);
    })].join('\n'));
  }
  if(row.id){
    parts.push(link('課堂中的這個決策','spot/'+row.id)+' · [GTO Wizard 原解]('+nodes[row.id].url+')');
  }
  return parts.join('\n\n');
}

function movement(a,b){
  const model=turnFlow(a,b);
  if(!model)return '';
  const {actor,labels,origins,targets,rows}=model;
  const keys=['A 勝率','占 A',...targets.map(t=>'B '+t.label)];
  const summary=origins.map(o=>table([o.label,flowShare(o.p),...targets.map(t=>flowShare(o.cells[t.to].p))]));
  const picks=origins.filter(o=>o.p>0).map(o=>highlight(o.cells));
  const main=highlight(picks);
  for(const {to} of targets){
    if(to>=4&&!picks.some(c=>c.to===to))picks.push(highlight(origins.map(o=>o.cells[to])));
  }
  const examples=picks.map(cell=>{
    const hand=example(cell.hands);
    const values=[hand.a,hand.b].map((h,i)=>holding(rows[i],h));
    const show=(letter,s)=>s?link(letter+' '+s.category+' '+s.equity,s.link)+'（'+s.strategy+'）':letter+' '+cell.label;
    const note=cell===main?'。'+explainHand(model,hand,values):'';
    return '- '+origins[cell.from].label+' → '+cell.label+' 占 A '+flowShare(cell.p)+'。例 '+boardText(hand.a.combo)+'，'+show('A',values[0])+' → '+show('B',values[1])+note;
  });
  return ['## 追蹤 '+actor+' 的同一手底牌','A '+labels[0]+' → B '+labels[1]+'。'+baseNote,
    [table(keys),table(keys.map(()=>'---')),...summary].join('\n'),
    '勝率用原始數值分段，表格各欄獨立四捨五入。撞牌或未到達的牌不計入 B 的勝率區間。以下優先看各列占比最大的跨段流向，另列出不能沿用的底牌。下注頻率包含全下。',
    examples.join('\n')].join('\n\n');
}

export function turnText(parts){
  const view=turnView(parts);
  if(!view)return null;
  const v=measureTurns(view),r=v.current;
  const {title,body:reading,pair}=turnInsight(v);
  const shapes=pair?turnShapeText(...pair):'';
  const first=v.axis==='line'?'翻牌行動':'轉牌';
  const heading=[first,'底池','SPR'];
  if(r.role==='ip')heading.push(r.spot.oop+' 過牌率');
  if(v.hand!=='all')heading.push('組數','有行動明細');
  heading.push('勝率','下注','過牌','說明');
  const against=v.rows.find(row=>row.rootId===v.against);
  const body=['# 轉牌對照 · '+scene(v),'Chip EV 單挑 · '+boardText(r.flop)+' 轉 '+boardText(r.turn)+' · '+r.history+' · '+handName(v),
    ...(against?['指定對照　'+rowLabel(against,v.axis)]:[]),
    '## '+title,...reading,...(shapes?[shapes,movement(...pair)]:[]),
    '## 固定'+(v.axis==='line'?'公共牌':'翻牌行動')+'　'+condition(v,r),
    [table(heading),table(heading.map(()=> '---')),...v.rows.map(row=>report(v,row))].join('\n'),method];
  if(v.hand!=='all')body.push(precision);
  body.push('## 逐步看翻牌怎麼走',
    r.steps.map(s=>'- '+s.label+'，'+s.actor+' 當下用 '+pct(s.freq)+' 的範圍這樣打').join('\n'),
    '各步驟的分母都是該位置當下的範圍，不能直接相乘當成整手牌走到這裡的機率。',
    '## 各個尺寸的使用頻率',...v.rows.filter(row=>row.rootId).map(row=>detail(v,row)));
  const chart=spectrumLink(v);
  if(chart)body.push(link('回到兩家的權益分布',chart));
  body.push(link('開啟轉牌對照',turnPath(v)));
  return body.join('\n\n');
}
