import {onFlop} from '../preflop/flop-showdown.js';
import nodes from '../../data.js';
import {ranks} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {both,edge,step} from '../final/prize-open-evidence.js';
import {ev,combos} from '../final/seat-evidence.js';
import replay from './equal-return-folds.json' with {type:'json'};

const ids=line=>['t3295-','k3226-'].map(stem=>stem+line);
const open=ids('BTN'),raise=ids('BB-BTN'),answer=ids('BTN-BB3');
const tables=['一般','PKO'];
const finalPair=['response-3295-king','response-3226-king'];
const value=code=>(id,h)=>rate(id,code,h);
const jam=value('RAI'),edgeJam=edge('RAI','C');
const pairRange=(id,h)=>versus(id,h,'R6');
const weight=(group,h)=>+(group.kept.find(t=>t.name===h)?.w??0).toFixed(4);
const checkdown=(id,h)=>percent(pairRange(id,h).eq);
function article(key,focus,holding,tags,body){
  return {
    id:'ko-equal-return-'+key,focus,holding,
    tags:['200 人賽','20bb','PKO','一般賽','錢圈前','賞金','翻前','BTN','BB','3bet','4bet',focus,...tags],
    nodeIds:[answer[1],answer[0],...raise,...open],
    bountyStudy:{id:answer[1],hand:focus,metric:'call'},
    ...body,
  };
}

// Condition on both hands, leaving 48 unknown cards. A higher card can miss BB entirely.
function highFlop(id,hand,label){
  const group=pairRange(id,hand);
  const above=ranks.slice(0,ranks.indexOf(hand[0]));
  const hit=n=>1-(48-n)*(47-n)*(46-n)/(48*47*46);
  let board=0,matched=0;
  for(const {name,w} of group.kept){
    const count=[...name.slice(0,2)].filter(c=>above.includes(c)).length;
    board+=w*hit(4*above.length-count);
    if(name.length===3)matched+=w*hit(3*count);
  }
  return [[label+' 有高牌',percent(board/group.weight)],[label+' 大盲中對',percent(matched/group.weight)]];
}

const premium=['KK','AA','QQ','AKo'];
const kings=article('kings','KK','KsKd',['QQ','JJ','AA','AKo'],{
  nodeIds:[answer[1],answer[0],...raise,...open,finalPair[1]],
  focusByNode:{[finalPair[1]]:'K5o'},
  title:'20bb 的 BTN 拿 KK，面對大盲加到 6bb，一般賽推，賞金賽卻只跟？',
  intro:'200 人累進賞金賽剩 33 人，八人桌每家 20bb。前五家棄到你，BTN 拿 K♠️K🔷 開到 2bb。小盲棄牌，大盲加到 6bb。他跟你一樣深，和他打光又贏下來就能拿賞金。你卻只補 4bb 看翻牌。',
  question:'同一手 KK 換到一般賽，每次都推回去。是因為賞金賽的大盲拿更強的牌加到 6bb，讓你不敢打光嗎？',
  feedback:'檢查他拿 JJ 和 QQ 會怎麼打，再把手上兩張 K 扣掉。大盲的強牌當中，有多少是你想留下來的？',
  sections:[
    step('大盲加到 6bb 的比例很接近，BTN 跟注卻差了四倍多',[
      '兩桌都是 200 人剩 33 人，前面都棄到 BTN 開 2bb，小盲棄牌。大盲約 7% 加到 6bb。接下來才輪到 BTN，原本開池的那些牌裡，一般賽約 7% 跟到 6bb，PKO 約 32% 跟。',
      '你補 4bb，翻牌底池 13.5bb，兩人各剩 14bb，大盲先行動。你若直接推到 20bb，大盲能棄牌。兩條路都還可能淘汰對方，差別在他能拿哪些牌看到翻牌。',
    ],'先看大盲加到 6bb 的頻率，再比較 BTN 遇到這次加注怎麼打',
    ()=>[['大盲加到 6bb',raise,'R6'],['BTN 跟',answer,'C'],['BTN 推',answer,'RAI']].flatMap(([label,list,code])=>
      list.map((id,i)=>[tables[i]+' '+label,rate(id,code)])),
    '每個百分比都從該座位輪到行動時算。一般賽兩個 7.31% 的分母不同，大盲還沒出手，BTN 已經選過一次開池。','%',['raise','raise','call','call','jam','jam']),
    step('保留強牌看翻牌，哪一對最明顯？',[
      '兩桌 BTN 的 AA、KK、QQ 都是六組全開到 2bb。面對 6bb，兩桌也都不棄。一般賽 KK 全推，AA 約六成推。到了 PKO，這兩手都每次跟。',
      'QQ 不一樣。在 PKO，BTN 約 93% 推回去，反而比一般賽常推。AKo 則兩桌都推。不要從 KK 的選擇推論整段強牌都要慢打。',
    ],'已經開到 2bb，面對大盲加到 6bb，BTN 各手推回 20bb 的比例',
    both(answer,premium,jam),
    '表中四手沒推的部分都是平跟。一般賽 AKo 十二組都開到 2bb，PKO 開約 11.9988 組，其餘直接全下。','%','jam'),
    step('推和跟，哪一次真的差很多？',[
      '在各自的原解裡，用全下的獎金 EV 減掉平跟。KK 在一般賽推多 0.19302，在 PKO 反而跟多 0.17101。PKO 的 AA 更明顯，跟比推多約 1.002。',
      'QQ 在兩桌卻只差 0.00077 和 0.00249。就算後者九成以上推，跟注也很接近。AKo 在 PKO 推仍高出約 0.146，照著 KK 一起改跟，代價大得多。',
    ],'BTN 全下相對平跟的 EV，正值代表全下較好',
    both(answer,premium,edgeJam),
    '只在同一手、同一桌比較兩個行動。兩桌的獎金 EV 尺度可能不同，不要把差額相減當成多拿到的賞金。',ev,'jam'),
    step('一般賽的 JJ 和 QQ 幾乎都不在這個尺寸',[
      '你拿 K♠️K🔷，大盲還有六組 AA、一組 KK。AKo 和 AKs 則只剩六組和兩組。一般賽的八組 AK 都加到 6bb。PKO 的 AKo 約 53.15% 加到 6bb，其餘直接推，留在這裡的 AKo 只剩 3.189 組。',
      '再看比 KK 小一兩級的 JJ 和 QQ。一般賽 QQ 約 99.88% 直接推，JJ 也大多直接推或平跟。兩手加到 6bb 合計不到 0.01 組。PKO 的 JJ 和 QQ 卻是十二組都加到 6bb。大盲多出的強牌裡，正好有十二組是你大幅領先的。',
    ],'BTN 拿 KK，大盲用這六手加到 6bb 還有幾組？',
    ()=>raise.flatMap((id,i)=>['AA','KK','QQ','JJ','AKo','AKs'].map(h=>[tables[i]+' '+h,weight(pairRange(id,'KK'),h)])),
    '只扣 BTN 的兩張 K，按大盲這一手的加注頻率加權。圖裡只列六手，全部加到 6bb 的牌一般賽約 80.58 組，PKO 約 84.83 組。',combos,'raise'),
    step('跟注的 KK 仍然領先',[
      '把大盲所有加到 6bb 的牌放回來，假設兩家不再下注，直接發完公牌。KK 在一般賽約有 72.96% 權益，PKO 約有 74.32%。這兩張 K 在賞金賽沒有因為對手加注就變得難打。',
      '不過這次算的是對上大盲所有加到 6bb 的牌。他若遇到你推回去，還能再選一次要不要跟。不能拿 74.32% 當成他跟注全下以後的勝率。',
    ],'BTN 的四手牌單挑大盲全部加到 6bb 的範圍，各約有多少權益？',
    both(raise,premium,checkdown),
    '按每種對戰的合法花色和公牌抽樣 25 萬次，平分各半，再按實際加注組數加權。先忽略另外六家的棄牌資訊。'),
    step('翻牌出現 A，幾次真讓大盲中對？',[
      'PKO 大盲加到 6bb，你拿 KK 平跟。只看你們兩家的牌，約 20.41% 的翻牌有 A。大盲原本沒成對、手上也拿 A，翻牌再出 A，合計卻只有約 7.29%。例如他拿 Q❤️Q☘️，翻牌 A♠️8🔷3☘️，你還是領先。',
      '換成 QQ，翻牌有 K 或 A 的機會接近 39%，大盲拿其中一張中對的機會也升到約 12%。把 KK 留到翻牌，相對少遇到這一類麻煩。兩邊是否還會下注、你有沒有同時中三條，這裡都沒算。',
    ],'跟到 6bb，翻牌出現比手裡對子大的牌，大盲也靠它中對的機會呢？',
    ()=>['KK','QQ','77'].flatMap(h=>raise.flatMap((id,i)=>highFlop(id,h,tables[i]+' '+h))),
    '分母都是全部翻牌。扣完兩家四張底牌，從 48 張裡發三張。若大盲有一張 A，你拿 KK，剩三張 A 能讓他中對。每組的第二列只算大盲原本沒成對的牌。'),
    step('你拿 KK，還可能留下哪些弱牌？',[
      '在 PKO，大盲拿 K5o 約 31.28% 加到 6bb。你拿兩張 K，這一手從十二組只剩六組，加權後約 1.88 組。J7o 沒被擋住，十二組乘上 35.99%，約 4.32 組。',
      '換成 QQ，K5o 的組數加倍，Q4o 的組數卻減半。平跟能讓這些牌一起看翻牌。你有位置，他若繼續下注，你還能向弱牌拿價值。代價是他也能不多花一個盲注就看到三張公牌，有機會反超。',
      '再把 KK 換成 77。一般賽約 94% 推，PKO 約 97% 平跟，方向和 KK 一樣。可是大盲加到 6bb 的十二組 JJ、QQ 都領先 77。在 PKO，KK 平跟比推多約 0.171 GTOW EV，換成 77 只多約 0.013。要把對手留下來拿價值，兩手的條件差很多。',
      '兩桌同樣剩 33 人，本桌每人 20bb，PKO 的 BTN 和大盲賞金各折合約 3.41bb。別桌二十五人的籌碼分布卻不同。這組比較能看出兩邊各自怎麼打，無法單獨算出賞金使 KK 多跟了多少。',
    ],'PKO 的大盲拿四手較弱的牌加到 6bb，BTN 拿 KK 或 QQ 各留下幾組？',
    ()=>['KK','QQ'].flatMap(h=>['J7o','K5o','A6o','Q4o'].map(k=>[h+' 對 '+k,weight(pairRange(raise[1],h),k)])),
    '先寫 BTN，再寫大盲。遇到 BTN 推，大盲這四手都會棄。平跟能把它們留下來，但假設直接攤牌，A6o 對 KK 仍有約 28% 權益，K5o 卻不到 7%。',combos,'raise'),
  ],
  transfer:'大盲的 6bb 裡多了十二組 JJ 和 QQ，BTN 拿 77 也要像 KK 一樣改跟嗎？',
  resolution:'一般賽約 94% 推，PKO 約 97% 跟，表面上和 KK 一樣。可是 77 落後那十二組大對子，在 PKO 跟比推也只高約 0.0133。相同的打法不代表同樣的理由。',
  rule:'拿大對子遇到 3bet，先看對手把哪些比你小的對子留在這個尺寸。再衡量平跟會放進哪些弱牌，以及讓它們看到翻牌的代價。',
});

const border=['77','99','TT','ATs','AJs','AQs'];
const holding=[['77','7s7d'],['ATs','AsTs']];
const jack=['J63','Jd6c3h'],ten=['T63','Td6c3h'],ace=['A63','Ad6c3h'];
function flopView(boards){
  return ()=>holding.flatMap(([h,combo])=>boards.map(([label,board])=>
    [h+' 看 '+label,onFlop(raise[1],'R6',board,combo)]));
}

const sevens=article('sevens','77','7s7d',['ATs','99','TT','AJs','AQs','平跟'],{
  title:'BTN 拿 77 或 ATs 都改跟 6bb，你想看到的翻牌一樣嗎？',
  intro:'200 人 PKO 剩 33 人，八家都有 20bb。你在 BTN 拿 7♠️7🔷 開到 2bb，小盲棄牌，大盲加到 6bb。你幾乎每次都平跟。換成 A♠️T♠️ 也跟。兩手平跟之後各剩 14bb，翻牌想看到的牌卻很不同。',
  question:'大盲會把 JJ 和 QQ 都加到 6bb。假設能拿掉這十二組，A♠️T♠️ 中頂對以後，權益一定會提高嗎？',
  feedback:'先想想你中了哪一張。頂對是 T，兩個口袋對都比你大。頂對是 A，它們一下子都成了你樂意留下的牌。',
  sections:[
    step('一般賽幾乎全推，到了 PKO 卻幾乎全跟',[
      '同樣 200 人賽剩 33 人，同樣的八席碼量和行動。一般賽拿 77 約 94% 推，ATs 約 99.93% 推。換成 PKO，兩手各約 97% 和 99.94% 平跟。兩邊你都只要補 4bb，翻牌底池 13.5bb。',
      '再看 99。一般賽原本六組中就有 66.29% 直接推 20bb，只剩 2.0226 組先開到 2bb。現在 4.68% 平跟，換算約 0.095 組。PKO 則是六組都開到 2bb，這次約 3.72 組跟。',
    ],'已開到 2bb 才遇到大盲加注，BTN 各手有多常平跟 6bb？',
    both(answer,border,value('C')),
    '每手的分母是已經開到 2bb 的那部分，沒算直接推或先棄的牌。表內六手到這裡都沒棄牌，平跟以外都推。','%','call'),
    step('77 的頻率換了一邊，推和跟卻都很接近',[
      '把平跟當成比較基準。一般賽拿 77 推多約 0.00953，PKO 平跟多約 0.01330。PKO 的 99 更接近，差約 0.00003，不能因為平跟超過六成，就說全下很虧。',
      'A 高往上多看兩手。ATs 在 PKO 跟比推多約 0.04904，AJs 的優勢縮小到約 0.00942。到了 AQs，反過來推高約 0.05757。三手同樣有張 A，別一路跟上去。',
    ],'BTN 推到 20bb 的獎金 EV 減去跟到 6bb 的獎金 EV',
    both(answer,border,edgeJam),
    '同一桌正值是推較好，負值是跟較好。微小差額可能落在收斂誤差內，不直接比較兩種賽制的 EV 大小。',ev,'jam'),
    step('兩手在 PKO 都更常跟，攤牌權益卻都下降',[
      '先假設從現在起不再下注。按大盲加到 6bb 的組數加權，77 對一般賽這段牌約有 60.90% 權益，對 PKO 剩約 53.62%。ATs 也從約 56.75% 降到 52.82%。',
      '例如一般賽大盲約有五組 54o 加到 6bb，PKO 一組也沒有。再看 JJ 和 QQ，兩手合計從不到 0.01 組變成十二組。你拿 77 或 ATs，都擋不到這十二組，而且現在都落後。',
    ],'BTN 各手單挑大盲加到 6bb 的牌，若直接發完公牌，平均分回多少？',
    both(raise,['77','99','ATs','AJs','AQs'],checkdown),
    '每種對戰按合法花色和公牌抽樣 25 萬次，平手各半。以下改用固定的翻牌，把所有合法轉牌、河牌列完。'),
    step('固定 6 和 3，只換最大那張',[
      '輪到你平跟，以下都假設兩家一路過牌。先看 J🔷6☘️3❤️。你拿 7♠️7🔷，雖然桌上有一張 J，對 PKO 大盲整段加注範圍仍約有 57% 權益。甚至只比 6🔷3☘️2❤️ 這種三張都小於 7 的翻牌低約 1.75%。',
      '換拿 A♠️T♠️，T🔷6☘️3❤️ 和 A🔷6☘️3❤️ 都是頂對。中 T 時有 A 踢腳，卻只能分回約 69%。中 A 時踢腳只是 T，反而有約 77%。',
    ],'PKO 平跟 6bb 後，這四副翻牌各自過牌到底能分多少？',
    flopView([jack,['632','6d3c2h'],ten,ace]),
    '扣掉 BTN 底牌和指定翻牌，剩下的大盲手牌照翻前加注頻率加權。每組列完 990 種轉河牌。沒有估算大盲會不會下注，也先忽略另六家的棄牌。'),
    step('兩張牌都比 7 大，你不一定落後',[
      '翻牌 Q🔷8☘️3❤️，77 還有約 53% 權益。改成 K❤️8☘️3❤️ 剩約 44%，A🔷8☘️3❤️ 約 35%。三副翻牌上都有兩張比 7 大，卻不能只靠數高牌決定怎麼打。',
      '你拿 ATs，A🔷8☘️3❤️ 就有頂對，約能分回 79%。翻牌換成 7❤️6☘️3❤️，輪到 77 中暗三條，約有 91%。這些都是大盲還沒選擇翻牌行動時的比較。',
    ],'仍然只算兩家過牌到底，PKO 的 77 和 ATs 各有多少權益？',
    flopView([['Q83','Qd8c3h'],['K83','Kh8c3h'],['A83','Ad8c3h'],['763','7h6c3h']]),
    'K83 和 763 有兩張紅心，另外兩副是彩虹面。幾副牌同時改了點數與花色，無法把差距全算在最高那張牌。'),
    step('拿掉大盲的 JJ 和 QQ，哪一手變差？',[
      '回到 T🔷6☘️3❤️。你拿 A♠️T♠️，假設大盲不再拿 JJ、QQ 加到 6bb。其他牌的頻率不動，重新計算分母。少了十二組比你大的口袋對，權益從約 69% 升到 77%。',
      '換成 A🔷6☘️3❤️，你領先這十二組。把它們拿掉，權益反而從約 77% 降到 74%。77 在這兩副牌都輸 JJ 和 QQ，所以兩次拿掉都變好。',
    ],'PKO，加到 6bb 的範圍保留或拿掉 JJ、QQ，頂對和 77 各差多少？',
    ()=>holding.flatMap(([h,combo])=>[ten,ace].flatMap(([label,b])=>[[],['JJ','QQ']].map(omit=>[
      h+' '+label+(omit.length?' 拿掉':' 保留'),onFlop(raise[1],'R6',b,combo,omit),
    ]))),
    '兩副翻牌都沒有 J 或 Q，手上的牌也沒擋到。兩次確實都拿掉十二組，沒有把這些牌改派去其他尺寸。'),
    step('把同一副翻牌放回一般賽',[
      '你拿 77 看 Q🔷6☘️3❤️，對一般賽大盲約有 67% 權益，換成 PKO 約 56%。拿 ATs 看 A🔷6☘️3❤️，則由約 68% 變成 77%。同樣換了對手的範圍，兩次朝不同方向變化。',
      '平跟以後，你有位置，能看完大盲的行動再決定要不要繼續投入。這裡沒拿某幾副翻牌反推完整的跟注 EV。要判斷翻前值得跟或推，仍以一開始同桌的兩個行動相比。',
    ],'大盲同樣加到 6bb，固定 BTN 手牌與翻牌，兩桌假設過牌到底的權益',
    ()=>holding.flatMap(([h,combo])=>[['Q63','Qd6c3h'],ace].flatMap(([label,b])=>
      raise.map((id,i)=>[h+' '+label+' '+tables[i],onFlop(id,'R6',b,combo)]))),
    '兩桌的翻前範圍和別桌籌碼都不一樣。這裡只把各自大盲的 6bb 加注範圍帶進同一副翻牌。'),
  ],
  transfer:'拿 A♠️T♠️，在 J🔷6☘️3❤️ 上看到約 37% 權益。大盲接著推滿 14bb，只要約 34% 就能跟嗎？',
  resolution:'14 除以 41.5 約 33.73%，只是籌碼打平價。剛才的 37% 對的是全部加到 6bb 的牌。翻牌推滿又挑過一次牌，還要另算出局風險和賞金。沒有這手翻牌推的策略，不能直接決定跟注。',
  rule:'平跟 3bet 前，試想同一手在幾種翻牌會領先誰。真正有人下注後，再按他願意下注的牌重新判斷。',
});

const common=['AA','KK','AKs','AKo','AQs'];
const calls=(i,h)=>versus(finalPair[i],h,'C');
const folds=(i,h)=>versus(finalPair[i],h,'F');
const queen='KQo';
const sideBySide=(title,ids,code,h)=>ids.map((id,i)=>[tables[i]+' '+title,rate(id,code,h)]);

function equitySplit(h){
  const g=calls(1,h);
  const part=keep=>{
    const hands=g.kept.filter(({name})=>common.includes(name)===keep);
    const sum=hands.reduce((s,t)=>s+t.w,0);
    return percent(hands.reduce((s,t)=>s+t.w*t.eq,0)/sum);
  };
  return [[h+' 兩桌共有',part(true)],[h+' PKO 多的六手',part(false)],[h+' 全部',percent(g.eq)]];
}

const kingQueen=article('queen',queen,'KsQd',['KQs','77','AKo','AQs','ATs','阻擋'],{
  nodeIds:[answer[1],answer[0],...finalPair,...open,...raise],
  focusByNode:{[finalPair[0]]:'AQs',[finalPair[1]]:'ATs'},
  title:'BTN 拿 KQo 推回去，賞金賽大盲更常跟，為什麼被跟還比較有機會贏？',
  intro:'200 人 PKO 剩 33 人，八人桌每家 20bb。你在 BTN 拿 K♠️Q🔷 開到 2bb，小盲棄，大盲加到 6bb。你再推，他跟。跟一般賽同一手比，大盲更難趕走，你被跟時的權益卻從約 20% 升到 28%。',
  question:'你手上的 K 和 Q 都能擋到大盲的強牌。這兩張牌在兩桌擋掉的，真的是同一批跟注嗎？',
  feedback:'先從一般賽的 AA、KK、AKs、AKo 和 AQs 各扣一次。再把賞金賽多出來的六手補回去，換成 77 看一次。',
  sections:[
    step('一般賽十二組 KQo，只有約七組會先開 2bb',[
      '前面五家棄牌。一般賽 BTN 拿 KQo，約 57.35% 開到 2bb，另有 42.65% 直接推。十二組乘 57.35%，只剩 6.882 組有機會先開 2bb，再遇到大盲加到 6bb。',
      '賞金賽的 KQo 全部先開 2bb。大盲加到 6bb，你補 4bb 就能看翻牌，底池有 13.5bb。你也可以再放 18bb 推到底，讓大盲決定剩下的 14bb 要不要跟。',
    ],'還沒遇到大盲加注，BTN 拿 KQo 先開 2bb 還是直接推 20bb？',
    ()=>[...sideBySide('開 2bb',open,'R2',queen),...sideBySide('直接推',open,'RAI',queen)],
    '這是 BTN 還沒放錢時的十二組 KQo。一般賽直接推的那批，不會再碰到 6bb。','%',['raise','raise','jam','jam']),
    step('同樣碰到 6bb，PKO 一組 KQo 都沒棄',[
      '現在只看已經開到 2bb 又遇到大盲加注的 KQo。一般賽約三分之二棄牌，其餘大多平跟。PKO 約三分之二平跟，另外約三分之一推回去。',
      '一般賽也看得到 0.13% 推回去，但那是 6.882 組裡的 0.13%，加起來不到 0.01 組。接下來兩桌都算推回去遇到什麼牌，是為了比較選項，實戰別把它當一般賽的固定打法。',
    ],'大盲加到 6bb，還在場上的 BTN KQo 怎麼分？',
    ()=>[['棄','F'],['跟','C'],['推','RAI']].flatMap(([label,a])=>sideBySide(label,answer,a,queen)),
    '一般賽三列用縮到 6.882 組的 KQo 當分母。PKO 三列的分母仍有十二組。','%',['fold','fold','call','call','jam','jam']),
    step('PKO 有 68% 跟、32% 推，兩個選項的獎金 EV 卻很接近',[
      'PKO 的 KQo 跟注比棄牌多 0.25805，推回去多 0.25717。兩個選項只差 0.00088 個獎金 EV 單位。看得出棄牌很可惜，分不出實戰每次應該選哪一個。',
      '在一般賽，平跟和棄牌只差 0.00158，推回去比棄牌少 0.03297。先在各桌內找出接近的兩個選項，兩個賽制的獎金 EV 不能直接相減。',
    ],'BTN 拿 KQo 遇到 6bb，跟或推相對同桌棄牌的獎金 EV',
    ()=>[['跟','C'],['推','RAI']].flatMap(([label,a])=>answer.map((id,i)=>[tables[i]+' '+label,edge(a)(id,queen)])),
    '平跟後仍要打翻後。接下來只拆全下被跟的情況，單靠攤牌權益算不出平跟的價值。',ev,['call','call','jam','jam']),
    step('先扣掉一般賽八組跟注牌',[
      '一般賽大盲有逐手明細、會跟到最後的牌共 32 組。你拿 K♠️，KK 從六組剩三組，AKs 從四組剩三組，AKo 從十二組剩九組。Q🔷 又擋一組 AQs，合計少八組。',
      'PKO 的這五手，只有 AKo 的組數不同。大盲拿 AKo 並非每次都加到 6bb，原本有 6.378 組這樣打。你擋掉四分之一，剩約 4.78 組。還有另一批跟注者，你的 Q🔷 會再擋到其中三組 QQ。',
    ],'拿掉 BTN 的 K♠️Q🔷，大盲兩桌都會跟到底的五種牌各剩幾組？',
    ()=>finalPair.flatMap((_,i)=>common.map(h=>[tables[i]+' '+h,weight(calls(i,queen),h)])),
    '每桌各算 AA、KK、AKs、AKo、AQs。加總一般賽剩 24 組，PKO 這五手只剩約 19.78 組。',combos,'call'),
    step('PKO 的跟注怎麼又加到 35.62 組？',[
      '因為它還多了 JJ、QQ、AJs、ATs、55 和 66。JJ 六組、QQ 剩三組，另外四手按加到 6bb 的頻率算在一起約 6.84 組，補回來就有約 35.62 組。',
      '你拿 KQo 推，先不算另外六家的棄牌。用剩下的跟注和棄牌組數估，一般賽大盲約 72.46% 棄，PKO 約 58.99% 棄。兩邊都能擋到強牌，卻不能靠這兩張牌讓 PKO 的對手也棄到七成。',
    ],'BTN 拿 KQo 推回去，大盲有明細的牌各有幾組棄、幾組跟？',
    ()=>finalPair.flatMap((_,i)=>[['棄',folds],['跟',calls]].map(([label,g])=>
      [tables[i]+' '+label,+g(i,queen).weight.toFixed(4)])),
    '還沒扣 KQo 前，對照大盲原本加到 6bb 的總組數，兩桌各有不到 0.1 組缺少最後的跟棄明細。這裡一律不替它們選動作。',combos,['fold','call','fold','call']),
    step('多出來的六手幫到 KQo，卻讓 77 更難贏',[
      '拿 KQo 單挑一般賽會跟的 24 組，只有約 19.83% 權益。對上 PKO 相同五種牌約 18.70%，碰上 PKO 多出來那六種牌，卻有約 39.72%。遇到 JJ，你有兩張比 J 大的牌。遇到 AJs，中 K 或 Q 都有機會反超。',
      '兩批合起來，KQo 在 PKO 被跟時估計有 28.05%。把手上的牌換成 77，碰上 JJ 和 QQ 反而遠遠落後。一般賽被跟時約有 41%，到了 PKO 只剩約 36%。',
    ],'只看 PKO 大盲會跟的牌，BTN 拿 KQo 或 77，兩批分開算和合起來的估計權益',
    ()=>[queen,'77'].flatMap(equitySplit),
    '每種對戰按合法花色和公牌抽樣 25 萬次，平分各半，再照扣牌後的跟注組數加權。兩批的組數不同，不能把兩個百分比直接平均。'),
    step('K♠️Q♠️ 讓他棄得更多嗎？',[
      '在 PKO，同花和不同花的 KQ，對每一種起手牌各擋掉幾組？這批跟注牌裡沒有 KQ，兩手都擋一張 K 和一張 Q，所以大盲肯跟的組數相同。大盲棄掉的牌裡也沒有 KQ，估計的棄牌率同樣是 58.99%。',
      '被跟時，KQs 卻能多分回一些底池，權益從 28.05% 升到 31.84%。BTN 拿 KQs 約 95% 推。這裡可以排除「同花讓大盲棄得更多」這個解釋，至於平跟後怎麼打，還會影響兩手各自願意推多少。',
    ],'PKO 的 BTN 拿 KQo 或 KQs，依序比較大盲棄牌率、被跟時 BTN 權益和 BTN 推的頻率',
    ()=>[...['KQo','KQs'].map(h=>[h+' 大盲棄',percent(folds(1,h).share)]),
      ...['KQo','KQs'].map(h=>[h+' 被跟權益',percent(calls(1,h).eq)]),
      ...['KQo','KQs'].map(h=>[h+' BTN 推',jam(answer[1],h)])],
    '前四列是兩家底牌估算。最後兩列是 BTN 的原解。一般賽 KQs 首次入池就推，沒有先開 2bb 再遇到 6bb 的這一步。','%',['fold','fold',null,null,'jam','jam']),
  ],
  transfer:'PKO 拿 77 推回去，能不能直接用對上大盲整筆 6bb 的 53.62% 來算被跟的收益？',
  resolution:'不能。對上大盲肯跟到最後的牌，77 估計只有 36.07%。前一個比例還包含約 54% 會棄牌的對手，77 打這批牌有約 68% 權益。',
  rule:'先算你的底牌拿掉幾組跟注和棄牌，再看被跟後遇到誰。對手多跟的那些牌，不會讓每一手推牌都更好贏。',
});

const pocket=['55','66','77','88','99','TT','JJ','QQ'];
const examples=['55','66','ATs','AJs','A6o','J7o','K5o','Q4o'];
const facing=(i,h)=>versus(answer[i],h,'RAI');
const vsBTN=h=>facing(1,h);
const blind=article('blind','A6o','As6d',['55','66','77','J7o','K5o','ATs'],{
  nodeIds:[finalPair[1],finalPair[0],...raise,...answer,...open],
  bountyStudy:{id:finalPair[1],hand:'A6o',metric:'call'},
  title:'大盲加到 6bb 遇到 BTN 全下，55 願意跟，77 怎麼沒了？',
  intro:'200 人賞金賽剩 33 人，全桌八家各有 20bb。你在大盲拿 A♠️6🔷。BTN 開到 2bb，小盲棄，你加到 6bb，BTN 推到 20bb。你有一張 A 能擋他的強牌，還是該棄。換成 5♠️5🔷，只要這樣打到最後，卻每一次都跟。',
  question:'大盲能跟到 55，那麼 66、77、88 一直到 AA，還有幾手一起跟？',
  feedback:'先把時間倒回 BTN 剛開到 2bb。大盲如果當場就推，後面這個跟注問題就輪不到他了。',
  sections:[
    step('先確認大盲有沒有把決定留到最後',[
      '一般賽和賞金賽都剩 33 人。大盲加到 6bb 的比例都在 7% 到 8% 之間。一般賽 BTN 約 36% 推回去，賞金賽只剩約 23%。現在才輪到你決定跟不跟。',
      '你已經放了 6bb。底池現在有 27.5bb，跟完再多 14bb，兩家一起爭 41.5bb。一般賽大盲跟注約 33%，到了賞金賽約 44%。注意這是大盲願意再放 14bb 的頻率。籌碼打平需要的 14 除以 41.5，兩邊都是 33.73%。',
    ],'20bb 八人桌，依序看大盲加到 6bb、BTN 再推和大盲跟到底的頻率',
    ()=>[...sideBySide('大盲加到 6bb',raise,'R6'),...sideBySide('BTN 推',answer,'RAI'),
      ...sideBySide('大盲跟',finalPair,'C')],
    '每兩列都換一次分母。最後兩列只看大盲已經加到 6bb，又遇到 BTN 推回來的這批牌。','%',['raise','raise','jam','jam','call','call']),
    step('一般賽有五種牌會跟，PKO 有十一種',[
      '逐手看大盲會跟的牌。一般賽看到 AA、KK、AKs、AKo 和 AQs，共 32 組。PKO 這五種牌也跟，另有 JJ、QQ、AJs、ATs、55 和 66，十一種合起來有約 45.22 組。',
      '這裡還沒指定 BTN 拿什麼。PKO 大盲原本約有 102.57 組牌加到 6bb，遇到全下後約有 102.47 組能逐一核對。一般賽的差額約 0.08 組。整體跟注率直接看原解，逐手組數只加總有明細的部分。',
    ],'大盲有多少組牌加到 6bb？其中多少組有遇到全下後的跟棄明細？',
    ()=>raise.flatMap((id,i)=>[
      [tables[i]+' 加到 6bb',+pairRange(id,'A6o').raw.toFixed(4)],
      [tables[i]+' 末次有明細',+(folds(i,'A6o').raw+calls(i,'A6o').raw).toFixed(4)],
    ]),
    '兩邊各有不到 0.1 組無法逐手分到跟或棄。不能把缺少明細的手牌直接記成全棄。',combos),
    step('PKO 的 77、88 和 TT 剛才已經推了',[
      '你拿 55，約 22.33% 加到 6bb，另外 77.67% 直接全下。換成 66，只有 3.15% 先加到 6bb。這兩手都能留一點到最後再跟。',
      '77、88 和 TT 全部直接推，沒機會再看到 BTN 推回來。99 只有 0.31% 加到 6bb，六組乘完只剩 0.0186 組，沒有最後的跟棄明細。JJ 和 QQ 則剛好相反，六組全部先加到 6bb，再全部跟。',
    ],'PKO 大盲第一次面對 BTN 開 2bb，這八手口袋對有多常加到 6bb？',
    ()=>pocket.map(h=>[h,rate(raise[1],'R6',h)]),
    '99 的 0.31% 和 77 的 0% 得分開看。一手有走到，只是很少，一手根本沒有留下來。','%','raise'),
    step('55 全跟，說的是哪幾組？',[
      '你拿 55 的六組，先乘 22.33%，有 1.3398 組加到 6bb。這次遇到全下，這 1.3398 組都跟。66 也全跟，可是只剩 0.189 組。',
      'A6o 一開始有十二組，約 54.64% 先加到 6bb，還有 6.5568 組。光是棄掉的 A6o，組數就超過跟注的 55 和 66 合計的四倍。只記「55、66 全跟，A6o 全棄」，很難看出差距這麼大。',
    ],'PKO 大盲加到 6bb 遇到全下，這八手各剩幾組？',
    ()=>examples.map(h=>[h,nodes[finalPair[1]].hands[h].reach]),
    '前四手會跟，後四手會棄。這裡先算每一手有幾組能做決定，還沒按 BTN 的底牌扣牌。',combos),
    step('同樣是大盲多補 14bb，兩邊差了多少？',[
      '55 跟注比棄牌多約 1.76 個獎金 EV 單位，ATs 多約 1.77。兩手跟注的收益很接近。A6o 卻少約 0.95，J7o 和 K5o 更各少了約兩個單位。',
      '棄牌就留下 14bb，跟輸會直接出局。跟贏可以收走 41.5bb，另有淘汰 BTN 的賞金。他的賞金折合約 3.41bb，不能當成不論贏或平分都能拿走的底池籌碼。',
    ],'PKO 大盲已經加到 6bb，跟注全下比棄牌多多少獎金 EV？',
    ()=>examples.map(h=>[h,edge('C')(finalPair[1],h)]),
    '這些是各手面對全下時的收益差。大盲第一次拿到 55，該直接推還是加到 6bb，不能用這張圖決定。',ev,'call'),
    step('拿 A6o 擋到 AQ，為什麼反而比 55 難跟？',[
      'BTN 拿 AQo 和 AJo 都推回去。你有 A♠️，各從十二組降到九組。問題是遇上剩下的這十八組，你中 A 還是輸踢腳。單挑這兩手，A6o 各只有約 27% 權益。',
      '換成 55，這些不同花大 A 一組都沒擋到。好消息是你本來就有一對，對手沒中就經常能贏，對 AQo 或 AJo 都還有約 54%。碰上也會推的 44，55 的優勢更大。',
    ],'PKO 大盲單挑 BTN 會推的三手牌，各估計能分回多少底池？',
    ()=>['AQo','AJo','44'].flatMap(k=>['55','A6o'].map(h=>
      [h+' 對 '+k,percent(vsBTN(h).kept.find(t=>t.name===k).eq)])),
    '每種對戰按合法花色和公牌抽樣 25 萬次，平分各半。手上有一張 A，可以少遇到幾組強 A，卻沒有改變遇上時踢腳落後的事實。'),
    step('把 BTN 其他全下牌加回來，A6o 還有約 36%',[
      'BTN 先開到 2bb 又推回去，按兩次動作加權，沒扣大盲底牌前約有 122.97 組。大盲拿 A6o 還剩約 100.93 組。除了 AQo 和 AJo，也有 A2s、A3s 和 KJs，是你有機會領先的牌。',
      '只算兩家，55 約有 50.95%，A6o 約有 36.47%。這就留下另一個問題。明明 36.47% 高於 33.73%，怎麼跟注還少了將近一個獎金 EV 單位？',
    ],'只計 BTN 和大盲的底牌，PKO 大盲單挑 BTN 推回來的整段牌有多少權益？',
    ()=>examples.map(h=>[h,percent(vsBTN(h).eq)]),
    '這裡只用兩家底牌和公牌試算。還沒算前面六家的棄牌，也沒把贏、輸和平分後的籌碼換回獎金價值。'),
  ],
  transfer:'PKO 大盲拿 66 跟注多約 2.17，拿 55 跟注多約 1.76。能說 66 比較常走到這一步嗎？',
  resolution:'不能。大盲拿 66，第一次面對 2bb 就有 96.85% 直接推，留到這裡的組數還不到 55 的六分之一。兩手都是一旦走到這裡，就願意跟。',
  rule:'遇到全下，先數自己還有哪些牌能跟，再算對手真正推過來的範圍。牌表裡沒看到的那一格，可能是在前一步就做完決定了。',
});

const regular=replay.t3295,bounty=replay.k3226;
const finalRow=(table,h)=>table.hands[h].steps.at(-1);
const pct=v=>+(100*v).toFixed(3);
function stages(table,h){
  const row=table.hands[h],label=(table===bounty?'PKO ':'一般 ')+h;
  return [[label+' 兩家',pct(row.base)],...row.steps.map(s=>[label+' 棄 '+s.folds+' 家',pct(s.equity)])];
}
function outcomes(h){
  const row=finalRow(bounty,h);
  return [[h+' 獨贏',pct(row.win)],[h+' 平分',pct(row.split)],[h+' 輸',pct(row.loss)]];
}
function effects(h){
  const row=bounty.hands[h],last=finalRow(bounty,h);
  return [[h+' 兩家',pct(row.base)],[h+' 換底牌占比',pct(row.base+last.composition)],
    [h+' 再換公牌機率',pct(last.equity)]];
}
const compareHands=[
  [regular,'A6o'],[bounty,'A6o'],[bounty,'J7o'],[bounty,'55'],
  [bounty,'ATs'],[bounty,'66'],[regular,'AQs'],[bounty,'AQs'],
];
const compareValues=read=>()=>compareHands.map(([table,h])=>[(table===bounty?'PKO ':'一般 ')+h,read(table,h)]);

const foldStudy=article('folds','A6o','Ah6s',['J7o','ATs','55','66','AQs','棄牌效應','平分'],{
  nodeIds:[bounty.decision,regular.decision,...answer,...raise,...open,...bounty.folds,...regular.folds],
  bountyStudy:{id:bounty.decision,hand:'A6o',metric:'call'},
  focusByNode:{[bounty.jam]:'AQo',[regular.jam]:'AQo'},
  title:'大盲拿 A6o 比 J7o 更少獨贏，為什麼平均能多拿 1.6bb？',
  intro:'200 人累進賞金賽剩 33 人，這桌每家 20bb。BTN 開 2bb，小盲棄，你在大盲加到 6bb，BTN 推滿。你拿 A❤️6♠️，還有 14bb。換成 J❤️7♠️，能淘汰對方的機會反而略高，但跟注虧得更多。',
  question:'如果只算籌碼，A6o 跟注真的會虧嗎？之前五家和小盲丟掉的牌，會不會讓它跌破打平需要的 33.73%？',
  feedback:'先把六家棄牌分批算回去。然後把獨贏和平分拆開。你分走一半底池的時候，BTN 也還在場上。',
  sections:[
    step('把六家的棄牌算進來，A6o 仍然分得回 14bb',[
      '只按 BTN 先開到 2bb、再推滿的組數加權，A6o 約有 36.49%。先把 UTG 到 HJ 四家的棄牌算進來，約有 36.14%。再算進 CO 在 BTN 前面的棄牌，以及小盲面對 2bb 的棄牌，還有 35.92%。',
      '跟完共 41.5bb，乘 35.92% 約能拿回 14.91bb，高於這次補的 14bb。換成 J7o 就不同了。只看兩家時約有 33.49%，本來就差一點，六家都算了以後只剩約 32.03%。',
    ],'BTN 再推 20bb，大盲跟到底，從只看兩家到計入六家棄牌的估計權益',
    ()=>[...stages(regular,'A6o'),...stages(bounty,'A6o'),...stages(bounty,'J7o')],
    '每種對戰抽樣 25 萬次，估計為 36.47%。改成逐組列舉剩餘 48 張牌能發出的 1,712,304 種公牌，結果為 36.49%。','%'),
    step('J7o 獨贏多一點，A6o 平分多很多',[
      '在 PKO，你拿 J7o 約 31.65% 獨贏，高於 A6o 的 31.03%。兩人碼量一樣，這就是你跟了以後，能把 BTN 淘汰的機會。',
      'J7o 平分卻不到 1%，A6o 約有 9.78%。假設 BTN 拿 A♠️Q🔷，公牌是 K♠️K☘️8🔷8❤️2☘️。你拿 A❤️6♠️，兩人都是 K 和 8 兩對，A 踢腳。換成 J❤️7♠️，踢腳輸給 A。',
      '平分能拿回 20.75bb，比棄牌留下的 14bb 多了 6.75bb，卻沒有賞金。把每次平分算半個底池，平均能拿回多少就換 A6o 領先了。',
      '換成 AQs，計入前面六家的棄牌後，估計約 52.29% 獨贏、12.23% 平分，合計約 58.41% 的 equity。每跟注一百次，大約只有獨贏的五十二次能淘汰 BTN。',
    ],'PKO 大盲跟注，計入六家棄牌後，三種攤牌結果各占多少？',
    ()=>['A6o','J7o'].flatMap(outcomes),
    '圖中的平分是發生機率，還沒有除以二。每手獨贏率加一半平分率，才是上一張圖的權益。','%'),
    step('六家都棄牌，怎麼影響手上這兩張牌？',[
      '還是 PKO。先想像給 BTN 一手確定的 AQo，其他人的牌都不知道。算好大盲對這手牌的權益，再對他可能推的每一手都算一次。',
      '第一步只換對手拿到各種牌的機會。扣掉六家傾向棄的牌，A6o 的權益就從 36.49% 降到 35.93%。第二步再換每一副底牌下公牌出現的機會，只降到 35.92%。',
      'J7o 剛好反過來。第一步只從 33.49% 降到 33.16%。第二步卻一路降到 32.03%。兩手都因為棄牌而少分到一些，影響較大的地方卻不同。',
    ],'PKO 大盲拿 A6o 或 J7o，先調整 BTN 推牌的組成，再調整公牌的機率',
    ()=>['A6o','J7o'].flatMap(effects),
    '每手分 128 批，合計抽樣 1,024 萬次，另以不同抽樣方式重算。這兩手最後權益的 95% 抽樣誤差各不到正負 0.01%。','%'),
    step('最容易看錯的是 55 和 ATs',[
      '只看推牌和跟注的兩家，55 有 50.94%，ATs 只有 47.02%。即使把 BTN 的底牌占比調整過，55 仍有約 51%，ATs 約 46%。',
      '再把公牌機率算進來，55 降到 47.75%，ATs 升到 47.50%，兩手幾乎追平。換成 66，公牌機率也使它從約 53% 降到不足 50%。',
    ],'PKO 大盲換拿 55、ATs 或 66，同樣六家棄牌對權益的影響',
    ()=>['55','ATs','66'].flatMap(effects),
    '每手第二列仍假設公牌從 48 張牌裡等機率抽出，第三列才用到六家棄牌對公牌的影響。','%'),
    step('55 比 ATs 容易拿賞金，也更容易出局',[
      '跟注的 55 約 47.24% 獨贏，ATs 約 43.53%。如果你只在看誰比較常淘汰 BTN，55 當然比較好。',
      '再看輸掉的機會。55 約 51.75% 出局，ATs 約 48.54%。ATs 有接近 8% 平分，55 只有約 1%。兩手平均分回的籌碼接近，留下來打下一手的機會卻不同。',
    ],'PKO 的 55 和 ATs 跟注以後，各有多常淘汰對手、平分或自己出局？',
    ()=>['55','ATs'].flatMap(outcomes),
    '打光前兩人一樣深，輸掉整池就出局。若換到有一家還留著籌碼的桌，淘汰機率要重新判斷。','%'),
    step('A6o 和 J7o 差的 1.6bb 從哪來？',[
      '把每手分回的比例乘 41.5bb，再減去跟注的 14bb。PKO 的 A6o 多 0.907bb，J7o 少 0.709bb。兩個數字相差約 1.62bb。只算籌碼，A6o 應該跟，J7o 應該棄。',
      '一般賽的 A6o，按這個方法也多 0.573bb。兩桌都保留對手在各自賽制裡的翻前策略，只把我們這次跟或棄的結果換算成籌碼。',
    ],'大盲補 14bb 跟注，按六家棄牌後的攤牌結果試算，比棄牌多幾個大盲？',
    compareValues((t,h)=>+(t.pot*finalRow(t,h).equity-t.call).toFixed(3)),
    'PKO 的 BTN 約 122.97 組推回來。一般賽有明細的約 142.53 組，另有 55 和 A6s 合計 0.0094 組沒列回應，試算不替它們安排動作。','bb','call'),
    step('籌碼跟得起，兩桌 A6o 還是都棄',[
      '回到原解，PKO 的 A6o 跟注比棄牌少約 0.95 個獎金 EV 單位。連六家棄牌都算過，跟注仍然能多拿籌碼，所以光靠棄牌效應解釋不了這次棄牌。',
      '再看 55 和 ATs。55 獨贏較多、出局也較多，跟注分別多約 1.76 和 1.77 個單位。這點差距不值得排高下。兩手一起拿來練，重點在於能淘汰對方和能保住參賽資格，有時會指向不同的牌。',
      '兩桌都是八人、每人 20bb，另外 25 人的籌碼分布卻不同。原解已經計入獎金和各自的賞金條件，不能從兩桌的差值分離出一顆賞金值多少。',
    ],'大盲拿同一批牌，改用各桌原解比較跟注和棄牌的獎金 EV',
    compareValues((t,h)=>edge('C')(t.decision,h)),
    '只在同一桌內比較。前圖的 0.907bb 和這裡的負數分屬兩種單位，不能直接相減。',ev,'call'),
  ],
  transfer:'換成 PKO 的 AQs。約 58.41% 權益，是否每一百次跟注可以淘汰 BTN 約 58 次？',
  resolution:'約有 52 次。AQs 約 52.29% 獨贏，另有 12.23% 平分，半個底池也會算進權益裡。只有獨贏才淘汰這位同樣深的對手。',
  rule:'對手和你一樣深又推滿時，分開算你能贏賞金、平分和自己出局的機會。權益告訴你能分回多少底池，跟棄還要回到比賽的獎金 EV。',
});

export const equalReturns=[kings,sevens,kingQueen,blind,foldStudy];
