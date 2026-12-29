import {chart} from '../../lesson-chart.js';
import {rate,comboWeight} from '../../third-weights.js';
import {handCombos,gap} from '../../frequency.js';
import nodes from '../../data.js';
import {opening,versus,ev,combos,points} from './seat-evidence.js';

const push='t17574-SB',catch25='t17574-BB-SB-jam';
const round=x=>+x.toFixed(2);

// Reproduce with src.study.bunching.simulate on tournament.json.
// For every t17574 hand class use freq[i]/sum(freq). Shoves: SB R25.
// Folds: UTG through BTN, first-in F at each of the six seats in order.
// 128 x 80,000 deals per holding, seed 20261301 for 66 and 20261302 for A8s.
// The two A9 checks use the same setup, A9s seed 20261304 and A9o 20261305.
// The tie-only pass uses the same draws and sets half_pots to 2*(h == v)
// in the temporary build of bunching.cpp (enumeration AND sampled boards).
// Both estimates passed verify_sample with direct=True, seed +20.
// Values below are percentage points, not EV supplied by the solver.
const outcomes=[
  {hand:'66',base:62.8527,four:61.4467,six:60.1538,composition:-.4471,runout:-2.2518,tie:.7742},
  {hand:'A8s',base:59.4918,four:59.7460,six:59.9232,composition:-.4557,runout:.8872,tie:4.8685}
];
const wins=x=>x.six-x.tie/2;
const losses=x=>100-x.six-x.tie/2;

const split={
  id:'ft-depth-split',title:'大盲拿 66 有六成權益，為什麼反而比 A8s 更常棄牌？',
  focus:'A8s',tags:['決賽桌','翻前','對稱碼量','ICM','千人賽','25bb','SB','BB','66','A8s','平手','bunching effect','跟注全下'],
  nodeIds:[catch25,push],focusByNode:{[push]:'A2o'},
  rotation:{id:'t17574',hero:7,villain:6,metric:'rp'},
  strategyStudy:'strategy/t17574/7/6/BB-SB-jam/A8s/call',
  holding:'Ac8c',
  intro:'千人賽最後八人，每人 25bb。前面六家棄牌，小盲直接推，你在大盲拿 A☘️8☘️，約四成跟注全下。換成 6☘️6🔷，每次都棄牌。把小盲的全下範圍拿出來算，66 對它居然比 A8s 多 3% 的勝率。',
  question:'都是補 24bb，輸了都拿第八名。少算了哪兩件事？',
  feedback:'第一，之所以輪到小盲推，是因為前面六家都蓋牌。第二，算攤牌勝率時，平手通常算贏一半。但平分底池之後，你還坐在決賽桌上。先把這兩件事分開算。',
  sections:[
    {
      title:'先固定跟注成本',
      paragraphs:[
        '小盲一共放了 25bb。你已經放了 1bb，還有全桌前注 1bb。現在底池是 27bb，再補 24bb，兩家打 51bb。只算籌碼，24 除以 51，約有 47.06% 勝率就能跟。',
        '打到決賽桌，這次輸掉就沒機會拿更高的名次。先看原解的跟注範圍。口袋對從 66 往上移一格，幾乎整手都改成跟。同花 A 從 A8s 往上移一格，也改成全部跟注。'
      ],
      chart:chart('八人各 25bb，大盲面對小盲全下的跟注率',()=>['66','77','A8s','A9s'].map(h=>[
        h,rate(catch25,'C',h)
      ]),'這裡先問 66 和 A8s，因為兩手都很靠近跟注全下和棄牌的分界。','call')
    },
    {
      title:'小盲拿什麼推 25bb？',
      paragraphs:[
        '前面全部棄牌，小盲約 10.6% 直接推。用手牌的一千三百二十六組換算，大約一百四十組。把這一百四十組攤開，22、33 都在裡面，A2o 和 AJo 也幾乎各有十二組。拿到 AKo 反而都去 limp 或開 3bb。',
        '你拿 66 很喜歡碰到小對子。A8s 對上 A2o 踢腳佔優，遇到 AJo 則反過來。要比較兩手，就把各自擋掉的組合扣掉，再照小盲真的用來推的比例算。'
      ],
      chart:chart('還沒看到大盲底牌，小盲這幾手各推了幾組？',()=>['22','33','A2o','AJo','K5o','AKo'].map(h=>[
        h,handCombos(push,h,'R25')
      ]),'66 跟 A8s 面對的是同一套打法。拿到 A8s，你會同時減少一部分 A2o 和 AJo。','jam',combos)
    },
    {
      title:'把那六家蓋牌的資訊一點一點加回來',
      paragraphs:[
        '先當作前面的人隨機拿走十二張牌。固定大盲手牌，把所有相容的小盲組合和五張公共牌都算一遍，平手各半。66 的攤牌權益約 62.85%，A8s 約 59.49%。',
        '問題在於，前面的人會挑牌。UTG 拿 AK 不棄牌，拿 83o 幾乎一定會棄牌。知道他棄牌了以後，留在牌堆裡的高牌相對多了一點。一路加到 BTN，這件事已經發生六次。這就是 bunching effect。'
      ],
      chart:chart('每次多納入幾家的實際棄牌策略，重新估算大盲的攤牌權益',()=>[
        ['未計棄牌','base'],['前四家','four'],['前六家','six']
      ].flatMap(([label,key])=>outcomes.map(x=>[label+' '+x.hand,round(x[key])])),
      '後兩組沿用各位置的棄牌比例，每手模擬 1,024 萬次，再用另一種抽樣方式獨立複核。納入六家後，兩手估計的 95% 抽樣誤差都在正負 0.01% 內。模擬固定原本的打法。')
    },
    {
      title:'是小盲比較容易拿到強牌，還是公共牌更容易出高張？',
      paragraphs:[
        '可以分開驗算。第一步，只讓前面的棄牌影響小盲會拿到什麼牌。兩手的權益都少約 0.45%，原本 3% 以上的距離幾乎沒有變。',
        '第二步，發公共牌時，也把那十二張棄牌從牌堆拿走。這一步讓 66 又掉了 2.25%，A8s 卻增加約 0.89。對 66 來說，對手兩張高牌其中一張配到對，就可能把你反超。'
      ],
      chart:chart('六家棄牌讓大盲的權益多了或少了多少？',()=>outcomes.flatMap(x=>[
        [x.hand+' 對手底牌',round(x.composition)],[x.hand+' 公共牌',round(x.runout)]
      ]),'每手各有兩筆。加回最初的權益，就會得到上一張圖最後的結果。66 還有約 60.15%，A8s 約 59.92%，差距已經不到 0.25%。',null,points)
    },
    {
      title:'66 還是稍微領先。再把平手挑出來',
      paragraphs:[
        '假設大盲是 A☘️8☘️，小盲是 A🔷2☘️。公共牌 A❤️ K♠️ K🔷 Q☘️ 3♠️。兩人都是一對 A、一對 K，踢腳共用 Q。你手裡的 8 雖然比 2 大，兩張都用不到。',
        '換成 66，對手也得剛好跟你湊出一樣大的五張牌才會平分。把這次試算裡所有平手單獨記一次，差距就很明顯。'
      ],
      chart:chart('同一批模擬裡，最後平分底池的機率',()=>outcomes.map(x=>[x.hand,round(x.tie)]),
        'A8s 平手約 4.87%，66 不到 1%。這些牌最後分回 25.5bb，既沒有淘汰對手，也沒有出局。')
    },
    {
      title:'把「有六成勝率」換成三種結果',
      paragraphs:[
        '剛才算的權益是獨贏率加上一半的平手機率。A8s 有約 59.92% 權益，扣掉一半的 4.87%，獨贏約 57.49%。再把平手和獨贏都扣掉，剩下約 37.64% 會輸光。',
        '拿 66 會贏得更多，也會輸得更多。這時候再把平手拆成一半獨贏、一半出局，就會少算活著留下來的價值。'
      ],
      chart:chart('假設跟注，每一百次裡有多少次獨贏或出局？',()=>outcomes.flatMap(x=>[
        [x.hand+' 獨贏',round(wins(x))],[x.hand+' 出局',round(losses(x))]
      ]),'每一手加不到一百的部分，就是上一張圖的平手。',null,' 次')
    },
    {
      title:'少贏幾次，換少出局幾次，值得嗎？',
      paragraphs:[
        '先把平分底池的 25.5bb 當成比較起點。比起 66，拿 A8s 每一百次少贏約 2.28 次，也少出局約 1.82 次。多出來的平手把這兩筆補上。',
        '如果從平手變成輸光，損失的獎金 EV 是從平手變成獨贏所增加的 1.25 倍以上，那麼少出局 1.82 次，就足以補回少贏 2.28 次。這個分界就是用兩個次數相除。'
      ],
      chart:chart('66 換成 A8s，每一百次跟注，少了哪些結果？',()=>[
        ['少獨贏',round(wins(outcomes[0])-wins(outcomes[1]))],
        ['少出局',round(losses(outcomes[0])-losses(outcomes[1]))]
      ],'先不算盲注和前注，這桌對稱碼量對打的泡泡係數約 1.71。它可以幫忙判斷方向。這次平分的是 51bb，跟原本每人各有 25bb 有一點差別。',null,' 次')
    },
    {
      title:'最後才回頭看，這兩手跟下去各差多少？',
      paragraphs:[
        '每次輪到大盲，棄牌留下的都是 24bb。拿 66 跟，原解的 EV 比棄牌少約 0.05。拿 A8s 跟，則幾乎打平。到這裡，才有辦法把兩手牌的排序，和最初那張跟注圖對起來。',
        '模擬借用原解的範圍重算攤牌結果，沒有重算整張獎金結構，也沒有要求兩套算法剛好還原同一個混合比例。',
        'A8s 接近打平，先用兩手更好判斷的牌確認跟注邊界。把前六家的棄牌資訊算進去，A9o 約有 58.82% 攤牌勝率，A9s 有 60.97%。原解裡 A9o 棄牌，A9s 每次跟注。這裡少了同花的機會，即使 9 的踢腳比 8 大，也補不回來。'
      ],
      chart:chart('回到千人賽原解，跟注的 EV 減掉棄牌 EV',()=>['66','77','A8s','A9s'].map(h=>[
        h,gap(catch25,h,'C','F')
      ]),'A8s 跟注略低於棄牌，差距只有 0.00019，原解仍有混合，可能有收斂誤差。別把這個尾數記成必須棄牌的理由。','call',ev)
    }
  ],
  transfer:'如果 A8s 都有時能跟，踢腳更大的 A9o 呢？',
  resolution:'A9o 少了同花的機會。納入六家棄牌後，這手估計還有 58.82% 攤牌權益，A9s 則有 60.97%。原解 A9o 幾乎全部棄牌，A9s 每次都跟注全下。先把能確定的兩側記住，再處理 A8s 這一格。',
  rule:'看到攤牌權益比另一手高，跟注 EV 卻更低，先查前面棄牌的人影響了哪些公共牌。兩手已經很接近時，再把獨贏、平手、出局拆開。決賽桌上，平分一池和一半機會翻倍、一半機會出局，獎金價值差很多。'
};



const thirtyFive='t17190-SB',forty='t17458-SB',fifty='t17488-SB',call='t17458-BB-SB-jam';
const deep=[thirtyFive,forty,fifty];
const chips=['ft-7798-SB','ft-8032-SB','ft-8033-SB','ft-8000-SB'];
const small=['ft-19420-SB','ft-19686-SB','ft-19952-SB','ft-20250-SB'];
const holdings=['AKo','AQo','K2o','22'];
// Same simulation as above using t17458, SB R40. Seeds 20261341 and 20261343.
const compared=[
  {hand:'55',six:59.9913,tie:.7324},
  {hand:'AQo',six:58.3365,tie:16.1771}
];

function parts(){
  const n=nodes[forty],index=n.actions.findIndex(a=>a.jam);
  return [
    ['AKo、AQo',['AKo','AQo']],['A2o 到 A4o',['A2o','A3o','A4o']],
    ['K2o 到 K6o',['K2o','K3o','K4o','K5o','K6o']],['22',['22']]
  ].map(([label,hands])=>[label,round(hands.reduce((sum,h)=>sum+comboWeight(h,n.hands[h],index),0))]);
}

const rare={
  id:'ft-depth-forty',title:'小盲 35bb 幾乎不推，到了 40bb，為什麼 AKo 和 K2o 一起冒出來？',
  ...opening(17458,6,7,'AKo','jam',['對稱碼量','千人賽','200 人賽','BvB','25bb','35bb','40bb','50bb','60bb','BB','AQo','22','收斂'],
    [forty,thirtyFive,fifty,push,call,...chips,...small],{[push]:'22',[call]:'QQ'}),
  holding:'AsKd',
  intro:'千人賽剩最後八人，大家各 40bb。前面六家棄牌到小盲，你拿 A♠️K🔷。原解約 65% limp、18% 加到 4bb，還有 17% 直接推。再往下看，連 K♠️2🔷 也有接近一成直接推。',
  question:'全桌 35bb 和 50bb 時都幾乎沒這個動作。實戰需要為 40bb 另外記一段推牌嗎？',
  feedback:'這桌可以學哪些牌擋得到跟注。至於要不要推，先把推的 EV 和 limp、加到 4bb 各比一次，最後再去看大盲願意跟注全下的那幾手。',
  sections:[
    {
      title:'先找這段全下有多大',
      paragraphs:[
        '35bb、40bb、50bb 三桌，小盲都能補到 1bb、加到 4bb 或全下。limp 的比例一路提高。加到 4bb 從約 11% 降到 3% 左右。只有全下在中間這桌明顯多了一點。',
        '40bb 的小盲只用約 0.96% 全下。用原始頻率乘以一千三百二十六組，大約十二組半。光是一手 AKo 就有十二組。既然裡面還混了 K2o，這些牌各占多少？'
      ],
      chart:chart('前面六家都棄牌，小盲 limp 和直接推的比例',()=>deep.flatMap(k=>{
        const d=nodes[k].depth;
        return [[d+'bb limp',rate(k,'C')],[d+'bb 推',rate(k,'R'+d)]];
      }),'35bb 全下約 0.0025%，顯示到小數點後兩位是零。50bb 這份解的全下則確實是零。',['call','jam','call','jam','call','jam'])
    },
    {
      title:'十二組多的推牌，強 A 只占三分之一',
      paragraphs:[
        'AKo 十二組乘以 17.04%，約兩組。AQo 十二組乘以 19.11%，約兩組三。加起來還沒有 K2o 到 K6o 這五手小 K 多。',
        '小 K 每一手推的比例都不到一成，卻有六十組可以挑。再放回 A2o 到 A4o 和 22，就湊齊了。先別急著把小 K 都叫詐唬，還要看大盲的跟注全下範圍有多緊，跟到的時候兩張牌有多少勝率。'
      ],
      chart:chart('把小盲推 40bb 的牌按類型加總',parts,
        'AA 和 KK 沒有一組直接推。這兩手如果只讓大盲放棄底池，會失去讓對手拿差牌繼續放錢的機會。','jam',combos)
    },
    {
      title:'K2o 這張 K，到底擋掉了誰？',
      paragraphs:[
        '先固定大盲面對全下的跟注範圍。你拿 22，一組跟注都沒擋到。大盲最小會跟注全下的口袋對是 55，會跟注全下的 A 也沒有搭到 2。',
        '換一張 2 成 K。KK 從六組剩三組，AK 從十六組剩十二組。大盲拿這兩手每次都跟注全下，所以拿 K2o 就實際少了七組跟注。'
      ],
      chart:chart('扣完小盲手上的牌，大盲還能拿幾組跟注全下？',()=>holdings.map(h=>[
        h,versus(call,h,'C','weight')
      ]),'AKo 兩張都擋得到跟注。除了 AA 和 KK，對手十六組 AK 也只剩九組。','call',combos)
    },
    {
      title:'少遇到七組跟注，能補回被跟的損失嗎？',
      paragraphs:[
        '固定同一批跟注。小盲拿 K2o 碰到 AK，公共牌即使發一張 K，還是對方的踢腳大。換成 22，至少現在有一對領先這兩張高牌。換算起來，22 雖然更常被跟注，被跟注以後的權益卻多了 5% 左右。',
        '這兩手都是推了大多能立刻贏下底池。可是你已經付了半個大盲，再補半個就有機會看翻牌。如果 limp 本來就能賺，衡量全下時就得把這個機會也算進去。'
      ],
      chart:chart('固定大盲的跟注範圍，估計小盲被跟注時的攤牌勝率',()=>holdings.map(h=>[
        h,versus(call,h,'C','eq')
      ]),'先扣掉小盲手上的兩張牌，按照大盲的跟注比例加權，平手各半。這裡還沒計入已經棄牌的十二張牌。')
    },
    {
      title:'這十一手裡，有哪幾手推比補好？',
      paragraphs:[
        '先用 AKo 比一次。在原解顯示的 EV 裡，全下比棄牌多約 0.329，limp 多約 0.333，加到 4bb 也多約 0.333。只跟蓋牌比，三個動作都很好。改成跟 limp 比，全下就排到最後了。',
        '十一手牌全部算過一次，每一手推的 EV 都比 limp 低。按各手牌實際推的組數加權，原本要推的這些牌，改 limp 平均多約 0.004 個獎金解單位。這個差距很小，值得先記住的反而是 limp 這個選項。'
      ],
      chart:chart('40bb 小盲直接推的 EV，減掉 limp EV',()=>['AKo','AQo','A2o','K2o','22'].map(h=>[
        h,gap(forty,h,'R40','C')
      ]),'這筆試算固定其他人的打法。如果把整段全下拿掉，對方也可能重新調整，不能直接把這個數字當成改完策略一定能多賺的錢。',null,ev)
    },
    {
      title:'再往下一步，大盲拿 QQ 也有時候棄牌？',
      paragraphs:[
        '大盲面對這個 40bb，QQ 有約 89% 跟注，另外一成多棄牌。拿 55 只跟約 46%。先把跟的 EV 減掉蓋牌，這兩手在原解裡明明都是正的。',
        '如果兩個動作都用得到，通常會期待兩邊 EV 很接近。這裡連 QQ 都還有明顯差距，可能是這條很少走到的分支收斂得不夠好。光看這些數字，沒有理由把 QQ 的棄牌率當成精確要求。'
      ],
      chart:chart('大盲跟這個全下，比棄牌多多少 EV？',()=>['55','AJs','AQo','QQ'].map(h=>[
        h,gap(call,h,'C','F')
      ]),'前面的組合數仍然能幫助檢查阻擋效應。至於建議用多寬的範圍跟注全下，還要看對手真的敢拿哪些牌推到 40bb。','call',ev)
    },
    {
      title:'大盲的 AQo 跟下去，為什麼反而比 55 多賺？',
      paragraphs:[
        '先固定小盲的全下範圍。把前面六家棄牌的資訊算進去，55 的攤牌 equity 約 60%，AQo 只有約 58.3%。小盲全下的十二組多牌裡，光 AQo 就超過兩組。你也拿 AQo，扣掉手上的牌，對方還有約 1.34 組 AQo。',
        '兩個人常常平分底池。把平手單獨挑出來，AQo 每百次少獨贏約九次，也少出局約六次。從平手變成出局，損失的預期獎金如果超過從平手變成獨贏所增加的 1.55 倍，這兩手就會換順序。'
      ],
      chart:chart('小盲推 40bb，大盲假設跟注，每百次估計各有幾次？',()=>[
        ['獨贏',wins],['平手',x=>x.tie],['出局',losses]
      ].flatMap(([label,read])=>compared.map(x=>[x.hand+' '+label,round(read(x))])),
      '每手模擬 1,024 萬次，平手各半的攤牌權益和單獨的平手率，95% 抽樣誤差都在正負 0.01% 內。這次只檢查牌力排序，沒有重算獎金 EV。',null,' 次')
    },
    {
      title:'往淺一點找，同一個動作什麼時候比較重要？',
      paragraphs:[
        '把每個人的籌碼換成 25bb。小盲的 22 每次都推。跟 limp 比，推多約 0.039。跟加到 3bb 比，推也多約 0.025。這次三個動作的排序和主要打法一致。',
        '到了 35bb 和 50bb，拿 22 limp 的 EV 都明顯比推好。40bb 雖然還看得到少量推，這手也多半只補。'
      ],
      chart:chart('只看 22，各桌直接推相對 limp 的 EV',()=>[push,...deep].map(k=>[
        nodes[k].depth+'bb',gap(k,'22','R'+nodes[k].depth,'C')
      ]),'25bb 還有一個加到 3bb 的選項，另外三桌是 4bb。先在各桌比推跟補，別把四張桌子的所有尺寸都當成相同。',null,ev)
    },
    {
      title:'換一套獎金，40bb 還有這段全下嗎？',
      paragraphs:[
        '同樣八家各 40bb。只算籌碼，小盲可以開到 3bb。200 人賽可以開到 3.5bb。千人賽開到 4bb。三桌都能 limp 和全下。',
        '前兩桌的 AKo、K2o 都沒直接推。22 也只有 200 人賽約千分之二會推。三桌的加注選項和獎金算法沒完全對齊，還不能說千人賽這段推是被哪一個條件單獨逼出來的。'
      ],
      chart:chart('40bb 小盲先行動，三手牌有多常直接推？',()=>['AKo','22','K2o'].flatMap(h=>[
        ['籌碼 '+h,rate(chips[1],'RAI',h)],['千人 '+h,rate(forty,'R40',h)],['200 人 '+h,rate(small[1],'R40',h)]
      ]),'三桌都能推。看到 K2o 跟 AKo 一起出現，先想得出它們各自擋掉了誰，不必把這個比例搬去別桌。','jam')
    },
    {
      title:'真正值得多花時間的是哪一段牌？',
      paragraphs:[
        '先把那十幾組全下擱一邊。200 人賽從 35bb 一路到 60bb，每一桌小盲 limp 都超過八成。千人賽有同深度可比的三桌裡，最低是 35bb 的七成七。',
        '只算籌碼，35bb 和 40bb 的 limp 比例都還在五六成。熟悉這套打法的人，先查自己原本想加注的牌裡，哪些到了決賽桌還值得把底池造大。拿 AQo 來看，40bb 只算籌碼還有約 18% 開到 3bb，兩桌決賽桌的非全下加注率都不到 3%。'
      ],
      chart:chart('先比較只算籌碼和 200 人賽，小盲整段範圍 limp 的比例',()=>chips.flatMap((k,i)=>[
        [nodes[k].depth+'bb 籌碼',rate(k,'C')],[nodes[k].depth+'bb 200 人',rate(small[i],'C')]
      ]),'50bb 和 60bb，Chip EV 可以開到 3.5bb，200 人賽則是 3bb。60bb 只能查到 200 人賽跟 Chip EV，沒有同深度的千人賽對稱碼量桌。','call')
    }
  ],
  transfer:'如果實戰看到一個人小盲推 40bb，能直接用這張表拿 55 跟嗎？',
  resolution:'這份解的推牌裡，光 K2o 到 K6o 就接近五組。整段全下才十三組左右。如果這位對手很少推這些小 K，卻願意把 AA、KK 放進去，55 遇到的牌會完全不同。先確認他怎麼選牌，再看跟注全下邊界。',
  rule:'遇到只在一個深度冒出來的打法，先乘回組數，再跟原本能獲利的選項比 EV。最後翻到對手那一頁。連對手的強牌都在放棄明顯正 EV 的跟注時，先保留這個疑點。'
};

export const blindDepth=[split,rare];
