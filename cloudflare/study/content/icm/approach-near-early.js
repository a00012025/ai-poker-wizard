import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';

const fields=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const utg=['s17657-UTG','i25a-UTG','t10246-UTG','t11623-UTG','t11617-UTG'];
const versusEarly=seat=>[8011,9765,10246,11623,11617].map(k=>'od-'+k+'-UTG-'+seat);
const next=versusEarly('UTG+1'),lj=versusEarly('LJ'),hj=versusEarly('HJ');
const co=versusEarly('CO'),btn=versusEarly('BTN');
const sb=['cold-8011-UTG-SB','cold-9765-UTG-SB','od-10246-UTG-SB','cold-11623-UTG-SB','cold-11617-UTG-SB'];
const tags=['翻前','ICM','泡沫','非對稱碼量','UTG','3bet'];
const ev=' GTOW EV',rpUnit=' 個百分點';
const two=v=>+v.toFixed(2);
const percent=v=>two(100*v);
const stages=(ids,read)=>ids.map((id,i)=>[fields[i],read(id)]);
const lastTwo=ids=>[ids[4],ids[3],...ids.slice(0,3)];
const raised=(id,hand)=>rate(id,nodes[id].actions[2].code,hand);
const group=(id,hero,code='R2')=>opposition(nodes[id],hero).find(g=>g.code===code);
const count=(rows,pattern)=>two(rows.reduce((sum,r)=>pattern.test(r.name)?sum+r.w:sum,0));
const risk=(hero,villain,remaining=152)=>{
  const t=tables.find(t=>t.track==='near'&&t.remaining===remaining);
  return percent(pair(t,hero,villain).rp);
};

const jacks={
  id:'approach-near-early-jacks',title:'UTG 開到 2bb，坐他左邊拿 JJ 也得棄牌？',
  tags:[...tags,'UTG+1','LJ','JJ','TT'],focus:'JJ',
  approachStudy:'approach/near/UTG+1-UTG/152/JJ/fold/160',
  pressurePreset:{track:'near',remaining:152,hero:1,villain:0},
  nodeIds:[...lastTwo(next),...lj,...utg],replayFrom:next[3],
  intro:'千人賽剩 160 人。8 人桌從 UTG 到大盲，依序有 22、26、28、38、24、32、36、34bb。UTG 開到 2bb，你在 UTG+1 拿到 JJ，後面還有六家可以加注。',
  question:'你有 26bb，輸給 UTG 還剩 4bb。連這手牌都要擔心出局，真正的風險在哪裡？',
  feedback:'先把 UTG 的牌攤開，再回頭看身後的座位。假如只剩你跟 UTG，JJ 對他開池的整段範圍有約 58% 勝率。但這個決定裡，JJ 卻有將近八成直接棄牌。',
  sections:[
    {title:'從哪個階段開始，JJ 走到跟注和棄牌的分界？',paragraphs:[
      '先固定全桌籌碼和 UTG 的開池價格。第一份解只計算比賽籌碼的 EV，也就是 Chip EV。其餘四份用 ICM，依照每個人的籌碼和獎金分布，估計一個決定會讓你多拿或少拿多少獎金。',
      '單看籌碼，JJ 有約四分之一推 26bb，其他多半加到 5bb。剩 250 人，幾乎全加到 5bb。剩 180 人，加注尺寸變成 4bb，JJ 仍然幾乎全加。先消失的是直接推，棄牌還沒出現。',
      '剩 160 人，加到 4.5bb 只剩約一成四。再少八人，加到 5bb 反而回到近四成。同一桌型在不同賽程的解，桌外籌碼和能用的加注尺度也可能改變。不能拿來訂一條「剩第幾名就開始棄牌 JJ」的規則。'
    ],chart:chart('UTG+1 拿 JJ 面對 2bb，直接蓋牌的頻率',()=>stages(next,id=>rate(id,'F','JJ')),
      '最常蓋 JJ 的時點在剩 16%。再往泡沫走，JJ 反而多打了兩成多。先檢查是不是 UTG 開始偷得更寬。','fold')},
    {title:'對手開得更緊，怎麼反而能多打？',paragraphs:[
      'UTG 從剩 160 人的 11.24% 開池，縮到剩 152 人的 9.47%。如果對手只刪掉比較弱的牌，JJ 的處境只會更差。先把他的口袋對拿出來數。',
      '扣掉你拿走的兩張 J，對方還有一種花色可以拿到 JJ。QQ、KK、AA 各六組，兩次都全開。比 JJ 小的口袋對，從約 16.8 組再減到 16.1 組。88 少了，但 77、66 又多了一點，連這一小段也沒有整齊地從底下往上刪。',
      '接著把其他手牌也放回去。每種組合按開到 2bb 的比例加權，假設只剩兩家、一路發完五張牌，平分各算一半。這個試算看得出手牌強弱，沒有把後面六家或接下來的下注算進去。'
    ],chart:chart('JJ 對 UTG 全部開池牌的估計單挑勝率',()=>stages(utg,id=>percent(group(id,'JJ').eq)),
      '最後兩次從約 58% 降到 57%。多打 JJ 的同時，對上開池方的勝率還在掉。光看他開多寬解釋不了這個轉折。',null,'%',2)},
    {title:'坐同一張桌，誰跟誰打光？',paragraphs:[
      '先做個簡化。兩家押上相同的有效籌碼，不算其他人放進底池的錢。考慮獎金後，比只算籌碼還要多多少勝率才能打平，這個差額叫風險溢價，簡稱 RP。要先指定從誰的位置看。',
      'UTG+1 輸給 UTG 還有 4bb，反過來 UTG 輸了就出局。剩 152 人時，UTG+1 打平需要的權益比純籌碼多約 7.5%，UTG 卻得多出 15% 以上。兩人之間，你確實有施壓的本錢。',
      '問題是後面的 LJ、HJ、BTN 和兩個盲位都 cover 你。拿 38bb 的 HJ 如果再加一次，你可能得為全部 26bb 做決定。此時再用對 UTG 的風險評估這手 JJ，就低估了最壞的結果。'
    ],chart:chart('兩家打光，前一個座位承擔的額外勝率門檻',()=>[
      ['160 人 對 UTG',risk(1,0,160)],['152 人 對 UTG',risk(1,0)],
      ['UTG 對你',risk(0,1)],['你對 HJ',risk(1,3)],
    ],'後兩列是剩 152 人。RP 描述打光時的壓力，現在付 2bb 還能再決定，不能直接把它加進底池賠率。',null,rpUnit)},
    {title:'再往後坐一格，哪一個風險先消失？',paragraphs:[
      '這次 UTG+1 先棄牌，你在 LJ 拿 28bb。少了一家能從後面推，也多了 2bb。只跟 UTG 打光，輸了還有 6bb。剩 160 人，LJ 的 JJ 竟然一次也不棄牌，九成加注，剩下平跟。',
      '先核對價格。只算籌碼和剩 250 人，兩席都加到 5bb，剩 180 人同樣加到 4bb，這次兩席的 JJ 都有九成九加注。到剩 160 人，LJ 還能加到 4bb，UTG+1 卻要 4.5bb。剩 152 人，兩邊都再多半個大盲。',
      '假設後面有人推，自己得棄牌，少放半個大盲就少損失半個大盲。但 LJ 也換了後面的人數和輸掉後的餘碼。只憑這幾張表，還不能斷定把再加注的尺寸調小，原本會棄牌的 JJ 就值得參與底池。'
    ],chart:chart('拿 JJ，兩個座位選擇非全下 3bet 的頻率',()=>[3,4].flatMap(i=>
      [next,lj].map(ids=>[(i===3?'160 ':'152 ')+nodes[ids[i]].actor,raised(ids[i],'JJ')])),
      '剩 152 人，LJ 的加注也減到約 55%。另外還有接近三成平跟，少掉的加注只有一部分變成棄牌。','raise','%',2)},
    {title:'拿到 JJ，最該避免的錯誤是哪一個？',paragraphs:[
      '回到剩 152 人的 UTG+1。把蓋牌當成零來比較，跟注和加到 5bb 都只多不到 0.001 個獎金解 EV 單位。這麼接近，求解收斂的誤差就可能影響混合比例。',
      '想省掉後續的麻煩，乾脆直接推？這時候若是 HJ 拿 KK，你已經把 26bb 都送進去。加到 5bb，至少還能在看完其他人的行動後再決定怎麼處理剩下的 21bb。',
      '兩邊各移一格。拿 TT 加到 5bb，已經明顯不如蓋牌。QQ 加到 5bb 卻還能比蓋牌多賺約 0.18。把 JJ 當成這桌需要看身後碼量的分界，會比記一個混合比例更有用。'
    ],chart:chart('剩 152 人，UTG+1 選這個動作比蓋牌多賺多少？',()=>[
      ['JJ 跟','JJ','C'],['JJ 加到 5','JJ','R5'],['JJ 推','JJ','R26'],['TT 加到 5','TT','R5'],['QQ 加到 5','QQ','R5'],
    ].map(([label,h,c])=>[label,gap(next[4],h,c,'F')]),
      'JJ 選擇直接全下，損失的 EV 最多。這裡只比較同一手牌在同一個決策下能採取的行動，差額沿用這組解的獎金單位。',null,ev)},
    {title:'兩個位置都幾乎全加，全下的代價也一樣嗎？',paragraphs:[
      '回到剩 180 人，UTG 開到 2bb。這次 UTG+1 和 LJ 都能加到 4bb，兩個位置的 JJ 也都有超過 99% 選這個尺寸。再看沒被選到的全下，事情就有點不一樣。',
      'UTG+1 推 26bb 已經不如棄牌。LJ 推 28bb 卻還比棄牌多 0.07230。兩個位置如果最後都只跟 UTG 單挑，就只打 22bb。只有後面的人跟進來，你才可能連多出的幾個大盲也一起輸掉。',
      '拿 TT 檢查一次。剩 180 人時，UTG+1 和 LJ 的 JJ 幾乎每次都加到 4bb，TT 卻分別約 96% 和 86% 棄牌。兩個位置拿 TT 加到 4bb 都略低於棄牌。這次差一級的口袋對，比換一個位置更值得注意。'
    ],chart:chart('剩 18%，JJ 直接推或加到 4bb，分別比蓋牌多賺多少？',()=>[next[2],lj[2]].flatMap(id=>{
      const n=nodes[id];
      return [[n.actor+' 推',gap(id,'JJ',n.actions.at(-1).code,'F')],[n.actor+' 加到 4',gap(id,'JJ','R4','F')]];
    }),'LJ 全下雖然比棄牌好，加到 4bb 卻比全下多賺 0.196。想直接打光省去後面的決定，就得把這個差額算進去。',null,ev)},
  ],
  rule:'前位碰到短碼開池，先列出身後有幾家能讓自己出局。再看開池範圍裡還有多少手牌願意用較差的牌力繼續，別只用兩家攤牌勝率決定要打多大。',
  transfer:'剩 180 人，UTG+1 跟 LJ 同樣都能加到 4bb。拿 TT 也像 JJ 一樣幾乎全加嗎？',
  resolution:'兩席的 TT 各約 96%、86% 棄牌。加到 4bb 都已經略低於蓋牌。這一刻 JJ 和 TT 的分界比兩個座位的差別大得多。',
};

const king={
  id:'approach-near-early-king',title:'全桌最多碼的 HJ，怎麼用 K2s 加注、KQs 平跟？',
  tags:[...tags,'HJ','K2s','KJs','KQs','阻擋效應'],focus:'K2s',
  approachStudy:'approach/near/HJ-UTG/152/K2s/raise/160',
  pressurePreset:{track:'near',remaining:152,hero:3,villain:0},
  nodeIds:[...lastTwo(hj),utg[4]],
  intro:'千人賽剩 152 人。UTG 有 22bb，開到 2bb。接著兩家棄牌，你在 HJ 有 38bb，是全桌最多碼的人。後面依序是 24bb 的 CO、32bb 的 BTN，還有 36bb、34bb 的兩個盲位。',
  question:'你拿 K♠️2♠️，加到 4.5bb 的頻率超過八成。把 2 換成 Q，為什麼連一次都不加了？',
  feedback:'先分兩步。如果不加注，這手牌會拿去平跟，還是直接棄牌？再看你手上的 K 擋掉了對手哪些可能回應加注的組合。',
  sections:[
    {title:'只少了八個人，K2s 從幾乎全部棄牌變成八成加注',paragraphs:[
      '只看比賽籌碼，HJ 可以加到 5.5bb，K2s 全部棄牌。剩 250 人，這個價格沒變，還是全部棄牌。到了 180、160、152 人，解給的非全下尺寸都是 4.5bb。這三次就可以先把尺寸的影響放到一邊。',
      'UTG 已經開了 2bb。假設你加到 4.5bb，後面四家都棄牌，回到 UTG。他面前有 9bb，再補 2.5bb 就能打 11.5bb 的底池，還有 17.5bb 在身後。他也可以把剩下的 20bb 推進來，逼你再決定。',
      '現在拿 K2s，碰到全下很難繼續。對手只跟，翻出 K、8、4，中了頂對也不見得領先。既然這兩種結果都不容易處理，為什麼還要把 K2s 放進加注範圍？'
    ],chart:chart('面對 UTG 開 2bb，HJ 拿 K2s 非全下加注的頻率',()=>stages(hj,id=>raised(id,'K2s')),
      '剩 160 人只加了約 4%，剩 152 人變成 83%。這一段連下注價格都沒換，值得把整張範圍拉出來比較。','raise')},
    {title:'多了六組小 K，整體加注率卻只動了 0.02%',paragraphs:[
      '看整體。兩個階段加到 4.5bb 各佔 8.23% 和 8.25%。只看這一行，會以為可以照同一套牌打。先拿四組 K2s、四組 K3s，各自乘上加注的頻率，看看八組裡有多少用來加注。',
      '兩手合計，從約半組變成六組半。另一頭，KJs 原本約 83% 加注，現在只剩 26%。TT 原本還有將近三成加，現在全部跟注。這兩手加起來就少掉四組多。',
      'KJs 和 TT 都還在打，只是改成平跟 2bb 看翻牌。對照 HJ 整體平跟率，也從 2.29% 增加到 3.31%。要把加注範圍弄懂，得連旁邊這段平跟一起看。'
    ],chart:chart('HJ 加到 4.5bb 的組合，兩組牌各留下多少？',()=>[
      ['小 K','K2s','K3s'],['KJs、TT','KJs','TT'],
    ].flatMap(([label,...hands])=>[3,4].map(i=>{
      const n=nodes[hj[i]];
      return [(i===3?'160 ':'152 ')+label,two(hands.reduce((s,h)=>s+comboWeight(h,n.hands[h],2),0))];
    })),'小 K 只算 K2s、K3s。這四手能看出替換方向，剩下的差額還分散在別的牌，沒有逐組一對一換掉。','raise',' 組')},
    {title:'手上有一張 K，擋住什麼？又希望哪些牌還在？',paragraphs:[
      'UTG 的 KK 和 AK 都會開。你拿 K♠️，六種 KK 變成三種，十六種 AK 變成十二種。光這七組，換成 K♠️J♠️ 也擋掉一樣多。若對手願意拿這些牌打到底，少遇到幾組就有幫助。',
      '差在第二張牌。J♠️ 再拿走三組 JJ，也各拿走一組 AJs、QJs。假如 JJ 會再推，擋到它很好。假如 QJs 會棄牌，擋掉它反而減少了直接收池的機會。2♠️ 對這幾手完全沒有影響。',
      '所以不能把擋掉的開池組合通通當成擋掉的強牌。這裡用的是 UTG 最初開到 2bb 的權重。這張桌有 UTG 面對小盲加到 4.5bb 的解，但換成 HJ 加注，後面的人數和翻後位置都變了。JJ 和 QJs 的回應先當成假設。'
    ],chart:chart('剩 152 人，扣掉 HJ 的底牌後，UTG 少掉幾組開池？',()=>['K2s','KJs'].flatMap(h=>{
      const {blocked}=group(utg[4],h);
      return [[h+' 擋 KK、AK',count(blocked,/^(KK|AK.)$/)],[h+' 擋其他',count(blocked,/^(?!KK|AK.)/)]];
    }),'KJs 另外擋了更多開池牌，卻比 K2s 少加。再看如果不加，兩手各能保留什麼。',null,' 組',2)},
    {title:'同樣都 cover 對手，輸給小盲只剩 2bb',paragraphs:[
      '先看最好的情況。只跟 UTG 打光，輸了還有 16bb，他輸了卻要出局。假設兩人等額對押、先不計底池裡其他人的錢，用 ICM 換算獎金後，HJ 比只算籌碼多要約 3% 的勝率就能打平。換成 UTG 的角度，多要十五個以上。',
      '這個額外門檻叫風險溢價。換成對 36bb 的小盲，你還是輸了不出局，門檻卻變成 9% 以上。如果小盲再加一次，剛才對 UTG 的優勢並不會跟著你走。',
      'HJ 能加到 4.5bb，等其他幾家行動後再做選擇。若想把壓力一次給滿，推到能讓小盲打光的 36bb，K2s 反而比直接蓋牌少約 0.80 個獎金解 EV 單位。這裡最大的對手只有 36bb，多出的 2bb 不會輸掉。'
    ],chart:chart('剩 152 人，兩個對手各自承擔的風險溢價',()=>[
      ['HJ 對 UTG',risk(3,0)],['UTG 對 HJ',risk(0,3)],['HJ 對 SB',risk(3,6)],['SB 對 HJ',risk(6,3)],
    ],'前兩列相差 12% 以上，後兩列差不到 4%。這是兩家打光的比較，沒有換算成對手遇到 4.5bb 會蓋多少。',null,rpUnit)},
    {title:'KQs 拿去加也能賺，為什麼還要留著平跟？',paragraphs:[
      '假設你平跟，後面沒有人再加。翻出 K、7、4，對手拿 KJs。KQs 有機會在他也中頂對的情況下拿價值。拿 K2s，遇上同一手牌反而很難跟到底。這就是平跟替兩手保留下來的價值有多不一樣。',
      'KQs 加到 4.5bb 比蓋牌多約 0.007，平跟卻多約 0.026。KJs 的加注和平跟只差約 0.0002。換成 K2s，平跟已經明顯輸給蓋牌，加注卻只贏蓋牌約 0.0008。',
      'K2s 雖然常加注，改成直接棄牌可能只損失一點點。拿它平跟，損失反而大得多。這些細小差距也可能受求解精度影響，不必因為 K2s 和 K3s 的頻率略有差異，就分成兩條規則來記。',
      '同樣擋住 KK 和 AK，K2o 卻每次棄牌。沒有了用兩張底牌做成同花的機會，加到 4.5bb 比棄牌少約 0.00047 GTOW EV。差距很小，實戰可把 K2s 當作同花 K 的邊界，不必再往不同花 K 延伸。'
    ],chart:chart('剩 152 人，HJ 加到 4.5bb 的 EV 減去平跟 EV',()=>['K2s','KJs','KQs'].map(h=>
      [h,gap(hj[4],h,'R4.5','C')]),
      'K2s 那根最長，因為平跟的代價大。拿來決定是否必須加注，還要再跟蓋牌比一次。',null,ev)},
  ],
  rule:'看一手常拿來 3bet 的弱牌，先算不加還能不能跟。能擋強牌、又沒有多少平跟價值的牌，才值得和那些本來就能平跟的牌分開練。',
  transfer:'同樣有一張 K，換成 K2o，能不能一起加到 4.5bb？',
  resolution:'K2o 全部棄牌。兩手都能擋掉相同數量的 KK 和 AK，K2o 卻少了用兩張底牌聽同花的機會。加注比棄牌還少 0.00047，剛好落在這條很薄的邊界外。',
};

const queens={
  id:'approach-near-early-queens',title:'CO 只比 UTG 多 2bb，QQ 怎麼有六成多平跟？',
  tags:[...tags,'CO','QQ','JJ','KK','平跟'],focus:'QQ',
  approachStudy:'approach/near/CO-UTG/152/QQ/call/160',
  pressurePreset:{track:'near',remaining:152,hero:4,villain:0},
  nodeIds:[...lastTwo(co),utg[4]],
  intro:'剩 152 人的千人賽，22bb 的 UTG 開到 2bb。前面三家棄牌，你坐 CO，拿著 24bb 和一對 Q。後面還有 BTN 32bb、SB 36bb、BB 34bb。這裡如果只跟，兩個盲位很容易便宜進來，真的值得嗎？',
  question:'打算用 QQ 拿價值，最希望哪幾手牌繼續？打算讓兩張高牌棄牌，手上兩張 Q 又能擋到多少？',
  feedback:'先從對手的 AK 開始。你拿一對 Q，十六組 AK 全在。把自己的牌換成一對 K，對手的 AK 少了一半。看起來只是高一級的口袋對，會想把底池打到多大，差距卻很明顯。',
  sections:[
    {title:'同樣都能加到 5bb，QQ 有三種分配',paragraphs:[
      '先看不計獎金的 Chip EV。QQ 約三成平跟，其餘加到 5bb。加注只比跟注多約 0.001bb。到了剩 250 人，價格沒變，QQ 幾乎全加，這次加注比跟注多約 0.125 個獎金解 EV 單位。兩桌單位不同，差額要分開看。',
      '剩 180、160 人，這套解分別給 4bb、4.5bb，QQ 還是很常加。最後剩 152 人，加注尺寸又回到 5bb，QQ 卻有 65.77% 只跟。六組裡面，差不多有四組準備先看後面幾家怎麼做。',
      '把同價的三次挑出來，就知道光看要放幾個大盲不夠。UTG 一開始願意開的牌在變，打輸這一手會損失多少獎金 EV 也在變。'
    ],chart:chart('UTG 開到 2bb，CO 拿 QQ 平跟的頻率',()=>stages(co,id=>rate(id,'C','QQ')),
      '剩 25% 和 15.2% 同樣能加到 5bb，一次幾乎都加，另一次以跟為主。接下來先固定最後這一桌。','call')},
    {title:'才差兩個大盲，誰比較怕誰？',paragraphs:[
      '只跟 UTG 打光，兩人最多各放 22bb。你輸了留 2bb，UTG 輸了就出局。換成身後三家，不管跟哪一家打光，都得把手上的 24bb 全押上去，輸了就是你出局。',
      '用 ICM 衡量不同籌碼分布對獎金的影響。先假設兩家等額對押，不算其他人投入的籌碼。比只看籌碼還得多多少勝率才打平，就是風險溢價。CO 對 UTG 也要多 10% 以上，雖然能活下來，輸掉之後只剩兩個大盲，代價還是很高。',
      '所以「我 cover  UTG」只說對了第一段。即使後面都棄牌，CO 加到 5bb、UTG 推回 22bb，你還得再決定要不要放進去 17bb。若先遇到 BTN 全下，輪到自己時，可能連最後 2bb 都要一起賭。'
    ],chart:chart('剩 152 人，CO 和各家打光的風險溢價',()=>[
      ['CO 對 UTG',risk(4,0)],['UTG 對 CO',risk(0,4)],['CO 對 BTN',risk(4,5)],
      ['CO 對 SB',risk(4,6)],['CO 對 BB',risk(4,7)],
    ],'後三家給你的壓力幾乎一樣。這個對押試算沒有算已經在底池裡的錢，也不能把三個數字加起來。',null,rpUnit)},
    {title:'QQ 和 KK 留給 UTG 的兩張高牌差多少？',paragraphs:[
      'UTG 的 AK、AQ 不分花色都開到 2bb。你拿 Q♠️Q❤️，AQ 只剩兩張 Q 可以配四張 A，變成八組。假設對手拿 AQ，翻出 Q、7、4，他中頂對，你中三條。可惜你先擋掉了一半有機會這樣跟注的牌。',
      '換成 K♠️K❤️。現在對手十六組 AQ 都在，十六組 AK 卻只剩八組。對上 QQ 兩張都能靠中對反超的 AK，遇到 KK 時只剩 A 這一張高牌。拿 KK 加注，就算對方拿 AK 繼續，處境也比拿 QQ 舒服得多。',
      '假設 UTG 願意拿 AQ 跟到 5bb，KK 就有機會向這批明顯落後的牌拿價值。假設 UTG 拿 AK 再推，QQ 就得更常碰上兩張高牌。這兩種推演只用開池的牌量，沒有 UTG 面對 CO 加到 5bb 的逐手回應。'
    ],chart:chart('扣掉 CO 的底牌，UTG 開池時還有幾組 AK、AQ？',()=>['QQ','KK'].flatMap(h=>{
      const {kept}=group(utg[4],h);
      return [[h+' 對 AK',count(kept,/^AK/)], [h+' 對 AQ',count(kept,/^AQ/)]];
    }),'這裡保留原本開到 2bb 的權重。這兩手都全開，才剛好是完整的八組或十六組。沒有把它們當成會跟注全下的牌。',null,' 組',2)},
    {title:'如果是為了少冒風險，JJ 也會多跟嗎？',paragraphs:[
      '先退回剩 160 人。JJ 幾乎九成平跟，QQ 卻有將近 95% 加到 4.5bb。只要背成 JJ 跟、QQ 加，這張桌的輪廓看起來很簡單。',
      '再往前走到剩 152 人。QQ 開始多跟，JJ 卻反過來少跟。兩手都沒有棄牌，現在都花六成多的比例平跟，其他加到 5bb。光看這兩格，很難再畫出一條「從哪一對開始加」的線。',
      '先看兩手改成加注會少賺多少。JJ 約 0.00084，QQ 約 0.00157，都是同一個決定內的獎金解 EV 差。兩種打法很接近，收斂誤差就可能影響分配。不能把頻率變化的幅度，當成做錯的代價。',
      'CO 拿 TT 約 57% 平跟，和 JJ 的 62% 很接近。但 TT 還有約 32% 棄牌，平跟和棄牌只差約 0.00025 GTOW EV。JJ 平跟則比棄牌多約 0.054。兩手牌跟得一樣多，放棄的代價卻很不一樣。'
    ],chart:chart('同一個 CO，JJ 和 QQ 平跟 2bb 的頻率',()=>['JJ','QQ'].flatMap(h=>[3,4].map(i=>
      [h+(i===3?' 160 人':' 152 人'),rate(co[i],'C',h)])),
      '兩手往相反方向移動，最後落在很近的位置。這兩次的加注價差半個大盲，別把整段變化都歸給離錢圈剩幾人。','call')},
    {title:'想省掉翻後的決定，乾脆推 24bb 呢？',paragraphs:[
      '只跟要先放 2bb。後面有人再加，自己還有 22bb 能決定。代價是大盲再補 1bb 就可能看翻牌。像翻出 A、8、3，拿 QQ 的你可能要同時面對兩個人，很難再像翻前那麼有把握。',
      '直接推能讓一些帶 A、K 的牌放棄，卻也放棄了看到其他人怎麼做再決定的機會。剩 152 人，拿 QQ 直接推 24bb 比平跟少約 0.13。這個差額比剛才加到 5bb 或只跟的差距大了八十倍以上。',
      '到了 KK，全下的 EV 比跟注高，可是加到 5bb 還更好。先讓對手有空間拿較弱的牌跟進來、或主動加回去，這時候很有價值。判斷一手牌想不想多拿價值，還得再決定用哪個價格收。'
    ],chart:chart('剩 152 人，CO 直接推 24bb 的 EV 減去平跟 EV',()=>['TT','JJ','QQ','KK'].map(h=>
      [h,gap(co[4],h,'R24','C')]),
      '從 QQ 到 KK，排序才翻過去。KK 加到 5bb 又比直接推多約 0.07，所以這張圖只能拿來排除一部分選項。',null,ev)},
  ],
  rule:'只比開池方多幾個大盲，先看輸了還剩多少，再看誰能讓你連那幾個大盲也賠進去。拿口袋對比較跟和加時，記得數一數希望對方跟注的牌還剩幾組。',
  transfer:'同桌拿 TT，看到 CO 有一半以上平跟，可以跟 JJ 一樣完全不棄牌嗎？',
  resolution:'TT 還有約 32% 蓋牌。跟注的 EV 比棄牌低 0.00025，已經貼近邊界。JJ 平跟則比蓋牌多約 0.054。兩手平跟的比例差不到 6%，能不能棄牌卻是另一個問題。',
};

const button={
  id:'approach-near-early-button',title:'BTN 的 QJs，勝率還在降，怎麼又可以跟了？',
  tags:[...tags,'BTN','QJs','JTs','同花連張'],focus:'QJs',
  approachStudy:'approach/near/BTN-UTG/152/QJs/call/160',
  pressurePreset:{track:'near',remaining:152,hero:5,villain:0},
  nodeIds:[...lastTwo(btn),utg[3],utg[4]],
  holding:'QsJs',
  intro:'千人賽，UTG 拿 22bb 開到 2bb，一路棄牌到 32bb 的 BTN。你拿 Q♠️J♠️，後面剩小盲 36bb、大盲 34bb。兩家都比你深，不過只要能看翻牌，你一定最後行動。',
  question:'剩 160 人時，解裡這手牌九成多直接棄牌。剩 152 人，怎麼反過來有九成多平跟？',
  feedback:'這兩次連你可以加到 4.5bb 的價格都一樣。若只看攤牌勝率，剩 152 人其實還略低。要找出有用的調整，得把「手上的牌變好」和「平跟比棄牌好一點」分開。',
  sections:[
    {title:'QJs 有兩次很常平跟，另一次還會直接推',paragraphs:[
      '只看籌碼，BTN 拿 QJs，約 46% 平跟，其他幾乎都推 32bb。這時全下的 EV 比跟注只高約 0.002bb。換成剩 250 人，能加到的尺寸一樣是 6bb，卻不再直接推，平跟增加到八成六。',
      '到剩 180 人，平跟突然掉到不到 5%。剩 160 人也差不多。最後剩 152 人，QJs 又回到九成多跟注。這三次很少用到 4.5bb，主要在跟注和棄牌之間換。',
      '看一下 BTN 所有牌。三次整體平跟是 2.60%、4.23%、5.87%。最後增加約 1.5%，看似很少。可是光四組 QJs，就有約三組半從蓋牌移到跟注。整體在慢慢放寬，落在邊界上的某一手可以變很多。'
    ],chart:chart('UTG 開到 2bb，BTN 拿 QJs 平跟的頻率',()=>stages(btn,id=>rate(id,'C','QJs')),
      '先看右邊三次，非全下加注都是 4.5bb。最後兩次相差超過 80%，光用加注變便宜解釋不通。','call')},
    {title:'如果能直接看完五張牌，要 QJs 還是 JTs？',paragraphs:[
      'UTG 的開池範圍從約 11% 縮到不到 10%。先假設兩個盲位都不打，拿掉你手上的兩張牌，再依 UTG 每個組合開到 2bb 的比例，算一路攤牌能分到多少底池。',
      '兩次都是 QJs 略好。可是剩 160 人，JTs 反而有將近六成平跟，QJs 只有約 6%。到剩 152 人，JTs 已經全部跟注，QJs 還會棄牌一小部分。',
      '假設翻牌是 9🔷8☘️2❤️。JTs 等 7 或 Q 都能成順，QJs 要等 T。換成 A🔷K☘️3❤️，兩手反而一樣都只差一個點數就能做成最大順子。QJs 等 T，JTs 等 Q。把五張牌一次發完，看不出哪手比較容易在對方下注時繼續。'
    ],chart:chart('BTN 對 UTG 開池範圍的估計單挑勝率',()=>['QJs','JTs'].flatMap(h=>[3,4].map(i=>
      [h+(i===3?' 160 人':' 152 人'),percent(group(utg[i],h).eq)])),
      '每一手都略降。這裡沒有算兩個盲位再加注，也沒有預設見到翻牌之後一定能免費看完。')},
    {title:'好不容易中一對，有多少對手剛好也中、還贏你？',paragraphs:[
      '拿 QJs，假設翻牌 Q、7、3。對手拿 AQ、KQ，兩家都有頂對，你卻輸踢腳。把 Q 換成 J，這次要擔心的是 AJ、KJ。先不管公共牌，把這四種牌在 UTG 開池範圍裡的組數加起來，看哪手常碰到這種問題。',
      '拿走一張 Q，AQ 還有十二組。KQ 則得看 UTG 到底開了幾組不同花的 KQ。剩 160 人，KQo 全開，到了 152 人只開六成二左右。再加上 AJo 從全開降到不到三成，QJs 擔心的這一段就少了十組左右。',
      '現在換成 JTs。中 J 得考慮 AJ、KJ、QJ，中 T 得考慮 AT、KT、QT。雖然多列了兩種牌，UTG 的 KJo、QJo、ATo、KTo、QTo 在剩 152 人時卻通通不開。真的留在範圍裡的反而比較少。'
    ],chart:chart('扣掉 BTN 底牌，UTG 可能同中一對且踢腳更大的開池組數',()=>[
      ['QJs',/^(AQ|KQ|AJ|KJ)/],['JTs',/^(AJ|KJ|QJ|AT|KT|QT)/],
    ].flatMap(([h,re])=>[3,4].map(i=>[h+(i===3?' 160 人':' 152 人'),count(group(utg[i],h).kept,re)])),
      '這是翻前的候選組合數，還沒乘上兩家真的一起中對的機率。口袋對和其他高牌照樣能贏你，所以這一段縮水，總勝率仍然可能下降。',null,' 組',2)},
    {title:'有位置，平跟兩個大盲也未必看得到翻牌',paragraphs:[
      '只要你跟進來，底池有 6.5bb。假設小盲棄牌，大盲再補 1bb 就能看三人池。若小盲先加注，還要等大盲跟 UTG 決定，你才知道要再補多少，或是直接放棄剛才的 2bb。',
      '單獨輸給 UTG，你還有 10bb。輸給兩個盲位中的任何一家就可能出局。用 ICM 把籌碼換算成獎金，在兩家等額對押、不計底池死錢時，算出比純籌碼多要的勝率，叫風險溢價。',
      '最後兩次，BTN 對 UTG 的風險溢價下降，對小盲卻都在 13% 以上。前一個方向變得比較能承受損失，並不代表後面也跟著安全。要知道兩盲在你平跟後會多常再加，還得有那條線的解。'
    ],chart:chart('BTN 跟哪一家打光？兩次風險溢價的變化',()=>[
      ['對 UTG',0],['對 SB',6],
    ].flatMap(([label,seat])=>[160,152].map(n=>[n+' '+label,risk(5,seat,n)])),
      '這裡只換對手和賽程。實際還能棄牌，也可能打多人池，不能把這個差額直接加到平跟的底池賠率上。',null,rpUnit)},
    {title:'跟注率相差 80% 以上，棄牌的代價也差那麼大嗎？',paragraphs:[
      '剩 160 人，QJs 跟注的 EV 比棄牌低 0.00044。剩 152 人，跟注的 EV 比棄牌高 0.00039。兩次都非常接近打平，數字小到連求解收斂程度都可能改變排序。不能從這個跳動反推某一個原因就值 80% 以上。',
      '拿 KJs 就不同。最後這桌，跟注的 EV 比棄牌高約 0.045 個獎金解 EV 單位。拿 KQs 更高。回去檢查自己的牌譜，如果習慣把這些 suited broadway 全部棄牌，先從 KQs、KJs 開始修。',
      '再拿 KQo 試一次。它平跟比棄牌差，卻有超過 97% 加到 4.5bb。拿走一張 K、一張 Q，擋到 AK、AQ、KK 和 QQ。兩手都有這個好處，KQs 還多了保留同花潛力、用位置打翻牌的選擇。',
      '固定剩 160 人，JTs 約 58% 平跟，平跟卻只比棄牌多約 0.00007 GTOW EV。拿 KJs 平跟比棄牌多約 0.011。兩手都常跟，實戰漏掉 KJs 的影響更大。'
    ],chart:chart('剩 152 人，BTN 平跟 2bb 的 EV 減去棄牌 EV',()=>['QJs','JTs','KJs','KQs','KQo']
      .map(h=>[h,gap(btn[4],h,'C','F')]),
      '最後一列跌到零以下，只能說 KQo 不想平跟。把加注拿回來比一次，才知道這手牌要不要打。',null,ev)},
  ],
  rule:'比較同花連張，先數兩家容易同中一對、自己卻被踢腳壓住的組合。再看後面誰能重開、跟錯一次會少賺多少，才知道哪一手需要優先調整。',
  transfer:'剩 160 人，JTs 已經有接近六成平跟。如果 JTs 每次都棄牌，會和放棄 KJs 損失一樣多嗎？',
  resolution:'JTs 跟注的 EV 比棄牌只高 0.00007，KJs 則多 0.01134。兩手都常跟，真正離棄牌比較遠的是 KJs。',
};

const contest=['UTG','CO'].map((seat,i)=>({
  seat,open:'t11623-'+seat,bb:'cold-11623-'+seat+'-BB',back:'cold-11623-'+seat+'-back',
  catchId:'cold-11623-'+seat+'-catch',jam:i?24:22,
}));
const small={
  id:'approach-near-early-small',title:'小盲拿 AJo，對 UTG 加到 5bb，對 CO 卻平跟？',
  tags:[...tags,'SB','CO','BB','AJo','AQo','4bet'],focus:'AJo',
  approachStudy:'approach/near/SB-UTG/160/AJo/raise/152',
  pressurePreset:{track:'near',remaining:160,hero:6,villain:0},
  nodeIds:[sb[3],sb[4],...sb.slice(0,3),'cold-11623-CO-SB','ai30-SB',
    ...contest.flatMap(({open,bb,back,catchId})=>[open,bb,back,catchId])],
  intro:'千人賽剩 160 人。你坐小盲有 36bb，大盲有 34bb。拿到 AJo，先看 22bb 的 UTG 開到 2bb，其他人都棄牌。下一手換成 24bb 的 CO 開，BTN 棄牌。兩次你都能補 1.5bb 平跟，或加到 5bb。',
  question:'CO 開得比 UTG 寬一倍，照理說比較容易遇到輸給 AJo 的牌。那要對哪一家加注？',
  feedback:'小盲對 UTG 拿 AJo 全部加到 5bb。對 CO 卻有 98.91% 只跟。先找出 CO 多開了哪些牌，再沿著大盲、開池方、小盲的順序走一遍，看看把底池加大會留下誰。',
  sections:[
    {title:'把價格固定在 5bb，先看對手換了什麼',paragraphs:[
      '先跟著 UTG 走。只算籌碼和剩 250 人時，小盲都能加到 7bb，AJo 從七成多加注變成約 3%。到了剩 180、160 人，小盲改加到 5bb，AJo 又變成最常拿去加注的一批牌。剩 152 人則加到 4.5bb。',
      '所以這次挑剩 160 人。UTG 和 CO 都開到 2bb，小盲的選項也一樣，都是棄牌、平跟、加到 5bb，或推到能把大盲打光的 34bb。把 AJo 拿去加到 5bb，比平跟多賺約 0.002。換 CO 開，就比跟少賺約 0.002。',
      '兩次的差距都很小，不必把一邊全加、一邊幾乎全部跟注看得太死。更值得追的是，CO 開了約 23% 的牌，UTG 只開約 11%，哪一批多出來的牌是你希望留著的？'
    ],chart:chart('對 UTG 開 2bb，小盲的 AJo 選非全下加注的頻率',()=>stages(sb,id=>raised(id,'AJo')),
      '若改挑剩 152 人，對 UTG 是 4.5bb，對 CO 卻是 5bb。下面固定在剩 160 人，兩條線的加注價格一樣，但兩個開池方還是差了 2bb 籌碼。','raise')},
    {title:'拿掉 A 和 J，還能跟多少手更差的牌一起中頂對？',paragraphs:[
      '假設翻牌是 A、7、3，你會希望對手拿 ATo 或 A9o。換成 J、7、3，對方的 KJo、QJo 也都能跟注。把自己的一張 A 或 J 扣掉，這四手不同花的牌各剩九組。',
      'CO 四手都開，合計三十六組。UTG 卻只開一點點 ATo 和 KJo，四手合起來連一組都不到。這就是 AJo 平跟 CO 時，有機會多留住的價值。後面還有大盲，先跟進去仍然不能保證看到翻牌。',
      '試著把 AJo 加到 5bb。假設大盲已經棄牌，CO 的三十六組裡，約三十三組半直接放棄。你能當場收下底池，但也少了兩家都中頂對時，靠更大踢腳向 CO 拿價值的機會。'
    ],chart:chart('小盲拿 AJo，對手原有幾組 ATo、A9o、KJo、QJo，後來放棄幾組？',()=>contest.flatMap(({seat,open,back})=>{
      const weaker=/^(ATo|A9o|KJo|QJo)$/;
      return [[seat+' 開池',count(group(open,'AJo').kept,weaker)],
        [seat+' 遇 5bb 棄牌',count(group(back,'AJo','F').kept,weaker)]];
    }),'同位置的第二列包含在第一列裡。先按開到 2bb 的比例保留組合，再乘遇到 5bb 的棄牌率。只扣小盲的兩張牌，沒猜其他人棄掉什麼。',['raise','fold','raise','fold'],' 組',2)},
    {title:'先讓大盲決定，他拿 KJs 或 88 怎麼打？',paragraphs:[
      '小盲加到 5bb，底池已經有 9bb。大盲還要面對兩家，這套解讓他選蓋牌、加到 10bb 或推 34bb。沒有平跟的選項，所以不能拿這張表判斷實戰中跟到 5bb 一定會虧。',
      'UTG 開池時，大盲的 KJs 全部棄牌，88 也有九成多棄牌。換 CO 開，KJs 幾乎全部直接推，88 有約四分之三推。大盲輸給小盲會出局，這個風險沒變。變的是前面兩家能帶到這一步的牌。',
      '把小盲的 AJo 扣掉，估計大盲整段推 34bb 的頻率從約 0.14% 變成 3.65%。如果大盲真的推，開池方還要先表態。只有大盲棄牌，下一段兩家單獨對抗的資料才用得上。'
    ],chart:chart('小盲加到 5bb，大盲拿這手牌推到 34bb 的頻率',()=>['KJs','88'].flatMap(h=>
      contest.map(({seat,bb})=>[seat+' 開 · '+h,rate(bb,'R34',h)])),
      '圖上固定大盲的牌，沒有指定小盲拿 AJo。CO 開時，小盲整體有約 15% 加到 5bb，UTG 開時只有約 8%。兩家的範圍都換了。','jam')},
    {title:'AJo 擋了會反推的牌，也擋了原本會棄掉的牌',paragraphs:[
      '現在大盲棄牌了。先看 UTG 的反應。他拿 AQo，有約 59% 棄牌，兩成加到 10bb，約 15% 推到 22bb，剩下才平跟。換成 CO 拿 AQo，卻每次都推到 24bb。你拿 AJo，能不能逼走一手更好的 A，光看這兩次就差很多。',
      '再把小盲手上的牌算回來。你拿 AJo，少了三組對手的 AKo，也少了三組 JJ。UTG 的 AKo 全部直接推，JJ 也幾乎全部直接推。光這兩手就少了約六組反推。可是你也擋掉約四組多本來會棄牌的 AJo。',
      '把每手都加起來，兩個位置都擋掉更多棄牌。不能只比組數，因為原本棄牌就比較多。拿掉跟 AJo 衝突的牌以後，UTG 和 CO 都還是約一半棄牌。看起來很接近，棄牌的卻可能是領先你的 AQo，或是你很想留下的 ATo。'
    ],chart:chart('大盲蓋後，小盲的 AJo 從開池方各段回應擋掉幾組？',()=>contest.flatMap(({seat,back,jam})=>
      [['蓋','F'],['推','R'+jam]].map(([label,c])=>[seat+' '+label,count(group(back,'AJo',c).blocked,/./)])),
      '只列蓋牌和全下。跟注、加到 10bb 的部分另算。UTG 原有約 55 組會推，CO 有約 108 組，兩邊不能直接拿擋掉的組數當機率。',['fold','jam','fold','jam'],' 組',2)},
    {title:'兩邊碰到全下都棄牌，跟錯的代價差多少？',paragraphs:[
      'UTG 推到 22bb，小盲已經放 5bb，再補 17bb，爭奪 46bb。對上 UTG 這批反推牌，AJo 估計只有約 34% 攤牌勝率，連只算籌碼要的 37% 都不到。解裡全部棄牌，跟注的 EV 比棄牌低約 0.91 個獎金解 EV 單位。',
      '換 CO 推到 24bb，要補 19bb 爭 50bb。這次 AJo 的估計勝率接近 43%，超過純籌碼的 38%，解裡卻依然全部棄牌。輸給 CO 只剩 12bb。籌碼夠跟，考慮獎金後不見得夠，實際跟注的 EV 比棄牌低約 0.11。',
      '最後要記得，AJo 十二組對 UTG 都加到 5bb，對 CO 只有約 0.13 組走這條路。你很少遇到後面這個決定。回頭看這一手，真正值得先練的，是在前面就想到加注會把哪些較差的牌趕走。',
      '剩 160 人，把 AJo 換成 AQo。SB 面對 UTG 的 AQo 每次平跟，面對 CO 卻約 96% 加到 5bb，其餘直接推。加到 5bb、BB 棄牌、CO 推回來，SB 這時每次都跟。遇到 UTG 的 AQo 第一步就沒加注，不能把後面沒出現的跟注率當成零。'
    ],chart:chart('大盲蓋、開池方反推，AJo 的估計攤牌勝率和純籌碼門檻',()=>contest.flatMap(({seat,back,catchId,jam})=>{
      const call=jam-5;
      return [[seat+' 勝率',percent(group(back,'AJo','R'+jam).eq)],
        [seat+' 門檻',percent(call/(nodes[catchId].pot+call))]];
    }),'勝率從反推的組合逐一加權。門檻是還要補的籌碼除以跟完的底池，沒有直接加上風險溢價。跟注或棄牌仍要回到小盲這一步的獎金解。')},
  ],
  rule:'對手開得寬，先看自己平跟可以留住哪些較差的牌。再看加注會逼走較好還是較差的牌，身後有誰能再加，最後才評估自己能不能跟注全下。',
  transfer:'剩 160 人，手上的 J 換成 Q。AQo 會跟 AJo 一樣對 UTG 加、對 CO 跟嗎？',
  resolution:'剛好反過來。AQo 對 UTG 全部跟注，對 CO 約 96% 加到 5bb，其餘直接推。加到 5bb、大盲蓋、CO 推回來，這次 AQo 每次都跟注。對 UTG 的 AQo 一開始就沒加，不能替它填一個跟注全下率。',
};

export const approachNearEarly=[jacks,king,queens,button,small];
