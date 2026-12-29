import nodes from '../../data.js';
import folds from './blind-sixty-folds.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {byHand,callEV,round} from '../core/rfi-evidence.js';
import {matchPrice} from './cold-field-lines.js';
import {calls,compare,duel,implied,range,step,threshold} from './jam-small-evidence.js';

const tags=['翻前','Chip EV','盲戰','BvB','SB','BB','跟注全下'];
function spot(id){
  const {actor,depth,parent}=nodes[id];
  return {id,seat:actor,depth:depth+'bb',jam:parent};
}
const limp=spot('fu-7979-SB-C-RAI'),raise=spot('fu-7979-SB-R3-RAI'),direct=spot('ap-7979-SB-BB-RAI');
const starts=[['補盲',limp],['開 3bb',raise]];

// Condition on being dealt KJo at the SB. Count a BB jam only along the
// matching SB action. The SB open jam in the reverse seat is a separate deal.
function perThousand(s){
  return 1000*nodes[s.id].hands.KJo.reach/nodes[direct.jam].hands.KJo.reach*range(s,'KJo').share;
}

const king={
  id:'blind-last-king',focus:'KJo',holding:'KsJd',
  tags:[...tags,'30bb','補盲','KJo','KJs','AJo','條件機率'],
  nodeIds:[limp.id,raise.id,direct.id,direct.jam,limp.jam,raise.jam,'fu-7979-SB-C-R3'],
  focusByNode:{[limp.jam]:'AJo',[raise.jam]:'AJo'},
  title:'KJo 先補盲還能跟注全下，開到 3bb 卻要棄牌？',
  intro:'八人桌，每人 30bb。前六家棄牌，你在小盲拿 K♠️J🔷 補到 1bb，大盲全下。這時跟注、棄牌很接近。把牌倒回去，你改成開到 3bb，大盲一樣全下。現在少補 2bb 就能攤牌，跟注卻要少賺 1.18bb。',
  question:'大盲拿 AJo 面對你的補盲，會直接推還是加到 3bb？換成你先開到 3bb，他還會一樣打嗎？',
  feedback:'你手上有 J🔷，先排除三組 AJo。剩下九組拿去加到 3bb 或直接推，對你手上的 KJo 影響很大。',
  sections:[
    step('大盲都推到 30bb，你還要跟多少？',[
      '兩人都打光，加上全桌合計 1bb 前注，都是 61bb。先補盲再跟要補 29bb，平均分回 47.54% 的底池就打平。開到 3bb 再跟只差 27bb，門檻降到 44.26%。',
      '先補盲，跟注比棄牌多 0.018bb。把跟進去的 29bb 加回來，平均能拿回約 29.018bb，除以 61bb 得到約 47.57% 權益，平分也算在內。先開到 3bb，跟注比棄牌少 1.178bb，只能拿回約 25.822bb。門檻降低了，能分到的底池降得更多。',
    ],'小盲拿 KJo 面對全下，打平門檻和原解倒推的權益',()=>starts.flatMap(([label,s])=>{
      const {cost,pot}=matchPrice(s.id);
      return [[label+' 打平',threshold(s)],[label+' KJo',percent((cost+callEV(s.id,'KJo'))/pot)]];
    }),'八人桌只剩兩家。已經投入的 1bb 或 3bb 在底池裡，跟注時不用再出一次。','%'),
    step('大盲把九組 AJo 拿去做什麼？',[
      '你補盲，大盲拿 AJo 每次加到 3bb。你開到 3bb，他拿 AJo 約 4% 平跟、20% 加到 7.5bb、76% 直接推。這九組牌乘上 75.92%，全下就多出約 6.83 組。',
      '再看 22、33、44。補盲後，大盲拿 22 或 44 幾乎都推，三種小對共約 13.31 組，佔他全下的近六成。你開到 3bb，大盲拿這三手推的合計還有 10.62 組，可是整個全下範圍已經從 22.44 組增加到 47.41 組。',
    ],'已經看到大盲全下，其中有幾成是 22 到 44 或 AJo？',()=>starts.flatMap(([label,s])=>{
      const g=range(s,'KJo');
      return [[label+' 小對',shareOf(g,['22','33','44'])],[label+' AJo',shareOf(g,['AJo'])]];
    }),'先扣 K♠️ 和 J🔷，再按大盲拿各手牌全下的頻率加權。這裡和後面的次數估計都只算兩盲，未計前六家棄牌的資訊。','%','jam'),
    step('對 44 有兩張高牌，對 AJo 中 J 還是落後',[
      '小盲補盲或開到 3bb，大盲都有可能拿 4❤️4☘️ 推。翻牌 J♠️8🔷2☘️，你已經領先。若你開到 3bb，他還會拿 A❤️J☘️ 推。同一張 J♠️ 讓兩人都中頂對，踢腳卻是他大。KJo 面對 AJo 估計只能分到約四分之一的底池。',
      '開到 3bb 之後，大盲的全下還有約 2.61 組 AQo 和 6.67 組 ATo。即使他更常推，新增的牌裡也有不少是你不想碰到的。',
    ],'小盲拿 KJo，單挑大盲這一手能分回多少底池？',()=>[
      ['44',duel(limp,'KJo','44')],['22',duel(limp,'KJo','22')],['AJo',duel(raise,'KJo','AJo')],
    ],'按合法花色和公牌抽樣。這裡只挑對手的三手牌，整個範圍的跟棄仍看第一張圖。','%'),
    step('一千次拿到 KJo，先補盲幾次？',[
      '回到前六家都棄牌的時候。小盲拿 KJo 約 288 次補盲、712 次開到 3bb。十二組 KJo 按這個比例分，約 3.46 組先補，8.54 組先開。兩個打法只差 0.0005bb，沒必要硬背比例。',
      '大盲看到補盲，整體約 1.7% 直接推。你知道 K♠️J🔷 在手上，再從大盲的牌扣掉這兩張，剩 1,225 組，22.44 組推，約佔 1.83%。同理，開到 3bb 後，看到全下的機會約 3.87%。',
      '30bb 的 KJo 補盲後遇到大盲加到 3bb，每次補 2bb 平跟，約賺 1.76bb。原先跟注少賺 1.18bb 的情況，是小盲自己開到 3bb、大盲直接推。看到同一個 3bb，先確認是哪一家加的。',
    ],'小盲拿 KJo 先怎麼打，大盲看到該動作後多常推？',()=>[
      ['小盲補盲',rate(direct.jam,'C','KJo')],['補盲後大盲推',percent(range(limp,'KJo').share)],
      ['小盲開 3bb',rate(direct.jam,'R3','KJo')],['開池後大盲推',percent(range(raise,'KJo').share)],
    ],'先看小盲怎麼選。每個動作後大盲的全下率各算一次，四列不能相加。','%',['call','jam','raise','jam']),
    step('大盲已經推了，哪一路比較常見？',[
      '把補盲次數乘上補盲後遇到全下的比例，平均約遇到 5.28 次全下。開到 3bb 的次數乘上另一路的比例，比它多得多，平均約 27.55 次。只看大盲已經推的牌局，先補盲的只佔約 16%。',
      '原解拿 KJo 先補盲，遇到全下約 61.29% 跟注。若先開到 3bb，遇到全下每次都棄牌。於是這一千次裡，最後跟注全下約 3.23 次。除以遇到全下的約 32.83 次，跟注率約 9.85%。',
    ],'每一千次棄到小盲又拿到 KJo，遇到全下和跟注的次數',()=>[
      ['補盲遇推',round(perThousand(limp))],['開 3bb 遇推',round(perThousand(raise))],
      ['合計跟注',round(starts.reduce((sum,[,s])=>sum+perThousand(s)*calls(s,'KJo')/100,0))],
    ],'第三列是前兩列裡選擇跟注的次數。實戰當下知道自己怎麼進池，就照那一路決定。',' 次',['jam','jam','call']),
    step('換到大盲，還是補 29bb 爭 61bb',[
      '你換到大盲，小盲直接推 30bb。現在同樣補 29bb 爭 61bb，不必再分補盲或開池。小盲只有約 2.31% 直接推，卻很常拿 A9o 這樣打。十二組 A9o 約有 11.31 組推，佔你拿 KJo 看到的全下將近四成。',
      '這時大盲拿 KJo 約 52.2% 跟注。這筆和小盲先補盲那筆都很接近打平，細微差距可能有收斂誤差。真正值得避免的錯誤，是自己已經開到 3bb，還照另兩次的打法常常跟。',
    ],'看到 30bb 全下，三種情況拿 KJo 跟注相對棄牌的 EV',()=>[
      ['大盲面對小盲推',callEV(direct.id,'KJo')],...starts.map(([label,s])=>['小盲先'+label,callEV(s.id,'KJo')]),
    ],'第一列由大盲跟注，不能併進上一張圖的小盲跟注次數。','bb','call'),
    step('已經開到 3bb，換一張牌看看',[
      '把 J🔷 換成 Q🔷，你擋住一部分 AQo，對手卻能拿到全部十二組 AJo。現在碰上 AJo，你中 Q 也能反超。KQo 的跟注損失縮小了，仍比棄牌少約 0.25bb。',
      '如果只換花色，K♠️J♠️ 還擋住同樣多的 AJo，卻有更多機會靠同花贏下底池。換成同花，原解每次都跟。',
    ],'小盲開到 3bb 之後遇到全下，跟注相對棄牌的 EV',()=>byHand(['KJo','KQo','KJs'],h=>callEV(raise.id,h)),
    'KJo 每次棄牌，KQo 幾乎每次棄牌，KJs 每次跟注。','bb','call'),
  ],
  transfer:'30bb，你拿 K♠️J🔷 在小盲先補盲。大盲加到 3bb，可以把上面跟注少賺 1.18bb 那筆拿來決定嗎？',
  resolution:'這次是大盲加到 3bb，AJo 正好全在這一路。小盲拿 KJo 每次補 2bb 平跟，平均比棄牌多賺約 1.76bb。先前少賺 1.18bb 的情況，是你自己開到 3bb 後，大盲直接全下。',
  rule:'看到全下，先找出自己上一個動作。對手拿哪些牌推，和你現在還要補多少，都跟這個動作有關。',
};

const short=spot('br-bc25-R3-R8-RAI'),deep=spot('br-c60-SB-R4-R11-RAI');
const reraised=[short,deep],threeBet=s=>nodes[s.jam].parent;
const bigAces=['AKs','AKo','AQs','AQo'],smallAces=['A4s','A5s'];
const highCards=['AJo','AJs','KQo'];

function against(s,h,hands){
  const group=range(s,h).kept.filter(t=>hands.includes(t.name));
  return percent(group.reduce((v,t)=>v+t.w*t.eq,0)/group.reduce((v,t)=>v+t.w,0));
}

const jack={
  id:'blind-last-jack',focus:'AJo',holding:'AsJd',
  tags:[...tags,'25bb','60bb','3bet','4bet','AJo','AJs','KQo','66'],
  nodeIds:[deep.id,short.id,deep.jam,short.jam,threeBet(deep),threeBet(short)],
  focusByNode:{[deep.jam]:'AQo',[short.jam]:'AQo',[threeBet(short)]:'66'},
  title:'小盲推 60bb 沒有 AA、KK 和 QQ，大盲拿 AJo 怎麼還要棄牌？',
  intro:'八人桌，每人 60bb。前六家棄牌，小盲開到 4bb。你在大盲拿 A♠️J🔷 加到 11bb，小盲全下。你知道他拿 AA、KK、QQ 都不會這樣推。他甚至會拿 A❤️5❤️ 推。你願意補 49bb 嗎？',
  question:'如果把 J🔷 換成 J♠️，誰的全下會被你擋掉？這一張花色就夠改成跟注嗎？',
  feedback:'AQo 和 AKo 各有十二種花色搭配。你拿 AJo 或 AJs，都能各擋三組。對付剩下的九種搭配，攤牌時能分到多少才是差別。',
  sections:[
    step('先回到 25bb，讓大盲加到 8bb',[
      '在 25bb 那桌，小盲開到 3bb，你加到 8bb，他推。你還要補 17bb，跟了爭 51bb。AJo 平均多賺 6.39bb，連 KQo 也多賺 3.24bb。',
      '回到 60bb，小盲開得更大，你也加得更多。底池已有 72bb，補 49bb 爭 121bb。AJo 跟一次少賺約半個大盲，KQo 跟一次少賺約八個大盲。AJs 卻在兩桌都能跟。',
    ],'大盲已經再加注，面對小盲全下跟注相對棄牌的 EV',()=>compare(reraised,highCards),
    '比的是兩個完整局面。除了碼量，雙方前一次加注的尺寸也不同。全桌合計 1bb 前注，只算籌碼 EV。','bb','call'),
    step('假設還有 25bb 那桌的權益',[
      'AJo 補 17bb 平均多賺 6.391bb，連本帶利能拿回 23.391bb。除以最後的 51bb，包含平分底池的權益約 45.86%。',
      '先固定這個比例，改拿 60bb 的價格試算。121 × 45.86% − 49 約等於 6.5bb，還是值得跟。實際卻少了 0.495bb，代表只能拿回 48.505bb，約佔 40.09%。我們要找的是哪一批牌讓 AJo 更難贏。',
    ],'大盲打平所需的權益，與原解倒推的 AJo 權益',()=>reraised.flatMap(s=>[
      [s.depth+' 打平',threshold(s)],[s.depth+' AJo',implied(s,'AJo')],
    ]),'只把價格換掉是練習。原解裡 AJo 在 25bb 每次跟，在 60bb 每次棄牌。','%'),
    step('AK 和 AQ 都少了，碰上的機會卻高了一倍左右',[
      '小盲在 25bb 面對 8bb，可以棄牌、平跟或全下，約 14.56% 直接推。拿到 AK、AQ，只要前面已經開池，無論同花、不同花都推。扣掉你手上的 A♠️J🔷，這批牌約 10.64 組，全部推牌約 37.05 組。',
      '在 60bb，小盲面對 11bb 還可以加到 20bb。他的 KK、QQ、AKs、AQs 全選了這個尺寸，AA 約一半平跟、一半加到 20bb。這時他只有約 4.2% 會一次推到 60bb。',
      '拿 AQo 開到 4bb 的約 3.43 組，先扣掉 A♠️ 能配的四分之一，剩約 2.57 組。再乘上 76.92% 全下，約 1.98 組。AKo 同理，約 1.94 組。兩手加起來 3.92 組，已經超過全部 7.17 組全下的一半。',
    ],'大盲拿 AJo，小盲全下的牌有幾成是 AK 或 AQ？',()=>reraised.map(s=>[s.depth,shareOf(range(s,'AJo'),bigAces)]),
    '只算兩盲，已計入小盲開池的比例與兩張底牌的阻擋。60bb 的 AKs 和 AQs 沒有推，25bb 的兩手都有。','%','jam'),
    step('AJo 和 KQo 各自想遇到哪一批 A？',[
      '只看 60bb。碰上 AQo，A♠️J🔷 和 A♠️J♠️ 都被踢腳壓住。翻牌若是 8♠️6♠️2❤️，兩手都沒中對，但 A♠️J♠️ 已經聽最大同花。兩手擋住的 AKo 和 AQo 一樣多，同花那手對這兩種牌卻多了約 4% 的權益。',
      '小盲還會拿 A4s、A5s 推。拿著 AJo，這兩手合計剩約 1.45 組，你能分到約 67%。改拿 KQo，兩手回到約 1.93 組。雖然碰到小 A 的機會增加了，你卻連對這兩手都只能拿回約 40%。',
      '想把 KQo 和 KQs 的跟注一起比較，還得先看大盲的第一個動作。兩桌 KQs 面對開池都每次平跟，沒有走到再加注後面對全下這一步。',
    ],'小盲推 60bb，分別只保留 AKo 和 AQo，或 A4s 和 A5s 時的大盲權益',()=>highCards.flatMap(h=>[
      [h+' 對大 A',against(deep,h,bigAces)],[h+' 對小 A',against(deep,h,smallAces)],
    ]),'兩組對手分別按實際全下的組數加權，合法花色與公牌用抽樣估計。大 A 只取 AKo、AQo，小 A 只取 A4s、A5s。','%'),
    step('換成 66，連 AKo 都很想碰到',[
      '你拿 6♠️6🔷，對手的 AKo 和 AQo 一組都沒被擋掉。只對這兩手攤牌，估計權益約 55%。再看小盲的口袋對，33 和 44 合計約 1.21 組，77 和 JJ 才約 0.29 組。你對其中的 44 有超過八成權益。',
      '把小盲推的其他牌也放回去。原解裡 66 補 49bb，平均能拿回 66.52bb，跟注比棄牌多賺 17.52bb。如果手上是 AJo，兩張都比 6 大，碰到 AK、AQ 卻連中 A 都還是落後。',
    ],'大盲已經加到 11bb，面對全下從跟注 EV 倒推的權益',
    ()=>byHand([...highCards,'66'],h=>implied(deep,h)),
    '打平只需要 40.50%。這裡用整個原解的跟注 EV，和上一張只看幾手牌的單挑試算分開。','%'),
    step('既然 66 跟注全下這麼賺，第一次就該加到 11bb 嗎？',[
      '還沒加注時，對手只是開到 4bb。他可以棄牌、平跟，也可能拿所有 KK 和 QQ 加到 20bb。能跟他打光賺 17.52bb 的那一幕，得等他真的選擇全下才成立。',
      '看回大盲拿 66 的第一個決定，平跟平均比棄牌多賺 2.162bb，加到 11bb 多賺 2.161bb。原解約八成平跟，差距小到可能有收斂誤差。換成 AJo，遇到全下雖然會棄牌，第一次仍有約兩成加到 11bb。',
    ],'小盲剛開池，大盲拿 AJo 和 66 各有多常加到 8bb 或 11bb？',()=>compare(reraised,['AJo','66'],(s,h)=>
      rate(threeBet(s),s===short?'R8':'R11',h)),
    '25bb 小盲開到 3bb，大盲加到 8bb。60bb 小盲開到 4bb，大盲加到 11bb。','%','raise'),
  ],
  transfer:'你看到 KQo 在 60bb 跟注全下會少賺 8bb。換成 K♠️Q♠️，能像 AJs 那樣在同一個地方改跟嗎？',
  resolution:'先往前看一步。兩桌大盲拿 KQs 面對開池都每次平跟，沒走到再加注後遇到全下的地方。這裡能學的是第一步怎麼選，不能拿另一手同花牌的跟注替 KQs 作答。',
  rule:'想知道一手牌能否跟注全下，先把拿去平跟和小額再加注的牌分出去。想決定自己要不要先加注，還得把那些回應算回來。',
};

const examples=['AJo','T9s','98s','87s'];
const foldEffect=['AJo','T9s','87s'];
const againstQueen=['T9s','87s'];
const last=record=>record.steps.at(-1);
const twenty='br-c60-SB-R4-R11-R20';

const ten={
  id:'blind-last-ten',focus:'T9s',holding:'Ts9s',
  tags:[...tags,'60bb','4bet','T9s','98s','87s','AJo','棄牌效應','同花連張'],
  nodeIds:[deep.id,deep.jam,threeBet(deep),twenty,'c60-SB',...folds.folds],
  focusByNode:{[deep.jam]:'AQo',...Object.fromEntries(folds.folds.map(id=>[id,'87s']))},
  title:'T9s 和 87s 都算出 42.96%，怎麼一手跟注全下、一手棄牌？',
  intro:'每人 60bb，前六家棄牌。小盲開到 4bb，你在大盲拿 T♠️9♠️ 加到 11bb，小盲直接全下。你的 AJo 在這裡會棄牌，T9s 卻可以跟。換成 8♠️7♠️，照小盲的全下範圍算，權益幾乎一樣，原解卻要你棄牌。',
  question:'如果確定小盲拿 AQo，哪一手更容易在五張公牌裡中一張自己的點數？',
  feedback:'先把前六家棄的十二張牌當成隨機牌，兩手都有六張能配對。再想想，UTG 和 LJ 拿 T9s 或 87s，哪一手更可能棄掉？',
  sections:[
    step('同樣補 49bb，從 AJo 換到 T9s',[
      '現在底池 72bb。再補 49bb，兩人翻開底牌，五張公牌發完才分這 121bb。把平分也算進去，打平需要 49 ÷ 121，約 40.50% 權益。這裡只算籌碼。',
      '小盲推的牌裡有不少 AKo、AQo。你拿 AJo，看到一張 A 還得擔心踢腳。拿 T9s，兩張都能配成領先的一對。遇到同一個全下，AJo 棄牌，T9s 每次跟。98s 只跟約 15%，87s 每次棄牌。',
    ],'小盲推 60bb，大盲四手牌跟注相對棄牌的 EV',()=>byHand(examples,h=>callEV(deep.id,h)),
    '原解裡，98s 跟與棄只差 0.027bb，接近打平。這個差距可能有收斂誤差。','bb','call'),
    step('先假設前六家隨機拿牌',[
      '對每一手大盲底牌，列出小盲能拿到的每一組花色，乘上開到 4bb 又推到 60bb 的比例。固定雙方的四張底牌，再從剩下的 48 張牌列完 1,712,304 種公共牌，平分各算一半。這樣算 T9s 和 87s 都是 42.96%，兩手都跟得起。',
      '可是 UTG 拿 87s 約八成棄牌，UTG+1 約六成，LJ 約 9%。前三家拿 T9s 都不棄。現在知道六家真的都棄牌了，按各家拿不同手牌的棄牌率重新抽樣，兩手差距就拉開到約 1.51%。',
    ],'大盲對小盲全下的權益，忽略或計入前六家棄牌',()=>examples.flatMap(h=>[
      [h+' 忽略',percent(folds.hands[h].base)],[h+' 計入',percent(last(folds.hands[h]).equity)],
    ]),'兩次都保留小盲的開池和全下策略。計入棄牌的每手重播 1,024 萬次，六家的暗牌、兩盲底牌與公牌不重複。','%'),
    step('小盲因此更常拿到 AK、AQ 嗎？',[
      '看 T9s，扣掉兩張黑桃，小盲的 AKo 和 AQo 一組都沒少。只看兩盲，這兩手合計佔全下約 58%。六家都棄牌，他們拿走好幾張高牌的機會變小，小盲推的牌裡就更常出現 AK 和 AQ，約佔 63%。',
      '換成 87s，這兩個比例也都很接近。至於你拿 AJo，自己已經擋住一張 A，即便如此，小盲推的牌裡還是有約六成是 AK 或 AQ。',
    ],'已經看到小盲全下，AK 和 AQ 佔其中多少？',()=>foldEffect.flatMap(h=>{
      const g=folds.hands[h].groups.aqAk;
      return [[h+' 忽略',percent(g.baseShare)],[h+' 計入',percent(g.share)]];
    }),'每手第一列只扣已知底牌，第二列再計入六家棄牌。小盲拿 AKs、AQs 都加到 20bb，所以全下裡只有不同花的 AK 和 AQ。','%','jam'),
    step('只改小盲的手牌比例，能解釋多少？',[
      '先用計入棄牌後的新比例，對手每一組底牌仍舊從 48 張隨機發公牌。光是小盲的牌變了，T9s 權益少約 0.54%，87s 少約 0.46%。',
      '接著才扣掉六家可能棄掉的十二張牌，從剩下 36 張發公牌。這一步 T9s 再少約 0.43%，87s 卻再少約 2.03%。兩手差距主要出在這裡。',
      'AJo 提醒我們另一個方向。更容易碰到大 A 讓你吃虧，但公牌的變化反而有利。兩項合起來，權益略增約 0.18%。',
    ],'把六家棄牌算進去，大盲每一手牌的權益各改變多少？',()=>foldEffect.flatMap(h=>{
      const step=last(folds.hands[h]);
      return [[h+' 對手底牌',percent(step.composition)],[h+' 公牌',percent(step.runout)]];
    }),'每手兩列相加，是從忽略棄牌到計入六家棄牌的總變化。各列獨立四捨五入。',' 個百分點'),
    step('假設小盲攤開 AQo，有幾次能中一張？',[
      '先固定小盲只拿 AQo，花色照合法組合計。扣掉兩盲的四張牌，還有三張 T、三張 9。五張公牌完全沒發出這六張的機率，是從 42 張挑五張的組合數，除以從 48 張挑五張的組合數。用一減掉它，至少出一張 T 或 9 約有 50.32%。',
      '換成 87s 也是六張。現在加回六家棄牌的資訊，你拿 T9s 中到自己點數的機會反而增加，87s 卻減少。兩手雖然都有六張能配對，這六張還留在牌堆裡的機會不同。',
    ],'小盲固定 AQo，五張公牌至少一張和大盲底牌同點數的機率',()=>[
      ['兩手忽略棄牌',percent(folds.duel.T9s.hits.base)],
      ...byHand(againstQueen,h=>percent(folds.duel[h].hits.rate)),
    ],'後兩列計入六家棄牌。這裡中到自己的點數就算一次，不管最後贏或輸。兩列的 95% 信賴區間各約為估計值上下 0.03%。','%'),
    step('T9s 更常中對，對 AQo 卻分得更少',[
      '小盲拿 A❤️Q🔷，你拿 T♠️9♠️。公牌 T☘️6🔷2☘️4♠️3❤️，這一對 T 贏了。把最後一張改成 Q❤️，你仍然中 T，底池卻歸小盲。只數 T 和 9 出現幾次，看不出這兩次的差別。',
      '從翻前開始計算所有輸贏和平分，T9s 對 AQo 本來約有 40.32% 權益，計入棄牌後降到約 39.40%。87s 本來略好，計入棄牌後卻掉到約 38.45%。即使確定對手拿的是 AQo，兩手的先後順序還是會換。',
    ],'大盲只對 AQo 攤牌，忽略或計入六家棄牌的權益',()=>againstQueen.flatMap(h=>[
      [h+' 忽略',percent(folds.duel[h].base)],[h+' 計入',percent(last(folds.duel[h]).equity)],
    ]),'前一張算公牌有沒有配到自己的點數。這一張算實際分回的底池。','%'),
    step('為什麼 98s 仍然不宜每次跟？',[
      '把小盲所有全下放回來。六家棄牌的試算裡，98s 約有 40.72% 權益，已經略高於打平的 40.50%。但原解的跟注 EV 是 −0.027bb，倒推權益只有約 40.47%。兩種算法會讓你選到不同的動作。',
      '重播用公開的逐手頻率，把同一類手牌的各種花色視為等頻。每手分 128 批估計，整個範圍的權益各有約 95% 信賴區間，半寬不到 0.01%。這只能衡量抽樣誤差。公開頻率的精度、求解和重播方法的差距都沒算在裡面。',
      '所以，重播能幫你看出為什麼 T9s 比 87s 更適合跟。遇到 98s 這麼接近打平的牌，實戰先把它和明顯能跟的 T9s 分開，不用勉強把兩個估計湊在一起。',
    ],'小盲推 60bb，六家棄牌的試算與原解倒推的跟注權益',()=>['T9s','98s','87s'].flatMap(h=>[
      [h+' 試算',percent(last(folds.hands[h]).equity)],[h+' 原解',implied(deep,h)],
    ]),'原解的 T9s 跟注多賺約 1.24bb，87s 少約 0.15bb。四捨五入前的打平門檻約 40.496%。','%'),
  ],
  transfer:'60bb 小盲開到 4bb，你在大盲拿 8♠️7♠️ 加到 11bb。小盲這次加到 20bb，他連 AA 都可能拿，還要棄牌嗎？',
  resolution:'原解每次平跟。這次只補 9bb，翻牌底池 41bb，兩邊各剩 40bb。跟注比當下棄牌多賺約 2.53bb。你還能看翻牌再決定怎麼打，不能用補 49bb 之後直接攤牌的門檻。',
  rule:'兩手牌單挑算起來差不多，試試固定對手的牌，再看已經棄牌的人更可能拿走你需要的哪幾張。',
};

// SB invests from its own open, before BB has called the shove. The
// opponent's extra call price alone understates this side's risk.
function ifPushed(s){
  const {cost,pot}=matchPrice(s.id);
  const prize=nodes[s.jam].pot,risk=pot-cost-prize;
  const call=versus(s.id,'AQo','C');
  const loss=risk-pot*call.eq,fold=1-call.share;
  return {call,fold,required:loss/(loss+prize),risk,pot,uncontested:fold*prize,called:-loss*call.share};
}

const queen={
  id:'blind-last-queen',focus:'AQo',holding:'AsQd',
  tags:[...tags,'25bb','60bb','AQo','A5o','4bet','5bet','棄牌率'],
  nodeIds:[deep.jam,short.jam,threeBet(deep),threeBet(short),deep.id,short.id,twenty,twenty+'-RAI'],
  focusByNode:{[threeBet(deep)]:'AA',[threeBet(short)]:'AA',[deep.id]:'A5o',[short.id]:'AJo',[twenty]:'A5o'},
  title:'小盲拿 AQo 推 60bb，被跟時平均少約 13.5bb，怎麼還能推？',
  intro:'八人桌，前六家棄牌。每人 60bb，你在小盲拿 A♠️Q🔷 開到 4bb，大盲加到 11bb。這次換你考慮全下。如果他跟注，你很常看到 AK、AA、KK。只看兩家試算，被跟一次平均比現在棄牌少約 13.5bb。',
  question:'現在底池 16bb。如果大盲每兩次就棄一次，光靠這些棄牌，能補回被跟時的損失嗎？',
  feedback:'一次對手棄牌，你拿走 16bb。另一次就算平均損失 13.5bb，兩次合起來還有剩。要估這一推的價值，得知道大盲的棄牌率和被跟時你能拿回多少。',
  sections:[
    step('先看兩桌當下的選項',[
      '25bb，小盲開到 3bb，大盲加到 8bb，底池有 12bb。你拿 AQo 可以補 5bb 平跟，也可以再放 22bb 直接全下。原解每次推，平均比平跟多賺約 1.04bb。',
      '60bb，小盲開到 4bb，大盲加到 11bb，底池有 16bb。你可以補 7bb 平跟、再加到 20bb 或直接推。原解的 AQo 約 77% 推、23% 加到 20bb，兩者只差 0.003bb，可能有收斂誤差。',
    ],'小盲拿 AQo 已經開池，各種回應比當下棄牌多賺多少？',()=>[
      ['25bb 平跟',callEV(short.jam,'AQo')],['25bb 推',gap(short.jam,'AQo','RAI','F')],
      ['60bb 平跟',callEV(deep.jam,'AQo')],['60bb 加到 20bb',gap(deep.jam,'AQo','R20','F')],
      ['60bb 推',gap(deep.jam,'AQo','RAI','F')],
    ],'全桌合計 1bb 前注，只看籌碼 EV。第一張圖包含大盲所有回應，接下來把他跟注和棄牌的時候分開。','bb',['call','jam','call','raise','jam']),
    step('算被跟注的機會，得從大盲已經再加注的牌開始',[
      '25bb，大盲加到 8bb 的約 60.36 組，裡面有 36.58 組願意跟注全下。你已經知道自己拿 A♠️Q🔷，他不可能再拿這兩張。比如 AJo 只剩九種花色搭配。原本約 3.19 組加到 8bb 又跟注全下，扣完只剩約 2.39 組。',
      '每一手都扣一次，有些被擋住的牌原本會棄，有些會跟。最後能加到 8bb 的還有 49.54 組，會跟的約 27.41 組。換到 60bb，能加到 11bb 的約 121.81 組，會跟約 44.99 組。被跟的組數多了，機會卻從約 55% 降到 37%。',
    ],'小盲推，扣掉 A♠️Q🔷 前後大盲各有幾組跟注？',()=>reraised.flatMap(s=>{
      const {call}=ifPushed(s);
      return [[s.depth+' 未扣',+call.raw.toFixed(3)],[s.depth+' 扣掉後',+call.weight.toFixed(3)]];
    }),'用大盲到達每個尺寸的組數乘上跟注率。這篇的組數和單挑試算都只看兩盲，沒有利用前六家棄牌的資訊。',' 組','call'),
    step('對手拿 AA，第一步就決定了你會不會碰到',[
      '25bb 大盲拿 AA、KK 面對 3bb 都平跟。看到他加到 8bb，兩手都可以排除。你推，他還會拿 AJo、KQo 跟。你拿 AQo 對這兩手都有約四分之三權益，一起中 A 或 Q 時，你的踢腳佔上風。',
      '60bb 大盲卻拿所有 AA、KK 加到 11bb。你擋掉三組 AA，剩下的三組 AA 和六組 KK 全都跟注。再加九組 AKo 和三組 AKs，合計二十一組。你很想他拿來跟的 AJo、KQo，這桌都棄牌。',
    ],'大盲已經跟注小盲的全下，其中兩類牌各佔多少？',()=>reraised.flatMap(s=>{
      const {call}=ifPushed(s);
      return [[s.depth+' AA、KK、AK',shareOf(call,['AA','KK','AKo','AKs'])],
        [s.depth+' AJo、KQo',shareOf(call,['AJo','KQo'])]];
    }),'小盲拿 AQo。第一類含同花和不同花 AK，第二類只算不同花 AJ 和 KQ。','%','call'),
    step('同樣爭 121bb，為什麼你要拿回 56bb？',[
      '大盲已經放了 11bb，你只放了 4bb。若你推，他只需再跟 49bb。你自己要從 4bb 推到 60bb，現在得再投入 56bb。算你主動推的得失，要用 56bb。',
      '被跟的時候，對上剛剛那約 45 組，AQo 單挑權益估計約 35.11%。121bb 平均拿回約 42.48bb，比剛投入的 56bb 少約 13.52bb。25bb 時多放 22bb，最後分 51bb，平均還少約 0.85bb。',
    ],'被大盲跟注時，小盲打平需要多少權益，AQo 有多少？',()=>reraised.flatMap(s=>{
      const {risk,pot,call}=ifPushed(s);
      return [[s.depth+' 打平',percent(risk/pot)],[s.depth+' AQo',percent(call.eq)]];
    }),'這一步只算被跟注時的平均結果，已含平分。權益按合法花色和公牌抽樣。','%'),
    step('大盲要多常棄牌？',[
      '如果被跟注的對手牌不變，在 60bb 被跟一次平均少 13.52bb，對手棄一次拿 16bb。打平要對手棄牌約 13.52 ÷（16 ＋ 13.52），也就是約 46%。扣掉 A♠️Q🔷 後，試算他約 63% 會棄。',
      '回到 25bb，被跟的平均損失只有約 0.85bb，成功一次拿走 12bb。對手約 7% 棄牌就夠，實際估計卻有約 45%。一桌更常被跟，另一桌被跟時更吃虧。',
    ],'小盲拿 AQo 推，大盲棄牌率多少打平，兩盲試算有多少？',()=>reraised.flatMap(s=>{
      const {required,fold}=ifPushed(s);
      return [[s.depth+' 打平',percent(required)],[s.depth+' 估計',percent(fold)]];
    }),'這是固定被跟注時的權益，反推打平需要的棄牌率。對手如果改拿一些 AQo 壓制的牌跟注，被跟時的權益也會提高。','%',[null,'fold',null,'fold']),
    step('把贏到的 16bb 和少掉的 13.52bb 放在一起',[
      '拿 60bb 算一次。約 63% 大盲棄牌，每次推平均有 10.09bb 來自這一項。約 37% 被跟，平均每次推少 4.99bb。兩項合起來約多賺 5.10bb。',
      '25bb 合起來約多賺 4.89bb。這兩筆試算都說明主動推比棄牌好，卻分不出 60bb 究竟該推還是加到 20bb。60bb 的全下試算比原解高了約 0.39bb，已經遠大於兩種尺寸在原解裡相差的 0.003bb。',
    ],'平均每次小盲拿 AQo 推，兩種大盲回應分別貢獻多少 EV？',()=>reraised.flatMap(s=>{
      const {uncontested,called}=ifPushed(s);
      return [[s.depth+' 大盲棄牌',round(uncontested)],[s.depth+' 大盲跟注',round(called)]];
    }),'兩列各已乘上該回應出現的機率，直接相加。試算可以分辨哪一項讓全下獲利，選擇加注尺寸仍回到第一張圖。','bb',['fold','call','fold','call']),
    step('小盲只加到 20bb，大盲拿 A5o 反而會推',[
      '60bb，大盲拿 A5o 遇到 4bb，約 22% 會加到 11bb。小盲若直接推，這批牌都棄，硬跟一次平均少賺 8.88bb。小盲若只加到 20bb，大盲還可以自己先推，原解拿 A5o 每次都這樣打。',
      '回到小盲。你拿 AQo，對手這次推進來的 A5o 還有約 1.98 組，只碰到這手時你大約能分到 72%。即使大盲還有不少 AK、KK、QQ，這時只要再跟 40bb 爭 121bb。對上他整段全下，原解的 AQo 跟注多賺約 5.99bb。',
      '大盲怎麼敢拿 A5o 推？你拿 AQo 會跟，但小盲也有 AJo、ATo 先加到 20bb，碰上全下就棄牌。大盲有機會讓原本壓住自己踢腳的牌直接放棄。',
    ],'大盲拿 A5o 加到 11bb，面對小盲兩個尺寸，回應比棄牌多賺多少？',()=>[
      ['面對全下跟注',callEV(deep.id,'A5o')],['面對 20bb 平跟',callEV(twenty,'A5o')],
      ['面對 20bb 全下',gap(twenty,'A5o','RAI','F')],
    ],'20bb 是小盲加到的總額。大盲跟注只要補 9bb，主動推要再放 49bb。','bb',['call','call','jam']),
  ],
  transfer:'大盲拿 A5o 會推回來。那你在小盲拿 AJo，先加到 20bb 再跟他的全下，能不能也有利可圖？',
  resolution:'單挑 A5o 你領先，整個全下範圍卻還有 AQ 和 AK。AJo 補 40bb 爭 121bb，跟注平均比棄牌少 0.072bb。這手接近打平，原解棄牌。',
  rule:'主動推時，把對手棄牌和被跟時的結果分開估。想誘使對手推回來，先列他多推哪幾手，再用整個全下範圍算自己跟不跟。',
};

const shallow=['br-c6-SB-RAI','br-c7-SB-RAI','c8-BB-SB','c9-BB-SB'].map(spot);
const [six,seven,eight,nine]=shallow;
const higherPairs=['88','99','TT','JJ','QQ','KK','AA'];
const connector={
  id:'blind-last-seven',focus:'87s',holding:'8s7s',
  tags:[...tags,'6bb','7bb','8bb','9bb','open jam','87s','98s','97o','97s'],
  nodeIds:[eight.id,six.id,seven.id,nine.id,...shallow.map(s=>s.jam),'br-c8-SB-R2'],
  focusByNode:{[six.jam]:'JJ',[seven.jam]:'JJ',[eight.jam]:'97o',[nine.jam]:'97o'},
  title:'87s 到了 8bb 權益更高，怎麼反而要棄牌？',
  intro:'八人桌，每人 8bb，前六家棄牌。小盲直接全下，你在大盲拿 8♠️7♠️。小盲沒有一組 88 以上的口袋對會這樣推，你跟注卻只能勉強打平。如果每人都少 1bb，小盲連 TT 都會推，你反而該跟。',
  question:'有 7bb 時，你補 6bb 爭 15bb。有 8bb 時，你補 7bb 爭 17bb。少碰到大對，夠不夠彌補多跟的這 1bb？',
  feedback:'先比平均每次跟注能拿回多少底池，再挑出兩手底牌有一張點數相同的例子。小盲推 97o，你拿 87s 或 98s，誰會比較怕自己中對？',
  sections:[
    step('拿到 87s，真的每次都要跟嗎？',[
      '6bb 補 5bb，7bb 補 6bb，原解兩桌都跟。8bb 開始棄牌，跟注比棄牌少 0.008bb。到了 9bb，跟一次少了 0.205bb。',
      '如果剛坐下來沒看清楚碼量，拿 87s 跟了才發現比預想的深，哪次錯得比較重？8bb 還接近打平，到了 9bb 跟一次就少賺約五分之一個大盲。這裡只算籌碼 EV。',
    ],'四桌都是小盲直接推，大盲拿 87s 跟注相對棄牌的 EV',()=>compare(shallow,['87s']),
    '8bb 的差距接近打平，可能受求解精度影響。9bb 多補 1bb，跟完是 19bb，包含全桌合計 1bb 的前注。','bb','call'),
    step('多拿回 0.89bb，還差一點',[
      '7bb 時，87s 補 6bb 平均能拿回 6.10bb，權益約 40.67%。先固定這個比例，試算補 7bb 爭 17bb 的結果。17 × 40.67% − 7 約等於 −0.09bb。',
      '8bb 時實際能拿回約 6.99bb，比 7bb 多拿約 0.89bb。權益提高到約 41.13%，卻還差一點才到 7 ÷ 17 的打平門檻。底池變大、對手的牌也換了，合計仍補不回多跟的 1bb。',
    ],'大盲補到全下的門檻，和原解倒推的 87s 權益',()=>shallow.flatMap(s=>[
      [s.depth+' 打平',threshold(s)],[s.depth+' 87s',implied(s,'87s')],
    ]),'權益包含平分。從 7bb 到 8bb，權益多了約 0.46%，門檻卻提高約 1.18%。','%'),
    step('大對都去了哪裡？',[
      '6bb 小盲拿 JJ 每次推。7bb 的桌上，他把 JJ 以上都拿去開到 2bb，88 以上的口袋對裡還會推的只剩 88、99、TT。你手上有 8♠️，88 只剩三組，另外兩手各六組，合計十五組。',
      '8bb 的小盲多了補盲這個選項。他拿 TT 每次補，88、99 約 99% 補，剩下開到 2bb。你碰到 88、99 時單挑都不到兩成權益，兩手從全下裡消失，對你有利。',
      '但那十五組在 7bb 的約 835 組全下裡只佔 1.8%。小盲同時也少推不少其他牌。從 7bb 到 8bb，還沒扣你底牌的整體全下率從約 68% 降到 59%。',
      '8bb 遇到小盲只開到 2bb，就不能排除大對。小盲拿 88、99 都有約 1% 這樣開，AA 也有約 1.5%。大盲拿 87s 只要再補 1bb，約 98% 平跟。這個尺寸整體只占約 0.08%，要留意低頻打法的估計誤差。',
    ],'大盲拿 87s，小盲推的牌裡還有幾組 88 到 AA？',()=>shallow.map(s=>[
      s.depth,round(range(s,'87s').kept.filter(t=>higherPairs.includes(t.name)).reduce((v,t)=>v+t.w,0)),
    ]),'按小盲直接全下的比例加權，已扣大盲的 8♠️ 和 7♠️。小盲開到 2bb 或補盲的牌不算在內。',' 組','jam'),
    step('兩次遇到 9❤️7🔷，同樣都中對',[
      '回到 8bb，小盲拿 97o 約四分之三直接推。你拿 8♠️7♠️，翻牌 K🔷7☘️2❤️，兩人都有一對 7，你的踢腳輸一級。你換成 9♠️8♠️，翻牌改成 K🔷9☘️2❤️，這次一樣中對，換你多一級踢腳。',
      '兩次都擋住對手三組 97o，剩下九組乘上 75%，都是 6.75 組。但你對這手的權益從約 34% 升到 68%。',
      '把小盲的牌改成 A9o，方向就反過來了。現在 87s 中 8 或中 7 都可能超前，98s 只中一張 9 仍然落後。',
    ],'8bb 大盲換一手同花連張，單挑小盲的 97o 和 A9o',()=>['87s','98s'].flatMap(h=>
      ['97o','A9o'].map(v=>[h+' 對 '+v,duel(eight,h,v)])),
    '圖中從翻前開始，按合法花色與五張公牌抽樣。兩個翻牌例子只用來看踢腳。','%'),
    step('把其他全下也放回來，98s 還能跟到哪一桌？',[
      '小盲還有 87o。這手在 8bb 約 78.5% 全下。你拿 87s 碰上這手，估計能分到約 52% 的底池，拿 98s 卻能分到約 72%。你手上的 7 換成 9，也讓對手的 87o 從六種花色搭配增加到九種。',
      '看原解，98s 在 8bb 補 7bb 平均多賺 0.401bb，9bb 補 8bb 還多賺 0.211bb。即使有 A9o 這個反例，面對整段推牌，98s 仍然比 87s 多賺約 0.4bb。',
    ],'小盲先全下，大盲拿 98s 跟注相對棄牌的 EV',()=>compare(shallow,['98s']),
    '四桌都跟。往下換成 76s，就連 6bb 那桌跟注也比棄牌少 0.031bb。','bb','call'),
    step('只拿小盲的推牌算一次，會選錯哪一邊？',[
      '如果你把 8bb 的每一種小盲全下都列出來，扣掉 8♠️7♠️，根據有效組數加權單挑權益，估計能分到 43.45%。補 7bb 爭 17bb，照這樣算會想跟。',
      '剛才算的是另外六家隨機拿兩張，沒有利用他們全都棄牌的資訊。實際上，他們比較常把小牌棄掉，哪些牌還可能在小盲手上、哪些牌還能發到桌上，都受影響。單挑權益也有抽樣誤差。兩套結果的差距不能全算在其中一項。',
      '單看 97o 可以看出誰的踢腳比較大。遇到 87s 這種接近打平的選擇，回到同桌、同一路的跟注 EV 才能判斷。',
    ],'大盲拿 87s 再補 7bb，兩種算法各比棄牌多賺多少？',()=>{
      const {cost,pot}=matchPrice(eight.id);
      return [['只看兩盲',+(pot*range(eight,'87s').eq-cost).toFixed(3)],['原解',callEV(eight.id,'87s')]];
    },'第一列假設前六家隨機拿牌。第二列是八人桌原解，沿用實際開局和六家棄牌。','bb','call'),
    step('保留 9，把 8 換成 7',[
      '拿 9♠️7♠️ 做順子少了一些機會，但碰上小盲的 87o，你還能靠較大的踢腳贏。8bb 那桌，97s 跟注比棄牌多賺約 0.09bb，反而比兩張連著的 87s 更適合跟。',
      '到了 9bb，97s 跟注比棄牌少賺約 0.12bb。面對小盲推 9bb，這三手只留下 98s。',
    ],'大盲從三手同花牌選擇，跟注相對棄牌的 EV',()=>compare([eight,nine],['87s','97s','98s']),
    '同一桌比較要能中哪些對。換桌之後，還要再算一次跟注門檻。','bb','call'),
    step('換你在小盲拿 87s，對手的跟注有什麼變化？',[
      '6bb 你直接推，大盲拿 J4o 約 77.5% 跟，J5o、J6o 和 T7o 每次跟。加到 7bb，這四手他都棄。你很想讓 T7o 棄掉，因為雙方都有一張 7，你對它只有約 34% 權益。',
      '6bb 時，扣掉 8♠️7♠️，約 766.3 組跟，除以 1,225 組得到約 62.6%。7bb 剩 705 組。少掉的 61.3 組裡，光上面四手就佔了 42.3 組。T7o 被你手上的 7 擋住，只有九組。',
      '8bb 和 9bb，小盲拿 87s 每次直接推。坐大盲卻會拿 87s 棄牌。先推有機會讓對方棄牌，跟注全下只剩攤牌可以贏。',
    ],'小盲拿 87s 直接推，扣掉這兩張牌後大盲估計多常跟？',
    ()=>shallow.map(s=>[s.depth,percent(versus(s.id,'87s','C').share)]),
    '只看兩盲。6bb 和 7bb 的小盲都沒有補盲選項，87s 分別有 100% 和 96% 直接推。','%','call'),
  ],
  transfer:'8bb 拿 8♠️7♠️，這次小盲只開到 2bb。你能沿用剛才「他沒拿 88 以上」的判斷嗎？',
  resolution:'不能。小盲拿 88、99 都有約 1% 開到 2bb，AA 也有約 1.5%。小盲整體只有約 0.08% 開到 2bb，這條路很少見。你只要補 1bb 就能看翻牌，原解的 87s 約 98% 平跟。不宜把這麼少見的選擇當成固定打法。',
  rule:'大盲跟注全下，只能靠攤牌拿回底池。連張多一點成順機會，也可能剛好和對方共用一張牌，中了對還輸踢腳。',
};

export const blindLastPrice=[king,jack,queen,ten,connector];
