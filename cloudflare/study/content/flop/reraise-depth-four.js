import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {showdownRates} from '../../runout.js';
import {caller,count,equity,firstBets,flow,group,larger,range,round,sample,sizes,versus} from './short-report-study.js';
import {count as preflopCount} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';

const four=(depth,family,role='oop')=>({
  depth,pot:'4bet',opener:'CO',defender:'BTN',family,role,spread:'matched'
});
const jack=four(60,'gap2');
const red=[60,100].map(d=>four(d,'mono'));
const depths=[50,60,80,100];
const high=four(100,'king','ip'),middle=four(80,'king','ip');
const broadway='KsQc';
const highRows=(m,build)=>{
  const {peer,item}=sample(m);
  return [peer,item].flatMap(row=>build(row,row.board.replace(/[shdc]/g,'')));
};
function aceKing(seat){
  return depths.map(depth=>{
    const id=caller({...high,depth}),n=nodes[id];
    const weight=seat==='CO'?
      preflopCount(n.parent,n.line[0].split('-').at(-1),'AKs','AKo'):
      preflopCount(id,'C','AKs','AKo');
    return [depth+'bb',weight];
  });
}
function jackHigh(villain,heroes){
  const {peer,item}=sample(jack);
  return heroes.flatMap(([name,h])=>[peer,item].map(({board},i)=>[
    name+' · '+['J97','JT7'][i],equity(jack,'BTN',board,h,r=>r.hand===villain)
  ]));
}

export const reraiseFour=[
  reraiseLesson('royal',jack,'AKs',{
    seat:'CO',tags:['雙缺口','皇家同花順','AJo','卡順','下注尺寸','50bb','80bb','100bb'],
    title:'4bet 底池的 JT7，哪一手 A high 可以跟頂對拚？',
    lead:{board:'Jh9h7d',hero:'CO'},holding:'AhKh',
    intro:'60bb，CO 開到 2.3bb，BTN 加到 7.5bb。兩盲棄牌，CO 拿 A❤️K❤️ 再加到 17bb，BTN 跟。底池 36.5bb，後手 43bb。翻牌 J❤️9❤️7🔷，如果對手拿的是 AJo，轉牌出一張 A，誰比較開心？',
    question:'把 9❤️ 換成 T❤️。現在出 A 仍然幫對手做成兩對，可是兩手牌願意在翻牌就打光的理由，還一樣嗎？',
    feedback:'先把對手的 AJo 放在桌上。你有同花聽牌，還有幾張 K 能反超。到了第二張翻牌，還有一個點數能直接成順。把重複算到的那張紅心扣掉，看看剩幾張。',
    sections:[
      {title:'後手剩一個多底池，需要急著打大嗎？',paragraphs:[
        '先算錢。假設翻牌打 25% 底池，對手跟，轉牌底池變成 54.75bb，後手約 34bb，推進去是六成多。改成翻牌打半池，一樣被跟，轉牌推進去就只剩約 33% 底池。',
        '兩種尺寸都能很自然地在轉牌打完。再看 CO 實際的分配。J❤️9❤️7🔷 大約有三分之一打超過 40% 底池。換成 J❤️T❤️7🔷，直接變成四分之三以上。連小注都從兩成多掉到只剩約 2%。'
      ],chart:chart('CO 打出第一注的尺寸，占翻牌整段範圍多少',()=>sizes(jack,'J97','JT7'),
        '上面兩個價格只用來看後手怎麼變。這張圖把超過 40% 底池的下注合在一起，還不能說有四分之三都打半池。','raise')},
      {title:'為什麼這張 T 對 CO 有幫助？',paragraphs:[
        '從翻前找 AK。CO 面對 BTN 的 3bet，AKo 有 78.5% 直接推，真正加到 17bb 的只剩 21.5%。十二組不同花乘上這個比例，帶進來 2.58 組。同花的四組都加到 17bb，合計 6.58 組。',
        'BTN 看到 17bb 怎麼辦？AKo 全部直接推，AKs 也全部直接推。拿著 A 和 K 可以減少對手 AA、KK 的組合，被 QQ 跟注還有兩張高牌可以跑。結果兩家明明都會拿 AK 再加注，走到這張翻牌的 AK 卻全在 CO 這裡。'
      ],chart:chart('兩家各有多少 AK 和 AQ 沿著這條路進到翻牌',()=>['AK','AQ'].flatMap(h=>
        ['CO','BTN'].map(s=>[s+' '+h,count(range(jack,s,sample(jack).peer.board),r=>r.hand.startsWith(h))])),
        '兩張翻牌都沒有 A、K 或 Q。到了 JT7，AK 等 Q，AQ 等 K。CO 合計十三組多有了卡順，BTN 只有三組多。',null,' 組')},
      {title:'把頂對的另一張牌也翻過來',paragraphs:[
        '現在固定 BTN 拿 AJo。J97 上，CO 拿 A♠️K♠️，轉牌只靠一張就能超前的只有三張 K。別把 A 一起算進去。對手手上有一張 A，剩下兩張翻出來也是他做兩對。',
        '換成 A❤️K❤️，另外九張紅心也能超前。為什麼可以直接說九張？J❤️ 在桌上，A❤️ 在自己手裡，對手不管拿哪一組 AJo 都不可能有紅心。現在有十二張能在轉牌超過他。',
        '到了 JT7，四張 Q 都可以讓 AK 成順。不過 Q❤️ 已經算在同花裡，這張還會讓你做成皇家同花順。扣掉重複的，實際多了三張，變成十五張。'
      ],chart:chart('CO 拿兩種 AK，只對 BTN 的 AJo 發完轉河',
        ()=>jackHigh('AJo',[['黑桃 AK','AsKs'],['紅心 AK','AhKh']]),
        '紅心 AK 從略居下風變成領先。黑桃 AK 也多了四張 Q，卻仍然只有約 28% 權益。光說「AK 多一個卡順」還不夠拿來決定願意打多少。')},
      {title:'換一手對手的牌，剛才的比較就反過來了',paragraphs:[
        'BTN 拿到 98s，面對開池有 28% 會加到 7.5bb。遇到 17bb 都跟。四組乘上前面這 28%，剩 1.12 組。J97 上的 9❤️ 還會拿走一組紅心的 98，算完只剩 0.84 組。',
        '換成 JT7，紅心的 98 回來了，四種花色也全部成順。A❤️K❤️ 這次雖然多了一個卡順，單出一張 K 卻已經不能反超。比起剛才 J97 對上一對 9，權益反而下降。'
      ],chart:chart('只把對手換成 98s，再看 CO 的超對和聽牌',
        ()=>jackHigh('98s',[['AA','AsAc'],['紅心 AK','AhKh']]),
        'A♠️A☘️ 對上順子只剩不到 5% 權益，紅心 AK 還有四成多。碰到很強的牌，能靠一張公共牌追過去的機會，就直接影響能承受多少壓力。')},
      {title:'BTN 的順子真的變多了嗎？',paragraphs:[
        '別漏掉 J97 上的 T8s。BTN 有約 1.18 組，換成 JT7，成順的 98s 有 1.12 組。把兩對跟暗三條也算進來，這一段在 BTN 範圍裡從 9.53% 變成 9.28%，差別很小。',
        '把整個跟注範圍放回去，黑桃和紅心的 AK 都在 JT7 上有比較高的權益。即使少數對手能成順，多數時候多一個卡順的好處還是留得下來。'
      ],chart:chart('兩種 AK，改對上 BTN 翻前跟注的全部手牌',
        ()=>versus(jack,'BTN',[['黑桃 AK','AsKs'],['紅心 AK','AhKh']]),
        '對上對手的整個範圍，你可能還領先。可是全下被跟注時，對上他的跟注範圍，你反而可能落後。這兩種情況要分開評估。')},
      {title:'換成超對，有什麼理由希望對手現在跟注？',paragraphs:[
        'BTN 還有 KQo。十二組裡四成加到 7.5bb，接著全部跟注 4bet。翻牌 J97，還差一張 T 才能成順。換成 JT7 後，A 和 9 都可以。超對現在給他免費看一張，送出去的機會也多了。',
        'CO 拿 A♠️A☘️，KQo 還有 4.8 組，但能做順子的 A 只剩兩張。拿 Q♠️Q☘️，KQo 只剩 2.4 組，碰上時卻連一張 K 都不想看到。少碰到一半和碰到後比較好打，是兩個不同的問題。'
      ],chart:chart('只對上 BTN 的 KQo，AA 和 QQ 各剩多少權益',
        ()=>jackHigh('KQo',[['AA','AsAc'],['QQ','QsQc']]),
        '兩手遇到這副聽牌都變難打，QQ 掉得更多。他跟注，你能趁領先時向他收費。他棄牌，原本有機會反超你的牌也拿不到轉牌了。')},
      {title:'CO 少打的時候，會多常等到 BTN 下注？',paragraphs:[
        'J97 上，CO 先過的比例有四成多。BTN 看到過牌，大約一半會下注。換成 JT7，BTN 看到過牌仍有將近 57% 會打，比剛才還多。',
        '但從翻牌發出來就開始算，JT7 只有約十二次是 BTN 先打。CO 已經自己先打了七十八次，剩不到十次兩邊都過。手上多了一個卡順，可以拿來施壓，也可以拿來跟注。要留多少給後者，先看這個機會到底常不常來。'
      ],chart:chart('一百次發到這張翻牌，誰打出第一注',()=>firstBets(jack),
        '這裡用兩邊原本的策略，先算出能過到 BTN 的次數。以上的手牌對照用來拆解理由，報表只能核對整段怎麼分配，沒有指定某一組 AK 要打多大。','raise')},
      {title:'看到 JT7 這樣打，其他有兩個缺口的翻牌呢？',paragraphs:[
        '從 7 數到 J，JT7 少了 8 跟 9，J97 少了 8 跟 T。把同樣缺兩個點數就能成順的翻牌一起看，60bb 打超過 40% 底池的平均只有約 23%。剛才的 JT7 卻超過 76%。',
        '加深到 100bb，這一類的總下注頻率從 50bb 的九成多降到七成不到，大注反而一直增加。翻前的加注價格、哪些牌願意平跟都在變。要把剛才的打法搬過去，先看能不能再找到這麼多同時多了卡順的 AK 和 AQ。'
      ],chart:chart('CO 在雙缺口翻牌打超過 40% 底池的比例',()=>depths.map(d=>[d+'bb',larger(group(jack,d))]),
        '共 120 類翻牌，依等價的組合數加權。這張圖比較同一類牌面，不代表每一張 JT7 都會跟著平均數走。','raise')}
    ],
    transfer:'JT7 上紅心 AK 對 AJo 有十五張轉牌能超前。如果換成對上 9❤️8❤️ 呢？',
    resolution:'三張 K 都不夠用了，兩張紅心還在對手手裡。七張剩下的紅心和三張非紅心 Q 合計十張。不過 7❤️ 會讓對方做成同花順，這張也不能算。最後只剩九張。',
    rule:'高牌多了卡順，先確認兩家還有幾組，再分別對上一對和順子算一次。同一手牌多出的機會，會隨對方願意繼續的牌改變。'
  }),
  reraiseLesson('kicker',high,'KQo',{
    seat:'BTN',also:[middle],tags:['50bb','60bb','單 K','單 Q','頂對','踢腳','暗三條'],
    title:'BTN 跟完 4bet，KQ 在 K42 和 Q42 上怕的牌有幾組？',
    lead:{board:'Kh4d2c',hero:'BTN',afterCheck:true},holding:'KsQc',
    intro:'100bb，CO 開到 2.3bb，BTN 拿 K♠️Q☘️ 加到 8bb。兩盲都棄牌，CO 再加到 21bb，BTN 補了 13bb。底池 44.5bb，兩家還有 79bb。翻牌 K❤️4🔷2☘️，CO 過牌。',
    question:'把 K❤️ 換成 Q❤️，你會更想下注嗎？兩次都是頂對，都只輸給一種更大的踢腳。',
    feedback:'先把會壓住你的那一手寫下來。K high 牌面要避開 AK，Q high 面要避開 AQ。各有四組同花、十二組不同花。不過從翻前一路走到這裡，兩手已經差了好幾組。',
    sections:[
      {title:'同樣是 CO 拿 AKo，後面還有幾個大盲？',paragraphs:[
        '50bb，CO 遇到 BTN 3bet，拿 AKo 直接推。這條路徑不用再打翻牌，可以讓一些還有機會跑贏自己的牌放棄。即使 QQ 跟注全下，仍有 A 和 K 可以追。加到 15bb 的那一批 AK，只剩四組同花。',
        '100bb 直接推要多冒五十個大盲的風險，BTN 也可以更謹慎地選擇跟注的牌。AKo 有 77.5% 加到 21bb，剩下才推。加上四組同花，一共有 13.3 組 AK 願意把對手留在底池裡。',
        '這裡兩個動作的 EV 只差約千分之一個大盲，可能只是求解精度的差異。先記得碼量變深，有更多不同花的 AK 留下來打翻牌。'
      ],chart:chart('CO 拿 AK 做非全下 4bet，翻牌前各剩幾組',()=>aceKing('CO'),
        '50bb 加到 15bb，60bb 加到 17bb，80 和 100bb 都加到 21bb。每一桌都只看這個尺寸進來的牌。',null,' 組')},
      {title:'如果兩家都多帶一批 AK 呢？',paragraphs:[
        '換到 BTN 看。50 和 60bb 面對 4bet，AK 都推了。到 80bb，AKo 還是全部直接推，AKs 開始有將近一半跟。100bb，連不同花的也出現一點跟注，主力還是同花。',
        '同花的 AK 有機會做成最大同花。BTN 有位置，遇到兩家都沒中的翻牌，有些花色還能靠聽同花繼續。100bb 面對 21bb，AKs 跟注比推多約 0.19bb。AKo 跟注和全下的 EV 卻幾乎一樣。'
      ],chart:chart('BTN 拿 AK，先 3bet 再跟 4bet 的組數',()=>aceKing('BTN'),
        '先算有多少 AK 加到 8bb，再乘上跟注的比例。100bb 的 AKs 兩次都接近全走這條路，才有將近四組。',null,' 組')},
      {title:'BTN 的 KQ，兩次拿掉的牌相同嗎？',paragraphs:[
        '回到 100bb。CO 的 AQ 很特別，四組同花全拿去跟 3bet，十二組不同花卻有 78% 加到 21bb。這條路進來的 AQ，全是不同花，一共 9.36 組。',
        'K❤️4🔷2☘️ 上，桌面和手上各用掉一張 K，AK 剩一半。Q❤️4🔷2☘️ 上，兩張 Q 剛好也把 AQ 減半。兩次都擋掉一半，起點卻不同。原本 13.3 組 AK 變 6.65 組，9.36 組 AQ 只有 4.68 組留下來。'
      ],chart:chart('CO 在 K♠️Q☘️ 面前，各剩幾組 AK 和 AQ',()=>highRows(high,({board},label)=>
        ['AK','AQ'].map(h=>[label+' '+h,count(range(high,'CO',board,broadway),r=>r.hand.startsWith(h))])),
        '只扣掉公共牌和手上兩張。Q42 還多留了將近十組 AK 沒中，這也是頂對比較希望碰到的那一批。這一步還沒看 CO 過牌。',null,' 組')},
      {title:'單挑那個更大的踢腳，兩次有差嗎？',paragraphs:[
        '先只挑壓住 KQ 的牌。K42 對 AK、Q42 對 AQ，兩次都只剩十二、 13% 的權益。差別主要出在這個對手有多常出現。',
        '把剛才的 AK、AQ 一起放回來，按原本的比例發完轉河，KQ 在 K42 和 Q42 的差別突然超過 11%。想理解這個變化，只算少遇到幾組更大踢腳還漏了一件事，還要看留給對方多少沒中的高牌。'
      ],chart:chart('只碰到較大的踢腳，再把另一手沒中的高牌加回來',()=>[true,false].flatMap(single=>
        highRows(high,({board},label)=>[[label+(single?' 只對大踢腳':' 對兩手'),
          equity(high,'CO',board,broadway,r=>single?r.hand.startsWith('A'+board[0]):/^A[KQ]/.test(r.hand))]])),
        '這一小段還沒有 AA、KK、QQ，也沒有 4bet 的其他牌。它只能用來拆解 AK 跟 AQ 帶來的差別。')},
      {title:'把對方的 KK 和 QQ 放回去，差距竟然沒了',paragraphs:[
        '先讓 CO 拿原本加到 21bb 的所有牌，暫時抽出 KK 和 QQ。KQ 在 Q42 還領先約 4%。接著把這兩副對子放回去，結果兩次都剩約 69%。',
        '為什麼四組牌能差這麼多？K42 拿著 K♠️Q☘️，對面剩一組 KK、三組 QQ，三組 QQ 都還輸你。Q42 則剩一組 QQ、三組 KK，這四組現在都贏你。光是少碰到 AQ 這個好處，剛好就被吃掉了。'
      ],chart:chart('K♠️Q☘️ 對 CO 翻前的 4bet 範圍，分兩次算',()=>[true,false].flatMap(remove=>
        highRows(high,({board},label)=>[[label+(remove?' 去掉 KK、QQ':' 全部'),
          equity(high,'CO',board,broadway,remove?r=>r.hand!=='KK'&&r.hand!=='QQ':undefined)]])),
        'KK、QQ 這四組以外，其他牌都保留原來的權重。兩張牌的平均權益接近，真正輸錢的對象卻已經換了一批。')},
      {title:'有一種幾乎不會發生的例外',paragraphs:[
        'K42 對上暗三條 K，還有沒有機會反超？假如轉牌河牌都是 Q，自己會拿 Q 葫蘆，對手卻拿 K 葫蘆。用掉桌上的 K 和手裡的 K，對手又拿兩張，連最後一張 K 都沒有了。',
        '換成 Q42 對上暗三條 Q。連發兩張 K，自己做成 K 葫蘆，這次反而贏。手上只有一張 K，剩三張，任選兩張共有三種。這只有大約 0.3%，實戰決定不太會靠它翻過來。'
      ],chart:chart('指定兩家底牌後，990 種轉河裡 K♠️Q☘️ 能贏幾種',()=>highRows(high,({board},label)=>{
        const topSet=board[0]==='K'?'KdKc':'QsQd';
        return [[label+' 對 '+topSet[0].repeat(2),Math.round(990*showdownRates(board,broadway,[topSet])[0])]];
      }),'兩張彩虹面都沒有平分。把兩次的五張最佳牌攤開，就知道連來兩張踢腳為什麼有一次怎麼跑都輸。',null,' 種')},
      {title:'最重要的一步，CO 有多常過牌？',paragraphs:[
        '一開始說 K42 過到 BTN。其實每一千次這張翻牌，CO 只過三次。BTN 看到過牌後約 29% 會下注，乘回去，一千次也不到一次。Q42 上 CO 過牌約 7.7%，BTN 有一半多會打。',
        '剛才算的 AK 和 AQ 是翻前那批牌。到了這裡，要知道過牌留了幾組 AK，還需要這個特定翻牌逐手怎麼過。拿原本的 6.65 組直接估算跟注範圍，等於假設每一手都一樣常過。'
      ],chart:chart('BTN 面對過牌的下注頻率，和從發牌起由 BTN 先打的機率',()=>highRows(high,(row,label)=>[
        [label+' 過到 BTN',row.bet],[label+' 從翻牌算',flow(high,row).second]]),
        '這份報表可以確認全範圍的次數，無法據此判定 CO 留下哪些牌保護過牌，也無法直接把 KQ 指定成下注。','raise')},
      {title:'退到 80bb，再換一組牌面驗證',paragraphs:[
        '80bb 的價格一樣，BTN 加到 8bb，CO 再加到 21bb。比較 K❤️9🔷2☘️ 跟 Q❤️9🔷2☘️。過到 BTN，Q high 面下注一樣比 K high 牌面多 20% 以上。',
        '這次兩張牌 CO 都先打超過 97%。實戰複習遇到這種 4bet 底池，可以先把時間花在 KQ 碰到下注怎麼防守，再研究對手難得過一次，還有哪些更差的頂對或口袋對願意跟注。'
      ],chart:chart('80 和 100bb，分別固定兩張低牌，BTN 面對過牌會打多少',()=>[middle,high].flatMap(m=>
        highRows(m,(row,label)=>[[m.depth+'bb '+label,row.bet]])),
        '同一桌只換 K 和 Q。跨桌連第二張牌都換了，這個對照只能檢查方向，不能把差距單獨歸給碼量。','raise')}
    ],
    transfer:'如果對手把所有不同花的 AQ 都拿去跟 3bet，只剩四組 AQs 加到 21bb，Q❤️4🔷2☘️ 拿 K♠️Q☘️ 會碰到幾組 AQ？',
    resolution:'紅心和梅花各拿走一組，剩黑桃與方塊兩組。遇到喜歡拿 suited broadway 跟著看翻牌的人，先問他用哪些不同花的牌補回加注。十二組和四組的起點，會一路影響到翻後。',
    rule:'頂對被壓制的時候有多難追，和被壓制的機會有多大，要分開看。最後再乘回真正過到自己的次數。'
  }),
  reraiseLesson('red',red[1],'AKs',{
    seat:'CO',also:[red[0]],tags:['同花面','同花順','卡順','阻擋','87s'],
    title:'三張紅心連在一起，AK 在哪裡還敢打大？',
    lead:{board:'QhJhTh',hero:'CO'},holding:'AhKh',
    intro:'100bb，CO 開到 2.3bb，BTN 加到 8bb，兩盲棄牌。CO 拿 A❤️K❤️ 再加到 21bb，BTN 跟。翻牌 Q❤️J❤️T❤️，底池 44.5bb，後手 79bb。這種時候最需要煩惱的，應該是怎麼向對手多拿一些價值。',
    question:'把 Q❤️ 換成 9❤️。手上還有最大的同花，如果把自己的牌翻給對手看，他有沒有可能反而很希望你下注？',
    feedback:'先別急著找 K❤️Q❤️。K❤️ 在自己手上。沿著牌面從 J 一路往下數，留意那手不一定會在翻前加注，碰到 4bet 卻很樂意跟進來的小連張。',
    sections:[
      {title:'這個差別跟底池有多大有關嗎？',paragraphs:[
        '先把 A❤️K❤️ 蓋回去，從 CO 整段範圍看。Q❤️J❤️T❤️ 打將近 99%。換成 J❤️T❤️9❤️，差不多一半過牌。兩張都是同花面，也都連在一起，玩法卻差得很遠。',
        '退到 60bb，還是 CO 開到 2.3bb，這次 BTN 加到 7.5bb，CO 再加到 17bb，BTN 跟。底池 36.5bb，後手只有 43bb，兩張牌的下注頻率還是差了 40% 以上。'
      ],chart:chart('兩個深度，CO 在同樣兩張翻牌的下注頻率',()=>red.flatMap(m=>{
        const {peer,item}=sample(m);
        return ['QhJhTh','JhTh9h'].map(board=>[m.depth+'bb '+board.replaceAll('h',''),
          [peer,item].find(row=>row.board===board).bet]);
      }),'100bb 的同花面平均打約 76%。兩張牌正好分在平均的兩邊。這組比較把三張都固定成紅心，只換一個點數。','raise')},
      {title:'拿走 Q❤️ 以前，CO 有多少手 AK？',paragraphs:[
        'QJT 上，CO 的 AK 最差也已經是 A high 順子。兩張都是紅心，做成皇家同花順。只有一張紅心，除了順子，還有機會再多做成同花。兩張都沒紅心，碰上對方有一張紅心的 KQ，現在仍然領先。',
        '60bb，BTN 面對 4bet 把所有 AK 拿去推。100bb 留下大部分同花，還有一點不同花。兩次 CO 這邊的 AK 都多得多。這些順子會輸給同花，卻有不少更差的牌還願意跟注。'
      ],chart:chart('QJT，分別有幾組 AK 可以走到這張翻牌',()=>red.flatMap(m=>['CO','BTN'].map(s=>
        [m.depth+'bb '+s,count(range(m,s,'QhJhTh'),r=>r.hand.startsWith('AK'))])),
        '兩家各自算到翻牌，還沒指定對手底牌。100bb 兩家都有機會做出皇家同花順，當然不可能在同一手牌同時做出來。',null,' 組')},
      {title:'換成 9❤️，原本的跟注對象現在是什麼牌？',paragraphs:[
        '假設 CO 拿 A♠️K☘️，BTN 拿 KQo。QJT 上對手有頂對，補一張 9 或 A 都能做成順子。轉牌來 9☘️，他的 K high 順子還輸給你，來 A☘️ 則暫時平分。若來 9❤️，拿著 K❤️ 的對手已經做成同花順。現在打大一點，他得決定願不願意為這副牌再跟注。',
        '到了 JT9，所有 KQ 都有 K high 順子，A♠️K☘️ 卻只剩卡順。對上 BTN 翻前跟進來的各種 KQo，攤牌權益從約 76% 掉到 11%。以前想讓他跟，現在打出去，這一批牌有多常棄牌？'
      ],chart:chart('JT9，把 KQ 留在 4bet 底池的組數',()=>red.flatMap(m=>['CO','BTN'].map(s=>
        [m.depth+'bb '+s,count(range(m,s,'JhTh9h'),r=>r.hand.startsWith('KQ'))])),
        '100bb，BTN 仍然有更多 KQ。K❤️Q❤️ 還能做成 K high 同花順。下面把自己的兩張換回紅心，這副牌就不可能出現了。',null,' 組')},
      {title:'BTN 會拿 8❤️7❤️ 跟到 21bb 嗎？',paragraphs:[
        '看 100bb 的翻前。BTN 有 37% 的 87s 加到 8bb，剩下平跟。遇到 CO 再加到 21bb，這一批全部跟。跟注比棄牌多約 0.89bb。手上這兩個點數不容易受到對方 AK、AQ 的壓制，翻後又有位置。',
        '60bb，面對開池只有約 16% 的 87s 加到 7.5bb。遇到 17bb 仍然全部跟注。兩次看到跟注率都是 100%，實際走到翻牌的 8❤️7❤️ 卻差了一倍多。'
      ],chart:chart('BTN 先加再跟，四種花色和紅心那一組各剩多少',()=>red.flatMap(m=>{
        const rows=range(m,'BTN','JhTh9h','AhKh');
        return [[m.depth+'bb 全部 87s',count(rows,r=>r.hand==='87s')],
          [m.depth+'bb 紅心 87',count(rows,r=>r.hand==='87s'&&r.combo[1]==='h')]];
      }),'這裡連 CO 的 A❤️K❤️ 也一起扣掉。它擋掉了 K❤️Q❤️，卻沒擋到 8❤️7❤️。小數表示翻前的加權組數，不能當成這手會出現的百分比。',null,' 組')},
      {title:'如果對方真的有，剩哪一張能救？',paragraphs:[
        '在 J❤️T❤️9❤️，8❤️7❤️ 已經做成 J high 同花順。A❤️K❤️ 只是 A high 同花。七張已知牌都翻開以後，能反超的只剩 Q❤️。轉牌中它的機率是四十五分之一。若轉牌沒中，河牌還有四十四分之一。',
        '把轉牌就中的機會，和轉牌沒中、河牌才中的機會加起來。1/45 ＋ 44/45 × 1/44 ＝ 2/45，約 4.44%。也可以直接選兩張，讓 Q❤️ 配剩下任一張牌，九百九十種裡正好有四十四種。'
      ],chart:chart('固定對手拿 8❤️7❤️，990 種轉河裡，CO 能分到幾個底池',()=>
        [['紅心 AK','AhKh'],['只有紅心 A','AhKd'],['沒有紅心','AsKc']].map(([label,h])=>
          [label,990*showdownRates('JhTh9h',h,['8h7h'])[0]]),
        'A❤️K🔷 必須連來 K❤️ 和 Q❤️，只有一種。A♠️K☘️ 即使連來這兩張，也只是桌上五張一起做成 K high 同花順，兩家各分一半。',null,' 個')},
      {title:'這一組同花順在整段裡有多常出現？',paragraphs:[
        '100bb，拿著 A❤️K❤️，BTN 的 K❤️Q❤️ 不可能出現。還有一手 Q❤️8❤️ 看起來也做得出同花順，但 BTN 拿 Q8s 加到 8bb 之後，碰到 21bb 已經全部棄牌。排完才剩剛才那一組。',
        '扣完所有撞牌，BTN 還有約 65 組。8❤️7❤️ 占 0.37 組，只有約 0.57%。把它抽走，A❤️K❤️ 的權益只增加 0.5% 左右。反過來，把自己的 K❤️ 換走，連同花都還沒做成，差距就大得多。'
      ],chart:chart('100bb 的 JT9，哪些變化最影響 AK 的攤牌權益',()=>{
        const m=red[1],board=sample(m).item.board;
        return [['紅心 AK',equity(m,'BTN',board,'AhKh')],
          ['拿掉紅心 87',equity(m,'BTN',board,'AhKh',r=>!(r.hand==='87s'&&r.combo[1]==='h'))],
          ['只有紅心 A',equity(m,'BTN',board,'AhKd')],['沒有紅心',equity(m,'BTN',board,'AsKc')]];
      },'目前沒碰到同花順，也可能被暗三條追成葫蘆。發完轉河，最大同花很強，仍然得替對方留一點反超的機會。')},
      {title:'那 CO 少打四成多，都是因為怕同花順嗎？',paragraphs:[
        '回頭看組數就知道不太合理。8❤️7❤️ 只有 0.37 組，光是 BTN 不同花的 KQ 就有 4.38 組。換成 JT9，還有十三組多的 AK 從至少有順子，變成大部分要等 Q。',
        '看實際的尺寸。100bb，CO 在 QJT 超過 40% 底池的下注有兩成多，JT9 卻剩不到 1%。連 40% 底池以內的小注也一起少了 20% 以上。'
      ],chart:chart('100bb，CO 少了哪些下注',()=>sizes(red[1],'QJT','JT9'),
        '少數同花順會改變特定組合的上限。要解釋整段下注頻率，還得把 AK 和 KQ 兩大批牌一起放回去看。','raise')},
      {title:'坐在 BTN，哪一次比較常有機會自己開價？',paragraphs:[
        'QJT 過到 BTN，還有四分之一打。可是 CO 一百次裡只過一次多，BTN 想在翻牌自己先打，差不多三百次才等到一次。',
        'JT9 則有四成六會過到 BTN，BTN 又有約 45% 會打。拿到 KQ 考慮主動下注拿價值，這一類情況才真的常遇到。要分清楚一般的順子和同花順，再看對方還有多少帶一張紅心的牌會繼續跟注。'
      ],chart:chart('BTN 等到過牌的下注頻率，以及從翻牌算起的首次下注頻率',()=>highRows(red[1],(row,label)=>[
        [label+' 過到 BTN',round(row.other)],[label+' 從翻牌算',flow(red[1],row).second]]),
        '這裡比較的是 BTN 整個範圍。要決定某一手牌是否跟著過，還要看 CO 實際留下的過牌範圍。','raise')}
    ],
    transfer:'同樣拿 A❤️K❤️ 對 8❤️7❤️，翻牌如果換回 Q❤️J❤️T❤️，轉牌再開 9❤️，還有什麼好擔心？',
    resolution:'對手的同花升成 Q high 同花順，自己早在翻牌就做成皇家同花順。兩次發完轉牌都是同樣四張公共牌。先發 9❤️ 時翻牌遠遠落後，先發 Q❤️ 時翻牌就確定獨贏。決定在翻牌願意放多少錢，要看當下還沒發的牌。',
    rule:'翻出三張同花，先排除被手牌擋掉的組合，再往下找願意跟注下一注的牌。單一反例可以改變一手牌的結果，整段範圍還要算組數。'
  })
];
