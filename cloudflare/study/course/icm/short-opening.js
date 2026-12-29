import {available,classes} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {actionsTable,handsTable,range,share,stages} from './comparison.js';
import {chairs,defence,defend,depthGuide,occupied,opening,openingRates} from './native-depth.js';

const utg=opening(20,'UTG');
const blind=defence(20,'UTG');
const seats=chairs.map(p=>opening(20,p)[4]);
const button=opening(20,'BTN');

function threeBetCombos(id,holding){
  return classes.reduce((total,hand)=>{
    const rate=share(id,'raise',hand)+share(id,'jam',hand);
    return total+available(holding,hand)*rate;
  },0);
}

export const shortOpening=depthGuide('icm-20-open-by-seat',utg[4],'As9d',{
  title:'全桌 20bb，為什麼接近泡沫時 UTG 開得更寬，BTN 卻開得更緊？',
  tags:[...chairs,'20bb','BB','RFI','阻擋效應','A9o','98s','66'],
  intro:'千人賽剩 152 人，全桌 20bb。UTG 拿到 A9o，在 Chip EV 只有 8% 會開池，現在幾乎每次都開。往後移五個位置，BTN 拿到原本每次都開的 76s，反而有將近九成會棄牌。這兩個位置面對的都是同一組盲位，差別出在哪裡？',
  evidence:occupied(20),
  sections:[
    {title:'先把 open jam 也算進來',paragraphs:[
      '固定 8 人桌、每人 20bb、底池 2.5bb。每一列都從前面棄牌到這個位置開始算。UTG 到 HJ 要開池都選擇 2bb，到了 BTN 才有明顯的 open jam。',
      '從 Chip EV 換到剩 25%，變化已經很明顯。UTG 從 17.2% 增加到 19%，到了 LJ 幾乎一樣，CO 和 BTN 各少打了約 3% 和 4%。再從剩 25% 往泡沫走，這六個位置的總量反而都沒變多少。',
      '所以有兩個問題要分開看。第一個是開池能不能直接拿走盲注。第二個是拿不到盲注時，這手牌遇到平跟和遇到 3bet 各有多好打。後面還有七個人，跟只剩兩個人，對這兩件事的影響很不一樣。',
    ],comparison:openingRates('20bb，各位置有多常率先入池？',20,chairs,
      '加總開到 2bb 和直接全下。每欄都是同一種對稱碼量，百分比代表比賽剩餘人數。小盲還有 limp，另外討論。')},
    {title:'UTG 多開了 Ax，也拿掉了一批原本會開的牌',paragraphs:[
      '先從左下角看 A9o，接著看右上角的 A2s。到了剩 25%，兩手牌都幾乎每次開。再沿著對角線往下看，原本每次開的 66、77 開始混合，98s 和 T8s 則幾乎全部棄牌。',
      '拿一張 A，任一對手的 AA 從 6 組剩 3 組，AK 和 AQ 各從 16 組剩 12 組。後面七個位置都可能用到這些牌。不能把少掉的組合直接乘以七來算成功率，因為大家用同一副牌，但這張 A 的作用確實從下一家就開始了。',
      '98s 也擋得到 99 和 88。問題是這兩手牌有多常會逼你放棄已經投入的 2bb？要判斷哪個阻擋效果有用，還是得回到對手的範圍。',
    ],range:range('20bb，UTG 的開池範圍',utg,stages,'A9o')},
    {title:'BB 的平跟少了一半，UTG 為什麼反而少開小對子？',paragraphs:[
      'UTG 開到 2bb，其他人棄牌到 BB。從 Chip EV 到剩 25%，BB 平跟從 66.4% 降到 33.7%，兩種 3bet 加起來卻從 7.9% 升到 10.4%。BB 現在更常棄牌，可是一旦決定要打，更常用 3bet 讓你面對第二次決定。',
      '例如剩 25%，BB 的 AQo、TT 很常直接推，AA、KK 和 AKs 則加到 6bb。UTG 拿 66 開池，少了不少原本能在低牌面贏過的平跟組合。遇到對手加到 6bb，就算補 4bb 跟注，兩邊都只剩 14bb，很難光靠翻牌中 set 把這筆跟注賺回來。',
      '再切到剩 15.2%。TT 和 AQo 幾乎都改成平跟，BB 的 3bet jam 降到接近零。小對子更有機會看到翻牌，UTG 的 77 回到每次都開，66 也從剩 18% 時的 12% 回到約 75%。但 98s 還是棄牌，能看到翻牌對兩種牌的幫助不同。',
    ],comparison:actionsTable('UTG 最小加注，輪到 BB 怎麼打？',blind,stages,defend,
      '只看前面六家都棄牌以後的 BB。這個比例不能拿來當成 UTG 開池後直接贏下底池的機率。'),
      range:range('BB 面對 UTG，從 AQo 看 3bet jam 怎麼變成平跟',blind,stages,'AQo',1)},
    {title:'同樣能擋到口袋對，為什麼拿 A9o 比 98s 更不容易被 3bet？',paragraphs:[
      '回到剩 25%。BB 拿 AA 每次都會加注，拿 99 卻只有約 44% 會推，88 更是每次都跟。拿 98s 雖然也讓 99、88 各少了三組，真正少碰到的 3bet 只有其中一部分。',
      '先把 UTG 手上的兩張牌拿掉，剩下 50 張牌，BB 有 1,225 種組合。把每一手乘上 BB 會 3bet 的頻率，包含直接全下。UTG 拿 A9o，BB 還有約 116 組會加注，換成 98s，BB 卻有約 134 組。除了 AK、AQ，A9o 還能擋到 BB 會拿來直接推的 A3s、A4s、A5s。',
      '同樣扣掉手牌，UTG 拿 A9o 時，BB 平跟約 33.3%，換成 98s 則是 33.7%。兩者遇到平跟的機會差不多，主要差在有多常被 3bet。越接近泡沫，這個差別也會變。到了剩 15.2%，BB 拿 AQo、99 都只跟，兩種手牌遇到的 3bet 相差不到十組。要比較兩手牌的阻擋效應，先看對手這個階段還用哪些牌加注。',
    ],comparison:comparison('UTG 開到 2bb，扣掉手牌後，BB 還有幾組牌會 3bet？',['UTG 手牌',...stages],()=>
      ['A9o','98s','66'].map(h=>[h,blind.map(id=>threeBetCombos(id,h)),'raise']),
      '固定 BB 面對 UTG 最小加注的策略，只比較扣牌效果。UTG 在剩 25% 時實際上不開 98s。未推估中間六家棄掉了哪些牌。',{unit:'組',after:1})},
    {title:'為什麼 77 可以加回來，98s 還不行？',paragraphs:[
      '剩 15.2%，BB 更常拿 98o、T9o 和 A7o 跟注。77 對這三手的單挑 equity 分別約 53%、53%、70%（各模擬 25 萬次）。有時雙方一路過牌，77 也能贏。98s 碰到 T9o，兩手牌都中 9 時還要擔心踢腳。想靠順子或同花贏一個夠大的底池，後手又只有 18bb。兩手同樣都喜歡少遇到 3bet，喜歡的平跟範圍卻不一樣。',
      '這個差別到了後位會縮小。剩 15.2% 時，從 UTG 到 LJ，98s 都不開。到了 HJ 也只開約 2%，下一個位置 CO 卻幾乎每次都開。從 HJ 移到 CO，後面能帶著位置優勢跟注或 3bet 的玩家只剩 BTN。只要 BTN 棄牌，就算兩盲跟進來，翻後也輪到你最後行動。',
      '回頭看 A8o。它在 UTG 只有約 13% 會開，UTG+1 已經有六成多，到了 LJ 幾乎每次都開。A8o 和 98s 都隨位置放寬，但進入開池範圍的時間差了好幾個位置。',
    ],comparison:handsTable('剩 15.2%，從哪個位置開始打這些牌？',seats,chairs,
      ['A8o','A5o','K7s','66','T8s','98s'],'play',
      '比較的是每手牌的入池率。A5o 的 5 還能和 A 一起做成小順子，部分位置比 A6o 更常開。',1)},
    {title:'到了 BTN，拿 A 的好處還在，能多開的 Ax 卻剩不多了',paragraphs:[
      '回到 Chip EV。BTN 拿 A9o、A8o、A2s 原本就每次入池，這幾手牌再怎麼適合偷盲，也沒辦法讓開池範圍更寬。要繼續放寬，就會碰到 76s、弱 Kx、小對子這一帶。這裡有些牌很怕被推，也有些原本靠自己先推來打掉兩張高牌。',
      '22 就是後者。Chip EV 在 BTN 每次都入池，到剩 15.2% 幾乎都棄牌。76s 也少打了將近九成。接下來把位置固定在 BTN，看看同一個泡沫階段多出 5bb，哪些牌最先回到範圍裡。',
    ],range:range('換到 BTN，看哪些牌在 Chip EV 已經每次都開',button,stages,'76s')},
  ],
  rule:'從 Chip EV 調整開池範圍，先找原本沒開的 Ax 還有多少，再看對手多棄的牌原本用來平跟還是 3bet。20bb 前位可以多開一些帶 A 的牌，同時少開低同花連張。到了後位，重新檢查靠平跟看到翻牌、或靠自己先推才有利的那批牌。',
});
