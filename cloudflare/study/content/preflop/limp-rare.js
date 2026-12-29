import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {available,classSize,classes} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import showdown from '../../showdown.json' with {type:'json'};
import {percent} from '../core/defence-ranges.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {afterLimp as at,tags} from './limp-prices.js';
import rare from './rare-responses.json' with {type:'json'};

// Every hand in these two specific replies falls below the threshold for
// the standard range display. Keep their per-hand evidence out of nodeIds.
function line(first,second,last){
  const earlier=at(100,first,second);
  const reply=rare[at(100,first,second,last,'AI')];
  const cost=reply.depth-last;
  return {earlier,reply,last,cost,finalPot:reply.pot+cost};
}
const lines=[line(6.5,19,34),line(10,25,40)];
const [small,large]=lines;
const replies=lines.map(l=>l.reply.parent);
const earlier=lines.map(l=>l.earlier);
const atEach=read=>lines.flatMap(read);
const round=x=>+x.toFixed(3);
const action=(reply,code)=>reply.actions.findIndex(a=>a.code===code);
function callValue({reply},hand){
  const {ev}=reply.hands[hand];
  return round(ev[action(reply,'C')]-ev[action(reply,'F')]);
}

function mass({reply},code,hero,kkFactor=1){
  const i=action(reply,code);
  return Object.entries(reply.hands).map(([hand,{reach,freq}])=>{
    const share=hero?available(hero,hand)/classSize(hand):1;
    return {hand,weight:reach*freq[i]*share*(hand==='KK'?kkFactor:1)};
  }).filter(t=>t.weight>0);
}

const sum=rows=>rows.reduce((s,row)=>s+row.weight,0);
function responseRows(hero){
  return atEach(l=>['F','C'].map(code=>[
    l.last+'bb '+(code==='F'?'棄牌':'跟注'),round(sum(mass(l,code,hero))) ]));
}

const jack={
  id:'limp-rare-jack',title:'100bb，大盲加到 34bb 或 40bb，最後拿 AJo 還差多少才夠跟？',
  focus:'AJo',tags:[...tags,'100bb','AJo','AKo','KQo','88'],
  nodeIds:[...earlier,...replies,at(100,6.5),at(100,10),at(100)],
  holding:'AsJd',
  intro:'你在 BB 拿 A♠️J🔷。SB 補盲，你加到 6.5bb，他再加到 19bb。你如果選擇加到 34bb，遇到他全下，還要補 66bb。另一桌一路加到 10bb、25bb、40bb，最後只要補 60bb。',
  question:'這兩桌，原解都只剩約 0.012 組 AJo 面對最後的全下。少補 6bb 的那一桌，有沒有機會跟？',
  feedback:'先看每一手牌怎麼一路減到這麼少，再看跟注全下平均能拿回多少。最後這一步只有極少數組合，用圖表逐手列出。',
  sections:[
    {title:'原本差了三十幾倍，最後剩得一樣少',paragraphs:[
      '大盲拿 AJo，約有 2.4 組先加到 6.5bb。碰到 19bb，99.5% 平跟。只有剩下的 0.5% 加到 34bb，乘回去約 0.012 組。',
      '第二桌一開始加到 10bb 的 AJo 只有約 0.072 組。碰到 25bb，約六分之一再加到 40bb。你在這裡看到的 16.67%，也是約 0.012 組。',
      '把自己放回牌桌。你如果經常拿 AJo 加到 10bb，後面遇到這個決定的機會就會比原解多。拿 16.67% 去乘原本十二組 AJo，會把這條路想得太常見。',
    ],chart:chart('BB 拿 AJo，第一次加注和再加一次各剩幾組？',()=>atEach(({earlier,reply,last})=>[
      [last+'bb 先前',nodes[earlier].hands.AJo.reach],[last+'bb 再加',reply.hands.AJo.reach]]),
      '34bb 那桌先加到 6.5bb，40bb 那桌先加到 10bb。這裡只算大盲選牌，不含小盲真的推回來的機率。','raise',' 組')},
    {title:'把跟注和棄牌的組合一手一手加回去',paragraphs:[
      '大盲加到 34bb，再遇到小盲推。能查到十種手牌，共約 0.114 組。跟注的是 88、TT、QQ、KK 和 AKo。棄牌的是 ATo、AJo、AQo、KTo 和 KQo。各有五種，跟注卻只有約 47.37%。',
      '怎麼沒有剛好一半？棄牌的五手都是不同花牌，各約 0.012 組。跟注的 KK 有約 0.018 組，88 和 TT 各只有約 0.006 組。加起來，跟注的一邊比棄牌少約 0.006 組。',
      '大盲加到 40bb 的那桌，KK 和 AKo 跟注，AJo 和 KQo 棄牌。也是各兩種，但 KK 只剩約 0.006 組，跟注比例降到約 42.86%。兩桌都沒有一手牌的組數達到原本花色搭配的 0.5%。',
    ],chart:chart('大盲加到 34bb 或 40bb，面對小盲全下各剩幾組？',()=>responseRows(),
      '取自 GTO Wizard 的 100bb 盲戰。重播看得到小盲的決定，最後一步另按大盲各手牌的組數和跟注、棄牌頻率加總。還沒扣小盲的底牌。',['fold','call','fold','call'],' 組')},
    {title:'兩次跟注，AJo 能拿回的都不到 60bb',paragraphs:[
      '兩家打光，都有 201bb，包含 1bb 前注。你先加到 34bb，補 66bb，打平需要約 32.84% 權益。原解跟注比棄牌少賺 7.816bb，算回來平均只能拿到 58.184bb。',
      '先加到 40bb，補 60bb，門檻降到約 29.85%。跟注少賺 0.737bb，平均拿回 59.263bb。兩次跟注的 EV 改善了 7.079bb，其中 6bb 是因為這次跟注少補了 6bb，另外約 1.08bb 才是能多分到的籌碼。',
      '為什麼兩次都沒有跟？對面有不少 AKo 願意推。把自己的 A 扣掉，小盲兩桌都還有約 7.29 組 AKo 全下。碰到這一手，你拿 AJo 估計只分得到約 26%，兩個價格都嫌貴。',
    ],chart:chart('大盲拿 AJo，跟注打平和原解平均分回的權益',()=>atEach(l=>[
      [l.last+'bb 打平',percent(l.cost/l.finalPot)],[l.last+'bb 分回',percent((l.cost+callValue(l,'AJo'))/l.finalPot)]]),
      '每一桌都用該次跟注的 EV 加回還要補的籌碼，再除以 201bb。這兩列沒有用前一張圖的整體跟注率。')},
    {title:'加到 34bb，88 能跟，AQo 卻還不夠',paragraphs:[
      '如果自己拿 88，你沒擋住對手的 AKo，約 9.72 組可以全下。這次面對兩張高牌，發到攤牌估計還有 55% 左右。換成 AQo，雖然擋掉約四分之一的 AKo，碰上剩下的那些，卻只有約四分之一的權益。',
      '把小盲的其他推牌也算進去，88 跟注多賺 7.535bb。AQo 少賺 1.375bb。這一手你很想少看到 AKo，但更要緊的是，真遇上它時你還有多少機會贏。',
      '別忘了大盲拿 88 最常選的動作。小盲加到 19bb，約 99% 的 88 只是平跟。你練的是極少數再加到 34bb 以後怎麼選，不能因此把前面平跟的 88 也全都加到 34bb。',
    ],chart:chart('加到 34bb 再遇到全下，補 66bb 比棄牌多賺多少？',()=>byHand(['88','TT','QQ','KK','AQo','AKo'],h=>callValue(small,h)),
      'GTO Wizard，100bb。SB 補盲、BB 加到 6.5bb、SB 加到 19bb、BB 加到 34bb、SB 推。列出五手跟注的牌和會棄牌的 AQo。',null,'bb')},
    {title:'回到 40bb，還有一手比 AJo 更難跟',paragraphs:[
      '大盲拿 KQo，加到 40bb 以後跟注少賺 3.819bb。你想靠 K 或 Q 反超小盲，偏偏對手有 AKo、QQ 和 KK。像 K❤️8🔷2☘️ 這張翻牌，對 AKo 和 KK 中了一對也沒有領先。',
      '更值得你回頭查的是，為什麼當初會拿 KQo 加到 40bb。原解約兩成這樣打，加注卻比當時平跟少賺 0.248bb。AJo 也有約六分之一加到 40bb，但比平跟少賺 0.437bb。',
      '兩手都是平跟最多，平跟的 EV 也最高。更難解釋的是 KQo，直接推比加到 40bb 多賺 0.168bb，原解卻一次也沒推。走到這裡的牌很少，光靠這些數字分不出精度和收斂誤差各有多少影響。複盤先看當初為什麼放棄平跟，再看最後一筆跟注。',
    ],chart:chart('大盲已經加到 40bb，補 60bb 跟注全下的 EV',()=>byHand(['AJo','KQo','AKo','KK'],h=>callValue(large,h)),
      'GTO Wizard，100bb。SB 補盲、BB 加到 10bb、SB 加到 25bb、BB 加到 40bb、SB 推。四手合計只有約 0.042 組。',null,'bb')},
  ],
  rule:'遇到極少見的再加注，先比前一步和當下各剩幾組。拿到跟注全下的 EV，再用跟注成本倒算平均能分回多少。',
  transfer:'40bb 那桌，你知道大盲整體約 42.86% 跟注。現在換成你在小盲拿 AQo 推，還能沿用這個百分比嗎？',
  resolution:'你拿走一張 A，會讓大盲的 AKo 和 AJo 變少。一張 Q 又會拿走部分 KQo。下一步先按你的兩張牌扣組合，再檢查留下的數字到底有多精確。',
};

const hero='AQo';
const equity=hand=>showdown.matrix[classes.indexOf(hero)][classes.indexOf(hand)]/10000;

// A deliberately coarse calculation to show why the tiny rounded reaches
// cannot be used to recover the SB's solved EV. The KK change is hypothetical.
function estimate(l,kkFactor=1){
  const fold=sum(mass(l,'F',hero));
  const calls=mass(l,'C',hero,kkFactor);
  const called=sum(calls);
  const share=called/(fold+called);
  const eq=calls.reduce((s,{weight,hand})=>s+weight*equity(hand),0)/called;
  const pot=nodes[l.reply.parent].pot;
  const risk=l.reply.pot-pot;
  return {share,ev:round((1-share)*pot+share*(eq*l.finalPot-risk))};
}

const queen={
  id:'limp-rare-queen',title:'100bb，小盲的 AQo 推回去只賺 0.727bb，自己算怎麼多出 25bb？',
  focus:hero,tags:[...tags,'100bb',hero,'AJo','KQo','KK','阻擋效應'],
  nodeIds:[large.reply.parent,small.reply.parent,...earlier,at(100,10),at(100,6.5)],
  holding:'AsQd',
  intro:'你拿 A♠️Q🔷 補盲。大盲加到 10bb，你再加到 25bb，對手又加到 40bb。手上還有 75bb，桌上有 66bb。你想知道直接推能打掉哪些牌。',
  question:'大盲遇到全下只剩四種手牌。把這四手的組數、跟注頻率和單挑權益都拿出來，能不能算回小盲全下的 EV？',
  feedback:'先把原解放在旁邊。接著自己算一次，假設看到的每一位小數都精確，而且只需要扣掉小盲的兩張牌。最後檢查這些假設能不能同時成立。',
  sections:[
    {title:'先記住這次全下真正要和誰比',paragraphs:[
      '你面對 40bb，原解拿 AQo 約九成平跟，約一成推。跟注比棄牌多賺 1.034bb，全下比棄牌多賺 0.727bb。推有正 EV，但還落後平跟 0.307bb。',
      '換到另一桌，大盲先加到 6.5bb，你加到 19bb，他再加到 34bb。平跟一樣要多放 15bb。這次跟注多賺 2.168bb，推多賺 2.177bb，差距只有 0.009bb，還得留意收斂誤差。',
      '如果只看 40bb 那桌，你推 75bb，對手一棄牌就能拿走 66bb。輪到大盲，他只要補 60bb。兩人還需要投入的籌碼不同，別把他的跟注成本當成你的全下成本。',
    ],chart:chart('小盲拿 AQo，平跟和推 100bb 各比棄牌多賺多少？',()=>atEach(({last,reply})=>[
      [last+'bb 跟',callEV(reply.parent,hero)],[last+'bb 推',gap(reply.parent,hero,'RAI','F')]]),
      '這四列來自小盲的原解。前兩列已加到 19bb，後兩列已加到 25bb。',['call','jam','call','jam'],'bb')},
    {title:'你的 A 和 Q 各拿走哪些牌？',paragraphs:[
      '大盲加到 40bb 以後，遇到全下拿 AKo 和 KK 跟，拿 AJo 和 KQo 棄牌。先不看你的底牌。三手不同花高牌各約 0.012 組，KK 約 0.006 組。跟注的 0.018 組占全部 0.042 組，約 42.86%。',
      '現在扣掉 A♠️。AKo 和 AJo 各少三種花色搭配，十二種變成九種。再扣掉 Q🔷，KQo 也只剩九種。三手都從 0.012 組減成 0.009 組。KK 一組沒少。',
      '願意跟注的只剩 0.015 組，棄牌的剩 0.018 組。你確實擋到一些 AKo，卻擋掉兩倍的棄牌組數。把這些權重先當成精確值，估計被跟注的比例反而升到 45.45%。',
    ],chart:chart('已知 SB 拿 AQo，大盲面對全下的組數估計',()=>responseRows(hero),
      '取自 GTO Wizard 兩條 100bb 補盲路線的最後回應。把大盲各手的到達組數乘上跟注或棄牌比例，再扣掉與 AQo 衝突的花色。',['fold','call','fold','call'],' 組')},
    {title:'打掉的兩手，原本有多少機會反超？',paragraphs:[
      '大盲棄掉的 AJo 和 KQo，都是你用踢腳壓住的牌。發到攤牌，AJo 約有 26.1% 權益，KQo 約有 25.4%。雖然兩手都落後，能讓他們放棄這部分底池，還是有價值。',
      '等他跟注，情況就反過來。你對 AKo 只有約 25.51% 權益，對 KK 約有 28.02%。要是跟注只有前面算到的 0.009 組 AKo 和 0.006 組 KK，兩手的權重會是六比四。',
      '用這個比例加權，你被跟注大約能分到 26.51%。最後底池 201bb，平均分回約 53.29bb。扣掉剛才推的 75bb，被跟注一次約虧 21.71bb。',
    ],chart:chart('大盲加到 40bb，小盲的 AQo 對這四手能分到多少？',()=>byHand(['AJo','KQo','AKo','KK'],h=>percent(equity(h))),
      '前兩手是 BB 棄牌，後兩手是 BB 跟注。圖上是 SB 的單挑權益，假設發完五張公共牌，平手各半。')},
    {title:'算出多賺 26.13bb，先檢查有沒有可能',paragraphs:[
      '照剛才的假設，大盲有 18 份棄牌、15 份跟注。把贏 66bb 乘以十八份，虧 21.71bb 乘以十五份，合計再除以三十三份。這樣竟然會算出推比棄牌多賺約 26.13bb。看看第一張圖，原解只有 0.727bb。',
      '假如是攤牌勝率估錯呢？乾脆假設被跟注一次就輸光 75bb。這次用 66 × 18 減去 75 × 15，再除以 33。連一手都贏不了，還算出多賺約 1.91bb。這已經比原解高。',
      '所以就算把攤牌權益修到最低，還是算不回來。另一桌大盲加到 34bb，AJo、ATo、AQo、KQo、KTo 都棄牌，跟注多了 88、TT 和 QQ。拿同一套假設再算，也遠高於那桌的原解。',
    ],chart:chart('小盲推 AQo，用明細粗估與原解相差多少？',()=>atEach(l=>[
      [l.last+'bb 粗估',estimate(l).ev],[l.last+'bb 原解',gap(l.reply.parent,hero,'RAI','F')]]),
      '粗估把顯示的組數當精確值，只扣自己的牌，沒有還原前面六家棄牌。粗估列用來檢查假設，不能當成實戰可拿到的 EV。',null,'bb')},
    {title:'一種花色配法的權重多 0.001，差多少？',paragraphs:[
      '再做一個假設，只動 40bb 那桌的 KK。原本六種花色搭配合計約 0.006 組，平均每種權重 0.001。假如每一種都改成 0.002，合計就變成 0.012 組。其餘三手完全不動。',
      '現在扣完 AQo，跟注總量從 0.015 組變成 0.021 組，棄牌還是 0.018 組。分母跟著變成 0.039 組，跟注比例一下多了 8% 以上。要是你想靠那幾組棄牌組合決定推不推，會非常依賴這一步有多精確。',
      '原解沒有說 KK 應該多這麼多。這次只是在檢查估算有多敏感。單看這份明細，分不開權重精度、先前棄牌和極少見局面的收斂誤差各有多少影響。回到桌上，仍然先比較原解的跟注和全下。',
    ],chart:chart('只改一個假設，面對 AQo 全下的大盲跟注比例估計',()=>[
      ['KK 每種 0.001',percent(estimate(large).share)],['KK 每種 0.002',percent(estimate(large,2).share)]],
      '第二列只是假設的權重變化。兩列都先扣掉小盲的 A 和 Q，分母是各自剩下的大盲全部組合。','call')},
  ],
  rule:'只剩幾百分之一組，先用被跟就輸光算出最低可能的 EV。如果連這個下限都高過原解，先停下來檢查假設。',
  transfer:'你下次拿 AQo 遇到大盲加到 40bb，應該多練推回去，還是平跟之後怎麼打？',
  resolution:'先練平跟。你多放 15bb，翻牌底池 81bb，自己還有 60bb，翻後先動。原解平跟略好，別因為那個失真的 26.13bb 就把剩下的籌碼全部推進去。',
};

export const limpRare=[jack,queen];
