import nodes from '../../data.js';
import {rate} from '../../third-weights.js';
import {handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {combos} from './seat-evidence.js';
import {draw,step,tables,options,both,limp} from './prize-open-evidence.js';

const short=draw(17134,'SB'),deep=draw(17142,'SB');
const pairs=[short,deep],labels=['10bb','17bb'];
const prize=pairs.map(ids=>ids[1]);

// Compare the two limp ranges after removing the same physical pair in BB.
// Keep all of SB's limps, even those that would fold to a raise.
function againstFives(equity){
  const ranges=prize.map(id=>opposition(nodes[id],'55').find(a=>a.code==='C').kept);
  const larger=({name:h})=>h.length===2&&'AKQJT9876'.includes(h[0]);
  const all=['全部',()=>true],high=['66 以上',larger];
  const sets=equity?[high,['非對子',r=>r.name.length===3],all]:[all,high,['55',r=>r.name==='55']];
  return sets.flatMap(([label,keep])=>ranges.map((rows,i)=>{
    const selected=rows.filter(keep);
    const mass=selected.reduce((total,r)=>total+r.w,0);
    const result=equity?100*selected.reduce((total,r)=>total+r.w*r.eq,0)/mass:mass;
    return [labels[i]+' '+label,+result.toFixed(2)];
  }));
}

export const prizeLimp=[
  {
    id:'ft-prize-queen-two',title:'PKO 盲戰，同樣拿 Q2s，怎麼一桌全補、另一桌幾乎全推？',
    holding:'Qs2s',
    tags:['決賽桌','千人賽','翻前','ICM','PKO','賞金','BvB','SB','BB','10bb','17bb','limp','Q2s','Q2o','TT','55'],
    nodeIds:pairs.flat(),replayFrom:short[1],focus:'Q2s',
    bountyStudy:{id:short[1],hand:'Q2s',metric:'call'},
    intro:'千人累進賞金賽（PKO）打到八人決賽桌。前面六家棄牌，你在小盲有 10bb，拿 Q♠️2♠️。大盲有 45bb。你補到 1bb，留下 9bb 看他怎麼回應。',
    question:'換到另一桌，你有 26bb，大盲 17bb。兩桌從一般賽換成 PKO，小盲都明顯更常補盲。第二桌也只要再放半盲，你還會這樣打 Q2s 嗎？',
    feedback:'第一桌 Q2s 每次補盲，第二桌卻有 99.49% 推到 17bb。在第二桌把手牌換成 Q♠️2🔷，才找到一手經常補盲的 Q2。你還能從補盲範圍裡找到 TT 和 AKs，兩桌留下的組數也很不一樣。',
    sections:[
      step('先把可以拿的賞金分開',[
        '第一桌從 UTG 到 BTN 依序有 15、20、50、35、40、25bb，你是最短碼。你全下，大盲跟輸還有 35bb，你拿不到他的賞金。他贏了就能淘汰你，拿到折算約 1.43bb 的賞金。',
        '第二桌前六家有 23、29、75、35、15、20bb。你推到 17bb 就能讓大盲打光，他的賞金折算約 2.47bb。你輸了還有 9bb。',
        '各找一場一般賽，八個位置的籌碼都和原來相同。第一桌的補盲從不到 0.1% 增到約 9.4%，第二桌從約 4.2% 增到 12.4%。要解釋差別，先看同一桌換賽制時改了哪些牌。兩桌之間連有效籌碼都從 10bb 變成 17bb。',
      ],'六家棄牌到小盲，兩桌各有多常補盲？',tables(pairs,labels,limp),
      '圖裡按有效籌碼標示。10bb 那桌是大盲有機會拿賞金，17bb 那桌才輪到小盲。兩筆賞金都要淘汰對手才能拿。','%','call'),
      step('同花 Q2 原本有九成開到 2bb',[
        '第一桌的一般賽，Q2s 約九成開到 2bb。你已經放了半盲，開到 2bb 要再放 1.5bb。改成補盲只要再放 0.5bb。要是大盲推，而你打算棄牌，這次可以多留 1bb。',
        '這 1bb 也有它的用處。你開到 2bb，有機會讓大盲棄牌。你補半盲，大盲過牌就能免費看翻牌。換成 PKO，比較同一桌的獎金 EV，這手補盲比開到 2bb 高 0.00245，比推高約 0.018。前兩個動作很接近，精確頻率可能受收斂誤差影響。',
      ],'小盲 10bb 對大盲 45bb，Q2s 各怎麼入池？',options(short,[['補盲',limp],['開到 2bb',(id,h)=>rate(id,'R2',h)],['直接推',(id,h)=>rate(id,'R10',h)]],'Q2s'),
      '兩場 Q2s 都沒有棄牌。你把 2♠️ 換成 2🔷，十二組 Q2o 卻都棄牌，連補半盲也不划算。','%',['call','call','raise','raise','jam','jam']),
      step('換到你有 26bb，哪一手 Q2 更常補？',[
        '第二桌一般賽的 Q2s 全推。換成 PKO，四組裡也只有約 0.02 組補盲。直接推比補盲的獎金 EV 只高 0.00169，這樣的小差距也要留意收斂誤差。要找這桌新增的補盲，先把同花拿掉。',
        'Q2o 在兩場都願意入池。一般賽補盲約三成，其他開到 2.5bb。換成 PKO，補盲增加到接近七成。十二組乘上這次增加的比率，光這手牌就多補了約 4.63 組。',
        '再換成 Q6o。一般賽約 95% 直接推，PKO 剩約 64%。補盲從約 5% 增到 26%，另外約 10% 開到 2.5bb。兩手都有更多補盲，原來用的尺寸卻不同。',
      ],'小盲 26bb 對大盲 17bb，三手牌的補盲頻率',both(deep,['Q2s','Q2o','Q6o'],limp),
      'Q2s 在一般賽從不補盲。Q2o 增加的補盲全都來自開池，Q6o 則同時少推、多補盲、多開池。','%','call'),
      step('大盲看到小盲補盲，也可能碰上 AKs',[
        '只看兩場 PKO。第一桌小盲有約 124.48 組補盲，第二桌有約 164.61 組。哪一桌留下更多願意把底池造大的牌？先挑 TT 和 AKs 來數。',
        '第一桌小盲拿 TT 有 63.77% 補盲，六組裡留下約 3.83 組。拿 AKs 更有 82.81% 補盲，因為原本只有四組，算下來反而比 TT 少。第二桌 AKs 有 99.68% 開到 2.5bb，只剩約 0.01 組補盲。',
        '把所有口袋對合起來。第一桌約 18.37 組，占補盲範圍將近 15%。第二桌約 7.60 組，只占約 4.6%。剛才看過的 Q2o 正好相反，光這一手在第二桌就有約 8.24 組，比全部口袋對加起來還多。',
      ],'兩場 PKO，小盲補盲各有幾組？',()=>['TT','AKs','Q2o'].flatMap(h=>prize.map((id,i)=>[labels[i]+' '+h,handCombos(id,h,'C')])),
      '先只看小盲自己選擇補盲的牌。還沒扣掉大盲的牌，六組 TT、四組 AKs、十二組 Q2o 都有機會發到。',combos,'call'),
      step('你在大盲拿 5♠️5🔷，會碰到多少比你大的對子？',[
        '現在把兩張 5 放到大盲。小盲如果也拿 55，只能是 5❤️5☘️。第一桌原來約 1.08 組 55 會補盲，你先擋掉六分之五，只剩約 0.18 組。至於你最擔心的 66 到 AA，這兩張 5 一組都沒擋到。',
        '扣掉所有帶 5♠️ 或 5🔷 的牌，第一桌約有 115.58 組補盲，其中 17.29 組是比你大的口袋對，約占 15%。第二桌約 144.45 組補盲，更大的口袋對只占約 4.6%。兩桌的小盲都沒有拿 22、33 或 44 補盲。',
        '換成大盲拿 T♠️T🔷。第二桌小盲的 Q2o 還是約 8.24 組。TT 卻只剩 T❤️T☘️ 這一種可能，照原本 12.5% 的補盲頻率，六組裡的 0.75 組就只剩約 0.13 組。',
      ],'大盲拿 55，小盲還有幾組補盲？',()=>againstFives(false),
      '前兩列是補盲總數，已包含後面的口袋對。第一桌即使少了約九組補盲，對你最不利的那批對子還是全部留著。',combos,'call'),
      step('如果一路發到攤牌，55 能分到多少？',[
        '對 66 以上，兩桌的 55 都只有約 19% 權益。把這些對子先挪開，再略過剩下那一種 55。對手拿著兩張不同點數的牌時，你在第一桌約有 57%，第二桌卻有約 61%。',
        '這時就能看出兩個差別。第二桌比較少碰到比你大的口袋對，就連對上其他牌也比較有利。例如多出來的 Q2o 只有一張高過 5 的牌，第一桌經常補盲的 AKs 卻有兩張。',
        '把小盲所有補盲加回去，你在第一桌約有 51%，第二桌約有 59%。現在大盲直接推到 10bb 和 17bb，小盲會把 98o 棄掉，TT 卻兩桌都跟。第一桌願意跟注全下的 TT 就有約 3.83 組，第二桌約 0.75 組。',
        '只看會跟注全下的牌，55 在第一桌的勝率降到約 35.9%，第二桌降到 42.3%。這裡同樣扣掉兩張 5，再把補盲和跟注的頻率乘起來，略過前六家的棄牌和兩桌各不到 0.2 組沒有逐手回應的牌。',
      ],'大盲 55 對小盲不同補盲組合的估計攤牌權益',()=>againstFives(true),
      '按小盲每手牌的補盲組數加權，先扣大盲的兩張 5。沒有推估前六家棄掉的暗牌，平分只計半個底池。'),
    ],
    transfer:'第二桌你在大盲改拿 T♠️T🔷，小盲補盲的 Q2o 和 TT 各會少幾組？',
    resolution:'Q2o 仍有約 8.24 組。TT 只剩 T❤️T☘️，原本約 0.75 組減成約 0.13 組。你擋掉的是另外五種花色搭配。',
    rule:'比較兩桌補盲，先看同一組籌碼換賽制後，哪些牌從開池或全下改成補盲。換到大盲，再扣掉自己的兩張牌，找出對手還留了多少能壓住你的牌。',
  },
];
