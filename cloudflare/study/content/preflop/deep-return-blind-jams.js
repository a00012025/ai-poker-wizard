import {chart} from '../../lesson-chart.js';
import {equityWithout,percent} from '../core/defence-ranges.js';
import {byOpen,change,combinations,entered,focus,hero,offered,raiserNodes} from './deep-return-evidence.js';

const earlier=['br-c35-BB-UTG-RAI','br-c35-BB-UTG+1-RAI','br-c35-BB-LJ-RAI','br-c35-BB-HJ-RAI','br-c35-BB-CO-RAI'];
const deeper=['br-c40-BB-UTG-RAI','br-c40-BB-UTG+1-RAI','br-c40-BB-LJ-RAI','br-c40-BB-CO-RAI'];
const call=(ids,h)=>byOpen(ids,id=>change(id,h));
const pushed=ids=>byOpen(ids,id=>+(100*offered(id).freq).toFixed(4));
const beforeCards=(ids,h,r)=>byOpen(ids,id=>combinations(entered(id,h),r));
const tags=['3bet jam','跟注全下','BB','單挑權益'];

export const aceJack={
  id:'deep-return-ace-jack',title:'大盲直接推 35bb，UTG 的 AJs 可以跟，AQo 卻要棄？',
  focus:'AJs',holding:'AsJs',tags:[...tags,'35bb','AJs','AQo','UTG','CO'],
  nodeIds:[...earlier,...raiserNodes(earlier)],focusByNode:focus(raiserNodes(earlier),'AKo'),
  intro:'你在 UTG 拿 A♠️J♠️，開到 2.2bb。棄到大盲，他直接推 35bb。你也有 35bb，最後這個決定就在你手上。',
  question:'把 J♠️ 換成 Q🔷，踢腳大了一級，跟注是不是更舒服？從 UTG 換成 CO 開池，你的答案會改嗎？',
  feedback:'UTG 拿 AJs 跟注比棄牌多約 0.79bb，AQo 卻少約 1.10bb。換成 CO，兩手都跟，這次換 AQo 領先。先算大盲推的這筆錢從哪裡來。',
  sections:[
    {title:'跟完是 71.5bb，少了半個盲',paragraphs:[
      '大盲推到 35bb，裡面已經有他下的 1bb。加上你放的 2.2bb、小盲棄牌留下的 0.5bb，以及 1bb 前注，輪到你時是 38.7bb。',
      '你再跟 32.8bb，最後底池 71.5bb，打平要約 45.87% 權益。如果改成小盲推、大盲棄，留下的就是 1bb，底池才會有 72bb。兩次對方都推 35bb，門檻仍然不同。',
      '先固定大盲推。從 UTG 一路換到 CO，你拿 AJs 五次都開到 2.2bb，也都願意跟注全下。到 UTG+1 比 UTG 多賺一些，移到 LJ 反而又少了一點。'
    ],chart:chart('大盲推到 35bb，開池者的 AJs 跟注比棄牌多賺多少？',()=>call(earlier,'AJs'),
      '每次都用還要再跟的 32.8bb 算收益。LJ 約多 0.81bb，和 UTG 接近，沒有一路往後就越來越高。','call','bb')},
    {title:'換成 AQo，第一個明顯能跟的位置在哪裡？',paragraphs:[
      'UTG 拿 AQo 跟注少約 1.10bb。到 UTG+1 已經只差約 0.006bb，原解 42% 跟。LJ 則約多 0.008bb，每次都跟。兩個位置差在打平門檻附近，比例相差很大，EV 差得很小。',
      '到 HJ 才明顯跨過去，AQo 跟注多約 2.53bb。這次甚至比 AJs 的 1.92bb 更好。CO 的差距又拉得更大，兩手之間差了約 3.74bb。'
    ],chart:chart('同一個全下價格，AQo 跟注相對棄牌的 EV',()=>call(earlier,'AQo'),
      'UTG+1 與 LJ 一負一正，兩個跟注都離打平不到 0.01bb。要找差距明顯的反例，先比較 UTG 和 CO。','call','bb')},
    {title:'排在最前面的案例，有多常真的碰到？',paragraphs:[
      '大盲對 UTG 直接推只有 0.1282%，而且這已經先假設 UTG 開到 2.2bb、其他人棄到大盲。他平常還能跟注或加到 8.8bb。',
      '同樣是大盲，對 CO 推約 4.15%。原解對兩次全下的反應可以比較，但不能把第一桌當成對手三不五時就推 35bb 的做法。',
      '固定你拿 AJs，依大盲各手牌直接推的頻率加權，對 UTG 只剩約 1.41 組，對 CO 約 48 組。第一個範圍裡，零點幾組就占很大比重。'
    ],chart:chart('已棄到大盲，他對各開池位置有多常直接推？',()=>pushed(earlier),
      '分母只算大盲面對該位置開池、其餘人都棄牌的次數。先看這一步，才能判斷多值得花時間練。','jam')},
    {title:'擋到的 AKo 一樣多，對它的權益卻不同',paragraphs:[
      '拿 A♠️J♠️ 或 A♠️Q🔷，大盲的 AKo 都剩九組。對 UTG，他拿 AKo 有一部分只加到 8.8bb，走直接全下的約 0.54 組。你兩手都被壓踢腳，換成 Q 也還是輸給 K。',
      '把大盲的 AKo 固定住，只估兩家平均能分回多少底池。AJs 約有 30.13% 權益，AQo 只有約 25.51%。AJs 可以靠兩張底牌做同花，大盲的高踢腳未必撐到河牌。',
      '遇到大盲的 TT 也有類似差別。兩手都握著兩張高牌，AJs 約有 45.95% 權益，AQo 約 42.99%。對 UTG，這批 TT 和 AKo 加起來約 1.08 組，占了大部分全下牌。'
    ],chart:chart('你拿 AJs，大盲有多少組 AKo 直接推 35bb？',()=>beforeCards(earlier,'AJs','AKo'),
      '換成 AQo，每列的 AKo 組數相同。最後一列是零，表示大盲對 CO 沒用 AKo 直接推，不能推論他棄掉了這手牌。',null,' 組')},
    {title:'把剩下的牌也算回來',paragraphs:[
      '只看兩家底牌，UTG 拿 AJs 估計有 46.24% 權益，AQo 約 43.27%，剛好落在 45.87% 的兩側。到 HJ，AQo 小幅超過 AJs，CO 的 AQo 甚至有約 54%。',
      '在 LJ，AQo 這種估法只有約 45.04%，原解跟注卻比棄牌多 0.008bb。試算沒有根據前面幾家的棄牌調整底牌和公共牌，手牌比例也有四捨五入。差在門檻附近，不適合用單挑近似值推翻原解。',
      '回到 UTG，KQs 雖然也同花，跟注卻虧約 2.58bb。面對大盲的 A2o，AJs 約有 74% 勝率，KQs 只剩約 46%。同花能提高勝率，手上的 A 則決定自己能不能靠踢腳領先 A2o。'
    ],chart:chart('原開池者拿 AJs 或 AQo，對大盲這次全下的單挑權益',()=>
      earlier.flatMap(id=>['AJs','AQo'].map(h=>[hero(id)+' '+h,percent(entered(id,h).eq)])),
      '每一種對戰抽樣 25 萬次，平手各半。兩手的優劣在 HJ 換邊，不能把 UTG 看到的同花優勢套到所有位置。')},
    {title:'CO 多碰到的 AJo，哪一手更喜歡？',paragraphs:[
      '大盲對 CO 多推了 AJo。你拿 A♠️J♠️，能和你同時出現的 AJo 有六組，按全下比例加權剩約 3.84 組。你們的點數相同，很常平分，AJs 對它約有 52.51% 權益。',
      '換成 A♠️Q🔷，你不再擋 J，大盲的 AJo 從六組回到九組，約有 5.76 組直接推。這次你換成踢腳領先的一方，平均分到約 73.88% 的底池。',
      '大盲還有約 6.68 組 AQo 會對你的 AJs 推。拿 AJs 遇到 AQo，你的 J 踢腳落後。換成 AQo，兩家就常常平分底池。這些改變一起看，才能解釋為什麼換成 CO 會顛倒過來。'
    ],chart:chart('你拿 AJs，大盲直接推的牌裡有幾組 AJo？',()=>beforeCards(earlier,'AJs','AJo'),
      '前四個位置都沒碰到這批 AJo。CO 拿 AQo 時，對方反而能有更多被你壓住踢腳的 AJo。',null,' 組')}
  ],
  transfer:'回到 UTG，AJs 能跟，光靠同花就夠了嗎？換成 K♠️Q♠️，兩張都是大牌也同花，能跟嗎？',
  resolution:'不能。KQs 跟比棄牌少約 2.58bb。對大盲的 A2o，AJs 平均分到約 74%，KQs 卻只有約 46%。有沒有一張 A 也改變你能贏哪些牌。',
  rule:'比較同花與踢腳時，先挑兩手底牌都會碰到的對手，再看換了點數後額外出現或消失的牌。最後把每一種按實際組數加權。'
};

export const queenJack={
  id:'deep-return-queen-jack',title:'40bb 的 KQs，少碰到半組 QJs，權益能差多少？',
  focus:'KQs',holding:'KsQs',tags:[...tags,'40bb','KQs','QJs','AJs','UTG','CO'],
  nodeIds:[...deeper,...raiserNodes(deeper)],focusByNode:focus(raiserNodes(deeper),'QJs'),
  intro:'你在 UTG 拿 K♠️Q♠️ 開到 2.3bb，其他人都棄牌，大盲把 40bb 一次推完。跟注要再補 37.7bb。你心想，這桌大盲肯拿同花連張推，我是不是該抓他？',
  question:'換到 UTG+1 拿同一手牌，還是面對大盲推 40bb。起手範圍可以開得更寬，這次就更能跟嗎？',
  feedback:'UTG 的 KQs 跟注只少約 0.07bb，換到 UTG+1 卻少約 3.92bb。少碰到的那幾組牌，恰好是最希望他拿來推的牌。',
  sections:[
    {title:'四次都要補 37.7bb，哪兩次最難跟？',paragraphs:[
      '你跟完，兩家各出 40bb，還有小盲 0.5bb 和 1bb 前注，一共 81.5bb。跟注要分回 37.7bb，打平需要約 46.26% 權益。',
      'UTG 的 KQs 原解只跟 3.5%。到了 CO 跟 39.5%，兩次跟或棄的 EV 卻都很接近。夾在中間的 UTG+1 和 LJ 一次都不跟，差距都在 3bb 以上。'
    ],chart:chart('開到 2.3bb 後遇到大盲全下，KQs 跟注相對棄牌的 EV',()=>call(deeper,'KQs'),
      '先按跟錯要損失多少來分。UTG+1 和 LJ 值得練習棄牌，另外兩桌很難單靠記一個跟注比例改善多少 EV。','call','bb')},
    {title:'想抓大盲之前，先問他多常推',paragraphs:[
      '棄到大盲，他對 UTG 只有約 0.13% 直接全下。若他有一千次機會回應這種開池，平均才推一兩次。他拿 AKo 有 93% 加到 9.2bb，只有 7% 推到 40bb。',
      '換成對 UTG+1，AKo 也只推 9%。這兩桌真正走到底的牌很少，混入一種手牌就能大幅改變你看到的對手。別把這裡的結果套給常拿 AK 和大對子推 40bb 的人。'
    ],chart:chart('輪到大盲決定，對各開池位置直接推 40bb 的比例',()=>pushed(deeper),
      '這一步還沒指定你的 KQs。大盲對 CO 推得較多，對 UTG 與 UTG+1 都不到 0.25%。','jam')},
    {title:'他說有時會推 QJs，究竟算幾組？',paragraphs:[
      '先固定你拿 K♠️Q♠️。大盲不能拿黑桃的 QJs，剩紅心、方塊和梅花三組。對 UTG 他拿這手牌有 84% 跟注，16% 推。三組乘上 16%，就是 0.48 組。',
      'AKo 原有十二組，你拿走一張 K，剩九組，其中 7% 推，算進來 0.63 組。TT 與 JJ 各有六組，分別只推 4% 和 1%，合計也只有 0.30 組。',
      '加總後只有 1.41 組，QJs 已占約三分之一。你對這手牌的踢腳領先，平均分到約 70.69% 的底池。反過來碰到 AKo，對方的 A 壓著你的 Q，只剩約 29.76%。'
    ],chart:chart('UTG 拿 KQs，大盲直接全下的四種牌各剩幾組？',()=>
      entered(deeper[0],'KQs').kept.map(({name,w})=>[name,+w.toFixed(3)]),
      'TT 和 JJ 都比 QJs 多三組原始組合，但兩手加起來也沒有 QJs 常出現在這次全下裡。',null,' 組')},
    {title:'假設他拿 QJs 全部改跟 2.3bb',paragraphs:[
      '先讓大盲的其他牌照舊，只把 QJs 原來推的部分改成跟注。你面對全下時就只會看到 AKo、TT 和 JJ。裡面超過三分之二是 AKo。',
      '只看兩家底牌，KQs 對原本的全下範圍估計有 47.20% 權益。拿掉 QJs 後只剩約 35.08%。前後同樣要補 37.7bb，後者離 46.26% 的門檻遠得多。',
      '原本試算略高於門檻，完整牌局的跟注 EV 卻略低於棄牌。這裡用兩手牌之間各抽樣 25 萬次的結果加權，沒根據先前的棄牌調整底牌和公共牌，也會受小比例取整影響。這項練習讓你看出，跟注的理由有多依賴對方推 QJs。'
    ],chart:chart('大盲改拿 QJs 平跟，UTG 的 KQs 對全下還有多少單挑權益？',()=>{
      const g=entered(deeper[0],'KQs');
      return [['原本的全下範圍',percent(g.eq)],['QJs 不再推',equityWithout(g,['QJs'])]];
    },'兩列都只看大盲已經推的時候。改動後推得更少，留下來的牌也更難打。這是單手假設，沒有重算雙方策略。')},
    {title:'換到 UTG+1，剛才的假設會成真嗎？',paragraphs:[
      '大盲對 UTG+1 的確拿 QJs 全部平跟。不過 TT 現在推了 1.02 組，AKo 有 0.81 組，還有約 0.53 組 A2o、0.38 組 A5o。只換 QJs 的練習沒有算到這些。',
      'KQs 遇到兩種小 A 都只有約 45% 至 46% 權益。能多遇到幾組小 A，仍不如遇到 QJs。加上 AKo 的劣勢，整體只回到 41.11%。',
      '再看 CO。大盲還是拿 QJs 平跟，這回卻有約 1.17 組 KTo 和 0.32 組 KJo 推，KQs 又能靠踢腳贏一批牌。對手拿來推的口袋對也變了，這次有 22 和 33，卻沒有 TT。'
    ],chart:chart('KQs 對各桌實際全下範圍的單挑權益',()=>byOpen(deeper,id=>percent(entered(id,'KQs').eq)),
      '後三桌都沒有 QJs 推。要看有沒有別的牌能提供同樣的優勢，不能只憑一手 QJs 決定跟不跟。')},
    {title:'對手多拿小 A 推，換哪手來跟？',paragraphs:[
      '換成 A♠️J♠️，對 A2o 和 A5o 都能靠踢腳領先。你還拿走一張 A，AKo 一樣只剩九組。對 UTG+1 這桌而言，兩種小 A 現在是很想碰到的牌。',
      '同樣補 37.7bb，UTG+1 拿 AJs 跟注多約 2bb，拿 KQs 卻少約 3.92bb。回到 UTG，大盲剛好沒拿那兩種小 A 推，兩手跟注都在打平附近。'
    ],chart:chart('開池者改拿 AJs，跟注大盲全下比棄牌多賺多少？',()=>call(deeper,'AJs'),
      '後三桌 AJs 都能明確跟注。UTG 只跟 19%，這桌的大盲還留著少量的 QJs，和另外三桌給你的機會不同。','call','bb')}
  ],
  transfer:'朋友只告訴你，大盲拿 QJs 從來不推。你能直接把 CO 的 KQs 權益也改成約 35% 嗎？',
  resolution:'不能。35.08% 是保留大盲對 UTG 的 AKo、TT、JJ 後才算出來的。大盲對 CO 本來就不拿 QJs 推，照這個條件沒移除任何牌。',
  rule:'先看一手牌占全下的多少，再看拿掉它後由哪些牌主導。換位置要重數整個範圍，不能只追著那手牌走。'
};
