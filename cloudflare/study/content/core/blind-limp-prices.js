import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from './defence-ranges.js';
import {byHand,callEV} from './rfi-evidence.js';

const twentyFive=['bc25-C-R3','bc25-C-R5','bc25-C-R7'];
const [three,,seven]=twentyFive;
const eight='bc25-R3-R8';
const afterJam=id=>(twentyFive.includes(id)?'br-':'')+id+'-RAI';
const byStack=(ids,read)=>ids.map(id=>[nodes[id].depth+'bb',read(id)]);
// Limped pots here contain the SB's 1bb, BB's total and the table's 1bb ante.
const byPrice=read=>twentyFive.map(id=>[(nodes[id].pot-2)+'bb',read(id)]);
const overCall=(id,hand)=>gap(id,hand,'RAI','C');
const aces=['AJo','AQo','AKo','AKs'];

const kingQueen={
  slug:'limp-kq',focus:'A2o',tags:['25bb','A2o','KQo','KJo','A2s','limp jam'],
  title:'25bb，大盲加得越大，A2o 從全部直接推變全部棄牌，KQo 呢？',
  aim:'把全下範圍拆開，找出哪些牌靠棄牌率獲利，哪些牌被跟注還有兩張活牌',
  nodeIds:[...twentyFive,'c25-SB','c25-BB-limp',afterJam(three),afterJam(seven),eight],
  focusByNode:{'c25-BB-limp':'ATo',[afterJam(three)]:'ATo',[afterJam(seven)]:'ATo'},
  holding:'As2d',
  intro:'8 人桌，每人 25bb。前面六家都棄牌，小盲補到 1bb，大盲加到 3bb。小盲拿 A♠️2🔷 會全部推回去。如果大盲改加到 7bb，底池裡多了 4bb，這手牌還推嗎？',
  question:'如果小盲兩邊都推大約一成，能沿用同一組牌嗎？',
  feedback:'先看這一成是怎麼湊出來的。把 A2o 拉出來，再把 KQo 放在旁邊，會看到兩條方向相反的線。',
  sections:[
    {
      title:'先分清楚，這一成是誰的範圍？',
      paragraphs:[
        '小盲第一次行動，A2o 有約四分之三會 limp，KQo 只有四成多。選擇直接開池的部分，到這裡已經分開了。',
        '現在只看 limp 這條線。大盲分別加到 3、5、7bb，各自算一次小盲收到加注後，有多少比例會全下。',
        '從 3bb 到 7bb，推的比例只少了 0.33%。但大盲用這三個尺寸的頻率分別是 34.87%、0.61%、1.39%。實戰最常碰到的是第一個，後兩個適合拿來看哪類手牌開始撐不住。'
      ],
      chart:chart('大盲加到多少，小盲整個範圍直接推多少',()=>byPrice(id=>rate(id,'RAI')),
        '每一列的分母都是小盲已經 limp，現在面對這個尺寸的範圍。','jam')
    },
    {
      title:'兩張牌一換，方向完全相反',
      paragraphs:[
        '從 A2o 開始。碰到 3bb，推比跟多賺 0.033bb。大盲改加到 7bb，全下的 EV 掉到 −0.558bb，平跟也有 −0.493bb，跟注和再加注都不如棄牌。',
        'KQo 剛好相反。碰到 3bb 多數平跟，跟和推只差 0.001bb。碰到 7bb，推比跟多賺 0.244bb。',
        '再補上中間的 5bb。KQo 有約 64% 會推，A2o 則連棄牌都出現了。A2o 棄牌、跟注和全下三個選項的 EV 都落在 0 到 0.005bb 之間。這裡的混合比例容易受求解收斂影響，值得記的是它已經靠近棄牌邊界。'
      ],
      chart:chart('只看這一手，小盲有多少會推',()=>['A2o','KQo'].flatMap(h=>[
        [h+' 遇 3bb',rate(three,'RAI',h)],[h+' 遇 7bb',rate(seven,'RAI',h)]
      ]),'全下總量接近，裡面的弱 A 和兩張大牌卻在換位。','jam')
    },
    {
      title:'大盲已經放了 7bb，還要補多少？',
      paragraphs:[
        '把位置換到大盲。兩家都放滿 25bb，加上整桌前注 1bb，最後會有 51bb。前面只放了 3bb，要再跟 22bb，得有 43.14% 的攤牌權益才夠。已經放了 7bb，只要再跟 18bb，門檻降到 35.29%。',
        '把這兩條線走到底，大盲面對全下的棄牌率從接近七成降到不到四成。兩個加注範圍本身也不同。拿 A2o 會擋掉一些可能跟注的 A，這能補回多少？',
        '最後兩列依大盲各牌型的權重，扣掉小盲已拿走的兩張牌再估算，不含前面六家棄牌資訊。A2o 確實比 KQo 多拿到一些棄牌率。差距只有約 2.4%，要分出高下，得接著看被跟注的那幾次。'
      ],
      chart:chart('小盲全下後，大盲會棄牌多少',()=>[
        ['原加到 3bb',rate(afterJam(three),'F')],['原加到 7bb',rate(afterJam(seven),'F')],
        ...['A2o','KQo'].map(h=>['7bb 對 '+h+' 估',percent(versus(afterJam(seven),h,'F').share)])
      ],'前兩列看全範圍，後兩列固定 7bb，再指定小盲的手牌。','fold')
    },
    {
      title:'大盲跟進來的 A，打誰比較舒服？',
      paragraphs:[
        '大盲拿 ATo 或 AJo 都有機會先加到 7bb。走到這裡，面對小盲全下，這兩手都會跟。',
        '先只讓這兩手當對手，從翻前一路發到河牌，平分底池各算一半。小盲拿 A2o 或 KQo 的攤牌權益差多少？',
        'A2o 的 A 看起來最大，碰到更好的 A，翻牌再來一張 A，兩邊一起中對，自己的踢腳還是輸。KQo 碰到這兩手，K 和 Q 各自有機會讓自己反超。',
        '如果改成讓 A2o 和 KQo 直接攤牌，反而是 A2o 有 57.72%。這就是為什麼排一張單挑牌力表，推不出剛才的全下範圍。要看的是大盲挑出來跟注全下的那些牌。'
      ],
      chart:chart('固定大盲一手跟注牌，小盲攤牌能分多少',()=>['ATo','AJo'].flatMap(v=>
        ['A2o','KQo'].map(h=>[h+' 對 '+v,percent(versus(afterJam(seven),h,'C').kept.find(row=>row.name===v).eq)])),
        '每列只算兩手牌的對戰，還沒把其他跟注牌加進來。')
    },
    {
      title:'Q 降成 J，兩張大牌還剩幾張能用？',
      paragraphs:[
        '維持大盲加到 7bb，把 KQo 換成 KJo。碰到 ATo 還有 40.13%，和 KQo 幾乎一樣。可是碰到 AJo，權益只剩 25.65%。',
        '拿走一張 J，有些 AJo 組合確實不見了。剩下的 AJo 一旦跟進來，翻牌發出 J，自己反而常會輸掉一個大底池。',
        '所以 KJo 全下仍有正 EV，卻比平跟少賺 0.272bb。只問推了會不會賺，會漏掉保留對手較弱加注牌、付 6bb 看翻牌這個更好的選項。'
      ],
      chart:chart('面對 7bb，跟注或推比棄牌多賺多少',()=>['KQo','KJo'].flatMap(h=>[
        [h+' 跟',callEV(seven,h)],[h+' 推',gap(seven,h,'RAI','F')]
      ]),'降一級踢腳，兩手都能繼續，爭取最高 EV 的方式換了。',['call','jam','call','jam'],'bb')
    },
    {
      title:'保留 A 和 2，換成同花呢？',
      paragraphs:[
        '把小盲換成 A♠️2♠️。碰到 7bb，平跟有 0.630bb，全下有 0.626bb。原本兩個都虧的選項，現在都能賺。',
        '同花多了成花和聽堅果花的機會，平跟後有更多牌面可以繼續。接著比較三個尺寸，看看這筆額外的價值在哪裡最值得保留。',
        '碰到 3bb，A2s 全部跟。碰到 5bb 有 92% 會推，到了 7bb 又只推 10%。後兩個尺寸看起來跳很大，實際上跟和推都差不到 0.01bb。比起猜大盲加得多大就要推，更穩定的判斷是同花讓這手牌保住了繼續玩的價值。'
      ],
      chart:chart('A2s 推的 EV 減去跟的 EV',()=>byPrice(id=>overCall(id,'A2s')),
        '正值偏向全下，負值偏向平跟。靠近零時先看兩個選項是否都值得玩。',null,'bb')
    },
    {
      title:'下一次看到 8bb，先回想前面怎麼打的',
      paragraphs:[
        '如果小盲自己先開到 3bb，大盲再加到 8bb，小盲只要補 5bb 就能打 17bb 的底池。剛才 limp 遇到 7bb，要補 6bb 才能打 15bb。',
        '前一種跟注便宜很多，但大盲是對著開池範圍再加注。連小盲自己能走到這裡的 A2o，也只剩最開始約 8.5% 的那一小部分。',
        'A2o 平跟的損失縮小，仍會棄牌。KQo 原本推多賺 0.244bb，換成開池後遇到 8bb，平跟和推的差只剩 0.003bb，這份解選擇平跟。看到大盲最後放了多少之前，先還原他在攻擊哪個範圍。'
      ],
      chart:chart('A2o 看跟注值，KQo 看多推一步值不值得',()=>[
        ['limp A2o 跟',callEV(seven,'A2o')],['開池 A2o 跟',callEV(eight,'A2o')],
        ['limp KQo 推−跟',overCall(seven,'KQo')],['開池 KQo 推−跟',overCall(eight,'KQo')]
      ],'前兩列以棄牌為基準，後兩列以平跟為基準。兩條線的價格與範圍一起變了。',null,'bb')
    }
  ],
  transfer:'下次小盲拿 KJo limp 碰到大加注，先想大盲會拿哪些更好的 J 跟注全下，再檢查平跟還能留下哪些比較差的牌。',
  resolution:'25bb limp 遇到 7bb，A2o 全部棄牌，KQo 全部直接推，KJo 全部跟注。三手牌的差別，從大盲願意跟注全下的那一段看得最清楚。',
  rule:'先找會跟注全下的牌，再看自己的兩張牌有幾張能反超，最後拿推的 EV 和平跟比。'
};

const small=['bc30-C-R3.5','br-c35-SB-C-R3.5','br-c40-SB-C-R3.5','bc50-C-R3.5'];
const large=['bc30-C-R6','br-c35-SB-C-R6','br-c40-SB-C-R6','bc50-C-R6'];
const facingJam=large.map(afterJam);
const isolation=['br-c35-SB-C','br-c40-SB-C'];
const overTen=['br-c40-SB-C-R3.5-R10-RAI','bc50-C-R3.5-R10-RAI'];

// With both blinds all in and 1bb in antes, call EV = equity × final pot − cost.
function callPrice(id,hand){
  const total=2*nodes[id].depth+1;
  const cost=total-nodes[id].pot;
  return percent((cost+(hand?callEV(id,hand):0))/total);
}

const aceNine={
  slug:'limp-nine',focus:'A9o',tags:['30bb','35bb','40bb','50bb','A9o','ATo','limp raise'],
  title:'35bb 加深到 40bb，A9o 在小盲少推，大盲也較少跟注全下。哪裡變了？',
  aim:'先固定隔離尺寸，再交換位置，分開看全下要冒的風險和跟注全下需要的權益',
  nodeIds:[small[1],small[0],...small.slice(2),...large,...facingJam,...isolation,...overTen],
  holding:'Ah9s',
  intro:'8 人桌，剩兩個盲位。小盲手上是 A❤️9♠️，補到 1bb，大盲加到 3.5bb。兩人各有 35bb，這裡跟、加到 10bb、直接推，三個選項都看得到。多給雙方 5bb，會先拿掉哪一個？',
  question:'如果大盲加到 6bb，或是換成大盲拿 A9o，也會在同一個深度改打法嗎？',
  feedback:'先固定手牌，從小盲的全下開始。看到大盲怎麼回應，再回來想小盲要換哪些牌推。',
  sections:[
    {
      title:'大盲加到 3.5bb，先少掉的是全下',
      paragraphs:[
        '小盲 limp 之後，大盲加到 3.5bb，加上整桌的 1bb 前注，現在底池有 5.5bb。每個深度，小盲都只要再跟 2.5bb 就能看翻牌。',
        '全下的風險卻不一樣。30bb 要再放 29bb，40bb 要再放 39bb。大盲一旦棄牌，直接拿到的還是原本那 5.5bb。',
        '35bb 的 A9o 約一半平跟，四成推，剩下加到 10bb。三個 EV 都在 1.50bb 左右。到 40bb，跟有 1.360bb，加到 10bb 有 1.359bb，全下只剩 1.198bb。原本會推的牌有一部分改加到 10bb，一樣有機會讓大盲直接棄牌。'
      ],
      chart:chart('小盲 A9o limp 遇到 3.5bb，直接推多少',()=>byStack(small,id=>rate(id,'RAI','A9o')),
        '30bb 雖然常推，推比跟也只多 0.003bb。到 40bb 才有明顯的 EV 差。','jam')
    },
    {
      title:'還是 35bb，大盲多放 2.5bb 呢？',
      paragraphs:[
        '大盲也可以加到 6bb。這是很少走到的分支，35bb 和 40bb 分別只占大盲面對 limp 的 0.49% 和 0.53%。它剛好讓我們看到，籌碼一樣深，價格換掉之後兩個選項怎麼靠近或拉開。',
        '底池變成 8bb，小盲全下要放的錢沒變，平跟的成本卻從 2.5bb 變成 5bb。固定深度，分別算推比跟多賺多少。',
        '35bb 遇到 6bb，A9o 近乎全部直接推，平跟會少賺 0.284bb。到 40bb，平跟和推又靠在一起。解裡還有約三成推，不能直接套用上一段碰到 3.5bb 就不推的結論。'
      ],
      chart:chart('大盲加到 6bb，小盲 A9o 全下減平跟',()=>byStack(large,id=>overCall(id,'A9o')),
        '正值表示推比較好。40bb 和 50bb 的差都小於 0.01bb，混合頻率可能受收斂影響。',null,'bb')
    },
    {
      title:'把 A9o 交給大盲，這次要跟注全下',
      paragraphs:[
        '先別看小盲的底牌。換成大盲拿 A9o，先對 limp 加到 6bb，小盲全下。大盲現在只能跟注全下或棄牌。',
        '同樣拿 A9o，剛才從小盲推，可以靠對方棄牌直接贏。現在跟下去一定看到河牌，大盲得靠自己能分回來的底池獲利。',
        '35bb 跟注比棄牌多賺 0.412bb。加深到 40bb，同一手跟注卻比棄牌少賺 1.816bb。兩邊的差距有 2.228bb，光是因為要多跟 5bb 嗎？'
      ],
      chart:chart('大盲先加到 6bb，A9o 跟注全下相對棄牌的 EV',()=>byStack(facingJam,id=>callEV(id,'A9o')),
        '已經加到 6bb 的部分留在底池，決定要不要跟注全下，只算現在要補的錢。','call','bb')
    },
    {
      title:'把跟注全下的門檻和實際權益分開算',
      paragraphs:[
        '35bb 還要跟 29bb，最後的底池是 71bb。29 除以 71，要有 40.85% 才能打平。40bb 則要跟 34bb 打 81bb，門檻提高到 41.98%。',
        '接下來反過來算。跟注的 EV 等於最後底池乘上權益，再扣掉現在要補的錢。所以把跟注 EV 加回成本，再除以最後底池，就能反推這手牌對上整個全下範圍的權益。',
        '如果 A9o 在 40bb 仍然能分到 41.43%，跟注約虧 0.44bb。實際卻虧了 1.816bb。差額告訴我們，連大盲跟下去遇到的牌也變了。',
        '回頭看小盲的全下。還沒扣掉大盲手牌時，KQo 的加權組數從 5.40 降到 2.14，A5s 從 3.98 降到 1.68，AKo 從 2.21 增到 4.15。大盲拿 A9o 樂見的對手少了，更好的 A 反而多了一批。這幾手能解釋變化的方向，完整差額還要算進其餘的牌。'
      ],
      chart:chart('大盲 A9o 跟注全下，門檻和反推權益',()=>facingJam.slice(1,3).flatMap(id=>[
        [nodes[id].depth+'bb 門檻',callPrice(id)],[nodes[id].depth+'bb 權益',callPrice(id,'A9o')]
      ]),'35bb 高過門檻約 0.58%，40bb 反而低了約 2.25%。')
    },
    {
      title:'再換回小盲，別把兩邊的 KQo 看成同一批',
      paragraphs:[
        '剛才看的是小盲用哪些牌推。現在反過來想，小盲拿 A9o 全下，想遇到大盲拿哪些牌跟？先看比 A 小的兩張大牌。',
        '35bb 大盲拿 KQo 遇到 limp，有 4% 加到 6bb。走到這裡被小盲推回來，會全部跟。A9o 跟 KQo 單獨攤牌有 58.06%，這種跟注小盲很歡迎。',
        '40bb 大盲拿 KQo 已經不會加到 6bb。這時在跟注範圍找不到 KQo，原因得回到上一步找。反而是 KQs 開始用這個尺寸，碰到全下也會跟注。只換一個花色條件，大盲願意放進這條線的牌就能換一輪。'
      ],
      chart:chart('大盲拿到這手牌，遇到 limp 加到 6bb 的比例',()=>['KQo','KQs'].flatMap(h=>
        isolation.map(id=>[nodes[id].depth+'bb '+h,rate(id,'R6',h)])),
        '每列從大盲拿到該手牌開始算。40bb 的 KQo 在加注這一步就離開了。','raise')
    },
    {
      title:'小盲把 9 換成 T，全下又回來了',
      paragraphs:[
        '40bb 大盲用 6bb 加注再碰到全下，A9o 會棄牌，ATo 卻會跟注全下，跟注比棄牌多 1.074bb。小盲如果拿 A9o 推，被 ATo 跟注全下，單挑只剩 27.83%。',
        '把小盲也升到 ATo。原本碰到 ATo 會被壓制的部分，現在平均可以分到一半。把大盲所有回應都算進去，這多一級的踢腳讓推與跟的差拉開了。',
        '再加深到 50bb，大盲連 ATo 跟注全下都略虧 0.025bb。小盲的 ATo 也改成大多數跟 6bb，剩下小幅再加注。用一張 T 就能推的判斷，到了這裡要再檢查一次。'
      ],
      chart:chart('小盲遇到 6bb，推比跟多賺多少',()=>large.slice(2).flatMap(id=>
        ['A9o','ATo'].map(h=>[nodes[id].depth+'bb '+h,overCall(id,h)])),
        '40bb 的 ATo 推有明顯優勢，50bb 的 ATo 換成保留平跟較有利。',null,'bb')
    },
    {
      title:'小盲如果先加到 10bb，要不要跟注全下？',
      paragraphs:[
        '回到最常見的 3.5bb。小盲 limp 再加到 10bb，大盲直接推。40bb 要跟 30bb 打 81bb，門檻 37.04%。50bb 要跟 40bb 打 101bb，門檻 39.60%。',
        '剛才 40bb 的 A9o 有三成會加到 10bb。走到這裡，這批 A9o 全部可以放掉。ATo 多一級踢腳，還能跟注全下。',
        '到了 50bb，ATo 仍會用 10bb 再加注，但遇到全下就得棄牌。翻前加注可以直接獲利，也可以讓較弱的牌跟進來。先分清楚自己希望對方怎麼回，再決定遇到全下時要留下哪些牌。'
      ],
      chart:chart('小盲已加到 10bb，再跟注全下相對於棄牌',()=>overTen.flatMap(id=>
        ['A9o','ATo'].map(h=>[nodes[id].depth+'bb '+h,callEV(id,h)])),
        '兩手都能先加到 10bb，只有 40bb 的 ATo 跟注全下仍有正 EV。','call','bb')
    }
  ],
  transfer:'當你 limp-raise，想一下同樣這手牌面對全下得補多少。把打算加注後棄牌的牌先找出來，才知道自己的再加注範圍能扛到哪裡。',
  resolution:'35bb 到 40bb，大盲 A9o 跟注全下的門檻提高，對到的權益還下降。回到小盲，碰到 3.5bb 可以跟或再加到 10bb，碰到 6bb 則還能混一些全下。',
  rule:'先分清楚是你推還是你跟注全下。推要比較平跟的價值，跟注全下要把所需權益和對手真正推進來的範圍放在一起看。'
};

const fifty=large[3];
const fourteen=fifty+'-R14';
const sixty='br-c60-SB-C-R6';
const fifteen=sixty+'-R15';

const aceKing={
  slug:'limp-ace-king',focus:'AKo',tags:['50bb','60bb','AKo','AKs','AQo','AJo','limp raise'],
  title:'50bb，小盲 limp 遇到 6bb，為什麼 AKo 推，AKs 只加到 14bb？',
  aim:'沿著大盲的跟注和再全下兩條路，找小盲留後手的價值',
  nodeIds:[fifty,small[3],'c50-SB','c50-BB-limp',fourteen,afterJam(fifty),afterJam(fourteen),
    sixty,fifteen,afterJam(fifteen)],
  focusByNode:{'c50-BB-limp':'ATo',[fourteen]:'ATo',[afterJam(fifty)]:'ATo',
    [fifteen]:'AJo',[afterJam(fifteen)]:'AJo'},
  holding:'AsKd',
  intro:'兩個盲位各有 50bb。小盲 A♠️K🔷 補到 1bb，大盲加到 6bb，這手牌幾乎全部推。把 K 換成 K♠️，兩張同花，小盲卻全部只加到 14bb。小盲拿 AKs 只加到 14bb，希望大盲用哪些牌繼續？',
  question:'大盲有沒有哪幾手牌，遇到全下直接棄牌，遇到 14bb 卻願意跟注？',
  feedback:'把大盲手上的 ATo 先留著。等一下分別讓小盲加到 14bb 和全下，看看這手牌的決定差多少。',
  sections:[
    {
      title:'同樣拿 AK，先看大盲加到多少',
      paragraphs:[
        '50bb 小盲第一次行動，AKo 有 63.5% limp，AKs 有 56%。兩手都有一大部分能走到這裡。接下來大盲最常用的加注尺寸是 3.5bb，只有約 1% 的範圍加到 6bb。',
        '分開這兩個尺寸，先看小盲有多少 AK 立刻推到底。',
        '碰到 3.5bb，兩手都不推，AKo 全部加到 15bb，AKs 全部加到 10bb。一開始看到的差異其實已經出現了。大盲先多放一些錢，才把 AKo 的加注一路拉到全下。'
      ],
      chart:chart('小盲 limp 後，這手牌直接推 50bb 的比例',()=>['AKo','AKs'].flatMap(h=>[
        [h+' 遇 3.5bb',rate(small[3],'RAI',h)],[h+' 遇 6bb',rate(fifty,'RAI',h)]
      ]),'碰到 6bb，AKo 和 AKs 的全下頻率差了約 95%。','jam')
    },
    {
      title:'留 36bb 在手上，大盲多了哪條路？',
      paragraphs:[
        '固定大盲加到 6bb。小盲直接推，大盲只能棄牌或跟注全下。小盲改加到 14bb，大盲可以再跟 8bb 看翻牌，也可以自己推。',
        '先看大盲加到 6bb 的整個範圍，暫時不扣掉小盲手裡的 AK。小盲加到 14bb，大盲約有一半的牌會繼續打。小盲直接推到 50bb，大盲只跟三成。',
        '再把面對 14bb 會繼續的牌分成兩類。哪些牌願意再跟 8bb 看翻牌？哪些牌會直接推回來？'
      ],
      chart:chart('大盲已放 6bb，面對小盲再加注的回應',()=>[
        ['遇 14bb 棄牌',rate(fourteen,'F')],['遇 14bb 跟注',rate(fourteen,'C')],
        ['遇 14bb 全下',rate(fourteen,'RAI')],['遇 50bb 棄牌',rate(afterJam(fifty),'F')]
      ],'前三列合計 100%。最後一列改看直接推時，大盲的棄牌率。',['fold','call','jam','fold'])
    },
    {
      title:'跟 8bb 很舒服的 ATo，要跟 44bb 呢？',
      paragraphs:[
        '大盲拿 ATo。遇到 14bb，再跟 8bb 就有 29bb 的底池，成本占 27.59%。兩家還各有 36bb，翻牌後大盲在有位置的一方，能看小盲怎麼做再決定要多放多少。',
        '遇到全下，得再放 44bb 打 101bb，攤牌權益要有 43.56%。這時沒有下一次決定，ATo 跟下去已經略虧，A9o 更明顯。',
        '大盲 ATo 和 A9o 面對 14bb 都會跟，面對全下都會棄牌。小盲拿 AK 加到 14bb，能讓這些較弱的 A 先多跟注 8bb。翻牌再來 A，兩人一起中頂對，就有機會再從踢腳比較差的那方拿到價值。',
        '再往上一級的大盲 AJo 走另一條路。面對 14bb 全部反推，面對 50bb 則直接跟注全下。小盲加到 14bb，照樣有機會在翻前打光。'
      ],
      chart:chart('大盲拿較弱的 A，平跟相對於棄牌的 EV',()=>['ATo','A9o'].flatMap(h=>[
        [h+' 跟到 14bb',callEV(fourteen,h)],[h+' 跟到 50bb',callEV(afterJam(fifty),h)]
      ]),'跟到 14bb 的 EV 已經含翻後決策。27.59% 只說明成本占比，不能直接拿裸權益來定輸贏。','call','bb')
    },
    {
      title:'這些 A，AKo 也能留下來啊？',
      paragraphs:[
        '確實可以。50bb 小盲拿 AKo，加到 14bb 有 7.904bb，全下有 7.907bb，幾乎打平。那個看起來很極端的 95%，只對應 0.003bb 的差，可能落在求解收斂誤差裡。',
        'AKs 改走全下卻會少賺 0.188bb。兩手都能壓住剛才的 ATo，差別還要往其他牌和翻後看。把雙方加深到 60bb，大盲仍然加到 6bb，小盲的非全下尺寸變成 15bb。',
        '50bb，大盲拿 86s 或 87s 先加到 6bb，遇到小盲再加到 14bb 都會跟注。換成 60bb，小盲加到 15bb，這兩手也都會跟。',
        '兩手都每次跟，小盲就會碰到八組嗎？回到 60bb 這桌，大盲拿 86s 只有 8% 會先加到 6bb，拿 87s 則是 7%。所以跟到 15bb 的 86s 只有 0.32 組，87s 只有 0.28 組。要算對手帶了多少牌進翻牌，得先看他上一步有多常這樣打。',
        '假設大盲拿 8🔷6🔷 跟注，翻牌 Q♠️8❤️4♠️。小盲拿 A♠️K🔷，發完所有可能的轉牌和河牌，勝率只有 27.37%。把 K 換成黑桃，A♠️K♠️ 多了堅果同花聽牌，勝率升到 53.84%。同樣沒中對，一手落後很多，另一手卻比中對更有機會贏。',
        '回到 50bb 那桌，小盲直接推，86s、87s 都會棄牌。改加到 14bb，就能讓這兩手跟進來。AKs 沒中對也有機會拿到很強的聽牌，這是留後手的好處之一。要比較推和加到 14bb 的 EV，還得把大盲其他的跟注、棄牌和再加注一起算進去。'
      ],
      chart:chart('小盲推到底的 EV 減去非全下再加注的 EV',()=>[[fifty,'R14'],[sixty,'R15']].flatMap(([id,code])=>
        ['AKo','AKs'].map(h=>[nodes[id].depth+'bb '+h,gap(id,h,'RAI',code)])),
        '50bb 和加到 14bb 比，60bb 和加到 15bb 比。AKo 兩次都接近零，AKs 留後手的優勢較清楚。',null,'bb')
    },
    {
      title:'60bb 最常推的那手，夾在兩手中間',
      paragraphs:[
        '回到小盲，這次兩人各有 60bb。limp 遇到 6bb，把 AJo、AQo、AKo、AKs 一字排開。從 J 到 K，推的頻率會一路增加嗎？',
        '先看兩端。AJo 全下只有 2.121bb，比跟或加到 15bb 都少約 0.08bb。AKs 有足夠的牌力加到 15bb，還能讓較弱的牌跟注。兩手都不推。',
        'AQo 推最多，和 AKo 一樣，推和加到 15bb 的 EV 只差 0.001bb。大盲 AJo 這時碰到 15bb 改成全部跟。AQo、AKo 把這手牌留在底池仍占優勢，直接推也可以逼走一些能跟著看翻牌的中段牌。兩手都有理由使用這兩個尺寸。'
      ],
      chart:chart('60bb 小盲 limp 遇到 6bb，各手牌直接推的比例',()=>byHand(aces,h=>rate(sixty,'RAI',h)),
        'AQo 推得比 AKo 多，不能從這個順序推出哪一手比較想跟注對方的全下。','jam')
    },
    {
      title:'真的碰到大盲推回來，排序又變了',
      paragraphs:[
        '小盲加到 15bb，大盲直接推 60bb。要再跟 45bb，最後底池 121bb，打平需要 37.19%。這次小盲已經無法讓對手棄牌。把四手牌對上大盲全下範圍的權益，分別跟 37.19% 比較。',
        'AJo 跟注比棄牌只多 0.008bb，解裡還有約四成棄牌。AQo 已經多賺 7bb 以上，兩種 AK 則都超過 24bb。',
        '回頭看上一張圖，AKs 主動全下的頻率是 0%，現在卻是最樂意跟注全下的一手。對手先推，已經把那些原本可能棄牌、現在願意打光的籌碼送入池。這兩種全下的對手範圍和價格都不同。'
      ],
      chart:chart('60bb 小盲已加到 15bb，跟注全下比棄牌多賺多少',()=>byHand(aces,h=>callEV(afterJam(fifteen),h)),
        'AJo 落在跟注全下與棄牌的邊界。AQo 和兩種 AK 都能明確跟注全下。','call','bb')
    }
  ],
  transfer:'小盲拿強牌 limp 後，先找一手大盲願意跟小尺寸加注、面對全下卻會棄掉的牌。再想一手看到你加注會主動全下的牌。這兩種回應你都樂見，就有理由保留第二個尺寸。',
  resolution:'50bb 大盲加到 6bb，AKs 加到 14bb 能留下 ATo 和 A9o，還有機會讓 AJo 主動打光。AKo 也能這樣打，直接推和加到 14bb 的 EV 幾乎一樣。',
  rule:'拿 AKo 和 AKs 主動全下，分別能打掉哪些牌？如果改成先加注再跟注全下，還要看大盲會拿哪些比你弱的牌反推。'
};

export const limpPrices=[kingQueen,aceNine,aceKing];
