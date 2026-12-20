import {readJam,jamEdges} from './jam-pressure.js';
import nodes from './data.js';
import {historyText} from './notation.js';

const host='https://ai-poker-wizard.app/study/';
export const combosText=n=>n>0&&n<.005?'不到 0.01':n.toFixed(2);
export const pct=(v,n=2)=>(v*100).toFixed(n)+'%';
export const signed=(v,n=3)=>(v>=.5*10**-n?'+':'')+(Math.abs(v)<.5*10**-n?0:v).toFixed(n);
const moving=s=>s.mode==='half'?'減半':'移除';
export const handName=s=>s.link.opener+' 拿 '+s.hero;
export function question(s){
  const {seat}=s.link;
  return `${seat} 推進來，${handName(s)} 要接嗎？`;
}
export function setting(s){
  const {depth,opener,seat,open}=s.link;
  const latest=seat==='BTN'?'兩盲都蓋牌，':seat==='SB'?'大盲蓋牌，':seat==='BB'?'':'其餘玩家都蓋牌，';
  return `八人桌各 ${depth}bb，${opener} 開到 ${open}bb，${seat} 直接全下。${latest}輪回 ${opener}。`;
}
export function priceRule(s){
  return `現在底池 ${nodes[s.link.reply].pot}bb。跟注要再補 ${s.call}bb，跟完總共 ${s.pot}bb。分回 ${s.call} ÷ ${s.pot} ≈ ${pct(s.price)} 就打平。`;
}
export function directRead(s){
  const d=s.delta, diff=Math.abs(d);
  const result=diff<.0005?'兩個行動的 EV 四捨五入後相同':
    `跟注比棄牌${d>0?'多':'少'}賺 ${diff.toFixed(3)}bb`;
  if(s.rare)return `這條線極少出現。${s.link.seat} 的全下率只有 ${pct(s.jam,3)}。即使這裡${result}，也別用它畫出整個位置的防守界線。`;
  if(diff<=.02)return `${result}。兩個行動很接近，求解的收斂誤差就可能影響排序。可以先找哪幾手牌讓這個決定這麼接近。`;
  return `${result}。換一個全下的位置，先確認跟注的價格變了多少，再比較對方的手牌。`;
}
function extremes(s,side){
  return s.rows.filter(r=>side*r.edge>0).sort((a,b)=>side*(b.impact-a.impact)).slice(0,2).map(r=>r.name).join('、');
}
export function tugRead(s){
  const lose=extremes(s,-1),win=extremes(s,1);
  if(!lose)return `估算中，${s.hero} 對每一類全下牌的勝率都達到這個價格。只從這些牌裡調整比例，很難讓它變成棄牌。`;
  if(!win)return `估算中，${s.hero} 對每一類全下牌的勝率都沒超過價格。就算只留最好打的一手，跟注仍缺少足夠的勝率。`;
  return `${s.hero} 遇上 ${lose}，平均分回的底池不夠付跟注。遇上 ${win}，贏回的籌碼則有剩。要看哪一邊影響大，還得數各有幾組。`;
}
export function reaction(s){
  const gap=(s.after.eq-s.base.eq)*100;
  const side=s.after.eq-s.price;
  if(!s.mode)return tugRead(s);
  const change=Math.abs(gap)<.005?'幾乎不變':(gap>0?'上升':'下降')+' '+Math.abs(gap).toFixed(2)+' 個百分點';
  const price=Math.abs(side)<.00005?'剛好打平':(side>0?'高出':'低於')+'門檻 '+Math.abs(100*side).toFixed(2)+' 個百分點';
  return `將 ${s.remove.join('、')} 的全下組數${moving(s)}，${s.hero} 的估計勝率${change}，${price}。跟注的價格沒變。`;
}
export function baselineNote(s){
  const estimated=s.base.ev,solver=s.delta;
  // Compare the two unmodified ranges. Removing a hand in the sandbox must
  // never change the warning about the starting data.
  const reversal=Math.abs(solver)>=.0005&&Math.abs(estimated)>=.0005&&solver*estimated<0;
  const equity=s.price+solver/s.pot;
  const facts='原解推算的攤牌權益為 '+pct(equity)+'，跟注相對棄牌 '+signed(solver)+'bb。只看兩家，未調整前試算為 '+signed(estimated)+'bb。';
  return {reversal,text:reversal?facts+'兩者方向相反。決策以原解為準，試算用來比較拿掉哪些牌影響最大。':facts};
}
export function compareFolds(s){
  if(s.mode||s.link.depth!==30||s.link.opener!=='CO')return '';
  if(s.hero==='AJo')return 'jam-bunching';
  return ['33','ATo','KJs','A5s'].includes(s.hero)?'jam-fold-checks':'';
}
export function method(s){
  return [
    '原解這裡跟完就攤牌。跟注金額加上跟注相對棄牌多出的 EV，再除以跟完後的底池，就能反推攤牌權益。試算只改全下的組成。手牌組數依原本的全下頻率加權，扣除你手上兩張牌後，再按剩下的比例分配。沒有重新求解，也沒有計入其他人棄牌透露的資訊。',
    '每兩類手牌用 25 萬次隨機發牌估算攤牌勝率，平手分池。可能受抽樣及組合權重取整影響。試算盈虧等於勝率與門檻的差乘上最終底池。',
    s.precise?'': '這一條線有些手牌只提供概略頻率，以每 5 個百分點一格重建。請留意少數組合的誤差。',
  ].filter(Boolean).join('');
}
export function jamText(parts){
  const s=readJam(parts);
  if(!s)return null;
  const {id,reply,opener,seat}=s.link;
  return [
    '# '+question(s),
    'MTT · ChipEV · 等碼 · 翻前',
    setting(s),priceRule(s),
    '## 原解的決定',
    `${seat} 全下 ${pct(s.jam,3)}。${opener} 拿 ${s.hero}，跟注 ${pct(s.hold)}。棄牌 EV ${s.foldEV.toFixed(3)}bb，跟注 EV ${s.callEV.toFixed(3)}bb，差 ${signed(s.delta)}bb。`,
    directRead(s),baselineNote(s).text,'## 全下範圍裡誰在影響這手牌？',tugRead(s),
    `只按兩家手牌試算。原來還有 ${combosText(s.base.mass)} 組，估計勝率 ${pct(s.base.eq)}，跟注比棄牌多出的 EV 為 ${signed(s.base.ev)}bb。`,
    ...(s.mode?[reaction(s),`改動後剩下 ${combosText(s.after.mass)} 組，估計勝率 ${pct(s.after.eq)}，跟注與棄牌的 EV 差為 ${signed(s.after.ev)}bb。`]:[]),
    ['| '+seat+' 全下牌 | 原本組數 | 調整後組數 | '+s.hero+' 勝率 | 對原試算的貢獻（bb） |',
      '|---|---:|---:|---:|---:|',...s.rows.map(r=>`| ${r.name} | ${combosText(r.w)} | ${combosText(r.weight)} | ${pct(r.eq)} | ${signed(r.impact)} |`)].join('\n'),
    '## 哪些牌接近跟棄分界？',
    '按已收錄手牌的跟注與棄牌 EV 差距排序。各列都沿用原解。',
    jamEdges(s.link).slice(0,6).map(r=>`- ${r.name}　跟注 ${pct(r.hold)}，跟減棄 ${signed(r.delta)}bb，到達約 ${combosText(r.reach)} 組`).join('\n'),
    '## 如何解讀',method(s),
    ...(compareFolds(s)?['[如果計入另外六家的蓋牌呢？]('+host+'lesson/'+compareFolds(s)+'.md)']:[]),
    ...[id,reply].map((k,i)=>'['+historyText(nodes[k])+']('+host+'pair/'+s.link.slug+(i?'/3jam/defender/flat/':'/2/opener/shove/')+s.hero+'.md)'),
    '[開啟這個比較]('+host+s.path+')',
  ].join('\n\n');
}
