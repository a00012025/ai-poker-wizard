import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity} from '../../reply-equity.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision} from '../../suit-decisions.js';
import {fixedReply} from './turn-responses.js';
import {pct as frequency} from '../../frequency.js';
import {faces,gain,mass,pct,range,rate,round} from './seated-evidence.js';
import {barrels,buttonFlops,buttonPrices,secondPrice,stabs} from './ace-four-lines.js';

const [short,deep]=barrels,aces=['AhJd','AhQd','AdKs'];
const withAce=read=>faces(aces,c=>read(replyEquity(secondPrice,c)));
const barrel=dealLesson(deep,aces[0],[secondPrice,short,...buttonFlops,...buttonPrices],{
  id:'ace-four-barrel',title:'都拿頂對，AJ、AQ、AK 打小注，差別藏在哪一段？',
  tags:['Chip EV','SRP','50bb','80bb','UTG','BTN','轉牌','第二槍','頂對','踢腳'],
  replyStudy:{id:secondPrice,combo:aces[0]},
  holding:'AhJd',
  intro:'80bb，UTG 拿 A❤️J🔷 開到 2.3bb，BTN 跟。翻牌 A♠️7🔷2☘️，UTG 打 2.35bb，BTN 跟。轉牌 4❤️，底池 11.8bb。',
  question:'如果打 3.9bb，手上的 J 換成 Q 或 K，碰到跟注和加注時的差別一樣大嗎？',
  feedback:'三手頂對打這一注，遇到加注都有約 54% 的攤牌權益。碰到跟注卻差了將近 14%。把這兩批對手拆開，就能看出這張踢腳到底在贏誰。',
  sections:[
    {title:'先把 50bb 和 80bb 的 AK 放在一起',paragraphs:[
      '同樣翻牌打 2.35bb 被跟，兩桌轉牌都還能在 11.8bb 裡打 14.75bb。50bb 時，UTG 拿 AKo 超過一半會用這筆超池下注。換成 80bb，降到約 14%。',
      '先看打完還能怎麼下注。這筆被跟，河牌底池 41.3bb。從 50bb 開始，只剩 30.6bb。從 80bb 開始，還有 60.6bb。拿一對 AK，接下來可以輸贏的金額多了整整 30bb。',
      '原解 80bb 有一部分 AK 改打 6.5bb 和 9.8bb，過牌也變多。至於 AJo，兩桌都很少把底池直接打到 41.3bb。兩手都是一對 A，哪一類牌跟注，會讓它們的價值差這麼多？'
    ],chart:chart('UTG 的 AKo，這幾個轉牌尺寸各用了多少？',()=>barrels.flatMap(id=>[
      [nodes[id].depth+'bb 打 14.75',frequency(id,a=>a.code==='R14.75','AKo')],
      [nodes[id].depth+'bb 打 6.5 或 9.8',frequency(id,a=>['R6.5','R9.8'].includes(a.code),'AKo')]
    ]),'兩桌都能選圖上的三個價格。翻牌 BTN 跟注的牌和兩家剩下的錢也跟著變了。','raise')},
    {title:'回到 80bb，先固定 3.9bb',paragraphs:[
      'UTG 這次拿 A❤️J🔷。先把 BTN 所有會拿這兩張牌的組合排除，再看他的選擇。大約 28% 棄牌、59% 跟注、13% 加注。換成 A❤️Q🔷 和 A🔷K♠️，每一項都只差不到 1%。',
      '想一下如果自己在 BTN，拿 A☘️T☘️ 呢？面對這個大小約 96% 會跟。拿 A☘️Q☘️ 更接近每次都跟注。UTG 的三手頂對都在向 AT 收費，輪到 AQ，情況就不同了。',
      '底下先選 A☘️Q☘️，讓河牌發一張 9。AJ 輸，AQ 平分，AK 贏。試著再發一張 J，看看原本落後的那手怎麼變。'
    ],chart:chart('先只看頻率，打 3.9bb 後 BTN 跟注的比例',()=>withAce(r=>pct(r.call.share)),
      '換踢腳會移除不同花色和點數，這三次被跟的機會卻都在 59% 附近。','call'),
    riverStudy:{board:'As7d2c4h',seats:['UTG','BTN'],hands:[aces,['AcQc','AcTc','4d4c']],initial:'9d'}},
    {title:'只算雙方在轉牌投入的籌碼，這手牌能多賺多少？',paragraphs:[
      '剛才只看兩手。現在把所有真的會跟的牌都放回來。除了各種 A，還有些口袋對。像 9♠️9🔷，面對小注約 97% 會跟注，三手頂對都希望這些牌繼續跟注。',
      '假設拿 AJ，對方跟的那一刻起河牌都過。原本的底池先放一旁，只算兩家多放進去的 7.8bb。對跟注範圍有 73.1% 的權益，可以分回約 5.70bb。扣掉自己打的 3.9bb，還多 1.80bb。',
      '乘上約 59% 的跟注機率，這一項給 AJ 約 1.07bb。AQ 約 1.44bb，AK 約 1.72bb。踢腳越大，對面那一批願意跟注 3.9bb 的 A 裡面，現在輸給你的也越多。'
    ],chart:chart('UTG 打 3.9bb 被跟，對這一段的攤牌權益',()=>withAce(r=>pct(r.call.equity)),
      '拿 AJ，遇到 AQ 和 AK 都還得追。換成 AK，對面所有踢腳較小的頂對，目前都落後你。')},
    {title:'換成面對加注，為什麼 AK 沒比較好？',paragraphs:[
      '把對手換成 4🔷4☘️，剛才三組頂對都一張贏的河牌也沒有。就算再發一張 A，三條 A 看起來很漂亮，對面已經是 4 葫蘆帶 A。BTN 拿這組 44 幾乎每次都加注，最常加到 27.4bb。',
      '換成 BTN 拿 8♠️7♠️，這組牌也有一半左右加注。河牌三張 8、兩張 7 能反超。你的踢腳換成 J、Q、K，還是要閃一樣的五張。',
      '這就是極化範圍常見的現象。加注那邊有很強的價值牌，也有現在還輸給頂對、想讓一些牌棄牌的組合。原本最會分出 AJ 和 AK 強弱的 A☘️Q☘️，幾乎都走到跟注那邊。'
    ],chart:chart('改看所有加注，UTG 的頂對各剩多少攤牌權益？',()=>withAce(r=>pct(r.raise.equity)),
      '含各種加注尺寸。面對其中一個尺寸要跟注多少，以及河牌能不能實現權益，還要分開算。')},
    {title:'小注收費，還是乾脆過牌？',paragraphs:[
      '回頭看剛才的 1.07bb。那只是假設雙方過到攤牌時，對方跟了這筆錢，兩人追加投入的那一段。實際打牌，UTG 過牌後 BTN 還能自己下注。現在打 3.9bb，也有可能被抬到 27.4bb。',
      '所以最後要把各個選擇的完整 EV 放在一起。這組 AJ 約六成先過，四分之一打 3.9bb。若一律拿去打 14.75bb，EV 比過牌少約 0.09bb。換成 AK，兩個行動就很接近。',
      '這裡實際查到的是 BTN 面對 3.9bb 的回應。AK 多贏了哪些跟注，可以逐手看。若把價格改成 14.75bb，對方還願不願意拿 AT 跟，不能把小注的跟注率直接套過去。'
    ],chart:chart('UTG 打 14.75bb 的 EV 減掉過牌 EV',()=>faces(aces,c=>gain(deep,c,'R14.75','X',3)),
      'AQ 落在兩者之間。兩個行動只差幾個千分之一個大盲時，留意求解精度。','raise','bb')}
  ],
  transfer:'如果對手拿 AQ 也喜歡加注，你比較擔心 AJ 還是 AK？',
  resolution:'AJ 遇到的加注多了會壓住自己的頂對，AK 卻多了可以贏的頂對。若只是把同一批 AQ 從跟注移到加注，兩手在跟注那邊的變化還會反過來。要先弄清楚對手把哪一手搬了過來。',
  rule:'拿頂對想向較弱的牌收費，把對手可能跟和可能加注的牌分兩排。換一張踢腳，找出哪些牌從贏變輸、從輸變贏，就知道差別會先出現在哪裡。'
});

const [checked50,checked80]=stabs;
const seven='8s7s',eights='8h8d',set='4d4c',top='AcKs';
const big=(id,c)=>rate(id,c,'R23.6');
const twice=checked80+'-vs-R23p6';
const afterCheck=dealLesson(checked80,seven,[checked50,twice,...barrels,...buttonPrices],{
  id:'ace-four-check',title:'UTG 過牌，BTN 的 87 為什麼會打兩倍池？',
  tags:['Chip EV','50bb','80bb','UTG','BTN','SRP','轉牌','超池下注','87s','88','阻擋'],
  replyStudy:{id:twice,combo:seven},
  focusByNode:{[short]:'AKo',[deep]:'AKo',[twice]:'99'},
  holding:'8s7s',
  intro:'BTN 拿 8♠️7♠️，跟 UTG 開到 2.3bb。翻牌 A♠️7🔷2☘️，跟了 2.35bb。轉牌 4❤️，這次 UTG 過牌。底池 11.8bb。',
  question:'你現在有一對 7。打 23.6bb 想拿哪手牌的錢？換成一對 8，還要不要用同樣的大小？',
  feedback:'80bb，這組 87 約三成打兩倍池。8❤️8🔷 卻幾乎都過牌。先找出真的想打兩倍池收費的手牌，再回來看這一對 7 能替你做什麼。',
  sections:[
    {title:'先把手上換成 4🔷4☘️',paragraphs:[
      '拿口袋 4，翻牌只有一對，還得擔心兩張高牌。面對 UTG 的 2.35bb，這組牌在 50bb 和 80bb 都有八成以上選擇跟。轉牌剛好中三條，還看到 UTG 過牌。',
      '這時兩桌的暗三條 4 對上對手都約有 95% 的攤牌權益。50bb 有九成打 14.75bb，80bb 則有一半左右打到 23.6bb。先算同一筆 14.75bb，下一街還要放多少錢進去。',
      '50bb 這桌，UTG 跟了 14.75bb，河牌 BTN 推剩下的 30.6bb，約是底池的 75%。80bb 這桌若也打 14.75bb 被跟，河牌要推就接近一倍半池。想讓河牌全下更容易被跟注，BTN 可以考慮轉牌先打大一點。'
    ],chart:chart('BTN 拿 4🔷4☘️ 中暗三條，各打多大？',()=>stabs.flatMap(id=>[
      [nodes[id].depth+'bb 打 14.75',rate(id,set,'R14.75')],[nodes[id].depth+'bb 打 23.6',big(id,set)]
    ]),'兩桌都能選 23.6bb。80bb 這兩個大小的 EV 只差約 0.01bb，混合比例不需要硬背。','raise')},
    {title:'BTN 拿一對 A，也想打到河牌全下嗎？',paragraphs:[
      '80bb，如果先打 23.6bb 被跟，河牌底池就有 59bb，還能推 51.75bb，約 88% 的底池。跟注轉牌下注的人，下一街仍然可能要做一個大決定。',
      '拿 A☘️K♠️，兩桌都還有九成以上的攤牌權益。可是 50bb 直接過的比例只有 1.5%，到了 80bb 卻有 35%。上面剛看到暗三條把一部分錢提早收，換成頂對，反而更願意把底池留小。',
      '因為這手牌最希望收到的，有一部分是 AQ、AJ 或其他只能考慮跟注一兩次的牌。底池越大越要問，對手還願不願意拿這些比你小的牌繼續？同樣的兩倍池，不能把暗三條的理由全部搬過來。'
    ],chart:chart('80bb，UTG 過牌後，BTN 這幾手多常打兩倍池？',()=>faces([set,top,seven,eights],c=>big(checked80,c)),
      '兩倍池裡有一對 7，還比這組頂對頂踢腳多。先把想向較弱牌收費的牌和想打掉的牌分開。','raise')},
    {title:'拿一對 7，會比拿一對 8 更想打掉 99',paragraphs:[
      '假設 UTG 拿 9♠️9🔷。你拿 8❤️8🔷，河牌只剩兩張 8 可以反超。你拿 8♠️7♠️，另外三張 8 能中兩對，兩張 7 能中三條，反而有五張。',
      '這一點也適用於 AJ。他現在已經有一對 A，仍然可能被那五張牌反超。可是如果他有 A❤️A☘️，發 7 會讓他拿到葫蘆，發 8 也超不過他的三條。這時兩手都沒有一張能贏。',
      '再回頭看 UTG 的過牌。80bb 時 88 到 KK 占約 24%，還保留兩對以上約 4%。想用 87 打大，有一整群比自己強、卻很難願意跟注兩倍池的口袋對，同時也要擔心對手真的有三條。'
    ],riverStudy:{board:'As7d2c4h',seats:['BTN','UTG'],hands:[[seven,eights],['9s9d','AhJd','AhAc']],initial:'7h'}},
    {title:'自己拿走一張 7，對面少了多少暗三條？',paragraphs:[
      '牌面有 7🔷。你拿 88，對方還能拿黑桃、紅心、梅花，兩兩搭配共三組 77。換成 8♠️7♠️，就只剩紅心搭梅花。',
      '真的打到這裡，UTG 不會拿每一組 77 都先打翻牌再過轉牌。把這兩個選擇乘回去，原本約 0.555 組，拿著這張 7 時只剩約 0.223 組。',
      '這就是這張 7 的阻擋效應。給對手的暗三條變少，自己落後 AJ 時還能追五張。拿 88，兩個條件都不一樣。還要留意，87 和 88 都會擋到對方的一部分 88。拿兩張 8 時，對面更只剩一種 88 的花色搭配。'
    ],chart:chart('80bb，排除 BTN 的兩張牌，UTG 過牌的 77 還有幾組？',()=>faces([eights,seven],c=>
      round(mass(range(checked80,c).filter(r=>r.key==='77')),3)),
      '這裡保留了各種花色走到轉牌的機率。所以 77 從三種花色搭配剩一種，加權後未必剛好剩三分之一。',null,' 組')},
    {title:'把對方的牌全部放回來，哪一手比較常贏？',paragraphs:[
      '只看現在的牌力，88 贏過 87。但把 UTG 全部過牌放回去，這組 87 的攤牌權益反而略高，約 43.5%，88 約 41.4%。剛才多出的反超機會和擋掉的強牌，都已經反映在權益裡。',
      '80bb，這組 87 打兩倍池跟過牌的 EV 差不到 0.01bb。換成 88，用同一個尺寸會少拿約 0.75bb。過牌時兩手都有機會贏，真正把它們拉開的是底池放大以後的結果。',
      '50bb 時，這組 87 仍有約 19% 打 14.75bb，卻幾乎從不用兩倍池。深度改變時，先回頭找剛才 44 想收費的大小，再決定要拿哪些還能追的牌一起打。'
    ],chart:chart('80bb，打兩倍池的 EV 減去過牌 EV',()=>faces([set,top,seven,eights],c=>gain(checked80,c,'R23.6','X')),
      '8❤️8🔷 沒有選 23.6bb，這一列用來檢查改打大注的代價。輪到 UTG 面對這個尺寸，不能再把這手 88 放進對手的下注範圍。','raise','bb')},
    {title:'打兩倍池，UTG 從哪一對開始捨得跟？',paragraphs:[
      '回到 80bb。你拿 8♠️7♠️ 打 23.6bb。UTG 眼前有 35.4bb，若跟就有 59bb。單看價格要拿回四成，下一街你還能推 51.75bb。',
      '先看 99。UTG 打過翻牌又在轉牌過牌，大約有 3.69 組 99 留到這裡，遇到兩倍池棄掉約 3.66 組。從 88 算到 QQ，約 13.19 組裡有 13.15 組會棄。光是這批牌，你現在就一手都贏不了。',
      '換成 KK，棄牌率才降到約 61%。AK 則連百分之一都棄不到。這是你用一對 7 下注能打掉的牌和還得追的牌之間，最明顯的一段落差。'
    ],chart:chart('扣掉 8♠️7♠️，UTG 面對 23.6bb 各有多常棄牌？',()=>['99','QQ','KK','AK'].map(k=>
      [k,pct(fixedReply(twice,seven,c=>handClass(c).startsWith(k)).fold.share)]),
      '只看各手牌已經走到這一步的花色組合。第一次下注 2.35bb 和轉牌過牌的頻率都算在裡面。','fold')},
    {title:'能讓七成的牌棄掉，為什麼還要過牌？',paragraphs:[
      '固定這手 87，UTG 約 72.73% 棄牌。假設對手只要繼續你就輸掉這次的下注。棄牌時贏 11.8bb，其他時候虧 23.6bb，平均還能賺約 2.15bb。看起來很值得打。',
      '但你有位置，過牌就能看河牌。把之後還能贏的籌碼算進去，過牌已經值 4.75bb。若只靠他棄牌就要贏過這個選擇，棄牌率得超過 80%。',
      '好在有人跟也沒讓你每次都輸。只留 UTG 願意跟 23.6bb 的牌，直接發完河牌，87 平均還能分到約 9.36%。原解連河牌再下注也算進去，打兩倍池只比過牌多約 0.006bb。兩個動作都常用，不必靠這點差距決定每次都打。'
    ],chart:chart('8♠️7♠️ 從轉牌開始，各種算法平均能拿回幾 bb？',()=>{
      const n=nodes[checked80],f=replyEquity(twice,seven).fold.share,bet=nodes[twice].pot-n.pot;
      const {ev}=suitDecision(checked80,seven);
      return [['只靠棄牌',round(f*n.pot-(1-f)*bet,4)],...['X','R23.6'].map((code,i)=>
        [i?'原解打兩倍池':'原解過牌',round(ev[n.actions.findIndex(a=>a.code===code)],4)])];
    },'第一列假設對手一繼續你就虧 23.6bb，先看單靠對方棄牌能賺多少。後兩列才是同一手牌在原解的收益。',null,'bb')}
  ],
  transfer:'如果對手拿 77 翻牌就一定過，87 還能靠擋住 77 來解釋嗎？',
  resolution:'不能。翻牌他已經打了 2.35bb，照這個假設，剩下三張 7 也湊不出一組走到這裡的 77。不過，對上一樣的 A❤️J🔷，87 那五張可以反超的河牌仍然成立。',
  rule:'遇到深碼超池下注，先找價值牌希望河牌剩多少。再選一起打大的牌，看它能不能擋到真正走進這條路的強牌、讓更好的牌棄掉，以及被跟後靠什麼反超。'
});

export const aceFourButton=[barrel,afterCheck];
