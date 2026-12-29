import {gap} from '../../frequency.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {jointFolds} from './joint-folds.js';
import {rate} from '../../third-weights.js';
import {lesson} from './short-price-evidence.js';

const opens=['d10-LJ-CO-2','x-MTTMRonlyGeneral-10.0-F-F-R2-C'];
const respond=['br-d10-LJ-CO-2-RAI-F-F-F','short10-over-LJ'];
const hj=['short10-over-HJ-last','short10-over-HJ-three'];
const before=['HJ 棄','HJ 跟'],after=['LJ 棄','LJ 跟'];
const cost=(id,h)=>gap(id,h,'C','F');
export const lastEight=lesson('last-eight','Ah9c',[respond[1],respond[0],'c10-LJ','d10-LJ-HJ-2',...opens,...hj],
  ['10bb','LJ','HJ','CO','跟注全下','擠壓','22'],{
  title:'LJ 拿 A9o，底池多了 2bb，為什麼反而不能跟 CO 的全下？',
  intro:'每人 10bb。你在 LJ 拿 A❤️9☘️，開到 2bb。HJ 平跟，CO 全下，BTN 和兩盲棄牌。底池有 16.5bb，還要補 8bb。你如果棄牌，HJ 還可以跟。你如果跟，他也能一起跟。',
  question:'拿掉 HJ 的平跟，CO 仍然推 10bb。底池小了，為什麼你手上的 A9o 反而可以跟？',
  feedback:'前一手從 CO 看 A4s，已經知道多了 HJ 平跟，CO 不再用 A4s 全下。現在換到 LJ，先找還有多少能被你贏踢腳的 A 會推，再從 HJ 的座位各算一次最後的價格。',
  focusByNode:{[opens[0]]:'A4s',[opens[1]]:'A4s','d10-LJ-HJ-2':'AA',[hj[0]]:'AA',[hj[1]]:'AA'},
  sections:[
    step('先確認你有幾組 A9o 會開到 2bb',[
      'LJ 拿 A9o 約 77.5% 直接推，另有約 22.5% 先開到 2bb。十二組裡只有約 2.7 組會回來面對 CO 的全下。若是 HJ 先棄，CO 推，其他人都棄到你，這批 A9o 每次跟，比棄牌多 0.333bb。',
      '換成 HJ 先跟，CO 才推，這批 A9o 每次棄，改跟少 1.659bb。差了將近兩個大盲。再拿 QJo 看一次，原來跟棄打平，現在也該棄。可是 22 兩桌都願意跟。',
      '你補的錢都一樣，前面 2bb 也都拿不回來。若只用多了一名玩家解釋 A9o，還得回答為什麼 22 沒有一起改棄。',
    ],'CO 推 10bb，HJ 先棄或先跟時，LJ 再跟 8bb 相對棄牌的 EV',()=>respond.flatMap((id,i)=>
      ['A9o','QJo','22'].map(h=>[before[i]+' '+h,cost(id,h)])),
    '每列都只看 LJ 先開到 2bb 的部分。22 有約 1.74 組開這個尺寸。'),
    step('先假設只和 CO 單挑',[
      'HJ 棄，輪到 CO 約 11.24% 推。HJ 跟，CO 約 5.63% 推。分別把這兩段全下範圍拿來和你單挑，A9o 的估計權益從 36.78% 降到 27.74%。22 只從 39.77% 降到 36.07%。',
      '第一桌單挑，補 8bb 爭 22.5bb，門檻約 35.56%。第二桌假設 HJ 跟了 2bb 以後願意棄給全下，補 8bb 爭 24.5bb，約需 32.65%。價格確實更好，但 A9o 的單挑權益掉得更多。',
      '兩桌的 22 都先通過這個粗略檢查。第二桌還有 HJ 能跟，現在不能直接拿 36.07% 當作三人池的權益。',
    ],'只和 CO 的全下範圍攤牌，LJ 的 A9o 與 22 各有多少權益？',()=>opens.flatMap((id,i)=>
      ['A9o','22'].map(h=>[before[i]+' '+h,percent(versus(id,h,'RAI').eq)])),
    '每次只扣 LJ 的底牌，按 CO 真正推的組合加權。沒有替 HJ 指定手牌。','%'),
    step('A9o 最想跟的那批牌不見了',[
      '拿 A❤️9☘️，CO 的 A4s 剩三組。HJ 棄時三組都推。對這手你估計能分到約 64.04%，因為同時中一對 A 通常是你贏踢腳。連 A3s、A5s 和 A6s 也各有三組推。',
      'HJ 平跟後，這十二組都不推。這次 CO 全下裡，一組 A2s 到 A8s 都沒有。只扣 A9o 後，QQ 以上的大對子卻從約占 11.40% 增到 25.05%。你失去了很多原本願意跟的對局。',
      '換成 22，遇到 A4s 並沒有踢腳上的優勢，對手少推一些小 A 帶來的影響就不同。實際上 LJ 在這裡開到 2bb 的牌裡，跟注全下的全是口袋對，從 22 到 AA 都有，但中間有些點數根本不會先開 2bb。',
    ],'LJ 拿 A9o，CO 全下範圍裡的小同花 A 和大對子',()=>opens.flatMap((id,i)=>{
      const r=versus(id,'A9o','RAI');
      return [[before[i]+' A2s 到 A8s',shareOf(r,['A2s','A3s','A4s','A5s','A6s','A7s','A8s'])],
        [before[i]+' QQ 以上',shareOf(r,['QQ','KK','AA'])]];
    }),'每列分母是扣掉 A9o 後 CO 的全部全下組合。第一桌約 120.96 組，第二桌約 59.89 組。','%'),
    step('換到 HJ，LJ 的 8bb 又把價格壓低了',[
      '現在你在 HJ，拿 Q♠️J♠️，平跟 LJ 的 2bb，看 CO 全下。LJ 棄，你才是最後一個決定的人。跟 8bb，爭 24.5bb，原解多 0.188bb。換成 ATo，明明多一張 A，跟注卻少 0.911bb。',
      'LJ 跟時，補 8bb 可以爭 32.5bb，只要能分到 24.62% 就值得跟。但 LJ 已經用行動告訴你，他手上是一對。QJs 跟注反而少 1.624bb。',
      '連 TT 也從跟注多 3.038bb 變成少 0.980bb。對上 LJ 的 22，TT 雖然領先，卻還要面對他手上其他更大的口袋對，還有最先推的 CO。',
    ],'HJ 先平跟，最後補上 8bb 和棄牌的 EV 差',()=>hj.flatMap((id,i)=>
      ['QJs','ATo','TT'].map(h=>[after[i]+' '+h,cost(id,h)])),
    '同樣是 HJ 的 TT，LJ 的決定改變了 4.018bb。LJ 跟進時三人攤牌，不能拿你對 CO 的單挑權益去乘 32.5bb。'),
    step('HJ 會在什麼時候拿出 AA？',[
      'HJ 拿 AA 面對 LJ 開池，平跟率約 85.5%，六組乘上這個比例約有 5.13 組。到 CO 全下、輪回 HJ 時，原解列出 5.136 組。兩步的顯示精度不同，下面按這次決定的組數計算。KK 一開始就沒有平跟，這裡一組也沒有。',
      '如果 LJ 棄，HJ 會跟 55 到 TT、AA、KQs、KJs、KTs 和 QJs。LJ 也跟的話，原先平跟的十四種牌，只剩 AA 繼續。跟注比棄牌多 13.833bb，能從兩個對手手上拿價值。',
      '兩個比例都要從 HJ 已經跟了 2bb 的範圍算。若把最早拿到的 1,326 組牌全放進去，你就會嚴重低估 CO 遇到 AA 的機會。',
    ],'HJ 平跟後，面對 CO 推 10bb 的跟注率',()=>hj.map((id,i)=>[after[i],rate(id,'C')]),
    '前者 71.33% 包含不少 suited broadway，後者 21.08% 全是 AA。這裡按 HJ 自己的到達組合計，尚未指定 CO 的底牌。','%','call'),
    step('回到 CO，拿 A4s 可以期待兩家都棄嗎？',[
      '假設你在 CO 拿 A♠️4♠️ 推 10bb。先固定 BTN 和兩盲都棄牌。只要 LJ 和 HJ 也都棄牌，你就能拿走原來的 6.5bb。假如被跟後一次都不贏，這兩家至少得一起棄 60.61% 才能打平。',
      '把 LJ 開到 2bb 和 HJ 平跟的牌逐一配對，扣掉手上的黑桃 A 和黑桃 4，拿掉兩家共用同一張牌的組合。先算 LJ 棄，再照 LJ 棄的那條線算 HJ 也棄，估計只有 14.04%。',
      '拿 A 能減少對手的 AA，卻也會擋掉兩家原本願意棄的弱 A。換成 22，沒擋住 AA，兩家一起棄的機會反而稍高。這就是只看有沒有一張 A 容易漏掉的另一面。',
    ],'給定 CO 的手牌，估計 LJ 和 HJ 都會棄的比例',()=>['As4s','2s2d','AsJs','9h9d'].map((h,i)=>
      [['A4s','22','AJs','99'][i],percent(jointFolds(respond[1],hj[0],h))]),
    '這是假設 CO 都推的比較，沒有重算其他座位棄牌留下的牌。A4s 被跟仍有攤牌機會，60.61% 只用來檢查單靠棄牌能否回本。','%','fold'),
  ],
  transfer:'LJ 跟了，HJ 手上改成 99。兩家都投了 10bb，你也只差 8bb，值得跟嗎？',
  resolution:'棄牌。LJ 棄牌時，99 跟注能多 1.776bb。LJ 跟牌後，99 再跟反而少 1.275bb。HJ 只有約 0.04 組 99 會先平跟，這是少見但確實會走到的決定。',
  rule:'多一個人投錢，先分清他還能棄牌，還是已經決定攤牌。最後一個人可以算確切價格，也得照前一家的最新決定換掉對手範圍。',
});
