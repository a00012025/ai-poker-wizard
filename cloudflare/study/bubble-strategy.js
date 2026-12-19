import nodes from './data.js';
import {pct} from './frequency.js';

const labels=['ChipEV','18%','16%','15.2%'];
const equal=['c30','t10237','t11594','i15'];
const near=['s17657','t10246','t11623','t11617'];
const far=['s17636','t9524','t11588','t11601'];
const ids=(tables,line)=>tables.map(t=>t+'-'+line);
const complete=a=>a.code==='C';
const raise=a=>!a.jam&&a.code.startsWith('R');
const jam=a=>a.jam&&a.code.startsWith('R');
const mix=(label,line,action,hand)=>({
  label,unit:'%',rows:line.map((id,i)=>[labels[i],pct(id,action,hand)])
});

const sb=ids(equal,'SB');
const co=ids(near,'CO');
const btn=ids(far,'BTN');
const bb=ids(far,'BB-UTG');
const defendJam=ids(far,'BB-BTN-jam');
function openValues(id,hands){
  const {actions,hands:range}=nodes[id];
  return hands.flatMap(hand=>actions.flatMap((a,i)=>{
    if(a.code==='F')return [];
    const label=a.jam?'推':'開到 '+a.code.slice(1)+'bb';
    return [[hand+' · '+label,range[hand].ev[i]]];
  }));
}
const flatRows=(tables,depth,opener)=>tables.slice(1).map((table,i)=>[
  depth+' '+opener+' · '+[180,160,152][i],pct(table+'-BB-'+opener,complete)
]);

export const bubbleStrategy=[
  {
    id:'bubble-complete',title:'泡沫期在 SB 拿 K5o，原本加注的牌都跑去哪了？',
    tags:['ICM','泡沫','等碼','30bb','SB','BB','Limp'],
    pressurePreset:{track:'equal',remaining:152,hero:6,villain:7},
    nodeIds:[...sb,'c30-BB-limp','i15-BB-limp','c30-BB-SB','i15-BB-SB'],
    intro:'千人賽八家各有 30bb，前面都蓋到 SB。剩 152 人，SB 和 BB 只要打光，輸家就出局。這時拿到平常會加到 3.5bb 的 K5o，還值得進池嗎？',
    question:'從 ChipEV 換成剩 152 人的 ICM 解，SB 加到 3.5bb 的比例從 29.7% 降到 6.2%。這時候 SB 整體的蓋牌率是多少？',
    feedback:'加注少了二十幾個百分點，蓋牌也從 17.4% 降到 10.3%。原本會加注或蓋掉的牌，有一部分都改成補盲了。',
    sections:[
      {title:'從已經放進去的半個盲開始算',paragraphs:[
        'SB 已付半個盲，補 0.5bb 就能把選擇權交給 BB，加到 3.5bb 卻要再放 3bb。假設 BB 接著加注，SB 決定蓋掉，兩條線損失的籌碼就差了 2.5bb。',
        '補盲比較便宜，可是有多少機會直接看到翻牌？BB 面對 limp，ChipEV 有 58.3% 過牌，剩 152 人有 63.3% 過牌。泡沫期 SB 反而更常只花半個盲就能看翻牌。兩套解裡 BB 能用的加注尺寸也有差，這五個百分點不能全歸因於 ICM。',
        '再看 BB 加注時會碰到哪些牌。剩 152 人，SB 拿 AA 有 95.3% 也先補盲。再看 KK 和 QQ，也各有約 65% 和 85% 先補盲。就算把 AA 全拿去加注，大盲還是得面對這批準備反擊的強牌。'
      ],chart:mix('八家等碼，SB 全範圍先補盲',sb,complete)},
      {title:'K5o 從加注改成補盲，EV 差多少？',paragraphs:[
        'ChipEV 的 K5o 約 73.6% 加到 3.5bb，補盲跟加注的 EV 顯示出來都是 0.252bb。剩 152 人，K5o 卻有 97.5% 補盲。這時原解的補盲 EV 是 0.08049，加注是 0.08032，差距才 0.00017 個獎金解 EV 單位。',
        '兩套解的單位不同，行動 EV 要在同一個決策點內比較。剩 180 和 160 人時，SB 都能加到 4.5bb，K5o 分別有 63.7% 跟 96.4% 補盲。要把這套策略帶上牌桌，除了知道 K5o 怎麼打，還得挑出哪些強牌也要先補盲，才能在 BB 加注時繼續。'
      ],chart:mix('只留下 K5o，再看補盲比例',sb,complete,'K5o')},
    ],
    rule:'SB 少加注時，先看蓋牌率和補盲率各怎麼變，再查補盲範圍裡留了哪些強牌。',
    transfer:'SB 少加注，會是因為 BB 更常 3bet jam 嗎？該比較哪兩個數字？',
    resolution:'固定 SB 加到 3.5bb。BB 直接推的比例從 ChipEV 約 6.4% 降到剩 152 人約 0.8%，方向正好相反。還得比較 BB 平跟、非全下 3bet，以及 SB 一開始就補盲的價值。'
  },
  {
    id:'bubble-cutoff',title:'CO 有 24bb，後面三家都更深。44 先蓋，55 還能開嗎？',
    tags:['ICM','非對稱','泡沫','24bb','CO','BTN','SB','BB'],
    pressurePreset:{track:'near',remaining:152,hero:4,villain:7},
    nodeIds:[...co,'s17657-BB-CO','t11617-BB-CO'],
    intro:'千人賽，從 UTG 開始是 22、26、28、38、24、32、36、34bb。前面都蓋到 CO，只剩三家要過。位置已經很後面，為什麼還得特別留意這三家的籌碼？',
    question:'剩 152 人，CO 拿 44 跟 55，開到 2bb 的比例會差到多少？',
    feedback:'ChipEV 這兩手都純開。剩 152 人，44 全部蓋掉，55 卻還有 92% 開到 2bb。只差一個點數，頻率就跳了一大格。',
    sections:[
      {title:'先把已經蓋掉的人劃掉',paragraphs:[
        '全桌只有 UTG 22bb 比 CO 短，這手他已經蓋掉。剩下 BTN、SB、BB，CO 跟任何一家打光，輸了都會出局。反過來，CO 贏了，三家裡最短的 BTN 也還有 8bb。',
        'CO 對 BB 的風險溢價，從剩 180 人約 12.75 升到剩 152 人約 14.93 個百分點。BB 對 CO 卻從 7.69 降到 4.19。CO 開池後，三家都能反擊。假設一路蓋到 BB，他可以跟注結束翻前行動，也可以加注把決定權交回 CO。',
        '固定八家籌碼，ChipEV 單一尺寸解裡 CO 約 35.2% 小開。剩 152 人只有 19.9%。兩組都是開到 2bb，但後面三家能用的加注尺寸有差。換到另一張桌子，不能只看 CO 也有 24bb 就照樣少開十五個百分點。'
      ],chart:mix('固定 CO 24bb，整個範圍開到 2bb',co,raise)},
      {title:'55 到底比 44 多贏在哪裡？',paragraphs:[
        '如果只看翻牌能不能中 set，44 跟 55 都剩兩張可以中。差別在於，碰到對方的 44，55 是更大的口袋對。換成 A4s，兩手翻前都領先，但拿 44 會讓對方的 A4s 少兩組。遇上 54s 這類牌，兩手又各擋了不同的花色組合。',
        '剩 180 人，44 有 50.4% 小開，剩 160 人只開 8.6%，55 在這兩個階段卻都純開。阻擋牌究竟有沒有幫助，要看後面三家會拿哪些牌反擊。先看能直接比較的 EV。剩 152 人，44 小開比蓋少 0.01324 個獎金解 EV 單位，55 則只多 0.00003。44 開了有明顯損失，55 開跟蓋幾乎打平。',
        'A9o 開到 2bb 的比例是 63.1%，跟蓋牌的 EV 差距也接近零。想簡化開池範圍，優先拿掉像 44 這種開了明顯損失 EV 的牌，別只照頻率高低決定。'
      ],chart:mix('55 開到 2bb，分母只算這六組牌',co,raise,'55')},
    ],
    rule:'先數後面有多少家能淘汰 CO，再比較相鄰手牌的行動 EV。越接近開池範圍的下緣，越要留意像 55 這樣接近純開、其實跟蓋牌打平的牌。',
    transfer:'這桌 BB 對 CO 比較沒有出局壓力，會不會就更常直接推？',
    resolution:'BB 的直接推從 ChipEV 9.5% 降到剩 152 人的 0.6%，非全下 3bet 則從 6.6% 增到 10.6%。CO 已經先把開池範圍縮小，BB 看到的對手變了，非全下尺寸也從 7bb 換成 6bb。'
  },
  {
    id:'bubble-steal',title:'BTN 有 20bb，76s 直接推，A9o 卻想小開？',
    tags:['ICM','非對稱','泡沫','BTN','SB','BB','20bb','Open jam'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:7},
    nodeIds:[...btn,...defendJam,'t11601-BB-BTN'],
    intro:'千人賽剩 152 人。BTN 有 20bb，後面只剩 10bb 的 SB 和 15bb 的 BB。推到 15bb 就能讓兩盲面對全下，自己輸了至少還有 5bb。',
    question:'兩盲都怕出局，哪些牌最值得拿來推？',
    feedback:'A9o 擋掉一部分會接推的強 A，直接推也確實能賺錢。可是這裡 A9o 幾乎都小開，反而是 76s 全部推。要解釋這個差別，先把兩手牌各自小開的價值算進來。',
    sections:[
      {title:'小開能留下什麼牌？',paragraphs:[
        '先固定在這一桌。以下用獎金解的期望值比較兩個選項，棄牌記為零。每手牌只要看自己的兩條長條，哪一條比較長？',
        '看 BB 的 KJo 就很清楚。BTN 推，SB 蓋，KJo 會跟著蓋。換成開到 2bb，SB 一樣蓋，KJo 幾乎每次都跟。',
        '76s 把 KJo 打蓋，少了兩張高牌在翻牌中一對的機會。A9o 翻前已經領先 KJo，小開反而能讓落後的牌付錢進池。這是一手可以幫我們理解差異的牌，整體 EV 還得計入其他回應。'
      ],chart:{label:'BTN 剩 20bb，兩盲最多只能跟到 15bb · 獎金解 EV',unit:'',rows:openValues(btn.at(-1),['A9o','76s'])}},
      {title:'越靠近泡沫，BTN 會越常推嗎？',paragraphs:[
        '把兩手牌放回整個範圍。八個位置的籌碼都固定，只換比賽剩下的人數。ChipEV 是先不考慮獎金的對照組。',
        '把剩 180 人時的兩個大尺寸加起來約有 22.9%。即使把這兩個尺寸放在一起看，接下來從 180 人到 160 人，再到 152 人，BTN 還是越推越多。'
      ],chart:mix('BTN 全範圍直接推到 15bb',btn,jam)},
      {title:'換到大盲，壓力變大就會越接越少嗎？',paragraphs:[
        '只看 BTN 推到 15bb、SB 蓋掉的這一條線。剩 160 人時，BB 對 BTN 的風險溢價約 16.38 個百分點。剩 152 人，又升到約 17.55 個百分點。',
        '先前比較 BTN 時已經看到，最後這一段他的推牌範圍擴大了。要判斷大盲怎麼調整，還得看新增的是哪些牌。'
      ],chart:mix('輪到 BB 接全下的比例',defendJam,complete)},
      {title:'先找一手從小開改成推的牌',paragraphs:[
        '剩 160 人，BTN 拿 K5o 幾乎都開到 2bb。剩 152 人，這手牌出現在全下範圍的機會有多高？',
        'K5o 小開跟推的 EV 各是 0.06280 和 0.06278。這手牌拿來觀察範圍怎麼變很有用。實戰想先修正選錯尺寸的損失，回頭看 76s，兩種打法的差距大得多。'
      ],chart:mix('只看 BTN 拿 K5o 直接推的比例',btn,jam,'K5o')},
    ],
    rule:'判斷能不能推，先跟蓋牌比。判斷該不該推，再跟小開比。換到 BB，則要查 BTN 在這個階段會用哪些牌推。',
    transfer:'BB 面對 BTN 推會接 11%，可以說 BTN 這手直接偷到盲注的機會有 89% 嗎？',
    resolution:'還要先過 SB。這個 11% 是 SB 已經蓋掉後 BB 的條件頻率。指定 BTN 拿 76s 或 A9o，兩盲能拿到的手牌組合也會跟著變。'
  },
  {
    id:'bubble-defend',title:'BB 對 UTG 蓋了八成，怎麼 3bet jam 還有 8%？',
    tags:['ICM','泡沫','非對稱','UTG','BB','15bb','3bet jam'],
    pressurePreset:{track:'far',remaining:152,hero:7,villain:0},
    nodeIds:[...bb,'s17636-UTG','t11601-UTG','t11601-BB-BTN'],
    intro:'從 UTG 到 BB 是 45、50、35、25、40、20、10、15bb。UTG 有 45bb，開到 2bb，中間都蓋。BB 再補 1bb 就能看翻牌，接近泡沫時，先減少的會是平跟還是直接推？',
    question:'從 ChipEV 單一尺寸解換成剩 152 人，BB 蓋牌從 24.1% 增加到 80.9%。直接推的比例掉了多少？',
    feedback:'原本平跟有 67.6%，剩 152 人只剩 9.8%。直接推卻從 8.2% 到 8.3%。如果只看 3bet jam 這一格，還會覺得策略沒什麼變。',
    sections:[
      {title:'補 1bb 就能看，為什麼不留下來？',paragraphs:[
        '底池已有 4.5bb，補 1bb 就有 5.5bb。假如翻前付完就直接攤牌，ChipEV 打平只要 18.2% 勝率。可是 BB 跟完還剩 13bb，付這 1bb 只能保證看到翻牌。',
        '假設 BB 拿 K5o，翻牌 K 高，中了頂對，UTG 卻在翻牌和轉牌連打兩槍。要繼續就得再付錢，蓋掉又會放棄原本可能贏下的底池。ChipEV 裡 K5o 純跟，剩 152 人卻在翻前就純蓋。',
        'UTG 開到 2bb 的比例反而從 16.4% 增到 25.3%，可見 BB 多蓋的原因不能歸給 UTG 開得更緊。SB 只剩 10bb，這手已經蓋掉，BB 打光輸了會比他先出局。UTG 輸給 BB 卻還有 30bb。後面幾條街把底池打大，兩家要承擔的代價差很多。'
      ],chart:mix('BB 面對 UTG 2bb，整體直接推',bb,jam)},
      {title:'越接近泡沫，大盲就越該少跟嗎？',paragraphs:[
        '把開池的人從 UTG 一路換到 BTN，每次都是第一家開到 2bb，其他人全蓋。三種碼量各看六個位置，共 18 組。固定每桌八家的籌碼，比較千人賽剩 180、160、152 人時，BB 的平跟率。分母包含 BB 所有起手牌，連蓋掉的牌也算在內。',
        '在八家各 30bb 和 BB 有 34bb 的兩張桌子上，12 組都出現相同的變化。越接近泡沫，BB 越常平跟、越少蓋。最有意思的是 BB 34bb 對 UTG 22bb。UTG 小開從 14.5% 縮到 9.5%，BB 平跟卻從 43.8% 增到 58.0%。即使後面打光，BB 輸了也還有 12bb。',
        '換回 BB 15bb、SB 10bb 這桌，對 UTG、UTG+1、LJ、HJ 四家，BB 反而一路少跟、多蓋。對 UTG 45bb，平跟從 18.8% 降到 9.8%。但同樣能淘汰 BB 的 BTN 開到 2bb，BB 平跟卻從 31.9% 升到 44.6%。對 CO 則先從 24.0% 降到 23.1%，再回升到 30.3%。',
        '實戰先算打光輸了剩多少，再看對方把哪些牌留在小開範圍。剩 152 人，這桌 BTN 除了有 36.1% 直接推，還有 40.3% 小開。遇到這個 2bb，不能照搬對 UTG 的防守範圍。風險溢價（RP）衡量的是打光的代價，不能直接拿來當補 1bb 的勝率門檻。'
      ],chart:{label:'BB 面對 2bb 小開，剩餘人數怎麼影響平跟率？',unit:'%',rows:[
        ...flatRows(equal,30,'UTG'),...flatRows(near,34,'UTG'),...flatRows(far,15,'UTG'),...flatRows(far,15,'BTN')
      ]}},
      {title:'如果 3bet jam 的總量沒變，44 還能照推嗎？',paragraphs:[
        'ChipEV 的 44 有 75.7% 推。剩 180 人幾乎純推，剩 160 人還推 66.8%，但推跟平跟的 EV 是 0.05975 和 0.05955，只差 0.00020。剩 152 人再比較這兩個行動，平跟有 0.02725，推只有 0.01396，44 改成純跟。',
        '那還有哪些牌會推？TT 在剩 160 和 152 人時都直接推。AA 在剩 152 人時反而全部加到 5bb。AA 擋住很多能接推的 Ax，加小一點能不能留住更多牌？這得再查 UTG 面對兩個尺寸各用哪些牌繼續。',
        '如果只看 BB 有繼續的牌，ChipEV 裡直接推約占 8.2 ÷ 75.9，只有一成多。剩 152 人變成 8.3 ÷ 19.1，超過四成。原本看起來差不多的 8%，放到防守範圍裡，占比差了好幾倍。'
      ],chart:mix('固定 BB 拿 44，直接推到 15bb',bb,jam,'44')},
    ],
    rule:'先看整個範圍怎麼分，接著只拿進池的牌當分母，最後挑一手邊界牌比行動 EV。總量接近不代表用同一批牌。',
    transfer:'同一桌剩 152 人，換成 BTN 開 2bb、SB 蓋，BB 還要蓋八成嗎？',
    resolution:'這次 BB 蓋約 40.9%，平跟約 44.6%。兩個開池者都能淘汰 BB，但 UTG 和 BTN 用來小開的範圍不同，BB 也得跟著調整。'
  }
];
