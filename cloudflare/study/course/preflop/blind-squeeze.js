import {comparison} from '../../lesson-comparison.js';
import {jointFolds} from '../../content/preflop/joint-folds.js';
import {versus} from '../../content/core/defence-ranges.js';
import {grid,figure,gains} from './evidence.js';

export const blindSqueeze=[
  {
    id:'squeeze-small-two-eights',sources:'@squeeze-small-queen-nine @squeeze-small-queen-price @squeeze-small-two-queens field-squeeze-jack field-squeeze-king squeeze-thirty-five-fives squeeze-blinds squeeze-thirty-nines',
    focus:'88',holding:'8s8d',replayFrom:'sq30-LJ-HJ-SB',
    title:'30 到 50bb 小盲擠壓，先找哪一家願意平跟大牌',
    intro:'30bb，LJ 開到 2.1bb。HJ 平跟時，小盲拿 88 從不直接推。換成 BTN 平跟，就有九成以上直接推。多出來的全下靠的是讓對手棄牌，還是較弱的牌願意跟注？先看誰會把大對子留下來平跟，再看小盲推了之後，誰願意拿 77 跟到底。',
    sections:[
      {title:'先把平跟方從 HJ 移到 CO，再到 BTN',
        paragraphs:[
          '拿走小盲的兩張 8，估計平跟方拿 99 以上的機會，從 HJ 的 11% 降到 CO 的 8.6%，再到 BTN 的 6.6%。把開池的 LJ 加回去，前兩家至少一家有更大對子的機會，從約 21% 降到 17%。',
          '先比較平跟和直接推。HJ 跟，88 推比平跟少賺 0.27bb。CO 跟，推多賺 0.16bb。BTN 跟，差距拉大到 0.59bb。但這時還有第三個選項。',
          'BTN 跟的那一桌，加到 8.1bb 和直接全下的 EV 只差 0.001bb。看到 BTN 平跟，88 應該先從平跟改成加注，尺寸可以再選。'
        ],range:grid('30bb，固定 LJ 開池，換平跟者後小盲如何處理 88？','88',{'HJ 跟':'sq30-LJ-HJ-SB','CO 跟':'sq30-LJ-CO-SB','BTN 跟':'sq30-LJ-BTN-SB'}),
        chart:figure('squeeze-small-two-eights',1,'同樣拿 88，小盲面對不同的開池和平跟組合，推比跟多賺多少？',1)},
      {title:'小盲的 88 推 30bb，有哪幾家願意拿更小的對子跟？',
        paragraphs:[
          'HJ 平跟時，小盲的 88 在原解裡不推。先假設拿 88 推，其他人仍照原解回應。大盲會拿 99 以上和 AK、AQs 跟。換 BTN 平跟，大盲連 AQo 和 AJs 都跟。大盲棄牌後，LJ 的跟注率也從約 20% 升到 24%。兩家的跟注範圍都變寬了，卻都不會拿 77 跟。',
          '差別出在最後一家。大盲和 LJ 都棄牌，HJ 拿 77 全棄，BTN 先跟的 5.1 組 77 卻全跟。AJo 也是 HJ 全棄，BTN 的 8.83 組全跟。只算單挑，88 對 HJ 的跟注範圍約有 40% 勝率，對 BTN 的跟注範圍則有 49%。',
          '假設大盲棄牌，估計前兩家都棄牌的機會只從 56.8% 變成 57.1%。直接贏下底池的機會差不多，最容易記住的差別，是換成 BTN 平跟以後，88 可以向那 5.1 組 77 拿價值。'
        ],range:grid('小盲推了以後，其他人一路棄牌到這一席。比較 77、88 和 AJo。','77',{
          'HJ 跟，輪 BB':'course-sq30-sb-jam-HJ-BB','HJ 跟，輪 LJ':'course-sq30-sb-jam-HJ-LJ','輪 HJ':'course-sq30-sb-jam-HJ-HJ',
          'BTN 跟，輪 BB':'course-sq30-sb-jam-BTN-BB','BTN 跟，輪 LJ':'course-sq30-sb-jam-BTN-LJ','輪 BTN':'course-sq30-sb-jam-BTN-BTN'
        },1),comparison:comparison('大盲棄牌後，比較 88 推 30bb 的兩種結果',['平跟者','兩家都棄','對平跟者勝率'],
          ()=>['HJ','BTN'].map(seat=>{
            const base='course-sq30-sb-jam-'+seat+'-';
            return [seat,[jointFolds(base+'LJ',base+seat,'8s8d'),versus(base+seat,'88','C').eq]];
          }),'左欄扣掉小盲的兩張 8 及兩家共用的牌。右欄假設 LJ 棄牌，按最後一家願意跟注的手牌加權。兩欄都沒推算其他人棄掉哪些牌。',{after:2,columnColors:['fold','call']})},
      {title:'小盲改加到 8.1bb，77 也會繼續嗎？',
        paragraphs:[
          '還是 LJ 開、BTN 跟。小盲加到 8.1bb，大盲和 LJ 都棄牌，BTN 拿 77 約有 77% 平跟，其餘全下。小盲想向 77 拿價值，可以直接推，也可以加到 8.1bb。',
          '換成 KQo。面對 8.1bb，BTN 會留下約 3.53 組平跟。面對全下，KQo 全棄。單挑從翻前發完五張公牌，KQo 對 88 還能分到約 46% 的底池。全下能打掉這些牌。',
          '不過，讓兩張高牌棄牌不一定是最賺的選擇。大盲棄牌後，LJ 的 AJo 面對 30bb 每次都棄牌，面對 8.1bb 卻有約 49% 推回來。如果 BTN 棄牌，小盲拿 88 再補 21.9bb 爭 64.1bb，只需要約 34% 勝率。',
          '扣掉手上的兩張 8，按 LJ 的全下範圍加權，88 單挑約有 42% 勝率。這裡只用 LJ 推的牌試算，沒把 BTN 棄牌透露的資訊算進去。加到 8.1bb 留下了讓 AJo 先推的機會，直接推則能打掉 KQo。回到原解，兩個尺寸都比平跟多賺約 0.59bb。'
        ],range:grid('小盲加到 8.1bb，大盲棄牌。平跟者的回應都以 LJ 已棄牌為前提。','AJo',{
          'HJ 跟，輪 LJ':'course-sq30-sb-raise-HJ-LJ','輪 HJ':'course-sq30-sb-raise-HJ-HJ',
          'BTN 跟，輪 LJ':'course-sq30-sb-raise-BTN-LJ','輪 BTN':'course-sq30-sb-raise-BTN-BTN'
        },1)},
      {title:'換成 99，為什麼連 HJ 平跟時都願意推？',
        paragraphs:[
          '同樣 LJ 開、HJ 跟，88 不直接推，99 卻推約九成。88 推只能賺 0.99bb，低於平跟的 1.26bb。99 推能賺 2.61bb，比平跟多約 0.77bb。',
          '看 LJ 開池後三家各自的決定。HJ 拿 99 約六成平跟，BTN 還有約五成。整體平跟率卻從 7.7% 增加到 17%。因此你在小盲拿 88 時，BTN 平跟還是可能有 99，只是相對沒那麼常見。',
          '小盲拿 88，HJ 有約 3.63 組 99 領先你。換成自己拿 99，對手的 99 最多只剩一組，算進平跟頻率約 0.61 組。大盲和 LJ 都棄牌後，HJ 先前平跟的 4.19 組 88 全都會跟注。這次不但少遇到更大的對子，也多了能拿價值的對象。不過 99 加到 8.1bb 也賺 2.60bb，和直接推只差 0.009bb。'
        ],range:grid('LJ 開到 2.1bb，逐一比較 HJ、CO、BTN 的平跟範圍。','99',{HJ:'d30-LJ-HJ-2',CO:'d30-LJ-CO-2',BTN:'d30-LJ-BTN-2'},1)},
      {title:'UTG 開池時，99 要等到誰平跟才適合推？',explains:['squeeze-thirty-nines'],
        paragraphs:[
          '固定 30bb，UTG 開到 2.1bb。UTG+1 平跟，小盲拿 99 補 1.6bb 能賺 1.187bb，直接推只賺 0.693bb。換成 LJ 跟，推仍然比平跟少賺 0.07bb。小盲在這兩桌都不推，第二桌少推的理由已經弱很多。',
          '換 HJ 平跟，三種打法的 EV 相差不到 0.01bb。再往後挪到 CO、BTN，推比平跟依序多賺 0.156bb 和 0.635bb。開池者還是同一個 UTG，平跟者的範圍卻足以讓 99 從不推變成約 77% 全下。',
          '如果實戰只想記一個界線，可以從 HJ 開始考慮全下，碰到 CO 或 BTN 平跟就優先加注。即使是最後一桌，加到 8.1bb 也賺 2.429bb，只比推少 0.002bb。把 99 只拿去平跟，比少推幾次嚴重得多。'
        ],range:grid('30bb，固定 UTG 開池、小盲拿 99。誰先平跟？','99',{
          'UTG+1':'sq30-UTG-UTG+1-SB',LJ:'sq30-UTG-LJ-SB',HJ:'sq30-UTG-HJ-SB',CO:'sq30-UTG-CO-SB',BTN:'sq30-UTG-BTN-SB'
        }),chart:gains('小盲拿 99 推 30bb，比平跟多賺多少？',{
          'UTG+1 跟':['sq30-UTG-UTG+1-SB','99','RAI','C'],'LJ 跟':['sq30-UTG-LJ-SB','99','RAI','C'],
          'HJ 跟':['sq30-UTG-HJ-SB','99','RAI','C'],'CO 跟':['sq30-UTG-CO-SB','99','RAI','C'],
          'BTN 跟':['sq30-UTG-BTN-SB','99','RAI','C']
        },'UTG+1 跟注時，推比平跟少賺接近 0.5bb。到 HJ 大致打平，換成 BTN 跟注，平跟反而會少賺超過 0.6bb。',1)},
      {title:'固定 BTN 平跟，加深到 50bb 後，99 還要推嗎？',explains:['squeeze-small-nines'],
        paragraphs:[
          'UTG 開到 2.3bb，BTN 跟。小盲拿 99 加到 9.9bb 和平跟都賺約 1.47bb，直接推只剩約 0.73bb。換 UTG+1 開，99 仍然不推。這是剛才 30bb 結論的限制，不能只看到 BTN 跟就決定要全下。',
          '換成 LJ 或 HJ 開池，99 才開始直接推。這兩桌加到 9.9bb 和全下的差距都不到 0.01bb，平跟卻分別少賺約 0.50bb 和 0.88bb。再把 99 換回 88，四桌全部不推。即使 HJ 開，88 加到 9.9bb 也只和平跟打平。'
        ],range:grid('50bb，固定 BTN 平跟。先看小盲的 99，再比較 88。','99',{
          'UTG 開':'br-d50-UTG-BTN-2-C','UTG+1 開':'br-d50-UTG+1-BTN-2-C','LJ 開':'br-d50-LJ-BTN-2-C','HJ 開':'br-d50-HJ-BTN-2-C'
        })},
      {title:'如果 55 會推，66 就一定能推嗎？',explains:['squeeze-thirty-five-fives','squeeze-blinds'],
        paragraphs:[
          '先換一桌。30bb，CO 開到 2.1bb，BTN 跟。小盲拿 55 幾乎都加到 8.1bb，大盲卻都平跟。小盲平跟還要補 1.6bb，後面的大盲也能再加注。輪到大盲時，補 1.1bb 就一定看得到翻牌。',
          '加深到 35bb，CO 開到 2.2bb，BTN 仍然跟。小盲的 55 約三分之一會推，66 卻完全不推。先看 55，推比跟還少賺 0.006bb，接近收斂誤差。66 推比跟少賺約 0.13bb。換成 77，推才比跟多賺約 0.10bb，和加到 8.5bb 幾乎一樣。這裡最有用的分界仍然在 66 和 77 之間。'
        ],range:grid('CO 開、BTN 跟。大盲的回應都在小盲棄牌後。','66',{
          '30bb SB':'sq30-CO-BTN-SB','30bb BB':'sq30-CO-BTN-BB','35bb SB':'br-d35-CO-BTN-2-C','35bb BB':'br-d35-CO-BTN-2-C-F'
        })},
      {title:'改拿兩張高牌，平跟者越後位也越想擠壓嗎？',explains:['squeeze-small-queen-price','squeeze-small-two-tens','squeeze-small-late-ten','field-squeeze-jack','squeeze-small-queen-nine','squeeze-small-ace-jack'],
        paragraphs:[
          '35bb 的 SB 拿 Q9s，UTG 開到 2.2bb、UTG+1 跟，平跟會虧。改成 BTN 跟，平跟能賺 0.076bb。換 UTG+1 開池、BTN 跟，SB 拿 AJs 平跟已經能賺 1.11bb，擠到 9.2bb 還能賺 1.23bb。前一手在比較跟或棄，後一手則是跟或加注。',
          '40bb，小盲拿 AQo。UTG 開到 2.3bb，UTG+1 或 LJ 跟，小盲一次都不推。平跟移到 HJ 約 36% 推，CO 約 69%，BTN 約 84%。',
          '扣掉 AQo，開池和平跟中至少一家有 QQ 以上或 AK 的機會，從第一桌約 19% 降到最後一桌約 14%。所以在考慮全下之前，碰到這幾手牌的機會已經比較低。至於被跟後有多常遇到，還要看有多少較弱的牌也會跟注全下。',
          '把推和非全下擠壓比較。UTG+1 跟注時推要少賺約 0.41bb，到了 HJ、CO、BTN，兩個尺寸的差都在 0.01bb 內。以 HJ 平跟那桌為例，AQo 平跟賺 0.689bb，加到 10.1bb 賺 0.686bb，推賺 0.687bb。用三種打法都說得通。真正需要分清楚的是哪些桌要避免直接推。',
          '40bb，這次換 HJ 平跟，SB 拿 JTs 也能看到這個差別。遇到 UTG+1 開池，推要虧約 0.15bb，平跟能賺 0.23bb。換 LJ 開池，推能賺約 0.13bb，卻還得跟平跟的收益比過。',
          '若改成 40bb 的 HJ 開、CO 跟，AJs 在 BTN 每次都平跟，換到 SB 卻約 78.5% 加到 8.8bb，其餘全下。SB 的 ATs 又改成約 65% 推，其餘平跟。若讓 BTN 跟、CO 棄牌，ATs 推和跟都賺約 0.97bb，原解只有約一半直接推。'
        ],chart:figure('squeeze-small-queen-price',1,'固定 UTG 開、AQo 在小盲。越靠前的平跟，越需要保留較小的擠壓尺寸。')},
      {title:'50bb，再看 AQ 的花色',explains:['field-squeeze-king'],
        paragraphs:[
          '固定 HJ 開、CO 跟，AQo 幾乎每次推 50bb，AQs 則每次加到 9.8bb。同花 AQ 平跟也能賺約 2.31bb，但加到 9.8bb 可以賺 3.23bb，比全下再多約 0.16bb。',
          '還是 HJ 開、CO 跟。AQs 直接推能賺 3.07bb，比 AQo 推的 2bb 還高。它之所以不推，是因為加到 9.8bb 能賺更多。兩手都能中頂對，AQs 還能在沒中對時靠最大同花聽牌繼續。',
          '把對手換回 UTG 開、LJ 跟，AQo 推反而比棄牌少賺 0.462bb，比加到 9.8bb 少賺 0.88bb。即使同樣是 50bb，開池和平跟的位置也會改變全下能不能獲利。先看前面兩家是誰，再比較花色。',
          '50bb，CO 開、BTN 跟，換 KJs 也看得出小盲和大盲的差別。SB 每次都直接推，SB 棄牌後，BB 的 KJs 卻只有約 15% 推。除了少補半個大盲，BB 平跟就能看翻牌，不用再擔心身後有人擠壓。'
        ],range:grid('50bb 小盲拿 AQ，先換前兩家，再比較花色','AQo',{'UTG、LJ':'br-d50-UTG-LJ-2-C-F-F-F','UTG+1、HJ':'br-d50-UTG+1-HJ-2-C-F-F','HJ、CO':'br-d50-HJ-CO-2-C-F'})}
    ],
    rule:'看到後位平跟，先看還有多少更大的對子，再找會用更小對子跟注全下的人。若直接推能向 77 拿價值，加到 8.1bb 也能，真正要避開的可能是只跟。碼量變深，記得重查全下比另一個加注尺寸多冒的風險。'
  },
  {
    id:'squeeze-small-without-flat',sources:'@squeeze-small-without-flat @squeeze-small-pair-jacks @squeeze-small-wheel-cost',
    title:'60 到 100bb，讀小盲擠壓範圍前，先確認這一桌能不能平跟',
    intro:'60bb，UTG 開到 2.3bb，LJ 平跟。小盲拿 99 有約 75% 擠到 10.3bb。換成 HJ 平跟，99 擠壓只剩約 19%，收益反而多了 1.24bb。比較之前先確認，這兩桌小盲實際可以選的動作一樣嗎？',
    sections:[
      {title:'小盲擠到 10.3bb，兩桌可以選的行動不同',
        paragraphs:[
          'LJ 跟的這桌，收錄的解只讓小盲棄牌、加到 10.3bb 或全下。99 推會少賺 1.03bb，加到 10.3bb 只比棄牌多 0.001bb。原解雖然經常加注，沒有提供平跟的收益可以比較。',
          '換成 HJ 跟，這次有平跟。99 跟注賺 1.247bb，加到 10.3bb 賺 1.246bb。原解大部分時間選擇跟注，兩種行動的收益卻幾乎一樣。',
          '第一桌加注率高，第二桌加注賺得多。把兩個頻率放在一起，不能推導出 LJ 平跟比 HJ 平跟更適合拿 99 擠壓。'
        ],range:grid('固定 UTG 開池，先看小盲有哪些選項','99',{'LJ 跟':'br-d60-UTG-LJ-2-C-F-F-F','HJ 跟':'br-d60-UTG-HJ-2-C-F-F','CO 跟':'br-d60-UTG-CO-2-C-F','BTN 跟':'br-d60-UTG-BTN-2-C'})},
      {title:'60bb，固定加到 10.3bb，再換平跟方',explains:['squeeze-small-two-jacks'],
        paragraphs:[
          '四桌都能加到 10.3bb、都能棄牌。小盲拿 99 加注相對棄牌的 EV，從 LJ 跟的 0.001bb，依序增加到 1.25bb、1.30bb、1.42bb。',
          '扣掉 99，平跟者手裡有 TT 以上的機會從約 12% 降到 5%。把 UTG 也算進去，至少一家持有大對子的機會約從 24% 降到 19%。以 JJ 為例，LJ 約 75% 平跟，BTN 還有約 82%。關鍵在於整體平跟率從 10% 增加到接近 18%，所以 JJ 占的比例反而降低。',
          '這些已足以提醒你，前位開池、前位平跟，99 並不容易靠再加注獲利。至於第一桌開放平跟之後會有多少比例改跟，現在這組資料無法回答。換成 TT，第一桌擠到 10.3bb 多賺 0.97bb，推只多賺 0.16bb。即使加注明顯優於棄牌，仍然無從知道平跟能賺多少。',
          '60bb，LJ 開、CO 跟，SB 的 QJs 直接推賺 0.534bb，平跟賺 0.517bb，擠到 10.3bb 賺 0.485bb。三種打法的收益相差不到 0.05bb，少用一種尺寸，代價也相對小。'
        ],chart:figure('squeeze-small-without-flat',3,'同樣拿 99，平跟者越後面，前兩家至少一家有更大的口袋對的機會越低。'),
        range:grid('UTG 開到 2.3bb，依序看四個位置的 TT 和 JJ 有多常平跟。','JJ',{LJ:'d60-UTG-LJ-2',HJ:'d60-UTG-HJ-2',CO:'d60-UTG-CO-2',BTN:'d60-UTG-BTN-2'},1)},
      {title:'80bb，用 JJ 看哪些牌已經有足夠價值加注',explains:['squeeze-small-pair-jacks','squeeze-small-jack-cost'],
        paragraphs:[
          'UTG 仍開到 2.3bb，先平跟的位置從 UTG+1 一路換到 BTN。JJ 擠到 10.7bb 或 11bb 的收益從約 2.04bb 增加到 4.04bb。這一段已經和剛才 99 的邊界很不一樣。',
          '同樣五桌，JJ 直接推 80bb 比加到 10.7bb 或 11bb 少賺 0.2bb 到 1.35bb。先看願意平跟 UTG 的 77 到 TT。UTG+1 有約 17 組，BTN 也有約 19 組。這批對子遇到較小的擠壓願意再跟多少，決定了 JJ 有多少機會向它們拿價值。實戰別只看對方常不常平跟開池，還要看他遇到擠壓後怎麼打。',
          '同樣 80bb，改成 HJ 開、BTN 跟。小盲的 AJo 約 57% 擠到 11bb，99 卻幾乎每次都擠。哪一手更需要記得主動參與？棄掉 AJo 會少賺 0.307bb。99 如果從加注改成平跟，卻只少賺 0.025bb。看錯一次會差多少，要比較實際考慮的兩個選項。'
        ],chart:figure('squeeze-small-pair-jacks',1,'只比較每桌都能使用的兩種加注方式。負值代表 JJ 留後手更好。')},
      {title:'100bb 的 A2s 可以跟，值得擠壓嗎？',
        paragraphs:[
          'UTG 開池，依序是 HJ、CO、BTN 平跟。小盲拿 A2s 只要再補 1.8bb，跟注和棄牌幾乎打平。跟注頻率卻可以從約 6% 到 67%。這種差異很容易受到求解收斂影響。',
          '如果把它拿來加到 11.5bb，三桌相對平跟分別少賺約 0.25bb、0.21bb、0.18bb。拿 A 能擋到大牌，也有機會做最大同花，但不必為了這些優點多冒 9.2bb 的風險。'
        ],range:grid('100bb，小盲的低踢腳同花 A','A2s',{'UTG、HJ':'br-d100-UTG-HJ-2-C-F-F','UTG、CO':'br-d100-UTG-CO-2-C-F','UTG、BTN':'br-d100-UTG-BTN-2-C'})},
      {title:'大對子推 100bb 也有正 EV，怎麼一次都不推？',explains:['squeeze-small-big-price'],
        paragraphs:[
          'HJ 開到 2.3bb，BTN 平跟，小盲拿 AA。平跟賺 17.14bb，推賺 19.18bb，擠到 11.5bb 卻賺 25.44bb。想讓較弱的牌繼續，還得趁自己領先把底池做大。AA 只跟就少賺了 8.30bb。',
          '換成 QQ。前面是 LJ 開、BTN 跟，估計兩家至少一人有 AA 或 KK 的機會約 4.6%。改成 HJ 開、BTN 跟，降到 3.6%。QQ 推的收益也從 9.643bb 增加到 10.035bb。即使所有人都棄牌，你也只能贏 7.1bb，這手顯然還能靠被跟注拿價值。',
          '可是 QQ 加到 11.5bb 的收益從 9.947bb 升到 11.882bb。面對 HJ 開池，加到 11.5bb 比推多賺 1.847bb。這兩桌小盲都沒有使用全下，看到一個動作能賺錢，還得確認它比其他打法多賺多少。'
        ],range:grid('100bb，BTN 平跟，小盲拿 QQ 或 AA 怎麼加注？','QQ',{'LJ 開':'br-d100-LJ-BTN-2-C','HJ 開':'br-d100-HJ-BTN-2-C'},1)}
    ],
    rule:'兩桌能選的動作不同，就把共同的選項放在一起比較。沒有平跟的解，可以判斷加注比棄牌多賺多少，不能拿來證明加注比平跟好。'
  },
  {
    id:'squeeze-thirty-ak',sources:'squeeze-thirty-seven squeeze-big-ace-jack squeeze-big-two-aces squeeze-big-cutoff-ace squeeze-thirty-five-kicker',
    title:'大盲拿 AK、AQ 和 AJ，哪一手想把兩家留在底池？',
    intro:'八人桌對稱碼量 30bb，依行動順序選出三個位置，第一家開池，第二家平跟，第三家考慮擠壓。共有 56 種位置組合，大盲負責擠壓的占其中 21 種。AA、KK 在每一組都以非全下擠壓為主，AKs 有 53 組也是，AKo 卻在全部 56 組都以直接推為主。只差一個花色，先從大盲遇到 CO 和 BTN 的局面拆開。',
    sections:[
      {title:'兩家都願意拿 KTs 補到 8.8bb',explains:['squeeze-thirty-five-kicker'],
        paragraphs:[
          'CO 開到 2.1bb，BTN 跟，小盲棄牌。大盲擠到 8.8bb，CO 拿 KJs 每次跟，KTs 約 78% 跟。若 CO 棄牌，BTN 拿這兩手都願意跟。',
          '換成大盲直接推，兩家的 KTs 都不會跟。KJs 在 CO 約三分之二跟，原先平跟的 BTN 則全部跟。大盲手上有一張 K，面對 8.8bb，CO 還有約 2.33 組 KTs 會跟。要是 CO 棄牌，輪到 BTN 也還有約 0.93 組 KTs 願意跟。兩家一起中 K，大盲的 AK 就有機會向較弱的頂對拿價值。',
          'AA 加到 8.8bb 比推多賺 0.92bb，KK 多賺 0.28bb，AKs 也多賺 0.075bb。輪到 AKo，反而是推多賺 0.007bb。AKs 在沒中 A 或 K 時，還能利用最大同花聽牌或後門同花繼續。',
          '把 CO 開池與 BTN 平跟的組合配在一起，扣除互相衝突的底牌，先不納入前五家的棄牌資訊。估計大盲加到 8.8bb 讓兩家都棄牌的機會約 46.4%，推 30bb 則約 60.9%。拿 AKs 或 AKo 算出來都一樣。兩手的差異要回到有人繼續打的局面找。',
          '35bb，UTG 開到 2.2bb、UTG+1 平跟，BB 的 KTs 每次都跟，KTo 卻有 42% 加到 10.6bb。KJs 和 KJo 也值得照這個方法比，先找哪一手更願意放棄平跟。'
        ],range:grid('CO 先決定。CO 棄牌，換 BTN 面對大盲擠壓。','KTs',{'CO 對 8.8bb':'sq30-CO-BTN-BB-raise','CO 對全下':'sq30-CO-BTN-BB-jam','BTN 對 8.8bb':'sq30-CO-BTN-BB-raise-F','BTN 對全下':'sq30-CO-BTN-BB-jam-F'})},
      {title:'最整齊的規律，也要看選錯的代價',
        paragraphs:[
          '30bb 的 AKo 雖然每組位置都以全下為主，這桌推跟加到 8.8bb 的差距小到不到 0.01bb。不要為了這個比例，忽略 AA 如果直接推會少賺將近一個大盲。',
          '再看 AKs 直接推過半的三組例外。其中兩組是小盲拿 AKs，分別面對 UTG 開、CO 跟，以及 UTG+1 開、HJ 跟。另一組才是大盲拿 AKs，面對 HJ 開、小盲跟。三組的兩種尺寸都只差 0.002bb 以內。用同一個方向整理這群牌，很少需要再替這三組加一條規則。'
        ],chart:figure('squeeze-thirty-ak',0,'固定對稱碼量 30bb。每手牌都在 56 種位置組合中，數出指定行動超過一半的情況。')},
      {title:'往下換 AJs，先確認有多少更好的 Ax',
        paragraphs:[
          '固定大盲拿 A♠️J♠️。UTG 開、LJ 跟，前面至少一家拿 AK 或 AQ 的機會約 23%。換成 LJ 開、HJ 跟，下降到約 16%。',
          '前一桌加到 8.9bb 比平跟少賺約 0.23bb，後一桌反而多賺約 0.012bb。大盲本來就能用 1.1bb 結束翻前行動。若拿 AJs 擠壓後繼續的 Ax 很多都壓制你，平跟保留較弱牌的價值就高。即使 LJ 開、HJ 跟，AJs 加到 8.9bb 賺 1.647bb，直接推也只有 1.577bb，比平跟的 1.635bb 還少。想加注和想打光是兩個決定。'
        ],range:grid('固定大盲 30bb，開池方和平跟方一起往後移','AJs',{'UTG、LJ':'sq30-UTG-LJ-BB','UTG+1、HJ':'sq30-UTG+1-HJ-BB','LJ、HJ':'sq30-LJ-HJ-BB'})},
      {title:'深一點，是否還要用 AJs 擠壓？',explains:['squeeze-big-two-aces','squeeze-big-cutoff-ace'],
        paragraphs:[
          '改成 CO 平跟，35bb 的大盲拿 AJs。UTG 開池，加注比平跟少賺約 0.30bb。LJ 開池，反而多賺約 0.21bb。CO 拿 AKo 對 UTG 約四成平跟，對 LJ 只剩一成。',
          '固定 35bb、LJ 開、CO 跟，從 AJs 換成 ATs，兩手都讓 LJ 能開池的 AKo 從 12 組減到九組。但 CO 原本只有約 1.2 組 AKo 會平跟，扣掉大盲手上的 A，剩下 0.90 組。兩手擋掉同樣多的 AK，ATs 平跟賺 1.374bb，卻比加注多賺 0.053bb。踢腳仍然有差。',
          '到 60bb，CO 的 AKo 對 LJ 平跟增加到約 39%。這時大盲 AJs 對 UTG、UTG+1、LJ 的三桌，加注和平跟的 EV 都只差約 0.01bb。平跟方會留下哪些強牌，比只看他的位置更有用。',
          '再往上看 AQs。UTG+1 開、HJ 跟，50bb 推和加到 10.4bb 接近打平，60bb 推卻比加到 10.9bb 少賺約 0.46bb。牌力夠強想加注，也不代表要把多出的 10bb 一起推。'
        ],chart:figure('squeeze-big-cutoff-ace',3,'CO 平跟，正數是 AJs 加注比跟注多賺的 bb。60bb 三桌的差距都很小。')}
    ],
    rule:'大盲有便宜的平跟可以選。AK 優先看能留下哪些較差踢腳，AJ 先找哪些更強的 Ax 會平跟。兩端都看過，再決定 AQ 值不值得用全下換取棄牌率。'
  },
  {
    id:'core-field-squeeze-price',sources:'field-squeeze-offsuit squeeze-big-button-jack squeeze-big-button-queen squeeze-kicker',
    focus:'AJo',holding:'AsJd',replayFrom:'br-d40-BTN-SB-2-C',
    title:'大盲的 AJo 從 40 到 100bb，什麼時候不再推？',
    intro:'BTN 開到 2.3bb，小盲跟，大盲拿 AJo。40bb、50bb 直接推，60bb 約一半推，80bb 和 100bb 一次都不推。到 80bb 直接推其實還能賺 2.51bb。這次要看的，是較小的加注為什麼後來會追過去。',
    sections:[
      {title:'先看大盲整體還有沒有擠壓',
        paragraphs:[
          '固定 BTN 開池、小盲平跟，大盲整體擠壓從 40bb 的約 19% 降到 50bb 的約 18%。60 到 100bb 一直都在約 17%。全下消失，並沒有讓 AJo 一起放棄再加注。',
          '把圖切到 80bb。大盲的 AJo 每次加到 11.5bb。平跟能賺 2.21bb，推有 2.51bb，加到 11.5bb 卻有 2.81bb。只看全下收益，會錯過每一次加注還能多拿的 0.30bb。',
          '到 100bb，AJo 仍有約 91% 加到 12bb，但平跟賺 2.194bb，加注賺 2.195bb。換成 AQo、AKo 也幾乎都加注，優勢卻分別是 2.317bb、5.141bb。三手都常加注，最需要記得做大底池的是後兩手。'
        ],range:grid('固定 BTN 開、小盲跟，大盲的不同花 AJ','AJo',{'40bb':'br-d40-BTN-SB-2-C','50bb':'sq50-BTN-SB-BB','60bb':'br-d60-BTN-SB-2-C','80bb':'br-d80-BTN-SB-2-C','100bb':'br-d100-BTN-SB-2-C'})},
      {title:'50bb 的 AJo 被更差的 Ax 跟，是真的嗎？',
        paragraphs:[
          '大盲推 50bb，BTN 拿 ATo 每次跟。BTN 棄牌後，小盲拿 ATo 也每次跟。兩家拿 A9o 都棄牌，A9s 在 BTN 全跟，小盲約三分之一跟。這就是 AJo 能向較弱踢腳拿價值的範圍。',
          '兩家都寫 ATo 跟注 100%，實際能拿來跟的組合卻不一樣。扣掉大盲的 AJo，BTN 開池範圍還有九組 ATo，小盲原先平跟只留下約 1.58 組。',
          '單獨對 BTN 的跟注範圍，AJo 約有 44% equity。單獨對小盲約有 55%。翻前兩家都願意投入 2.3bb，最後決定打光的牌並不相同。'
        ],range:grid('大盲推 50bb，先看 BTN，再看 BTN 棄牌後的小盲','ATo',{BTN:'sq50-BTN-SB-BB-jam',小盲:'sq50-BTN-SB-BB-jam-F'})},
      {title:'換成同花，或把踢腳往下降一級',
        paragraphs:[
          '50bb 直接推比加到 10.3bb，AJo 多賺 0.09bb，ATo 幾乎打平，A9o 少賺約 0.09bb。AJo 能讓 ATo 和 A9s 這兩群牌跟。換到 A9o，遇到 ATo 已經被壓制，遇到 A9s 還會被花色占便宜。',
          '往另一邊換成 AJs，推反而少賺約 0.31bb。AJs 比 AJo 更有條件在翻後繼續，不必急著讓對手只能棄牌或打光。'
        ],chart:figure('field-squeeze-offsuit',0,'固定 50bb，正數是推比加到 10.3bb 多賺的 bb。這一段剛好是中間的 AJo 最希望推。')},
      {title:'換成 BTN 平跟，前位開池要重新判斷',explains:['squeeze-big-button-jack','squeeze-big-button-queen'],
        paragraphs:[
          '固定 40bb。UTG 開、BTN 平跟，BTN 完全沒有 AA 留在平跟裡，大盲的 AJo 推卻比跟少賺約 0.99bb。改成 CO 開，BTN 的 AA 約兩成平跟，大盲 AJo 推反而比跟多賺約 0.92bb。',
          '大盲拿 A❤️J🔷，前兩家至少一家有 AK 或 AQ 的機會約從 17% 降到 9%。開池範圍裡能壓制 AJo 的牌減少，影響比只看 BTN 有沒有慢打 AA 更大。',
          '50bb，固定 BTN 平跟，BB 改拿 AQs。前面是 UTG 開池，跟注和加到 10.4bb 都賺 2.246bb。換成 HJ 開，跟注升到 2.978bb，加注卻能賺 5.022bb。這次少加一次，代價超過兩個大盲。'
        ],chart:figure('squeeze-big-button-jack',3,'固定 BTN 平跟，把開池方也算進去。40bb 的 CO 這一桌遇到 AK、AQ 的機會最低。')}
    ],
    rule:'遇到較寬的後位開池，先找 AJo 能被哪些弱 Ax 跟。深度增加後，把全下和較小的擠壓重新比較。即使全下本身能賺，也可能已經不必冒那麼大風險。'
  },
  {
    id:'squeeze-thirty-five-ten',sources:'field-squeeze-suited deep-squeeze-nine field-squeeze-depth squeeze-big-jack-ten squeeze-big-cutoff-king squeeze-thirty-suited squeeze-big-small-kings',
    focus:'T9s',holding:'Ts9s',replayFrom:'sq30-HJ-BTN-BB',
    title:'大盲有便宜的平跟，為什麼偶爾改用同花連張推 35bb 以上？',
    intro:'HJ 開池，BTN 跟，小盲棄。大盲拿 T9s，30bb 平跟比較好，到 35bb 反而可以直接推。先看 BTN 平跟裡的大對子怎麼移動，再把 T9s 和相鄰的 98s、JTs 一起比較。',
    sections:[
      {title:'多出 5bb，先確認 BTN 平跟了哪些牌',
        paragraphs:[
          '30bb 的 HJ 開到 2.1bb，35bb 開到 2.2bb。大盲推的比例只從約 6.3% 增到 6.7%。看到這個數字，很容易以為範圍裡的牌也差不多。',
          '但 BTN 的平跟範圍，JJ 以上從約 13.5 組降到約 3.9 組。反過來，TT 和 99 合計從約 2.2 組增加到約 5.7 組。對大盲來說，原本非常不希望被跟注的一部分牌，換成了手上的 T 和 9 擋得到的牌。'
        ],range:grid('固定 HJ 開池，比較 BTN 平跟的口袋對','TT',{'30bb':'d30-HJ-BTN-2','35bb':'d35-HJ-BTN-2'})},
      {title:'T9s 同時減少 TT 和 99',explains:['field-squeeze-suited'],
        paragraphs:[
          '拿 T9s 後，BTN 原本的 TT、99 各剩一半，合計約 2.83 組。換 98s 只能擋掉一半 99，兩種對子合計還有約 3.55 組。',
          '只遇到 99，98s 約有 18% equity，T9s 卻還有一張 T 比 9 大，約有 39%。再往上 JTs 兩張都是高牌，約有 49%。這裡一張牌同時改變你會遇到什麼，和遇到之後能贏多少。',
          '50bb 的 UTG+1 開、CO 跟，BB 拿 QJs 推比平跟多賺 0.179bb，卻只比非全下加注多賺 0.009bb。這種情況先記哪一手更想擠壓，再去分尺寸。'
        ],chart:figure('squeeze-thirty-five-ten',3,'固定只對上 99。這是單手牌的攤牌比較，不能當成對整段跟注範圍的 equity。')},
      {title:'真正需要記住的是哪一手不想推',
        paragraphs:[
          '35bb 的大盲，98s 直接推比跟注少賺約 0.28bb，T9s 多賺 0.036bb，JTs 多賺約 0.26bb。T9s 在兩手中間，剛好接近打平。再把加到 9.3bb 放回來，T9s 加注賺 0.802bb，推賺 0.803bb。即使解裡有 99.6% 推，仍然可以把兩種加注看成接近打平。',
          '回到 30bb，T9s 推比平跟少賺約 0.07bb。尺寸和對手範圍一起變動，沒有理由把兩個解推廣成碼量越深，T9s 就越常全下。'
        ],range:grid('大盲面對 HJ 開池、BTN 跟注，沿著同花連張比較','T9s',{'30bb':'sq30-HJ-BTN-BB','35bb':'x-MTTGeneral-35.0-F-F-F-R2.2-F-C-F'})},
      {title:'兩家都往後移，JTs 和 98s 會一起增加全下嗎？',
        paragraphs:[
          '35bb，UTG 開池、LJ 平跟，BB 的 JTs 每次跟，推比跟少賺約 0.34bb。換成 LJ 開、HJ 跟，兩個對手至少一家拿到 TT 以上的機會，扣掉 JTs 後估計從約 17% 降到 12%。JTs 這時有約 95% 推，但推也只比加到 10.6bb 多賺 0.002bb。',
          '98s 兩桌都平跟。換成 30bb、小盲跟注，面對 HJ 開池時，98s 約八成推。面對開池更寬的 CO 和 BTN，整體推得更多，98s 卻都不推。這時大盲仍可加到 8.1bb，對 CO 有約 85% 選這個尺寸，跟注也只少賺 0.004bb。'
        ],range:grid('前兩桌看 JTs 加注的收益，後三桌看 98s 從全下改成什麼動作。','JTs',{'35bb UTG、LJ':'br-d35-UTG-LJ-2-C-F-F-F-F','35bb LJ、HJ':'br-d35-LJ-HJ-2-C-F-F-F','30bb HJ、SB':'sq30-HJ-SB-BB','30bb CO、SB':'sq30-CO-SB-BB','30bb BTN、SB':'sq30-BTN-SB-BB'},1)},
      {title:'整體推得更少，KTs 怎麼反而每次推？',
        paragraphs:[
          'CO 開到 2.3bb、小盲平跟。40bb 到 50bb，大盲整體全下從約 8% 減少到 3%。KTs 在 40bb 跟比推多賺 0.22bb，到了 50bb 卻是推比跟多賺 0.09bb。',
          '看小盲第一次跟注。面對 CO，KJs 從大約一半平跟變成幾乎每次都跟。拿掉自己的 K 以後，平跟的 KJs 從約 1.4 組增加到近 3 組。如果翻牌是 K🔷6☘️2❤️，KTs 會輸給這批牌。知道小盲跟了多少 KJs，接著才有辦法判斷大盲推能打掉多少更好的 K。',
          '同樣 50bb，換成 CO 平跟，LJ 開池時，BB 的 KTs 有九成推。若是 UTG 開池，推比加到 10.4bb 少賺約 0.65bb，和剛才的打法差很多。記住想推的手牌，也得一起記住對手的位置。'
        ],range:grid('先固定 CO 開、SB 跟比較碼量，再固定 50bb、CO 跟，比較開池者。','KTs',{'40bb CO、SB':'br-d40-CO-SB-2-C','50bb CO、SB':'br-d50-CO-SB-2-C','50bb UTG、CO':'br-d50-UTG-CO-2-C-F-F','50bb LJ、CO':'br-d50-LJ-CO-2-C-F-F'},1)},
      {title:'加深到 50bb，全下能打掉更多 KJs',
        paragraphs:[
          '先看 CO。大盲推 40bb，CO 拿 KJs 每次都跟。換成 50bb，就只剩約 5% 跟。等 CO 棄牌，輪到小盲拿 KJs，跟注率也從約 86% 降到 2%。換成 KQs，兩個深度這兩家卻都會跟。',
          '大盲拿 K♠️T♠️，扣掉一張 K。CO 棄牌後，小盲面對全下時，40bb 的 KJs 約有 1.42 組，只棄 0.20 組。換成 50bb，2.97 組裡約有 2.90 組會棄牌。原本在 K 高牌面會讓 KTs 輸踢腳的牌，現在多半看不到翻牌。',
          '把所有牌放回去算。大盲拿 KTs，兩家都棄的機會從約 65% 增加到 71%。不過 KJs 推也有約 71% 能直接拿走底池，在 K 高牌面還比較少輸踢腳。50bb 的 KJs 平跟能賺 1.948bb，推有 1.945bb。換成 KTs，平跟只賺 1.578bb，推卻有 1.663bb。能打掉誰是一回事，放棄平跟要付出多少也是關鍵。'
        ],range:grid('大盲推，先看 CO，再看 CO 棄牌後的小盲。比較 KJs 和 KQs','KJs',{
          '40bb CO':'course-sq40-co','40bb SB':'course-sq40-sb-fold',
          '50bb CO':'course-sq50-co','50bb SB':'course-sq50-sb-fold'
        }),comparison:comparison('大盲拿不同踢腳的同花 K 推，CO 和小盲都棄牌的機會',['大盲','40bb','50bb'],
          ()=>['J','T','9'].map(r=>['K'+r+'s',[40,50].map(d=>
            jointFolds('course-sq'+d+'-co','course-sq'+d+'-sb-fold','Ks'+r+'s')),'fold']),
          '用兩家開池、平跟和棄牌的頻率估算，排除互相衝突的底牌，不另估前面已棄掉哪些牌。',{after:1})},
      {title:'CO 也跟了，小盲拿 88 還能跟嗎？',
        paragraphs:[
          '同樣是 CO 開池、小盲跟、大盲全下。剛才先讓 CO 棄牌，這次換成 CO 跟注。小盲補一樣多的錢，可以爭取更大的底池，怎麼拿 KQs 反而都棄牌了？',
          'CO 跟注後，開池時比較弱的牌大多不在了。50bb 的小盲拿 KQs，CO 棄牌時跟注多賺約 1.40bb，CO 跟注後卻少賺約 3.41bb。即使打平只需要 31.6% 勝率，也不足以抵銷多一個強對手的影響。',
          '切回 40bb，兩家都已經全下，唯一還跟的竟然是 88。小盲一開始拿 88 幾乎都會加注，只有約 0.22 組先平跟。剩下這些 88 跟注比棄牌多賺約 0.75bb。換成 50bb，88 雖然有約 2.93 組先跟，這次再跟卻要少賺 0.385bb，小盲的整段範圍都棄牌。'
        ],range:grid('CO 跟注大盲全下後，小盲的 88 和 KQs 怎麼選？','88',{
          '40bb 單挑':'course-sq40-sb-fold','40bb 三人':'course-sq40-sb-call',
          '50bb 單挑':'course-sq50-sb-fold','50bb 三人':'course-sq50-sb-call'
        },1)},
      {title:'同花 K 的踢腳更大，為什麼先停止全下？',
        paragraphs:[
          'HJ 開到 2.3bb，小盲平跟。有效籌碼 50bb，大盲的 KQs 約 64% 推，KJs 只有 5%。加深到 60bb，KQs 已經完全不推，KJs 卻增加到 56%。',
          '先看原本很少推的 KJs。50bb 推比平跟少賺 0.002bb，60bb 兩個選擇打平。看起來全下率差了一半，卻都可以用平跟處理。KQs 在 60bb 推就不同了，比平跟少賺 0.35bb。這才是這兩手牌加深以後最需要調整的地方。'
        ],range:grid('固定 HJ 開、SB 跟，大盲的 KJs 和 KQs 哪一手還想推？','KJs',{'50bb':'br-d50-HJ-SB-2-C','60bb':'br-d60-HJ-SB-2-C'})},
      {title:'到 60bb 再看到 T9s 高頻推，補查較小的尺寸',
        paragraphs:[
          '這次是 BTN 開、小盲跟。大盲 T9s 約 94% 推，K9s 每次平跟。K9s 推比跟少賺約 0.20bb，T9s 推比跟多賺約 0.055bb。',
          '把加到 10.9bb 也算進來，T9s 推只比加注多賺 0.003bb，Q9s 也只差 0.002bb。實戰少用這種 60bb 的全下，還能用另一個 EV 接近的尺寸加注。不要只看到全下頻率，就把旁邊所有同花 9 都改成推。',
          '仍然是 60bb、小盲平跟，現在把開池方從 BTN 換成 CO。T9s 推只賺 0.72bb，平跟和加到 10.9bb 都賺約 0.98bb。補進去一樣只要 1.3bb，換一個位置開池，直接推的代價已經差了四分之一個大盲。'
        ],range:grid('60bb，小盲一樣平跟，T9s 會在哪幾桌直接推？','T9s',{'UTG+1 開':'br-d60-UTG+1-SB-2-C','HJ 開':'br-d60-HJ-SB-2-C','CO 開':'br-d60-CO-SB-2-C','BTN 開':'br-d60-BTN-SB-2-C'},2),
        chart:figure('deep-squeeze-nine',2,'這次是兩種加注互相比較。K9s 仍然更想平跟，T9s 的兩種加注接近打平。')}
    ],
    rule:'同花連張要不要 squeeze，先看對手還有哪幾對，自己對上它們有幾張高牌。碼量深時，再檢查能否加注並保留後手。60bb 面對 BTN 開池、小盲平跟，T9s 加到 10.9bb 只比直接推少賺 0.003bb。'
  }
];
