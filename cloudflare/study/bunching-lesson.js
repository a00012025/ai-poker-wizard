import snapshot from './bunching.json' with {type:'json'};
import {gap} from './frequency.js';

const round=(x,n=3)=>+x.toFixed(n);
const entries=Object.entries(snapshot.spots);
const six=s=>s.steps.at(-1);
const lines=Object.fromEntries(entries.map(([name,s])=>{
  const levels=[{folds:0,equity:s.base,margin:0},...s.steps];
  const price=snapshot.call/s.pot;
  return [name,levels.map(({folds:count,equity,margin})=>({
    count,equity,margin,price,profit:round(s.pot*equity-snapshot.call),
  }))];
}));
const pairs=snapshot.spots.BB.groups.pairs;
const cards=entries.flatMap(([,s])=>[s.decision,s.jam,...s.late]);
export const bunchingLesson={
  id:'jam-bunching',title:'六家都蓋牌了，為什麼 AJo 對大盲反而更好接？',
  focus:'AJo',tags:['ChipEV','30bb','CO','盲位','棄牌效應','數值實驗'],
  nodeIds:[...new Set([snapshot.spots.BB.decision,...cards,...snapshot.early])],
  intro:'CO 拿 A☘️J🔷 開到 2.1bb，BB 推 30bb。假設現在有人把大盲的牌翻開，是 88。你已經知道四張底牌，直覺會從剩下 48 張裡隨機發五張，算一算有幾次能贏。',
  question:'同樣對上 88，前面六家是閉著眼睛蓋牌，還是看過牌才蓋，會有差嗎？',
  feedback:'假如有一家拿到 A 一定會玩，沒有 A 才蓋。看到他棄牌，你就知道他手上那兩張裡一定沒有 A。剩下的牌堆少了兩張牌，能讓你配對的 A 卻一張都沒少。真實牌局中這個線索比較弱，而且對手能拿到什麼牌也會跟著變。',
  sections:[
    {
      title:'先固定每一手牌的打法，只多看幾家的棄牌',
      paragraphs:[
        '因為玩家挑過牌才決定要不要蓋，剩下的牌就有機會偏向某些點數。這個現象叫棄牌效應，英文是 bunching effect。先看它在這一桌到底有多大。',
        '第一步只扣掉自己的底牌。第二步把 UTG 到 HJ 四家的棄牌算進來。第三步再加上另外兩家。假如 BB 全下，這兩家是看過 CO 開池就蓋的 BTN 和 SB。假如 BTN 全下，這兩家換成面對 30bb 才蓋牌的 SB 和 BB。棄牌是在什麼時候發生的也有差。',
        '現在讓 BB 回到原來整段全下範圍。只看兩家，AJo 約有 47.12%。計入六家蓋牌後變成 48.86%，多了約 1.73 個百分點。一個底池有 61.5bb，這點差距就值大約 1.07bb。換成 BTN 試試看，六家同樣都蓋，結果卻往下走了一點。',
      ],
      chart:{label:'A☘️J🔷 對不同位置全下，計入棄牌前後能分回多少？',unit:'%',folds:lines,
        rows:Object.entries(lines).flatMap(([name,series])=>series.map(r=>[name+' · '+(r.count?r.count+' 家蓋牌':'只看兩家'),round(100*r.equity)])),
        insight:'換全下位置時，也換了全下範圍和跟注門檻。要單獨看蓋牌的影響，先留在同一個位置比較三次。'},
    },
    {
      title:'做兩次計算，找出改變從哪裡來',
      paragraphs:[
        '第一次先只換對手。考慮前面六家會拿哪些牌蓋，重新數一遍對手會拿到多少 AK、多少 88。接著沿用每一種對局原本隨機發公牌的勝率。這樣可以單看對手各種手牌的占比改變，會讓你多贏還是少贏。',
        '第二次連公牌也一起換。給定同一組對手牌後，照前面六家的棄牌範圍，把他們比較可能拿走的十二張牌去掉，再從餘下的牌發五張。這一步才是在回答開頭的問題。',
        '以 BTN 為例。AK、AQ 占他全下範圍的比例從 39.12% 升到 41.28%。只換對手組成，AJo 少了約 0.48 個百分點。換發牌方式，又拿回約 0.41 個百分點。看起來幾乎沒變，其實有兩個方向相反的影響。',
      ],
      chart:{label:'把勝率變化拆開，兩段相加就是總變化',unit:' 個百分點',
        rows:entries.flatMap(([seat,s])=>[[seat+' 對手組成',round(six(s).composition*100)],[seat+' 剩餘公牌',round(six(s).runout*100)]]),
        insight:'三桌只換對手組成都對 AJo 不利。BB 那桌受惠於剩下的公牌最多，一口氣多出 2.03 個百分點。'},
    },
    {
      title:'為什麼對上 BB，多發出一張大牌就很有感？',
      paragraphs:[
        '拿 88 回來比。A 和 J 都能讓 AJo 從落後變成領先。換成 AQ，來一張 A 讓兩家一起配對，自己還輸踢腳。即使剩下的牌裡都有比較多的 A，碰到這兩種對手的意義不一樣。',
        'BB 推的牌裡，口袋對原本超過一半。考慮蓋牌後，對子占比雖然下降，仍有 51.75%。面對這一大群，AJo 的平均勝率從 45.34% 上升到 48.53%。很多對局都有機會從發出高牌受益，累積起來就很明顯。',
        '這兩個平均還混有不同對子的占比變化。例如對 88 有兩張高牌，對 QQ 只有一張，對 AA 連一張都沒有。要只比較剩餘公牌造成的差距，要回到上一張圖，先固定每一組對手的底牌再算。',
      ],
      chart:{label:'BB 全下範圍裡的口袋對，先看有幾手，再看能贏多少',unit:'%',
        rows:[['對子占比 · 原先',pairs.baseShare],['對子占比 · 六家',pairs.share],['對子局勝率 · 原先',pairs.baseEquity],['對子局勝率 · 六家',pairs.equity]].map(([k,x])=>[k,round(100*x,2)]),
        insight:'前兩列的分母是 BB 全部的全下牌。後兩列已經知道 BB 拿的是一對，讀的是這個條件下 AJo 的勝率。'},
    },
    {
      title:'回到牌桌，這筆差額可以直接加到 solver 的 EV 嗎？',
      paragraphs:[
        '以 SB 為例。計入六家蓋牌後，用 47.445% 乘上最後的 62bb，扣掉還要補的 27.9bb，跟注比蓋多約 1.516bb。原解卻是多 2.127bb，還差約 0.61bb。換 BB，試算反過來比原解高約 0.25bb。',
        '這裡的兩家基準逐一算完每組合法底牌的 1,712,304 種公牌。計入蓋牌後，每桌用 128 批、合計 1,024 萬次抽樣估計。六家都算進來後，95% 抽樣誤差約在正負 0.007 個百分點以內。即使換一批牌重算，SB 的差距也很難只用隨機波動解釋。',
        '我們固定了各手牌的策略，也只用得上匯出的手牌權重。這個試驗能說明蓋牌如何影響勝率，無法還原解庫對其他玩家底牌的全部處理方式。實戰的起點仍然看原解的跟棄 EV 差。不要再把試算的差額加一次。',
      ],
      chart:{label:'AJo 跟注相對棄牌多賺多少？',unit:'bb',
        rows:entries.flatMap(([seat,s])=>[[seat+' 六家試算',round(six(s).equity*s.pot-snapshot.call)],[seat+' 原解',round(gap(s.decision,'AJo','C','F'))]]),
        insight:'兩份結果都認為對 SB、BB 跟注有利。對 BTN 一正一負，兩個值都在零附近，這種差距無須拿來決定跟幾成。'},
    },
  ],
  rule:'想判斷蓋牌資訊值多少，先分兩步。對手更可能拿到什麼牌？碰到那幾種牌以後，剩下的點數對誰更有幫助？',
  transfer:'如果改坐六人桌，同樣看到 CO 開池、BB 全下，能沿用這裡算出的 1.73 個百分點嗎？',
  resolution:'少了兩家曾經拿牌又蓋牌的人，連各家的開池、全下範圍也可能改變。可以沿用兩步的算法，數字要重算。這一桌的 1.73 個百分點也只適用於 AJo。',
};
