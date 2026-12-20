import nodes from '../../data.js';
import {opposition} from '../../opposition.js';
import {gap,pct} from '../../frequency.js';

const key=(op,line)=>'d30-'+op+'-SB-'+line;
const coFirst=['CO','UTG'];
const earlyFirst=['UTG','CO'];
const chart=(label,rows,unit='%')=>({label,rows,unit});
const round=x=>+x.toFixed(1);
const percent=x=>round(x*100);
const group=(op,hero,code,line='3jam')=>opposition(nodes[key(op,line)],hero).find(g=>g.code===code);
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
  return {focus,tags:['翻前','ChipEV','30bb','SB','CO','UTG',topic],
    nodeIds:[...['2','3','3jam'].flatMap(l=>coFirst.map(op=>key(op,l))),...extra]};
}
function actionEV(hand){
  return chart('SB 拿 '+hand+'，各行動比蓋牌多多少',coFirst.flatMap(op=>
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
const method='組數跟勝率是近似值。先移除與已知底牌衝突的組合，保留對方原來的策略，用 eval7 對每對不同起手牌抽 25 萬次合法花色與公牌，平分算半池。沒重建蓋牌玩家的暗牌分布，也沒算第三家跟翻後下注。行動 EV 則直接看原解。';

export const smallBlind=[
  {
    ...setup('AA','慢打',squeeze),id:'sb-aces',
    title:'SB 拿 AA 推 30bb，CO 願意接的牌反而比較好打？',
    intro:'八人等碼 30bb，ante 合計 1bb。CO 開 2.1bb，BTN 蓋，SB 拿 AA 直接推，BB 蓋。把 CO 的開池範圍分成接推和蓋牌兩部分，分別算一次 AA 的攤牌勝率。',
    question:'如果蓋掉的牌也發完五張公牌，哪一堆讓 AA 的攤牌勝率比較高？',
    feedback:'AA 對蓋牌那段的估計勝率是 84.1%，對接推那段卻有 84.6%。只差半個百分點，順序卻很有意思。CO 願意接的牌裡，有哪些平常很強，碰到 AA 卻特別難贏？',
    sections:[
      {title:'A 跟 K 一起中，誰比較開心？',paragraphs:[
        'SB 拿走兩張 A，CO 的 AKo 從 12 組變成 6 組。這 6 組都會接，AA 對它們有約 93.2% 勝率。AKo 光中一張 K 還是輸，中一張 A 又會讓 AA 變成三條。',
        '換成 76s，CO 開池後遇到推會蓋。假如留下來攤牌，AA 卻只有約 77.4% 勝率。76s 中兩對、三條、順或花都有機會贏，還不用靠剩下的兩張 A。同樣拿 AA，對不同手牌的勝率能差快 16 個百分點。',
        '把 CO 換成 UTG，順序又翻回來了。這裡比較的是各自的開池範圍在大盲蓋掉以後怎麼分，不是拿兩個位置整副牌去跑勝率。',method,
      ],chart:chart('假設都攤牌，AA 對各段範圍的勝率',coFirst.flatMap(op=>['F','C'].map(c=>[op+(c==='F'?' 蓋':' 接'),eq(op,'AA',c)])))},
      {title:'同一批牌，改一下對手接的習慣',paragraphs:[
        'CO 願意接的約 108.7 組裡面，AKo、AQo、AJo、ATo 各約 6 組，AA 對這四手的勝率都超過九成。換 UTG 面對 SB 推，AJo 跟 ATo 會蓋，接的範圍裡大口袋對的比重就高很多。拿 AA 碰到 KK 只剩約 82%，因為他還能靠一張 K 超車。',
        '現在讓 CO 把 6 組 ATo 全部改蓋，其他牌照舊。AA 對 ATo 有 91.87% 勝率。把這六組連同它們能分回的底池份額一起移過去，願意接的剩 102.72 組，蓋掉的變成 306.90 組。',
        `用每組牌的權重重算，AA 對接推那段約有 ${withoutTen.call}%，對蓋牌那段約有 ${withoutTen.fold}%。這次順序倒過來，差距卻連 0.1 個百分點都不到。模擬也有抽樣誤差。關鍵在於 ATo 這六組就足以改變排序，不能從原本的半個百分點斷定 CO 接推的牌一定比較好打。`,
      ],chart:chart('AA 對 CO 各手牌的攤牌勝率',['AKo','ATo','KK','76s'].map(h=>[h,vs('CO','AA',h==='76s'?'F':'C',h)]))},
      {title:'既然願意接的人這麼好打，為什麼不推？',paragraphs:[
        '指定 SB 拿 AA 以後，CO 接推的比例從約 29.8% 掉到 26.5%。被接時 AA 勝率雖然高，卻有七成多的機會只能收下眼前的底池。改成加到 7.5bb，BB 蓋，CO 還有約 22.8% 平跟、18.1% 再推。平跟留下來的牌，翻後還可能再付一次。',
        '對 CO 原解 AA 全部加到 7.5bb。可是平跟有 11.550bb，小加注 11.555bb，差 0.005bb。對 UTG 卻差 0.865bb。這兩手都是純 3bet，慢打一次要付的代價差得很多。',
        '為什麼對 CO 平跟和加注這麼接近？先看還沒行動的 BB。假設 SB 拿 AA 只跟，移除底牌後，BB 對 CO 這條線直接推約 12.8%，對 UTG 只有約 4.5%。平跟能讓 BB 主動把底池打大，這是慢打可能獲利的原因之一。兩條線連開池範圍也不同，不能把 EV 差全部歸給 BB。',
      ],chart:actionEV('AA')},
      {title:'小加注多留下的錢，從哪幾手來？',paragraphs:[
        '先不指望有人推回來。CO 開到 2.1bb，遇到 SB 加到 7.5bb，大盲蓋。QJs 和 JTs 原本面對全下都要棄牌，這裡卻各有四組全部平跟。連 44 也有 88% 跟，六組乘上 88% 就是 5.28 組。',
        '這幾手不含 A，SB 拿走兩張 A 也不會減少它們。每次 CO 跟進來，翻牌以前就先多放了 5.4bb。再把 CO 拿 66、77 會直接推回來的十二組加進考量，小尺寸同時容得下兩種反抗。',
        '換到 UTG，JTs 只跟約 14%，KJo 已經全棄。對手如果連面對小加注也不太肯用這一段跟進，拿 AA 平跟等後面的人出手就更值得比較。還要核對大盲會不會加，不能假定他一定幫忙。'
      ],chart:{label:'大盲蓋，CO 面對 7.5bb 願意平跟的組合',unit:' 組',colors:'call',after:1,
        rows:['44','QJs','JTs','KJo'].map(h=>[h,afterSmall('CO','AA','C',[h])]),
        insight:'這四手面對全下都蓋，面對小加注合計還有約十八組會跟。先把能多收一筆的牌點出來，再評估翻後讓它們追上的成本。'}},
    ],
    rule:'拿強牌比較尺寸，分開看被接的機會、被接時能贏多少、還有哪些人可以再放錢。只比第二項容易推過頭。',
    transfer:'SB 加到 7.5bb，CO 平跟和再推的兩段範圍，哪一段讓 AA 的攤牌勝率比較低？',
    resolution:'只看攤牌估計，AA 對平跟段約 82.6%，對再推段約 85.7%。平跟段裡還有 AA 跟不少中小對。這不代表被平跟的 EV 較低，後面三條街能收多少錢還沒算進去。',
  },
  {
    ...setup('66','3bet jam',squeeze),id:'sb-six',
    title:'兩家都蓋快七成，66 怎麼一邊推、一邊跟？',
    intro:'30bb，前面一家開到 2.1bb，一路蓋到拿 66 的小盲，身後還有大盲。UTG 開池時，66 全部平跟，換成 CO 卻全部推。是因為 CO 開得寬，所以比較容易打蓋他嗎？',
    question:'SB 拿 66 推，BB 蓋。移除兩張 6 以後，UTG 和 CO 面對這一推的蓋牌率差多少？',
    feedback:'UTG 約蓋 69.7%，CO 約 69.4%。比起打蓋多幾組，這手更值得看的是剩下那三成到底是誰。',
    sections:[
      {title:'同樣三成，分母差了一倍',paragraphs:[
        'UTG 開池約 19.0%，CO 開約 37.2%。SB 拿 66，推到 30bb，大盲已經蓋掉。UTG 願意接的約 74.2 組，CO 有 141.9 組。換個方式講，CO 確實蓋了更多組，但開進來的牌也變多了。',
        '這時候 66 對 UTG 跟注範圍只有約 34.4%，換成 CO 有約 43.0%。同樣大概推三次會被接一次，每次被接都差了快九個百分點。',method,
      ],chart:chart('66 推，BB 已蓋。先看蓋牌率，再看被接的勝率',[
        ...earlyFirst.map(p=>[p+' 蓋',response(p,'66','F')]),...earlyFirst.map(p=>['對 '+p+' 接',eq(p,'66')])
      ])},
      {title:'多出來的那六十幾組是什麼？',paragraphs:[
        'UTG 有 AA 到 99 各 6 組，88 約 5.6 組。光這些比 66 大的對子就 41.6 組，佔 74.2 組的 56%。換成 CO，連 77 都接，大對反而更多，一共 48 組。但除以 141.9 組，只佔約 34%。',
        'CO 這邊 AJo、ATo、KQo 就多了約 36 組。拿 66 對這幾手還有五成多，對 88 卻只剩 18.6%。CO 連 55 都有 6 組會接，66 對這 6 組的勝率高達 81.3%。',
        `假設 CO 只把 55 改成蓋，從原本的 141.86 組接推牌裡扣掉這六組，逐手加權後，66 對剩下跟注範圍的勝率降到約 ${afterFolds('66',['55']).call}%。少撞到 55，雖然更常直接收下底池，卻失去一次大幅領先時打光的機會。`,
      ],chart:chart('66 對 CO 接推範圍裡的幾手牌',['88','KQo','AJo','55'].map(h=>[h,vs('CO','66','C',h)]))},
      {title:'先假設大盲一定蓋，推的 EV 會高估多少？',paragraphs:[
        '先做一個故意簡化的版本，讓 BB 一定蓋。SB 多放 29.5bb，開池的人蓋就賺 4.6bb，接的話最後池子 62bb。對 CO 粗算 69.4% × 4.6 + 30.6% × (62 × 43% − 29.5)，約 2.32bb。對 UTG 同樣算只剩約 0.73bb。',
        '原解裡 SB 推對 CO 有 1.007bb，對 UTG 有 0.134bb。前面的簡算假設 BB 一定蓋，但實際上 BB 可以先挑牌跟注，開池者再決定要不要接。即使最後只剩單挑，各種手牌走到這裡的權重也未必跟簡算一樣。兩種估算相減，不能直接當成 BB 造成的成本。',
        '最後把平跟的 EV 放回來。對 UTG 跟有 0.517bb，硬推少 0.383bb。對 CO 跟 1.005、加到 7.5 有 1.006、推 1.007bb。雖然表上看起來純推，改成跟只差 0.002bb。',
      ],chart:actionEV('66')},
      {title:'55 怎麼會願意接一手大它一點的牌？',paragraphs:[
        '坐回 CO。你只看得到 SB 推 30bb 和大盲棄牌，看不到對手正好有 66。面對 CO，SB 的推牌裡還有 44、33、22 的一部分，還有不少要追過 55 的兩張高牌。CO 拿 55 跟注，算完整段剛好多約 0.014bb。',
        '換成 UTG 開，SB 的 22 到 77 全都沒有直接推。UTG 拿 55 已經等不到那些較小的對子來付錢，連 77 跟注也要少賺約 0.24bb。這就是為什麼同一組 66，在兩桌被接以後的處境差這麼多。',
        '如果你觀察到 CO 拿 55 常棄、卻用 77 照接，應該先往下修自己拿 66 推的價值。原本推跟平跟只差千分之幾個大盲，這類改變就值得重新評估。'
      ],chart:{label:'換到開池者，面對 SB 推，跟注比棄牌多賺多少？',unit:'bb',after:1,
        rows:callGaps(['55','77']),
        insight:'這次比較的是開池者對小盲整段全下的決定。55 在 CO 幾乎打平，到了 UTG 已經要明確棄牌。'}},
    ],
    rule:'兩家棄牌率接近時，先比較各自的跟注範圍裡有多少高於 66 的口袋對。再算推比平跟多賺多少，才能判斷選錯的代價。',
    transfer:'如果 CO 只把 55 改成蓋，這六組每次碰到大約少賺多少？先假設 BB 已經蓋。',
    resolution:'原本被接約賺 62 × 81.3% − 29.5 ≈ 20.9bb，改成蓋只賺 4.6bb。每次遇到 55 少約 16.3bb。要換成整個開池範圍的影響，還要再乘上碰到這幾組的比例。',
  },
  {
    ...setup('A5s','Blocker',['d30-BTN-SB-2','c30-BB-BTN','sq30-BTN-SB-BB']),id:'sb-ace-five',
    title:'A5s 跟 ATo 都擋一張 A，為什麼擋得比較多反而更常被接？',
    intro:'30bb CO 開 2.1bb，BTN 蓋。SB 準備在 A5s 和 ATo 之間挑一手推。兩手都能擋到大 A，ATo 還能擋到 TT。這樣就能讓 CO 更常蓋嗎？',
    question:'假設 BB 蓋，哪手底牌能擋掉更多組 CO 願意接推的牌？',
    feedback:'ATo 擋掉約 25.8 組，A5s 約 22.6 組。可是 SB 拿 ATo 時，CO 接的比例還稍微高一點。要看懂這個反轉，還得數 CO 有幾組牌能蓋。',
    sections:[
      {title:'同一張 T 也擋到 CO 準備蓋的牌',paragraphs:[
        '兩手都把 AA 從 6 組減到 3 組，AKo 從 12 組減到 9 組。拿 ATo 還把 TT 從 6 組減到 3 組，對手自己能拿的 ATo 從 12 組剩 7 組。因為三張 A 乘三張 T 有 9 組，其中兩個花色能配成同花，要另外扣掉。',
        '同一張 T 也拿走一部分 KTo、QTo、JTo。這三手原本面對推會蓋，SB 拿 ATo 各擋掉約 3 組。全部加起來，ATo 從蓋牌段拿走約 40.3 組，A5s 只拿走約 29.6 組。',
        'CO 已經開池，所以分母是移除 SB 底牌後剩下的開池組合。要算接推比例，得把剩下願意接的組數除以這個分母。',method,
      ],chart:chart('從 CO 原來那段移除幾組',[
        ...['C','F'].flatMap(c=>['A5s','ATo'].map(h=>[h+(c==='C'?' 擋接':' 擋蓋'),blocked(h,c)]))
      ],' 組')},
      {title:'把分母放回去，兩手差多少？',paragraphs:[
        '拿 A5s，CO 剩下 124.3 組接、316.2 組蓋。124.3 ÷ (124.3 + 316.2) ≈ 28.2%。換 ATo，121.1 ÷ (121.1 + 305.4) ≈ 28.4%。順序反過來，但只差 0.2 個百分點。實戰上不需要靠這點差距決定哪手推、哪手跟。',
        '再看被接。A5s 對 AKo 約 31.8%，ATo 對 AKo 只剩 26.2%。可是遇到 99，ATo 的兩張高張有約 44.4%，A5s 只有 34.1%。把整段算回去，ATo 反而有 38.8%，A5s 約 37.0%。',
      ],chart:chart('移除底牌後，CO 接推比例與 SB 被接時的勝率',[
        ...['A5s','ATo'].map(h=>[h+' 被接',response('CO',h,'C')]),
        ...['A5s','ATo'].map(h=>[h+' 勝率',eq('CO',h)])
      ])},
      {title:'結果走全下的卻是 A5s',paragraphs:[
        '對 CO，A5s 約 57% 推、43% 平跟，兩個都是 0.475bb。ATo 推有 0.924bb，幾乎是它的兩倍，卻完全不推。原因可以先從另外兩個選擇找。ATo 平跟和加到 7.5bb 都有 0.926bb，A5s 如果加到 7.5bb 只剩 0.364bb。',
        'ATo 對 CO 會蓋給全下的牌，攤牌勝率約 64.2%，A5s 只有 55.8%。再挑一手 JTs 檢查。CO 會蓋給推，面對 7.5bb 卻全跟。ATo 留住它，兩邊中 T 還能贏踢腳，攤牌約有 67%。A5s 也領先，但只剩約 55%。這是兩手放棄全下以後，能得到的好處之一。',
        '把位置換到 UTG，A5s 平跟 0.268bb，推 0.244bb。ATo 推甚至變成負 0.102bb。都擋一張 A，真正要去數的還是對方有哪些牌開得進來。',
      ],chart:actionEV('A5s')},
      {title:'換成 BTN 開池，為什麼 A5s 在小盲推，到了大盲卻跟？',paragraphs:[
        '30bb，前面都蓋到 BTN 開 2.1bb。兩個盲位拿 A5s 都能擋到 AA、AK，翻後也都沒位置。差別在於，花多少錢跟注，跟完能不能確定單挑看翻牌？',
        '底池有 4.6bb。SB 補 1.6bb，後面還有 BB。看 SB 平跟後 BB 的整體策略，約 60% 也跟進來，約 22% 再加注，只有 18% 蓋。這是對整段平跟範圍的反應。換你坐 BB，前面 SB 已經蓋了，只要補 1.1bb 就能單挑看翻牌。分別比較兩個位置的 EV，SB 推比跟多賺 0.096bb，BB 推卻比跟少賺 0.098bb。',
        '八人等碼 ChipEV，對 BTN 非全下開池，圖裡七個深度的 A5s 在 SB 都純推，BB 至少 98% 平跟。實戰碰到類似的牌，先看跟注能不能結束翻前行動。尤其坐 BB，跟注既便宜又能保證看翻牌，光憑一張 A 能擋到強牌，還不足以決定要推。',
        '總共比了 17 個深度，只有圖裡這 7 個同時符合上述頻率。10bb 對 BTN 開 2bb，兩邊都推。40bb 對 BTN 開 2.3bb，SB 只推 23.5%，全下和平跟的 EV 只差 0.001bb。50bb 兩邊都跟。不同深度的開池尺寸和可選行動也會變，不能把抽樣的 12bb 和 35bb 當成切換策略的精確分界。',
      ],chart:chart('A5s 對 BTN 開池 · 全下 EV 減去平跟 EV（負值代表平跟較好）',
        [12,14,17,20,25,30,35].flatMap(d=>[nodes['d'+d+'-BTN-SB-2'],nodes['c'+d+'-BB-BTN']].map(n=>{
          const value=code=>n.hands.A5s.ev[n.actions.findIndex(a=>a.code===code)];
          return [d+'bb · '+n.actor,+(value('RAI')-value('C')).toFixed(3)];
        })),'bb')},
    ],
    rule:'算 blocker 時，把對手還能接幾組、還能蓋幾組分開列。接著再問，打蓋這些牌會放棄哪些有利的對抗？',
    transfer:'如果對手本來就不開 KTo、QTo、JTo，剛才說 ATo 會擋掉那九組蓋牌，還成立嗎？',
    resolution:'這九組原本就不會走到這裡。要先從他的開池範圍扣除，再分別移除兩手底牌。也要確認他會不會因此改變接推範圍。',
  },
  {
    ...setup('ATo','3bet call',coFirst.map(p=>key(p,'4jam'))),id:'sb-ten',
    title:'SB 拿 ATo 加到 7.5bb，遇到推到底要不要接？',
    intro:'30bb，UTG 開 2.1bb，SB 拿 ATo 有 64% 小 3bet。換成 CO 開，反而只剩 53%。這兩條線最值得分開學的地方，是對方推回來以後怎麼辦。',
    question:'SB 加到 7.5bb，BB 蓋，開池者推 30bb。哪一家推回來，SB 拿 ATo 會接？',
    feedback:'對 UTG 是 3bet fold，對 CO 卻是 3bet call。第一個動作幾乎一樣，後面要不要再放 22.5bb 剛好相反。',
    sections:[
      {title:'先算現在跟注需要的勝率',paragraphs:[
        '現在池裡 39.5bb，推回來的人已經沒後手。SB 補 22.5bb，最後底池 62bb。只要贏到含分池的 22.5 ÷ 62 ≈ 36.3%，這次跟注就打平。前面放的 7.5bb 已經在底池裡，不能再算一次。',
        '先看對手面對小 3bet 會拿哪些牌推。ATo 對 UTG 推回來的範圍只有約 31.6%，對 CO 約 39.6%，剛好跨過這條線。這裡要找的是對手的 4bet jam，不能拿他面對 SB 直接推時的跟注範圍代替。',method,
      ],chart:chart('ATo 對開池者 4bet jam 範圍的勝率',earlyFirst.map(p=>[p,eq(p,'ATo','RAI','3')]))},
      {title:'照算式應該差幾個盲？',paragraphs:[
        `假設用剛才的兩家試算，先把未取整的勝率乘上最後底池 62bb，再扣掉要補的 22.5bb。遇到 UTG 推，跟注減棄牌約 ${callEstimate('UTG')}bb。遇到 CO 推，則是 +${callEstimate('CO')}bb。兩個方向跟原解一致，金額還有一段差距。`,
        '直接往下一個決策看，原解在這兩格的 fold 都顯示 0.048，call 分別是負 2.645 跟正 1.707。要算跟注比蓋牌多賺多少，就用 call 減同一格的 fold，得到負 2.693bb 跟正 1.659bb。不能先把其中一欄自行清成零。',
        '反推原解行動差距隱含的勝率，分別約 (22.5 − 2.693) ÷ 62 = 31.9% 跟 (22.5 + 1.659) ÷ 62 = 39.0%。跟估算差不到一個百分點，但放到 62bb 的底池，每一個百分點就是 0.62bb。',
      ],chart:chart('面對 4bet jam，原解 call 減 fold',earlyFirst.map(p=>[p,+(ev(p,'ATo','C','4jam')-ev(p,'ATo','F','4jam')).toFixed(3)]),'bb')},
      {title:'既然被推要蓋，對 UTG 怎麼還敢加？',paragraphs:[
        '移除 ATo 後，UTG 約 44.4% 蓋、36.1% 跟、19.5% 推。假如 SB 只想冒 7bb 去拿眼前的 4.6bb，有人繼續就整筆放棄，打平要 7 ÷ 11.6 ≈ 60.3% 全部蓋。光靠 UTG 這個蓋牌率明顯不夠，何況大盲還要先過。',
        '被平跟還有翻後能打。ATo 對 UTG 願意跟 7.5bb 的範圍有約 45% 攤牌勝率，對 CO 平跟那段約 53.3%。能實現多少要看翻後策略，但被跟不代表立刻損失 7bb。',
        '回到 SB 最初的決策，對 UTG 加注跟平跟都是 0.205bb，對 CO 都是 0.926bb。第一步可以有很大的簡化空間，第二步如果把對手位置忘了，代價卻很大。',
      ],chart:actionEV('ATo')},
      {title:'CO 也會推 AJo，ATo 靠誰把勝率拉回來？',paragraphs:[
        '先扣掉手上的 A 和 T。CO 推回來的牌中，還有九組 AJo，ATo 碰到它們只剩約 27%。光看到對手打得寬就接，會把這一段的成本漏掉。',
        '接著拆 KQ。CO 的不同花 KQ 約 61% 推，十二組留下 7.32 組，同花的四組全推。ATo 碰到這兩類都有五成多。再來是 55 到 77，ATo 雖然落後，卻還有兩張高牌，約 45% 到 47% 的攤牌勝率也高過這次跟注的 36.3% 門檻。',
        'UTG 的這兩段加起來都沒有一組回推。若遇到只肯拿大 A 和高口袋對打回來的 CO，先檢查 KQ 和中小對還剩多少。對手坐在 CO，回推的牌卻可能更接近前位。'
      ],chart:{label:'SB 拿 ATo，兩家 4bet 全下的加權組合數',unit:' 組',colors:'jam',after:1,
        rows:[['KQ',['KQs','KQo']],['55–77',['55','66','77']]].flatMap(([name,hands])=>
          earlyFirst.map(p=>[p+' '+name,afterSmall(p,'ATo','RAI',hands)])),
        insight:'UTG 有在開這些牌，遇到 7.5bb 卻主要跟注或棄牌。從全下範圍消失的正是能幫 ATo 跨過跟注門檻的對手。'}},
    ],
    rule:'要拿一手牌做非全下 3bet，先替它寫好被推時怎麼辦。把對手回推的範圍、跟注門檻跟同一格的行動 EV 對起來。',
    transfer:'如果 CO 少了幾組會推的牌，讓 ATo 只剩 35% 勝率，SB 已經放了 7.5bb，還接嗎？',
    resolution:'跟比蓋約 62 × 35% − 22.5 = 負 0.8bb。已經投入的部分不會因為再付一次錢就拿得回來。',
  },
  {
    ...setup('JTs','同花連張',squeeze),id:'sb-jack',
    title:'30bb 小盲 JTs 全推，換成 87s 怎麼差快一個盲？',
    intro:'30bb，CO 開 2.1bb，BTN 蓋，輪到 SB。JTs 和 87s 都能聽順、聽花，看起來都適合平跟。原解卻是 JTs 全推，87s 全跟。把差別拆到對方的口袋對和兩張高牌來看。',
    question:'如果只比對方願意接推的那一段，JTs 比 87s 多幾個百分點的攤牌勝率？',
    feedback:'BB 蓋掉以後，估計 JTs 約 37.3%，87s 約 35.4%。可是原解推的 EV 從正 0.602bb 變成負 0.387bb。差在對上哪幾手？',
    sections:[
      {title:'拿 JTs 其實不太想被這幾手接',paragraphs:[
        '對 CO 的 AJo，JTs 只有約 32.6% 勝率，87s 卻還有 41.0%。JTs 碰到 AJo，光中一張 J 還是輸。對上 ATo，換成中一張 T 也有同樣的問題。',
        '反過來看那些會蓋掉的牌。JTs 推能打掉剩下各約 9 組的 KJo、KTo、QTo，JTs 對這三手的勝率都只有三成出頭。手裡的 J 跟 T 雖然擋掉了部分蓋牌組合，剩下的這幾手仍是很有價值的打蓋對象。',method,
      ],chart:chart('面對 CO 接推後不同的兩高張',['AJo','ATo'].flatMap(h=>['JTs','87s'].map(hero=>[hero+' 對 '+h,vs('CO',hero,'C',h)])))},
      {title:'把他的兩張高牌收起來，換成一對 9',paragraphs:[
        '對 AKo，兩手都還有四成多。對 99 就差很多，JTs 兩張都比 9 大，87s 兩張都比較小。同樣能成花成順，只中一對能不能贏，這時候差了三十個百分點。',
        'CO 有 6 組 99。假設只看這 6 組，每次被接打到 62bb，勝率差 30.1 個百分點就是約 18.7bb 的底池份額差距。但要放回整段，99 在一百多組裡只佔一小部分，還要把剛才 AJo 那些反方向的差距算進來。',
        '另外 JTs 擋掉各 3 組 JJ、TT，87s 擋的是 88、77。移除底牌以後，CO 對 JTs 約 29.7% 接，對 87s 約 30.4% 接。這些小差距最後才一起回到總 EV。',
      ],chart:chart('同花連張對 AKo 和 99',['AKo','99'].flatMap(h=>['JTs','87s'].map(hero=>[hero+' 對 '+h,vs('CO',hero,'C',h)])))},
      {title:'JTs 不直接推，改成小 3bet 會少賺多少？',paragraphs:[
        '對 CO，JTs 跟有 0.478bb，加到 7.5 有 0.577bb，推有 0.602bb。從推改成平跟少 0.124bb，改成小 3bet 只少 0.025bb。換成 87s，跟 0.049bb，小加注負 0.123bb，推負 0.387bb。兩手都推，代價最高的是把原本可以跟的 87s 也推掉。',
        '假設 SB 拿 JTs 只跟，BB 對 CO 這條線約 15.5% 直接推，換 UTG 只有約 5.1%。同花連張再好打，碰到 squeeze 也可能連翻牌都看不到。SB 直接推可以避免這個問題，卻仍有可能被 BB 拿強牌接。',
        '對 UTG 原解 JTs 跟有 0.355bb，推只剩 0.268bb。把位置換回去的時候，別只換開池範圍，連後面那家怎麼回應也一起換掉。',
      ],chart:actionEV('JTs')},
      {title:'J 旁邊換成 K 或 Q，應該更常推嗎？',paragraphs:[
        '對 UTG，小盲拿 KJs、QJs 都推，JTs 卻跟。UTG 拿 AJs 面對 30bb 全下，原解全部棄牌。KJs 和 QJs 都能把一手同樣中 J 卻有更大踢腳的牌趕走，還能擋掉一部分 AK 或 AQ。JTs 沒有這兩個點數。',
        '換成 CO，AJs 會全接，連 AJo 都接。小盲的 KJs 反而全部平跟，QJs 一半左右推，JTs 才變成全推。KJs 如果只跟，遇到 CO 拿 KTo 或 QJs，兩家一起中 K 或 J 時都還能收錢。JTs 比較想讓其中一部分現在就走。',
        '即使如此，對 CO 用 KJs 推也只比平跟少約 0.002bb。把這三格攤開，是為了找哪幾手牌改變了去留。頻率上的兩個極端，未必代表同樣極端的損失。'
      ],chart:{label:'30bb，小盲同花帶 J 的三手牌有多常直接推？',unit:'%',colors:'jam',after:1,
        rows:['KJs','QJs','JTs'].flatMap(h=>earlyFirst.map(p=>[p+' '+h,pct(key(p,'2'),a=>a.code==='RAI',h)])),
        insight:'對 UTG，加強踢腳，推的比例上升。對 CO，三手牌的順序反了過來。要連同對手的接推邊界和自己平跟能留下的牌一起讀。'}},
    ],
    rule:'比較兩手同花連張，先找哪些口袋對比一手的兩張牌都大，卻比另一手的兩張牌都小，再找哪些高牌會反過來壓制它。兩個方向都要按組合數加權。',
    transfer:'如果 CO 拿 AJo 會蓋給推，對 JTs 和 87s 哪一手幫助比較大？先只算真的遇到 AJo 的時候。',
    resolution:'JTs 原本被接約 62 × 32.6% − 29.5 = 負 9.3bb，87s 約負 4.1bb。改成蓋都拿 4.6bb，單次 JTs 改善更多。回到整個範圍還得記得 JTs 會少碰到 3 組 AJo。',
  },
  {
    ...setup('AQo','價值加注',[...earlyFirst.map(p=>key(p,'4jam')),...squeeze]),id:'sb-queen',
    title:'拿 AQo 推 30bb，被 CO 接還有五成，換 UTG 怎麼只剩三成七？',
    intro:'30bb，小盲拿 AQo，前面有人開 2.1bb。如果推了只有更好的牌願意接，這一推還能賺錢嗎？先把 CO 和 UTG 願意接的牌攤開，找出被 AQo 壓制的那幾手。最後再換成 AJs，看看對同一位開池者，哪一手更想加到 7.5bb。',
    question:'SB 推、BB 蓋。移除 AQo 以後，CO 和 UTG 各自會用幾成開池範圍接？',
    feedback:'估計 UTG 接 27.1%，CO 接 27.7%。結果 AQo 攤牌勝率一邊 37.2%，一邊 50.5%。差距在那些原本被 AQo 壓制的牌，會不會把剩下的錢放進來。',
    sections:[
      {title:'先挑三手 AQo 能壓制的牌',paragraphs:[
        'SB 拿 AQo，CO 的 KQo、AJo、ATo 各剩 9 組會接。這 27 組合計佔約 117.3 組接牌的 23%。AQo 對三手都有七成多勝率。對 UTG 呢？這三手會開進來的部分都進了蓋牌那一堆。',
        '再看會壓制 AQo 的 AKo。兩家都還有 9 組。可是 UTG 只剩約 57.3 組接，9 組就佔快 16%，CO 只佔不到 8%。所以就算 SB 擋到 A 跟 Q，這件事在兩條線上的意義還是不同。',method,
      ],chart:chart('SB 拿 AQo，對各家接全下範圍的勝率',earlyFirst.map(p=>[p,eq(p,'AQo')] ))},
      {title:'把這 27 組全部搬到蓋牌那邊試試看',paragraphs:[
        `先假設 CO 這 27 組都蓋，其他牌照舊。原本 117.29 組有接，扣掉三手牌各 9 組，剩下 90.29 組。按每組牌的比重重算，AQo 被接的勝率降到約 ${afterFolds('AQo',['AJo','ATo','KQo']).call}%，從稍微領先變成落後。還沒掉到 UTG 的 37.2%，因為中對跟同花高牌的組成也不同。`,
        '每次對上這三手，BB 已經蓋了，SB 被接大約賺 62 × 74% − 29.5 = 16.4bb。CO 改蓋，SB 只拿 4.6bb。用 CO 移除 AQo 後約 423.6 組開池去估，整體少了 (16.4 − 4.6) × 27 ÷ 423.6 ≈ 0.75bb。',
        '這個估計固定了原來的開池跟其他手牌的打法，BB 也先假設會蓋。實戰如果對手連開都不開這幾手，就要連分母一起改。不能從原解的全下 EV 直接扣掉 0.75bb。',
      ],chart:chart('AQo 對 CO 接牌裡的四個例子',['KQo','AJo','ATo','AKo'].map(h=>[h,vs('CO','AQo','C',h)]))},
      {title:'那對 UTG，為什麼還有 44% 推？',paragraphs:[
        'AQo 被 UTG 接時只有約 37.2% 勝率，單看這個結果確實虧錢。先假設 BB 必蓋，UTG 也蓋就贏 4.6bb，UTG 跟則要從 62bb 裡分回自己再放的 29.5bb。用兩種結果各自的權重去算，這筆推約賺 1.60bb。原解裡 BB 還能行動，推則值 1.303bb。兩者也沒有用到相同的發牌權重，不能把差額全算在 BB 身上。',
        '有趣的是對 UTG 跟、加到 7.5、推，三個選項顯示出來全部都是 1.303bb。走小加注碰到 UTG 推，SB 還能補 22.5 去分 62bb。原解這一步 call 比 fold 多 1.042 − 0.048 = 0.994bb。這個 UTG 推回來的範圍，跟剛才 UTG 接推的範圍要分開。',
        '換 CO 開池，AQo 全部推。平跟有 2.697bb，推有 3.541bb，加到 7.5 也有 3.449bb。實戰如果對手不肯拿 AJo 接 30bb，卻願意拿它回推小 3bet，就值得重算小加注多留下這幾組牌能增加多少價值。',
      ],chart:actionEV('AQo')},
      {title:'換到開池者拿 AJ，哪一手最難決定？',paragraphs:[
        'UTG 要補 27.9bb 去分 62bb，打平需要 45%。SB 推的牌裡，AKo 和 AQo 會讓 AJ 在兩邊都中 A 時吃虧，KJs 和 QJs 卻讓 AJ 在一起中 J 時占上風。還有一整格 TT，AJ 要靠兩張高牌去追。',
        '把這些牌照頻率放在一起，UTG 的 AJs 跟注只少約 0.025bb，幾乎在門檻上。改成 AJo 就少了約 1.87bb。這時候看得出同花多出的勝率，最有價值的地方是讓一手受壓制的大 A 有機會摸到接推邊界。',
        '換 CO 開池，小盲的全下多了許多中小對和同花高牌，連 AJo 都能舒服地接。比較接推時，先看哪些牌贏 AJ、哪些牌輸 AJ 很有用。要判斷小盲的加注範圍有多極化，還要看他把中間那一段牌分到了哪裡。'
      ],chart:{label:'大盲已蓋，開池者拿 AJ 接小盲全下相對棄牌的期望值',unit:'bb',after:1,
        rows:callGaps(['AJs','AJo']),
        insight:'同樣開到 2.1bb，跟注價格也相同。UTG 的 AJs 在邊界上，CO 反倒要往 A9s 找，它跟注和棄牌只差約 0.001bb。'}},
      {title:'AQo 不再小加，AJs 卻補進來了',paragraphs:[
        '固定看 SB 加到 7.5bb 這一欄。對 UTG，AA 到 JJ 和 AKs、AQs 都會加，AJs、ATs 卻只跟。再往下看，A9o 又有 22% 拿去加。對手推回來，AQs 願意接，A9o 就放掉。強牌和能擋到大 A 的弱牌都在，中間一段能平跟的好牌留在外面，這一段就有極化的特徵。',
        '換成 CO 開池，AJs 也全部加到 7.5bb。大盲蓋，CO 推回來，AJs 跟比蓋多賺 5.938bb。強牌這一端從 AQs 一路往下收到 AJs，原先的缺口縮小，這個變化叫去極化。ATs 仍然只跟，A9o 也還有 28% 小加，整段離照牌力一路往下加的線性範圍還有距離。',
        '再看剛才的 AQo。對 UTG 有三分之一左右會加到 7.5bb，對 CO 卻一組都沒有。把全下那欄打開就懂了，CO 願意拿較差的 A 和 KQ 接，這手牌全部改成推。中間多了一手值得小加的牌，不代表每一手強牌都會跟著多加。'
      ],chart:{label:'SB 面對 2.1bb 開池，加到 7.5bb 的比例',unit:'%',colors:'raise',after:1,
        rows:['AQo','AJs','A9o'].flatMap(h=>earlyFirst.map(p=>[p+' '+h,pct(key(p,'2'),a=>a.code==='R7.5',h)])),
        insight:'看 AJs 怎麼從平跟移進小加，才能辨認這一段的形狀。AQo 剛好往另一邊走，因為全下也有更好的取價值對象。'}},
    ],
    rule:'拿 AQo 想推，先點名三手被 AQo 壓制、而且真的會接的牌。找不到的話，再檢查靠蓋牌率賺的錢是否足以超過平跟和小 3bet。',
    transfer:'CO 如果把 AKo 從接改成蓋，對 AQo 有利還是不利？為什麼跟剛才移除 AJo 的方向相反？',
    resolution:'AQo 對 AKo 只有約 25.5%，被接一次約虧 13.7bb，對方蓋掉卻能讓 SB 拿 4.6bb。判斷方向時，比較 AQo 對這批牌的勝率，以及被接和打蓋各值多少。',
  },
];
