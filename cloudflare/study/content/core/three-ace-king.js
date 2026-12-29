import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {caller,sample} from '../flop/short-report-study.js';
import {count,showdown} from '../flop/deep-family.js';
import {percent,rate,scene} from './board-measures.js';

const kings=(depth,board='AhKhKd')=>'three'+depth+'-hj-btn-'+board;
const matchup={depth:40,pot:'3bet',opener:'HJ',defender:'BTN',role:'oop',family:'pairHigh',spread:'matched'};
const ace=kings(40),nine=kings(40,'KhKd9h');
const half=ace+'-vs-R8p05';
const pre=[30,35,40,50,60];

export const threeAceKing=[
  scene('three_oop','ace-king',ace,'KsQc',[nine,ace+'-X',nine+'-X',kings(30),kings(50),kings(60),half],{
    replyStudy:{id:half,combo:'KsQc'},
    focusByNode:{[ace+'-X']:'QQ',[nine+'-X']:'QQ',[half]:'QQ',[kings(30)]:'AA'},
    title:'翻前跟了 3bet，AKK 上什麼牌想自己先打？',
    aim:'從兩家留下的葫蘆、三條和兩對，判斷什麼時候值得領打',
    tags:['3bet','HJ','BTN','高疊牌面','領打',...pre.map(d=>d+'bb')],
    matchup,
    holding:'KsQc',
    intro:'40bb，HJ 拿 K♠️Q☘️ 開到 2.3bb，BTN 再加到 6.8bb。兩盲棄牌，HJ 跟注。翻牌 A❤️K❤️K🔷，底池 16.1bb，後手 33.2bb。拿到三條，又沒位置，要不要過牌讓翻前加注的人先打？',
    question:'如果把 A❤️ 換成 9❤️，對面少了 AA 和 AK 兩種葫蘆。是不是這時候更適合自己下注？',
    feedback:'先看自己過牌以後，BTN 有多少牌願意打。三條雖然領先對手大部分的牌，如果過牌能讓他主動下注，就未必需要自己先打。',
    sections:[
      {title:'都是一對 K，怎麼只有一張翻牌會主動打？',paragraphs:[
        '翻前跟注的人在翻牌搶先下注，這裡稱作領打。40bb 這個 3bet 底池，HJ 在高張配對的翻牌平均領打不到 1%。只看這個比例，拿到任何牌都先過，看起來是很合理的簡化。',
        '但把 A❤️K❤️K🔷 單獨拿出來，HJ 有近三成先打。把 A❤️ 換成 9❤️ 變成 K❤️K🔷9❤️，卻幾乎都過牌。兩次都是兩張 K，兩張紅心，其他條件也都一樣。'
      ],chart:chart('40bb，輪到 HJ 時，整個範圍有多少先下注',()=>{
        const {peer,item}=sample(matchup);
        return [['AKK',peer.bet],['KK9',item.bet]];
      },'不到 1% 是同一類翻牌按組合數加權的平均。要了解 AKK 為什麼這麼特別，先看兩家各自能拿到哪些葫蘆。','raise')},
      {title:'拿 AA 的時候，翻前怎麼會想跟？',paragraphs:[
        '30bb，HJ 開到 2.1bb，BTN 加到 6.3bb。HJ 拿 AA 雖然可以直接推，卻有將近 86% 跟。翻牌底池 15.1bb，後手 23.7bb，先跟，翻後也有機會和對手打光。現在推，BTN 有些弱牌可以直接棄牌。',
        '40bb 多了一個選擇。HJ 可以再加到 14bb，AA 有六成多走這個尺寸，剩下才跟。到了 50 和 60bb，AA 都拿去再加注了。再看 KK 和 AK，這五桌 HJ 都沒拿來跟。對 HJ 來說，一旦 AA 不跟，AKK 上連一組葫蘆都沒有。'
      ],chart:chart('HJ 把多少組 AA 留在 3bet 跟注範圍',()=>pre.map(depth=>
        [depth+'bb',count(caller({...matchup,depth}),'C','AA')]),
        '這裡從六組開始，不用先扣公共牌。40bb 的 2.25 組，等到桌上出現 A❤️，只剩原本一半，約 1.13 組。',null,' 組')},
      {title:'先把 BTN 的 AK 和 AA 各翻開一次',paragraphs:[
        '回到 40bb，手上是 K♠️Q☘️。BTN 拿 A☘️K☘️，四張 K 全部出來了。在 AKK 上，就算轉牌來 Q，自己拿到 K 帶 Q 的葫蘆，還是輸給對手 K 帶 A。換到 KK9，一張 Q 就能讓自己從落後變成領先。',
        '如果 BTN 拿的是 A♠️A🔷 呢？AKK 上，自己還有最後一張 K☘️ 可以做四條。只是連來 K☘️ 和 A☘️ 也不行，對手會有更大的四條。到了 KK9，自己在翻牌就已經領先這手超對。'
      ],chart:chart('K♠️Q☘️ 各對上同一組 AK 和 AA，發完轉河的權益',()=>[
        ['AKK 對 AK',showdown('AhKhKd','KsQc','AcKc')],['KK9 對 AK',showdown('KhKd9h','KsQc','AcKc')],
        ['AKK 對 AA',showdown('AhKhKd','KsQc','AsAd')],['KK9 對 AA',showdown('KhKd9h','KsQc','AsAd')]],
        '兩手強牌在 KK9 上都比較好對付，HJ 領打卻消失了。要找原因，接下來要換一個比較的對象。')},
      {title:'過牌以後，對手會拿哪些牌下注？',paragraphs:[
        '換成 BTN 的角度。KK9 上，HJ 過牌後，BTN 幾乎每次都下注。大約四成打 1.6bb，剩下打 4bb。HJ 拿 KQ 可以先讓對方整段下注，接著還能決定跟或加注。現在自己先打，那些原本會拿來下注的空氣，反而有機會直接走掉。',
        'AKK 上，BTN 看到過牌，卻有四成多也會過牌。拿 QQ 只打約 24%，JJ 也只打約 45%。HJ 想讓這些口袋對主動下注，現在可能等不到第一注了。'
      ],chart:chart('40bb，HJ 過牌後 BTN 會多常下注',()=>[
        ['AKK',rate(ace+'-X','bet')],['KK9',rate(nine+'-X','bet')]],
        '拿強牌想等對手先打，就要看哪些牌會自動送一注。這兩個頻率是 HJ 照原本的策略過牌以後算的。如果 HJ 改成全部過，BTN 也可能跟著調整。','raise')},
      {title:'拿 K8 和 KQ，哪一手更想主動打半池？',paragraphs:[
        '回到 AKK。HJ 有約 27% 直接打 8.05bb，剛好半池。先看 AA，幾乎全部過牌。拿到 A 帶 K 的葫蘆，只有四條領先，又擋掉對手兩張較弱、可能跟注的 A，等對方先出手的代價很低。',
        '換成 KQo，不到一半打半池。K8s 卻有將近八成。還有 AJo，甚至 66，都有約三分之一用同一個尺寸。坐在 BTN 拿 QQ 遇到半池，先分出自己還能贏的那一段，才有辦法估要不要跟。',
        '不過 K8s 打半池跟過牌的 EV 幾乎一樣，KQo 也只差不到 0.01bb。小差距可能來自收斂誤差，不需要為了一次到底要選哪一個動作糾結。'
      ],chart:chart('40bb，HJ 各手牌打 8.05bb 的頻率',()=>['AA','KQo','K8s','AJo','66'].map(hand=>
        [hand,rate(ace,'R8.05',hand)]),
        '先找出較弱的 Kx 願意跟注的情況，再問 AJo 和 66 下注希望哪些牌留下、哪些牌棄牌。這兩手的理由不一定相同。','raise')},
      {title:'同一手 AJo，哪一個花色比較不急？',paragraphs:[
        '固定 A☘️，只換第二張。拿 J🔷，BTN 還有 J❤️8❤️、J❤️9❤️ 可以聽同花。HJ 過牌後，BTN 拿 J❤️8❤️ 有約 45% 也會過牌，免費看一張轉牌。換成 J❤️，這兩手一起不見。',
        '拿 K♠️Q☘️ 換成 K♠️Q❤️ 也一樣，BTN 的 Q❤️8❤️、Q❤️9❤️ 都拿掉了。自己只有一張 Q❤️，得轉河連來兩張紅心才能成花。只知道自己的牌和翻牌，機率是 10/47 × 9/46，約 4.2%。這張 Q❤️ 現在就能擋掉對手的聽牌，自己卻很少真的做成同花。'
      ],chart:chart('HJ 打半池，分開看踢腳有沒有紅心',()=>['KsQc','KsQh','AcJd','AcJh']
        .map(h=>[boardText(h),rate(ace,'R8.05',h)]),
        '這個方向不能推到全部牌。拿 6♠️6❤️ 有約 35% 打半池，換成 6♠️6☘️ 卻只剩 23%。它更在乎能不能打掉原本領先自己的牌。','raise')},
      {title:'半池打出去，BTN 到底會不會拿 QQ 跟？',paragraphs:[
        'BTN 拿 Q♠️Q❤️ 從不棄牌，拿 Q♠️Q🔷 卻有 58% 會棄牌。把每一組 QQ 翻前加注、翻牌跟注的頻率乘起來，算算 HJ 手上的牌又擋掉幾組。',
        '拿 K♠️Q☘️，BTN 跟注的 QQ 剩約 1.97 組。拿 K♠️8♠️，還有 3.52 組。踢腳比較差，卻能讓更多自己領先的牌跟注。',
        '再回到 BTN 的 Q♠️Q🔷。跟 8.05bb 可以爭 32.2bb，如果能直接攤牌只需要 25%。對上領打的範圍明明有 41% 權益，怎麼還這麼常棄牌？因為跟完兩家還有 25.15bb，轉牌可能再面對一次全下。這 8.05bb 只保證看到轉牌。'
      ],chart:chart('HJ 打 8.05bb，對上 BTN 跟注的範圍還有多少權益',()=>['KsQc','Ks8s','AcJd','6s6h']
        .map(h=>[boardText(h),percent(replyEquity(half,h).call.equity)]),
        '把轉河發完，A☘️J🔷 被跟還能分到一半多。6♠️6❤️ 只剩約 16%，但能打掉一半左右的 JJ 和三分之二的 TT。同樣打半池，這手更需要對面蓋牌。')},
      {title:'換桌以前，再看一次深度',paragraphs:[
        '30bb 的 AKK，HJ 打 3.8bb 跟 7.55bb 兩個尺寸都常見，合起來超過四成。35bb 還會多打一點。40bb 開始以半池為主，到 50bb 就連這個尺寸也只剩 2% 多。60bb 幾乎都過牌。',
        '跟剛才的 AA 放在一起，有兩件事要分開。30bb 的 AA 有將近 98% 會過牌，40bb 過得更多。這些葫蘆主要留在過牌裡，讓 BTN 沒辦法一看到過牌就認定對面沒有強牌。真正主動打半池的，得往三條、兩對和更下面找。'
      ],chart:chart('發出同一張 AKK，HJ 有多常領打',()=>pre.map(d=>[d+'bb',d===35?
        sample({...matchup,depth:d}).peer.bet:rate(kings(d),'bet')]),
        '35bb 的數字來自這張翻牌的報表，其餘四桌可以往下看逐手策略。各桌翻前價格和兩邊跟進來的牌也在變，不能把全部差異都歸給 AA。','raise')}
    ],
    transfer:'40bb，BTN 如果習慣過到他就打一個小注，拿 KQ 的計畫要怎麼改？',
    resolution:'如果 BTN 連原本會過的弱牌也下注，HJ 拿 KQ 過牌就更容易誘他下注。你可以保留一些強牌過牌加注，再看 BTN 願意拿哪些牌跟。這是依對手習慣做的調整，沒有重新求解。',
    rule:'領打前，先找出哪些較弱的牌會在你過牌後 check back。換你先下注，這些牌願意跟嗎？'
  })
];
