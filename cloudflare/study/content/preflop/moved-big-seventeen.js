import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {callFigure} from '../../fold-model.js';
import {outcomeRows,splitScore} from '../../split-window.js';
import {gap} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {premium} from '../final/seat-evidence.js';
import {call,deal,hurdle,opening,paired,rows,share,shove} from './moved-big-evidence.js';
import samples from './moved-big-seventeen-folds.json' with {type:'json'};

const btn='s17687-BTN-BB3-jam',co='contrast-s17687-BB-CO-R15';
const six='s17687-BTN-BB3',five='contrast-s17687-BB-CO-R5';
const finalCo='contrast-t17687-BB-CO-R15',finalBtn='t17687-BTN-BB3-jam';
const round=(x,d=3)=>+x.toFixed(d);
const open=id=>opening(opening(id));
const pushed=(id,h)=>versus(opening(id),h,shove(opening(id)));
const rival=(id,h,k)=>pushed(id,h).kept.find(r=>r.name===k);
const mass=(id,h,k)=>rival(id,h,k)?.w??0;
const pairShare=(id,h,k)=>percent(rival(id,h,k).eq);
const last=(id,h)=>samples.spots[id].hands[h].steps.at(-1);
const offAndSuited=['K9o','KTo','K9s','KTs'];
const edge=['K9s','KTo'];
const table=['CO 對 15bb','BTN 對 17bb','另桌 BTN 對 15bb'];
const control='s17636-BTN-BB3-jam';
const prices=[co,btn,control];
const tags=['均碼 30bb','17bb','跟注全下','3bet jam','bunching effect'];


const calledBack='s17687-BB-BTN4-jam';
const buttonNine={
  id:'moved-big-button-nine',title:'BTN 有 20bb，為什麼大盲推 17bb，K9s 幾乎全跟，KTo 幾乎全棄？',
  ...deal('Ks9s',[btn,six,finalBtn,calledBack],[...tags,'BTN','K9s','KTo','20bb','決賽桌'],
    {[opening(btn)]:'ATo',[opening(finalBtn)]:'JTo',[calledBack]:'T9s'},[open(btn),open(finalBtn),...samples.spots[btn].folds]),
  focus:'K9s',
  intro:'均碼 30bb 的八人桌。你在 BTN 有 20bb，前面五家棄牌。你拿 K♠️9♠️ 開到 2bb，26bb 的小盲棄牌，17bb 的大盲直接推。現在底池 20.5bb，大盲已經沒有籌碼，輪到你。',
  question:'如果你拿 K♠️9♠️ 願意跟，改拿 K♠️T🔷，踢腳大了一級，還願意跟嗎？',
  feedback:'原解拿 K9s 有 99.14% 跟注，KTo 卻只有 0.01%。看起來很好選。算到 EV，K9s 跟注只比棄牌多約 0.02bb，連六家棄牌會讓哪些牌更常出現，都值得算一次。',
  sections:[
    {title:'一張 9 換成 T，還是換成同花？',paragraphs:[
      '這裡先按 Chip EV 比較。輪到 BTN 第一次行動時，K9s、K9o、KTs、KTo 四手都開到 2bb。現在遇到的是大盲直接推 17bb。你跟注之後還有 3bb，就算輸也能留在場上。',
      '從不同花的 K9o 換到 KTo，原解仍然幾乎每次都棄。若保留那張 9，只把花色換成跟 K 一樣，就成了幾乎每次都跟。那麼同花的 K9s 和 KTs 可以當成一樣強的跟注嗎？'
    ],chart:chart('BTN 開到 2bb，大盲推 17bb，這四手牌各有多常跟注？',
      rows(offAndSuited,h=>rate(btn,'C',h)),
      '每一列都從你拿到這手牌、遇到全下的時候算起。K9o 和 K9s 都用掉一張 K、一張 9，花色卻足以改變選擇。','call')},
    {title:'拿 9 當踢腳，跟注有多少餘地？',paragraphs:[
      '小盲的 0.5bb、前注 1bb、你已經放的 2bb 和大盲全部的 17bb，加起來是 20.5bb。你再補 15bb，兩家爭 35.5bb。算上平分的部分，你要能拿回約 42.254% 才打平。',
      'K9s 的跟注 EV 是 +0.02151bb。把 15bb 加回去，再除以 35.5bb，等於能拿回約 42.314% 底池。只高了約 0.06%。換成 KTo，只能拿回約 41.88%，還短約 0.13bb。',
      '你若把 K9o 也當 K9s 跟，損失會超過 1bb。拿 KTs 當 KTo 棄，也會少賺將近 1bb。這兩種錯誤，比拿 K9s 漏跟一次都嚴重得多。'
    ],chart:chart('大盲推 17bb，BTN 跟注比棄牌多拿多少？',
      rows(offAndSuited,h=>call(btn,h)),
      '每次跟注的價格都是 15bb。即使兩手同花 K 的跟注率都在九成九以上，能承受的變化也差很多。',null,'bb')},
    {title:'你擋掉的 A 高，是 A9 還是 AT？',paragraphs:[
      '大盲拿 A9o、ATo 都會直接推。你拿 K♠️9♠️，他不能再拿 9♠️ 配另外三種花色的 A。原來十二種不同花 A9 剩九種，十二種不同花 AT 都在。',
      '換成 K♠️T🔷，情況剛好反過來。你同樣擋掉三組牌。先別急著說兩手牌的阻擋效應相同，看看對上剩下那九組牌，你得補到什麼才能贏。'
    ],chart:chart('看見 BTN 自己的牌後，大盲推的牌裡還有幾組 A9o 和 ATo？',()=>
      edge.flatMap(h=>['A9o','ATo'].map(k=>[h+' 對 '+k,round(mass(btn,h,k))])),
      '先只扣掉你的兩張牌。前兩列固定 BTN 拿 K9s，後兩列換成 KTo。',null,' 組')},
    {title:'翻牌中了一對，怎麼還是輸？',paragraphs:[
      '你拿 K♠️9♠️，他拿 A❤️9🔷，翻牌 9☘️6♠️2♠️。你們都中頂對，他有 A 踢腳，你還能聽花。換成 K♠️T🔷 對 A❤️T☘️，翻牌 T❤️6♠️2♠️，一樣輸給 A 踢腳，這次得連來兩張黑桃才能做成同花。',
      '回到還沒發公共牌的時候。只看剛才各剩九組的對手，K9s 對 A9o 約有 30% 權益，KTo 對 ATo 約有 26%。大盲若拿 KQo 推，你們都用得到那張 K，這次又是同花的 K9 能多分到約 4%。',
      '也有更想拿 KTo 的對手。碰到 A9o，翻牌 T☘️9♠️2🔷，你的一對 T 可以贏對方的一對 9。算過所有公共牌，KTo 對 A9o 約有 42%，遠高於 K9s 對它的 30%。'
    ],chart:chart('BTN 這兩手牌，各自遇到大盲三種全下時的攤牌權益',()=>
      edge.flatMap(h=>['A9o','ATo','KQo'].map(k=>[h+' 對 '+k,pairShare(btn,h,k)])),
      '先固定雙方的手牌種類，按合法花色估計，平分算一半。這張圖還沒有放回大盲的其他全下。')},
    {title:'把剛才棄牌的六個人也算進來',paragraphs:[
      '現在把大盲所有會推的牌放回來。先固定一種花色，例如你這手 K♠️9♠️。排除撞牌後，對手按全下頻率加權約有 220 組。對每種實際底牌，剩下 48 張挑五張有 1,712,304 種發法。一種不漏算完，K9s 有約 42.744%，跟注約賺 0.174bb。',
      '再看 UTG 到 HJ 的四次棄牌，接著加入另外兩家。棄牌到 CO 時還沒人入池，輪到小盲卻已經看到 BTN 開 2bb。他們願意放掉的牌不同，看到他們棄牌，就能更新對剩餘牌張的判斷。試算時讓六家各拿兩張不重複的牌，按各自的棄牌頻率加權。',
      '計入六家棄牌，K9s 約有 42.243%，跟注約少 0.004bb。換成 KTo，估計權益卻從 41.571% 升到 41.831%。你可以自己切換兩手，看看差距是從哪一步開始縮小。'
    ],chart:callFigure(samples.spots[btn],edge,'BTN 拿 K9s 和 KTo，哪些棄牌會影響跟注 17bb 的盈虧？',
      '圖裡的估計勝率把平分算一半。這是獨立試算，每手用 1,600 萬次抽樣估計納入棄牌後的底池份額，圖中誤差約為 95% 信賴區間的半寬，只反映抽樣波動。')},
    {title:'同桌六家棄牌，怎麼會一手上升、一手下降？',paragraphs:[
      '第一步重算大盲拿到每手牌的機會，暫時保留每種對局原來的攤牌權益。這樣一算，K9s 少約 0.39%，KTo 少約 0.47%。光看對手的組成，兩手都吃虧。',
      '第二步才看那十二張棄牌讓哪些公共牌比較容易出現。固定雙方底牌，算完每組對局受影響的幅度，再按剛才的新比例加權。KTo 從這一步多了約 0.73%，補回第一步的損失還有剩。K9s 則再少約 0.11%。',
      'K9s 試算略低於門檻，原解卻略高。兩者差約 0.025bb，已超過圖上的抽樣誤差。這次使用的是公布的行動比例，沒有辦法從結果確認原解如何處理棄牌。實戰上把它列為接近打平的跟注，對手若少拿幾手較弱的牌推，就要再算。'
    ],chart:chart('加入六家棄牌，對手的牌和公共牌分別讓 BTN 的權益改變多少？',()=>
      edge.flatMap(h=>{
        const r=last(btn,h);
        return [[h+' 大盲的牌',round(100*r.composition)],[h+' 公共牌',round(100*r.runout)]];
      }),'同一手牌的兩列可以相加。K9s 兩項都是負的，KTo 則是公共牌的影響更大。',null,' 個百分點')},
    {title:'大盲只加到 6bb，K9s 還只是考慮跟嗎？',paragraphs:[
      '這次大盲留了 11bb。你拿 K9s 約 46% 跟、54% 直接推到 17bb。若他棄牌，推回去之前那 9.5bb 馬上歸你。若他跟注，只需再補 11bb，最後的底池一樣是 35.5bb。',
      '大盲拿 T9s，面對 BTN 開到 2bb，約 90% 會加到 6bb。你推回去，他拿這些加到 6bb 的 T9s 每次都跟。你們都有 9，這次是你拿更大的踢腳。大盲若直接推 17bb，T9s 只有約 0.12% 會走那條路。',
      '換你拿 T9s。你只有約 37% 先開到 2bb，如果接著遇大盲推 17bb，原解幾乎每次都跟。大盲若只加到 6bb，你卻每次平跟，推回去比跟注少約 1.13bb。',
      'T9s 跟注 17bb 比棄牌多賺約 0.07bb。遇到 6bb，平跟多賺約 0.37bb，推回去卻虧約 0.76bb。這次大盲還能再挑一次要拿哪些牌跟注全下，只有較強的牌才會留下來打光。'
    ],chart:chart('大盲加到 6bb，BTN 有多常平跟或推到 17bb？',()=>
      [...edge,'T9s'].flatMap(h=>[[h+' 跟',rate(six,'C',h)],[h+' 推',rate(six,'R17',h)]]),
      '剩下的比例是棄牌。K9s 推比平跟的 EV 只多約 0.01bb，KTo 則大多直接棄牌。',['call','jam','call','jam','call','jam'])},
    {title:'同樣的籌碼排到決賽桌，連 KTs 都要棄嗎？',paragraphs:[
      '把八份籌碼原封不動換到千人賽最後八人。BTN 仍然開 2bb，小盲棄牌，大盲推 17bb。K9s 對他這時的全下，光看兩家估計約有 48% 權益，比剛才還高，原解卻每次都棄。',
      'KTs 也全部棄牌，換成 KJs 才有約 89% 跟注。KTs 在決賽桌一開始就很常直接推 20bb，四組裡只有約 0.46 組會先開到 2bb。已經開了 2bb 又遇到大盲推，才輪到這個棄牌決定。'
    ],chart:chart('決賽桌只算兩家底牌，BTN 對大盲 17bb 全下估計能分到多少底池？',
      rows(['K9s','KTo','KTs','KJs'],h=>percent(pushed(finalBtn,h).eq)),
      '這裡按大盲拿各種牌推的組數，對每種手牌的估計權益加權。獎金會讓你更在意輸掉 15bb 的代價，不能直接拿 42.254% 當作決賽桌跟注門檻。')},
  ],
  transfer:'回到 Chip EV。你在 BTN 拿 T♠️9♠️ 開到 2bb，看到大盲推 17bb 時願意跟。若他只加到 6bb，你想直接推回去。哪一個動作比較值得先檢查？',
  resolution:'先看推回去。跟注 17bb 比棄牌多約 0.067bb。遇到 6bb，跟注約賺 0.365bb，推回去卻約虧 0.761bb。你主動推的時候，他還可以再挑一次要跟你打到底的牌。',
  rule:'比較兩手跟注，先固定對方推多少、自己還要補多少。若只差一點才打平，連其他人已經棄牌的資訊也可能改變試算，記得分清楚原解怎麼打和你重算的結果。',
};


const threats=['A9s','QQ','AKo'];
const cheaperNine={
  id:'moved-big-cheaper-nine',title:'大盲推回來只要再補 13bb，CO 拿 K9s 怎麼更想棄牌？',
  ...deal('Ks9s',[...prices,five],[...tags,'CO','BTN','15bb','K9s','A9s','QQ'],
    Object.fromEntries(prices.map(id=>[opening(id),'A9s'])),[...prices.map(open),...samples.spots[co].folds]),
  focus:'K9s',
  intro:'均碼 30bb 的八人桌，這次你在 CO，15bb 是全桌最短。前面四家棄牌，你拿 K♠️9♠️ 開到 2bb。BTN 和小盲棄牌，17bb 的大盲加到 15bb，讓你打光。他自己還有 2bb。現在底池 18.5bb，你還要補 13bb。',
  question:'剛才在 BTN 這手牌能跟大盲的 17bb。現在少跟 2bb，打平門檻也更低，還能跟嗎？',
  feedback:'這次全部棄。先看大盲哪幾手牌換了打法，再換一桌，讓你在 BTN 同樣補 13bb。三次價格只差一點，大盲拿 QQ 和 A9s 推回來的機會卻差很多。',
  sections:[
    {title:'同樣補 13bb，有一次賺，另一次虧',paragraphs:[
      '在 CO 跟完最後的 13bb，你爭 31.5bb，需要約 41.27% 權益。這裡只看 Chip EV，跟輸會出局，計算時先不考慮獎金級距。',
      '同桌的 BTN 有 20bb。換到 BTN 開 2bb，遇同一個大盲推 17bb，還要補 15bb。跟注門檻升到 42.25%，K9s 仍能勉強跟。',
      '再找一桌均碼同樣是 30bb 的八人桌。你在 BTN 也是 20bb，小盲有 10bb，大盲有 15bb。你開 2bb，小盲棄，大盲推。和第一手同樣補 13bb，原解卻每次跟，跟注多約 0.24bb。'
    ],chart:chart('拿 K9s 遇到大盲全下，打平需要多少，原解相當於能拿回多少？',()=>
      prices.flatMap((id,i)=>[[table[i]+' 門檻',hurdle(id)],[table[i]+' 權益',share(id,'K9s')]]),
      '每兩列看同一次跟注。第二列先把跟注 EV 加回要補的籌碼，再除以最後底池，算出原解相當於分到的底池比例。')},
    {title:'先看看三次各有幾組 K9s 會開 2bb',paragraphs:[
      '在 CO，K9s 約 97% 直接推 15bb。四種花色乘上剩下的 2.71%，只留下 0.1084 組開到 2bb。平常你很少遇到文章開頭這一手。',
      '同桌輪到 BTN，K9s 四組全開到 2bb。另一桌 BTN 身後兩家都比自己短，K9s 有約 88% 直接加到 15bb，只剩不到半組開到 2bb。',
      '第一桌 CO 直接推比開到 2bb 高約 0.005bb。只看第一個決定，兩種打法都能賺。這不保證你選了小尺寸，大盲推回來以後還能賺。'
    ],chart:chart('K9s 的四種花色，分別有幾組會先開到 2bb？',()=>
      prices.map((id,i)=>[table[i],nodes[id].hands.K9s.reach]),
      '按開池者自己走到這裡的頻率折算組數。0.1084 組是四種花色各有 2.71% 開到 2bb。還沒輪到你跟注大盲的全下。','raise',' 組')},
    {title:'大盲整體推得少，單看 A9s 卻反過來',paragraphs:[
      '同桌面對 CO 開 2bb，大盲約 16% 推回來。面對 BTN，這個比例升到約 17.56%。但如果你只看 A9s，會看見完全不同的變化。',
      '大盲拿 A9s 面對 CO，約 99.98% 推到 15bb。面對 BTN，只有約 0.16% 直接推，約 99.83% 平跟。再換到另一桌，大盲拿 A9s 和 QQ 都不會推。',
      '大盲少推的這兩手，本來都對你不利。大盲拿 A9s，兩家若都中 9，你往往輸給 A 踢腳。他拿 QQ，翻牌光是中一對 9 也不夠。'
    ],chart:chart('三次都遇到開 2bb，大盲拿 A9s 或 QQ 有多常直接推？',
      paired(prices,table,threats.slice(0,2),(id,h)=>rate(opening(id),shove(opening(id)),h)),
      '各自固定大盲的手牌。同桌對 BTN，QQ 很少直接推，主要是改加到 6bb。','jam')},
    {title:'把你手上的黑桃 K 和 9 發回來',paragraphs:[
      'A9s 原本四組。你拿走 9♠️，剩三組。大盲的 QQ 一張沒被擋，仍有六組。還有一手 AKo，你拿走 K♠️，他只剩九組。',
      '把剛才的全下率乘回來。在 CO，三種牌加起來約有 17.92 組，占你面對的約 197.59 組全下。到了同桌 BTN，只剩約 4.88 組，分母反而變成約 220 組。',
      '換到同樣補 13bb 的另一桌，這三種牌中大盲只有 AKo 會推，約 6.67 組。你看到兩次相同的價格，光這三手牌就差超過十一組。'
    ],chart:chart('固定開池者拿 K♠️9♠️，大盲拿來推的三種牌還有幾組？',
      paired(prices,table,threats,(id,h)=>round(mass(id,'K9s',h),4)),
      '分別看大盲的 A9s、QQ 和 AKo。0.0048 組是三種合法花色各推約 0.16%，跟一組都不推仍有差別。','jam',' 組')},
    {title:'如果大盲不拿 A9s、QQ 和 AKo 推呢？',paragraphs:[
      '先只算兩家，把各種對戰組合的估計權益加權平均。CO 的 K9s 對大盲全部會推的牌約有 41.35%。另一桌 BTN 同樣補 13bb，約有 42.71%。',
      '假設大盲把 A9s、QQ、AKo 全改成平跟或非全下 3bet，其他牌照舊。CO 的 K9s 現在面對全下，估計權益升到 42.53%，多了約 1.18%。另一桌只多約 0.48%。',
      '這三手解釋了一部分差距。還有個問題，剛才 CO 那個 41.35% 看起來已經超過 41.27%，為什麼原解卻是棄牌？'
    ],chart:chart('只看兩家，K9s 面對大盲所有全下，和拿掉三手牌後的權益',()=>
      prices.flatMap((id,i)=>{
        const group=pushed(id,'K9s');
        return [[table[i]+' 全部',percent(group.eq)],[table[i]+' 拿掉三手',equityWithout(group,threats)]];
      }),
      '每次拿掉三手牌後，分母也改用大盲剩下的全下組數。這裡只改對手這三手牌的打法，沒有讓兩家重新調整策略。')},
    {title:'光是看見他們棄牌，能讓 CO 改選嗎？',paragraphs:[
      '回到大盲真的會推的牌。固定 K♠️9♠️，這次逐一算完每一組大盲手牌對應的所有公共牌，約有 41.33% 權益。上一步用翻前勝率表估的 41.35% 很接近，跟注都高於打平點約 0.02bb。',
      '前面 UTG 到 HJ 四家先棄，後面 BTN 和小盲則看到 CO 開到 2bb 才棄。六家當時面對的選擇不同，得各自按當時的棄牌範圍來算。',
      '加回六次棄牌，大盲拿到不同底牌的機會改變，K9s 因此少約 0.43%。再算公共牌的變化，拿回約 0.07%，合起來剩約 40.97%。跟注試算從賺約 0.02bb 變成虧約 0.09bb，方向和原解相同。'
    ],chart:callFigure(samples.spots[co],['K9s'],'CO 拿 K9s 要補 13bb，計入哪些棄牌時還夠跟？',
      '圖裡的估計勝率把平分算一半。試算用 1,600 萬次抽樣，誤差約為 95% 信賴區間的半寬。原解跟注比棄牌少約 0.079bb，試算能解釋為什麼會跨過打平點，兩個數字仍有差距。','CO')},
    {title:'如果大盲只加到 5bb，反而更可能遇到 KK',paragraphs:[
      '還是第一桌，CO 開到 2bb，BTN 和小盲棄牌。大盲拿 KK，有約 90% 加到 5bb，約 10% 推到 15bb。扣掉你手上的 K♠️，這兩種加注各留下約 2.70 和 0.30 組 KK。',
      '你拿 K9s 對他加到 5bb 的所有牌，若免費看到河牌，光看兩家估計能拿到約 40.71%。面對推到 15bb 還有約 41.35%。碰到比較小的加注，你的攤牌權益反而更低。'
    ],chart:chart('CO 拿 K9s 對大盲的兩種加注，假設跟完雙方都不再下注，能分到多少底池？',()=>
      ['R5','R15'].map((a,i)=>[i?'推到 15bb':'加到 5bb',percent(versus(opening(co),'K9s',a).eq)]),
      '同樣只扣除 CO 兩張牌。對方加到 5bb，你若跟注仍會有翻後行動，這一列無法直接換算成跟注 EV。')},
    {title:'權益更低的那一次，原解每次跟注',paragraphs:[
      '大盲加到 5bb，你只要再補 3bb，跟完底池是 11.5bb。你還有 10bb 可以打翻後，並且每條街都有位置。跟注的 EV 約 0.36bb，連推回去也比棄牌高約 0.15bb。',
      '大盲改推到 15bb，雖然比較少遇到 KK，你卻要再放 13bb 才能繼續打。這正是第一手原解選擇棄牌的局面。'
    ],chart:chart('CO 拿 K9s 面對兩種 3bet，繼續打比棄牌多拿多少？',()=>[
      ['對 5bb 跟',call(five,'K9s')],['對 5bb 推',gap(five,'K9s','RAI','F')],['對 15bb 跟',call(co,'K9s')]],
      '這張圖用原解的 EV。面對 5bb 的跟注包含翻後打法，面對 15bb 的跟注直接攤牌。',null,'bb')},
  ],
  transfer:'另一桌 BTN 拿 K9s 會跟大盲的 15bb，換成 KTo，也能照跟嗎？',
  resolution:'KTo 約 99.84% 棄牌，跟注約少 0.019bb。先開到 2bb 再遇到全下時值得多想一下。若已經在第一步就加到 15bb，就輪不到你做這個跟注決定。',
  rule:'先用要補的籌碼算出價格，再找比較便宜的那一桌多了哪些會壓住你的牌。權益差不到 1% 時，記得連誰在哪個價格棄牌都一起看。',
};


const aces=['A6o','A7o','A8o','A9s'];
const middle=['A7o','A8o'];
const kicker=['A8o','77','88'];
const seventhKicker={
  id:'moved-big-seventh-kicker',title:'CO 的 A7o 只跟約 17%，為什麼跟注的組數比 A8o 還多？',
  ...deal('As7d',[co,five],[...tags,'CO','15bb','A7o','A8o','A9o'],
    {[opening(co)]:'A8o',[open(co)]:'A9o'},[open(co),...samples.spots[co].folds]),
  focus:'A7o',
  intro:'八人桌，均碼 30bb。你在 CO 有 15bb，前面四家棄牌。你拿 A♠️7🔷 開到 2bb，20bb 的 BTN 和 26bb 的小盲都棄牌。17bb 的大盲推到 15bb，現在底池 18.5bb。跟注要補 13bb，最後爭 31.5bb。',
  question:'A7o 原解大多棄牌，A8o 每次都跟。假如你翻開 CO 先打 2bb、最後跟注全下的牌，哪一手的組數比較多？',
  feedback:'只按 CO 自己兩次選擇計算，A7o 約有 1.07 組，A8o 只有約 0.67 組。先看 CO 剛才有幾次會開到 2bb。再換到大盲那一邊，看看對手拿 A8o 會怎麼反擊。',
  sections:[
    {title:'先只看輪到你跟注的這一刻',paragraphs:[
      '大盲是唯一還在打的對手，這次你跟完就能直接攤牌。現在棄牌能保留 13bb。以 Chip EV 算，補 13bb 要有約 41.27% 權益才打平。',
      '原解 A6o 每次棄，跟注約虧 0.42bb。A7o 有 16.72% 跟，跟注仍少約 0.007bb。到 A8o 變成每次跟，跟注比棄牌多約 0.55bb。A7o 就在分界旁，頻率和 EV 的微小落差可能有收斂誤差。'
    ],chart:chart('CO 已開到 2bb，遇大盲推到 15bb，各有多常跟？',rows(aces,h=>rate(co,'C',h)),
      '前三手都是不同花。最後一手刻意放 A9s。不同花的 A9o 在前面那一步就走了另一條路。','call')},
    {title:'輪到 CO 開池，A7o 和 A8o 各有幾組開到 2bb？',paragraphs:[
      'A6o、A7o、A8o、A9o 原本都有十二種花色。輪到 CO 第一次行動，A6o 全部開 2bb，A7o 只有約 53% 開 2bb，A8o 更只剩約 5.55%。剩下的都直接推 15bb。A9o 每次推，所以根本不會遇到大盲再加注。',
      '同花的 A9 則四組都開 2bb。它能先用較小的尺寸讓對手推回來，再拿這四組全部跟注。'
    ],chart:chart('CO 拿到這手牌，先開 2bb 的組數',rows(aces,h=>nodes[co].hands[h].reach),
      '先只看 CO 的第一次選擇。A7o 原本十二組，乘上約 53.26%，還有 6.3912 組先開到 2bb，後面的人才有機會推回來。','raise',' 組')},
    {title:'把開池頻率也算進來，組合數的多寡就反過來了',paragraphs:[
      'A7o 先開 2bb 的 6.3912 組，再乘上 16.72% 的跟注率，約剩 1.07 組。A8o 開到 2bb 只剩 0.666 組。後面就算全部跟注，組數也趕不上 A7o。',
      '想像你在大盲拿一張 7，CO 那 1.07 組裡有些牌就發不出來了。這裡先把 CO 的兩次選擇算清楚，還沒有固定大盲的底牌，也沒有把 BTN 和小盲的棄牌算進去。',
      '換成 CO 拿 55，雖然開到 2bb 遇大盲推 15bb 每次都跟，六組裡只有約 5.1% 先開到 2bb，其餘幾乎都直接推。能開池再跟注的只剩 0.31 組，比 A7o 的 1.07 組還少。'
    ],chart:chart('沿用 CO 的兩次選擇，先開 2bb 再跟到 15bb 的組數',rows(aces,h=>
      round(comboWeight(h,nodes[co].hands[h],nodes[co].actions.findIndex(a=>a.code==='C')),4)),
      '分母從一開始發給 CO 的牌算起。跟注比例高的手牌，有時早就把大多數組合拿去直接全下了。','call',' 組')},
    {title:'再把 A8o 發給大盲',paragraphs:[
      '大盲面對 CO 開到 2bb，拿 A8o 約有 67% 推到 15bb。換成 A7o，約 93% 平跟，剩下加到 5bb，沒有一手推。看到全下，你可以把大盲的 A7o 拿掉，卻必須保留不少 A8o。',
      '你拿 A♠️7🔷，對方能拿三張 A，各配三張不同花的 8，共九種。你改拿 A♠️8🔷，他若拿 A🔷 還有三張不同花的 8 可選，若拿 A❤️ 或 A☘️ 各剩兩張，一共七種。再乘上約 67%，他推的 A8o 從約 6.04 組降到約 4.70 組。',
      '看另外兩手。原解大盲拿 77、88 幾乎每次推。手裡一張 7 會讓他的 77 從六組減到三組，換成一張 8 則讓 88 減半。'
    ],chart:chart('扣掉 CO 兩張底牌，大盲拿 A8o、77 和 88 推的組數',()=>
      kicker.flatMap(k=>middle.map(h=>[h+' 對 '+k,round(mass(co,h,k),2)])),
      '每兩列只改 CO 手裡的踢腳。大盲拿各手牌的全下率照舊，先不考慮其他六家的棄牌。','jam',' 組')},
    {title:'他拿 77 時，補到 8 和補到 7 差多少？',paragraphs:[
      '你拿 A♠️7🔷，大盲亮出 7❤️7☘️。翻牌 7♠️4🔷2☘️，你只中一對，他卻有三條。你若改拿 A♠️8🔷，翻牌 8❤️4🔷2☘️ 就能用一對 8 反超。',
      '大盲的牌如果是 A8o，你拿 A7o 的踢腳先落後，估計只能分到約 33%。你也拿 A8o，平均能分到 50%。這不保證每一次平分，兩家仍可能靠不同花色做出同花。',
      '遇到 88 就不一樣了。你不論拿 7 還是 8，只有一張底牌高過他的對子。對這手牌，A7o 和 A8o 的差距就不到 1%。'
    ],chart:chart('只對上大盲的一種全下，CO 能分到多少底池？',()=>
      kicker.flatMap(k=>middle.map(h=>[h+' 對 '+k,pairShare(co,h,k)])),
      '每兩列固定同一種大盲底牌，按手牌對戰的估計權益比較。對手換成 77，A8o 多了一張高牌可用。')},
    {title:'換成大盲全部會推的牌',paragraphs:[
      '拿 A7o，先不考慮六次棄牌，逐一算完公共牌，權益約 41.14%。再把這六家當時各自可能棄掉的牌算進來，變成約 41.19%。前後都在 41.27% 門檻下方，跟注比棄牌少約 0.04bb 和 0.03bb。',
      '拿 A8o，六次棄牌讓估計權益從約 42.74% 升到約 42.96%。補 13bb 跟進去，試算約賺 0.53bb。回到原解，也確實比較想跟這手。',
      '拆開來看，光算棄牌讓大盲拿到各種牌的機會改變，兩手權益都少了約 0.4%。再計入公共牌的變化，A7o 拿回約 0.45%，A8o 拿回約 0.66%。'
    ],chart:callFigure(samples.spots[co],middle,'CO 要補 13bb，兩手不同花 A 各有多少空間能跟？',
      '平分算半個底池。每手各用 1,600 萬次抽樣估計納入棄牌後的權益，誤差約為 95% 信賴區間的半寬。這是獨立估計，和原解 EV 仍有小幅差距。','CO')},
    {title:'如果大盲拿 A8o 都只跟 2bb 呢？',paragraphs:[
      '現在只改一件事。原本拿 A8o 要推的大盲，這次一律平跟。輪到你想要不要跟注全下的時候，再也碰不到剛才那批 A8o。其他牌的全下頻率不變，六家仍然各自用原來的範圍棄牌。',
      '你拿 A♠️7🔷，剛才那些踢腳壓住你的牌消失了。這次跟注全下的試算從平均少約 0.03bb，變成多約 0.063bb。這麼接近打平的手牌，觀察到對手常常只跟哪一種牌，比單看他整體推得多不多更有用。'
    ],chart:chart('大盲改變 A8o 的打法，CO 拿 A7o 跟注全下的試算盈虧',()=>{
      const data=samples.spots[co];
      return [['照原本的牌推',round(last(co,'A7o').equity*data.pot-data.call)],
        ['全下不含 A8o',round(data.withoutA8o.equity*data.pot-data.call)]];
    },'兩次都計入六家棄牌。這張圖只比較大盲已經推回來的情況，沒有估算對手改為平跟後，兩家在翻牌能賺多少。',null,'bb')},
    {title:'大盲改成加到 5bb，A7o 接下來怎麼打？',paragraphs:[
      '這時只要再補 3bb，跟完底池 11.5bb，CO 還有 10bb。原解的 A7o 幾乎每次跟注，比棄牌多約 0.065bb。你若再推，雖然也比棄牌高約 0.019bb，卻得冒多放 10bb 的風險。',
      '換成 A8o，原解這次約有三分之二會推回去。推的 EV 約 0.204bb，還比跟注的 0.222bb 略低，這種混打時的小落差可能有收斂誤差。'
    ],chart:chart('大盲加到 5bb，CO 有多常跟注或推到 15bb？',()=>
      middle.flatMap(h=>[[h+' 跟',rate(five,'C',h)],[h+' 推',rate(five,'RAI',h)]]),
      '兩手都已經開到 2bb。A7o 看見 5bb 大多平跟，換成 15bb 卻大多棄牌。',['call','jam','call','jam'])},
  ],
  transfer:'若你在 CO 拿 55，開到 2bb 之後遇大盲推 15bb，每次都願意跟注。能帶來的跟注組數會比 A7o 多嗎？',
  resolution:'還是比較少。55 只有約 5.14% 開到 2bb，另外約 95% 直接推。六組乘上 5.14%，約有 0.31 組能走到開 2bb 再跟注全下。A7o 即使只跟約六分之一，仍有約 1.07 組。',
  rule:'先問拿到這手牌會跟幾次，再問這手牌原本有幾組走到這裡。要估計對手跟注全下的範圍，還得把前面放進其他尺寸的牌扣掉。',
};


const awardHands=['A9s','ATo'];
const finals=[finalCo,finalBtn],positions=['CO','BTN'];
const payouts=Object.fromEntries(awardHands.map(h=>[h,outcomeRows(samples.spots[finalCo].hands[h])]));

const splitAce={
  id:'moved-big-split-ace',title:'決賽桌 CO 看起來都有 49.26%，為什麼 ATo 常跟，A9s 卻很少跟？',
  ...deal('As9s',[finalCo,finalBtn,co,btn],[...tags,'千人賽','決賽桌','ICM','CO','BTN','15bb','20bb','A9s','ATo'],
    {[opening(finalCo)]:'K9s',[opening(finalBtn)]:'ATo'},
    [open(co),open(btn),open(finalCo),open(finalBtn),...finals.flatMap(id=>samples.spots[id].folds)]),
  focus:'A9s',foldedCards:true,
  intro:'千人賽決賽桌，最後八人。前面四家棄牌，最大的 75bb 在 LJ。你是全桌最短的 CO，拿 A♠️9♠️，15bb 開到 2bb。20bb 的 BTN 和 26bb 的小盲棄牌。17bb 的大盲推到 15bb，底池 18.5bb。你要補 13bb 才能爭 31.5bb。',
  question:'把大盲會推的牌列出來，A9s 和 ATo 對它們的估計權益都約 49.26%。你會用兩手一起跟嗎？',
  feedback:'原解拿 A9s 只有約 6% 跟，ATo 卻約 79% 跟。兩手都開到 2bb，面對同一個價格。把六位已經棄牌的對手放回來，再分開算獨贏、平分和出局的機會。',
  sections:[
    {title:'開池的人輸了，還剩多少？',paragraphs:[
      '你在 CO 棄牌能留下 13bb。跟了若輸，籌碼歸零，你拿第八名。若贏，你有 31.5bb，大盲還剩 2bb，牌桌上依然有八人。',
      '讓同桌 BTN 先開 2bb，小盲棄牌，大盲改推 17bb。這次 BTN 多補 2bb，要爭的是 35.5bb。跟輸還留 3bb，跟贏則能讓大盲出局。',
      '同樣 A9s 和 ATo，這位 BTN 兩手都每次跟。到了 CO，兩手就分開打。要分清楚這兩個差異，還得看看大盲願意拿哪些牌推。'
    ],chart:chart('千人賽決賽桌，CO 與 BTN 開到 2bb 後各有多常跟大盲全下？',()=>
      finals.flatMap((id,i)=>awardHands.map(h=>[positions[i]+' '+h,rate(id,'C',h)])),
      '前兩列是 CO 遇到 15bb，後兩列是 BTN 遇到 17bb。前兩列才有跟輸出局的風險。','call')},
    {title:'為什麼前面算 Chip EV 時沒見到 CO 的 ATo？',paragraphs:[
      '這八份籌碼若只看 Chip EV，CO 拿 A9s 四組都開 2bb，遇大盲全下都跟，每次跟約賺 2.38bb。ATo 卻十二組都先推 15bb，根本走不到現在的決定。',
      '換算決賽桌獎金後，CO 的 ATo 十二組都改成開 2bb。四組 A9s 也都開 2bb。兩手都走到這裡，現在才可以拿來比較。'
    ],chart:chart('同樣的 15bb，CO 各有多常開到 2bb？',
      paired([open(co),open(finalCo)],['Chip EV','決賽桌'],awardHands,(id,h)=>rate(id,'R2',h)),
      '這張圖從前面四家都棄牌、輪到 CO 開池時算起。只看 Chip EV，CO 拿 ATo 不會開到 2bb，自然也沒有再遇反推的決定。','raise')},
    {title:'大盲在兩個位置面前都拿同一批牌推嗎？',paragraphs:[
      '大盲面對 CO 開 2bb，約 11.6% 推到 15bb。面對 BTN，約 16.2% 推到 17bb。拿 ATo 時，對 CO 約 93% 跟注，其餘加到 5bb。換成對 BTN，約 98% 直接推。',
      '先不考慮其他六家棄牌。固定開池者的底牌，扣掉大盲不能拿的組合，按翻前勝率表估計。對 CO 那一批全下，A9s 和 ATo 四捨五入都約 49.26%。對 BTN 那一批，兩手都超過一半。'
    ],chart:chart('各自面對大盲全下，先只算兩家底牌，開池者能分到多少底池？',()=>
      finals.flatMap((id,i)=>awardHands.map(h=>[positions[i]+' '+h,percent(pushed(id,h).eq)])),
      '對手的牌型不同，不能把 CO 與 BTN 跟注率的差異全部歸給出局風險。接下來先固定坐在 CO。')},
    {title:'A9s 希望看到 K9s，ATo 希望看到 KTo',paragraphs:[
      '大盲面對 CO 拿 K9s 都會推。你拿 A♠️9♠️，K9s 剩三組。他若拿 K🔷9🔷，翻牌 9❤️6🔷2☘️，兩家都中頂對，你有 A 踢腳。把這三組和所有公共牌一起考慮，估計你能分到七成左右。換成 ATo，反而只有六成左右。',
      '他拿 KTo 推，輪到 ATo 的大踢腳占便宜。大盲若拿 99，你的 T 高過他的對子，ATo 約有 44% 權益，比 A9s 多約 11%。大盲若換成 TT，這個好處就沒了。'
    ],chart:chart('大盲推到 15bb，只看四種對手，CO 拿 A9s 和 ATo 各自的權益',()=>
      ['K9s','KTo','99','TT'].flatMap(k=>awardHands.map(h=>[h+' 對 '+k,pairShare(finalCo,h,k)])),
      '大盲不會等量拿這四種牌推。你拿 A9s，剩三組 99 和六組 TT，改拿 ATo 就正好倒過來。')},
    {title:'BTN 和小盲都棄牌，誰有可能拿走大盲想推的 K9s？',paragraphs:[
      '你在 CO 開 2bb。BTN 的 K9s 約 99.84% 棄牌，小盲拿到同一手牌卻每次加注，約一半加到 8bb，另一半加到 17bb。看到兩人棄牌，K9s 可能在 BTN 手上，小盲的兩張牌卻可以排除這一手。',
      '再看 ATo。BTN 約三分之一會棄，小盲又是一次都不棄。換成 T9s，兩家卻幾乎都棄。計算大盲拿到哪兩張、接著發出哪五張公共牌，得分別考慮兩家放掉了哪些牌。'
    ],chart:chart('決賽桌 CO 開到 2bb，BTN 和小盲拿到這四手牌有多常棄？',
      paired(samples.spots[finalCo].folds.slice(-2),['BTN','小盲'],[...awardHands,'K9s','T9s'],(id,h)=>rate(id,'F',h)),
      'BTN 直接面對 CO 的開池。小盲先看到 BTN 棄牌，才輪到他回應。每一列都是拿到這手時的棄牌率。','fold')},
    {title:'同樣接近 49.26%，計入棄牌後還分不出高低嗎？',paragraphs:[
      '這次固定雙方底牌，先算完每種對局的 1,712,304 種公共牌。仍然只看兩家，A9s 約 49.274%，ATo 約 49.260%。差距小到剛才用翻前勝率表試算就看不出來。',
      '先計入 UTG 到 HJ 四家的棄牌，ATo 已經以 50.19% 超過 A9s 的 49.81%。再加上 BTN 和小盲的棄牌，兩手各約 50.43% 和 49.94%。',
      '為什麼踢腳 T 反而占了便宜？只算大盲拿到各種牌的機會改變，ATo 少了約 0.48%，A9s 只少約 0.40%。差別在接下來要發的五張公共牌。這一步 ATo 拿回約 1.65%，A9s 拿回約 1.07%。'
    ],chart:chart('CO 面對 15bb，把棄牌資訊分兩次加進來，權益怎麼變？',()=>
      awardHands.flatMap(h=>{
        const r=samples.spots[finalCo].hands[h];
        return [[h+' 只看兩家',round(100*r.base)],...r.steps.map(x=>[h+' '+x.folds+' 家棄',round(100*x.equity)])];
      }),'計入棄牌後，每手抽樣 1,600 萬次。權益估計的 95% 信賴區間，各列半寬都不到 0.006%。這是獨立試算，還沒把輸贏換成獎金。')},
    {title:'如果只想留下來，哪一手比較好？',paragraphs:[
      '你在 CO 獨贏能拿 31.5bb，平分則拿 15.75bb，比現在棄牌留下的 13bb 還多。若只看能不能留在決賽桌，獨贏和平分都能做到。',
      '先把獨贏定為 100 分、出局 0 分。平分算 50 分，正好就是剛才的底池份額。現在把平分一路調到 100 分，分數就會等於留下來的機會。',
      '計入六家棄牌，A9s 約有 3.89% 平分，多於 ATo 的 3.47%。可是 ATo 獨贏約 48.69%，比 A9s 的 48.00% 高了更多。把平分拉到 100 分，ATo 留下來的機會約 52.16%，仍然高過 A9s 的 51.89%。'
    ],chart:{...chart('CO 拿 A9s 和 ATo，平分多算一些，兩手的順序會變嗎？',
      rows(awardHands,h=>splitScore(payouts[h][6],50)),
      '這個分數只用來比較你有多重視平分。中間的刻度沒有指定實際的獎金價值。只有 CO 跟輸會出局，BTN 跟輸還有籌碼，兩家的出局率要分開算。',null,' 分',1),
      splits:payouts}},
    {title:'換成 BTN，牌變好還是風險變小？',paragraphs:[
      '現在從 CO 回到 BTN。BTN 要多跟 2bb，但遇到的大盲全下也變了。大盲拿 ATo 幾乎每次都推。你也拿 ATo，對上他的 ATo 平均能分一半。拿 A9s 卻常輸在踢腳。計入六家棄牌，BTN 拿 ATo 約有 50.22% 獨贏、7.67% 平分，合起來能拿到約 54.05% 底池。A9s 則約有 49.88% 獨贏、4.47% 平分，能拿到約 52.11%。',
      '再看跟輸的代價。CO 輸了就拿第八名獎金，BTN 輸了還有 3bb。留下來確實重要，可是光憑「這手不會出局」，能說 BTN 比較不怕跟輸嗎？'
    ],chart:chart('計入六次棄牌，CO 和 BTN 各能分到大盲全下後的多少底池？',()=>
      finals.flatMap((id,i)=>awardHands.map(h=>[positions[i]+' '+h,round(100*last(id,h).equity)])),
      '這次兩個位置都按當時六位對手各自的棄牌範圍估計。只比較底池份額，還看不出跟注能讓你的獎金 EV 增加多少。')},
    {title:'最短的 CO 一定比 BTN 更怕輸嗎？',paragraphs:[
      '先退回剛發牌的時候。假設兩家等額打光，先不算底池裡的死錢。決賽桌要用獎金衡量輸贏，打平所需的勝率比五成多多少，叫做風險溢價。',
      'CO 對大盲的風險溢價是 8.72%，BTN 對大盲反而略高，約 8.79%。你在 BTN，原本有兩家比你短。雖然跟輸還剩 3bb，卻會一下子掉到最後。',
      '換成大盲來看，對這兩位的差距更明顯。你有 17bb，輸給 CO 還有 2bb，輸給 BTN 就出局了。'
    ],chart:chart('先不算死錢，兩家等額打光，誰對誰的風險溢價比較高？',()=>
      [[4,7,'CO 對大盲'],[5,7,'BTN 對大盲'],[7,4,'大盲對 CO'],[7,5,'大盲對 BTN']]
        .map(([a,b,label])=>[label,premium(17687,a,b)]),
      '風險溢價從每列左邊那家來看。開到 2bb 之後，有些籌碼已經在底池裡，不能把這四個數字直接加到跟注門檻上。',null,' 個百分點')},
    {title:'獎金的考量，最後要回到哪一個決定？',paragraphs:[
      '決賽桌的獨立籌碼模型（ICM）用各家籌碼估算拿到各名次的機會。想知道現在該不該跟，還要看跟贏、跟輸、平分和直接棄牌後，你分別有多少獎金 EV。',
      'CO 的 A9s 跟注比棄牌少約 0.019 個 GTOW EV 單位，ATo 多約 0.022。兩手都靠近分界，雖然跟注率差了約 73%，實際比較時別把這個差距也當成 EV 差。'
    ],chart:chart('決賽桌原解，跟注大盲全下比棄牌多多少獎金 EV？',()=>
      finals.flatMap((id,i)=>awardHands.map(h=>[positions[i]+' '+h,call(id,h)])),
      '用決賽桌原解的獎金 EV 單位，不能直接拿來當 bb。這是各手跟注和棄牌的差值，前面的分數練習沒有用來算這一欄。',null,' GTOW EV')},
  ],
  transfer:'你在 BTN 跟注大盲的 17bb，若平分，最後還有多少籌碼？最壞的結果是拿第八名嗎？',
  resolution:'平分能拿回 35.5bb 的一半，再加上你沒放進底池的 3bb，合計 20.75bb。就算跟輸也還有 3bb，這手無法讓你出局。只有前面那位 15bb 的 CO 跟輸會立刻出局。',
  rule:'兩手估計權益看起來很接近，先看它們各自怕對方的哪幾手，再把其他人棄牌、獨贏、平分和出局拆開。要判斷決賽桌該不該跟，最後仍要看同一個決策點的獎金 EV。',
};

export const seventeenBlinds=[buttonNine,cheaperNine,seventhKicker,splitAce];
