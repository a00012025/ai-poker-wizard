import nodes from '../../data.js';
import pressure from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {comboWeight,rate} from '../../third-weights.js';

const tags=['翻前','CO','BTN','3bet','4bet','ICM'];
const callRaise=['call','raise','call','raise'];
const ev=' GTOW EV';
const reply=(table,code)=>'fu-'+table+'-cold-BTN-'+code;
const two=x=>+x.toFixed(2);
const pct=x=>two(x*100);
const weight=rows=>rows.reduce((s,r)=>s+r.w,0);
const equity=rows=>pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/weight(rows));
const group=(rows,hands)=>rows.filter(r=>hands.includes(r.name));

// Unconditional combo counts within one player's range. For a specified
// opposing hand, use the suit-adjusted rows below instead.
function mass(id,code){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return two(Object.entries(n.hands).reduce((sum,[h,d])=>sum+(code?comboWeight(h,d,i):d.reach),0));
}
function vsCO(id,hand){
  const n=nodes[id],price=n.line[0].split('-').at(-1);
  return opposition(nodes[n.parent],hand).find(g=>g.code===price).kept;
}

const chip24=reply(8011,'RAI'),early24=reply(9765,'R24');
const cover={
  id:'third-fourbet-cover',title:'BTN 蓋得更多，怎麼跟注 CO 全下的牌卻多了快一倍？',
  tags:[...tags,'Chip EV','24bb','32bb','KQo','AJo','組合數'],
  focus:'KQo',thirdStudy:'third/9765/cold-BTN-24/KQo/model/8011',
  pressurePreset:{track:'near',remaining:250,hero:5,villain:4},
  nodeIds:[early24,chip24,'fu-9765-cold-CO','cold-8011-cold-CO','od-9765-CO-BTN','as30-BTN'],
  intro:'CO 有 24bb，開到 2bb。你在 BTN 有 32bb，拿 KQo 加到 6bb，兩個盲位都蓋了，CO 全下。只算籌碼，這手全部跟注。把同一桌八家的籌碼放到千人賽剩 250 人，KQo 竟然全部棄牌。',
  question:'對手推的牌變強了嗎？把 CO 兩段全下範圍攤開，KQo 到了第二桌反而比較有勝算。',
  feedback:'先把畫面倒回 CO 才剛開池的時候。你看到的跟注全下率，只管 BTN 已經加到 6bb 的那批牌。要知道這批牌有多大，得先查第一次輪到 BTN 時，他把什麼牌拿去加注。',
  sections:[
    {title:'兩次輪到 BTN，各自在算哪批牌？',paragraphs:[
      'Chip EV 解裡，BTN 面對開池有將近 19% 平跟，另外只有 4.34% 加到 6bb。只有先加到 6bb 的牌，才可能遇到 CO 推回來。這批牌裡，BTN 有七成多願意跟注。',
      '換成剩 250 人的 ICM 解，平跟只剩約 5%，加到 6bb 卻超過一成。這批牌再遇到全下，跟注全下率降到五成多。',
      '這兩組的加注金額完全相同。變的是每一手走進 6bb 這條線的機會。兩張表都寫著「跟注」，第一次跟只要 2bb，第二次卻要再拿出 18bb。'
    ],chart:chart('同一個 BTN，先看 3bet 率，再看遇推後的跟注率',()=>[
      ['籌碼 · 加',rate('as30-BTN','R6')],['250 人 · 加',rate('od-9765-CO-BTN','R6')],
      ['籌碼 · 跟注',rate(chip24,'C')],['250 人 · 跟注',rate(early24,'C')],
    ],'前兩列從面對開池的所有牌起算，後兩列已經篩過一次。只讀下面兩列，會漏掉這一次篩選有多大的差別。',['raise','raise','call','call'])},
    {title:'88 兩桌都跟注全下，差別出在前面',paragraphs:[
      '口袋對有六種花色配法。拿到 88，Chip EV 有 55.6% 直接推，只有 2.55% 加到 6bb。就算這條線上的 88 每次都跟注全下，也只貢獻 6 × 2.55%，約 0.15 組。',
      '剩 250 人，88 有 99.03% 先加到 6bb，同樣每次跟注全下，這次就有 5.94 組。逐手把到達組數乘上當下的跟注率再加總，跟注全下的牌從約 41 組增加到 81 組。',
      '這是 BTN 一家的範圍寬度，保留了每手牌前面混合行動的權重。要算實戰幾手會出現一次這種攤牌，還得乘進 CO 和兩個盲位各自的行動機會，並處理底牌相撞。'
    ],chart:chart('先加到 6bb 的牌裡，最後有幾組跟注 24bb？',()=>[
      ['籌碼 · 加',mass(chip24)],['籌碼 · 跟注',mass(chip24,'C')],
      ['250 人 · 加',mass(early24)],['250 人 · 跟注',mass(early24,'C')],
    ],'第一桌 3bet 的整段範圍，甚至比第二桌單是跟注全下的那一段還窄。',['raise','call','raise','call'],' 組')},
    {title:'KQo 多遇到了哪些自己領先的牌？',paragraphs:[
      '現在固定你手上的 KQo。對 CO 每一手推牌，從實際推的組合扣掉跟你相撞的花色，再按剩下的量加權。兩手一路攤牌的權益用模擬估計，平手各算一半，沒重建其他人棄牌的暗牌。',
      '第一桌的全下範圍裡找不到 KTs 和 KJs。剩 250 人時，你拿走一張 K，CO 仍然有約 3 組 KTs、2.5 組 KJs 會推。兩家一起中 K，這些牌很容易輸給你的 Q，KQo 對它們各有約七成權益。',
      '試著只拿掉這兩手，其他推牌比例照舊，再把剩下的權重加回百分之百。KQo 的估計權益會少約 1.8%。兩桌的差距有一部分來自這裡，還有一部分要從其他牌找。'
    ],chart:chart('KQo 對 CO 全下範圍的估計攤牌權益',()=>{
      const rows=vsCO(early24,'KQo');
      return [['籌碼',equity(vsCO(chip24,'KQo'))],['250 人',equity(rows)],
        ['移除兩手',equity(rows.filter(r=>!['KJs','KTs'].includes(r.name)))]];
    },'最後一列是假設 CO 沒有這兩手推牌。它能量出這幾組弱 K 的影響，沒有重新解出 BTN 該怎麼跟。')},
    {title:'跟輸還剩 8bb，為什麼也要多一點勝率？',paragraphs:[
      '眼前有 32.5bb，補 18bb，跟完共 50.5bb。以籌碼算，只需要約 35.64% 權益。兩次估計都夠。Chip EV 原解也確實給 KQo 跟注的 EV 比棄牌高 0.87bb。',
      '換成獎金來想，現在蓋牌可以保留 26bb。跟輸剩 8bb，跟贏拿回整池再加原先不用投入的 8bb。少掉的 18bb 和贏來的 32.5bb，對未來能拿多少獎金的影響不能照面額互抵。cover 對手，只保證這手輸了還在場。',
      '剩 250 人，KQo 跟注的 EV 略低於棄牌。往上換成 KQs，估計權益已經有 43.77%，原解每次都跟注。另一邊的 AJo 只有約 40.87%，也剛好落在跟的那側。圖中的 GTOW EV 是這桌原解的獎金 EV 單位。'
    ],chart:chart('剩 250 人，BTN 跟 24bb 相對於棄牌的 EV',()=>['ATo','KQo','AJo','KQs'].map(h=>[h,gap(early24,h,'C','F')]),
      'KQo 和 AJo 的估計權益只差約 0.27%。要分先後，這裡有原解的跟注或棄牌 EV 可以查，別把兩家模擬當成精確的獎金門檻。',null,ev)},
    {title:'既然不打算跟注，KQo 還要不要加？',paragraphs:[
      '剩 250 人，KQo 第一次輪到時反而比 Chip EV 更常加到 6bb。理由得回到那一刻的選項。CO 還可能棄牌、平跟或只加到 12bb，兩個盲位也還能進來。',
      '這桌 KQo 先跟 2bb 和先加到 6bb 的 EV 只差 0.00010，兩個都比棄牌好。加完遇到 24bb 再蓋，正是這條 3bet 策略裡的一種結果。把這次棄牌的 6bb 再從加注 EV 扣一次，就重複算了。',
      '實戰若對方很少拿 KTs、KJs 這類牌推，這個跟注全下本來就偏薄。至於 BTN 一開始要不要少拿 KQo 加到 6bb，還要看 CO 把這兩手改成棄牌、平跟，還是 4bet 到 12bb。三種改法對 BTN 的 6bb 加注有不同的影響。'
    ],chart:chart('BTN 拿 KQo 初次面對 2bb，平跟與加到 6bb 的比例',()=>[
      ['籌碼 · 跟',rate('as30-BTN','C','KQo')],['籌碼 · 加',rate('as30-BTN','R6','KQo')],
      ['250 人 · 跟',rate('od-9765-CO-BTN','C','KQo')],['250 人 · 加',rate('od-9765-CO-BTN','R6','KQo')],
    ],'Chip EV 還有約 1% 直接推，所以前兩列加起來略低於百分之百。要估算 BTN 有多少組牌能跟注全下，兩桌都要先扣掉平跟、直接推和棄牌的部分。',callRaise)},
  ],
  transfer:'下次看見有人 3bet 後很少棄牌，怎麼判斷他是跟得寬，還是原本就加得緊？',
  resolution:'拿一手 88 回看最初的選擇。要是它多半先跟或先推，那張跟注全下圖即使把 88 塗滿，也可能連一組都不到。',
  rule:'評估對手有多少牌能跟注全下，從第一次加注的範圍開始數。輪到自己跟注全下，再按已投入的金額和輸後籌碼重算。',
};

const nearReactions=['od-10246-CO-BTN','od-11623-CO-BTN','ai30-BTN'];
const nearPush=[10246,11623,11617].map(t=>reply(t,'R24'));
const endpoints=[nearPush[0],nearPush[2]];
const nines={
  id:'third-fourbet-nines',title:'99 每次都跟注 24bb 全下，怎麼越靠近泡沫，越少打到這裡？',
  tags:[...tags,'泡沫期','24bb','32bb','99','風險溢價'],
  focus:'99',thirdStudy:'third/11617/cold-BTN-24/99/model/10246',
  pressurePreset:{track:'near',remaining:152,hero:5,villain:4},
  nodeIds:[nearPush[2],nearPush[0],nearPush[1],...nearReactions,'fu-10246-cold-CO','fu-11623-cold-CO',
    'cold-11617-cold-CO','t10246-CO','t11623-CO','t11617-CO'],
  intro:'CO 24bb 開到 2bb，BTN 32bb 拿 99 加到 4.5bb。小盲 36bb、大盲 34bb 都蓋了，CO 推。千人賽剩 180 人、160 人、152 人，BTN 的 99 都是百分之百跟注。',
  question:'假設只記了「99 跟注 24bb」，下一次拿到 99 就準備打光，會在哪一步跟原解走岔？',
  feedback:'這次三份解從開池到推牌的金額完全相同。先用 99 追一次行動順序，再把座位換到 CO。你會發現兩邊都在減少把小對子打進大底池的機會，做決定的時間卻不一樣。',
  sections:[
    {title:'最容易漏掉的是第一次平跟',paragraphs:[
      '剩 180 人，BTN 拿到 99 約有 93% 加到 4.5bb。拿六組乘上去，約 5.55 組準備面對 CO 的下一步。剩 152 人，同樣的 99 只有約 2.90 組走這條線。',
      '少掉的 2.65 組去了哪裡？最初面對 2bb 時，平跟從 7.43% 變成 51.66%。兩個盲位都比 BTN 深，平跟後仍可能被擠壓。此時不能把前面平跟的 99 也拿來套「CO 推就跟」。',
      '剩 152 人時，先平跟和先加到 4.5bb 在這手牌上只差 0.00011 個獎金 EV 單位。真走到 CO 推的這一步，跟注比棄牌卻多了約 0.197。想先簡化混合策略，這兩個決定的容錯差很多。'
    ],chart:chart('CO 開到 2bb，BTN 拿 99 加到 4.5bb 的頻率',()=>nearReactions.map((id,i)=>
      [[180,160,152][i]+' 人',rate(id,'R4.5','99')]),
      '三個階段只要走完這條 3bet 線，99 都跟注全下。從發到 99 開始算，最後一次跟注的機會已經被第一步改寫了。','raise')},
    {title:'牌桌兩端的獎金壓力往不同方向走',paragraphs:[
      'BTN 已下 4.5bb，跟注全下要補 19.5bb，跟完 50.5bb，籌碼門檻約 38.61%。輸了仍有 8bb。CO 一旦輸掉這個池，賽事就結束了。',
      '假設這兩家等額對押，先不算死錢。把籌碼換成預期獎金後，和只算籌碼相比，要多多少勝率才能打平？這個差距叫做風險溢價（RP）。在原桌的表上，CO 看 BTN，跟 BTN 看 CO，讀的是兩格。',
      '剩 152 人時，CO 對 BTN 的 RP 上升，BTN 對 CO 反而下降。原桌還有其他家，階段改變時外桌籌碼也可能變。這裡的 38.61% 已經算進先前投入與死錢，不能直接再加圖上的 RP。'
    ],chart:chart('固定八家籌碼，誰在承擔淘汰風險？',()=>[10246,11617].flatMap((id,i)=>{
      const t=pressure.find(x=>x.id==='t'+id),label=i?'152 · ':'180 · ';
      return [[label+'BTN',pct(pair(t,5,4).rp)],[label+'CO',pct(pair(t,4,5).rp)]];
    }),'每列從標示的位置看對方。即使 BTN 對 CO 的壓力減輕了，CO 還會拿同樣的牌推嗎？',null,' 個百分點')},
    {title:'CO 還在推三成，剩下多少牌？',paragraphs:[
      '三個階段，CO 面對 4.5bb 的推牌率依序約 35%、33%、33%。單看這條線，似乎調得不多。往前一步看，CO 開到 2bb 的範圍已經從約 27% 縮到 20%。',
      '所以第一桌的三成多，是從約 355 組裡選。剩 152 人時只剩 264 組可以挑。逐手乘上各自推的比例，從 124 組剩下約 86 組。這裡還沒指定 BTN 拿什麼牌。',
      '拿 55 來看，剩 180 人時 CO 幾乎每次開，遇到 3bet 又有約 98% 推。剩 152 人還有九成多會開，加注回來，卻有約六成直接棄牌。光是第一道開池篩選，解釋不了這些 55 的去向。'
    ],chart:chart('CO 開到 2bb 的範圍，跟其中推 24bb 的組數',()=>endpoints.flatMap((id,i)=>{
      const co=nodes[id].parent;
      const label=i?'152 人 · ':'180 人 · ';
      return [[label+'開',mass(co)],[label+'推',mass(co,'R24')]];
    }),'開池和全下的範圍各縮一次。實戰即使知道一名對手被 3bet 後的推牌率，仍要先估他從哪一段範圍開始選。',['raise','jam','raise','jam'],' 組')},
    {title:'你拿 99，最希望他推的那一段少了一半',paragraphs:[
      '現在扣掉 BTN 的兩張 9。CO 還能有一組 99，其他口袋對都沒有被你的底牌擋到。把 22 到 88 放一邊，TT 到 AA 放另一邊，按 CO 實際開池再全下的比例計數。',
      '對上前一組，99 約有八成權益。對上後一組，剩不到兩成。兩桌推進來的大對子剛好都約 24 組，原本比它多一點的小對子，到了剩 152 人只剩大約它的一半。',
      '連同非口袋對一起算，大對子在整段推牌裡的占比也從約 20% 增加到 30%。這就是為什麼一手不擋到 TT、JJ 的牌，面對同樣金額時也會愈來愈常撞到它們。'
    ],chart:chart('BTN 持 99，CO 推牌裡比你小和比你大的口袋對',()=>endpoints.flatMap((id,i)=>{
      const rows=vsCO(id,'99'),label=i?'152 · ':'180 · ';
      return [[label+'22–88',two(weight(group(rows,['22','33','44','55','66','77','88'])))],
        [label+'TT+',two(weight(group(rows,['TT','JJ','QQ','KK','AA'])))]];
    }),'只統計願意推的組合。TT 到 AA 一共可以有 30 組，其中 AA 在這兩桌幾乎都只加到 9bb。','jam',' 組')},
    {title:'換成 AQo，變少的就不只是小對子',paragraphs:[
      '99 和 AQo 對這段推牌的單挑估計權益都少了 5% 以上。剩 152 人時，BTN 拿 99 仍然每次都跟注，拿 AQo 卻有約 9% 會棄牌。這時 AQo 跟注與棄牌的獎金 EV 只差 0.0002。',
      '一個差別是 KQo。兩桌 CO 拿 KQo 都會開到 2bb，剩 180 人約有 46% 遇加注就推，剩 152 人卻完全不推。BTN 持 AQo 還能讓 CO 有九組 KQo，乘上推牌率，前一桌多遇到約四組被自己壓住的牌。',
      '圖中先移除相撞的底牌，再用兩家模擬攤牌的權益加權，沒有假設知道別家棄掉什麼。實戰面對一位小對子常推、KQo 卻從不推的對手，這兩個觀察分別對 99 和 AQo 有不同意義。'
    ],chart:chart('對 CO 的 24bb，全範圍加權後的單挑權益估計',()=>endpoints.flatMap((id,i)=>
      ['99','AQo'].map(h=>[(i?'152 · ':'180 · ')+h,equity(vsCO(id,h))])),
      '99 能大幅領先較小的口袋對，AQo 則希望遇到 KQo。就算對手的推牌率沒變，這兩批牌也可能各自增減。')},
  ],
  transfer:'看到剩 152 人的 BTN 對 CO 只有約 34% 會跟注全下，比剩 180 人少約 5.6%，能直接解讀成 BTN 更怕輸嗎？',
  resolution:'這組解裡 BTN 對 CO 的 RP 反而比較低。CO 少推了不少較弱的牌，BTN 也換過自己的 3bet 範圍。整體跟注全下率同時受兩家影響。',
  rule:'跟著一手牌回頭看第一次投入，再拆對手全下的組成。把風險溢價留給那兩個位置，別拿它代替整段行動。'
};

const small11=reply(9648,'R11'),chip11=reply(7979,'R11'),push30=reply(9648,'R30');
function holdingAces(id,code){
  return opposition(nodes[id],'AA').find(g=>g.code===code).kept;
}
const induce={
  id:'third-fourbet-induce',title:'A4s 不肯跟注 30bb，為什麼遇到 11bb 卻常常自己推？',
  tags:[...tags,'Chip EV','對稱碼量','30bb','5bet','AA','A4s','阻擋效應'],
  focus:'A4s',thirdStudy:'third/9648/cold-BTN-11/A4s/model/7979',
  nodeIds:[small11,chip11,push30,'fu-9648-cold-CO','cold-7979-cold-CO','od-9648-CO-BTN','cold-7979-CO-BTN'],
  intro:'八家都是 30bb，CO 開到 2bb，BTN 加到 5.5bb，兩個盲位都蓋。千人賽剩 250 人，CO 如果直接推，BTN 拿 A4s 每次都蓋。CO 如果只加到 11bb，BTN 卻有超過八成會推回去。',
  question:'一樣是把 30bb 放進去，為什麼差這麼多？換你在 CO 拿 AA，你想開哪一個價？',
  feedback:'這兩個問題可以放在一起看。你拿最強牌時，要看誰先全下，才能判斷對手會拿哪些牌跟你打光。',
  sections:[
    {title:'先看 AA 用哪一種方式留人',paragraphs:[
      '退回只算籌碼的解，CO 拿 AA 面對 5.5bb，有約 98% 只跟。BTN 在翻後有位置，先讓他帶著整段 3bet 範圍看翻牌，還能從裡面那些一遇到全下就會放棄的牌拿價值。',
      '開池和 3bet 金額不變，換成剩 250 人的 ICM 解。AA 還是幾乎不直接推，這次卻把原本平跟的部分幾乎全部改成 11bb。',
      '這個尺寸在兩份解裡的重要性也不一樣。只算籌碼時，CO 整段範圍只用約 0.14%，把所有會加到 11bb 的牌加起來約 0.70 組。剩 250 人時，變成 8.03%，約 36 組。'
    ],chart:chart('CO 拿 AA，遇到 BTN 加到 5.5bb 怎麼打？',()=>[
      ['籌碼 · 跟',rate('cold-7979-cold-CO','C','AA')],['籌碼 · 11',rate('cold-7979-cold-CO','R11','AA')],
      ['250 人 · 跟',rate('fu-9648-cold-CO','C','AA')],['250 人 · 11',rate('fu-9648-cold-CO','R11','AA')],
    ],'只算籌碼時，連 AA 都很少選 11bb。研究 BTN 怎麼應對這個尺寸，要同時留意它在原解裡有多罕見。',callRaise)},
    {title:'輪到 A4s，平跟能換到什麼？',paragraphs:[
      'CO 加到 11bb，底池現在 19bb。BTN 已下 5.5bb，再補 5.5bb 就能看翻牌，池裡會有 24.5bb，雙方還各留 19bb。A4s 有機會做成最大的同花或小順，翻後也有位置。',
      '在剛才那條很少出現的 Chip EV 分支，A4s 全部跟注。跟注的 EV 比全下高約 0.43bb。剩 250 人，A4s 也可以跟，但現在有約 82% 選擇再推回去。',
      '這手牌是怎麼進來的？BTN 最初面對 CO 開池時，Chip EV 只有一半的 A4s 加到 5.5bb，剩 250 人卻幾乎每次都加。拿這手做例子，後一桌不只行動不同，連到達這裡的牌量也多一倍。'
    ],chart:chart('遇到 11bb 時，BTN 拿 A4s 跟注或全下的比例',()=>[
      ['籌碼 · 跟',rate(chip11,'C','A4s')],['籌碼 · 推',rate(chip11,'RAI','A4s')],
      ['250 人 · 跟',rate(small11,'C','A4s')],['250 人 · 推',rate(small11,'R30','A4s')],
    ],'CO 都加到 11bb，A4s 卻從看翻牌改成主動推。剩 250 人的原解還有 0.01% 棄牌，各項頻率分開取位後加總略高於 100%。',['call','jam','call','jam'])},
    {title:'想自己推，跟願意跟注全下差在哪裡？',paragraphs:[
      'A4s 擋掉一張 A。剩 250 人，CO 拿 AA、AKs、AQs 都幾乎每次加到 11bb。原本六組 AA 剩三組，四組 AKs 和四組 AQs 各剩三組。遇到這一端的機會少了，但 CO 還有 A9o、A8s 等會用同一個尺寸的牌，當中也有一些被這張 A 擋掉。',
      'BTN 此時推回去，比平跟多放 19bb，CO 得決定要不要再跟 19bb。只要 CO 棄牌，BTN 可以直接收下原本的 19bb。若 CO 一開始就全下，BTN 跟了就得攤牌，沒有這個機會。',
      '看同一桌各自相對於當下蓋牌的 EV。A4s 遇到 11bb，最常選的推牌甚至比跟注低約 0.003 個 GTOW EV 單位，可能在解算收斂誤差內。遇到 30bb 勉強跟注，損失的量級就大多了。'
    ],chart:chart('剩 250 人，A4s 各自比當下棄牌多或少多少？',()=>[
      ['對 11 · 跟',gap(small11,'A4s','C','F')],['對 11 · 推',gap(small11,'A4s','R30','F')],
      ['對 30 · 跟',gap(push30,'A4s','C','F')],
    ],'第一個難題是怎麼分跟與推，第二個是要不要再跟 24.5bb。把有能力再加注的牌都列成跟注全下牌，會高估對手願意跟到底的寬度。',null,ev)},
    {title:'回到 CO，這次真的拿著 AA',paragraphs:[
      '剛才站在 BTN 的角度，並不知道 CO 拿什麼。現在固定 CO 的兩張 A，把 BTN 範圍裡相撞的組合扣掉。原本四組 A4s 只剩兩組。乘上先加到 5.5bb、再推 30bb 的比例，約有 1.64 組會自己把籌碼推進來。',
      '對 BTN 的其他牌也做一次。CO 直接推，有約 50 組跟到底。CO 加到 11bb，光是 BTN 推回來的就有約 53 組，另外還有約八組願意平跟。',
      '這裡數的是 BTN 做到這一步的組合。CO 遇到 5bet 後怎麼回應，這組資料沒有下一張表。平跟的那八組只跟到 11bb，還不能假設每一組都會打滿 30bb。'
    ],chart:chart('已知 CO 拿 AA，BTN 在兩種價格下願意投入多少牌？',()=>[
      ['30 · 跟注全下',two(weight(holdingAces(push30,'C')))],['11 · 再推',two(weight(holdingAces(small11,'R30')))],
      ['11 · 跟注',two(weight(holdingAces(small11,'C')))],
    ],'兩條線都先扣了 AA 擋掉的牌。把「跟 11bb」和「推到 30bb」分開，才能看出小尺寸讓哪些牌主動多放了籌碼。',['call','jam','call'],' 組')},
    {title:'也有一些牌，直接推比較收得到錢',paragraphs:[
      '把 A3s、A4s、A5s 合在一起，CO 推時沒有一組願意跟，CO 只加到 11bb 時，卻有約 4.72 組直接推回來。這些同花 A 可以解釋剛才多出來的牌量嗎？',
      '兩種價格下，BTN 主動全下和跟注全下的組合數只差約 3.4 組。光是這三手同花 A 就超過了，表示別的地方一定有減少。回頭看 88 和 99，CO 推時它們每次都跟注，只加到 11bb 時卻有一部分改成平跟。',
      '所以最有用的對手資訊，其實是他會拿什麼推回來。這份解裡 CO 拿 AA 加到 11bb，比直接推多約 0.27 個獎金 EV 單位。實戰遇到小同花 A 只會跟注或棄牌、口袋對又很願意跟注全下的人，原解多拿價值的其中一個來源就變小了。'
    ],chart:chart('CO 拿 AA，兩批 BTN 手牌把 30bb 放進去的組數',()=>[
      ['A3s–A5s',['A3s','A4s','A5s']],['88、99',['88','99']],
    ].flatMap(([label,hands])=>[
      [label+' 推',two(weight(group(holdingAces(small11,'R30'),hands)))],
      [label+' 跟注',two(weight(group(holdingAces(push30,'C'),hands)))],
    ]),'「推」是面對 11bb 主動推回去，「跟注」是直接面對 30bb 的跟注。兩批牌對價格的反應剛好相反。',['jam','call','jam','call'],' 組')},
  ],
  transfer:'已知對手拿 A4s 不會跟注 30bb，這樣就能決定 AA 要加多大嗎？',
  resolution:'還得看他遇到 11bb 的反應。同樣不跟注全下，有人會推回去，有人只願意花 5.5bb 看翻牌，也有人兩種尺寸都棄牌。',
  rule:'拿強牌挑尺寸，分開找會主動推的牌、只肯跟注全下的牌，還有只願意看翻牌的牌。三種牌帶進來的錢不同。'
};

const tens=[10237,11594].map(k=>reply(k,'R10'));
const thirties=[10237,11594].map(k=>reply(k,'R30'));
const queen={
  id:'third-fourbet-queen',title:'AQo 對兩個尺寸都有約 52% 權益，怎麼一邊常跟，一邊常蓋？',
  tags:[...tags,'對稱碼量','30bb','AQo','A2s','5bet','權益'],
  focus:'AQo',thirdStudy:'third/11594/cold-BTN-10/AQo/model/10237',
  pressurePreset:{track:'equal',remaining:160,hero:5,villain:4},
  nodeIds:[tens[1],tens[0],...thirties,'fu-10237-cold-CO','fu-11594-cold-CO','od-10237-CO-BTN','od-11594-CO-BTN'],
  intro:'千人賽剩 160 人，八家都是 30bb。CO 開到 2bb，BTN 拿 AQo 再加到 5bb，兩個盲位都蓋。CO 加到 10bb，BTN 大約四次跟三次。CO 推 30bb，BTN 卻有八成以上棄牌。',
  question:'先不看底池裡的錢，單看對手的範圍，你猜 AQo 對哪一邊的攤牌勝率比較高？',
  feedback:'把兩種尺寸的牌各算一次，估計權益只差 0.05%。這麼小的差別，連模擬都很難分出誰領先。反而是先把自己還能做的事寫下來，策略的差異就容易看懂了。',
  sections:[
    {title:'跟 5bb 和跟 25bb，分別買到什麼？',paragraphs:[
      'CO 加到 10bb，底池 17.5bb。你補 5bb，池裡變 22.5bb，雙方還有 20bb。翻後剩餘籌碼跟底池的比值叫做 SPR，這裡約 0.89。雖然不到一個底池，你仍然可以看完翻牌、等 CO 先行動再決定。',
      'CO 推到 30bb，你要補的是 25bb。跟完共 62.5bb，純看籌碼的打平門檻為 40%。贏了贏下整個底池，輸了就出局。原解裡 AQo 還有約 18% 會跟注全下，跟注的 EV 只比棄牌低 0.00162 個獎金 EV 單位，接近打平。',
      '遇到小尺寸就不一樣了。除了平跟，另一條有在打的路線是再推回去。這裡的問題變成，什麼情況下值得放棄看翻牌的機會，現在就要對方決定？'
    ],chart:chart('剩 160 人，AQo 走完 5bb 這一步，分別怎麼回應？',()=>[
      ['10 · 跟',rate(tens[1],'C','AQo')],['10 · 推',rate(tens[1],'R30','AQo')],
      ['30 · 跟',rate(thirties[1],'C','AQo')],['30 · 蓋',rate(thirties[1],'F','AQo')],
    ],'跟注全下要補 25bb，是平跟到 10bb 的五倍。把 5 除以 22.5 得到的只是翻牌前這筆錢占底池的比例，跟完還不能保證看到河牌。',['call','jam','call','fold'])},
    {title:'兩段範圍的平均值，剛好很接近',paragraphs:[
      '拿著 AQo，先把跟自己撞牌的組合移除。對 CO 每一手牌，用它開到 2bb 再選這個尺寸的組數加權，估計兩家一路發完五張公共牌的權益。平手分半，沒有推估另外六家棄掉了哪些牌。',
      '剩 160 人，對 10bb 的估計是 52.24%，對 30bb 是 52.29%。退回剩 180 人，3bet 和 4bet 的尺寸都不變，兩邊的估計權益仍然只差約 0.1%。',
      '但把組合攤開就知道這兩段牌不一樣。剩 160 人時，你拿走一張 A，對手還有三組 AA，全都加到 10bb。六組 KK 卻都推 30bb。大牌各占了一邊，旁邊搭配的牌也不同。'
    ],chart:chart('BTN 持 AQo，對 CO 每一種 4bet 的單挑權益估計',()=>tens.flatMap((id,i)=>
      [id,thirties[i]].map((key,j)=>[(i?'160':'180')+' · '+(j?'30':'10'),equity(vsCO(key,'AQo'))])),
      '這裡的 52% 只描述對方已經加注的牌。若 BTN 推回去，CO 還可以放棄，不能假設跟到最後的仍然是這一整段。')},
    {title:'只看 10bb，哪一手更需要推？',paragraphs:[
      '剩 180 人，AQo 約 99.7% 推，推比平跟多約 0.102 個獎金 EV 單位。到了剩 160 人，全下的 EV 比跟注低約 0.034。兩個結果都要在各自的賽程內比較，數字不能拿去當 bb。',
      '換成 A2s，兩個階段都超過九成推。剩 160 人時，它對 10bb 那整段牌的單挑權益只有約 35%。如果這裡推的理由只是攤牌很有把握，那應該是 AQo 更常推才對。',
      '兩手都有一張 A，CO 的 AA 都剩三組，AKs 都剩三組。接下來要看的是，除了卡到這幾組大牌，平跟還能留下哪些希望一起看翻牌的牌？'
    ],chart:chart('面對 10bb，BTN 全下相對於平跟的 EV 差',()=>['AQo','A2s'].flatMap(h=>
      tens.map((id,i)=>[(i?'160':'180')+' · '+h,gap(id,h,'R30','C')])),
      '正值代表推比較好。AQo 的選擇換邊，A2s 在這兩個階段卻都偏向推。比較的基準是跟注，不能把負值讀成應該棄牌。',null,ev)},
    {title:'同樣留下五組多的 AJo 和 ATo',paragraphs:[
      '把剩 160 人的 CO 拿 AJo、ATo 加到 10bb 的部分挑出來。兩手原本各十二組。你拿 AQo 或 A2s 都只擋掉一張 A，沒有擋到 J 或 T，所以兩手各剩九組，再按對手的加注頻率折算，合計約 5.54 組。',
      '讓這批牌跟著進翻牌，AQo 碰到 A 高牌面，很有機會贏踢腳。A2s 則要擔心自己中了 A 還輸。只對這兩手算一次攤牌權益，差了超過 40%。',
      '假設對方遇到 5bet 會放棄其中一些牌，A2s 有機會打掉領先自己的牌，AQo 卻放走自己原本大幅領先的牌。這是評估推與跟的其中一個角度。資料到 BTN 做決定為止，沒有 CO 面對 5bet 的實際跟注表。'
    ],chart:chart('剩 160 人，只對加到 10bb 的 AJo 和 ATo 估計權益',()=>['AQo','A2s'].map(h=>
      [h,equity(group(vsCO(tens[1],h),['AJo','ATo']))]),
      '對方的兩手牌、花色排除後的組數和加注比例都固定。這次差在自己的踢腳與同花潛力，不能把圖上的數字直接當翻後 EV。')},
    {title:'推牌率少了四分之三，組合數少多少？',paragraphs:[
      '還有一件事很容易看錯。剩 180 人，AQo 面對開池時將近 68% 直接推，只有約 31% 加到 5bb。能走到這張 4bet 表的，十二組裡只剩約 3.67 組。',
      '剩 160 人，一開始直接推幾乎消失，有約六成改走 5bb。來到這裡，AQo 已經有 7.23 組。這批牌就算只用約四分之一推回去，仍有 1.78 組，接近前一桌的一半。',
      '實戰想知道對手會拿多少 AQo 5bet，最有用的觀察之一是他第一輪喜不喜歡直接推。如果他開頭就常常推，你看到非全下 3bet 的時候，已經可以先扣掉一批。'
    ],chart:chart('每一桌拿 AQo 加到 5bb 的組數，和其中遇到 10bb 再推的組數',()=>tens.flatMap((id,i)=>[
      [(i?'160':'180')+' · 加',two(nodes[id].hands.AQo.reach)],[(i?'160':'180')+' · 再推',handCombos(id,'AQo','R30')],
    ]),'這裡固定 CO 已經加到 10bb。若想估整場比賽會看到幾次這條線，還要計入 CO 選 10bb 的機會。',['raise','jam','raise','jam'],' 組')},
  ],
  transfer:'一手牌對兩種尺寸的攤牌權益一樣，先比較什麼？',
  resolution:'補多少、還留多少、能不能再加注。只要有人還能蓋牌，接著就要分開估什麼牌會留下、什麼牌會走。',
  rule:'把平跟能保留的優勢算進比較。想靠再加注打掉對手的牌，先看究竟是誰比較怕一起看翻牌。'
};

const small9=[11588,11601].map(k=>reply(k,'R9'));
const push20=reply(11601,'R20');
const lowOffsuit=['K4o','K5o','J5o','J8o'];
const nine={
  id:'third-fourbet-ace-nine',title:'A9s 對 20bb 有五成勝率還是蓋，怎麼面對 9bb 卻換你推？',
  tags:[...tags,'泡沫期','20bb','40bb','A9s','A8s','5bet'],
  focus:'A9s',thirdStudy:'third/11601/cold-BTN-9/A9s/model/11588',
  pressurePreset:{track:'far',remaining:152,hero:5,villain:4},
  nodeIds:[small9[1],small9[0],push20,'cold-11601-cold-CO','fu-11588-cold-CO','cold-11601-CO-BTN','od-11588-CO-BTN'],
  intro:'千人賽剩 152 人，CO 有 40bb，開到 2bb。你在 BTN 只有 20bb，拿 A9s 加到 4.5bb。小盲 10bb、大盲 15bb 都蓋。CO 再加到 9bb，這手將近九成都推回去。CO 直接打你 20bb，這手卻一次都不跟注。',
  question:'如果是因為 9bb 這段牌比較弱，那 A9s 對它的攤牌勝率，應該比對 20bb 更高吧？',
  feedback:'這桌的結果正好相反。更有意思的是，時間往前退八個人，手上同樣的籌碼、對手同樣加到 9bb，A9s 卻幾乎每次都棄牌了。可以從 CO 拿來加注的幾手不同花小牌找線索。',
  sections:[
    {title:'CO 還有 40bb，為什麼推到 20bb 就停？',paragraphs:[
      '兩個盲位蓋了，CO 推到 20bb 就足以讓你打光，自己輸掉還有 20bb。你蓋牌可以留 15.5bb，跟完底池 42.5bb。',
      'CO 只加到 9bb 時，底池是 16bb。你可以補 4.5bb，帶著 11bb 看翻牌。也可以直接把剩下的 15.5bb 全推回去，這時換 CO 決定要不要補最後 11bb。',
      '兩種打光的方式，真有人跟到底，池裡都是 42.5bb。差別是其中一條路還有機會不攤牌就贏走 16bb。'
    ],chart:chart('剩 152 人，BTN 已用 A9s 加到 4.5bb',()=>[
      ['對 20 · 蓋',rate(push20,'F','A9s')],['對 9 · 跟',rate(small9[1],'C','A9s')],
      ['對 9 · 推',rate(small9[1],'R20','A9s')],
    ],'這桌 A9s 最初只有約 39% 加到 4.5bb。圖上那批推回去的牌，從四組 A9s 起算大約只有 1.4 組。',['fold','call','jam'])},
    {title:'要是對方先推，哪些 A 可以跟注全下？',paragraphs:[
      '純看籌碼只需要 15.5 ÷ 42.5，約 36.47% 權益。從 CO 先開池再推的組合扣掉撞牌，按餘下的牌量加權，A9s 約有 51%。這是兩家攤牌模擬，平手分半，沒重建其他人的棄牌。',
      '現在看 ICM 原解，A9s 跟注的 EV 比棄牌低 0.256 個獎金 EV 單位。只把 9 換成 T，ATs 每次都跟注，跟注的 EV 比棄牌高約 0.349。ATo 在中間，六成會跟注全下，跟注和棄牌的 EV 只差約 0.005，這麼小的差距要留意收斂誤差。',
      '桌上還有 10bb 和 15bb 兩家。留下 15.5bb，仍有機會等其他人先出局。牌局開始時，BTN 對 CO 的風險溢價接近 16%，CO 對 BTN 卻只有約 2.6%。這是等額對押的參考，不能直接加到已計入先前投入和死錢的 36.47%。'
    ],chart:chart('面對 CO 推 20bb，三手牌的估計攤牌權益',()=>['A9s','ATo','ATs'].map(h=>[h,equity(vsCO(push20,h))]),
      '三手都超過純籌碼門檻，原解卻從全部棄牌、混合一路排到每次都跟注。實戰只比較自己能不能贏一半，會少算出局的代價。')},
    {title:'同樣 9bb，退回剩 160 人會怎樣？',paragraphs:[
      '剩 160 人時，BTN 約有 1.35 組 A9s 走到 4.5bb，面對 9bb 棄牌 99.8%。剩 152 人時有約 1.56 組，跟注和推牌的 EV 都高於棄牌。',
      '兩個階段的起手也不一樣。剩 160 人時，A9s 面對開池就有約 58% 直接推。剩 152 人時，超過六成先平跟，第一次幾乎不推了。現在你看到的高推牌率，是已經加到 4.5bb、又遇到 CO 4bet 到 9bb 之後的事。',
      '回頭看 CO。他面對 4.5bb 時，加到 9bb 的頻率只是從 15.18% 變成 15.71%。裡面裝的還是同樣的牌嗎？'
    ],chart:chart('A9s 遇到 9bb，跟、推分別相對棄牌的 EV',()=>small9.flatMap((id,i)=>[
      [(i?'152':'160')+' · 跟',gap(id,'A9s','C','F')],[(i?'152':'160')+' · 推',gap(id,'A9s','R20','F')],
    ]),'每個階段各自把棄牌當零。剩 160 人時推比跟更差，剩 152 人時則是推略高。這裡比較的是同桌排序。',null,ev)},
    {title:'加到 9bb 的頻率只差約 0.5%，裡面換了哪些牌？',paragraphs:[
      '固定你拿 A9s，先數 CO 加到 9bb 的 QQ 以上和 AK。它們在兩個階段約占 31% 和 30%，強牌這一端還是很扎實。另一端挑 K4o、K5o、J5o、J8o 這四手，情況就完全不同了。',
      '剩 160 人，光是 J5o 就沒有足夠權重進這張表，J8o 雖然會開，遇到 3bet 卻只有 0.39% 加到 9bb。剩 152 人，這兩手都有十二組先開到 2bb，之後各有四成多加到 9bb。四手加總，從不到一組變成約二十組。',
      'A9s 沒有拿走這四手裡的任何一張。換成 A8s，就會少遇到四分之一的 J8o，約 1.28 組。這是實際能數出的阻擋差異，換了踢腳也同時影響攤牌。不能光靠少這一組多，就解釋 A8s 怎麼只推約 3%。'
    ],chart:chart('BTN 持 A9s，CO 的 9bb 範圍裡各有幾組？',()=>[lowOffsuit,['AA','KK','QQ','AKs','AKo']].flatMap((hands,i)=>
      small9.map((id,j)=>[(j?'152':'160')+' · '+(i?'大牌':'四手'),two(weight(group(vsCO(id,'A9s'),hands)))])),
      '前兩列是特別挑出的四手，沒有把其他弱牌算進來。剩 152 人時，光這四手就占扣除撞牌後整段 9bb 的約四分之一。',null,' 組')},
    {title:'對手不會拿這四手加到 9bb，A9s 還適合推嗎？',paragraphs:[
      '剩 152 人，A9s 對 CO 的 9bb 範圍只有約 47.6% 攤牌權益，比剛才對 20bb 還低。假設只刪掉剛才四手、其他牌都照原比例，重新加權後只剩不到 42%。拿同一個方法去算剩 160 人那桌，權益只差約 0.28%。',
      '這裡刪的是「對手根本沒拿來 4bet 的牌」。如果他會用這些牌加到 9bb，遇到你推才棄牌，你就能直接收下 16bb。這兩種對手最後都不會拿 J5o 跟你攤牌，但你推回去的價值可以差很多。',
      '原解有 BTN 推的 EV，這份資料沒有 CO 跟注 5bet 的逐手明細。無法斷言這四手一定蓋，也不能把刪牌後的權益當成被跟勝率。實戰要先確認對手會用這麼寬的範圍加到 9bb，再考慮拿 A9s 推回去。'
    ],chart:chart('只從 9bb 的範圍移除那四手，A9s 的權益怎麼變？',()=>small9.flatMap((id,i)=>{
      const rows=vsCO(id,'A9s'),label=i?'152 · ':'160 · ';
      return [[label+'原本',equity(rows)],[label+'移除',equity(rows.filter(r=>!lowOffsuit.includes(r.name)))]];
    }),'這是固定其餘牌量的敏感度試算。能看出哪一桌較依賴這些牌，沒有預測刪牌以後雙方會改用什麼頻率。')},
  ],
  transfer:'一個人加到 9bb 後從來沒拿弱牌跟注全下，能不能推論他用這個尺寸的都是強牌？',
  resolution:'那些弱牌也可能在遇到全下時全部棄牌了。攤牌只能看到他跟的部分，還要觀察他有多常加到 9bb和他被推回來時棄牌多少。',
  rule:'面對全下，只能靠攤牌分池。面對非全下 4bet，還有機會讓對方棄牌。分開估這兩段牌，再決定要用哪些 A 還擊。'
};

export const thirdFourbetLessons=[cover,nines,induce,queen,nine];
