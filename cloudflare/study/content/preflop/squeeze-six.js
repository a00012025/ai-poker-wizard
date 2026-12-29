import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus,equityWithout} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {bb,raise,flat,tags,smallBack,behindJam,byHand,value,smallPush,btnPush,both} from './squeeze-blinds.js';

const branches=[['BTN 推，小盲棄',btnPush],['BTN 推，小盲跟',both],['BTN 跟，小盲推',smallPush]];
const lastCost=14;
const price=id=>percent(lastCost/(nodes[id].pot+lastCost));
// Only the two BTN shove paths close the action when BB calls.
const implied=(id,h)=>percent((lastCost+gap(id,h,'C','F'))/(nodes[id].pot+lastCost));
const shove=(id,h)=>versus(id,h,'RAI');
const against=(list,read)=>list.flatMap(h=>[
  [h+' 對 BTN',read(btnPush,h)],[h+' 對小盲',read(smallPush,h)]
]);

export const kingsAfterSqueeze={
  id:'squeeze-return-kings',title:'大盲加到 6bb，BTN 全下。小盲一跟，KK 怎麼就要棄了？',
  focus:'KK',holding:'KsKd',tags:[...tags,'KK','AA','底池賠率','阻擋效應'],
  nodeIds:[both,bb,raise,behindJam,btnPush,smallBack,smallPush,flat],
  focusByNode:{[behindJam]:'AA',[smallBack]:'AA',[flat]:'AA'},
  intro:'8 人桌，對稱碼量 20bb。BTN 開到 2bb，小盲跟注。你在大盲拿 K♠️K🔷，加到 6bb，BTN 直接全下 20bb。輪到小盲，你希望看到他做什麼？',
  question:'小盲棄牌，你跟 14bb 可以爭 43bb。小盲也跟，你一樣跟 14bb，卻有機會拿到 61bb。多了這 18bb，為什麼 KK 反而要棄牌？',
  feedback:'回到小盲第一次平跟。從這批牌裡找出哪些會先跟 2bb，看大盲加到 6bb、BTN 又推 20bb 以後，還願意跟第二次。',
  sections:[
    {title:'先確認大盲的 KK 是怎麼打到這裡的',paragraphs:[
      '拿到 KK，大盲其實比較常直接全下。加到 6bb 和全下的 EV 只差 0.005bb，這次我們沿著加到 6bb 的那條路往下看。',
      'AA 每次都加到 6bb，AKs 也有八成這樣打。99 正好相反，每次都推。等一下看到大盲只剩很少牌能跟，先別照牌力一路從 AA 數到 99，有些牌早就選了別的尺寸。'
    ],chart:chart('大盲第一次行動，拿到這手牌有多常加到 6bb？',()=>
      byHand(['AA','KK','AKs','99'],h=>rate(bb,'R6',h)),
      '這四手牌其餘的頻率都直接推 20bb。','raise')},
    {title:'加到 6bb，還要分是誰先推',paragraphs:[
      '先看 BTN 推的兩種結果。小盲棄牌，大盲能跟八成。小盲一跟，大盲就只跟兩成左右。',
      '再換個順序。BTN 先跟 6bb，小盲推到 20bb，這時大盲還能跟約三分之二。注意這裡 BTN 還能再做一次決定，並沒有保證只跟小盲單挑。',
      '三種情況大盲都是再補 14bb。要找出差別，最好先看小盲從平跟到願意打光，中間聽到了什麼。'
    ],chart:chart('大盲已加到 6bb，輪回來有多常跟注全下？',()=>
      branches.map(([name,id])=>[name,rate(id,'C')]),
      '每列都只看大盲加到 6bb 的那部分牌。','call')},
    {title:'小盲跟注時，已經沒機會讓 BTN 棄牌了',paragraphs:[
      '如果 BTN 只是跟 6bb，小盲可以拿 A8o、QJs 推。大盲和 BTN 都還有牌會棄。現在 BTN 已經推了，小盲跟下去，至少要贏過 BTN 才能拿到底池。',
      '更麻煩的是，大盲拿 AA 從來都只加到 6bb。小盲還得把你跟進來的風險算進去。到了這一步，原本平跟的 27 種手牌裡，只有 AA 願意跟注。',
      '所以小盲跟到 18bb 之後，要重新判斷他還有哪些牌。把剛才看到他拿來推的 A8o 放進跟注範圍，會讓自己的 KK 看起來強很多。'
    ],chart:chart('大盲加到 6bb、BTN 推 20bb，小盲哪些牌會跟？',()=>
      byHand(['AA','A8o','QJs','KTs'],h=>rate(behindJam,'C',h)),
      '同樣先跟 2bb，後來主動推和被動跟注全下，範圍差很多。','call')},
    {title:'手上有一張 A，能擋掉一半的 AA，然後呢？',paragraphs:[
      '假設你拿的是 AKs。小盲能拿到的 AA 從六組變三組，再乘上最初的平跟頻率，從 2.88 組變成 1.44 組。',
      '這張 A 確實讓小盲比較難拿到 AA。但我們現在已經看到他跟注了。只要他的其他牌都不跟，剩下的 1.44 組依舊全部是 AA。',
      '拿 AA 也是同一個道理。你擋掉兩張 A，另外兩張剛好都在小盲手上仍然有可能。接下來要看兩副 AA 怎麼和 BTN 分這個底池。'
    ],chart:chart('只扣掉大盲手牌，小盲還有幾組 AA 先平跟再跟注全下？',()=>
      byHand(['KK','AKs','AA'],h=>round(combinations(behindJam,'C',['AA'],h))),
      '組數已含第一次平跟的頻率，尚未扣掉 BTN 底牌。','call',' 組')},
    {title:'多了 18bb，跟注門檻下降了多少？',paragraphs:[
      '小盲棄牌，14 除以 43，約需要 32.56%。小盲也跟，14 除以 61，降到 22.95%。這個折扣夠不夠大，要和 KK 實際少分到的底池一起看。',
      '只剩 BTN，KK 平均能分到約 72%。多了小盲，KK 只分到約 18%。前者比門檻高出約 39.4%，後者連 23% 都不到。',
      '這裡可以直接用原解算。KK 跟完以後沒有其他人能再加注。把跟注相對棄牌的 EV 加回這次付的 14bb，再除以最終底池，就是平均分到的比例。'
    ],chart:chart('小盲棄或跟，KK 需要多少、實際分到多少？',()=>[
      ['單挑門檻',price(btnPush)],['三家門檻',price(both)],
      ['單挑 KK',implied(btnPush,'KK')],['三家 KK',implied(both,'KK')]
    ],'前兩列看價格，後兩列由兩個跟注 EV 反推，已含平手分到的部分。',['fold','fold','call','call'])},
    {title:'更意外的是，這次拿 98s 硬跟還比 KK 少虧一點',paragraphs:[
      '先看 AA。撞上另一副 AA，還有機會一起贏過 BTN，平均分到約 39.4%，跟注多賺 10bb。KK 跟注卻虧了將近 3bb。',
      '再看 98s。對上 AA，KK 想反超通常得靠剩下的 K。98s 還有同花和順子的機會。只和 AA 單挑時，98s 約有 22% 權益，KK 約 18%。把 BTN 加回來，98s 仍比 KK 少虧約 1.1bb。',
      '兩手都應該棄。這個反例值得記得，因為當你幾乎能把對手鎖定成一手牌，原本手牌的排名就很容易誤導你。'
    ],chart:chart('BTN 推、小盲跟，大盲也跟相對棄牌的 EV',()=>value(both,['AA','KK','AKs','98s']),
      '98s 只有少部分會先加到 6bb。這裡只算已經走到這一步的決定。','call','bb')},
    {title:'回到桌上，先看清楚小盲是推還是跟',paragraphs:[
      '把 KK 放回三種情境。BTN 推、小盲棄牌，跟注多賺接近 17bb。BTN 跟、小盲推，也能多賺 8.5bb。只有 BTN 推、小盲跟，才是那個要棄 KK 的地方。',
      '這個結論很依賴小盲先平跟哪些牌，尤其是 AA。倘若對手拿 AA 第一次幾乎都 3bet，卻會拿其他牌平跟再跟注全下，就要重新估他的跟注範圍。光看到兩家全下，還不能直接把 KK 丟掉。'
    ],chart:chart('固定大盲拿 KK，跟這 14bb 比棄牌多賺多少？',()=>
      branches.map(([name,id])=>[name,gap(id,'KK','C','F')]),
      '最後一列仍有 BTN 待決，EV 已經考慮他的後續行動。','call','bb')}
  ],
  transfer:'如果其他人的打法不變，小盲拿 AA 改成只有原本一半的頻率平跟，其他牌面對 BTN 全下依舊全棄，KK 就能跟了嗎？',
  resolution:'小盲走到這一步跟注的次數會變少，可是只要他跟，你看到的依然都是 AA。要改變 KK 的判斷，關鍵是他會不會拿其他牌也跟進來。',
  rule:'阻擋到一手牌，會改變對手有多常做這個動作。看到他真的做了以後，還要看剩下能這樣打的牌有哪些。'
};

const walks=['98s','JTo'];
const nines=['98s','K9s','A9s'];

export const nineEight={
  id:'squeeze-return-nine-eight',title:'大盲拿 98s，BTN 推、小盲棄就能跟，換小盲推卻要棄？',
  focus:'98s',holding:'9s8s',tags:[...tags,'98s','JTo','A9s','A8o'],
  nodeIds:[smallPush,btnPush,bb,raise,smallBack,behindJam,flat,both],
  focusByNode:{[raise]:'AA',[smallBack]:'A8o',[behindJam]:'AA',[flat]:'A8o'},
  intro:'還是 20bb。BTN 開到 2bb，小盲跟，你在大盲拿 9♠️8♠️。這手多數時候直接推，約有 16% 會加到 6bb。今天看加到 6bb 以後，輪回來遇到別人全下要怎麼打。',
  question:'第一桌，BTN 推、小盲棄。第二桌，BTN 跟、小盲推。你都還有 14bb。哪一桌願意拿 98s 跟注？',
  feedback:'第二桌已經多了 BTN 的 4bb，98s 卻只在第一桌跟。先把誰放了多少算清楚，再試著找出小盲的推牌裡，98s 最不想碰到哪幾手。',
  sections:[
    {title:'先把 98s 和 JTo 放到同一個位置',paragraphs:[
      '拿 98s 和 JTo 比較，兩手都只有約 16% 會加到 6bb。剩下的時候，98s 會直接推，JTo 則是補 1bb。兩手牌在加到 6bb 以後，面對全下的選擇卻很像。',
      'BTN 直接推、小盲棄，兩手都跟。BTN 先跟、小盲再推，兩手都棄。原來都是跟 14bb，兩手牌都會因為換了一個人推，從跟注變成棄牌。'
    ],chart:chart('大盲加到 6bb，再遇到全下時的跟注頻率',()=>
      [btnPush,smallPush].flatMap(id=>walks.map(h=>[
        (id===btnPush?'對 BTN ':'對小盲 ')+h,rate(id,'C',h)
      ])),
      '對 BTN 的兩列，小盲已經棄牌。對小盲的兩列，BTN 仍有機會跟注。','call')},
    {title:'先假設 BTN 跟到 6bb 之後一定棄牌',paragraphs:[
      '第一桌是跟 14bb 爭 43bb。第二桌如果 BTN 會棄牌，可以跟 14bb 爭 47bb。只算價格，第二桌的門檻從 32.56% 降到 29.79%。',
      '如果 BTN 也跟，雖然門檻降到 22.95%，卻得同時打贏兩家。大盲做決定的時候還不知道會是哪種結果，所以先問最簡單的問題。就算讓你單挑小盲，這兩手夠跟嗎？'
    ],chart:chart('同樣跟 14bb，最後各需要多少底池權益？',()=>[
      ['對 BTN，43bb',price(btnPush)],['對小盲，47bb',price(smallPush)],['三家，61bb',price(both)]
    ],'最後一列只借用相同的 61bb 底池算價格，兩家對手的牌仍取決於誰先推。')},
    {title:'跟注門檻降了不到 3%，單挑權益卻少了 5% 到 7%',paragraphs:[
      '先只拿對手推進來的牌，分別跟 98s 單挑。對上 BTN 約 36%，對上小盲只剩 29.54%。前面多放的 4bb，還不夠補這個差距。',
      'JTo 也一樣。從約 34.75% 降到 29.21%。光看單挑就已經在邊界附近，接下來要找的是，小盲為什麼能讓這兩手這麼難跟？'
    ],chart:chart('只扣掉大盲手牌，分別對兩個推牌範圍的底池權益',()=>
      against(walks,(id,h)=>percent(shove(id===btnPush?raise:smallBack,h).eq)),
      '單獨比較兩個推牌範圍，暫時略過另一家手裡的牌和前五家的棄牌。')},
    {title:'BTN 拿 AA 跟到 6bb，小盲拿 AA 卻把剩下的全推了',paragraphs:[
      '大盲加到 6bb，BTN 的 AA 每次都跟。所以第一桌看到 BTN 推，反而不用擔心他的 AA。小盲就不一樣了，凡是最初拿 AA 平跟的牌，看到 BTN 跟到 6bb，全都會推。',
      '把小盲的推牌範圍攤開來看。AA 約 2.88 組，第二多的 A8o 約 2.33 組，再來才是 QJs。總共不到七組，其中一手牌少掉幾組，整個範圍看起來就很不一樣。',
      'JTo 遇到 QJs，翻到 J 還常輸踢腳。遇到 KTs，翻到 T 也一樣。98s 對這兩手相對好一些，卻剛好擋到另一手很重要的牌。'
    ],chart:chart('BTN 跟 6bb，小盲接著推的牌各有幾組？',()=>
      byHand(['AA','A8o','QJs','KTs','A7o'],h=>round(combinations(smallBack,'RAI',[h]))),
      '已乘上先平跟和後來全下的頻率。這一步還沒扣掉大盲的兩張牌。','jam',' 組')},
    {title:'同樣拿一張 9，搭 8、K 和 A 差在哪？',paragraphs:[
      '第一手是 98s。手上的 8 會讓小盲的 A8o 從十二組剩九組。就算他真的拿到 A8o，翻出 8 往往還是他贏。98s 對 A8o 只分到約 34%。',
      '換成 K9s，沒有擋到 A8o，而且 K 和 9 都比 8 大。再換成 A9s，雖然手上的 A 也會擋掉三組 A8o，卻同時擋掉一半的 AA。對上剩下的 A8o，還能靠踢腳領先。'
    ],chart:chart('只跟小盲的 A8o 單挑，三手牌能分到多少？',()=>
      byHand(nines,h=>percent(shove(smallBack,h).kept.find(r=>r.name==='A8o').eq)),
      'A9s 和 98s 都把 A8o 的組合數從十二組減成九組，遇到 A8o 的結果卻差很多。')},
    {title:'如果小盲平跟 A8o 以後從來不推',paragraphs:[
      '先不動其他牌。把 A8o 拿掉，重新加權剩下的推牌。98s 的單挑權益從 29.54% 降到 27.7%。原來即使 98s 被 A8o 主導，遇到 A8o 還是比遇到這批牌的平均結果好。',
      '再看 A9s，少了這一種牌就從 48.5% 降到 35.7%。實戰如果對手只會拿很強的牌平跟再推，A9s 原本跟注的理由就少掉一大半。至於還夠不夠跟，還得把 BTN 放回來算。'
    ],chart:chart('只對小盲的推牌，拿掉 A8o 前後的單挑權益',()=>nines.flatMap(h=>{
      const group=shove(smallBack,h);
      return [[h+' 原範圍',percent(group.eq)],[h+' 少 A8o',equityWithout(group,['A8o'])]];
    }),'假設小盲不再推 A8o，其他牌頻率固定。沒有重新求解兩家如何調整。')},
    {title:'最後讓 BTN 照原本的策略決定跟或棄',paragraphs:[
      '大盲跟小盲的全下，輪到 BTN 再選一次。從 BTN 先跟到 6bb 的整體範圍來看，大約會再跟三分之一。最初拿 AA 跟 6bb 的牌，這時一組都不會棄。',
      '看完原解，98s 跟小盲的全下會虧 0.68bb，JTo 也虧約 0.65bb。反過來 A9s 跟小盲比跟 BTN 多賺超過 3bb。要是只記得小盲推得比較強，所以都該少跟，就會漏掉這手例外。'
    ],chart:chart('大盲各跟 14bb，比棄牌多賺多少？',()=>
      against([...walks,'A9s'],(id,h)=>gap(id,h,'C','F')),
      '這張圖用原解。對小盲那一列已經考慮 BTN 後續的跟注和棄牌。','call','bb')}
  ],
  transfer:'小盲拿 A8o 少推一點，98s 和 A9s 哪一手的單挑權益會比較敏感？',
  resolution:'A9s。它對 A8o 有七成左右的底池權益，對小盲其餘推牌只剩約 36%。98s 對這兩批牌的差距小得多。',
  rule:'比較兩個人的全下，先找出一邊常推、另一邊很少推的牌。再看自己拿的牌會擋掉幾組，真的遇到時有多少勝率。'
};
