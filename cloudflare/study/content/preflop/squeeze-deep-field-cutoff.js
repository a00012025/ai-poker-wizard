import {chart} from '../../lesson-chart.js';
import {share} from './squeeze-big-evidence.js';
import {spots,fieldLesson,frequency,gain} from './squeeze-deep-field-evidence.js';

const aceTables=spots(['br-d80-UTG+1-HJ-2-C','br-d80-LJ-HJ-2-C','br-d100-UTG+1-HJ-2-C','br-d100-LJ-HJ-2-C']);
const better=['AKs','AKo','AQs','AQo'];

export const aceOff=fieldLesson('ace-off','AsJd',aceTables,['CO','UTG+1','LJ','HJ','AJs','KQs'],{
  title:'80bb 拿 AJo 不平跟，怎麼還有 12% 會擠到 9.2bb？',
  intro:'全桌 80bb。UTG+1 開到 2.3bb，LJ 棄牌，HJ 跟。你在 CO 拿 A♠️J🔷，BTN 和兩盲還沒行動。',
  question:'你怕跟了以後翻到 A，贏的時候沒人跟，輸的時候卻還要再跟好幾注。這手牌若不適合平跟，還值得加注嗎？',
  feedback:'這桌平跟比棄牌少約 0.043bb，加到 9.2bb 卻接近打平，所以有少量擠壓。換到 100bb，雖然只需要加到 8.5bb，原解拿 AJo 每次都棄。',
  sections:[
    {title:'先把跟注的選項找出來',paragraphs:[
      'UTG+1 開池、HJ 平跟，80bb 在 CO，拿 AJo 有 12% 加到 9.2bb。剩下 88% 都棄牌。這裡確實能跟 2.3bb，也能直接推，但兩個動作都沒有選。',
      '若換 LJ 開、HJ 跟，你還在 CO，這次有 41.2% 擠壓，又有 7% 平跟。拿 AJo 要不要進底池，光是這兩個開池者就差很大。'
    ],chart:chart('固定 HJ 平跟，CO 的 AJo 在 80bb 加到 9.2bb 或在 100bb 加到 8.5bb 的比例',()=>frequency(aceTables,'AJo'),
      '先在同一深度認位置。後兩列 100bb，UTG+1 開時一組都不加，LJ 開還有 4.5% 加。','raise')},
    {title:'補 2.3bb 可以打三人底池，就應該跟嗎？',paragraphs:[
      '如果你跟，底池 9.4bb，輪到 BTN，兩盲也沒決定。要是 BTN 也跟、兩盲棄，會有四家看翻牌。你只比前兩家有位置，還得在 BTN 之前行動。',
      '80bb 面對 UTG+1 開，平跟比棄牌少 0.043bb。100bb 面對他開，跟反而少 0.061bb。換 LJ 開則兩次都接近打平，100bb 的 AJo 有 11.5% 跟。'
    ],chart:chart('拿 AJo 跟進去，和棄牌相比多賺多少？',()=>gain(aceTables,'AJo','F','C'),
      '四桌都沒有明顯的正收益。負 0.001bb 和負 0.002bb 可能只是四捨五入或收斂誤差，前兩家位置對了，平跟就能列入考慮。','call','bb')},
    {title:'要再多放 6.9bb，怎麼反而可以選？',paragraphs:[
      '還是第一桌，加到 9.2bb 比跟多投入 6.9bb。你多了一個可能，讓身後三家和前面兩家都棄牌，直接拿下眼前的 7.1bb。若只剩 HJ 跟，兩家看 23.2bb 的翻牌，後手 70.8bb，你有位置。',
      '先做個極端的假設。只要有人繼續，你就輸掉剛投入的 9.2bb。其他人全棄則贏 7.1bb，要有 9.2 除以 16.3，約 56.44% 全棄才能打平。實際上被跟仍有機會贏，這個數字不能拿來預測全棄率。'
    ],chart:chart('AJo 改選擠壓，比棄牌多賺多少？',()=>gain(aceTables,'AJo'),
      '第一列加注打平，平跟卻虧。第三列加注少約 0.108bb，連平跟都比它好，這才是兩個選項都輸給棄牌。','raise','bb')},
    {title:'如果你怕的是中 A 以後輸踢腳',paragraphs:[
      '先暫停在 UTG+1 或 LJ 開、HJ 跟的那一刻。假設翻牌 A❤️7🔷2☘️。對方拿 A☘️Q☘️，你就算翻到頂對也落後。你有 A♠️，能在對方手上的 A 還有方塊和梅花。',
      '把你手裡的 J🔷 換 J♠️。對 AK、AQ 來說，能發的組合數一樣。按前兩家所有開池與跟注比例配對，拿 AJs 仍會稍微改變其他牌能否同時發出來，比例有細微差異。'
    ],chart:chart('假設翻牌 A❤️7🔷2☘️，前兩家至少一家有 AK 或 AQ 的機會',()=>
      aceTables.flatMap(t=>[['AJo','AsJd'],['AJs','AsJs']].map(([name,cards])=>
        [t.label+' '+name,share(t,cards+'Ah7d2c',better)])),
      '扣除了自己與兩家互撞的牌，忽略其他玩家的棄牌。兩種 AJ 同桌最多只差 0.05%，不能只靠這批頂對解釋它們的 EV 差。')},
    {title:'同花的好處，在哪種翻牌會看見？',paragraphs:[
      '把翻牌換成 A❤️7♠️2♠️，對手還是 A☘️Q☘️。你拿 A♠️J♠️，有頂對也能追最大同花。轉牌若是 4♠️，已經反超。拿 A♠️J🔷 則只有四張黑桃，仍輸踢腳。',
      '看完整打法，第一桌的 AJs 無論平跟或擠壓都多約 0.825bb。最後一桌加注多約 1.02bb，平跟也多約 1.017bb。四桌都不再需要棄牌。'
    ],chart:chart('換成 AJs，加到同一個尺寸比棄牌多賺多少？',()=>gain(aceTables,'AJs'),
      '這是所有牌面與後續行動的平均。剛才多一張黑桃的例子只能解釋一種改善牌力的方法，不能拿它代表全部收益。','raise','bb')},
    {title:'沒有 A 的 KQs 反而常加到 8.5bb',paragraphs:[
      '回到 100bb 對 UTG+1 開、HJ 跟。你拿 K♠️Q♠️，AA 六組都沒擋到，卻有 83% 擠壓。手上兩張牌能擋到 KK、QQ，也各擋到一部分 AK 和 AQ。',
      '加注多約 0.818bb，平跟也多約 0.816bb。換成 80bb，這手加到 9.2bb 的比例不到四成，收益仍有約 0.756bb，和平跟只差約 0.004bb。'
    ],chart:chart('同樣由 CO 決定，KQs 有多常擠壓？',()=>frequency(aceTables,'KQs'),
      'KQs 在更深的兩桌多加，AJo 卻減少。兩手能做的牌不一樣，先看擠壓、平跟是否都賺，再討論加得多不多。','raise')}
  ],
  transfer:'80bb，UTG+1 開、HJ 跟，你在 CO 拿 AJo。如果這次不想擠，另一個接近打平的動作是什麼？',
  resolution:'棄牌。加注和棄牌在顯示精度下都打平，平跟卻少約 0.043bb。不能把原先 12% 加注全改成跟，還認為收益一樣。',
  rule:'同一手牌的平跟和擠壓要各自跟棄牌比一次。看到加注有收益，先別假設少放一點錢跟注就更好。'
});

const kings=spots(['br-d60-LJ-HJ-2-C-F','br-d80-LJ-HJ-2-C-F','br-d100-LJ-HJ-2-C-F']);
const against=hands=>kings.map(t=>[t.depth+'bb',share(t,'KsQsJhTd9c',hands)]);

export const kingQueen=fieldLesson('king-queen','KsQs',kings,['LJ','HJ','BTN','JJ','ATs'],{
  title:'60bb 能推的 KQs，100bb 怎麼只加到 8.5bb？',
  intro:'LJ 開到 2.3bb，HJ 跟，CO 棄牌。你在 BTN 拿 K♠️Q♠️，兩盲都還沒行動。全桌先從 60bb 開始，換到 80bb 和 100bb 時，前面三家的動作都一樣。',
  question:'60bb 的你可以平跟、擠到 8.2bb 或推。這三個動作只差 0.005bb。加深到 100bb 以後，還能照樣任選一個嗎？',
  feedback:'100bb 的平跟和擠壓仍然接近，直接推卻已經比擠壓少賺約 2.82bb。想弄懂為什麼，先把你冒的風險和對方能帶進來的牌分開數。',
  sections:[
    {title:'三桌都能先跟，只有一桌完全不用',paragraphs:[
      '在 BTN 拿 KQs，60bb 有 53% 平跟、29% 擠到 8.2bb、18% 直接推。80bb 擠到 9.2bb 的比例升到 61.2%，其餘平跟。100bb 乾脆每次加到 8.5bb。',
      '比較 80 和 100bb，籌碼增加，加注金額卻減少。如果後面兩盲棄牌，LJ 棄、HJ 跟，80bb 兩人爭 23.2bb，還有 70.8bb。100bb 則爭 21.8bb，還有 91.5bb。'
    ],chart:chart('LJ 開池、HJ 平跟，BTN 拿 KQs 有多常 squeeze 後保留籌碼？',()=>frequency(kings,'KQs'),
      '在剛才的單挑底池，三桌都是 BTN 最後行動。這裡的底池大小只對應剛才假設留下 HJ 的情形。','raise')},
    {title:'80bb 已經不推，可是推還能賺',paragraphs:[
      '60bb 推比棄牌多約 0.768bb，略低於加到 8.2bb 的 0.772bb，和平跟的 0.773bb。這點落差可能受求解收斂影響，不必追著千分之幾個盲挑動作。',
      '80bb 推仍比棄牌多約 0.682bb，但加到 9.2bb 已經多約 0.852bb。100bb 推反而比棄牌少約 1.874bb，和加到 8.5bb 多約 0.949bb 一比，選推會少賺約 2.823bb。'
    ],chart:chart('拿 KQs 直接推，全下相對於棄牌的 EV',()=>gain(kings,'KQs','F','RAI'),
      '80bb 和 100bb 的 KQs 都不推，兩桌推錯的損失卻差很多。只看到行動表上沒有全下，還少了這個差別。','jam','bb')},
    {title:'換到深碼，大牌就比較少嗎？',paragraphs:[
      '你拿 K♠️Q♠️，對方的 KK、QQ 都只剩三組，AA 還有六組。LJ 對三桌的大對子都開池，HJ 卻有選擇。HJ 拿 QQ 平跟的比例，依序是 19.5%、31.4% 和 45%。',
      '把可能壓住你頂對的 AK 和 AQ 也放進來。以兩家開池、平跟的範圍配對，扣掉你與彼此拿走的牌。只看這一批牌，至少一家拿到的機會隨深度略為增加。'
    ],chart:chart('你拿 KQs，LJ 或 HJ 至少一家拿 QQ 以上、AK 或 AQ 的機會',()=>
      kings.map(t=>[t.depth+'bb',share(t,'KsQs',[...better,'AA','KK','QQ'])]),
      '沒有算兩盲和其他棄牌資訊，沒假設這些牌都跟注全下。這個比例變動不到 2%，不能直接拿來解釋推的整段 EV。')},
    {title:'留到翻後，翻出最大順有機會被平分',paragraphs:[
      '假設你只跟，兩盲棄牌，翻牌 J❤️T🔷9☘️。你的 K♠️Q♠️ 現在是最大順，HJ 若拿 K☘️Q☘️ 也有最大順。同一個底池不一定能全部拿走。',
      '扣掉你的兩張牌，還有三組 KQs 和六組 KQo 能發。HJ 拿 KQs 在 60bb 每次平跟，到了 100bb 還有 75.5% 平跟。兩個深度都可能碰到剛才那手 K☘️Q☘️。',
      '若轉牌 3☘️、河牌 2☘️，對方還能靠兩張梅花做出同花。即使同樣翻出最大順，底牌花色也會改變結局。'
    ],chart:chart('翻牌 J❤️T🔷9☘️，你拿 K♠️Q♠️，前兩家至少一家也有 KQ 的機會',()=>against(['KQs','KQo']),
      '從一開一跟估，還沒問誰願意把後手全部打完。三列都接近一成，不能把它直接當成最後平分底池的機會。')},
    {title:'換 JJ，同樣加深到 100bb 卻多了平跟',paragraphs:[
      '你改拿 J♠️J🔷。60bb 有 19.5% 推，剩下加到 8.2bb。80bb 每次加到 9.2bb。100bb 還是沒有推，這次卻有 27% 平跟。',
      '100bb 拿 JJ，擠到 8.5bb 和平跟都比棄牌多約 4.809bb。若推，只多約 2.28bb。JJ 推還能賺，錯放 100bb 卻仍會少賺約 2.53bb。'
    ],chart:chart('LJ 和 HJ 動作相同，BTN 拿 JJ 多常選較小的擠壓？',()=>frequency(kings,'JJ'),
      'KQs 在 100bb 全擠，JJ 卻在 80bb 全擠。同一手牌沒推的部分，可能留給不同選項。','raise')},
    {title:'ATs 的比例來回變，EV 卻沒拉開',paragraphs:[
      '回到 60bb，BTN 拿 A♠️T♠️ 有 48.5% 擠到 8.2bb。80bb 少到 36.6%，100bb 又變成 82%。這次三桌都完全沒有推。',
      '100bb 拿 ATs 跟多約 0.716bb，擠多約 0.718bb。即使擠壓占了八成，錯選成平跟，只少賺約 0.002bb。若改成推，比棄牌還少約 3.84bb。'
    ],chart:chart('ATs 擠到各桌較小的尺寸，和平跟 2.3bb 比多賺多少？',()=>gain(kings,'ATs','C'),
      '三列加、跟各有高低，差距都很小。ATs 這裡值得花時間避免的是直接推。','raise','bb')}
  ],
  transfer:'100bb 回到原來的 KQs。若你只跟，少賺多少？和把 JJ 全部改成只跟，哪個差距大？',
  resolution:'KQs 平跟多約 0.939bb，加到 8.5bb 多約 0.949bb，相差約 0.010bb。JJ 在顯示精度下沒有差別。兩手都遠小於誤選全下的損失。',
  rule:'換深度時，先換算底池與後手，再把原來的每一種加注和平跟分開比較。原解的全下消失之後，仍要查推到底少賺多少。'
});
