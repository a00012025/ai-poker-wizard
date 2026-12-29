import {distribution,exhibit,matrix} from './figures.js';
import {comparison} from '../../lesson-comparison.js';
import {pair} from '../../pressure-pair.js';
import {versus} from '../../content/core/defence-ranges.js';
import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};

const hijack=[['Chip EV','f10130-HJ'],['決賽桌','f17465-HJ']];
const responses=size=>['CO','BTN','SB','BB'].map((seat,i)=>[seat+' '+[5,6,10,11][i]+'bb','ft-17465-HJ-'+seat+'-R'+size]);

export const opening={
  id:'core-final-table', unit:'core-final-table',
  sources:[
    'coverage-seats','coverage-cap','opening-field-reach-two',
  ],
  title:'決賽桌怎麼調整開池範圍？從輸一手以後，雙方各剩多少開始看',
  intro:'千人賽最後八人。前三家棄牌，HJ 有 24bb，後面依序是 CO 5bb、BTN 6bb、SB 10bb、BB 11bb。拿 8♠️7♠️，打 Chip EV 會棄牌。到了決賽桌，這手牌卻每次都推到 11bb。平常連 2bb 都不想花的牌，怎麼會在每往前一名獎金就差一大截的時候，願意冒這麼大的風險？',
  sections:[
    {title:'先看這 11bb 是從哪一段範圍多出來的',paragraphs:[
      '把八個人的籌碼固定。只算籌碼時，HJ 開到 2bb 和直接全下加起來約打三成的牌。換成決賽桌，兩個尺寸都用得更多，合計接近六成。先在右上角找 98s，往下看 87s、76s、65s、54s。',
      '98s 在兩邊都直接推。從 87s 到 54s，Chip EV 都棄牌，到了決賽桌卻整段都推。再看左上角的強牌，TT 以上全部開到 2bb，AKs、AQs、AJs 也一樣。拿到最強的牌，反而想給對手機會再加注。',
      'HJ 後面最深的是 BB。推到 11bb 已經讓每個人都面對全下，自己至少還有 13bb。只有 CO 跟注時，HJ 多放的 6bb 會退回，兩人各放 5bb，加上盲注和前注，爭的是 12.5bb。'
    ],range:matrix('棄牌到 HJ，固定同一桌籌碼比較兩套開池範圍','87s',hijack)},
    {title:'兩人各押 11bb，輸一次的代價差多少？',paragraphs:[
      '先單獨看 HJ 跟 BB。BB 的 11bb 是全桌第二多，還有六個人比他短。輸給 HJ，這六個人不用再贏一手就能多爬一名。換成 HJ 輸，他雖然失去領先，還有 13bb，可以繼續爭取後面的獎金。',
      '要把這個不對稱算出來，先從某一方的預期獎金出發。輸掉 11bb 減少多少獎金 EV，除以贏到 11bb 增加多少獎金 EV，就是這一方對另一方的泡泡係數（BF）。圖上的兩個方向，各自拿自己的損失跟收益比。',
      '以這桌目前的碼量，BB 輸掉 11bb 的損失，約是贏到 11bb 所增加獎金 EV 的 2.13 倍。從 HJ 看，這個比值只有 1.34 倍。同樣押 11bb，只有 BB 輸了就得出局。HJ 能利用的，正是 BB 想等更短的人先出局的這份顧慮。'
    ],chart:exhibit('core-final-table',0,'輸掉有效籌碼的損失，是贏到相同籌碼的收益幾倍？','先讀左邊的玩家。HJ 對 BB 和 BB 對 HJ 用的是同一桌、同一筆 11bb。',{after:1})},
    {title:'為什麼 5bb 短碼反而比 11bb 大盲更常跟？',paragraphs:[
      '先不算死錢和平手，讓贏跟輸的籌碼相同。打平需要的勝率是 BF ÷（1＋BF）。BB 約需 68%，HJ 約需 57.3%。各自減去 Chip EV 的 50%，就是這兩家面對彼此的風險溢價（RP），分別約 18% 和 7.3%。',
      '同樣輸一次就出局，CO 對 HJ 的 RP 只有約 11.7%。CO 原本就只剩 5bb，棄牌之後，還要等籌碼比自己多的人先出局。BB 能等的機會比 CO 多得多。',
      '回到實際底池。BB 已下 1bb，跟注要補 10bb 爭 23.5bb，只算籌碼需要 42.6% equity。這裡跟輸比棄牌少 10bb，跟贏卻多了 13.5bb。得失已經不對稱，不能直接把剛才的 18% 加到 42.6%。'
    ],chart:exhibit('core-final-table',1,'HJ 分別對上兩盲，換個方向看風險溢價','這是等額得失下，相對五成多出的勝率。真正的跟注門檻還要考慮底池和各家的投入。')},
    {title:'從 KJs 看出誰最不想打光',paragraphs:[
      '現在讓 HJ 推到 11bb。從 CO 開始，前面的人都棄牌才輪到下一家。CO 會跟約 13%，BTN 約 11%，兩盲各只有約 8%。',
      'KJs 在 CO、BTN 都跟，到了 SB、BB，連 KQs 都棄牌。SB 對 HJ 的 RP 比 BB 低，跟得卻更少。他還得考慮 BB 會不會一起跟，而且已經投入的盲注也比較少。',
      '有趣的是，HJ 改開到 2bb，CO 的 KJs 反而棄牌。HJ 把 TT 以上留在這個尺寸，CO 平跟還要面對三家，推回 5bb 也只讓 HJ 再補 3bb。換成 SB，KJs 可以推回 10bb，這次有機會直接讓 HJ 和 BB 棄牌。'
    ],range:matrix('HJ 推到 11bb，輪到各位置時能跟注全下的範圍','KJs',responses(11))},
    {title:'能直接拿下底池，對 87s 和 AA 值多少？',explains:['coverage-cap','opening-field-reach-two'],paragraphs:[
      '把 8♠️7♠️ 拿走，再把剩下的牌分給四家。按每家實際拿到的底牌和面對這個尺寸的策略，估計四家都棄牌的機會。HJ 開到 2bb，約有 45% 能直接拿下 2.5bb。推到 11bb，機會升到約 64%。',
      '87s 全下能讓兩盲棄掉 KJs、KQs。即使遇到 CO 或 BTN 拿這兩手跟注，還有同花、順子或兩對的機會。算進被跟後的結果，87s 全下比最小加注多約 0.035 GTOW EV。',
      '換成 AA，直接拿下底池的機會也會從約 56% 提高到 74%。但看同一手 KJs，HJ 只開到 2bb，CO 和 BTN 都棄牌，SB 就會主動推回 10bb。如果前面三家都棄牌，BB 拿 KJs 則幾乎每次平跟。AA 希望這兩家繼續投入，開到 2bb 反而比推多約 0.165 GTOW EV。',
      '這兩個 EV 差都只比較當下可選的行動。GTOW 的獎金 EV 與籌碼的 bb 單位不同，不能直接相減。',
      '換到 CO 75bb，身後剩 23、26、17bb，JTs 推到 26bb，AA 只開到 2bb。如果只剩 BB 跟，CO 實際只冒 17bb 的風險。再換一桌，HJ 50bb 對 4、12、14、16bb，33 願意推到 16bb，K2s 卻只開 2bb。33 很希望兩張高牌棄牌，K2s 即使沒把對手打掉，還有機會在翻牌拿到同花聽牌。'
    ],range:matrix('HJ 改開到 2bb，CO 和 SB 的 KJs 怎麼打？','KJs',responses(2),1),
    chart:exhibit('core-final-table',9,'HJ 拿不同手牌，四家都棄牌的估計機率','四家的底牌不會重複，未推算前三家棄掉哪些牌。兩手牌多拿下底池的機會相近，讓弱牌繼續投入的價值卻差很多。',{names:['87s 開 2bb','87s 推 11bb','AA 開 2bb','AA 推 11bb']})},
    {title:'兩桌的 BTN 都能淘汰你，51bb 和 125bb 有什麼差別？',paragraphs:[
      '再比較另外兩桌。CO 都有 45bb，第一桌身後的 BTN、SB、BB 分別有 51、33、20bb。第二桌變成 125、37、69bb。第一桌 CO 可以開 34.6%，第二桌只剩 21.3%。拿 A7o，第一桌開池比棄牌好，第二桌已經不划算。',
      '第一桌 BTN 輸掉 45bb 只剩 6bb，第二桌輸了還有 80bb。從 CO 看，兩桌對 BTN 的 RP 只差不到 1%。把方向換過來，BTN 對 CO 的 RP 從 14.6% 降到 5.3%。第二桌還多了一個能淘汰 CO 的 BB，所以不能把整段降幅都算在 BTN 一個人身上。'
    ],range:matrix('CO 同樣有 45bb，換兩桌比較 A7o、A8o 和 A9o','A7o',[['BTN 51bb','f17391-CO'],['BTN 125bb','f17188-CO']]),
    chart:exhibit('coverage-seats',2,'CO 有 45bb，跟兩種 BTN 打光時的雙向 RP','兩桌的 CO 都有出局風險。反過來比較 BTN 會失去多少爭取名次的機會，差異才明顯。',{names:['CO 對 51bb','51bb 對 CO','CO 對 125bb','125bb 對 CO']})}
  ],
  focus:'87s',holding:'8s7s',
  nodeIds:['f17465-HJ','f10130-HJ'],
  rule:'決賽桌準備開池，先看後面最深的人能讓你輸多少，再看他輸給你以後剩多少。能讓好幾家面對出局時，拿 87s 推可以打掉兩盲的 KJs。換成 AA，要找的是能讓 KJs 願意跟注或反推的尺寸。'
};


const buttons=[['全桌 15bb','t17468-BTN'],['BTN 20bb','t17636-BTN']];
const blinds=buttons.map(([label,id])=>[label,id.replace('-BTN','-BB-BTN-jam')]);
const shoves=['UTG','LJ','CO','BTN'].map(s=>[s,'t17468-BB-'+s+'-jam']);
const stages=[['剩 152 人','t11601-BTN'],['決賽桌','t17636-BTN']];

export const facing={
  id:'core-final-catch', unit:'core-final-catch',
  sources:[
    'core-coverage-button','ft-catch','ft-cover','ft-short','defence-field-four-hands','ft-switch-four',
    'defence-field-deep-nine',
  ],
  title:'決賽桌面對全下，先看推的是哪些牌，再看輸了會失去什麼',
  intro:'大盲剩 15bb，拿 7♠️7❤️。BTN 推到 15bb，SB 棄牌。你補 14bb 就能爭 31.5bb，對 BTN 的全下範圍又有將近六成 equity。這次用兩張決賽桌來比，連對手推的頻率都只差不到 1%，一桌卻要跟注，另一桌要棄牌。',
  sections:[
    {title:'同樣補 14bb，對手從哪個位置推，會讓你多跟哪些牌？',explains:['defence-field-four-hands'],paragraphs:[
      '先看千人賽最後八人，全桌對稱 15bb。前面一路棄牌，UTG、LJ、CO、BTN 各自拿到第一次入池的機會。只挑直接推 15bb 的牌來比。UTG 推不到 1%，CO 推 14%，BTN 已經推到 24%。',
      '其他人都棄牌到 BB，面對上述任何一家的全下，跟注成本都是 14bb。兩人各放 15bb，加上小盲 0.5bb 和前注 1bb。只看籌碼，需要 14 ÷ 31.5，約 44.4% equity。對每一家打光的風險溢價也一樣，都是約 13.1%。',
      'BB 拿 AQs 面對 UTG 全部棄牌，面對 BTN 卻全部跟注。UTG 的 AKs 留在最小加注，AKo 卻有約 36% 直接推。拿 AQs 能擋掉三組 AKo，對手仍有約 3.3 組會推。兩人都中頂對 A，AQ 會輸踢腳。BTN 還會推 AJo、ATo、QJo，輪到 AQ 壓制這些牌。估計 AQs 對這兩個全下範圍的 equity 分別只有約 51% 和 64%。',
      '換成非對稱碼量，BB 有 25bb，UTG 只剩 12bb。這桌 UTG 只有約 0.25% 會直接推，其中過半是 AQo。這次 AQs 可以跟，AJs 卻得棄。原因很具體，對上 AQo，AJs 容易輸踢腳，AQs 還有同花的優勢。遇到這麼少見的全下，先看對手把哪些大牌留在其他尺寸。'
    ],range:matrix('全桌 15bb，先看 AKo、AJo 和 QJo 是開到 2bb 還是直接推','AKo',[['UTG','t17468-UTG'],['LJ','t17468-LJ'],['CO','t17468-CO'],['BTN','t17468-BTN']]),
    comparison:distribution('全桌 15bb，各位置直接推到 15bb，只有 BB 還沒行動',shoves,[['BB 棄牌','fold'],['BB 跟注','call']],'每列從 BB 面對全下時開始算。跟注率從約 3.3% 增到 7.9%，即使出局的代價一樣，也會因對手的選牌而改變。',1)},
    {title:'兩位 BTN 都推約四分之一，77 會遇到一樣的牌嗎？',paragraphs:[
      '第二桌從 UTG 到 BB 是 45、50、35、25、40、20、10、15bb。BTN 還有 20bb，推到 15bb 就能讓兩個盲位都面對全下。BB 跟輸就出局，BTN 輸給 BB 還有 5bb。',
      '先看 BTN 為什麼把 22 和 AA 分開打。兩次都假設 SB 棄牌。BTN 拿 22 直接推，能打掉 BB 的 KJo，連比自己大的 33 也會棄牌。拿 AA 開到 2bb，BB 的 KJo 每次平跟，33 甚至每次都推到 15bb。同樣是對上 33，拿 22 希望對手棄牌，拿 AA 卻希望他主動打光。',
      '再比較 TT 和 K4s。全桌 15bb 時，TT 約有四組推，K4s 幾乎全推。換成第二桌，這兩手都只開到 2bb。77 少碰到 TT，卻也少遇到只有一張高牌的 K4s。',
      '再看下半部的 T9o。原本一組都不推，第二桌卻多了約十一組，T 和 9 都能靠配對反超 77。扣掉跟手上兩張 7 衝突的組合再估算，77 對兩段全下範圍約有 58.4% 和 58.6% equity。這是單挑估計，沒有推算前面六家各自棄掉哪些牌。'
    ],range:matrix('BTN 能推到 15bb，哪些牌改成最小加注？','TT',buttons)},
    {title:'剩下 14bb 可以等誰出局？',explains:['ft-switch-four','defence-field-deep-nine','ft-short'],paragraphs:[
      '在兩張桌上，BB 棄牌都留 14bb，跟贏都拿到 31.5bb。第一桌另外七家碼量都接近，這時出局，直接放棄了再往上多跳一個獎金級距的機會。',
      '換到第二桌，BB 起手只有第七多。前四名至少都有 35bb。贏下這一手，自己就能超過 HJ，也能把原本有 20bb 的 BTN 打到只剩 5bb。BB 對 BTN 的 RP 從第一桌的 13.1% 降到 9.2%。桌上多一個只有 10bb 的 SB，依然不足以讓 BB 跟得更緊。',
      '用手上的 77 驗證。第一桌跟注比棄牌少 0.30 個 GTOW EV 單位，第二桌卻多 0.18。這裡比較的是各桌跟注與棄牌的差額，不能把獎金 EV 讀成 bb。',
      '跟輸會剩多少，也會改變答案。第二桌 BB 拿 JTs，面對 BTN 推到 15bb 要棄，面對 SB 推 10bb 卻能跟。後者跟注更便宜，輸了還有 5bb。',
      '再看兩桌跟注價格相同的例子。CO 和 BB 互換 4bb 和 16bb，UTG 和 HJ 也對調了 24bb 和 50bb。CO 有 16bb 時推到 14bb，有 4bb 時全推。BTN 和小盲都棄牌，多出的籌碼退回，BB 兩次都補 3bb 爭 9.5bb。54s 的 equity 都在 37% 左右。BB 只有 4bb 時棄牌，有 16bb 時卻能跟。',
      '這個差別有時足以讓你棄掉一手有六成以上 equity 的牌。另一桌 BB 32bb 拿 99，對 HJ 75bb 的全下估計有 63.8%，對 CO 12bb 只有 62.5%。前者輸了出局，RP 約 18.3%，要棄牌。後者輸了還有 20bb，RP 約 4.3%，反而能跟。'
    ],chart:exhibit('core-final-catch',3,'BB 的 77 面對 BTN 推到 15bb，跟注相對棄牌的 EV','兩桌底池一樣大，BB 都可能出局，七名對手在各個結果下的碼量分布卻不同。',{after:1})},
    {title:'對照兩張 BB 的牌表，這次多跟的牌集中在哪裡？',paragraphs:[
      '先看對角線。全桌 15bb 時，BB 從 88 開始跟，88 本身還會棄約兩成。第二桌 77、66 都跟，55 還是棄牌。右上角多了 KQs 和 A9s，左下角的 KQo 在兩桌都得棄。',
      '為什麼不直接把 44.4% 加上 13.1%？這樣會得到 57.5%，剛好讓你在第一桌拿 77 做錯決定。13.1% 是等額得失的參考。這裡跟輸比棄牌少 14bb，跟贏卻多出 17.5bb，平手還能繼續爭獎金。',
      '實戰可以先抓相鄰的分界。同樣剩 15bb 在大盲，這兩桌最值得回頭看的是 66 到 88 和 KQs。拿到同樣的 77，先確認自己跟贏後能超過誰，也要看棄牌以後還有誰比自己短。'
    ],range:matrix('BTN 推到 15bb，SB 棄牌，BB 拿什麼跟注？','77',blinds)},
    {title:'同一桌碼量，回到泡沫期，77 有更多 equity 卻得棄牌',paragraphs:[
      '把第二桌的八個碼量全部保留。BTN 20bb 推到 15bb，SB 10bb 棄牌，BB 15bb 拿 77。這次換成千人賽剩 152 人，前 150 名有獎金。',
      '先看 BTN。泡沫期會推的 76s、K4s，到了決賽桌都不推了。這兩手都是 77 喜歡遇到的牌。76s 中一對還是落後，K4s 也只有一張高牌。反過來看，泡沫期只開到 2bb 的 88、99，到了決賽桌都有過半直接推。77 更常遇到比自己大的對子，equity 就降了下來。',
      '從 BB 看，兩次棄牌都剩 14bb。泡沫期再等兩人出局就有獎金，現在跟輸卻一毛都拿不到。到了決賽桌，已經保住第八名的獎金，跟贏還能超過 HJ，讓 BTN 變成全桌最短。BB 對 BTN 的風險溢價從 17.5% 降到 9.2%。',
      '回頭看跟注和棄牌的差額。泡沫期的 77 雖有 63.7% equity，跟注卻少賺約 0.14 GTOW EV。決賽桌只剩 58.6%，跟注反而多賺約 0.18。推的範圍和出局的代價都變了，光看到對手推得更寬，還不能決定自己要多跟。',
    ],range:matrix('BTN 有 20bb，先看 99 和 76s 各自怎麼開池','99',stages,1),
    comparison:comparison('BTN 推到 15bb，SB 棄牌，BB 拿 77',['階段','BTN 推','77 equity','BB 的 RP'],
      ()=>stages.map(([label,id])=>{
        const table=tables.find(t=>t.id+'-BTN'===id);
        const shove=nodes[id].actions.find(a=>a.code==='R15');
        return [label,[shove.freq,versus(id,'77','R15').eq,pair(table,7,5).rp]];
      }),
      'BTN 推的頻率以輪到他開池的全部手牌為分母。77 的 equity 扣掉兩張 7，只對 BTN 推到 15bb 的牌估算。RP 從 BB 面對 BTN 的方向看，用等額得失計算，不能直接加在 44.4% 上。',
      {columnColors:['jam','neutral','neutral'],after:2})},
    {title:'全桌一起加深到 20bb，大盲的 ATo 還能跟嗎？',explains:['ft-catch','core-coverage-button'],paragraphs:[
      '再做一組比較。把全桌籌碼一起改成 10、15、20bb，固定 BTN 直接全下、SB 棄牌。10bb 時 BB 連 A9o 都跟。到了 15bb，A9o 棄牌、ATo 跟注。20bb 連 ATo 也不跟了。',
      '全桌從 15bb 變 20bb，BTN 的 open jam 從 24% 降到約 11%，ATo 對全下範圍的估計 equity 從 58% 降到 55%。剛才要補 14bb，現在要補 19bb 爭 41.5bb，光看籌碼，打平門檻已經從 44.4% 升到 45.8%。先檢查對手拿哪些弱 A 全下，比直接從 15bb 的牌表刪掉一排牌可靠。',
      '如果只有 BTN 是 20bb，還要看兩盲。SB、BB 分別有 17、32bb 時，BB 的 ATo 每次都跟。換成 88、25bb，BB 每次都棄。扣掉自己的 A 和 T，BTN 全下範圍裡的 AJ、AQ、AK 從約 12 組減到 4 組，但整段也從約 106 組縮到 15 組。已經看到全下的時候，你反而更常遇到這些強 A。'
    ],chart:exhibit('ft-catch',0,'全桌對稱碼量，BB 跟注 BTN 直接全下的頻率','A9o 和 ATo 都帶 A，對手直接推的牌越集中在大牌，踢腳差一張就越值得仔細看。')}
  ],
  focus:'77',holding:'7s7h',
  nodeIds:['t17636-BB-BTN-jam',...shoves.map(([,id])=>id),'t17311-BB-BTN-jam','t17257-BB-BTN-jam','t17311-BTN','t17257-BTN'],
  rule:'先分出對手用這個尺寸全下的牌，再估你對它的 equity。價格和 equity 都很接近時，換到整桌的角度，分別看棄牌、跟贏、跟輸後每個人還有多少籌碼。多一個短碼，自己未必就要少跟。'
};

const smallFour='t17488-BB-BTN4';
const fullFour=smallFour+'-jam';

export const later={
  id:'core-final-four', unit:'core-final-four',
  sources:[
    'ft-four','ft-depth-six','defence-field-ace-four','defence-field-ten-suited','defence-field-two-prices',
    'ft-five',
  ],
  title:'面對 4bet，哪些牌可以再推，卻不能跟注全下？',
  intro:'千人賽決賽桌，八人都是 50bb。BTN 開到 2.1bb，SB 棄牌，BB 加到 11.5bb。BTN 現在可以 4bet 到 23bb，也可以直接推 50bb。兩條線都可能打光，BB 拿 6♠️5🔷 面對前者卻幾乎每次都推，面對後者每次都棄牌。',
  sections:[
    {title:'65o 是怎麼進入 3bet 範圍的？',explains:['ft-five'],paragraphs:[
      '回到 BTN 剛開池。BB 補 1.1bb 就能看翻牌。BB 平跟約 69%，加到 11.5bb 的牌只有約 10%。先找 QQ、KK、AA 和 AK，這些牌都想把底池打大。再看 JJ、77、AJo，多半留在跟注範圍，往下反而找得到 A2o 和部分 65o。',
      '中等牌力的手牌平跟就有不錯的 EV，拿去 3bet 卻容易讓較弱的牌棄牌。反而是部分不太想平跟的弱牌，跟最強的牌一起加注。因此大盲的 3bet 範圍呈現極化。',
      '65o 只有約 18% 加到 11.5bb，其餘大多跟注。65s 更願意平跟，兩張同花能讓它在更多翻牌上繼續。從 12 組 65o 開始，沿著 BB 做 3bet 這條線，平均只剩約 2.17 組。',
      '這個取捨到 20bb 還看得到。BB 拿 K5o 約 42% 加到 5bb，K8o 只剩 4%。這個尺寸幾乎總能打掉 BTN 的 K6s。平跟留下 K6s，兩家在 K 高牌面都中頂對，K8o 能向它拿價值，K5o 卻得擔心踢腳。兩手各自加注跟平跟的 EV 都很接近。'
    ],range:matrix('BB 面對 BTN 開到 2.1bb，哪些牌用來 3bet？','65o',[['BB 50bb','t17488-BB-BTN']])},
    {title:'BTN 的 4bet 範圍，23bb 和全下各留了哪些牌？',explains:['ft-four'],paragraphs:[
      'BB 加到 11.5bb，輪到 BTN 時，約 70% 直接棄牌，16% 平跟。剩下的牌再分兩邊，約 4% 加到 23bb，約 10% 全下。兩個數字的分母都是已經開池、現在面對 3bet 的範圍。',
      'AA 約 88% 加到 23bb，AKs 全部用這個尺寸，KK 和 AKo 卻多半直接推。QQ 可以平跟，讓 BB 原本拿來詐唬的牌留下來，翻後還有位置。拿 AA 則樂見 BB 主動把剩下的 38.5bb 也推進來。',
      '打開 A9o。這手牌約有一半加到 23bb，其他多半棄牌。拿一張 A 能擋住 BB 的 AA 和 AK。再看 BB 推回來的那一刻，A9o 還願不願意補 27bb，才知道 BB 的 5bet 可能打掉哪些牌。',
      '碼量短一點，更要分清楚哪些強牌希望對手留下來。BTN 有 20bb，遇到 15bb 的大盲加到 4bb。只看已經開到 2bb 的牌，AQo 全推，QQ 只推約 26%，AA 每次平跟。AA 不怕翻出更大的牌，還擋住不少可能跟注全下的強 A，平跟才有機會讓對方用較弱的牌繼續下注。'
    ],range:matrix('BTN 面對 11.5bb，對照有後手的 4bet 與直接全下','A9o',[['BTN 再決定','t17488-BTN-BB3']])},
    {title:'同樣再投入 38.5bb，哪一次還能讓 BTN 棄牌？',explains:['defence-field-ace-four'],paragraphs:[
      'BTN 加到 23bb，BB 可以推到 50bb。BTN 還要補 27bb，可能棄牌。換成 BTN 先推滿 50bb，BB 同樣要再投入 38.5bb，這次一跟注就攤牌。',
      '先按 BB 自己前面的行動加權。原本 2.17 組 65o，面對 23bb 幾乎全部再推。面對全下，能拿來跟注的一組都沒有。這兩個結果都從同一批 2.17 組開始，不能加起來算。',
      '先算跟注。BB 補 38.5bb 爭 101.5bb，光看籌碼也需要 37.9% equity。扣掉手上的 6 和 5，對 BTN 直接推 50bb 的範圍估計只有 31.8%。即使還沒把出局的代價算進來，跟注就已經不划算。',
      '也不能一拿到 65o 就把 50bb 全推進去。面對 BTN 開到 2.1bb，BB 直接推比棄牌少約 0.075 GTOW EV。只有先加到 11.5bb，再遇到 BTN 的 23bb，這個全下才成立。',
      '把有效籌碼換成 30bb，BB 拿 A4o 已加到 7bb。BTN 加到 14bb 時，BB 約 86% 直接推。BTN 推滿 30bb，BB 卻從不跟注。兩次都要再放 23bb，只有前一次還能讓 BTN 棄牌。'
    ],range:matrix('BB 的 3bet 遇到兩種 4bet 後，65o 還能怎麼打？','65o',[['加到 23bb',smallFour],['推 50bb',fullFour]]),
    chart:exhibit('core-final-four',3,'BB 從 12 組 65o 開始，沿著自己的行動還剩多少組？','後兩列分別是 BTN 的兩種回應。全場會不會真的走到這裡，還得看 BTN 有多常 4bet。',{names:['先加 11.5bb','遇 23bb 再推','遇 50bb 跟注'],after:1})},
    {title:'5bet 要打掉哪一段牌？',explains:['ft-depth-six'],paragraphs:[
      'BB 推到 50bb，BTN 還要補 27bb 爭 101.5bb。只算籌碼，約有 26.6% equity 就打平。面對 BB 整段 5bet，A9o 和 A8o 卻全部棄牌。先前加到 23bb 的這兩手加起來約 10.55 組。現在補 27bb，A9o 比棄牌少約 0.26 個 GTOW EV 單位，A8o 少約 0.31。這就是 BB 能打掉的一大段範圍。',
      '拿 65o，這些不同花 A 都沒被擋掉。拿 A2o，對方的 A9o 和 A8o 各少掉四分之一的組合。這樣看起來，65o 應該更常讓 BTN 棄牌。但別忘了，手上一張 A 還會擋掉對手願意跟到底的牌。',
      '同一個問題也可以往前問到 BTN 的 4bet。拿 A6o 開到 2bb，10bb 遇到大盲加到 4bb，再推 8bb 就有機會贏下 7.5bb。25bb 遇到大盲加到 6bb，這次要推 23bb 去爭 9.5bb。就算後一桌能讓大盲棄牌約七成，算進名次獎金，直接推仍輸給棄牌。'
    ],range:matrix('BTN 已經加到 23bb，A9o 和 AKs 面對 5bet 要怎麼打？','A9o',[['BTN 面對 11.5bb','t17488-BTN-BB3'],['BTN 面對 50bb','after17488-BB-BTN-50-BTN']]),
    chart:exhibit('core-final-four',6,'BTN 先加到 23bb，面對 BB 的 5bet jam','以 BTN 先前 4bet 的組合計算。AA、AKs 願意跟，A9o、A8o 則是 BB 想讓對手棄牌的部分。')},
    {title:'拿 A2o 更常讓對手棄牌，為什麼最後推的是 65o？',explains:['defence-field-two-prices'],paragraphs:[
      '只看能核對到逐手回應的牌。BB 拿 65o，BTN 約有 13.10 組棄牌、12.28 組跟注。改拿 A2o，棄牌剩 9.83 組，跟注卻只剩 7.92 組。光是 AA 就從六組剩三組。原本會跟注的組合少得更多，整體棄牌率反而提高了。',
      '被跟注時，65o 還有約 28.5% equity，A2o 只有約 19%。對上 AK，65o 兩張牌配到一對都可能反超，A2o 配到 A 卻還輸踢腳。這手 A 擋住部分強牌的好處，不夠彌補被跟時的差距。',
      '原解裡 65o 推比棄多約 0.145，A2o 卻少約 0.016。少數極低頻的 4bet 沒有完整回應，扣掉 BB 底牌後合計約 0.074 組。棄牌率和被跟的 equity 都是依已有逐手資料估算。',
      '也別從一次結果推論，弱 A 的踢腳越大就越適合推。另一桌 25bb 的 BB 加到 5bb，20bb 的 BTN 再加到 10.5bb。BB 的 A4o 超過一半再推，A6o 卻只推約 1%。兩手擋掉的 AK 一樣多，對 10.5bb 整段範圍的 equity 也只差約 0.14%。單靠這兩項解釋不了頻率差距。'
    ],chart:exhibit('core-final-four',7,'BB 推回去，BTN 多常棄牌？跟注以後 BB 還有多少 equity？','前兩列看對手，後兩列看自己。A2o 更常讓對方棄牌，但更怕對方跟注。')},
    {title:'實戰最值得先改的是哪一個動作？',explains:['defence-field-ten-suited'],paragraphs:[
      'BB 一開始拿 65o，平跟與 3bet 的 EV 相差不到 0.001，這麼小的差距可能受收斂誤差影響。把少數 3bet 簡化成跟注，和已經做了 3bet 卻跟注 BTN 的全下，嚴重程度差得很遠。',
      '換一張決賽桌，先看對手的 4bet 裡，還有沒有 A9o、A8o 這種願意加注、卻不願意跟注全下的牌。若身後還有其他人能跟注，也要把那一家的範圍算進來。',
      '最後，先前的選擇也會決定這個錯誤多常出現。20bb 的 BTN 面對 40bb 大盲加到 5bb，再加到 10.5bb。BB 拿 ATs、99 都能推，可是原本四組 ATs 約有 2.8 組先加到 5bb，六組 99 卻只剩約 0.056 組。要練這次反推，先看 ATs 更有用。'
    ],chart:exhibit('core-final-four',4,'BB 已經加到 11.5bb，65o 再投入 38.5bb 相對棄牌的 EV','兩列的籌碼成本相同。對手先推滿時，BB 沒有機會讓更好的牌棄牌。',{names:['對 23bb 推','對 50bb 跟']})}
  ],
  focus:'65o',holding:'6s5d',
  rule:'看見某手牌幾乎每次都 5bet，先乘回前面的 3bet 頻率。接著分開檢查對手能棄掉的牌、願意跟注的牌，最後才比較自己被跟時的 equity。手上有阻擋牌，只回答了其中一部分。'
};
