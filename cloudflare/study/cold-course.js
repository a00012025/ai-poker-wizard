import nodes from './data.js';
import {opposition} from './opposition.js';
import {pct} from './frequency.js';

const co='d40-LJ-CO-2', single='c40-BB-LJ', third='x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F';
const positions=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const sizing=['R7.1','R7.1','R7.1','R6.6','R6.6','R6'];
function path(i,size){
  const line=Array(6).fill('F');
  line[i]='R2.1';
  return 'x-MTTMRonlyGeneral-25.0-'+[...line,size].join('-');
}
const small=sizing.map((s,i)=>path(i,s));
const shove=positions.map((_,i)=>path(i,'RAI'));
const sb=positions.map(p=>'d25-'+p+'-SB-2');
const tag40=['翻前','ChipEV','40bb','LJ','CO','BB','Cold 4bet'];
const tag25=['翻前','ChipEV','25bb','SB','BB','Cold 4bet'];
const chart=(label,rows,unit='bb')=>({label,rows,unit});
function ev(k,h,c){
  const n=nodes[k];
  const v=code=>n.hands[h].ev[n.actions.findIndex(a=>a.code===code)];
  return +(v(c)-v('F')).toFixed(3);
}
function actions(k,h){
  return chart(h+' · '+nodes[k].actor+' 各行動比蓋牌多多少',
    nodes[k].actions.filter(a=>a.code!=='F').map(a=>[
      a.code==='C'?'跟注':a.jam?'直接推':'加到 '+a.code.slice(1),ev(k,h,a.code)
    ]));
}
function across(label,ids,h,c){
  return chart(label,ids.map((k,i)=>[positions[i],ev(k,h,c)]));
}
function equity(k,h,c){
  const g=opposition(nodes[k],h).find(g=>g.code===c);
  return +(100*g.eq).toFixed(1);
}
const method='這裡只移除我的底牌，保留對方原來各手牌的行動權重。每對不同起手牌用 eval7 抽 25 萬次合法花色和公牌，平分各算一半。組數跟勝率是近似值，沒有重建其他人蓋掉的牌，也沒模擬第三家或翻後行動。';

export const coldCourse=[
  {
    id:'cold-cutoff',focus:'AQo',tags:tag40,nodeIds:[co,single,third,'c40-LJ'],
    title:'40bb 對 LJ，AQo 在 CO 可以 3bet，怎麼坐到 BB 卻不想玩了？',
    intro:'八人等碼，LJ 開 2.3bb，HJ 蓋。我想把 AQo 放到三個決策裡看一次。自己是 CO，自己是 BB 而且前面都蓋了，最後是 CO 已經加到 6.9bb 才輪到我在 BB 行動',
    question:'假設我在 BB，CO 已經加到 6.9bb，BTN 跟 SB 都蓋。拿 AQo 把剩下 39bb 推進去，跟現在蓋掉比如何？',
    options:['多賺超過 1bb','差不到 0.05bb','少賺超過 0.4bb'],answer:2,
    feedback:'推比蓋少 0.426bb。比較接近打平的是只跟，少 0.027bb。先回到 CO 看看我們剛才讓哪一段牌加到了 6.9bb',
    sections:[
      {title:'第一個位置，CO 要不要先把後面三家趕走？',paragraphs:[
        'CO 有位置對 LJ，可是 BTN、SB、BB 都還沒說話。跟要付 2.3bb，現在加到 6.9bb，除了有機會讓 LJ 蓋，還可以讓 BTN 沒那麼容易跟進來把位置拿走',
        '解裡 CO 拿 AQo 有 75% 平跟、25% 加到 6.9。兩個 EV 差 0.001bb。換成 AKo 也有 41% 平跟，QQ 有約三成平跟。LJ 開了以後看到 CO 跟，不能先把這些牌都扣掉',
        '換個角度，AA 全部加到 6.9，JTs 約三成加、ATo 約四成七加。等一下坐到大盲，我要面對的是這些牌從不同起手牌各切一段出來的結果。CO 整個範圍只有 6.1% 走這個尺寸',
      ],chart:actions(co,'AQo')},
      {title:'第二個位置，前面只剩 LJ，我自己決定要不要 3bet',paragraphs:[
        '這次 CO 也蓋了。大盲補 1.3bb 就關門，底池變 6.1bb。假設可以立刻攤牌，1.3 ÷ 6.1 約 21.3% 就打平。位置沒有 CO 好，價格卻便宜很多，也沒有人能在我跟完以後再擠一次',
        '這裡 AQo 跟、加到 9.2、推 40，顯示出來都是 2.246bb。當下如果只問我會不會 3bet AQo，那我會。但這個 3bet 打的是 LJ 的整段開池，跟另外一家已經加過的情況不同',
      ],chart:actions(single,'AQo')},
      {title:'第三個位置，CO 已經替我加過一次',paragraphs:[
        '現在底池多了 CO 的 6.9bb，來到 11.7bb。第一次自願放錢就跟這個 3bet，叫 cold call。我需要再放 5.9bb，假如 LJ 一定蓋，5.9 ÷ 17.6 就已經要約 33.5%。最麻煩的是 LJ 看過我跟，還可以再加',
        '這棵樹 BB 可以蓋、跟、直接推，沒有非全下 4bet。整段範圍只有約 0.18% 跟，約 5% 推。AQo 落在蓋那邊。不能拿第一個情境 CO 的 25% 加注頻率，當成第三家也該有四分之一的 AQo 再加回去',
        '我如果推，先輪到 LJ，之後還有 CO。這裡有 BB 三個選項的 EV，沒有這條 cold 4bet 後兩人分別接了什麼的完整節點。不能把一般 LJ 單獨遇到 BB 3bet 的跟注範圍接到這裡',
      ],chart:actions(third,'AQo')},
    ],
    rule:'先寫誰是第一個加注的人，誰已經用第二個尺寸篩過牌。再算我補多少、能不能關門，才比較同一手牌。',
    transfer:'CO 3bet 之後，BB 拿 AKo 跟 AQo 只差一張，能一起蓋嗎？',
    resolution:'AKo 平跟有 2.736bb，推有 3.868bb。這次把兩手合併成一起蓋，AKo 每次就少拿 3.868bb。',
  },
  {
    id:'cold-wheel',focus:'A5s',tags:tag40,nodeIds:[third,co,'c40-LJ',single],
    title:'AQo 都蓋了，A5s 怎麼敢 cold 4bet 推 40bb？',
    intro:'LJ 開 2.3bb，CO 加到 6.9bb，其他人蓋到大盲。解裡 AQo 全蓋，A5s 卻全推。我第一個念頭是 A5s 擋到 AA。可是 AQo 也擋到 AA，還多擋 QQ，這個解釋好像少了什麼',
    question:'如果只把 CO 加到 6.9bb 的所有牌拿來攤牌，先不管 LJ，哪一手對這段牌勝率比較高？',
    options:['A5s','AQo'],answer:1,
    feedback:'AQo 約 51.2%，A5s 只有約 40.8%。這個數字回答了我對 CO 這次加注有多少勝率。現在改問我推以後，原本那些牌還會不會接',
    sections:[
      {title:'推可以打掉哪些原本打不贏的牌？',paragraphs:[
        '先看原解，A5s 跟少 0.478bb，推卻多 0.129bb。AQo 跟只少 0.027bb，推反而少 0.426bb。兩手都拿著 A，為什麼我想讓對手蓋掉的牌會不一樣？',
        '假設 CO 拿 AJo 會蓋給這一推。拿 A5s 我很高興，原本一起中 A，大部分時候我得再想辦法贏過 J。換成 AQo，這是少數我希望兩家一起中 A 的牌。打蓋同一手，放棄的機會不一樣',
        '反過來假設對方只用 AK 和大對接，A5s 至少還有同花和 A2345 的機會。靠這兩個例子還不能斷定對手真的這樣挑牌。尤其 A4s 也有這些好處，推卻只到負 0.009bb，解裡仍有 27% 會推。我會把它當成要查的邊界',
      ],chart:chart('BB 直接推到 40bb，相對蓋牌',['A5s','A4s','AQo','AKo'].map(h=>[h,ev(third,h,'RAI')]))},
      {title:'拿 Q 還會擋掉自己想打蓋的牌',paragraphs:[
        '移除 A5s 後，CO 加到 6.9 的牌還有約 69 組。換 AQo 剩約 64.2 組。拿 Q 能把 QQ 從原來加注的約 4.2 組減掉約 2.1 組，但 KQo、QJs 之類的組合也跟著減少',
        '要知道哪一手讓 CO 蓋更多，得有 CO 面對我推的決策。現在只有他原本的 3bet，沒辦法把少掉的 4.8 組全部算成他拿來接的牌。更別說前面 LJ 還保留 AA 跟 KK。'+method,
      ],chart:chart('只對 CO 原本的 3bet 範圍攤牌',['A5s','AQo'].map(h=>[h,equity(co,h,'R6.9')]),'%')},
      {title:'如果我想自己驗算，需要兩家都蓋幾成？',paragraphs:[
        '先做一個簡化題。兩家都蓋我賺 11.7bb。其他時候假設只有 CO 接，LJ 蓋，最後底池兩人各 40，加上 LJ 的 2.3、SB 的 0.5、ante 的 1，共 83.8bb。我的新增成本 39bb',
        '假設我對 CO 接牌那段有 30%，被接一次平均 83.8 × 30% − 39 = 負 13.86bb。兩家都蓋要 13.86 ÷ (13.86 + 11.7) ≈ 54.2% 才打平。把勝率改成 35%，門檻就降到約 45.3%',
        '如果改成只有 LJ 接，CO 的 6.9 留在池裡，最後是 88.4bb。還有兩家一起接的第四種結果。只看 CO 的 3bet 範圍，沒辦法把這四個機率都填完。我會先記住解裡 A5s 這格有賺，但對手的 3bet 如果比這裡緊很多，要重查',
      ],chart:chart('假設只有 CO 可能接，兩家都蓋的打平門檻',[.25,.30,.35,.40].map(q=>{
        const cost=39-83.8*q;
        return ['被接有 '+q*100+'%',+(100*cost/(cost+11.7)).toFixed(1)];
      }),'%')},
    ],
    rule:'遇到 A5s 推、AQo 蓋這種反轉，先分清楚原本加注的範圍和願意接全下的範圍。缺少後者，就把估算寫成假設。',
    transfer:'如果 CO 根本沒有加注，直接蓋到 BB，A5s 也要推嗎？',
    resolution:'這時只剩 LJ。跟有 1.023bb，推有 0.958bb。少了 CO 的加注，除了少過一家，也少了 6.9bb 可以直接收。原解 A5s 全跟。',
  },
  {
    id:'cold-price',focus:'AQo',tags:[...tag25,'UTG','UTG+1','3bet jam'],
    nodeIds:[...shove,sb[0],sb[1],'c25-BB-UTG','c25-BB-UTG+1'],
    title:'SB 推 25bb，AQo 對 UTG 開池要蓋，往後一格卻能接？',
    intro:'八人 25bb，有人開 2.1bb，蓋到 SB 推，我在 BB 拿 AQo。這次把開池的人從 UTG 換到 UTG+1。現在池裡都是 29.1bb，眼前推的人也還是 SB',
    question:'如果先假設 UTG 一定會蓋，單看我對 SB 推的牌，估計勝率有沒有達到跟注的價格？',
    options:['有，而且原解仍然蓋','沒有，所以原解蓋','原解會接'],answer:0,
    feedback:'先假設 UTG 一定蓋，跟要約 45.2%，我對 SB 推的範圍估計約 46.7%。但原解這裡接反而少 0.205bb。我想找的是剛才被我省掉的條件',
    sections:[
      {title:'只有一家接，這個底池會有多少？',paragraphs:[
        '我已經放 1bb，再補 24。UTG 如果蓋，兩人各 25，加上 UTG 的 2.1 和 ante 的 1，總共 53.1bb。24 ÷ 53.1 ≈ 45.2%。如果能拿到 46.7%，照這個版本跟注有 53.1 × 46.7% − 24 ≈ 0.80bb',
        '原解是負 0.205bb。現在把 UTG 換成 UTG+1，原解接卻多 0.584bb。再往後到 BTN 多 6.910bb。少了開池者接下來要做什麼，同樣一個價格可以把方向判斷錯',
      ],chart:across('開池位置變動，BB 拿 AQo 接 SB 全下',shove,'AQo','C')},
      {title:'看 SB 推多寬，也要看多出哪些牌',paragraphs:[
        'SB 對 UTG 推約 3.95%，換 UTG+1 推約 5.13%。指定 AQo 以後，前一段約 42.6 組，後一段約 56.4 組。後者多了一些 88、AJo。對 AJo 我很開心，對 88 至少有兩張高牌',
        '只拿 SB 那段攤牌，估計勝率從約 46.7% 升到 48.8%。這兩個數字沒有算開池者是否再跟。就算他最後真的蓋了，這個蓋牌本身也可能改變 SB 剩下的組合分布。'+method,
      ],chart:chart('只對 SB 的 3bet jam 攤牌',sb.slice(0,2).map((k,i)=>[positions[i]+' 開',equity(k,'AQo','RAI')]),'%')},
      {title:'那 UTG 要接多少，才會讓這手翻成負的？',paragraphs:[
        '先把原本單挑有 0.80bb 固定下來。假如 UTG 也跟，三家各 25 加 ante 共 76bb。假設我對這兩家只剩 20%，這個結果就是 76 × 20% − 24 = 負 8.8bb',
        '兩種結果加權，UTG 只要每次輪到他有 0.80 ÷ (0.80 + 8.8) ≈ 8.3% 跟，前面的利潤就被吃完了。換成三家時我有 25%，被跟只虧 5bb，打平就要約 13.8% 跟',
        '20% 跟 25% 都是我拿來試的數字。這條線沒有收錄 UTG 看到 SB 推、BB 接後的回應，不能拿剛才 8.3% 說他真的接這麼多。這個算式只能看自己忽略第三家會有多敏感',
      ],chart:chart('假設單挑賺 0.8bb，開池者再跟多少會打平',[.15,.2,.25,.3].map(q=>
        ['三家有 '+q*100+'%',+(80/(.8+24-76*q)).toFixed(1)]),'%')},
    ],
    rule:'接一個全下前，先確認還有人能不能關門。單挑只多一點點的勝率，留給第三家再跟的空間可能很小。',
    transfer:'如果 SB 也蓋，換我在 BB 對 UTG 拿 AQo，還要這麼保守嗎？',
    resolution:'跟、加到 7.5、直接推都顯示 2.065bb。這時候我只面對 UTG 的開池，有主動打蓋他的選項，平跟也能直接關門。',
  },
  {
    id:'cold-flat',focus:'AA',tags:[...tag25,'UTG','BTN','Cold call'],
    nodeIds:[small[5],small[0],small[2],small[3],sb[5],sb[0],'c25-BB-BTN'],
    title:'BTN 開、SB 加到 6bb，BB 的 AA 有必要冷跟嗎？',
    intro:'八人 25bb，BTN 開 2.1bb，SB 加到 6bb，我在 BB 拿 AA。原本想說難得讓兩家都放錢了，要不要先平跟，看看 BTN 會不會再推上來？',
    question:'BB 整個範圍只有約 0.31% cold call，單獨抽出 AA 會跟幾成？',
    options:['完全不跟','約一成半','超過一半'],answer:1,
    feedback:'AA 有 14.5% 跟，85.5% 推。這兩個比例跟剛才整體的 0.31% 用的是不同分母，不能直接說慢打很少，所以拿 AA 一定也很少跟',
    sections:[
      {title:'先算跟完剩下幾個盲',paragraphs:[
        'BB 再補 5，原本的 10.1bb 變 15.1bb，兩盲各剩 19。BTN 如果蓋，後手除以底池約 1.26。對 AA 來說，就算沒有先推，翻後要把錢放光也不用連續打很大的尺寸',
        '如果 BTN 也補 3.9bb，池裡變 19bb，三家後手都剛好 19bb。BTN 還可以選擇直接推。慢打會有機會再收到一份投入，但不能直接假設他會因為看到兩個人都放到 6bb 就拿一堆弱牌推進來',
        '拿 AA 時，移除兩張 A 以後，SB 加到 6 的範圍裡估計還有約 5.5 組 KK、3.2 組 QQ、3 組 KTo、2.9 組 QJo。這是原本加注的牌，不是說他碰到我推會接這些。組數按已知底牌調整，沒重建其他座位暗牌',
      ],chart:chart('BB 各手牌只跟到 6bb',['AA','TT','66','AKo'].map(h=>[h,pct(small[5],a=>a.code==='C',h)]),'%')},
      {title:'全推的牌，少拿多少才是重點',paragraphs:[
        'AA 跟 16.201bb，推 16.207bb，只差 0.006bb。66 跟 0.209、推 0.211bb，只差 0.002bb。AKo 卻差了 0.824bb。這三手都主要走推，硬改成跟的代價差很多',
        '我拿 AKo 會希望 KQo 留著，但也很想打掉還有不少勝率的小對或兩張沒被壓制的牌。如果只是平跟，碰到沒中 A 或 K 的翻牌，後面還有 BTN 就更難決定哪些牌值得繼續付錢。這是我會查翻後的方向，光看這個節點還不知道哪一段貢獻最多',
      ],chart:chart('直接推減掉冷跟的 EV',['AA','TT','66','AKo'].map(h=>[h,+(ev(small[5],h,'RAI')-ev(small[5],h,'C')).toFixed(3)]))},
      {title:'換成 UTG 開池，AA 怎麼一組都不跟了？',paragraphs:[
        'UTG 開 2.1，SB 這次加到 7.1。我在 BB 能選的只有蓋跟推。這裡看不到 AA 跟注的 EV，連這個選項都沒給。記成「對 UTG 慢打一定虧」就多推了一步',
        '同樣 25bb，換成 LJ 開，SB 也加到 7.1，BB 卻有跟注選項。AA 跟 17.672bb，推 17.706bb。比較兩棵樹前先打開選單，分清楚有給但沒人用，跟根本沒給',
      ],chart:chart('有開放冷跟的節點，AA 走冷跟的比例',[2,3,5].map(i=>[positions[i]+' 開',pct(small[i],a=>a.code==='C','AA')]),'%')},
    ],
    rule:'看到冷跟很少，先問分母是哪一段範圍，再查這條線有沒有冷跟選項。沒有這個行動就無法從解裡讀到它的成本。',
    transfer:'如果 BTN 開，SB 直接蓋，我拿 AA 還會想只是補到 2.1bb 嗎？',
    resolution:'原解跟 9.257bb，加到 6.3bb 有 10.161bb。這次沒有人先替我把底池打大，跟完就關門，也沒有原開池者可以在我後面再推。',
  },
  {
    id:'cold-five',focus:'A5s',tags:[...tag25,'HJ','CO','BTN','3bet jam'],
    nodeIds:[small[5],...small.slice(0,5),...shove,sb[5],'c25-BB-BTN'],
    title:'A5s 可以推回去，為什麼不能接同樣的 25bb？',
    intro:'BTN 開 2.1bb，SB 加到 6bb，我在大盲拿 A5s。這個解直接推。下一手如果 SB 先推了，我一樣要多放 24bb，照剛才的邏輯接下去會怎樣？',
    question:'同樣是把 25bb 全部打光，這兩個決策相對蓋牌的 EV 差多少？',
    options:['不到 0.1bb','約 0.5bb','超過 1.5bb'],answer:2,
    feedback:'面對小 3bet 推回去有 0.416bb，面對直接推跟注是負 1.168bb。相差 1.584bb，但這個差距不能全部解釋成我有沒有打蓋的機會',
    sections:[
      {title:'先固定我有主動權，從哪一家開始推得動？',paragraphs:[
        'UTG 開，SB 加到 7.1，推少 0.374bb。到 LJ 同樣加到 7.1，竟然更差，少 0.896bb。越後面開池越寬，我卻不一定越想推。SB 遇到 UTG 有約 4.45% 小加注，遇到 LJ 只剩約 3.32%，同時直接推從約 4.0% 增加到 7.7%',
        '換成 HJ 開，SB 改加到 6.6bb，我推多 0.008bb，幾乎就在打平附近。CO 開多 0.040bb，BTN 開、SB 加到 6 才多到 0.416bb。這裡同時換了開池者、SB 的範圍和尺寸，不能把 HJ 當成所有桌子通用的分界',
      ],chart:across('A5s 面對 SB 非全下 3bet，BB 推回去',small,'A5s','RAI')},
      {title:'更奇怪的是，SB 先推的牌對我還比較弱一點',paragraphs:[
        '只看 BTN 開那格。SB 有約 4.2% 加到 6，19.1% 直接推。移除 A5s 以後，我對他加到 6 的整段攤牌勝率約 43.4%，對直接推那段約 44.8%。'+method,
        'SB 先推的時候，就算 BTN 一定蓋，我補 24 去分 53.1bb，籌碼門檻約 45.2%。光這個簡化版本已經差一點。BTN 還能接，實際上也不保證我每次都拿到剛才那段單挑勝率',
        'SB 只加到 6，我推，兩家都有蓋牌的選項。假如全部蓋掉，收下 10.1bb。被接的勝率得重新看願意接我的牌，不能拿剛才 43.4% 套進去。尤其這條線還有原開池者 BTN 先做決定',
      ],chart:across('A5s 面對 SB 直接推，BB 跟注',shove,'A5s','C')},
      {title:'如果只剩我跟 BTN 呢？',paragraphs:[
        'SB 蓋掉，我拿 A5s 平跟 1.840bb，直接推 1.765bb，原解全跟。SB 先加到 6，我平跟 0.206bb，推 0.416bb。前面多了一家強範圍，推本身賺得比較少，但平跟掉得更多',
        '第一條線我只要補 1.1 就能關門，第二條線得補 5，BTN 還能再開一次價。只看牌力，會覺得多一家反而推很奇怪。把原本平跟有多划算放回去，我就比較能理解這個反轉',
      ],chart:chart('BTN 開，A5s 的推與跟，分開算',[
        ['SB 蓋 · 跟',ev('c25-BB-BTN','A5s','C')],['SB 蓋 · 推',ev('c25-BB-BTN','A5s','RAI')],
        ['SB 加 · 跟',ev(small[5],'A5s','C')],['SB 加 · 推',ev(small[5],'A5s','RAI')]
      ])},
    ],
    rule:'推回去跟接下來各算一次。即使對手先推的整段牌比較弱，我還是失去了打蓋他的機會，也可能還沒關門。',
    transfer:'如果拿 A5s 面對 SB 加到 6，我習慣只跟，這次是負 EV 嗎？',
    resolution:'跟比蓋多 0.206bb，仍然有賺。但推有 0.416bb，所以改成跟少拿 0.210bb。這個數字跟前面兩條不同路徑的 1.584bb 回答的是不同問題。',
  },
];
