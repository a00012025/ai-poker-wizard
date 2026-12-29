import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {compose,familyOf} from '../../composition.js';
import {chart as figure} from '../../lesson-chart.js';
import {equityWithout,percent} from '../core/defence-ranges.js';
import {jointFolds} from './joint-folds.js';

const late='d30-CO-BTN-2', early='d30-UTG-BTN-2';
const lateJam='d30-CO-BTN-3jam', earlyJam='d30-UTG-BTN-3jam';
const small='d30-CO-BTN-3', bb='c30-BB-BTN', button='c30-BTN-BB3';
const fourth='d30-BTN-BB-4jam', limp='bc30-C-R3.5', limpJam=limp+'-RAI';
const sq='sq30-CO-BTN-BB', sqJam=sq+'-jam', last=sqJam+'-F';
const squeezeSmall=sq+'-raise', afterSmall=squeezeSmall+'-F';
const direct='d30-BTN-BB-3jam';
const limpSmall='br-bc30-C-R3.5-R10';
const response=(k,h,c='C')=>opposition(nodes[k],h).find(g=>g.code===c);
const pct=x=>+(100*x).toFixed(1);
const familyJam=(id,h)=>{
  const n=nodes[id],g=compose(n).groups.find(x=>x.id===familyOf(h));
  return pct(g.actionMass[n.actions.findIndex(a=>a.code==='RAI')]/g.mass);
};
const chart=(label,rows,unit='%')=>({label,unit,rows});
const showdown=(label,ids)=>chart(label,ids.map(([name,k,h,c])=>[name,pct(response(k,h,c).eq)]));
function margin(label,rows){
  return chart(label,rows.map(([name,k,h,a='RAI',b='C'])=>[name,gap(k,h,a,b)]),'bb');
}

// Both opener and BTN start with 30bb, with 2.5bb in blinds and antes.
function ignoringBlinds(start,called){
  const {share,eq}=response(called,'66');
  const {pot,depth}=nodes[start];
  return +((1-share)*pot+share*(62.5*eq-depth)).toFixed(3);
}

const method='文中的攤牌勝率用單挑模擬估算，平手各算一半。先排除和已知底牌衝突的組合，再按對手每手牌走到這裡的權重和選擇該行動的頻率加權。這裡沒推算其他人棄掉哪些牌。要比較兩條路各賺多少，直接看原解的行動 EV。';
const lesson=l=>({...l,tags:['翻前','Chip EV','30bb',...l.tags],sections:[...l.sections,
  {title:'這裡的數字怎麼看？',paragraphs:[method]}]});

export const denial=[
  lesson({
    id:'deny-ten',title:'BTN 拿 TT 被跟注還領先，怎麼反而是 AQo 更常推？',
    tags:['BTN','CO','3bet jam','阻擋效應'],focus:'TT',nodeIds:[late,lateJam,small,'d30-CO-BTN-4jam'],
    intro:'30bb，CO 開 2.1bb。BTN 拿 TT，可以跟、加到 6.3bb，也可以推。直接推能避免翻牌出現 A 或 K 時的難題。改成加到 6.3bb，又能留下哪些 TT 想遇到的牌？',
    question:'假設 BTN 推、兩盲都棄牌，CO 跟注時，TT 和 AQo 哪手比較有勝算？',
    feedback:'TT 對這段有約 54%，AQo 只剩約 43%。可是解裡 TT 一次都沒推，AQo 卻推了 84%。',
    sections:[
      {title:'先看直接推被跟注，哪一手比較有勝算？',paragraphs:[
        '假設 BTN 推、兩盲都棄牌。CO 拿 AKo 跟注，TT 還領先一點，AQo 卻被壓制。要估算被跟注時的勝率，得把 CO 每一手會跟注的牌都算進來。扣掉和 BTN 底牌重複的組合，再按每手牌跟注全下的頻率加權。',
        '這裡只看 CO 跟注後的單挑勝率。輪到 BTN 做決定時，SB 和 BB 還有機會拿強牌跟注全下。'
      ],chart:showdown('兩盲棄牌，CO 跟注全下時 BTN 的單挑勝率',[['TT',lateJam,'TT'],['AQo',lateJam,'AQo']])},
      {title:'加到 6.3bb，能留下哪些 TT 領先的牌？',paragraphs:[
        'BTN 拿 TT 加到 6.3bb，對 CO 平跟的範圍約有 65% 攤牌勝率，對 CO 再推的範圍也有約 58%。遇到再推，BTN 補 23.7bb 就能分 62.5bb 的底池，打平只要約 37.9%。原解 TT 每次都跟注全下。加到 6.3bb，CO 還有機會主動拿落後 TT 的牌推回來。',
        'CO 拿 AA 在這裡也會跟，不能把整段跟注都當成弱牌。回到 BTN 的選擇，TT 直接推的 EV 是 3.582bb，加到 6.3bb 卻有 3.709bb，直接推少賺 0.127bb。換成 AQo，直接推和加到 6.3bb 分別是 2.428bb 和 2.426bb，只差 0.002bb。實戰先記住哪一手選錯尺寸損失比較大。'
      ],chart:margin('BTN 推 30bb 比加到 6.3bb 多賺多少？',[['TT',late,'TT','RAI','R6.3'],['AQo',late,'AQo','RAI','R6.3']])},
      {title:'擋到對手會跟的牌，就比較不容易被跟注嗎？',paragraphs:[
        'CO 拿 TT 願意跟注全下。BTN 有兩張 T，CO 的 TT 就從六組剩一組。但 ATo、KTo、QTo 也各少六組，這三手大多落在 CO 的棄牌範圍裡。',
        '把兩邊分開算。扣掉 BTN 的牌以前，CO 約有 383 組棄牌、109 組跟。BTN 拿 TT，棄牌少了約 42 組，跟注少了 7 組。兩邊各除以自己原本的組合數，再和 AQo 比較。',
        '拿 AQo，CO 的棄牌範圍少了約 48 組，比跟注範圍少掉的 21 組還多。但跟注原本就少，拿掉 21 組的影響相對大得多。'
      ],chart:{
        label:'兩盲都棄牌，BTN 的底牌擋掉 CO 各段範圍的比例',unit:'%',after:1,colors:['fold','call','fold','call'],
        rows:['TT','AQo'].flatMap(h=>['F','C'].map(code=>{
          const g=response(lateJam,h,code);
          return [h+(code==='F'?' 擋棄牌':' 擋跟注'),pct(1-g.weight/g.raw)];
        })),
        insight:'TT 擋掉的棄牌比例更高，CO 剩下的牌反而更常跟注全下，從約 22.2% 變成 23.1%。AQo 讓跟注那一段縮得更多，被跟注的機會才降到 20.9%。'
      }},
      {title:'CO 拿哪些小於 TT 的對子反推？',paragraphs:[
        'CO 的六組 99 遇到 6.3bb，約 94.5% 會推。BTN 拿 TT 一張 9 都沒擋到，等於留下 5.67 組落後自己的口袋對來打光。再往下看，88、66 也各留了幾組。'
      ],chart:{
        label:'BTN 加到 6.3bb，CO 直接推回來的組數',unit:' 組',colors:'jam',
        rows:['66','88','99','AA'].map(h=>[h,handCombos(small,h,'RAI')]),
        insight:'AA 留在平跟裡，幾手被 TT 壓住的對子卻會反推。先確認反推裡有哪些牌，再看其中幾手本來就願意跟注全下。'
      }},
      {title:'99 本來就願意跟注，真正多打光的是哪幾手？',paragraphs:[
        '先把剛才的 99 從頭走一次。BTN 推 30bb，CO 六組每次都跟注全下。BTN 加到 6.3bb，反而只有 5.67 組馬上推，剩下先跟。拿 TT 當然希望 99 推回來，但這些 99 本來就願意跟注全下。光看這手牌，看不出加到 6.3bb 多留住了誰。',
        '往下找到 33。CO 主動推，比棄牌多 0.003bb，直接跟注 BTN 的全下卻要少賺 0.630bb。差別在於主動推有機會讓 BTN 放棄那 6.3bb，跟注全下就得攤牌。所以 BTN 拿 TT 加到 6.3bb，有機會讓 33 主動推回來，向它拿更多價值。碰到只肯拿 99 以上反推的對手，加到 6.3bb 就少了讓 33 主動打光的好處。'
      ],chart:{
        label:'BTN 拿 TT，CO 會有幾組直接打到 30bb？',unit:' 組',colors:['call','jam','call','jam','call','jam'],
        rows:['99','33','A5s'].flatMap(h=>[
          [h+' 跟注全下',handCombos(lateJam,h,'C')],[h+' 反推',handCombos(small,h,'RAI')]
        ]),
        insight:'CO 的 33 和 A5s 遇到直接推都棄牌，面對 6.3bb 卻合計推回近八組。TT 遇到反推全部跟注，能把這些組合的價值收進來。'
      }},
      {title:'同樣引出 33，AQo 會希望他推嗎？',paragraphs:[
        '把兩個盲位都當成已經棄牌。現在從 BTN 還沒投錢的時候算。直接推，CO 拿 33 棄牌，BTN 贏到 4.6bb。假設改成加到 6.3bb，CO 拿 33 推回來，BTN 跟注全下，最後爭的底池有 62.5bb。',
        '拿 TT 較好算。對上 33，平均能分到約 81.42%。兩邊打光，平均賺 62.5 × 81.42% − 30 ≈ 20.89bb，比讓對手拿 33 棄牌多賺約 16.29bb。',
        '現在假設 AQo 也走同一條線。對上 33，勝率約 47.08%。單看最後一次跟注，再補 23.7bb，平均能拿回約 29.43bb，還值得跟。但把前面的 6.3bb 一起算進去，原來這樣打光平均少了約 0.58bb，跟直接贏 4.6bb 差了五個多大盲。',
        '如果換成 CO 拿 A5s 推，AQo 很樂意跟注全下。可惜 AQo 自己擋了一張 A，約 1.84 組反推變成 1.38 組，接近六組的 33 卻都還在。想靠加到 6.3bb 誘使 CO 反推，還要數清楚他多推的牌裡，你最想遇到的還剩幾組。'
      ],chart:figure('CO 拿這手反推，BTN 跟注全下比原本讓對手棄牌多賺多少？',()=>
        ['33','A5s'].flatMap(co=>['TT','AQo'].map(h=>{
          const {eq}=response(small,h,'RAI').kept.find(x=>x.name===co);
          return [h+' 對 '+co,+(62.5*eq-30-nodes[late].pot).toFixed(3)];
        })),
        '原解 AQo 只會直接推或平跟。圖中另試算 AQo 加到 6.3bb 再跟注全下，分開看對上 33 和 A5s 的結果。',null,'bb',2)},
    ],
    rule:'想靠全下保護手牌，先看加到 6.3bb 能不能讓對手拿原本會棄掉的弱牌反推。',transfer:'既然 TT 不推，全部改成平跟會差很多嗎？',
    resolution:'這組 TT 跟注 3.708bb，跟加注只差 0.001bb。若整段強牌都拿掉，對手反制可能改變，這裡只算單手改動。'
  }),
  lesson({
    id:'deny-six',title:'UTG 換 CO 開池，66 推得動了，TT 怎麼反而不推？',
    tags:['BTN','UTG','CO','中對','equity denial'],focus:'66',nodeIds:[early,late,earlyJam,lateJam],
    intro:'30bb，UTG 或 CO 開到 2.1bb，輪到 BTN。面對 UTG，66 直接推是負 EV，TT 約四成推。換成 CO，兩手推的 EV 都增加，TT 卻不再推了。',
    question:'CO 開池時，BTN 把 66 和 TT 都從跟注改成推，哪一手少賺得比較多？',
    feedback:'66 只少 0.003bb，TT 少了 0.126bb。明明 TT 被跟注還比較有勝算，為什麼差在這裡？',
    sections:[
      {title:'換一個人開池，被跟的機會和勝率怎麼變？',paragraphs:[
        '假設兩盲棄牌。BTN 拿 66 對 UTG 推，估計他跟注約 28.2%，換成 CO 約 22.5%。接著只看對手願意跟注全下的牌，看看 66 和 TT 各自能分到多少底池。'
      ],chart:showdown('BTN 推、兩盲棄牌，開池方跟注全下時 BTN 的單挑勝率',[['66 對 UTG',earlyJam,'66'],['66 對 CO',lateJam,'66'],['TT 對 UTG',earlyJam,'TT'],['TT 對 CO',lateJam,'TT']])},
      {title:'對手開得更寬，平跟多賺了多少？',paragraphs:[
        '從 UTG 換到 CO 開池，TT 跟注從 2.261bb 增加到 3.708bb，直接推從 2.262bb 增到 3.582bb。開池範圍裡多了 TT 願意留在池裡的弱牌，跟注的 EV 增幅比直接推更大。',
        '66 對 CO 跟注有 0.549bb，加到 6.3bb 有 0.548bb，推也有 0.546bb。三條路幾乎打平，解裡卻一次都沒推。再看整組 77 到 JJ，拿有效組數加權，對 UTG 約 '+familyJam(early,'TT')+'% 直接推，對 CO 約 '+familyJam(late,'TT')+'%。如果只背「中對多推」，反而會把 TT 這一格記反。'
      ],chart:margin('BTN 直接推比平跟多賺多少？',[['66 對 UTG',early,'66'],['66 對 CO',late,'66'],['TT 對 UTG',early,'TT'],['TT 對 CO',late,'TT']])},
      {title:'如果讓對手把原本會棄掉的牌打到攤牌，你拿 66 還是 TT 更怕被反超？',paragraphs:[
        '假設 CO 拿 KTo 遇到全下會棄牌。讓他繼續看翻牌，對 66 有兩張高牌可以反超，對 TT 卻只剩 K。把 CO 遇到全下會棄掉的每一手都這樣比一次。換成 UTG 開池，結果還一樣嗎？',
        '圖裡假設這些牌能直接看完五張公共牌。實際上 BTN 如果平跟，翻後還能下注讓對手棄牌，也可能再跟注。估出對手放棄多少勝率，還不能直接乘上底池當作推比跟多賺的錢。'
      ],chart:{
        label:'BTN 推、兩盲棄牌，開池方的棄牌範圍若能攤牌，還有多少權益？',unit:'%',
        rows:['66','TT'].flatMap(h=>[['UTG',earlyJam],['CO',lateJam]]
          .map(([seat,k])=>[h+' 對 '+seat,pct(1-response(k,h,'F').eq)])),
        insight:'CO 放棄的這批牌，對 66 還能分到約 43% 的底池，對 TT 只剩約 30%。同樣讓對手棄牌，拿 66 更能避免被追過去。'
      }},
      {title:'兩個盲位還沒棄牌，值不值得管？',paragraphs:[
        '假設只有開池方能跟注全下。底池有 4.6bb，對方棄牌就全拿。被跟注則是兩家各出 30bb，加上前注和盲注共 62.5bb。把攤牌勝率乘以 62.5，再扣掉自己要推的 30bb，就是被跟注這一段的淨收益。',
        '拿 66 對 UTG 試算。對手約七成二會棄牌，被跟注時勝率只剩約 31%。兩段依比例加起來，竟然還能賺三分之一個盲。回到原解，這一推卻是虧的。漏掉了哪兩位玩家？'
      ],chart:{
        label:'BTN 拿 66 推，假設兩盲必棄牌的試算和原解比較',unit:'bb',colors:null,
        rows:[['UTG',early,earlyJam],['CO',late,lateJam]].flatMap(([seat,k,j])=>[
          [seat+' 試算',ignoringBlinds(k,j)],[seat+' 原解',gap(k,'66','RAI','F')]
        ]),
        insight:'兩盲各自都有機會拿到比 66 大的對子。試算只看開池方，沒還原各家棄牌帶來的組合變化，攤牌勝率也有模擬誤差。差額不能全算成盲位跟注全下的成本，但已足以提醒你，別只算眼前的開池方。'
      }},
      {title:'CO 跟注全下的比例比較低，怎麼連 55 都願意跟注？',paragraphs:[
        '換到開池方，兩次都要再補 27.9bb。面對 BTN 的全下，UTG 的 55 全部棄牌。CO 拿 55 願意跟注約八成，KJs 甚至每次都跟注全下。因為 CO 原本開得更寬，即使跟注全下的牌種變多，也只占自己開池範圍的一小部分。',
        '這三手都沒被 66 或 TT 擋住。55 加進來，兩邊都高興。77 加進來，TT 能壓制它，66 卻幾乎只能追三條。若對手比原解更少拿小對子跟注全下，別急著說推一定變好。先看消失的跟注是原本最怕碰到的 77，還是最想碰到的 55。'
      ],chart:{
        label:'兩盲棄牌，面對 BTN 推 30bb，開池方各有幾組跟注全下？',unit:' 組',colors:'call',
        rows:['55','77','KJs'].flatMap(h=>[earlyJam,lateJam].map(id=>[
          nodes[id].actor+' '+h,handCombos(id,h,'C')
        ])),
        insight:'光看跟注全下率會把 CO 想得太緊。先把頻率還原成組數，才知道哪些落後自己的牌會跟注，哪些比自己大一對的牌也會跟注。'
      }},
      {title:'對手很少拿小對子跟注全下，我們就該多推嗎？',paragraphs:[
        '回到前面的簡化桌，只留 CO 能跟。假設他原本會跟注的 55 現在改棄牌，其他牌一律照舊。BTN 拿 66 推，遇到 55 本來平均能贏約 62.5 × 81.27% − 30 = 20.79bb，現在只賺桌上的 4.6bb。每遇到一次，少拿約 16.19bb。',
        '不過，CO 也沒那麼常拿到 55。扣掉 BTN 的兩張 6，CO 約有 464 組開池，裡面只有約 4.83 組 55 會跟。乘回 4.83 ÷ 464，平均每次對 CO 推的收益就少了約 0.17bb。',
        '如果他捨不得跟注全下的是 77 呢？66 被這六組跟到的時候只分到約 18%，讓它們棄牌，平均每次推反而多約 0.30bb。換成 BTN 的 TT，對這兩種牌都領先，哪一手改棄牌都會少賺。',
        '所以看到一個人棄牌比較多，先想他是怕拿小對子去賭，還是連中間那幾個對子都放掉。即使只差兩個點數，替 66 和 TT 做的調整也可能剛好相反。'
      ],chart:figure('只把指定的牌改成全部棄牌，BTN 每次對 CO 推的收益改變多少？',()=>
        ['55','77','KJs'].flatMap(co=>['66','TT'].map(h=>{
          const group=response(lateJam,h);
          const {eq,w}=group.kept.find(x=>x.name===co);
          const delta=nodes[late].pot-(62.5*eq-30);
          return [h+' 對 '+co,+(delta*w*group.share/group.weight).toFixed(3)];
        })),
        '每一列都用 CO 開池的整段範圍當分母，正數代表對方少跟注全下有利。假設兩盲都棄牌、其他跟注都不變，不能直接加到原解 EV 上。',null,'bb',2)},
    ],
    rule:'對手開得寬，先看推能打掉多少仍有勝率的牌，再看保留位置優勢跟進去能多賺多少。',transfer:'那 44 對 CO 推已經有正 EV，可以直接推嗎？',
    resolution:'推有 0.076bb，但跟注有 0.168bb。比起棄牌有賺，跟原本能打的選項比還少了 0.092bb。'
  }),
  lesson({
    id:'deny-wheel',title:'BTN 面對 8.2bb，A4s 推 5%，A5s 卻推 96%？',
    tags:['BTN','BB','4bet jam','同花 A'],focus:'A5s',nodeIds:[button,fourth,'c30-BTN','c30-BB-BTN'],
    intro:'30bb BTN 開到 2.1bb，SB 棄牌，BB 加到 8.2bb。這兩手都能擋到 AA、AK，也都能湊成 A2345。',
    question:'換了這一張踢腳，對方跟注全下的比例估計差多少？',
    feedback:'估計 BB 對 A4s 跟注約 58.6%，對 A5s 約 58.4%。兩手都能擋到大 A，跟注全下率也相近。踢腳換成 5，還會改變哪些事？',
    sections:[
      {title:'兩手都拿一張 A，會擋到哪些牌？',paragraphs:[
        '先不扣 BTN 的底牌，大盲這裡約有六成會跟注。有一張 A，兩手都會少碰到三組 AA，也都會少碰到一些 AK。可是大盲原本會棄掉的 A7o 也少了幾組。抵銷完，兩手對棄牌率的幫助差不多。',
        '被跟的時候 A5s 卻多約 0.7% 勝率。為了單看這一項，先把兩手的跟注全下率都設成中間的 58.5%。打光底池 61.5bb，光這一點差距就能讓推的 EV 改變約 0.25bb。這個估算對輸入很敏感，不能拿來分辨百分之一個 bb 的最佳打法。'
      ],chart:showdown('BB 跟 4bet jam 後 BTN 的攤牌勝率',[['A4s',fourth,'A4s'],['A5s',fourth,'A5s']])},
      {title:'多一點勝率，跟注也能受惠',paragraphs:[
        '這裡解庫列出的棄牌 EV 是 0.015bb，先把每個選項都扣掉這個基準。A4s 推多賺 1.026bb，A5s 推多賺 1.188bb。可是跟注也從 1.047bb 升到 1.181bb。換成 A5s，推的 EV 多了 0.162bb，原本跟注也多了 0.134bb。最後讓優先順序翻過去的，只有兩者相減的 0.028bb。',
        '實戰如果 BB 很少拿弱牌 3bet，先找出他少加了哪些牌，尤其是原本會加到 8.2bb、遇到再推就棄牌的組合。少了這些牌，BTN 直接推和跟注的 EV 都得重算。'
      ],chart:margin('BTN 4bet jam 比跟注 3bet 多賺多少？',[['A4s',button,'A4s'],['A5s',button,'A5s']])},
      {title:'如果這一推只靠讓大盲棄牌獲利，算得過嗎？',paragraphs:[
        '輪到 BTN 時底池有 11.8bb。開池已經投入的 2.1bb 不必再扣一次，推到 30bb 要再放 27.9bb。假設被跟注就一定輸，至少要讓對手棄牌 27.9 ÷（27.9 ＋ 11.8）＝ 70.3% 才划算。這兩手只讓對手棄牌約 41%，光靠那一張 A 還差很遠。',
        '幸好被跟注不等於輸。A5s 可以中 A 贏口袋對，也能靠同花或順子反超更好的 A。問題是平跟只需再補 6.1bb，底池就有 17.9bb，後手還剩 21.8bb。這些可能的好牌面，平跟一樣看得到，而且翻後有位置。',
        '再拿 A2s、A9s、AJs 試一次。三手都有相同的 A 阻擋，踢腳越高，被跟注時越有機會壓住較弱的 A。可是平跟時也更希望把這些牌留下來。所以要看踢腳變好後，直接推和平跟哪個增加的收益更多。'
      ],chart:{
        label:'BTN 同花 A 遇到 8.2bb，推比跟多賺多少？',unit:'bb',colors:null,
        rows:['A2s','A4s','A5s','A9s','AJs'].map(h=>[h,gap(button,h,'RAI','C')]),
        insight:'A2s 推約 31%，A9s 推約 54%，但兩手推都比跟少 0.007bb。AJs 推卻比跟多約 0.15bb。若只能先記一個差異，可以先把 AJs 和前面四手分開。'
      }},
      {title:'把共同的 A 遮住，只比較 4 和 5',paragraphs:[
        '大盲的 44 有一部分先加到 8.2bb，走到這裡每次都跟注全下。BTN 拿 A4s 擋掉一半，碰到剩下的 44，靠一對反超主要得中 A。換成 A5s 沒擋到 44，中 5 也有機會贏。單看這個對手，估計勝率就從約 37% 增加到 48%。',
        '再找一手會棄牌的。大盲用 K5o 加到 8.2bb，遇到反推每次都棄牌。BTN 拿 A5s 反而擋掉約四分之一，少了一些可以直接收池的機會。同一張 5，改善被跟注時的勝率，也可能減少對手的棄牌。這兩個例子只解釋各自的方向，整段仍要加權。'
      ],chart:{
        label:'BTN 拿不同同花 A，大盲各剩幾組 44 或 K5o？',unit:' 組',colors:['call','call','fold','fold'],
        rows:[['44','C'],['K5o','F']].flatMap(([target,code])=>['A4s','A5s'].map(h=>[
          h+' 對 '+target,+response(fourth,h,code).kept.find(r=>r.name===target).w.toFixed(2)
        ])),
        insight:'大盲拿 44 會跟注，拿 K5o 會棄牌。A4s 多擋到前者，A5s 多擋到後者，不能把兩張小牌的影響合成一句「都有 A」。'
      }},
      {title:'少了那幾組 44，兩手被跟注的勝率還差多少？',paragraphs:[
        '對上 44，A5s 的權益比 A4s 高約 11%，但 44 只有約 1.6 組。拿 A5s 被跟注時，還有約 45.6 組其他對手。這個例子究竟能解釋多少？把 44 暫時從大盲的跟注全下的範圍拿掉，再把剩下的牌重新加權。',
        'A4s 幾乎沒變。它對 44 約有 36.91%，對全部跟注約 36.88%。抽走一手跟平均值這麼接近的牌，剩下來的平均勝率當然差不多。換成 A5s，原本它對 44 卻有約 48%，遠高於平均值。少了這一手，平均勝率從 37.63% 降到 37.27%。',
        '兩手的權益原本差約 0.75%，現在只差 0.39%。光是這一組配對，就能看出接近一半的落差。實戰把大盲的 44 改成只跟開池時，大盲加到 8.2bb 的牌也少了，所以不能把這個落差直接換成加注 EV。'
      ],chart:figure('假設大盲跟注全下的牌裡沒有 44，BTN 被跟注的勝率怎麼變？',()=>
        [[],['44']].flatMap(omitted=>['A4s','A5s'].map(h=>[
          h+(omitted.length?' 去掉 44':' 原本'),equityWithout(response(fourth,h),omitted)
        ])),
        '這裡只改被跟注後遇到的牌。對方如果少拿 44 加注，BTN 平跟會遇到的對手也跟著變化。')},
    ],
    rule:'比較兩手 bluff 時，把共同的阻擋效應先扣掉，再檢查踢腳對兩條路各有多少幫助。',transfer:'這兩手如果都照 A5s 的方式直接推呢？',
    resolution:'固定原解對手，A4s 推比跟少 0.021bb。這和 91% 的推牌頻率差距，是兩件很不一樣的事。'
  }),
  lesson({
    id:'deny-limp',title:'SB limp，為什麼 A5s 想跟，66 卻很少只跟？',
    tags:['SB','BB','limp jam','limp raise'],focus:'A5s',nodeIds:[limp,limpJam,limpSmall,'c30-SB','c30-BB-limp'],
    intro:'30bb，SB 先 limp，BB 加到 3.5bb。SB 可以補 2.5bb 跟注、加到 10bb，或直接推。A5s 擋到一些會跟注全下的強牌，這個好處值得放棄便宜看翻牌的機會嗎？',
    question:'假設 SB 拿這兩手都推回去，哪一手估計比較常被跟注？',
    feedback:'A5s 約 29% 被跟注，66 約 32%。可是 A5s 純跟，66 幾乎都推。',
    sections:[
      {title:'兩張 6 把哪些牌擋掉了？',paragraphs:[
        'BB 願意拿 66 跟注全下。SB 拿走兩張 6，BB 的 66 從六組剩一組。但 BB 會加到 3.5bb、遇到推會棄牌的 96o、T6o、63o，也各少了約三到四組。當棄牌組合減少得更多，跟注全下的比例反而上升。',
        'A5s 的 A 可以擋到 AA、AKo 和 AQo，這一點比 66 有利。不過被跟之後，A5s 對這段只有約 37%，66 約 43%。有一張 A 對上更好的 Ax，掉 A 的時候很可能是兩家一起中。'
      ],chart:showdown('BB 加到 3.5bb 再跟注全下，SB 的攤牌勝率',[['A5s',limpJam,'A5s'],['66',limpJam,'66']])},
      {title:'哪一手最值得便宜看翻牌？',paragraphs:[
        '補完 2.5bb，底池 8bb，兩邊都還有 26.5bb。A5s 有機會聽最大的同花，翻出 432 也能成順。66 多數時候翻牌沒中暗三條，還要在沒位置時面對好幾張高牌。比較平跟價值時，可以從這些牌面開始查，看看兩手各能繼續到哪一街。',
        '66 只跟有 1.665bb，改成加到 10bb 已經有 1.906bb，推到 30bb 則是 1.937bb。把「不要只跟」和「一定要推」拆開來看，前一個判斷對 EV 影響比較大。'
      ],chart:margin('小盲 limp 之後，反推比跟注多賺多少？',[['A5s',limp,'A5s'],['66',limp,'66']])},
      {title:'看到 SB limp-jam，會有幾組 66？',paragraphs:[
        '從第一個動作算起。六組 66 只有約 53% 先 limp，其餘直接開到 3.5bb。走到大盲加注這一步，66 剩下 6 × 53% = 3.18 組。再乘上此時推回去的頻率，就能估計全下範圍裡有多少組 66。'
      ],chart:{
        label:'SB limp 後面對 3.5bb，推回去的組合數，尚未扣除 BB 的底牌',unit:' 組',colors:'jam',
        rows:['22','66','TT'].map(h=>[h,handCombos(limp,h,'RAI')]),
        insight:'22 和 66 走到這一步都幾乎全部直接推，全下範圍裡的 22 卻接近 66 的兩倍。TT 更少，先回去找它第一個動作選了什麼。'
      }},
      {title:'不想全下，能不能都加到 10bb？',paragraphs:[
        'SB 已經補到 1bb。加到 10bb 還得出 9bb，若 BB 再補 6.5bb 跟，兩家各投入 10bb，加上前注，底池有 21bb。翻牌後手各剩 20bb，一次接近滿池的下注就能打光。',
        '拿 TT，這條線有機會留下較弱的對子，低張翻牌還能繼續拿價值。換成 22，打光前多給對方看三張牌，就有很多機會讓兩張高牌反超。兩手加到 10bb 都比跟注好，和直接推比較才看得出差別。',
        'TT 面對 3.5bb 約八成加到 10bb，兩成推。但拿到 TT，最初只有約 2% 會 limp，其餘 98% 早已開到 3.5bb。遇到這種前面幾乎不走的打法，先把組數乘回去再比較整體範圍。'
      ],chart:{
        label:'SB limp 後加到 10bb，比只跟到 3.5bb 多賺多少？',unit:'bb',colors:null,
        rows:['22','66','TT','A5s'].map(h=>[h,gap(limp,h,'R10','C')]),
        insight:'22 和 TT 都多賺約半個盲。22 推還能再多拿 0.086bb，TT 改推卻少 0.011bb。整個 limp 範圍面對 3.5bb 只約 0.1% 加到 10bb，這個尺寸很少出現。'
      }},
      {title:'小盲只加到 10bb，大盲拿 KJo 會再跟 6.5bb 嗎？',paragraphs:[
        '會。大盲原本加到 3.5bb 的 KJo 約 5.04 組，面對小盲推全部棄牌，對 10bb 卻全部跟注。TT 一組都沒擋。假設翻出 9、5、2，TT 可以繼續向兩張高牌施壓。但若翻出 K 或 J，先讓對手留下來看牌的代價也很明顯。',
        '再把 KJo 降到 K5o，連 10bb 都不願意跟。小盲想讓這一手放棄底池，不必推到 30bb。實戰要特別留意樣本，原解 limp 後面對 3.5bb，整體加到 10bb 只有約 0.1%。這條極少出現的線，適合用來拆解尺寸，不能拿來代表平常的 limp-raise。'
      ],chart:{
        label:'大盲先加到 3.5bb，再跟小盲的加注比棄牌多賺多少',unit:'bb',
        rows:['KJo','K5o'].flatMap(h=>[limpSmall,limpJam].map((id,i)=>[
          h+(i?' 對推':' 對 10'),gap(id,h,'C','F')
        ])),
        insight:'兩手都面對全下棄牌，只有 KJo 會跟到 10bb。比較不同尺寸留下的牌，得先把兩邊都棄牌的組合扣掉。'
      }},
      {title:'跟注全下的 KQo 和 55，哪一手希望他棄牌？',paragraphs:[
        '固定小盲已經補到 1bb，大盲加到 3.5bb。小盲往前推，對方如果棄牌，跟現在放棄相比就能多拿 5.5bb。對方如果跟注，要從 61bb 的底池裡拿回多少，才會比讓他棄牌更高興？',
        '小盲還要推 29bb，所以得分回 29 加 5.5，共 34.5bb。換算成勝率約 56.6%。大盲拿 KQo 會跟注，小盲拿 66 對它有 53.51%，打光仍有賺，可是還不到 56.6%。這就是為什麼自己明明領先，仍希望對手棄牌。',
        '換成 A5s，對上 KQo 約有 60.38%，這次反而是大盲跟注比較好。再把大盲的牌換成 55，兩邊的想法就顛倒過來。66 對它遠遠領先，A5s 卻只剩一張高牌。A5s 擋住一半的 55，減少了自己本來就不想碰到的對手。',
        '拿 66 回頭看 AJo。它跟 KQo 都有兩張高牌，遇到小盲反推也都跟注。想用 66 推來保護，真正能打掉的是前面列出的 KJo 那一段。大盲願意把哪些高牌帶到攤牌，會限制你能保護到多少。'
      ],chart:figure('小盲推，大盲跟注比棄牌讓小盲多賺多少？',()=>
        ['AJo','KQo','55'].flatMap(bb=>['A5s','66'].map(h=>{
          const {eq}=response(limpJam,h).kept.find(x=>x.name===bb);
          return [h+' 對 '+bb,+(61*eq-29-nodes[limp].pot).toFixed(3)];
        })),
        '正數代表希望這一手跟注全下，負數代表希望它棄牌。A5s 在這一步原本只跟到 3.5bb，圖裡假設也拿去推。',null,'bb',2)},
    ],
    rule:'有好阻擋牌，只能解釋為什麼對方比較難跟注全下。還要算這手牌便宜進翻牌的價值。',transfer:'如果把 66 換成 TT 呢？',
    resolution:'TT 面對 3.5bb 有八成加到 10bb，推只有兩成。更早一層，TT 本來就只有 2% 會 limp。只看這條線，就會漏掉開到 3.5bb 的其餘 98%。'
  }),
  lesson({
    id:'deny-squeeze',title:'多人池想讓兩家都棄牌，A5s 和 66 哪一手適合推？',
    tags:['CO','BTN','BB','squeeze','阻擋效應'],focus:'A5s',nodeIds:[sq,sqJam,last,squeezeSmall,afterSmall,'c30-BB-BTN'],
    intro:'30bb，CO 開 2.1bb，BTN 跟，小盲棄牌。輪到大盲時底池已經有 6.7bb。若只比全下被跟注時的勝率，會漏掉兩家各自棄牌的機會，以及 BB 補 1.1bb 就能看翻牌的價值。',
    question:'BB 推，CO 棄牌，BTN 跟注全下。哪一手對 BTN 跟注全下的範圍的勝率比較高？',
    feedback:'66 約 41%，A5s 只有約 35%。解裡 A5s 卻推，66 反而跟。',
    sections:[
      {title:'把兩家拆開算',paragraphs:[
        'BB 拿 A5s，CO 面對推約 20.6% 跟。拿 66，他約 23% 跟。換到 CO 已經棄牌的分支，BTN 對 A5s 估計跟 24.3%，對 66 跟 26.1%。兩個地方都能看到拿 A 對跟注組合的影響。',
        '先假設 CO 已經棄牌，這樣 BB 只需要打贏 BTN。把 BTN 願意跟注的牌按組合數加權，看看 BB 拿這兩手牌各有多少勝率。'
      ],chart:showdown('CO 棄牌、BTN 跟注全下，大盲的單挑攤牌勝率',[['A5s',last,'A5s'],['66',last,'66']])},
      {title:'回到還沒推的時候',paragraphs:[
        'BB 再補 1.1bb，底池就有 7.8bb，翻前沒人能再加。66 跟有 1.635bb，改成擠到 8.8bb 還有 1.626bb，直接推卻只剩 1.504bb。想打掉對手的兩張高牌有道理，但這個價格跟進去也很有價值。',
        'A5s 跟有 1.015bb，推有 1.029bb。100% 全下看起來很堅決，差距卻只有 0.014bb。回到只有 BTN 開池的那條線，A5s 跟反而比推多 0.098bb，66 推比跟多 0.822bb。不能只靠「小對子要保護」一個理由決定。'
      ],chart:margin('大盲擠壓全下比平跟多賺多少？',[['A5s',sq,'A5s'],['66',sq,'66']])},
      {title:'同一張 A，分別擋到哪兩家的牌？',paragraphs:[
        'CO 開池以後，AA、AKo、AQo、AJo 都願意跟注全下。BB 拿走一張 A，這四手牌就各少三組。再看原本平跟的 BTN，他的範圍裡也還有 AA 和 AJo。分別扣掉跟 BB 底牌重複的組合，看兩家能跟注全下的牌各少了多少。',
        '這兩組數字不能直接相加，兩家棄牌率相乘也只能粗估同時棄牌的機率。這裡只分別扣掉了 BB 的底牌，沒有重建 CO 和 BTN 同時拿牌的條件分布。CO 如果先跟注全下，BTN 再跟也得另算。'
      ],chart:{
        label:'BB 推 30bb，兩家各被擋掉幾組跟注？BTN 以 CO 已棄牌為前提',unit:' 組',colors:'call',
        rows:[['CO',sqJam],['BTN',last]].flatMap(([seat,k])=>['A5s','66'].map(h=>{
          const g=response(k,h);
          return [seat+' 遇 '+h,+(g.raw-g.weight).toFixed(2)];
        })),
        insight:'A5s 對兩家都擋到十組以上。66 對 CO 卻一組都沒擋到，換成 BTN 才少了約四組。原因就在 BTN 平跟的 66 會跟注全下，CO 開池的 66 會棄牌。'
      }},
      {title:'換個尺寸，看看 BTN 會留下什麼牌',paragraphs:[
        '改成 BB 加到 8.8bb，CO 棄牌，BTN 只需補 6.7bb。跟完底池 21.2bb，後手剛好也是 21.2bb。BTN 有位置，A5s 還有機會靠翻牌決定要不要放進剩下的籌碼。'
      ],chart:{
        label:'CO 棄牌，BTN 面對大盲兩種尺寸，跟注相對於棄牌的 EV',unit:'bb',colors:null,
        rows:['A5s','66'].flatMap(h=>[[h+' 對 8.8',gap(afterSmall,h,'C','F')],[h+' 對推',gap(last,h,'C','F')]]),
        insight:'BTN 的 66 從六組起手，約 82% 跟了 CO 的開池。這 4.92 組兩個尺寸都能跟。A5s 願意跟到 8.8bb，跟注全下卻要少賺近 3bb。大盲改推 30bb，能打掉 A5s，打不掉 66。'
      }},
      {title:'兩家都放了 2.1bb，誰還要顧慮後面那一手？',paragraphs:[
        '大盲推 30bb，CO 和 BTN 輪到自己時都可能面對 35.7bb 的底池。CO 若跟注全下，BTN 還有權跟。換成 CO 已棄牌，BTN 再跟 27.9bb 就保證只打一家。兩家要補的籌碼一樣，跟注卻有不同的風險。',
        '看 66，CO 棄牌，BTN 能跟注全下。ATo 在 CO 距離打平還差了 0.832bb，換到 BTN 就幾乎打平。除了能不能關門，兩家先前開池或平跟的範圍不同，還多了 CO 棄牌這個條件。要估大盲的棄牌率，別把 CO 放棄的 66 又從 BTN 的跟注全下的範圍裡刪掉。'
      ],chart:{
        label:'大盲推 30bb，CO 和 BTN 跟注各比棄牌多賺多少？',unit:'bb',
        rows:['66','KJs','ATo'].flatMap(h=>[sqJam,last].map(id=>[
          nodes[id].actor+' '+h,gap(id,h,'C','F')
        ])),
        insight:'圖中的 BTN 都是等 CO 棄牌後才做決定。這時即使大盲能打掉 CO 的 66，BTN 拿同一手牌還是能跟注全下。'
      }},
      {title:'把兩家的牌真的發出來，能直接收池幾次？',paragraphs:[
        '前面把兩家分開算，最後還缺一步。假設大盲拿 A♠️5♠️，CO 和 BTN 剛好都拿 KTo。CO 願意開，BTN 願意跟，遇到大盲推也都會棄牌。兩家各有十二組 KTo，合起來有十二乘十二種發法嗎？',
        '先發給 CO 一手 K♠️T❤️。剩下三張 K、三張 T，能湊九種 KT。裡面 K🔷T🔷、K☘️T☘️ 是同花，真正的 KTo 只剩七種。換成其他花色也是一樣，所以兩家同時拿不同花 KT，就只剩 12 × 7 = 84 種發法。',
        '對其他手牌也做同樣的事。先扣掉大盲底牌，再把 CO 能開的每一組牌，和 BTN 不會撞到的平跟組合配在一起，按開池和平跟頻率加權。把每一種發法的權重加起來，得到分母。算分子時，每一種發法要先乘上 CO 拿那手會棄牌的比例，以及 CO 棄牌後 BTN 拿另一手也放棄的比例，再加總。',
        '結果大盲拿 A5s 約有 60.71% 直接收池，拿 66 約 57.60%。差了約 3%。只算兩家都棄牌的部分，每次推 A5s 比推 66 多拿約 6.7 × 3.11% = 0.21bb。接著還要扣掉被跟注時的損失，最後再跟補 1.1bb 看翻牌的收益比。'
      ],chart:figure('大盲推 30bb，CO 和 BTN 都棄牌的機會',()=>
        [['A5s',['As','5s']],['66',['6s','6h']]].flatMap(([h,hero])=>[
          [h+' 分開乘',percent(response(sqJam,h,'F').share*response(last,h,'F').share)],
          [h+' 扣撞牌',percent(jointFolds(sqJam,last,hero))]
        ]),
        '兩種算法都先扣掉大盲底牌。第二種再排除 CO 和 BTN 不能同時拿的牌，兩手都多了約 0.6%。沒有倒推其他五家棄掉的牌。',null,'%',2)},
    ],
    rule:'想一次讓兩家都棄牌，先分開看各自少了哪些跟注組合，再算平跟要補多少、後面還有沒有人能加注。',transfer:'換到小盲，假設跟注成本一樣，跟完也能確定看到翻牌嗎？',
    resolution:'不能。BB 還能加注，即使先把價格設成一樣，也不能把 BB 的跟注 EV 當成 SB 的答案。'
  }),
  lesson({
    id:'deny-gap',title:'大盲的 87s 有三成六在 3bet，76s 卻都跟？',
    tags:['BTN','BB','同花連張','3bet'],focus:'87s',nodeIds:[bb,button,direct,fourth],
    intro:'30bb，BTN 開到 2.1bb，小盲棄牌，大盲拿同花連張。87s 加注可以打掉不少比 8 大的牌。照這個理由，76s 需要打掉的高牌更多，為什麼反而全部跟注？',
    question:'同樣加到 8.2bb，拿 87s 會讓 BTN 更常棄牌嗎？',
    feedback:'兩手算到小數點後一位，BTN 都棄牌 48.9%。光靠棄牌率，解釋不了 87s 加注 36%、76s 卻一次都不加注的差別。',
    sections:[
      {title:'BTN 放棄的牌，攤牌還有多少權益？',paragraphs:[
        '假設讓 BTN 把原本會棄掉的牌一路打到攤牌。大盲拿 87s 約有 43% 權益，拿 76s 約有 42%。換句話說，BTN 還能分到將近六成的底池。大盲加注讓他棄牌，就讓他放棄了這些權益，這叫 equity denial。不過大盲如果只跟，對方也未必能把這些權益全部實現。',
        '兩手連張也都會擋到 BTN 的棄牌範圍。87s 擋掉部分 K8o、Q8o、J8o，76s 則擋到 K7o、A6o、K6o。再看 BTN 跟進來的部分，兩手連張的攤牌勝率都只剩三成六上下。',
        '把 76s 換成 87s，BTN 面對 8.2bb 的棄牌範圍縮小了約 5.9 組。光看這裡，好像 87s 更難讓對手棄牌。可是扣掉大盲手牌後，BTN 能開池的牌也少了約 12.3 組。分子和分母差不多按同樣的比例縮小，算出來的棄牌率才會這麼接近。'
      ],chart:showdown('大盲對 BTN 棄牌範圍和跟注範圍的單挑攤牌勝率',[['76s 對棄牌',button,'76s','F'],['87s 對棄牌',button,'87s','F'],['76s 對跟注',button,'76s'],['87s 對跟注',button,'87s']])},
      {title:'這個頻率差，值多少錢？',paragraphs:[
        '76s 只跟有 0.769bb，加到 8.2bb 有 0.746bb。換 87s 跟注增加 0.068bb，非全下 3bet 卻增加 0.089bb。換掉兩張牌，兩條路都變好，加注只比跟注少 0.002bb。這樣的差距也可能包含收斂誤差。',
        '例如翻出 965 彩虹，87s 已經成順，76s 只有一對，轉牌只有 8 能直接補成順子。這張牌面能看出兩手翻後的差別，但要找出哪些牌面貢獻了 0.021bb 的差距，還得一起看整批牌面的出現頻率、後續策略和 EV。'
      ],chart:margin('大盲加到 8.2bb 比平跟多賺多少？',[['76s',bb,'76s','R8.2'],['87s',bb,'87s','R8.2']])},
      {title:'把尺寸放大到 30bb，真的多讓多少牌棄牌？',paragraphs:[
        '先比較 BTN 面對兩種加注的棄牌率。你在大盲拿 87s 加到 8.2bb，BTN 約有一半會棄牌。你直接推，BTN 則有七成多會棄牌。可是一開始要再放的籌碼也從 7.2bb 增到 29bb。多出的兩成多棄牌，能不能補回這段風險？',
        '另一個容易漏掉的選項，是先加到 8.2bb，對手再推才跟。四組 87s 裡，約 36% 先加注，這條線只有約 1.44 組。BTN 推回來時，BB 補 21.8bb 就能爭 61.5bb，打平要約 35.4% 勝率。原解 87s 全部跟注，比棄牌多 1.405bb。',
        '大盲直接推，BTN 可以把一些原本願意反推的牌棄掉。大盲加到 8.2bb，BTN 除了棄牌和反推還可以平跟。比較兩個尺寸，得把三種回應的收益都算進去。'
      ],chart:{
        label:'BB 加到 8.2bb 或直接推，估計 BTN 會棄牌多少？',unit:'%',colors:'fold',
        rows:['76s','87s'].flatMap(h=>[[h+' 加到 8.2',pct(response(button,h,'F').share)],[h+' 推',pct(response(direct,h,'F').share)]]),
        insight:'兩手放大尺寸都能多讓對手棄牌約 23%。但 76s 從第一步就沒加到 8.2bb，這裡只能估它的阻擋效應，不能拿 87s 面對反推時的跟注 EV 套在 76s 上。'
      }},
      {title:'把兩邊都打光的牌，和先推才會打光的牌分開',paragraphs:[
        '先挑 KTs。大盲直接推，BTN 四組都跟注。大盲只加到 8.2bb，KTs 約三分之二反推，其餘平跟。這一手若直接推反而比較常打到 30bb。',
        '換成 A5s 剛好反過來。大盲推，四組都會棄牌。加到 8.2bb，卻會引出約 3.84 組反推。假設這次能看到 BTN 正是 A5s，87s 對它的估計勝率約 44.2%。跟完平均能分到 61.5 × 44.2%，約 27.2bb。只看要不要補最後 21.8bb，跟注全下當然有賺。',
        '把帳算回大盲還沒加注的時候。這次兩邊都打光，大盲前後得再投入 29bb，只拿回約 27.2bb，反而少了約 1.8bb。對上這一手，直接推讓它棄牌、收下 4.6bb 更好。實戰看不到底牌，還是要把 BTN 其他手牌的反應一起算進去。'
      ],chart:{
        label:'大盲拿 87s，BTN 遇全下願跟注全下，或遇 8.2bb 反推的組數',unit:' 組',colors:['call','jam','call','jam','call','jam'],
        rows:['A2s','A5s','KTs'].flatMap(h=>[
          [h+' 跟注全下',handCombos(direct,h,'C')],[h+' 反推',handCombos(button,h,'RAI')]
        ]),
        insight:'87s 沒擋到圖裡任何一手。KTs 願意跟注，兩手小 A 更常自己先推。評估對手打光的範圍，先看是誰把最後一筆錢推了進來。'
      }},
      {title:'把所有反推的牌加回來，為什麼跟注 EV 對不上？',paragraphs:[
        '單看 A5s 的確能跟注全下。把 BTN 願意反推的牌全放回來，按組合數加權模擬，87s 約能拿到 40.30%。補 21.8bb 爭 61.5bb，這樣算跟注全下應該多賺約 2.98bb。可是前面查到的原解只有 1.405bb，差在哪裡？',
        '先檢查是不是把已經放進去的籌碼又扣了一次。大盲從 8.2bb 補到 30bb，確實只差 21.8bb。反過來用原解跟注比棄牌多出的 1.405bb，算出平均分到的比例是（21.8 加 1.405）除以 61.5，約 37.73%。兩邊在勝率這一步就已經有落差。',
        '有一個條件很容易漏掉。假設大盲拿 8♠️7♠️，BTN 拿 A🔷K☘️。兩手以外有四十八張牌，其中六張是 8 或 7。若又知道 UTG 棄牌 8❤️7🔷，剩四十六張裡，只有四張能讓大盲在翻牌第一張就配對。兩手底牌沒動，公共牌的機會已經變了。',
        '模擬沒有還原其餘六家可能棄掉哪些牌，加權組數和模擬本身也有誤差。這份資料拆不出各項影響有多大。換成 JTs，同樣算法只差約 0.3%，不能把 87s 的差距當成所有連張的固定修正值。最後要不要補那筆錢，仍以原解的跟注和棄牌 EV 為準。'
      ],chart:figure('大盲加到 8.2bb，遇到 BTN 反推，跟注能分到多少底池？',()=>
        ['87s','98s','T9s','JTs'].flatMap(h=>[
          [h+' 模擬',percent(response(button,h,'RAI').eq)],
          [h+' EV 換算',percent((21.8+gap(fourth,h,'C','F'))/61.5)]
        ]),
        '每手第一列從對方會推的牌估算，第二列從跟注 EV 倒算。四手在原解都能跟注全下，若要比較跟錯或棄牌錯的代價，兩種數字就不能混用。')},
    ],
    rule:'如果兩手能打掉的牌和被跟勝率都很接近，就先檢查 EV 差，不必從頻率落差推論兩手的打法價值也相差很大。',transfer:'既然想打掉對手的高牌，乾脆拿 87s 直接推呢？',
    resolution:'原解推有 0.768bb，跟注 0.837bb。推確實能多讓一些牌棄牌，被跟注後就沒有翻後再決定的機會。這手推比跟注少了 0.069bb。'
  })
];
