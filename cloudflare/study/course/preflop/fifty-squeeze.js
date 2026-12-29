import nodes from '../../data.js';
import {available,classSize,handFrequency} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {unit,grid,figure} from './evidence.js';

function buttonAfterRemoval(hero){
  const n=nodes['course-sq50-btn'];
  const sums=[0,0];
  for(const [h,detail] of Object.entries(n.hands)){
    const reach=detail.reach*available(hero,h)/classSize(h);
    handFrequency(h,detail).forEach((f,i)=>sums[i]+=reach*f);
  }
  return [hero,sums.map(x=>+x.toFixed(3))];
}

// Enumerated off-line. Fix LJ's spades and expand each of the two responders'
// classes into suit pairs. Reject overlaps and weight each legal pair by
// reach/classSize * p(action) at each respective node. Deal all C(46,5)
// boards without the folded player's cards and split ties. Earlier folded
// players have no known cards in this calculation. These are pot shares,
// never the solver's action EVs or inferred from an overall call percentage.
const showdownShares=[
  ['ATs',[0.312723083,0.305487066,0.190394926]],
  ['AJs',[0.332020530,0.300829581,0.207694299]]
];

export const fiftySqueeze=unit('core-squeeze',[{
  id:'field-squeeze-ten',sources:'core-squeeze-ace-ten',
  title:'50bb，面對 BTN 擠壓，LJ 的 ATs 比 AJs 更適合推嗎？',
  intro:'LJ 開到 2.3bb，HJ 平跟，BTN 擠到 8.1bb，兩盲棄牌。ATs 約六成推到 50bb，AJs 卻主要平跟。兩手都擋住 AA 和 AK。真正不同的地方，是 T 和 J 分別拿走了哪些 BTN 會跟的牌，還有多少原本會棄牌的組合。',
  nodeIds:['sq50-LJ-HJ-BTN-raise','sq50-LJ-HJ-BTN','course-sq50-hj','course-sq50-btn','course-sq50-btn-multi','sq20-LJ-HJ-BTN-raise','sq30-LJ-HJ-BTN-raise'],
  focus:'ATs',holding:'AsTs',
  sections:[
    {title:'先看兩手牌推和跟各賺多少',
      paragraphs:[
        '底池已經有 15.2bb。LJ 補 5.8bb，還能留 41.9bb 打翻後。拿 ATs 平跟比棄牌多賺 0.192bb，推多賺 0.194bb。原解約六成推，兩個選項其實接近打平。',
        '換 AJs，跟注賺 0.609bb，推賺 0.423bb。直接比全下的 EV，反而是 AJs 更高。它不推的原因，是平跟多出來的價值更大。AJs 還有部分加到 17bb，EV 和平跟也只差 0.002bb。',
        '接著看 LJ 直接推，後面兩家怎麼回應。HJ 約 95% 棄牌，只拿 QQ 和 AKo 跟注。HJ 原本拿 AKo 只有 36.8% 平跟開池，現在留下的 AKo 卻每次都跟到底。扣掉 LJ 手裡的 A，HJ 還有約 3.31 組 AKo 和 1.08 組 QQ。先看最常發生的 HJ 棄牌，再把他也跟進來的情況加回去。'
      ],range:grid('LJ 面對 8.1bb，若推 50bb，HJ 如何回應？','ATs',{'LJ 的決定':'sq50-LJ-HJ-BTN-raise','LJ 推後的 HJ':'course-sq50-hj'},1)},
    {title:'拿走一張 T，跟拿走一張 J 差在哪？',
      paragraphs:[
        'HJ 棄牌，BTN 跟注約 49%。TT 和 JJ 每次跟注全下，但 BTN 原先擠到 8.1bb 的 TT 約有 5 組，JJ 只有約 1.28 組。原來的 JJ 接近八成已經在前一步推 50bb，走不到這裡。',
        'LJ 拿 ATs，TT 會從約 5 組減到 2.5 組。換成 AJs，JJ 只從 1.28 組減到 0.64 組。兩手都擋掉一半對子，拿 T 實際擋掉的跟注接近拿 J 的四倍。',
        '還有另一邊。BTN 的 AJo 面對全下每次棄牌。LJ 拿 ATs，AJo 約留 6.05 組。換成 AJs，只剩 4.03 組。手上的 J 剛好又擋掉兩組希望他棄牌的牌。'
      ],comparison:comparison('只扣掉 LJ 的兩張牌，BTN 還能拿哪些組合做決定？',['LJ','BTN 棄牌','BTN 跟注'],
        ()=>['ATs','AJs'].map(buttonAfterRemoval),'HJ 已棄牌。這張表先用原本到達這一步的組合數，扣掉 LJ 的兩張底牌，尚未推估 HJ 棄掉的花色。',{after:1,unit:'組',columnColors:['fold','call']})},
    {title:'被跟注時，AJs 還有另一個好處',
      paragraphs:[
        '把 HJ 可能棄掉的底牌也算進去，估計 LJ 拿 ATs 時 BTN 約 47.9% 跟，拿 AJs 時約 50.4% 跟。ATs 的確比較容易直接拿走底池。',
        '但如果 BTN 跟了，ATs 的 equity 約 31.3%，AJs 約 33.2%。差別之一就在 TT。ATs 對 TT 只有 A 比對方的對子大，AJs 卻有兩張高牌。兩手對 TT 估計各有約 34% 和 45% equity。',
        '前一步拿 T 擋掉較多 TT，這一步拿 J 卻能打贏更多 TT。看阻擋牌時，這兩個方向都要一起算。'
      ],range:grid('LJ 推 50bb，HJ 棄牌或跟注後的 BTN','TT',{'HJ 棄牌':'course-sq50-btn','HJ 跟注':'course-sq50-btn-multi'})},
    {title:'HJ 也跟注，BTN 的跟注率差不到 1%，牌卻換了',
      paragraphs:[
        '切到 HJ 跟注那張圖。BTN 整體約 49.5% 跟注，和單挑的 48.8% 很接近。AKo 和 AQs 卻從全跟變成全棄，T9s、QTs、JTs 反而有一部分跟注。',
        'HJ 已經把範圍縮到 QQ、AKo。BTN 拿 AKo 遇到另一手 AK 常要平分，還得贏過 LJ。相較之下，同花連張有機會用順子或同花一次贏兩家。再加上 HJ 多放了 47.7bb，BTN 補 41.9bb 只需要分到約 27.5% 的底池。',
        '從 LJ 的角度，兩家都跟時 ATs、AJs 的 equity 都只剩兩成左右。下表固定三家的行動，依每一種合法底牌組合的權重枚舉所有公共牌。沒有假設知道前面五家棄掉哪些牌，不能把這些數字直接當成原解的全下 EV。'
      ],comparison:comparison('LJ 推完被跟注，依最後留下的對手比較 equity',['LJ','只對 BTN','只對 HJ','三人池'],
        ()=>showdownShares,'單挑時也扣掉另一家可能棄掉的兩張牌。發完所有五張公共牌，平手按人數平分。',{after:2})},
    {title:'回到第一個決定，AJs 平跟想留下哪些牌？',
      paragraphs:[
        'BTN 的 AJo、KJs、J9s 擠到 8.1bb，遇到 LJ 全下、HJ 棄牌都直接放掉。AJs 平跟卻保留這些被自己壓制的組合。兩人同時中 A 或 J，才有機會向較差的踢腳拿價值。ATs 面對 AJo，自己才是被壓制的那一方。',
        '再換碼量，LJ 的 ATs 面對 BTN 擠到 5bb、7.4bb、8.1bb，20bb 時推能賺約 0.31bb，30bb 少賺約 0.07bb，到 50bb 又多賺約 0.19bb。這三個尺寸對應不同的擠壓範圍，不能把這一手記成固定用來反推的同花 A。',
        '最後把 AJs 改成 AJo。面對 50bb 的 8.1bb 擠壓，平跟少賺約 0.78bb、加到 17bb 少賺 0.46bb、全下少賺 1.49bb。同樣擋掉一半的 JJ，少了同花潛力，三個選項都比棄牌差。'
      ],chart:figure('core-squeeze-ace-ten',5,'每一列都以棄牌為基準。50bb 的 ATs 推能獲利，但平跟也幾乎一樣賺。')}
  ],
  rule:'挑反推的踢腳，先看擋掉多少真的走到這一步的跟注，再扣回少掉的棄牌。被跟注的 equity 以及原本平跟能留下哪些弱牌，最後才決定這手值不值得推。'
}]);
