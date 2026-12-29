import {chart} from '../lesson-chart.js';
import {comparison} from '../lesson-comparison.js';
import {replyEquity} from '../reply-equity.js';
import {range} from './review-tools.js';
import nodes from '../data.js';

const decision='srp30-co-bb-As7d4h-X';
const reply=price=>decision+'-vs-R'+price.replace('.','p');
const options={
  'CO 30bb':decision,'CO 20bb':'srp20-co-bb-As7d4h-X',
  'CO 50bb':'srp50-co-bb-As7d4h-X','UTG 30bb':'srp30-utg-bb-As7d4h-X',
};
const sizes=['1.15','1.9','3.15','4.75','7.1'];
const replies=Object.fromEntries(sizes.map(s=>[s+'bb',reply(s)]));

function priceResponse(){
  return comparison('CO 的下注越大，大盲把哪些行動改成棄牌？',
    ['CO 下注','棄牌','跟注','過牌加注'],()=>sizes.map(s=>{
      const [fold,call,...raises]=nodes[reply(s)].actions;
      return [s+'bb',[fold.freq,call.freq,raises.reduce((v,a)=>v+a.freq,0)]];
    }),'對照 1.9bb 和 4.75bb 兩列。多出來的棄牌伴隨著過牌加注大幅減少，跟注頻率只少了約 3.4%。',
    {columnColors:['fold','call','raise']});
}

function sizesBySeat(){
  return comparison('固定 A♠️7🔷4❤️，換碼量和開池位置',
    ['開池者','約 20% 至 55%','約八成池以上'],()=>Object.entries(options).map(([name,id])=>{
      const n=nodes[id];
      const columns=[0,0];
      for(const a of n.actions)if(a.code!=='X'&&a.freq){
        columns[a.jam||Number(a.code.slice(1))>=n.pot*.8?1:0]+=a.freq;
      }
      return [name,columns];
    }),'第一欄合併約 20%、33%、55% 底池，第二欄合併約 83%、125% 底池。其餘為過牌。');
}

function called(){
  const hands=[['A❤️K☘️','AhKc'],['Q♠️J♠️','QsJs']];
  return chart('大盲跟注後，CO 的 AK 和 QJ 還有多少 equity？',
    ()=>hands.flatMap(([label,combo])=>['1.9','4.75'].map(s=>{
      const {call}=replyEquity(reply(s),combo);
      return [label+' 打 '+s+'bb',Math.round(1000*call.equity)/10];
    })),'先扣掉 CO 的兩張牌，再依大盲各組牌跟注這個尺寸的頻率加權。每組算完 990 種轉河組合，還沒算後面兩輪的下注。',null,'%',1);
}

export const aceSevenFour={
  id:'co-bb-a74-rainbow',additional:true,unit:'core-ip-blinds',sources:[],
  title:'A74 彩虹面也打大注？從大盲的跟注範圍看 CO 怎麼選尺寸',
  tags:['30bb','CO','BB','A74r','A74','As7d4h','SRP','ChipEV','c-bet','翻牌','過牌加注','20bb','50bb','UTG'],
  focus:'AKo',holding:'AhKc',nodeIds:[decision,reply('1.9'),reply('4.75')],
  intro:'八人桌，Chip EV，全桌 30bb。CO 開到 2.1bb，只有大盲跟注。翻牌 A♠️7🔷4❤️，大盲過牌。這種 A high 彩虹面，很多人會習慣整個範圍打小注。這裡 CO 的確幾乎每次都 c-bet，卻有超過四分之一會在 5.7bb 的底池裡打到 4.75bb。哪些牌值得打這麼大？',
  sections:[
    {title:'先看大盲少了哪些牌，強 A 能向誰拿價值',paragraphs:[
      '翻前面對 CO，大盲拿 77 直接全下，44 也有 86% 全下，其餘加到 8.2bb。AA 全部 3bet。到了 A74，CO 三種暗三條都有，大盲一種也沒有。大盲還有 A7、A4 和 74s 這些兩對，不能說他完全沒有強牌。',
      '差距更常出現在兩家都中一對 A 的時候。大盲的 AKo、AQo、AJo 翻前都拿去 3bet，ATo 卻全部平跟。CO 拿 AK、AQ，能遇到很多願意跟注、踢腳又比自己小的頂對。',
      '這個差異也看得到。下一張翻牌範圍圖裡，CO 平均有約 60.5% equity。再看最右邊兩根直條，對上對方整個範圍有八成以上 equity 的牌，CO 占約 28.5%，大盲只占約 5.4%。',
    ],range:range('翻前大盲面對 CO 開池，先看 77、44，再往上看 Ax','77',{'大盲面對 2.1bb':'c30-BB-CO'})},
    {title:'需要打大的是 AK，為什麼三條反而多打小注？',paragraphs:[
      '翻牌看 AKo。把花色合在一起，約七成打 4.75bb。再點 AA，這個尺寸只剩約 4%。77 和 44 幾乎不用，反而有九成以上分給 1.15bb 和 1.9bb。',
      '桌上已經有一張 A。拿 AK，外面還有兩張 A 能讓大盲中頂對。拿 AA，只剩一張。換成 77，雖然保留了 Ax，卻擋到不少 7x，自己也很少需要保護。打小一點，可以讓更弱的牌繼續，還有機會讓對手主動加注。',
      '再看 KK 和 88。兩手都贏 7x、輸 Ax，KK 幾乎只打小注，88 卻約一半打 4.75bb。差別之一是對手的兩張高張。拿 88，打掉 KQ 就能避免被 K 或 Q 反超。拿 KK，KQ 只中一張 Q 仍然輸，反而有機會繼續跟注。',
    ],range:range('CO 面對過牌，點選 AA、AKo、KK 和 88 比較','AKo',{'CO 的 c-bet':decision})},
    {title:'從 1.9bb 加到 4.75bb，消失最多的是過牌加注',paragraphs:[
      '把大盲的回應排在一起看。CO 打 1.9bb，大盲有約 46% 棄牌、43% 跟注、11% 過牌加注。打到 4.75bb，棄牌增加到約 59%，過牌加注卻只剩約 1%。跟注仍然有將近四成。',
      '回頭檢查剛才的 KQo。面對 1.9bb 它全部平跟，面對 4.75bb 每次都棄。JTs、T9s 也有類似的變化。換成 K7s 和 87s，連 4.75bb 都幾乎每次跟。',
      '再看 A9o。面對 1.9bb，有一半以上會過牌加注。面對 4.75bb，幾乎都改成跟注。CO 直接打大，仍能向弱 A 和不少 7x 拿價值。這也解釋了為什麼拿三條打小有吸引力，有些頂對會自己把底池加大。',
      '這幾張圖是大盲面對 CO 各個下注範圍的回應。每個尺寸背後的牌不同，所以要回到具體的手牌，確認被跟注時還剩多少 equity。',
    ],comparison:priceResponse(),
      range:range('大盲面對五種尺寸，追蹤 A9o、K7s 和 KQo','A9o',{'1.9bb':reply('1.9'),'4.75bb':reply('4.75'),...replies},1)},
    {title:'價值牌能打大，哪些沒有一對的牌跟著打？',paragraphs:[
      '固定 CO 拿 A❤️K☘️，打 1.9bb 被跟還有約 81% equity，打 4.75bb 被跟也有約 77%。雖然留下的對手更強，AK 仍然明顯領先。兩家各放 4.75bb，底池就有 15.2bb，後手各剩 23.15bb，轉牌和河牌還有兩次拿價值的機會。',
      '同樣會打大的還有 Q♠️J♠️。它有約 64% 打 4.75bb，被跟只剩約 26% equity。可是大盲拿 KQo、K9s 這些現在領先 Q high 的牌，面對大注都會棄。即使被跟，轉牌再來一張黑桃，還有同花聽牌可以繼續打。',
      '比較 K♠️Q♠️。它也有後門同花，卻幾乎都打 1.15bb 或 1.9bb。像 K9s、JTs 這些遇到大注會棄掉的牌，K high 已經領先。換成 Q high，把 K9s 打掉就有額外的好處。',
      '有一件事要分清楚。Q♠️J♠️ 打 4.75bb 和 1.9bb 的 EV 只差約 0.006bb，A❤️K☘️ 也只差約 0.011bb。看到解裡常打大注，不代表每次改用小注都會損失很多。',
    ],chart:called()},
    {title:'牌面完全相同，20bb、30bb、50bb 怎麼變？',paragraphs:[
      '只看約八成池以上的下注，20bb 的 CO 有約 41%，30bb 約 28%，50bb 只剩約 5%。三個深度幾乎都會下注，主要改變的是尺寸。翻前 CO 分別開到 2、2.1 和 2.3bb，CO 的開池範圍和大盲的平跟範圍也跟著變。',
      '到了 50bb，大盲的 77 約八成平跟，44 每次都跟，AJs 也從 30bb 的全部 3bet 變成全部平跟。CO 拿強 A 更常遇到能打很大底池的牌，後手還更深。AKo 約八成池以上的下注從 30bb 的 77% 降到 50bb 的 26%，88 從約 51% 降到 2% 左右。',
      '但這個規律有個很好的反例。把 30bb 的開池者換成 UTG，大盲的 77、44 都會平跟，UTG 打八成池以上的頻率卻有約 37%，比 CO 還高。為什麼？',
    ],comparison:sizesBySeat(),
      range:range('先固定 CO 換碼量，再固定 30bb 換成 UTG','88',options,1)},
    {title:'別只數大盲有幾組暗三條',paragraphs:[
      '30bb 面對 UTG，大盲除了保留 77、44，也拿將近九成的 AQo 和全部 AJo 平跟。UTG 拿 AK 仍有很多頂對可以收費。同時 UTG 自己少開了許多弱牌，整段範圍裡 equity 至少八成的部分約占 34%，比 CO 的 28.5% 還多。',
      '再回頭看 20bb。大盲連 AA 都有約 82% 平跟，卻只剩約 2.5% 的範圍有八成以上 equity。只看 AA 或 77 其中一格，很容易誤判整個範圍偏好的下注尺寸。要把雙方各自帶進來的牌都算回去。',
    ],range:range('大盲在三種碼量平跟了什麼？再和面對 UTG 比較','77',{'CO 30bb':'c30-BB-CO','CO 20bb':'c20-BB-CO','CO 50bb':'c50-BB-CO','UTG 30bb':'c30-BB-UTG'})},
  ],
  rule:'看到 A high 彩虹面，先找對手有哪些弱 A、第二對願意跟大注，再看你有多少強 A 能向它們拿價值。挑詐唬時，想清楚比小注多打掉的牌裡，有哪些現在贏你。換位置或加深碼量，從翻前平跟範圍重新檢查一次。',
};
