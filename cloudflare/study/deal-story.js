import {jointDeal} from './deal-mass.js';
import {handEffect} from './deal-projection.js';
import {boardText} from './notation.js';

export function fraction(v,d=2){
  if(v==null)return '—';
  const x=(Math.max(0,Math.min(1,v))*100).toFixed(d);
  if(v>0&&+x===0)return '＜'+10**-d+'%';
  if(v<1&&+x===100)return '＞'+(100-10**-d)+'%';
  return x+'%';
}
const mass=v=>v>0&&v<.0005?'不到 0.001':v.toFixed(3);
export const dealMethod='先留下所有到達權重大於零的底牌。每一組能配到的對手組合數，都要扣掉和手上兩張牌重疊的部分。把到達權重乘上這個數，再除以全範圍的乘積總和，才是這一組在所有合法對局中的占比。個別底牌的勝率不變，平手各分一半。';

function effect(cards,index,key,combo){
  const info=handEffect(cards,index,key,combo);
  const {pos}=cards[index],other=cards[1-index].pos;
  const hand=combo?boardText(combo):key;
  if(!info)return {title:pos+' 沒有 '+hand,note:'這組牌沒有到達目前這一步。可以改看另一家或換一手牌。'};
  const {remaining,weight,p}=info;
  const prefix=combo?'':'把各花色按到達率加權，';
  const title=pos+' 拿 '+hand+'，'+other+' 還能拿哪些牌？';
  const note=other+' 的範圍按到達率加權後有 '+mass(info.other)+' 組。'+prefix+'扣掉撞牌後剩 '+mass(remaining)+' 組。';
  const change=100*(p-weight);
  const reason=Math.abs(change)<.005?'這手牌的占比幾乎沒變。':
    '這手牌能配到的對手組合比平均'+(change<0?'少，即使自己勝率不變，對整體的影響也會變小。':'多，在實際對局裡就更常出現。');
  return {title,note,reason,info};
}

function greatestDifference(cards,index){
  const groups=new Map();
  for(const r of cards[index].rows){
    const a=groups.get(r.key)||{key:r.key,p:0,weight:0};
    a.weight+=r.weight;
    a.p+=r.p;
    groups.set(r.key,a);
  }
  const biggest=[...groups.values()].sort((a,b)=>Math.abs(b.p-b.weight)-Math.abs(a.p-a.weight))[0];
  const {key,p,weight}=biggest;
  const delta=100*Math.abs(p-weight);
  if(delta<.05)return '這個範圍裡，沒有一種牌型的占比改變超過 0.05 個百分點。';
  return '在 '+cards[index].pos+' 的範圍裡，占比變動最大的是 '+key+'，從 '+fraction(weight)+' '+(p>weight?'升到 ':'降到 ')+fraction(p)+'。';
}

export function dealStory(id,side,key,combo){
  const cards=jointDeal(id),seat=cards[+side];
  const sum=cards[0].plainEquity+cards[1].plainEquity;
  const total=(sum*100).toFixed(2)+'%';
  const takeaway=Math.abs(sum-1)<.00005?
    '加總剛好接近 100%，也可能只是幾類牌的偏差互相抵消。下一步看看哪些牌的占比改變最多。':
    '各自算平均，等於假設每手牌都能配到一樣多的對手組合。拿到對方也常有的牌，這個假設就容易失準。';
  const price=100*(seat.equity-seat.plainEquity);
  const change=Math.abs(price)<.005?seat.pos+' 的整體勝率幾乎沒變。':
    seat.pos+' 的整體勝率'+(price>0?'增加 ':'減少 ')+Math.abs(price).toFixed(2)+' 個百分點。';
  const thin=cards.filter(s=>s.shownShare<.99).map(s=>s.pos+' 只保留到達權重至少 0.5% 的組合，會留下原範圍的 '+fraction(s.shownShare)+'。').join('');
  return {cards,total,takeaway,change,thin,...effect(cards,+side,key,combo),shift:greatestDifference(cards,+side)};
}

export function dealText(id,mode,side,key,combo,md){
  const story=dealStory(id,side,key,combo);
  const {cards,info}=story;
  return [
    '## 兩家的勝率加起來是多少？',
    dealMethod,
    md(['位置','原始組合數','到達權重總和','只按自己到達率平均','兩家配牌後的勝率'],
      cards.map(s=>[s.pos,s.rows.length,mass(s.mass),fraction(s.plainEquity),fraction(s.equity)])),
    '兩家各自平均再相加，得到 '+story.total+'。'+story.takeaway,story.change,story.thin,
    '## '+story.title,story.note,
    ...(info?['這手牌占比從 '+fraction(info.weight,3)+' 變成 '+fraction(info.p,3)+'。'+story.reason]:[]),
    story.shift,
    '下方分布依'+(mode==='joint'?'合法配牌後的機率':'每家各自的到達權重')+'計算。所有正權重底牌都參與，包含低於 0.5% 的組合。個別行動與 EV 表仍沿用原本的 0.5% 收錄門檻。'
  ].filter(Boolean).join('\n\n');
}
