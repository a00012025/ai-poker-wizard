import nodes from '../../data.js';
import {rate} from '../../third-weights.js';
import {step} from './jam-small-evidence.js';
import {foldPrices,grid,last,late,round,start} from './tiny-blinds-evidence.js';
import data from './tiny-blinds-nine.json' with {type:'json'};

const spots=grid([9],late,'BB');
const replay=start('nine-folds','As2d',spots[1],spots,['22','K9o','棄牌效應']);
const cases=spots.map(s=>[s.pusher,data[s.id]]);
const btn=cases[1][1],low=['A2o','22'];
const pct=x=>round(100*x);

function stages(label,row,byCards){
  const end=last(row);
  return [
    [label+' 兩家',pct(row.base)],
    byCards?[label+' 換底牌占比',pct(row.base+end.composition)]:[label+' 四家棄',pct(row.steps[0].equity)],
    [label+' 六家棄',pct(end.equity)],
  ];
}

const nineFolds={
  ...replay,
  nodeIds:[...new Set([...replay.nodeIds,...cases.flatMap(([,t])=>t.folds)])],
  title:'BTN 推 9bb，大盲的 A2o 是在哪一步超過 22 的？',
  intro:'每人 9bb，棄牌到 BTN，他全下，小盲棄牌。你在大盲拿 A♠️2🔷，跟注比棄牌多約 1.033bb。換成 2♠️2🔷，只多約 0.694bb。可是在單挑計算器裡，明明是 22 排前面。',
  question:'如果你知道前面五家都不願意先開池，小盲也不願意跟，哪些牌更容易留在 BTN 手裡？哪些牌又更容易發到桌面上？',
  feedback:'這兩件事分開算，很可能一件幫到 22，另一件卻幫到 A2o。先從誰會棄掉一對 2 開始。',
  sections:[
    step('六個棄牌的人，只有 UTG 會把 22 丟掉',[
      '八人桌，UTG 拿 22 會棄。換到 UTG+1、LJ、HJ 或 CO，前面的人都棄牌，輪到他們拿 22，沒有人會先棄。小盲看到 BTN 推，拿 22 也會跟。',
      '改看 A2o。UTG 到 LJ 都棄，HJ 約 99.5% 棄。CO 拿到它卻會入池，小盲拿到也會跟。你看不到那十二張底牌，但六家各自怎麼棄，已經改變了哪些發牌結果更可能發生。',
    ],'BTN 推 9bb 的這一路，各家拿到 22 和 A2o 時有多常棄牌？',
    ()=>btn.folds.flatMap(id=>['22','A2o'].map(h=>[nodes[id].actor+' '+h,rate(id,'F',h)])),
    '前五家還能第一個加注，最後一列小盲面對全下。要用每家實際遇到的選項來算。','%','fold'),
    step('只算前四家，A2o 已經超過 22',[
      '先固定你和 BTN 的底牌，每種合法搭配列出全部 1,712,304 種公牌，平手各半。再按 BTN 每組牌的全下頻率加權。A2o 約有 45.73%，22 約有 46.25%。上次用抽樣的單挑表，兩手同樣是 22 在前。',
      '加進 UTG 到 HJ 的棄牌，A2o 來到約 46.02%，22 降到 45.33%。再加進 CO 和小盲的棄牌，差距擴大到約 1.74 個百分點。大盲補 8bb 爭 19.5bb，這段差距約值 0.34bb。',
    ],'大盲對 BTN，按順序計入四家和六家棄牌後的估計權益',
    ()=>low.flatMap(h=>stages(h,btn.hands[h],false)),
    '每種底牌在每個位置抽樣 1,280 萬次。計入六家棄牌後，總權益的 95% 誤差約在正負 0.007 個百分點內。','%'),
    step('如果只改 BTN 手裡的牌，反而是 22 更好',[
      '重新從兩家開始。這次六個人的棄牌全算進去，先只調整 BTN 各種底牌出現的機率，五張公牌仍從 48 張裡平均發。A2o 降到約 45.14%，22 卻升到 46.68%。',
      '接著讓公牌也符合那六次棄牌。A2o 在這一步增加約 1.19 個百分點，22 減少約 2.09 個百分點。公牌這一項不但抵銷了對手底牌占比的影響，還讓兩手的順序反過來。',
    ],'同樣計入六家棄牌，先換 BTN 各手的占比，再換公牌的機率',
    ()=>low.flatMap(h=>stages(h,btn.hands[h],true)),
    '這張圖中間一列用了全部六家棄牌對底牌的影響。上一張圖的中間一列只用了四家，卻已經算進公牌的變化。','%'),
    step('22 更常碰到 AQ 和 AK，還能贏一半嗎？',[
      '你拿 22，BTN 推的牌中，AQ 和 AK 合計從約 6.25% 增到 7.42%。換成 CO 推、BTN 和小盲都棄，也從約 7.83% 增到 8.92%。這裡同花和不同花都算。',
      '再把對手限制在這兩手。原本 22 平均有約 51.84% 權益。六家棄牌後，對 BTN 的 AQ 和 AK 只剩約 47.36%，對 CO 的剩約 48.00%。同樣說「小對子碰上兩張高牌」，能分回多少還跟這一路怎麼棄有關。',
    ],'大盲拿 22，先算 AQ 和 AK 占全下的比例，再看遇上這兩手時的權益',
    ()=>['占比','權益'].flatMap((name,i)=>cases.flatMap(([seat,t])=>{
      const g=t.hands['22'].groups.aqAk;
      return [[seat+name+' 兩家',pct(i?g.baseEquity:g.baseShare)],[seat+name+' 六家棄',pct(i?g.equity:g.share)]];
    })),
    '占比的分母是對手全部推的牌。權益只看對手確實拿到 AQ 或 AK 的那些局，兩個數字不要直接相加。','%'),
    step('對手拿口袋對，兩手也往兩邊走',[
      '只看 BTN 拿對子的情況，A2o 從約 28.79% 上升到 32.31%，22 卻從約 18.81% 下降到 17.50%。換成 CO 推，方向也相同。',
      '想像對手拿 Q❤️Q☘️，公牌 A🔷9♠️7☘️5❤️3🔷。你拿 A♠️2🔷 靠頂對贏，拿兩張 2 就輸。若改發 2☘️9♠️7☘️5❤️3🔷，22 靠暗三條贏，A2o 卻只中一對 2。兩手需要的牌本來就不同。',
    ],'只留對手拿口袋對的牌局，A2o 和 22 各有多少權益？',
    ()=>cases.flatMap(([seat,t])=>low.flatMap(h=>{
      const g=t.hands[h].groups.pairs;
      return [[seat+' '+h+' 兩家',pct(g.baseEquity)],[seat+' '+h+' 六家棄',pct(g.equity)]];
    })),
    '這張圖同時改變對方各種口袋對的占比和公牌機率。兩副公牌只是輸贏示例，沒有單獨估計某張 A 或 2 出現的機率。','%'),
    step('換成 K9o，面對 CO 只有第一步看起來能跟',[
      '同一桌換成 CO 推，BTN、小盲棄牌。門檻還是 8 除以 19.5，約 41.03%。只看兩家，K9o 約有 41.53%。光是換掉 CO 各手的占比就降到約 40.87%，再計入公牌只剩約 40.41%。',
      '換成 BTN 推，K9o 從約 45.78% 開始。雖然兩步也都往下，最後還有約 44.23%。這手面對前一個位置該棄，面對後一個位置卻能跟。',
    ],'大盲拿 K9o，哪一步開始低於 41.03%？',
    ()=>cases.flatMap(([seat,t])=>stages(seat,t.hands.K9o,true)),
    'K9o 和 22 都可能因為公牌而少賺。對手底牌占比改變的影響卻剛好相反，別給同一個位置的每手牌套用同一個折扣。','%'),
    step('跟一次相差多少籌碼？',[
      '大盲跟注後一定單挑。把計入六家棄牌的權益乘 19.5bb，再扣掉這次補的 8bb。對 BTN 推，A2o 估計多約 1.034bb，22 多約 0.694bb。原解分別約 1.033bb 和 0.694bb。',
      '有一筆差得稍多。K9o 對 BTN 推，試算約 0.624bb，原解約 0.617bb。這 0.007bb 大於抽樣造成的約正負 0.001bb，沒有足夠證據判斷原因。兩邊都夠跟。',
    ],'補 8bb 爭 19.5bb，大盲跟注相對棄牌的試算和原解',
    ()=>cases.flatMap(([seat,t])=>foldPrices(t,[...low,'K9o'],seat+' ')),
    '這裡固定每家的公開行動頻率，檢查三手牌的順序和跟棄。小盲做決定時仍有大盲在後面，不能沿用這個算式。','bb','call'),
  ],
  transfer:'換成 CO 推 9bb。既然同樣有六家棄牌，A2o 也能追過 22 嗎？',
  resolution:'這次 A2o 從約 42.51% 升到 42.91%，22 從約 45.17% 降到 43.61%。兩手更接近，還是 22 略好。兩手都能跟。',
  rule:'接近跟注門檻時，除了重算對手可能拿到什麼，也要留意棄牌會改變哪些公牌比較常出現。哪一步最重要，要看你自己拿的牌。',
};

export function lateFoldLessons(){
  return [nineFolds];
}
