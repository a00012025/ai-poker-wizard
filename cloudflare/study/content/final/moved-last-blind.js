import {priceToContinue} from '../../approach-returns.js';
import nodes from '../../data.js';
import {handCombos} from '../../frequency.js';
import {potData} from '../../pot-study.js';
import {comboWeight,rate} from '../../third-weights.js';
import {byHand,callEV,round} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {combos,ev} from './seat-evidence.js';
import {answer,calls,choose,kept,offered,share} from './moved-reply-evidence.js';

const open='f17469-CO',big='return-17469-CO-R12-F-F-R13';
const short='return-17312-CO-R12-F-R13',small=short+'-F';
const examples=['A9o','A9s','ATo','AKo','A5o','22','T9s'];
const aces=(read)=>()=>byHand(examples,h=>read(big,h));

export const lastAce=answer('last-ace','As9d',17469,[big],null,'call',
['13bb','A9s','ATo','AKo','22','T9s','AA','跟注全下'],{
  others:[open],
  title:'CO 已經放了 12bb，拿 A9o 還有機會棄掉最後 1bb 嗎？',
  intro:'千人賽決賽桌剩八人。你在 CO 有 13bb，拿 A♠️9🔷 開到 12bb。BTN 和小盲棄牌，大盲有 16bb，把你推到全下。底池已經有 26.5bb，你只要補 1bb。',
  question:'原解裡，CO 遇到這次全下，超過 99% 會跟。拿 A9o 就能閉著眼睛跟嗎？',
  feedback:'A9o 只跟約一半。三十九種開到 12bb 的牌裡，另外三十八種每次都跟。先找出這十二組 A9o 到哪裡去了，再算剩下來的幾組有什麼贏法。',
  sections:[
    step('拿到 A9o，你多半只會開到 2bb',[
      '從 UTG 到大盲，八家有 17、14、12、18、13、11、19、16bb。前四家都棄牌。你比身後的 BTN 多 2bb，兩盲都比你深。拿 A9o 約 96.7% 開到 2bb，約 3.04% 開到 12bb，另外 0.26% 直接推。',
      '換成 A9s，開到 12bb 已經接近三成。T9s 更常把十二個大盲放進去，十次約有八次。兩手都帶 9，走到今天這個決定的機會差很多。',
    ],'CO 第一次行動，這幾手有多常開到 12bb？',
    aces((_,h)=>rate(open,'R12',h)),
    '開到 2bb 和推滿 13bb 都不會走到今天這個問題。','%','raise'),
    step('大盲推回來時，十二組 A9o 只剩不到半組',[
      'A9o 有十二種花色搭配。乘上剛才的 3.04%，開到 12bb 的只有 0.3648 組。A9s 只有四種花色搭配，乘上 28.66%，還有約 1.15 組。',
      '把 CO 會開到 12bb 的三十九種手牌全部加起來，約有 78.60 組。就算 A9o 有一半棄牌，0.18 組占這個範圍也才約 0.23%。',
    ],'CO 開到 12bb 的範圍裡，各有幾組？',
    aces((_,h)=>handCombos(open,h,'R12')),
    '這是 CO 自己的範圍，尚未指定大盲底牌。不能把 A9o 當成三十九種牌裡的三十九分之一。',combos,'raise'),
    step('你手上的 A 擋掉一半 AA，怎麼對面還是 AA？',[
      '大盲面對 12bb，拿 KK、QQ 和 AKo 都只跟。加到 13bb 的幾乎只有六組 AA，還有極少的 AJs 和 ATs。大盲這麼打的時候，輸了自己還有 3bb。',
      '你拿走一張 A，對面 AA 剩三組。另兩手合計只剩 0.0006 組。想擋掉 AA 很合理，可是現在已經看到對手推了。拿掉三組 AA 之後，剩下的牌裡仍有約 99.98% 是 AA。',
    ],'大盲推到 13bb，看到 CO 的 A9o 前後剩幾組？',
    ()=>{
      const n=nodes[nodes[big].parent],i=n.actions.findIndex(a=>a.code==='R13');
      const hands=['AA','AJs','ATs'];
      return [
        ...byHand(hands,h=>+comboWeight(h,n.hands[h],i).toFixed(4)),
        ...hands.map(h=>['扣牌後 '+h,+offered(big,'A9o').kept.find(k=>k.name===h).w.toFixed(4)]),
      ];
    },'這裡多留兩位小數，才能看見兩手極少推的同花 A。',combos,'jam'),
    step('碰上 AA，配到 A 反而讓對方成三條',[
      '你拿 A♠️9🔷，大盲拿 A❤️A☘️。翻牌只來一張 9，你的一對 9 仍落後。發出最後一張 A，對方還有三條。把你的牌改成 A♠️9♠️，遇到 K♠️7♠️3♠️ 就已經是同花。原來的 A♠️9🔷 還要再等一張黑桃。',
      '換成 ATo，公共牌只要有 K、Q、J，就能同時用上 A 和 T 湊成 A 高順。A5o 遇到 2、3、4 也能同時用上兩張底牌。A9o 沒有這種順子。',
      '對這個幾乎全是 AA 的範圍，ATo 和 A5o 都比 AKo 多一點權益。換成 T9s，你又多了靠兩張不同點數的底牌湊兩對、三條或順子的機會。',
    ],'CO 對大盲這次全下的單挑權益',
    aces(share),
    '按大盲推進來的組數加權，扣掉 CO 的底牌，平手算一半。沒有推估前面各家棄掉了哪些牌。','%'),
    step('只算籌碼，這一盲連 A9o 都值得補',[
      '你補完，兩家各出 13bb，另有小盲的 0.5bb 和前注 1bb，合計 27.5bb。1 除以 27.5，約 3.64% 權益就能在籌碼上打平。',
      'A9o 約有 6.19% 權益，乘上 27.5bb 再扣 1bb，跟比棄約多 0.70bb。A9s 已經多約 2.17bb。先前投的 12bb，不管跟或棄都不能再扣一次。',
    ],'固定大盲照決賽桌的打法推，試算 CO 跟比棄多幾個大盲',
    aces((id,h)=>{
      const {cost,final}=priceToContinue(nodes[id]);
      return round(final*offered(id,h).eq-cost);
    }),
    '這是沿用同一個對手範圍的單挑試算。改成只追求籌碼，雙方一開始的打法也可能跟著改。','bb'),
    step('留下 1bb 和拿第八名，差距要看獎金',[
      '如果現在棄牌，你剩 1bb，還有機會打下一手。跟輸就拿第八名。即使只有一個大盲，那點繼續往前爬的機會也要計價。',
      '看原解同一手跟注減棄牌的獎金 EV。A9o 約少 0.016，AKo 多約 0.130，A9s 多約 0.702。三手在上一張圖都賺籌碼，這一張只有 A9o 略低於零。',
    ],'回到這張決賽桌，CO 跟注相對棄牌的獎金 EV',
    aces(callEV),
    '這一圖的單位是獎金 EV。前圖的 0.70bb 不能和這裡的差額互減。',ev),
    step('真正要帶走的是 A9o 在哪裡接近打平',[
      '這一手的獎金 EV 差距很小，原解約 50.22% 跟。這麼少走到的分支，混合比例可能受收斂影響。很難從這個數字判定每兩次就非得棄掉一次。',
      '你更常碰到的是 A9o 開到 2bb，大盲推到 13bb。那時要補的是 11bb，對手推進來的牌也換了。只有這裡先開到 12bb，才有拿一個大盲跟幾乎全是 AA 的問題。',
    ],'已經開到 12bb，CO 各手面對 13bb 的跟注率',
    aces(calls),
    '把 0.3648 組乘上 49.78% 棄牌，約 0.18 組。這就解釋了整體跟注率怎麼還能高達 99.77%。','%','call'),
  ],
  transfer:'對手若也常拿 KK 推回來，你拿 A9o 還是這麼怕翻牌發 A 嗎？',
  resolution:'碰上 KK，一張 A 就有機會讓你反超。你的 9 也沒擋到他的 K。下一桌真的有一部分 KK 會加到 13bb，看看這一盲變得多值得跟。',
  rule:'面對極窄的全下，先看扣完底牌還剩哪些對手，再看你的兩張牌能怎麼贏。最後才把棄牌保留的籌碼和跟輸出局一起算。',
});

const pairs=['AA','KK','QQ','AKo','AKs','AQs'];
const against=['A9o','A9s','AKo','A5o','22','T9s'];
const both=(hands,read)=>choose([big,small],['大盲加注','小盲加注'],hands,read);

const sidePot={
  id:'ft-17312-CO-SB-R12',calls:['BB','CO'],holdings:{CO:'2d2c',SB:'KsKh',BB:'AhAc'},
  boards:['7h5d3s9cTd','7h5d3s9c2s','7h5d3s9cKd'],
};

export const lastKings=answer('last-kings','KsKd',17312,[short,small,big],null,'call',
['7bb','13bb','CO','AA','A9o','AKo','主池','邊池'],{
  others:['f17312-CO'],
  focusByNode:{[small]:'A9o',[big]:'A9o','f17312-CO':'A9o'},
  title:'小盲加到 13bb，大盲只剩 7bb，拿 KK 還能跟嗎？',
  intro:'千人賽決賽桌剩八人，CO 有 13bb，開到 12bb。BTN 棄牌，小盲有 14bb，加到 13bb。你在大盲只有 7bb，拿 K♠️K🔷。兩個人都已經放了比你更多的籌碼。',
  question:'底池有 27bb。你從大盲再補 6bb，能不能用 6 除以 33 當作跟注的價格？',
  feedback:'你最多只能爭 22bb。算清楚這一池，再看看小盲的牌，就知道為什麼連 KK 都棄。等你棄牌，換 CO 拿 A9o，同樣面對這個小盲，他卻每次都跟。',
  sections:[
    {...step('CO 不管跟或棄，你都只能爭三份 7bb',[
      '這桌從 UTG 到大盲有 11、8、6、9、13、12、14、7bb。假設你補 6bb 跟到底。前注 1bb，加上三家各 7bb，主池 22bb。你按籌碼打平要約 27.27% 權益。',
      '如果 CO 棄牌，他和小盲從第八到第十二個大盲，各出了 5bb。這 10bb 只有小盲能拿。小盲再多投的第十三個大盲沒人跟，退回給他。',
      '如果 CO 也補最後 1bb，兩人各比你多投 6bb，邊池變 12bb。假設你拿 AA、小盲 KK、CO 22，公共牌是 7❤️5🔷3♠️9☘️T🔷，你拿 22bb，小盲拿 12bb。你贏了所有人，也拿不到邊池。',
      '試著把河牌換成 2♠️。這次 CO 靠三條 2 把兩池都拿走。再把 CO 改成棄牌，同樣的五張公共牌，看看他已經投的 12bb 會分給誰。',
    ],'先假設大盲跟注，再分開算 CO 棄牌和跟注的兩種結果',
    ()=>{
      const {variants}=potData(sidePot),scenarios=[variants[1],variants[3]];
      return ['主池','邊池','退回小盲'].flatMap((label,k)=>scenarios.map(({pots,refund},i)=>[
        (i?'CO 跟 ':'CO 棄 ')+label,k<2?pots[k].amount:refund?.amount??0,
      ]));
    },'這是兩種底池試算。沒有假定 CO 在大盲跟注後，一定會拿 22 跟進來。','bb'),potStudy:sidePot},
    step('拿 KK，把小盲最想遇到的牌擋掉了',[
      '小盲加到 13bb 的範圍裡，只有六組 AA 和約 1.01 組 KK。你拿 K♠️K🔷，他只剩 K❤️K☘️ 一種 KK，還得乘上他用這手加注的頻率，剩約 0.17 組。六組 AA 卻一組也沒少。',
      '如果改拿 AA，他的 AA 只剩一組，KK 還有約 1.01 組。你有一半左右的機會遇到那手被你大幅領先的口袋對。這裡先只看小盲，還沒扣 CO 的牌。',
    ],'固定大盲的兩張底牌，小盲全下還有幾組 AA、KK？',
    ()=>pairs.slice(0,4).flatMap(h=>['AA','KK'].map(k=>[h+' 對 '+k,kept(short,h,k)])),
    '小盲有 14bb，但兩個對手最深只有 13bb。加到 13bb 就夠了。',combos,'jam'),
    step('只對小盲，KK 就只剩不到兩成',[
      '先暫時把 CO 的牌放在一旁。只算大盲這手 KK 對小盲加注範圍的權益，約 18.86%。QQ 約 18.37%，兩手差不到 1%。再看 AKo，雖然擋掉三組 AA，自己對剩下的 AA 和 KK 卻更難贏。',
      '剛才算出的 27.27% 是你要從主池分回來的比例。這張單挑圖只能解釋小盲有多強。CO 也可能跟，你還得贏過第三家才能獨拿主池。',
    ],'暫時只和小盲單挑，大盲這六手的權益',
    ()=>byHand(pairs,h=>share(short,h)),
    '只扣大盲的兩張牌，平手算一半。這份試算沒有模擬 CO 的決定和三人攤牌。','%'),
    step('這裡真正能跟的大盲，只有六組 AA',[
      '回到原來的八人桌，大盲棄牌還有 6bb，和 LJ 一樣短。跟輸可能直接拿第八名。KK 跟比棄少約 4.76 個獎金 EV 單位，QQ 少約 4.85。連最接近 AA 的口袋對都離跟注很遠。',
      '原解只有 AA 跟，跟比棄多約 2.12。全部一千三百二十六組裡，六組 AA 約占 0.45%。這是大盲自己的策略，還沒指定小盲和 CO 的底牌。',
    ],'面對兩家已經投入的籌碼，大盲補 6bb 相對棄牌的獎金 EV',
    ()=>byHand(pairs,h=>callEV(short,h)),
    '輪到大盲決定時，CO 還沒表態。圖上用這個決定的原解。',ev),
    step('等大盲棄牌，換 CO 拿 A9o',[
      '現在你坐到 CO。大盲剛把 KK 棄掉，留下 1bb 在底池。你補最後 1bb，兩家各投 13bb，加上大盲和前注，合計 28bb。按籌碼打平只要約 3.57%。',
      '再比較另一桌。CO 也有 13bb，開到 12bb，BTN 和小盲棄牌，16bb 的大盲加到 13bb。你拿 A9o，大盲只剩三組 AA，幾乎沒有別的牌。回到這桌，14bb 的小盲加到 13bb，扣完你手上的 A，除了三組 AA，還有約 1.01 組 KK。',
      '換成 AKo，除了擋掉三組 AA，又擋掉約一半的 KK。你比拿 A9o 更少遇到那手翻牌發 A 就有機會反超的牌。',
    ],'兩桌 CO 分別拿 A9o 和 AKo，加注的人還有幾組 AA、KK？',
    ()=>['A9o','AKo'].flatMap(h=>['AA','KK'].flatMap(k=>[big,small].map((id,i)=>[
      h+' 對'+(i?'小盲 ':'大盲 ')+k,kept(id,h,k),
    ]))),
    '大盲棄掉 KK 是前面大盲視角的例子。CO 看不到那兩張底牌，計算時只扣 CO 自己的牌。',combos,'jam'),
    step('少擋一張 K，這回 A9o 的權益超過 AKo',[
      '面對 16bb 大盲的加注，A9o 約 6.19%，AKo 約 6.85%。改成 14bb 小盲加注，兩手都有更多權益，A9o 卻升到約 11.75%，反而超過 AKo 的 10.19%。',
      '換成 22 或 T9s，兩桌的權益都只差一點。兩張 2 對上 AA 或 KK 都在等小對子反超。拿 T9s，靠兩張底牌湊兩對、順子和同花的贏法也都還在。',
    ],'固定 CO 的底牌，分別面對大盲或小盲加到 13bb 的單挑權益',
    both(against,share),
    '比較的是兩個對手的全下範圍。兩桌另外幾家的籌碼也不同。','%'),
    step('同樣剩最後 1bb，這回 A9o 每次跟',[
      '面對大盲，A9o 跟注和棄牌的獎金 EV 很接近，約一半會棄牌。換成小盲加注，A9o 跟注比棄牌多約 0.989，每次都跟。AKo 跟比棄也多約 0.536，一樣每次跟。',
      'CO 開到 12bb 後有逐手明細的六十二種牌裡，只有 A6o 有 0.01% 棄牌，整體幾乎都跟。你若是剛才的大盲，不能拿 CO 跟得多寬來決定自己的 KK。你要補六倍的籌碼，又只能爭較小的主池。',
    ],'各自在原桌比較，CO 補最後 1bb 比棄牌多多少獎金 EV？',
    both(against,callEV),
    '這桌另有 AQs 不到 0.001 組開到 12bb，缺後續明細。各列都和同桌的棄牌比，兩桌的差別不能全歸給小盲那一組多的 KK。',ev),
  ],
  transfer:'回到大盲有 7bb 的情況。如果你跟，CO 最後棄牌，小盲是不是能把多出的 6bb 全部拿回去？',
  resolution:'小盲確實收回自己多投的 6bb，另外還有 CO 的 5bb。真正沒人跟而退回的只有 1bb，另 10bb 是 CO 棄牌後小盲獨得的邊池。',
  rule:'短碼要先算自己有資格分的主池。換到另一個座位，再按那個人的補注金額、對手範圍和出局風險重算。',
});
