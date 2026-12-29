import {unit,grid,figure} from './evidence.js';

export const callingFours=unit('core-threebet',[
  {
    id:'last-price-nine',sources:'@last-price-fives',
    focus:'A9s',holding:'Ah9h',replayFrom:'d20-LJ-BTN-4jam',
    title:'17 到 25bb，先 3bet 再被推，A9 到底要不要跟？',
    intro:'20bb，LJ 開到 2bb，BTN 拿 A9s 加到 5bb，兩盲棄牌，LJ 推。這時 A9s 每次都跟注全下。容易漏看的是，BTN 拿到 A9s 時，只有 0.5% 會先加到 5bb。複盤這手牌，應該先檢查前面選了哪一種 3bet。',
    sections:[
      {title:'A9s 從 HJ 移到 BTN，越少加到 5bb，卻越能跟',explains:['last-price-nine'],
        paragraphs:[
          '固定 LJ 開池，HJ 拿 A9s 有 24.5% 加到 5bb，CO 約 7%，到 BTN 只剩 0.5%。四組 A9s 乘上 0.5%，只剩約 0.02 組。後續跟注決策的明細是 0.024 組，兩邊分別取整會有些微差距。',
          '不論在哪個位置，單挑都要再補 15bb 爭取 42.5bb，需要約 35.3% 勝率。跟注全下相對於棄牌，HJ 少賺 0.11bb，CO 打平，BTN 多賺 0.26bb。這只能說明用了這個尺寸之後該怎麼辦，還沒有回答最初值不值得加到 5bb。'
        ],range:grid('LJ 開到 2bb，先看 A9s 多常加到 5bb，再看 BTN 已經加了怎麼辦','A9s',{HJ:'d20-LJ-HJ-2',CO:'d20-LJ-CO-2',BTN:'d20-LJ-BTN-2','BTN 被推':'d20-LJ-BTN-4jam'})},
      {title:'把開池者移到 UTG，找反推的弱 A',
        paragraphs:[
          '同樣拿 A9s。LJ 加到 5bb，UTG 反推的範圍裡沒有 A8s 到 A2s。換 CO 加到 5bb，UTG 約有 3.2 組小同花 A 推，換 BTN 約有 5.1 組。',
          'A9s 遇到這些牌，兩家都中 A 時靠踢腳領先。原本跟注全下虧 1.40bb，到 CO 只虧約 0.46bb，BTN 虧 0.11bb。換 UTG+1 開池，BTN 跟注只比棄牌少 0.003bb，幾乎打平。',
          '兩次 BTN 都只拿約 0.024 組 A9s 加到 5bb。跟注要補的金額相同，改變的是對手的全下範圍。這對少數走到這裡的 A9s 很重要，卻不表示前面就該更常 3bet。'
        ],range:grid('UTG 面對兩個位置加到 5bb，看小同花 A 和 88 以下的對子','A5s',{'對 LJ':'d20-UTG-LJ-3','對 BTN':'d20-UTG-BTN-3'}),chart:figure('last-price-nine',1,'前四組固定 UTG 開池。後四組換成 UTG+1。跟注的金額都一樣。',1)},
      {title:'換盲位拿 A9o，價格比較好也未必能跟',explains:['last-price-nine-off','last-price-quarter'],
        paragraphs:[
          'HJ 開池，SB 加到 5.5bb 再被推，還要補 14.5bb 分 42bb，門檻約 34.5%。BB 加到 6bb 再被推，只要補 14bb 分 41.5bb，約需 33.7%。',
          '拿 A9o，HJ 對 SB 推的 AT 以上 Ax 約 42 組，對 BB 推只剩約 35 組。可是換成占整個推牌範圍的比例，對 SB 約 47%，對 BB 卻有 54%。大盲遇到對方踢腳更大的機會反而更高。SB 跟注幾乎打平，BB 跟注還要虧 0.28bb。'
        ],chart:figure('last-price-nine-off',3,'比較 HJ 開池的兩列。扣掉手上的 A9o 後，比較有多少比例的牌是 AT 以上的 Ax。')},
      {title:'回到 17bb 和 25bb，哪些才是常碰到的決定？',explains:['last-price-fives'],
        paragraphs:[
          '17bb，UTG 開池，SB 和 BB 分別拿 55 加到 5.5bb，面對 UTG 全下，跟注都比棄牌多賺超過 1bb。可是兩桌都只剩 0.036 組 55 走到這裡。換成 BTN 開池，BB 加到 6bb 再遇到推，還有約 2.46 組 55，跟注多賺約 3.63bb。後者值得優先熟悉。',
          '25bb，UTG+1 開到 2.1bb，BB 拿 A9o 約 44% 會加到 7.8bb。再遇全下只需要約 33.4% 勝率，跟注卻虧約 1.11bb。這是常走到、也有明確棄牌理由的一手。事先知道被推要棄，仍然可以選擇 3bet。'
        ],chart:figure('last-price-quarter',2,'25bb 這三桌，A9o 都能拿來 3bet，都不適合跟注全下。',1)}
    ],
    rule:'遇到開池者推回來，先確認自己用這個尺寸的牌有哪些。拿弱 A 算跟注時看對手更大和更小的 Ax 各占多少。最後回頭看這手牌有幾組真的會走到這裡，安排複盤的優先順序。'
  },
  {
    id:'last-price-eights',sources:'@last-price-eights',
    title:'30 到 40bb 跟注 4bet 全下，如何從 88、99 找到真正的邊界？',
    intro:'30bb，UTG 開到 2.1bb，UTG+1 加到 6.3bb，其他人都棄牌，UTG 推。88 有八成多跟，99 只有兩成跟。要決定實戰怎麼打，先用相同的價格把這兩手的 EV 放在一起，再把開池位置往後換。',
    sections:[
      {title:'UTG 推回來，88 跟 99 都只夠打平',
        paragraphs:[
          '還要補 23.7bb，分 62.5bb，需要 37.92% 勝率。UTG+1 拿 88 跟注多賺 0.003bb，99 剛好打平。改由 LJ 或 HJ 先加到 6.3bb，這兩手跟注和棄牌的 EV 差也都在 0.01bb 以內。',
          '為什麼 99 沒有明顯贏過 88？UTG 對 UTG+1 幾乎不推 88，也不推 99。遇到 TT 以上的對子，88 和 99 都落後，遇到 AK 則兩手都領先。99 最希望看到的那一手 88 幾乎不在對方的全下範圍裡。'
        ],range:grid('UTG 推 30bb，先看 88，再點 99','88',{'UTG+1':'d30-UTG-UTG+1-4jam',LJ:'d30-UTG-LJ-4jam',HJ:'d30-UTG-HJ-4jam'})},
      {title:'換成 LJ 對 CO，99 就有明顯優勢',
        paragraphs:[
          'LJ 開池，CO 加到 6.3bb，LJ 的 88 約 44% 推，99 約 55% 推。CO 拿 99 可以領先這批 88，也讓 LJ 的 99 從六組減為一組。換 CO 拿 88，碰到 LJ 的 99 就只剩兩張 8 可以直接反超。',
          '原解 CO 的 88 跟注全下多賺 0.92bb，99 多賺 2.87bb。兩手都不用再考慮棄牌，而且差距接近 2bb。第一桌的跟注頻率也差很多，但只有這桌能明顯看出 99 多賺了多少。'
        ],range:grid('看開池者面對 6.3bb，哪些中對子開始直接推','99',{'UTG 對 UTG+1':'d30-UTG-UTG+1-3','LJ 對 CO':'d30-LJ-CO-3'}),chart:figure('last-price-eights',2,'固定拿 99，前三組都對 UTG，最後兩組對 LJ。後位多出來的中小對子讓 99 更好跟。')},
      {title:'再換到兩盲，JJ 可以用同一個判斷',explains:['last-price-jacks'],
        paragraphs:[
          'BB 加到 8.2bb，跟注全下需要約 35.45% 勝率。拿 JJ 時，UTG 全下的範圍裡沒有 TT 到 22。換成 HJ 開池，這些對子就有約七組。兩桌跟注都賺，收益從約 5.98bb 增加到 11.03bb。',
          'SB 加到 7.5bb，遇到 BTN 推，要再補 22.5bb，比大盲多補 0.7bb。可是拿 JJ 時，BTN 約有 29 組 TT 到 22 全下，跟注收益達 14.65bb。價格稍差，多出來的低對子卻讓 JJ 更願意打光。'
        ],chart:figure('last-price-jacks',2,'先看最後一組的 BTN，再跟第一組 UTG 比。拿 JJ 最想跟哪一家打光，從這一群牌就能看出方向。')},
      {title:'如果拿的是 AQo 或 AJo，改查哪些強 A 留在全下',explains:['last-price-big-queen','last-price-button-jack'],
        paragraphs:[
          '40bb，BB 拿 AQo 加到 9.2bb 再被 UTG 推。雖然手上拿一張 A，但 UTG 原本就沒拿 AA 推，阻擋不到這一群。扣牌後，還有約四組 KK、將近十二組 AK。AQo 跟要虧 4.83bb，99 跟反而多賺約 2.39bb。',
          '同樣是 40bb，這次換成 HJ 開池，BTN 拿 AJo 加到 6.8bb。HJ 推 40bb，AJo 跟注打平，66 跟注多賺 0.59bb。HJ 只加到 14bb，AJo 跟注還是打平，直接推卻要虧 0.80bb。就算兩種尺寸都能跟，也不代表值得自己先推。'
        ],chart:figure('last-price-big-queen',0,'35bb 和 40bb，BB 的 AQo 面對 UTG 推都要棄牌。開池者往後移，跟注收益才逐步增加。')}
    ],
    rule:'對照兩手相鄰的口袋對，先看對手有沒有把中間那幾對推進來。拿 AQ 或 AJ，則要核對對手用大 A 打光還是保留平跟。例如對手從不拿 AA 全下，手上的 A 就無法再減少全下範圍裡的 AA。'
  },
  {
    id:'last-price-sevens',sources:'@last-price-sevens last-price-sixes last-price-sixty-ace',
    title:'50 到 60bb，明明 77 都快能跟了，為什麼 AQo 還差十幾個大盲？',
    intro:'50bb，UTG 開池，LJ 加到 6.9bb，後面都棄牌，UTG 推。LJ 拿 77 跟注只比棄牌少 0.03bb，換 AQo 卻少了將近 12bb。就算改成 BB 加到 9.8bb，再面對 UTG 推，99 跟注多賺約 2.15bb，AQo 跟注卻虧 12.53bb。兩張大牌的開池價值很高，為什麼遇到全下反而不如一對 7？',
    sections:[
      {title:'UTG 還能加到 16bb，先找哪些牌會直接推',explains:['last-price-sevens'],
        paragraphs:[
          '對 LJ 的 6.9bb，UTG 拿 AA 有九成加到 16bb，其餘平跟。AKs 也選平跟或 4bet 到 16bb。拿 77 再看對方直接全下的牌，約有 10.39 組 AKo，另外約 5.66 組是比自己大的口袋對。',
          '補 43.1bb 分 102.5bb，需要約 42.05%。這批牌裡，遇到 AKo，77 到 99 都已經領先。其餘的對子都是 JJ 以上，77 換成 99 也還是落後。反過來拿 AQo，撞上 AKo 時就算翻牌中 A 也輸踢腳，遇到 JJ、QQ 和 KK 也都得追。這次 UTG 全下裡沒有任何一手牌是 AQo 領先的。',
          '把 3bet 的位置從 LJ 換到 HJ、CO，開池者也往後移，九桌的 77 跟注都只虧約 0.01 到 0.12bb。88 則有好幾桌只多賺不到 0.01bb。這幾手都接近跟注和棄牌的分界。'
        ],range:grid('50bb，UTG 面對三家加到 6.9bb，先看 AA 和 AKo 的去向','AKo',{'對 LJ':'d50-UTG-LJ-3','對 HJ':'d50-UTG-HJ-3','對 CO':'d50-UTG-CO-3'})},
      {title:'到了盲位，AQo 最不想碰到的 AKo 還在',
        paragraphs:[
          'BB 拿 AQo 對 UTG 推，扣牌後還有約 15.28 組 QQ 以上和 AK。AQo 對 AK 靠一張 A 很難贏，對大對子又很少有兩張都能反超的高牌。同一桌拿 99，對 AK 已有一對，跟注反而賺錢。',
          '換 CO 開池，SB 和 BB 拿 AQo，對方推的 QQ 以上和 AK 都剩約 13.5 組。對 SB 一共推約 48.5 組，還包括六組 99 和六組 TT。對 BB 卻只推約 35.3 組，整批 99 都不見了。',
          '兩盲都能跟，SB 多賺 3.83bb，BB 多賺 1.96bb。少了 99 這類 A、Q 都有機會反超的對子，AK 和大對子占全下範圍的比例就提高了。'
        ],range:grid('兩盲先 3bet，再遇到 UTG 或 CO 推，觀察 AQo 和 99','AQo',{'BB 對 UTG':'d50-UTG-BB-4jam','BB 對 CO':'d50-CO-BB-4jam','SB 對 CO':'d50-CO-SB-4jam'}),chart:figure('last-price-queen-blind',0,'只有 CO 以後的開池，兩個盲位的 AQo 都有明顯跟注收益。',1)},
      {title:'60bb，AQo 換成 AKo，跟注差了 21.7bb',explains:['last-price-sixty-ace'],
        paragraphs:[
          'BB 加到 10.3bb，UTG 推 60bb。手上拿 AQo，UTG 約有 4.5 組 KK、7.54 組 AKo。改拿 AKo，KK 剩 2.25 組，AKo 剩 5.87 組。',
          'KK 的組數確實少了一半，但你已經看到 UTG 推了。把 KK 除以各自剩下的全下組數，遇到 KK 的機率是從約 37.4% 降到 27.7%。再看另一批 AKo，原本輸踢腳，現在兩家多半分池。兩個變化對你都有利。',
          '原解 AQo 跟注虧 16.66bb，AKo 跟注多賺約 5.06bb。相比之下，拿 AJo 跟注虧 16.41bb，和 AQo 的處境幾乎相同。'
        ],chart:figure('last-price-sixty-ace',3,'這裡先扣掉 BB 的底牌，再按 UTG 各手牌全下的頻率加權。')},
      {title:'手算 66 可以跟，原解卻棄，先確認離門檻多遠',explains:['last-price-sixes'],
        paragraphs:[
          '60bb，UTG+1 開池，CO 加到 7.5bb，再面對全下。拿 66 補 52.5bb 分 122.5bb，約需 42.86%。只根據兩家底牌和逐手推牌比例算，有 43.71%，看起來能跟。',
          '原解跟注卻要虧 0.157bb，反推只能分回約 42.73%。兩家估算沒有處理其他位置棄牌對剩餘牌張的影響，逐手頻率也有精度限制。不到 1% 的落差，剛好足以讓結果從跟變成棄。'
        ],chart:figure('last-price-sixes',1,'前兩組都是 BTN 加到 7.5bb，第三組才換 CO。這裡只比較已經用 66 加到 7.5bb、再遇到全下時的跟注收益。')}
    ],
    rule:'深碼面對全下，先把走其他 4bet 尺寸的強牌分開。若主要剩大對子和 AK，口袋對能不能跟取決於遇到 AK 的比重。拿 AQ 或 AJ 則先找還有哪些比自己差的 Ax，別只看手裡有張 A。'
  },
  {
    id:'last-price-higher',sources:'@last-price-higher last-price-rare-ten last-price-button-queen',
    focus:'TT',holding:'ThTc',replayFrom:'d80-UTG-CO-4jam',
    title:'80 到 100bb，對手直接 4bet 全下，拿 TT 跟注怎麼會比 QQ 賺？',
    intro:'80bb，UTG 開到 2.3bb，CO 加到 8bb，後面都棄牌，UTG 推。CO 的 TT 跟注多賺約 0.19bb，QQ 只多賺約 0.01bb。把 UTG 的牌攤開，這次 QQ 平常能贏的 JJ 和 TT，剛好一組都不在裡面。',
    sections:[
      {title:'先把推 80bb 的兩手牌找出來',explains:['last-price-higher'],
        paragraphs:[
          '拿 TT，UTG 約有 4.32 組 AKo 和 1.95 組 KK 直接推。兩手加起來就是這次看到的全下範圍。換成 QQ，沒有多擋到一張 A 或 K，對手的牌還是一樣。',
          '兩手都能領先 AKo，都落後 KK。QQ 高兩個級別，並沒有把任何一種對抗從落後變成領先。兩手牌做成順子的機會，以及能擋住對方哪些順子，也會帶來差異。',
          '例如公共牌 9❤️8🔷7☘️6♠️2❤️，TT 能靠一張 T 做順贏過 KK，QQ 還是只有一對。這只是 TT 有機會贏、QQ 卻輸的其中一種發牌。兩手跟注只差約 0.18bb，還可能有收斂誤差。值得記的是對方只推這兩手時，QQ 跟 TT 的優勢比想像中接近。'
        ],range:grid('UTG 面對不同位置加到 8bb，看 AKo 和 KK 的其他打法','AKo',{'對 UTG+1':'d80-UTG-UTG+1-3','對 CO':'d80-UTG-CO-3','對 BTN':'d80-UTG-BTN-3'})},
      {title:'開池位置只換一席，從 99 到 TT 就有清楚的分界',
        paragraphs:[
          'UTG+1 開池，依序讓 LJ、HJ、CO、BTN 加到 8bb。面對全下，99 從約 16% 跟到約 83% 跟。跟注收益卻從虧 0.066bb 到虧 0.005bb，中間兩桌也都離打平不到 0.01bb。',
          '換成 TT，四桌跟注都多賺約 1.83 到 2.11bb。到了 100bb，LJ 開、CO 加到 8bb，99 跟注多賺 0.01bb，TT 則多賺 2.87bb。只要開池者推的那批牌改變，剛才 TT 和 QQ 很接近的結果就不一定能搬過來。'
        ],range:grid('UTG+1 推 80bb，先比較 99，再比較 TT','99',{LJ:'d80-UTG+1-LJ-4jam',CO:'d80-UTG+1-CO-4jam',BTN:'d80-UTG+1-BTN-4jam'}),chart:figure('last-price-ladder',2,'固定拿 TT。即使同一桌 99 只能打平，TT 的跟注收益已經很明顯。')},
      {title:'兩盲先加到 10.3bb，QQ 跟注卻差約 10bb',explains:['last-price-blind-ace'],
        paragraphs:[
          '80bb，LJ 開池，分別面對 SB 和 BB 加到 10.3bb。LJ 對 SB 推約 3.4%，對 BB 推約 3.5%，兩盲跟注都需要約 43% 勝率。光看這幾個數字，應該會以為差不多。',
          '兩盲分別拿 QQ，LJ 對 SB 推約 7.22 組 AKo，對 BB 推 7.42 組。差得最多的是壓制 QQ 的 KK，對 SB 只推約 1.14 組，對 BB 卻推約 3.23 組。QQ 跟注的收益因此要分開看，SB 約賺 11.44bb，BB 約賺 1.36bb。這一桌同時提醒我們，對方的全下總頻率跟價格都很接近，推的牌還是可以差很多。'
        ],chart:figure('last-price-blind-ace',3,'固定 LJ 開池，看他對兩盲分別用多少 KK 推。再對照 BTN 對 SB 和 CO 對 BB，這兩桌都沒有 KK 推。')},
      {title:'跟一次多賺 21bb，這個例子值得花多少時間？',explains:['last-price-rare-ten','last-price-button-queen'],
        paragraphs:[
          '100bb，HJ 開池，SB 加到 11bb，遇到 HJ 推，TT 跟注比棄牌多賺約 21.35bb。但 HJ 面對這個尺寸只有約 0.195% 全下。這個收益和小盲每次拿 TT 做 3bet 能賺多少，差別很大。',
          '再看能不能用逐手明細解釋這個數字。HJ 只看得到約 0.72 組 AKo 全下。單挑 TT 對 AKo 約有 56.9% 勝率，乘上 202bb 再扣掉要補的 89bb，估計會賺 25.9bb，跟原解差了約 4.5bb。這裡只適合看出 TT 能跟，不能光靠這幾組牌推算精確收益。',
          '同樣 100bb，改成 BTN 開池再推，兩盲的 AQs 都接近打平。SB 面對的牌裡有約 1.65 組 99 和 1.22 組 QJo，BB 面對的牌卻有約 1.98 組 ATo。AQs 都在跟注邊界，一邊能碰到 QJo，另一邊卻靠踢腳領先 ATo。'
        ],chart:figure('last-price-rare-ten',0,'這是已經面對盲位 3bet 時，開池者直接推的頻率。特別留意 HJ 和 CO 對 SB 兩組。')}
    ],
    rule:'看到深碼全下裡反常的牌力順序，先查對手有沒有拿介於兩手之間的對子推。若沒有，兩手可能在打幾乎相同的對抗。再確認這條線出現得夠不夠多，別把罕見全下的結論搬到一般 4bet。'
  },
  {
    id:'deep-return-small-four',sources:'deep-return-ace-four deep-return-late-aces last-price-connectors',
    focus:'AA',holding:'AsAd',replayFrom:'br-d60-UTG-BTN-2-R7.5-F-F',
    title:'60bb，AA 怎麼選擇 4bet 的尺寸？先看對方還能用哪些牌跟注',
    intro:'60bb，UTG 開到 2.3bb。面對 BTN 加到 7.5bb，AA 每次加到 16.9bb。換成 SB 加到 9.7bb，AA 卻有將近 99% 平跟。兩桌都拿最強的牌，差在現在有多少籌碼已經進底池，以及下一次加注會讓哪些牌離開。',
    sections:[
      {title:'對方只加到 7.5bb，先讓 AQo 留在底池裡',
        paragraphs:[
          '回到 BTN 加到 7.5bb 這手。UTG 拿 AA 加到 16.9bb 比平跟多賺 0.52bb，比全下多賺 0.76bb。再分別讓 UTG+1、LJ、HJ 和 CO 加到 7.5bb，看看這個優勢從哪裡來。UTG 拿 AA 若再加到約 17bb，四桌都還有約兩到三組 AQo 會跟注，另外還有約半組到一組 AKo 會再推。',
          '扣掉手上的 AA，直接推估計只有約 37% 到 38% 的 3bet 範圍願意跟。以 UTG+1 為例，你加到 17bb，他約有 44% 平跟、19% 再推。除了 AQo，66 到 88 也有約 3.31 組願意跟到 17bb，面對全下卻一組都不跟。',
          '原解裡這四桌，AA 加到約 17bb 都比直接推多賺約 0.7bb，也比平跟多賺 0.20 到 0.58bb。對手有位置。只跟注就讓他用 7.5bb 看翻牌，也少了翻前向 AQo 收費的機會。'
        ],range:grid('UTG 拿 AA 面對 7.5bb，或換成面對 SB 的 9.7bb','AA',{'對 UTG+1':'br-d60-UTG-UTG+1-2-R7.5-F-F-F-F-F-F','對 CO':'br-d60-UTG-CO-2-R7.5-F-F-F','對 BTN':'br-d60-UTG-BTN-2-R7.5-F-F','對 SB':'br-d60-UTG-SB-2-R9.7-F'}),chart:figure('deep-return-small-four',2,'這裡已扣掉 UTG 手上的兩張 A，也只計入先 3bet、再跟 4bet 的 AQo。',1)},
      {title:'換 SB 加到 9.7bb，平跟本身就能留住很多價值',
        paragraphs:[
          'UTG 跟注，翻後底池已經 21.4bb，後面各剩 50.3bb，還有位置。SB 加到 9.7bb 的牌裡約有 4.15 組 AQo，面對全下卻一組都不跟。平跟可以讓它們先看翻牌。',
          '拿 AA 平跟比推約多賺 1.26bb。換 HJ 和 BTN 面對 SB 加到 9.8bb，平跟的優勢分別約 2.75 和 4.05bb。到了 BTN，SB 連 AQo 都願意跟注全下，AA 還是選擇平跟。只看 AQo 這一手，不能單獨解釋所有變化。',
          '同一桌 UTG 換成 AKo，約 84% 推。小盲會棄掉約 1.51 組 99，AKo 對 99 只有約 45% 勝率，能直接贏下底池很有吸引力。可是小盲也會棄掉約 6.23 組 AQo。這一手反過來是 AKo 有約 74% 勝率，平跟還有機會在 A 高牌面向它拿價值。',
          '所以打掉的牌也要分開看。AKo 被跟時估計只有 39.8% 勝率，加上小盲棄牌時直接贏下的底池，原解全下只比平跟多賺 0.003bb。換成 AA，連對手的 99 也很希望留下來，這次平跟才有明顯優勢。'
        ],range:grid('UTG 再加注，UTG+1 和 SB 的 AQo 會怎麼回應？','AQo',{'UTG+1 面對 17bb':'br-d60-UTG-UTG+1-2-R7.5-F-F-F-F-F-F-R17','UTG+1 面對全下':'br-d60-UTG-UTG+1-2-R7.5-F-F-F-F-F-F-RAI','SB 面對全下':'br-d60-UTG-SB-2-R9.7-F-RAI'})},
      {title:'只看到一張 87s 能跟 4bet 的圖，還缺哪個條件？',explains:['last-price-connectors'],
        paragraphs:[
          'UTG 對 BTN 的 7.5bb，約有 15.8% 會加到 16.9bb，包含全部 AA。BTN 拿 87s 跟注仍多賺約 0.29bb。換 UTG 對 SB 的 9.7bb，只有約 0.3% 會再加到 19.4bb。SB 拿 87s 跟這個尺寸，收益只剩 0.01bb 左右。',
          '再換一桌，50bb 的 BTN 對 BB 只加到 18bb，BB 的 87s 跟注多賺約 1.03bb，但這種 4bet 只占約 0.01%。要先熟悉的是對手常用的尺寸，以及真的會走進這個尺寸的強牌。'
        ],chart:figure('last-price-connectors',0,'最後一組的 16.9bb 是常見選擇。其他三組只在很小一部分牌局裡出現。')},
      {title:'拿 A5s 和 A4s 做 4bet，也要保留平跟這個比較基準',
        paragraphs:[
          'LJ 開池，CO 加到 7.5bb。拿 A5s 推，被跟時估計有 30.9% 勝率，略高於 A4s 的 30.5%。結果 A5s 只推約 1.5%，A4s 卻有 28.5% 會推。',
          '會不會是 A4s 擋掉更多能跟注全下的牌？把 CO 願意跟的牌逐手列出來，兩次完全一樣，合計約 31.34 組。差在 CO 會棄掉的 65s。你從 A4s 換成 A5s，擋掉其中約 0.21 組，CO 的跟注率估計從 37.34% 變成 37.44%。光看阻擋效應，很難解釋兩手全下的頻率為什麼差這麼多。',
          '再看平跟。LJ 的 A5s 平跟可以多賺約 0.20bb，A4s 平跟卻只賺約 0.06bb。A4s 推的收益雖然較低，放棄平跟的代價也比較小。分開比較，兩手各自的全下和平跟都差不到 0.005bb，實戰不需要硬分成一手推、一手跟。'
        ],range:grid('LJ 面對兩個位置加到 7.5bb，看 A5s 和 A4s 的分配','A5s',{'對 HJ':'br-d60-LJ-HJ-2-R7.5-F-F-F-F','對 CO':'x-MTTGeneral-60.0-F-F-R2.3-F-R7.5-F-F-F'})}
    ],
    rule:'拿 AA 選尺寸，先看平跟後的底池和位置，再看加到中間尺寸能留下哪些跟注或反推。換成 AKo 或小同花 A，還要比較直接讓對手棄牌的好處，以及自己原本能靠平跟取得的收益。'
  },
  {
    id:'deep-return-hundred',sources:'deep-return-seventy-nine last-price-thirteen last-price-seventy-nine',
    title:'100bb，AKo 從 3bet 走到 5bet，哪一步開始不能打光？',
    intro:'UTG+1 開到 2.3bb，LJ 加到 8bb，後面都棄牌。UTG+1 拿 AKo，約 57.5% 直接推 100bb。但如果先加到 21bb，再被 LJ 推，這手牌卻要棄。從 8bb 到 100bb，中間多一次加注，最後到底在跟哪一群牌打？',
    sections:[
      {title:'直接推，LJ 自己拿 AKo 也會棄',
        paragraphs:[
          'UTG+1 直接推，LJ 跟注還要補 92bb 分 202.5bb，需要約 45.43% 勝率。LJ 拿 AKo 跟要虧 0.44bb，所以會棄牌。這代表 UTG+1 推，有機會讓同樣的手牌放棄分池。',
          '換 HJ 開池、CO 加到 8bb。HJ 拿 AKo 直接推約 31.5%，但 CO 拿 AKo 跟推已經多賺 5.86bb。固定跟注價格，連對手同樣拿到 AKo 要不要跟，都會隨兩家的位置改變。'
        ],range:grid('開池者拿 AKo，先看跟注、加到 21bb 和直接推的分配','AKo',{'UTG+1 對 LJ':'x-MTTGeneral-100.0-F-R2.3-R8-F-F-F-F-F','HJ 對 CO':'br-d100-HJ-CO-2-R8-F-F-F'})},
      {title:'只加到 21bb，對手的 AKo 會不會再推？',
        paragraphs:[
          'UTG+1 加到 21bb，LJ 的 AKo 有 94% 平跟，AKs 每次推。換 HJ 加到 21bb，CO 的 AKo 卻有約 85.5% 推。兩桌都是補 13bb 就能看翻牌，留在 5bet 的 AKo 數量卻相差很大。',
          '開池者自己拿 AKo，LJ 推的 AKo 約剩 0.23 組，CO 約有 4.46 組。CO 推的牌裡還有約 1.10 組 QQ，LJ 則一組 QQ 都沒有。遇到 LJ 的大對子只能追，遇到 CO 的 AKo 有機會分到前面投入的底池，對 QQ 也還有兩張高牌。'
        ],range:grid('面對 21bb 的 4bet，對照兩家 AKo、AKs 的 5bet','AKo',{LJ:'br-x-MTTGeneral-100.0-F-R2.3-R8-F-F-F-F-F-R21',CO:'br-d100-HJ-CO-2-R8-F-F-F-R21'})},
      {title:'輪到開池者補 79bb，價格比較好，前位的 AKo 卻要棄牌',
        paragraphs:[
          '補 79bb 分 202.5bb，只要約 39.01%。UTG+1 拿 AKo 跟 LJ 推仍要虧約 4.49bb，HJ 跟 CO 推卻能多賺約 9.67bb。原本直接推能讓對手棄牌的那部分收益，現在已經沒有了。',
          '再看 TT 和 QQ。LJ 推的牌只有 AA、KK、AKs 和 AKo，TT 跟注多賺約 0.53bb，QQ 幾乎打平。CO 還會拿 QQ 推，這時拿 TT 得追，自己拿 QQ 卻能把對手的 QQ 從六種組合減成一種，就算碰到也有機會分池。這次 QQ 跟注已經多賺約 5.13bb。'
        ],range:grid('開池者加到 21bb 再遇 100bb 全下，看 AKo 和 QQ','AKo',{'對 LJ':'deep-79-UTG+1-LJ','對 CO':'deep-79-HJ-CO'})},
      {title:'把 LJ 換成 HJ，AKs 和 AKo 的阻擋效果也有差',explains:['last-price-thirteen','last-price-seventy-nine'],
        paragraphs:[
          'UTG+1 還是加到 21bb。HJ 拿 TT、JJ、QQ，補 13bb 跟注分別多賺 1.28、3.09 和 6.49bb，三手都比加到 37bb 或直接推好。會再推的牌因此集中在 AA、KK 和兩種 AK。',
          '現在 UTG+1 拿 A♠️K♠️，對手還能有三組 AKs。拿 A🔷K♠️，分別擋掉方塊和黑桃 AKs，只剩兩組。拿不同花的 AK 會讓 HJ 多一組 AKo，但 HJ 很少拿它全下，補不回少掉的那一組 AKs。於是拿 AKs 時，對方的大對子約占 32%，拿 AKo 卻約占 40%。',
          'AKs 多了成同花的機會，也讓對方保留更多能分池的 AKs。跟注全下的收益約 7.60bb。換 AKo，跟注要虧約 3.02bb。'
        ],chart:figure('last-price-seventy-nine',4,'UTG+1 對 HJ，最後同樣補 79bb。AKs 和 AKo 的差別比 TT 到 QQ 之間的差距大得多。',1)}
    ],
    rule:'「這手能推」和「再被推能跟」要分開判斷。每多一次加注，就重新算要補的金額，再看對手會把 AK、QQ 留在跟注還是繼續推。到了 100bb，這幾組牌就足以決定要不要打光。'
  }
]);
