import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {priceToContinue} from '../../approach-returns.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combos,ev,premium} from '../final/seat-evidence.js';

const lj='fu-11617-LJ-back',hj='fu-11617-HJ-back';
const fourteen='pair-'+lj+'-SB-R14',sixteen='pair-'+hj+'-SB-R16';
const ljCall='pair-'+fourteen+'-LJ-R28',hjCall='pair-'+sixteen+'-HJ-R36';
const ljJam='pair-'+lj+'-SB-R28',hjJam='pair-'+hj+'-SB-R36';
const ljChip='pair-fu-8011-LJ-back-SB-RAI',hjChip='pair-fu-8011-HJ-back-SB-R36';
const same=[ljChip,ljJam],changed=[hjChip,hjJam];
const tags=['翻前','千人賽','泡沫','ICM','SB','36bb','3bet','4bet'];
const hands=(list,value)=>()=>list.map(h=>[h,value(h)]);
const both=(ids,list,value)=>()=>list.flatMap(h=>ids.map((id,i)=>[h+(i?' 泡沫前':' 籌碼'),value(id,h)]));
const byStack=(ids,value)=>()=>ids.map((id,i)=>[i?'泡沫前':'籌碼',value(id)]);
const price=id=>priceToContinue(nodes[id]);
const hurdle=id=>percent(price(id).cost/price(id).final);
const win=(id,h)=>gap(id,h,'C','F');
const finalRaise=id=>nodes[id].line[0].split('-').at(-1);
const opponent=(id,h)=>versus(nodes[id].parent,h,finalRaise(id));
const equity=(id,h)=>percent(opponent(id,h).eq);
const held=(group,names)=>+group.kept.reduce((sum,x)=>sum+(names.includes(x.name)?x.w:0),0).toFixed(2);
const returns=(id,list,code)=>()=>list.flatMap(h=>[
  [h+' 平跟',win(id,h)],[h+' 推',gap(id,h,code,'F')],
]);
const pressure=villain=>({id:'t11617',hero:6,villain,pressureMetric:'rp'});
const responseColors=['fold',null,'fold',null,'fold',null];
const reply=(id,list)=>()=>list.flatMap(h=>[
  [h+' 對手棄牌',percent(versus(id,h,'F').share)],
  [h+' 被跟時權益',percent(versus(id,h,'C').eq)],
]);

// Follow the actual four-bet back through BB's fold to SB's first decision.
function line(...samples){
  const choices=new Map();
  for(const [id,blind,opening] of samples){
    choices.set(id,blind);
    if(!opening)continue;
    const four=nodes[id].parent,bb=nodes[four].parent,three=nodes[bb].parent;
    choices.set(four,opening).set(three,blind).set(nodes[three].parent,opening);
  }
  return {nodeIds:[...choices.keys()],focusByNode:Object.fromEntries(choices)};
}

const twos=['A2s','A2o','K2s'];
const deuce={
  id:'bubble-seven-deuce',title:'LJ 加到 14bb，小盲的 A2s 每次都推，A2o 為什麼幾乎都棄？',
  tags:[...tags,'LJ','28bb','A2s','A2o','K2s','5bet','阻擋'],
  ...line([fourteen,'A2s','AQo'],[ljCall,'AQo'],[ljJam,'A2s','KJs']),focus:'A2s',holding:'As2s',pressurePreset:pressure(2),
  intro:'千人賽剩 152 人，還差兩人進錢圈。你在小盲有 36bb，拿 A♠️2♠️。前面兩家棄牌，28bb 的 LJ 開到 2bb，後面三家都棄。你加到 7bb，大盲棄牌，LJ 再加到 14bb。',
  question:'底池已經有 23bb。你可以補 7bb 看翻牌，或是推到 28bb，讓 LJ 決定要不要跟完。假如原本想靠手上的 A 擋住 AA，換成 A♠️2🔷 應該也能推吧？',
  feedback:'兩手都讓對方少了三組 AA，連他加到 14bb 的其他牌，留下的組數都一樣。原解拿 A2s 每次推到 28bb，拿 A2o 卻有 99.99% 棄牌。先看看那張 2 換了花色，哪些輸贏跟著改變。',
  sections:[
    {title:'原本加到 7bb 的牌，哪一手最多？',paragraphs:[
      '你拿 A2s 有 99.99% 加到 7bb，拿 A2o 有 99.8%。連 K2s 也有 99.93%。只看第一次輪到小盲，這三手的打法很像。',
      '現在把頻率換成牌數。A2s 有四種花色，差不多四組都在。A2o 有十二種，乘上 99.8%，約 11.98 組。光是把 A2 寫在一起，就會漏掉不同花的牌大約是同花的三倍。',
      '這一步大盲還沒行動。等他棄牌，LJ 又加到 14bb，才剩你和這位 28bb 的對手。你能讓他出局，但這次輸了，自己也只剩 8bb。',
    ],chart:chart('泡沫前遇到 LJ 開 2bb，小盲有多常加到 7bb？',hands(twos,h=>rate('od-11617-LJ-SB','R7',h)),
    '每一列的分母是拿到這一手牌的次數，還沒問 LJ 會不會繼續加注。','raise')},
    {title:'他再加一次，你最多還能放多少？',paragraphs:[
      '小盲的 0.5bb 已經算進你放的 7bb。再加上 LJ 的 14bb、大盲和前注各 1bb，合計 23bb。你平跟要補 7bb，翻牌底池 30bb，LJ 只剩 14bb。你先行動。',
      '另一個選項是推到 28bb，你要再放 21bb。如果 LJ 棄牌，你贏下原來的 23bb。如果他補 14bb，兩人爭 58bb。原解沒有提供加到 21bb 留一點後手的選項。',
      'A2s 把 21bb 全放進去，A2o 卻連補 7bb 都極少。要是想把兩手簡化成同一種打法，先看哪一些組合真的擋得住大牌。',
    ],chart:chart('你已經加到 7bb，遇到 14bb 後有多常推到 28bb？',hands(twos,h=>rate(fourteen,'R28',h)),
    'K2s 每次都棄。A2o 另外約有 0.01% 平跟。這裡的全下是打到對方的 28bb。','jam')},
    {title:'換掉 2 的花色，LJ 連一組牌也沒少',paragraphs:[
      '你拿 A♠️，對手只能用另外三張 A 湊出三組 AA。他約九成會加到 14bb，剩下約 2.70 組。AKs 從四組變三組，其中 57.32% 加到 14bb，還有約 1.72 組。',
      '再看那張 2。LJ 沒有任何一手帶 2 的牌加到 14bb。你拿 2♠️ 或 2🔷，除了 AA、AKs、AQo 一樣多，其他每手牌的組數也完全相同。兩次合計都約 8.25 組。',
      '換成 K♠️2♠️ 才真的改變了組數。AKs 同樣少一組，AA 和 AQo 卻都沒擋到。對手加到 14bb 的 AA 現在有約 5.40 組，是拿 A2 時的兩倍。',
    ],chart:chart('扣掉小盲的兩張牌，LJ 加到 14bb 的牌還有幾組？',()=>['A2s','K2s'].flatMap(h=>
      ['AA','AKs','AQo'].map(k=>[h+' 對 '+k,held(opponent(fourteen,h),[k])])),
    '若小盲拿 A2o，前三列數字完全一樣。每手已乘上 LJ 開池和再加注的比例。','raise',combos)},
    {title:'對手同樣拿 AA，這回花色就有用了',paragraphs:[
      '假設對手拿 A❤️A☘️，最後發 K♠️8♠️4🔷7♠️3☘️。小盲拿 A♠️2♠️ 有最大同花。把 2♠️ 換成 2🔷，手上和桌面合計只有四張黑桃，還是輸給一對 A。',
      '把所有花色和公共牌算進去，A2s 對 AA 估計約有 12.12% 權益，A2o 只有 6.73%。對 AKs 和 AQo，換成同花也都有幫助。',
      '只看對手加到 14bb 的所有牌，K2s 反而比 A2s 多一點攤牌權益。可是你推以後，對手還能選擇棄掉哪些牌。拿這三個數字直接決定誰該推，還漏了一次對手的決定。',
    ],chart:chart('假設對著 LJ 加到 14bb 的全部牌攤牌，小盲能分回多少？',hands(twos,h=>equity(fourteen,h)),
    '依兩家牌型和行動頻率估算，平手平分，沒調整其他人的棄牌。這裡還沒篩出面對全下願意跟的牌。')},
    {title:'平跟也有利，為什麼還是推？',paragraphs:[
      '拿 A2s，原解已經算進平跟以後怎麼打。平跟比棄牌多 0.23743 的獎金 EV。推到 28bb 多 0.34813，再比平跟多 0.11070。你讓 LJ 立刻決定要不要拿最後 14bb 冒出局的風險。',
      '把 2 換成方塊，平跟和推卻都比棄牌差。假如看到同花的牌全推，就順手把另外近十二組也推進去，等於把原來大約四組的 A2 擴成接近十六組。',
      'K2s 比 A2s 更能贏過對手加到 14bb 的整段範圍，推卻比棄牌少 0.13189。只看誰有同花機會、誰有一張 A，或只看攤牌權益，都會漏看一手。',
    ],chart:chart('泡沫前小盲面對 14bb，平跟和推比棄牌好多少？',returns(fourteen,twos,'R28'),
    '用同一手牌的棄牌當基準。負數表示棄牌更好，圖中的獎金 EV 不能當成大盲數。',null,ev)},
    {title:'真的推了，能讓他把 AQo 棄掉嗎？',paragraphs:[
      '可以。LJ 拿 AQo 加到 14bb 後，小盲推到 28bb，他每次都棄。你拿 A♠️2♠️，前面數過的約 2.81 組 AQo 全部放棄。它們原本對你還有約 69% 的攤牌權益。這次連一張翻牌都不用看，你就能拿走 23bb。',
      '把有明細的跟注逐手加起來。你拿 A2s，對方還有約 2.70 組 AA、1.72 組 AKs，以及 0.20 組 AJs 會跟，被跟注時你估計只有 19.12% 攤牌權益。連同其他棄牌一起算，估計你約有 44% 的機會直接拿下底池。',
      '原解不會拿 A2o 或 K2s 推。假設你改推，對手還是照原來的打法回應，A2o 讓他棄牌的機會跟 A2s 一樣，被跟注時只剩約 14%。K2s 被跟注時權益接近 A2s，卻少擋了三組 AA，逼走對手的機會降到約 39%。',
    ],chart:chart('小盲推到 28bb，LJ 有多常棄牌？如果跟，小盲能分回幾成？',reply(ljCall,twos),
    '兩個數字不能相加。第一列算對手棄牌的比例，第二列只看他跟注全下的牌。每手都按合法花色估算，未調整其餘六家的棄牌。',responseColors)},
  ],
  rule:'要拿兩手牌做同一種再加注，先核對能擋掉哪些組合，再看對方不棄牌時自己還能怎麼贏。花色不一定改變對手的牌數，卻可能改變這兩手的勝算。',
  transfer:'如果 LJ 遇到 7bb 就直接推 28bb，你還是只要多放 21bb。A♠️2♠️ 也能跟嗎？',
  resolution:'原解每次都棄。跟注比棄牌少 1.11458 的獎金 EV。他這回推的牌和加到 14bb 的牌不同，而且你已經沒有機會讓他棄牌。',
};

const draws=['87s','76s','65s','54s'];
const aces=['76s','A9o','AQo'];
const connector={
  id:'bubble-seven-connector',title:'小盲拿 76s 推 36bb，對手加到 16bb 的牌裡有多少大牌？',
  tags:[...tags,'HJ','38bb','76s','87s','A9o','AQo','同花連張','5bet'],
  ...line([sixteen,'76s','A9o'],[hjCall,'A9o'],[hjJam,'76s','A2s'],['od-11617-LJ-SB','76s']),focus:'76s',holding:'7s6s',pressurePreset:pressure(3),
  intro:'千人賽剩 152 人，前面三家棄牌。38bb 的 HJ 開到 2bb，CO 和 BTN 棄牌。你在小盲有 36bb，拿 7♠️6♠️ 加到 8bb，大盲棄牌，HJ 加到 16bb。底池 26bb。',
  question:'你可以補 8bb 看翻牌，或是把最後 28bb 推進去。輸了就差兩名進錢圈，手上又沒有 A 或 K 擋住大牌，這手還會想推嗎？',
  feedback:'小盲已經用 76s 加到 8bb 時，碰上 16bb 有約 87% 推到底。換成 A9o 會擋住一部分 AA，卻每次都棄牌。要找出兩手的差別，先看哪些牌真的走到這裡。',
  sections:[
    {title:'小盲拿 76s，有一半以上根本不會遇到 16bb',paragraphs:[
      '在 HJ 剛開到 2bb 時，你拿 76s 有 51.5% 只跟，另外 48.5% 加到 8bb。要是你只跟，大盲也棄牌，接下來就是翻牌，HJ 沒有再加注的機會。',
      '換成 87s，雖然牌點大一級，你卻有 95.24% 只跟。這兩手的四組底牌裡，76s 有約 1.94 組先加到 8bb，87s 只剩 0.19 組。',
      '你可能也注意到，前一個例子的 LJ 開池時，小盲拿 76s 每次都只跟。那裡看不到 76s 面對 14bb 的決定。這次 HJ 用更多牌開池，前面的選擇已經改變了。',
    ],chart:chart('HJ 開到 2bb，小盲拿同花連張有多常加到 8bb？',hands(draws,h=>rate('od-11617-HJ-SB','R8',h)),
    '這裡從每一手的四組牌起算。大盲還能行動，圖中只算小盲加到 8bb。','raise')},
    {title:'剩 20bb 和出局，在這裡差在哪裡？',paragraphs:[
      '現在對手加到 16bb。你跟 8bb，底池 34bb，自己還有 20bb，對手還有 22bb。翻牌你得先行動。即使有好幾張牌能補順，也可能只剩一次決定就得打光。',
      '假設你現在推到 36bb，對手要再跟 20bb，最後底池 74bb。他跟了輸掉還剩 2bb。你輸了就出局。這一次承受較高風險溢價的人是你。',
      '四手同花連張走到這裡，最常做的都是推，卻都還有一些跟注。這份解只比較棄牌、跟注和全下，沒辦法回答改用更小的 5bet 會不會更好。',
    ],chart:chart('已經加到 8bb，遇到 HJ 的 16bb，小盲推 36bb 的比例',hands(draws,h=>rate(sixteen,'R36',h)),
    '假如只看這張圖，87s 推得最勤，76s 排在 65s 後面。','jam')},
    {title:'看到小盲推回去，更常遇到 87s 還是 76s？',paragraphs:[
      '87s 有 96.66% 推。可是先前加到 8bb 的牌只有約 0.19 組，再乘上 96.66%，最後約 0.184 組。',
      '76s 有 87.37% 推。先前約 1.94 組，乘回去約 1.695 組。小盲最後拿 76s 推的組數，是 87s 的九倍多。',
      '你如果坐在 HJ，還要再扣手上的兩張牌。比方說拿 A♠️7🔷，兩手都只剩三種花色。拿 A♠️6🔷，卻只擋到 76s，87s 仍有四種。原來 76s 約 1.695 組，這時要再乘四分之三，剩約 1.27 組。',
    ],chart:chart('小盲先加到 8bb，遇到 16bb 又推回去，四手各有幾組？',hands(draws,h=>{
      const n=nodes[sixteen];
      return +comboWeight(h,n.hands[h],n.actions.findIndex(a=>a.code==='R36')).toFixed(3);
    }),'按最初四組牌的打法逐步算，還沒扣掉 HJ 的手牌。前面的跟注不算進來。','jam',combos)},
    {title:'把對手加到 16bb 的牌翻開來看',paragraphs:[
      '你拿 7♠️6♠️，沒擋到 AA、KK 或 AKs。這三手加起來約有 10.95 組。假如只想到這三手，很難解釋為什麼小盲敢推。',
      '看看另一邊。HJ 拿 A3o 在已經開池的牌裡有 98.3% 加到 16bb，拿 A9o 卻只有 26.87%。可是 A3o 開到 2bb 的只有約 2.75 組，A9o 是十二組全開。算完這一次加注，反而是 A9o 多出約半組。',
      '還有約 1.66 組 K2s。換成對手拿 A7o 和 A6o，你手上的 7♠️ 和 6♠️ 就各能擋掉三種不同花的搭配。看到 76s 沒擋住大牌，還得接著算它擋到了對手哪些其他牌。',
    ],chart:chart('小盲拿 76s，HJ 加到 16bb 的牌還有哪些？',()=>['AA','KK','AKs','A9o','A3o','K2s'].map(h=>
      [h,held(opponent(sixteen,'76s'),[h])]),
    '圖中只列六手，還有其他牌。每手都先乘開池和加到 16bb 的頻率，再扣掉小盲的兩張牌。','raise',combos)},
    {title:'A9o 對整個範圍更有勝算，為什麼還是要棄？',paragraphs:[
      '你拿 A9o，對手還有約 2.03 組 A3o 會加到 16bb。兩家一起中 A 時，你常贏踢腳。對這手 A3o 估計能分回 68% 的底池。換成 76s，對 A3o 就只剩約 48%。',
      '可是挑一手強牌來看，方向又反過來。對上 AKs，A9o 同樣中 A 卻輸踢腳，只分得到約 25%。76s 反而有約 39%。拿 A9o 還會把他原本能用來加注的 A3o 減掉四分之一。',
      '要是你推 36bb，A3o 和 AKs 未必都肯再跟 20bb。想知道被跟時誰更有希望，不能把目前這一整批牌當成最後跟注的牌。',
    ],chart:chart('只對 HJ 加到 16bb 的範圍，小盲的估計攤牌權益',hands(aces,h=>equity(sixteen,h)),
    '保留各手原本加注的比例，再按合法花色估算。平手各半，沒有調整其他人的棄牌。')},
    {title:'你再推一次，A3o 和 AKs 各怎麼選？',paragraphs:[
      '你推到 36bb，HJ 還要補 20bb。原解拿 A3o 和 A9o 全部棄牌，K2s 也棄。剛才提過的這三手合計約 7.59 組。你拿 76s 時，對手的 A3o 原本還能分到約 52%，現在底池直接歸你。',
      '跟注的則有 AA、KK 和 AK。你手上的 7 和 6 都沒擋到這幾手，對手約有 11.31 組跟注。把你在這些對局能拿回來的比例加權平均，估計還有 28.93% 攤牌權益。',
      '試著改推原解每次都棄的 A9o，先不讓對手調整打法。他反而更常棄，估計從約 50% 變成約 53%。可是你贏踢腳的 A3o 不會跟，遇到 AK 時你又受壓制。被跟注時 A9o 估計只剩 20.53% 權益，連 AQo 也只有約 21%。',
    ],chart:chart('小盲推 36bb，HJ 的棄牌率和小盲被跟注時的攤牌權益',reply(hjCall,aces),
    '每次只換小盲的手牌，保留對手原有的跟棄決定。估算只扣雙方的牌，平手平分，不代表獎金 EV。',responseColors)},
    {title:'76s 棄牌和 A9o 全下，哪個錯誤比較嚴重？',paragraphs:[
      '原解的 76s 平跟比棄牌多 0.01310 的獎金 EV。推比棄牌多 0.09516，算下來比跟注再多 0.08206。這手即使顧慮出局，直接棄牌的代價仍然比平跟大。',
      '拿 A9o，平跟少 0.18103，推少 0.31629。以為有一張 A 就把它拿來推，這次損失是拿 76s 棄牌的三倍多。',
      '再看 AQo。它平跟和推都只比棄牌差約 0.02，原解接近九成棄牌，剩下仍有少數跟注和全下。求解精度可能影響小比例的選擇，不必從每個小數位推論哪一手一定不能推。',
    ],chart:chart('小盲遇到 16bb，平跟和推相對棄牌的獎金 EV',returns(sixteen,aces,'R36'),
    '正數表示優於棄牌。這三手先前有加到 8bb，現在才會碰到這個選擇。',null,ev)},
  ],
  rule:'對手用很多牌加注，先想哪些牌會被你的全下趕走。你能贏過他的弱牌，未必也能贏過他留下來把底池造大的牌。',
  transfer:'同桌你拿 7♠️6♠️ 加到 8bb，這次 HJ 省去 16bb，直接推到 36bb。還要把剩下的 28bb 放進去嗎？',
  resolution:'不要。你面對的是另一批牌，現在也不能讓他棄牌。原解每次都棄，跟注比棄牌少 3.65040 的獎金 EV。',
};

const edge=['ATo','AJo','JTs','77'];
const lastJack={
  id:'bubble-seven-last-jack',title:'LJ 推 28bb，小盲拿 AJo 還有六成跟注。到了泡沫前呢？',
  tags:[...tags,'Chip EV','LJ','28bb','AJo','ATo','JTs','77','TT','AQs','跟注全下'],
  ...line([ljChip,'AJo','AQo'],[ljJam,'TT','KJs']),focus:'AJo',holding:'AsJd',pressurePreset:pressure(2),
  intro:'先只算籌碼。八人桌，UTG 和 UTG+1 棄牌，28bb 的 LJ 開到 2bb，後面三家都棄。你在小盲有 36bb，拿 A♠️J🔷 加到 7bb，大盲棄牌，LJ 推 28bb。底池 37bb。',
  question:'你還要再跟 21bb。這時候 AJo 可以跟嗎？把八家的籌碼完全保留，換成千人賽剩 152 人，你也會拿這手牌面對同樣的決定嗎？',
  feedback:'只算籌碼，AJo 有 60.71% 跟注。泡沫前，你拿 AJo 在第一次面對 2bb 時就每次平跟了。想看同一個價格下誰真的改變跟注全下的打法，得重新找出兩桌都會加到 7bb 的牌。',
  sections:[
    {title:'你要跟的 21bb，能不能拿得回來？',paragraphs:[
      '底池裡有 LJ 的 28bb、你先前的 7bb，還有大盲和前注各 1bb。補完 21bb，最後底池 58bb，拿回 36.21% 就打平。輸了你還剩 8bb。這些籌碼不會進入底池。',
      '只算籌碼時，原解拿 AJo 跟注比棄牌多 0.01679bb。把 21bb 加回去，平均能拿回 21.01679bb。除以 58bb，等於分到約 36.24% 的底池，只比打平門檻高約 0.03%。',
      '換成 ATo 就只分得到約 35.07%，跟注比棄牌少 0.66010bb。你的 J 擋掉了三組 JJ，換成 T 只能擋 TT。LJ 拿 JJ 每次都推，拿 TT 卻只有四成多推。這兩張牌能擋掉的對子差了多少？',
    ],chart:chart('只算籌碼，跟完 21bb 能分回多少比例的底池？',()=>{
      const {cost,final}=price(ljChip);
      return [['打平',hurdle(ljChip)],...edge.map(h=>[h,percent((cost+win(ljChip,h))/final)])];
    },'用跟注比棄牌多贏的籌碼加回 21bb，除以最後的 58bb。跟完就攤牌，平手平分。')},
    {title:'同樣拿走三組對子，影響卻差了一倍以上',paragraphs:[
      '拿 AJo，你把對手會推的六組 JJ 減到三組。拿 ATo，你把六組 TT 減到三組，乘上 44.38% 的推牌比例，只少約 1.33 組。你換了一張 T，不只少擋了對子，遇到 JJ 時，中了 T 也還落後。',
      '那乾脆拿 JTs，同時擋這兩個對子呢？按對手的全下範圍估算，JTs 能分回約 38.21%。對手的 AQo 幾乎每次都推，AJo 對它估計只有約 26% 攤牌權益，JTs 反而有約 40%。你手上的兩張牌都有機會各自中一對反超。',
      '不過 JTs 面對 2bb 時，有 86.63% 只跟，先前加到 7bb 的只有約 0.53 組。知道 JTs 現在能跟，不表示四組全都走到了這一步。',
    ],chart:chart('只算籌碼，小盲第一次有多常加到 7bb？',hands(edge,h=>rate('od-8011-LJ-SB','R7',h)),
    '這時候大盲還沒棄牌。只看加到 7bb 的頻率，平跟開池和直接推的牌都不算。','raise')},
    {title:'小盲拿 JTs 和 77 每次都跟，跟注的組數就比 AJo 多嗎？',paragraphs:[
      'AJo 有十二組，49.27% 加到 7bb，約 5.91 組。拿這些牌去乘剛才的 60.71%，約有 3.59 組跟注全下。ATo 約 4.35 組走到這一步，卻全部棄牌。',
      '你拿 77 有 91.53% 先平跟，只有 8.47% 加到 7bb。即使這些 77 後來每次都願意跟注全下，算完也只有約半組。JTs 和 77 加起來，還不到 AJo 的三分之一。',
      '如果你坐回 LJ，拿 AQo 推到底，還要扣掉自己那張 A。它會擋到小盲四分之一的 AJo。JTs 和 77 在這裡都不受影響。',
    ],chart:chart('先加到 7bb 又跟到 28bb，小盲各有幾組？',hands(edge,h=>handCombos(ljChip,h,'C')),
    '先按 3bet 比例篩過，再乘上跟注全下的比例。還沒指定 LJ 拿哪兩張牌。','call',combos)},
    {title:'還差兩名進錢圈，先前那些跟注還在嗎？',paragraphs:[
      '現在把比賽換成千人賽剩 152 人。LJ 還有 28bb，你還有 36bb。他開到 2bb，你加到 7bb，大盲棄牌，他推 28bb。你一樣得補 21bb，跟注比例從約 63% 降到約 33%。',
      '這次拿 AJo、JTs 或 77，面對 2bb 都直接平跟了。看到跟注全下的牌裡找不到這三手，別以為是小盲第二次行動時才放棄了這三手。',
      '再看 ATo。兩桌都還有四組多加到 7bb，遇到 28bb 都棄。這手確實有機會改變跟注決定，結果兩次的打法一樣。',
    ],chart:chart('同樣補 21bb，小盲整個 3bet 範圍有多常跟注全下？',byStack(same,id=>rate(id,'C')),
    '分母是各桌已加到 7bb 的牌。別把缺少明細當成棄牌。例如泡沫前小盲拿 A4s 約 0.004 組加到 7bb，解庫沒有列出這麼少的 A4s 面對全下怎麼打。','call')},
    {title:'TT 和 AQs 兩次都跟，總共卻少了將近十組',paragraphs:[
      '只算籌碼時，TT 有約 5.84 組加到 7bb。泡沫前剩下 1.74% 這樣打，六組乘回去只有約 0.10 組。AQs 從四組全加，變成只有 1.93% 加，也只剩約 0.08 組。',
      '兩桌小盲拿 TT、AQs 都願意跟完。光這兩手，跟注全下的牌就從約 9.84 組變成 0.18 組。看到這裡，可以再挑一手反例嗎？',
      'KK 在兩桌都先加到 7bb，遇到推牌也都跟滿六組。還有 AKo，先加到 7bb 的部分反而從約 9.98 組變成十二組，兩次也都是全部跟完。',
    ],chart:chart('拿到這三手牌，小盲最後跟注全下的組數',both(same,['TT','AQs','KK'],(id,h)=>handCombos(id,h,'C')),
    '每一列裡，凡是先前加到 7bb 的牌都跟。只看最後這一次的跟注頻率，六列都會是 100%。','call',combos)},
    {title:'你能淘汰 LJ，為什麼還要小心？',paragraphs:[
      '兩家拿有效籌碼打光時，LJ 對你的風險溢價有 14.19%，你對他只有 4.94%。這是考慮名次獎金後，打光有效籌碼所需勝率比只算籌碼多出的部分。你輸了雖然還能打，卻會從 36bb 掉到 8bb。',
      '現在你先前已經投入 7bb，還有前注和大盲在底池。要決定最後 21bb 跟不跟，不能把 4.94 直接加在 36.21% 上。看同一次決定的獎金 EV，TT 和 AQs 跟注分別比棄牌多 0.84231 和 0.535。',
      'A2s 則是另一個例子。剛才 LJ 只加到 14bb，你拿這手牌還會推回去。他直接推 28bb，你就只剩跟注和棄牌兩條路。原解選擇棄牌，省下約 1.115 的獎金 EV。',
    ],chart:chart('泡沫前，小盲跟到 28bb 比棄牌多多少獎金 EV？',hands(['A2s','ATo','AQs','TT'],h=>win(ljJam,h)),
    '數字只在這次小盲的決定裡比較。要比較跟注所需的勝率，請看前面只算籌碼時的打平門檻。',null,ev)},
  ],
  rule:'比較兩桌跟注全下的範圍，先把原本能走到這一步的組數寫出來，再看誰真的從跟注改成棄牌。小盲只跟開池，大盲也棄牌，就輪不到開池者再加注。',
  transfer:'能不能從泡沫前的回應推論，小盲如果改拿 AJo 加到 7bb，一定要對 LJ 的全下棄牌？',
  resolution:'不能。小盲在這裡拿 AJo 每次都平跟開池。想知道偏離這個打法、先加到 7bb 再遇到全下的代價，還需要這條假設下的跟注和棄牌 EV。',
};

const lastQueen={
  id:'bubble-seven-last-queen',title:'跟 HJ 的全下少花半個大盲，AQo 卻從每次跟變成幾乎每次棄？',
  tags:[...tags,'Chip EV','HJ','38bb','AQo','AQs','AJo','TT','風險溢價','跟注全下'],
  ...line([hjJam,'AQo','A2s'],[hjChip,'AQo','TT'],['od-11617-LJ-SB','AQo']),focus:'AQo',holding:'AsQd',pressurePreset:pressure(3),
  intro:'千人賽剩 152 人。前面三家棄牌，38bb 的 HJ 開到 2bb，CO、BTN 都棄。你在小盲有 36bb，拿 A♠️Q🔷 加到 8bb，大盲棄牌。HJ 推到你全部的 36bb，底池 46bb。',
  question:'跟完只要拿回 28bb，就能在籌碼上打平。假如有人告訴你，對 HJ 這批推牌估計還有五成多的攤牌權益，你願意跟嗎？',
  feedback:'原解拿 AQo 有 99.96% 棄牌，換成 AQs 卻每次都跟。先把這次的價格和只算籌碼的那桌放在一起。你會發現，就連 HJ 的推牌範圍也變得比較好打。',
  sections:[
    {title:'兩桌跟完都爭 74bb，怎麼會有兩個價格？',paragraphs:[
      '先看 Chip EV。HJ 開到 2bb，小盲的 3bet 是 7.5bb。大盲棄牌後，HJ 推到有效的 36bb。加上大盲和前注各 1bb，底池有 45.5bb。你要再跟 28.5bb，最後是 74bb。',
      '換成泡沫前。小盲先加到 8bb，多放了 0.5bb，現在輪到你只要再跟 28bb。前面多放的已經在底池裡，所以這次跟注的價格比較低，整手牌打到底卻都得拿出 36bb。',
      'HJ 有 38bb，這手最多只能拿 36bb 跟你打。他輸了還能留 2bb，你輸了就出局。兩次決定都只剩跟注和棄牌。',
    ],chart:chart('只算籌碼，小盲現在跟注全下要分回多少才打平？',byStack(changed,hurdle),
    '前一桌用 28.5 除以 74，後一桌用 28 除以 74。第二個比例還沒算進名次獎金。')},
    {title:'先看同一手 AQ，前面選了什麼打法',paragraphs:[
      '你拿 AQo，兩桌都不是每次 3bet。只算籌碼時，56.72% 加到 7.5bb，其餘直接推。泡沫前，41.51% 加到 8bb，58.47% 只跟，還有極少數直接推。',
      '等 HJ 推回來，前一桌還有約 6.81 組 AQo，每次都跟。泡沫前剩下約 4.98 組，這裡只有 0.04% 跟，乘回去約 0.002 組。頻率這麼低，不值得刻意安排幾次跟注。',
      '換成 AQs，兩次都跟完，走到這裡的組數卻差得很遠。原本四組都加到 7.5bb，現在只有 15.35% 加到 8bb。能在泡沫前跟注全下的 AQs 約 0.61 組。',
    ],chart:chart('已經 3bet 的小盲，遇到 HJ 推回來有多常跟注？',both(changed,['AQo','AQs','AJo'],(id,h)=>rate(id,'C',h)),
    '只列兩桌都有跟棄明細的牌。只算籌碼時，77 約 0.0156 組加到 7.5bb，解庫沒有列出這一小部分遇到全下怎麼打，不能當成全部棄牌。','call')},
    {title:'你拿 A♠️Q🔷，對手推的牌反而更好贏',paragraphs:[
      '從 HJ 拿來開池的每一手牌算起，扣掉你拿的 A 和 Q，再乘上他碰到小盲加注後直接推的比例。假如只看兩家的底牌和五張公共牌，AQo 的估計攤牌權益從約 42% 提高到約 51%。',
      '先拿只算籌碼的結果核對一次。原解跟完比棄牌多 3.64686bb。把你跟的 28.5bb 加回去，除以 74bb，得到 43.44%。按兩家手牌估算是 42.47%，這裡差了將近 1%。',
      '這個估算沒有計入另外六家已經棄牌的資訊。你可以拿它找出哪一類對手變多、對你比較有利。要是只差一點就從跟注變成棄牌，最後還要看原解的 EV。',
    ],chart:chart('對 HJ 推到 36bb 的牌，小盲能分到幾成底池？',both(changed,['AQo','AQs','AJo'],equity),
    '兩桌都按兩家合法的底牌搭配估算。這裡只算攤牌權益，平手各半。')},
    {title:'同樣中 A，哪一桌比較常贏踢腳？',paragraphs:[
      '先看 HJ 的 A2s 到 A7s。你拿 A♠️，這六手各剩三種花色。只算籌碼，他用這些牌推回來的合計約 2.31 組。換成泡沫前，光是 A2s 和 A3s 就有六組，六手加起來約 15.41 組。',
      '拿 A♠️Q🔷 遇到 A❤️2❤️，翻牌 A☘️8🔷4♠️，兩家都有頂對，你靠 Q 領先。把所有牌面算進去，AQo 對 A2s 估計還能分回約 69%。換成對 AKo，卻只剩約 26%。',
      '另外，對手自己推 AQo 的組數變少了。原本每次拿到 TT 有約 89% 直接推，現在都跟到 8bb。前面多了你能壓制的 A，這裡又少了一批要跟你比大小的對子。',
    ],chart:chart('小盲拿 AQo，HJ 推回來的幾類手牌各有幾組？',()=>[
      ['A2s 到 A7s',['A2s','A3s','A4s','A5s','A6s','A7s']],['AQo',['AQo']],['TT、JJ',['TT','JJ']],
    ].flatMap(([label,types])=>changed.map((id,i)=>[label+(i?' 泡沫前':' 籌碼'),held(opponent(id,'AQo'),types)])),
    '已經扣掉小盲的一張 A 和一張 Q，再按各桌開池與全下的比例計算。','jam',combos)},
    {title:'超過五成了，怎麼還得棄牌？',paragraphs:[
      '假如你現在棄牌，手上還有 28bb。跟了贏，拿走 74bb。跟了輸，這場比賽就在泡沫期結束。名次獎金讓你失去這 28bb 的代價特別高。',
      '看兩家在這桌的風險溢價。兩人打光有效籌碼，計入名次獎金後，打平所需的勝率比只算籌碼時高多少？HJ 對小盲是 9.35%，小盲對 HJ 卻有 13.11%。兩人之中，只有你會在這一手出局。',
      '把 13.11 加在剛才的 37.84 上，看起來剛好在 51% 附近。可是那個溢價是從牌局開始的籌碼算起，沒有用你棄牌能保留 28bb 的局面重算。碰巧接近，還不能拿來當這次跟注的精確門檻。',
    ],chart:chart('泡沫前，同一對對手換邊看風險溢價',()=>[
      ['HJ 對小盲',premium(11617,3,6)],['小盲對 HJ',premium(11617,6,3)],
    ],'每列看前面那一家的風險。這裡用有效籌碼 36bb，HJ 多的 2bb 留在手上。',null,' 個百分點')},
    {title:'換成黑桃 Q，值得拿最後的 28bb 跟嗎？',paragraphs:[
      '拿 A♠️Q♠️，對 HJ 推的 A2s 到 A7s，留下的組數完全沒變。差別之一在於碰到 AKo。AQo 對它估計只有 25.51% 攤牌權益，換成 AQs 有 29.82%。對 JJ，估計權益也從約 43% 變成約 46%。',
      '回到這次決定的獎金 EV。AQo 跟注比棄牌少 0.03713，AQs 卻多 0.47629。換成 AJo，跟注要少 0.91576。三手都有機會贏對方的弱 A，代價卻很不一樣。接近打平時，收斂誤差可能影響少量的跟注，別把 AQo 的 0.04% 當成非做不可的混合。',
      '還有一個容易漏看的限制。只算籌碼和泡沫前，連小盲可以加注的尺寸都不同。兩桌對照能看出打法怎麼變，無法單獨算出只改獎金、保留 7.5bb 時會有多少 AQo 跟注。',
    ],chart:chart('你在小盲面對 36bb，跟注比棄牌多多少獎金 EV？',hands(['AJo','AQo','AQs','TT'],h=>win(hjJam,h)),
    '只列千人賽剩 152 人這桌。正數表示跟注較好，不能和前面只算籌碼的 bb 直接相減。',null,ev)},
    {title:'只讓 HJ 少推一手 A2s，誰受影響比較大？',paragraphs:[
      '把 A2s 的全下比例從 100% 拉到零，其他牌暫時不動。AQo 的估計權益從 50.88% 掉到 49.88%。AJo 從 47.31% 掉到 46.20%。對 TT 的影響反而不到 1%。',
      '恢復 A2s，改把原本全加到 16bb 的 AKs 調成每次直接推。小盲拿 AQo，估計權益降到 49.58%。這次你沒有少碰到踢腳比你小的牌，卻多碰到你中 A 還會輸的牌。',
      '如果對手只把部分 AKs 改成全下，你也可以把比例停在中間。先看哪一手的攤牌權益變得最多。這裡不會替對手重算其他牌怎麼打，也沒有重算獎金 EV。',
    ],jamShift:{id:hj,code:'R36',hero:['AQo','AQs','AJo','TT'],hands:['A2s','A7s','AKs','AA','TT']}},
  ],
  rule:'遇到全下，先算跟完能爭多少籌碼，再問棄牌能留下多少。對手可能推得更鬆，你也可能需要更高的勝率才值得冒出局的風險。',
  transfer:'同桌把開池者換成 28bb 的 LJ，你在小盲拿 AQo，還能照剛才的打法，遇到全下幾乎每次都棄牌嗎？',
  resolution:'泡沫前，LJ 開到 2bb 時，小盲拿 AQo 每次都只跟。你沒有先加到 7bb，這一手也不會由 LJ 對著你的 3bet 推回來。即使刻意改打法，這次輸了還會剩 8bb，價格和出局風險都得重算。',
};

const finalCalls=[ljCall,hjCall];
const openers=['LJ','HJ'];
const lastCall={
  id:'bubble-seven-last-call',title:'加了一半，小盲再推。LJ 還要拿 AJo 跟完 14bb 嗎？',
  tags:[...tags,'LJ','HJ','28bb','38bb','AJo','AKs','5bet','跟注全下'],
  focus:'AJo',holding:'AsJd',pressurePreset:{id:'t11617',hero:2,villain:6,pressureMetric:'rp'},
  nodeIds:[ljCall,hjCall,lj,hj,fourteen,sixteen,'od-11617-LJ-SB','od-11617-HJ-SB'],
  focusByNode:{[fourteen]:'A2s',[sixteen]:'76s','od-11617-LJ-SB':'A2s','od-11617-HJ-SB':'76s'},
  intro:'千人賽剩 152 人，還差兩名進錢圈。前面兩家棄牌，你在 LJ 有 28bb，拿 A♠️J🔷 開到 2bb。後面三家都棄，36bb 的小盲加到 7bb，大盲棄牌。你再加到 14bb，小盲推到 28bb。',
  question:'現在底池 44bb，你再拿 14bb 就能跟。前面已經放進去一半，這手還能棄嗎？換成 38bb 的 HJ，先加到 16bb 再面對 36bb，有什麼不同？',
  feedback:'兩次拿 AJo 都棄。LJ 跟注比棄牌少 0.48378 的獎金 EV，HJ 少 0.15636。想知道那 14bb 值不值得跟，再換兩手牌試試。LJ 拿 AQo 仍然每次都棄，拿 AJs 卻每次都跟。',
  sections:[
    {title:'兩桌算出來，LJ 跟注的價格更便宜',paragraphs:[
      '你在 LJ，底池裡有小盲的 28bb、你自己的 14bb，還有大盲和前注各 1bb。補完 14bb，最後是 58bb。按籌碼算，只要拿回約 24.14% 就能打平。',
      '換成 HJ。你一樣開到 2bb，小盲這次加到 8bb。大盲棄牌後，你加到 16bb，小盲推 36bb。你要再跟 20bb 爭 74bb。20 除以 74，約 27.03%。',
      '前一手你棄牌還能留下 14bb，跟了輸就出局。後一手棄牌剩 22bb，跟了輸還剩 2bb。贏的時候也別算錯。HJ 除了拿走 74bb 的底池，身後還有沒押進去的 2bb，下一手有 76bb。',
    ],chart:chart('只算籌碼，開池者還需要多少攤牌權益？',()=>finalCalls.map((id,i)=>[openers[i],hurdle(id)]),
    '兩桌對手都已經推到底。只算這一次要補的籌碼，還沒計入名次獎金。')},
    {title:'走到這一步的 AJo，到底有幾組？',paragraphs:[
      '在小盲推回來之前，LJ 和 HJ 都有十二組 AJo 開到 2bb。LJ 看到 7bb 就棄掉約 96%。HJ 看到 8bb 卻約有 84% 跟注，大多數的 AJo 都不必面對最後這一次全下。',
      '這次只挑先加到 14bb 或 16bb 的牌。LJ 拿 AJo 的 3.92% 這樣打，十二組乘回去約 0.47 組。HJ 有 6.09%，約 0.73 組。兩邊都不到一組，所以不必把這個決定當成拿到 AJo 時最常遇到的情況。',
      '不過，如果你打算用 A 擋住 AA，偶爾拿 AJo 再加一次，就得先知道小盲不肯棄牌時，自己怎麼收尾。',
    ],chart:chart('拿 AJo 開池，面對小盲的 3bet 有多常加到 14bb 或 16bb？',()=>[
      ['LJ 加到 14bb',rate(lj,'R14','AJo')],['HJ 加到 16bb',rate(hj,'R16','AJo')],
    ],'兩次都留了後手。平跟或直接推到底的部分都不算進來。','raise')},
    {title:'小盲拿 76s 推，對你的 AJo 有什麼影響？',paragraphs:[
      '先找兩次都很難贏的牌。你拿 A♠️J🔷，對手的 AKo 還剩九種不同花的搭配，AKs 還有三種。小盲兩次都常用 AK 推到底，加起來都接近十二組。',
      '再找比較能贏的牌。小盲遇到 LJ 的 14bb，拿 A2s、A3s、A6s 推的部分合計約 7.06 組。換成 HJ 的 16bb，這三手合計只剩約 5.11 組。小盲多了一些 TT、JJ，也多了約 2.47 組 54s 到 87s 的同花連張。',
      '你拿 AJo 對 76s 約有 59% 攤牌權益，對 A2s 卻有約 68%。同樣遇到一手比你弱的牌，遇到 76s，對方的兩張牌都可能中一對反超。遇到 A2s 兩家一起中 A，很多時候是你贏踢腳。',
    ],chart:chart('扣掉 AJo，小盲再推的這幾類牌有幾組？',()=>[
      ['AK',['AKo','AKs']],['TT、JJ',['TT','JJ']],['三手同花 A',['A2s','A3s','A6s']],['同花連張',['54s','65s','76s','87s']],
    ].flatMap(([label,types])=>finalCalls.map((id,i)=>[openers[i]+' 對 '+label,held(opponent(id,'AJo'),types)])),
    '每手先乘小盲 3bet 的頻率，再乘上他遇到 14bb 或 16bb 時推回去的頻率。只列出部分牌。','jam',combos)},
    {title:'兩次都能分回將近 38%，要不要跟？',paragraphs:[
      '把圖裡沒列到的 AA、KK、QQ 和其他牌都放回來。你在 LJ 的 AJo 估計能分到 37.87%。換成 HJ，約 37.52%。兩次的估計權益相差不到 0.5%。',
      '換成 AKs，對方的 AKo 從九種不同花的配法減到六種。就算真的碰上 AKo，你也有機會靠同花多贏一點。小盲拿 AKo，AJo 估計只有約 26% 權益，AKs 則有約 52%。',
      '只算籌碼，LJ 補 14bb 爭 58bb 需要 24.14%，HJ 補 20bb 爭 74bb 需要 27.03%。兩手牌在兩個位置都夠跟。可是現在輸贏的結果會影響你進不進得了錢圈。下一步要回到開池者棄牌能留下多少，再看原解的獎金 EV。',
    ],chart:chart('對小盲最後推回來的牌，開池者估計能分回多少底池？',()=>['AJo','AKs'].flatMap(h=>
      finalCalls.map((id,i)=>[openers[i]+' '+h,equity(id,h)])),
    '依雙方底牌的合法搭配估算，平手各半，未調整其他人的棄牌。')},
    {title:'小盲同樣願意拿弱 A 推，兩次都該跟注全下嗎？',paragraphs:[
      '先看原解。LJ 拿 AJo 每次都棄，留下 14bb。HJ 拿 AJo 也是每次都棄，留下 22bb。就算你知道小盲會拿 A2s 推，兩邊仍然都有足夠的強牌，讓你不想再拿 AJo 跟。',
      '比較這兩個位置的風險。LJ 對小盲的風險溢價是 14.19%，HJ 對小盲是 9.35%。這衡量兩家從原本的籌碼打光有效籌碼時，考慮名次獎金後額外需要的勝率。你已經再加過一次，現在棄牌能留多少、跟完能贏多少，都得另外算。',
      '如果手上是 AKs，兩次都跟。你中了 A，至少不會因為對手也有 AK 就輸踢腳。即使他拿的是 A2s、A3s，你也能留住這些踢腳比你小的牌來攤牌。',
    ],chart:chart('開池方加到 14bb 或 16bb，遇到全下，跟注比棄牌好多少？',()=>['AJo','AKs'].flatMap(h=>
      finalCalls.map((id,i)=>[openers[i]+' '+h,win(id,h)])),
    '兩列 LJ 都是補 14bb，兩列 HJ 都是補 20bb。用各自這一手的棄牌作基準，不要拿兩個位置的總獎金 EV 相減。',null,ev)},
    {title:'LJ 的 AQo 棄牌，AJs 卻可以跟，差在哪裡？',paragraphs:[
      '把 A♠️J🔷 換成 A♠️J♠️。對手推的 JJ 還是只有三組，QQ 約 4.83 組，AKo 也還是九組。對上九組 AKo，AJo 估計只有 25.9% 攤牌權益，換成 AJs 能提高到約 30%。對上 AA，估計也從約 8% 升到約 13%。',
      '再換成 A♠️Q🔷。你擋到 QQ，卻把剛才少掉的三組 JJ 放了回來。把小盲所有推牌算進去，AQo 的估計攤牌權益是 39.88%，AJs 有 41.19%。兩者只差約 1.31%，已經很接近。',
      '實際跟注的獎金 EV 一正一負。LJ 先加到 14bb 的牌裡，約 0.27 組 AJs 都會跟，約 3.75 組 AQo 卻都棄牌。連 ATs 也棄了，這一桌不能只記得同花 A 可以跟。',
    ],chart:chart('LJ 補 14bb 跟注全下，相對棄牌的獎金 EV',hands(['ATs','AJo','AJs','AQo'],h=>win(ljCall,h)),
    '原解裡四手都有一部分先加到 14bb。估計攤牌權益沒調整其他人棄掉的牌，臨界手要看跟注和棄牌本身的 EV。',null,ev)},
    {title:'HJ 可以留下 2bb，就能拿 A3o 或 K2s 跟嗎？',paragraphs:[
      'HJ 拿 A3o 加到 16bb 的約 2.71 組，碰上小盲推，全部棄。拿 K2s 的約 1.66 組也棄。你願意在還能逼對手棄牌時拿它加注，不等於面對全下也願意把籌碼放完。',
      '只看 K2s，對手推的牌裡有不少 AK。你的 K 會擋掉部分 AK，但真遇到時，中了 K 也容易輸踢腳。扣掉手牌估計還有約 28.97% 攤牌權益。按籌碼算，剛好比 27.03% 高一點，實際跟注卻比棄牌少了 2.16348 的獎金 EV。',
      '真能跟的牌裡，AA、KK 和 AKs 合計約 10.95 組，還有約 0.36 組 AKo。HJ 拿 AKo 遇到小盲加到 8bb 時，約 97% 早就推到 36bb 了。最後這約 0.36 組，來自當初只加到 16bb 的那一小部分。',
    ],chart:chart('HJ 加到 16bb 後，補完剩下 20bb 比棄牌好多少？',hands(['K2s','A3o','A9o','AJo','AKo'],h=>win(hjCall,h)),
    '跟注輸了還有 2bb，棄牌能留 22bb。多出那 2bb 可以保住比賽資格，不能免掉籌碼大幅減少的損失。',null,ev)},
  ],
  rule:'打算做非全下 4bet 時，先算一次對手推回來要再補多少。等你真的面對全下，重新比較棄牌能保留的籌碼和跟注後的輸贏。前面已經放了一半，另一半照樣可以留下。',
  transfer:'回到 LJ。你拿 AJo，看到小盲推了才棄牌，和一開始面對 7bb 就棄牌，差的是最後這 14bb 嗎？',
  resolution:'一開始棄牌會留下 26bb。你又加到 14bb，遇到全下才棄，剩 14bb。兩條路最後都棄牌，差的是中間多放的 12bb。如果想知道當初加到 14bb 的 EV，還得算進小盲直接棄牌和平跟的所有情況。',
};

export const sevenBlinds=[deuce,connector,lastJack,lastQueen,lastCall];
