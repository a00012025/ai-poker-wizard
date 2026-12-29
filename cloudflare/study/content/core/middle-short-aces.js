import {chart} from '../../lesson-chart.js';
import {showdown} from '../flop/deep-family.js';
import {boards} from '../flop/small-depth-study.js';
import {caller,equity,firstBets,opening,portion,range} from '../flop/short-report-study.js';
import {middleLesson,versusBlind} from '../flop/middle-short-study.js';

const [hj,lj]=['HJ','LJ'].map(p=>versusBlind(14,p,'pairHigh','ip'));
const hero='As9s';
const pair=(m,label,read)=>boards(m).map(r=>[label+' '+r.label,read(r)]);
const turn={
  board:'KdKc6h8s',seats:['HJ','BB'],hands:[[hero],['8d7c','QdJc','Ks7h','Ad2c']],initial:'9c'
};

export const middleOpener=middleLesson('aces',hj,'A9s',{
  topic:'ip_blinds',also:[lj],replayFrom:opening(hj),
  focusByNode:{[caller(hj)]:'87o',[caller(lj)]:'87o'},
  title:'14bb，HJ 在 AKK 上有近八成權益，為什麼常常 check back？',
  aim:'拿 A9s 比較兩張公共牌成對的翻牌，看 87o 和 QJo 蓋牌各自放棄多少權益',
  tags:['A9s','QJo','87o','成對','延續下注','AKK','KK6'],
  lead:{board:'AhKdKc',hero:'HJ',afterCheck:true},holding:'As9s',
  intro:'8 人桌，大家 14bb。棄牌到 HJ，你拿 A♠️9♠️ 加到 2bb，只有大盲跟。底池 5.5bb，兩家各剩 12bb。翻牌 A❤️K🔷K☘️，大盲過牌。現在你打個小注，希望他拿什麼牌跟？拿什麼牌棄牌？',
  question:'把 A❤️ 換成 6❤️，變成 K🔷K☘️6❤️。明明從兩對變成只有公共牌那對 K，為什麼這次打一注的理由反而變多了？',
  feedback:'先從對手拿 87 開始想。他現在蓋牌，跟他免費看到下一張牌，對你的差別有多大？',
  sections:[
    {title:'牌力領先更多，卻少打了六成多',paragraphs:[
      '先把自己的 A9 放到一旁。大盲過牌之後，報表裡的權益，是兩家走到這裡的範圍直接攤牌，HJ 平均能分到多少底池。平分的一人拿一半。',
      '在 AKK 上，HJ 可以分到將近八成。換成 KK6，只剩六成六。照這樣看，兩張翻牌都有優勢，AKK 上的優勢還更大。',
      '再看同一個決定，HJ 選擇下注的比例卻剛好相反。KK6 上幾乎全部都打，AKK 只打三成七左右。假如只用雙方的平均權益來排下注頻率，這兩張就會排錯。'
    ],chart:chart('大盲過牌後，HJ 分得到多少？有多常下注？',()=>[
      ...pair(hj,'權益',r=>r.eq),...pair(hj,'下注',r=>r.bet)
    ],'上面兩列比較攤牌結果，下面兩列比較行動。兩者都從大盲過牌後看起。',[null,null,'raise','raise'],'%',2)},
    {title:'大盲有時候會搶先打',paragraphs:[
      '回到翻牌剛發下來。每發一百次 AKK，大約有十七次大盲自己先打了。這裡 HJ 要決定跟注、加注或棄牌，已經沒有延續下注的選擇。',
      '剩下約八十三次大盲過牌。這時候打 36.76%，換算回原本的一百次，只有三十次左右是 HJ 下第一注。還有五十二次，兩邊都沒花錢就看到了轉牌。',
      'KK6 上，大盲幾乎沒有先打。兩張翻牌差的不只是 HJ 拿到多少強牌，輪到他時，對手也已經做過一次選擇了。'
    ],chart:chart('每一百次發出這張翻牌，有幾次是這個位置下第一注？',()=>firstBets(hj),
      '大盲先打後 HJ 再加注，第一注還是記在大盲這邊。','raise',' 次',2)},
    {title:'兩家各有多少 A？',paragraphs:[
      '暫時往前退一步，還沒有人在翻牌行動。把 HJ 翻前開到 2bb、大盲平跟的牌，依照頻率換成組合數，再移掉跟公共牌衝突的組合。各自除以自己剩下的總量。',
      'AKK 上，HJ 每三手左右就有一手帶 A。大盲大約九手才有一手。這裡 AA、AK 也算在內。你自己再拿一張 A，大盲能拿到的 A 從三張減成兩張。你拿 A9 想向較弱的 Ax 拿價值，光是手上這張 A，就讓大盲比較難拿到那些牌。',
      '換到 KK6，多了一張 A 可以發到底牌裡。HJ 有四成多帶 A，像 A9 現在只能用公共牌的 K 加上 A 當踢腳。這麼多手牌都還可能領先，但給對手看一張牌的代價變了。'
    ],chart:chart('只看翻前走到這裡的牌，有多少手帶 A？',()=>['HJ','BB'].flatMap(seat=>
      pair(hj,seat,r=>portion(range(hj,seat,r.board),x=>x.hand.includes('A')))),
    '這一步只看公共牌對兩個翻前範圍的影響，還沒有扣掉大盲會領打的部分。',null,'%',2)},
    {title:'同樣是 87 蓋牌，你多拿回多少？',paragraphs:[
      '現在翻開底牌。你是 A♠️9♠️，對手是 8🔷7☘️。這兩手在 HJ 這桌，翻前都會照剛才那樣開到 2bb、平跟。假設兩邊都不再下注，把剩下四十五張牌任取兩張，一共有 990 種轉河牌。',
      '在 AKK 上，對手要連來兩張 8 或兩張 7 才能贏，各有三種發法。再來兩張 K，桌上是四條 K 配 A，雙方平分。合計對手能分到（6 ＋ 0.5）÷ 990，約 0.66%。換成 KK6，光一張 8 或 7 就有機會反超。假設這手牌會被小注打掉，你在兩張翻牌上阻止他拿走的底池份額，從不到 1% 變成約 26%。',
      '改成 Q🔷J☘️ 呢？在 AKK 上，任何一張 T 都可以讓他成順。就算你同樣拿著兩對，讓這手牌繼續追的代價也比讓 87 追大得多。'
    ],chart:chart('假設一路過到攤牌，大盲對上 A♠️9♠️ 能分多少？',()=>[
      ...pair(hj,'87',r=>showdown(r.board,'8d7c',hero)),...pair(hj,'QJ',r=>showdown(r.board,'QdJc',hero))
    ],'這裡固定兩家手牌。要把它換成下注的 EV，還得知道對方會不會棄牌、會拿什麼跟或加注，以及後面怎麼打。',null,'%',2)},
    {title:'KK6 check back，轉牌來一張 8♠️',paragraphs:[
      '大盲還是拿 8🔷7☘️。現在換你要追，只剩三張 A 和三張 9 會贏。看起來也能讓你湊成兩對的 6，對手可以挑 K 和 8 這兩對，你卻只能挑 K 和 6。',
      '把對手換成 Q🔷J☘️。這次剛好倒過來，對方只剩三張 Q 和三張 J 能贏。回頭看上一張圖，在 KK6 上這兩手牌的權益原本只差 0.2%。',
      '前面只挑了兩個例子。換回大盲翻前所有平跟的組合，扣掉公共牌和手上的 A♠️9♠️，再按原來跟注的權重加總。即使還沒考慮對手會先打什麼，A9 在這兩張翻牌上的權益也已經相差超過 20%。'
    ],chart:chart('A♠️9♠️ 對大盲的翻前平跟範圍，直接攤牌能分到多少？',()=>[hj,lj].flatMap(m=>
      pair(m,m.opener,r=>equity(m,'BB',r.board,hero))),
    '換到 LJ 開池，大盲的平跟範圍跟著換。下方固定 HJ 這桌，點 87 和 QJ 比較轉牌後的處境。',null,'%',2),riverStudy:turn},
    {title:'假設大盲很愛跟小注，該怎麼調整？',paragraphs:[
      '先把開池位置往前移一格。LJ 看大盲過牌，在 AKK 也只打四成左右。兩桌在 KK6 都幾乎全打，光是四成底池以內的小注就超過 98%。',
      '回到實戰，大盲喜歡跟，先弄清楚他多跟的是哪一類。假如在 KK6 連 87 都會跟，拿 A9 打小注就不能讓 87 放棄剛才算出的 26% 權益。可是這手落後的牌開始跟注看轉牌，還得比一比自己領先時能從對手手上多拿的籌碼，和遇到 K 時還要再投入的籌碼。',
      '到了 AKK，87 原本就很難反超 A9。對手拿 87 跟注，你可以趁領先時拿價值。面對同樣愛跟注的對手，先比較他棄牌時放棄多少權益，再看被跟注時自己還領先多少。報表給的是整個範圍的下注頻率，A9 的實際打法還要看單手解。'
    ],chart:chart('換一位開池方，大盲過牌後的下注頻率怎麼變？',()=>[lj,hj].flatMap(m=>
      pair(m,m.opener,r=>r.bet)),
    '這兩桌都看得到同一個方向。下一次遇到成對的翻牌，還要看第三張牌讓哪些高張成對。','raise','%',2)}
  ],
  transfer:'如果在 AKK 上想打一注保護 A9，假設對手的 87 和 QJ 都會棄牌，哪一手棄牌對你比較重要？',
  resolution:'QJ 還有四張 T 可以直接追成順。87 需要連中兩次才有機會反超。兩手牌都算一次棄牌，打掉 QJ 省下來的權益比較多。',
  rule:'先找出現在領先、過一張卻容易被追過的牌。再問小注能打掉其中哪些對手，最後才看整體下注頻率。'
});
