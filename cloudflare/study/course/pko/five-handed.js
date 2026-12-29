import {articleById} from '../../catalog.js';
import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const actors=['CO','BTN','SB','BB'];
const labels=['CO 5bb','BTN 6bb','SB 10bb','BB 11bb'];
const min=actors.map(p=>'ft-17132-HJ-'+p+'-R2');
const all=actors.map(p=>'ft-17132-HJ-'+p+'-R11');
const back='return-17132-HJ-R2-';
const single=['R5-F-F-F','F-R6-F-F','F-F-R10-F','F-F-F-R11'].map(s=>back+s);

export const shortField={
  nodeIds:['ft-17132-HJ-CO-R2'],focus:'A7s',holding:'Ah7h',
  id:'covered-final-ace-seven',unit,
  sources:['covered-final-king-ten','covered-final-hijack-nines','covered-final-hijack-six'],
  title:'決賽桌身後四家只剩 5 到 11bb，最大碼開到 2bb 和直接推，短碼怎麼防守？',
  intro:'千人 PKO 剩八人。前三家棄牌，HJ 有 24bb，後面四家分別有 5、6、10、11bb。HJ 開到 2bb，CO 拿 A7s 每次推。換成 CO 棄牌，BTN 拿同樣的 A7s，卻每次棄牌。輪到 BTN，身後少了一家，自己還多 1bb，為什麼 A7s 反而要棄？',
  sections:[
    {title:'先看最大碼怎麼把手牌分給兩個尺寸',paragraphs:[
      '前三家原本有 8、7、9bb，都已經棄牌。HJ 比身後任何一位都多一倍以上。原解約 21% 開到 2bb，另外約 36% 推到 11bb。這兩個數字只告訴我們後面會遇到什麼尺寸，還看不出哪一段比較好防守。',
      '看 HJ 的 A7s 和 A6s。A7s 每次只開到 2bb，A6s 每次直接推。KTs 和 A9o 也幾乎都先推了。77 約六組開到 2bb，88 卻只剩約 0.36 組。再往弱牌看，Q7o、43s 幾乎全部開到 2bb，97o 也有七成開到這個尺寸。',
      '同時有 77、A7s 和 97o，為什麼用 2bb？先看其中最短的一家。CO 只有 5bb，HJ 花 2bb 已經能讓他面對要不要打光的決定。等 CO 真推回來，價格又很便宜。',
    ],range:{label:'HJ 有 24bb，身後四家都不超過 11bb',ids:['f17465-HJ','f17132-HJ'],labels:['一般賽','PKO'],hand:'77',after:0}},
    {title:'最短的 5bb 推回去，能不能讓 HJ 棄牌？',paragraphs:[
      'CO 推 5bb，BTN 和兩盲都棄牌。HJ 再補 3bb，最後底池 12.5bb。只看底池，跟注要 24% equity。HJ 拿 97o 對 CO 的推牌範圍，估計有約 30%。回到原解，HJ 原本開到 2bb 的牌在這裡全部跟。',
      '換成 CO 棄牌、BTN 推 6bb、兩盲棄牌。HJ 要補 4bb 爭 14.5bb，門檻約 27.6%。還是有約 98% 的牌會跟，但 Q7o 只剩約一半跟。BTN 多出的 1bb 確實能讓 HJ 多棄一點，卻不到可以靠棄牌率放心推的程度。',
      '站回短碼那一方。CO 拿 A7s 推比棄牌高約 0.059 獎金 EV，BTN 低約 0.050。最短碼是 CO，BTN 若選擇棄牌，還有一位比自己少 1bb 的玩家留在桌上。BTN 身後雖然少一家，現在推卻要多冒 1bb 的風險，還可能比 CO 先出局。',
    ],range:{label:'HJ 已經開到 2bb，只有一位短碼推回來',ids:single.slice(0,2),labels:['CO 推 5bb','BTN 推 6bb'],hand:'Q7o',after:0},
    chart:evidence('covered-final-hijack-nines',4,'只剩一人全下，HJ 跟注相對棄牌的獎金 EV','對 5bb 全部跟注的結論只限其餘人都已棄牌。',1)},
    {title:'把 CO、BTN 的口袋對和同花 A 放在一起看',paragraphs:[
      'PKO 面對 2bb，CO 和 BTN 的 66、A6s 都棄牌，KQo 都推。中間的 77，CO 每次推，BTN 只推約 39%。對 CO 而言，HJ 開到 2bb 還有約四組 66，拿 77 有機會對上自己領先很多的小對子。',
      '如果 HJ 直接推到 11bb，兩家拿 66、77、A6s、A7s、KQo 都跟。CO 只要出到 5bb，BTN 只出到 6bb。這些牌要對付的也改成 HJ 比較寬的全下範圍。看到更大的尺寸，兩位短碼反而多玩了一些。',
      '要跟一般賽比，先固定前面的尺寸。一般賽 HJ 開 2bb，CO 拿 A7s 不推，BTN 卻每次推。到了 PKO，兩個位置剛好反過來。兩種賽制的 HJ 在 2bb 裡分配的牌也換了，不能把其中一家的比例直接搬過去。',
    ],range:{label:'HJ 的兩個尺寸，短碼面對的是全下還是反推的機會？',ids:[min[0],min[1],all[0],all[1]],labels:['CO 對 2','BTN 對 2','CO 對 11','BTN 對 11'],hand:'A7s',after:0},
    chart:evidence('covered-final-ace-seven',3,'HJ 開到 2bb，兩個短碼推回去相對棄牌的獎金 EV','HJ 已開池，中間的玩家都棄牌。KQo 兩家都推，A7s 和 77 在兩個位置的價值卻不同。',1)},
    {title:'兩盲的 KTs，為什麼剛好相反？',paragraphs:[
      'HJ 開到 2bb，CO 和 BTN 棄牌。SB 拿 KTs 幾乎每次推 10bb，BB 拿 KTs 卻每次平跟。BB 可以補 1bb，看 5.5bb 的底池，後面再也沒有人能加注。SB 平跟要再補 1.5bb，還要擔心 BB 反推。',
      'HJ 若直接推，SB 的 KTs 每次棄牌，等到 SB 棄牌，BB 的 KTs 每次跟。前者跟注比棄牌低約 0.16 獎金 EV，後者卻高約 0.07。同花潛力兩家都有，BB 已經放了比較多，又能確定只打單挑。',
    ],range:{label:'CO 和 BTN 已棄牌，小盲先決定，或小盲棄牌後輪到大盲',ids:[min[2],min[3],all[2],all[3]],labels:['SB 對 2','BB 對 2','SB 對 11','BB 對 11'],hand:'KTs',after:0}},
    {title:'回到 HJ，面對兩盲的全下還能全部跟嗎？',paragraphs:[
      'HJ 先開到 2bb。單獨跟 SB 要補 8bb 爭 22bb，跟 BB 要補 9bb 爭 23.5bb。HJ 拿 A6o 分別約有 37.3% 和 37.5% equity。只看勝率幾乎一樣，但只算底池的跟注門檻從 36.4% 升到約 38.3%。',
      '原解 A6o 跟 SB 和棄牌幾乎一樣，跟 BB 卻低約 0.22 獎金 EV。A2o 兩家都棄、A8o 兩家都跟。剛才 CO 推 5bb，連 97o 都能跟，現在面對兩盲的全下，97o 兩次都棄。',
    ],range:{label:'只有一位盲位全下，HJ 原本開到 2bb 的哪些牌能跟？',ids:single.slice(2),labels:['SB 推 10bb','BB 推 11bb'],hand:'A6o',after:0}},
  ],
  rule:'大碼先開 2bb，最短碼反推以前先算對手還要補多少。5bb 的 CO 幾乎沒有機會單靠反推把 HJ 打掉，拿什麼牌打光就更重要。換到大盲，還要把只補 1bb 就能看翻牌的好處算進去。',
};

const over='return-17132-HJ-R11-C';
const two=back+'R5-R6';
const both=two+'-F-F';
const isolate=['R5-F-F','F-R6-F','F-F-R10'].map(line=>back+line);

export const secondPush={
  nodeIds:['return-17132-HJ-R2-R5'],focus:'88',holding:'8s8d',
  id:'covered-final-second-jam',unit,sources:['covered-final-button-six','covered-final-queens-through','covered-final-small-pots'],
  title:'第一個短碼已經全下，第二個人要用多強的牌跟著打光？',
  intro:'決賽桌從 HJ 開始依序有 24、5、6、10、11bb。HJ 先開到 2bb，CO 把 5bb 推進來。你在 BTN 拿 88，只比 CO 多 1bb。若只跟 CO 打光，你贏了能拿賞金，輸了還有 1bb。問題是兩盲都還沒行動，HJ 也可以跟注，這最後 1bb 不見得保得住。',
  sections:[
    {title:'只比 CO 多 1bb，這一盲能保住你嗎？',paragraphs:[
      '先看 BTN 推到 6bb，兩盲都棄牌，HJ 跟注的情況。主池是三家各 5bb，加上兩盲和前注，共 17.5bb。BTN 另外和 HJ 各放 1bb，形成 2bb 的邊池。',
      'CO 最大、你第二、HJ 最小，你可以收下邊池的 2bb。要是 CO 最大、HJ 第二，這次連最後 1bb 也輸了。只比 CO 深，並不保證自己不會出局。',
      '原解 BTN 拿 88 每次棄牌，99 每次推。只對 CO 先推的範圍，兩手估計 equity 分別約 47% 和 50%。把後面兩盲和 HJ 的決定都算進來，88 推比棄牌低約 0.38 獎金 EV，99 高約 0.13。',
    ],range:{label:'HJ 開 2bb、CO 推 5bb，輪到 BTN 或 BTN 棄牌後輪到 SB',ids:[back+'R5',back+'R5-F'],labels:['BTN 6bb','SB 10bb'],hand:'88',after:0},
    chart:evidence('covered-final-second-jam',1,'CO 先推，BTN 推到 6bb 相對棄牌的獎金 EV','88 和 99、AJo 和 AJs，分別落在再推的兩側。',1)},
    {title:'HJ 改成先推 11bb，CO 跟 5bb，BTN 要怎麼調整？',paragraphs:[
      '兩種情況你自己都要投入 6bb。但前者 HJ 先開到 2bb，CO 主動推。現在 HJ 已經推到 11bb，CO 才跟。若 CO 棄牌，BTN 願意跟約 14%。多了一個人先跟，剩下約 6%。',
      '99 兩次都能跟，88 和 A7s 卻從每次跟改成每次棄。CO 棄牌時，AJo 每次跟。換成 CO 已跟注，BTN 的 ATs 幾乎每次跟，AJo 卻每次棄。只看 CO 願意跟的牌，AJo 約有 52% equity，還比 ATs 的 50% 高一點。只看 HJ 推的牌，ATs 則約 64%，略高於 AJo。',
      '不能把兩個單挑的勝率取平均，當成三家一起攤牌的結果。ATs 有同花潛力，碰到兩手大牌，仍有機會用同花同時贏過兩家。原解 ATs 跟比棄牌多約 0.019 獎金 EV，AJo 卻少約 0.078。換回 HJ 只開 2bb、CO 主動推，連 ATs 都要棄。',
    ],range:{label:'6bb 的 BTN，先看前面是誰主動全下',ids:[all[1],over,back+'R5'],labels:['HJ 推、CO 棄','HJ 推、CO 跟','HJ 開、CO 推'],hand:'ATs',after:0}},
    {title:'CO 和 BTN 都推了，兩盲還能加入哪些牌？',paragraphs:[
      '回到 HJ 開到 2bb、CO 推 5bb、BTN 再推 6bb。SB 整體只有約 3.5% 推，SB 棄牌後 BB 也只有約 3.7% 推。兩個位置的 99 都幾乎不推，TT 和 AKo 幾乎都推。AQs 在 SB 幾乎每次棄，在 BB 卻有約 84% 推。',
      '第一個短碼 CO 推，AQs 對他估計有約 55% equity。第二個短碼 BTN 再推，AQs 對他只剩約 41%。剛才在 BTN 已經知道，連 88 和 AJo 都不願意跟著打光。先後兩段推牌的強度差很多。',
      '輪到 SB，後面還有 11bb 的 BB 和 24bb 的 HJ 可以淘汰你。輪到 BB 時，SB 已經棄牌，只剩 HJ 還能淘汰你。兩個盲位都能拿 CO 和 BTN 的賞金，後面還有幾家沒回應卻不一樣。',
    ],range:{label:'兩名短碼都推，盲位還能拿什麼牌再推？',ids:[two,two+'-F'],labels:['SB 10bb','BB 11bb'],hand:'AQs',after:0},
    chart:evidence('covered-final-queens-through',2,'面對 CO 和 BTN 先後全下，盲位也推相對棄牌的獎金 EV','AQs 有同花潛力，在 BB 已經略高於棄牌。AQo 兩家都明顯不夠。',1)},
    {title:'兩盲都棄，回到 HJ，為什麼 43s 跟，A8o 卻棄？',paragraphs:[
      'HJ 還要補 4bb。只剩 CO 推，原本開到 2bb 的牌全部跟。只有 BTN 推，約 98% 跟。兩個人都推，跟注率卻降到 54%。43s 和 97o 每次跟，A8o、Q8o 每次棄。',
      'A8o 單挑 CO，估計有約 35% equity，比 43s 的 33% 高。加入 BTN 的強牌，A8o 容易面對更大踢腳的 A。43s 卻可以靠順子、同花，或兩張跟對方大牌較少重疊的底牌反超。',
      '按三家能同時拿到的牌加權，再計入其他五家的棄牌。主池 17.5bb，43s 約有 23% equity，A8o 只有約 17%。邊池只有 2bb，43s 也從中多拿一點。兩個池加起來，43s 平均收回 4.69bb，A8o 只有 3.45bb。跟注需要再補 4bb，43s 單看籌碼就有賺。原解的獎金 EV 也呈現相同方向，43s 跟注比棄牌多約 0.39，A8o 則少約 0.21。',
    ],range:{label:'HJ 已開到 2bb，兩盲都棄牌，改變前面誰先推',ids:[single[0],single[1],both],labels:['只有 CO','只有 BTN','兩人都推'],hand:'A8o',after:0},
    chart:evidence('covered-final-small-pots',3,'HJ 同時面對兩個短碼，主池和邊池各有多少估計 equity？','主池要一起對付 CO 和 BTN，邊池只比較 HJ 和 BTN。這兩個池差了 15.5bb。',1)},
    {title:'遇到這種牌局，最先要調整哪幾手？',paragraphs:[
      '先比較 88 和 99。站在 BTN，前面只有 HJ 直接推，兩手都跟。CO 多跟進來，88 要放掉。站在 BB，CO 和 BTN 都已經先推，連 99 也很少能再推，通常要到 TT。',
      'suited broadway 也有類似的順序。HJ 推、CO 跟，BTN 能留下 ATs。HJ 先開、CO 和 BTN 都推，SB 連 AQs 都要放掉。每多一位真的願意把籌碼放進去的人，都要把他選過的牌重新算一次。',
    ],chart:evidence('covered-final-button-six',1,'HJ 已經推滿，BTN 的跟注範圍如何隨 CO 的動作改變？','先固定 HJ 的尺寸，只改變 CO 有沒有跟注。')},
  ],
  rule:'看到第二個人全下，先辨認他是跟注還是再推。跟著打光前，確認自己能贏哪個池、還有誰能淘汰你。第一個短碼願意推 77，不代表第二個人也願意拿 77 加入。',
};

const fixed=['after17132-HJ-CO-11-HJ','after17132-HJ-BTN-11-HJ'];
const twoBlinds=back+'F-F-R10-R11';

export const samePrice={
  nodeIds:['after17132-HJ-CO-11-HJ'],focus:'66',holding:'6s6d',
  id:'covered-final-isolate-sixes',unit,sources:['covered-final-second-blind','covered-final-isolate-share','covered-final-blind-pots'],
  title:'大盲一樣推到 11bb，前面 5bb 換成 6bb，為什麼中對多跟、AQo 反而少賺？',
  intro:'PKO 決賽桌，HJ 有 24bb，開到 2bb。第一手 CO 推 5bb，BTN 和 SB 棄牌，BB 再推 11bb。第二手 CO 棄牌，BTN 推 6bb，SB 棄牌，BB 一樣推 11bb。HJ 拿 66，都要再補 9bb，第一手只跟三成，第二手卻幾乎每次都跟。',
  sections:[
    {title:'第二手多了 1bb，哪一個池卻變小了？',paragraphs:[
      '第一手最短的是 CO。HJ、CO、BB 各放 5bb，加上 SB 棄掉的半個盲和 1bb 前注，主池 16.5bb。HJ 和 BB 又各放 6bb，單獨爭 12bb 邊池。',
      '第二手最短的是 BTN，三家各放 6bb，主池變成 19.5bb。HJ 和 BB 卻只各剩 5bb 進邊池，邊池縮到 10bb。整個底池多了 1bb，拆開來卻是三人一起爭的多 3bb，兩人單挑的少 2bb。',
      '所以不能把多出來的 1bb 直接當成給 HJ 的折扣。假設一手牌在主池只有三成，邊池有五成，就算勝率完全不變，多出來的 3bb 平均分到 0.9bb，少掉的 2bb 卻會少拿 1bb。',
    ],chart:evidence('covered-final-isolate-sixes',0,'同樣補到 11bb，第一個全下的短碼換座後，各池有多少 bb？','兩次都是 BB 再推，SB 棄牌。先算最短的一份，再把其餘籌碼留給 HJ 和 BB。')},
    {title:'輪到大盲時，他面對的兩段推牌強度也不同',paragraphs:[
      '看 BB 的 88。HJ 開到 2bb，CO 推 5bb，BTN 和 SB 棄牌，BB 每次再推 11bb。BTN 先推 6bb，BB 拿 88 卻每次棄牌。ATs 也幾乎完全照這個方向改變。',
      '單挑 CO 的推牌範圍，88 估計有約 47% equity，換成 BTN 約 45%。再推後還要面對 HJ。BB 拿 88，第一手推比棄牌高約 0.13 獎金 EV，第二手反而低約 0.14。對 HJ 來說，看到 BB 再推，第二手就少遇到這六組 88。',
      '如果是 SB 先推 10bb，BB 拿 88 單獨對他估計反而有 55% equity，原解卻只有約 3% 再推。這次 HJ 跟進來，單挑的邊池只剩 2bb，不能靠自己對小盲的勝率判斷全部 11bb 值不值得投入。',
    ],range:{label:'HJ 已開 2bb，前面只有一人反推，BB 面對誰？',ids:isolate,labels:['CO 5bb','BTN 6bb','SB 10bb'],hand:'88',after:0},
    chart:evidence('covered-final-second-blind',2,'BB 拿同一手牌再推 11bb，相對於棄牌的獎金 EV','88 和 ATs 遇到 CO 可以推，遇到 BTN 和 SB 則都低於棄牌。',1)},
    {title:'拿 66，兩個池的勝率幾乎沒變',paragraphs:[
      '現在換回 HJ。按三家實際能同時拿到的手牌加權，另外計入五家已經棄牌的資訊。66 在第一手主池約有 26.8% equity，邊池約 38.9%。第二手分別約 27.0% 和 39.0%。',
      '第一手平均從主池拿回約 4.42bb，邊池約 4.67bb，共 9.09bb。第二手主池約 5.273bb，邊池約 3.904bb，合計約 9.18bb。兩次都接近要補的 9bb。',
      '再回到實際決策。原解 66 跟注比棄牌從低約 0.012 獎金 EV 變高約 0.065。77 的跟注率也從約 21% 增到 88%。兩手原本都在邊緣，差距不大就能讓頻率變很多。',
    ],range:{label:'BB 都推到 11bb，HJ 開到 2bb 的牌還能跟多少？',ids:fixed,labels:['CO 先推','BTN 先推'],hand:'66',after:0},
    chart:evidence('covered-final-isolate-sixes',4,'HJ 補 9bb 跟注，相對棄牌的獎金 EV','整段跟注率只從約 20% 增到 23%。66、77 往上，99 和 AQo 跟注的優勢卻變小。',1)},
    {title:'拿 AQo，損失主要發生在邊池',explains:['covered-final-isolate-share'],paragraphs:[
      '第一手 AQo 的主池 equity 約 28.2%，第二手約 26.4%。主池變大，雖然勝率下降，平均拿回的籌碼仍從約 4.66bb 增到 5.15bb，多了約半個盲。',
      '但 AQo 在邊池的 equity 從約 43.4% 降到 40.6%。邊池本來就從 12bb 縮到 10bb，現在連對 BB 的勝率也降了。平均從邊池拿回的籌碼，從約 5.21bb 降到 4.06bb。',
      '兩個池合計，從 9.87bb 降到 9.22bb。這就是為什麼第二手明明多了 1bb，AQo 卻少拿約 0.65bb。另看獎金 EV，兩次跟注都比棄牌有利，但優勢從約 0.426 降到 0.069。',
    ],chart:evidence('covered-final-isolate-share',4,'計入其他玩家棄牌後，HJ 從兩個池合計平均收回的 bb','這裡是跟注後收回的籌碼，還要扣掉 9bb 才是籌碼淨收益。賞金和名次價值另計。')},
    {title:'再往後推一步，第一個全下的人變成小盲',paragraphs:[
      'CO、BTN 棄牌，SB 推 10bb，BB 推 11bb。HJ 仍要補 9bb，但 31bb 是三人主池，單獨和 BB 爭的只剩 2bb。HJ 拿 AJs 和 KQs，兩手對邊池的估計 equity 都在 36% 附近。',
      '主池就不同了。KQs 約 29%，AJs 約 27%。主池大到 31bb，勝率相差約 2.3%，分到的籌碼就差約 0.70bb。原解 KQs 都跟，AJs 只跟約 2%。記得 KQs 原本只有約 0.9 組開到 2bb，其他大多在 HJ 第一次行動時就推了。',
    ],range:{label:'同樣是 HJ 補到 11bb，短碼先推或兩盲都推',ids:[...fixed,twoBlinds],labels:['CO 和 BB','BTN 和 BB','SB 和 BB'],hand:'KQs',after:0},
    chart:evidence('covered-final-blind-pots',3,'兩盲都推，HJ 在主池和邊池各有多少估計 equity？','AJs 和 KQs 在邊池差不到 0.1%。差距集中在 31bb 的主池。',1)},
  ],
  rule:'多人全下，短碼多放 1bb，通常不只改變總底池。先重算主池和邊池，再把自己對每個池的勝率乘回去。越多籌碼移到主池，就越在意能不能同時贏過兩家。',
};

const bigOver='return-17132-HJ-R11-F-F-C';

export const fourPots={
  nodeIds:['f17132-HJ'],focus:'88',holding:'8s8h',
  id:'covered-final-four-pots',unit,sources:['covered-final-blind-over'],
  title:'四家都跟注全下，誰會出局、誰能拿賞金？',
  intro:'決賽桌 HJ 有 24bb，拿 8♠️8❤️。前三家棄牌，身後是 CO 5bb、BTN 6bb、SB 10bb、BB 11bb。你推到 11bb，假設四個人都跟，底池剛好 44bb。有沒有可能四家都全下，攤牌後竟然五個人都還在桌上？',
  sections:[
    {title:'先確認這次 HJ 拿的是哪一段牌',paragraphs:[
      '這桌 PKO，HJ 的 88 約 94% 推到 11bb，77 卻只有不到 1% 推。55 每次推，66 約三分之一推。光看四個頻率，很難說出對子從多大開始該推。',
      '改看直接推和開到 2bb 的獎金 EV 差。55 推多約 0.022，66 和 88 兩種尺寸都差不到 0.001，77 則是開到 2bb 略好。這些牌的玩法沒有看起來差那麼遠。',
      '再看 CO 和 BTN 的回應。面對 HJ 直接推，CO 跟約 16%。CO 棄牌以後 BTN 跟約 14%，CO 已經跟，BTN 只跟約 6%。下面讓四個人同時跟，是為了弄清楚籌碼如何分配，不代表這件事會經常發生。',
    ],range:{label:'HJ 推到 11bb，CO 和 BTN 依序決定',ids:[all[0],all[1],over],labels:['CO 先決定','CO 棄，BTN','CO 跟，BTN'],hand:'88',after:0},
    chart:evidence('covered-final-four-pots',1,'HJ 拿 55 到 88，推到 11bb 相對開到 2bb 的獎金 EV','在 PKO，88 幾乎每次推，EV 卻跟開到 2bb 很接近。',1)},
    {title:'不要一開始就把 44bb 算成同一個池',explains:['covered-final-four-pots'],paragraphs:[
      '第一個上限是 CO 的 5bb。五家各投入 5bb，加上 1bb 前注，主池有 26bb。除了 CO，還有四人各多放 1bb 到 BTN 的 6bb，第一個邊池 4bb。',
      '剩下 HJ、SB、BB 各多放 4bb 到 10bb，第二個邊池 12bb。最後只有 HJ 和 BB 又各多放了 1bb，第三個邊池 2bb。四個池合計 44bb，HJ 還有 13bb 根本沒放進去。',
      '用這個算法，直接能看出每家最多拿回多少。CO 就算拿到最大牌，也只能拿 26bb。BTN 最多 30bb，SB 最多 42bb，只有 BB 和 HJ 有資格爭全部 44bb。',
    ],chart:evidence('covered-final-four-pots',2,'主池 26bb，另外三個邊池各由誰爭？','主池五人，往後依序是四人、三人和兩人。已經放進底池的盲注包含在各自的投入裡。')},
    {title:'先換河牌，看看誰還能留下來',paragraphs:[
      '指定 CO 拿 A♠️A❤️，BTN 拿 K☘️K🔷，SB 拿 Q☘️Q🔷，BB 拿 J☘️J🔷。HJ 仍然是 8♠️8❤️。前四張是 3☘️4❤️7♠️T♠️。先讓四個人都跟，河牌換成 2❤️。',
      'AA 最大，拿走 26bb。KK 輸給 AA，但 CO 不能爭第一個邊池，所以 BTN 拿走 4bb。QQ 拿走第二個邊池 12bb，JJ 拿走最後 2bb。HJ 雖然一個池都沒贏，仍有原本的 13bb。五個人全部留下來。',
      '河牌換 Q♠️，SB 做成三條 Q，拿走前面三個池共 42bb。CO 和 BTN 出局，SB 拿兩份賞金。BB 的 JJ 雖然輸給 QQ，還是能贏過 88，留下 2bb。河牌改成 8🔷，才是 HJ 一次拿走全部 44bb，加上原本的 13bb，剩 57bb 並淘汰四家的結果。',
    ],potStudy:articleById.get('covered-final-four-pots').lesson.sections[3].potStudy},
    {title:'現在讓兩個短碼都棄牌，大盲想不想為了賞金跟？',paragraphs:[
      '保留 HJ 推到 11bb，但 CO 和 BTN 棄牌。SB 先跟到 10bb。BB 拿 99，如果 SB 沒跟，原解每次都跟。多了這位能淘汰的對手，反而每次都棄。整段跟注範圍也從約 14% 降到不到 4%。',
      '這次三家各 10bb，加前注，主池 31bb。邊池只有 2bb。BB 要獨得 SB 的賞金，得在 31bb 的主池贏過 SB 和 HJ。只贏過 HJ，能讓自己留下 2bb，卻領不到賞金。',
      'BB 拿 99，主池估計有 38.3% equity，邊池約 67.3%。平均可拿回約 13.23bb，自己卻只需補 10bb。看似很有利，但約有三分之一的機會兩個池都沒分到。棄牌能留下 10bb，甚至可能直接看到 SB 先出局。',
    ],range:{label:'HJ 推到 11bb，輪到 BB 時，SB 棄牌或已跟注',ids:[all[3],bigOver],labels:['SB 棄牌','SB 跟 10bb'],hand:'99',after:0},
    chart:evidence('covered-final-blind-over',3,'BB 跟注，兩個池各有多少估計 equity？','按相容的底牌和前面五家棄牌資訊加權。邊池只有 2bb，主池的勝率更重要。',1)},
    {title:'把 99 換成 TT，最有價值的改變發生在哪裡？',paragraphs:[
      'TT 在主池的估計 equity 升到約 43%，邊池約 71%。兩池都沒分到的機會從約 32% 降到 29%。平均拿回的籌碼多約 1.54bb，其中約 1.46bb 來自主池。',
      '原解 99 跟比棄牌低約 0.27 獎金 EV，TT 高約 0.73。再看 AQ，AQo 跟注比棄牌少約 0.18，AQs 卻多約 0.42。主要差別仍在 31bb 的主池。AQo 估計有約 38.5% equity，AQs 則約 41.6%。換成同花，這一次原解從每次棄牌改成每次跟注。',
    ],chart:evidence('covered-final-blind-over',5,'小盲先跟 10bb，BB 再跟注相對棄牌的獎金 EV','99 到 TT、AQo 到 AQs，都是在這個三人底池跨過跟注界線。')},
  ],
  rule:'先從最短碼開始分池，每多一層，只讓真的多投入的人參加。誰可能出局，要看他最後能不能從任何一池拿回籌碼。判斷跟注時，保住 2bb、保住 10bb、贏下主池還拿到賞金，是價值不同的結果。',
};
