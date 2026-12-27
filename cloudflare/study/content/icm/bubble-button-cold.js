import buttonEquity from './button-overcall-equity.json' with {type:'json'};
import blindEquity from './blind-cold-equity.json' with {type:'json'};
import pressure from './button-cold-folds.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {combos,ev,versus} from '../final/seat-evidence.js';

const open='t11618-BTN',sb='br-t11618-BTN-R2',four=sb+'-R4',jam=sb+'-R14';
const decide=four+'-R14',last=decide+'-F',both=decide+'-C',facing=jam+'-C';
const tags=['ICM','千人賽','15.2%','泡沫前','非對稱碼量','BTN','SB','BB','cold 4bet'];
const pressurePreset={id:'t11618',hero:7,villain:6,pressureMetric:'rp'};
const series=(list,f)=>list.map(h=>[h,f(h)]);
const foldBoth=h=>pc(pressure.hands[h].base.bothLower);
const pc=x=>+(100*x).toFixed(2);

const pairs=['44','55','66','77','88','99','TT'],compare=['66','99'],edge=['66','99','TT'];
const sixes={
  id:'bubble-button-sixes',title:'大盲拿 66 幾乎每次都推，怎麼換成 99，反而幾乎都棄牌？',
  focus:'66',holding:'6s6d',tags:[...tags,'口袋對','66','99','TT','阻擋效應'],
  pressurePreset,nodeIds:[four,open,sb,decide,last,jam],
  focusByNode:{[open]:'A6o',[sb]:'A9o',[decide]:'K9o',[last]:'TT',[jam]:'99'},
  intro:'千人賽剩 152 人。只剩 4bb 的 CO 已經棄牌。BTN 有 12bb，開到 2bb，小盲有 14bb，加到 4bb。你在大盲有 16bb，拿到 6♠️6🔷。',
  question:'這個解只讓大盲棄牌或推到有效 14bb。假設你覺得 66 已經能推了，往上數，還有哪一手口袋對會讓你想棄牌？',
  feedback:'從 66 換成 77、88、99，推的頻率一路往下掉。到了 TT 又幾乎每次都推。要解釋中間這三手，先把小盲加到 4bb 的牌分成兩群，分別看你希望他拿到哪一群。',
  transfer:'如果小盲拿 A9o 不再加到 4bb，改拿同樣多的 A6o 加注，遇到你推也一樣全部棄牌。只看阻擋效應，哪一手口袋對變得比較適合推？',
  resolution:'99 變得比較適合。原本拿兩張 9，會少碰到一半的小盲 A9o。換成 A6o 以後，拿 66 才會少碰到這些願意棄牌的組合。這只能判斷調整的方向，還不能斷定兩手的策略一定會對調。',
  rule:'對手只拿比你大的口袋對和高張跟注時，中對大一兩個點數，攤牌勝率可能幾乎沒變。這時先看哪一手比較不會擋住對方要棄的牌，再往上找第一手能擋住他跟注範圍的對子。',
  sections:[
    {title:'先把 44 一路看到 TT',paragraphs:[
      '小盲加到 4bb，底池有 8bb。大盲已經放了 1bb，推要再放 13bb。如果兩家都棄牌，和現在棄牌比，你多拿到整個 8bb。如果 BTN 棄牌、小盲跟注，你輸了還有 2bb。',
      '44 有三成多推，55 快七成，66 幾乎全推。照這樣看下去，應該很好記，從 66 往上都可以推。',
      '結果 77 只剩 87%，88 掉到三成，99 甚至不到 3%。再往上一格，TT 又回到幾乎每次都推。先把 66 和 99 拿出來比。'
    ],chart:chart('BTN 開到 2bb、小盲加到 4bb，大盲推到 14bb 的頻率',()=>series(pairs,h=>rate(four,'R14',h)),
      '七手牌的價格都一樣。大盲在這組解沒有平跟選項，所以剩下的部分全是棄牌。','jam')},
    {title:'99 多出來的勝率，遇到跟注後還剩多少？',paragraphs:[
      '如果小盲拿所有加到 4bb 的牌跟你攤牌，66 約有 49% 勝率，99 有 51%。小盲會拿 A8o 加注，99 對它只怕一張高牌，66 卻得躲兩張。',
      '現在你推，BTN 棄牌。小盲拿 A8o 也棄了，還會跟的主要是 AA、KK、AK 和 TT。你拿 66 或 99，碰到 AA，能讓你中暗三條的牌都只有兩張，碰到 AK 都得躲兩張高牌。',
      '只算小盲最後會跟注的範圍，兩手都只剩三成左右。再單獨看 BTN 願意跟到 12bb 的牌，也幾乎一樣。99 對 A8o 多出來的優勢，要對方跟了才有機會用到。'
    ],chart:chart('一對一攤牌，66 和 99 各有多少勝率？',()=>[
      ...compare.map(h=>['小盲 3bet · '+h,versus(sb,h,'R4','eq')]),
      ...compare.map(h=>['小盲跟 · '+h,versus(last,h,'C','eq')]),
      ...compare.map(h=>['BTN 跟 · '+h,versus(decide,h,'C','eq')])],
      '各自只看一家，扣掉自己的底牌。最後兩列不代表小盲也跟進來時的三人勝率。')},
    {title:'拿 99 剛好會少遇到三組 A9o',paragraphs:[
      '沒有擋到 9 時，A9o 有十二組。小盲大約拿一半加到 4bb，遇到你推、BTN 棄牌，這將近六組 A9o 全部會棄牌。',
      '你拿 9♠️9🔷，只剩兩張 9，各能搭三張不同花的 A。六組乘上原本的加注頻率，剩約三組。你拿 66 也會擋掉一半 A6o，可是小盲本來就幾乎不拿 A6o 加到 4bb。',
      '結果從 66 換到 99，小盲願意棄的牌少了約三組，跟注的牌卻一樣多。所以看見小盲加到 4bb，你拿 99 反而比較常遇到強牌。'
    ],chart:chart('BTN 棄牌後，小盲加到 4bb 的牌還剩幾組？',()=>['F','C'].flatMap(a=>compare.map(h=>[
      '拿 '+h+' · 小盲'+(a==='F'?'棄':'跟'),versus(last,h,a,'weight')])),
      '每組都乘過小盲採用這個打法的頻率。這一步先單看小盲，還沒扣 BTN 可能拿走的牌。',['fold','fold','call','call'],combos)},
    {title:'得兩家都棄牌，你才能直接拿走 8bb',paragraphs:[
      'BTN 也會拿 A6o 開到 2bb 再棄牌，所以 66 也會擋到一些你希望他有的牌。99 則會擋到 BTN 的 K9o、J9s、A9s。到底哪邊的影響大，要把兩家放在一起算。',
      '例如 BTN 如果拿 A♠️6❤️，小盲就不可能再拿 A♠️9☘️。把不可能同時發出去的牌刪掉，再看有幾次 BTN 先棄、小盲也棄。拿 66 的時候約 53%，拿 99 只剩約 51%。',
      '兩個百分點看起來不多。可是如果被跟注的勝率都差不多，你又經常要用剩下的 2bb 繼續打，能多幾次直接拿下底池就很有價值。'
    ],chart:chart('已知兩家這樣加注，大盲再推有多常直接贏？',()=>series(pairs.slice(2),foldBoth),
      '按兩家起手牌的組數與行動頻率估算，沒計入前五家棄牌的資訊。回應明細不足的部分不到 0.1%，不列為兩家都棄。','fold')},
    {title:'TT 擋到的是會跟注的牌',paragraphs:[
      '小盲原本有將近三組 TT 會加到 4bb 再跟注。你也拿 TT，六種 TT 只剩下最後兩張 T 那一組。再乘小盲的 3bet 頻率，只剩半組左右。',
      '拿 TT 也會擋到小盲願意棄的 ATo。不過和 99 不同，這次連跟注的牌都少了，而且真的撞到另一手 TT，通常能平分。對小盲跟注範圍的勝率也從 29.6% 回升到 32.4%。',
      '最後看獎金 EV，66 推比棄牌多約 0.094，99 少約 0.067，TT 再回到多約 0.214。前面的組數可以解釋方向，實際 EV 還包括兩家都跟時的主池、邊池和每種結果留下的籌碼。'
    ],chart:chart('大盲推到 14bb，比直接棄牌多多少獎金 EV？',()=>series(edge,h=>gap(four,h,'R14','F')),
      '取自各手牌在同一個大盲決策的原解。頻率很接近邊界時，還要留意收斂誤差。',null,ev)},
    {title:'如果小盲一開始就推 14bb 呢？',paragraphs:[
      '現在你拿 99，一樣得再放 13bb。差別是小盲已經全下，你再也打不掉他任何一手牌。他拿 77 有將近九成會直接推。你拿 66 碰到這手牌，就得真的翻開五張公牌，看能不能反超。換成 99，你已經大幅領先。',
      '對上小盲直接全下的範圍，66 單挑約有 53% 勝率，99 有約 58%。這次勝率的差別能保留下來。還要顧慮 BTN 可能跟進來，66 每次棄牌，99 有四成跟，TT 則每次都跟。',
      '所以下次看一排口袋對，先看你放進最後這筆籌碼時，對手還有沒有機會棄牌。還能讓對方棄牌時，66 才有機會比 99 更適合推。'
    ],chart:chart('改成小盲直接推 14bb，大盲有多常跟注？',()=>series(edge,h=>rate(jam,'C',h)),
      'BTN 同樣開到 2bb，小盲這次直接推。99 跟注與棄牌的獎金 EV 相差不到 0.006。','call')},
  ],
};

const high=['KQo','AJo','KQs','AJs'];
const kingQueen={
  id:'bubble-button-king-queen',title:'大盲怎麼選？小盲加到 4bb 時拿 KQo 推，小盲推 14bb 時拿 AJo 跟',
  focus:'KQo',holding:'KsQd',tags:[...tags,'KQo','AJo','KQs','AJs','阻擋效應','3bet jam'],
  pressurePreset,nodeIds:[four,jam,open,sb,decide,last],
  focusByNode:{[jam]:'AJo',[open]:'JJ',[sb]:'AJo',[decide]:'QQ',[last]:'KJo'},
  intro:'千人賽剩 152 人，4bb 的 CO 棄牌，BTN 有 12bb，開到 2bb。你在大盲有 16bb，拿 K♠️Q🔷。小盲如果加到 4bb，你可以推到有效 14bb。他如果直接推 14bb，你可以跟。',
  question:'兩次都得再放 13bb。如果一次給你 K♠️Q🔷，另一次給你 A♠️J🔷，你會希望哪一手拿來推、哪一手拿來跟？',
  feedback:'小盲加到 4bb，大盲拿 KQo 約有八成會推，AJo 幾乎都棄。小盲直接推，情況剛好倒過來。拿 AJo 比較常在前面，卻也比較常擋到兩家準備棄掉的牌。',
  transfer:'如果小盲拿 A9o、A8o、A5o 都直接棄牌，只把原本那些強牌加到 4bb，KQo 還有沒有一樣好的機會推？',
  resolution:'你拿 KQo，本來完全不擋他這三手會加注再棄的牌。現在少掉這麼多能打掉的組合，光是還能擋到 KK，通常不足以維持原來的全下頻率。先重新估計他有多常願意棄牌。',
  rule:'有人已經全下，先比較自己對他的全下範圍有多少勝率。還能讓兩家都棄牌時，分開列出兩家要跟的牌和要棄的牌。這裡拿 KQo 比拿 AJo 多留下將近七組小盲願意棄的牌，還能讓 BTN 少三組會跟的牌。',
  sections:[
    {title:'先看大盲放進這 13bb，還能改變什麼',paragraphs:[
      '小盲加到 4bb，你推到 14bb，BTN 和小盲都還可以棄牌。你拿 K 高也有機會不用攤牌就贏下 8bb。小盲直接推，你跟注就一定會攤牌，BTN 棄牌也一樣。',
      '前一種情況，大盲拿 KQo 有 78% 推，拿 AJo 不到 1%。後一種情況，拿 KQo 都棄，拿 AJo 卻有 80% 跟。兩手同樣是不同花大牌，為什麼差這麼多？',
      '先從要跟注的那次開始。小盲的全下範圍裡，哪些牌被 AJo 壓制，卻又領先 KQo？'
    ],chart:chart('大盲願意再放 13bb 的頻率',()=>[four,jam].flatMap(id=>high.slice(0,2).map(h=>[
      (id===four?'推 · ':'跟 · ')+h,rate(id,id===four?'R14':'C',h)])),
      '前兩列是面對 4bb 再推。後兩列是面對小盲直接推 14bb，決定要不要跟。',['jam','jam','call','call'])},
    {title:'小盲推 A9s，AJo 和 KQo 遇到的是兩種對局',paragraphs:[
      '小盲拿 A9s 幾乎每次都推。你拿 AJo，兩家都中 A，通常是你領先。你拿 KQo，翻牌 8♠️5❤️2☘️，兩家都沒中對，你還是得想辦法追上他的 A 高。',
      '再看小盲的 KQo，也幾乎全部直接推。你拿 AJo，對他的兩張牌都有 A 高的優勢。你拿 KQo，這次打到攤牌卻多半只能平分。',
      '只對小盲的全下範圍，AJo 約有 55% 勝率，KQo 只有 43%。即使換成 KQs，也才提高到 46%。這裡還沒算到 BTN 也跟到 12bb 時，主池要三家爭。'
    ],chart:chart('如果 BTN 棄牌，單看小盲全下的範圍',()=>series(high,h=>versus(sb,h,'R14','eq')),
      '只扣大盲的兩張牌，沒計入 BTN 開池後棄牌的資訊。這裡算攤牌勝率，下一步才算能擋掉多少跟注。')},
    {title:'小盲改成加到 4bb，先看 BTN 要拿什麼跟',paragraphs:[
      '你推回去，BTN 最常拿 QQ、KK、AA、AK 跟注。你拿 K♠️Q🔷，KK 和 QQ 各從六組變成三組，還能擋掉一些 AK。你拿 A♠️J🔷，AA 少了三組，AK 也變少，但擋到 JJ 的幫助很有限。BTN 原本拿 JJ 就有超過 99% 會棄牌。',
      '先單獨算 BTN，拿 KQo 時他約有十八組能跟，拿 AJo 時有二十一組。差的三組，主要就是第二張牌擋到 QQ 或 JJ 的區別。',
      '換到小盲，跟注的牌裡很少有 QQ，他大多一開始就用 QQ 全下了。兩手對小盲反而都只剩十七組左右會跟，KQo 甚至還多碰到一點。'
    ],chart:chart('你推到 14bb，各家還能拿幾組牌跟？',()=>[decide,last].flatMap(id=>high.slice(0,2).map(h=>[
      (id===decide?'BTN':'小盲')+' · 拿 '+h,versus(id,h,'C','weight')])),
      '各自從已經開池、已經 3bet 的牌開始算。小盲的跟注策略限於 BTN 已經棄牌。','call',combos)},
    {title:'既然小盲要跟的牌差不多，為什麼還是 KQo 比較能讓他棄牌？',paragraphs:[
      '你拿 AJo，小盲的 ATo、A9o、A8o、A5o 各少四分之一。拿 KQo 就完全不影響這幾手。至於他準備棄掉的 KJo，拿 KQo 和拿 AJo 都會擋到其中一張。',
      '所以拿 AJo 時，小盲有約三十組會棄，約十七組會跟。換成 KQo，差不多一樣多會跟，願意棄的卻增加到將近三十七組。',
      '再把 BTN 也算進來。每次都先發出不重複的兩手牌，按這兩家會這樣加注的頻率加權。你拿 KQo，兩家都棄的機會約 59%。拿 AJo 則約 53%。'
    ],chart:chart('大盲推回去，兩家都棄牌的機率',()=>series(high,foldBoth),
      '兩家彼此擋牌已計入，未計前五家棄牌的資訊。缺少回應明細的組合不計為棄牌，影響不到 0.1 個百分點。','fold')},
    {title:'換成同花，先變的反而不是棄牌率',paragraphs:[
      '拿 KQs 推，兩家都棄的機率和 KQo 幾乎一樣。AJs 和 AJo 也差不到 0.2 個百分點。只看這一步，似乎沒有必要分同花和不同花。',
      '可是 BTN 棄牌，小盲跟到 14bb，KQo 對他的跟注範圍只有約 22% 勝率，KQs 還有 26%。AJo 和 AJs 也差了四個百分點。多出來的同花機會，碰到大口袋對或被壓制時尤其有用。',
      '例如小盲拿 A❤️A🔷，你拿 K♠️Q♠️，翻牌 A☘️8♠️2♠️。就算他中了暗三條，你還有機會補同花。換成 K♠️Q🔷，得連著發兩張黑桃才有機會靠同花贏。把 990 種轉河組合都算一遍，這兩手對暗三條的勝率分別是 25.56% 和 5.15%。'
    ],chart:chart('BTN 棄牌，小盲跟注後，大盲的單挑勝率',()=>series(high,h=>versus(last,h,'C','eq')),
      '固定使用小盲加到 4bb 再跟注的範圍，尚未計入 BTN 棄牌的影響。')},
    {title:'最後看願意推和願意跟的牌有沒有重疊',paragraphs:[
      'KQo 面對 4bb 推，比棄牌多約 0.033 獎金 EV。AJo 少約 0.046。同樣是還有兩家能棄牌，這兩手剛好分在邊界的兩邊。',
      '換成 KQs 和 AJs，推回去都明顯勝過棄牌。但如果小盲改成直接推，KQs 還是棄牌，AJs 則每次都跟。多了同花，確實能讓你被跟注時打得好一點，卻補不回 KQs 沒辦法讓對方棄牌的損失。',
      '下次有人問「這裡 KQ 和 AJ 哪手比較強」，先把前面的人加到多少講完。你要打掉他的 Ax，還是已經得跟他的 Ax 攤牌，會直接改變這個問題的答案。'
    ],chart:chart('只看小盲加到 4bb，推比棄牌多多少獎金 EV？',()=>series(high,h=>gap(four,h,'R14','F')),
      '這四列都是大盲主動推到 14bb 的比較。AJo 跟注小盲直接全下則是另一個決策，跟和棄相差不到 0.01，頻率可能受收斂誤差影響。',null,ev)},
  ],
};

const afterFive=h=>pressure.hands[h].folded;
const finalRate=(h,key)=>pc(afterFive(h)[key]);
const bothFold={
  id:'bubble-button-both-fold',title:'你拿 66 推，兩家都棄牌的機會有一半嗎？先看前五家棄了什麼',
  focus:'66',holding:'6s6d',pressurePreset,tags:[...tags,'66','TT','KQo','AJo','棄牌率'],
  nodeIds:[four,open,sb,decide,last,...pressure.folds],
  focusByNode:{[open]:'A6o',[sb]:'A9o',[decide]:'JJ',[last]:'TT','t11618-CO':'AJo'},
  intro:'千人賽剩 152 人。前五家棄牌。BTN 有 12bb，開到 2bb。小盲有 14bb，加到 4bb。你在大盲有 16bb，拿 6♠️6🔷，打算推到有效 14bb。',
  question:'只看 BTN 和小盲的範圍，算出兩家有 53% 會棄牌。前面五家早就棄了，為什麼再把他們算進來，反而只有約 50%？',
  feedback:'五家一共拿走十張牌。假設 UTG 會把拿到的每一手 AA 都拿去開池。看到他棄牌，還能假設他拿走的兩張是完全隨機的嗎？先看這個差別怎麼影響 BTN 拿到大牌的機率，再看 BTN 棄牌以後，小盲還剩下什麼。',
  transfer:'假設前五家不看底牌，每次輪到都直接棄牌。這時還有十張牌沒辦法發給 BTN 和小盲，該用 53% 還是 50%？',
  resolution:'回到接近 53%。五家都沒看牌就棄，拿走哪些牌完全隨機。對你來說，剩下每一組合法的 BTN 和小盲底牌都被等比例刪掉。真正改變分布的是前五家會看底牌決定棄不棄。',
  rule:'把前五家的棄牌算進來，大盲拿 66 推還是比拿 99 推更常直接贏。要判斷哪一手推回去更划算，還得看被跟注時能贏多少。',
  sections:[
    {title:'先找出兩個分母',paragraphs:[
      '你在大盲拿 66 推回去，先輪到 BTN，再輪到小盲。先把前五家棄牌的影響算進來。假設你遇到這個情況一萬次，約有 7,965 次 BTN 會棄牌。小盲就算在剩下的兩千多次全部棄牌，你還是得跟 BTN 攤牌。',
      '所以接著只看這 7,965 次。小盲在這裡有約 62.83% 棄牌。兩個比例相乘，一萬次裡大約 5,005 次，你能直接拿下底池。',
      '這裡用到的是小盲看見 BTN 棄牌以後的策略。小盲看到 BTN 跟到 12bb，還能棄多少牌，跟你能不能直接拿下底池是兩件事。'
    ],chart:chart('大盲拿 66，從 BTN 到小盲怎麼算？',()=>[
      ['BTN 先棄',finalRate('66','buttonFold')],['接著小盲棄',finalRate('66','smallAfterButton')],['兩家都棄',finalRate('66','bothLower')]],
      '第二列只看第一列發生的時候。第三列才是從大盲推回去開始算的機率，這裡已計入前五家的棄牌。','fold')},
    {title:'同樣是棄牌，UTG 拿 84o 和拿 AA 差在哪裡？',paragraphs:[
      '這桌 UTG 拿 84o 每次都棄牌，拿 AA 每次都會開池。看到他棄牌，你就可以排除他的 AA。再把其他 Ax 會開池的部分扣掉，留在棄牌範圍裡的 A 又更少了。',
      '沿著 UTG、UTG+1、LJ、HJ 和只剩 4bb 的 CO 一路做下去，十張牌都不能重複。最後拿剩下的牌發給 BTN 和小盲，再挑出他們願意開到 2bb、加到 4bb 的組合。',
      '拿 66，原本估計有 81.45% 能讓 BTN 棄牌，現在只剩 79.65%。BTN 棄牌之後，小盲棄牌也從 65.01% 降到 62.83%。兩邊各少大約兩個百分點，乘起來，兩家都棄少了將近三個百分點。'
    ],chart:chart('是只有 66 受到影響，還是 99 也一樣？',()=>compare.flatMap(h=>[
      [h+' · 只看兩家',foldBoth(h)],[h+' · 加前五家',finalRate(h,'bothLower')]]),
      '每手取 256 萬組前五家合法棄牌，再計算 BTN 和小盲所有能同時發出的手牌。沒有把其他位置的打法換成同一份範圍。','fold')},
    {title:'66 和 99 都少了三個百分點，差距卻還在',paragraphs:[
      '從 66 換成 99，兩家都棄的機率原本從約 53% 變成 51%。把前五家算進來，一樣是從約 50% 變成 48%。',
      '小盲拿 A9o 有一半左右會加到 4bb，遇到你推、BTN 棄牌，又會把 A9o 棄掉。你拿走兩張 9，還是會讓他少掉這些你希望他有的牌。這個差別沒有因為多算前五家就消失。',
      '再比較 44 和 55。如果只看兩家都棄的機會，44 會比 55 好。可是原解拿 55 比 44 更常推，還要看其他結果。'
    ],chart:chart('計入前五家棄牌後，這七手口袋對推回去有多常直接贏？',()=>series(pairs,h=>finalRate(h,'bothLower')),
      '圖中少數未列的回應都沒當成棄牌。即使全部視為棄牌，每列變化都不到 0.1 個百分點。抽樣的 95% 誤差半寬另計，各列小於 0.006 個百分點。','fold')},
    {title:'拿 TT 比 66 更值得推，靠的是哪一段？',paragraphs:[
      '拿 66，兩家都棄牌的機率約 50.05%。拿 TT 卻只有 49.73%。那 TT 推比棄牌多約 0.214 獎金 EV，怎麼比 66 的 0.094 多了一倍以上？',
      '小盲拿 TT，本來就有一部分加到 4bb 再跟注。你拿 66，如果被小盲的 TT 跟到，得想辦法反超。你自己拿 TT，小盲不容易再有 TT，真碰到了也多半平分。',
      '先把其他玩家的牌都放回去，單看小盲最後會跟的範圍。拿 TT 的勝率比拿 66 高了約 2.6 個百分點。至少在這一段，TT 能把比較高的點數變成實際的勝率。'
    ],chart:chart('單挑小盲的跟注範圍，哪一手的勝率比較高？',()=>series(edge,h=>versus(last,h,'C','eq')),
      '這張圖刻意只比小盲會跟注的牌。實際推的 EV 還受 BTN 跟注後單挑或三家一起攤牌的結果影響，不能單靠這三個數字反推。')},
    {title:'換成 KQo 和 AJo，先看哪一家差得多',paragraphs:[
      '拿 KQo，BTN 有約 84% 棄牌。換成 AJo，他還有約 81% 棄牌。看起來只差不到四個百分點。',
      '再看小盲。BTN 棄了以後，拿 KQo，小盲有約 67% 棄牌。拿 AJo，只剩約 63%。這次兩家的差距都對 KQo 有利，乘起來直接拿走底池的機會就差了將近六個百分點。',
      '實戰很難真的算出 56.71%。相對容易做到的是，先列出 BTN 會跟的 QQ、KK、AA 和 AK，再列小盲會加到 4bb 又棄掉的弱 Ax。你的 KQ 同時擋住前面好幾手強牌，又把後面那些弱 Ax 留下來，這才是這一桌適合拿 KQo 推的理由。'
    ],chart:chart('大盲拿這兩手牌，能分別讓誰棄牌？',()=>[
      ['BTN','buttonFold'],['小盲','smallAfterButton'],['兩家都棄','bothLower']
    ].flatMap(([label,key])=>high.slice(0,2).map(h=>[label+' · '+h,finalRate(h,key)])),
      '每兩列比較一次 KQo 和 AJo。第一組和最後一組都從大盲推回去開始算，中間一組只看 BTN 已經棄牌的牌局。','fold')},
  ],
};

const blindHands=['TT','AKs','KK','AJs'];
const three=(id,h)=>blindEquity.lines[id].hands[h].folded;
const smallTens={
  id:'bubble-button-small-tens',title:'小盲拿 TT，都是補 10bb，為什麼 BTN 跟了就得棄牌？',
  focus:'TT',holding:'TsTc',tags:[...tags,'主池','邊池','TT','AKs','KK','AJs'],
  pressurePreset:{id:'t11618',hero:6,villain:7,pressureMetric:'rp'},
  nodeIds:[last,both,open,sb,four,decide],
  focusByNode:{[open]:'QQ',[four]:'AKs',[decide]:'QQ'},
  intro:'千人賽剩 152 人。BTN 有 12bb，開到 2bb。你在小盲有 14bb，拿 T♠️T☘️ 加到 4bb。16bb 的大盲推到有效 14bb。現在先看 BTN 是棄牌，還是跟到 12bb。',
  question:'BTN 棄牌，你要補 10bb 爭 31bb。BTN 跟了，你一樣只要補 10bb，底池卻多了 10bb，怎麼這時反而不跟？',
  feedback:'BTN 跟進來，底池變大，同時也透露他拿到哪一段牌。就算你贏過大盲，拿到的是 41bb 還是只有 4bb，還得看你能不能贏過 BTN。',
  transfer:'如果 BTN 拿 JJ、AQs 甚至 AJs 都會跟進來，看到他跟注，哪一手比較有機會受惠，TT 還是 AKs？',
  resolution:'先分開看他多跟的是哪些牌。多出來的是 JJ，TT 被更大的口袋對壓制，AKs 還有兩張高牌。多出來的是 AQ、AJ，AKs 能壓制它們，TT 卻得躲兩張高牌。還要把大盲放進來，不能只根據 BTN 這一家的調整改成全部跟注。',
  rule:'有人跟進來，先把他多放的籌碼分到正確的底池，再看哪幾手牌會把錢放進來。自己贏過一家還能拿到多少，以及輸光有沒有可能先被淘汰，都會影響最後能不能跟。',
  sections:[
    {title:'先確認你真的會拿 TT 加到 4bb',paragraphs:[
      '小盲拿 TT，大約一半會加到 4bb、四成多直接推，還有少部分只跟到 2bb。先挑出你拿 TT 加到 4bb 的那一半，再假設大盲推回來。',
      '大盲推，BTN 棄牌，你的 TT 每次都跟。BTN 先跟到 12bb，TT 每次都棄。拿 AKs 也幾乎一樣。拿 KK 才不管 BTN 做了什麼都跟。',
      '很多人第一眼會注意到 BTN 多放進來的 10bb。先別急著算底池賠率，回頭想大盲看到你加到 4bb，會拿哪些牌推？'
    ],chart:chart('BTN 的決定，怎麼改變小盲跟到 14bb 的頻率？',()=>blindHands.slice(0,3).flatMap(h=>[
      [h+' · BTN 棄',rate(last,'C',h)],[h+' · BTN 跟',rate(both,'C',h)]]),
      '只看已經加到 4bb 的那部分手牌。AKs 在 BTN 跟進來後，只剩 0.01% 跟注。','call')},
    {title:'BTN 棄牌，大盲拿 66 推的那段還在',paragraphs:[
      '大盲推回來時，有機會讓你和 BTN 兩家都棄牌。所以他除了 AA、KK 和 AK，也會拿 66、77、KQo 這些牌推。你拿 TT，當然很希望他是拿 66 或 77。',
      'BTN 棄牌，他原本投入的 2bb 還留在底池。你跟注，兩盲各出 14bb，加上那 2bb 和前注 1bb，一共 31bb。你要再放 10bb，單看籌碼需要約 32% 勝率。',
      '把前五家和 BTN 已經棄掉的牌都考慮進去，TT 對大盲約有 55% 勝率。連 AJs 也有接近五成。不過別忘了，AJs 原本只有約 17% 會加到 4bb，不能把整手 AJs 都算進這裡。'
    ],chart:chart('BTN 棄牌後，假設小盲都跟，大盲和小盲單挑',()=>series(blindHands,h=>pc(three('F',h).main)),
      '圖中是小盲能分到的底池比例。每手模擬 400 萬次，平分各算一半。')},
    {title:'同一手牌，先把 BTN 勾進來，再讓他棄牌',paragraphs:[
      '原解 BTN 拿 QQ 每次都跟，跟了你就得把 TT 棄掉。為了看底池怎麼分，這裡先讓你拿 T♠️T☘️ 都跟注，大盲拿 A♠️K♠️。公共牌是 9❤️8♠️4☘️7🔷2♠️。先假設 BTN 沒跟，你的 TT 贏過 AK，可以拿走 31bb。',
      '現在讓 BTN 拿 Q❤️Q🔷 跟進來。你還是贏過大盲，但輸給了 BTN。三人各投入的 12bb 加前注，共 37bb 都歸 BTN。你只贏到兩盲各多放 2bb 的邊池，打完剩 4bb。',
      '再換一張翻牌，讓你中暗三條，這時才有機會把 41bb 全部拿走。試著在下面把 BTN 勾掉再加回來，看看哪一種牌面讓結果差最多。'
    ],potStudy:{id:four,calls:['BTN','SB'],holdings:{BTN:'QhQd',SB:'TsTc',BB:'AsKs'},boards:['9h8s4c7d2s','Th8s4c7d2s','Ah8s4c7d2s']}},
    {title:'贏過大盲的機會還有一半以上，能拿到的卻常常只有 4bb',paragraphs:[
      '原解 BTN 會跟注的牌，主要是 QQ 以上和 AK。JJ 只剩 0.15% 跟，AQs 也棄牌。這次 BTN 放進來的 10bb，比他一開始開到 2bb 代表的範圍強很多。',
      '假設你拿 TT 也跟。模擬下來，37bb 的主池你平均只能分到約 25%。邊池還能分到約 57%，但邊池只有 4bb。',
      '如果這手打了一百次，大約三十二次和剛才那副牌一樣，BTN 獨贏主池，你獨贏邊池。另有約四十二次讓你兩個池都沒分到。剩下的情況包括贏到主池，以及只分到一半邊池。'
    ],chart:chart('三家打光，從小盲拿 TT 看這一百次',()=>[
      ['主池平均份額','main'],['邊池平均份額','side'],['只贏 4bb','sideOnly'],['兩池都沒分到','zero']
    ].map(([label,k])=>[label,pc(three('C','TT')[k])]),
      '前兩列按籌碼計算，後兩列按牌局次數計算。約 32% 用的是所有牌局當分母。如果只看 BTN 獨贏主池的時候，你約有 63% 能獨贏邊池。')},
    {title:'先只算籌碼，TT 竟然還能跟',paragraphs:[
      '主池平均拿回 37 × 24.84%，約 9.19bb。邊池平均拿回 4 × 57.38%，約 2.30bb。加起來是 11.49bb。你只需要再補 10bb，所以只看籌碼，跟比棄牌還多約 1.49bb。',
      '換成 AKs，三家攤牌時自己獨贏主池的機會反而比較低，約 21%，TT 有約 25%。但 AKs 很常碰到另一手 AK，平分主池的機率有約 17%，TT 卻不到 1%。把這些平手算回去，AKs 的主池份額反而比 TT 高。',
      '這四手牌如果只算籌碼，連 AJs 都比棄牌稍好。可是這個比賽還沒進錢圈。'
    ],chart:chart('BTN 已經跟注，小盲跟到 14bb 比棄牌多幾 bb？',()=>series(blindHands,h=>{
      const {main,side}=three('C',h),{mainPot,sidePot}=blindEquity.lines.C;
      return +(main*mainPot+side*sidePot-10).toFixed(3);
    }),'假設四手牌都跟到底。依照原來各家打到這裡的範圍試算，不是把牌局改成 Chip EV 重新求解。',null,'bb')},
    {title:'你不跟，也有機會先看到 BTN 被淘汰',paragraphs:[
      '你棄牌，身後還有 10bb，BTN 已經全下。大盲只要贏了，BTN 就先被淘汰。你跟注卻有一種很不舒服的結果，BTN 贏主池、大盲贏邊池，你反而先出局。',
      '再看原解。TT 跟注比棄牌少約 1.80 獎金 EV，AKs 少約 0.87。面對這兩家的範圍，即使平均多拿回幾 bb，也還不夠補償失去 10bb 和失去等別人先出局的機會。',
      'KK 才能把主池平均份額提高到約 41%，連兩池都沒分到的機率也降到約 27%。你不需要把所有加到 4bb 的強牌都拿來跟第二家。這裡小盲最後留下來的，幾乎就只有 AA 跟 KK。'
    ],chart:chart('小盲最後補這 10bb，獎金 EV 比棄牌多多少？',()=>series(blindHands,h=>gap(both,h,'C','F')),
      '這張圖是原解的獎金 EV。前面的模擬採用有回應明細的 BTN 底牌，合計不到 0.03 組未列的部分已排除。',null,ev)},
  ],
};

const buttonHands=['AKs','AKo','QQ','JJ'],one=jam+'-F';
const compareButton=(id,h,k)=>pc(buttonEquity.lines[id].hands[h].folded[k]);
const overcall={
  id:'bubble-button-overcall',title:'兩盲都打到 14bb，BTN 拿 QQ 跟，為什麼連 AKs 都會棄牌？',
  focus:'AKs',holding:'AsKs',tags:[...tags.slice(0,-1),'3bet jam','跟注全下','AKs','QQ','AKo','JJ','邊池'],
  pressurePreset:{id:'t11618',hero:5,villain:6,pressureMetric:'rp'},
  nodeIds:[facing,one,open,sb,jam,four,decide],
  focusByNode:{[sb]:'AKo',[jam]:'TT',[four]:'KQo',[decide]:'AKo'},
  intro:'千人賽剩 152 人，CO 只剩 4bb，這手已經棄牌。你在 BTN 有 12bb，拿 A♠️K♠️ 開到 2bb。小盲推 14bb，大盲有 16bb。如果大盲棄牌，你每次都跟。',
  question:'大盲跟了。你沒分到主池就會出局。假如 QQ 和 AKs 出局的機會都約 52%，為什麼一手每次都跟，一手每次都棄？',
  feedback:'先看另外那 48% 發生什麼事。拿 QQ，沒出局通常代表你拿走主池。拿 AKs，有不少時候你只是跟另一手 AK 分了這一池。',
  transfer:'把前面的行動改成小盲加到 4bb，大盲推 14bb。現在也有兩家能打到 14bb，手上的 AKo 還該直接棄牌嗎？',
  resolution:'小盲只放了 4bb，還能棄牌，大盲也能拿 KQo、66 這些牌推。你不必每次都跟兩家攤牌。原解這次拿 AKo 約有 99% 跟，和剛才兩盲都已經放進 14bb 完全不同。',
  rule:'看到第二家也跟注全下，先扣掉自己贏不到的邊池。比較兩手出局率很接近的牌時，再把沒出局的部分分成獨贏和打平，看看自己到底能有多常拿走整個主池。',
  sections:[
    {title:'對小盲單挑能跟的四手牌，多一家就只剩一手',paragraphs:[
      '小盲看到你開到 2bb，會直接推 A9s、KQo、77。你拿 AKs 對這些牌打得不差，同樣的情況拿 AKo、QQ 或 JJ，原解也都跟。',
      '大盲面對全下，拿 AJs、TT 和 AK 都會跟，拿 KQo、KQs、77 則都棄牌。你現在知道他的牌至少和小盲推的那一段不太一樣。',
      '再輪回你，這四手牌只剩 QQ 會跟。明明多一家投入了 14bb，為什麼跟注範圍反而縮了這麼多？'
    ],chart:chart('小盲推 14bb，BTN 有多常跟到 12bb？',()=>buttonHands.flatMap(h=>[
      [h+' · 大盲棄',rate(one,'C',h)],[h+' · 大盲跟',rate(facing,'C',h)]]),
      '這四手已經用 2bb 開池。尤其 AKo，只有約 4.08 組走到這裡，不能當成全部十二組。','call')},
    {title:'先把你贏不到的 4bb 拿掉',paragraphs:[
      '你現在跟到底，只能跟到 12bb。小盲和大盲也各拿 12bb 出來，加上 1bb 前注，這 37bb 才是你能贏的。兩盲各多放的 2bb，只能由他們分。',
      '假設你拿 Q🔷Q☘️，小盲拿 A❤️K🔷，大盲拿 T♠️T❤️。翻出 6🔷5❤️4☘️9🔷8🔷，QQ 贏了主池，TT 拿走 4bb 邊池。你就算在這五張牌上拿著 AA，也不會多拿到那 4bb。',
      '所以你是補 10bb 爭 37bb。只看籌碼，拿到主池的 27% 左右就能打平。大盲若棄牌，反而要補同樣的 10bb 爭 26bb，需要 38.5%。'
    ],potStudy:{id:sb,calls:['BB','BTN'],holdings:{BTN:'QdQc',SB:'AhKd',BB:'TsTh'},boards:['6d5h4c9d8d','As8c4s2c3d','Tc9s8h7d3s']}},
    {title:'價格便宜了，勝率卻掉得更快',paragraphs:[
      '先想像只有小盲。你拿 AKs，他拿 AQo，你不用中牌也常常能贏。再讓大盲拿 TT 跟進來。如果五張牌都很小，壓制小盲的 AQ 已經不夠了，你還得想辦法打贏 TT。',
      '把原來兩盲的範圍都算進來，AKs 平均能分到的主池從約 68% 降到 42%。QQ 則從約 67% 降到 47%。一開始 AKs 稍微領先，三人攤牌時卻是 QQ 領先。',
      '不過你會發現，連 JJ 也還能分到約 39%。如果只靠剛才 27% 的底池賠率，四手都夠跟。要理解為什麼會棄牌，還得把主池怎麼分看得更細。'
    ],chart:chart('BTN 假設都跟到 12bb，平均能分到多少主池？',()=>buttonHands.flatMap(h=>[
      [h+' · 單挑',compareButton('F',h,'main')],[h+' · 三人',compareButton('C',h,'main')]]),
      '每手每種情況模擬 400 萬次。前五家棄牌有算，單挑時已經棄牌的大盲也有算。依實際平分人數分配主池。')},
    {title:'拿 AKs 沒出局，有四分之一左右是在平分',paragraphs:[
      '假設你拿原解會棄掉的 AKs 跟注。每一百次大約三十六次自己拿完主池、十二次跟別人分，剩下約五十二次出局。只看還有籌碼的四十八次，十二次就佔了四分之一。',
      '例如你拿 A♠️K♠️，小盲拿 A❤️K🔷，大盲拿 T♠️T❤️。翻出 A☘️8❤️4🔷2☘️7♠️，你和小盲平分 37bb，各拿 18.5bb。小盲另外還能贏 4bb 邊池，你沒有。',
      '換成 QQ，也是約五十二次出局，可是有四十六次獨贏。兩手沒出局的機會這麼近，最後能拿著 37bb 打下一手的機會，卻差了十個百分點左右。'
    ],chart:chart('大盲跟進來，BTN 的一百次跟注各怎麼結束？',()=>[
      ['獨贏','win'],['平分','split'],['出局','loss']
    ].flatMap(([label,k])=>['AKs','QQ'].map(h=>[h+' · '+label,compareButton('C',h,k)])),
      '每一列都從跟注的那一刻算。「平分」包含兩家平分和三家平分。這裡列的是發生次數，上一張才是平均分到的比例。')},
    {title:'大盲多跟這一筆，QQ 平均拿回來的籌碼幾乎沒少',paragraphs:[
      '大盲棄牌，你拿 QQ，平均從 26bb 拿回約 17.53bb。大盲跟進來，雖然勝率下降，主池卻變成 37bb，平均還是拿回約 17.48bb。兩個效果幾乎剛好抵銷。',
      '換成 AKs，從單挑平均拿回約 17.78bb，降到三人拿回約 15.54bb。扣掉現在還要投入的 10bb，兩手都賺籌碼，但這時已經差了將近 2bb。',
      '這也可以反過來看。拿 QQ 兩次平均拿回來的籌碼接近，有大盲跟進來，出局的機會卻從 32% 左右增加到 52%。所以多一個人跟注，即使對籌碼影響很小，對獎金仍可能差很多。'
    ],chart:chart('三家打光，跟注比棄牌平均多拿幾 bb？',()=>series(buttonHands,h=>{
      const {mainPot,hands}=buttonEquity.lines.C;
      return +(mainPot*hands[h].folded.main-10).toFixed(3);
    }),'只算可贏到的 37bb，扣掉最後補的 10bb。兩盲沿用原來的打法，假設 BTN 拿這四手牌都跟。',null,'bb')},
    {title:'你棄牌，兩盲也得把這手打完',paragraphs:[
      '你把 AKs 棄掉，不只留下了 10bb。小盲和大盲還是得攤牌，小盲輸掉會直接出局，大盲輸了只剩 2bb。對一個還沒進錢圈、手上有 10bb 的人來說，這兩種結果都有價值。',
      '在原解裡，跟 QQ 比棄牌多約 0.51 獎金 EV，跟 AKs 卻少約 0.20。QQ 比較常拿到整個主池是一個差別。另外，兩手擋住的牌也不一樣，會影響你棄牌後小盲有多常出局。只看自己的出局率，會漏掉這些差異。'
    ],chart:chart('兩盲都已經放進 14bb，BTN 再跟的獎金 EV',()=>series(buttonHands,h=>gap(facing,h,'C','F')),
      '以各自拿著這手底牌時的棄牌 EV 當基準。這是原解的行動差距，不是用前面的平均籌碼換算。',null,ev)},
    {title:'小盲如果只加到 4bb，情況就不同了',paragraphs:[
      '前面都一樣，但這次小盲加到 4bb，大盲推 14bb。你跟了，小盲還能棄牌。大盲也知道他可以同時打掉兩家，所以 66、KQo 都有機會推。',
      '你拿 AKo，現在約有 99% 會跟。可是 JJ 幾乎全部棄牌。AKo 不只在對上 KQo、AQo 時有機會壓制對手，也能擋掉一些小盲準備跟著打光的 AA、KK。',
      '兩個情況的最後一個加注都是 14bb。下次先看另一家到底已經放完 14bb，還是只放了 4bb，這會改變大盲願意推的牌，也會改變你能不能打成單挑。'
    ],chart:chart('同樣要跟到 12bb，小盲已經放了多少？',()=>['AKo','JJ'].flatMap(h=>[
      [h+' · 小盲 4bb',rate(decide,'C',h)],[h+' · 小盲 14bb',rate(facing,'C',h)]]),
      '前一列是小盲加到 4bb、大盲推。後一列是小盲直接推、大盲跟。','call')},
  ],
};

export const bubbleButtonCold=[sixes,kingQueen,bothFold,smallTens,overcall];
