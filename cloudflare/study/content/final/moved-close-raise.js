import {gap,handCombos} from '../../frequency.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {callEV,round} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,calls,choose,offered,share,subtotal} from './moved-reply-evidence.js';

const four=['ft-17312-CO-SB-R2','ft-17469-CO-SB-R2'];
const paths=['return-17312-CO-R2-F-R4-F','return-17469-CO-R2-F-R4-F'];
const closing=paths.map(x=>x+'-R13'),stacks=['小盲 14bb','小盲 19bb'];
const aces=['AJo','AJs','ATo','ATs','AQo','AQs','QJo'];
const high=['AA','KK','QQ','JJ','TT'],low=[...'98765432'].map(k=>'A'+k+'o');
const pay=read=>choose(closing,stacks,aces,read);
const groups=read=>choose(closing,stacks,['TT 到 AA','A2o 到 A9o'],(id,label)=>
  read(id,label==='TT 到 AA'?high:low));

export const closeJack=answer('close-jack','AhJd',17312,closing,null,'call',
['14bb','19bb','3bet','4bet','AJs','ATo','ATs','AQo','QJo'],{
  others:four,
  focusByNode:{[paths[0]]:'A9o',[paths[1]]:'A9o'},
  title:'小盲拿 AJo 加到 4bb，CO 推到 13bb，輸了留一盲或六盲差多少？',
  intro:'千人賽決賽桌八人。CO 開到 2bb，BTN 棄牌。你在小盲有 14bb，拿 A❤️J🔷 加到 4bb。大盲棄牌，CO 推滿 13bb。你要再補 9bb，跟輸還有 1bb。',
  question:'換一張決賽桌，你有 19bb，行動一模一樣。兩次都補 9bb 爭 28bb，AJo 在哪一桌值得跟？',
  feedback:'第一桌 AJo 幾乎每次都棄，第二桌卻每次都跟。第一桌的對手還有更多你能贏踢腳的小 A，怎麼偏偏在那一桌棄牌？',
  sections:[
    step('先數小盲用 4bb 再加注的 AJo',[
      '第一桌從 UTG 到大盲有 11、8、6、9、13、12、14、7bb。第二桌是 17、14、12、18、13、11、19、16bb。CO 都有 13bb，小盲兩次都是全桌籌碼最多的人。',
      '你拿 AJo，第一桌約兩組先加到 4bb，第二桌約 6.47 組。換成 ATo，反而第一桌比較多，有約 8.27 組。能不能跟到最後，要把這些手牌放回原來的組數看。',
    ],'CO 開到 2bb、BTN 棄牌，小盲先加到 4bb 的組數',
    choose(four,stacks,aces,(id,h)=>handCombos(id,h,'R4')),
    '第一桌小盲還能推到 13bb，第二桌還有加到 12bb 或推到 16bb。今天只看先加到 4bb 的部分。',combos,'raise'),
    step('CO 拿 A9o，第一桌會推回來約九組',[
      '大盲棄牌，CO 要在棄牌、平跟和推滿 13bb 之間選。第一桌 CO 拿 A9o 原來約 11.70 組開到 2bb，現在約 9.03 組推回來。第二桌原先約 11.60 組開到 2bb，只有約 3.41 組推回來。',
      '換成 AKo，第一桌只有約 1.42 組推，第二桌約八組。AJs 在第一桌本來就只有約 0.30 組開到 2bb，又都選了平跟。到第二桌，AJs 四組都開到 2bb，遇到你加到 4bb 又全部推。',
    ],'小盲加到 4bb 後，CO 哪幾組推回 13bb？',
    choose(paths,stacks,['AA','KK','QQ','AKo','AJs','A9o'],(id,h)=>handCombos(id,h,'R13')),
    '把 CO 一開始怎麼開和遇到 4bb 的決定一起算進去。還沒指定小盲拿哪一手。',combos,'jam'),
    step('你拿 AJo，擋到 AA 也擋到小 A',[
      '先扣掉手上的 A❤️J🔷，AA 和 JJ 各從六組變成最多三組。第一桌 CO 原本只有約一組 AA 會一路推到這裡，JJ 沒有開到 2bb。第二桌 CO 的 JJ 六組都在，扣完還有三組。',
      '把 TT 到 AA 算在一起，第一桌約 12.16 組，第二桌約 23.29 組。再看你能壓過踢腳的 A2o 到 A9o，兩桌其實都還有十一組左右。第二桌 A9o 雖然變少，A5o 和 A4o 多了不少。',
    ],'固定小盲 AJo，CO 推回來的大對子和不同花小 A',
    groups((id,set)=>subtotal(id,'AJo',set)),
    '兩類分開數。其餘推牌還包含 AK、AQ、同花牌等。',combos,'jam'),
    step('同樣約十一組，第二桌遇到的機會只剩一半',[
      '你拿 AJo，第一桌 CO 約有 34.30 組推回來，第二桌約 64.16 組。大口袋對的組數跟著增加，比重卻都在三成六左右。',
      'A2o 到 A9o 這一批就不同了。第一桌約 11.27 組，占約 32.87%。第二桌約 10.85 組，只占約 16.91%。你最喜歡遇到的那一批，組數差不到半組，遇上的機會卻差了將近一倍。',
    ],'小盲拿 AJo，這兩類各占 CO 全下的多少？',
    groups((id,set)=>shareOf(offered(id,'AJo'),set)),
    '各桌分母都是扣完小盲兩張牌後，CO 從開到 2bb 再推到 13bb 的組數。','%'),
    step('AJo 的單挑權益，第一桌確實比較高',[
      '兩家最後各出 13bb，大盲留下 1bb，另有 1bb 前注，合計 28bb。你要再補 9bb，按籌碼打平需約 32.14%。AJo 對第一桌 CO 有約 46.24%，第二桌約 43.49%。',
      '換成 AJs，兩桌都多了接近 3%。這會影響你拿哪一手跟注。換成 QJo，兩桌的單挑權益都約三成四，也略高於只算籌碼的價格。',
    ],'小盲對 CO 這次 4bet 全下的單挑權益',
    pay(share),'按 CO 推的各手組數加權，平手算一半。沒重建另外六家可能棄掉的牌。','%'),
    step('同樣跟輸，從第一名掉到最後一名',[
      '第一桌棄牌還有 10bb，跟輸只剩 1bb，連原本最短的 6bb 都比你多五盲。第二桌棄牌還有 15bb，跟輸剩 6bb。兩桌你都會落到最後，留下來的籌碼卻差很多。',
      '回到原解，第一桌 AJo 跟注比棄牌少約 0.095，AJs 跟則多約 0.306。第二桌 AJo 跟已經多約 0.322，AJs 多約 0.662。QJo 雖然兩桌都超過 32.14%，跟注的獎金 EV 兩次都明顯低於棄牌。',
    ],'小盲再補 9bb，跟注相對棄牌的獎金 EV',
    pay(callEV),
    '兩桌另外幾家的籌碼也變了。這組對照能說明為什麼同價仍要分桌，不能把全部變化歸給多出的 5bb。',ev),
    step('同花的 AT 都跟，不同花的 AT 都很少跟',[
      '第一桌 AJo 只有 0.06% 跟注，第二桌每次跟注。再降到 ATo，第一桌全部棄牌，第二桌也只有約 1.73% 跟注。第二桌 ATo 跟注比棄牌仍少約 0.047，零星跟注可能受收斂影響。',
      '拿 ATs 就兩次都跟。這手和第一桌的 AJs 一樣，只要少算同花帶來的機會，就可能把原本能跟到底的牌一起棄掉。',
    ],'已經加到 4bb，看到 CO 再推，小盲有多常跟？',
    pay(calls),'跟注後都是 CO 打光。小盲手上至少還有一個大盲。','%','call'),
    step('原來的八組多 ATo 到哪裡去了？',[
      '第一桌小盲約 8.27 組 ATo 加到 4bb，現在全部棄牌。第二桌原先約 4.59 組，最後也只剩約 0.08 組。你在 CO 拿小 A 考慮推回來，對方原先可能領先你的 ATo 確實會棄很多。',
      '可是第二桌約 6.47 組 AJo 全跟了。AJs 約 3.96 組、ATs 約 3.04 組也一樣跟。小盲拿不同花 AT 很常棄，不能直接推成這桌小盲拿到大部分 A 都會被你推走。',
      '第二桌小盲的 QJo 更常加到 4bb，約有 10.75 組。遇到 CO 推到 13bb，這些 QJo 卻全部棄牌，跟注 EV 比棄牌低約 0.822。QJo 加注能打掉對手的牌，跟注全下卻只能攤牌，這才是 AJo 和 QJo 真正分開的地方。',
    ],'小盲加到 4bb 再跟滿 13bb，這幾手各剩幾組？',
    pay((id,h)=>handCombos(id,h,'C')),
    '第一桌 AJo 的約兩組乘上 0.06%，只剩約 0.0012 組。圖上四捨五入到小數兩位。',combos,'call'),
  ],
  transfer:'第二桌小盲 AJo 每次跟，QJo 加到 4bb 的組數更多，是不是也得跟？',
  resolution:'QJo 近十一組加到 4bb，看到 13bb 全部棄牌。跟比棄少約 0.822 個獎金 EV 單位。第一個加注有機會直接贏，現在已經沒有。',
  rule:'兩桌跟注價格相同，先比較對手全下範圍裡你領先哪些牌，再算跟輸留多少。同一張跟注表要乘回各手原先加注的組數。',
});

const big='ft-17469-CO-BB-R2',press='return-17469-CO-R2-F-F-R5';
const end=[closing[1],press+'-R13'],parents=[paths[1],press],action=['小盲 4bb','大盲 5bb'];
const loose=['K2o','K5o','A2o','A6o','A7o','AQo','AQs'];
const back=['Q8s','K8s','K6s','K7s'];
const defend=read=>choose(end,action,loose,read);
const counter=read=>choose(end,action,back,read);

export const closeDeuce=answer('close-deuce','Kd2s',17469,[end[1],end[0]],null,'call',
['16bb','19bb','SB','4bet','K5o','A2o','Q8s','K8s','AQo'],{
  others:[big,four[1]],
  focusByNode:{[press]:'Q8s',[paths[1]]:'Q8s'},
  title:'大盲拿 K2o 加到 5bb，面對 CO 全下有約 30% 權益，夠跟嗎？',
  intro:'千人賽決賽桌剩八人。CO 有 13bb，開到 2bb，BTN 和小盲棄牌。你在大盲有 16bb，拿 K🔷2♠️ 加到 5bb。CO 直接推滿。要補的 8bb 占最後底池約 29%。',
  question:'你有約 29.57% 單挑權益。原先拿 K2o 加到 5bb 的九組，看到 CO 推就都跟嗎？',
  feedback:'全部棄牌。連 A2o、A6o 和 A7o 都棄。回到 CO 想推回去的那一刻，就能看出為什麼他寧願拿 Q8s，也不一定要拿看似更強的 K8s。',
  sections:[
    step('兩盲都會再加注，先把不同的加注範圍分開',[
      '從 UTG 到大盲有 17、14、12、18、13、11、19、16bb。先看你在大盲這次，CO 開到 2bb，小盲棄牌。你拿 K2o 約 9.03 組加到 5bb，K5o 也將近八組。拿 A2o 更有約 10.70 組。',
      '換個位置。如果你在小盲，BTN 已經棄牌，你可以加到 4bb。這三手合計只有約 1.24 組用到這個尺寸。小盲動手時，身後還有大盲。今天比較的是大盲接著棄牌、CO 推回來的情況。',
    ],'CO 開到 2bb，小盲加到 4bb 或大盲加到 5bb 的組數',
    choose([four[1],big],action,loose,(id,h)=>handCombos(id,h,id===big?'R5':'R4')),
    '兩條行動線各自只有一個盲位再加注。',combos,'raise'),
    step('遇到大盲 5bb，CO 的 Q8s 幾乎全推',[
      'CO 面對小盲加到 4bb，約 0.56 組 Q8s 推回 13bb。面對大盲加到 5bb，約 0.80 組推，幾乎是原本開到 2bb 的全部 Q8s。',
      'K8s 剛好相反。對小盲約 2.06 組推，對大盲只約 1.52 組。這裡先記住哪些牌會出現，等知道兩家各拿什麼跟，再回來看 CO 的選擇。',
    ],'CO 先開到 2bb，再把剩下的 11bb 推進去，各有幾組？',
    choose(parents,action,back,(id,h)=>handCombos(id,h,'R13')),
    '同一桌 CO 一開始的手牌相同，碰到的 3bet 來自不同位置、不同尺寸。',combos,'jam'),
    step('大盲 K2o 比籌碼門檻高不到 0.5%',[
      '你已經投了 5bb，只需補 8bb，兩家各 13bb，加上小盲的 0.5bb 和前注 1bb，合計 27.5bb。按籌碼打平需要約 29.09%，K2o 的單挑權益約 29.57%。',
      '換成小盲原先加到 4bb，現在要補 9bb 爭 28bb，需要約 32.14%。兩個位置的 K2o 都有接近三成權益，只有大盲的估計稍微超過籌碼門檻。',
    ],'固定盲位的底牌，對 CO 推回 13bb 的單挑權益',
    defend(share),'平手對分。沒有推估其餘棄牌，也沒有把名次獎金放進試算。','%'),
    step('大盲跟輸剩 3bb，棄牌還有 11bb',[
      'CO 全下後，大盲棄牌留 11bb，和 BTN 一樣。你跟輸剩 3bb，直接變成全桌最短。小盲那條線跟輸還有 6bb，棄牌則有 15bb。',
      '原解大盲 K2o 跟注比棄牌少約 1.305，K5o 少約 1.226。換 A7o 雖然有約 35.34% 單挑權益，跟注還是少約 0.394 個獎金 EV 單位。不能因為已經投了快四成有效籌碼，就把這三手都跟下去。',
    ],'CO 推到 13bb，兩盲各自跟注相對棄牌的獎金 EV',
    defend(callEV),'大盲先投 5bb，約占雙方有效 13bb 的 38.46%。圖上只比較現在的跟注和棄牌。',ev),
    step('K2o、A2o 兩家都棄，AQo、AQs 都跟',[
      '兩家都能繼續的 AQ 和 AK，加上幾手大口袋對，是大盲跟注的主力。在有明細的二十四種大盲手牌裡，跟的只有 AA、KK、QQ、AKs、AKo、AQs 和 AQo。這七手每次跟注。',
      '小盲另外有 AJo、AJs、ATs 和一部分中對子加到 4bb 再跟注。兩家整體跟的比例都在 49% 左右，留下的牌卻不同。',
    ],'兩個盲位先加注，再跟 CO 全下的比例',
    defend(calls),'大盲的逐手明細約 101.78 組，小盲約 133.38 組。各有少數極低頻率的加注缺後續明細，以下只用已知部分扣牌。','%','call'),
    step('坐回 CO，拿 Q8s 或 K8s 擋到幾組跟注？',[
      '先看你碰到大盲加到 5bb。大盲會跟的七手合計約 49.78 組。你拿 K8s，擋掉三組 KK、三組 AKo 和一組 AKs，還剩約 42.78 組。拿 Q8s，擋掉 QQ 和部分 AQ，也還剩約 42.83 組。',
      '如果只比較打掉幾組跟注，兩手相差不到 0.06 組。接下來就要看大盲原先加到 5bb 卻不跟推的牌，哪一手讓它們留得比較多。',
    ],'扣掉 CO 底牌，兩家各還有幾組會跟到 13bb？',
    counter((id,h)=>round(versus(id,h,'C').weight)),
    '圖上是跟注組數。你拿 K8s 和 Q8s，手裡的 8 都沒有擋掉大盲上述七手。',combos,'call'),
    step('K8s 同時也擋掉 K2o 和 K5o',[
      '你在 CO 拿一張 K，大盲原先約 9.03 組會棄牌的 K2o 和 7.98 組 K5o，各少四分之一。拿 Q8s，你擋到的是 Q2o、Q5o 等牌，在大盲加注裡少得多。',
      '最後 Q8s 留下約 50.80 組大盲棄牌，K8s 只留約 45.44 組。分別除以扣牌後的全部加注組數，拿 Q8s 能讓大盲約 54.26% 棄牌，K8s 只有約 51.51%。',
    ],'CO 推回 13bb，兩個盲位拿原本加注的牌有多常棄？',
    counter((id,h)=>percent(versus(id,h,'F').share)),
    '換成小盲，他的 K2o 和 K5o 本來就很少加到 4bb，兩手的棄牌率差距也變小了。','%','fold'),
    step('真的被跟，K8s 卻多了將近 2%',[
      '對大盲會跟的七手，Q8s 約有 27.66% 權益，K8s 約 29.58%。換成對小盲的跟注，兩手都在 30% 左右。小盲還有 AJo、ATs 和 99 這些大盲跟注裡沒有的牌。',
      '所以你拿 Q8s 想推，不能只拿自己被跟時的權益當理由。遇到大盲，它比較有利的地方，是對手更常加完就棄。',
    ],'CO 推了，這次只對會跟的那一部分算單挑權益',
    counter((id,h)=>percent(versus(id,h,'C').eq)),
    '這張只看被跟以後攤牌能分多少。上一張的棄牌率有不同分母。','%'),
    step('最後用原解看兩個方向加起來的結果',[
      'CO 對大盲加到 5bb，Q8s 全下比棄牌多約 0.061，K8s 全下比棄牌少約 0.006。K8s 卻仍有約 62% 推。這一手的頻率和 EV 排序有落差，可能受收斂影響。',
      '換成小盲加到 4bb，Q8s 和 K8s 推都比棄好。對手先加的牌不同，遇到你推會棄的牌也換了。實戰要挑哪一手去推，先確認對方真有這麼多 K2o 和 K5o 加完願意棄。',
    ],'CO 面對兩個盲位，推回去相對棄牌的獎金 EV',
    choose(parents,action,back,(id,h)=>gap(id,h,'R13','F')),
    '直接讀 CO 當下的原解，沒有把前面估計的棄牌率或單挑權益換成獎金 EV。',ev),
  ],
  transfer:'如果大盲會用 A2o、K2o 跟到最後，還能說 Q8s 比 K8s 更能保留對手的棄牌嗎？',
  resolution:'至少 K2o 這部分得重算。K8s 原先擋掉的是棄牌，現在變成擋跟注。被跟注時的權益也會跟著變，不能沿用這張表的差額。',
  rule:'擋掉跟注只是第一步。連對手願意先加、最後卻會棄的牌也一起扣掉，再比較實際棄牌率和被跟時的權益。',
});
