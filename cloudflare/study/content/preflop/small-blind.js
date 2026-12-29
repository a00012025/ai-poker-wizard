import nodes from '../../data.js';
import {opposition} from '../../opposition.js';
import {gap,pct} from '../../frequency.js';
import {chart as figure} from '../../lesson-chart.js';
import {equityWithout,percent as hundredths,versus} from '../core/defence-ranges.js';
import {jointFolds} from './joint-folds.js';

const key=(op,line)=>'d30-'+op+'-SB-'+line;
const coFirst=['CO','UTG'];
const earlyFirst=['UTG','CO'];
const chart=(label,rows,unit='%')=>({label,rows,unit});
const round=x=>+x.toFixed(1);
const percent=x=>round(x*100);
const group=(op,hero,code,line='3jam')=>versus(key(op,line),hero,code);
const bigBlind='br-d30-CO-SB-2-RAI';
const winNow=cards=>hundredths(jointFolds(bigBlind,key('CO','3jam'),cards));
function afterSmall(op,hero,code,hands){
  const kept=group(op,hero,code,'3').kept;
  return +kept.reduce((v,h)=>v+(hands.includes(h.name)?h.w:0),0).toFixed(2);
}
const callGaps=hands=>hands.flatMap(h=>earlyFirst.map(p=>[p+' '+h,gap(key(p,'3jam'),h,'C','F')]));
const vs=(op,hero,code,hand)=>percent(group(op,hero,code).kept.find(h=>h.name===hand).eq);
const eq=(op,hero,code='C',line)=>percent(group(op,hero,code,line).eq);
const response=(op,hero,code,line)=>percent(group(op,hero,code,line).share);
const ev=(op,hand,code,line='2')=>{
  const n=nodes[key(op,line)];
  return n.hands[hand].ev[n.actions.findIndex(a=>a.code===code)];
};
function setup(focus,topic,extra=[]){
  return {focus,tags:['翻前','Chip EV','30bb','SB','CO','UTG',topic],
    nodeIds:[...['2','3','3jam'].flatMap(l=>coFirst.map(op=>key(op,l))),...extra]};
}
function actionEV(hand){
  return chart('SB 拿 '+hand+'，各行動比棄牌多多少',coFirst.flatMap(op=>
    ['C','R7.5','RAI'].map((code,i)=>[op+' · '+['跟','加到 7.5','推'][i],ev(op,hand,code)-ev(op,hand,'F')])
  ),'bb');
}
function blocked(hero,code){
  const g=group('CO',hero,code);
  return round(g.raw-g.weight);
}
// Move the original, blocker-adjusted calling weight. Rounding either
// denominator or either group's equity first can mask the small reversal.
function afterFolds(hero,names,decimals=1){
  const groups=opposition(nodes[key('CO','3jam')],hero);
  const call=groups.find(g=>g.code==='C'),fold=groups.find(g=>g.code==='F');
  let moved=0,won=0;
  for(const r of call.kept){
    if(!names.includes(r.name))continue;
    moved+=r.w;
    won+=r.w*r.eq;
  }
  return {
    call:(100*(call.won-won)/(call.weight-moved)).toFixed(decimals),
    fold:(100*(fold.won+won)/(fold.weight+moved)).toFixed(decimals),
  };
}
const withoutTen=afterFolds('AA',['ATo'],2);
const callEstimate=op=>(62*group(op,'ATo','RAI','3').eq-22.5).toFixed(2);
const squeeze=['sq30-CO-SB-BB','sq30-UTG-SB-BB'];
const method='單挑權益先扣掉自己擋住的牌，再把每種對局模擬 25 萬次的攤牌結果按組合加權，平分算半池。這裡沒計入三家一起攤牌、其他人棄掉的牌或翻後下注。行動 EV 則直接看原解。';

export const smallBlind=[
  {
    ...setup('AA','慢打',[...squeeze,bigBlind]),id:'sb-aces',
    title:'SB 拿 AA 推 30bb，CO 願意跟注全下的牌反而比較好打？',
    intro:'8 人桌對稱碼量 30bb，前注合計 1bb。CO 開到 2.1bb，BTN 棄牌。原解小盲拿 AA 會加到 7.5bb。先假設你改推 30bb，大盲棄牌。把 CO 的開池範圍分成跟注全下和棄牌兩部分，分別算一次 AA 的攤牌勝率。',
    question:'如果棄牌的牌也發完五張公共牌，哪一堆讓 AA 的攤牌勝率比較高？',
    feedback:'AA 對棄牌那段的估計勝率是 84.1%，對跟注全下那段卻有 84.6%。只差 0.5%，順序卻很有意思。CO 願意跟注全下的牌裡，有哪些平常很強，碰到 AA 卻特別難贏？',
    sections:[
      {title:'A 跟 K 一起中，誰比較開心？',paragraphs:[
        'SB 拿走兩張 A，CO 的 AKo 從 12 組變成 6 組。這 6 組都會跟注，AA 對它們有約 93.2% 勝率。AKo 光中一張 K 還是輸，中一張 A 又會讓 AA 變成三條。',
        '換成 76s，CO 開池後遇到推會棄牌。假如留下來攤牌，AA 卻只有約 77.4% 勝率。76s 中兩對、三條、順或花都有機會贏，還不用靠剩下的兩張 A。同樣拿 AA，對不同手牌的勝率能差將近 16%。',
        '把 CO 換成 UTG，順序又翻回來了。這裡比較的是各自的開池範圍在大盲棄牌以後怎麼分，不是拿兩個位置整副牌去跑勝率。',method,
      ],chart:chart('假設都攤牌，AA 對各段範圍的勝率',coFirst.flatMap(op=>['F','C'].map(c=>[op+(c==='F'?' 棄牌':' 跟注全下'),eq(op,'AA',c)])))},
      {title:'同一批牌，改一下對手跟注全下的習慣',paragraphs:[
        'CO 願意跟注全下的約 108.7 組裡面，AKo、AQo、AJo、ATo 各約 6 組，AA 對這四手的勝率都超過九成。換 UTG 面對 SB 推，AJo 跟 ATo 會棄牌，跟注全下的範圍裡大對子的比重就高很多。拿 AA 碰到 KK 只剩約 82%，因為他還能靠一張 K 超車。',
        '現在讓 CO 把 6 組 ATo 全部改棄牌，其他牌照舊。AA 對 ATo 有 91.87% 勝率。把這六組連同它們能分回的底池份額一起移過去，願意跟注全下的剩 102.72 組，棄牌的變成 306.90 組。',
        `用每組牌的權重重算，AA 對跟注全下那段約有 ${withoutTen.call}%，對棄牌那段約有 ${withoutTen.fold}%。這次順序倒過來，差距卻連 0.1% 都不到。模擬也有抽樣誤差。關鍵在於 ATo 這六組就足以改變排序，不能從原本相差的 0.5% 斷定 CO 跟注全下的牌一定比較好打。`,
      ],chart:chart('AA 對 CO 各手牌的攤牌勝率',['AKo','ATo','KK','76s'].map(h=>[h,vs('CO','AA',h==='76s'?'F':'C',h)]))},
      {title:'既然願意跟注全下的人這麼好打，為什麼不推？',paragraphs:[
        '指定 SB 拿 AA 以後，CO 跟注全下的比例從約 29.8% 掉到 26.5%。被跟注時 AA 勝率雖然高，卻有七成多的機會只能收下眼前的底池。改成加到 7.5bb，BB 棄牌，CO 還有約 22.8% 平跟、18.1% 再推。平跟留下來的牌，翻後還可能繼續跟注。',
        '不論誰開池，SB 拿 AA 都會加到 7.5bb。差別在於改成平跟會少賺多少。對 CO，加到 7.5bb 的 EV 是 11.555bb，平跟也有 11.550bb，只差 0.005bb。換 UTG 開池，平跟就少賺了 0.865bb。',
        '為什麼對 CO 平跟和加注這麼接近？先看還沒行動的 BB。假設 SB 拿 AA 只跟，移除底牌後，BB 對 CO 這條線直接推約 12.8%，對 UTG 只有約 4.5%。平跟能讓 BB 主動把底池造大，這是慢打可能獲利的原因之一。兩條線連開池範圍也不同，不能把 EV 差全部歸給 BB。',
      ],chart:actionEV('AA')},
      {title:'加到 7.5bb，哪些原本要棄牌的手牌願意跟注？',paragraphs:[
        '先不指望有人推回來。CO 開到 2.1bb，遇到 SB 加到 7.5bb，大盲棄牌。QJs 和 JTs 原本面對全下都要棄牌，這裡卻各有四組全部平跟。連 44 也有 88% 跟，六組乘上 88% 就是 5.28 組。',
        '這幾手不含 A，SB 拿走兩張 A 也不會減少它們。每次 CO 跟進來，翻牌以前就先多放了 5.4bb。CO 拿 66、77 的十二組還會直接反推。這樣加到 7.5bb 既能讓 QJs、JTs 跟注，也能跟 66、77 打光。',
        '換成 UTG 開池，面對同樣的 7.5bb，JTs 只跟約 14%，KJo 每次都棄牌。能向這幾手牌拿的價值變少了，為什麼平跟反而損失更多？因為平跟能不能誘到 BB 再加注，也得看是誰開池。'
      ],chart:{label:'大盲棄牌，CO 面對 7.5bb 願意平跟的組合',unit:' 組',colors:'call',after:1,
        rows:['44','QJs','JTs','KJo'].map(h=>[h,afterSmall('CO','AA','C',[h])]),
        insight:'CO 拿這四手面對 30bb 都會棄牌，面對 7.5bb 合計還有約十八組願意跟注。拿 AA 能先向它們收費，代價是讓它們有機會在翻後追上。'}},
      {title:'大盲拿哪些牌願意主動推，面對全下卻會棄牌？',paragraphs:[
        'CO 開，SB 拿 AA。先假設你只跟。大盲拿 KQo，十二組全部推。若小盲先推 30bb，他卻十二組全部棄牌。同樣一手 KQo，輪到他自己推，有機會把前面兩家都趕走。輪到他跟，至少要跟你的牌攤牌，CO 還沒行動。',
        '再試 A5o。大盲本來有十二種配法，你拿走兩張 A，剩六種。CO 開池、小盲平跟時，這六組都會 squeeze jam，面對你先推也都棄牌。連 33、44、55 都有同樣的差別。'
      ],chart:figure('SB 拿 AA 平跟時，BB 有幾組會推？SB 直接推時，BB 又有幾組會跟注？',()=>{
        const jams=versus(squeeze[0],'AA','RAI'),calls=versus(bigBlind,'AA','C');
        const amount=(g,names)=>g.kept.filter(r=>names.includes(r.name)).reduce((sum,r)=>sum+r.w,0);
        return [['KQo',['KQo']],['A5o',['A5o']],['33 到 55',['33','44','55']]].flatMap(([k,list])=>
          [[k+' 主動推',amount(jams,list)],[k+' 跟注全下',amount(calls,list)]]);
      },'光這三群就有三十六組。原解的 SB 拿 AA 會加到 7.5bb，這次特別試算改走另外兩條路。若大盲根本不會拿這些牌推，小盲慢打就少了誘發全下的好處。',
        ['jam','call','jam','call','jam','call'],' 組')},
    ],
    rule:'拿強牌比較尺寸，分開看被跟注的機會、被跟注時能贏多少、還有哪些人可以再放錢。只比第二項容易推過頭。',
    transfer:'SB 加到 7.5bb，CO 平跟和再推的兩段範圍，哪一段讓 AA 的攤牌勝率比較低？',
    resolution:'只看攤牌估計，AA 對平跟段約 82.6%，對再推段約 85.7%。平跟段裡還有 AA 跟不少中小對。這不代表被平跟的 EV 較低，後面三條街能收多少錢還沒算進去。',
  },
  {
    ...setup('66','3bet jam',[...squeeze,bigBlind]),id:'sb-six',
    title:'兩家都棄牌快七成，66 怎麼一邊推、一邊跟？',
    intro:'30bb，前面一家開到 2.1bb，一路棄牌到拿 66 的小盲，身後還有大盲。UTG 開池時，66 全部平跟，換成 CO 卻全部推。是因為 CO 開得寬，所以小盲更容易讓對手棄牌嗎？',
    question:'SB 拿 66 推，BB 棄牌。移除兩張 6 以後，UTG 和 CO 面對這一推的棄牌率差多少？',
    feedback:'UTG 約有 69.7% 的牌會棄牌，CO 約有 69.4%。比起多讓幾組牌棄牌，這手更值得看的是剩下那三成到底是誰。',
    sections:[
      {title:'同樣三成，分母差了一倍',paragraphs:[
        'UTG 開池約 19.0%，CO 開約 37.2%。SB 拿 66，推到 30bb，大盲已經棄牌。UTG 願意跟注全下的約 74.2 組，CO 有 141.9 組。換個方式講，CO 確實棄牌了更多組，但開進來的牌也變多了。',
        '這時候 66 對 UTG 跟注範圍只有約 34.4%，換成 CO 有約 43.0%。同樣大概推三次會被跟注一次，每次被跟注都差了快 9%。',method,
      ],chart:chart('66 推，BB 已棄牌。先看棄牌率，再看被跟注的勝率',[
        ...earlyFirst.map(p=>[p+' 棄牌',response(p,'66','F')]),...earlyFirst.map(p=>['對 '+p+' 跟注全下',eq(p,'66')])
      ])},
      {title:'多出來的那六十幾組是什麼？',paragraphs:[
        'UTG 有 AA 到 99 各 6 組，88 約 5.6 組。光這些比 66 大的對子就 41.6 組，佔 74.2 組的 56%。換成 CO，連 77 都跟注全下，大對反而更多，一共 48 組。但除以 141.9 組，只佔約 34%。',
        'CO 這邊 AJo、ATo、KQo 就多了約 36 組。拿 66 對這幾手還有五成多，對 88 卻只剩 18.6%。CO 連 55 都有 6 組會跟注，66 對這 6 組的勝率高達 81.3%。',
        `假設 CO 只把 55 改成棄牌，從原本的 141.86 組跟注全下牌裡扣掉這六組，逐手加權後，66 對剩下跟注範圍的勝率降到約 ${afterFolds('66',['55']).call}%。少撞到 55，雖然更常直接收下底池，卻失去一次大幅領先時打光的機會。`,
      ],chart:chart('66 對 CO 跟注全下的範圍裡的幾手牌',['88','KQo','AJo','55'].map(h=>[h,vs('CO','66','C',h)]))},
      {title:'先假設大盲一定棄牌，推的 EV 會高估多少？',paragraphs:[
        '先做一個故意簡化的版本，讓 BB 一定棄牌。SB 多放 29.5bb，開池的人棄牌就賺 4.6bb，跟注全下的話最後池子 62bb。對 CO 粗算 69.4% × 4.6 + 30.6% × (62 × 43% − 29.5)，約 2.32bb。對 UTG 同樣算只剩約 0.73bb。',
        '原解裡 SB 對 CO 推有 1.007bb，對 UTG 有 0.134bb。前面的簡算假設 BB 一定棄牌，但實際上 BB 可以先挑牌跟注，開池方再決定要不要跟注全下。即使最後只剩單挑，各種手牌走到這裡的權重也未必跟簡算一樣。兩種估算相減，不能直接當成 BB 造成的成本。',
        '最後把平跟的 EV 放回來。對 UTG 跟有 0.517bb，硬推少 0.383bb。對 CO 平跟有 1.005bb，加到 7.5bb 有 1.006bb，推有 1.007bb。原解雖然每次都推，改成平跟只差 0.002bb。',
      ],chart:actionEV('66')},
      {title:'小盲推的是 66，CO 拿 55 怎麼還願意跟注全下？',paragraphs:[
        '坐回 CO。你只看得到 SB 推 30bb 和大盲棄牌，看不到對手正好有 66。面對 CO，SB 的推牌裡還有 44、33、22 的一部分，還有不少要追過 55 的兩張高牌。CO 拿 55 跟注，算完整段剛好多約 0.014bb。',
        '換成 UTG 開，SB 的 22 到 77 全都沒有直接推。UTG 拿 55 已經等不到那些較小的對子來跟注，連 77 跟注也要少賺約 0.24bb。這就是為什麼同一組 66，在兩桌被跟注以後的處境差這麼多。',
        '如果你觀察到 CO 拿 55 常棄、卻用 77 照跟注全下，應該先往下修自己拿 66 推的價值。原本推和平跟只差千分之幾個大盲，這類改變就值得重新評估。'
      ],chart:{label:'換到開池方，面對 SB 推，跟注比棄牌多賺多少？',unit:'bb',after:1,
        rows:callGaps(['55','77']),
        insight:'這次比較的是開池方對小盲整段全下的決定。55 在 CO 幾乎打平，到了 UTG 已經要明確棄牌。'}},
      {title:'還沒輪到 CO 之前，大盲能先跟注全下幾次？',paragraphs:[
        '把剛才暫時棄牌的 BB 放回來。CO 開，SB 拿 6♠️6🔷 推。大盲只知道小盲的整段全下範圍，拿 77 以上都跟注全下，連 66 也有 84% 會跟。你已拿走兩張 6，BB 拿 66 只剩一種配法，但 77 到 AA 四十八組都還在。',
        '先扣掉自己手上的牌，單獨看大盲，他能跟注全下約 105 組，占剩下 1,225 種配法的 8.56%。接著把 CO 開池的牌也放回來。CO 和 BB 每一種合法的配法裡，都要先讓 BB 棄牌，才看 CO 會不會也棄牌。'
      ],chart:figure('小盲推 66，拆開看一家的棄牌和兩家一起棄牌',()=>[
        ['只看 CO',hundredths(group('CO','66','F').share)],
        ['只看 BB',hundredths(versus(bigBlind,'66','F').share)],
        ['兩家都棄牌',winNow(['6s','6d'])],
      ],'直接收池從只看 CO 的約 69% 降到約 64%。現在算到了大盲的第一個決定，還不知道大盲跟注全下了以後 CO 多常再跟。那條路和三家攤牌的結果還不能用這張圖補出來。')},
    ],
    rule:'兩家棄牌率接近時，先比較各自的跟注範圍裡有多少高於 66 的口袋對。再算推比平跟多賺多少，才能判斷選錯的代價。',
    transfer:'如果 CO 只把 55 改成棄牌，這六組每次碰到大約少賺多少？先假設 BB 已經棄牌。',
    resolution:'原本被跟注約賺 62 × 81.3% − 29.5 ≈ 20.9bb，改成棄牌只賺 4.6bb。每次遇到 55 少約 16.3bb。要換成整個開池範圍的影響，還要再乘上碰到這幾組的比例。',
  },
  {
    ...setup('A5s','Blocker',['d30-BTN-SB-2','c30-BB-BTN','sq30-BTN-SB-BB',bigBlind]),id:'sb-ace-five',
    title:'A5s 跟 ATo 都擋一張 A，為什麼擋得比較多反而更常被跟注？',
    intro:'30bb CO 開 2.1bb，BTN 棄牌。SB 準備在 A5s 和 ATo 之間挑一手推。兩手都能擋到大 A，ATo 還能擋到 TT。這樣就能讓 CO 更常棄牌嗎？',
    question:'假設 BB 棄牌，哪手底牌能擋掉更多組 CO 願意跟注全下的牌？',
    feedback:'ATo 擋掉約 25.8 組，A5s 約 22.6 組。可是 SB 拿 ATo 時，CO 跟注全下的比例還稍微高一點。要看懂這個反轉，還得數 CO 有幾組牌能棄牌。',
    sections:[
      {title:'同一張 T 也擋到 CO 準備棄牌的牌',paragraphs:[
        '兩手都把 AA 從 6 組減到 3 組，AKo 從 12 組減到 9 組。拿 ATo 還把 TT 從 6 組減到 3 組，對手自己能拿的 ATo 從 12 組剩 7 組。因為三張 A 乘三張 T 有 9 組，其中兩個花色能配成同花，要另外扣掉。',
        '同一張 T 也拿走一部分 KTo、QTo、JTo。這三手原本面對推會棄牌，SB 拿 ATo 各擋掉約 3 組。全部加起來，ATo 從棄牌段拿走約 40.3 組，A5s 只拿走約 29.6 組。',
        'CO 已經開池，所以分母是移除 SB 底牌後剩下的開池組合。要算跟注全下比例，得把剩下願意跟注全下的組數除以這個分母。',method,
      ],chart:chart('從 CO 原來那段移除幾組',[
        ...['C','F'].flatMap(c=>['A5s','ATo'].map(h=>[h+(c==='C'?' 擋跟注全下':' 擋棄牌'),blocked(h,c)]))
      ],' 組')},
      {title:'把分母放回去，兩手差多少？',paragraphs:[
        '拿 A5s，CO 剩下 124.3 組跟注全下、316.2 組棄牌。124.3 ÷ (124.3 + 316.2) ≈ 28.2%。換 ATo，121.1 ÷ (121.1 + 305.4) ≈ 28.4%。順序反過來，但只差 0.2%。實戰上不需要靠這點差距決定哪手推、哪手跟。',
        '再看被跟注。A5s 對 AKo 約 31.8%，ATo 對 AKo 只剩 26.2%。可是遇到 99，ATo 的兩張高張有約 44.4%，A5s 只有 34.1%。把整段算回去，ATo 反而有 38.8%，A5s 約 37.0%。',
      ],chart:chart('移除底牌後，CO 跟注全下比例與 SB 被跟注時的勝率',[
        ...['A5s','ATo'].map(h=>[h+' 被跟注',response('CO',h,'C')]),
        ...['A5s','ATo'].map(h=>[h+' 勝率',eq('CO',h)])
      ])},
      {title:'結果走全下的卻是 A5s',paragraphs:[
        '對 CO，A5s 約 57% 推、43% 平跟，兩個都是 0.475bb。ATo 推有 0.924bb，幾乎是它的兩倍，卻完全不推。原因可以先從另外兩個選擇找。ATo 平跟和加到 7.5bb 都有 0.926bb，A5s 如果加到 7.5bb 只剩 0.364bb。',
        'ATo 對 CO 面對全下會棄牌的牌，攤牌勝率約 64.2%，A5s 只有 55.8%。再挑一手 JTs 檢查。CO 面對直接推會棄牌，面對 7.5bb 卻每次都跟注。ATo 留住它，兩邊中 T 還能贏踢腳，攤牌約有 67%。A5s 也領先，但只剩約 55%。這是放棄全下、改用小尺寸時能保留的好處之一。',
        '把位置換到 UTG，A5s 平跟 0.268bb，推 0.244bb。ATo 推甚至變成負 0.102bb。都擋一張 A，真正要去數的還是對方有哪些牌開得進來。',
      ],chart:actionEV('A5s')},
      {title:'換成 BTN 開池，為什麼 A5s 在小盲推，到了大盲卻跟？',paragraphs:[
        '30bb，棄牌到 BTN 開 2.1bb。兩個盲位拿 A5s 都能擋到 AA、AK，翻後也都沒位置。差別在於，花多少錢跟注，跟完能不能確定單挑看翻牌？',
        '底池有 4.6bb。SB 補 1.6bb，後面還有 BB。看 SB 平跟後 BB 的整體策略，約 60% 也跟進來，約 22% 再加注，只有 18% 棄牌。這是對整段平跟範圍的反應。換你坐 BB，前面 SB 已經棄牌了，只要補 1.1bb 就能單挑看翻牌。分別比較兩個位置的 EV，SB 推比跟多賺 0.096bb，BB 推卻比跟少賺 0.098bb。',
        '8 人桌對稱碼量 Chip EV，對 BTN 非全下開池，圖裡七個深度的 A5s 在 SB 都100% 全下，BB 至少 98% 平跟。實戰碰到類似的牌，先看跟注能不能結束翻前行動。尤其坐 BB，跟注既便宜又能保證看翻牌，光憑一張 A 能擋到強牌，還不足以決定要推。',
        '總共比了 17 個深度，只有圖裡這 7 個同時符合上述頻率。10bb 對 BTN 開 2bb，兩邊都推。40bb 對 BTN 開 2.3bb，SB 只推 23.5%，全下和平跟的 EV 只差 0.001bb。50bb 兩邊都跟。不同深度的開池尺寸和可選行動也會變，不能把抽樣的 12bb 和 35bb 當成切換策略的精確分界。',
      ],chart:chart('BTN 開池，小盲和大盲拿 A5s 直接推各比平跟多賺多少？',
        [12,14,17,20,25,30,35].flatMap(d=>[nodes['d'+d+'-BTN-SB-2'],nodes['c'+d+'-BB-BTN']].map(n=>{
          const value=code=>n.hands.A5s.ev[n.actions.findIndex(a=>a.code===code)];
          return [d+'bb · '+n.actor,+(value('RAI')-value('C')).toFixed(3)];
        })),'bb')},
      {title:'只看 CO 是 A5s 略占優勢，把大盲放回來呢？',paragraphs:[
        '回到 CO 開池。假設兩手都推，只看 CO 的回應，A5s 稍微比較容易讓他棄牌。現在換 BB。大盲面對全下，TT 和 ATs 每次都跟注，55 卻全部棄牌。你拿 A♠️5♠️，TT 有六組、ATs 有三組，合計九組會跟注全下。',
        '換 A♠️T🔷。TT 只剩三組，ATs 剩紅心和梅花兩組。大盲原本約 93 組能跟注全下，少掉這四組剩約 89 組。再把 CO 開池的牌和 BB 可能拿到的牌配起來，排除兩家拿到同一張牌的情況。'
      ],chart:figure('假設小盲都推，先看 CO 棄牌，再看 BB 和 CO 都棄牌',()=>
        [['A5s','5s'],['ATo','Td']].flatMap(([hand,card])=>[
          [hand+' · 只看 CO',hundredths(group('CO',hand,'F').share)],
          [hand+' · 兩家棄牌',winNow(['As',card])],
        ]),'把兩家同時棄牌的機率算進來，排序雖然顛倒，差距卻不到 0.1%。一張 T 對兩家的阻擋效果剛好相反。原解裡，ATo 約 47% 平跟、53% 加到 7.5bb，沒有直接推。')},
    ],
    rule:'算阻擋效應時，分開列出對手還有幾組會跟注全下、幾組會棄牌。接著再問，打掉這些牌的同時，自己也錯過了哪些原本有利的對局？',
    transfer:'如果對手本來就不開 KTo、QTo、JTo，剛才說 ATo 會擋掉那九組棄牌，還成立嗎？',
    resolution:'這九組原本就不會走到這裡。要先從他的開池範圍扣除，再分別移除兩手底牌。也要確認他會不會因此改變跟注全下的範圍。',
  },
  {
    ...setup('ATo','3bet call',coFirst.map(p=>key(p,'4jam'))),id:'sb-ten',
    title:'小盲拿 ATo 加到 7.5bb，遇到誰推才跟？',
    replayFrom:key('UTG','2'),
    intro:'30bb，UTG 開 2.1bb，SB 拿 ATo 有 64% 非全下 3bet。換成 CO 開，反而只剩 53%。這兩條線最值得分開學的地方，是對方推回來以後怎麼辦。',
    question:'SB 加到 7.5bb，BB 棄牌，開池方推 30bb。哪一家推回來，SB 拿 ATo 會跟注？',
    feedback:'UTG 推，你棄牌。CO 推，你跟注。兩次都先加到 7.5bb，最後要不要再放 22.5bb，答案剛好相反。',
    sections:[
      {title:'先算現在跟注需要的勝率',paragraphs:[
        '現在池裡 39.5bb，推回來的人已經沒後手。SB 補 22.5bb，最後底池 62bb。平分算半池，只要平均分回 22.5 ÷ 62 ≈ 36.3%，這次跟注就打平。前面放的 7.5bb 已經在底池裡，不能再算一次。',
        '先看對手面對非全下 3bet 會拿哪些牌推。ATo 對 UTG 推回來的範圍只有約 31.6%，對 CO 約 39.6%，剛好跨過這條線。這裡要找的是對手的 4bet jam，不能拿他面對 SB 直接推時的跟注範圍代替。',method,
      ],chart:chart('ATo 對開池方 4bet jam 範圍的勝率',earlyFirst.map(p=>[p,eq(p,'ATo','RAI','3')]))},
      {title:'照算式應該差幾個盲？',paragraphs:[
        `假設用剛才的兩家試算，先把未取整的勝率乘上最後底池 62bb，再扣掉要補的 22.5bb。UTG 反推時，跟注相對於棄牌的 EV 約為 ${callEstimate('UTG')}bb。遇到 CO 推，則是 +${callEstimate('CO')}bb。兩個方向跟原解一致，金額還有一段差距。`,
        '原解裡，兩桌棄牌的 EV 都是 0.048bb。UTG 反推，跟注的 EV 是 −2.645bb，比棄牌少賺 2.693bb。換成 CO 反推，跟注的 EV 是 1.707bb，比棄牌多賺 1.659bb。比較時要用同一個決策點的棄牌 EV 當基準。',
        '反推原解行動差距隱含的勝率，分別約 (22.5 − 2.693) ÷ 62 = 31.9% 跟 (22.5 + 1.659) ÷ 62 = 39.0%。和雙人試算差不到 1%。放到 62bb 的底池，每差 1% 就差了 0.62bb。',
      ],chart:chart('小盲拿 ATo 面對 4bet jam，跟注比棄牌多賺多少？',earlyFirst.map(p=>[p,+(ev(p,'ATo','C','4jam')-ev(p,'ATo','F','4jam')).toFixed(3)]),'bb')},
      {title:'既然被推要棄牌，對 UTG 怎麼還敢加？',paragraphs:[
        '移除 ATo 後，UTG 約 44.4% 棄牌、36.1% 跟、19.5% 推。假如 SB 只想冒 7bb 去拿眼前的 4.6bb，有人繼續就整筆放棄，打平要 7 ÷ 11.6 ≈ 60.3% 全部棄牌。光靠 UTG 這個棄牌率明顯不夠，何況大盲還要先過。',
        '被平跟還有翻後能打。ATo 對 UTG 願意跟 7.5bb 的範圍有約 45% 攤牌勝率，對 CO 平跟那段約 53.3%。能實現多少要看翻後策略，但被跟不代表立刻損失 7bb。',
        '回到 SB 最初的決策，對 UTG 加注跟平跟都是 0.205bb，對 CO 都是 0.926bb。第一步可以有很大的簡化空間，第二步如果把對手位置忘了，代價卻很大。',
      ],chart:actionEV('ATo')},
      {title:'CO 也會推 AJo，ATo 靠誰把勝率拉回來？',paragraphs:[
        '先扣掉手上的 A 和 T。CO 推回來的牌中，還有九組 AJo，ATo 碰到它們只剩約 27%。光看到對手打得寬就跟注全下，會把這一段的成本漏掉。',
        '接著拆 KQ。CO 的不同花 KQ 約 61% 推，十二組留下 7.32 組，同花的四組全部直接推。ATo 碰到這兩類都有五成多。再來是 55 到 77，ATo 雖然落後，卻還有兩張高牌，約 45% 到 47% 的攤牌勝率也高過這次跟注的 36.3% 門檻。',
        'UTG 的這兩段加起來都沒有一組回推。若遇到只願意拿強 A 和大對子再推的 CO，先檢查 KQ 和中小對子還剩多少。對手坐在 CO，回推的牌卻可能更接近前位。'
      ],chart:{label:'SB 拿 ATo，兩家 4bet jam 的加權組數',unit:' 組',colors:'jam',after:1,
        rows:[['KQ',['KQs','KQo']],['55–77',['55','66','77']]].flatMap(([name,hands])=>
          earlyFirst.map(p=>[p+' '+name,afterSmall(p,'ATo','RAI',hands)])),
        insight:'UTG 有在開這些牌，遇到 7.5bb 卻主要跟注或棄牌。從全下範圍消失的正是能幫 ATo 跨過跟注門檻的對手。'}},
      {title:'CO 少推哪些牌，ATo 才該改成棄牌？',paragraphs:[
        '先把小盲手上的 A 和 T 扣掉，CO 推回來的牌約有 87.45 組。假設只少推 KQ，其餘組合維持原本的比例。少掉 11.32 組，ATo 還有約 36.8% 權益，貼近門檻。把 KQ 放回去，只剔除 55 到 77 的 15.33 組，權益從 39.63% 降到 38.33%。這次掉得比較少，仍高於 36.29% 的跟注門檻。',
        '為什麼抽掉更多組，影響卻比較小？遇到 55 到 77，你通常要靠兩張高牌去追，遇到 KQ 你本來就領先。要算移除一手牌的代價，得同時看拿掉多少組，和那幾組有多好打。'
      ],chart:figure('小盲 ATo 面對 CO 反推，依序改變全下範圍，估計跟注全下權益',()=>{
        const g=group('CO','ATo','RAI','3'),kq=['KQs','KQo'],pairs=['55','66','77'];
        return [['跟注門檻',hundredths(22.5/62)],['原本',hundredths(g.eq)],
          ['少 KQ',equityWithout(g,kq)],['少 55 到 77',equityWithout(g,pairs)],
          ['兩群都少',equityWithout(g,[...kq,...pairs])]];
      },'兩群都不推，才明顯落到 36.3% 以下。這是固定其餘組合的單挑試算。實戰看到他只用 KQ 平跟過一次，還不能推論整個範圍都收緊到需要棄牌 ATo。')},
    ],
    rule:'要拿一手牌做非全下 3bet，先替它寫好被推時怎麼辦。把對手回推的範圍、跟注門檻跟同一格的行動 EV 對起來。',
    transfer:'如果 CO 少了幾組會推的牌，讓 ATo 只剩 35% 勝率，SB 已經放了 7.5bb，還跟注全下嗎？',
    resolution:'跟注比棄牌約 62 × 35% − 22.5 = 負 0.8bb。跟完這 22.5bb 就直接攤牌，之前投入的 7.5bb 在棄牌和跟注時都已經放進底池。',
  },
  {
    ...setup('JTs','同花連張',squeeze),id:'sb-jack',
    title:'30bb 小盲 JTs 全部直接推，換成 87s 怎麼差快一個盲？',
    intro:'30bb，CO 開 2.1bb，BTN 棄牌，輪到 SB。JTs 和 87s 都能聽順、聽花，看起來都適合平跟。原解卻是 JTs 全部直接推，87s 全部跟注。把差別拆到對方的口袋對和兩張高牌來看。',
    question:'只看對手願意跟注全下的牌，JTs 和 87s 的攤牌勝率相差多少？',
    feedback:'BB 棄牌以後，估計 JTs 約 37.3%，87s 約 35.4%。可是原解推的 EV 從正 0.602bb 變成負 0.387bb。差在對上哪幾手？',
    sections:[
      {title:'拿 JTs 其實不太想被這幾手跟注全下',paragraphs:[
        '對 CO 的 AJo，JTs 只有約 32.6% 勝率，87s 卻還有 41.0%。JTs 碰到 AJo，光中一張 J 還是輸。對上 ATo，換成中一張 T 也有同樣的問題。',
        '反過來看那些會棄牌的牌。JTs 推能讓剩下各約 9 組的 KJo、KTo、QTo 棄牌，JTs 對這三手的勝率都只有三成出頭。手裡的 J 和 T 雖然擋掉了部分會棄牌的組合，剩下的這幾手仍是很有價值的棄牌對象。',method,
      ],chart:chart('面對 CO 跟注全下後不同的兩高張',['AJo','ATo'].flatMap(h=>['JTs','87s'].map(hero=>[hero+' 對 '+h,vs('CO',hero,'C',h)])))},
      {title:'把他的兩張高牌收起來，換成一對 9',paragraphs:[
        '對 AKo，兩手都還有四成多。對 99 就差很多，JTs 兩張都比 9 大，87s 兩張都比較小。同樣能成花成順，只中一對能不能贏，這時候差了 30%。',
        'CO 有 6 組 99。假設只看這 6 組，每次被跟注打到 62bb，勝率差 30.1% 就是約 18.7bb 的底池份額差距。但要放回整段，99 在一百多組裡只佔一小部分，還要把剛才 AJo 那些反方向的差距算進來。',
        '另外 JTs 擋掉各 3 組 JJ、TT，87s 擋的是 88、77。移除底牌以後，CO 對 JTs 約 29.7% 跟注全下，對 87s 約 30.4% 跟注全下。這些小差距最後才一起回到總 EV。',
      ],chart:chart('同花連張對 AKo 和 99',['AKo','99'].flatMap(h=>['JTs','87s'].map(hero=>[hero+' 對 '+h,vs('CO',hero,'C',h)])))},
      {title:'JTs 不直接推，改成非全下 3bet 會少賺多少？',paragraphs:[
        'CO 開池，小盲拿 JTs 平跟的 EV 是 0.478bb，加到 7.5bb 有 0.577bb，直接推有 0.602bb。加到 7.5bb 只比全下少賺 0.025bb。換成 87s，平跟還有 0.049bb，加到 7.5bb 降到 −0.123bb，直接推只剩 −0.387bb。把兩手同花連張都拿去推，真正的損失在 87s，光這一手就比平跟少賺 0.436bb。',
        '假設 SB 拿 JTs 只跟，BB 對 CO 這條線約 15.5% 直接推，換 UTG 只有約 5.1%。同花連張再好打，碰到 squeeze 也可能連翻牌都看不到。SB 直接推可以避免這個問題，卻仍有可能被 BB 拿強牌跟注全下。',
        '對 UTG 原解 JTs 跟有 0.355bb，推只剩 0.268bb。把位置換回去的時候，別只換開池範圍，連後面那家怎麼回應也一起換掉。',
      ],chart:actionEV('JTs')},
      {title:'J 旁邊換成 K 或 Q，應該更常推嗎？',paragraphs:[
        '對 UTG，小盲拿 KJs、QJs 都推，JTs 卻跟。UTG 拿 AJs 面對 30bb 全下，原解全部棄牌。KJs 和 QJs 都能把一手同樣中 J 卻有更大踢腳的牌趕走，還能擋掉一部分 AK 或 AQ。JTs 沒有這兩個點數。',
        '換成 CO，AJs 會每次都跟注全下，連 AJo 都跟注全下。小盲的 KJs 反而全部平跟，QJs 一半左右推，JTs 才變成全部直接推。KJs 如果只跟，遇到 CO 拿 KTo 或 QJs，兩家一起中 K 或 J 時都還能拿價值。JTs 比較想讓其中一部分現在就走。',
        '即使如此，對 CO 用 KJs 推也只比平跟少約 0.002bb。把這三格攤開，是為了找哪幾手牌改變了去留。頻率上的兩個極端，未必代表同樣極端的損失。'
      ],chart:{label:'30bb，小盲同花帶 J 的三手牌有多常直接推？',unit:'%',colors:'jam',after:1,
        rows:['KJs','QJs','JTs'].flatMap(h=>earlyFirst.map(p=>[p+' '+h,pct(key(p,'2'),a=>a.code==='RAI',h)])),
        insight:'對 UTG，加大踢腳，推的比例上升。對 CO，三手牌的順序反了過來。要連同對手的跟注全下邊界和自己平跟能留下的牌一起讀。'}},
      {title:'只把三種口袋對抽掉，兩手會換邊嗎？',paragraphs:[
        '先讓大盲棄牌，CO 願意跟注全下的牌裡，77、88、99 都是六組。你拿 JTs，十八組全部留下。你拿 87s，手上的 8 和 7 各把同點數的對子減半，這次只會碰到十二組。',
        '遇到 99，一手有兩張高牌，另一手沒有。遇到 77，JTs 仍有兩張高牌，87s 除了一張 8，還有一張跟對手重複的 7。如果不確定這段牌的差別有沒有大到足以影響整體，乾脆先把它抽掉。'
      ],chart:figure('SB 已推，CO 跟注全下的牌若少了 77 到 99，單挑攤牌估計',()=>
        ['JTs','87s'].flatMap(h=>{
          const g=group('CO',h,'C');
          return [[h+' 原本',hundredths(g.eq)],[h+' 少三種對子',equityWithout(g,['77','88','99'])]];
        }),'少了這段口袋對，JTs 的權益下降，87s 反而提升。現在 87s 被跟注時略好打，能不能推還得把 CO 多棄牌的那一段、BB 的行動，以及自己原本平跟能賺多少一起算回來。')},
    ],
    rule:'比較兩手同花連張，先找哪些口袋對比一手的兩張牌都大，卻比另一手的兩張牌都小，再找哪些高牌會反過來壓制它。兩個方向都要按組合數加權。',
    transfer:'如果 CO 拿 AJo 面對全下會棄牌，對 JTs 和 87s 哪一手幫助比較大？先只算真的遇到 AJo 的時候。',
    resolution:'JTs 原本被跟注約 62 × 32.6% − 29.5 = 負 9.3bb，87s 約負 4.1bb。改成棄牌都拿 4.6bb，單次 JTs 改善更多。回到整個範圍還得記得 JTs 會少碰到 3 組 AJo。',
  },
  {
    ...setup('AQo','價值加注',[...earlyFirst.map(p=>key(p,'4jam')),...squeeze,bigBlind]),id:'sb-queen',
    title:'拿 AQo 推 30bb，被 CO 跟注全下還有五成，換 UTG 怎麼只剩三成七？',
    intro:'30bb，小盲拿 AQo，前面有人開 2.1bb。如果推了只有更好的牌願意跟注全下，這一推還能獲利嗎？先把 CO 和 UTG 願意跟注全下的牌攤開，找出被 AQo 壓制的那幾手。最後再換成 AJs，看看對同一位開池方，哪一手更想加到 7.5bb。',
    question:'SB 推、BB 棄牌。移除 AQo 以後，CO 和 UTG 各自會用幾成開池範圍跟注全下？',
    feedback:'估計 UTG 跟注全下 27.1%，CO 跟注全下 27.7%。結果 AQo 攤牌勝率一邊 37.2%，一邊 50.5%。差距在那些原本被 AQo 壓制的牌，會不會把剩下的錢放進來。',
    sections:[
      {title:'先挑三手 AQo 能壓制的牌',paragraphs:[
        'SB 拿 AQo，CO 的 KQo、AJo、ATo 各剩 9 組會跟注。CO 跟注全下的範圍約有 117.3 組，這三手合計 27 組就占了約 23%。AQo 對三手都有七成多勝率。換成 UTG 開池呢？即使他拿這三手開池，遇到全下也都會棄牌。',
        '再看會壓制 AQo 的 AKo。兩家都還有 9 組。可是 UTG 只剩約 57.3 組跟注全下，9 組就佔快 16%，CO 只佔不到 8%。所以就算 SB 擋到 A 跟 Q，這件事在兩條線上的意義還是不同。',method,
      ],chart:chart('SB 拿 AQo，對各家跟注全下的範圍的勝率',earlyFirst.map(p=>[p,eq(p,'AQo')] ))},
      {title:'把這 27 組全部搬到棄牌那邊試試看',paragraphs:[
        `先假設 CO 這 27 組都棄牌，其他牌照舊。原本 117.29 組有跟注全下，扣掉三手牌各 9 組，剩下 90.29 組。按每組牌的比重重算，AQo 被跟注的勝率降到約 ${afterFolds('AQo',['AJo','ATo','KQo']).call}%，從稍微領先變成落後。還沒掉到 UTG 的 37.2%，因為中對跟同花高牌的組成也不同。`,
        '每次對上這三手，BB 已經棄牌了，SB 被跟注大約賺 62 × 74% − 29.5 = 16.4bb。CO 改棄牌，SB 只拿 4.6bb。用 CO 移除 AQo 後約 423.6 組開池去估，整體少了 (16.4 − 4.6) × 27 ÷ 423.6 ≈ 0.75bb。',
        '這個估計固定了原來的開池跟其他手牌的打法，BB 也先假設會棄牌。實戰如果對手連開都不開這幾手，就要連分母一起改。不能從原解的全下 EV 直接扣掉 0.75bb。',
      ],chart:chart('CO 拿這四手牌跟注全下，小盲的 AQo 各有多少權益？',['KQo','AJo','ATo','AKo'].map(h=>[h,vs('CO','AQo','C',h)]))},
      {title:'那對 UTG，為什麼還有 44% 推？',paragraphs:[
        'AQo 被 UTG 跟注全下時只有約 37.2% 勝率，單看這個結果確實虧損。先假設 BB 必棄牌，UTG 也棄牌就贏 4.6bb，UTG 跟則要從 62bb 裡分回自己再放的 29.5bb。用兩種結果各自的權重去算，這筆推約賺 1.60bb。原解裡 BB 還能行動，推則值 1.303bb。兩者也沒有用到相同的發牌權重，不能把差額全算在 BB 身上。',
        '對 UTG，AQo 平跟、加到 7.5bb、直接推，三個選項的 EV 都是 1.303bb。假設 SB 加到 7.5bb，BB 棄牌，UTG 反推。SB 補 22.5bb 就能爭 62bb，跟注比棄牌多賺 0.994bb。UTG 願意反推的牌和他願意跟注全下的牌不盡相同，兩個範圍得分開看。',
        '換成 CO 開池，AQo 每次都推。直接推的 EV 是 3.541bb，比加到 7.5bb 的 3.449bb 多 0.092bb，平跟則只有 2.697bb。以 AJo 為例，CO 面對 7.5bb 每次都反推，面對 30bb 也每次都跟注。既然兩種打法都能跟 AJo 打光，就不用特地為了留住 AJo 而加到 7.5bb。',
      ],chart:actionEV('AQo')},
      {title:'換到開池方拿 AJ，哪一手最難決定？',paragraphs:[
        'UTG 要補 27.9bb 去分 62bb，打平需要 45%。SB 推的牌裡，AKo 和 AQo 會讓 AJ 在兩邊都中 A 時吃虧，KJs 和 QJs 卻讓 AJ 在一起中 J 時占上風。還有六組 TT，AJ 要靠兩張高牌去追。',
        '把這些牌照頻率放在一起，UTG 的 AJs 跟注只少約 0.025bb，幾乎在門檻上。改成 AJo 就少了約 1.87bb。這時候看得出同花多出的勝率，最有價值的地方是讓一手受壓制的大 A 有機會摸到跟注全下邊界。',
        '換 CO 開池，小盲的全下多了許多中小對和同花高牌，連 AJo 都能舒服地跟注全下。比較跟注全下時，先看哪些牌贏 AJ、哪些牌輸 AJ 很有用。要判斷小盲的加注範圍有多極化，還要看他把中間那一段牌分到了哪裡。'
      ],chart:{label:'大盲已棄牌，開池方拿 AJ 跟注小盲的全下相對棄牌的 EV',unit:'bb',after:1,
        rows:callGaps(['AJs','AJo']),
        insight:'同樣開到 2.1bb，跟注成本也相同。UTG 的 AJs 在邊界上，CO 反倒要往 A9s 找，它跟注和棄牌只差約 0.001bb。'}},
      {title:'CO 開池，為什麼加到 7.5bb 的範圍有 AJs，卻沒有 AQo？',paragraphs:[
        '固定看 SB 加到 7.5bb 這一欄。對 UTG，AA 到 JJ 和 AKs、AQs 都會加，AJs、ATs 卻只跟。再往下看，A9o 又有 22% 拿去加。對手推回來，AQs 願意跟注全下，A9o 就放掉。強牌和能擋到大 A 的弱牌都在，中間一段能平跟的好牌留在外面，這一段就有極化的特徵。',
        '換成 CO 開池，AJs 也全部加到 7.5bb。大盲棄牌，CO 推回來，AJs 跟注比棄牌多賺 5.938bb。原本能這樣拿價值的同花 Ax 到 AQs 為止，現在連 AJs 也能這樣打。強牌和詐唬牌之間的空隙縮小，這是去極化的例子。但 ATs 仍然只平跟，A9o 卻還有 28% 加到 7.5bb，所以這段範圍還沒完全變成線性。',
        '再看剛才的 AQo。對 UTG 有三分之一左右會加到 7.5bb，對 CO 卻一組都沒有。CO 願意拿較弱的 Ax 和 KQo 跟注全下，AQo 就全部改成推。只看 7.5bb 這一欄，很容易誤以為 SB 更想拿 AJs 加注，卻不想拿 AQo 加注。'
      ],chart:{label:'SB 面對 2.1bb 開池，加到 7.5bb 的比例',unit:'%',colors:'raise',after:1,
        rows:['AQo','AJs','A9o'].flatMap(h=>earlyFirst.map(p=>[p+' '+h,pct(key(p,'2'),a=>a.code==='R7.5',h)])),
        insight:'AJs 從平跟改成加到 7.5bb，AQo 則改成直接推。要判斷哪些牌能拿價值，得把兩個加注尺寸一起看。'}},
      {title:'如果先跟注全下的是大盲，AQo 還有五成嗎？',paragraphs:[
        'CO 開，SB 拿 AQo 推，先輪到 BB。前面那 27 組裡，BB 願意跟注全下的是 AJo，ATo 和 KQo 卻都棄牌。你扣掉一張 A 和一張 Q，大盲能跟注全下的牌約 86 組。單獨跟他比，AQo 的權益降到約 45%。',
        '把兩個價格分開算。BB 棄牌、CO 跟注全下，底池是 62bb。假設 BB 跟注全下而 CO 棄牌，CO 開池的 2.1bb 還躺在桌上，底池反而有 63.1bb。小盲兩次都是再出 29.5bb，後一種情形需要的權益還更低一點。'
      ],chart:figure('只剩一家跟注全下時，從 SB 決定推之前算起的打平門檻和估計權益',()=>[
        ['CO 跟注全下 · 門檻',hundredths(29.5/62)],['對 CO',hundredths(group('CO','AQo','C').eq)],
        ['BB 跟注全下 · 門檻',hundredths(29.5/63.1)],['對 BB',hundredths(versus(bigBlind,'AQo','C').eq)],
      ],'只有 CO 跟時，AQo 的權益超過門檻。換成只有 BB 跟就不夠。後者假設 CO 一定棄牌，沒有按他在 BB 跟注後的反應調整組數，也沒算兩家都跟的情況。')},
    ],
    rule:'拿 AQo 想推，先點名三手被 AQo 壓制、而且真的會跟注的牌。找不到的話，再檢查靠棄牌率賺的錢是否足以超過平跟和非全下 3bet。',
    transfer:'CO 如果把 AKo 從跟注全下改成棄牌，對 AQo 有利還是不利？為什麼跟剛才移除 AJo 的方向相反？',
    resolution:'AQo 對 AKo 只有約 25.5%，被跟注一次約虧 13.7bb，對方棄牌卻能讓 SB 拿 4.6bb。判斷方向時，比較 AQo 對這批牌的勝率，以及被跟注和讓對手棄牌各值多少。',
  },
];
