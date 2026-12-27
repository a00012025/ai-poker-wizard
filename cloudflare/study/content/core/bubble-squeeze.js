import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,progression} from './bubble-charts.js';

const tags=['ICM','Chip EV','泡沫期','squeeze','CO','BTN','SB','BB','25% left','18%','16%','15.2%'];
const flat=['cold-7979-CO-BTN','od-9648-CO-BTN','od-10237-CO-BTN','od-11594-CO-BTN','cold-11564-CO-BTN'];
const shortFlat=['cold-8026-CO-BTN','od-9572-CO-BTN','od-9524-CO-BTN','od-11588-CO-BTN','cold-11601-CO-BTN'];
const equal=['cold-7979-CO-SB','cold-7979-sq-SB','cold-11564-CO-SB','cold-11564-sq-SB'];
const short=['cold-8026-CO-SB','cold-8026-sq-SB','cold-11601-CO-SB','cold-11601-sq-SB'];
const squeeze=equal.at(-1),jam=short.at(-1);
const raiseBB='cold-11564-sq-BB',raiseCO='cold-11564-sq-CO',raiseBTN='cold-11564-sq-BTN';
const jamBB='cold-11601-sq-BB',jamCO='cold-11601-sq-CO',jamBTN='cold-11601-sq-BTN';

function withCaller(ids){
  const labels=['籌碼 · 蓋','籌碼 · 跟','泡沫 · 蓋','泡沫 · 跟'];
  return ids.map((id,i)=>[labels[i],rate(id,nodes[id].actions.find(a=>a.jam).code)]);
}

const middle={
  topic:'icm_squeeze',id:'core-bubble-middle-pairs',title:'CO 開、BTN 跟，小盲怎麼拿 44 推，99 卻跟著看翻牌？',
  aim:'用 BTN 平跟的組合，判斷多放進來的 2bb 對不同口袋對值多少',
  tags:[...tags,'對稱碼量','30bb'],focus:'44',
  pressurePreset:{track:'equal',remaining:152,hero:6,villain:5},
  nodeIds:[squeeze,...equal.slice(0,-1),...flat,raiseBB,raiseCO,raiseBTN],
  focusByNode:{[flat.at(-1)]:'99',[raiseBB]:'JJ',[raiseCO]:'AJo',[raiseBTN]:'JJ'},
  intro:'八家都是 30bb，CO 開到 2bb，BTN 平跟，輪到小盲。現在底池有 6.5bb，你手上是 44。再跟 1.5bb 看能不能中暗三條，還是直接推，趁前面兩家都還有機會棄牌，一次把底池收下來？',
  question:'多了 BTN 那 2bb，哪幾對最想拿去做 squeeze？',
  feedback:'開池後已經有人跟注，後面再加注叫 squeeze。剩 152 人時，小盲拿 44 約八成直接推，66 只剩四成，到了 99 幾乎全部平跟。再往上看到 JJ，又幾乎每次都推。先弄清楚 BTN 多帶了哪些牌進來。',
  sections:[
    {title:'先退回上一步，BTN 有多常只跟？',paragraphs:[
      'CO 開到 2bb，BTN 還沒行動。只算籌碼，BTN 約 14% 會平跟。剩 250 人只剩約 4%，一路到剩 152 人，平跟回到約 9%。這張圖只看 BTN 的第一個決定。',
      '挑出最後這一站。BTN 拿 AA 每次都加到 6bb，AKo 也多半已經加注或推了。66、77、88、99 卻幾乎都選平跟，連 JJ 也約有 95% 會跟。',
      '所以看到平跟，確實比較不容易碰到 AA，卻很可能碰到一手比 44 大的對子。要判斷 squeeze 直接推值不值得，得查這些牌如果留在底池，會帶給你多少麻煩。'
    ],chart:progression('CO 開到 2bb，BTN 全範圍平跟的比例',flat,id=>rate(id,'C'),
      '這五次可以比較的是平跟如何形成。後面完整的擠壓決策，只比較 Chip EV 跟剩 15.2% 兩端。','call')},
    {title:'只改 BTN 剛剛有沒有跟',paragraphs:[
      '先看剩 152 人。BTN 蓋牌，小盲幾乎沒有拿任何牌直接推。換成 BTN 跟注，小盲直接推約 8.6%。這兩次小盲都可以加到 7bb，直接推也都到 30bb，價格很適合放在一起比。',
      '如果三家全部棄牌，眼前比原本多了 2bb。平跟也變便宜了，單看籌碼，補 1.5bb 後底池從 6bb 變 8bb。但多一個人分這個底池，小盲翻後對兩家都沒位置，大盲也還可以加注。',
      '看一手 98s。只有 CO 開，小盲幾乎全部跟注。BTN 一跟，98s 卻幾乎全部棄牌。雖然同樣的跟注成本可以爭取更大的底池，想把一對 9 帶到攤牌卻更難，連做成同花都得留意另一家有沒有更大的同花。'
    ],chart:chart('CO 開池，BTN 棄牌或平跟，SB 直接推 30bb 的比例',()=>withCaller(equal),
      '每兩列看一次。只算籌碼跟剩 152 人，BTN 跟注之後，小盲都增加了全下。泡沫期兩者差距更大。','jam')},
    {title:'對 44 很麻煩的那批牌，99 反而想把它留下來',paragraphs:[
      'BTN 的 55 約有四組平跟，66 到 88 還各有約六組。你拿 44，這二十幾組都壓著你。拿到 99，就變成你壓著它們。先把 CO 跟 BB 暫時拿掉，估算這幾對只跟 BTN 攤牌有多少勝率。',
      '44 對 BTN 完整的平跟範圍約有 41% 勝率，99 接近 58%。平跟後翻出 8、5、2，99 可以領先 77、66 和沒中的 AJo，44 連 66 都還得追。小對子想靠便宜看翻牌獲利，需要更常中暗三條或讓對手放棄。',
      '這裡拆的是一對一的牌力。真正小盲只跟，CO 也還在，大盲還能再選。多人池不可能把這個勝率直接乘上 8bb 算出平跟 EV。'
    ],chart:chart('剩 15.2%，SB 的口袋對只對 BTN 平跟範圍的估計攤牌勝率',()=>['44','66','77','99'].map(h=>[
      h,against(flat.at(-1),h,'C')]),
      '66 跟 77 只差一級，卻剛好開始跨過 BTN 最常平跟的那幾對。下一步再查原解是否也在這裡換打法。')},
    {title:'加到 7bb 有機會趕人，為什麼還要推？',paragraphs:[
      '先假設小盲只加到 7bb，大盲蓋牌。CO 拿 99 仍約有三成平跟、三成多推回來。即使 CO 棄牌，BTN 原本平跟的 JJ 還有六成左右會反推。拿 44 加到 7bb，對方仍有機會把你逼到很難繼續的位置。',
      '改成自己先推，至少不必再面對一次加注。44 推比跟多 0.023 個獎金 EV 單位，到了 66 只多 0.004 左右。換成 77 就是跟稍微好一點，到了 99，推甚至已經略低於蓋牌。',
      '再往上，JJ 又幾乎全部直接推。如果對手拿兩張高牌棄牌，JJ 就少了一個被反超的機會。如果有較小的口袋對願意跟，JJ 還有明顯優勢。這桌收錄到的是小盲加到 7bb 以後的反應，所以不能把剛才 CO 跟 BTN 的再推率，拿來當成跟注 30bb 的比例。'
    ],chart:chart('小盲面對一開一跟，推 30bb 減平跟的 EV',()=>['44','66','77','99','JJ'].map(h=>[
      h,gap(squeeze,h,'R30','C')]),
      '44 跟 JJ 都偏向推。44 害怕把中等口袋對留下來，JJ 則有條件向其中一些牌拿價值，兩者之間的 99 更喜歡平跟。',null,' GTOW EV')},
  ],
  transfer:'如果 BTN 平常拿 66 到 99 都會先 3bet，這手打到你面前時，哪一項解釋要重新檢查？',
  resolution:'原本對 44 構成威脅、對 99 卻很有價值的那批口袋對都變少了。再確認 BTN 多留下同花牌，還是刻意用大對子平跟。兩者都可能讓他看起來少拿中對跟注，小盲推回去的結果卻很不一樣。',
  rule:'多一個人跟，先把他的 2bb 跟他的手牌一起算。某些牌留下來是麻煩，換一手牌卻正是你想留下的對手。'
};

const sevens={
  topic:'icm_squeeze',id:'core-bubble-sevens',title:'小盲只剩 10bb，多一個人跟，為什麼反而少推了？',
  aim:'沿著大盲、開池方、跟注方逐一檢查誰會跟注，找出 66 和 77 跨過的分界',
  tags:[...tags,'非對稱','10bb','15bb','20bb','40bb'],focus:'77',
  pressurePreset:{track:'far',remaining:152,hero:6,villain:5},
  nodeIds:[jam,...short.slice(0,-1),...shortFlat,jamBB,jamCO,jamBTN],
  focusByNode:{[jamBB]:'TT',[jamCO]:'66',[jamBTN]:'77'},
  intro:'還是 CO 開到 2bb，BTN 平跟。這次 CO 有 40bb、BTN 20bb，你在 SB 只剩 10bb，大盲 15bb。底池同樣有 6.5bb。如果拿 66 全下，只要再放 9.5bb 就能去爭。比起推 30bb，價格看起來漂亮得多。',
  question:'小盲只剩 10bb，為什麼希望 BTN 一開始就蓋牌？',
  feedback:'先拿同一桌來比。剩 152 人，只有 CO 開池，66 每次都推。BTN 一跟，66 幾乎全部棄牌，77 才開始推。答案藏在 BTN 為什麼平跟，以及輪回來只要再出多少錢。',
  sections:[
    {title:'20bb 的 BTN，原本就很少平跟',paragraphs:[
      'CO 開到 2bb，後面還有兩個短碼。只算籌碼，BTN 約 8.8% 會平跟。剩 250、180、160 人，平跟都低於 0.2%。剩 152 人又回來一些，仍然不到 2%。',
      '先拆這最後不到 2% 的牌。77 有六組，約 45% 拿來平跟，留下約 2.7 組。只大一級的 88，卻有接近 97% 直接推走，只留下 0.19 組。再到 99，平跟又回到約 1.56 組。',
      '假設小盲推，大盲跟 CO 都棄牌到 BTN。剛才平跟的 77 和 88 都會跟注。只看跟注全下率，兩手一樣。再看一開始有幾組會走到這裡，還沒扣掉小盲的底牌，77 卻是 88 的十四倍左右。'
    ],chart:progression('CO 開到 2bb，20bb BTN 平跟的比例',shortFlat,id=>rate(id,'C'),
      '完整 squeeze 只比較 Chip EV 和剩 15.2%。中間三站用來確認這條路很少出現，不能拿兩端的結果去猜當時小盲推多少。','call')},
    {title:'BTN 多放 2bb，自己再跟的價格也變好了',paragraphs:[
      '剩 152 人，BTN 蓋，小盲約推 16.6%。BTN 跟，小盲只剩約 10%。只算籌碼也有相同方向。多了可以贏的錢，對手卻同時已經先付了一部分。',
      '假設 SB 推到 10bb，大盲和 CO 都棄牌。現在底池 16bb，BTN 已經放了 2bb，只要再跟 8bb 就能看完五張公共牌。只算籌碼，打平需要 8 除以 24，約三分之一勝率。輸了還有 10bb。',
      '換個角度，小盲跟 BTN 打這個底池，贏可以到 24bb，輸了卻直接出局。從小盲看 BTN，等額打光的風險溢價約 19.7%。從 BTN 看小盲，只剩約 3.1%。'
    ],chart:chart('CO 開池，BTN 棄牌或平跟，SB 直接推 10bb 的比例',()=>withCaller(short),
      '每兩列固定同一份解。兩次都是多一個人跟，小盲就少推。這一桌的 BTN 只需再跟 8bb 就能攤牌。','jam')},
    {title:'66 跟 77 差了一級，哪個動作的 EV 差最多？',paragraphs:[
      '先看小盲自己的兩個決定。補到 2bb，66 比蓋牌少約 0.027，77 多約 0.025。兩手平跟的 EV 只差約 0.052。直接推卻差了將近 0.49 個獎金 EV 單位。',
      '拿 66 不能只看自己已經是一對。後面如果願意跟注的牌裡有很多 77，直接推就可能碰到一整批只有兩張 6 能讓你立刻反超的對手。拿 77 時，對方不只變成同點數的口袋對，連能拿到 77 的組合都大幅減少。',
      '不過真正先輪到的是大盲。要知道這個解釋站不站得住腳，得先看看前面兩家有沒有更大的差異。'
    ],chart:chart('剩 15.2%，小盲推 10bb 相對蓋牌的 EV',()=>['66','77'].map(h=>[h,gap(jam,h,'R10','F')]),
      '一手是負的，另一手明顯為正。這兩手的差別值得花時間逐家往回查。',null,' GTOW EV')},
    {title:'把三家按順序放回來',paragraphs:[
      '小盲推，大盲先選。大盲約 4.6% 會再推 15bb，99 幾乎全部棄牌，TT 才幾乎全部直接推。分別移除小盲的 66 或 77，估計對大盲再推的範圍都約有 37% 攤牌勝率。第一關差很少。',
      '如果大盲蓋，輪到 CO。CO 拿 66、77、88、99 大多只補到 10bb，拿 AKo、AQo 卻幾乎全部加到 20bb。後者還能要求 BTN 拿剩下的 18bb 做決定，小盲最多只能贏到每人 10bb 的部分。',
      '先只比 CO 願意平跟的那批牌。小盲拿 77，估計有 37% 左右勝率，拿 66 約 32%。再把 CO 也拿掉，剩 BTN 一家願意跟注時，這兩手的估計勝率差距擴大到約 12 個百分點。'
    ],chart:chart('剩 15.2%，單獨對上各家跟 10bb 的牌，SB 估計有多少攤牌勝率？',()=>[
      ['66 對 CO',against(jamCO,'66','C')],['77 對 CO',against(jamCO,'77','C')],
      ['66 對 BTN',against(jamBTN,'66','C')],['77 對 BTN',against(jamBTN,'77','C')]],
      '上面只拆出 CO 平跟的牌，BTN 仍可能加入。下面兩列則已經輪到最後一家。這些是逐家比較，沒有把多人池當成單挑。')},
    {title:'六組 77，最後還剩幾組？',paragraphs:[
      'BTN 一開始約有 2.7 組 77 會平跟，現在碰到小盲的 10bb，這一段每次都跟注。如果小盲拿 66，不擋任何一張 7，這 2.7 組全數保留。',
      '換成小盲拿 77，只剩兩張 7 可以發給 BTN。原本六種拿法只剩一種，乘上原來的平跟比例，2.7 組就只剩 0.45 組。連最後留下來的那一組，跟你打也大多平分。',
      '把其他牌一併重算，BTN 的估計跟注全下率從 32.7% 降到 26.9%。小盲拿 77 全下時，比較容易讓對手棄牌，被跟注時的勝率也更高。兩件事剛好往同一個方向走。這個估算固定了對手策略，還沒把前面兩家蓋牌造成的影響重新算進去。'
    ],chart:chart('BB 和 CO 都棄牌到 BTN，移除小盲底牌後 BTN 的估計跟注全下率',()=>['66','77'].map(h=>[
      'SB 拿 '+h,against(jamBTN,h,'C','share')]),
      '分母是 BTN 已經平跟，現在輪到他回應的那些牌。別把這個比例套回最初收到的所有手牌。','call')},
  ],
  transfer:'換成實戰對手拿 77 每次都直接推 20bb，還能用這個理由把 66 全部棄牌嗎？',
  resolution:'平跟裡少了 77，剛才那個阻擋效應就消失了。再查對方拿哪些牌補進來。如果改用 AA、KK 平跟等人推，66 仍然很難受。少了某一手，不能直接推論整段變弱。',
  rule:'遇到少見的平跟，先數真的剩下幾組。拿走自己的兩張牌，再查誰會跟到底，有時一種口袋對就能改變整個判斷。'
};

export const bubbleSqueeze=[middle,sevens];
