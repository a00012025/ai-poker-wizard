import {approachPath,approachState,inspectApproach,moveApproach,metricName,stepName,stageLabel,tracks} from './approach-model.js';
import {exposure as duelExposure} from './pressure-pair.js';
import {priceReading} from './approach-returns.js';
import {openerComparison} from './approach-shift.js';
import {pct,precisePct,historyText} from './notation.js';
import {actionLabel} from './evidence.js';

const base='https://ai-poker-wizard.app/study/';
export const seatsOf=n=>n.positions.map((seat,i)=>seat+' '+n.stacks[i]+'bb');
export const heroName=p=>p.node.actor+' '+p.node.stacks[p.hero]+'bb';
export const priceMenu=p=>p.node.actions.map(a=>actionLabel(a,p.node)).join('、');
export const rpValue=p=>p.rp==null?'無資料':+(100*p.rp).toFixed(2)+'%';
export const missingStages=d=>d.missing.length?'這條線尚未收錄 '+d.missing.map(stepName).join('、')+'。':'';
function priorWager({current,reference,extra}){
  const points=[reference,current].filter(Boolean);
  const label=p=>p.step==='chip'?'打 Chip EV 時':'剩 '+stepName(p.step)+' 時';
  const rare=p=>p.wagerRate<.001;
  const rate=p=>rare(p)?'只有 '+Number((100*p.wagerRate).toFixed(4))+'%':'有 '+precisePct(p.wagerRate);
  const [a,b]=points;
  return current.opponent+' 面對 '+extra.facing+'，'+label(a)+rate(a)+' 會'+extra.action+
    (b?'，'+label(b)+rate(b):'')+'。'+
    (points.some(rare)?'這個動作的頻率低於 0.1% 時，後續的回應範圍只供核對。':'');
}

export function exposureNote(d){
  const {exposure,extra,current:{opponent,node,hero,villain}}=d;
  if(!exposure)return '';
  if(extra&&!extra.first)return priorWager(d)+duelExposure(node,hero,villain);
  const {left,behind,effective}=exposure;
  const risk=left?'輸了還剩 '+left+'bb':'輸了就出局';
  const later=behind.length?'身後的 '+behind.join('、')+(left?' 能':' 也能')+'讓 '+node.actor+' 出局。':
    '身後沒有一家能單獨淘汰 '+node.actor+'。';
  return '只和 '+opponent+' 打光 '+effective+'bb，'+node.actor+' '+risk+'。'+later;
}

export function riskRows(p,both){
  const {node,opponent,reverse}=p;
  const line=(actor,other,risk)=>[actor+' 對 '+other,risk.bf?.toFixed(3)??'—',rpValue(risk)];
  const lines=[line(node.actor,opponent,p)];
  if(both)lines.push(line(opponent,node.actor,reverse));
  return lines;
}
export const caveat='RP 是兩人投入相同籌碼、不計底池死錢時，損益兩平需要多出的勝率。開池後能棄牌、跟注或再加注，不能把 RP 直接加在底池賠率上。';
export const formatRate=r=>r.total==null?'無選項':r.rate==null?'—':(r.mix.approx?'約 ':'')+pct(r.rate);

export function mixLine(p){
  if(p.zeroShown)return '組數顯示為 0，無法比較行動頻率';
  if(!p.mix)return '這手牌沒有策略資料';
  const list=p.node.actions.flatMap((a,i)=>p.mix.freq[i]>0?[actionLabel(a,p.node)+' '+pct(p.mix.freq[i])]:[]);
  return (p.mix.approx?'約 ':'')+list.join('、');
}

const combos=x=>x>0&&x<.005?'不到 0.01 組':+x.toFixed(2)+' 組';
export function counts(p){
  if(p.count==null)return '';
  return '走到這裡 '+combos(p.reach)+'，其中'+metricName(p.metric,p.node)+' '+combos(p.count);
}
export function evChoices(p){
  return p.ev?.map((v,i)=>[actionLabel(p.node.actions[i],p.node),v.toFixed(5)])||[];
}
export const scaleNote='若一手牌的行動權重加總不等於 100%，圖表會將各行動的權重除以總權重，換算成頻率。';
export const evRule='各階段分開看。只比較同一行動點的 EV，Chip EV 以 bb 計，獎金 EV 沿用 GTO Wizard 的單位。相近的 EV 可能受收斂誤差影響。';

export function changeLine(d){
  const {current:c,reference:r,hand,metric}=d;
  const name=metricName(metric,c.node,d.points);
  if(!r){
    const detail=c.rate==null?(c.zeroShown?'這一步的組數顯示為 0，':'')+'沒有 '+hand+' 的策略資料。':
      hand+' 的'+name+'率是 '+formatRate(c)+'。';
    return detail+c.node.actor+' 整體'+name+'率是 '+pct(c.total)+'。目前只收錄這個階段。';
  }
  if(r.total==null||c.total==null){
    const missing=c.total==null?c:r;
    const where=r.total==null&&c.total==null?'這兩個階段都':'剩 '+stepName(missing.step)+' 時';
    return where+'沒有'+name+'這個選項。可以改看跟注或全下的頻率。';
  }
  const total='整體'+name+'率從 '+pct(r.total)+' 變成 '+pct(c.total)+'。';
  if(r.zeroShown||c.zeroShown){
    const where=r.zeroShown&&c.zeroShown?'兩個階段':stageLabel(r.zeroShown?r.step:c.step);
    return total+where+' 的 '+hand+' 組數顯示為 0，無法比較'+name+'率。'+
      '前面可能已經改用其他打法，或只有極少數組合走到這裡。';
  }
  if(c.rate==null||r.rate==null)return total+'有一邊缺少 '+hand+' 的策略，無法逐手對照。';
  const particular=hand+' 從 '+formatRate(r)+' 變成 '+formatRate(c)+'。';
  const delta=c.total-r.total,individual=c.rate-r.rate;
  if(Math.abs(individual)<.0005&&c.count!=null&&r.count!=null&&Math.abs(c.reach-r.reach)>.4&&
    Math.abs(c.count-r.count)>.4)
    return hand+(r.rate===1&&c.rate===1?' 兩次都會'+name:' 的'+name+'率都接近 '+formatRate(c))+
      '，但實際'+name+'的組數從 '+combos(r.count)+'變成 '+combos(c.count)+'。差別在於前面有多少組牌走到這一步。';
  const reverse=delta*individual<0&&Math.abs(delta)>.001&&Math.abs(individual)>.01;
  if(reverse)return total+hand+' 卻往反方向走，從 '+formatRate(r)+' 變成 '+formatRate(c)+'。';
  if(Math.abs(delta)<.01&&Math.abs(individual)>.2)return '整體'+name+'率相差不到 1%，'+
    hand+' 卻從 '+formatRate(r)+' 變成 '+formatRate(c)+'。';
  if(Math.abs(individual)<.0005&&Math.abs(delta)>.03)return total+hand+' 在這兩個情境都約為 '+formatRate(c)+'。';
  return total+particular;
}

export function switches(o){
  if(!o)return [];
  const top=sign=>o.rows.map(r=>({hand:r.hand,count:(r.after-r.before)*sign}))
    .filter(r=>r.count>=.005).sort((a,b)=>b.count-a.count).slice(0,3);
  return [{side:'減少',count:o.lost,items:top(-1)},{side:'增加',count:o.added,items:top(1)}];
}

export function overlapNote(d){
  const o=d.overlap;
  if(!o)return '';
  const changed=o.rows.some(r=>Math.abs(r.afterReach-r.beforeReach)>.005);
  return '同一類牌在兩邊取較少的組數，合計有 '+o.common.toFixed(2)+' 組重疊。'+
    (changed?'前面幾步已經篩過一輪，增減也包含走到這一步的牌變多或變少。':'每手牌的組數乘上選這個行動的頻率，再比較兩邊的差。');
}

export function priceNote(d){
  const {current:c,reference:r}=d;
  if(!r)return '';
  const a=stepName(r.step),b=stepName(c.step);
  if(d.opening){
    const seat=c.node.actor==='BB'?c.opponent:c.node.actor;
    if(r.openSize&&c.openSize&&r.openSize!==c.openSize){
      const at=step=>step==='chip'?'Chip EV（Single Size）':'剩 '+stepName(step)+' 時';
      return at(r.step)+' '+seat+' 開到 '+r.openSize+'bb，'+at(c.step)+' 則開到 '+c.openSize+
        'bb。開池尺寸也會影響 BB 的防守範圍，不能把頻率差異都歸給 ICM。';
    }
    const setup=(r.step==='chip'||c.step==='chip')?'Chip EV 採用 Single Size 解。':'';
    const start=c.openSize?seat+' 的開池尺寸都是 '+c.openSize+'bb。':'兩邊都是 SB limp。';
    return setup+start+(d.priceChange?'兩邊可選的行動或尺寸不同，也會影響 BB 的策略。':
      '兩邊可選的行動和尺寸相同，還要考慮獎金壓力和桌外的碼量分布。');
  }
  return d.priceChange?a+' 和 '+b+' 的下注尺寸或可選行動不同。換了價格，對手繼續的範圍也會變。不能把整段差距都歸給 ICM。':
    '這兩個情境在這一步面對相同價格、也有相同的加注選項。桌外的籌碼分布和獎金壓力仍可能一起變動。';
}

export function sameCost(d){
  if(!d.parallel)return;
  const rows=[{...d.current,spot:d.spot,extra:d.extra},d.parallel]
    .sort((a,b)=>a.villain-b.villain).map(p=>{
      const i=p.node.actions.findIndex(a=>a.code==='C'),j=p.node.actions.findIndex(a=>a.code==='F');
      const delta=p.ev&&i>=0&&j>=0?p.ev[i]-p.ev[j]:null;
      const ev=delta==null?'—':(delta>0?'+':'')+delta.toFixed(5);
      const label=p.opponent+' 推 '+p.extra.size+'bb';
      const pct=v=>v==null?'—':+(100*v).toFixed(2)+'%';
      return {spot:p.spot,label,ev,rate:p.rate,total:p.total,
        hand:pct(p.rate),range:pct(p.total)};
    });
  const title='都補 '+d.price.cost+'bb，換誰推有差嗎？';
  const [a,b]=rows;
  const points=v=>+(Math.abs(v)*100).toFixed(2)+'%';
  const delta=b.rate-a.rate;
  const note=rows.some(r=>r.rate==null)?'其中一邊沒有這手牌的策略，保留空格。':
    '兩邊整體跟注全下率相差 '+points(b.total-a.total)+'，'+d.hand+
    (delta===0?' 在兩邊一樣。':' 相差 '+points(delta)+'。')+
    '換了開池方，也換了他的範圍和碼量。';
  return {title,rows,note,unit:d.current.node.unit};
}

export function approachText(parts){
  const state=approachState(parts);
  if(!state)return null;
  const d=inspectApproach(state),c=d.current,r=d.reference;
  const result=['# 從 Chip EV 到泡沫期 · '+d.title+' · '+d.hand,
    '千人賽 · '+tracks[d.track]+'。'+seatsOf(c.node).join('、')+'。',
    (r?'比較 '+stageLabel(r.step)+' → ':'')+stageLabel(c.step)+'。'+changeLine(d)];
  if(d.exposure)result.push(exposureNote(d));
  if(d.price)result.push(priceReading(d));
  const peer=sameCost(d);
  if(peer)result.push('## '+peer.title,
    peer.rows.map(p=>'- ['+p.label+']('+base+approachPath(moveApproach(state,{spot:p.spot}))+')　全範圍跟注全下 '+
      p.range+'，'+d.hand+' 跟注全下 '+p.hand+'，跟注減棄牌 EV '+p.ev+' '+peer.unit+'。').join('\n'),peer.note);
  if(r)result.push(priceNote(d));
  if(d.missing.length)result.push(missingStages(d));
  const comparison=openerComparison(d);
  if(comparison){
    result.push('## 換開池位置 · '+stageLabel(c.step)+' · '+heroName(c)+' · '+(d.byHand?'只看 '+d.hand:'全範圍'),
      '固定同一桌和回應席位。開池方加到 2bb，中間各家都棄牌。以下只列本階段已收錄的對手。',
      comparison.rows.map(p=>'- ['+p.opener+' '+p.stack+'bb]('+base+approachPath(moveApproach(state,{spot:p.spot}))+')　'+p.detail).join('\n'));
    if(comparison.commitment)result.push(comparison.commitment.note);
    result.push(comparison.insight);
  }
  if(d.overlap){
    for(const s of switches(d.overlap)){
      const items=s.items.map(h=>h.hand+' '+h.count.toFixed(2)+' 組');
      result.push(s.side+' '+s.count.toFixed(2)+' 組。'+(items.length?'變化最大的是 '+items.join('、')+'。':''));
    }
    result.push(overlapNote(d));
  }
  const metric=metricName(d.metric,c.node,d.points);
  const detail=p=>{
    if(!p.ev)return '';
    const choices=evChoices(p).map(([a,v])=>a+' '+v).join('、');
    return (p.count==null?'':counts(p)+'。')+'EV（'+p.node.unit+'）'+choices+'。';
  };
  result.push('## 固定位置與手牌，'+(r?'比較':'查看')+metric+'頻率',
    d.points.map(p=>'- '+stageLabel(p.step)+' · '+historyText(p.node)+'。可選 '+priceMenu(p)+'。'+
      '全範圍'+metric+' '+(p.total==null?'無此行動':pct(p.total))+'。'+d.hand+' '+mixLine(p)+'。'+detail(p)+
      riskRows(p,d.defence||d.extra||d.opening).map(([direction,bf,rp])=>direction+' 的 BF '+bf+'，RP '+rp+'。').join('')+
      '[逐手策略]('+base+'spot/'+p.id+(p.mix?'/'+d.hand:'')+')').join('\n'),caveat,evRule,
      (d.points.some(p=>p.step==='chip')?'同一桌以 Chip EV 為籌碼基準。':'')+'各站百分比為剩餘人數占起始人數的比例。缺少的決策不作內插。');
  if(d.points.some(p=>p.mix?.scaled))result.push(scaleNote);
  if(d.sides.length)result.push(d.sides.filter(s=>s.spot!==d.spot).map(s=>
    '['+s.title+']('+base+approachPath(moveApproach(state,{spot:s.spot}))+')').join(' · '));
  result.push('[比較其他手牌]('+base+approachPath(d)+')');
  return result.join('\n\n');
}
