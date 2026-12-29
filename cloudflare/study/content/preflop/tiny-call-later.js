import nodes from '../../data.js';
import {comboWeight,rate} from '../../third-weights.js';
import {callEV} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {matchPrice} from './cold-field-lines.js';
import {at,compare,implied,step,threshold} from './jam-small-evidence.js';
import {second,tiny} from './tiny-call-evidence.js';

// Condition on the shove and the first call. Unseen folds and players still
// to act are outside this count of legal two-opponent deals.
function either(first,hole,target){
  const weight=(id,code)=>{
    const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
    return h=>comboWeight(h,n.hands[h],i);
  };
  const left=weight(first.jam,'RAI'),right=weight(first.id,'C');
  const keep=read=>h=>target.test(h)?read(h):0;
  const total=pairedMass(hole,left,right);
  const a=pairedMass(hole,keep(left),right),b=pairedMass(hole,left,keep(right));
  const both=pairedMass(hole,keep(left),keep(right));
  return [a,b,both,a+b-both].map(x=>percent(x/total));
}

function follow(d,caller,seat='BTN'){
  return {...at('UTG+1',[d],seat)[0],id:'tiny-'+d+'-'+caller+'-call-'+seat};
}

const [lj,hj,cutoff,button]=second(2);
const afterLJ=follow(2,'LJ'),afterCO=follow(2,'CO'),immediate=follow(2,'LJ','HJ');
const first=[lj,cutoff];
const costs=(actors)=>actors.map(([label,s])=>[label,threshold(s)]);
const shares=caller=>['UTG+1',caller,'兩家都有','至少一家'];
const bigAces=/^A[KQJT3-9]/;
const highPair=/^([AKQJT6-9])\1$/;
const biggerFour=/^([AKQJT5-9])\1$/;

const evRows=(spots,hands)=>spots.flatMap(([label,s])=>hands.map(h=>[label+' '+h,callEV(s.id,h)]));
const inFront=tiny('third-ace','As2d',[afterLJ,afterCO,immediate,button,lj,cutoff,hj],['65s','33','A2s','多人池'],{
  pushed:'KQo',focusByNode:{[lj.id]:'A5o',[cutoff.id]:'A5o'},
  title:'LJ 先跟 2bb，BTN 的 65s 突然值得跟，A2o 卻不行了',
  intro:'全桌各有 2bb。UTG 棄牌，UTG+1 直接推，LJ 跟，HJ 和 CO 都棄牌。你在 BTN 拿 A♠️2🔷。前面還沒有人跟時，這手每次都跟。現在底池多了 2bb，你卻要把牌棄掉。',
  question:'改拿 6♠️5♠️，前面只有 UTG+1 推時你幾乎都棄。現在多了 LJ 的 2bb，你願意跟嗎？',
  feedback:'這次四組都跟。你一直坐在 BTN，身後還是兩個盲位。只換了 LJ 的行動，這兩手牌就各自換了打法。',
  sections:[
    step('多一家放進 2bb，先把門檻降下來',[
      'UTG+1 推，中間三家棄牌。輪到 BTN，你跟 2bb，如果兩盲都棄牌，底池有 6.5bb，打平要分到 30.77%。',
      'LJ 已經跟了，還是你在 BTN 決定。假設兩盲都棄牌，底池現在有 8.5bb，跟注只需要分回 23.53%。改成 CO 先跟，或把你移到 LJ 後面的 HJ，後面都棄牌的話，也是同樣的價格。',
      '全桌各有 2bb，任何人選跟注都已經打光。沒有誰能再加注把你趕走。你要擔心的是，這一次至少有兩手牌要贏，還可能有更多人加入。',
    ],'UTG+1 推 2bb，如果後面都棄牌，跟注打平需要分到多少？',()=>costs([
      ['BTN 第一家跟',button],['LJ 跟，BTN',afterLJ],['CO 跟，BTN',afterCO],['LJ 跟，HJ',immediate],
    ]),'所有位置都要補 2bb。有人先跟的三種情況，都是三人攤牌才可直接用這個門檻。','%'),
    step('前面多一家跟注，A2o 和 65s 的跟注 EV 往相反方向變化',[
      'LJ、HJ、CO 都棄牌，A2o 跟注多賺 0.044bb，65s 少賺 0.071bb。LJ 已經跟了，A2o 就少賺 0.272bb，65s 卻多賺 0.066bb。看見底池多了 2bb，兩手卻要往相反方向調整。',
      '假如是 LJ、HJ 棄牌，CO 跟了這 2bb，A2o 跟注少賺 0.265bb，65s 多賺 0.037bb。兩次 BTN 整體跟注都約 29%，比前面沒人跟的 38.17% 少，卻會把原本幾乎全棄的 65s 加進來。',
    ],'UTG+1 推 2bb，換第一個跟注的人，看 BTN 跟注相對棄牌的 EV',
    ()=>evRows([['沒人跟',button],['LJ 跟',afterLJ],['CO 跟',afterCO]],['A2o','65s']),
    '最前面兩列只有 UTG+1 全下，後面四列你都要面對兩家。'),
    step('CO 比 LJ 多跟二十七組不同花 A',[
      '你拿 A♠️2🔷，先只看第一個跟注的人。他拿 A3o、A4o、A5o 或 A6o，原本各十二組，扣掉你手裡的 A♠️ 都還有九組。',
      'LJ 四手裡只跟 A5o。CO 卻全跟，三十六組比九組，多出二十七組。假設 UTG+1 拿 K♠️Q❤️ 推，你原本 A high 暫時領先。CO 要是拿 A☘️6♠️ 跟注，中一張 A 未必幫得上你。',
    ],'扣掉 A2o，LJ 和 CO 各會先跟幾組？',()=>compare(first,['A3o','A4o','A5o','A6o'],(s,h)=>
      versus(s.id,'A2o','C').kept.find(x=>x.name===h)?.w??0),
    '各自看前面還沒人跟時的決定。只扣你的 A 和 2，還沒扣 UTG+1 的兩張牌。',' 組','call'),
    step('至少一家拿到更大的 Ax，怎麼算才不會重複？',[
      '先固定 A♠️2🔷，把 UTG+1 全下的底牌與 LJ 跟注的底牌配成一對。兩家不可以同時拿 A☘️。所有合法配法再按 UTG+1 推的頻率和 LJ 跟的頻率加權。',
      '專看 A3 到 AK，包含同花和不同花，不算 AA。估計 UTG+1 有約 28.15%，LJ 有約 27.27%，其中兩家都有的約 6.03%。加起來再扣掉這一次重複，至少一家有約 49.39%。',
      '換成 CO 先跟，至少一家有的比例約 51.06%。多了二十七組不同花 A，最後只提高約 1.67%，因為 CO 也多跟別的牌，還有些組合會用到 UTG+1 手上的 A。',
    ],'BTN 拿 A2o，估計前面兩家有 A3 到 AK 的機率',()=>first.flatMap(s=>
      either(s,'As2d',bigAces).map((x,i)=>[s.seat+' 跟，'+shares(s.seat)[i],x])),
    '分母是兩家底牌不衝突、按各自推和跟的頻率加權的全部配法。未使用棄牌資訊，也還沒發給盲位。','%'),
    step('拿 65s，比較想看到誰先跟？',[
      '換你拿 6♠️5♠️。對手有 66 或更大的口袋對，你就算配到一對 6 也還不夠。照剛才的方法配對，LJ 跟時，估計兩家至少一人有這些口袋對約 22.28%。CO 跟時約 20.53%。',
      '換 4♠️4☘️，改數 55 以上，CO 跟的那桌仍比較少碰到。可是兩手的實際跟注 EV 都是 LJ 跟時較高。44 跟 LJ 多賺 0.121bb，跟 CO 多賺 0.061bb。只挑出大口袋對，解釋不了兩人整個範圍的差異。',
    ],'BTN 拿 65s 或 44，前面兩家至少一人拿指定口袋對的估計機率',
    ()=>[['6s5s','66 以上',highPair],['4s4c','55 以上',biggerFour]].flatMap(([hole,label,target])=>
      first.map(s=>[s.seat+' 跟，'+label,either(s,hole,target)[3]])),
    '前兩列你拿 65s，後兩列你拿 44。各自先扣掉手上的牌，再把推牌和跟注的組合配對。','%'),
    step('LJ 一跟，HJ 連 33 都跟進來',[
      '坐到 HJ，身後還有 CO、BTN 和兩盲。LJ 棄牌時你拿 33，跟注少賺 0.011bb。LJ 跟了以後，這次跟注反而多賺 0.028bb。65s 也從幾乎打平，變成多賺 0.11bb。',
      'A8o 卻從多賺 0.223bb 變少賺 0.08bb。如果 HJ 和 CO 都棄，到了 BTN，A8o 又能多賺 0.041bb。這次拿 33 跟，卻少賺 0.032bb。',
    ],'同樣 UTG+1 推 2bb，LJ 跟不跟，HJ 再跟相對棄牌的 EV',
    ()=>evRows([['LJ 棄',hj],['LJ 跟',immediate]],['33','65s','A8o']),
    'LJ 跟注那一列，後面都棄牌才會三人爭 8.5bb。'),
    step('身後四家還沒動，A2s 也能跟',[
      'LJ 已跟，換到 HJ 拿 A♠️2🔷，跟一次少賺 0.352bb。改成 A♠️2♠️，跟一次多賺 0.164bb。兩手擋住一樣多的 A，但 A2s 有多一條靠兩張底牌補同花的路。',
      '例如 UTG+1 拿 K❤️Q🔷，LJ 拿 A☘️7❤️。公共牌是 A🔷7♠️3♠️ 9☘️ 8♠️。你拿不同花，中一對 A 還輸給 LJ 的兩對。換成同花就能拿整池。這是刻意把 A2o 也放進去比較攤牌，實戰原解會先棄掉 A2o。',
    ],'前面已經有一家跟，換位置比較 A2o 和 A2s 跟注相對棄牌的 EV',
    ()=>evRows([['LJ 跟，HJ',immediate],['LJ 跟，BTN',afterLJ],['CO 跟，BTN',afterCO]],['A2o','A2s']),
    '三次都是 A2s 跟注賺，A2o 跟注虧。'),
  ],
  rule:'多一家跟，價格會變好，卻也多一手要贏。身後人數相同，留意哪些牌因為踢腳小而棄，哪些同花連張反而值得跟。',
  transfer:'把 65s 降一級，LJ 跟了，輪到 HJ 的你拿 5♠️4♠️，也能跟嗎？',
  resolution:'跟注多賺 0.069bb，幾乎每次都跟。LJ 沒跟，54s 在 HJ 跟注少賺 0.046bb，反而幾乎全棄。',
});


const [, ,sevenCO,sevenButton]=second(7),sevenAfter=follow(7,'CO');
const beforeAfter=[['CO 棄',sevenButton],['CO 跟',sevenAfter]];
const queen=tiny('third-queen','QcJc',[sevenAfter,sevenButton,sevenCO],['44','A9o','KJs','多人池'],{
  pushed:'KQo',focusByNode:{[sevenCO.id]:'44'},
  title:'7bb，CO 一跟，BTN 拿 QJs 少賺多少？換成 A9o 呢？',
  intro:'UTG+1 推 7bb，LJ、HJ 棄牌，CO 跟注。全桌都有 7bb，你在 BTN 拿 Q☘️J☘️。前面沒人跟時，這手每次都跟。現在原解改成四組都棄。',
  question:'如果 CO 跟了你還是跟，QJs 和 A9o 哪一手代價更大？',
  feedback:'CO 已經跟了。此刻跟注和棄牌比，QJs 只少賺 0.009bb，A9o 卻少賺 1.49bb。前一手接近打平，先找出後一手面臨的問題。',
  sections:[
    step('兩個盲位都棄牌，你能爭多少？',[
      '全桌各有 7bb。UTG+1 推，沒人先跟，BTN 補 7bb，兩盲都棄牌，最後是 16.5bb。打平要約 42.42%。',
      'CO 先跟，輪到 BTN 要放的一樣是 7bb，若兩盲棄牌，現在底池有 23.5bb，打平只要約 29.79%。兩張牌配到一對，有時能贏一家，卻贏不了兩家。',
    ],'UTG+1 推 7bb，兩盲都棄牌時 BTN 跟注的打平門檻',
    ()=>costs([['CO 棄，單挑',sevenButton],['CO 跟，三人池',sevenAfter]]),
    '門檻是你要分到的底池份額。CO 已經跟了 7bb，輪到你也要拿出全部籌碼。','%'),
    step('QJs 在 CO、BTN 和多一個對手時',[
      '還沒有人跟注，先輪到 CO 拿 QJs。跟注和棄牌的 EV 顯示相同，原解跟 5.5%，約 0.22 組。CO 棄牌後，輪到 BTN 拿 QJs，四組全跟，多賺 0.028bb。',
      '改成 CO 跟了 7bb，BTN 手上的四組 QJs 就都棄掉。跟注相對棄牌只從多賺 0.028bb 到少賺 0.009bb。CO 是否跟注，會讓你的跟注 EV 相差 0.037bb。兩次你都坐在 BTN，後面一樣剩兩盲。',
    ],'從 CO 先決定到 BTN 面對兩家，QJs 跟注相對棄牌的 EV',
    ()=>evRows([['輪到 CO',sevenCO],['CO 棄，BTN',sevenButton],['CO 跟，BTN',sevenAfter]],['QJs']),
    '這三次都要投入 7bb，跟注就已經全下。'),
    step('兩家裡有人拿 AQ、KQ、AJ 或 KJ 的機率',[
      '固定你拿 Q☘️J☘️。遇到 AQ 或 KQ，你配到一對 Q 可能還落後。遇到 AJ 或 KJ，配到 J 又有同樣的問題。這四種都算同花和不同花。',
      '先配好兩家能同時拿到的牌，每種配法乘上 UTG+1 全下和 CO 跟注的頻率。估計 UTG+1 拿這批牌的比例約 16.6%，CO 約 23.92%。其中兩家都有的約 3.52%，只能算一次。至少有一家的機會約 37%。',
      '只算這四種牌會漏掉 AA、KK 這些本來就領先你的口袋對。反過來說，即使對手拿 AQ，你也可能靠一對 J、順子或同花反超。遇到這批牌的比例和你最後輸掉底池的機率是兩回事。',
    ],'BTN 拿 QJs，前面兩家各有多常拿 AQ、KQ、AJ 或 KJ？',
    ()=>either(sevenCO,'QcJc',/^[AK][QJ]/).map((x,i)=>[shares('CO')[i],x]),
    '只看不重複用牌的兩家配法，略過其餘人的棄牌資訊和身後兩盲。各列先算再四捨五入。','%'),
    step('換成 A9o、44、55 或 66，要提防什麼？',[
      '拿 A♠️9❤️，假設 UTG+1 和 CO 至少一人有 AT、AJ、AQ 或 AK，當你只中一對 A，就容易輸在踢腳。按兩人的實際推牌和跟注估計，遇上其中一手約有 42.59%。',
      '換成小口袋對，先算至少一家拿更大的口袋對。44 會有接近一半的機會遇到。換 55，約 45.26%。66 還有 40.24%。兩家都拿更大的口袋對，也只算一次。',
      '拿 44 撞上 55 和拿 A9o 撞上 AT 不一樣。兩個百分比算的是發生機率，遇到之後還能靠哪些牌反超，要分開看。',
    ],'CO 已跟，估計 UTG+1 或 CO 至少一家有你擔心的牌',
    ()=>[['As9h','A9o 對 AT 到 AK',/^A[KQJT]/],['4s4c','44 對 55 以上',biggerFour],
      ['5s5c','55 對 66 以上',highPair],['6s6c','66 對 77 以上',/^([AKQJT7-9])\1$/]].map(([hole,label,filter])=>
      [label,either(sevenCO,hole,filter)[3]]),
    '第一列數大踢腳，後三列數更大的口袋對。你的兩張牌每次不同，兩家能拿到的組合也會改變。','%'),
    step('把 9 提高到 J，哪一手才敢跟兩家？',[
      'CO 棄牌時，BTN 拿 A9o 跟注多賺 0.422bb，ATo 和 AJo 各多賺超過 1bb。CO 一跟，這三手只剩 AJo 值得跟，ATo 跟一次都還要少賺 0.575bb。',
      'CO 第一個跟時，A9o、ATo、AJo 都會跟。你拿 AJo，扣掉手上的 A，A9o 和 ATo 各剩九組，都比你踢腳小。你拿 A9o，換成 ATo 和 AJo 各剩九組，兩批都能壓制你。這裡只數 CO 還可能拿到的牌，未扣 UTG+1 的兩張。',
      '跟注一次相對棄牌，A9o 從多賺 0.422bb 到少賺 1.49bb，整整差了 1.912bb。和 QJs 那 0.037bb 的變動相比，這一手更值得練。',
    ],'CO 棄牌或跟注以後，BTN 拿三手不同花 A 跟注相對棄牌的 EV',
    ()=>evRows(beforeAfter,['A9o','ATo','AJo']),'先比較同一手，再看後三列。只有 AJo 在後三列裡仍有正 EV。'),
    step('口袋對要到 66，才能在 BTN 跟進去',[
      '前面是 CO 棄牌，44 跟注多賺 0.179bb。現在 CO 跟了，44 卻少賺 0.592bb。55 還少賺 0.233bb。輪到 66，跟注才多賺 0.2bb。',
      'CO 拿 44、55、66 都會先跟。你自己有 66，CO 最多有一組 66，卻有六組 44 和六組 55。你改拿 44，這兩批比你小的口袋對都沒了，CO 的 33 和 22 又都不跟。',
    ],'UTG+1 推、CO 跟，BTN 的口袋對跟注相對棄牌的 EV',()=>compare([sevenAfter],['44','55','66','77']),
    '整體看，BTN 面對前面兩家只跟約 8.6%，CO 棄牌時則跟約 14.33%。'),
    step('回到 QJs，把 Q 或 J 換成 K',[
      '把 Q☘️ 換成 K☘️。KJs 對 CO 的 QJs 有大踢腳優勢，不過 CO 原本就只跟 5.5% 的 QJs。扣掉 J☘️，剩三組乘上 5.5%，只有約 0.165 組。不能把 KJs 跟注多賺的 0.161bb 都解釋成剛好壓制 QJs。',
      '如果把 J☘️ 換成 K♠️，你拿到的是 KQo，這次跟注少賺 0.27bb。單看 K 和 Q 比 J 大，會漏掉你把同花改成不同花了。',
    ],'BTN 三手大牌遇到 CO 棄牌或先跟，跟注相對棄牌的 EV',
    ()=>evRows(beforeAfter,['KQo','KJs','QJs']),'CO 已跟的三手裡，KJs 值得跟，QJs 接近打平，KQo 棄牌。'),
  ],
  rule:'有人先跟時，先比跟注的價格，再把他願意先跟的牌放回去。哪些牌遇到兩家時會損失一整個大盲，比哪手剛好從全跟變全棄更值得記。',
  transfer:'把開頭的 A9o 換成同花，CO 跟了，BTN 可以跟嗎？',
  resolution:'A9s 比 A9o 好了 0.992bb，跟注仍少賺 0.498bb，該棄。CO 如果棄牌，A9s 跟注反而多賺 0.971bb。',
});

const depths=[2,7],small=depths.map(d=>follow(d,'BTN','SB')),big=depths.map(d=>follow(d,'BTN','BB'));
const buttonPair=depths.map(d=>second(d)[3]);

// After BTN has called, BB's response on file only applies if SB folds.
// Leave both possible BB actions after a small-blind call in the same bucket.
function blindOutcomes(i,hole){
  const weight=(s,fold)=>{
    const n=nodes[s.id],j=n.actions.findIndex(a=>a.code==='F');
    return h=>fold?comboWeight(h,n.hands[h],j):n.hands[h].reach;
  };
  const pair=(f,g)=>pairedMass(hole,weight(small[i],f),weight(big[i],g));
  const all=pair(false,false),pass=pair(true,false),both=pair(true,true);
  return [all-pass,pass-both,both].map(m=>percent(m/all));
}
const replies=depths.flatMap((_,i)=>[small[i],big[i]]);
const waiting=tiny('both-blinds','Ac9h',[buttonPair[0],...replies,buttonPair[1]],['44','QJs','A9s','72o','多人池'],{
  pushed:'AKo',
  title:'BTN 跟了 2bb，真的有機會跟 UTG+1 單挑嗎？',
  intro:'全桌各有 2bb，UTG 棄牌，UTG+1 直接全下，LJ 到 CO 都棄。你在 BTN 拿 A☘️9❤️ 跟注。小盲有時會棄牌，大盲如果也棄，你和 UTG+1 就能單挑。這個底池有多常真的只剩你們？',
  question:'如果你事後知道 UTG+1 拿的是 A♠️K🔷，可以怎麼把兩盲願意跟的牌一起算進來？',
  feedback:'先算小盲會不會跟。小盲棄了，再看大盲。固定這四張底牌試算，2bb 這桌幾乎一定還有人加入。換到 7bb，估計約四次有三次可以單挑。',
  sections:[
    step('你和 UTG+1 都放完了，兩盲卻不用再補這麼多',[
      '兩人各出 2bb，連同大小盲和前注現在有 6.5bb。小盲只需補 1.5bb。大盲若棄牌，三個人爭 8bb。換成小盲棄牌，大盲只要補 1bb 爭 7.5bb。',
      '全桌改成各有 7bb，你跟完，底池有 16.5bb。小盲補 6.5bb，如果大盲棄牌，底池是 23bb。小盲先棄牌，則輪到大盲補 6bb 爭 22.5bb。',
      '如果兩盲都跟呢？四家各出一樣多，加 1bb 前注。兩桌分別有 9bb 和 29bb。兩筆盲注已經包含在各自跟到的金額裡，不要多算一次。',
    ],'UTG+1 推、BTN 跟，兩個盲位各要再補多少？若只有這一家跟，最後底池多大？',
    ()=>replies.flatMap(s=>{
      const {cost,pot}=matchPrice(s.id),label=s.depth+' '+s.seat;
      return [[label+' 補',cost],[label+' 底池',pot]];
    }),'小盲的底池是假設大盲之後會棄牌。大盲這兩列則是小盲已經棄牌。'),
    step('看見小盲棄牌，大盲還會棄嗎？',[
      '2bb 時，小盲面對兩家約跟 74.26%。如果小盲棄牌，大盲約跟 99.93%。只要小盲先跟就已經是多人池。只有小盲棄牌，才需要接著問大盲棄不棄。',
      '換成 7bb，小盲只跟約 11.16%。在小盲棄牌以後，大盲約跟 18.1%。這些數字各有自己的分母。它們也還沒扣掉你手上的 A 和 9。',
    ],'UTG+1 推、BTN 跟，輪到小盲或小盲棄後的大盲，各有多常跟注？',
    ()=>replies.map(s=>[s.depth+' '+s.seat,rate(s.id,'C')]),
    '前兩列 2bb，後兩列 7bb。大盲兩列都沒有算進小盲已經跟注的情況。','%','call'),
    step('攤開你和 UTG+1 的牌，把這兩個盲位一起算',[
      '假設 UTG+1 拿 A♠️K🔷，你拿 A☘️9❤️，兩桌都是對手推、你跟。這四張先拿走，大小盲能拿的牌要兩兩配好，不能共用同一張底牌。暫時不利用其他四家棄牌透露的資訊。',
      '先把小盲會跟的部分算進多人池，不管大盲接下來怎麼選。再用小盲棄牌的頻率，乘上大盲這時跟注或棄牌的頻率。三種情況都用相同的合法配法當分母。',
      '2bb 時，估計小盲跟約 70.82%，小盲棄、大盲跟約 29.16%，兩家都棄只剩約 0.02%。換到 7bb，兩盲都棄約 76.7%。這是特地固定兩副底牌的試算。實戰你看不到對手的 A 和 K。',
    ],'固定 UTG+1 拿 A♠️K🔷、BTN 拿 A☘️9❤️，跟注以後有多常只剩兩人？',
    ()=>depths.flatMap((d,i)=>blindOutcomes(i,'AsKdAc9h').map((v,j)=>[d+'bb '+['小盲跟','小盲棄，大盲跟','兩盲全棄'][j],v])),
    '只要小盲跟，三人池和四人池都算在第一列。試算用實際行動頻率，不是重新求解。','%',['call','call','fold','call','call','fold']),
    step('先收起剛才攤開的牌，連 72o 都能跟嗎？',[
      '回到 2bb，這次用原解看每一家當下的決定，兩盲都不知道另外兩人的底牌。小盲拿 72o 補 1.5bb 少賺 0.351bb，棄牌。換成 32o 也棄。小盲還得把後面大盲可能跟的情況算進去。',
      '小盲棄了，大盲拿 72o，補 1bb 就能跟兩家爭 7.5bb，打平只要 13.33%。跟注多賺 0.261bb，反推平均分到約 16.81%。這已經是 169 種起手牌裡跟注優勢最小的一手。',
      '原解留了一點極低頻棄牌，沒有必要刻意模仿。實戰可以先把這個特定情況簡化成大盲每手都跟。別拿去套小盲也跟了的另一個底池。',
    ],'2bb，小盲和小盲棄牌後的大盲，各拿兩手不同花小牌跟注相對棄牌的 EV',
    ()=>compare([small[0],big[0]],['72o','32o']),
    '小盲和大盲各自從輪到自己那一刻算。只有大盲跟完就能確定最後底池。'),
    step('到了 7bb，換 44、A9s 和 ATo',[
      'BTN 已跟 7bb，小盲拿 44 再跟少賺 0.138bb。A9s 和 ATo 也棄，分別少賺 0.009bb 和 0.038bb。A9s 非常接近打平，細小差距還可能受收斂誤差影響。',
      '如果小盲棄牌，大盲卻三手都跟。44、A9s、ATo 跟一次各能多賺 0.306bb、0.406bb、0.433bb。你在 BTN 拿這三手會不會跟，還得看自己是否能像大盲一樣結束翻前行動。',
    ],'7bb，兩個盲位跟注相對棄牌的 EV',()=>compare([small[1],big[1]],['44','A9s','ATo']),
    '兩次都已經有 UTG+1 全下和 BTN 跟注。'),
    step('最後一家才有辦法這樣反推權益',[
      '大盲已經放了 1bb，還要補 6bb。拿 33 跟注多賺 0.025bb，把 6bb 加回去，平均分到 6.025bb。用 6.025 除以最後的 22.5，約有 26.78% 權益，只略高過打平的 26.67%。換 22 就不足了。',
      'A9o 和 A9s 分別約有 24.56% 和 28.47%。換成 QJs 有約 30.12%。最後一張圖要用到的 A9o，連大盲都只能棄。',
      '小盲就算已經知道跟注 EV，也不能用同樣方法一律除以 23bb。大盲可能跟，最後會有兩種大小不同的底池。',
    ],'7bb，小盲棄牌後，從大盲的跟注 EV 反推三人攤牌權益',
    ()=>compare([big[1]],['22','33','44','A9o','A9s','QJs'],implied),
    '每一列用跟注相對棄牌的 EV 加回 6bb，除以 22.5bb。包含平分時能拿回的部分。','%'),
    step('同一手 A9o，為什麼 BTN 反而比盲位更願意跟？',[
      'UTG+1 推 7bb，還沒有人跟，BTN 拿 A9o 跟注多賺 0.422bb。小盲雖然可以少補半個大盲，卻要多贏過已經跟了的 BTN，拿 A9o 跟注少賺 0.95bb。小盲棄牌後，大盲也少賺 0.474bb。',
      '把全桌換成 2bb，三個位置都願意跟。大盲拿 A9o 甚至比棄牌多賺 1.539bb。你坐 BTN 做決定，先看兩盲要補多少。只要其中一家很可能跟，再拿單挑門檻估算就容易出錯。',
    ],'UTG+1 推，第一個跟的 BTN 和後面兩盲拿 A9o 跟注相對棄牌的 EV',
    ()=>compare(depths.flatMap((_,i)=>[buttonPair[i],small[i],big[i]]),['A9o']),
    'BTN 是第一個跟注的人。盲位都看過 BTN 跟注。這裡每列各自拿 A9o，沒有指定 UTG+1 的底牌。'),
  ],
  rule:'BTN 跟完全下，先問兩盲還要補多少。估單挑機率要算小盲先棄，大盲也棄。要從跟注 EV 反推攤牌權益，先確定最後底池只有一種大小。',
  transfer:'每人 7bb，UTG+1 推，BTN 跟，小盲棄牌。你在大盲拿 J♠️8♠️，可以跟嗎？',
  resolution:'跟注多賺 0.015bb，值得跟。若換到小盲，身後的大盲還沒動，跟注卻少賺 0.375bb。',
});

export const tinyLater=[inFront,queen,waiting];
