import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {percent,versus} from '../core/defence-ranges.js';

function checkEquity(hero,bbHand){
  const checked=versus('c10-BB-limp',hero,'X');
  return checked.kept.find(h=>h.name===bbHand).eq;
}

export const inducingJam={
  title:'大盲也願意主動推，慢打就一定多賺嗎？',
  paragraphs:[
    '還記得大盲那手 Q3o 嗎？先假設知道他的底牌。小盲拿 AA 直接推，大盲蓋牌。從小盲還沒決定要不要補的那一刻起算，跟現在放棄相比，可以多拿桌上這 2.5bb。',
    '小盲如果只補，大盲拿 Q3o 反而會推，AA 當然接。從同一刻起算，補的 0.5bb 加上最後跟的 7bb，合計還得放 7.5bb。打光以後底池 17bb。模擬兩手發完公牌，平手各拿一半，AA 能分到約 88.42%。所以這一次平均賺 17 × 88.42% − 7.5 ≈ 7.53bb，等他先推多了約 5bb。',
    '把大盲的 Q3o 換成 K2o。小盲只補，大盲還是會推。差別在於小盲直接推，這次 K2o 也願意補足。兩條路都會拿 AA 對 K2o 打 17bb 的底池，從慢打多賺的錢就歸零了。',
    '再把底牌蓋起來。大盲拿 Q3o 是對整段補盲範圍推，這時還有約 65% 的小盲會蓋牌。假設小盲只肯用 AA 補，這些棄牌就全沒了。實戰想多抓幾次主動全下，先想想自己還有哪些較弱的牌會這樣進池。'
  ],
  chart:chart('指定大盲的底牌，AA 補盲接推比直接推多賺多少？',()=>{
    const jam=versus('c8-BB-limp','AA','RAI');
    const folds=versus('c8-BB-SB','AA','F');
    return ['J2o','Q2o','Q3o','K2o'].map(h=>{
      const {eq}=jam.kept.find(x=>x.name===h);
      const gain=folds.kept.some(x=>x.name===h)?17*eq-7.5-nodes['c8-SB'].pot:0;
      return [h,+gain.toFixed(3)];
    });
  },'這四手都是遇到補盲就推。前三手遇到直接推會棄牌，只有 K2o 仍肯付錢。圖裡每一列只算那手牌出現時的差額。',null,'bb',2)
};

export const checkingHands={
  title:'都能打掉 76s，有沒有哪手更想把它留在底池裡？',
  paragraphs:[
    '先把條件固定。大盲拿 76s、J8o、T8o，面對全下都會蓋，遇到補盲都會過牌。假設兩家一路過牌到攤牌，大盲各有多少勝率？',
    '小盲拿 Q9o，大盲的 76s 比它小兩張，模擬發完公牌，還是能分到約四成底池。小盲換成 JTs，數字降到約 36%。把 76s 打掉，Q9o 避免被反超的機會多一些。',
    '換成 J8o，差距更明顯。翻牌 J♠️6🔷2☘️，大盲中了頂對。遇到小盲的 Q9o，大盲領先，遇到 JTs，反而是自己可能得拿較差的頂對付錢。把翻牌的 J 換成 T，將大盲的牌換成 T8o，會遇到同樣的問題。',
    '回頭算組合。Q9o 不會擋掉 J8o 和 T8o，各有十二組。JTs 讓兩手都各剩九組。補盲確實可以留住被自己壓制的牌，但算收入時得先減掉已經被底牌擋住的部分。'
  ],
  chart:chart('假設一路過牌，大盲這三手牌對小盲能分到多少底池？',()=>
    ['76s','J8o','T8o'].flatMap(bb=>['Q9o','JTs'].map(h=>
      [bb+' 對 '+h,percent(1-checkEquity(h,bb))])),
    '平手各算一半。這是放棄下注權的試算。實戰大盲有位置，能在看到小盲的動作後決定要不要下注，有些牌也會在攤牌前被打掉。')
};

export const freeFlop={
  title:'同樣讓大盲過牌，22 和 66 究竟差在哪裡？',
  paragraphs:[
    '把牌局停在 25bb，小盲剛補到 1bb，大盲過牌。先做個簡化，剩下三條街都過牌，發完五張公牌。拿剛才那兩手大盲常過牌的同花連張來算。',
    '對上 54s，22 和 66 的勝率差了三十二個百分點。換成 T9s，只差不到三個百分點。原因可以從翻牌看出來。翻出 5♠️8🔷K☘️，54s 中了一對就超過 22，遇到 66 還是落後。換成 9♠️8🔷K☘️，T9s 中的這一對，兩個口袋對都打不過。',
    '再把大盲所有會過牌的牌放回來。先扣掉小盲的底牌，再按每手牌過牌的組合數加權。大盲的 54s 約有 2.9 組，T9s 約有 3.84 組。這樣模擬下來，平手各算一半，22 約能分回 52%，66 約有 66%。',
    '想像大盲換一種打法，把 54s 和 65s 這些牌常常拿去加注。小盲的 66 原本在過牌池裡能贏的一批牌少了，下一步要看這些牌能不能接小盲反推。到了這裡，單靠一張攤牌勝率圖就回答不了補盲還值多少。'
  ],
  chart:chart('大盲過牌後不再下注，小盲能拿回多少底池？',()=>
    ['54s','T9s',null].flatMap(bb=>['22','66'].map(h=>{
      const group=versus('c25-BB-limp',h,'X');
      return [h+' 對 '+(bb||'所有過牌'),percent(bb?group.kept.find(x=>x.name===bb).eq:group.eq)];
    })),
    '最後兩列包含大盲所有過牌的牌。22 如果補盲會怎樣是試算，原解這手一開始就全下。這裡也還沒算大盲主動加注的情況。',null,'%',2)
};

export const bigBlindReshove={
  title:'ATo 前面多放了 5bb，為什麼接推只改善 1.03bb？',
  paragraphs:[
    '小盲先加到 10bb，後來再補 40bb，接推比蓋牌少 0.698bb。這代表如果跟到底，平均能分到 40 − 0.698 = 39.302bb。先加到 15bb，後來再補 35bb，接推多賺 0.332bb，平均卻只分到 35.332bb。',
    '兩個底池最後都有 101bb。這次 ATo 便宜了 5bb，平均分到的錢卻少了 3.97bb。剩下的 1.03bb 剛好讓跟注從虧錢變成小賺。為什麼可以分到的錢變少了？',
    '先看大盲的 A7o。原本約有 5.76 組加到 3.5bb。扣掉小盲的一張 A，剩約 4.32 組。小盲加到 10bb，大盲還會拿其中四成、約 1.73 組推回來。加到 15bb，A7o 全蓋了。A7s 則是從一半推變成全跟。',
    '換成大盲的 JJ、QQ，兩手加起來從約七組推回來，增加到十一組多。ATo 現在接下去，能碰到的弱 A 少了，面對大對的機會卻增加。剛才提到的 KQs 雖然也多了約四組，仍然補不回其他地方的差距。'
  ],
  chart:chart('已知小盲拿 ATo，大盲有幾組會推 50bb？',()=>
    [['弱 A',['A7o','A7s','A2s']],['兩高張',['QJo','KJo']],['大對',['JJ','QQ']]].flatMap(([label,hands])=>
      [10,15].map(size=>{
        const {kept}=versus('bc50-C-R3.5-R'+size,'ATo','RAI');
        const mass=kept.reduce((sum,x)=>sum+(hands.includes(x.name)?x.w:0),0);
        return [label+' 對 '+size,+mass.toFixed(2)];
      })),
    '弱 A 只取 A7o、A7s、A2s，兩高張只取 QJo、KJo，大對只取 JJ、QQ。每列都先計入大盲加到 3.5bb 的比例，再扣除小盲底牌。','jam',' 組',2)
};
