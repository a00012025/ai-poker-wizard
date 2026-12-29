import nodes from '../../data.js';
import icm from '../../icm.json' with {type:'json'};
import {gap,handCombos,handEV,pct} from '../../frequency.js';
import {classes,ranks} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {pair} from '../../pressure.js';
import {opponentGroup} from '../core/bubble-charts.js';
import {equityWithout,percent} from '../core/defence-ranges.js';
import {subset} from './range-slice.js';

const phases=[180,160,152];
const wide={180:'k10204',160:'k11996',152:'k11969',8:'k17128'};
const close={180:'k10088',160:'k11964',152:'k11943',8:'k17138'};
const regular=prefix=>{
  const {stage,stacks}=nodes[prefix+'-BTN'];
  return icm.find(t=>t.stage===stage&&t.field===1000&&t.stacks.every((v,i)=>v===stacks[i]));
};
const match=(prefix,...spots)=>spots.flatMap(spot=>[prefix+'-'+spot,regular(prefix).id+'-'+spot]);
const history=(group,...spots)=>phases.slice().reverse().flatMap(n=>match(group[n],...spots));
const risk=(prefix,hero,villain)=>+(100*pair(regular(prefix),hero,villain).rp).toFixed(2);
const rate=(id,code,hand)=>pct(id,a=>a.code===code,hand);
const entry=id=>pct(id,a=>a.code!=='F');
const paired=(prefix,spot,code,hand,label=hand)=>match(prefix,spot).reverse().map((key,i)=>
  [[i?'PKO':'ICM',label].filter(Boolean).join(' '),rate(key,code,hand)]);
function showdown(prefix,spot,code,hand){
  const group=opposition(nodes[prefix+'-'+spot],hand).find(g=>g.code===code);
  return 100*group.eq;
}
const shovePrecision=seat=>Object.keys(nodes[wide[152]+'-'+seat].hands).length===169
  ?'兩桌都有 169 種手牌各自的推牌頻率。'
  :'一般賽有 169 種手牌各自的推牌頻率。PKO 缺少明細的牌，按每 5% 一格的範圍圖估算。';
const bubble=['翻前','ICM','PKO','非對稱碼量','泡沫'];
const final=['翻前','ICM','PKO','非對稱碼量','決賽桌'];
const ev=' GTOW EV';

// src.study.bunching.simulate: k11969 UTG through BTN handFrequency(F),
// SB handFrequency(R10). For each BB hand enumerate C(48,5) boards per
// holding, then 200 × 125000 draws (seed 20261223, checked with 20261224
// and direct=True 20261225). Repeat restricting SB to AQo, track_hits=True.
// Percentages before and after conditioning, independent of the solver EV.
const blindFolds=[['22',47.83,44.24],['JTs',46.19,46.12]];

function higherCards(){
  const hands=['TT','QQ'].map(hero=>[hero,opponentGroup(close[180]+'-BB-BTN',hero,'R8')]);
  return [['大對子',2],['兩張高牌',3]].flatMap(([label,size])=>hands.map(([hero,range])=>{
    // The second rank of an unpaired hand is always the lower one.
    const higher=classes.filter(h=>h.length===size&&ranks.indexOf(h[1])<ranks.indexOf(hero[0]));
    return [hero+' 對'+label,subset(range,higher).share];
  }));
}

function pairsAgainstNines(){
  const call=opponentGroup(wide[8]+'-BB-BTN-jam','99','C');
  const shove=opponentGroup(wide[8]+'-BB-BTN','99','R15');
  return [['22～88',['22','33','44','55','66','77','88']],['TT 以上',['TT','JJ','QQ','KK','AA']]]
    .flatMap(([label,hands])=>[['跟注全下 '+label,subset(call,hands).share],['反推 '+label,subset(shove,hands).share]]);
}

export const knockoutCourse=[
  {
    id:'ko-bubble-open',title:'越靠近錢圈，BTN 入池越多，小盲怎麼反而越少？',
    tags:[...bubble,'BTN','SB','20bb','10bb','開池','Q9o'],focus:'Q9o',
    replayFrom:wide[180]+'-BTN',nodeIds:history(wide,'BTN','SB'),
    bountyStudy:{id:'k11969-BTN',metric:'jam',hand:'Q9o'},
    pressurePreset:{track:'far',remaining:152,hero:6,villain:7},
    intro:'千人賞金賽，剩 180、160、152 人。三桌的 BTN 都有 20bb，SB 10bb，BB 15bb。前面都沒人入池。平常從 BTN 移到 SB，少過一家，還能便宜 limp，應該能玩更多牌吧？',
    question:'從 BTN 換到小盲，碼量也從 20bb 變成 10bb。還沒行動的人裡，各有幾家能淘汰自己？',
    feedback:'BTN 跟大盲單挑打光，輸了還有 5bb。小盲如果跟同一個大盲打光，輸了就出局。接下來先數有幾手牌願意入池，再分開看是用哪個尺寸進去。',
    sections:[
      {title:'BTN 後面的兩家都比自己短',paragraphs:[
        '從 BTN 看，兩個盲位都是有機會拿到賞金的對象。BTN 可以開到 2bb，也能直接打到有效 15bb。兩種加注都算入池，分母是前面五家棄牌後，輪到 BTN 的全部手牌。',
        '三個時點都保留這八家的碼量，別桌的籌碼和各家賞金會變。例如大盲頭上的賞金，解庫折算依序約為 2.75、2.48、2.38bb。它沒有跟著 BTN 的入池率增加。這些是賞金的換算值，並沒有多出對應的籌碼讓大盲下注。'
      ],chart:{
        label:'PKO，BTN 拿 20bb 第一家入池的比例',unit:'%',colors:'raise',
        rows:phases.map(n=>[n+' 人',entry(wide[n]+'-BTN')]),
        insight:'從 160 人到 152 人，BTN 又多玩約 13%。把兩個尺寸拆開，開池從約 35% 到 43%，推也從約 18% 到 23%。新增的牌兩邊都有。'
      }},
      {title:'BTN 棄牌了，換 SB 來偷盲',paragraphs:[
        '小盲跟大盲單挑，不管怎麼贏，對手至少都還有 5bb。大盲卻能淘汰小盲。這組原解裡，非盲位不能率先 limp，小盲可以補半個大盲，等大盲表態。把 limp、開池、全下都算進來。',
        '換到同桌碼量的一般賽，BTN 也從約 45% 增到 76%，SB 從約 67% 降到 49%。沒有賞金也有這個現象。兩種賽制連同一階段的別桌碼量都不同，直接相減難以看出賞金的作用。先留在一般賽，算兩個位置各自打光的代價。'
      ],chart:{
        label:'PKO，SB 拿 10bb 第一家入池的比例，含 limp',unit:'%',colors:null,
        rows:phases.map(n=>[n+' 人',entry(wide[n]+'-SB')]),
        insight:'剩 180 人時，小盲比 BTN 多玩約 12%。到了 160 人，兩邊就已經反過來。剩 152 人時，小盲反而少玩約 25%。'
      }},
      {title:'同樣對上大盲，誰比較怕輸？',paragraphs:[
        '一般賽的風險溢價（RP），指兩家等額輸贏、先不算盲注和死錢時，打平需要的勝率比五成多多少。固定對手是 BB，分別從 BTN 和 SB 的角度算。',
        '剩 152 人，SB 在這個試算裡需要接近七成勝率才打平。但主動推還能靠大盲棄牌贏錢，limp 也不一定會打光。這張圖用來分辨誰更需要保住籌碼。到了賞金賽，還要重看兩家帶入池的牌，不能沿用一般賽的門檻。'
      ],chart:{
        label:'一般賽，各自與 BB 打光的風險溢價',unit:' 個百分點',colors:null,
        rows:[['BTN',5],['SB',6]].flatMap(([seat,i])=>[180,152].map(n=>[seat+' '+n,risk(wide[n],i,7)])),
        insight:'同樣面對 15bb 的大盲，剩 180 人時，BTN 和小盲的風險溢價分別是 9.16% 和 9.71%。到剩 152 人時，小盲的風險溢價已是 BTN 的三倍多。'
      }},
      {title:'Q9o 不推了，要改成棄牌嗎？',paragraphs:[
        '回到 PKO，固定手上的 Q9o。從 160 人到 152 人，BTN 都能開到 2bb 或打到 15bb，SB 都能 limp、開到 2.25bb 或推 10bb。這次只追蹤各自直接推的比例。',
        '剩 152 人，讓大盲拿 QJo 或 QJs。面對 BTN 推 15bb，QJo 全部棄牌，QJs 只有 48.8% 會跟注全下。換成 SB 推 10bb，兩手卻每次都跟注。拿 Q9o 最希望讓對手棄掉的，就是這些一起中 Q、踢腳還贏你的牌。',
        'SB 把 Q9o 改成開池還有另一層考量。這桌有 95.3% 開到 2.25bb，BB 拿 JTs 會有約三分之二推回來。若大盲加注，小盲還能選擇要不要賭上最後 7.75bb。自己先推 10bb，這個選擇就交給對方了。',
        '再看這些變化值多少。剩 152 人，BTN 推比開到 2bb 多 0.00037。小盲推比開到 2.25bb 少 0.00219。這是各自和同一節點的另一個選項比較，沿用 GTO Wizard 的錦標賽 EV 單位。兩手都接近打平，沒必要把混合比例當成精確的分界。'
      ],chart:{
        label:'PKO 拿 Q9o，BTN 推到 15bb、SB 推 10bb 的頻率',unit:'%',colors:'jam',
        rows:[['BTN','R15'],['SB','R10']].flatMap(([seat,code])=>[160,152].map(n=>[seat+' '+n,rate(wide[n]+'-'+seat,code,'Q9o')])),
        insight:'BTN 從完全不推到約四次推三次，SB 卻從約八成半推到幾乎不推。小盲在剩 152 人時仍有約 95% 開到 2.25bb，Q9o 只是換了尺寸。'
      }},
      {title:'拿 QJo，攤牌比較常贏的那桌反而要棄牌？',paragraphs:[
        '還剩 152 人，換你坐大盲。BTN 推到 15bb，小盲棄牌。你拿 QJo，扣掉自己擋住的組合，對 BTN 的全下範圍約有 54% 權益。換成小盲推 10bb，只剩約 46%。面對前者你全部棄牌，面對後者每次都跟注。',
        '對 BTN 要再拿 14bb 去分 31.5bb，光算籌碼需要 44.4%。你贏了，對方還有 5bb，一毛賞金也拿不到。輸了，自己連錢圈都等不到。這是即使攤牌超過五成，仍然得考慮棄牌的情況。',
        '對小盲只要補 9bb 去分 21bb。你輸了還有 5bb，贏了則能領折合約 1.59bb 的賞金。假設籌碼等值又不平手，打平門檻只要約 39.9%。真正的跟注 EV 還得看名次獎金。',
        '試著換成 QJs。對 BTN 約有 56% 權益，已經有將近一半願意跟注全下。對小盲，連 QJo 都能跟注全下，更不用說這手同花牌。回到開池方，就能理解同樣拿 Q9o，誰更有機會靠全下逼走較大的 Q。'
      ],chart:chart('大盲拿 QJ，面對兩種全下的估計攤牌權益',()=>['QJo','QJs'].flatMap(h=>
        [['BTN','R15'],['SB','R10']].map(([seat,code])=>[h+' 對 '+seat,+showdown(wide[152],seat,code,h).toFixed(2)])),
        '兩個位置都按各自 169 種手牌的全下頻率加權，扣除大盲擋住的組合。平手各得一半，先不計其他人棄掉的牌。')},
    ],
    transfer:'換成 K5o，剩 152 人時小盲也只要把全下改成開池嗎？',
    resolution:'小盲約 68% 直接棄牌，只有約 32% 開到 2.25bb。這手開池已經和棄牌打平，直接推卻比棄牌少了 0.04416。Q9o 和 K5o 都不太推，後者還得再判斷值不值得入池。',
    rule:'先數有幾家能淘汰自己，再把 limp、開池、直接推拆開看。看到一手牌不推了，接著確認它是換了尺寸，還是連底池也不進。'
  },
  {
    id:'ko-button-fourbet',title:'BTN 遇到 8bb 的 3bet，TT 推、QQ 加到 16bb，KK 卻平跟？',
    tags:[...bubble,'BTN','BB','32bb','3bet','4bet','TT','QQ','KK'],focus:'TT',
    nodeIds:match(close[180],'BTN-BB3','BTN','BB-BTN'),
    bountyStudy:{id:'k10088-BTN-BB3',metric:'jam',hand:'TT'},
    intro:'千人賽剩 180 人。BTN 32bb 開到 2bb，SB 棄牌，BB 34bb 加到 8bb。兩組解都能再補 6bb 跟注、加到 16bb 或推 32bb。先把 TT、QQ、KK 三手牌攤開，看看有賞金時，誰最想現在打光。',
    question:'大盲願意多拿哪些牌加到 8bb？',
    feedback:'BTN 和大盲打光，贏了大盲還有 2bb。大盲贏了卻能淘汰 BTN。要知道這個差別會不會影響 TT，第一步先看大盲的 3bet 範圍裡有沒有多出 TT 領先的牌。',
    sections:[
      {title:'大盲的 99 跑到哪裡去了？',paragraphs:[
        '一般賽 BB 約有 12.3% 加到 8bb，賞金賽約 16%。同桌八家的碼量都對得上，別桌的籌碼卻不同。要判斷 TT 怎麼回應，先看這個 8bb 裡多了哪些口袋對。直接推 32bb 的牌另外算，因為 BTN 已經不能再加注了。',
        '假設兩家剛好各拿一個口袋對。BTN 手上的 TT 沒有擋到任何一組 99，BB 原本有六組 99 幾乎全在平跟，現在約六組都進了 3bet。另外，BB 的 AJs 也從純跟變成加到 8bb。前者被 TT 壓得很死，後者卻有兩張高牌可以反超。'
      ],chart:{
        label:'BB 面對 2bb，拿 99 或 TT 加到 8bb 的比例',unit:'%',colors:'raise',
        rows:['99','TT'].flatMap(h=>paired(close[180],'BB-BTN','R8',h)),
        insight:'一般賽大盲拿 TT，只有約四分之一會加到 8bb。換成 PKO，TT 每次都加到 8bb，99 也有約 99.6% 選這個尺寸。'
      }},
      {title:'BTN 平跟要面對幾張高牌？',paragraphs:[
        '假設 BTN 只跟，翻牌底池 17.5bb，雙方有效後手 24bb。拿 TT 最怕看到 J、Q、K、A。只扣掉自己的兩張牌，翻牌至少出現一張高牌的機率是 1 − 34 × 33 × 32 ÷（50 × 49 × 48），約 69%。換成 QQ，只有 K 和 A 算高牌，機率降到約 41%。',
        '先不指定翻牌。按合法花色和公牌抽樣，平手算一半，大盲的 AJs 對 TT 約有 46% 權益，對 QQ 卻只剩約 32%。假設大盲拿 A♠️J♠️，翻牌 J🔷8❤️3☘️。TT 已經落後，QQ 卻有機會向頂對收費。若翻前全下能讓大盲棄掉 AJs，TT 就不用冒這個風險，QQ 卻可能少賺。大盲願不願意棄，還要另外確認。',
        '先確認走到 8bb 的牌。BB 拿 KQo 都平跟，AQo 卻全部加到 8bb。假設 BTN 拿 TT 推，不能再把十二組 KQo 算成可能打走的兩張高牌。至於 AQo，一旦對方願意跟到底，還是要和兩張高牌比大小。',
        `扣掉 BTN 的底牌，把大盲 169 種手牌各自加到 8bb 的頻率乘回剩下的組合。假設不再下注，平手各分一半，估計 TT 能分到 ${showdown(close[180],'BB-BTN','R8','TT').toFixed(2)}% 的底池，QQ 有 ${showdown(close[180],'BB-BTN','R8','QQ').toFixed(2)}%。如果 BTN 推到 32bb，大盲還得再補 24bb，輸了剩 2bb。要算被跟注時的勝率，還要再篩一次哪些牌願意跟這 24bb。`
      ],chart:{
        label:'BTN 面對 8bb，直接 4bet jam 到 32bb 的比例',unit:'%',colors:'jam',
        rows:['TT','QQ'].flatMap(h=>paired(close[180],'BTN-BB3','R32',h)),
        insight:'PKO 的 TT 幾乎每次都推，QQ 一次也不推。上一段的高牌機率只看兩張底牌，還沒代入大盲的範圍。要衡量放棄平跟的代價，直接查這個節點的 EV。'
      }},
      {title:'從 TT 一格一格往上比',paragraphs:[
        '先把跟注當成基準。正數代表推進去比較賺，負數代表跟注比較賺。這裡所有數值都取自同一個 PKO 節點，沒有把兩種賽制的 EV 相減。',
        'AA 如果直接推，遇到大盲棄牌只能拿下眼前的底池。平跟以後，大盲就算沒中對，還是可能再下注。TT 也能從對手的詐唬多拿價值，但讓兩張高牌看翻牌的代價更高。',
        'KK 跟 QQ 呢？拿 QQ，大盲加到 8bb 的牌裡還有 16 組 AK、8 組 AQ。改拿 KK，剛好反過來，剩 8 組 AK，卻多到 16 組 AQ。你手上兩張 K 沒有拿走任何一張 Q。',
        '假設你平跟，翻牌 Q❤️8🔷3☘️。你拿 KK 是超對，扣掉翻牌這張 Q，大盲還能拿十二組 AQ。你拿 QQ 是暗三條，只剩四組 AQ。兩手都領先，你拿 KK 時，大盲可能拿到的 AQ 卻是你拿 QQ 時的三倍。這十二組和四組都還沒算他翻牌會不會跟注。',
        '原解 KK 幾乎全部跟注，跟比推多約 0.045，比加到 16bb 多 0.01626。這張翻牌說明平跟能留下什麼機會。要拆出平跟多賺的金額有多少來自 AQ，還得知道大盲遇到回加會怎麼打。'
      ],chart:{
        label:'PKO 的 BTN，推 32bb 減掉跟到 8bb 的 EV',unit:ev,colors:null,
        rows:['TT','JJ','QQ','KK','AA'].map(h=>[h,gap('k10088-BTN-BB3',h,'R32','C')]),
        insight:'KK 開始是跟比推好。值得停一下的是 QQ，推明明還比平跟多賺一點，怎麼一次也沒推？還有一個尺寸沒放進來。'
      }},
      {title:'QQ 回加到 16bb，被跟後還有多少空間？',paragraphs:[
        'BB 補 8bb 跟到 16bb，底池變成 33.5bb，BTN 只剩 16bb。翻牌只需要不到半池就能打光。如果大盲願意跟到 16bb 的牌比願意跟 32bb 的牌多，QQ 可以一面留住較弱的牌，一面把底池做到足夠大。',
        '大盲能直接推回來，也可能用強牌平跟。想知道這兩種回應各貢獻多少，要看後面兩條線各自的範圍。眼前能確認的是加到 16bb 比推多 0.01151，比平跟多 0.02068。'
      ],chart:{
        label:'PKO 的 BTN 拿 QQ，三種繼續方式的 EV',unit:ev,colors:['call','raise','jam'],
        rows:[['跟到 8bb','C'],['加到 16bb','R16'],['推 32bb','R32']].map(([name,code])=>[name,handEV('k10088-BTN-BB3','QQ',code)]),
        insight:'三個選項裡，回加到 16bb 最賺。跟 TT 的差別在於，QQ 可以用小尺寸把底池造大，還有機會讓一部分高張留下來。'
      }},
      {title:'同一手 AJs，為什麼 TT 比 QQ 更想把它趕走？',paragraphs:[
        '前面算的 69% 和 41%，看的是翻牌會不會出現高牌。翻牌出一張 J，大盲拿 AJs 和 AQo，對 TT 的意義完全不同。現在把問題換成，大盲加到 8bb 的時候，手上有多少牌兩張都比你的口袋對大？',
        '拿 TT 時，AJ、AQ、AK、KQ、KJ、QJ 都有兩個點數可以反超。不過大盲拿 KJ 全部跟注，KQ 也只有同花的會加到 8bb。六種牌按實際加注比例算，合計約 47 組。換成 QQ，只剩 AK 符合，總共 16 組。至於已經領先你的大對子，另外算。',
        '這裡要分清楚兩種風險。遇到更大的口袋對，推下去多半還是要跟它打。遇到 AJs，TT 只要能讓它棄牌，就省去被 A 或 J 反超的風險。對 QQ 而言，AJs 只剩 A 一張高牌。如果大盲只中一對 J，QQ 反而有機會向他收費。對手愈常拿這類牌 3bet 後棄牌，TT 用全下保護自己的理由就愈充分。',
        '介於兩手之間的 JJ 約八成推，其餘加到 16bb。兩種加注只差 0.00001 GTOW EV，平跟卻少了約 0.084。實戰先把 JJ 放進加注範圍，比記住兩個尺寸各占幾成重要。'
      ],chart:chart('大盲加到 8bb 的範圍裡，這兩類牌各占多少？',higherCards,
        'TT 面對兩張高牌的比例接近四分之一，QQ 還不到一成。要估計推下去能讓多少牌棄牌，接著還得看這些高牌有多少會棄牌。')}
    ],
    transfer:'那 JJ 跟 TT 一樣，只能選全下嗎？',
    resolution:'JJ 約八成推、兩成加到 16bb。這兩個加注的 EV 只差 0.00001，平跟卻少了約 0.084。先抓出 JJ 想加注，實戰上比精準分配兩個尺寸重要。',
    rule:'面對 3bet，先查對手多放進哪些較弱的牌。再算 4bet 到 16bb 被跟後，後手還有幾倍底池。最後比較平跟、4bet 到 16bb 和全下的收益。'
  },
  {
    id:'ko-cutoff',title:'HJ 身後比 CO 多一家，怎麼還能開兩倍多的牌？',
    tags:[...bubble,'HJ','CO','BB','38bb','24bb','開池','98s','A2s'],focus:'98s',
    nodeIds:[...history(close,'CO','HJ'),...match(close[152],'BB-CO','BB-HJ')],
    bountyStudy:{id:'k11943-CO',metric:'raise',hand:'98s'},
    pressurePreset:{track:'near',remaining:152,hero:4,villain:7},
    intro:'千人 PKO，八個位置從 UTG 到 BB 分別是 22、26、28、38、24、32、36、34bb。從 HJ 往後一席到 CO，身後少一位對手，自己卻也從 38bb 變成 24bb。剩 152 人時，HJ 的開池率反而是 CO 的兩倍多。',
    question:'HJ 多面對的那位對手，有能力淘汰 HJ 嗎？',
    feedback:'HJ 38bb，後面四家全都比他短。換到 CO 24bb，後面三家每一家都比他深。先比較同一個 2bb 開池尺寸，看看越靠近泡沫，哪一邊願意多冒險。',
    sections:[
      {title:'從 180 人看到 152 人',paragraphs:[
        '先各看一個位置。剩 180 人時，HJ 約開 37%，CO 約開 25%。剩 160 人，HJ 到了約 40%，CO 卻降到約 22%。把剩 152 人這一桌也加進來，差距有縮小嗎？',
        '三個階段都固定這桌八人的籌碼，別桌的短碼分布和每個人的賞金會變。有一點容易弄反。CO 這裡的開池頻率，是前四家都棄牌才計算的。HJ 開得多會減少 CO 輪到第一家入池的機會，卻不能拿來解釋為什麼輪到了還少開。'
      ],chart:{
        label:'PKO，棄牌到你，開到 2bb 的比例',unit:'%',colors:'raise',
        rows:['HJ','CO'].flatMap(seat=>[180,152].map(n=>[seat+' '+n,rate(close[n]+'-'+seat,'R2')])),
        insight:'剩 152 人時，HJ 大約開 43%，CO 約 20%。兩個位置的差距從約 12% 擴大到 22%。'
      }},
      {title:'假設最後只剩大盲願意跟你打光',paragraphs:[
        'HJ 和 BB 打光，HJ 輸了還有 4bb。CO 對 BB 就沒有這 4bb 可以留。先看沒有賞金的一般賽，用風險溢價（RP）衡量等額輸贏時，打平所需的勝率比 50% 高多少。',
        '同樣剩 152 人，一般賽 HJ 開約 39%，CO 約 20%。就算沒有賞金，位置優勢也不足以讓 CO 追上。回到 PKO，HJ 贏了還能領 BB 的賞金，CO 則要擔心自己成為賞金。即使都剩 152 人，其他桌也有不同的籌碼分布。圖中的風險溢價只能用來比較一般賽這兩個位置，套不到 PKO 的開池決定上。'
      ],chart:{
        label:'一般賽，開池方與 BB 打光的風險溢價',unit:' 個百分點',colors:null,
        rows:[['HJ',3],['CO',4]].flatMap(([seat,i])=>[180,152].map(n=>[seat+' '+n,risk(close[n],i,7)])),
        insight:'從剩 180 人到 152 人，HJ 對 BB 的風險溢價從約 10% 降到 7%，CO 卻從約 13% 升到 15%。同樣跟 BB 打光，兩家輸了以後的處境很不一樣。'
      }},
      {title:'CO 兩種賽制都開兩成，牌也差不多嗎？',paragraphs:[
        '固定剩 152 人。A2s 有一張 A，能擋掉部分 AA、AK。98s 沒有這個好處，但開到 2bb 被跟，可以靠中對、順子或同花繼續。先各拿四組，看看有多少組真的開池。',
        'PKO 的 98s 開池比棄牌多 0.00308，A2s 開池卻比棄牌少 0.00009，後者接近求解精度。不能因為看見 A2s 只開四成，就推論它一定比 98s 差很多。再往下一格看 87s，開池只剩約 0.3%，開池 EV 也只比棄牌少 0.00119。'
      ],chart:{
        label:'剩 152 人，CO 拿 98s 和 A2s 開到 2bb 的頻率',unit:'%',colors:'raise',
        rows:['98s','A2s'].flatMap(h=>paired(close[152],'CO','R2',h)),
        insight:'98s 從約兩組增加到四組，A2s 從約四組縮到不足兩組。合起來仍接近六組，但打到翻牌後，能在哪些牌面成為強牌已經不同。'
      }},
      {title:'大盲知道 CO 只開兩成，還敢推嗎？',paragraphs:[
        'CO 開 2bb，BTN 和 SB 棄牌。BB 有 34bb，可以跟、加到 6bb 或推有效 24bb。BB 就算輸掉也有 10bb。拿 JTs 平跟只需補 1bb，推卻能讓一些領先它的高張直接棄牌。兩條路各有好處。',
        'PKO 的 JTs 推比跟多 0.02879。換成 98s，推卻比跟少 0.07908。假設 CO 拿 99 跟注全下，JTs 有兩張高牌能反超，98s 拿到的 9 反而和對方重疊，連中一對 9 都會讓對手變成暗三條。要算這項差異的實際貢獻，還得知道 CO 會拿多少 99 跟注全下。'
      ],chart:{
        label:'CO 開到 2bb，BB 面對同一個價格推到 24bb 的比例',unit:'%',colors:'jam',
        rows:['JTs','98s'].flatMap(h=>paired(close[152],'BB-CO','R24',h)),
        insight:'兩桌的 98s 都只跟。JTs 卻從幾乎都跟變成幾乎全部直接推。對 CO 來說，開池頻率雖然差不多，等在後面的反擊已經換了一批牌。'
      }},
      {title:'HJ 開得更寬，BB 的 JTs 怎麼反而不推了？',paragraphs:[
        '同樣開到 2bb，HJ 開了約 43%。他拿這麼多牌開池，遇到反推會不會也更常棄牌？大盲的 JTs 卻從對 CO 幾乎全部直接推，換成對 HJ 全部跟注。對 HJ 平跟比推多 0.02374。要看懂這個反差，先把推成功和被跟注各算一次。',
        '指定一手兩個位置都會開池的牌 KJo。JTs 擋掉一張 J，兩邊各剩九組。假設遇到全下都棄牌，大盲推走其中任何一組，拿下的都是桌上這 4.5bb。推得更大，這筆收入也不會多。',
        '再假設被跟注時兩邊都有 35% 勝率，只算籌碼。對 CO 多推 23bb，被跟注後分 49.5bb，平均拿回約 17.3bb，少了 5.7bb。對 HJ 卻要多推 33bb，分 69.5bb，平均少 8.7bb。兩個 35% 只是為了看清楚多冒了多少風險。',
        '回到這桌 PKO，打贏 CO 能拿賞金，輸了還有 10bb。對 HJ 則換成自己有出局風險。至於少冒點險的選項，兩邊都能跟注 1bb 看翻牌。比較全下時要把這條路一起算進來。'
      ],chart:chart('PKO，BB 推到有效籌碼減去平跟的 EV',()=>['JTs','98s'].flatMap(h=>
        [['HJ','R34'],['CO','R24']].map(([seat,code])=>[h+' 對 '+seat,gap(close[152]+'-BB-'+seat,h,code,'C')])),
        'JTs 有一桌值得放棄便宜的平跟。98s 兩桌都保留平跟，對短碼 CO 推反而比對 HJ 推更吃虧。光看碼量，猜不到哪一手會換打法。','jam',ev,2)},
    ],
    transfer:'如果在剩 152 人時拿到 44，從 HJ 換到 CO，還要照開嗎？',
    resolution:'這組 PKO 的 HJ 100% 開池，CO 全部棄牌。各自和棄牌比，HJ 開池多 0.08044，CO 開池少 0.01733。兩個位置面對的反擊和有效籌碼都不同，不能把這個差異全歸給賞金。',
    rule:'判斷能不能把前一個位置的範圍搬過來，先排出後面每一家的碼量。遇到全下誰能活下來，常比少過一家更值得先看。'
  },
  {
    id:'ko-bubble-ace',title:'BB 拿不到 BTN 的賞金，A5s 為什麼從全部棄牌變成每次都跟注？',
    tags:[...bubble,'BTN','BB','15bb','跟注全下','A5s','66'],focus:'A5s',
    nodeIds:[...match(wide[152],'BB-BTN-jam','BTN'),...match(wide[160],'BB-BTN-jam'),...match(wide[180],'BB-BTN-jam')],
    bountyStudy:{id:'k11969-BB-BTN-jam',metric:'call',hand:'A5s'},
    pressurePreset:{track:'far',remaining:152,hero:7,villain:5},
    intro:'千人賽剩 152 人，BTN 20bb 直接推有效 15bb，SB 10bb 棄牌。BB 剩 15bb，拿 A5s。一般賽每次都棄牌，換成 PKO 卻每次都跟注全下。大盲贏了，BTN 明明還有 5bb。',
    question:'如果把 BTN 頭上的賞金加進底池，會發生什麼錯誤？',
    feedback:'這手不管跑出哪五張牌，BB 都不會淘汰 BTN。解庫把 BTN 賞金折成約 3.17bb，這筆折算值不在底池裡。要解釋防守變寬，得另找原因。',
    sections:[
      {title:'大盲面對的是相同的 15bb 嗎？',paragraphs:[
        '兩桌都是大盲補 14bb，跟完底池 31.5bb。只算籌碼，需要約 44.4% 勝率。一般賽的風險溢價（RP）則是從 BB 看 BTN，在等額輸贏下所需勝率比五成多多少。剩 152 人時是 17.55%，提醒我們輸掉這手的代價很高。',
        '實際上大盲已經投入 1bb，底池裡也有小盲和前注。RP 對應的等額輸贏假設不符合眼前的價格，不能把 17.55 直接加在 44.4 上面。換成賞金賽，獎金結構還會再變一次。'
      ],chart:{
        label:'剩 152 人，BTN 推有效 15bb，SB 棄牌後 BB 的跟注全下比例',unit:'%',colors:'call',
        rows:paired(wide[152],'BB-BTN-jam','C'),
        insight:'大盲跟注全下的頻率從約 11% 升到約 16%。有一種可能是 BTN 換了全下範圍，讓 A5s 比原本更有勝算。這可以直接拿兩段範圍來驗證。'
      }},
      {title:'把 A5s 放進兩段全下範圍',paragraphs:[
        '一般賽 BTN 約 36% 推到 15bb，PKO 約 23%。假設 BB 拿 A♠️5♠️，BTN 原本六組 AA 剩三組，四組 AKs 剩三組。可是回到這桌 PKO，AA、AKs 都開到 2bb。大盲已經看到 15bb 全下，剛才移除的四組強牌，實際上一組都不在裡面。',
        '改查真的會推的牌。BTN 拿 22 到 55 都推，66 卻全部開池。大盲拿 A5s 會擋掉三組 55，換 A2s 則擋掉三組 22。碰上沒被擋到的 33 或 44，A5s 還有兩張高牌能反超，A2s 單中一張 2 卻不夠。',
        `把所有推牌都算回去，扣掉底牌後依各組合推牌頻率加權。對上 PKO 的 BTN，A5s 的估計勝率是 ${showdown(wide[152],'BTN','R15','A5s').toFixed(2)}%，A2s 則是 ${showdown(wide[152],'BTN','R15','A2s').toFixed(2)}%。這兩手都拿走一張 A，第二張牌擋到誰、能贏誰，才讓它們在這裡拉開距離。`,
        shovePrecision('BTN')+'單挑模擬沒有還原前面幾家棄牌帶走的牌，也沒計入輸掉就會出局的代價。要判斷能不能跟注全下，還得回到原解看獎金 EV。'
      ],chart:{
        label:'估計 BB 的 A5s 對 BTN 直接推到 15bb 的攤牌勝率',unit:'%',colors:null,
        rows:[['ICM',regular(wide[152]).id],['PKO',wide[152]]].map(([mode,prefix])=>[mode,+showdown(prefix,'BTN','R15','A5s').toFixed(1)]),
        insight:'換到 PKO，重建的勝率反而略低。至少在這個估計裡，找不到「BTN 推得比較弱，所以 A5s 更適合跟注全下」的證據。'
      }},
      {title:'同樣能贏一半以上，為什麼有一桌該棄牌？',paragraphs:[
        '關鍵在於，攤牌勝率告訴我們有多少機會贏籌碼，沒有告訴我們贏和輸對獎金 EV 的影響。一般賽 A5s 跟注比棄牌少 0.17833。PKO 的當下沒有賞金可以領，但贏了可以帶著 31.5bb 繼續比賽，輸了就失去之後參與淘汰的機會。',
        '同樣剩 152 人，這桌八家籌碼相同，別桌卻有差。拿到 31.5bb 之後，還有多少人比自己短、能爭取哪些獎金，也得分開看。可以比各自該跟還是棄牌，不能把兩桌的 EV 相減，說多出來的數字就是未來賞金的價值。'
      ],chart:{
        label:'只看 PKO，BB 跟注 15bb 全下 的 EV 減掉棄牌 EV',unit:ev,colors:'call',
        rows:['A2s','A4s','A5s'].map(h=>[h,gap('k11969-BB-BTN-jam',h,'C','F')]),
        insight:'A4s 和 A5s 已經能跟注全下，A2s 卻還要棄牌。即使三手都能擋一部分強 A，也都有機會湊成 A2345，還是不能把所有小同花 A 放在一起打。'
      }},
      {title:'跟注全下的範圍多了 A5s，66 就更適合跟注全下了嗎？',paragraphs:[
        '一樣面對 BTN 推到 15bb，換大盲拿 66。對方若拿兩張高牌，兩個點數都有機會中對反超你。換成 22 到 55，他要中暗三條，則只剩兩張同點數的牌。比你大一級的 77 呢？一般賽 BTN 拿 77 約 27% 會推，PKO 卻每次都開到 2bb。只有在後一桌，看到 BTN 先推就能排除 77。',
        '輪到大盲決定。PKO 拿 55 跟注比棄牌少 0.26171，拿 77 卻多 0.25181。夾在中間的 66 有將近六成跟注，但跟注的 EV 只比棄牌多 0.00058，接近求解精度。對手如果少推一些比 66 小的口袋對，這一格就值得優先重估。'
      ],chart:{
        label:'剩 152 人，BB 面對 BTN 推到 15bb，拿 66 和 77 跟注全下的頻率',unit:'%',colors:'call',
        rows:['66','77'].flatMap(h=>paired(wide[152],'BB-BTN-jam','C',h)),
        insight:'一般賽拿 66、77 都棄牌，拿 88 才會跟注全下。PKO 拿 77 每次都跟注全下，拿 66 有時也會跟注全下。兩種賽制都沒有當場領賞金的機會，口袋對的跟注全下分界仍移了兩格。'
      }},
      {title:'如果 BTN 不再拿小對子推，A5s 也得跟著降低跟注全下頻率嗎？',paragraphs:[
        '先把 BTN 的 22 到 55 拿掉，其他牌的推牌頻率全部保留。大盲拿 66，這四種小對子各有六組，共 24 組。攤牌打這一段大約有 81% 勝率。移掉這些對手，剩下的當然更難打。',
        '換 A5s，手裡有一張 5，對手的 55 剩三組。面對這 21 組小對子，A5s 估計只有約 47% 勝率，比打整段推牌的 57% 還低。少碰到這些牌，這次反而是好事。',
        '圖裡兩手都重新算了剩下的組合占比，只扣大盲底牌，沒有重算前面各家的棄牌或新的跟注全下策略。實戰看到 BTN 改成拿小對子開 2bb，先重新評估 66。A5s 要看的是他有沒有連你能壓制的弱 A 也一起抽走。'
      ],chart:chart('BB 對 BTN 推牌的估計勝率，拿掉 22 至 55 前後',()=>['A5s','66'].flatMap(h=>{
        const push=opponentGroup(wide[152]+'-BTN',h,'R15');
        return [[h+' 原本',percent(push.eq)],[h+' 拿掉後',equityWithout(push,['22','33','44','55'])]];
      }),'對手同樣少推四種牌，66 估計掉了將近 2%，A5s 卻小幅上升。少推哪些牌，會決定大盲的哪幾手需要先調整。',null,'%',2)},
    ],
    transfer:'把時間往前移到剩 160 人，BB 拿 A5s 遇到同一個 15bb 全下，還能這樣跟注全下嗎？',
    resolution:'同樣是一般賽全部棄牌、PKO 每次都跟注全下。兩個時間點的決定相同，背後的賞金和其餘選手的籌碼都有變化。換到自己打的場，先核對有多少人在等著進錢圈，以及自己到底是誰的賞金目標。',
    rule:'看見賞金賽更常跟注全下，不要直接把對方的賞金加進底池。依序確認誰能淘汰誰、跟注全下要補多少、對方推哪些牌，再看這一桌打光的收益。'
  },
  {
    id:'ko-bubble-jack',title:'SB 推 10bb，BB 多他 5bb，JTs 可以為了賞金跟注全下嗎？',
    tags:[...bubble,'SB','BB','10bb','15bb','跟注全下','JTs','T9s','22','bunching effect'],focus:'JTs',
    nodeIds:[...history(wide,'BB-SB-jam'),...match(wide[152],'SB')],
    bountyStudy:{id:'k11969-BB-SB-jam',metric:'call',hand:'JTs'},
    pressurePreset:{track:'far',remaining:152,hero:7,villain:6},
    holding:'JsTs',
    intro:'千人賽剩 152 人。棄牌到小盲，SB 把 10bb 全推進去。BB 有 15bb，拿 J♠️T♠️。大盲輸了還有 5bb，贏了則能淘汰對手。這次真的有賞金可領，要怎麼決定跟注全下到哪些牌？',
    question:'小盲推得更緊，大盲還會用更多牌跟注全下嗎？',
    feedback:'一般賽小盲約 43% 直接推，大盲拿 JTs 全部棄牌。PKO 小盲只有約 29% 推，大盲拿 JTs 卻每次都跟注全下。先固定 10bb 的價格，查一下這段範圍裡哪些高張還留著。',
    sections:[
      {title:'多出來的 5bb 要算在底池裡嗎？',paragraphs:[
        'SB 已經放完 10bb，BB 放了 1bb，加上 1bb 的前注，桌面有 12bb。大盲只需補 9bb，跟完底池 21bb。後手的 5bb 無論輸贏都留在自己面前。只算籌碼，打平需要 9 ÷ 21，約 42.9% 勝率。',
        '剩 152 人時，小盲賞金的解庫折算值約為 1.59bb。這是一筆淘汰小盲才可能取得的額外收益，不能當成小盲已經下注的籌碼去改寫 21bb。',
        '那跟注全下後輸掉、還剩 5bb 呢？依照這一手開始時的全場籌碼，扣掉每人 0.125bb 前注，別桌低於 5bb 的選手在一般賽有 2 人，PKO 有 5 人。兩邊都能活到下一手，還有幾人比自己短卻不一樣。看到 JTs 更常跟注全下，光拿賞金解釋就漏掉了這一段。'
      ],chart:{
        label:'BB 面對 10bb 全下，剩 160 人與 152 人時的跟注全下比例',unit:'%',colors:'call',
        rows:[160,152].flatMap(n=>paired(wide[n],'BB-SB-jam','C',undefined,n+' 人')),
        insight:'兩個時間點都是 PKO 跟注全下的頻率較高，但從剩 160 人到 152 人，兩種賽制的跟注頻率都略有下降。能領賞金，也得看自己輸了還有多少籌碼，以及對方拿什麼推。'
      }},
      {title:'換到 PKO，JTs 真的更常贏嗎？',paragraphs:[
        '看兩手願意放進去的牌。小盲的 99 在一般賽每次都推，換到 PKO 幾乎都開到 2.25bb。KTs 在一般賽幾乎都推，PKO 也多半開池。拿 JTs 對 99，J 和 T 都是能反超的高牌。對上 KTs，兩家同時中 T 卻會被 K 壓制。這兩手一起離開全下範圍，影響的方向剛好相反。',
        '扣掉大盲的兩張底牌後，把每一手小盲會推的牌按組合數與推牌頻率加權，平手各分一半。'+shovePrecision('SB')+'這一步先不管前六家棄掉了哪些牌。最後再把這十二張牌放回來看。'
      ],chart:{
        label:'剩 152 人，BB 對小盲推 10bb 的估計單挑勝率',unit:'%',colors:null,
        rows:[['ICM JTs',regular(wide[152]).id,'JTs'],['PKO JTs',wide[152],'JTs'],['PKO T9s',wide[152],'T9s']]
          .map(([name,prefix,h])=>[name,+showdown(prefix,'SB','R10',h).toFixed(1)]),
        insight:'JTs 在 PKO 的估計勝率約 46%，比一般賽還低一點。兩桌都超過單看籌碼的 42.9%，卻只有一桌會跟注全下。'
      }},
      {title:'大盲能用 JTs 跟注全下，換成 T9s 也能跟嗎？',paragraphs:[
        'PKO 的小盲拿 A9o 都推。大盲拿 JTs，翻牌掉一張 J 或 T 就有機會超前。換成 T9s，掉一張 9 兩家一起中對，卻會輸給對方的 A。這是 T9s 少了一張能反超的高牌的例子。',
        '把剛才的例子換成組合數。對手的 A9o 十二組全部直接推，拿 JTs 時十二組都還在，估計對它有 47.3% 勝率。拿 T9s 時自己拿走一張 9，對方剩九組，自己對它只剩 34.6%。',
        '再找一手也全部直接推的 KJo。這次輪到 JTs 被壓制。手上的 J 雖然替你擋掉三組 KJo，可是碰到剩下的九組，估計只能贏約三成二。T9s 反而有接近四成。要調整跟注範圍，得先分清楚對手少推的是 A9o 還是 KJo。這會影響哪一手的跟注 EV 降得更多。',
        '一般賽的 JTs 跟注比棄牌差 0.26647。接下來只在這桌 PKO 裡比，把遇到所有推牌的結果都算進去。'
      ],chart:{
        label:'PKO 的 BB 跟注 10bb 全下，相對於棄牌的收益',unit:ev,colors:'call',
        rows:['T9s','JTs','QJs'].map(h=>[h,gap('k11969-BB-SB-jam',h,'C','F')]),
        insight:'從 QJs 到 JTs，跟注仍比棄牌賺。換成 T9s 已經掉到零以下。光是知道自己有同花連張、還能領賞金，分不出這個差別。'
      }},
      {title:'已經成對的 22，會比 JTs 更適合跟注全下嗎？',paragraphs:[
        '假如對手拿兩張不同點數的牌，22 多半都得跟兩張高牌拚。對手只要有任何比較大的口袋對，就會讓 22 只剩兩張 2 可以中暗三條。把 22、33、44 放在一起，看看這一桌從哪一手開始值得跟注全下。',
        '這裡完全沒有後續下注。決定能不能跟注全下的是贏、輸、平分底池各有多少機會，以及對應的獎金 EV。用這組解的行動 EV 判斷跟注全下，精度比拿粗略重建的勝率和一條固定門檻比較來得好。'
      ],chart:{
        label:'剩 152 人，PKO 的小對子跟注全下 EV 減掉棄牌 EV',unit:ev,colors:'call',
        rows:['22','33','44'].map(h=>[h,gap('k11969-BB-SB-jam',h,'C','F')]),
        insight:'33 和 44 已經能跟注全下，22 還要棄牌。回去看剩 160 人的同一個位置和價格，22 跟注全下還比棄牌多 0.0638。這手正好適合拿來追蹤分界怎麼移動。'
      }},
      {title:'只看小盲推哪些牌，22 竟然還贏過 JTs？',paragraphs:[
        '先固定大盲的底牌，照小盲每組牌的全下頻率加權，逐一發完所有可能的五張公共牌。22 有 47.83% 勝率，JTs 約 46.19%，竟然是會棄牌的那手比較高。少算了誰？',
        '這一桌 UTG 拿 AQo 每次都開池，拿 72o 每次都棄牌。看到 UTG 棄牌，你就知道他可能丟掉一張 2，卻不可能丟掉一手 AQo。前六家都棄牌，留下來的牌就更容易出現某些點數。這種因為前面有人棄牌而改變後面發牌機率的現象，叫做 bunching effect。',
        '把六人各自的棄牌率算進去，每手模擬 2,500 萬次。大盲拿 22 時，小盲推牌裡口袋對的占比從約 10% 降到 7%。只改對手的加權組數，22 反而多約 0.95%。再從扣掉那十二張牌的牌堆發公共牌，卻少了約 4.55%。',
        '單獨挑出小盲一定會推的 AQo。從頭發到河牌，原本約 20% 的牌面至少有一張 2，六家棄牌完只剩約 16.6%。22 對 AQo 的勝率也從約 52% 掉到 45%。就算對手翻開的是同一種牌，公共牌也沒有原本那麼常幫你。',
        '換成 JTs，對手組成讓它少約 0.68%，發公共牌卻補回約 0.61。33 計入六家棄牌後也還有約 46% 勝率。這次能解釋為什麼兩手都排在 22 前面。至於打贏、打輸或平分底池各值多少獎金，仍要回到上一張圖的原解。'
      ],chart:chart('PKO 的 BB 對小盲全下，計入六家棄牌前後的勝率',()=>blindFolds.flatMap(([h,base,folded])=>
        [[h+' 未計',base],[h+' 計入後',folded]]),
        '22 從領先約 1.6%，變成落後約 1.9%。這是用原本的推牌和棄牌範圍獨立模擬，平手各算一半，沒有替兩家重算策略。',null,'%',2)},
    ],
    transfer:'剩 180 人，普通賽和 PKO 的 JTs 在這條線上還有差別嗎？',
    resolution:'兩邊都跟注全下。一般賽從剩 180 人到 160 人，JTs 已經改為棄牌，PKO 到剩 152 人仍跟注全下。這三個時間點之間沒有逐一查到每個剩餘人數的解，還不能斷定剛好剩幾人要改打法。',
    rule:'跟注全下爭取賞金，先算實際要補的錢和輸後剩餘籌碼。挑一手剛好會跟注全下和一手剛好要棄牌的牌，再分辨對手的高張或口袋對多一點會影響哪一手。'
  },
  {
    id:'ko-bubble-blinds',title:'小盲加注從 15% 到 42%，怎麼反而少入池了？',
    tags:[...bubble,'SB','BB','36bb','34bb','limp','3bet','AA','22'],focus:'AA',
    nodeIds:match(close[152],'SB','BB-SB','BB-limp'),
    bountyStudy:{id:'k11943-SB',metric:'raise',hand:'AA'},
    pressurePreset:{track:'near',remaining:152,hero:6,villain:7},
    intro:'千人賽剩 152 人，前面六家都棄牌。SB 36bb，BB 34bb。兩組解都可以補半個大盲，或是開到 4bb。小盲只比大盲多 2bb，打光贏了可以領賞金，輸了只剩 2bb。',
    question:'換成 PKO，小盲開到 4bb 的牌多了 20% 以上，這些牌從哪裡來？',
    feedback:'先看小盲原本有多少牌會棄牌。一般賽只有約 8% 會棄牌，就算每手都改成開池，還差一大截。要找到多出來的牌，得看原本只 limp 的那一段。',
    sections:[
      {title:'先把 limp 和加注放在一起',paragraphs:[
        '小盲輪到第一家入池，除了棄牌，還可以 limp、開到 4bb，或直接打到有效 34bb。兩桌最後一種都極少。先看前兩個選項，分母都用前面六家棄牌後小盲的全部手牌。',
        '多用 4bb 開池，對有機會領賞金的小盲有什麼好處？先算一遍被跟後的底池。小盲 limp，大盲過牌，翻牌底池 3bb，後手 33bb，是 11 倍池。改成開 4bb 被跟，底池 9bb，後手 30bb，只剩約 3.3 倍池。兩條路都能打光，後者需要的下注尺寸小得多。'
      ],chart:{
        label:'SB 第一個動作，limp 和開到 4bb 的比例',unit:'%',colors:['call','call','raise','raise'],
        rows:[...paired(close[152],'SB','C',undefined,'limp'),...paired(close[152],'SB','R4',undefined,'加注')],
        insight:'小盲 limp 少了約 33%，加注卻只多約 27%。加回極少數直接推的牌，入池率仍從約 92% 降到 86%。'
      }},
      {title:'拿兩個極端的口袋對各算一次',paragraphs:[
        'AA 跟 22 起手各有六組。一般賽的小盲拿 AA 只有約 15% 開到 4bb，六組乘上這個比例，還不到一組。原本如果只看到大盲過牌，絕對不能把 AA 從小盲的範圍裡拿掉。',
        '開 4bb 被跟後，假設翻牌是 K♠️8🔷3❤️。拿 AA 可以向 Kx 收費，22 卻已經落後任何一對。先把底池造大，對兩手牌的影響不同。再看 PKO 的 22，開到 4bb 比 limp 少賺 0.02724，AA 加注跟 limp 卻只差 0.00118。'
      ],chart:{
        label:'小盲開到 4bb，AA 和 22 各留下幾組？尚未扣除 BB 的底牌',unit:' 組',colors:'raise',
        rows:['AA','22'].flatMap(h=>match(close[152],'SB').reverse()
          .map((id,i)=>[(i?'PKO ':'ICM ')+h,handCombos(id,h,'R4')])),
        insight:'PKO 的 AA 從不到一組增到接近六組，22 卻從約兩組降到零。整體加注率上升，如果每一對都多加一點，22 反而會調錯方向。'
      }},
      {title:'大盲有沒有因此棄牌得更少？',paragraphs:[
        'SB 已經開到 4bb。BB 在兩桌都只要補 3bb，跟完底池 9bb。加注範圍變寬，直覺上會以為大盲應該多跟。先把大盲棄牌和只跟的比例列出來，看看這個推論少算了哪個選項。',
        '兩桌非全下 3bet 的選項有差。一般賽可以加到 9bb，PKO 可以加到 8bb。大盲直接推的上限則同樣是 34bb。再看其餘選手，兩份解裡別桌的短碼人數也不同。要估計賞金讓大盲多加了多少，得連這些籌碼和可選的加注尺寸一起固定。'
      ],chart:{
        label:'SB 開到 4bb，BB 棄牌和平跟的比例',unit:'%',colors:['fold','fold','call','call'],
        rows:[...paired(close[152],'BB-SB','F',undefined,'棄牌'),...paired(close[152],'BB-SB','C',undefined,'平跟')],
        insight:'棄牌兩桌都在 47% 上下，平跟卻少了約 7%。大盲繼續的牌差不多，選擇再加注的牌增加了。'
      }},
      {title:'換到大盲拿 TT，應該直接推嗎？',paragraphs:[
        '大盲就算贏下這手，小盲也還剩 2bb。這一桌能直接拿賞金的是小盲。BB 拿 TT 選擇加注時，要留意能不能留下較小的口袋對，還有那些中頂對後才會繼續跟注的牌。',
        '回到小盲的 AA。大盲拿 KJo，遇到 limp 有 49.7% 過牌，其餘會加到 3.5bb。遇到 4bb 則有 89.8% 跟注。小盲想用 AA 向 KJo 拿價值，可以先開到 4bb，讓大盲補 3bb。也可以先 limp，等大盲主動加注，代價是近一半的 KJo 能免費看翻牌。KJo 在兩條路上，最常用的兩個選項 EV 都差不到 0.001，記個大方向就夠了。',
        '換回 BB。小盲 99 約有 87% 開到 4bb，接近五組。TT 一組都沒擋。假設 99 肯跟注到 8bb，遇到 34bb 卻只能棄牌，TT 加到 8bb 就能留下五組被自己壓制的牌。這是檢驗尺寸的假設，還沒看到小盲對兩種 3bet 的跟注表。',
        '大盲拿 AJo 則會擋到小盲的 AA、JJ 各三組。這手推比加到 8bb 多約 0.006，兩種加注很接近。TT 卻是加到 8bb 比推多約 0.132。想減少選錯尺寸的損失，先照顧最希望有人跟進來的這一手。'
      ],chart:{
        label:'只看 PKO 的 BB，各種加注相對平跟多賺多少',unit:ev,colors:['raise','jam','raise','jam'],
        rows:['TT','AJo'].flatMap(h=>[['加到 8','R8'],['推 34','R34']].map(([size,code])=>
          [h+' '+size,gap('k11943-BB-SB',h,code,'C')])),
        insight:'TT 加到 8bb 比跟多賺約 0.072，直接推反而不如跟。AJo 兩種加注都比跟賺，直接推還比加到 8bb 多賺約 0.006。大盲這兩手都不想只跟，尺寸卻要分開選。'
      }},
      {title:'都會跟到 4bb，小盲只 limp 時也會一起加注嗎？',paragraphs:[
        '大盲拿 JTs 和 44，對上小盲 limp 的牌，只扣兩張底牌估計，攤牌勝率都在 57% 附近。面對 4bb 開池也都約九成平跟。那小盲只補到 1bb，換自己決定要不要把底池造大呢？',
        '小盲 limp，大盲過牌，帶 3bb 看翻牌。改成加到 3.5bb 被跟，底池就有 8bb。假設翻牌 Q♠️9🔷3☘️，J☘️T☘️ 有雙頭順聽牌，四張 K 和四張 8 都能成順，還有後門花。44 已經有攤牌價值，要反超一張 Q 卻主要靠剩下兩張 4。',
        '要是小盲本來就開到 4bb，光平跟底池已經有 9bb。小盲的 AA 也從 limp 裡不到一組，換成加注裡接近六組。這時 JTs 有位置，平跟也有機會贏到大池，跟加到 8bb 的 EV 相差不到 0.001。',
        '這張翻牌只用來比較兩手牌的發展機會。面對 limp，JTs 加到 3.5bb 比過牌多約 0.005，44 則是過牌多約 0.003。看起來幾乎分成兩種打法，選錯一次的代價卻遠小於剛才 TT 推到 34bb。'
      ],chart:chart('大盲拿同一手牌，遇到 limp 加到 3.5bb、遇到 4bb 平跟的比例',()=>['JTs','44'].flatMap(h=>
        [[h+' 加注',rate(close[152]+'-BB-limp','R3.5',h)],[h+' 平跟',rate(close[152]+'-BB-SB','C',h)]]),
        'JTs 遇到 limp 幾乎都加，44 幾乎都過牌，遇到 4bb 卻一起跟。每一格都從小盲已經做完那個動作開始算，兩種比例不用加到一百。',['raise','call','raise','call'])},
    ],
    transfer:'回到小盲，76s 比 87s 更弱，會跟 22 一樣少加注嗎？',
    resolution:'PKO 裡 76s 約 99% 開到 4bb，87s 卻只有約 13%。回頭看同一節點，76s 加注只比 limp 多 0.00305，87s 加注比 limp 少 0.00119。兩手的 EV 都很接近，別從這麼大的頻率差推論它們有完全不同的翻後價值。',
    rule:'BvB先加回 limp，才看得出整體入池率。輪到大盲防守，再把平跟、非全下 3bet、全下拆開，三個選項分別對照同一手牌。'
  },
  {
    id:'ko-final-open',title:'決賽桌 BTN 有 20bb，能淘汰兩盲，為什麼反而少推了？',
    tags:[...final,'BTN','BB','20bb','15bb','開池','66','99','QJs'],focus:'99',
    nodeIds:match(wide[8],'BTN','BB-BTN','BTN-BB3-jam','BB-BTN-jam'),
    bountyStudy:{id:'k17128-BTN',metric:'raise',hand:'99'},
    pressurePreset:{track:'far',remaining:8,hero:5,villain:7},
    intro:'千人賽最後八人。BTN 有 20bb，兩盲分別只剩 10 和 15bb，前面五家都棄牌。這桌很適合拿來想一個問題。想打光的牌，有沒有必要自己先推？',
    question:'推到讓兩盲都棄牌，BTN 這一手能拿到多少賞金？',
    feedback:'兩家都棄牌，BTN 只收到 2.5bb。想讓對手投入最後一個籌碼，可以自己推，也能先開到 2bb，讓盲位拿部分原本不願意跟注全下的牌主動推回來。',
    sections:[
      {title:'把第一個動作拆成兩個尺寸',paragraphs:[
        '先固定同一張決賽桌。一般賽與 PKO 的八家籌碼完全一樣，BTN 都能選 2bb 開池，或直接打到有效 15bb。BTN 不需要把身上的 20bb 都冒險，就已經能讓兩個盲位決定是否跟注全下。',
        '這桌小盲和大盲的賞金分別折算約 1.43 和 2.34bb。只有淘汰相應的對手才會拿到賞金，不能把這兩個數字加進原本的 2.5bb，當成偷盲成功就會賺到的錢。'
      ],chart:{
        label:'決賽桌，BTN 第一家開到 2bb 或推到 15bb 的頻率',unit:'%',colors:['raise','raise','jam','jam'],
        rows:[...paired(wide[8],'BTN','R2',undefined,'開池'),...paired(wide[8],'BTN','R15',undefined,'推')],
        insight:'開池增加約 9%，直接推卻少了約 7%。兩個動作加起來，整體入池率只增加約 1.7%。這次最值得找的是哪些牌換了尺寸。'
      }},
      {title:'看到 2bb，大盲還能排除中對嗎？',paragraphs:[
        '66 和 99 各有六組。一般賽這兩手都有九成以上直接推，所以碰到 2bb 開池時，兩手合計剩不到一組。把 PKO 開池頻率也分別乘回六組，看看大盲現在會遇到多少。',
        '假設 BB 拿 A♠️8♠️ 跟進來，翻牌 8🔷5❤️2☘️。BB 中了頂對，現在贏 66，卻輸給 99。翻前如果直接把 99 排除，這張看似很安全的低張翻牌，就會少算六組原本能領先頂對的牌。',
        '原解大盲的 A8s 確實每次平跟。先不猜兩家怎麼下注，假設公共牌發到 8🔷5❤️2☘️T☘️。攤開 BTN 的 6♠️6🔷，剩下 44 張河牌裡，大盲會贏 42 張，只怕另外兩張 6。',
        '如果 BTN 拿的是 9♠️9🔷 呢？大盲只剩 5 張河牌能贏，三張 A 和兩張 8。這就是為什麼看到開池的總量增加，還要把多出來的牌一手手找回來。比頂對強的牌也可能一起變多。'
      ],chart:{
        label:'BTN 開到 2bb 的口袋對組合數，還沒扣掉盲位的底牌',unit:' 組',colors:'raise',
        rows:['66','99'].flatMap(h=>match(wide[8],'BTN').reverse()
          .map((id,i)=>[(i?'PKO ':'ICM ')+h,handCombos(id,h,'R2')])),
        insight:'一般賽加起來約 0.95 組，PKO 接近 12 組。大盲看到的金額沒變，開池裡願意帶去翻後的中對卻多了十幾倍。'
      }},
      {title:'看起來都改成開池，改回推會損失一樣多嗎？',paragraphs:[
        '22 對上兩張沒成對的牌，幾乎都要擔心對手隨便中一對就反超。99 面對 A8，卻能在對方中 8 後繼續跟注時拿價值。先看這種保留弱牌的機會，能不能幫我們找出該優先改回開池的口袋對。',
        '66 和 99 的打法變化很像，直接推的代價卻不同。66 在這組 PKO 解推跟開池只差 0.00282，很容易受對手回應影響。99 已經相差 0.04254。比較兩個動作的差距，比只記 66 和 99 都要開池多了一層資訊。'
      ],chart:{
        label:'只看 PKO，BTN 推到 15bb 減去開到 2bb 的 EV',unit:ev,colors:null,
        rows:['22','66','99','TT'].map(h=>[h,gap('k17128-BTN',h,'R15','R2')]),
        insight:'22 直接推能多賺約 0.05。到了 66，兩個尺寸幾乎打平，99 和 TT 才逐漸拉開差距，偏向保留開池。'
      }},
      {title:'先開池，還有哪些牌會跟注全下？',paragraphs:[
        'BTN 開到 2bb，小盲棄牌，大盲推 15bb。BTN 再補 13bb，打光後底池 31.5bb。只看籌碼需要約 41.3% 勝率。開到 2bb 的範圍裡，哪些牌等得到大盲推，哪些牌只能放棄？',
        '開池的價值也來自對手可能主動推。以 BB 的 JTs 為例，面對 15bb 全下會棄牌，面對開池卻有約 99% 推回來。BTN 若拿 QJs，自己先推就會錯過這種能讓較差的 Jx 主動打光的機會。大盲當然也會有更強的牌，這個例子只能說明兩條線的差異。',
        `再看主角 99。兩家都打到 15bb，最後同樣是 31.5bb 的底池。BTN 直接推、BB 跟注全下，估計 99 能分到 ${showdown(wide[8],'BB-BTN-jam','C','99').toFixed(2)}% 的底池。BTN 先開池、BB 主動推，99 卻能分到 ${showdown(wide[8],'BB-BTN','R15','99').toFixed(2)}%。兩次都扣掉手上的兩張 9，按大盲 169 種手牌各自的行動頻率加權，平手各分一半。`,
        '也有兩條路都願意打光的牌。BB 拿 55，面對 15bb 全下時每次都跟注全下，面對 2bb 開池時也有約 98% 會推回來。實戰拿 99 時，多留意對手願不願意把 JTs 這類牌推回來。若這些牌只跟，自己就得先打翻後，沒辦法靠開池多誘到這一筆。'
      ],chart:{
        label:'PKO 的 BTN 開到 2bb，跟注大盲推的 15bb 相對於棄牌的收益',unit:ev,colors:'call',
        rows:['76s','QJs','66','99'].map(h=>[h,gap('k17128-BTN-BB3-jam',h,'C','F')]),
        insight:'66 和 99 都能輕鬆跟注全下。連 QJs 都能跟注全下，76s 卻得棄牌。看到 BTN 多開池，不能因此就認為他比較容易被反推出去。'
      }},
      {title:'同樣打 15bb，99 怎麼多了 7%？',paragraphs:[
        '先看大盲拿 22、33。遇到 15bb，兩手都棄牌。碰到 2bb，這十二組幾乎全部直接推。大盲主動推還有機會讓 BTN 棄牌，跟注全下就只能靠攤牌贏。BTN 拿 99，當然希望能跟這十二組打光。自己先推就打掉了它們，開到 2bb 反而能等到它們主動推。',
        '再看另一頭。大盲拿 QQ、KK、AA 跟注全下，十八組都在。遇到 2bb，這十八組卻都只加到 5bb。這時拿 99 看到大盲推 15bb，能先把這批大對子排除。碰到 5bb 可就剛好相反。',
        '把兩邊的 22、33 和 QQ 以上都拿掉，其他牌的打法不變。99 對剩下的跟注全下的範圍約有 61% 的攤牌權益，對反推約 63%，差距只剩 2%。實戰如果大盲連 AA 都直接推、22 卻只跟，誘他推的好處就會變小。要決定第一步開多大，還要把兩盲直接棄牌、跟注和非全下 3bet 的情況一起算進去。'
      ],chart:chart('BTN 拿 99，大盲跟注全下或反推的牌裡有多少小對子和大對子？',
        pairsAgainstNines,
        '大盲反推時，三成左右是 99 壓制的口袋對，能壓制 99 的口袋對只剩約 7%。分母是大盲這次打光的牌，兩個動作各自算。',['call','jam','call','jam'])}
    ],
    transfer:'如果自己坐在 BB 拿 QJs，這次是 BTN 直接推到 15bb，也要跟注全下嗎？',
    resolution:'這次大盲要多補 1bb，輸了還會出局，贏了也無法淘汰 BTN。PKO 的 BB 拿 QJs 跟注全下比棄牌少 0.06896，這手每次都棄牌。換成 KJs，跟注全下比棄牌多 0.17151，才會跟注全下。',
    rule:'拿到能淘汰兩盲的籌碼，先找哪些牌想讓對手主動推回來。把開池後跟注全下、開池後棄牌和自己直接推分開準備。'
  },
  {
    id:'ko-final-close',title:'決賽桌 BTN 32bb，兩盲只多幾個大盲，開池反而縮了？',
    tags:[...final,'BTN','SB','BB','32bb','34bb','開池','54s','TT'],focus:'54s',
    nodeIds:match(close[8],'BTN','BB-BTN'),
    bountyStudy:{id:'k17138-BTN',metric:'raise',hand:'54s'},
    pressurePreset:{track:'near',remaining:8,hero:5,villain:7},
    intro:'同樣是千人賽最後八人，這桌 BTN 32bb、SB 36bb、BB 34bb。棄牌到 BTN。看起來三家都在三十幾個大盲，當成對稱碼量桌來打，會先漏掉哪一件事？',
    question:'假設 BTN 跟其中一家打光，贏了誰會出局？',
    feedback:'誰都不會出局。小盲輸了還剩 4bb，大盲輸了剩 2bb。反過來，BTN 卻可能被任何一個盲位淘汰。這個方向定下來，再來看 2bb 開池會怎麼變。',
    sections:[
      {title:'先和相同碼量的一般賽比',paragraphs:[
        'BTN 兩種賽制都能開池 2bb，直接推 32bb 的比例都接近零。這裡可以直接看開池頻率。少掉的幾手牌幾乎都退到棄牌，沒有另一大段全下範圍可以把這些牌補回來。',
        '如果讀過 BTN 20bb 那桌，會記得換成 PKO 後，開池多了 9%。當時兩盲都比 BTN 短，有不少牌從直接推改成開池。這桌連有效籌碼、其他五家的籌碼和每個人的賞金也跟著換了，不能解讀為 BTN 多拿 12bb 就會出現這個變化。'
      ],chart:{
        label:'BTN 32bb，兩個盲位都比自己深，開到 2bb 的比例',unit:'%',colors:'raise',
        rows:paired(close[8],'BTN','R2'),
        insight:'換到 PKO，開池少了約 4.6%。想拿賞金的是後面兩個人，BTN 先要處理的是有人願意繼續爭這個底池的風險。'
      }},
      {title:'輸給小盲和輸給大盲，代價差多少？',paragraphs:[
        '用一般賽的決賽桌做參考。假設把相同金額押進去，先忽略盲注和死錢。泡泡係數（BF）是輸掉這筆籌碼損失的獎金 EV，除以贏得同額籌碼增加的獎金 EV。BTN 對 BB 的 BF 約 1.79，打平需 1.79 ÷ 2.79，約 64.2% 勝率。',
        '比五成多出來的部分是風險溢價（RP）。這個數字描述的是一般賽的打光風險。現在只是開 2bb，還能在對手反擊後棄牌，也可能直接拿下盲注，不能要求每手開池牌都達到 64% 勝率。'
      ],chart:{
        label:'一般賽決賽桌，從 BTN 角度看兩個盲位的風險溢價',unit:' 個百分點',colors:null,
        rows:[['對 SB',risk(close[8],5,6)],['對 BB',risk(close[8],5,7)]],
        insight:'兩邊都約 14%。SB 比 BB 多 2bb，但 BTN 輸給任何一家都一樣出局。接著要分辨的，是哪些手牌還能承受兩個人都在後面等著反擊。'
      }},
      {title:'K8o、54s 和 22，哪一手最先拿掉？',paragraphs:[
        'K8o 帶一張 K，能擋掉部分 KK 和 AK，中了 K 卻有被踢腳壓制的風險。54s 沒有高張阻擋，但能在 763 這種低張面直接翻到順子。22 已經成對，翻牌沒中暗三條時卻很難判斷還領不領先。',
        '在 PKO 裡，K8o 仍有約 88% 開池，54s 有約 67%，兩手開池和棄牌都很接近。實戰遇到比較常 3bet 的盲位，這些牌值得優先重估。對手如果只增加平跟，BTN 翻後仍有位置，調整的理由又不同。'
      ],chart:{
        label:'PKO 的 BTN 開到 2bb，EV 和棄牌差多少？',unit:ev,colors:'raise',
        rows:['22','K8o','54s','76s','44'].map(h=>[h,gap('k17138-BTN',h,'R2','F')]),
        insight:'22 已經在零以下，K8o 和 54s 仍在邊界，76s 和 44 就有明顯多一點的空間。注意 22 在一般賽也是純棄牌，不能把它算成「換到 PKO 才刪掉」的牌。'
      }},
      {title:'大盲拿得到賞金，就一定更常防守嗎？',paragraphs:[
        'BTN 開 2bb，小盲棄牌。BB 補 1bb 就能看翻牌，但解裡 BB 的棄牌率從一般賽約 21% 到 PKO 約 23%。面對的開池範圍已經收窄，能拿賞金也不代表每一手邊緣牌都更好打。',
        '再看沒有棄牌的部分。一般賽 BB 可以加到 9bb，PKO 則是 8bb。這兩個加注花的錢不同，以下只在 PKO 的 8bb 選項內，問 BB 把原本能跟的牌拿去加注，划不划算。',
        '拿 TT 來比較。直接推比平跟多約 0.039 GTOW EV，卻比加到 8bb 少約 0.027。加到 8bb 遇到跟注，翻牌底池 17.5bb，有效後手還有 24bb。選對加注尺寸，才能把較弱的牌留下來打這個底池。',
        '把開頭的 54s 拿回來，先放在 BTN。開到 2bb 遇到大盲加到 8bb，54s 每次都棄牌，補 6bb 跟注比棄牌少 0.02907 個 GTOW EV 單位。再往上看一手 44，這次約一半棄牌，另一半卻推到 32bb。小對子願意打光的時候，還能靠對手棄牌收下底池。',
      ],chart:{
        label:'PKO 的大盲面對 2bb，加到 8bb 減去平跟的 EV',unit:ev,colors:'raise',after:1,
        rows:['66','99','TT','AQo'].map(h=>[h,gap('k17138-BB-BTN',h,'R8','C')]),
        insight:'99 加到 8bb 和跟注幾乎打平，TT 加注卻能多賺約 0.066。大盲想打大池，也得分辨哪些牌能從 BTN 願意繼續的範圍拿價值。'
      }},
      {title:'BTN 加到 16bb，BB 的 54s 竟然全部直接推？',paragraphs:[
        '把 54s 移到大盲。BTN 開到 2bb，四組 54s 有 22.6% 加到 8bb，其餘平跟。四組乘回去，只有約 0.90 組需要考慮遇到 4bet 怎麼打。兩個動作 EV 只差 0.00025。',
        '假設 BTN 再加到 16bb。這時底池 25.5bb，大盲可以補 8bb 看翻牌，也可以多推 24bb，讓 BTN 決定要不要拿最後 16bb 來跟注全下。只看走到這裡的 54s，全部推到有效 32bb，比平跟多約 0.107。',
        '大盲推下去，想讓誰棄牌？BTN 加到 16bb 後再遇到全下，整體約 34.54% 棄牌。走到這裡的 7.49 組 ATo 和 2.7 組 A9o 全棄，5.98 組 QQ 卻全跟。54s 沒擋掉這三手的任何一組。大盲推得掉兩手領先自己的 A high，也得承擔撞上 QQ 的風險。想從 BTN 這一側看跟注價格，可以接著讀〈BTN 已經放了 16bb，還能把 ATo 棄掉嗎？〉。',
        '同樣是大盲加到 8bb，換成 BTN 4bet 直接推到 32bb，大盲要再補 24bb，跟注全下後底池 65.5bb，卻沒有機會靠對方棄牌拿下桌上的底池。54s 全部棄牌，跟注全下比棄牌少約 1.86。看到有人拿 54s 打光，先問是誰下了最後一次加注。'
      ],chart:chart('BB 加到 8bb 的組合數，尚未扣掉 BTN 底牌',()=>['54s','99','TT'].map(h=>
        [h,handCombos(close[8]+'-BB-BTN',h,'R8')]),
        '54s 只剩約 0.9 組。這不到一組還要先遇到 16bb 的回加，才有機會全部直接推。若每次拿到 54s 都先加到 8bb，一開始就放了四倍多的牌進去。','raise',' 組')},
    ],
    transfer:'BB 拿 TT 已經知道要加注，乾脆推到 32bb 呢？',
    resolution:'這桌 PKO 的 TT 推比平跟多賺 0.03875，卻比加到 8bb 少 0.02710。加到 8bb 被跟後底池 17.5bb，有效後手 24bb，還能看翻牌決定要不要繼續下注，也給了對手犯錯的機會。',
    rule:'決賽桌上，幾家的籌碼看起來很接近，先算 BTN 分別和兩盲單挑打光時，誰輸了會出局。再看有機會拿賞金的那一方，面對多寬的開池範圍、能用哪些尺寸加注。'
  },
];
