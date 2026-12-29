import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {potData} from '../../pot-study.js';
import {combos,ev,versus} from '../final/seat-evidence.js';
import {
  tags,pressure,co,btn,sbFlat,bbFlat,backToButton,afterShove,
  sb,afterCall,afterEight,pushedAfterCall,
} from './bubble-isolation.js';

const fromBig=bbFlat+'-R12';
const bothBlinds=[['大盲',bbFlat,'R12',fromBig],['小盲',sbFlat,'R14',backToButton]];
const compare=(hands,read)=>()=>hands.flatMap(h=>bothBlinds.map(([seat,...line])=>[
  seat+' '+h,read(h,...line)
]));
const bigAces=['AQo','AQs','AJo'];
function matchedPots(){
  const both=bothBlinds.map(([,id])=>{
    const d=potData({id,calls:['BTN']});
    return d.variants[d.initial];
  });
  return ['主池','邊池','總額'].flatMap((name,j)=>both.map((p,i)=>[
    bothBlinds[i][0]+' '+name,j===2?p.total:p.pots[j].amount
  ]));
}
const byQueen=[['QQ+ 或 AK',['AA','KK','QQ','AKs','AKo']],['AJo 或 KQo',['AJo','KQo']],['AQ',['AQs','AQo']]];

const buttonQueen={
  id:'bubble-isolation-button-queen',title:'BTN 平跟 AQo，哪一家反推時，最後 8bb 比較值得放進去？',
  tags:[...tags,'AQo','AQs','AJo','8bb','邊池'],
  nodeIds:[fromBig,backToButton,bbFlat,sbFlat,btn,co],focus:'AQo',holding:'AsQd',pressurePreset:pressure(5),
  focusByNode:{[bbFlat]:'AJo',[sbFlat]:'AJo',[co]:'A9o'},
  intro:'千人賽剩 152 人。前面四家棄牌，CO 只剩 4bb，推滿。你在 BTN 有 12bb，拿 A♠️Q🔷 跟到 4bb。小盲有 14bb，棄牌。大盲有 16bb，推到 12bb，現在你要跟就得打光。',
  question:'再來一次，CO 和你都打得一樣，改成小盲推 14bb、大盲棄牌。兩次都要補 8bb。哪一次跟下去能爭的底池比較大？哪一次比較常碰到 AK？',
  feedback:'面對小盲，你能多爭半個盲注，卻也更常碰到 AK 或大口袋對。小盲推時，BTN 拿 AQo 每次棄牌。換成大盲推，BTN 拿 AQo 還有約 28% 會跟。',
  sections:[
    {title:'對方推 12bb 或 14bb，你能爭到的差多少？',paragraphs:[
      '大盲反推，你跟完就打光了。他手上還留 4bb。三家各放 4bb，加上小盲棄掉的 0.5bb 和 1bb 前注，主池 13.5bb。只有你和大盲能爭的邊池是 16bb。',
      '小盲反推，多放的 2bb 要退還給他。這次棄牌的大盲已經放了 1bb，主池多了半個盲注。你跟完能爭 30bb，剛才卻只能爭 29.5bb。差的正好是兩個盲注的差額。',
      '假設你兩次都能平均拿到四成邊池，也就是 6.4bb。要靠主池補足跟注還缺的 1.6bb，第一次需要主池的 11.85%，第二次是 11.43%。只看價格，第二次便宜一點。',
    ],chart:chart('由哪個盲位再推，會改變哪一池？',matchedPots,
      '先固定 BTN 已跟完 12bb，每兩列分別是大盲推、小盲推。這裡只算籌碼，沒有把對手的底牌或名次獎金算進去。',null,'bb')},
    {title:'多出來的半個盲注，要拿來面對誰？',paragraphs:[
      '固定你拿 A♠️Q🔷。你會想避開 AA、KK、QQ 和 AK。假設對手拿 AKo，你即使翻牌中 A，還是可能被 K 踢腳壓制。這批強牌占小盲反推的約 56%，卻只占大盲反推的約 23%。',
      '再找你喜歡碰到的 AJo 和 KQo。拿 AJo 一起中 A，或是拿 KQo 一起中 Q，都是你的踢腳比較大。你擋掉一張 A 和一張 Q，兩手還各有九組。小盲不會拿它們推，大盲卻都幾乎每次推。',
      '合在一起，光是這兩手就占大盲反推的約 18%。你對其中任一手單挑都有約 74% 權益。兩個位置的價差只有半個盲注，攤牌時會遇到的牌卻差得多。',
    ],chart:chart('BTN 拿 A♠️Q🔷，盲位反推的範圍裡有哪些牌？',()=>byQueen.flatMap(([name,group])=>
      bothBlinds.map(([seat,id,jam])=>[seat+' '+name,afterShove('AsQd',id,jam,group)])),
      '固定 BTN 底牌，按 CO 全下和盲位反推的組數配對，排除撞牌。沒重建棄牌者的暗牌。QQ+ 包含 QQ、KK 和 AA。')},
    {title:'踢腳降成 J，還能不能贏這批大盲的牌？',paragraphs:[
      '先只看你和反推那一家。拿 AQo 對大盲約有 49% 權益，對小盲約有 37%。換成 A♠️Q♠️，兩個位置都能多拿約 3%。',
      '如果手上改成 A♠️J🔷，對大盲的 AJo 只剩五成。拿 AQo 時幾乎有四分之三。再看對方的 KQo，現在 K 和 Q 都有機會反超你。你仍領先，單挑權益卻降到約 60%。',
    ],chart:chart('只和反推的人攤牌，BTN 的三手 A 高各有多少權益？',compare(bigAces,(h,id,jam)=>versus(id,h,jam,'eq')),
      '按反推那一家的手牌加權，扣掉你拿走的牌。這次沒算 CO 的底牌，也沒有估計三人主池的結果。')},
    {title:'兩次都補 8bb，這三手牌各跟幾次？',paragraphs:[
      '大盲反推時，你的 A♠️Q🔷 約有 28% 跟。換成 A♠️Q♠️，這次每次都跟。若是小盲反推、大盲棄牌，兩手都棄。前面多出來的半個盲注，還不足以抵過對手範圍的差距。',
      '回到 A♠️Q🔷，把 Q🔷 換成 J🔷，兩邊都沒有任何一次跟注。你拿 AJo 對大盲有約 42% 單挑權益，甚至比 AQs 對小盲還高。大盲推時，要贏 13.5bb 主池還得打贏 CO。CO 拿 A9o 每次都推，河牌若能反超你和大盲，照樣能拿走主池。你若連大盲也輸了，就會出局。只憑單挑權益決定最後這筆跟注，會漏掉兩件事。',
    ],chart:chart('BTN 已經跟到 4bb，面對反推再跟 8bb 的頻率',compare(bigAces,(h,id,jam,last)=>rate(last,'C',h)),
      '每兩列固定一手 BTN 的底牌。大盲推到 12bb 會留下 4bb，小盲推到 14bb 有 2bb 退回。','call')},
    {title:'拿到 AQo，照著那 28% 跟，就比較賺嗎？',paragraphs:[
      '先看比較明確的決定。面對大盲，AQs 跟注比棄牌多約 0.395 的獎金 EV。面對小盲，同一手跟注卻少約 0.940。換成 AJo，兩次跟注都少超過 1。',
      'AQo 處在中間。大盲推時，原解雖然有約 28% 跟，跟注仍比棄牌少約 0.030。這個落差可能來自收斂誤差。想簡化，先記住 AQo 可以棄。小盲推時，跟注比棄牌少約 1.52，這次更值得小心。',
    ],chart:chart('BTN 最後一次跟注比當下棄牌多多少獎金 EV？',compare(bigAces,(h,id,jam,last)=>gap(last,h,'C','F')),
      '原本的 4bb 已經在底池裡。兩次都比較拿 8bb 留在場上，和把這 8bb 跟完的結果。',null,ev)},
    {title:'比較盲位之前，先看自己有幾次真的會平跟',paragraphs:[
      'CO 剛推 4bb，你拿 AQo，原解約 63% 跟注、37% 直接推。兩種都能打。先推的獎金 EV 卻只多約 0.00088，和頻率看起來的順序相反。這點差距可能來自收斂誤差。',
      '換成 AQs，四組裡只有約 0.034 組平跟，幾乎全部推。拿 AJo 又改成幾乎都跟。AJo 有約 11.96 組會先跟到 4bb，遠比 AQs 常見。',
      '如果換成 BTN 拿 99，對 BB 這段全下的單挑 equity 約有 49%，接近 AQo。可是 99 跟注比棄牌少約 0.381 GTOW EV，幾乎每次都棄牌。單挑勝率接近，還得看跟注後能從主池和邊池各拿回多少。'
    ],chart:chart('第一次面對 CO 全下，BTN 的三手牌各有多少組平跟？',()=>bigAces.map(h=>[h,handCombos(btn,h,'C')]),
      '只算你先跟到 4bb 的組數。要看你遇到反推後跟完的次數，還得知道盲位多常這樣打。','call',combos)},
  ],
  transfer:'大盲推時，拿 AJo 剩約 42% 單挑權益要棄。換成 99，對他有約 49%，就可以跟了嗎？',
  resolution:'原解 99 約 99.98% 棄牌。跟注比棄牌少約 0.381，剩下那一點跟注不值得照背。99 對大盲的單挑權益接近 AQo，讓這兩手打光的代價卻不同。',
  rule:'反推的人換了，先算未跟注的部分退給誰。再看原本壓著你的牌占多少，最後比較跟注和保留後手的 EV。'
};


const pushedAfterEight=afterEight+'-R14';
const blindLines=[['跟到 4',afterCall,pushedAfterCall],['加到 8',afterEight,pushedAfterEight]];
const blindCompare=(hands,read)=>()=>hands.flatMap(h=>blindLines.map(([label,...line])=>[
  h+' '+label,read(h,...line)
]));
const marginals=['55','KQo','A9o'];
const byFives=[['66 以上',['66','77','88','99','TT','JJ','QQ','KK','AA']],['AK',['AKs','AKo']],['AJo 或 KQo',['AJo','KQo']]];

const smallFives={
  id:'bubble-isolation-small-fives',title:'小盲拿 55，只跟 4bb 或加到 8bb，遇上大盲反推差在哪裡？',
  tags:[...tags,'55','14bb','KQo','A9o','邊池'],
  nodeIds:[pushedAfterCall,pushedAfterEight,afterCall,afterEight,sb,co],focus:'55',holding:'5h5d',pressurePreset:pressure(6),
  focusByNode:{[afterCall]:'88',[afterEight]:'88',[co]:'AKo'},
  intro:'千人賽剩 152 人。前四家棄牌，CO 推 4bb，BTN 棄牌。你在小盲有 14bb，拿 5❤️5🔷 跟到 4bb。大盲有 16bb，推到 14bb。你還能留下 10bb，或者跟完。',
  question:'重來一次，你先加到 8bb，大盲還是推到 14bb。這次只要再跟 6bb，能拿的主池和邊池卻一樣大。這麼便宜，55 還能棄牌嗎？',
  feedback:'還是要棄。你加到 8bb 以後，大盲少拿了一批 AJo、KQo 來推，留下來的手牌裡，比 55 大的口袋對卻占了一半以上。先算清楚這兩次能留下多少籌碼。',
  sections:[
    {title:'留下 10bb 和留下 6bb，最後爭的還是同一個底池',paragraphs:[
      '你只跟 4bb，大盲就得另外放 13bb 才能把你推到全下。現在桌上有 23bb，你得再放 10bb 才能跟完。如果改加到 8bb，大盲還是另外放 13bb，現在桌上已經有 27bb，你還要放 6bb。',
      '最後兩家各放 14bb，加上 CO 的 4bb 和前注，都是 33bb。主池 13bb，邊池 20bb。如果只算籌碼，第一手平均要拿回 10bb，第二手只要拿回 6bb。你先前多放的 4bb，現在已經不能撤回。',
      '試著只改最後這個動作。第一手你棄牌，爭 13bb 的只剩 CO 和大盲。第二手也棄牌，先前加注多放的 4bb 連同大盲對應的 4bb 成了 8bb 邊池。CO 贏了主池，大盲仍然會把這 8bb 拿走。',
    ],chart:chart('大盲推到 14bb，小盲最後一次跟注要花多少？',()=>blindLines.flatMap(([label,id])=>{
      const p=potData({id,calls:['SB']}),v=p.variants[p.initial];
      return [[label+' 再補',p.variants[0].refund.amount],[label+' 主池',v.pots[0].amount],[label+' 邊池',v.pots[1].amount]];
    }),'小盲跟完才有表中的主池和邊池。大盲起手有 16bb，最多放進 14bb。',null,'bb')},
    {title:'你加到 8bb，大盲還會拿 77、88 再推嗎？',paragraphs:[
      '你拿 5❤️5🔷，想知道對方會推幾手比你大的口袋對。你先平跟，大盲拿 77 約三成推，拿 88 只有約 3% 推。你改加到 8bb，他拿 77 約四成推，拿 88 卻變成約六成推。',
      '這是指定大盲底牌後才算的頻率。還沒問他如果拿 AJo、KQo 會怎麼做。你只跟 4bb，大盲拿 AJo 幾乎每次都推到 14bb，拿 KQo 也有約 68% 會推。你加到 8bb，AJo 根本不推，KQo 只剩約 9%。',
    ],chart:chart('小盲先跟或先加，大盲拿這手牌時有多常反推？',blindCompare(['77','88','AJo','KQo'],(h,id)=>rate(id,'R14',h)),
      '先看小盲跟到 4bb，再看小盲加到 8bb。原解加到 8bb 的分支很少用到，部分手牌雖然混合，EV 卻有明顯差距，頻率要保守解讀。','jam')},
    {title:'大盲把你推到全下，他有多常拿比 55 更大的對子？',paragraphs:[
      '先扣掉你手上兩張 5，還有 CO 可能拿走的牌。小盲先跟到 4bb，大盲的反推裡估計約 29% 是 66 以上的口袋對。先加到 8bb，這一群卻占約 59%。你對 88 或 QQ 單挑都只剩約 19% 權益。',
      '換看 AJo 和 KQo。兩手加起來從約 17% 降到不到 2%。對 AJo 單挑，你約有 54% 權益。對方留下不少壓著你的口袋對，卻少了這一批你原本有機會領先的兩張高牌。',
    ],chart:chart('固定小盲 5❤️5🔷，估計大盲反推時手裡有哪些牌？',()=>byFives.flatMap(([group,hands])=>
      blindLines.map(([label,id])=>[group+' '+label,afterShove('5h5d',id,'R14',hands)])),
      '按 CO 推、BB 再推的組數配對，排除三家互相衝突的底牌。沒有重建 BTN 或前四家棄掉的暗牌。')},
    {title:'如果只看邊池，先加到 8bb 是不是夠便宜？',paragraphs:[
      '先只對大盲的反推範圍估計單挑權益。你拿 55，先平跟約有 44%，先加到 8bb 剩約 34%。後者雖然低，拿 20bb 乘上 34% 還有 6.8bb，已經高過要再跟的 6bb。',
      '這筆帳有幾個限制。CO 拿 AKo 和 A5s 都會推。如果大盲手上也是 AK，CO 的 AKo 會拿走兩張能讓大盲中對的牌。若 CO 有 A5s，你要靠 5 中三條就只剩一張。這次只用兩家底牌估計權益，沒計入 CO 的牌，更沒有算你在三人主池能分到多少。',
      '就算知道了跟注後平均能拿回多少籌碼，還要考慮名次獎金。你若棄牌，手裡還有 6bb。跟注只要輸給大盲，兩個池都輸，人也出局。',
    ],chart:chart('只看你和大盲兩家，對他的反推範圍約有多少權益？',blindCompare(marginals,(h,id)=>versus(id,h,'R14','eq')),
      '每兩列只換小盲第一個動作。這裡只扣掉你的兩張牌，沒有計入 CO 的全下和其他玩家的棄牌。')},
    {title:'棄牌能留 10bb 或 6bb，55 哪次比較接近跟注？',paragraphs:[
      '你先跟 4bb，現在把 10bb 跟完，比棄牌少約 1.61 的獎金 EV。你先加到 8bb，這次把最後 6bb 跟完，比棄牌少約 0.90。原解兩次都棄牌。',
      '換成 KQo 和 A9o，這兩手也是兩次都棄。你先前放了 8bb，現在棄牌能留下 6bb。跟注再輸給大盲，就會出局。',
      '要看前一步怎麼打，再回到 CO 剛推的時候。55 平跟、加到 8bb、推滿各比棄牌多約 0.074、0.073、0.075。三個選項很接近。最後面對反推時，跟注和棄牌的差距反而大得多。',
    ],chart:chart('大盲推到 14bb，小盲再跟比棄牌多多少？',blindCompare(marginals,(h,id,last)=>gap(last,h,'C','F')),
      '每列只比較小盲最後這個決定。兩次棄牌保留的籌碼不同，不能把兩列的差額當成一開始加到 8bb 的好處。',null,ev)},
    {title:'那麼，誰讓小盲的跟注率升過一半？',paragraphs:[
      '你先跟到 4bb，遇上大盲推，原解只有大約兩成再跟。有明細的十八種牌裡，QQ、KK、AA 和 AKs 會跟完。拿 55、KQo、A9o 則都棄。',
      '先加到 8bb，後來跟到 14bb 的比例卻有約 56%。光 AKo 和 QQ 就有約 2.30 組，已占原本加到 8bb 的 5.08 組約四成半。這兩手都跟到底，還有 99、AKs、AQs 也會跟。你拿 55 仍然可以棄。',
      '這條路的十一種手牌明細只有約 4.97 組。33、66、AJo、AQo、KK 原本加到 8bb 的約 0.11 組沒有後續明細。只拿有資料的牌重算得到 56.02%，與整體的 55.56% 接近，仍然不能把缺的手牌當成棄牌。',
      '小盲的 99 約有 0.23 組先加到 8bb。大盲推回來，這批 99 幾乎每次都跟，跟注比棄牌多約 0.39 GTOW EV。99 第一步沒有平跟到 4bb，無法據此判斷先平跟再遇到全下時的打法。'
    ],chart:chart('先跟或先加，大盲推到 14bb 時，小盲整體跟注多少？',()=>blindLines.map(([label,id,last])=>[label,rate(last,'C')]),
      '兩列各用小盲走到這次決定的全部手牌當分母。先加到 8bb 的牌本來就很少，不能照這個比例替每種底牌分配動作。','call')},
  ],
  transfer:'如果你把 55 換成 99，也先加到 8bb，最後這筆 6bb 呢？',
  resolution:'99 有約 0.23 組會先加到 8bb。大盲反推，這批 99 約 99.73% 跟到底，跟比棄多約 0.39。回頭看第一個決定，99 並沒有平跟 4bb，不能再替它補一個平跟後的答案。',
  rule:'先算現在還能留下多少，再回頭檢查多放籌碼會讓對手少推哪一群牌。遇到反推，已經放進去的部分無法退回，不必為了它把後手跟完。'
};

export const bubbleIsolationReturns=[buttonQueen,smallFives];
