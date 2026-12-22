import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {equity,ev,rows} from './bounty-figures.js';

const hj='p25-HJ',co='p25-CO',vsHJ='p25-BB-HJ',vsCO='p25-BB-CO';
const pushCO='k11587-CO',pushBTN='k11587-BTN';
const callCO='k11587-BB-CO-jam',callBTN='k11587-BB-BTN-jam';

function matchedPot(id){
  const n=nodes[id],other=nodes[n.parent];
  const size=Number(other.actions.find(a=>a.jam).code.slice(1));
  const pay=Math.min(size,n.depth)-1;
  return {pay,pot:n.pot+pay-Math.max(0,size-n.depth)};
}

export const bountyOpen=[
  {
    slug:'open',focus:'54s',tags:['非等碼','ChipEV','開池','HJ','CO','BB','54s','K4s','38bb','24bb'],
    title:'從 HJ 換到 CO，少過一家，54s 和 K4s 怎麼一起消失了？',
    aim:'固定八個座位的籌碼，拆開籌碼期望值、名次獎金和淘汰賞金下的開池選擇',
    nodeIds:[hj,co,'s17657-HJ','s17657-CO','i25a-HJ','i25a-CO',vsHJ,vsCO],
    bountyStudy:{id:hj,hand:'54s',metric:'raise'},
    intro:'千人賽剩 250 人，前面都蓋。你在 HJ，還有 38bb，左邊依序是 CO 24bb、BTN 32bb、小盲 36bb、大盲 34bb。你拿到 5☘️4☘️。換到下一個位子，你能少過一家，但籌碼也只剩 24bb。',
    question:'兩家都只開到 2bb，哪個位置比較容易把這兩張小牌放進範圍？',
    feedback:'這桌的 PKO 解留在 HJ 開，換到 CO 就放棄。先把兩張牌蓋住看整段牌，再回來找 54s。這樣才知道它跟著大部分的牌一起移動，還是同花連張有特別的待遇。',
    sections:[
      {
        title:'先把 38bb 和 24bb 放回原來的座位',
        paragraphs:[
          '完整八家從 UTG 到 BB 是 22、26、28、38、24、32、36、34bb。先只計算籌碼期望值，稱為 ChipEV。HJ 約有 29.2% 開到 2bb，CO 約 35.2%。少過一家，有更多牌想花 2bb 去搶桌上的 2.5bb。',
          '接著把千人一般賽剩 250 人的名次獎金加回來。用獨立籌碼模型（ICM）估每一家最後能分到多少獎金，HJ 的開池率只動了一點，CO 卻少了將近四個百分點。',
          '原因可以從輸掉一手的結果開始找。若 BB 跟你打光，HJ 輸了還剩 4bb，CO 輸了就出局。兩家面對的都是 34bb 的大盲，爭到名次獎金的機會卻會受不同程度的影響。'
        ],
        chart:chart('固定八家座位和碼量，HJ 和 CO 開到 2bb',
          ()=>[['ChipEV HJ',rate('s17657-HJ','R2')],['ChipEV CO',rate('s17657-CO','R2')],
            ['一般賽 HJ',rate('i25a-HJ','R2')],['一般賽 CO',rate('i25a-CO','R2')]],
          '加上名次獎金後，CO 的優勢剩下約 2.5 個百分點。接下來換成同一個賽程的 PKO。','raise')
      },
      {
        title:'把可以淘汰的人列出來，寬窄順序就反過來了',
        paragraphs:[
          '輪到 HJ，後面四家的籌碼都比自己少。假設其中一家跟你打光，對 CO 有機會拿到折合 3.674bb 的賞金，對另外三家則各有 6.123bb。要領哪一份，還得看最後是哪一家真的把籌碼放完。',
          '換到 CO，後面三家都比自己多。贏 BTN，對方還有 8bb。贏小盲，對方還有 12bb。贏大盲，對方也還有 10bb。能立即領賞金的對手從四個變成零，後面每一家卻都可以來拿你的。',
          '在 PKO，HJ 開到 35%，CO 縮到 28%。兩套獎金解都固定這桌八家的碼量和位置，場外籌碼分布仍有差異。可以確認寬窄順序翻轉，無法從這組對照精確拆出賞金單獨貢獻了幾個百分點。'
        ],
        chart:chart('同樣剩 250 人，一般賽換到 PKO 後開多少？',
          ()=>[['HJ 一般賽',rate('i25a-HJ','R2')],['HJ 賞金賽',rate(hj,'R2')],
            ['CO 一般賽',rate('i25a-CO','R2')],['CO 賞金賽',rate(co,'R2')]],
          '寬度增加主要發生在 HJ，這個位置多開約六個百分點。CO 反而再收掉約三個百分點。','raise')
      },
      {
        title:'同樣少掉四組，先抓哪一手比較要緊？',
        paragraphs:[
          '54s 和 K4s 各有四種花色。先看一般賽，兩個位置都蓋 54s，也都開 K4s。換到 PKO，HJ 把四組 54s 加進來，CO 幾乎把四組 K4s 全拿掉。兩手從 HJ 移到 CO 都消失，改變的位置其實剛好相反。',
          '再退回只算籌碼的版本。HJ 的 54s 原本約三成開，六成多直接放棄。加上名次獎金後全蓋，換成賞金賽才全開。若只從籌碼的版本跳到 PKO，會少看到中間一次收緊。',
          '再看一次，同一手開到 2bb 比蓋牌能多賺多少。CO 的 K4s 約虧 0.0014 個原解單位，54s 卻虧了約 0.027。要是習慣一到後位就把前面會開的牌照單全收，在這個例子裡，54s 更值得先修。'
        ],
        chart:chart('PKO，兩手牌開到 2bb 的 EV 減去蓋牌',
          ()=>['54s','K4s'].flatMap(h=>[['HJ '+h,gap(hj,h,'R2','F')],['CO '+h,gap(co,h,'R2','F')]]),
          'K4s 在 HJ 的收益高過 54s，換到 CO 也比較接近打平。只看兩手都從開變蓋，會低估這個差別。','raise',ev)
      },
      {
        title:'讓其他人都蓋，只留同一位大盲',
        paragraphs:[
          'BB 面對 2bb，平跟只需再補 1bb，翻牌底池是 5.5bb。對 HJ 跟完還有 32bb 有效籌碼，對 CO 只剩 22bb。後者有機會淘汰對手，走到全下需要放進去的錢也更少。',
          '看大盲的 77 和 88。對 HJ，兩手主要先跟，77 約八成七平跟，88 約六成三。換成 CO 開，兩手都幾乎全推，直接讓 CO 決定要不要拿整場比賽來接。',
          '即使 BB 沒推，對 HJ 再加的尺寸也是 8bb，對 CO 只要 7bb。這裡比較的是兩條真正在走的路，還不能據此說開池就有幾成機會直接收下盲注，前面的 BTN 和 SB 都可能先攔下來。'
        ],
        chart:chart('前面其餘人都蓋，大盲對兩家開池的回應',
          ()=>[['對 HJ 蓋',rate(vsHJ,'F')],['對 CO 蓋',rate(vsCO,'F')],
            ['對 HJ 平跟',rate(vsHJ,'C')],['對 CO 平跟',rate(vsCO,'C')]],
          'CO 的開池範圍雖然比較窄，大盲反而少蓋近十二個百分點。除了平跟增加，再加注和推也都變多了。',['fold','fold','call','call'])
      },
      {
        title:'單挑攤牌權益更高的地方，反而不開 54s',
        paragraphs:[
          '假設 BB 只跟。拿 5☘️4☘️，翻牌 6♠️3🔷K☘️，兩頭都能聽順子。換成 K♠️4♠️，這面已經中頂對，對上跟進來的 K7o 卻輸踢腳，遇到 K3o 更是輸兩對。',
          '把 BB 所有平跟的牌依組合數和頻率加權，移除自己擋住的兩張。54s 面對 BB 跟 CO 的那批牌，估計攤牌權益還比面對 BB 跟 HJ 的高一點。K4s 也一樣。',
          '這個算法假設兩家一路看到河牌。沒有算開池時能不能偷到盲注、遇到全下被迫蓋牌、翻後有人繼續下注，或最後能不能領賞金。CO 這兩手開得少，理由要回到大盲平跟前後的其他分支找。'
        ],
        chart:chart('只對大盲平跟的範圍，兩手牌的估計攤牌權益',
          ()=>['54s','K4s'].flatMap(h=>[['HJ '+h,equity(vsHJ,h,'C')],['CO '+h,equity(vsCO,h,'C')]]),
          '用大盲平跟後的權益排序，兩手都會選到 CO。完整開池 EV 卻把兩手留在 HJ，足以看出單看這條路會漏掉多少。')
      }
    ],
    transfer:'把 54s 每張都往上加一級，CO 什麼時候才開始願意開？',
    resolution:'65s 仍全蓋，76s 約開 13%，87s 四組都開。這個位置有能力玩的同花連張從中段開始。復盤時可以沿著這條對角線，找自己最常多開的是哪幾格。',
    rule:'先用籌碼和位置排一次開池寬度，再把兩邊能領的賞金分開。若從蓋住身後所有人換成被身後每家蓋住，要重新查邊界手牌。'
  },

  {
    slug:'effective',focus:'K8o',tags:['非等碼','有效碼量','CO','BTN','BB','15bb','20bb','K8o','接全下','ChipEV'],
    title:'CO 推 20bb、BTN 推 15bb，大盲拿 K8o 付的錢其實一樣',
    aim:'扣回無人能跟的籌碼，在相同底池賠率下比較兩家的全下範圍',
    nodeIds:[callCO,callBTN,pushCO,pushBTN,'s17636-CO','s17636-BTN','t10275-CO','t10275-BTN',
      't10275-BB-CO-jam','t10275-BB-BTN-jam','k11587-BB-BTN','k11587-BTN-BB3-jam'],
    focusByNode:{'k11587-BTN-BB3-jam':'22'},
    bountyStudy:{id:callBTN,hand:'K8o',metric:'call'},
    intro:'回到還有 750 人的千人 PKO。你在 BB，15bb，拿 K♠️8🔷。前面一路棄到 CO，他有 40bb，推到 20bb，BTN 和 SB 都蓋。另一次 CO 也蓋了，換有 20bb 的 BTN 推到 15bb，小盲蓋。這兩次你都得押上全部籌碼。',
    question:'為什麼第一手寫著 20bb，第二手只有 15bb？',
    feedback:'CO 推的時候，還有 BTN 20bb、SB 10bb、BB 15bb 可以跟。為了讓最深的 BTN 打光，需要推到 20bb。換 BTN 先推，後面最深的就是 15bb 的你。兩次都是有效全下，剩下的人已經沒辦法再加。',
    sections:[
      {
        title:'先站到兩個推牌的人那一邊',
        paragraphs:[
          '前面都蓋到 CO，後面三家都能給他賞金。若最深的 BTN 跟到底，CO 輸了還有 20bb。BTN 第一個進池時只要過兩家，對大盲輸了卻只剩 5bb。兩家都能淘汰身後所有人，真正冒的風險不一樣。',
          '先看同桌的 ChipEV，CO 約有 10.5% 推到底，BTN 約 24.7%。換成一般錦標賽剩 750 人，分別約 7.9% 和 23.7%。到 PKO，兩家都多推，但 BTN 的幅度大得多。',
          '要跟這次全下，先問他拿哪些手牌採用這個尺寸。CO 有超過四成的牌進池，只有一成六直接推。BTN 有五成六進池，光直接推就超過五成。兩家留下來開到 2bb 的牌，可能比直接推的還強。'
        ],
        chart:chart('同樣剩 750 人，兩個位置拿到任意兩張牌就推的比例',
          ()=>[['一般賽 CO',rate('t10275-CO','R20')],['PKO CO',rate(pushCO,'R20')],
            ['一般賽 BTN',rate('t10275-BTN','R15')],['PKO BTN',rate(pushBTN,'R15')]],
          'PKO 的 CO 約每六手推一次，BTN 約每兩手推一次。這是同桌碼量的兩組對照，也包含了別桌籌碼和雙方策略的差異。','jam')
      },
      {
        title:'無人跟得上的 5bb 要先退掉',
        paragraphs:[
          'CO 推到 20bb 時，大盲看到桌上有 22.5bb。若你跟，只能跟到 15bb。BTN 和 SB 都已經蓋了，CO 單獨多放的 5bb 要退回。你再付 14bb，最後能分的底池是 22.5 − 5 ＋ 14，也就是 31.5bb。',
          '換成 BTN 推 15bb，現在桌上 17.5bb。大盲補同一筆 14bb，仍是 31.5bb。兩次只算籌碼，打平都要 14 ÷ 31.5，約 44.4%。',
          '如果把 CO 多推出去的 5bb 也算進去，會誤以為只要 38.4% 就能跟。更容易漏掉的是，你贏了 CO 還有 25bb，贏了 BTN 對方還有 5bb。你這邊兩次都拿不到賞金。'
        ],
        chart:chart('大盲最後行動，兩次的補注和最終底池',
          ()=>[['對 CO 補',matchedPot(callCO).pay],['對 BTN 補',matchedPot(callBTN).pay],
            ['對 CO 底池',matchedPot(callCO).pot],['對 BTN 底池',matchedPot(callBTN).pot]],
          '兩個底池都由雙方各 15bb、小盲 0.5bb 和全桌前注 1bb 組成。這個單挑情境不會形成邊池。',['call','call',null,null],'bb')
      },
      {
        title:'拿不到賞金，K8o 還能多接哪一家？',
        paragraphs:[
          'CO 推的範圍有很多 A。A9o 和 ATo 十二組都推，KJo 接近八成，KQo 約一半。你拿 K8o，碰到那些更大的 K，即使翻到一張 K 也常常落後。對手的 K5o 則連開池都沒有。',
          'BTN 那邊仍有壓住你的 KJo 和 KQo，不過 K5o 也全推。手上一張 K 擋掉其中三組，還有三張 K 各能配三張不同花的 5，留下九組被你壓住的 K5o。翻牌 K❤️7♠️2☘️，兩人都是頂對，這時候踢腳就值錢了。',
          '把範圍拉回全部牌，BB 在 PKO 對兩家都比一般賽多接。這個位置一次賞金都領不到，能改變決定的還包括對方為了爭你頭上的賞金，願意推進來的牌。',
          '例如 BB 的 K8o 在一般賽遇到 BTN 推就放棄。換成 PKO，BTN 雖然把原本不推的 TT、JJ 和大部分 QQ 也推進來，原先沒有的 K5o、Q9o、76s 卻也幾乎全推。只比較最強的那幾格，很容易把方向看反。'
        ],
        chart:chart('其他人都蓋，15bb 的大盲接多少？',
          ()=>[['一般賽對 CO',rate('t10275-BB-CO-jam','C')],['PKO 對 CO',rate(callCO,'C')],
            ['一般賽對 BTN',rate('t10275-BB-BTN-jam','C')],['PKO 對 BTN',rate(callBTN,'C')]],
          '大盲對 BTN 約接三分之一，對 CO 則約四分之一。K8o 就落在兩批牌之間。','call')
      },
      {
        title:'同樣有一張 8，把 K 換成同花的 9',
        paragraphs:[
          'CO 和 BTN 都有完整的 169 種起手牌頻率。先扣掉自己手上的 K 和 8，再按各手牌推的比例加權。只估兩家攤牌，K8o 對 CO 約有 41.9% 權益，換成 BTN 多了快七個百分點。',
          '找三手 CO 都沒推、BTN 卻每次都推的牌。Q8o、J8o、T8o 各有十二組。你拿 K♠️8🔷 或 9♠️8♠️ 都各擋掉三組，兩種情況都剩二十七組。',
          '翻牌 8❤️6🔷2☘️，兩家都中頂對。你拿 K8o，三種踢腳全贏。換成 98s，三種全輸。回到翻前，只對這二十七組模擬發完五張公牌，K8o 估計有 72% 權益，98s 卻只有 33%。',
          '把賞金和出局風險也算進來，再看 PKO 解，K8o 對 CO 跟比蓋差約 0.55，對 BTN 則多約 0.34 個原解單位。98s 兩邊都虧超過 0.5。對手全下的範圍寬到約三倍，98s 的整體攤牌權益卻幾乎沒變。'
        ],
        chart:chart('面對兩種有效全下，BB 的估計攤牌權益',
          ()=>['K8o','98s'].flatMap(h=>[[h+' 對 CO',equity(pushCO,h,'R20')],[h+' 對 BTN',equity(pushBTN,h,'R15')]]),
          '98s 在兩邊都約 43%，換對手幾乎沒有變化。要多接哪一手，先找對手新增的牌跟你共用哪一張。',null,'%',2)
      },
      {
        title:'BTN 只開到 2bb，還有什麼牌留下來？',
        paragraphs:[
          'PKO 的 BTN 把 KK 和 AA 全部放到小開。你可能以為這時候 BB 拿 K8o 一定想平跟，但 BB 幾乎每次都直接推 15bb，把決定交還給 BTN。現在 BB 也能靠對方棄牌贏下底池。',
          'BB 一推，BTN 要再補 13bb。即使最後能接 15bb 的有四成多，分母也只是原先小開的那一段。拿 22 當例子，約 83% 早就推完了，剩下的小開部分面對大盲全推才會全接。'
        ],
        chart:chart('BTN 開 2bb 後遇到 BB 推，有幾組走到跟注？',
          ()=>rows(['22','JTs','KQs','KK','AA'],h=>handCombos('k11587-BTN-BB3-jam',h,'C')),
          '22 和 AA 這裡都寫全接。22 實際只有約一組，AA 六組都在，光看最後的百分比會低估這段範圍裡的大對子。','call',' 組')
      }
    ],
    transfer:'若 BTN 也跟了 CO 的 20bb，大盲還能用 31.5bb 當最終底池嗎？',
    resolution:'不能。大盲再跟到 15bb，三家各出 15bb，加上棄牌小盲與前注，主池是 46.5bb。另外兩家各多出 5bb，形成 10bb 邊池。大盲只能爭主池。若大盲贏主池，BTN 贏邊池，三個人都還有籌碼，這手也就沒有任何賞金入袋。',
    rule:'看到比自己深的人推，先扣掉沒人能跟的部分，再確認誰還能拿賞金。價格相同時，差別就往兩家各自推進來的牌找。'
  }
];
