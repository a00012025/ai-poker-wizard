import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const early=['LJ','HJ','CO','BTN'].map(s=>'ft-7992-UTG+1-'+s+'-R2');
const late=['CO','BTN'].map(s=>'ft-8003-HJ-'+s+'-R2');
const first=[early,late].map(ids=>nodes[ids[0]].parent);
const actor=id=>nodes[id].actor;
const open=(id,h)=>versus(id,h,'R2');
const sizes=read=>first.flatMap(id=>[['R2','2bb'],['RAI','推']].map(([c,label])=>[actor(id)+' '+label,read(id,c)]));
const lines=['raise','jam','raise','jam'];
const table=id=>actor(id)+' '+nodes[id].depth+'bb';
const risks=ids=>ids.flatMap(id=>nodes[id].actions.filter(a=>a.code.startsWith('R')).map(a=>
  [table(id)+(a.jam?' 推':' 加'),gap(id,'88',a.code,'F')]));

export const rareEight={
  id:'moved-field-rare-eight',title:'只剩 8bb 卻開到 2bb，拿 88 能猜他有 AA 嗎？',
  focus:'88',holding:'8s8c',tags:['非對稱碼量','Chip EV','20bb','8bb','UTG+1','HJ','AA','88','阻擋效應'],
  nodeIds:[...early,...late,...first],
  focusByNode:Object.fromEntries(first.map(id=>[id,'AA'])),
  intro:'UTG 棄牌，UTG+1 有 8bb，只開到 2bb。你坐 LJ 有 29bb，拿 8♠️8☘️。先別急著抄下一個動作。這個開池尺寸在原解裡，每十萬次輪到他率先入池，平均不到四次。',
  question:'有人看了 UTG+1 拿 AA 的打法說，這手只有 0.25% 開到 2bb，碰到 AA 的機會當然不到 1%。你同意嗎？',
  feedback:'這個 0.25% 的分母是他拿到 AA 的次數。你已經看見他開到 2bb，要換成所有開到 2bb 的組合當分母。分母很小，剛好也能看出為什麼不能把這張表直接帶到實戰。',
  sections:[
    {title:'8bb 的兩個開池尺寸，真的都有在用嗎？',paragraphs:[
      '第一桌 UTG+1 有 8bb。除了棄牌，能開到 2bb 或推 8bb。他約有 24% 直接推，只有 0.0036% 開到 2bb。換第二桌，前面三家棄，HJ 也只有 8bb。他約 31% 直接推，開到 2bb 更少。',
      '這裡的分母都是前面已經全棄、輪到這個人做第一次決定的次數。若從每一手發牌開始算，還得先等前面的人都棄。兩個例子連開到 2bb 這一步都很難遇到。'
    ],chart:chart('前面全棄，兩位 8bb 玩家用多少牌開到 2bb 或直接推？',()=>
      sizes((id,c)=>round(100*nodes[id].actions.find(a=>a.code===c).freq,4)),
      '兩個開到 2bb 的比例分別為 0.0036% 和 0.0011%。若只顯示到小數第二位，讀成從來沒開就會看錯。',lines)},
    {title:'他真的拿到 AA，多半還是推',paragraphs:[
      '把問題縮小到 AA 這六組。UTG+1 拿 AA，開到 2bb 有 0.25%，其餘 99.75% 推。HJ 拿 AA，只有 0.09% 開到 2bb。拿 AA 常用小尺寸誘人加注，跟這兩桌原解都不符。',
      '但別把「拿 AA 少用 2bb」倒著讀成「用了 2bb 就很少拿 AA」。如果其他手牌更少用這個尺寸，剩下的牌仍可能有很大一部分是 AA。'
    ],chart:chart('固定短碼玩家已經拿到 AA，兩種尺寸各占幾成？',()=>
      sizes((id,c)=>rate(id,c,'AA')),
      '第一桌用 AA 推比開到 2bb 多約 0.009bb。這一點差距不足以解釋每個人實戰會怎麼分配 AA。',lines)},
    {title:'換成你看到 2bb 的那一刻',paragraphs:[
      '先不看你手上的牌。六組 AA 乘 0.25%，是 0.015 組。UTG+1 還有六組 22 乘 0.10%，四組 J9s 乘 0.18%。照這個方式，每手開到 2bb 的量都加起來，約 0.0472 組。',
      '這個分母下，AA 占了約 32%。第二桌 HJ 的 0.0054 組 AA 除以 0.0148 組，約 36%。組數小於一，指的是一次次拿到這些牌時，只有極少數採取這個動作。',
      '每手牌的比例和整體頻率都經過四捨五入，所以把總頻率乘 1,326，跟逐手加總會有尾差。這裡分子和分母都用逐手的數字，別把這幾成當成精確讀牌。'
    ],chart:chart('開到 2bb 的組合有多少，其中 AA 有多少？',()=>
      first.flatMap(id=>[[undefined,'全部'],[['AA'],'AA']].map(([hands,label])=>
        [actor(id)+' '+label,round(combinations(id,'R2',hands),4)])),
      '用 UTG+1 當例子，所有起手牌共 1,326 組，只有約 0.047 組開到 2bb。AA 的占比很高，這個開池本身仍然很少。',null,' 組')},
    {title:'你手上有 88，還是有一張 A？',paragraphs:[
      '你拿 8♠️8☘️，六組 AA 都還在。少掉的反而有部分 A8o、K8s、T8s，第一桌的分母縮成約 0.0452 組。這一小段開池牌裡，AA 約占三分之一。',
      '換成 A♠️K♠️，對方只能從剩下三張 A 裡挑兩張，六組 AA 變成三組。也要把撞到 A♠️ 或 K♠️ 的其他牌扣掉，所以 AA 的占比降到兩成左右，沒有直接減半。'
    ],chart:chart('只扣掉你的兩張牌，對手開到 2bb 的組合裡有幾成 AA？',()=>
      first.flatMap(id=>['88','AKs'].map(h=>[actor(id)+' 開，你拿 '+h,shareOf(open(id,h),['AA'])])),
      '第二桌 HJ 用來開到 2bb 的 Q8s、J8s，遇到你的 88 也要減少。這裡不推測其他人棄了哪兩張。')},
    {title:'他若改成所有 AA 都直接推呢？',paragraphs:[
      '試著只動一手牌。假設他拿 AA 一律推，其他手牌照舊。UTG+1 拿 AA 推的比例只多 0.25 個百分點，HJ 更只多 0.09 個百分點。再回來看你拿 88 遇到 2bb 的單挑權益。',
      '第一桌從約 48% 升到 62%，第二桌從約 45% 也升到 62% 左右。你還不知道身後的人要怎麼打，光是開池者這麼小的調整，面前這個 2bb 代表的牌就變了。'
    ],chart:chart('88 只對開到 2bb 的牌發到攤牌，拿掉 AA 有什麼影響？',()=>
      first.flatMap(id=>[[actor(id)+' 原本',percent(open(id,'88').eq)],[actor(id)+' 拿掉 AA',equityWithout(open(id,'88'),['AA'])]]),
      '這是單挑權益的假設試算。沒有替其他玩家改策略，也沒有重算你的平跟或加注 EV。')},
    {title:'先看原解，別急著背棄牌比例',paragraphs:[
      '第一桌從 LJ 到大盲依序有 29、26、32、14、23、11bb。UTG+1 開到 2bb，LJ 的 88 約四成棄，換到 HJ 仍約有一成七棄。等到 CO 或 BTN 才都不棄。',
      '第二桌 HJ 開到 2bb，CO、BTN、小盲、大盲各有 17、23、11、26bb。CO 和 BTN 同樣不棄。這些後續決定都建立在開頭那個極少發生的小加注上，值得先核對 EV 是否支持這些頻率。'
    ],chart:chart('輪到你拿 88 面對 8bb 玩家的 2bb 開池，原解多常棄牌？',()=>
      [...early,...late].map(id=>[table(id),rate(id,'F','88')]),
      '前四列是 UTG+1 開池，後兩列是 HJ 開池。每一列都是兩人之間的玩家全棄後，才輪到你決定。','fold')},
    {title:'LJ 有一半以上繼續，為什麼每個動作都虧？',paragraphs:[
      '回到你在 LJ 的 88。平跟比棄牌少約 0.052bb，加到 5bb 少約 0.041bb，推 29bb 少約 0.129bb。三種動作 EV 都低於棄牌，卻合計占了約 57%。',
      '換到 HJ，平跟也略虧，加到 5bb 或推才略賺。這類極低頻決定可能還有明顯的收斂誤差。尤其第一列這種頻率和 EV 互相對不上的結果，沒理由特地練成四成棄、六成打。'
    ],chart:chart('第一桌拿 88，LJ 和 HJ 繼續比棄牌多賺多少？',()=>
      early.slice(0,2).flatMap(id=>[['C','跟'],['R5','加到 5'],['RAI','推']].map(([c,label])=>
        [actor(id)+' '+label,gap(id,'88',c,'F')])),
      '這裡看到的是原解列出的 EV 差。它們和上一張圖合起來，是判斷這條罕見行動線能信多少的線索。',['call','raise','jam','call','raise','jam'],'bb')},
    {title:'到了 CO 和 BTN，哪些說法可以保留？',paragraphs:[
      '第一桌 CO 有 32bb，後面最大的籌碼是小盲 23bb，推到 23bb 就夠。BTN 只有 14bb。若只加一點，兩個位置分別加到 5、4bb。第二桌 CO 和 BTN 則能推 17、23bb，或分別加到 4.5、5bb。',
      '這四個座位兩種加注的 EV 都高於棄牌。可是第二桌 BTN 加到 5bb 的比例接近八成，推卻多約 0.024bb。可以指出這四次加注都比棄牌好，還不能拿這個八成當作實戰配方。'
    ],chart:chart('兩桌的 CO、BTN 拿 88，小 3bet 或推比棄牌多多少 EV？',()=>
      risks([...early.slice(2),...late]),
      '前四列面對 UTG+1，後四列面對 HJ。原本只放 2bb 的人最多和你打 8bb，其餘風險來自還沒行動的人。',[...lines,...lines],'bb')},
    {title:'把真正常見的 8bb 全下放回來',paragraphs:[
      '回到兩位短碼玩家最常用的入池方式。若他們直接推，88 對整段推牌的單挑權益分別約 56% 和 58%。把剛才對 2bb 的估計抄過來，會低估自己。',
      '碰到實戰常用 2bb 的短碼玩家，先觀察他是不是也用這個尺寸開 AQ、KQ 或小對。若他常開，分母就不會只有剛才那麼一點。你最值得查的，是他拿哪些牌一起用這個尺寸。'
    ],chart:chart('只看兩家底牌，88 對開到 2bb 和推 8bb 的權益各多少？',()=>
      sizes((id,c)=>percent(versus(id,'88',c).eq)),
      '這張圖固定你拿 88，換的是開池尺寸和對應範圍。沒有把對 2bb 平跟後的翻後決策當成已經打光。')}
  ],
  transfer:'假設第一桌你拿 88。對方 2bb 的其他組合都不動，只有 AA 開到 2bb 的比例減半。原本約三分之一的 AA，現在占多少？',
  resolution:'原本約 0.0452 組裡有 0.015 組 AA。減掉 0.0075 組，新的分母剩 0.0377 組。用 0.0075 除以 0.0377，約 20%。分母也少了，不能直接把三分之一除以二。',
  rule:'一個動作很少出現，先看還有哪個尺寸可選。再把每手採取這個動作的組數加起來，檢查條件比例和後續 EV 是否值得照用。'
};
