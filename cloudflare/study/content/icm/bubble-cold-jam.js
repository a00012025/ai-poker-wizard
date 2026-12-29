import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {step} from '../final/prize-open-evidence.js';
import {combos,ev} from '../final/seat-evidence.js';

const open='i15-CO',first='cold-11564-CO-BTN',co='cold-11564-cold-CO';
const small='fu-11564-cold-BTN-R12',shove='fu-11564-cold-BTN-R30';
const blinds=['cold-11564-cold-SB','cold-11564-cold-BB'];
const hands=['55','A4s','AJo','QQ','KQo'];
const one=read=>()=>hands.map(h=>[h,read(h)]);
const two=(list,a,b,read)=>()=>list.flatMap(h=>[a,b].map((name,i)=>[h+' '+name,read(h,i)]));
const colors=(list,...pair)=>list.flatMap(()=>pair);
const price=(h,i)=>versus(co,h,i?'R30':'R12');
const premiums=['AA','KK','QQ','AKs','ATo','A9s'];

const fives={
  id:'bubble-cold-fives',focus:'55',holding:'5s5d',
  nodeIds:[small,shove,first,co,open,...blinds],
  tags:['千人賽','翻前','泡沫期','ICM','CO','BTN','30bb','3bet','4bet','5bet',...hands],
  title:'泡沫期 BTN 的 55，敢推回 30bb，卻不肯跟同樣的 24bb？',
  intro:'千人一般賽剩 152 人，這桌八家各 30bb。CO 開到 2bb，你在 BTN 拿 5♠️5🔷 加到 6bb，兩盲棄牌。CO 再加到 12bb，你把剩下的 24bb 全推進去。要是 CO 先推 30bb，你卻該把 55 棄掉。',
  question:'兩次都要把手上的 24bb 放進去。是哪一種情況，你還能讓兩張高牌棄牌？',
  feedback:'先看這六組 55 原本有幾組會加到 6bb。再把 CO 的兩個尺寸拆開，看看 AA、KK 和 ATo 各去了哪裡。',
  sections:[
    step('先別拿每一組 55 都加到 6bb',[
      '回到 CO 剛開到 2bb。BTN 的 55 約 66.44% 平跟，21.25% 棄牌，只有約 12.31% 加到 6bb。這三種選擇都很接近，平跟只比加注多約 0.0016 個獎金 EV 單位。',
      '同樣能加到 6bb，A4s 只有 22.63% 走這條路，另有約 63% 直接推 30bb。QQ 則六組全加到 6bb。後面解釋的打法，只適用於你已經加到 6bb 的時候。',
    ],'千人賽剩 152 人，BTN 面對 CO 開 2bb，拿到這些牌多常加到 6bb？',
    one(h=>rate(first,'R6',h)),
    '這一刻小盲和大盲都還沒行動。BTN 全部手牌約 9.03% 加到 6bb，直接推的約 0.78%。','%','raise'),
    step('輪到 CO 再加注，55 只剩不到一組',[
      '六組 55 乘 12.31%，是 0.7386 組。A4s 原本只有四組，乘 22.63%，反而有 0.9052 組。KQo 雖然不到一半加注，十二組乘 48.28%，還有約 5.79 組，接近六組 QQ。',
      '現在兩盲都已棄牌。無論 CO 接著加到 12bb 還是推滿，輪回 BTN 時自己的這幾手都從同一個數量開始算。不是 CO 選了大尺寸，你才少算幾組 55。',
    ],'先按 BTN 自己加到 6bb 的頻率加權，每手有幾組走到下一次決定？',
    one(h=>nodes[small].hands[h].reach),
    '這裡沒有乘上其他人選到這條路的機率。兩個尺寸各有 41 種 BTN 手牌的回應明細，另有 66 約 0.0072 組、A5s 約 0.0068 組未列。',combos,'raise'),
    step('CO 除了拿 AA 加到 12bb，還有哪些牌？',[
      '兩盲棄牌後，CO 約 62% 棄牌、9% 跟注、5.81% 加到 12bb、23.13% 直接推。小尺寸只占兩種再加注合計的約五分之一。',
      'CO 拿六組 AA 都會加到 12bb，拿六組 KK 都直接推到 30bb，拿 QQ 也幾乎都推。只看這裡會以為加到 12bb 一定很強。再看 ATo，十二組約有 3.69 組用小尺寸，直接推卻一組也沒有。A9s 則兩種尺寸都用。',
    ],'已經開到 2bb 的 CO，面對 BTN 加到 6bb，各手怎麼分配兩種再加注？',
    two(premiums,'到 12bb','推 30bb',(h,i)=>rate(co,i?'R30':'R12',h)),
    '每組兩列加起來未滿 100%，其餘平跟或棄牌。這裡先不扣 BTN 的牌。','%',colors(premiums,'raise','jam')),
    step('BTN 的 55 和 A4s 都敢再推，卻都不跟推',[
      'CO 加到 12bb，底池 20.5bb。你平跟要補 6bb，翻牌底池 26.5bb，兩人各留 18bb。你若推回去，CO 還得決定最後 18bb 要不要跟。他若棄牌，你就拿下現在的 20.5bb。',
      '換成 CO 先推，你跟完就是兩人攤牌。BTN 拿 55，遇到 12bb 每次都推回去，遇到 30bb 每次都棄牌。A4s 也幾乎一樣。QQ 卻會對小尺寸平跟約 27%，對 CO 全下每次跟。',
    ],'同一手 BTN 的牌，面對 12bb 時有多常推回去，面對 30bb 又有多常跟？',
    two(hands,'再推','跟推',(h,i)=>i?rate(shove,'C',h):rate(small,'R30',h)),
    '兩列分屬兩個決策，不能相加。第一列沒推，還可能平跟 6bb。第二列沒跟就一定是棄牌。','%',colors(hands,'jam','call')),
    step('對 12bb，平跟 55 其實也比棄牌好',[
      'CO 選小尺寸，55 平跟比棄牌多約 0.454，推多約 0.728。兩邊都有利，推比跟再多 0.274。A4s 也是兩種選擇都勝過棄牌，推約多贏 0.126。',
      'AJo 很不同。推和棄差不多，平跟卻多約 0.113。你若把 CO 的 ATo、A9s 都趕走，也趕走了翻牌同中一對 A、你能靠 J 踢腳贏的牌。KQo 則不管跟或推都比棄牌差。',
    ],'只看 CO 加到 12bb，BTN 平跟與全下各比棄牌多多少？',
    two(hands,'跟','推',(h,i)=>gap(small,h,i?'R30':'C','F')),
    '數字是同一手牌拿兩個行動跟棄牌比的獎金 EV，不能把它當成翻牌前多贏的 bb。',ev,colors(hands,'call','jam')),
    step('拿到 55，面對 CO 直接推還有約 45% 權益',[
      '扣掉兩張 5，只看有逐手明細的對手。CO 加到 12bb 約剩 27.78 組，光 AA 就占約 22%。他先推到 30bb，卻有約 107.44 組，其中一組 AA 都沒有。可是 66 到 KK 合計約占三分之一，55 仍會遇到許多更大的對子。',
      '假設發完五張公牌，55 對兩個尺寸的範圍分別約有 47.08% 和 44.51%。前者是假設不再下注，不能當成你推回去又被跟的權益。後者是面對全下的兩家估算，還沒算另外六家的棄牌。',
    ],'只看兩家攤牌，BTN 各手單挑 CO 兩種再加注範圍的估計權益',
    two(hands,'對 12bb','對 30bb',(h,i)=>percent(price(h,i).eq)),
    '按合法花色和公牌每種對戰抽樣 25 萬次，再按有明細的 79 種 CO 手牌加權。另有約 0.019 組 J5s 開池後未列回應。'),
    step('補 24bb 的籌碼門檻只有 38.4%，為什麼還棄？',[
      '若 CO 先推，你補 24bb 爭 62.5bb，單看籌碼需要 38.4%。兩家試算的 55 高於這個數字，但你現在棄牌還有 24bb，跟輸就出局。千人賽快進錢圈，兩個結果的獎金價值差很多。',
      '直接回到一般賽原解。55 跟比棄少約 2.146 個獎金 EV 單位，A4s 和 KQo 也各少兩個單位以上。QQ 則多約 2.593。拿 38.4% 當成這場比賽的跟注標準，會多跟不少手。',
    ],'CO 已經全下，BTN 現在跟注相對棄牌的獎金 EV',
    one(h=>gap(shove,h,'C','F')),
    '沒有用兩家估算反推精確的泡沫期門檻。這張圖直接比較原解中同一手跟與棄的價值。',ev,'call'),
  ],
  transfer:'如果你在 BTN 拿 AQo 呢？CO 先推，原解約四分之三棄牌，可以把跟注當成嚴重錯誤嗎？',
  resolution:'不能。AQo 跟注反而比棄牌略高約 0.00649，和 55 的差距完全不同。兩個選擇接近時，留意收斂誤差，先處理代價更大的錯誤。',
  rule:'BTN 加到 6bb 後，看清對手還留多少。你能再推時，對手還有一次棄牌的機會。對手先推，手上這一對就得靠攤牌來贏。',
};

const last='response-11564-cold-jam';
const trace=['AA','AKs','AKo','AQs','AQo','ATo','A9s','K2s'];
const aces=['AQs','AQo'];
const track=read=>()=>trace.map(h=>[h,read(h)]);
const group=(h,action)=>versus(last,h,action);
const row=(g,h)=>g.kept.find(t=>t.name===h);
const weight=(g,h)=>+(row(g,h)?.w??0).toFixed(4);
const pushedByButton=h=>versus(small,h,'R30');

const lastAce={
  id:'bubble-cold-last-ace',focus:'AQs',holding:'AsQs',
  nodeIds:[last,co,small,open,first],
  focusByNode:{[small]:'AQo',[first]:'AQo'},
  tags:['千人賽','翻前','泡沫期','ICM','CO','BTN','30bb','4bet','5bet','跟注全下',...trace],
  title:'CO 已經加到 12bb，BTN 推滿 30bb，AQs 和 AQo 差在哪？',
  intro:'千人一般賽剩 152 人，這桌每人 30bb。你在 CO 拿 A♠️Q♠️ 開到 2bb，BTN 加到 6bb，兩盲棄牌。你再加到 12bb，BTN 推滿 30bb。你跟最後 18bb。只把 Q♠️ 換成 Q🔷，卻有約 97% 棄牌。',
  question:'你拿 AQ 都會擋住一張 A、一張 Q。換了花色，BTN 還剩幾組 AA、KK 和 AK 會推？',
  feedback:'把兩步分開。第一步算有幾組能到這裡，第二步看碰上同一手牌，有沒有同花可以差多少權益。',
  sections:[
    step('先加到 12bb，已經是兩手不同的選擇',[
      '大多數時候你拿 AQs 面對 6bb 會平跟，約 28.82% 再加到 12bb。拿 AQo 則有約 69% 直接推，只有 6.41% 加到 12bb。接下來只比較兩手都加到 12bb 的情況。',
      '拿 AA 時，你每次都加到 12bb。拿 ATo 約三成也加這個尺寸。先前用了同一個尺寸，收到全下卻不一定要用同一個方式回應。',
    ],'CO 開到 2bb，遇到 BTN 的 6bb，這八手各多常再加到 12bb？',
    track(h=>rate(co,'R12',h)),
    '兩盲已經棄牌。這時 CO 還可以棄牌、平跟或先推 30bb，圖中只列加到 12bb。','%','raise'),
    step('四組同花 AQ，走到最後反而比十二組不同花 AQ 多',[
      '四組 AQs 乘 28.82%，有 1.1528 組。十二組 AQo 乘 6.41%，只有 0.7692 組。同樣算 AKo，約 10.24% 加到 12bb，最後也只有約 1.23 組。',
      'AKs 雖也只有四組，卻幾乎都走這條路。要估計 CO 再加以後有多少 AK，兩種花色要分開算，直接放進十六組會多算十組以上。',
    ],'BTN 推回來後，CO 這八手各有幾組能決定跟或棄？',
    track(h=>nodes[last].hands[h].reach),
    '只乘 CO 自己先前選這個尺寸的頻率，沒乘上 BTN 全下的機率，也沒指定 BTN 的底牌。',combos,'raise'),
    step('面對全下，CO 只剩五種牌有跟注',[
      'BTN 推滿 30bb，底池 44.5bb。你補 18bb，爭 62.5bb，籌碼打平價 28.8%。若你棄牌，還有 18bb。兩家都打光，輸的人就出局。',
      'CO 整體跟約 44.23%。在有逐手明細的牌裡，CO 拿 AA、AKs、AKo 和 AQs 每次都跟。AQo 只有 3.49% 跟，換算不到 0.027 組。剩下十七種牌都棄。光是 ATo 和 A9s，就有約 5.69 組會棄。',
    ],'已經加到 12bb，確認 BTN 推滿後，CO 這八手的跟注率',
    track(h=>rate(last,'C',h)),
    '最後一步有 22 種牌約 28.05 組的明細。前一步另有九種牌合計約 0.039 組，沒有逐手回應，不能一律當作棄牌。','%','call'),
    step('你換了一張 Q 的花色，BTN 剩幾組大牌？',[
      '你拿 A♠️Q♠️ 或 A♠️Q🔷，對方都剩三組 AA、三組 QQ、六組 KK。還要乘上 BTN 加到 6bb 後再推的比例。AA 只有 18.32% 推，三組乘上去只剩約 0.55 組。KK 約 98% 推，還有約 5.86 組。',
      '對方也拿 AQ 才看得出這次花色的差別。你拿同花，對方三張 A 配三張 Q，再扣三種同花，剩六組 AQo。你拿不同花，只能扣兩種同花，剩七組 AQo。乘上他先加到 6bb 的 36.81%，再乘上推回來的 33.27%，多約 0.12 組。',
    ],'扣掉 CO 的 AQ，BTN 用這六手推回 30bb 各剩幾組？',
    ()=>aces.flatMap(h=>['AA','KK','QQ','AKo','AKs','AQo'].map(k=>[h+' 對 '+k,weight(pushedByButton(h),k)])),
    '別把兩人的 AQ 混在一起。BTN 拿 AQs 起初就會平跟 CO 的開池，沒有先加到 6bb。',combos,'jam'),
    step('對手拿的是同一種 AK，權益還會差多少？',[
      '單挑 BTN 的 AKo，AQs 約有 30% 權益，AQo 約 26%。兩手同樣落後，卻有不同的反超機會。假設對方拿 A❤️K☘️，公牌是 9♠️6♠️3🔷2☘️8♠️，你拿 A♠️Q♠️ 有同花，換成 A♠️Q🔷 就輸給對方的 K 踢腳。',
      '遇上 BTN 的 55，同花也能從約 46% 拉到 48%。若對上他的 A4s，兩種 AQ 本來都靠踢腳領先。AQs 有約 69.77% 權益，AQo 有約 68.39%。',
    ],'固定 BTN 的一手全下牌，CO 拿 AQs 或 AQo 各有多少攤牌權益？',
    ()=>['KK','AKo','AKs','55','A4s'].flatMap(k=>aces.map(h=>[h+' 對 '+k,percent(row(pushedByButton(h),k).eq)])),
    '按每組對戰的合法花色與公牌抽樣 25 萬次，平手各半。先不計另外六家的棄牌。'),
    step('AQo 單挑也有 43%，怎麼還不夠？',[
      '把其餘牌都放回來。扣掉你的牌，BTN 有明細的全下範圍約 33 組，對 AQs、AQo 略有不同。你能分回的底池卻從約 46% 降到 43%。',
      '兩手都遠高於 28.8%。但棄牌保住的 18bb 還能等其他人先出局。拿額外的籌碼和失去比賽資格，對獎金的影響不成比例。這兩個單挑數字無法直接判斷該跟或棄。',
    ],'只看兩家，CO 單挑 BTN 先加到 6bb 再推回 30bb 的估計權益',
    ()=>['AKo','AQs','AQo','A9s','ATo'].map(h=>[h,percent(pushedByButton(h).eq)]),
    'BTN 加到 6bb 後有 41 種手牌的回應明細。另有 66 和 A5s 合計約 0.014 組沒列，這裡用有明細的牌加權。'),
    step('到哪一手才值得冒出局風險？',[
      '回到這桌的獎金 EV。AQs 跟比棄多約 0.484，AQo 卻少約 0.047。原解仍保留少量 AQo 跟注，別把這個低頻動作解讀成跟注更賺。若是 K2s，跟一次就少約 3.25，差距大得多。',
      '從前一個決定看，K2s 加到 12bb 只比棄牌多約 0.00189。你有機會在那一步讓 BTN 放棄，但輪到你面對全下，這個機會已經用完了。',
    ],'CO 最後補 18bb 相對棄牌的獎金 EV',
    track(h=>gap(last,h,'C','F')),
    '只比較同一次決定裡的兩個行動。AQo 會跟少數幾次，仍要留意原解的收斂誤差。',ev,'call'),
  ],
  transfer:'你現在坐 BTN，拿 55 推回去。CO 的 ATo 和 A9s 一共約 5.69 組會棄，手上的兩張 5 會擋掉其中幾組？',
  resolution:'一組也不會。對手的六組 AA 也同樣全部留下。需要算的是棄牌和跟注各剩多少，以及真的被跟時，55 能贏哪些牌。',
  rule:'先用自己的前一步算出真正走到全下的組數，再區分擋住對方幾組和遇到時能贏多少。花色不同，有時第二件事影響更大。',
};

// Chip-only counterfactual from the current decision. Tournament EV remains separate.
function chipGain(h){
  const f=group(h,'F'),c=group(h,'C');
  const risk=nodes[last].pot-nodes[small].pot;
  const final=nodes[last].pot+18;
  return +(f.share*nodes[small].pot+c.share*(final*c.eq-risk)).toFixed(2);
}

const pushed={
  id:'bubble-cold-pushed',focus:'55',holding:'5s5d',
  nodeIds:[small,last,co,first,open],focusByNode:{[last]:'ATo'},
  tags:['千人賽','翻前','泡沫期','ICM','CO','BTN','30bb','4bet','5bet','阻擋效應',...hands],
  title:'BTN 推 55，一組跟注牌都沒擋到，為什麼還比 A4s 更值得推？',
  intro:'千人賽剩 152 人，每人 30bb。CO 開到 2bb，你在 BTN 拿 5♠️5🔷 加到 6bb，兩盲棄牌，CO 再加到 12bb。你若推滿，CO 還得補 18bb。換成 A♠️4♠️，能讓他更常棄牌，卻不代表推比跟好更多。',
  question:'如果少遇到三組 AA 是好事，少遇到幾組一定會棄的 ATo 呢？',
  feedback:'把 CO 跟的牌和棄的牌分開扣。除了算他多常會棄，也算一旦被跟，自己的牌還能贏多少。',
  sections:[
    step('拿 55 推，CO 的跟注牌有幾組？',[
      '先不看你的底牌。CO 加到 12bb 以後，有最後回應明細的 22 種牌合計約 28.05 組。其中約 15.65 組棄牌，12.41 組跟。CO 拿 AA、AKs、AKo、AQs 都跟，另外只拿極少量的 AQo 跟。在這 22 種牌裡，沒有一手跟注牌帶 5。',
      '你拿兩張 5，CO 的 A5s、A5o 都少了一半。它們在這裡會棄，棄牌組數降到約 15.33，跟注卻還有約 12.41 組。拿 A4s，跟注降到約 7.81 組，棄牌也一起降到約 12.26 組。',
    ],'扣掉 BTN 底牌，CO 面對 30bb 各還有幾組棄、幾組跟？',
    two(hands,'棄','跟',(h,i)=>+group(h,i?'C':'F').weight.toFixed(2)),
    '先按 CO 到達 12bb 的組數乘上最後的回應頻率。另約 0.039 組未列明細，以下都只算有明細的牌，不計另外六家的棄牌。',combos,colors(hands,'fold','call')),
    step('A4s 擋掉不少棄牌，怎麼還是比較常推得動？',[
      '拿 55，約 15.33 除以 27.74，估計 CO 棄約 55.27%。拿 A4s，約 12.26 除以 20.07，反而棄約 61.10%。你拿掉的跟注牌占原本跟注範圍的比例更高。',
      '拿 AJo 也有一張 A，留下約 7.81 組跟注，卻只留約 12.11 組棄牌。因為手上多了一張 J，對方連 AJo 都少幾組。這手是 CO 加到 12bb 又會棄掉的牌。',
    ],'把每手剩下的棄牌組數除以該手所有回應組數，估計 CO 有多常棄牌？',
    one(h=>percent(group(h,'F').share)),
    '這些是固定 BTN 底牌後的兩家估計。沒有指定 BTN 的牌時，CO 原解整體棄約 55.77%。','%','fold'),
    step('一張 A 和一張 K，都能擋住 AK',[
      '你拿 A♠️4♠️，對方的 AA 從六組剩三組，AKs 也少了一組。K♠️Q🔷 一樣能擋一組 AKs，AA 卻六組都在。拿 QQ，這兩手都沒擋到，但對方的 AQs 從四種花色只剩兩種。',
      'AKs 的四組幾乎全走到 12bb，AKo 的十二組卻只有約 1.23 組。能擋三組原始 AKo，最後實際只少約 0.31 組跟注。算阻擋時，別忘了對方先前做過什麼。',
    ],'只看 CO 最後跟注的 AA 和 AKs，BTN 換牌各剩多少組？',
    two(hands,'對 AA','對 AKs',(h,i)=>+weight(group(h,'C'),i?'AKs':'AA').toFixed(2)),
    '圖上以兩位小數呈現。AKs 沒被擋住時約 3.9996 組，擋住一種花色後約 2.9997 組。',combos,'call'),
    step('能趕走同一手 ATo，價值也不同',[
      'CO 拿 ATo 或 A9s，遇到全下都棄。假設他原本有機會看到五張公牌，55 對這兩手平均只能拿回約 53%。推得掉兩張高牌，能讓對手失去不少反超機會。',
      '你換成 AJo，同樣讓 ATo 棄牌，卻是讓一手被自己壓住踢腳的牌離開。若平跟後翻出 A🔷8☘️3❤️，你拿 A♠️J🔷，對方拿 A❤️T♠️，兩家都中頂對，你還領先。',
    ],'假設發完五張公牌，BTN 對兩手確實會棄的牌各有多少權益？',
    ()=>['ATo','A9s'].flatMap(k=>hands.map(h=>[h+' 對 '+k,percent(row(group(h,'F'),k).eq)])),
    '每種對戰按合法花色與公牌抽樣 25 萬次，平分各半。以棄掉的牌做對照，沒有假設它們真的會跟。'),
    step('A4s 被跟只剩 23.5%，55 還有約 36%',[
      '拿 A4s，CO 的棄牌範圍裡有很多 A 高會贏你。你若能把它們趕走很有利，但對方真跟，這手只剩約 23.5% 權益。55 雖然沒有擋住 AA，被 AKs 跟注還有約 52% 權益，對全部跟注牌也還有約 36%。',
      'QQ 被跟的權益居然和 55 很接近。你沒有擋到 AA，反而少遇到一部分自己領先的 AQ。兩手遇到 KK、JJ 的差別，在這裡也派不上用場，CO 沒拿 KK 加到 12bb，JJ 只有極少數走這條路。',
    ],'BTN 對 CO 會棄的牌和會跟的牌，分開算攤牌權益',
    two(hands,'對棄牌','被跟',(h,i)=>percent(group(h,i?'C':'F').eq)),
    '每手各列分開加權。遇到 CO 棄牌，BTN 實際會拿下整個底池，不需要發公牌。'),
    step('試著只算籌碼，連 KQo 推都能賺？',[
      '若你推 55，CO 棄牌就拿下現在的 20.5bb。他跟注，你再投入的 24bb 換來約 36.34% 的 62.5bb，平均少約 1.29bb。兩種結果按發生機率加權，推相對現在棄牌約多 10.75bb。',
      'KQo 被跟的權益只有約 18%，但還能讓對方棄約 58%。照同一套算法，推仍多約 6.55bb。這和原解的選擇完全不同。此處沿用泡沫期對手的棄牌策略，卻只算自己的籌碼得失，並沒有重算一場只看籌碼的比賽。',
    ],'假設 CO 維持泡沫期的跟棄比例，只看 BTN 推比現在棄多拿幾個盲注',
    one(chipGain),
    '棄牌時還有 24bb。把先前加到 6bb 的投入也當成這一次的成本，就會重複扣掉。','bb','jam'),
    step('回到泡沫期，要和最好的替代選擇比',[
      '仍在千人賽剩 152 人。KQo 推比棄少約 0.388 個獎金 EV 單位，連平跟也比棄差，應該棄。AJo 推只略勝棄牌，跟卻比推多約 0.110。兩手都不推，接著的動作並不一樣。',
      '55 和 A4s 能推，也都能跟。推比跟各多約 0.274 和 0.126。手上這對 5 沒幫你擋掉強牌，被跟卻比 A4s 有更多贏法。',
    ],'原解中 BTN 推滿 30bb 的獎金 EV 減掉平跟 12bb 的獎金 EV',
    one(h=>gap(small,h,'R30','C')),
    '圖上只比推和跟。負值還要檢查棄牌，像 KQo 就是三個選擇裡棄牌最好。',ev,'jam'),
  ],
  transfer:'拿 AA 呢？擋住對方更多願意跟的牌，值得每次都推嗎？',
  resolution:'AA 在這裡約 82% 平跟，推比跟略低約 0.012。跟注只要補 6bb，翻牌有 26.5bb，兩人各剩 18bb，對方原本會棄的牌能繼續留在底池。',
  rule:'能讓對手更常棄牌只是全下的一部分。還要看他會棄掉哪些牌、被跟時剩多少權益，以及平跟能留住哪些你佔優勢的牌。',
};

export const bubbleColdJam=[fives,lastAce,pushed];
