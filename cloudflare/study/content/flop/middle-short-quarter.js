import nodes from '../../data.js';
import {riverData} from '../../river-study.js';
import {riverStats} from '../../river-display.js';
import {chart} from '../../lesson-chart.js';
import {gap,handEV} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {boards} from './small-depth-study.js';
import {caller,count,opening,range,round,versus} from './short-report-study.js';
import {middleLesson,versusBlind} from './middle-short-study.js';

const queen=versusBlind(25,'HJ','broad','ip');
const price=versusBlind(25,'LJ','gap1','ip');
const shallower=[10,12,14,17,20].map(d=>({...queen,depth:d}));
const positions=['UTG+1','LJ','HJ'].map(opener=>({...price,opener}));
const big=caller(queen),kings=['KQo','KQs'],nines=['T9s','A9o'];
const jam='br-'+big+'-RAI',three='br-'+big+'-R7.6',last=three+'-RAI';
const depths=read=>[...shallower,queen].map(m=>[m.depth+'bb',read(m)]);
const versusJam=h=>opposition(nodes[jam],h);
const response=h=>opposition(nodes[three],h);
function matching(h,code,hand){
  const branch=versusJam(h).find(r=>r.code===code);
  return round(branch.kept.find(r=>r.name===hand).w);
}

const eight={
  board:'9d7h6h8c',seats:['BB','LJ'],hands:[['Ts9s','Ad9s'],['Ac9h','JcTc','7s7c','AhKh']],initial:'Th'
};
function againstSet(){
  const results=riverData(eight).games.map(row=>riverStats(row[2]));
  return ['獨贏','平分'].flatMap((label,i)=>results.map((record,j)=>[nines[j]+' '+label,record[i]]));
}

export const shortPrices=[
  middleLesson('queen',queen,'KQo',{
    also:shallower,extra:[jam],tags:['KQo','KQs','反推','阻擋','KQ8','AQ8'],
    focusByNode:{[jam]:'KQs',...Object.fromEntries([...shallower,queen].map(m=>[opening(m),'AA']))},
    title:'大盲拿 KQ，10bb 推同花，25bb 怎麼換成不同花才推？',
    aim:'沿著 HJ 的開池深度，從 10bb 比較到 25bb，分開比較 KQ 的阻擋效應、被跟注時的權益和平跟價值',
    holding:'KsQd',
    intro:'8 人桌，棄牌到 HJ。他開一個小尺寸，後面都棄牌，輪到你行動。你在大盲拿 K♠️Q🔷。短碼能直接推，深一點就跟進去打翻牌，這樣記可以嗎？',
    question:'把大盲的 Q🔷 換成 Q♠️。明明被跟注時 KQs 通常更有勝算，為什麼反而比較常只跟？',
    feedback:'先把 HJ 直接推的牌移開。看完對手帶來哪些牌，再回到大盲自己有哪些選擇。',
    sections:[
      {title:'同樣是 HJ 開池，開池的頻率差了三十倍',paragraphs:[
        '10bb 的時候，輪到 HJ 才開池，入池的牌大多直接推。假設有一百次棄牌到 HJ，只有不到一次會加到 2bb，另外約二十六次直接全下。',
        '到了 17bb，有二十二次左右加到 2bb，直接推降到兩次多。25bb 這桌，開池改加到 2.1bb，已經看不到直接推。現在你看到小尺寸，面對的就是幾乎整個開池範圍。',
        '所以從 10bb 換成 25bb，大盲全下要冒的風險確實高了，可是對手能拿來開池、遇到全下再放棄的牌也多了。這兩件事會往不同方向拉。'
      ],chart:chart('棄牌到 HJ，有多常用非全下尺寸開池？',()=>depths(m=>
        rate(opening(m),m.depth===25?'R2.1':'R2')),
      '每列都用輪到 HJ 的全部牌當分母，沒有把他直接全下的牌算進去。','raise','%',2)},
      {title:'12bb 推得最多，14bb 又全部跟',paragraphs:[
        '現在固定 HJ 已經開池，大盲拿 KQo。10bb 都跟，12bb 約四次推三次，14bb 又全部改跟。到了 17bb，跟和推再度混在一起。',
        '看一下 12bb 和 14bb。12bb 跟和推的 EV 都是 1.028bb。14bb 平跟增加到 1.223bb，推也增加到 1.126bb。推已經比原本多賺將近 0.1bb，為什麼不推了？因為跟多賺的接近 0.2bb。'
      ],chart:chart('大盲拿 KQo 面對 HJ 開池，幾成全下？',()=>depths(m=>rate(caller(m),'RAI','KQo')),
        '只看這六個深度，反推頻率沒有沿著同一個方向變。圖裡的其餘部分都是平跟。','jam','%',1)},
      {title:'換成 KQs，翻前反而很少推了',paragraphs:[
        '同樣六桌，改看 KQs。10bb 全部直接推，12bb 已經有 99.5% 平跟。從 14bb 開始，這幾桌都是跟。',
        '10bb 對上那個很窄的開池範圍，KQs 推比跟多賺 0.038bb，KQo 推卻少賺 0.021bb。兩個決定看起來剛好相反，原因只是多了同花，推增加的價值比跟多一點。'
      ],chart:chart('大盲拿 KQs，面對相同的 HJ 開池',()=>depths(m=>rate(caller(m),'RAI','KQs')),
        '12bb 的 0.5% 和完全不推，實戰上差距很小。先抓 10bb 和後面幾桌的差別。','jam','%',1)},
      {title:'到了 25bb，同花多賺的錢跑到哪裡？',paragraphs:[
        '25bb 這桌，KQo 推和跟只差 0.001bb，可能落在收斂或顯示精度的誤差裡。實際有約一半會推。換成 KQs，推多賺 0.545bb，跟卻多賺 0.603bb。',
        '跟完底池是 5.7bb，後手還有 22.9bb，約四倍底池。KQs 可以在翻牌看到兩張同花色，還有九張同花可以追。就算只發一張同花色，也能在中對的同時多留一條後門花的路。這些牌遇到下注有更多繼續的機會。推了也會受益，只是原解裡，這次平跟增加的 EV 更大。'
      ],chart:chart('25bb，大盲這兩手牌推和跟分別能賺多少？',()=>kings.flatMap(h=>[
        [h+' 跟',handEV(big,h,'C')],[h+' 推',handEV(big,h,'RAI')]
      ]),'兩種 KQ 也都可以再加到 7.6bb，EV 各是 1.308bb、1.933bb，都低於平跟。',['call','jam','call','jam'],'bb',1)},
      {title:'同樣拿走一張 K、一張 Q，擋到的牌一樣嗎？',paragraphs:[
        '假設大盲推了。HJ 拿 KQs 會跟注全下，拿 KQo 會棄牌。你拿 K♠️Q🔷，擋去黑桃和方塊兩種同花 KQ，對手只剩紅心、梅花兩組 KQ 能跟注全下。',
        '換成 K♠️Q♠️，只擋掉黑桃這一種。對手多了一組 K🔷Q🔷 可以跟注全下。剩下三張 K 乘三張 Q，還是九組 KQ，所以會棄牌的 KQ 就少了一組。'
      ],chart:chart('大盲拿 KQ 推，HJ 還剩幾組 KQ 會跟注全下、幾組會棄牌？',()=>[
        ...kings.map(h=>[h+' 對跟注全下',matching(h,'C','KQs')]),
        ...kings.map(h=>[h+' 對棄牌',matching(h,'F','KQo')])
      ],'圖上的手牌是大盲拿的。只算對方同樣拿到 KQ 的部分。',['call','call','fold','fold'],' 組',1)},
      {title:'多擋一組跟注全下，影響有多大？',paragraphs:[
        '再把 HJ 其他開到 2.1bb 的牌放回去。移掉大盲兩張牌之後，還有約 328 組。KQo 比 KQs 多擋一組跟注全下，換算只多拿到約 0.3% 的棄牌。',
        '真的被跟注時，KQs 的攤牌權益卻比 KQo 高約 3.3%。底池 51.5bb，被跟注的那一次就多分約 1.69bb。KQo 比較常讓對手棄牌，不代表推的 EV 比 KQs 高。'
      ],chart:chart('按 HJ 跟注全下表估計，對手多常棄牌？被跟注時大盲能分多少？',()=>[
        ...kings.map(h=>[h+' 對手棄牌',round(100*versusJam(h)[0].share)]),
        ...kings.map(h=>[h+' 被跟注',round(100*versusJam(h)[1].eq)])
      ],'估算只處理手牌阻擋，沒有還原前面玩家棄牌的影響。完整決定還要回頭比平跟的 EV。',['fold','fold',null,null],'%',1)},
      {title:'翻牌剛好出 K 和 Q，還剩幾組兩對？',paragraphs:[
        '假設這次你選擇平跟，翻牌 K❤️Q❤️8🔷。這一桌的 KQs 翻前全部跟注，扣掉紅心，還有三組。KQo 原本十二組，先移除 K❤️ 或 Q❤️，剩下六組。',
        '這六組裡面，只有 53.6% 會平跟到翻牌。換算剩 3.216 組，和 KQs 幾乎一樣多。假如只用原本十二組和四組來想，會把大盲的兩對算得太多。',
        '換成 A❤️Q❤️8🔷，K❤️ 回來了，但 Q❤️ 還在桌上。多出的三種配法都是不同花，乘上平跟率又多了約 1.6 組。這一次全部都是中對。'
      ],chart:chart('大盲的兩種 KQ，發出公共牌後還各剩幾組？',()=>['KQs','KQo'].flatMap(h=>
        boards(queen).map(({label,board})=>[h+' '+label,count(range(queen,'BB',board),r=>r.hand===h)])),
      '這是按翻前平跟率加權後的組合數。還沒指定大盲是哪兩張牌。',null,' 組',2)},
      {title:'在兩張牌面上等得到 HJ 下注嗎？',paragraphs:[
        '把大盲底牌翻開，拿 K♠️Q🔷。對 HJ 翻前的開池範圍直接攤牌，KQ8 能分八成四，AQ8 只剩五成七。換成 K🔷Q🔷，兩次都多了後門花。多的這一點，還是比不上兩對變中對的差別。',
        '如果大盲過牌，HJ 反而比較常在 AQ8 上下注。自己拿 KQ 最希望向較弱牌拿價值的那次，對方有將近四成會 check back。等他更願意打了，手上的 KQ 卻已經輸給每一手 A。'
      ],chart:chart('前四列看大盲直接攤牌的權益，後兩列看大盲過牌後的 HJ 下注頻率',()=>[
        ...versus(queen,'HJ',[['K♠️Q🔷','KsQd'],['K🔷Q🔷','KdQd']]),
        ...boards(queen).map(r=>['HJ '+r.label,r.bet])
      ],'攤牌權益排除手牌和公共牌後加權。下注頻率來自整個範圍，不能當成你拿 KQ 時對手的精確下注頻率。',[null,null,null,null,'raise','raise'],'%',1)}
    ],
    transfer:'有人在大盲拿 KQo 都跟、KQs 也都跟。25bb 的 K❤️Q❤️8🔷 上，他比剛才多幾組兩對？',
    resolution:'KQs 一樣三組。KQo 從 3.216 組增加到六組，約多 2.8 組兩對。少推的 offsuit broadway，到了翻牌會改變對手能碰到多少強牌。',
    rule:'先比一手牌推和跟各值多少，再比較同花、不同花。最後把沒有推的那一部分按花色帶到翻牌。'
  }),
  middleLesson('price',price,'T9s',{
    also:[positions[0],positions[2]],extra:[three,last],tags:['T9s','A9o','JTs','3bet','4bet','764','976'],
    focusByNode:{[opening(price)]:'JTs',[three]:'AKo',[last]:'T9s'},
    title:'25bb，大盲拿 T9s 和 A9o 都能 3bet 到 7.6bb，被推哪一手要跟？',
    aim:'把拿 9 的兩手牌一路算到是否跟注全下，找出 A high 為什麼反而棄牌，再回到平跟那條線',
    holding:'Ts9s',
    intro:'8 人桌，每人 25bb。LJ 加到 2.1bb，後面都棄牌，輪到你行動。你在大盲拿 T♠️9♠️，跟。下一手換成 HJ 開到 2.1bb，你又拿到 T9s，這次加到 7.6bb。對手直接推，只有 T high，真的能再補 17.4bb 嗎？',
    question:'把 T♠️ 換成 A🔷，現在有一張 A，還能擋到對方的 AK、AQ。哪一手比較適合跟注全下？',
    feedback:'先看看這兩手有多常走到這裡。走到以後，只跟 HJ 真正會推的牌比。',
    sections:[
      {title:'先確定加注的人在哪裡',paragraphs:[
        '三桌都有人開到 2.1bb，後面只剩大盲。先看 JTs。遇到 UTG+1 開池，還有約一半會平跟。開池方往後移到 LJ、HJ，這手牌已經都拿去再加注了。',
        '換成 T9s。對 UTG+1、LJ 全部都跟，到了 HJ 才剩不到兩成跟。同樣是同花連張，遇到 LJ 時 JTs 已經全部加回去，T9s 還要等對手再往後移一格。'
      ],chart:chart('大盲拿同花連張，面對不同位置開池，有幾成平跟？',()=>['T9s','JTs'].flatMap(h=>
        positions.map(m=>[m.opener+' '+h,rate(caller(m),'C',h)])),
      '大盲這兩手都沒有棄牌。少掉的平跟，有時去了非全下 3bet，有時直接推。','call','%',1)},
      {title:'對 HJ 的 T9s 有三種選擇',paragraphs:[
        '固定 HJ 開池，T9s 約有一半直接推，約四分之一加到 7.6bb，剩下跟。A9o 則大多平跟，只有約二十次裡的一次會加到 7.6bb。',
        '有趣的是，T9s 的三個選擇，原解顯示的 EV 都是 0.931bb。A9o 也一樣接近，三個都是 0.891bb。頻率差得很遠，單看同一手牌卻很難分出哪一種打法賺得比較多。'
      ],chart:chart('遇到 HJ 開池，大盲怎麼分配這兩手牌？',()=>nines.flatMap(h=>[
        [h+' 跟',rate(big,'C',h)],[h+' 加到 7.6',rate(big,'R7.6',h)],[h+' 全下',rate(big,'RAI',h)]
      ]),'三個選擇都很接近時，先不用把小數點後的混合比例當成實戰目標。',['call','raise','jam','call','raise','jam'],'%',1)},
      {title:'有一張 A 的好處，先出現在對手還沒推的時候',paragraphs:[
        '大盲都加到 7.6bb。假設已經知道自己的兩張牌，用 HJ 開池又遇到這個尺寸的回應表，把有衝突的組合扣掉。拿 T9s，AKo 和 AQo 各有十二組可以推。拿 A9o，各少了三組。',
        '放回整個回應範圍，A9o 比 T9s 多得到約 3% 的棄牌，遇到全下的機會也少了約 2%。這是拿到 A 的第一個好處。'
      ],chart:chart('大盲加到 7.6bb，估計 HJ 有多常棄牌或全下？',()=>[
        ...nines.map(h=>[h+' 對手棄牌',round(100*response(h)[0].share)]),
        ...nines.map(h=>[h+' 對手全下',round(100*response(h)[2].share)])
      ],'其餘是平跟。估計用兩張底牌移除組合，沒有還原前面玩家棄牌的影響。',['fold','fold','jam','jam'],'%',1)},
      {title:'現在對手已經全下，還要補多少？',paragraphs:[
        '原本的大盲也算在加到 7.6bb 裡。跟注全下到 25bb，還要補 17.4bb。兩個人各放 25bb，加上小盲和前注，最後底池 51.5bb。用還要補的籌碼除以最後底池，需要約 33.8% 權益。',
        '只留下 HJ 真的推的牌，按每一手在這條線剩幾組來加權。T9s 約有 37%，過了門檻。A9o 約有 33%，反而差了一點。'
      ],chart:chart('大盲補到 25bb，需要多少權益？兩手牌各有多少？',()=>[
        ['跟注門檻',round(100*17.4/51.5)],...nines.map(h=>[h,round(100*response(h)[2].eq)])
      ],'現在對手已經推了，前面讓他多棄牌的那幾次，不能再拿來補這次跟注差的權益。',null,'%',1)},
      {title:'同樣被 AK 推，哪張牌算真的能追？',paragraphs:[
        '對手拿 AKo。A9o 補 A，對方同樣有一對 A，踢腳還比你大。T9s 補 T 或 9，卻都可能反超。還有順子、同花可以追。光這一手對打，兩邊就差了將近 15%。',
        '不過把對方換成 QQ，一對 T 或 9 都還不夠，A9o 補到 A 就有機會反超。再換成 A4s，這次換成 A9o 用踢腳贏。不能把所有推都當成 AK。'
      ],chart:chart('對手分別拿 AKo、QQ、A4s 時，大盲能分多少？',()=>['AKo','QQ','A4s'].flatMap(v=>
        nines.map(h=>[h+' 對 '+v,round(100*response(h)[2].kept.find(r=>r.name===v).eq)])),
      '重要的是每種對手有幾組。AKo、AQo 對 T9s 就有二十四組，A4s 在這條線只剩三組多。',null,'%',1)},
      {title:'原解最後怎麼選？',paragraphs:[
        '回到已經加到 7.6bb、面對全下的決定。原解的 T9s 全部跟注，比棄牌多賺約 1.4bb。A9o 全部棄牌，如果硬跟會少賺約 0.47bb。',
        '這裡剛好可以看到兩個不同用途。T9s 加小之後，被推還能跟。A9o 加小可以利用 A 阻擋一部分跟注組合，真被推，卻還是把牌放掉。A9o 也有自己先全下的時候，那時候能先讓對方棄牌，價格和現在又不同。'
      ],chart:chart('面對 HJ 全下，照原解選比另一個選項多賺多少？',()=>[
        ['T9s 跟',gap(last,'T9s','C','F')],['A9o 棄牌',gap(last,'A9o','F','C')]
      ],'圖裡只比較大盲已經加到 7.6bb 之後的兩個選項。',['call','fold'],'bb',1)},
      {title:'回到第一手，LJ 開池，你平跟',paragraphs:[
        'T9s 對 LJ 都跟，A9o 有 88% 跟。現在兩種牌都有機會在 5.7bb 的底池看到翻牌。假設你先過牌，LJ 在 7❤️6❤️4🔷 只打四成多，換成 9🔷7❤️6❤️ 增加到六成。',
        'UTG+1 開池也有類似的變化。先確認這兩張翻牌的整體方向，再問大盲的 T9 和 A9 各自在追什麼。'
      ],chart:chart('大盲過牌，開池方在兩張紅心的低張面有多常下注？',()=>positions.slice(0,2).flatMap(m=>
        boards(m).map(r=>[m.opener+' '+r.label,r.bet])),
      '這裡只看大盲翻前平跟的牌。已經 3bet 到 7.6bb 的那些組合，不會出現在這個單加注底池。','raise','%',1)},
      {title:'同樣中一對 9，踢腳大的怎麼反而落後？',paragraphs:[
        '拿 T♠️9♠️ 和 A🔷9♠️，分別對上 LJ 開到 2.1bb 的範圍，移掉公共牌和手牌，把轉河牌都跑完。764 上還是 A 高的權益比較多。換成 976，兩手都中頂對，反而換 T9 領先。',
        '如果大盲是 T♠️9♠️，LJ 剛好拿 A☘️9❤️，當然是 LJ 用踢腳領先。但是分別拿這兩種頂對去跟 LJ 打，還有很多時候會遇到超對、暗三條或順子。看看轉牌來一張 8，兩種手牌的差別在哪裡。'
      ],chart:chart('大盲分別拿這兩手牌，對 LJ 的翻前開池範圍能分多少？',()=>versus(price,'LJ',[
        ['T♠️9♠️','Ts9s'],['A🔷9♠️','Ad9s']
      ]),'兩手牌都和 LJ 完整的開池範圍比較，還沒考慮翻牌下注會篩掉哪些牌。',null,'%',1)},
      {title:'轉牌 8☘️，河牌補 5 還能獨贏嗎？',paragraphs:[
        '假設 LJ 拿 7♠️7☘️。你拿 A🔷9♠️，河牌補 T 或 5，公共牌自己就成順。總共八張能平分，沒有一張能獨贏。拿 T♠️9♠️，你在轉牌就有十高順，河牌補 5 還是你贏。',
        '換成對方拿 J☘️T☘️，轉牌他有更大的順。T9 還能靠三張 J 平分，A9 連平分的機會都沒有。這才是這張牌面上，T 當踢腳時比 A 多出來的用途。'
      ],chart:chart('轉牌 9🔷7❤️6❤️8☘️，對上 77，各有幾張河牌能贏或平分？',againstSet,
        '下方先換大盲的 T9 和 A9，再把 LJ 從 77 換成 JT。每組都剩四十四張合法河牌。',null,' 張',1),riverStudy:eight}
    ],
    transfer:'下一次拿 A9o 加到 7.6bb，對方推了，還能用自己擋到很多 AK 當跟注理由嗎？',
    resolution:'先算要補的價格，再看剩下會推的 AK、AQ、小對和同花 A 各有幾組。A 可以讓對方比較少推，但仍然會遇到很多踢腳比自己大的 A。',
    rule:'翻前先分開算對手推之前和推之後。平跟看到翻牌，再問踢腳除了比大小，還能不能幫你追成更大的牌。'
  })
];
