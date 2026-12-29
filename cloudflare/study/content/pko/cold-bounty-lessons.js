import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,opponentGroup} from '../core/bubble-charts.js';
import {percent} from '../core/defence-ranges.js';
import {both,step} from '../final/prize-open-evidence.js';
import {combos,ev} from '../final/seat-evidence.js';
import {holdingShares} from '../preflop/joint-folds.js';
import {subset} from './range-slice.js';
import {opening,button,co,sb,bb,facingCO,facingSB,facingBB,
  tags,middle,suitedWheel,labels,weight} from './cold-bounty-lines.js';

const wheel=[...suitedWheel,'A2o','A3o','A4o','A5o'];
const reply=facingCO[0];
const dominated=['AJs','AJo','ATs','ATo'];
const strong=h=>['AA','KK','QQ','AKs','AKo'].includes(h);
const share=(id,cards)=>holdingShares(id,cards,strong,'R4.5');
const foldCall=['fold','call','fold','call','fold','call'];

// Filter by the hero's two cards first, then count only BTN's 4.5bb action.
function remaining(hero,groups){
  return ()=>{
    const ranges=button.map(id=>opponentGroup(id,hero,'R4.5'));
    return groups.flatMap(([name,hands])=>ranges.map((g,i)=>[(i?'PKO ':'一般 ')+name,weight(g,hands)]));
  };
}

// The prior 3bet is already part of the button's reach at the response.
function splitReply(id,hero,groups){
  return ()=>groups.flatMap(([label,hands])=>['F','C'].map((code,i)=>
    [label+(i?' 跟注':' 棄牌'),weight(opponentGroup(id,hero,code),hands)]));
}

const jack={
  id:'pko-cold-jack',focus:'QJs',holding:'QsJs',
  tags:[...tags,'QJs','QJo','JTs','KJs','冷 4b','阻擋牌'],
  title:'BTN 都有一成三加到 4.5bb，小盲的 QJs 怎麼從全棄變成幾乎每次推？',
  intro:'千人 PKO 剩 152 人。棄牌到 CO，他有 24bb，開到 2bb。BTN 有 32bb，再加到 4.5bb。你在小盲有 36bb，拿 Q♠️J♠️，大盲還有 34bb 沒行動。',
  question:'換成一般賽，八家的籌碼和前面兩次加注都一樣。BTN 在兩桌都大約有 13% 加到 4.5bb。你拿這手牌，還有什麼值得分開看的？',
  feedback:'先挑三種對手翻開來的牌。如果是 Q9s，兩人一起中 Q，對手常輸在踢腳。換成 88，他現在領先，你有兩張高牌可以追。若是 AQo，就輪到你擔心中 Q 還得多跟一兩次。這三種牌在那一成三裡各有幾組？',
  nodeIds:[sb[1],sb[0],...button,...opening,facingSB[1]],
  focusByNode:{[button[0]]:'Q9s',[button[1]]:'Q9s',[facingSB[1]]:'AQo'},
  thirdStudy:'third/11943/cold-SB/QJs/model/11617',
  sections:[
    step('先把 BTN 平跟的牌移開',[
      '從 UTG 起，八家有 22、26、28、38、24、32、36、34bb。一般賽 CO 有 19.92% 開到 2bb，PKO 有 20.39%。BTN 面對這個尺寸，分別有 2.37% 和 2.42% 平跟。你如果看到他只跟，輪到你可以擠壓。這次他已經 3bet 了。',
      '只看加到 4.5bb 的 13.01% 和 12.99%。一般賽的 Q9s 每次棄牌，JTs 有三成多平跟，兩手都不加注。PKO 幾乎每次拿 Q9s 加，連 JTs 也有約 46% 加。A2s 剛好往另一個方向走。'
    ],'BTN 拿到這手牌，面對 CO 開到 2bb，加到 4.5bb 的比例',
    both(button,['Q9s','A2s','88','JTs'],(id,h)=>rate(id,'R4.5',h)),
    'PKO 的 88 還有 58.88% 平跟。看到 4.5bb 就只算另外的 41.12%，六組裡剩約 2.47 組。','%','raise'),

    step('你在小盲，還有三家可能跟注你',[
      '底池有 9bb。這兩份解給小盲的選項是棄牌、加到 9bb 或推到 34bb，沒有平跟。為什麼最多到 34bb？因為還有大盲，他跟注，你輸了只剩 2bb。若只有 BTN 跟注，兩人各打 32bb，你輸了還有 4bb。只剩 CO 跟注，你輸了還有 12bb。',
      '在 PKO，只要有一家跟注全下，你就有機會淘汰他。一般賽和 PKO 的整體推率分別是 1.96% 和 4.59%。其中 QJs 從全棄變成 97.36% 推。把它換成 QJo 或 JTs，兩桌卻都棄牌。'
    ],'小盲面對 CO 開池、BTN 再加注，推到 34bb 的比例',
    both(sb,['QJs','QJo','JTs','KJs'],(id,h)=>rate(id,'R34',h)),
    '兩桌的 KJs 都能推。最明顯的差別落在 QJs，同樣是 suited broadway，兩手牌的打法卻沒有一起改變。','%','jam'),

    step('拿著兩張黑桃，還能遇到幾組 Q9s？',[
      'Q♠️ 已經在你手上，四組 Q9s 剩三組。乘上 PKO 裡 BTN 的 99.89%，幾乎三組都在。JTs 也只剩三組能拿，乘上 45.67%，這次再加注裡約有 1.37 組。再放進 QTs 和 T9s，四手合計約 8.07 組。',
      'PKO 裡，BTN 再加注的 AQo 也還有約 8.59 組。若直接單挑攤牌，QJs 對 AQo 只有 31.19% 權益，對圖中的四手同花牌按組數加權後則有約 69.21%，碰上 77 到 TT 約有 48.12%。同花牌和中對子在 PKO 都變多了。新增的牌裡有你明顯領先的，也有不少你還得去追的。'
    ],'扣掉你的 Q♠️J♠️，BTN 加到 4.5bb 的範圍各剩幾組？',
    remaining('QJs',[['四手同花',['QTs','Q9s','JTs','T9s']],['77～TT',middle],['A2～A5',wheel]]),
    '四手同花指 QTs、Q9s、JTs、T9s。A2 到 A5 同花與不同花都算。先只扣你的牌，下一步再把 CO 的開池範圍算進來。',combos,'raise'),

    step('CO 還在，不能只防 BTN 的大牌',[
      '假設要數的是 AA、KK、QQ 和所有 AK。把 CO 開到 2bb、BTN 加到 4.5bb 的實際比例套回每種花色組合，扣掉你的底牌，也排除兩人拿到同一張牌的情況。',
      'PKO 的 CO 約有 11.95% 是這幾手，BTN 約 19.81%。直接相加會把兩人同時拿到的 1.96% 多算一次。扣回來，至少一家拿到約 29.80%。換成 J♠️T♠️，QQ 六組都還在，這個比例升到 31.71%。'
    ],'PKO 已看見兩次加注，估計前面有人拿 QQ 以上或 AK 的機率',()=>{
      const q=share(button[1],'QsJs');
      return [['QJs · CO',percent(q.opener)],['QJs · BTN',percent(q.response)],['QJs · 兩家都有',percent(q.both)],
        ['QJs · 至少一家',percent(q.either)],['JTs · 至少一家',percent(share(button[1],'JsTs').either)]];
    },'沒有把前面四家的棄牌資訊或大盲的未知底牌另作推算。這裡數的是底牌，不代表他們一定會跟注全下。'),

    step('QJo 一樣擋到 QQ，為什麼差這麼多？',[
      '把你手裡的 J♠️ 換成 J🔷，前兩家至少一家拿 QQ 以上或 AK 仍約 29.83%。這個估計幾乎沒變。改看你對 BTN 再加注範圍的單挑攤牌權益，QJs 約 39.24%，QJo 剩 35.87%。',
      '同樣遇到 AQo，QJs 還有約 31.19%，QJo 只有 26.94%。手上同花，拿兩張底牌湊成同花的機會就留了下來。換成一般賽，QJs 對整段也有 38.58%。光靠兩家攤牌的數字，仍不能解釋何時該推。'
    ],'假設只和加到 4.5bb 的 BTN 攤牌，小盲的估計權益',
    both(button,['QJs','QJo','JTs'],(id,h)=>against(id,h,'R4.5')),
    '按 BTN 這次加注的組數加權，平手平分。沒有篩選他遇到 34bb 願意跟的牌，也沒計入其他座位。'),

    step('加到 9bb 也能賺，為什麼還要推？',[
      '一般賽 QJs 的兩個加注尺寸都輸給棄牌，PKO 兩個尺寸都贏過棄牌。PKO 推到 34bb 比只加到 9bb 多 0.03079 個 GTOW EV 單位。原解裡有 1.45% 棄牌、1.19% 加到 9bb，兩者的 EV 都低一些，少量混合可能受收斂誤差影響。',
      '如果你只看到 BTN 約有一成三再加注，還不知道他用哪些牌，先從 Q9s、JTs 和中對子查起。碰上只用大對子和 AK 再加注的人，前面那批可能被 QJs 壓制的同花牌就不在了。這兩桌還同時換了獎金結構和賞金，無法把 EV 的變化都歸給某一手牌。'
    ],'小盲拿 QJs，兩種加注和棄牌的獎金 EV 差',
    ()=>sb.flatMap((id,i)=>[9,34].map(size=>[(i?'PKO ':'一般 ')+size+'bb',gap(id,'QJs','R'+size,'F')])),
    '同一桌的兩個尺寸可以相減。跨賽制看各自贏過哪些動作，保留原解的單位。',ev,['raise','jam','raise','jam']),

    step('你推了，剛才那四手同花牌還在嗎？',[
      '回到 PKO。你拿 Q♠️J♠️ 推到 34bb，大盲和 CO 都棄牌。這時 BTN 才要決定。前面數過的 QTs、Q9s、JTs 和 T9s，約 8.07 組全都棄牌。你原本對它們約有 69% 權益，卻沒有一組留下來讓你攤牌。',
      '換成 AQo。你已經拿走一張 Q，BTN 約有 8.59 組加到 4.5bb。遇到你的全下，這手有 20.89% 跟注，約 1.79 組。能讓其餘約 6.80 組棄牌很有價值，因為如果發到河牌，它們對你的 QJs 約有 69% 權益。'
    ],'PKO 小盲拿 QJs 推，其他兩家棄牌後，BTN 怎麼分配這三段牌？',
    splitReply(facingSB[1],'QJs',[['四手同花',['QTs','Q9s','JTs','T9s']],['77～TT',middle],['AQo',['AQo']]]),
    '只扣小盲手裡的 QJs，按 BTN 已經加到 4.5bb 且能核對回應的組合估計。大盲和 CO 棄牌是前提，不是必然。',combos,foldCall),
  ],
  transfer:'換成 PKO 的小盲拿 ATs。這手也能擋掉 AA 和 AK，該照 QJs 一樣推嗎？',
  resolution:'ATs 有 99.95% 加到 9bb。直接推雖然比棄牌多 0.03826，仍然比加到 9bb 少 0.03228 個 GTOW EV 單位。願意進池以後，尺寸還要再選一次。',
  rule:'前面兩家加注，先分開數第一家的開池和第二家的 3bet。用底牌排除相撞的組合，再確認後面還有誰能跟你打到多少。'
};

const five={
  id:'pko-cold-five',focus:'A5s',holding:'As5s',
  tags:[...tags,'A5s','AQo','A4s','冷 4b','阻擋牌'],
  title:'同樣擋一張 A，PKO 的大盲怎麼少推 A5s，反而多推 AQo？',
  intro:'千人賽剩 152 人。CO 有 24bb，開到 2bb，BTN 有 32bb，再加到 4.5bb。36bb 的小盲棄牌。你在大盲有 34bb，拿 A♠️5♠️，底池有 9bb。',
  question:'你比還在牌局裡的兩家都深。一般賽拿 A5s 幾乎每次都推，換成 PKO，連 CO 和 BTN 的賞金都有機會拿，為什麼反而少推？',
  feedback:'先找出少推的那些 A5s 去了哪裡。要是大多改棄牌，該問的是這手還值不值得進池。要是幾乎都加到 9bb，下一步就得看哪些牌更值得用來推。',
  nodeIds:[bb[1],bb[0],...sb,...button,...opening,facingBB[1]],
  focusByNode:{[sb[0]]:'QJs',[sb[1]]:'QJs',[button[0]]:'AJo',[button[1]]:'AJo',[facingBB[1]]:'88'},
  thirdStudy:'third/11943/cold-BB/A5s/model/11617',
  sections:[
    step('小盲一棄牌，最多只能打到 32bb',[
      '輪到小盲時，他能跟你打到 34bb。現在他棄牌，剩下最深的對手是 BTN。你推到 32bb，最多再投入 31bb。若只有 BTN 跟注，你輸了還有 2bb。若只有 CO 跟注，最多各打 24bb，輸了還有 10bb。',
      '原解在這裡沒有平跟。一般賽 A5s 有 99.26% 推，PKO 只剩 1.08% 推，卻有 94.54% 加到 9bb。AQo 反過來，從每次只加到 9bb，變成 88.69% 推。整體推率從 4.41% 到 4.14%，單看這兩個數字很容易錯過這一換。'
    ],'大盲還有 34bb，面對 BTN 的 4.5bb 選哪個 4bet 尺寸？',
    ()=>['A5s','AQo'].flatMap(h=>['R9','R32'].flatMap((code,j)=>bb.map((id,i)=>
      [(i?'PKO ':'一般 ')+h+(j?' 推':' 9bb'),rate(id,code,h)]))),
    '同一手同一桌兩個加注比例相加後，剩下的是棄牌。PKO 的 A5s 還有 4.38% 棄牌。','%',
    ['raise','raise','jam','jam','raise','raise','jam','jam']),

    step('換成 AQo，前面兩家拿到大牌的機率會降多少？',[
      'A♠️5♠️ 和 A♠️Q🔷 都讓對手的 AA 只剩三組，AK 從十六組剩十二組。後一手還拿掉一張 Q，QQ 從六組變成三組。只看這一點，AQo 對大牌的阻擋更多。',
      '把 CO 開池和 BTN 加到 4.5bb 的比例乘回各自能拿到的牌，排除兩家彼此相撞的花色。PKO 裡，拿 A5s 時至少一家有 QQ 以上或 AK 約 26.23%，換成 AQo 仍有 25.21%。兩桌都是 AQo 較低，這個差別解釋不了為什麼只有到 PKO 才大量改推 AQo。'
    ],'已看到 CO 開池、BTN 再加注，至少一家拿 QQ 以上或 AK 的估計機率',
    both(button,['A5s','AQo'],(id,h)=>percent(share(id,h==='A5s'?'As5s':'AsQd').either)),
    '計算只納入你的兩張牌與前面兩家的動作，沒有重新估計前四家和小盲棄牌透露的資訊。'),

    step('BTN 拿哪些牌換掉了小踢腳的 A？',[
      '先只看 BTN。你拿 A5s 時，BTN 的 4.5bb 裡，A2 到 A5 同花和不同花合起來約從 15.22 組降到 8.61 組。一般賽還有約 2.04 組 A5o，PKO 的 A5o 全部離開這個尺寸。',
      '同時，77 到 TT 從 7.94 組變成 15.59 組。只中一張 5 還贏不了這些中對子。原本你對 A2s 有約 55% 權益，改碰到 99 只剩約 34%。再看圖裡組數變動最少的 AT 和 AJ。'
    ],'大盲拿 A♠️5♠️，BTN 加到 4.5bb 還有幾組？',
    remaining('A5s',[['A2～A5',wheel],['77～TT',middle],['AT、AJ',dominated]]),
    'AT、AJ 含同花與不同花。這張圖只扣你的兩張牌，沒有再按 CO 的開池範圍調整組數。',combos,'raise'),

    step('把那十九組 AT 和 AJ 翻開',[
      '換成 A♠️Q🔷，你仍然只擋到一張 A，沒有拿走 T 或 J。PKO 的 BTN 加到 4.5bb，AT 和 AJ 仍是約 19.21 組。若只跟這些牌攤牌，A5s 約有 33.36% 權益，AQo 卻有 73.48%。兩家都中 A，原本是你輸在踢腳，現在你能向踢腳更小的 Ax 拿價值。',
      '碰到 AK 則相反。兩手都常輸在踢腳，A5s 還有同花和用低牌做順子的機會，估計有 31.36%，AQo 只剩 25.26%。兩手都擋掉四組 AK，BTN 還有約十二組 AK 加到 4.5bb。但他面對 9bb 和 32bb 時，未必會用同一批牌繼續。'
    ],'只和 PKO 的 BTN 單挑，對他加到 4.5bb 的各段手牌有多少權益？',()=>
      [['AT、AJ',dominated],['77～TT',middle],['AK',['AKo','AKs']]].flatMap(([name,hands])=>
        ['A5s','AQo'].map(h=>[h+' 對 '+name,subset(opponentGroup(button[1],h,'R4.5'),hands).equity])),
    '每一列只在標出的那段牌裡算加權平均。這 19.21 組已經加注，仍不能假設都會跟注全下。'),

    step('最值得改的是哪一手的尺寸？',[
      'PKO 拿 A5s，加到 9bb 比棄牌多 0.03596，直接推卻比棄牌少 0.01852。兩種加注差 0.05448 個 GTOW EV 單位。改拿 AQo，推雖然佔了近九成，比加到 9bb 只多 0.00609。',
      '再看 A4s。一般賽有 81.27% 推，推的 EV 卻比 9bb 低 0.00749。混合頻率和 EV 高低沒有完全對上，保留求解誤差。PKO 的 A4s 有 47.07% 棄牌，A5s 卻只棄 4.38%。把這兩手都當成可以任選尺寸的同花 A，容易在 A5s 上多冒一次風險。'
    ],'大盲拿同一手牌，推到 32bb 的 EV 減去加到 9bb',
    both(bb,['A5s','AQo'],(id,h)=>gap(id,h,'R32','R9')),
    '正值是推較好，負值是加到 9bb 較好。同桌比較兩個尺寸，各自保留原解的獎金 EV 單位。',ev,'jam'),

    step('大盲推到 32bb，能不能向 AJ 和 AT 拿價值？',[
      '假設你在 PKO 拿 A♠️5♠️，選了那 1.08% 的全下。CO 先棄牌。輪到 BTN，剛才那 19.21 組 AJ 和 AT 一組都沒跟。這段牌原本對你有約 67% 權益，現在放棄了。',
      '改成你拿 A♠️Q🔷 推，AJ 和 AT 仍然有 19.21 組，也都棄牌。你原本對它們的 73.48% 權益，這次就用不上了。兩手真的被跟注時，都還會遇到約十二組 AK，以及將近十一組 77 到 TT。',
      '再看 BB 拿 A5s 推到 32bb、CO 已棄牌的情況。BTN 的 77 幾乎都棄，88 只有 4.75% 跟注，99 和 TT 卻幾乎都跟。四種中對子合計約 4.62 組棄牌、10.97 組跟注。A5s 被這些中對子跟注時只有約 33.47% 的 equity。'
    ],'大盲拿 A5s 推，CO 棄牌，PKO 的 BTN 還有幾組跟到底？',
    splitReply(facingBB[1],'A5s',[['AT、AJ',dominated],['77～TT',middle],['AK',['AKs','AKo']]]),
    '這三段都不帶 5 或 Q。把大盲的 A5s 換成 AQo，圖中每一列組數都不變。這只比較推到 32bb 的結果。',combos,foldCall),
  ],
  transfer:'如果你知道 BTN 常用 77 到 TT 加到 4.5bb，你拿 A5s 時，能先假設全下可以把這段中對子打掉嗎？',
  resolution:'在 PKO，若 CO 先棄牌，BTN 的 77 幾乎都棄，88 只跟 4.75%，99 和 TT 卻幾乎每次都跟。合計約 4.62 組棄牌、10.97 組跟注。A5s 對這批跟注的中對子只有約 33.47% 權益。',
  rule:'大盲能淘汰兩家，先比較手上的 A 是擋掉大牌、壓制對手的 A，還是反過來被壓制。再比較推到 32bb 和加到 9bb 的代價。'
};

const opener={
  id:'pko-cold-return',focus:'QJs',holding:'QsJs',
  tags:[...tags,'24bb','QJs','JTs','QJo','55','AQo','跟注'],
  title:'換到 CO 拿 QJs，兩盲都棄牌了，怎麼在 PKO 反而少推？',
  intro:'千人 PKO 剩 152 人。你在 CO 有 24bb，拿 Q♠️J♠️ 開到 2bb。BTN 有 32bb，加到 4.5bb。小盲 36bb、大盲 34bb 都棄牌，輪回你。',
  question:'若是小盲拿這手，原解幾乎每次推。你現在只要讓 BTN 棄牌就能拿下底池，為什麼反而要把全下換成平跟？',
  feedback:'小盲那次得考慮三家，卻有機會淘汰其中任何一家。你只需要面對 BTN，但他輸給你還有 8bb。這次還多了平跟的選項，先算你要補多少，跟完又剩多少。',
  nodeIds:[co[1],co[0],...opening,...button,...sb,...bb],
  thirdStudy:'third/11943/cold-CO/QJs/model/11617',
  sections:[
    step('你開到 2bb 的牌裡有幾組 QJs？',[
      '一般賽和 PKO，CO 都在四家棄牌後才開池。大約有兩成牌加到 2bb。兩桌拿到 QJs 都每次開到這個尺寸，所以只看你自己的策略，四組都留下來了。',
      '換成 QTo 就不能把十二組都留下。一般賽只有 4.90% 開池，十二組裡約有 0.59 組。PKO 有 37.74% 開，約 4.53 組。另一手 KTo 卻反過來少了兩組多。兩桌的 QTo 和 KTo 開池與棄牌相差都不到 0.0001 個 GTOW EV 單位。先掌握有幾組留下，不必硬背這種接近打平的開池頻率。'
    ],'棄牌到 CO，拿到這手牌開到 2bb 的比例',
    both(opening,['QJs','QTo','KTo'],(id,h)=>rate(id,'R2',h)),
    '這一步還沒看到 BTN 的加注。留下的組數只按 CO 自己開池的頻率算。','%','raise'),

    step('這次補 2.5bb 就能看翻牌',[
      '你和 BTN 已經放了 2bb 和 4.5bb，兩盲和前注另有 2.5bb，底池 9bb。你補 2.5bb，翻牌底池 11.5bb，後手 19.5bb，還不到兩個底池。你沒位置，後面仍可能為了看下一張牌繼續跟注。',
      '一般賽拿 QJs 約 77% 推。PKO 卻有 99.98% 只補到 4.5bb。若直接推，你要再放 22bb。BTN 只要再跟 19.5bb 就能爭 50.5bb，還有機會拿你的賞金。你贏了能拿到底池，卻拿不到他的人頭。'
    ],'CO 已用 QJs 開池，兩盲棄牌後，面對 4.5bb 的選擇',()=>co.flatMap((id,i)=>
      ['F','C','R9','R24'].map((code,j)=>[(i?'PKO ':'一般 ')+['棄牌','跟注','9bb','推'][j],rate(id,code,'QJs')])),
    '這次棄牌會剩下 22bb。補 2.5bb 跟注的即時價格是 2.5 除以 11.5，約 21.74%。這個比例沒有算翻後下注或獎金壓力。','%',
    ['fold','call','raise','jam','fold','call','raise','jam']),

    step('CO 多了哪些牌平跟到 4.5bb？',[
      '輪回 CO，整體跟注率從 6.40% 到 25.21%。QJs 多了約 3.18 組平跟。KQo 兩桌也都每次開，卻從約 2.43 組跟變成 11.96 組，一手就多了九組半。兩手到了 PKO 都幾乎全跟，對整段跟注範圍的影響並不一樣。',
      '再看 55。一般賽只有 92.04% 先開到 2bb，約 5.52 組走到這裡，再乘 11.13% 跟注，只有 0.61 組。PKO 幾乎六組都開，其中 82.52% 平跟，合計約 4.95 組。'
    ],'CO 先開到 2bb、再跟到 4.5bb，各留下幾組？',
    both(co,['QJs','KQo','A9s','55'],(id,h)=>handCombos(id,h,'C')),
    '原解這一步的到達組數已反映最初的開池，不要再乘一次開池率。這裡還沒扣 BTN 自己拿走的兩張牌。',combos,'call'),

    step('AJs、JTs、QJo，哪一手連 2.5bb 都不該補？',[
      'PKO 再看旁邊三手。AJs 全部平跟，JTs 約有三分之二平跟，QJo 卻全部棄牌。若只拿 BTN 加到 4.5bb 的牌單挑攤牌，JTs 約有 37.35% 權益，QJo 約有 35.87%。兩手看起來都超過剛才的 21.74%。',
      '假設翻牌有一張 Q 和兩張小牌。碰上 AQ 或 KQ，QJo 可能中頂對還要跟一兩次，對手的弱牌卻不一定繼續下注。換成 QJs，還有用兩張底牌做成同花的機會。回頭核對翻前原解，QJo 跟注比棄牌少 0.14473，JTs 跟注只多 0.00013。'
    ],'兩個盲位棄牌，CO 面對 4.5bb 時的棄牌率',
    both(co,['AJs','JTs','QJo'],(id,h)=>rate(id,'F',h)),
    '單挑權益按 BTN 加到 4.5bb 的牌估計，扣掉你的底牌，未重建其他家棄牌的資訊。圖上則是兩份原解裡 CO 的實際選擇。','%','fold'),

    step('把推和跟的差額放在一起看',[
      '一般賽 QJs 推得多，但跟注的 EV 還高了 0.00030。這麼接近，可能有求解誤差。PKO 兩個動作都比棄牌好，跟注卻比推多了 0.01549。若只記「這手全下有賺」，就漏了更好的選項。',
      'PKO 的 55 跟得多，推的 EV 反而高 0.00081，同樣接近打平。AQo 才是兩桌都值得直接推的例子。PKO 推比跟高 0.16642，遠比調整 55 的混合比例重要。',
      '沿著 AQo 往上看，AA 卻沒有一起推。一般賽的 AA 每次都加到 9bb，比直接推多約 0.347 GTOW EV。PKO 的 AA 也有約 89% 加到 9bb，其餘平跟。換到 BTN 防守時，要從 CO 最後選擇全下的範圍判斷，不能把開池時的六組 AA 全算進去。'
    ],'CO 推到 24bb 的 EV 減去平跟到 4.5bb',
    both(co,['QJs','55','AQo'],(id,h)=>gap(id,h,'R24','C')),
    '正值表示推比跟好。這裡沒有把棄牌和加到 9bb 混進來，比較整套策略時還要看那兩欄。',ev,'jam'),
  ],
  transfer:'一般賽遇到 4.5bb，AQo 每次推。拿到 AA，也要照著推才能多拿價值嗎？',
  resolution:'一般賽的 AA 每次加到 9bb，這個尺寸比推多 0.34695 個 GTOW EV 單位。PKO 的 AA 也沒有直接推，約 89% 加到 9bb，剩下平跟。看到 CO 全下，別把開池時的六組 AA 原封不動放回去。',
  rule:'開池後只剩一人，先算平跟留下多少後手，再比較推和跟的獎金 EV。能淘汰誰、誰能留下你繼續打，會隨座位改變。'
};

// Hold BTN's final response fixed even for the counterfactual AJs shove.
const candidates=['QJs','AJs'];
const denial={
  id:'pko-cold-denial',focus:'QJs',holding:'QhJh',
  tags:[...tags,'QJs','AJs','AQo','KQo','棄牌範圍的 equity','跟注全下'],
  title:'CO 拿 QJs 推，能打掉多少原本領先的牌？換成 AJs 呢？',
  intro:'千人一般賽剩 152 人。你有 24bb，在 CO 拿 Q❤️J❤️ 開到 2bb。BTN 有 32bb，加到 4.5bb。兩盲棄牌。你推到 24bb，現在底池有 31bb，BTN 還要補 19.5bb。',
  question:'假設這次換成 A❤️J❤️ 推，BTN 仍照同一份策略跟注。哪一手被跟注時有比較多權益？',
  feedback:'兩手都只剩約 32%。最值得往回翻的反而是那疊沒跟注的牌。拿 QJs 時，裡面有不少你很不想一起中 J 的對手。換成 AJs，你可能希望同樣那些牌留在底池。',
  nodeIds:[co[0],reply,button[0],opening[0],co[1],button[1],opening[1],facingCO[1]],
  focusByNode:{[reply]:'AQo',[button[0]]:'AQo',[button[1]]:'AQo',[facingCO[1]]:'KJs'},
  bountyStudy:{id:co[1],hand:'QJs',metric:'jam'},
  sections:[
    step('先說清楚哪一手真的會推',[
      '一般賽 CO 的 QJs 到這裡有 77.12% 推，20.39% 跟注，剩下棄牌。換成 AJs，CO 每次都只補 2.5bb 跟到 4.5bb。你手上有一張 A，還能擋掉對手的 AA 和 AK，為什麼反而放棄這次推牌的機會？',
      '把 AJs 也放進推牌裡試一次。假設 BTN 看見 24bb 後的決定不變，換你的兩張底牌，重算他能拿到的組合。這樣可以分開看阻擋和攤牌權益。若你長期改變推牌範圍，BTN 也可能跟著調整，這裡沒有重算那種對局。'
    ],'一般賽兩盲棄牌後，CO 的 QJs 與 AJs 如何防守？',()=>
      ['R24','C'].flatMap((action,j)=>candidates.map(h=>[h+(j?' 跟注':' 全下'),rate(co[0],action,h)])),
    '第一步兩手都每次開池。圖中是 CO 面對 4.5bb 時的原解，後面拿 AJs 推是額外試算。','%',['jam','jam','call','call']),

    step('BTN 的 4.5bb 先篩掉了一部分牌',[
      '一般賽的 BTN 拿 AQo 約 80.44% 再加到 4.5bb。十二組先剩約 9.65 組，遇到 24bb 再跟 90.96%。你拿 Q❤️J❤️ 又擋一張 Q，十二組只有九組花色能拿。九乘上剛才兩個比例，還有約 6.59 組 AQo 跟注全下。',
      '把 BTN 每一手都這樣算。你拿 QJs 時，他約有 102.08 組棄牌、49.50 組跟注。棄牌組數除以兩者合計，約 67.34%。改拿 AJs，棄牌組數也被你擋掉不少，最後是約 66.26% 棄牌。'
    ],'扣掉 CO 的底牌，BTN 已經加到 4.5bb 的牌遇到全下各剩幾組？',()=>
      candidates.flatMap(h=>['F','C'].map(code=>[h+' · '+labels[code],+opponentGroup(reply,h,code).weight.toFixed(2)])),
    '只看一般賽有逐手明細的 43 種牌。另有 88、K4s、K5s、Q8s 合計不到 0.004 組加到 4.5bb，沒有後續明細，不把它們算成棄牌。',combos,['fold','call','fold','call']),

    step('被跟注時，AJs 的優勢去哪了？',[
      '先看 BTN 真的跟注的牌。以 AKo 為例，你拿 QJs 時他有十二組，換 AJs 剩九組。組數少了，可是一旦碰上，QJs 估計有 39.15% 權益，AJs 只剩 30.13%。拿 AJs 一起中一對 A 時，你的 J 踢腳贏不了他的 K。',
      '再看 AA。你拿 QJs，BTN 約有 5.97 組 AA 跟注，換 AJs 只剩 2.98 組。算完所有願意跟注的牌，兩手都約有 32% 權益。改看 BTN 棄牌的部分，兩手的權益差距卻超過 25%。'
    ],'假設 BTN 的牌都能攤牌，CO 分別對棄牌和跟注的部分有多少權益？',()=>
      ['F','C'].flatMap(code=>candidates.map(h=>[h+' 對'+labels[code],against(reply,h,code)])),
    '按各段自己的組數加權，平手分一半，忽略另外六家棄牌留下的資訊。前兩列是對已經棄牌的對手做假設，後兩列才是被跟注時的估計。'),

    step('把那些本來贏面更大的牌數出來',[
      '例如你拿 QJs，對手有 KQo、AJo 或 KJo。這三手面對 24bb 全棄，扣牌之後仍有約 25.59 組。假設只跟這三手攤牌，按組數加權後，你只有 30.52% 權益。拿 AJs 對同一批牌，卻有約 63.70%。',
      '現在逐手檢查 BTN 的整段棄牌。只要 CO 的單挑權益低於一半，就把 BTN 那手牌算進去。QJs 打掉的 102.08 組裡，約 95.81 組原本權益更高。AJs 打掉的 89.41 組裡卻只有約 2.17 組，主要是 66、77 和一小部分 AQo。'
    ],'只看 BTN 會棄掉的牌，原本攤牌權益高於 CO 的占多少？',()=>candidates.map(h=>{
      const {kept,weight}=opponentGroup(reply,h,'F');
      return [h,percent(kept.reduce((s,r)=>s+(r.eq<.5?r.w:0),0)/weight)];
    }),'同一批棄牌，93.85% 的組數對 QJs 佔優，若真的攤牌，BTN 的平均權益約 58.34%。組數先四捨五入再相除，第一個數字會差 0.01%。'),

    step('AJs 只跟，留下的是哪些牌？',[
      '你拿 A❤️J❤️ 補 2.5bb，BTN 的 AJo、KJo 都還在。假設翻牌 J♠️7❤️2❤️，轉牌 3☘️。對方若拿 K♠️J🔷，你們都中頂對，你的 A 踢腳較大。44 張可能的河牌裡，你能贏 42 張，只有 K☘️ 和 K🔷 讓他反超。K❤️ 也會讓他中兩對，卻同時讓你成花。',
      '把對手的牌換成 A♠️J🔷。兩人踢腳相同，這次你的優勢全來自紅心。9 張紅心都讓你獨贏，另外 35 張都平分。這兩手在翻前面對 24bb 都會棄牌。平跟才有機會遇到這種牌面，但你翻後得先行動，對方未必肯再投入籌碼。',
      '回到一般賽原解，QJs 推比跟少 0.00030，幾乎沒差。AJs 卻少 0.09093 個 GTOW EV 單位。讓八個座位保留原來的籌碼，換到 PKO，AJs 仍全跟，推比跟少 0.10054。CO 在 PKO 也拿不到 BTN 的賞金。'
    ],'一般賽的 CO 面對 4.5bb，推到 24bb 比平跟好多少？',()=>
      [...candidates,'AQo'].map(h=>[h,gap(co[0],h,'R24','C')]),
    'AQo 是反例。即使也能留下不少較弱的 A，原解仍全部推。對手棄了哪些牌，是檢查一手牌的其中一步。',ev,'jam'),

    step('換成 PKO，BTN 還會棄掉三分之二嗎？',[
      'CO 在 PKO 拿 QJs 只有 0.02% 推，AJs 一次也不推。仍然把兩手都拿去試，固定 BTN 對 CO 推 24bb 的回應，逐組扣掉跟你衝突的牌。這回 BTN 跟注能淘汰你，KQs、KJs 也留了下來。',
      '你拿 QJs，BTN 約 88.16 組棄牌、61.18 組跟注，棄牌率剩 59.03%。改拿 AJs，約 80.71 組棄牌、57.74 組跟注，棄牌率約 58.30%。兩手被跟注時的權益倒是都比一般賽高，分別約 33.57% 和 35.12%。',
      '回到一般賽，BTN 面對 CO 推到 24bb，要補 19.5bb 爭 50.5bb，籌碼打平需要 38.61%。KQo 估計有約 39.16%，卻每次棄牌。棄牌還有 27.5bb，跟輸只剩 8bb，跟注少約 0.683 GTOW EV。換成 AQo，估計有約 42.99% 的 equity，跟注才剛好和棄牌打平。'
    ],'假設 CO 拿這手推 24bb，兩盲已經棄牌，BTN 有多常棄牌？',
    both(facingCO,candidates,(id,h)=>against(id,h,'F','share')),
    '只用能核對的回應。PKO 的 BTN 有四十種牌能逐手核對，另約 0.036 組先加到 4.5bb 的牌未列入。沒有用另外六家的棄牌資訊推算他們手裡的牌。','%','fold'),
  ],
  transfer:'換成你坐一般賽的 BTN，拿 KQo。跟注只要補 19.5bb，對 CO 推牌估計有 39.16% 權益。夠不夠？',
  resolution:'以籌碼算，19.5 除以 50.5 約 38.61%。但你棄牌能留 27.5bb，跟輸只剩 8bb。原解的獎金 EV 是跟注比棄牌少 0.68266，KQo 全棄。AQo 有約 42.99% 權益，跟注只多 0.00020，接近打平。',
  rule:'棄牌率相近，被跟注時的權益也相近，就回頭看你打掉的是哪些牌。要是平跟能留下很多被你壓制的牌，先比較平跟和全下的 EV。'
};

export const coldBountyLessons=[jack,five,opener,denial];
