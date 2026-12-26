import {suitDecision} from '../../suit-decisions.js';
import {example,hj,before,frequency,versus} from './priced-three-record.js';
import {rate} from '../turn/seated-evidence.js';
import {step} from './ring-single-study.js';

const kings=hj('KhKdKc','vs-R1p5'),queens=hj('QhQd6h','vs-R1p5');
const attack=hj('KhKdKc','X-vs-R3p8');
const small=[['KKK',kings],['QQ6',queens]],pair='9s9c';

export const nines=example('nines',[before(kings),kings,before(queens),queens,before(attack),attack],
  pair,['99','葫蘆','領打','過牌加注'],{
    title:'KKK 拿 99，兩家輪流打第一注，誰比較想被加注？',
    intro:'30bb，你在 HJ 拿 9♠️9☘️ 開到 2.1bb，BTN 加到 6.3bb，你跟。翻牌 K❤️K🔷K☘️，底池 15.1bb。你打了 1.5bb，對方加到 7.45bb。你有葫蘆，卻得提防更大的口袋對。',
    question:'如果換你拿 9♠️9☘️ 坐 BTN，HJ 過牌，你打 3.8bb 被加到 11.3bb。你會比較喜歡哪個位置？',
    feedback:'兩次對手都可能拿 AJ 加注。關鍵是他加回來時，手裡究竟有多少大口袋對。先從翻前看起。',
    sections:[
      step('這一次，HJ 先打小注很合理',[
        '同一組位置，你或許看過 HJ 平常幾乎都過牌的例子。KKK 這次他約有 17% 直接打 1.5bb。換成 Q❤️Q🔷6❤️，也有約 16% 會打。你兩次都拿 99，前者中了葫蘆，後者只拿桌上的 Q 配自己的一對 9。',
        '如果你的目的只是要對手棄牌，這一注明顯不容易奏效。在 KKK，BTN 一次都不棄。QQ6 也只約 0.03% 會棄。'
      ],'過牌以前就能做的選擇，HJ 在兩面各有多常先打 1.5bb？',
      ()=>small.map(([k,id])=>[k,frequency(before(id),'R1.5')]),
      '換到這兩張翻牌，先打 1.5bb 的機會比 K72 多。你拿 99 打出去，要先想好被加注以後還能贏誰。','%','raise'),
      step('這副 99 在哪一家比較常見？',[
        '假設你在 HJ 拿 9♠️9☘️。從拿到它、開池，到跟注 BTN 的 3bet，剩 0.594 組。再乘上這手牌在 KKK 先打 1.5bb 的 17.4%，就是約 0.10 組。',
        '反過來，BTN 翻前拿 9♠️9☘️，只有 0.06 組用 6.3bb 這個尺寸。大部分 99 沒有選這條路。就算你發現他在翻牌幾乎每次都加注，也不能放六組 99 在他的加注範圍裡。'
      ],'先不管翻牌怎麼打，KKK 上 9♠️9☘️ 在兩家各剩幾組？',
      ()=>[['HJ 跟 3bet',suitDecision(before(kings),pair).reach],['BTN 3bet',suitDecision(kings,pair).reach]],
      '你拿 99 的時候，對手最多只剩另外兩張 9 能配成一組。圖上分開試算兩個位置，沒有讓兩個人同時拿 9♠️。',' 組'),
      step('HJ 打 1.5bb，被跟和被加注差多少？',[
        '你在 HJ，手裡是葫蘆。針對 BTN 加到 7.45bb 的牌，把每一組算進來，約有 10.71 組。其中 JJ 約 2.15 組，QQ 和 AA 各約一組，還有 0.70 組 TT。光比你大的口袋對，就有接近一半。',
        '於是他只跟時，你有接近五成。加注以後，你只剩約 38%。改成 QQ6，只剩兩對，遇到同樣的加注卻還是有約 37%。兩次牌型差很多，這個決定面對的勝率倒很接近。'
      ],'HJ 拿 99 領打，對手跟或加到 7.45bb，HJ 的攤牌權益',
      ()=>small.flatMap(([k,id])=>[[k+' 被跟',versus(id,pair,'C')],[k+' 被加',versus(id,pair,'R7.45')]]),
      '兩張翻牌遇到加注都要再補 5.95bb，跟完底池 30bb。還有 16.25bb 沒放進去，不能當成已經打光。'),
      step('這次你坐 BTN，過到你才打',[
        '重新發一手。HJ 開池，你用那少見的 99 加到 6.3bb，他跟。還是 KKK，過到你。你有約 95% 打 3.8bb，接近四分之一底池。',
        '你若以為 HJ 也會拿 99 這樣積極加注，可以先坐回他那邊看一次。他拿 99 已有約八成先過牌，遇到 3.8bb 會用其中約 68% 跟注、32% 加到 11.3bb。'
      ],'一邊拿 99 先打，另一邊也試拿 99 回應小注',
      ()=>[['BTN 打 3.8',rate(before(attack),pair,'R3.8')],['HJ 跟',rate(attack,pair,'C')],
        ['HJ 加到 11.3',rate(attack,pair,'R11.3')]],
      '第一列假設你在 BTN，後兩列則是假設你在 HJ 已過牌。兩邊都用這副牌練一次，分母分開。','%',['raise','call','raise']),
      step('這次被加注，你反而更有機會贏',[
        'BTN 拿 9♠️9☘️，對方只跟時，你有約 55%。他加到 11.3bb 以後，你的勝率反而來到約 77%。怎麼會和剛才完全相反？',
        '這約十四組加注裡，同花和不同花 AJ 合計已經有約 7.83 組。77 還有超過兩組。TT 剩不到 0.10 組，JJ、QQ 和 AA 一組都沒有。你不只領先他現在手上的 AJ，還贏過一批會這樣加注的小葫蘆。'
      ],'KKK 改成 BTN 拿 99 打 3.8bb，被跟和被過牌加注的權益',
      ()=>[['HJ 跟注',versus(attack,pair,'C')],['HJ 加到 11.3',versus(attack,pair,'R11.3')]],
      '現在 BTN 再補 7.5bb，跟完是 37.7bb。你不用怕每次被加注都已經輸，HJ 很常還得再中牌才能贏你。')
    ],
    rule:'同一張三條面，同一個葫蘆，先看是誰加注。數數這一家的大口袋對能不能走到這裡，再看 AJ 這類高牌有多少會加注。',
    transfer:'你在 BTN 打了 3.8bb。HJ 只跟，能比他加注時更放心拿 99 再打一次嗎？',
    resolution:'不能直接這樣推論。對方的跟注反而把你壓到約 55%。你若想打轉牌，先看他哪些比 99 小的葫蘆會繼續，並且留意剛才沒拿出來加注的大葫蘆。'
  });
