import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,progression} from './bubble-charts.js';

const tags=['ICM','Chip EV','泡沫期','3bet','CO','BTN','25% left','18%','16%','15.2%'];
const small=['cold-7979-CO-SB','cold-9648-CO-SB','od-10237-CO-SB','cold-11594-CO-SB','cold-11564-CO-SB'];
const utg='cold-11564-UTG-SB',co=small.at(-1),button='cold-11564-BTN-SB';
const back='cold-11564-BTN-back',catchJam='cold-11564-BTN-jam-back';

const aceFour={
  topic:'icm_open',id:'core-bubble-ace-four',title:'小盲拿 A4s，對 UTG 加到 7bb，對 CO 平跟，對 BTN 卻直接推？',
  aim:'固定 30bb 看對手位置，再從 BTN 的 AJo 回推小盲全下範圍的組成',
  tags:[...tags,'30bb','對稱碼量','UTG','SB','3bet jam'],focus:'A4s',
  approachStudy:'approach/equal/SB-CO/152/A4s/call/chip',
  pressurePreset:{track:'equal',remaining:152,hero:6,villain:5},
  nodeIds:[...small,utg,button,'i15-UTG','i15-CO','i15-BTN',back,catchJam],
  focusByNode:{[back]:'AJo',[catchJam]:'AJo'},
  intro:'8 人桌全員 30bb，CO 開到 2bb，BTN 蓋牌。小盲有一張 A，又跟 4 同花。只要補 1.5bb 就有機會看翻牌，也可以先 3bet 一次。這手牌要怎麼挑？先把對手固定在 CO，看看剩餘人數改變時，平跟有什麼變化。',
  question:'如果開池的人坐得越後面，小盲拿 A4s 就越應該主動加注嗎？',
  feedback:'剩 152 人，同樣開到 2bb，對 UTG 約八成加到 7bb，對 CO 幾乎全部跟注，對 BTN 又幾乎全部直接推。手上的 A 都能擋到 AA，變的是小盲平跟能留下哪些牌，主動推 30bb 又能讓哪些牌棄掉。',
  sections:[
    {title:'從剩 25% 開始，小盲面對 CO 越跟越多',paragraphs:[
      '先把所有手牌放回來。只算籌碼時，小盲約跟 12.6%。剩 250 人，只剩一半左右。越接近錢圈，跟注卻又一路增加，最後比只算籌碼還多。',
      '對照直接推的部分。Chip EV 約推 7.3%，剩 160 人還有 2.4%，剩 152 人幾乎整段都消失了。這時小盲約有 18% 的牌跟，另有 10% 加到 7bb。原本準備一次放完的牌，現在可以先看大盲和開池方怎麼回應。',
      'A4s 就是一個例子。剩 160 人，約四次有三次直接推。再淘汰八人，推比跟少了約 0.29 個獎金 EV 單位。雖然都只差幾個人進圈，沿用同一套全下範圍，可能連該選哪個行動都弄錯。'
    ],chart:progression('CO 開到 2bb，輪到 SB 時全範圍平跟的比例',small,id=>rate(id,'C'),
      '最少平跟的時候在剩 25%。到最後一站，小盲接近每五手就會跟一次，下一步要找哪些牌願意留下來。','call')},
    {title:'換掉開池方，先比較只跟能拿到什麼',paragraphs:[
      '固定剩 152 人。UTG 開 17.6%，CO 開 36.5%，BTN 開 48.9%。假設自己拿 A♠️4♠️，扣掉對手所有含 A♠️ 或 4♠️ 的組合，估算兩家一路攤牌的勝率。對 UTG 約 43%，對 CO 約 49%，對 BTN 已經超過一半。',
      'A4s 對前位很多 Ax 踢腳落後。加到 7bb，有機會讓大盲一起退出，又能擋到部分 AA 和 AK。被跟的時候，同花跟 A 到 5 的順子讓它還有其他贏法。換成 A4o，對 UTG 卻有九成九直接棄牌。',
      '對 CO，A4s 留下了更多沒有 A 的手牌。平跟 EV 已經高過加到 7bb。這裡算的勝率沒有放進大盲，也沒扣掉翻後沒位置的代價。可以用它看對手範圍怎麼變，不能光靠它選跟注。'
    ],chart:chart('剩 15.2%，SB 的 A4s 對各家開池範圍的估計攤牌勝率',()=>['UTG','CO','BTN'].map(p=>[
      p,against('i15-'+p,'A4s','R2')]),
      '對手越晚開，攤牌勝率確實越高。但勝率最高的那一桌，A4s 卻幾乎從不平跟。要再看推牌能做到什麼。')},
    {title:'只推 3.3%，裡面有幾組 AA？',paragraphs:[
      'BTN 開到 2bb。小盲加到 6bb 約 13.9%，直接推 30bb 只有 3.3%。如果按牌力從 AA 往下排，取前面 3.3%，會跟實際範圍差很遠。',
      'AA、KK 幾乎都加到 6bb，A4o 也有九成九加到這個尺寸。這裡可以看到極化的特徵。最強的牌希望對手跟進來或再推，一些連平跟都不太划算的牌利用阻擋效應，爭取讓對手現在就放棄。',
      '換成全下，AQo 一手就占了接近十二組，還有 KJs、KTs、同花小 A 跟一些小對子。這些牌被跟還有勝率，也都很高興先收走底池。最大的口袋對留在另一邊，所以既不能把全下當作最強的那幾手，也不能只挑最弱的幾手來想。'
    ],chart:chart('對 BTN 開池，SB 用各手牌推 30bb 的加權組數',()=>['A4s','KJs','AQo','AA'].map(h=>[
      h,handCombos(button,h,'R30')]),
      'A4s 跟 AQo 都接近全部直接推，一手只有四組，另一手有十二組。還沒指定 BTN 的底牌時，小盲推的 AQo 約是 A4s 的三倍。','jam',' 組')},
    {title:'換到 BTN，AJo 到底在怕什麼？',paragraphs:[
      '假設小盲推，大盲棄牌。BTN 已經開了 2bb，現在要再補 28bb，跟完底池 62bb。只算籌碼，大約需要 45.2% 勝率。拿 AJo 對付同花小 A 明明領先，碰上 KJs 也領先，還怕什麼？',
      '先把自己擋住的組合扣掉。小盲的 AQo 仍接近九組，AJo 對這些 AQo 只剩約 26% 勝率。把其他全下也放回來，估計 AJo 約有 52% 勝率。只算籌碼看起來能跟注，可是輸掉這 28bb 就在泡沫期出局了。原解的跟注 EV 比棄牌低約 1.23 個獎金 EV 單位。',
      '同一手 AJo，碰到 6bb 卻幾乎全部跟注。面對 30bb 才會被小盲的 A4s 打掉。換成 AQo，碰到對面的 AQo 至少常能平分，對小 A 又維持領先，原解全部跟注全下。',
      '上面的勝率用小盲原本的頻率與牌類平均勝率估算。大盲已經蓋牌的資訊也會影響組合，最後以這條行動線的跟注 EV 核對。'
    ],chart:chart('SB 直接推，BB 棄牌，BTN 已開池的這手牌有多常跟注？',()=>['AJo','AQo','99','88'].map(h=>[h,rate(catchJam,'C',h)]),
      'AJo 幾乎都蓋，AQo 幾乎都跟注。口袋對的交界又落在 88 和 99。面對這一段全下，兩類牌要分開記。','call')},
  ],
  transfer:'如果 BTN 開得很緊，你還會照這張表，拿 A4s 幾乎每次都推嗎？',
  resolution:'先找他少開了什麼。如果少掉的主要是對全下會蓋、對小注會跟的牌，推牌能直接拿下底池的好處就縮小了。回頭比較平跟和非全下 3bet 成本，再看大盲多常參一腳。不能把換一個對手直接當成換一個位置。',
  rule:'看見全下率很低，先查最強牌去了哪裡。再找一手面對較小的 3bet 會跟注、遇到全下卻會棄牌的手牌。'
};

const btn=['cold-8026-CO-BTN','od-9572-CO-BTN','od-9524-CO-BTN','od-11588-CO-BTN','cold-11601-CO-BTN'];
const hj='od-11601-HJ-BTN',late=btn.at(-1),counter='cold-11601-cold-CO';
const call='fu-11601-cold-BTN-R20',over='fu-11601-cold-BTN-R9';

const invite={
  topic:'icm_open',id:'core-bubble-invite',title:'BTN 剩 20bb，怎麼把 AKo 留在非全下 3bet，卻用 88 推？',
  aim:'從開池方的碼量與 4bet 範圍，決定哪些牌適合加到 4.5bb 後再做一次選擇',
  tags:[...tags,'非對稱','HJ','20bb','25bb','40bb','4bet'],focus:'AKo',
  approachStudy:'approach/far/BTN-CO/152/AKo/raise/chip',
  pressurePreset:{track:'far',remaining:152,hero:5,villain:4},
  nodeIds:[...btn,hj,'t11601-HJ','t11601-CO',counter,call,over],
  focusByNode:{[counter]:'AJo'},
  intro:'千人賽，棄牌到 CO。CO 有 40bb，開到 2bb。你在 BTN 有 20bb，小盲 10bb，大盲 15bb。拿 AKo，直接推比較省事。如果只加到 4.5bb，後面三個人都有機會再加一次。留下這個機會，誰最開心？',
  question:'CO 的籌碼是你的兩倍，越接近泡沫，為什麼還敢把 3bet 做小，讓他推回來？',
  feedback:'關鍵在於 CO 願意拿什麼牌把剩下的籌碼放進來。AKo 會想跟注的那批牌，剛好可能是 88 很不想面對的。先看整段 3bet，再把這兩手分開。',
  sections:[
    {title:'加到 4.5bb 的牌從哪裡來？',paragraphs:[
      '面對 CO 開到 2bb，從 Chip EV 到泡沫期，非全下 3bet 的尺寸一直是 4.5bb，可以直接比。剩 250 人時，平跟從 8.8% 幾乎掉到零，直接推從 7.3% 增加到一成左右。非全下 3bet 也多了一點。',
      '再往後走，情況不同了。剩 180 人還推 9.3%，到了 152 人只剩 3.1%，加到 4.5bb 卻逐漸增加。平跟沒有回到原本的水準，還是以加注為主。',
      '別忘了先把 CO 直接開到 20bb 的牌排除。剩 152 人時，CO 拿 KJs、A5s 都是直接開到 20bb，你看到他開到 2bb，就能排除這兩手。'
    ],chart:progression('面對 CO 的 2bb，BTN 全範圍加到 4.5bb 的比例',btn,id=>rate(id,'R4.5'),
      '從剩 18% 往後，3bet 的重心逐漸從全下轉到小尺寸。這裡的分母是輪到 BTN 時的所有手牌。','raise')},
    {title:'AKo 往小尺寸走，88 留在全下',paragraphs:[
      '只看 AKo，剩 250 人還有九成多會直接推。剩 152 人，反過來有九成多只加到 4.5bb。88 從剩 250 人開始，每個階段至少九成直接推。',
      '88 最怕什麼？CO 拿兩張比 8 大的牌跟進來，很常會在翻牌看到至少一張自己不想看的高張。直接推可以把其中一些牌趕走。就算對手願意跟，還有機會靠現在領先的這一對贏到最後。',
      'AKo 如果也讓較差的 A 和 K 都走掉，就少了一次用踢腳贏大底池的機會。這是從手牌性質提出的解釋。下一步要核對的是 CO 真的會拿那些牌繼續嗎？'
    ],chart:progression('BTN 拿 AKo，3bet 到 4.5bb 的比例',btn,id=>rate(id,'R4.5','AKo'),
      'AKo 最後幾乎都留在小尺寸。它在剩 15.2% 時加到 4.5bb 比推也只多約 0.0018 個獎金 EV 單位，頻率差距不能直接當成損失。','raise')},
    {title:'小盲跟大盲都棄牌，再從 CO 看一次',paragraphs:[
      '兩個盲位都棄牌，底池有 9bb。CO 再補 2.5bb 就可以看翻牌，也能加到 9bb，或者放到 20bb 讓 BTN 決定要不要跟注。三個行動裡，哪幾手牌最常直接推回來？',
      'AJo 和 66 幾乎每次都推。KQo 大約六成推，其餘平跟。這正是 AKo 喜歡的情況，對 AJo 和 KQo 都壓著一張。換成 88，碰到 66 當然開心，但另外兩手各有兩張高牌可以反超。',
      '再往上找 QQ、KK，卻又幾乎全都只加到 9bb。直接推回來的那段未必最強。移除自己的底牌後，估算 AKo 對 CO 直接推的範圍約有 64% 勝率，對 9bb 那一段約有 61%。後者即使跟注還有後手，攤牌勝率不能拿來代替行動 EV。'
    ],chart:chart('剩 15.2%，CO 遇到 4.5bb，直接推回 20bb 的比例',()=>['66','AJo','KQo','QQ','KK'].map(h=>[
      h,rate(counter,'R20',h)]),
      '對 AKo 而言，讓 CO 拿 AJo 或 KQo 再推一次很有價值。往下查 KK 時，要記得換到 9bb 的分支。','jam')},
    {title:'兩種反擊都來了，哪些 3bet 真的能跟注全下？',paragraphs:[
      '假設 CO 開到 2bb，BTN 加到 4.5bb，最後 CO 推回 20bb。BTN 再跟 15.5bb，底池就有 42.5bb。只算籌碼約需要 36.5%。輸掉就出局，還得查同一局面下跟注和蓋牌的獎金 EV 差。',
      'BTN 拿 AKo、AJo 都跟注，拿 KQo、A5s 都棄牌。換成 CO 先加到 9bb，BTN 的 AKo 和 AJo 幾乎全部再推，KQo 仍幾乎全部棄牌。非全下 3bet 裡有些牌希望對手加回來，有些只想讓他現在棄牌。',
      '回頭追 88，會發現 4.5bb 這條路裡已經沒有它。前一步就已經把約 96.8% 拿去推，剩下的全用來跟注。要評估 88 加到 4.5bb 的代價，請回到 BTN 第一次行動，原解比直接推少約 0.048 個獎金 EV 單位。'
    ],chart:chart('已經加到 4.5bb，BTN 面對 CO 直接推的跟注率',()=>['AKo','AJo','ATo','KQo','A5s'].map(h=>[h,rate(call,'C',h)]),
      'BTN 的十二組 ATo 有 36.06% 加到 4.5bb，約 4.33 組。兩盲棄牌、CO 反推時，這 4.33 組再取六成跟注，約 2.60 組。','call')},
    {title:'如果改成 HJ 開池，還想讓他加回來嗎？',paragraphs:[
      '這次改成 HJ 開到 2bb，CO 棄牌。他有 25bb，贏你一樣是贏 20bb，輸給你只剩 5bb。CO 輸給你還有 20bb。剩 152 人，HJ 對你的風險溢價約 6.3%，CO 約 2.6%。',
      'HJ 也只開了 28.6%，整段牌跟 CO 的 2bb 不同。你不能預期他會照剛才 CO 的頻率用 KQo 再推。看回 BTN 的 3bet，AKo 和 QQ 幾乎全部直接推，AA 還是留在小尺寸。',
      '這兩桌同時換了位置、深度與開池範圍，無法把轉變全算到風險溢價上。能帶走的是同樣剩 20bb，拿到強牌也要先想對手有沒有條件主動把較弱的牌推回來。'
    ],chart:chart('剩 15.2%，BTN 加到 4.5bb 的比例',()=>[
      ['對 HJ · AKo',rate(hj,'R4.5','AKo')],['對 CO · AKo',rate(late,'R4.5','AKo')],
      ['對 HJ · AA',rate(hj,'R4.5','AA')],['對 CO · AA',rate(late,'R4.5','AA')]],
      '對手從 40bb 換成 25bb，AKo 幾乎整手換了尺寸，AA 卻仍然希望有人再加。','raise')},
  ],
  transfer:'如果 CO 只用 QQ 以上和 AK 再加注，哪一段理由要先拿掉？',
  resolution:'先拿掉「AKo 能誘到 AJo 和 KQo 推」這筆收益。接著查他拿這兩手會平跟、棄牌，還是乾脆少開池。如果改成常跟，AKo 還有位置跟踢腳優勢。不能只看少遇到幾次 4bet 就把所有 AKo 都改成推。',
  rule:'決定非全下 3bet 以前，先替對方選一手會再推的牌。你希望他這麼打嗎？如果他只跟，你還有多少理由留下他？'
};

export const bubbleDefence=[aceFour,invite];
