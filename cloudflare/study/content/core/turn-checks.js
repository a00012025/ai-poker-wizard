import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';
import {pct} from '../../frequency.js';

const topic='turn_xx';
const tags=['轉牌','ChipEV','雙方過牌'];
const percent=x=>+(100*x).toFixed(1);
const bets=a=>a.code!=='X';
const probe=id=>pct(id,bets);
const previous=id=>nodes[id].parent;
const checks=id=>nodes[previous(id)].actions.find(a=>a.code==='X').freq;
const size=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>percent(suitDecision(id,c).freq[size(id,code)]);
const bet=(id,c)=>percent(1-suitDecision(id,c).freq[size(id,'X')]);
const scene=(line,flop)=>line+'-'+flop+'-X-X-9c';
const depths=[20,30,50];
const seats=['BTN','LJ'];
const wet=['xx-9c',scene('c30-LJ','7d6c5c')];
const prices=wet.map(k=>k+'-vs-R1p15');
const byOpener=read=>seats.map((seat,i)=>['對 '+seat,read(wet[i])]);
const byDepth=(ids,read)=>ids.map((id,i)=>[depths[i]+'bb',read(id)]);
const share=(id,who,select)=>percent(jointDeal(id).find(s=>s.pos===who).rows
  .reduce((sum,r)=>sum+(select(r)?r.weight:0),0));

const position={
  id:'core-turn-check-position',topic,title:'開池位置往前移，大盲反而更常打？',
  aim:'同一張 9☘️，從對手剩下的 8 和兩張高牌，找出小注想打掉誰',
  tags:[...tags,'30bb','SRP','LJ','BTN','BB'],focus:'K7o',spectrum:wet[1],
  nodeIds:[wet[0],wet[1],...wet.map(previous),...prices],
  intro:'30bb，BTN 開 2.1bb，BB 跟。翻牌 7🔷6☘️5☘️ 兩家過牌，轉牌 9☘️。大盲拿 K🔷7♠️。桌上只要一張 8 就有順子，兩張梅花已經有同花。你會拿第二對出來下注嗎？',
  question:'開池的人換成 LJ，這一對 7 的處境有比較好嗎？',
  feedback:'LJ 翻前開得比較緊。碰到前位開池，很自然會覺得應該少打。問題是發了這四張公牌以後，原本讓 LJ 比較強的那些牌，還剩下多少優勢？',
  sections:[
    {
      title:'兩家各過一次，輪到大盲先說話',
      paragraphs:[
        '翻前加注的人在翻牌有位置，對手過牌，他也過牌。到了轉牌，由原本跟注的玩家先下注，這個打法常叫 probe。先把手上的 K7 放回去，看看大盲拿到任何一手牌，有多常會打這一注。',
        '兩桌都是 5.7bb 的底池，後手都剩 27.9bb。翻牌看到 BB 過牌，BTN 跟著過 51.5%，LJ 跟著過 56.6%。光看翻牌的數字，兩個人都留下了大約一半的牌。',
        '到了轉牌，面對 LJ，多出來的下注大多很小。光是 1.15bb 這個尺寸就從 15.5% 增加到 51.9%。往回想，如果是打算讓對手丟掉超對，下注五分之一池能有多大效果？'
      ],
      chart:chart('轉牌 9☘️，BB 先下注的頻率',()=>byOpener(probe),
        '同樣是對手放棄翻牌持續下注，面對 BTN 大約打四手裡的一手，面對 LJ 卻要打到四手裡的三手。','raise')
    },
    {
      title:'過牌的那一半，裡面有多少 8？',
      paragraphs:[
        '先找對方最容易湊出的強牌。翻牌有 7、6、5，手上拿一張 8 就能等 4 或 9。轉牌來 9，拿 T8 的人還多用了一張 T，做出更大的順子。',
        '把開池者所有還在的牌依照前面各步走到這裡的比例加起來。分子只選有 8 的組合，分母用他自己還剩下的整段範圍。這一步先看兩家各自有哪些牌，還沒有指定大盲拿哪兩張。',
        '再看另一端。手上兩張都是 T 以上、點數不同、沒有梅花的牌，像 K🔷Q❤️，翻前開池很正常。到了這裡既沒有一對，也沒有同花聽牌。這些牌占 BTN 的 18.0%，卻占 LJ 的 37.5%。',
        '所以「打前位」和「打到很多強牌」在這張轉牌可以分開來看。大盲兩邊都有約 15% 到 16% 的牌帶 8，但對面有 8 的牌少了很多，還多了一大批高牌可以施壓。'
      ],
      chart:chart('開池者過牌到轉牌後，手上有 8 的比例',()=>seats.map((s,i)=>
        [s,share(wet[i],s,r=>r.key.includes('8'))]),
        '帶 8 只回答一個問題。梅花同花也能贏順子，8☘️ 本身還可能跟另一張梅花一起出現，兩群不能直接相加。')
    },
    {
      title:'小注把對手哪部分的勝率拿走？',followCombo:'Kd7s',
      paragraphs:[
        '把 K🔷7♠️ 拿回來。假設對方是 A❤️Q♠️。現在是你領先。讓他免費看河牌，三張 A、三張 Q 都能反超，另外四張 8 會讓雙方拿公牌上的順子平分。',
        '已經指定了兩家的牌，河牌只剩 44 種可能。對方有六張能贏、四張能分，合計相當於 8 張贏牌，約占 18.2%。如果用小注讓他現在蓋牌，你就保住這一部分底池。',
        '這還沒有算進遇到順子、同花或被加注的損失。要看完整取捨，把打 1.15bb 和過牌的 EV 相減。面對 BTN，這手牌下注少了 0.011bb。面對 LJ，下注反而多了 0.018bb。差距很小，方向一換，頻率卻可以差得非常多。'
      ],
      chart:chart('BB 的 K🔷7♠️，轉牌先下注的頻率',()=>byOpener(id=>bet(id,'Kd7s')),
        '這手牌對 BTN 還有 52.2% 勝率，對 LJ 有 56.4%。兩邊都贏過一半，卻只有一邊經常願意下注。','raise')
    },
    {
      title:'同樣拿 KQ，換一張梅花會怎樣？',
      paragraphs:[
        '換到開池者的角度。BB 打 1.15bb，跟下去底池有 8bb。如果河牌不用再做決定，花 1.15bb 只需要 14.4% 勝率。現在拿 K🔷Q❤️，對大盲這一注有超過兩成勝率，為什麼還是蓋？',
        '先想沒中的河牌。大盲再下注，K 高很難跟到底。即使來一張 K 或 Q，遇到順子和同花仍然落後。在 LJ，這手牌只跟轉牌比直接蓋少 0.126bb。',
        '換成 K☘️Q🔷。河牌再發一張梅花，手上這張 K 就能和桌上四張梅花湊成同花。大盲也少了用 K☘️ 搭另一張梅花的成牌。面對同一注，LJ 的勝率從 22.6% 升到 39.6%，跟注比蓋多 1.888bb，還分了一部分去加注。'
      ],
      chart:chart('面對 1.15bb，開池者的棄牌率',()=>prices.flatMap((id,i)=>[
        [seats[i]+' K🔷Q❤️',rate(id,'KdQh','F')],[seats[i]+' K☘️Q🔷',rate(id,'KcQd','F')]]),
        '前位和後位都願意放掉沒有梅花的 KQ。差別在翻牌過牌之後，這類高牌占了對方多大一部分。','fold')
    }
  ],
  transfer:'如果小注就能把沒有梅花的 KQ 打掉，應該拿所有沒中的牌一起偷嗎？',
  resolution:'看完整回應。BTN 只蓋 14.3%，LJ 蓋 18.4%，兩邊都約有四分之一會加注。純粹打算被跟就放棄、被加也放棄，還完全沒有勝率的牌，花 1.15bb 搶 5.7bb，需要 16.8% 直接成功。這個簡算沒放入手牌阻擋或河牌後續，只適合拿來判斷有沒有理由繼續找詐唬。',
  rule:'遇到四張連在一起的轉牌，先找誰留下補順的那個點數，再找對手過牌後還有多少高牌。打算用中小對下注時，說得出想讓哪兩張高牌蓋掉，再決定要付多少錢。'
};

const dry=depths.map(d=>scene('c'+d+'-BTN','Ad6s2h'));
const connected=[scene('c20-BTN','7d6c5c'),wet[0],scene('c50-BTN','7d6c5c')];
const reach={
  id:'core-turn-check-reach',topic,title:'轉牌的下注率一路增加，這個規律能用嗎？',
  aim:'比較 20、30、50bb 的 A 高乾面和低連張，先驗證過牌的範圍有多大',
  tags:[...tags,'20bb','30bb','50bb','BTN','BB','SRP'],focus:'K9o',
  nodeIds:[...dry,...dry.map(previous),...connected,...connected.map(previous)],
  intro:'同樣是 BTN 開池、BB 跟，翻牌換成 A🔷6♠️2❤️。BB 過牌，BTN 跟著過。轉牌一樣發 9☘️。如果大盲先下注的比例從不到一成、增加到一成多、再增加到四分之一，你會怎麼整理這個結果？',
  question:'有了比較深的後手，就該更常主動下注嗎？',
  feedback:'願意留到河牌的籌碼變多了，能用的尺寸也不同。這些都可能影響轉牌。先把這個猜測放著，回去查一個更基本的數字。翻牌過牌到莊家的時候，他多常會讓你免費看到 9☘️？',
  sections:[
    {
      title:'先把轉牌的三個數字排好',
      paragraphs:[
        '20bb 開到 2bb，跟完有 5.5bb。30bb 開到 2.1bb，底池 5.7bb。50bb 開到 2.3bb，底池 6.1bb。看到這張轉牌時，三桌底池差不到一個大盲，後手卻從 18bb 變成 47.7bb。',
        '現在分別算 BB 在這裡先下注的比例。不管用什麼尺寸都算進去，先回答「打不打」。',
        '拿到這張圖，最容易寫下來的一句話是，A 高乾面雙方過牌後，大盲碼量越深越要攻擊。要判斷這句話值不值得帶走，先確認圖上的 100% 是哪些牌。'
      ],
      chart:chart('翻牌雙方過牌，轉牌 9☘️，BB 的下注率',()=>byDepth(dry,probe),
        '每一格都已經假設 BTN 在翻牌過牌。20bb 的 5.8%，不等於翻牌看到 A62 之後有 5.8% 的機會打到這裡。','raise')
    },
    {
      title:'一萬次機會，有幾次能看到這條線？',
      paragraphs:[
        '在這張 A 高翻牌，BB 三個深度都先過牌。輪到 BTN，在這套解裡，他拿著很大的範圍優勢，還有最後行動的權利。從有頂對能收錢，到沒有對可以把對手兩張活牌趕走，都有理由先下注。',
        '哪一些牌會放棄這一注？把 BTN 全範圍過牌率乘上一萬。這是假設走到同一個翻牌決定一萬次，按解的頻率平均會有幾次過牌。連轉牌要剛好發出 9☘️ 的條件都還沒加進來。',
        '所以等碼 30bb 的 BTN 在翻牌過牌，已經是大約五千次才有一次的事情。遇到現場有人連續幾圈都把有攤牌價值的 K 高過回來，他留在後面的牌和這份解很可能差很多。'
      ],
      chart:chart('每一萬次輪到 BTN，預期翻牌過牌次數',()=>byDepth(dry,id=>+(10000*checks(id)).toFixed(2)),
        '這是策略的權重換算，沒有打過一萬手的樣本。把百分比四捨五入成一位小數，三格都會顯示 0.0%。','call',' 次')
    },
    {
      title:'對手多過一手 KQ，影響會有多大？',
      paragraphs:[
        '把走到轉牌的每一組花色攤開。如果某一組本來每次都開池，翻牌只用千分之一過牌，就只留 0.001 組。先排掉公共牌用過的四張，再把 BTN 剩下的權重相加。',
        '以 30bb 為例，看得到 112 個花色組合，加起來卻只有 0.112 組左右。假如大盲正好拿 K☘️9❤️，再扣掉和手牌衝突的組合，對面只剩約 0.098 組。',
        '試著做一個實戰假設。BTN 原本拿 K❤️Q❤️ 全部下注，現在改成每十次有一次過牌，其他牌先不變。光這一組牌就會多留 0.1 組，超過原本所有可以和你同時拿到的牌加起來。',
        '對上這手 K❤️Q❤️，原本的大盲中對就領先。對方河牌中 K，你會有 K 和 9 兩對，他要發 Q 才能反超。換成有人把 AK 慢打，想靠同一對 9 取價值就難得多。兩個人都比解常過牌，該不該小打的方向可能完全相反。'
      ],
      chart:chart('9☘️ 發出後，BTN 剩下的等效組合數',()=>byDepth(dry,id=>+jointDeal(id)[0].mass.toFixed(3)),
        '一手特定花色的 KQ 有一組。即使只改變它十分之一的打法，對這麼小的過牌範圍也可能有決定性的影響。',null,' 組')
    },
    {
      title:'換回 7🔷6☘️5☘️，拿同樣的問題再算一次',
      paragraphs:[
        '試著保留位置、深度和轉牌，翻牌換成 7🔷6☘️5☘️。在這張牌面，BB 跟注進來的小牌可以組成兩對、順子和各種聽牌。BTN 很多兩張高牌即使現在下注，也得面對過牌加注。',
        '這時候 BTN 要留下一段有能力在轉牌跟注、加注甚至慢打的牌。我們一樣先看他在大盲過牌之後跟著過了多少。',
        '這次到了 9☘️，光 30bb 的 BTN 就剩約 299 組。剛才 K❤️Q❤️ 的 0.1 組，放在這個分母裡，影響連千分之一都不到。另一個細節是 BB 的下注率從 20bb 的 27.5% 降到 30bb 的 23.7%，50bb 再升到 49.7%。剛才一路增加的形狀也沒有留下來。'
      ],
      chart:chart('低連張翻牌，BB 過牌後 BTN 跟著過牌的比例',()=>byDepth(connected,id=>percent(checks(id))),
        '這裡有一半左右會再過牌。接下來去分哪些 8、哪些梅花、哪些超對走進轉牌，才有機會整理出常用的判斷。','call')
    }
  ],
  transfer:'30bb 的 A62，BB 拿 K☘️9❤️ 在轉牌打兩倍池，明明顯示的 EV 高於過牌，怎麼一次都不打？',
  resolution:'這格寫的是打 11.4bb 約 3.575bb，過牌約 2.644bb，卻有 64.4% 過牌，兩倍池則是 0%。這麼少走到的分支，行動頻率和 EV 的排序可能受求解收斂精度影響。光看這張表無法確定誤差有多大，也不能據此說實戰漏打兩倍池就少賺 0.931bb。',
  rule:'看轉牌報表，多往前查一個決定。對手很少留下這條線，而你遇到的人卻常走到這裡，先找出他多留下的是哪類牌，優先調整那些牌最怕遇到的打法。'
};

export const turnChecks=[position,reach];
