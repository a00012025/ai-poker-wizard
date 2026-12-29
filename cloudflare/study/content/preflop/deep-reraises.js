import nodes from '../../data.js';
import {gap,handCombos,pct} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout} from '../core/defence-ranges.js';

const parent=id=>nodes[id].parent;
const ev=(id,h,code)=>gap(id,h,code,'F');
const pctOf=x=>+(x*100).toFixed(2);
const facing=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);
const compare=(hands,spots,value)=>hands.flatMap(h=>spots.map(([seat,id])=>[seat+' '+h,value(id,h)]));

// In these heads-up, equal-stack raise sequences the caller made the
// penultimate raise. EV implies a pot share only if the call closes play.
function allInPrice(id,h){
  const n=nodes[id];
  if(!n.actions.some(a=>a.code==='C'&&a.jam))throw new Error('Nonterminal call: '+id);
  const prior=n.line[0].split('-').filter(a=>a.startsWith('R')).at(-2);
  const cost=n.depth-Number(prior.slice(1));
  return pctOf((cost+(h?ev(id,h,'C'):0))/(n.pot+cost));
}

const latePush=[
  ['HJ','br-x-MTTGeneral-60.0-F-F-F-R2.3-F-R7.5-F-F-RAI'],
  ['CO','br-d60-CO-BTN-2-R7.5-F-F-RAI'],
];
const lateRaise=[
  ['HJ','br-x-MTTGeneral-60.0-F-F-F-R2.3-F-R7.5-F-F-R18'],
  ['CO','br-d60-CO-BTN-2-R7.5-F-F-R17'],
];
const onButton='d80-BTN-BB-3';
const overButton=['d80-BTN-BB-4','d80-BTN-BB-4jam'];
const broadways=['QJo','KJo','KQo','QJs'];
const earlyPush=[
  ['UTG+1','br-d100-UTG-UTG+1-2-R8-F-F-F-F-F-F-RAI'],
  ['HJ','br-x-MTTGeneral-100.0-R2.3-F-F-R8-F-F-F-F-RAI'],
  ['BTN','br-d100-UTG-BTN-2-R8-F-F-RAI'],
];
const firstPush=earlyPush[0][1];
const openEarly=parent(firstPush);
const overBlind=[
  ['UTG','br-c100-BB-UTG-R11.5-R24'],
  ['HJ','br-c100-BB-HJ-R11.5-R24'],
];
const blindLine=overBlind.flatMap(([,id])=>[id,parent(id),parent(parent(id))]);

const facingForty=overBlind.map(([p,id])=>[p,id+'-R40']);
const facingHundred=overBlind.map(([p,id])=>[p,id+'-RAI']);
const hjForty=facingForty[1][1];
const afterForty='after100-HJ-BB-jam-BB';

export const deepReraises=[
  {
    id:'deep-button-aq',title:'同樣推 60bb，BTN 的 AQo 為什麼對 CO 跟注全下，卻對 HJ 棄牌？',focus:'AQo',
    tags:['Chip EV','HJ','CO','BTN','4bet','5bet','60bb'],
    nodeIds:[latePush[1][1],latePush[0][1],...lateRaise.flatMap(([,id])=>[id,parent(id),parent(parent(id))])],
    intro:'60bb，前面開到 2.3bb，BTN 拿 AQo 加到 7.5bb，兩個盲位都棄牌。原本開池的人直接推回來。若他坐 HJ，跟注比棄牌少賺 1.158bb。人往後移一格到 CO，跟注卻能多賺 3.123bb。',
    question:'兩桌的跟注成本完全一樣，差了四個多大盲的價值從哪裡來？',
    feedback:'先把牌局倒回 BTN 第一次加注的地方。對上 CO 時，BTN 整體比較常加到 7.5bb，拿到 AQo 卻比較少加。從這一手例外，可以看出用整體頻率推單一手牌有多容易看錯。',
    sections:[
      {
        title:'先加到 7.5bb 的 AQ，哪一種變多了？',
        paragraphs:[
          'HJ 開池時，BTN 約 9% 會 3bet。換成 CO 開池，多到約 11.7%。AQo 有十二種組合，對 HJ 拿約 3.96 組加注，對 CO 卻只拿 3.48 組。',
          '多出來的是另一批牌。光看 AQs，四組裡面就從約兩組增加到約三組半。再加上 AJo 從 4.44 組多到 5.52 組，已經足以補回剛才少掉的 AQo。',
          '剩下的 AQo 都去了平跟。兩桌拿 AQo 跟或加的 EV 都相差不到 0.002bb，這裡的混合比例不必分得太細。真正需要分清楚的是加注之後遇到哪一種回應。',
        ],
        chart:{
          label:'BTN 面對各位置開池，加到 7.5bb 的比例',unit:'%',colors:'raise',
          rows:compare(['AQo','AQs'],lateRaise,(id,h)=>pct(parent(parent(id)),a=>a.code==='R7.5',h)),
          insight:'對 CO，拿 AQs 和 AQo 加注的比例差了將近 60%。換回組合數，兩手都約有三組半會走到下一步。讀策略表時要把花色數乘回去。',
        },
      },
      {
        title:'開池的人直接推，AQo 最擔心碰到什麼？',
        paragraphs:[
          '對方拿 AKo，BTN 即使配到 A，踢腳還是比較小。拿 AQo 很怕這手牌。偏偏 CO 用來全下的 AKo 比 HJ 還多，怎麼反而是對 CO 比較適合跟注全下？',
          '這時要換個分母。把 HJ 推的牌加總，重建後約有 16 組。CO 約有 40 組，還會拿 AQo、KJs 和好幾種中小對子推。CO 的 AKo 雖然比較多，占整段的比例卻從四成左右降到約四分之一。',
          '把 BTN 自己的 A 和 Q 也扣掉。HJ 推的 AKo 約剩 5.1 組，占剩下約 14 組的三成七。CO 約剩 7.1 組，放進剩下的約 35 組裡，只占兩成。這才比較接近 BTN 拿著 AQo 時會遇到的情況。',
        ],
        chart:{
          label:'開池方拿來推 60bb 的組合，未扣 BTN 底牌',unit:' 組',colors:'jam',
          rows:compare(['AKo','AQo'],latePush,(id,h)=>handCombos(parent(id),h,'RAI')),
          insight:'CO 還推約 4.62 組 AQo。扣過 BTN 的兩張牌後約剩 2.7 組，對上相同牌型平均能分一半。算這些比例用了重建權重，跟注全下的盈虧則可以直接查原解。',
        },
      },
      {
        title:'換成同花多約 3%，夠跨過跟注門檻嗎？',
        paragraphs:[
          'BTN 已經放了 7.5bb，要補 52.5bb。跟完兩家各出 60bb，加上大小盲和前注，底池 122.5bb。補進去的錢占約 42.86%，能分回這個比例就打平。',
          '這次跟完一定攤牌，可以從跟注相對棄牌的 EV 往回算。對 HJ，拿 AQo 平均收回 52.5 減掉 1.158，約 51.34bb。除以 122.5bb，得到約 41.9% 的底池。',
          '假設平常遇到的 CO 較少拿 KJs 或 AQo 推，會差多少？固定 BTN 拿 AQo，按前面重建的組合逐手試算，原先約有 44.58%。光把 KJs 全拿掉，就剩 43.61%。再把會平分底池的那批 AQo 拿掉，剩 43.03%。',
          '這時候離 42.86% 只差一點。這個簡化試算只計算兩家，連原本的 44.58% 都比原解推算的 45.41% 低。實戰最有用的資訊是，CO 會拿哪些你還領先或打平的牌推。光知道他會推 AK，還不能決定要不要跟注全下。',
          '把 Q 換成和 A 同花，碰到 AKo 的時候，多了一些做成同花反超的機會。對 HJ 從低於門檻變成高於門檻。換到 CO，原本的 AQo 已經過關，多這些勝率是讓原本就賺的跟注更賺。',
          '反過來把 Q 換成 J。CO 推 60bb，AJo 對這批牌約有 42.6% 勝率，離打平差不到 0.5%，跟注卻已經比棄牌少賺 0.36bb。原本遇到 AQ 可以平分，換成 AJ 常常兩家都中 A，自己還輸踢腳。',
        ],
        chart:{
          label:'BTN 跟注全下打平所需的勝率與原解推算的攤牌權益',unit:'%',colors:null,
          rows:[['打平門檻',allInPrice(latePush[0][1])],...compare(['AQo','AQs'],latePush,allInPrice)],
          insight:'兩桌的整體跟注全下率都約 38%，但拿 AQo 時，一桌全部棄牌，一桌全部跟注。分清對手推的牌和自己先前選進來的牌，才知道這個比例怎麼用。',
        },
      },
      {
        title:'對方還留著籌碼，AQo 就一定跟嗎？',
        paragraphs:[
          '回到 7.5bb。這次 HJ 加到 18bb，CO 則加到 17bb。BTN 都能補錢看翻牌，也能再加一次，也就是 5bet。這裡只剩全下一個再加注尺寸。',
          '對 HJ，AQo 跟注比棄牌多賺 1.179bb，若改推，會把其中 1.055bb 讓掉。對 CO，跟注和推都比棄牌多賺將近 4bb，推又稍好一點。',
          'CO 加到 17bb 還帶著完整的 AA、KK、QQ，也有約十一組 AJo 和 ATo。遇到後面這兩手，AQ 配到 A 就能靠踢腳拿價值。AQs 翻後又有機會聽最大的同花，解裡幾乎都留下來跟。',
        ],
        chart:{
          label:'BTN 面對非全下的 4bet，推比跟多賺多少？',unit:'bb',colors:null,
          rows:compare(['AQo','AQs'],lateRaise,(id,h)=>gap(id,h,'RAI','C')),
          insight:'對 CO，AQo 全部直接推，AQs 幾乎全部跟注，兩手各自改用另一個動作都只差很少。對 HJ，兩手改推的代價都接近 1bb。兩桌的 4bet 尺寸也不同，CO 加到 17bb，HJ 加到 18bb。',
        },
      },
      {title:'假設 HJ 和 CO 拿 AKo 都不推，BTN 拿 AQo 還是更想跟注 CO 的全下嗎？',paragraphs:[
        '實戰碰到有人拿 AKo 喜歡留後手，可以反過來檢查剛才那個理由。固定 BTN 拿 AQo，先把兩個位置的 AKo 全部移到非全下 4bet，其他手牌照原比例推。現在只看碰到全下時，AQo 能分回多少。',
        '遇到 AKo，AQo 只剩約 26% 權益。HJ 全下原本有約 37% 是這手牌，拿掉之後，剩下的 JJ、TT 還有 A4s、A5s，大致分成兩類。遇到兩手口袋對還在拚兩張高牌，遇到小同花 A 則是 AQo 壓著它們打。'
      ],chart:chart('BTN 的 AQo 對開池方全下範圍的估計權益',()=>
        latePush.flatMap(([seat,id])=>{
          const jam=facing(parent(id),'AQo','RAI');
          return [[seat+' 原本',pctOf(jam.eq)],[seat+' 少 AKo',equityWithout(jam,['AKo'])]];
        }),
        'HJ 從約 41% 提高到 51%，CO 只從約 45% 提高到 49%。原來最難跟注全下的位置反而更容易跟注。這裡用同一套加權組數做前後比較，實際遇到原本的全下仍以跟注全下 EV 為準。')},
    ],
    rule:'先區分這次跟完能不能攤牌。已經全下時，找出壓制自己的牌占全下範圍多少。還能再加時，要拿全下的收益和只跟注的收益比較。',
    transfer:'換成 AJo，面對 CO 推 60bb，還能像 AQo 一樣跟注全下嗎？',
    resolution:'跟注比棄牌少 0.364bb，推算權益約 42.56%，差門檻不到 0.5%。原本 AQ 對 AQ 大致平分，換成 AJ，碰到這批牌就落後了。',
  },
  {
    id:'deep-button-qj',title:'80bb 的 BTN 會拿 QJo 推回去，為什麼 QJs 反而全部跟注？',focus:'QJo',
    tags:['Chip EV','BTN','BB','4bet','阻擋牌','80bb'],
    nodeIds:[onButton,parent(onButton),...overButton],
    intro:'BTN 開到 2.3bb，小盲棄牌，大盲加到 10.2bb。兩家都還很深。打開 BTN 的 4bet jam 範圍，除了 AKo 和 JJ，還有將近五組不同花的 QJ。',
    question:'若是看上 Q 和 J 能擋掉兩種大對子，為什麼同花的 QJ 從來不推？',
    feedback:'先假設 BTN 兩手都拿來推，看看哪一手比較容易讓大盲棄牌。再把時間往前拉，回到 BTN 還能選擇平跟的時候。兩手牌真正拉開差距的地方在第二步。',
    sections:[
      {
        title:'QJo 真有那麼常推嗎？',
        paragraphs:[
          '大盲面對 BTN 開池，有約 16% 加到 10.2bb。換 BTN 回應，約 45% 跟、49% 棄牌，剩下可以加到 22bb 或推 80bb。全下只占 BTN 這一步的 3.2%。',
          '先算裡面有多少 QJo。十二組裡有 40.5% 推，約 4.86 組。另外約 6.36 組跟注、0.78 組加到 22bb。若換成同花，四組 QJs 全部跟注。',
          '接著把 KJo 和 KQo 也放進來。KJo 同樣能擋掉三組 JJ，另一張 K 還能擋掉三組 KK。照這樣想，好像也很適合推。可是這兩手牌都不在全下範圍裡。',
        ],
        chart:{
          label:'BTN 面對大盲加到 10.2bb，選擇全下的四種牌',unit:' 組',colors:'jam',
          rows:['AKo','QJo','JJ','ATo'].map(h=>[h,handCombos(onButton,h,'RAI')]),
          insight:'十二組 AKo 全部直接推，QJo 只推四成，換成組合數仍比約一半會推的 JJ 還多。大盲要面對一整段範圍，不能假設看到 80bb 就只剩大對子。',
        },
      },
      {
        title:'換一張 K，對手更容易棄牌嗎？',
        paragraphs:[
          '大盲拿 TT 以上的口袋對都會跟注全下。AK 的十六組也都跟注全下。拿 QJo 能把 QQ、JJ 各擋掉三組，拿 KJo 除了擋掉 KK、JJ 各三組，還能擋到四組 AK。',
          '同一張 K 也會擋掉原本準備棄牌的牌。大盲有 8.64 組 KQo 加到 10.2bb，遇到推全部棄牌。BTN 拿 KJo，這段少四分之一，剩 6.48 組。但拿 QJo，一張 Q 也剛好擋掉四分之一。比較這兩手時，大盲的 KQo 根本沒讓其中一手占便宜。',
          '換成 BTN 自己拿 KQo 呢？三張 K 配三張 Q，扣掉兩組同花，還有七組不同花。大盲原先的 8.64 組乘上十二分之七，只剩 5.04 組會加完再棄牌。能多擋到 KK 和 QQ 的同時，也少了幾次逼對手棄牌的機會。',
          '把所有牌都算進來，BTN 拿 QJo 時，大盲還有約 60.20 組跟注全下，換 KJo 剩約 58.01 組。各自除以扣牌後的整段範圍，跟注全下率相差不到 1%。QJo 和 QJs 的結果更是幾乎重疊。',
        ],
        chart:{
          label:'扣掉 BTN 的兩張牌後，大盲估計會跟注全下的比例',unit:'%',colors:'call',
          rows:broadways.map(h=>[h,pctOf(facing(overButton[1],h,'C').share)]),
          insight:'這裡固定大盲的策略，只扣掉 BTN 的兩張底牌，沒推算其他人棄掉哪些牌。即使 KQo 在原解裡從來不推，也能試算推下去大盲有多少牌會跟注。',
        },
      },
      {
        title:'從 22bb 換成全下，能讓哪些更好的牌棄牌？',
        paragraphs:[
          '先坐到大盲。面對 22bb，只要再補 11.8bb，跟完底池 45.5bb。拿 AJo 或 KQo 都會跟。碰到 BTN 的 QJo，前一手配到 J 能贏踢腳，後一手配到 Q 也能贏。',
          '若 BTN 推 80bb，大盲要再補 69.8bb 才能攤牌。原本會跟到 22bb 的 AJo 和 KQo 全部棄牌。對 BTN 的 QJo 來說，讓這兩類會壓著自己的牌直接退出很有價值。',
          '還是有會跟注的牌。按大盲跟注全下範圍逐手模擬，QJo 被跟注時約能分回 31%，QJs 約 35%。同花的那手被跟勝率更高，大盲棄牌的比例又幾乎一樣，到底為什麼不推它？',
        ],
        chart:{
          label:'大盲跟注相對棄牌，分別面對 22bb 和 80bb',unit:'bb',colors:'call',
          rows:compare(['AJo','KQo'],[['22bb',overButton[0]],['80bb',overButton[1]]],(id,h)=>ev(id,h,'C')),
          insight:'兩手 offsuit broadway 都從能跟換成全部棄牌。大盲面對兩個尺寸時，看到的 BTN 範圍也不同。圖中的 EV 包含所有可能的對手，沒有假定 BTN 一定拿 QJo。',
        },
      },
      {
        title:'如果不推，平跟值多少？',
        paragraphs:[
          '先算 QJo 推出去要成功幾次。這次再放 77.7bb，被跟注平均分回 161.5bb 的約 31%，相當於平均輸 27.54bb。對手棄牌一次就贏桌上的 14bb，所以只求推比棄牌好，棄牌率要到 27.54 ÷（27.54 ＋ 14），約 66.3%。重建大盲範圍後估計會棄牌 68.0%。',
          '能贏過棄牌，還得再贏過跟注。回到原解，QJo 推比棄牌多 0.246bb，平跟剛好也是。QJs 推比棄牌多 2.095bb，但跟到 10.2bb 可以多賺 2.323bb。',
          '假設翻出 T♠️8🔷3♠️。Q♠️J♠️ 可以等 9 補順，還能靠黑桃成花。Q♠️J❤️ 也能等 9，卻要連來兩張黑桃才有同花。BTN 又能等大盲先行動，手裡這些聽牌還能用來跟注或半詐唬。',
        ],
        chart:{
          label:'BTN 直接推 80bb，比跟到 10.2bb 多賺多少？',unit:'bb',colors:null,
          rows:broadways.map(h=>[h,gap(onButton,h,'RAI','C')]),
          insight:'KQo 直接推能比棄牌多賺 1.407bb，比 QJo 多得多。可是一推就放棄了價值 1.853bb 的跟注。選一手牌拿來推，還要計算原本可以怎麼打。',
        },
      },
      {title:'大盲多跟注一些 AJo，會先傷到哪一手？',paragraphs:[
        '把實戰的差別縮到一手牌。假設大盲拿 AJo 加到 10.2bb 以後，有三分之一開始跟注全下，其他手牌和小底池的打法都不變。BTN 拿 QJo，估計大盲原本有約 5.72 組 AJo 會棄牌。改跟其中三分之一，整體跟注率只增加約 1%。',
        '大盲原本棄牌時，你直接收下 14bb。現在他多跟一次，QJo 只有約 27.2% 權益。最後的底池 161.5bb 乘上 27.2%，再扣你推進去的 77.7bb，平均會虧約 34bb。光是這一次跟注就差了約 48bb。'
      ],chart:chart('假設大盲多跟注全下三分之一的 AJo，BTN 推比平跟多賺多少？',()=>
        broadways.map(h=>{
          const folds=facing(overButton[1],h,'F'),aj=folds.kept.find(k=>k.name==='AJo');
          const extra=folds.share*aj.w/folds.weight/3;
          const change=extra*(161.5*aj.eq-77.7-nodes[onButton].pot);
          return [h,+(gap(onButton,h,'RAI','C')+change).toFixed(3)];
        }),
        '先算原解裡全下和跟注的收益差，再只把大盲一部分 AJo 從棄牌改成跟注全下。QJo 從打平變成少賺接近半個大盲。比較 KQo，它對 AJo 還有約四成權益，但本來就很適合平跟，仍然不想改推。','jam','bb')},
    ],
    rule:'挑選主動全下的牌時，依次看能讓哪些牌退出、被跟還能贏多少，最後把推和目前最好的其他選項放在一起比較。',
    transfer:'實戰想把 QJo 的三種打法簡化成平跟，會不會放棄很大的收益？',
    resolution:'在這個對手策略下，推和跟打平，加到 22bb 也只少 0.003bb。簡化這一手的即時代價很小。若整段全下範圍少了將近五組 QJo，對手可能跟著改，這部分原解沒有替我們重算。',
  },
  {
    id:'deep-early-tens',title:'UTG 推 100bb，TT 每次都跟注全下，QQ 怎麼還會棄牌？',focus:'TT',
    tags:['Chip EV','UTG','UTG+1','HJ','BTN','4bet','口袋對','100bb'],
    nodeIds:[firstPush,openEarly,parent(openEarly),openEarly+'-R21',
      ...earlyPush.slice(1).flatMap(([,id])=>[id,parent(id),parent(parent(id))])],
    intro:'UTG 開到 2.3bb，UTG+1 加到 8bb，其他人都棄牌。UTG 直接推 100bb。回頭看 UTG+1，TT 每次都跟注全下，JJ 還有約一成會棄牌，QQ 甚至只跟注全下三分之一。',
    question:'平常從最大的口袋對一路往下找跟注全下邊界，這手牌該從哪裡看？',
    feedback:'先確認 AA、KK 各有幾組會推，再看對面的口袋對有沒有落在 TT 和 QQ 之間。QQ 比 TT 大兩級，遇到 JJ 是完全不同的對局。要是對方很少拿 JJ 推，這項優勢還剩多少？',
    sections:[
      {
        title:'UTG 有兩種 4bet，AA 在哪一邊？',
        paragraphs:[
          '先看前一步。UTG+1 並沒有每次都拿 TT 加到 8bb，六組裡只有約 2.91 組走到這裡。QQ 也只拿約 3.12 組加。接下來說的每次都跟注全下，分母都是先加注的這批牌。',
          '換 UTG 面對 8bb，約 13.4% 加到 21bb，只有 4.5% 直接推。AA 六組全部加到 21bb。JJ 則分給跟注和加到 21bb，沒有走到全下這邊。',
          '全下那一小段裡面，AKo 和 AKs 合計已有 7.12 組，另外有約 2.55 組 KK。剩下只有約 0.06 組 QQ。這表示拿 TT、JJ 或 QQ 跟注全下，大多都在打 AK 和 KK。',
          '看 99 更容易分辨兩個尺寸。UTG 加到 21bb，雖然裡面有 AA，自己只需再補 13bb，跟完還能利用位置打剩下的 79bb。這時跟注比棄牌多賺約 0.20bb。',
        ],
        chart:{
          label:'UTG 面對 UTG+1 的 3bet，兩種 4bet 的代表手牌',unit:' 組',colors:['raise','jam','jam','jam','jam'],
          rows:[['AA 到 21bb',handCombos(openEarly,'AA','R21')],
            ...['AA','KK','AKo','AKs'].map(h=>[h+' 推',handCombos(openEarly,h,'RAI')])],
          insight:'看到全下要先把六組 AA 拿出去。若對手實戰把 AA 也大量放到全下，下面幾手跟注全下的理由就會改變。這是只占 4.5% 的特定分支。',
        },
      },
      {
        title:'TT 到 QQ 的差距，有頻率看起來那麼大嗎？',
        paragraphs:[
          'UTG+1 要再補 92bb 去分 202.5bb，打平需要約 45.43%。先把棄牌當作零。跟注多拿回來的金額，除以這個底池，就是超過打平門檻多少。',
          'TT 跟注全下比棄牌多 0.262bb，換成勝率只多約 0.13%。拿 JJ 或 QQ，跟注與棄牌各自都差不到 0.01bb，求解或四捨五入的誤差就可能影響排序。這裡不需要為了 QQ 有多常跟注全下煩惱。',
          '0.262bb 有多薄？假設每一百次碰到全下，隨機挑一次，把原本要遇到的牌換成 AA。TT 對 AA 的模擬勝率約 19.2%，那一次平均收回約 39bb，扣掉 92bb 還要虧 53bb。其餘九十九次維持原解，平均每次跟注就從賺 0.262bb 變成約 -0.27bb。',
          '原解的 AA 都加到 21bb。這個假設只改一次攤牌，沒有重新求解。它讓我們知道，遇到會把 AA 也放進全下的對手，TT 這種原本全部跟注的牌仍值得先回頭檢查。',
          '真正掉出來的是 99。和 TT 一樣，對上 AK 都是口袋對領先兩張高牌，對上 KK 也都很落後。既然對手拿的牌差不多，為什麼換成 99 跟注全下，會少賺兩個大盲以上？',
        ],
        chart:{
          label:'UTG+1 跟注 100bb 全下，相對於當下棄牌',unit:'bb',colors:'call',
          rows:['99','TT','JJ','QQ'].map(h=>[h,ev(firstPush,h,'C')]),
          insight:'從 99 升到 TT，跟注全下價值增加 2.236bb。從 TT 再升到 QQ，反而一直在打平附近。實戰更值得花時間判斷的是 99 能不能跟注全下，QQ 的混合頻率可以放在後面。',
        },
      },
      {
        title:'兩手都是領先 AK，為什麼 99 比較吃力？',
        paragraphs:[
          '先固定對手拿 AK，單獨模擬兩手牌發到河牌的結果。99 對上 AKs 和 AKo，能分回的底池比例都比 TT 少了 1% 以上。這段範圍有七成以上是 AK，小差距重複出現就很有影響。',
          '舉一種會拉開距離的牌面。公共牌最後是 Q、J、T、6、2，沒有同花，AK 用桌上的 Q、J、T 做出最大順子。拿 99 時四張 T 都可能發出來，拿 TT 時只剩兩張。JJ 和 QQ 也會擋到這一組順子。',
          '這只是其中一種發牌方式。99 也有自己比較有利的順子牌面，還有同花和公共牌配對的情況。要知道全部加起來差多少，得看整體模擬，不能只數剛才那一種。',
        ],
        chart:{
          label:'固定對手只拿一種 AK，口袋對的模擬攤牌勝率',unit:'%',colors:null,
          rows:['AKo','AKs'].flatMap(v=>['99','TT'].map(h=>[
            h+' 對 '+v,pctOf(facing(openEarly,h,'RAI').kept.find(x=>x.name===v).eq),
          ])),
          insight:'這張圖只用來比較單一對局，沒有把 KK 混進來。權益離跟注門檻不到 1% 時，仍以完整原解的行動 EV 為準。',
        },
      },
      {
        title:'自己拿到 AK，又該怎麼判斷？',
        paragraphs:[
          'AKo 確實會把對方六種 KK 減到三種，但自己的 A 和 K 也擋到對方的 AK。對面拿同樣的 AKo，平均分一半。碰上 KK，AKo 卻只能分回約三成。這兩批牌要一起扣。',
          '固定 UTG 開池，輪流讓 UTG+1、HJ 和 BTN 加到 8bb。UTG 推的 AKs 從約 2.02 組減到 0.54 組，對上 BTN 則沒有。這對拿 AKo 的人是好消息，因為少了同點數卻多一個同花機會的對手。',
        ],
        chart:{
          label:'UTG 推回來，各位置的 AK 跟注全下比棄牌多賺多少？',unit:'bb',colors:'call',
          rows:compare(['AKo','AKs'],earlyPush,(id,h)=>ev(id,h,'C')),
          insight:'UTG+1 和 HJ 拿 AKo 都棄牌。HJ 跟注全下的 EV 是 −0.595bb，棄牌是 0.033bb，跟注比棄牌少賺 0.628bb。到了 BTN，兩種打法幾乎打平。AKs 在三個位置都能跟注全下。',
        },
      },
      {title:'如果多出來的一手剛好是 JJ 呢？',paragraphs:[
        '把位置換回 UTG+1。原本 UTG 拿 JJ 約三分之二跟到 8bb，剩下加到 21bb。假設現在你碰到一百次全下，其中九十九次仍照原本的牌分配，另一次換成 JJ。這次換牌不會被你手上的 TT 或 QQ 擋到。',
        '你拿 TT，撞到 JJ 約有 18.1% 權益。分 202.5bb 再扣 92bb，這次平均少賺約 55bb。你拿 QQ，碰到同一手 JJ 卻有約 82% 權益，這次能多賺約 74bb。'
      ],chart:chart('UTG+1 跟注全下比棄牌多賺多少？只把一百次中的一次換成 JJ',()=>
        ['TT','QQ'].flatMap(h=>{
          const before=ev(firstPush,h,'C');
          const pair=facing(openEarly,h,'R21').kept.find(k=>k.name==='JJ');
          const after=.99*before+.01*(202.5*pair.eq-92);
          return [[h+' 原本',before],[h+' 加入 JJ',+after.toFixed(3)]];
        }),
        '同一個改動讓 TT 從能跟注全下變成應該棄牌，QQ 反而多了約 0.74bb。這個百分之一是所有推牌裡面 JJ 的占比，和發到 JJ 以後有百分之一會推差很多。','call','bb')},
    ],
    rule:'拿相鄰口袋對比較，先找對手有沒有夾在中間的對子。若主要對手都是同一批高牌，再看各自擋到哪些順子，以及跟注離打平還有多遠。',
    transfer:'若 UTG 只加到 21bb，99 也得棄牌嗎？',
    resolution:'這時補 13bb 跟注比棄牌多賺 0.199bb。面對的範圍多了 AA，卻有便宜看翻牌的機會，跟完還能在有位置的情況下打剩下的 79bb。',
  },
  {
    id:'deep-blind-forty',title:'100bb 大盲面對 24bb，為什麼拿 KTs 加到 40bb？',focus:'KTs',
    tags:['Chip EV','UTG','HJ','BB','4bet','5bet','6bet','100bb','KTs','A5s','TT'],
    nodeIds:[overBlind[1][1],...blindLine.filter(id=>id!==overBlind[1][1]),...facingForty.map(([,id])=>id),afterForty],
    focusByNode:{[hjForty]:'KK',[afterForty]:'A5s'},
    intro:'HJ 開到 2.3bb，其他人都棄牌到大盲。大盲拿 KTs 加到 11.5bb，HJ 回到 24bb。這次大盲幾乎每次都再加到 40bb。把開池方換成 UTG，前面三個尺寸完全相同，KTs 卻改成全部棄牌。',
    question:'兩桌都能再加到 40bb，也都能直接推 100bb。為什麼這手牌只想用其中一個尺寸，還要挑對手的位置？',
    feedback:'大盲再加到 40bb，這一步只多放 28.5bb，還保留了面對全下時棄牌的機會。換你坐在大盲，先看 HJ 會拿哪些牌跟到 40bb，再看他推回來時，你手上哪些牌值得再跟 60bb。',
    sections:[
      {
        title:'大盲加到 11.5bb 時，已經有哪些差別？',
        paragraphs:[
          'UTG 開池時，大盲約 4.9% 會加到 11.5bb。換 HJ 開池，這個比例升到 8.2%。先看兩手變化最大的常見牌，AKo 和 JJ。',
          '對 UTG，AKo 有一半以上只跟。原本的十二組，只有約 5.52 組進了 3bet。換成 HJ，十二組全進。JJ 也從一組多增加到五組多。等對方回加，後面能用這些牌反擊的次數已經不同了。',
          '回到 KTs。四種花色裡，對 HJ 約 21.5% 加到 11.5bb，約 0.86 組。其他都只跟到 2.3bb。後面那個接近百分之百的再加注，只發生在大盲選了這 0.86 組，又碰到 HJ 回加的時候。',
          '這個加到 40bb 的範圍也有很強的牌。大盲六組 AA 裡約 4.8 組走這個尺寸，其餘平跟。直接推反而比加到 40bb 少賺約 1.25bb。',
        ],
        chart:{
          label:'大盲面對各位置開池，加到 11.5bb 的組合',unit:' 組',colors:'raise',
          rows:compare(['AKo','JJ'],overBlind,(id,h)=>handCombos(parent(parent(id)),h,'R11.5')),
          insight:'同樣都叫大盲 3bet，遇到 HJ，光是這兩手就多了約十組。想知道大盲之後能不能拿更多牌繼續加，先把這些會走到下一步的強牌找回來。',
        },
      },
      {
        title:'HJ 比 UTG 少回加，為什麼範圍反而比較寬？',
        paragraphs:[
          '面對 11.5bb，UTG 約 6.3% 加到 24bb，HJ 只有約 5.5%。但 HJ 一開始就開了更多牌。按照各手牌的開池權重還原，UTG 約有 14 組會加到 24bb，HJ 約有 20 組。',
          'AA 在 HJ 這邊反而多了一組。更大的差別出在其他手牌。HJ 回加的 AQo 有約 2.82 組，還找得到約 0.9 組 KJo 和 0.72 組 AJo。UTG 拿後面這兩手，面對 11.5bb 就棄牌。',
          '大盲有一張 K，讓對方的 KK 從六種組合變成三種。但 HJ 拿 KJo 遇到 40bb 都會棄牌，拿 KK 則全部直接推。這張 K 也擋掉了原本可以讓對手棄牌的一部分 KJo。',
        ],
        chart:{
          label:'開池方 4bet 到 24bb 的組合，未扣大盲底牌',unit:' 組',colors:'raise',
          rows:compare(['AA','AQo'],overBlind,(id,h)=>handCombos(parent(id),h,'R24')),
          insight:'HJ 的 AA 和 AQo 都比 UTG 多。先看多出幾組 AA，再看增加幾組 AQo。這兩手一強一弱，對大盲拿 KTs 再加注的影響剛好相反。',
        },
      },
      {
        title:'輪到大盲再加，哪些 AK 先把籌碼推完？',
        paragraphs:[
          '大盲面對 24bb，這次再加就叫做 5bet。看向 UTG 那桌，四組 AKs 幾乎全部直接推，AKo 只有約一成推，大多數先跟。換到 HJ 那桌，AKs 有過半改成加到 40bb，AKo 反而約七成推。',
          '拿 AKo 想像兩種翻牌。如果對方拿 AQo，翻出 A、8、3 可以贏踢腳。若翻出 9、6、2，兩張高牌都沒有配對，大盲還得先行動。能當場收池，和留下 AQo 繼續打，各有價值。',
          '看回行動 EV。對 HJ，AKo 推比跟只多 0.002bb。對 UTG，推比跟少 0.005bb。圖中的全下組合數差了一大截，卻很難說拿 AKo 多推幾次就能多賺多少。',
        ],
        chart:{
          label:'大盲看到 24bb 後，直接推 100bb 的 AK',unit:' 組',colors:'jam',
          rows:compare(['AKs','AKo'],overBlind,(id,h)=>handCombos(id,h,'RAI')),
          insight:'對 HJ 原本就有更多 AKo 加到 11.5bb，遇到 24bb 又有更高比例推。兩次選牌加在一起，讓大盲推的 AKo 從不到一組變成八組半。',
        },
      },
      {
        title:'KTs 加到 40bb 和推 100bb，風險差多少？',
        paragraphs:[
          '底池 37bb。加到 40bb，大盲再拿出 28.5bb。直接推則要再拿出 88.5bb。假設只要對手沒有棄牌，你就輸掉這次投入的全部籌碼，前者約需 44% 棄牌，後者要七成。這是只靠直接收池的試算。',
          '扣掉 KTs，估計大盲加到 40bb 時，HJ 約 28% 會棄牌，UTG 約 30%。HJ 的棄牌率並沒有更高。差別之一是被跟注時，KTs 對 HJ 跟注範圍的模擬攤牌權益約 35%，對 UTG 卻只有約 28%。',
          '先挑出 KTs 至少有 40% 勝率的對局。這些牌只占 UTG 跟注範圍的 17.4%，在 HJ 卻占了 51.4%。這裡用四成方便比較兩邊的牌力，翻後還有 60bb 要打，不能把它當成打平門檻。',
          '例如 HJ 有約 1.18 組 AQo 會平跟，UTG 卻沒有。翻牌 K、8、3 彩虹面，KTs 領先 AQo，對上 AK 和 AA 卻都落後。UTG 跟注以後，你更常遇到後面這兩手。',
          'HJ 還會拿更弱的 Kx 跟。原本約有 0.64 組 K9s 會 4bet，扣掉你手上的 K 剩 0.48 組，其中 43.75% 願意跟到 40bb，最後還有 0.21 組。兩家一起中 K，你就有機會向 K9s 拿價值。',
          '那 KTs 一定要加到 40bb 嗎？對 HJ，平跟 24bb 就比棄牌多賺 0.563bb，加到 40bb 只再多賺 0.019bb。',
        ],
        chart:{
          label:'大盲拿 KTs 兩種加注相對於棄牌的 EV',unit:'bb',colors:['raise','jam','raise','jam'],
          rows:overBlind.flatMap(([p,id])=>[[p+' 到 40bb',ev(id,'KTs','R40')],[p+' 推',ev(id,'KTs','RAI')]]),
          insight:'遇到 UTG，KTs 連平跟都會少賺 1.129bb。遇到 HJ，只有推明顯落後。KTs 走到 24bb 時不足一組。先分清楚加到 40bb 和推到底各要冒多少風險。',
        },
      },
      {title:'真的加到 40bb，HJ 再推，還要跟完最後的 60bb 嗎？',paragraphs:[
        '大盲加到 40bb 以後，HJ 仍能推 100bb。這次跟完底池 201.5bb，打平需要約 29.8%。你拿 KTs，扣掉一張 K，HJ 留在全下裡的 KK 約剩 1.2 組，AA 還有 1.43 組。',
        '換大盲拿 A5s。這手也有加到 40bb 的打法。現在 AA 只剩約 0.71 組，KK 回到約 2.4 組。KTs 擋掉一半的 KK，A5s 擋掉一半的 AA，卻不能只比誰擋得多。A5s 對 KK 還可以等 A，約有 33% 權益。KTs 對 KK 的翻前權益卻只有約 15%。沿用 K、8、3 的彩虹翻牌，大盲配到頂對，HJ 卻已經有三條。'
      ],chart:chart('HJ 反推後，大盲只對全下範圍的估計權益',()=>
        ['KTs','A5s'].flatMap(h=>{
          const shove=facing(hjForty,h,'RAI');
          return [[h+' 原本',pctOf(shove.eq)],[h+' 少 AA、KK',equityWithout(shove,['AA','KK'])]];
        }),
        '拿掉 AA 和 KK，兩手都接近三成。把大對子放回來，KTs 只剩約 22%，A5s 卻還在打平線附近。這裡按 HJ 的全下組合試算，沒有重建另外六家棄掉的牌。')},
      {title:'已經加到 40bb，A5s 還差多少才夠跟？',paragraphs:[
        '固定 HJ 開池這桌。大盲的 KTs 約有 0.86 組先加到 11.5bb，面對 24bb 有約 97.7% 再加到 40bb，剩 0.84 組。A5s 原本約有 0.99 組走到 24bb，只有約八分之一再加到 40bb，剩 0.124 組。現在 HJ 推回來，這兩手都棄牌。',
        '輪到大盲時，底池有 141.5bb。補 60bb 爭 201.5bb，打平要 29.78%。剛才估 A5s 有 29.69%，非常接近。回到原解，這次棄牌的 EV 是 0.025bb，跟注是負的 0.538bb，跟注比棄牌少賺 0.563bb。換算平均分回的份額是 (60 − 0.563) ÷ 201.5，約 29.50%。',
        'KTs 跟注卻要少賺 14.324bb。你在上一步拿它加到 40bb，比平跟只多賺 0.019bb，精確差額還可能受求解精度影響。兩個決定發生的次數不同，不能直接相減。實戰最要緊的是別看到自己已經投入四成籌碼，就把剩下六成也跟進去。'
      ],chart:chart('HJ 推 100bb，大盲再跟 60bb 比棄牌多賺多少？',()=>
        ['KTs','A5s','A4s','TT','JJ','AKs'].map(h=>[h,ev(afterForty,h,'C')]),
        '只看大盲先加到 40bb 的牌。A5s、A4s 都有一張 A，仍不足以跟注。TT 連一張 A 都沒有，跟注卻能多賺 3.638bb。','call','bb')},
      {title:'TT 留下全部 AA 和 KK，怎麼反而夠跟？',paragraphs:[
        '先把 HJ 推的牌分成兩批。第一批是 AA、KK 和少量 JJ，TT 遇到哪一手都是小對子追大對子。光看這一批，TT 平均只有約 19% 權益，A5s 反而有約 29%。',
        '第二批是 AK。你拿 A5s，少掉一張 A，對手加權後還有約 1.68 組 AK。就算一起配到 A，你也輸踢腳。換成 TT，約 2.24 組 AK 都在。這些牌占 HJ 推牌的約 35%，而且對上它們，TT 約能分回 55%。',
        '把兩批按組數合起來，TT 約有 31.8% 權益，越過 29.78% 的門檻。原解跟注多賺 3.638bb，換算約 31.58%，方向一致。若對手把更多 AK 留在平跟，仍然拿同樣多的大對子推，這就是最需要重新估計的一手。'
      ],chart:chart('大盲拿 A5s 或 TT，對 HJ 推的兩批牌各有多少單挑權益？',()=>
        ['A5s','TT'].flatMap(h=>{
          const shove=facing(hjForty,h,'RAI');
          return [[h+' 對 AK',equityWithout(shove,['AA','KK','JJ'])],
            [h+' 對口袋對',equityWithout(shove,['AKs','AKo'])],[h+' 對全部',pctOf(shove.eq)]];
        }),
        '每手最後一列按 HJ 實際推的比例加權，已排除撞到大盲底牌的組合。前兩列的對手出現機會不同，不能各算一半。')},
    ],
    rule:'研究少見的再加注，先算有多少組牌走得到這裡。比較加注尺寸時，算這一次還得投入多少，再和只跟的收益比較。',
    transfer:'大盲對 HJ 把 KTs 加到 40bb，這個尺寸裡還有幾組 AA？',
    resolution:'六組 AA 有 4.8 組加到 40bb，剩下都跟。若直接推，反而比加到 40bb 少賺 1.245bb。下一篇換回 HJ，看他怎麼應對這兩個尺寸。',
  },
  {
    id:'deep-opener-returns',title:'大盲加到 40bb，開池方的 AKo 還能棄牌嗎？',focus:'AKo',
    tags:['Chip EV','UTG','HJ','BB','5bet','6bet','100bb'],
    nodeIds:[hjForty,facingForty[0][1],facingHundred[1][1],facingHundred[0][1],...blindLine],
    replayFrom:facingForty[0][1],
    intro:'100bb，自己開到 2.3bb，大盲加到 11.5bb，自己回到 24bb，大盲又加到 40bb。底池已經有 65.5bb，只差 16bb 就能看翻牌。拿著 AKo，坐在 UTG 居然有六成會棄牌。',
    question:'同樣一條行動線，為什麼換成 HJ 拿 AKo，甚至還能再推回去？',
    feedback:'上一篇從大盲的角度，看到他對 HJ 會拿 KTs 加到 40bb。現在不知道他的底牌。手上的 A 和 K 各擋住一半的 AA、KK，可以先算算這兩手大對子還占多少。',
    sections:[
      {
        title:'擋住一樣多的牌，遇到強牌的機會相同嗎？',
        paragraphs:[
          '先看 UTG 那桌。大盲的六組 AA 有 65% 加到 40bb，約 3.9 組。自己拿走一張 A，剩下三種 AA 仍然有 65% 會加，平均 1.95 組。再把 KK 也扣過，兩手合計約 2.61 組。',
          '在 HJ 那桌，同樣拿 AKo，大盲的 AA 和 KK 合計還有 2.73 組，甚至稍多一點。但整段 40bb 的範圍扣完底牌，已經從五組多變成八組多。兩手大對子從占一半降到約三分之一。',
          '多出來的牌能改變哪些對局？HJ 拿 AKo 以後，大盲仍有約 0.63 組 KTs 會加到 40bb。例如翻出 K、8、3，兩家同時配到頂對，自己就能靠 A 踢腳領先。',
        ],
        chart:{
          label:'開池方拿 AKo，大盲加到 40bb 的估計組合',unit:' 組',colors:null,
          rows:overBlind.flatMap(([p,id])=>{
            const range=facing(id,'AKo','R40');
            const pairs=range.kept.filter(x=>x.name==='AA'||x.name==='KK').reduce((sum,x)=>sum+x.w,0);
            return [[p+' AA、KK',+pairs.toFixed(2)],[p+' 全部',+range.weight.toFixed(2)]];
          }),
          insight:'每一桌的全部都已包含 AA 和 KK。相同的兩張阻擋牌，落在不同的範圍裡，作用也不同。這些組合依照已知底牌與行動權重重建，只取概數。',
        },
      },
      {
        title:'只補 16bb，就能安心看翻牌嗎？',
        paragraphs:[
          '跟完底池 81.5bb，後手各 60bb。這次補的錢只占跟完底池約 19.6%，但下一街大盲如果推，還有一筆更大的決定。',
          '就看剛才的 K、8、3。AKo 對 KT 很想拿價值，對 AA 就落後，對 KK 更是只剩很少機會。翻中 K 是這手牌很想看到的結果，卻也可能在這些牌面把後手一起輸掉。',
          '把各種牌面和後續行動都算進來。UTG 拿 AKo，跟注和棄牌的收益幾乎一樣，再推就明顯少賺。HJ 拿 AKo，平跟和推都比棄牌多約 6.1bb。兩張牌完全相同，差的是這次對方拿什麼牌加到 40bb。',
        ],
        chart:{
          label:'開池方拿 AKo，面對 40bb 的兩種繼續方式',unit:'bb',colors:['call','jam','call','jam'],
          rows:facingForty.flatMap(([p,id])=>[[p+' 跟',ev(id,'AKo','C')],[p+' 推',ev(id,'AKo','RAI')]]),
          insight:'在 UTG，補 16bb 跟到 40bb 比棄牌少賺 0.001bb。在 HJ，平跟和推也只差 0.001bb。兩桌都不必硬背混合比例，先分清楚哪兩個選項接近打平。',
        },
      },
      {
        title:'輪到 HJ 再加一次，哪些牌會想把籌碼推完？',
        paragraphs:[
          '從大盲的強制下注開始算，HJ 這次再推就是 6bet。拿 AA 時，大盲的 KK、AK 和剛才看到的 KTs 都落後。只跟能讓對手保留翻後下注的機會。解裡約六成五只跟，另外三成五推。',
          '換成 KK，大盲的 AQo 和同花 A 都有機會在翻牌反超。推回去，大盲得在翻牌前就決定要棄牌，還是把剩下的籌碼都跟進來。這一桌 KK 全部直接推，改跟要少賺約 0.62bb。',
          '拿 AKs 也全部直接推。對手真的跟到底，還有機會靠同花贏過大對子，或贏下原本常要跟另一手 AK 平分的底池。這些可能性在同花和不同花之間有差。',
        ],
        chart:{
          label:'HJ 面對 40bb，直接推比平跟多賺多少？',unit:'bb',colors:null,
          rows:['AA','KK','AKs','AKo'].map(h=>[h,gap(hjForty,h,'RAI','C')]),
          insight:'AA 和 AKo 能混合，但理由不同。AA 平跟仍有機會向較弱的牌拿價值，AKo 則要權衡位置和直接收池的價值。圖中只比較兩種行動，不能直接讀出全下被跟注時的勝率。',
        },
      },
      {
        title:'如果大盲直接推，還能沿用剛才的想法嗎？',
        paragraphs:[
          '回到自己加到 24bb 的地方。若大盲直接推，現在補 76bb 就一定攤牌。跟完底池 201.5bb，打平需要約 37.72%。大盲對 HJ 拿 AA 會跟或加到 40bb，沒有直接推，卻會拿約 8.58 組 AKo 推。',
          '先扣掉自己的底牌。HJ 拿 AKo，大盲能推的 AKo 約剩 5.00 組，KK 剩 2.31 組。換成 AQo，放回那張 K，對面的 AKo 就有 6.43 組，KK 則有 4.62 組。少擋一張 K，對手能拿到的 KK 從三種變六種，加權後也剛好翻倍。',
          '因此 HJ 拿 AKo 會遇到不少平分的情況，推算權益約 44.9%。把 K 降成 Q 就很不一樣。對面同樣是一大批 AKo，這次卻換成自己被壓制，跟注全下要少賺近 15bb。',
        ],
        chart:{
          label:'大盲推 100bb，開池方的跟注全下門檻與推算權益',unit:'%',colors:null,
          rows:[['打平門檻',allInPrice(facingHundred[0][1])],...compare(['AKo','AQo'],facingHundred,allInPrice)],
          insight:'UTG 拿 AKo 推算約 37.71%，貼著門檻，跟注全下和棄牌只差 0.007bb。換成 HJ，跟注已明顯勝過棄牌。大盲改成全下，範圍和價格都要重算。',
        },
      },
      {title:'把大盲加到 40bb 的牌分兩堆，兩堆居然都比較難打',paragraphs:[
        '先把 100bb 全下那條線放下。比較大盲加到 40bb 的牌，第一堆只放 AA 和 KK，第二堆放其他所有牌。你拿 AKo，坐 UTG 只對第一堆有約 13% 權益，換到 HJ 剩約 10%。原因是 HJ 這邊的大對子裡面，有更高比例是 AA。',
        '再看第二堆。UTG 對這批牌約有 62%，HJ 只有 57%。兩次分開看，都是坐 UTG 的 AKo 比較好打。把兩堆合在一起又會怎麼樣？'
      ],chart:chart('假設不再下注，AKo 對大盲加到 40bb 的牌能分回多少？',()=>{
        const groups=overBlind.map(([seat,id])=>[seat,facing(id,'AKo','R40')]);
        const pairs=['AA','KK'];
        return [
          ...groups.map(([seat,g])=>[seat+' 對大對',equityWithout(g,g.kept.filter(k=>!pairs.includes(k.name)).map(k=>k.name))]),
          ...groups.map(([seat,g])=>[seat+' 對其餘',equityWithout(g,pairs)]),
          ...groups.map(([seat,g])=>[seat+' 對全部',pctOf(g.eq)])
        ];
      },'合在一起換 HJ 領先。UTG 遇到大對子的機會約 49%，HJ 只有 33%。用各自的比例加權，會比單看每堆誰占優勢更有用。跟到 40bb 還剩 60bb，這個試算沒算後面的下注。')},
    ],
    rule:'投入 24bb 以後仍然能棄牌。先分清對手用哪一段牌再加，再算這一次要補多少。只要還有後手，就把翻中頂對以後可能贏輸的錢一起考慮。',
    transfer:'HJ 拿 AQo 若只遇到 40bb，也要像面對全下一樣全部棄牌嗎？',
    resolution:'跟注比棄牌多 0.002bb，約四成會跟。自己再推卻比棄牌少賺 3.097bb。第一次敢加到 24bb，和下一次還想不想加，是兩個不同的決定。',
  },
];
