import {families} from '../../flops.js';
import {chart} from '../../lesson-chart.js';
import {blinds} from './ring-four-checks.js';
import {mass} from './ring-four-table.js';
import {round} from './short-report-study.js';

const lines=blinds('gap2');
const [short,long]=lines;
const [queen,king]=short.examples.map(e=>e.board);
const hero='AsQs';
const boards=read=>['AQT','AKT'].flatMap((name,i)=>
  lines.map(l=>[l.depth+'bb '+name,read(l,l.examples[i])]));
const samples=read=>['run','gap1','gap2','mono','broad'].map(key=>{
  const [a,b]=key==='gap2'?lines:blinds(key);
  return [families[key],round(read(a.common,b.common))];
});

export const twoMissing=long.lesson('two-missing','AQs','AKs',{
  title:'40bb，三連最常雙方過牌，怎麼反而該先看雙缺口？',
  lead:{board:queen,hero:'BB'},holding:hero,
  tags:['BvB','35bb','雙缺口','三連','AQs','兩對'],compare:[short],
  focusByNode:{[short.raise]:'AKs',[long.raise]:'AKs'},
  intro:'40bb，你在大盲拿 A♠️Q♠️。小盲開到 3.5bb，你加到 9bb，他再加到 17bb。AQs 只有約 8.6% 會跟，這次剛好跟了。翻牌 A❤️Q❤️T🔷，你中了頂兩對。底池有 35bb，兩家各剩 23bb。先把這手牌留在桌上，想想要怎麼挑牌面，練習雙方都過牌後的轉牌策略。',
  question:'如果希望練完之後，牌桌上比較常有機會用到，直接挑雙方過牌率最高的那一類就好了嗎？',
  feedback:'三連在這份比較中確實最高。但你要先翻出三連，才有機會在三連上看到兩家過牌。把前面這一步也算進去，練習順序就變了。',
  transfer:'同樣比較兩家都過牌的次數。如果每次練習都指定翻牌是三連，還要把三連比較少發到的因素算進去嗎？',
  resolution:'不需要。每一次都從三連開始，就直接看這一類約 8.17% 的雙方過牌率。如果要從所有翻牌裡找出最常出現的情況，才把牌面數量也算進來。',
  rule:'挑一類牌練習時，先分清楚你想知道「碰到這類翻牌有多常這樣打」，還是「這個情況在整份報表占多少」。決定怎麼打手上的牌，還要回來看哪幾種強牌真的走得到翻牌。',
  sections:[
    {title:'已經翻出三連，過牌到轉牌的機會有多大？',paragraphs:[
      '先固定 40bb。只取 35bb 和 40bb 兩桌都有雙方決策的 1,699 類翻牌，展開花色後共 21,400 種。從裡面挑五組比較。',
      '三連約 8.17%，雙缺口約 7.97%。換句話說，假如兩組各發一千次，三連大約只多兩次能免費看轉牌。',
      '但如果每次都重新洗牌，這兩類翻牌會一樣常出現嗎？'
    ],chart:chart('40bb，各類翻牌中，雙方都過牌的比例',
      ()=>samples((_,b)=>b.through),
      '逐張翻牌把報表上兩家的過牌率相乘，再依花色組合數取平均。這個估計沒有逐手排除兩家互相擋住的牌。','call')},
    {title:'7、6、5 要連在一起，7、5、3 卻可以隔開',paragraphs:[
      '先不看三張同花。765 是三連，753 則缺了 6 和 4。固定最高張 7、最低張 3，除了 753，還可以翻出 763、743。這三種都能用兩張底牌補成順子。',
      '回到共同樣本。三連有 588 種，雙缺口有 1,680 種，後者約是前者的 2.86 倍。原本雙方過牌率只差約 0.2 個百分點，算進牌面數量以後，反而比較常碰到雙缺口兩家過牌。'
    ],chart:chart('21,400 種共同翻牌，各類占幾種？',
      ()=>samples((_,b)=>b.count),
      '每張實際翻牌算一次。三張都是同一花色，就分到同花面。圖上只列五類。',null,' 種')},
    {title:'現在把分母換成同一萬次翻牌',paragraphs:[
      '雙缺口占 1,680 除以 21,400，約 7.85%。假設照報表的花色權重發一萬次，約 785 次是雙缺口。這 785 次裡再取 7.97%，約 63 次兩家都過牌。',
      '三連只有約 22 次。另一個差點追上雙缺口的反而是多高張。雖然在這一類，雙方只過牌約 3.17%，但它有 4,164 種翻牌，累積起來也有約 62 次。',
      '這個算法讓你知道哪些牌面值得一起研究。要估自己實戰遇到幾次，還得考慮翻前兩家的範圍移除了哪些牌，以及這條 4bet 行動線本身有多常走到。'
    ],chart:chart('40bb，每一萬次共同翻牌中，兩家都過牌幾次？',
      ()=>samples((_,b)=>b.perTenThousand),
      '五組共用同一個分母。這裡沒有依兩家拿到底牌之後的實際發牌機率重算。','call',' 次')},
    {title:'只多 5bb，多出來的過牌主要在哪裡？',paragraphs:[
      '換回 35bb。小盲一樣開到 3.5bb，你也一樣加到 9bb，但這次只跟到 15bb。翻牌底池 31bb，後手 20bb，兩桌的 SPR 都接近 0.65。',
      '從 35bb 加深到 40bb，把全部十三類合在一起，每一萬次共同翻牌約從 127 次雙方過牌增加到 348 次。單是雙缺口就多出約 47 次，占增加次數的兩成多。',
      '如果把這個結論記成「雙缺口在 40bb 要多過牌」，下一手就可能用反。'
    ],chart:chart('每一萬次共同翻牌，40bb 比 35bb 多幾次雙方過牌？',
      ()=>samples((a,b)=>b.perTenThousand-a.perTenThousand),
      '兩桌各自算完次數再相減。換深度的同時，4bet 尺寸和雙方走到翻牌的範圍都變了。','call',' 次')},
    {title:'AQT 和 AKT，兩張都是雙缺口',paragraphs:[
      '先不指定底牌，從 35bb 換到 40bb。翻出 A❤️Q❤️T🔷，估計雙方過牌從 2.92% 降到 1.06%。換成 A❤️K🔷T☘️，卻從 0.84% 升到 25.05%。',
      '在 AKT 上，小盲的過牌率從約 1.26% 升到 54.57%。大盲遇到過牌，跟著過的比例反而從約 67% 降到約 46%。兩家更常過牌，主要是小盲給大盲選的機會多了。',
      '拿回 A♠️Q♠️，先從小盲能拿到的牌裡扣掉這兩張。35bb 翻出 AKT，你有 1.46% 遇到過牌，當中 26.1% 也過，兩家過牌約 0.38%。40bb 則有 57.07% 遇到過牌，你有 71.8% 也過，乘起來約 40.97%。這手 AQ 跟著過牌的頻率，變化方向剛好和大盲整體相反。'
    ],chart:chart('同一類裡，兩家都過牌的比例往哪裡變？',
      ()=>boards((_,e)=>round(e.through)),
      '每列從該桌已翻出這張牌算起，用兩家的整體過牌率估計。固定大盲拿黑桃 AQ，兩個位置的過牌率都得換。','call')},
    {title:'少了順子，頂對就比較安全嗎？',paragraphs:[
      '固定 40bb，扣掉你手上的 A♠️Q♠️。在 AQT 上，小盲需要 KJ 才有順子。在 AKT 上他需要 QJ。後者即使還有三張 Q 可用，翻前願意走到這裡的 QJ 卻一組都沒有。',
      '可是你在 AKT 只剩一對。小盲用 KK、TT 就有約 2.09 組暗三條，另外還有約 0.94 組 AK。他拿 AK 在 AQT 只中頂對，到了 AKT 卻有頂兩對，反過來領先你的 AQ。'
    ],chart:mass('40bb，拿走 A♠️Q♠️ 後小盲還能有幾組？',()=>[
      ...[4,3].flatMap(c=>[queen,king].map((board,i)=>[
        (i?'AKT':'AQT')+(c===4?' 順子':' 暗三條'),
        long.open.n(r=>r.category===c,board,hero)])),
      ['AKT 頂兩對',long.open.n(r=>r.hand.startsWith('AK'),king,hero)]
    ],'從小盲翻前 4bet 到 17bb 的組合計算，還沒有假設他在翻牌選擇過牌。')},
    {title:'最後才回來看手上的黑桃 AQ',paragraphs:[
      '40bb，你在 AQT 對小盲整個 4bet 範圍還有約 76% 權益。到了 AKT，就算他沒有順子，你的權益還是降到約 64%。',
      '不過同樣是 AKT，35bb 時黑桃 AQ 只有約 53%。所以你要練的是同一張翻牌換碼量，對手原本先打的哪些牌可能改成過牌。真遇到過牌時，面對的是他留下來的那一部分。直接拿 64% 來決定下注大小，會漏掉這一步。',
      '接著把雙缺口換成單缺口。AKJ 少了 Q，JT8 少了 9。先換到小盲拿同一手 66，看看這次是哪一張翻牌讓你想多過牌，再坐回大盲拿黑桃 AQ。'
    ],chart:chart('黑桃 AQ 對小盲全部翻前 4bet 組合的攤牌權益',
      ()=>boards((l,e)=>l.open.vs(hero,null,e.board)),
      '固定大盲底牌，依小盲的翻前組合權重枚舉轉牌與河牌。上面的雙方過牌率則是全範圍的數字。')}
  ]
});
