import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {combos,ev,premium} from '../final/seat-evidence.js';

const lc='fu-8011-LJ-back',lj='fu-11617-LJ-back';
const hc='fu-8011-HJ-back',hj='fu-11617-HJ-back';
const lPair=[lc,lj],hPair=[hc,hj],both=[...lPair,...hPair];
const labels=['LJ 籌碼','LJ 泡沫前','HJ 籌碼','HJ 泡沫前'];
const tags=['翻前','ICM','Chip EV','千人賽','泡沫','3bet','4bet','SB','36bb'];
const strong=['AA','KK','QQ','AKs','AKo'];
const two=x=>+x.toFixed(2);
const listed=fn=>()=>both.map((id,i)=>[labels[i],fn(id)]);
const rows=(hands,fn)=>()=>hands.map(h=>[h,fn(h)]);
const jam=id=>nodes[id].actions.find(a=>a.jam).code;
const small=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const blind=(id,h)=>versus(nodes[nodes[id].parent].parent,h,nodes[id].line[0].split('-').at(-2));
const weight=(g,keep)=>two(g.kept.reduce((sum,r)=>sum+(keep(r.name)?r.w:0),0));
const pressure=hero=>({id:'t11617',hero,villain:6,pressureMetric:'rp'});

function evidence(ids,reply,hand){
  const nodeIds=[...ids],focusByNode={};
  for(const id of ids){
    const [,key,p]=id.split('-');
    const sb='od-'+key+'-'+p+'-SB',bb='fu-'+key+'-'+p+'-BB';
    nodeIds.push((key==='8011'?'s17657-':'t11617-')+p,sb,bb);
    focusByNode[sb]='AKs';
    focusByNode[bb]='AJo';
  }
  nodeIds.push(reply);
  focusByNode[reply]=hand;
  return {nodeIds,focusByNode};
}

function count(id,code){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return two(Object.entries(n.hands).reduce((s,[h,x])=>s+(code?comboWeight(h,x,i):x.reach),0));
}

const jack={
  id:'bubble-seven-jack',title:'小盲拿 A2o 加到 7bb，LJ 的 AJo 還要棄？',
  tags:[...tags,'LJ','HJ','28bb','38bb','AJo','AJs','A2o','阻擋'],
  ...evidence([lj,lc,hj,hc],'pair-fu-11617-LJ-back-SB-R28','A2o'),focus:'AJo',holding:'AsJd',pressurePreset:pressure(2),
  thirdStudy:'third/11617/LJ-back/AJo/model/8011',
  intro:'千人賽剩 152 人，還差兩人進錢圈。你在 LJ 有 28bb，拿 A♠️J🔷 開到 2bb。後面三家都棄，36bb 的小盲加到 7bb，大盲棄牌。底池 11bb，輪到你。',
  question:'假設你知道小盲連 A2o 都幾乎每次這樣加注。你有位置，又能在他中 A 時贏過他的踢腳，只要再跟 5bb，會想看翻牌嗎？',
  feedback:'只算籌碼時，原解約九成平跟。泡沫前，小盲真的把 A2o 加進來了，這手 AJo 卻有 96% 棄牌。先算算假如能一路過牌到攤牌，這手值多少，再看跟完還剩 21bb，會碰到哪些問題。',
  sections:[
    {title:'兩次都只多花 5bb，最常做的動作卻整個換掉',paragraphs:[
      '把八個位置的籌碼都留著，先用 Chip EV 算每種打法平均能多贏幾個大盲。你的 AJo 平跟比棄牌多 0.441bb，推 28bb 也幾乎一樣。兩種打法只差 0.00025bb，九成平跟不代表全下會損失很多。',
      '再用 ICM 把籌碼換成獎金 EV。你一樣開到 2bb，小盲一樣加到 7bb。跟完會有 16bb 的底池，你還有 21bb。這回原解連一次都沒跟，偶爾不棄牌時，加到 14bb 就停了。',
      '兩桌都能選這四個動作。改看獎金後，連你起初願意開到 2bb 的比例都從 24.07% 降到 16.19%。不過兩桌的 AJo 都有完整的 12 組走到這裡。',
    ],chart:chart('開池後遇到 7bb，AJo 各怎麼回應？',()=>[
      ['跟','C'],['推 28',null],['加到 14','R14'],['棄','F'],
    ].flatMap(([label,code])=>lPair.map((id,i)=>[(i?'泡沫前 ':'籌碼 ')+label,rate(id,code??jam(id),'AJo')])),
    '每種打法都先看只算籌碼，再看泡沫前。這裡只算 AJo。',['call','call','jam','jam','raise','raise','fold','fold'])},
    {title:'看到他會拿 A2o 加注，再看他的 AQ 去了哪裡',paragraphs:[
      '小盲加到 7bb 的總頻率只從 8.62% 到 9.06%。你如果只記一個九成棄牌或跟注、一成加注，很容易以為兩次碰到的牌也差不多。',
      '只算籌碼時，小盲拿 A2o 每次都棄，拿 AQo 有 55% 加到 7bb。換成泡沫前，A2o 加到 7bb 的比例是 99.8%，AQo 卻每次都平跟。現在看到他加到 7bb，少了一手常讓你中 A 還要輸的牌。',
      '先拿掉你手中的 A 和 J，再把他加到 7bb 的頻率乘回每一手還剩幾組。從 A2 到 AT，光是這些踢腳比你小的 A 就多了約 16 組。可是另一端的 QQ 以上和 AK 也都還在。',
    ],chart:chart('你拿 AJo，小盲加到 7bb 的牌裡有幾組？',()=>[
      ['A2 到 AT',h=>/^A[2-9T][so]$/.test(h)],['QQ+ 和 AK',h=>strong.includes(h)],
    ].flatMap(([label,keep])=>lPair.map((id,i)=>[(i?'泡沫前 ':'籌碼 ')+label,weight(blind(id,'AJo'),keep)])),
    'A2 到 AT 和 AK 都包含同花與不同花的牌。未列出的牌仍在加注範圍裡，這裡只扣你的兩張牌。','raise',combos)},
    {title:'假設跟完兩人都一路過牌，會算出什麼？',paragraphs:[
      '把小盲所有加到 7bb 的牌放回來。假設你跟 5bb 以後，兩個人都不再下注，讓五張公共牌發完。按這種算法，泡沫前你的 AJo 平均能分到約 55% 的底池，比只算籌碼那桌還高。',
      '跟 5bb 爭 16bb，按籌碼算只需要 31.25%。在剛才的假設下，55% 乘上 16bb 再扣 5bb，還能多拿約 3.8bb。哪裡跟實際打法差這麼多？',
      '試著發一張 K、一張 8、一張 4。小盲手裡的 A2 還輸你，但他能下注，你也可能棄掉領先的 A 高。就算翻牌中 A，對手也未必願意再跟你 21bb。你跟到 7bb，只能保證看見翻牌。',
    ],chart:chart('AJo 對小盲整個 7bb 範圍的估計攤牌權益',()=>lPair.map((id,i)=>[i?'泡沫前':'籌碼',percent(blind(id,'AJo').eq)]),
    '依牌型配對估算，平手平分，未調整其他人棄掉的牌。假設翻後一路過牌，沒有計入獎金。')},
    {title:'那就現在推，讓他沒有機會再下注？',paragraphs:[
      '從現在起，你多放 26bb 才能推到 28bb。小盲若跟，他再放 21bb，最後底池 58bb。他輸了還有 8bb，你輸了就差兩名沒進錢圈。',
      '原解在這裡沒有拿 AJo 推。假如你改推，又讓小盲照原解回應，他拿 A2o 每次都棄。逐手看得到的跟注有 TT 以上、AK 和少數先前加到 7bb 的 AQs。扣掉你的 A 和 J，估計被跟注時你只剩 25.51% 攤牌權益。剛才的 55% 把那些會棄牌的弱 A 也算進去了。',
      '看原解把後續選擇算完的獎金 EV。平跟和全下都明顯低於棄牌，加到 14bb 則只差約 0.001。把不到 4% 的 4bet 改成棄牌，和每次都跟進去看翻牌，代價差很多。',
    ],chart:chart('泡沫前，AJo 繼續打要犧牲多少獎金 EV？',()=>[
      ['跟 5bb','C'],['加到 14bb','R14'],['推 28bb','R28'],
    ].map(([label,code])=>[label,gap(lj,'AJo',code,'F')]),
    '同一手牌、同一個決定，負數表示棄牌較好。數字沿用解庫的獎金 EV，不能當成大盲數。',null,ev)},
    {title:'把 J 換成黑桃，小盲少了哪些牌？',paragraphs:[
      '換成 A♠️J♠️，小盲還是剩三組 AA、三組 JJ 和十二組 AK。這次你可以用兩張底牌一起湊出 A 高同花。即使兩手都沒中對，同花聽牌也讓你多了一些能繼續打的翻牌。',
      '原解的 AJs 主要推 28bb，平跟也有約 28%。兩個動作彼此只差約 0.001，卻都比棄牌好。把剛才的 AJo 改棄牌，不等於把所有 AJ 都放掉。',
    ],chart:chart('泡沫前平跟，跟現在棄牌相比',rows(['ATo','AJo','AJs'],h=>gap(lj,h,'C','F')),
    '仍然是 LJ 對小盲的 7bb。這張圖只衡量平跟划不划算，還要另外比較加注。',null,ev)},
    {title:'還是 AJo，換到 HJ 反而願意多跟 1bb',paragraphs:[
      '同桌換個位置。你在 HJ 有 38bb，拿 A♠️J🔷 開到 2bb，遇到 36bb 的小盲加注，大盲棄牌。只算籌碼時他加到 7.5bb，你每次都跟。泡沫前他加到 8bb，你仍有約 84% 跟注。',
      '這次防守頻率的變化，光看攤牌權益解釋不了。泡沫前他面對 HJ，拿 A2o 每次都棄。對這次加到 8bb 的牌，你估計有 52.76% 權益，比在 LJ 那次還低。這回跟完底池 18bb，你剩 30bb，小盲剩 28bb。要是打到底，他輸了就出局，你輸了還有 2bb。',
      '原解這次平跟比棄牌多 0.02275 的獎金 EV，推到 36bb 也多 0.02251。兩個動作幾乎打平，頻率可能受收斂誤差影響。能確定的是，兩家的籌碼和範圍一換，原來該棄的牌也能繼續打了。',
    ],chart:chart('開池後碰到小盲 3bet，AJo 有多常平跟？',listed(id=>rate(id,'C','AJo')),
    'LJ 兩次都面對 7bb。HJ 面對的價格也變了，不能把 HJ 的頻率差全歸因於名次獎金。','call')},
  ],
  rule:'聽到對手加得很鬆，先找出多進來哪些牌，再問你得花多少才能和它們攤牌。還有後手時，跟注價格只算到下一街。',
  transfer:'小盲如果很少用弱 A 加注，AQo 卻常加到 7bb，你拿 AJo 還能沿用 55% 嗎？',
  resolution:'要重算。換掉原本被你壓制的弱 A，加上會壓制你的 AQo，兩邊都讓你的攤牌權益下降。這還不足以算出推牌好不好，得再知道他面對全下會把哪些牌留下。',
};

const kings={
  id:'bubble-seven-kings',title:'HJ 拿 KJs 願意跟到 8bb，換到 LJ 怎麼連 7bb 都很少跟？',
  tags:[...tags,'HJ','LJ','38bb','28bb','KJs','KQs','AQs','風險溢價'],
  ...evidence([hj,hc,lj,lc],'pair-fu-11617-HJ-back-SB-R36','KTo'),focus:'KJs',holding:'KsJs',pressurePreset:pressure(3),
  intro:'千人賽剩 152 人。前面三家棄牌，你在 HJ 有 38bb，拿 K♠️J♠️ 開到 2bb。CO 和 BTN 都棄，36bb 的小盲加到 8bb，大盲棄牌。',
  question:'你要補 6bb。假如改坐在有 28bb 的 LJ，小盲只加到 7bb，補 5bb 就能看翻牌。哪一次你比較願意跟？',
  feedback:'泡沫前，原解在 HJ 每次都跟，在 LJ 卻只跟約 12%，反而常推。把兩個位置各自在 Chip EV 的打法也攤開，才看得出誰的價格變了，誰連輸掉一手的後果都換了。',
  sections:[
    {title:'把 7.5bb 和 8bb 分開算',paragraphs:[
      '先把 KJs 往前移一個位置。你在 LJ 有 28bb，開到 2bb，後面棄牌到小盲。只算籌碼和千人賽剩 152 人時，小盲都加到 7bb，大盲棄牌。跟完兩家各放 7bb，加上大盲和 ante 各 1bb，花 5bb 爭 16bb，按籌碼算是 31.25%。',
      '換成 HJ。只算籌碼時，小盲加到 7.5bb。底池裡已有 11.5bb，你再跟 5.5bb，翻牌底池 17bb。小盲剩 28.5bb，你剩 30.5bb。',
      '泡沫前，小盲改加到 8bb。你要跟 6bb 爭 18bb，翻牌時小盲剩 28bb，你剩 30bb。這兩桌連加注大小都不一樣，不能把 HJ 改變打法的幅度全部算在 ICM 頭上。',
    ],chart:chart('跟完就能攤牌的話，按籌碼算需要多少權益？',listed(id=>{
      const n=nodes[id],cost=Number(n.line[0].split('-').at(-2).slice(1))-2;
      return percent(cost/(n.pot+cost));
    }),'兩家都還有後手。這個比率用來比價格，不能直接拿估計攤牌權益來決定跟或棄。')},
    {title:'誰可以淘汰誰？把桌上的籌碼放回去看',paragraphs:[
      '你在 LJ 推 28bb，假如小盲跟，輸了你出局。他輸了還有 8bb。你在 HJ 則能跟小盲打到 36bb，他輸了就出局，你輸了還有 2bb。',
      '風險溢價衡量兩家打光有效籌碼時，計入名次獎金會讓打平所需的勝率增加多少。換到 HJ，承擔較大壓力的變成小盲。你自己也還有超過 9% 的溢價，因為只剩 2bb 和原本有 38bb 差得很遠。',
      '剛才花 6bb 看翻牌，還可以在後面棄牌。這裡算的是一次打到 36bb，別在 33.33% 上面直接加 9.35%。',
    ],chart:chart('泡沫前打光有效籌碼，哪一方的風險溢價較高？',()=>[
      ['LJ 對小盲',2,6],['小盲對 LJ',6,2],['HJ 對小盲',3,6],['小盲對 HJ',6,3],
    ].map(([label,a,b])=>[label,premium(11617,a,b)]),
    '每列看前面那個位置承擔的風險。同一桌、同一對手，換邊就要重算。',null,' 個百分點')},
    {title:'光看最常做的動作，兩邊像是互換了打法',paragraphs:[
      '只算籌碼，LJ 拿 KJs 有 98.63% 跟注，HJ 卻有 74.78% 推到 36bb。泡沫前，LJ 推 28bb 的比例變成 71.46%，HJ 拿 KJs 則每次都平跟。',
      '先檢查這兩次最常推的決定。只算籌碼那桌，HJ 跟注比推多 0.00016bb。泡沫前的 LJ，推比棄牌多 0.00046 的獎金 EV，平跟比棄牌少 0.00091。連 LJ 的棄牌都有約 16%。',
      '這些差距都很小，微小的求解誤差就可能改變各動作的比例。單看那兩個七成，很容易把接近打平的選擇記成非推不可。',
    ],chart:chart('同一手 KJs，平跟小盲 3bet 的比例',listed(id=>rate(id,'C','KJs')),
    'LJ 兩次都跟到 7bb。HJ 只算籌碼跟到 7.5bb，泡沫前跟到 8bb。','call')},
    {title:'能讓小盲出局，為什麼還要留他看翻牌？',paragraphs:[
      '回到你的 K♠️J♠️。對小盲加到 8bb 的整個範圍，你估計有 46.58% 攤牌權益。跟了以後有位置，翻出一對 K，還可能碰到他用比較小的 K 加注。推到 36bb，這些牌就不需要冒險把底池造大。',
      '假如你硬把 KJs 拿去推，小盲還是照原解打，KTo 和 KJo 都會棄。他拿 AA、KK、QQ 和 AK 都跟。只對這幾手，你估計有 25.78% 攤牌權益。再放回他會跟的 JJ、TT、AQs 和極少數 AQo，估計被跟注時約有 28.32%。',
      '直接看 HJ 這手的獎金 EV，推比棄好，但跟又比推多 0.03691。若想少做一個決定，每次加到 16bb 反而把這手打到比棄牌還差。',
    ],chart:chart('泡沫前 HJ 拿 KJs，跟注和加注各比棄牌好嗎？',()=>[
      ['跟到 8bb','C'],['推到 36bb','R36'],['加到 16bb','R16'],
    ].map(([label,code])=>[label,gap(hj,'KJs',code,'F')]),
    '只比 HJ 這次決定。內文的攤牌權益只扣掉你手上的牌，未調整其他人的棄牌。',null,ev)},
    {title:'把 J 換成 Q，這三組差在哪裡？',paragraphs:[
      '假設你沒拿走任何牌，小盲有 18 組 QQ 以上和 16 組 AK。原解裡這幾手幾乎全加到 8bb。你的 K♠️ 擋掉三組 KK 和四組 AK，J♠️ 在這一群裡一組都沒擋。',
      '換成 K♠️Q♠️，Q♠️ 再擋三組 QQ。小盲原本有六組 QQ，現在只能拿 Q❤️Q🔷、Q❤️Q☘️ 或 Q🔷Q☘️。你碰上這群強牌的機會隨之下降。',
      '不過 A♠️Q♠️ 也同樣擋掉十組。光靠這張表，分得出 KJs 跟 KQs 的差別，還說不出 KQs 和 AQs 應該怎麼打。',
    ],chart:chart('小盲加到 8bb，QQ 以上和 AK 還有幾組？',rows(['KJs','KQs','AQs'],h=>weight(blind(hj,h),x=>strong.includes(x))),
    '先扣手牌，再乘上小盲加到 8bb 的頻率。這批強牌在原解全都會跟注全下，還有其他牌也跟。','raise',combos)},
    {title:'換成 AQs，跟注本身也變得更好',paragraphs:[
      'KQs 改成幾乎每次推，AQs 卻又回到每次平跟。拿這兩手去對小盲整段 3bet 範圍，估計攤牌權益分別是 48.17% 和 57.54%。拿 AQs 時，小盲的 AJo 如果跟你一起中 A，他還得擔心踢腳輸你。',
      '拿 KQs，推比跟多約 0.011 的獎金 EV。拿 AQs，光是平跟就比棄牌多 0.507，推反而少拿約 0.053。想用全下逼人棄牌之前，記得先問自己，留住他的牌原本值多少。',
    ],chart:chart('泡沫前，HJ 面對 8bb 推到 36bb 的比例',rows(['KJs','KQs','AQs'],h=>rate(hj,'R36',h)),
    '三手都可以獲利地推。最後選不選全下，要跟同一手牌的其他打法比。','jam')},
  ],
  rule:'先算跟完的底池和有效後手，再看打光時誰會出局。算阻擋時，也把平跟能留下哪些被你壓制的牌一起想進去。',
  transfer:'如果這桌 HJ 拿 KQs 改成每次平跟、拿 KJs 改成每次推，哪一手偏離原解的代價較高？',
  resolution:'KJs。每次推比平跟少約 0.037 的獎金 EV，KQs 每次平跟比推少約 0.011。兩手原解都幾乎只用一種打法，做錯的代價仍然差了三倍多。',
};

const aces={
  id:'bubble-seven-aces',title:'LJ 拿 AA，為什麼從每次平跟改成九成加到 14bb？',
  tags:[...tags,'LJ','HJ','28bb','38bb','AA','KK','AKs','慢打','阻擋'],
  ...evidence([lj,lc,hj,hc],'pair-fu-11617-LJ-back-SB-R14','KK'),focus:'AA',holding:'AhAc',pressurePreset:pressure(2),
  thirdStudy:'third/11617/LJ-back/AA/model/8011',
  intro:'千人賽剩 152 人。你在 LJ 有 28bb，拿 A❤️A☘️ 開到 2bb。HJ、CO、BTN 都棄，36bb 的小盲加到 7bb，大盲棄牌。',
  question:'小盲連 A2o、K2s 都會這樣打。你想留住他的弱牌，該只跟到 7bb，還是加到 14bb，剛好把自己一半的籌碼放進去？',
  feedback:'只算籌碼，原解每次跟。換到泡沫前，約九成加到 14bb，剩下的才跟。要是想簡化打法，平跟和直接推到底，哪一個錯得比較多？',
  sections:[
    {title:'先看看平跟贏了多少',paragraphs:[
      '只算籌碼時，你跟 5bb，帶著 21bb 後手看一個 16bb 的底池。這手比棄牌多約 20.06bb。加到 14bb 剩 18.60bb，推 28bb 剩 18.30bb。這裡慢打除了留住對手，還留了位置和翻後再下注的空間。',
      '同桌換到 HJ 有 38bb，小盲改加到 7.5bb。AA 也是每次平跟，比加到 15bb 多約 2.24bb。這兩個位置即使都只跟，翻後還有足夠的籌碼讓底池變大。',
      '放回泡沫壓力，原解兩處都少跟了。LJ 價格不變，HJ 則是改成面對 8bb。先看同價的 LJ，再檢查換位置後還有哪些現象一樣。',
    ],chart:chart('開池後拿 AA，平跟小盲 3bet 的比例',listed(id=>rate(id,'C','AA')),
    '兩桌的 LJ 都面對 7bb。HJ 只算籌碼面對 7.5bb，泡沫前面對 8bb。','call')},
    {title:'4bet 到 14bb 或 16bb，還能留多少籌碼？',paragraphs:[
      '小盲加到 7bb，現在有 11bb。你再放 12bb 加到 14bb，小盲只要補 7bb 就能看到翻牌。假如他跟，兩家各放 14bb，連大盲和 ante 共 30bb，你還有 14bb，連半池都不到。',
      '換到 HJ，加到 16bb 被跟，底池 34bb。你還有 22bb，小盲剩 20bb。兩次都讓小盲有機會在翻前再加一次。即使他只跟，你在翻牌下注不到一個底池就能打光有效籌碼。',
      '那 KK 也應該跟著這樣打嗎？LJ 的 KK 每次都推，HJ 的 KK 卻有四成加到 16bb。即使是最強的兩個口袋對，也要逐手看。',
    ],chart:chart('泡沫前，AA 和 KK 有多常做非全下 4bet？',()=>['AA','KK'].flatMap(h=>[
      [h+' · LJ 加到 14',rate(lj,'R14',h)],[h+' · HJ 加到 16',rate(hj,'R16',h)],
    ]),'只看沒有全下的 4bet。HJ 的 KK 另有約四分之一平跟，約三分之一推到 36bb。','raise')},
    {title:'九成加到 14bb，平跟會少拿多少？',paragraphs:[
      'LJ 的 AA 平跟比棄牌多 3.70808 的獎金 EV，加到 14bb 是 3.71081。兩者只差 0.00273。改推 28bb 則是 3.43157，比平跟少約 0.277。',
      '換成 HJ 看自己這一手，加到 16bb 也只比平跟多約 0.003，推到底卻少了約 0.35。兩桌都一樣，最常做的動作和第二名非常接近，直接推才真的拉開差距。',
      '連 LJ 拿 KK 都有類似的提醒。原解每次推，卻只比平跟多約 0.003。這種小差距可能受收斂誤差影響，別把九成或十成當成實戰必須守住的比例。',
    ],chart:chart('泡沫前拿 AA，各種 4bet 相對平跟的獎金 EV',()=>[lj,hj].flatMap(id=>[
      [nodes[id].actor+' 非全下 4bet',gap(id,'AA',small(id),'C')],
      [nodes[id].actor+' 推到底',gap(id,'AA',jam(id),'C')],
    ]),'每個位置都跟自己平跟的結果比。加到 14bb 或 16bb 都還有後手，推到底則分別打到 28bb 和 36bb。',null,ev)},
    {title:'看到對方只加到 14bb，你會直接猜 AA 嗎？',paragraphs:[
      '先放下這對 A，站到小盲的角度。還沒看自己的底牌，LJ 開到 2bb、遇到 7bb 又加到 14bb，能有哪些牌？',
      '先數 AA。六組幾乎都開池，其中 90.06% 選這個尺寸，約 5.40 組。AQo 有十二組，只要拿三成來加就有約 3.75 組。AKs 和 AJo 合起來還有約 2.76 組。',
      '把其他偶爾加注的牌也放回來，LJ 約有 12.79 組加到 14bb。AA 只占約 42%。九成是你拿到 AA 會加注的機會，四成多才是你看到這次加注，對方拿 AA 的機會。兩次除的數字完全不同。',
    ],chart:chart('LJ 加到 14bb，組數最多的四種牌',rows(['AA','AQo','AKs','AJo'],h=>handCombos(lj,h,'R14')),
    '按開到 2bb 的組數乘上這手加到 14bb 的比例。這一步還沒扣掉小盲手上的牌。','raise',combos)},
    {title:'固定小盲的 KK，哪些全下組合會變少？',paragraphs:[
      '小盲如果拿 K♠️K🔷，一組 AA 都沒擋到，卻把 AKs 從四組減到兩組。LJ 加到 14bb 的牌合計剩約 11.65 組，AA 仍有約 5.40 組，占比反而提高到約 46%。',
      '換成 A♠️K♠️，AA 只剩三組可能的花色，乘回加注頻率約 2.70 組。AQo 也跟著減少，算出來 AA 占約三分之一。換成 A♠️A🔷，對手只剩 A❤️A☘️ 這一種搭配，AA 的比重又掉到約兩成。',
      '同樣拿 KK，對 HJ 的 16bb 卻只會估到約四分之一是 AA。HJ 還有約 3.22 組 A9o 和 2.71 組 A3o 會這樣加。小盲手上的兩張 K 連一組都沒擋住。',
    ],chart:chart('小盲看到 14bb 或 16bb，對手有多常拿到 AA？',()=>['KK','AKs','AA'].flatMap(h=>[lj,hj].map(id=>[
      h+' 對 '+nodes[id].actor,shareOf(versus(id,h,small(id)),['AA']),
    ])),'小盲拿這三手都會先加到 7bb 或 8bb。每次只扣小盲的兩張牌，未調整其他人的棄牌，也沒預設小盲接下來怎麼打。')},
  ],
  rule:'考慮慢打時，先算平跟與非全下 4bet 被跟之後，底池有多大、還能再下多少。換到另一邊讀牌，就把每手出現的組數乘回去，再扣掉自己的兩張牌。',
  transfer:'小盲拿 K♠️K🔷，只要知道 LJ 九成的 AA 都加到 14bb，能不能判斷 KK 該棄牌？',
  resolution:'光靠九成還不能。小盲拿 KK 時，對手加到 14bb 的牌裡約 46% 是 AA，還有一半以上是其他牌。看完整的決定，小盲平跟比棄牌多 0.76066 的獎金 EV，推到 28bb 則多 0.92401。原解拿 KK 每次都推。',
};

const tens={
  id:'bubble-seven-tens',title:'HJ 不再推 TT，怎麼推到 36bb 的牌反而多了 16 組？',
  tags:[...tags,'HJ','LJ','38bb','28bb','TT','A2s','33','組合數'],
  ...evidence([hj,hc,lj,lc],'pair-fu-11617-HJ-back-SB-R36','TT'),focus:'TT',holding:'TsTd',pressurePreset:pressure(3),
  intro:'千人賽剩 152 人。你在 HJ 有 38bb，前面三家都棄牌。你拿 T♠️T🔷 開到 2bb，CO 和 BTN 都棄，36bb 的小盲加到 8bb，大盲棄牌。',
  question:'只算籌碼時，小盲加到 7.5bb，TT 約九成推回去。現在 TT 每次平跟，KJs 也每次平跟。小盲還需要擔心你推到 36bb 嗎？',
  feedback:'要。你推到底的比例從 14.39% 略降到 13.92%，可是把每一手推牌的組數加起來，卻從約 56 組增加到約 72 組。要知道多出來的是哪些牌，得先回去看你開池那一刻。',
  sections:[
    {title:'兩個看起來很不一樣的改變',paragraphs:[
      '小盲拿一手牌準備 3bet，先看你推回來的比例很合理。每一百次 HJ 開到 2bb、遇到小盲加注、大盲棄牌，只算籌碼那桌大約推十四次，泡沫前也推十四次。',
      '換成前一位 LJ，小盲兩次都加到 7bb。這裡全下從不到兩成提高到三成。光看這張圖，LJ 好像多塞了許多牌進全下範圍，HJ 就沒什麼變。',
      '試著站在小盲的角度，再多問一句。假如真的看到對手推回來，這兩桌碰到 TT 的機會還一樣嗎？',
    ],chart:chart('遇到小盲 3bet、大盲棄牌後，開池者推到底的比例',listed(id=>rate(id,jam(id))),
    'LJ 推到 28bb，HJ 推到有效的 36bb。只算籌碼那桌 HJ 面對 7.5bb，泡沫前面對 8bb。','jam')},
    {title:'先把一百次換回實際牌數',paragraphs:[
      '每個人都從 1,326 組底牌開始。只算籌碼時，HJ 用 29.20% 開到 2bb，約 387 組。泡沫前他有 38bb，全桌沒有人能一手淘汰他，開到 2bb 的比例升到 38.86%，約 515 組。',
      'LJ 的情況相反。他只有 28bb，身後的 HJ、BTN、小盲和大盲都比他深。開到 2bb 的比例從 24.07% 降到 16.19%，原本約 319 組只剩 215 組。',
      '舉個例子，HJ 只算籌碼時，拿 33 約有 86% 開到 2bb，六組裡面約 5.18 組走到這裡。換成泡沫前，六組全都開。算範圍時，不能把這兩次的 33 一律當六組。',
    ],chart:chart('開到 2bb 的牌，按開池頻率加權後有幾組？',listed(id=>count(id)),
    '各手牌的組數乘上這手開到 2bb 的比例再加總。未扣小盲的底牌，也沒調整其他人棄掉的牌。','raise',combos)},
    {title:'LJ 的全下頻率相差 11%，為什麼只多推三組？',paragraphs:[
      'LJ 的分母縮小了。原先約 319 組裡推 62.67 組，後來約 215 組裡推 66.04 組。全下頻率從約 19.6% 升到 30.7%，兩者相差超過 11%，全下的組數卻只多約 3.37 組。',
      'HJ 的分母多了約 128 組。把約 515 組乘上 13.92%，推到底的牌有約 72 組。跟原來相比，多出約 16 組。',
      'HJ 開池後遇到這次加注，全下的頻率確實略低。但他開池的牌更多，所以小盲面對全下時，要考慮的組合反而更多。',
    ],chart:chart('逐手算完，開池者推到底的加權組數',listed(id=>count(id,jam(id))),
    '每手先算有幾組開到 2bb，再乘上這手推到底的比例。圖中使用未四捨五入的數字加總。','jam',combos)},
    {title:'TT 不推了，補進來的卻有 33',paragraphs:[
      '回到你的 T♠️T🔷。只算籌碼的 HJ，TT 和 KJs 加起來有約 8.30 組會推。放回泡沫前的獎金和 8bb 的價格，這兩手都改平跟。',
      '再看原本都棄的 33。現在約三分之二推到底，等於推了約四組。A2s 在兩桌都是四組全開，原先遇到 7.5bb 幾乎每次棄，現在遇到 8bb 卻四組都推。',
      '這兩手加起來就補回將近八組。還有 A7s 從幾乎不推變成推約四組，KQo 則多推約 3.76 組。這幾手只是其中一部分，其他牌也有進有出。',
    ],chart:chart('同一個 HJ，哪些牌開始推、哪些牌不再推？',()=>['TT','KJs','A2s','33'].flatMap(h=>
      hPair.map((id,i)=>[h+(i?' 泡沫前':' 籌碼'),handCombos(id,h,'R36')])),
    '每手各自從開池時的加權組數算起。33 只有泡沫前那桌才是六組都開。','jam',combos)},
    {title:'A2s 擋住大牌，33 可沒有',paragraphs:[
      '小盲加到 8bb 的牌裡，QQ 以上和 AK 合計約 34 組。你拿 A♠️2♠️，擋三組 AA、四組 AK，剩約 27 組。你拿 TT 或 33 都擋不到其中任何一組。',
      '把小盲的牌翻開一手來看。原解拿 KTo 約 43% 會加到 8bb。假如他拿 K❤️T☘️，翻牌中一張 T，你用 T♠️T🔷 就能湊成三條。換成 33，無論他中 K 或中 T，都可能讓你失去領先。',
      '直接對整段 8bb 的牌估算，TT 約有 56.20% 攤牌權益，33 只有 46.38%。兩手都沒擋住那 34 組，光是留在底池裡繼續打，價值卻差很多。',
    ],chart:chart('HJ 拿這三手，小盲加到 8bb 還有幾組 QQ 以上和 AK？',rows(['TT','A2s','33'],h=>weight(blind(hj,h),x=>strong.includes(x))),
    '只扣你的手牌，估計權益用的是小盲所有加到 8bb 的牌。這 34 組是其中一部分，不能當成他會跟注全下的範圍。','raise',combos)},
    {title:'要讓 33 學 TT 平跟，還是直接棄牌？',paragraphs:[
      '原解裡，TT 平跟比棄牌多 0.27293 的獎金 EV，推也多 0.23587。把兩個動作一比，保留翻後的機會更好。',
      '33 推到底只比棄牌多 0.00386，平跟卻少 0.02447。這手本來就有三分之一直接棄牌，推和棄很近，比例可能受求解精度影響。想簡化打法，又不確定對手會不會棄到足夠多，先考慮棄，別看 TT 能跟就一路跟到 33。',
      'A2s 則是另一種情況。平跟和推都能獲利，推又比平跟多約 0.041。扣掉小盲面對 36bb 會棄的牌，被跟注時 A2s 的估計權益只有 29.74%。他拿 KTo 會棄，拿 TT 會跟。推牌能獲利，也靠那些讓你直接拿走底池的棄牌。',
    ],chart:chart('泡沫前，HJ 面對 8bb，平跟和推比棄牌好多少？',()=>['TT','33','A2s'].flatMap(h=>[
      [h+' 跟',gap(hj,h,'C','F')],[h+' 推',gap(hj,h,'R36','F')],
    ]),'同一手牌的兩個動作都跟現在棄牌比。負數代表棄牌較好。',null,ev)},
  ],
  rule:'估計小盲多常遇到全下，看開池者推牌的比例。真的遇到全下，要從他開池的組數逐手算起，再扣掉小盲手上的牌。',
  transfer:'只算籌碼時，HJ 約 55.71 組推到底，其中 TT 有 5.31 組。還沒看小盲的底牌，看到 HJ 推回來，有多常遇到 TT？',
  resolution:'5.31 除以 55.71，約 9.5%。泡沫前 HJ 推牌的總比例仍接近 14%，碰到 TT 的比例卻降到零。用同一張跟注表應付兩次全下，很容易忽略這種變化。',
};

export const smallReraise=[jack,kings,aces,tens];
