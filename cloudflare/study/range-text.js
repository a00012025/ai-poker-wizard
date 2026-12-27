import {rankText} from './post-grid.js';
import {boardText} from './notation.js';
import {matrixCells,approximate,actionLabel,frequencyText as pct} from './evidence.js';
import {compose,familyOf} from './composition.js';
import {boundary} from './insights.js';
import {shapes,rankStory,removalText,suitChart,suitGap,suitRows} from './postcombo.js';

import {ranks,handFrequency,weightNote} from './hand-classes.js';
const block=lines=>['```text',...lines,'```'].join('\n');
const count=x=>x>0&&x<.005?'＜0.01':x.toFixed(2);
const bar=x=>'█'.repeat(Math.round(12*x)).padEnd(12,'·');
const mix=(node,key)=>(node.board?node.hands[key]?.freq:handFrequency(key,node.hands[key]))||approximate(node,key);

function grid(node){
  const cells=matrixCells(node);
  const rows=[...ranks].map((r,i)=>r+'  '+cells.slice(i*13,i*13+13).map(c=>c.action?c.index:'·').join(' '));
  return ['## 169 格最高頻行動',
    node.actions.map((a,i)=>i+' = '+actionLabel(a,node)).join('　')+'　· 未收錄。右上同花，左下不同花。混合策略只標頻率最高的一項。',
    block(['   '+[...ranks].join(' '),...rows])];
}

function nearby(node,key){
  const [a,b,s]=key;
  const names=[key];
  if(s)names.push(a+b+(s==='s'?'o':'s'));
  for(const step of [-1,1]){
    const next=ranks[ranks.indexOf(b)+step];
    if(next&&next!==a)names.push(s?a+next+s:next+next);
  }
  const rows=names.map(name=>{
    const freq=mix(node,name);
    const tag=name.padEnd(4);
    if(!freq)return tag+' 未收錄';
    return tag+(node.hands[name]?' ':'~')+freq.map(x=>pct(x).padStart(8)).join(' ');
  });
  const parts=['## '+key+' 和相鄰手牌','~ 代表每 5% 一格的近似值。未收錄的格子不能當成棄牌。',
    block(['     '+node.actions.map(a=>actionLabel(a,node).padStart(8)).join(' '),...rows])];
  const pair=boundary(node,key);
  if(pair){
    const {keys,freq,action,local}=pair;
    parts.push((local?'看這兩格，':'另外看這組相鄰牌，')+actionLabel(action,node)+' 從 '+keys[0]+' 的 '+pct(freq[0])+' 變成 '+keys[1]+' 的 '+pct(freq[1])+'，相差 '+(Math.abs(freq[0]-freq[1])*100).toFixed(1)+'%。頻率跳得很遠，選錯行動的代價也一定很大嗎？');
  }
  return parts;
}

function composition(node,key){
  const d=compose(node);
  if(!d)return ['缺少完整的到達權重，無法從格數反推每一種牌在行動裡占多少。'];
  const g=d.groups.find(group=>group.id===familyOf(key));
  const parts=['## 從手牌看行動，再從行動看手牌',weightNote(node,key)+'全範圍按到達權重換算，共約 '+count(d.total)+' 組。部分策略經過取整，加總會和原解略有出入。'];
  const selected=g?.hands.find(h=>h.name===key);
  if(g){
    parts.push('把相似手牌分組，這一類共 '+count(g.mass)+' 組，包含 '+g.hands.map(h=>h.name).join('、')+'。'+
      (selected?'其中 '+key+' 占 '+count(selected.mass)+' 組。'+(selected.mass<.1?'到達權重很低，這一格對整體策略的影響有限。':''):'這組統計沒有納入 '+key+'。'),
      '數字先列有效組合數。左圖看同類牌有多少走這條線。右圖換個分母，已經看到這個行動，同類牌又占了多少？',
      block(node.actions.map((action,i)=>{
        const value=g.actionMass[i],rate=value/g.mass,share=value/d.actionMass[i];
        return actionLabel(action,node).padEnd(7)+count(value).padStart(7)+'  '+bar(rate)+' '+pct(rate).padStart(7)+'  '+
          (d.actionMass[i]?bar(share)+' '+pct(share).padStart(7):'—');
      })));
  }
  const freq=mix(node,key)||node.actions.map(a=>a.freq);
  const i=freq.indexOf(Math.max(...freq)),total=d.actionMass[i];
  if(total){
    const top=d.groups.flatMap(group=>group.hands).map(h=>({name:h.name,value:h.mass*h.freq[i]}))
      .filter(h=>h.value>0).sort((a,b)=>b.value-a.value).slice(0,6);
    parts.push('### '+actionLabel(node.actions[i],node)+' 約 '+count(total)+' 組，哪些手牌貢獻最多？',
      '依到達組合數乘上行動頻率排序。長條表示占這條線的比例。',
      block(top.map(({name,value})=>name.padEnd(5)+count(value).padStart(6)+'  '+bar(value/total)+' '+pct(value/total))));
  }
  return parts;
}

function decisions(node,key,rows){
  const row=cells=>'| '+cells.join(' | ')+' |';
  const exact=x=>Math.round(x*100000)/1000+'%';
  const titles=['底牌','到達權重','勝率',...node.actions.map(a=>actionLabel(a,node))];
  const body=rows.map(r=>row([boardText(r.cards),exact(r.reach),pct(r.equity),
    ...r.freq.map((f,i)=>exact(f)+' / '+r.ev[i].toFixed(5))]));
  return ['### '+node.actor+' 拿 '+key+' 的逐花色策略',
    '行動欄依序列出頻率 / EV（bb）。勝率保留到 0.1%。即使解庫顯示某個行動的頻率為 0%，仍可比較它的 EV。',
    [row(titles),row(titles.map(()=>'---')),...body].join('\n')];
}

function post(node,key){
  const combos=shapes(node,key);
  const measured=combos.some(c=>c.equity!=null);
  const parts=['## '+key+' 在 '+boardText(node.board)+' 上的花色差異',
    rankStory(node.board,key)];
  const group=rankText(node,key);
  if(group)parts.push(group);
  if(!combos.length)return [...parts,'沒有可列出的組合。'];
  parts.push(measured?'各列依序列出底牌、到達權重和對當下對手範圍的攤牌勝率。只列到達權重至少 0.5% 的組合，長條圖中的百分比取整至 1%，對手繼續後得再重算。':
    '只排除與公共牌衝突的組合。前面幾輪可能已經篩掉部分花色，無法由合併頻率回推各花色的策略。',
    block(combos.map(c=>boardText(c.combo)+'  '+(measured?(c.weight+'%').padStart(5)+'  '+bar(c.equity/100)+' '+(c.equity+'%').padStart(4)+'  ':'')+
      (c.sf?'同花順':c.flush?'同花':c.draw?'聽花':c.back?'後門花':'無花可追'))));
  const rows=measured?suitRows(node,key,combos):[];
  if(rows.length)parts.push(...decisions(node,key,rows));
  const note=node.hands[key]&&suitGap(node,key,rows);
  if(note)parts.push(note);
  else if(rows.length)parts.push('比較 EV 時，先固定同一列底牌。每個花色走到這一步的機率可能不同，合併策略要按到達權重取平均。若最高頻行動與最高 EV 不同，微小的 EV 差距可能來自解算收斂或取整誤差。');
  if(measured)parts.push('依花色看權益曲線',combos.map(c=>
    '['+boardText(c.combo)+'](https://ai-poker-wizard.app/study/'+suitChart(node,key,c)+'.md)').join(' · '));
  parts.push('## 扣掉手上的兩張牌',removalText(node,combos));
  return parts;
}

export function rangeText(node,key){
  return (node.board?post(node,key):[...nearby(node,key),...composition(node,key),...(node.grid?grid(node):[])]).join('\n\n');
}
