import nodes from './data.js';
import {actionOverlap,overlapParts} from './action-overlap.js';
import {classes} from './hand-classes.js';
import {jamTo,precisePct,stageText} from './notation.js';
import {handBreakdown,portionNames,portionKeys,comboText,totalText} from './opening-overlap-display.js';

const cache=new WeakMap();
const method='開池包含非全下加注和直接全下。每手牌的花色組數乘上開池比例，取兩桌較小的值算重疊，差額算在多開的那桌。總開池率取自報表，組數逐手加總後才四捨五入。';

// Preserve the actual effective shove size. A button may raise to 11.9bb
// without going all-in, even on a tree with a 12bb option.
function caption(n,other,count,i){
  const {actor,depth,stacks,positions}=n;
  const sameSeat=actor===other.actor&&depth===other.depth&&stageText(n)===stageText(other);
  const changed=sameSeat?positions.flatMap((p,j)=>stacks[j]!==other.stacks[j]?[p+' '+stacks[j]+'bb']:[]):[];
  // A total can round to zero even for a 0.01% shove with QQ.
  const actions=n.actions.filter((a,j)=>a.code!=='F'&&(a.freq>0||classes.some(h=>n.hands[h].freq[j]>0)));
  const pricing=actions.map(({code,jam,freq})=>{
    const amount=code==='RAI'?depth:Number(code.slice(1));
    return (jam?jamTo(amount,depth,'全下 '):'開到 '+amount+'bb')+(freq<.0001?'（＜0.01%）':'');
  });
  return {
    name:(i?'乙桌':'甲桌')+' · '+actor+' '+depth+'bb',
    source:[stageText(n),...changed],prices:pricing,
    mixed:actions.some(a=>a.jam)&&actions.some(a=>!a.jam),
    rate:precisePct(actions.reduce((s,a)=>s+a.freq,0)),count:totalText(count)
  };
}

// A sparse row stores the three portions and the two jam rates.
function project(rows){
  const hands={};
  for(const {hand,before,after,beforeJam,afterJam} of rows){
    if(!before&&!after)continue;
    const {common,lost,added}=overlapParts(before,after);
    hands[hand]=[common,lost,added,beforeJam,afterJam];
  }
  return hands;
}

export function openingOverlapData(spec){
  if(cache.has(spec))return cache.get(spec);
  const {from,to,hand}=spec;
  const a=nodes[from],b=nodes[to],overlap=actionOverlap(a,b,'open');
  if(!overlap||!classes.includes(hand))throw Error('Invalid opening overlap '+from+' / '+to+' / '+hand);
  const {rows,...totals}=overlap;
  const reader={hand,hands:project(rows),seats:[a.actor,b.actor]};
  const tables=[caption(a,b,totals.before,0),caption(b,a,totals.after,1)];
  const model={...totals,tables,reader,method};
  cache.set(spec,model);
  return model;
}

export function openingOverlapText(spec){
  const model=openingOverlapData(spec);
  const {tables,reader}=model;
  const summary=tables.map(t=>t.name+'（'+t.source.join(' · ')+'），'+t.prices.join('、')+'，開池 '+t.rate+'，共 '+t.count+' 組。');
  const total=portionKeys.map(k=>portionNames[k]+' '+totalText(model[k])+' 組').join('，');
  const names=['手牌','甲桌開池','乙桌開池',...portionKeys.map(k=>portionNames[k]+'（組）')];
  const lines=[names.join(' | '),names.map(()=>'---').join(' | ')];
  // Group only equal displayed counts and rates. Keep the example on its
  // own line, even if both tables would always fold it.
  const groups=new Map();
  for(const hand of [reader.hand,...classes.filter(h=>h!==reader.hand&&reader.hands[h])]){
    const {sides,portions}=handBreakdown(reader,hand);
    const cells=sides.map((s,i)=>s.rate+'（'+comboText(s.count)+' 組）'+
      (s.count&&tables[i].mixed?'，加注 '+precisePct(s.raise)+'、全下 '+precisePct(s.jam):''));
    const values=cells.concat(portionKeys.map(k=>comboText(portions[k]))).join(' | ');
    if(hand===reader.hand)lines.push(hand+' | '+values);
    else if(groups.has(values))groups.get(values).push(hand);
    else groups.set(values,[hand]);
  }
  for(const [values,keys] of groups)lines.push(keys.join('、')+' | '+values);
  return ['### 兩桌各開哪些牌？',...summary,total+'。'+method,
    '同一列的數字適用於每一手牌。未列出的手牌兩桌都棄牌。',lines.join('\n')].join('\n\n');
}
