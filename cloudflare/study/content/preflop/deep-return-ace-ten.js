import {chart} from '../../lesson-chart.js';
import {percent} from '../core/defence-ranges.js';
import {afterPush,byOpen,callBack,change,combinations,entered,focus,offered,raiserNodes,shoveReply} from './deep-return-evidence.js';

const small=['br-d35-UTG-SB-2-R8.3-F','br-d35-UTG+1-SB-2-R8.3-F','br-d35-CO-SB-2-R8.3-F','br-d35-BTN-SB-2-R8.3-F'];
const catches=small.map(shoveReply);
const jam=['br-d35-UTG-SB-2-RAI-F','br-d35-UTG+1-SB-2-RAI-F','br-d35-LJ-SB-2-RAI-F','br-d35-HJ-SB-2-RAI-F','br-d35-CO-SB-2-RAI-F','br-d35-BTN-SB-2-RAI-F'];
const both=h=>byOpen(small,id=>change(id,h,'RAI','C'));
const prices=h=>byOpen(jam,id=>change(id,h));

export const aceTen={
  id:'deep-return-ace-ten',title:'小盲加到 8.3bb，ATo 在 CO 跟，到了 BTN 可以推？',
  focus:'ATo',holding:'AsTd',tags:['35bb','ATo','ATs','SB','BTN','4bet jam'],
  nodeIds:[...small,...raiserNodes(small),...catches],focusByNode:focus(catches,'KQo'),
  intro:'8 人桌，每人 35bb。你在 UTG 拿 A♠️T🔷，開到 2.2bb。棄到小盲，他加到 8.3bb，大盲棄牌。你再跟 6.1bb 就能看翻牌，後面三街還有位置。',
  question:'同樣的價格，把你移到 UTG+1、CO、BTN，哪裡開始可以跟？到了最後一個位置，你有必要把後手也推進去嗎？',
  feedback:'在 UTG 和 UTG+1，ATo 遇到這次加注都棄牌。換到 CO 每次跟，在 BTN 則約一半直接推回去。看小盲用什麼牌跟你的全下，比算他棄多少更能解釋這次換座位。',
  sections:[
    {title:'先把有位置的跟注算清楚',paragraphs:[
      '輪到你，底池是 12.5bb。這裡包括你的 2.2bb、小盲的 8.3bb、大盲棄掉的 1bb 和桌上的 1bb 前注。再跟 6.1bb，底池 18.6bb，兩家都剩 26.7bb。',
      '假設兩家一路過牌到底，你分回約 32.80% 底池就能打平。可是小盲還可以下注，你也有機會向他拿價值。原解把後面的選擇都算進去，從 UTG 跟注比棄牌少約 0.48bb。',
      '換到 UTG+1 仍然虧。到 CO，小盲也是在你開池後加到 8.3bb，跟注反而比棄牌多賺約 0.82bb。四次翻後都有位置。要解釋平跟收益為什麼提高，還得看小盲用哪些牌 3bet。'
    ],chart:chart('小盲加到 8.3bb，ATo 補 6.1bb 比棄牌多賺多少？',()=>
      byOpen(small,id=>change(id,'ATo')),
      '橫向比較四個開池位置。這次都以大盲棄牌、輪回開池者為起點，已開到 2.2bb 的成本不再扣一次。','call','bb')},
    {title:'都拿到一對 A，踢腳差多少？',paragraphs:[
      '假設翻牌 A❤️7🔷2☘️。碰到小盲的 AQo、AJo，你雖然有頂對，還是落後。現在回到翻牌發出來之前，扣掉你手裡的 A♠️，這兩手各剩九組。',
      '對 UTG，小盲會拿約 3.78 組 AQo 和 5.18 組 AJo 加到 8.3bb。對 BTN，這個尺寸裡 AQo 是零組，AJo 只有約 1.08 組。小盲拿 AQo 有直接推到 35bb 的選項，得把那批牌分開。',
      '只估兩家底牌，ATo 對前兩段範圍都有超過 38% 的權益。明明超過剛才的 32.80%，原解還是棄牌。沒中時能不能看到河牌、中頂對時還要跟幾次，都會影響實際拿回來的籌碼。'
    ],chart:chart('拿 ATo，對小盲加到 8.3bb 的整段牌有多少單挑權益？',()=>
      byOpen(small,id=>percent(entered(id,'ATo').eq)),
      '扣掉兩家撞牌的組合，按小盲選這個尺寸的比例加權。每種對戰用 25 萬次模擬，平手各半，未計其他人棄牌或後續下注。')},
    {title:'你願意跟了，要不要乾脆推？',paragraphs:[
      '你推到 35bb，現在多投入 32.8bb。小盲如果棄牌，你比自己棄牌多贏眼前的 12.5bb。他跟注，最後兩家就爭 72bb。',
      '在 CO，推比棄牌多賺 0.256bb。拿這個數字和跟注的 0.819bb 一比，推其實少賺 0.563bb。到了 BTN，推和跟分別比棄牌多賺 2.093bb 和 2.094bb。',
      '原解在 BTN 有 51.5% 推，但跟注的數字還高了 0.001bb。這種差別可能受收斂精度影響，不必為了少推幾次煩惱。比較嚴重的是在 CO 把跟注也改成每次推。'
    ],chart:chart('小盲已經加到 8.3bb，ATo 從跟注改成推到 35bb',()=>both('ATo'),
      '四列都把平跟當成零。前兩列雖然推比跟差，跟注本身也虧，這兩處還有更好的棄牌。',null,'bb')},
    {title:'把 KQo 放到小盲手上',paragraphs:[
      '你推以後，小盲還差 26.7bb，跟完底池 72bb，打平要約 37.08%。假如他知道你只有 ATo，大可只看 KQo 對這一手牌的權益。但他看到的是你從哪個位置開池、又推回來。',
      '他對 UTG 加到 8.3bb 的 KQo 有約 5.64 組，到這一步全部棄牌。對 BTN 也有約 5.59 組，幾乎同樣多，卻每次跟到底。',
      '對 UTG，他拿 KQo 跟注比棄牌少約 4.03bb。對 BTN 反而多約 1.61bb。KQo 願意跟進來時，你手上的 A 高目前還在前面，這和被 AKo 跟完全不同。'
    ],chart:chart('開池者推回去，小盲已經加到 8.3bb 的 KQo 有多常跟注全下？',()=>
      byOpen(small,id=>callBack(id,'KQo')),
      '位置指推回去的那家。每列的分母只含小盲先前拿 KQo 加到 8.3bb 的部分，其餘底牌沒有走到這一步。','call')},
    {title:'BTN 能推，是因為小盲更常棄牌嗎？',paragraphs:[
      '小盲遇到 UTG 全下，和遇到 BTN 全下，哪一桌更常棄牌？為了比較，兩桌都先從小盲的 3bet 範圍扣掉你手上的 A♠️T🔷。面對 UTG，估計小盲有 55.5% 會跟注。換到 BTN，小盲反而有 59.45% 會跟注。',
      '除了 KQo，還有誰願意跟？對 BTN，小盲有約 3.42 組 A9o 跟注全下，A8s 和 A7s 合計還有約 2.11 組。假設翻牌 A❤️6🔷2☘️，兩家都有頂對，你的 T 踢腳贏過這三手。換成 UTG 推，小盲的跟注範圍裡一組比 AT 弱的 Ax 都沒有。'
    ],chart:chart('扣掉 ATo，估計小盲面對各位置全下有多常跟注？',()=>
      byOpen(small,id=>percent(afterPush(id,'ATo').share)),
      '只有 BTN 會拿 ATo 推。四桌都照小盲面對各位置全下的策略，先扣掉 ATo，再看加到 8.3bb 的牌裡有幾成會跟。','call')},
    {title:'小盲跟注時，ATo 平均少虧多少？',paragraphs:[
      '拿 ATo 對上小盲願意跟注 UTG 全下的範圍，估計有 28.21% 權益，從 72bb 的底池平均分回約 20.31bb。改用小盲跟注 BTN 全下的範圍，ATo 就有 38.32% 權益，平均分回約 27.59bb。',
      '兩桌都要再投入 32.8bb。所以小盲每跟一次，UTG 平均虧約 12.49bb，BTN 只虧約 5.21bb。小盲棄牌時，兩桌都能直接贏下 12.5bb。換到 BTN，雖然直接贏下底池的機會少了一點，被跟注時卻能少虧七個多大盲。',
      '這裡只按兩家的底牌試算，沒計入其他人棄牌的影響。回到 BTN 要推還是跟，原解裡兩個動作只差 0.001bb，這點差距也可能來自收斂誤差。'
    ],chart:chart('ATo 對上小盲跟注全下的範圍，有多少單挑權益？',()=>
      byOpen(small,id=>percent(afterPush(id,'ATo').eq)),
      '這次已拿掉小盲會棄的手牌。BTN 從面對 8.3bb 時的約 50% 降到約 38%，仍比另外三個位置高。')},
    {title:'把 T🔷 換成 T♠️，反而不用推',paragraphs:[
      '同樣在 BTN，ATs 跟注比棄牌多賺約 3.53bb，推多約 3.42bb。兩個數字都比 ATo 高，可是保留位置去看翻牌的那個選項進步更多，原解改成每次跟。',
      '前兩個位置也有改變。UTG 用 ATs 跟注多賺約 0.59bb，UTG+1 約 0.69bb。兩手 AT 都能擋掉三組 AA，只有同花的這手能用兩張底牌一起做出最大同花。',
      'CO 面對 SB 加到 8.3bb，ATo 推比平跟少賺約 0.56bb。把踢腳升到 J，平跟和全下就分別賺 2.055bb 和 2.057bb。AJo 約三分之二會推，但兩種打法的 EV 幾乎一樣。'
    ],chart:chart('同樣的小盲 3bet，ATs 推比平跟多賺多少？',()=>both('ATs'),
      '四個位置 ATs 都選擇跟注。最後一列推比跟少約 0.115bb，差距比 ATo 的 0.001bb 清楚得多。',null,'bb')}
  ],
  transfer:'回到 CO。小盲一樣加到 8.3bb，你把 ATo 換成 AJo，直接推還會比跟注少賺半個盲嗎？',
  resolution:'AJo 跟注和推分別比棄牌多賺 2.055bb、2.057bb，兩個動作幾乎一樣。原解約三分之二直接推。這手只換一級踢腳，就足以讓原本明顯落後的推跟上來。',
  rule:'就算推比棄牌多賺，也得看看平跟能賺多少。要解釋差距，分開看有多少牌會跟進來，以及被跟時自己平均能分回多少底池。'
};

export const acePrice={
  id:'deep-return-ace-price',title:'小盲改成直接推 35bb，ATo 從哪個位置開始跟注？',
  focus:'ATo',holding:'AsTd',tags:['35bb','SB','3bet jam','ATo','88','ATs'],
  nodeIds:[...jam,...raiserNodes(jam)],
  intro:'你在 UTG 拿 A♠️T🔷，開到 2.2bb。這次小盲不加到 8.3bb，直接推 35bb。大盲棄牌。你們起手都有 35bb，跟完就攤牌。',
  question:'如果 ATo 在 CO 遇到 8.3bb 已經可以每次跟，面對直接全下，到了 CO 也能放心跟嗎？',
  feedback:'CO 剛好卡在跟與棄之間，要到 BTN 才每次都跟。小盲面對 CO 的全下比例還比面對 HJ 低了一點，差別在於進來的是哪些牌。',
  sections:[
    {title:'六個開池位置，同一個跟注門檻',paragraphs:[
      '小盲推完，桌上有他的 35bb、你的 2.2bb、大盲留下的 1bb 和 1bb 前注。你還差 32.8bb，跟完底池 72bb，需要分到約 45.56%。',
      '從 UTG 換到 BTN，另五家非盲位和大盲都棄牌。開池尺寸、全下大小、跟完能贏的籌碼都沒變。一旦你跟注，也不用擔心大盲再加。',
      '在 UTG 拿 ATo 跟，比棄牌少拿超過 5bb。到 HJ，跟仍少約 1.66bb。CO 只差 0.013bb，原解約 47% 跟，這點落差可能受收斂精度影響。'
    ],chart:chart('面對小盲直接推 35bb，ATo 從哪個開池位置跟得起？',()=>prices('ATo'),
      '每個位置都以棄牌為基準。只有 BTN 跟注明顯更賺，差了約 2.78bb。','call','bb')},
    {title:'小盲沒推得更多，跟注卻進步了',paragraphs:[
      '先把牌桌停在小盲做決定的時候。面對 HJ 開池，小盲直接推約 4.10%。面對 CO 則約 3.92%。只拿這兩個頻率猜，CO 的 ATo 應該還是跟不起。',
      '回頭看強牌。小盲拿 AKo 對 HJ 約 72% 直接推，對 CO 只剩約 9%。TT 從約 46% 直接推變成每次加到 8.3bb。這兩手都是你的 ATo 很不想碰到的牌。',
      '小盲拿 AJo 卻走反方向。對 HJ 約 31% 直接推，對 CO 升到約 69%。你的 ATo 還是輸給這手牌，光看 AKo 和 TT 消失多少也不夠。'
    ],chart:chart('有人開到 2.2bb，輪到小盲直接推 35bb 的頻率',()=>
      byOpen(jam,id=>percent(offered(id).freq)),
      '開池位置從 HJ 換到 CO，小盲用來全下的牌稍微少一點。各列的分母是已經輪到小盲面對開池的次數。','jam')},
    {title:'哪些牌進來，能讓 A 高領先？',paragraphs:[
      '拿著 A♠️T🔷，你沒擋到小盲任何一組 KQo。他對 HJ 約有 1.82 組拿來直接推，對 CO 卻有約 6.72 組。對這些牌，你的 A 高領先，對方仍有兩張比 T 大的牌可以中對。',
      '換成 AQo，你的 A♠️ 讓它只剩九組。小盲對 HJ 和 CO 都幾乎把這九組推光。你拿 A 的確擋到比自己大的 A，可是兩次擋到的數量差不多，解釋不了兩次跟注差這麼多。',
      '把 KQo 之外的牌也放回去看。你拿 ATo 時，小盲對 HJ 和 CO 分別剩約 44.25 和 43.93 組全下牌。總數很近，裡面那批 KQo 卻多了將近五組。'
    ],chart:chart('扣掉開池者的 ATo，小盲有多少組 KQo 直接推？',()=>
      byOpen(jam,id=>combinations(entered(id,'ATo'),'KQo')),
      '前三列 KQo 沒有直接推到 35bb，並不表示小盲一定棄掉它。他還能平跟或加到 8.3bb。',null,' 組')},
    {title:'換算成權益，CO 到底差多少？',paragraphs:[
      '只算你和小盲的合法組合，ATo 對這六段全下範圍的單挑權益從約 38% 升到 49%。其中 CO 約 45.28%，離 45.56% 還差一點。',
      '再用原解的跟注 EV 倒回來算。CO 跟完平均分回 32.8 減 0.013，約 32.787bb。除以 72，得到約 45.54%，離門檻更近。',
      '前一種算法沒用其他人棄牌的資訊，手牌比例也有四捨五入。相差不到 1% 時，別用這種試算硬排跟和棄的順序。'
    ],chart:chart('大盲已棄，ATo 只和小盲的全下範圍單挑',()=>
      byOpen(jam,id=>percent(entered(id,'ATo').eq)),
      '每種底牌對戰用 25 萬次模擬，平手各半。估計值落在門檻附近時，要回到原解看跟注相對棄牌的 EV。')},
    {title:'不用等到 BTN 的 88',paragraphs:[
      '換成 8♠️8🔷。對方拿 AQo 或 AKo 都只剩兩張高牌去追，你卻也完全沒擋到 99、TT。這時候最好去查小盲直接推的較大對子。',
      '對 CO，99 還有約 37% 直接推，到了 BTN 全改成加到 8.3bb。對 BTN，77 反而約 79% 直接推。能碰到更多較小的對子，會讓 88 這次跟注特別舒服。',
      '在 UTG 和 UTG+1，88 跟注卻都只多約 0.001bb。原解一邊約 52% 跟，一邊約 87% 跟，兩個數字差很多，平均能多拿的籌碼幾乎一樣。'
    ],chart:chart('保持小盲直接推 35bb，把開池者換成拿 88',()=>prices('88'),
      '最前面兩個位置的 88 都接近打平。從 LJ 起，跟注的優勢比 ATo 清楚得早。','call','bb')},
    {title:'同樣 A 和 T，只改花色就提前兩家',paragraphs:[
      '回到 HJ，把 T🔷 換成 T♠️。小盲的 AQo 還是九組，KQo 也一組都沒擋到。這次 ATs 能用兩張底牌成花，和不同花版本的攤牌權益有差。',
      '原解 HJ 拿 ATs 跟注多約 0.47bb，已經每次都跟。往前移到 LJ 卻還差約 0.17bb，仍要棄牌。說同花的 AT 能跟到底，還得講清楚從哪個位置開的。',
      '到了 BTN，SB 推 35bb，A9s 跟注約賺 1.74bb，KJo 跟注卻虧約 0.97bb。遇到對手的 ATo、AQo 或 KQo，KJo 都需要反超。後位能放寬跟注，也得分清楚是哪一類牌。'
    ],chart:chart('小盲直接推，ATs 跟注全下比棄牌多賺多少？',()=>prices('ATs'),
      'HJ 是 ATs 第一個明顯跟得起的位置。ATo 在這裡仍虧，要再往後兩家到 BTN。','call','bb')}
  ],
  transfer:'你在 BTN 面對同一個全下，A9s 和 KJo 都能跟嗎？',
  resolution:'A9s 跟注比棄牌多約 1.74bb，KJo 少約 0.97bb。對手推進來的 ATo、AQo 和 KQo 都領先 KJo。兩張牌都不小，還是得檢查能贏哪些全下牌。',
  rule:'跟完直接攤牌，先定出打平權益。比較兩個相近的全下頻率，再問裡面有幾手換成了自己領先的牌。'
};
