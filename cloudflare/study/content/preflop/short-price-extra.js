import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus,shareOf} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {lesson} from './short-price-evidence.js';

const depths=[10,12,14,17];
const first=depths.map(d=>'d'+d+'-UTG-UTG+1-2');
const after=depths.map(d=>'br-d'+d+'-UTG-UTG+1-2-RAI-F-F-F-F-F-F');
const next=['d14-UTG+1-LJ-2','d17-UTG+1-LJ-2'];
const ninesCall=(id,code)=>versus(id,'99',code);
const valueByDepth=(ids,read)=>ids.map((id,i)=>[depths[i]+'bb',read(id)]);
export const nines=lesson('nines','9s9h',[...first,...after,...next],
  ['UTG+1','UTG','10bb','14bb','17bb','88'],{
  title:'UTG 只開 2bb，99 在 10bb 幾乎都棄牌，怎麼深一點反而推？',
  intro:'你在 UTG+1 拿 9♠️9❤️。全桌 10bb，UTG 開到 2bb，你後面還有六家。原解約 95% 棄牌。到 12bb、14bb 和 17bb，UTG 都開到 2bb，你的 99 卻每次全下。',
  question:'如果多推幾個大盲才能贏同樣的 4.5bb，為什麼反而更願意推？',
  feedback:'UTG 有兩種開池方式。當他選擇 2bb，有多少牌會再跟你全下，會跟的那批牌裡有多少比 99 大的口袋對，兩件事要分開看。',
  focusByNode:Object.fromEntries(after.map(id=>[id,'88'])),
  sections:[
    step('先量一次全下和棄牌差多少',[
      '10bb 這手只有約 5% 推，全下比棄牌少 0.005bb。到 12bb 每次推，卻也只多 0.029bb。看到動作幾乎對調，先別把第一次的全下當成大錯。',
      '在 14bb 和 17bb，全下分別多 0.49 和 0.689bb。原本一張桌子最容易誤讀的地方在於 UTG+1 的選項。10、12、14bb 在此只能棄牌或推。17bb 多了加到 5bb，但仍沒有平跟。',
    ],'UTG 開到 2bb，UTG+1 的 99 全下相對棄牌的 EV',()=>valueByDepth(first,id=>gap(id,'99','RAI','F')),
    '17bb 加到 5bb 比棄牌多 0.666bb，全下又多 0.023bb。前面三桌沒有這個尺寸。'),
    step('假設後面六家都棄牌，UTG 會讓你直接贏幾次？',[
      'UTG 在 10bb 約有 3.56% 開到 2bb。到 17bb 約有 15.78% 選同一個尺寸。後一桌多出來的開池裡，有許多還能在你全下後棄牌。',
      '每一桌都先讓你推。LJ 開始一路棄到大盲，UTG 才再做決定。只扣掉你的 99，估計他在 10bb 棄約 44.18%，到 17bb 約 61.81%。',
      '你沒有辦法保證身後六家都棄牌。這個比例描述 UTG 在等到他行動時的反應，不能當成你在 UTG+1 全下就能贏到 4.5bb 的機率。',
    ],'六家都棄後，UTG 面對 99 的全下有多常棄牌？',()=>valueByDepth(after,id=>percent(ninesCall(id,'F').share)),
    '分母是 UTG 已開 2bb 的牌，按他的跟棄頻率加權，只扣兩張 9。','%','fold'),
    step('被跟注時，12bb 有更好的處境嗎？',[
      '這個問題的答案剛好反過來。你對 UTG 跟注牌的單挑權益從約 35.34% 略降到 34.28%。12bb 的好處不能歸給被跟注時比較容易贏。',
      '到了 14bb 和 17bb，才升到約 38.68% 和 41.82%。例如 17bb 的 UTG 有十二組 AKo 和十二組 AQo 願意跟。這些牌有兩張高張能反超你，但你不必像對上一對 K 那樣主要指望補一張 9。',
    ],'UTG 跟注全下時，99 在單挑平均能分到多少？',()=>valueByDepth(after,id=>percent(ninesCall(id,'C').eq)),
    '每一桌只把願意跟的牌放進分母。平手算一半，不含其他玩家先跟注的分支。','%'),
    step('TT 以上明明多了，怎麼被跟時反而好打？',[
      '10bb，扣掉 99，UTG 願意跟的約 24.32 組裡，光 AA 和 KK 就十二組，已接近一半。算上約 3.82 組 QQ 和 1.12 組 JJ，TT 以上約占七成。',
      '17bb，TT 到 AA 三十組全跟，但總共約有 73.98 組願意跟，較大的口袋對只占四成左右。再看小一級的 88，10bb 約 0.636 組開到 2bb 後跟注全下。17bb 六組先開到 2bb，其中約 87% 跟，估計 5.22 組。',
      '17bb 的 UTG 拿 88 跟注比棄牌低約 0.002bb，仍經常跟。實戰若他把這些 88 都棄掉，你推時能更常贏到開池，卻也少了被較小對子跟到的好處。',
    ],'你拿 99，TT 到 AA 占 UTG 跟注全下的多少？',()=>valueByDepth(after,id=>
      shareOf(ninesCall(id,'C'),['TT','JJ','QQ','KK','AA'])),
    '估計頻率要同時看對手先用 2bb 開池的組數，以及其中願意跟的比例。','%'),
    step('兩個人都往後移一位，哪一個選項出現了？',[
      '換成 UTG 棄牌、UTG+1 開 2bb，輪到你坐 LJ。14bb 仍然只有棄或推，99 推多 0.53bb。17bb 這次可以平跟。推多 1.143bb，跟多 1.12bb，兩個都比棄牌賺得多。',
      '換成 88，17bb 全下和平跟都顯示多 0.434bb。這一桌的平跟值得考慮。但在剛才 17bb 的 UTG+1，看不見平跟是因為沒有這個選項。不能把兩種情況都說成不想平跟。',
    ],'UTG+1 開到 2bb，LJ 的 88 和 99 推比棄牌多多少？',()=>next.flatMap((id,i)=>
      ['88','99'].map(h=>[(i?'17bb ':'14bb ')+h,gap(id,h,'RAI','F')])),
    '只比較兩個深度都有的全下與棄牌。平跟要另外回到 17bb 的決策看。'),
  ],
  transfer:'回到最前面，UTG 開到 2bb，UTG+1 拿 TT。在 10bb 也只和棄牌打平嗎？',
  resolution:'不是。TT 推比棄多 0.382bb，到 12bb 多 0.653bb。同在第一個回應的位置，99 接近打平的情形沒有延伸到 TT。',
  rule:'先看小尺寸開池的牌，再看其中哪些會跟注全下。被跟時的對局和讓對手棄牌的機會可以朝相反方向變化。',
});

const table=d=>['UTG','LJ','HJ'].map(p=>'d'+d+'-'+p+'-CO-2');
const fronts=['UTG','LJ','HJ'];
const replies=fronts.map(p=>'br-d14-'+p+'-CO-2-RAI-F-F-F');
const fives=(d,h='A5s')=>table(d).map((id,i)=>[d+'bb '+fronts[i],gap(id,h,'RAI','F')]);
export const five=lesson('five','Ah5h',[table(14)[1],...depths.flatMap(table),...replies,'c14-HJ','br-d17-HJ-CO-2-RAI-F-F-F'],
  ['CO','14bb','ATo','A6s','UTG','LJ','HJ'],{
  title:'CO 拿 A5s，從哪一位開到 2bb 開始值得推？',
  intro:'每人 14bb，LJ 開到 2bb，HJ 棄牌。你在 CO 拿 A❤️5❤️，BTN 和兩盲還沒行動。推比棄牌多 0.07bb。若改成最前面的 UTG 開，或隔壁的 HJ 開，答案會怎麼變？',
  question:'如果 HJ 拿 A8o 開到 2bb，面對你推會全棄。你會更想推嗎？你拿 A9s 時，打掉 A8o 的意義還一樣嗎？',
  feedback:'A5s 想打掉壓制自己的 A8o。A9s 卻領先 A8o，推走它的好處在於不讓它反超。對方有同一手開池後棄牌，對兩種底牌的意義不同。',
  focusByNode:{[replies[0]]:'ATo',[replies[1]]:'ATo',[replies[2]]:'A8o','c14-HJ':'ATo','br-d17-HJ-CO-2-RAI-F-F-F':'A8o'},
  sections:[
    step('先固定 14bb，再換開池者',[
      '面對 UTG，A5s 推比棄牌少 0.056bb，平跟也少 0.001bb。平跟和棄牌都出現在原解，沒有選全下。換 LJ 開，推多 0.07bb，平跟也多 0.054bb，只差 0.016bb。',
      '再換成 HJ，推多 0.16bb，跟多 0.112bb。自己還在 CO，後面三家也都一樣。最有用的分界在於，對前面那位用全下取代棄牌會虧，對後兩位放棄這手則會錯過獲利。',
    ],'14bb，CO 拿 A5s 全下相對棄牌的 EV',()=>fives(14),
    '三桌都只開到 2bb，其他人在輪到 CO 之前都棄牌。'),
    step('10bb、12bb 也要等到 LJ 開池嗎？',[
      '10bb 對 UTG，A5s 推反而多 0.11bb。對 LJ、HJ 也都能推。這一桌的 HJ 開 2bb 不到 1%，大多數想入池的牌直接推，不能把常見的 HJ 推牌範圍拿來算。',
      '到 12bb，UTG 開到 2bb，你拿 A5s 約 59% 推，推比棄只多 0.001bb。對 LJ 或 HJ 則每次推。若只記得三桌都能推，就會漏掉後兩桌每次棄錯可少賺約 0.18 到 0.19bb。',
    ],'10bb、12bb 各換三位開池者，CO 的 A5s 全下減棄牌',()=>[...fives(10),...fives(12)],
    '同一位置跨碼量時，開池者選擇 2bb 的牌和你要多投入的籌碼一起改變。'),
    step('先讓後面三家棄牌，哪一位開池者會放棄？',[
      '回到 14bb。假設 CO 推，BTN、小盲、大盲棄牌，開池者才開始回應。UTG 的 ATo 全棄，LJ 的 ATo 卻都跟。HJ 根本不會在這裡拿到 ATo，這手起初就直接推了。',
      '你拿 A❤️5❤️，UTG 還有九組 ATo 會棄，LJ 則有約 4.86 組 ATo 跟。只盯著這一手，你也許會猜 UTG 更常棄。但加總所有牌，扣掉 A5s，UTG 估計棄 51.99%，LJ 約 54.79%，HJ 約 56.57%。',
      '對 UTG 的全下是用來檢查原因的假設。原解不拿這手 A5s 推，這桌有真實的回應是因為 CO 會拿其他手牌推。試算保留 UTG 面對整段全下的打法。',
    ],'14bb，假設 CO 持 A5s 推、後面三家都棄，開池者估計棄牌比例',()=>replies.map((id,i)=>
      [fronts[i],percent(versus(id,'A5s','F').share)]),
    '分母是扣掉 A5s 後開到 2bb 的牌，沒有估算另外三家棄牌的機率。','%','fold'),
    step('打掉的牌都比自己強嗎？',[
      '看 HJ。A8o 原本十二組都開到 2bb，扣 A❤️ 剩九組，九組都會棄。若能和 A8o 打到攤牌，A5s 估計只分到約 38.78%。讓它棄牌，你避開了一手常輸踢腳的對局。',
      '另一手是 KTo。它在 HJ 的十二組都開到 2bb，也都棄給全下。這次 A5s 單挑約有 59.64% 權益，仍然樂意讓它放棄其餘約四成。你手上的 5 沒擋住這兩種會棄的牌。',
      '真的跟注的牌呢？三桌對開池者跟注牌的估計權益，依序只有 32.95%、33.62%、33.79%。不能因為對著他開池的 KTo 領先，就推斷全下被跟還是領先。',
    ],'CO 假設拿 A5s 全下，單挑願意跟注的開池者能拿回多少？',()=>replies.map((id,i)=>
      [fronts[i]+' 跟',percent(versus(id,'A5s','C').eq)]),
    '按實際跟注比例加權，平手算一半。只看兩家單挑，不能直接當成 CO 推牌的 EV。','%'),
    step('到 17bb，全下從前往後一定越來越好嗎？',[
      '再多 3bb，這次對 UTG 推多 0.018bb，對 LJ 推反而少 0.009bb，對 HJ 推才回到多 0.068bb。第一桌和第二桌的差距很小，方向卻剛好和 14bb 不同。',
      '三桌平跟分別多 0.019、0、0.068bb。於是對 UTG 平跟和推都能選，對 LJ 平跟與棄牌接近，對 HJ 雖然約 94% 推，平跟的 EV 卻一樣。也只有對 UTG 可以加到 5bb，這手改用那個尺寸比棄牌少 0.116bb。',
    ],'17bb 的 CO 持 A5s，全下減棄牌的 EV',()=>fives(17),
    '這裡的加注選項並非三桌完全相同。只比較三桌都有的全下和棄牌。'),
  ],
  transfer:'17bb 對 HJ，升一級踢腳成 A6s，還想用全下打掉 A8o 嗎？',
  resolution:'HJ 這桌拿 A8o 開到 2bb，遇 CO 推仍會全部棄牌。不過 A6s 全下比棄牌少 0.123bb，平跟也少 0.001bb。僅知道能讓這一手棄牌，還不足以把 A5s 的打法延伸到 A6s。',
  rule:'先找全下能讓哪些較強的牌棄牌，再核對全部願意跟的牌。對手位置變晚與籌碼變深是兩種比較，手牌分界未必朝同一方向移動。',
});

const raises=[first[3],'d17-UTG-CO-2','d17-UTG-BTN-2'];
const onButton=['d17-UTG-BTN-2','d17-UTG+1-BTN-2','d17-LJ-BTN-2'];
const toCall=['br-d17-UTG-BTN-2-RAI-F-F','br-d17-UTG+1-BTN-2-RAI-F-F','br-d17-LJ-BTN-2-RAI-F-F'];
const openers=['UTG','UTG+1','LJ'];
export const fiveBlinds=lesson('five-blinds','KsQs',[onButton[0],...raises,...onButton,...toCall],
  ['17bb','BTN','UTG','3bet','AA','KJs'],{
  title:'17bb 可以加到 5bb，為什麼 BTN 拿 KQs 只在跟和推之間選？',
  intro:'UTG 開到 2bb，棄牌到 BTN 的你。每人 17bb，你手上是 K♠️Q♠️。底池有 4.5bb，除了跟和推，你還能加到 5bb，留下 12bb 後手。這個選項在 UTG+1 看得到，移到 BTN 也還在。',
  question:'如果某個尺寸不到一萬次才出現一次，和這一桌根本沒有這個尺寸，差在哪裡？',
  feedback:'有選項就能比較選了會損失多少 EV。沒有這個選項的桌子，不能說這個尺寸不好，也不能把它的 EV 當成零。',
  focusByNode:{[first[3]]:'AA',[raises[1]]:'AA',...Object.fromEntries(toCall.map(id=>[id,'KJs']))},
  sections:[
    step('先把三個回應位置排好',[
      'UTG 開到 2bb，輪到 UTG+1，原解沒有平跟，但有加到 5bb。整體約 1.649% 會選這個尺寸。到了 CO 和 BTN，多了平跟，5bb 仍然可選，卻分別只有 0.0063% 和 0.0027%。',
      '拿 AA 看就很清楚。UTG+1 每次加到 5bb。CO 和 BTN 每次只跟。以 BTN 為例，平跟比棄牌多 9.398bb，加到 5bb 多 9.128bb，直接推則多 8.784bb。少加一次的好處約是 0.27bb。',
      '若只看 BTN 加到 5bb 的極少數牌，顯示的手牌明細裡只有 KK 分出約 0.5% 用這個尺寸。不要把少量混合當成應該學的主力打法。',
    ],'UTG 開到 2bb，回應者拿整段範圍加到 5bb 的頻率',()=>raises.map(id=>
      [nodes[id].actor,+(nodes[id].actions.find(a=>a.code==='R5').freq*100).toFixed(4)]),
    '同樣是 5bb，分母分別是輪到這三個位置時的全部手牌。不是只計已決定再加注的牌。','%','raise'),
    step('把牌換回 KQs，少加到 5bb 值得多少？',[
      '在 BTN 拿 KQs，平跟和推都比棄牌多 0.706bb。加到 5bb 比棄牌多 0.646bb，少了 0.06bb。你在兩種幾乎一樣好的打法之間約 90% 推，不必硬背剩下 10% 的分配。',
      '自己如果在 CO，原來平跟的好處少了一些。全下多 0.635bb，平跟多 0.524bb，相差 0.111bb。你後面還有 BTN 能跟進來或加注。兩桌都能加到 5bb，這手卻都不用它。',
    ],'17bb 對 UTG 開池，KQs 三種入池方式各比棄牌多賺多少？',()=>raises.slice(1).flatMap(id=>
      [['C','平跟'],['R5','加到 5bb'],['RAI','全下']].map(([c,l])=>[nodes[id].actor+' '+l,gap(id,'KQs',c,'F')])),
    '兩列全下都不差。只有平跟移到 BTN 後追上全下。','bb',['call','raise','jam','call','raise','jam']),
    step('固定 BTN，讓三個位置分別開到 2bb',[
      '這次你每次都推 17bb，兩盲都棄牌。只扣 K♠️Q♠️ 後，UTG、UTG+1、LJ 估計依序棄 56.32%、55.65%、55.07%。後兩家沒有棄得更多。可是對留下來的牌，你反而分得更多。',
      '單挑估計從約 37.44% 升到 40.17%。你擋住一張 K 和一張 Q，對手的 KK、QQ 各剩三組。三桌這些牌都會跟。差別出在其他願意跟的牌。',
    ],'BTN 用 KQs 推、兩盲棄後，對開池者跟注範圍的單挑權益',()=>toCall.map((id,i)=>
      [openers[i]+' 跟',percent(versus(id,'KQs','C').eq)]),
    '這裡只算攤牌，平手算一半。不是估計 BTN 全下的整體勝率。','%'),
    step('最想看到哪一手同花 K 跟注？',[
      'KJs 和你都中一張 K，沒有其他成牌時，你的 Q 踢腳領先。扣 K♠️ 後，三組 KJs 可以出現。對你在 BTN 的全下，UTG 約跟 21.5%，UTG+1 跟 56.5%，LJ 全跟。',
      '只看這一手，LJ 留下三組，UTG 留下約 0.645 組。也要看他們為什麼願意跟。UTG 拿 KJs 跟比棄低約 0.002bb，UTG+1 兩個動作打平，LJ 多 0.033bb。對方是和你整段全下範圍比較，並不知道你剛好拿 KQs。',
    ],'同樣是 KJs，三個開池位置跟 BTN 全下的比例',()=>toCall.map((id,i)=>[openers[i],rate(id,'C','KJs')]),
    '分母是各位置先開到 2bb 的 KJs。換算你可能遇到的組數，再扣掉手裡那張 K。','%','call'),
    step('換一位開池者，5bb 的問題還能問嗎？',[
      'UTG+1 開到 2bb，BTN 拿 KQs 每次推，推比跟多 0.083bb。換 LJ 開也每次推，差距約 0.08bb。這兩桌在原解只有棄牌、平跟和全下可以選，沒有加到 5bb。',
      '回到 UTG 那桌，跟和推都同樣賺。若想找一個適合自己練習的地方，先練哪些對手願意拿更小的 K 跟注，再練平跟和全下誰的 EV 更高。少見的 5bb 可以留到遇到這個選項再檢查。',
    ],'BTN 拿 KQs，面對三家分別開池，全下比平跟多賺多少？',()=>onButton.map((id,i)=>
      [openers[i]+' 開',gap(id,'KQs','RAI','C')]),
    '第一桌推和跟的 EV 都是 0.706bb 高於棄牌。後兩桌沒有 5bb 這個選項，仍能比較平跟與推。'),
  ],
  transfer:'回到 UTG 開 2bb，BTN 把 K♠️Q♠️ 換成 A♠️9♠️，還要跟著 KQs 多推嗎？',
  resolution:'A9s 每次跟，跟比推多 0.006bb，比加到 5bb 多 0.037bb。平跟和推的差距仍小，最高頻的選擇卻已經換了。',
  rule:'先分清可選的尺寸。原解選得少，可以比較 EV 找代價。若根本無此行動，就比較兩桌共同擁有的選項。',
});
