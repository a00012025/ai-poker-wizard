import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {chart} from '../../lesson-chart.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {deniedShare,rate} from './board-measures.js';

const bet=(p,b)=>'srp50-'+p+'-bb-'+b+'-X';
const six=['lj','btn'].map(p=>bet(p,'Ah6d3c'));
const seven=['lj','btn'].map(p=>bet(p,'As7d2c'));
const btn=six[1],low=btn+'-vs-R1p2',small=btn+'-vs-R2',half=btn+'-vs-R3p35';
const pockets=[['KK','KhKd'],['77','7h7d']];
const boards=code=>[six,seven].flatMap((pair,i)=>pair.map(id=>[
  (i?'A72':'A63')+' · '+nodes[id].actor,rate(id,code)
]));

export const aceProtect=dealLesson(btn,'7h7d',[six[0],...seven,low,small,half],{
  id:'core-ace-protect',topic:'ip_blinds',
  title:'50bb 的 A high 牌面幾乎全打，為什麼 77 比 KK 常下半池？',
  aim:'當整體下注頻率差不多，用價格和對方放棄的權益找出差別',
  tags:['翻牌','Chip EV','50bb','單 A 彩虹','SRP','BTN','BB','LJ','77','KK','保護'],
  replyStudy:{id:small,combo:'7h7d'},
  focusByNode:{[low]:'K9o',[small]:'K9o',[half]:'K9o'},
  matchup:{depth:50,pot:'SRP',opener:'BTN',defender:'BB',role:'ip',family:'aceDry'},
  intro:'50bb，BTN 開 2.3bb，大盲跟。翻出 A❤️6🔷3☘️，大盲過牌。先給自己 7❤️7🔷，再換成 K❤️K🔷。如果兩手都要下注，你會想拿哪一手下得大一點？',
  question:'大盲有一手 K9o。假如對方打算棄牌，換成這兩手口袋對，哪一次你比較開心？',
  feedback:'拿 KK 遇到 K9，翻到一張 9 通常還是你贏。拿 77 遇到 K9，下一張不論是 K 或 9，都有機會被反超。先看哪一個價格會把它打掉。',
  sections:[
    {
      title:'先比較兩個位置，兩張翻牌',
      paragraphs:[
        '把開池位置從 BTN 往前移到 LJ，其他人都蓋，還是只有大盲跟。再把翻牌從 A❤️6🔷3☘️ 換到 A♠️7🔷2☘️。四次都開到 2.3bb，底池都是 6.1bb。',
        '先不分尺寸，把所有下注加起來。這四次都超過 99%。如果你把打法簡化成大盲過牌後每手下注，單看下不下這件事，就會非常接近。',
        '上次看到 80bb，LJ 在 A63 還會過將近三成。這裡除了碼量改變，能選的最小下注也從 2bb 降到 1.2bb。要分清兩個因素各影響多少，得找其他條件相同的解。接下來先固定 50bb，讓雙方能選的尺寸都一樣。'
      ],
      chart:chart('大盲過牌後，開池方有多常下注？',()=>boards('bet'),
        '四列看起來一樣長。總下注頻率到了九成九，改比大小注才看得出位置差。','raise')
    },
    {
      title:'同樣幾乎全打，哪個位置比較常下到半池？',
      paragraphs:[
        '把下注拆開來。A63 上，LJ 有 66.36% 下 1.2bb，BTN 只有 38%。兩邊都有三成多選 2bb。再往上看一級，3.35bb 是底池的 55% 左右，差距一下就出來了。',
        'LJ 下這個尺寸的機會不到 1%，到了 BTN 變成五次裡大約一次。A72 也有很類似的現象。接下來只看 BTN，找一下哪幾手牌特別想把這一注放大。',
        '如果你覺得大注要多放些強牌，可以先把 KK 和 77 擺在一起。對手手上只要沒有 A、兩對或暗三條，KK 幾乎都領先。77 除了怕這些牌，還輸給更大的口袋對。'
      ],
      chart:chart('所有手牌裡，有多少直接下 3.35bb？',()=>boards('R3.35'),
        '過牌也算在分母裡。差異在這個尺寸出現了幾次，兩個位置都能選擇同樣的下注金額。','raise')
    },
    {
      title:'從 KK 往下看，到了 77 才轉向',
      paragraphs:[
        '在 A63 上，BTN 有 76.33% 的 KK 放進最小的 1.2bb，只有 0.10% 打 3.35bb。換成 QQ，打到 3.35bb 的比例增加到 2.77%，TT 有 15.10%。到了 88、77，兩手都超過四成。',
        '猜猜 22 呢？如果理由只有牌越小、越怕高張，22 應該最需要下大。實際卻只剩約 4%。',
        '77 有一個好處。讓 K9 這些高張棄牌的同時，仍有很多 6、3 願意跟，而且跟進來是我們領先。22 碰上同一批 6 和 3，被跟注時已經落後。拿來保護的牌，還是要看會留下來的是誰。'
      ],
      chart:chart('A63 上，BTN 拿這手口袋對時有多常下 3.35bb？',()=>['KK','QQ','TT','88','77','22'].map(h=>[
        h,rate(btn,'R3.35',h)
      ]),'圈出剛好壓過第二張公共牌的 77、88。再往下走，66 成了暗三條，55、44 則開始輸給一對 6。','raise')
    },
    {
      title:'比較 77 和 KK，先讓兩手都下 2bb',
      paragraphs:[
        '這次固定花色，拿 7❤️7🔷 和 K❤️K🔷 比。為了知道哪一手更需要對手蓋，兩手都用常下的 2bb，先不讓價格影響結果。',
        '扣掉你的底牌，大盲遇到 KK 會蓋約 41%，遇到 77 會蓋約 39%。第一眼看，KK 還打掉了比較多牌。',
        '但如果我們答應讓這批原本要蓋的牌免費看到河牌呢？對上 KK，它們平均只能分走 3.70% 的底池。對上 77，卻能拿回 18.89%。大盲拿 K9o 就很容易想像，來張 K，對 77 是從落後變成領先，對 KK 卻讓對手成了暗三條。'
      ],
      chart:chart('大盲放棄的牌，原本有多少機會分走底池？',()=>[
        ...pockets.map(([label,h])=>[label+' 讓 BB 蓋',replyPercent(replyEquity(small,h).fold.share)]),
        ...pockets.map(([label,h])=>[label+' 被分走',replyPercent(1-replyEquity(small,h).fold.equity)])
      ],'前兩列看大盲有多常蓋，後兩列只看棄牌的部分。後兩列顯示的是大盲的權益。',['fold','fold',null,null])
    },
    {
      title:'把剛才兩個比例乘起來',
      paragraphs:[
        '用 77 那一列試一次。每 100 次下注，大約 39 次對手直接棄牌。這 39 次，每一次省下來的權益約占底池 18.89%。乘上原本的 6.1bb，再平分給 100 次下注，平均約 0.45bb。',
        'KK 做同樣的事，平均只有約 0.09bb。再把價格從 2bb 降到 1.2bb。77 光是讓對手放棄的這一段，就少了約 0.085bb。KK 只少約 0.023bb。',
        '所以 77 下 2bb，一定比下 1.2bb 多賺 0.085bb 嗎？還得把對方跟注、加注，以及後面兩街都算進來。把 7❤️7🔷 的兩個尺寸放回完整的解，2bb 只比 1.2bb 多約 0.004bb。混合頻率的差異要跟實際打錯的代價分開看。'
      ],
      chart:chart('只算大盲蓋牌，和讓雙方免費攤牌相比多拿多少？',()=>pockets.flatMap(([label,h])=>[
        [label+' 下 1.2',deniedShare(low,h)],[label+' 下 2',deniedShare(small,h)]
      ]),'每次下注的平均貢獻，包含對方棄牌的機會。這裡只拆出一部分收益。',null,'bb')
    },
    {
      title:'要趕走 K9o，下注得加到多大？',
      paragraphs:[
        '回頭把 K9o 發給大盲。面對 1.2bb 每次都跟，面對 2bb 仍有約 99% 跟注。真正讓 K9o 的決定翻過來的是 3.35bb。跟比蓋少約 0.028bb，於是大約 97% 棄牌。',
        '換成 K8o，就不用加到那麼大。面對 2bb，已經有六成多棄牌。再往另一個方向試 KTo，即使來到 3.35bb，還是跟了約 85%。',
        '如果你拿 77 想打掉兩張高牌，先問是哪兩張。第二張牌從 8 換成 9、再換成 T，要讓對手願意棄牌的尺寸就不一樣。這裡每個尺寸背後的下注範圍也跟著變，實戰遇到不同的人還要重新判斷。'
      ],
      chart:chart('同一位大盲，面對 BTN 三個尺寸的棄牌率',()=>['K9o','K8o'].flatMap(h=>[low,small,half].map((id,i)=>[
        h+' 對 '+[1.2,2,3.35][i],rate(id,'F',h)
      ])),'先看 K9o 在哪一格跳上去，再看 K8o。有一手在 2bb 就開始蓋了。','fold')
    },
    {
      title:'如果翻牌的 6 變成 7 呢？',
      paragraphs:[
        '翻牌換成 A♠️7🔷2☘️。方塊 7 在桌上，把手上的牌換成 7❤️7♠️。77 現在有暗三條。剛才 K9o 單中一張 K 或 9 就能反超的問題不見了。對手願意便宜看下一張，還可能讓你多收幾個大盲。',
        '把還能出現的 77 全部算進來，打 3.35bb 從約四成回到一成二。換誰剛好壓過桌面上的 7？88。拿這一手打到 3.35bb 還有 43.5%。',
        '下次翻到單 A 彩虹，先找比第二張公共牌大一點的口袋對。它怕哪些高張、有哪些更差的成手牌會跟、對手願意拿哪一級的 K high 繼續，三件事一起看，才知道放大尺寸能換到什麼。'
      ],
      chart:chart('只把翻牌換掉，77 和 88 下 3.35bb 的頻率',()=>['77','88'].flatMap(h=>[
        [h+' 在 A63',rate(btn,'R3.35',h)],[h+' 在 A72',rate(seven[1],'R3.35',h)]
      ]),'兩張翻牌都用相同的碼量、位置、開池價格和下注選項。','raise')
    }
  ],
  transfer:'在 A63 上拿 22，假如 K9o 遇到 3.35bb 會蓋，還缺什麼資訊才能決定打不打大？',
  resolution:'要看跟進來的 6 和 3 有多少。77 打掉 K9o 之後還能從這兩類手牌收錢，22 卻會把更多籌碼放進一個落後的底池。',
  rule:'先找希望打掉的牌，確認對方真的會在這個價格蓋。接著看留下的牌裡，還有誰願意拿更差的牌跟你。'
});
