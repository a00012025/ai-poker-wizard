import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {comboWeight,rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {jointFolds} from '../preflop/joint-folds.js';

const chip=7979,even=17658,near=17657,bubble=11617,pko=17138;
// The CO bubble line starts at an earlier standalone blind study.
const at=(key,slot)=>key===bubble&&slot==='CO-SB'?'ai30-SB':'cold-'+key+'-'+slot;
const coPush=at(even,'CO-SB'),coReply=at(even,'CO-jam-back'),bbReply=at(even,'CO-jam-BB');
const callSix=at(even,'CO-catch'),callFive=at(pko,'CO-catch');
const two=x=>+x.toFixed(2);
const pct=x=>two(100*x);
const units=' GTOW EV';
const base=['翻前','決賽桌','ICM','CO','SB','BB'];
const compareChip=(slot,label,read)=>[chip,even].map((k,i)=>[(i?'決賽桌':'純籌碼')+label,read(at(k,slot))]);
const comparePrize=(slot,label,read)=>[near,pko].map((k,i)=>[(i?'賞金':'一般')+label,read(at(k,slot))]);
const callers=(label,read)=>[['BB '+label,read(bbReply)],['CO '+label,read(coReply)]];
const facingOpener=(label,read)=>['CO','BTN'].map(o=>[o+' '+label,read(at(near,o+'-SB'))]);
const stages=read=>['CO','BTN'].flatMap(o=>[bubble,near].map((key,i)=>[o+(i?' 決賽桌':' 剩152人'),read(key,o)]));
const total=rows=>rows.reduce((s,r)=>s+r.w,0);
const equity=rows=>pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/total(rows));

function study(key,slot,focus,peer,...more){
  return {focus,thirdStudy:['third',key,slot,focus,'model',peer].join('/'),
    nodeIds:[at(key,slot),at(peer,slot),...more]};
}

// At a call node the call itself can carry a jam flag. Always rebuild
// the preceding shover's range from the actual raise, not an all-in call.
function shove(id,hand){
  return opposition(nodes[id],hand).find(g=>g.jam&&g.code.startsWith('R')).kept;
}

function shoveMass(id){
  const n=nodes[id],index=n.actions.findIndex(a=>a.jam&&a.code.startsWith('R'));
  return two(Object.entries(n.hands).reduce((s,[h,d])=>s+comboWeight(h,d,index),0));
}

function premiums(){
  const t=tables.find(t=>t.id==='t'+near);
  return [[4,6],[6,4],[5,6],[6,5]].map(([h,v])=>{
    const seats=nodes[at(near,'CO-SB')].positions;
    return [seats[h]+' 對 '+seats[v],pct(pair(t,h,v).rp)];
  });
}

export const returnFinal=[
  {
    id:'return-final-two-calls',title:'SB 推 30bb，為什麼 AQs 在大盲全棄，回到 CO 卻每次都跟注？',
    tags:[...base,'30bb','對稱碼量','Chip EV','全下','AQs','TT'],
    ...study(even,'CO-jam-BB','AQs',chip,coReply,at(chip,'CO-jam-back'),coPush,at(chip,'CO-SB'),'ift-CO'),
    holding:'AsQs',
    intro:'八人決賽桌，剛好每個人都有 30bb。CO 開到 2bb，BTN 棄牌，小盲直接推。大盲翻開 A♠️Q♠️，原解整格 AQs 都棄牌。把手牌收回來，這次讓 CO 拿 A♠️Q♠️，大盲棄牌，CO 卻每次都跟注全下。',
    question:'同一桌、面對同一個人的全下，兩個位置的 AQs 跟注決策差在哪裡？',
    feedback:'兩人各有 30bb，單挑輸給小盲都會以第八名出局。差別在於大盲跟了，CO 還能跟進來。換成 CO 等到大盲棄牌才跟，就確定只要贏過小盲。',
    sections:[
      {title:'先把兩家口袋裡還要拿出來的籌碼算清楚',paragraphs:[
        '輪到大盲時，底池有 34bb。小盲放了 30bb、CO 放了 2bb，大盲已經下了 1bb，還有全桌 1bb 前注。大盲得再投入 29bb。假如 CO 接著棄牌，兩個人分 63bb，光算籌碼約要 46% 才打平。',
        '如果 CO 也跟注全下，底池變成 91bb。大盲對上的是願意看兩家打光還跟進來的那一段牌。多進來 28bb，同時也要多贏一個人，前面那個 46% 沒辦法直接拿來用。',
        '輪到 CO，大盲已經棄牌。開池放進去的 2bb 不用再算一次。補 28bb，最後只和小盲分 62bb，籌碼打平點約 45.2%。大盲和 CO 除了補的錢不同，還差在能不能就此結束行動。',
      ],chart:chart('小盲直接推，拿到這手牌有多常跟注全下？',()=>['AQs','TT'].flatMap(h=>callers(h,id=>rate(id,'C',h))),
        '這是四個分開的決定。CO 兩列都以大盲已棄牌為前提，不能當成大盲跟下去後，CO 還會跟進來的比例。','call','%',2)},
      {title:'拿掉名次獎金，兩家會怎麼變？',paragraphs:[
        '固定八家的起始籌碼和 2bb 開池，對照只看籌碼 EV 的 Chip EV 解。這一次大盲拿 AQs、AQo 和 99 都跟。到了決賽桌，前兩手都棄，99 也幾乎全棄。',
        'ICM 把不同碼量換成預期獎金。假設兩盲用各自的 30bb 單挑打光。輸掉的獎金 EV 除以贏時增加的獎金 EV，稱為泡泡係數（BF）。這桌約 1.71，從小盲看大盲或反過來看，數值一樣。',
        '假設兩人各拿出相同籌碼打光，忽略死錢和平手，需要的勝率是 1.71 除以 2.71，約 63.1%。比五成多出的 13.1% 就是風險溢價（RP）。兩人先前投入的籌碼不同，大盲背後還有人，不能把 13.1% 直接加進剛才的底池賠率。',
      ],chart:chart('同樣面對 30bb，全範圍跟注率怎麼變？',()=>['CO-jam-BB','CO-jam-back'].flatMap((slot,i)=>
        compareChip(slot,i?' CO':' BB',id=>rate(id,'C'))),
        '大盲從所有手牌裡挑，CO 只從已經開到 2bb 的牌裡挑。用同一個位置跨兩桌看，才能看出它在原來的範圍裡少跟多少。','call','%',2)},
      {title:'AQs 擋住了 AK，也擋住哪些自己想遇到的牌？',paragraphs:[
        '回到決賽桌。小盲的 AQo 都推，AKo 約一半推，剩下的 AKo 主要加到 6bb。假設手上拿 T♠️T❤️，完全沒拿走 A、K 或 Q。小盲推下來的 AQo 有十二組，AKo 約六組。',
        '換成 A♠️Q♠️，小盲剩三張 A、三張 Q，相乘有九種配法。扣掉三種同花，AQo 剩六組。AKo 只少了一張 A，十二組剩九組，再乘上小盲選擇全下的比例。',
        '擋掉 AKo 當然好。不過 AQo 和我們同點數，自己還多了同花的機會。拿著一張 A 和一張 Q，也把這一大批比較好打的牌砍掉一半。阻擋大牌有沒有幫上忙，還得看剩下來的是什麼。',
      ],chart:chart('排除手牌衝突後，小盲推了幾組不同花大 A？',()=>['AKo','AQo'].flatMap(target=>
        ['AQs','TT'].map(h=>[h+' 對 '+target,two(total(shove(coPush,h).filter(r=>r.name===target)))])),
        '橫列固定自己拿 AQs 或 TT，只數小盲推下來的 AKo、AQo。這裡沒還原其他人的棄牌資訊，也沒有假設 CO 會拿什麼跟進來。',null,'組')},
      {title:'如果只跟小盲攤牌，誰比較撐得住？',paragraphs:[
        '把小盲所有選擇全下的牌加回來。每手先排除撞牌，剩下的合法組合乘上全下頻率，再用這個分量平均攤牌勝率。TT 比 AQs 多 4% 以上，連 99 對小盲也還有六成左右。',
        '原因之一是小盲還推了不少 44、55 和不同踢腳的同花小 A。TT 對上小對子通常遠遠領先，遇到兩張高牌也常有過半勝算。不過拿 99 和 TT 面對一張 T 時又有差別，像 KTs 對 99 有兩張高牌，對 TT 就只剩 K。',
      ],chart:chart('單獨對上小盲的全下範圍，攤牌權益約多少？',()=>['AQs','TT','99','AQo'].map(h=>[h,equity(shove(coPush,h))]),
        '每對手牌各模擬 25 萬次，分池按所得份額計。這是單挑試算，沒有重建 bunching effect 和三家攤牌。即使 99 估到六成，大盲仍幾乎不跟。')},
      {title:'最接近跟注和棄牌邊界的是 CO 的 AQo',paragraphs:[
        '最後看原解在各自決定點，跟注比棄牌多多少獎金 EV。大盲的 AQs 已經落在負的一邊。CO 拿 AQs 跟則有明顯好處，去掉同花，AQo 只剩非常小的差距。',
        'CO 拿 AQo 約四分之一跟注全下，跟注和棄牌只差 0.00007 個 GTOW EV 單位。這種差距可能受收斂精度影響。實戰更值得觀察的是，小盲會不會少推 KJ 和同花小 A，改成等到 AK 才打光。',
      ],chart:chart('各自拿到 AQ，跟注比棄牌多多少獎金 EV？',()=>['AQs','AQo'].flatMap(h=>
        callers(h,id=>gap(id,h,'C','F'))),
        '每列都以自己此刻棄牌為零，沿用原解的獎金 EV 單位。大盲面對的後續行動已經包含在自己的決策裡，不能拿 CO 的單挑數字替代。',null,units)},
      {title:'同樣聽到「這個小盲推得比較緊」，AQo 該少跟注全下嗎？',paragraphs:[
        '先把 CO 的底牌翻開，是 A♠️Q❤️。假設小盲從全下範圍拿掉 A2s 到 A5s，其餘牌都照舊。每手同花 A 原本四組，A♠️ 各擋掉一組，再乘上推的頻率，合計少掉約 11.8 組。這些牌踢腳都比 Q 小，少了它們，AQo 的權益跟著降。',
        '再回到原來的範圍，這次改拿掉 33 到 66，少掉約 10.6 組。AQo 碰到這些小對子只有約 45% 到 47% 權益，低於對整批牌的平均。現在對手也少推了十幾組，AQo 卻更想看到他推。',
        '如果讀到的只有「很少拿 KJ 推」，把 KJs 和 KJo 一起拿掉，權益少不到 1%。面對跟注和棄牌差距這麼小的 AQo，很值得問清楚，平常這個人拿小對子和同花小 A，哪一組更常選擇平跟？',
      ],chart:chart('小盲每次少推一類牌，CO 的 AQo 還有多少攤牌權益？',()=>{
        const rows=shove(coPush,'AQo');
        const without=(...hands)=>equity(rows.filter(r=>!hands.includes(r.name)));
        return [['原本',equity(rows)],['拿掉 KJ',without('KJs','KJo')],['拿掉 A2s–A5s',without('A2s','A3s','A4s','A5s')],['拿掉 33–66',without('33','44','55','66')]];
      },'每列從同一份全下範圍重算，保留的牌按原比例加權。這是單挑權益試算，沒有重解對手改打之後的獎金 EV。')},
    ],
    transfer:'遇到同樣的全下，先分辨誰是最後一個決定是否跟注的人。',
    resolution:'在大盲，要多估原開池方跟進來時有多強。已經回到 CO，才適合集中看小盲推哪些差一點的 A、哪些口袋對，和自己能不能負擔出局的代價。',
    rule:'位置會改變已付的錢，也會改變還有幾個人能決定底池。對稱碼量、風險溢價相同，跟注邊界仍然可以差很遠。',
  },
  {
    id:'return-final-shorter',title:'SB 推到 34bb，同樣拿 AJs，碼量較短的 CO 能跟注，BTN 為什麼要棄牌？',
    tags:[...base,'BTN','泡沫期','非對稱碼量','風險溢價','AJs','AQo'],
    ...study(near,'CO-jam-back','AJs',bubble,at(near,'BTN-jam-back'),at(bubble,'BTN-jam-back'),
      at(near,'CO-jam-BB'),at(near,'BTN-jam-BB'),at(near,'CO-SB'),at(near,'BTN-SB'),at(bubble,'CO-SB'),at(bubble,'BTN-SB')),
    holding:'AsJs',
    intro:'八人決賽桌，CO 有 24bb，BTN 有 32bb，小盲 36bb，大盲 34bb。第一手 CO 拿 A♠️J♠️ 開到 2bb，BTN 棄牌。第二手棄牌到 BTN，換他拿同一手牌開到 2bb。兩手都是小盲推到 34bb，大盲棄牌。',
    question:'小盲對 BTN 推得更寬，為什麼 AJs 在 CO 幾乎每次都跟注全下，換到 BTN 卻要棄牌？',
    feedback:'先想像自己坐在小盲，兩次單挑都打輸。輸給 CO 還有 12bb，輸給 BTN 只剩 4bb。現在再坐回開池方，兩人輸了都會出局，但剛才願意拿多少籌碼打光、想讓哪些牌棄牌，已經不一樣了。',
    sections:[
      {title:'小盲籌碼比兩家都多，怎麼還是怕輸給 BTN？',paragraphs:[
        '這桌從 UTG 開始依序有 22、26、28、38、24、32、36、34bb。小盲原本全桌第二。輸給 BTN 雖然還在比賽裡，下一手開始只剩 4bb，跟其他七家拉開一大段距離。',
        '用獨立籌碼模型把碼量換成預期獎金。整疊對押時，輸掉的獎金 EV 和贏到的獎金 EV 之比叫泡泡係數。從小盲看 CO 約 1.42，看 BTN 則約 1.69。反過來，CO 看小盲約 1.65，BTN 看小盲約 1.80。',
        '先忽略死錢和平手，用泡泡係數除以泡泡係數加一，再減去五成，就是圖上的風險溢價。分開看兩個方向，小盲對 BTN、BTN 對小盲，都比 CO 對小盲更不想輸。',
      ],chart:chart('決賽桌兩人打光時，誰需要多高的風險溢價？',premiums,
        '每列從前面那個位置看出去。小盲面對 CO 和 BTN 相差約 4%，開池方那一側則相差約 2%。這是比較壓力的基準，實際跟注還有已付籌碼和死錢。',null,' 個百分點',2)},
      {title:'一樣推到 34bb，兩人真正要補的金額差了 8bb',paragraphs:[
        '小盲推到 34bb 就能讓後面的大盲打光。大盲若跟，原開池方也還能跟。決賽桌上，CO 開時大盲拿 AQo 全棄，BTN 開時大盲卻約九成會跟注全下。下面只看大盲確實棄牌的情況。',
        '輪到 CO，底池表面上有 38bb，但小盲其中 10bb 沒人能跟，會退回去。CO 要補 22bb，最後分 50bb。換成 BTN，只退 2bb，要補 30bb，最後分 66bb。光算籌碼的打平點就從 44% 變成約 45.5%。',
        '把同樣八疊籌碼放回千人賽剩 152 人，這兩個價格都沒有改。可是 CO 的 AJs 在泡沫附近只跟約 37%，到了決賽桌幾乎每次都跟注。BTN 反而從約 94% 跟變成全棄。',
      ],chart:chart('大盲棄牌後，開池方拿 AJs 跟注的頻率',()=>stages((k,o)=>rate(at(k,o+'-jam-back'),'C','AJs')),
        'CO 面對小盲的風險溢價從 14.93 降到 12.21%，BTN 則從 13.60 升到 14.34。還要檢查小盲把什麼牌拿來推，才能判斷 AJs 的處境。','call','%',2)},
      {title:'泡沫附近，BTN 真的常碰到小盲直接推嗎？',paragraphs:[
        '剩 152 人那桌，BTN 開池，小盲約 17% 加到 7bb，直接推到 34bb 只有 0.0535%。把每一種手牌的組合數乘上推的比例再加起來，總共還不到一組。',
        '這不代表只有某一手牌會推。KTs、KJs、AQo 和一些小對子，都只撥了一點點到這裡。只要其中幾手的頻率稍微動一下，整批牌的比例就可能差很多。',
        '決賽桌上小盲對 BTN 則推了約 44 組，比對 CO 多了約十五組。如果想把泡沫那張圖的高跟注率直接搬過來，要先確認自己遇到的真的是同一批牌。',
      ],chart:chart('還沒看自己的底牌前，小盲直接推的加權組數',()=>stages((k,o)=>shoveMass(at(k,o+'-SB'))),
        '每個位置都從小盲的 1,326 種組合算。前圖是遇到全下以後的決定，這張圖才在回答這種全下本身有多常見。','jam','組')},
      {title:'對 BTN 多推的那批牌，AQo 就占十二組',paragraphs:[
        '回到決賽桌。CO 開池時，小盲把 AQo 幾乎都加到 5bb，AKo 約四成直接推。BTN 開池時，AQo 卻每次都推，AKo 幾乎都加到 7bb。小盲除了改變全下範圍，另一個能選的加注價格也變了。',
        '固定開池方手上是 A♠️J♠️，十二種不同花 AQ 剩九種，AK 也剩九種。再乘上小盲各自的全下頻率。對 CO，兩類加起來約 3.53 組。對 BTN，多出來的 AQo 就有整整九組。',
        'AJs 最希望遇到的是小盲的 KJs、同花小 A 這類被自己壓住的牌。對方打得更寬，可能多了幾組小 A，也可能多了好幾組壓著自己踢腳的 AQ。兩種增加對 AJs 的意義相反。',
      ],chart:chart('拿走 A♠️J♠️，小盲全下裡還有幾組大 A？',()=>['AKo','AQo'].flatMap(h=>
        facingOpener(h,id=>+total(shove(id,'AJs').filter(r=>r.name===h)).toFixed(4))),
        '橫列的 CO、BTN 指開池方。CO 開時，小盲的 23.29 組全下裡，約有 3.53 組壓住 AJs 的 AKo、AQo。BTN 開時則是 35.27 組裡的九組，占比更高。',null,'組')},
      {title:'把 J 換成 Q，這批 AQo 就沒那麼可怕了',paragraphs:[
        'AJs 對小盲全下的單挑權益，從 CO 的約 56% 降到 BTN 的約 55%。換成 AQo，面對對手的 AQo 多數時候會分池，面對 AKo 才是踢腳吃虧。結果兩桌的方向就倒過來。',
        '原解裡 CO 拿 AQo 約 89% 跟注全下，BTN 則每次都跟注全下。這次雖然 BTN 要補得更多、出局的代價也高，卻很喜歡小盲把 AKo 換成 AQo 這件事。',
        '還有個好用的對照。99 對小盲的單挑權益從約 60% 升到 63%，但 CO 有 99% 跟，BTN 只剩約 49% 跟。BTN 拿 99 跟注和棄牌只差 0.0025 個原解獎金單位，頻率很容易受邊界和收斂精度影響。',
      ],chart:chart('扣除自己的底牌後，開池方對小盲的單挑權益',()=>['AJs','AQo'].flatMap(h=>
        facingOpener(h,id=>equity(shove(id,h)))),
        '每對手牌模擬 25 萬次，依小盲的全下權重平均，沒還原其餘六家的棄牌資訊。權益能指出哪類牌變好打，跟注和棄牌還要回到各自的價格與獎金 EV。')},
      {title:'換到小盲，為什麼用 KJs 推，KTs 卻大多平跟？',paragraphs:[
        '回到 BTN 開 2bb 的那一手。小盲拿 K♠️J♠️ 每次都直接推，換成 K♠️T♠️ 卻只推約 7%。直覺上，J 多擋了 AJs，應該更容易把人打掉。但剛才已經看到，大盲棄牌後，BTN 的 AJs 本來就不會跟注全下。',
        '把兩家的回應放在一起。先扣掉小盲的底牌，再讓大盲和開池方拿到互不衝突的兩手牌。依照大盲、開池方依序棄牌的比例加權，對 BTN 拿 KJs 和 KTs 推，兩家都棄牌的機率只差約 0.02%。',
        '差別要到有人跟時找。先只看 BTN 跟的那批牌，KJs 有約 33.9% 單挑權益，KTs 約 32.7%。拿 KJs 遇到 TT，兩張都是高牌。換成 KTs，配到 T 還會讓 TT 中暗三條。自己也有 T，確實能擋掉一半的 TT，但剩下那三組很不好打。',
        '最後看全下和平跟的 EV。原解裡 KJs 推比平跟多約 0.0033，KTs 少約 0.0045 個獎金 EV 單位，差距都小。實戰把兩手都當成靠棄牌率獲利的牌，很容易忽略被跟注時差那麼一點，就足以讓平跟更有吸引力。',
      ],chart:chart('小盲推到 34bb，兩家都棄牌的機率試算',()=>['CO','BTN'].flatMap(o=>
        ['J','T'].map(k=>[o+' 開 · K'+k+'s',pct(jointFolds(at(near,o+'-jam-BB'),at(near,o+'-jam-back'),['Ks',k+'s']))])),
        '同一位開池方下，兩手都很接近。換成 CO 開，AJs 願意跟注全下，拿 J 才確實擋到其中一組。試算採各自的開池權重，沒有還原更早棄牌者的底牌。','fold')},
    ],
    transfer:'碰到比自己多幾個盲注的小盲，先算他輸給你以後，還有多少籌碼可以繼續打。',
    resolution:'再看他拿 AK、AQ 時喜歡加到幾個盲，還是直接全下。手上是 AJ 時，兩者都麻煩。手上是 AQ 時，對方多推一批同點數的牌，跟注的理由就會不一樣。',
    rule:'拿到的價格、雙方的出局壓力和全下範圍要一起看。對手推得更寬，不保證每一手邊緣牌都能多跟。',
  },
  {
    id:'return-final-ace-ten',title:'小盲拿 ATo，怎麼更常加到 6bb，碰到 4bet 卻全部棄牌？',
    tags:[...base,'30bb','Chip EV','3bet','4bet','ATo','阻擋效應'],
    ...study(even,'CO-catch','ATo',chip,coPush,at(chip,'CO-SB'),at(even,'CO-BB'),at(chip,'CO-BB'),
      at(even,'CO-back'),at(chip,'CO-back')),
    holding:'AsTh',
    intro:'八家都是 30bb。CO 開到 2bb，BTN 棄牌，小盲拿 A♠️T❤️ 加到 6bb。大盲棄牌，CO 直接推回 30bb。小盲從一開始就打算跟嗎？',
    question:'只算籌碼時，ATo 走到這裡有將近 99% 跟。換到決賽桌，它明明更常主動加注，為什麼反而不肯跟？',
    feedback:'先把翻前拆成兩個決定。CO 還沒回應以前，小盲加到 6bb 有機會直接贏下底池。等 CO 已經推回來，剛剛能打走的牌就一手也不在眼前了。',
    sections:[
      {title:'「幾乎都跟」是從幾組 ATo 裡選出來的？',paragraphs:[
        '不同花 AT 有十二種組合。Chip EV 解裡，面對這個開池，小盲有將近 86% 只跟，約一成直接推。分給 6bb 的只剩 4.18%，十二乘上這個比例，約 0.50 組。',
        '對稱碼量決賽桌上，小盲拿 ATo 不再直接推，反而有 52.65% 加到 6bb。假設後面大盲棄牌、CO 再推，這時要安排跟注和棄牌的是約 6.32 組 ATo。',
        '所以第一桌的高跟注率，只適用於原本很少選擇的那條路。這兩個組數都只算小盲自己的行動權重，還沒乘上另外兩家配到哪些牌、怎麼回應的機率。',
      ],chart:chart('先看 ATo 有多常加到 6bb，再看被推後跟多少',()=>[
        ...compareChip('CO-SB',' 加',id=>rate(id,'R6','ATo')),
        ...compareChip('CO-catch',' 跟',id=>rate(id,'C','ATo')),
      ],'上兩列的起點是全部十二組，下面兩列只看已經加到 6bb 的那一部分。把 99% 當成拿到 ATo 就願意打光，會把這條線用得太多。',['raise','raise','call','call'])},
      {title:'加到 6bb，哪一桌比較容易直接拿下底池？',paragraphs:[
        '小盲已經放了 0.5bb，現在再放 5.5bb。底池本來有 4.5bb，包含小盲已放的 0.5bb。如果兩家都棄，小盲就比自己一開始棄牌多賺 4.5bb。',
        '先要過大盲這關。他看到 CO 開、小盲加到 6bb，Chip EV 約 90.5% 棄牌，決賽桌約 94.1% 棄牌。這時才能輪到 CO 在 10bb 的底池裡決定要不要補 4bb。',
        '決賽桌上，CO 面對這筆加注大約 56% 直接棄，Chip EV 只有約三分之一。可是 CO 推回來的比例也提高了。小盲更常直接贏，卻也更常面對打光，中間少掉的正是 CO 平跟看翻牌的那一大批牌。',
      ],chart:chart('大盲已經棄牌，CO 面對 6bb 怎麼回應？',()=>[
        ...compareChip('CO-back',' 棄',id=>rate(id,'F')),
        ...compareChip('CO-back',' 推',id=>rate(id,nodes[id].actions.find(a=>a.jam).code)),
      ],'這裡看 CO 的整個開池範圍。平跟從約 54% 降到 17%，另外還能加到 12bb。不能把棄牌和全下以外的牌全部歸給平跟。',['fold','fold','jam','jam'])},
      {title:'留下來推的 A，哪些踢腳比 T 小？',paragraphs:[
        '固定小盲是 A♠️T❤️。CO 的 AKo 原本有十二組，拿走 A♠️ 後剩九組。這張 A 也會拿走 A♠️4♠️、A♠️7♠️。想靠 A 擋掉強牌時，會順便擋到一部分被自己壓住的牌。',
        '把 CO 的每手牌乘上原本開到 2bb 的比例，再乘上看到 6bb 後選擇全下的比例。扣掉和 A♠️T❤️ 衝突的組合，Chip EV 約有 49.88 組推，決賽桌卻有 76.70 組。',
        '其中 AJ、AQ、AK 加起來，從約 23.60 組減少到 16.81 組。反而是 A2 到 A9 從不到十組增加到二十多組。CO 推得更廣，確實讓這手 ATo 在攤牌時過得更舒服。',
      ],chart:chart('CO 全下裡，有多少小 A 和大 A？',()=>[/^A[2-9]/,/^A[KQJ]/].flatMap((pattern,i)=>
        compareChip('CO-back',i?' 大 A':' 小 A',id=>{
          const rows=shove(id,'ATo');
          return pct(total(rows.filter(r=>pattern.test(r.name)))/total(rows));
        })),
        '小 A 是 A2 到 A9，大 A 是 AJ 到 AK，都包含同花與不同花。分母是排除小盲兩張底牌後，CO 實際會直接推的所有組合，也包含口袋對、KQ 等其他牌。')},
      {title:'勝率多了 8%，為什麼還是要棄？',paragraphs:[
        'CO 推到 30bb，桌上現在有 38bb。小盲已經放了 6bb，再補 24bb 就能爭 62bb。若只看籌碼，需要約 38.71% 攤牌權益。',
        '用每對手牌各模擬 25 萬次的單挑資料，按 CO 的全下權重平均，Chip EV 那桌的 ATo 約 38.46%。原解跟注卻比棄牌多 0.10743bb。兩個數字在打平點的兩側，差距有多大？',
        '假設把原解的籌碼差額換成攤牌權益，先加回跟注成本 24bb，再除以 62bb，約是 38.88%。兩種估法差約 0.42%。獨立試算沒重建其他人棄掉哪些牌，還有抽樣和頻率精度的差異。這麼接近時，判斷原解的跟注和棄牌要看同一處的行動 EV。',
      ],chart:chart('小盲兩手牌對 CO 全下的單挑權益估算',()=>['ATo','AQs'].flatMap(h=>
        compareChip('CO-back',' '+h,id=>equity(shove(id,h)))),
        '決賽桌那列的 ATo 已經有約 47%，高過純籌碼打平點。可是如果跟輸，小盲會直接拿第八名。這筆代價還沒反映在攤牌勝率裡。')},
      {title:'決賽桌拿什麼牌加注以後還願意跟注全下？',paragraphs:[
        '兩人各拿 30bb 打光，雙方的泡泡係數都約 1.71，意思是輸的獎金 EV 損失約為贏時增加的 1.71 倍。棄牌可以留下 24bb 繼續打，贏到 62bb 的好處卻不會按照籌碼等比例增加。',
        '比較原解裡同一手牌跟注和棄牌的獎金 EV。ATo 和 KQo 都不值得跟注全下。AQs 對 CO 那批 AQo 可以用同花多爭一些底池，也壓住更多小 A。TT 對上小對子又有很大優勢。這兩手只要先加到 6bb，碰到全下都跟。',
        '回到最初的 ATo，決賽桌上平跟和加到 6bb 的 EV，顯示到小數點後五位都相同。主動加注，面對全下再棄牌，本來就可以是完整策略的一部分。',
      ],chart:chart('決賽桌上 CO 反推，小盲跟注的獎金 EV 減去棄牌 EV',()=>['ATo','KQo','AQs','TT'].map(h=>[h,gap(callSix,h,'C','F')]),
        '四列都只比較加注後遇到全下的選擇。加到 6bb 以前還有兩家都棄牌、被平跟、大盲再加注等結果，不能把此處的負值當成一開始加注的損失。',null,units)},
      {title:'如果加到 6bb 以後，碰到任何抵抗就放棄呢？',paragraphs:[
        '先替 A♠️T❤️ 算一筆只看籌碼的帳。兩家都棄牌賺 4.5bb，只要有人繼續就認賠 5.5bb。在這個刻意簡化的假設下，每一百次要成功五十五次，才能用 55 乘 4.5 抵掉 45 乘 5.5。',
        '大盲和 CO 的棄牌率不能直接相乘。自己拿走了 A♠️，兩家都少了幾組 AA 和 AK。等大盲拿到兩張牌，CO 也不能拿到同樣的牌。照合法組合配一次，再按 CO 開池和兩家依序棄牌的頻率加權。',
        '用決賽桌的策略試算，ATo 大約有 54.5% 可以直接拿下底池，代入剛才的假設仍少了約 0.05bb。TT 讓兩家棄牌、直接拿下底池的機會甚至更少。可是 CO 拿 66 約九成只平跟，拿 77 也有約 46% 只平跟，TT 可以領先這批牌去看翻牌。CO 一推，TT 也可以跟注全下。',
        '所以看見 ATo 面對全下都棄牌，只能扣掉被推時那一筆。CO 平跟時還有一整段翻後的價值。回到決賽桌，這些結果更要分別換成獎金 EV，剛才算的 55% 只能用來檢查最初的假設。',
      ],chart:chart('小盲加到 6bb，兩家依序棄牌的機率試算',()=>[['ATo',['As','Th']],['TT',['Ts','Th']]].flatMap(([h,cards])=>
        [chip,even].map((key,i)=>[(i?'決賽桌 ':'純籌碼 ')+h,pct(jointFolds(at(key,'CO-BB'),at(key,'CO-back'),cards))])),
        '每手都固定兩張底牌，未還原先前棄牌者的手牌。TT 對上決賽桌的 CO 可以跟注全下，光看能打走多少牌，反而低估了它的加注。','fold')},
    ],
    transfer:'實戰看到一手牌經常加注卻不跟注全下，先看它在對方還沒回應時能贏哪些錢。',
    resolution:'如果大盲或 CO 特別常反擊，小盲少了直接拿下底池的機會，原本的加注就要重新評估。若只是自己已經放了 6bb、覺得棄了可惜，仍然要從現在能留下的 24bb 開始比較。',
    rule:'每遇到一次新行動，就把已經離開的牌拿掉，從現在的跟注成本重新算。',
  },
  {
    id:'return-final-bounty',title:'PKO 決賽桌，66 幾乎都跟注全下，怎麼反而更常撞到 AJo？',
    tags:[...base,'PKO','非對稱碼量','賞金','4bet','AJo','66','88'],
    ...study(pko,'CO-catch','AJo',near,at(pko,'CO-SB'),at(near,'CO-SB'),at(pko,'CO-BB'),at(near,'CO-BB'),
      at(pko,'CO-back'),at(near,'CO-back')),
    intro:'累進賞金賽（PKO）剩八人。CO 用 24bb 開到 2bb，小盲有 36bb，加到 5bb。大盲棄牌，CO 推回 24bb。小盲拿 66 有 99.91% 跟，AJo 只跟約 38%。',
    question:'如果你是 CO，真的被跟注了，這兩手牌裡比較常看到哪一手？',
    feedback:'光看每手牌有多常跟注全下，會以為小盲帶了很多小對子。把他剛才怎麼加到 5bb 一起考慮，整批 AJo 的跟注分量卻是 66 的三十多倍。先看看這筆錢誰付、賞金又是誰拿得到。',
    sections:[
      {title:'小盲跟注要補 19bb，贏了還可能多拿一筆',paragraphs:[
        'CO 推回來，現在底池是 31bb。小盲已放 5bb，再補 19bb，兩人打到 24bb，另有大盲留下的 1bb 和全桌前注 1bb，合計 50bb。只算籌碼的打平點是 38%。',
        '小盲贏了能淘汰 CO，拿到他的賞金，原解折算約 3.64bb。小盲輸了還剩 12bb，CO 拿不到小盲頭上那筆折算約 5.33bb 的賞金。賞金不能拿來下注，眼前底池仍是 31bb，跟注後才有 50bb。',
        '換到八個座位籌碼都和這桌相同的一般賽，小盲對 CO 的泡泡係數約 1.42，CO 對小盲則約 1.65，兩邊的風險溢價分別約 8.72% 和 12.21%。賞金改變了淘汰對手的收益，這兩個數字只用來理解一般賽的處境。',
      ],chart:chart('同樣加到 5bb，CO 多常推？推了以後小盲多常跟注全下？',()=>[
        ...comparePrize('CO-back',' CO 推',id=>rate(id,'R24')),
        ...comparePrize('CO-catch',' SB 跟',id=>rate(id,'C')),
      ],'換成賞金賽，CO 推得少了一點，小盲反而跟得多一點。前兩列看 CO 開到 2bb、遇到小盲加到 5bb 後多常推。後兩列只看 CO 推回來時，小盲加到 5bb 的牌有多少跟注。',['jam','jam','call','call'],'%',2)},
      {title:'先看哪幾手牌願意加到 5bb',paragraphs:[
        '小盲拿 AJo，兩桌都有將近一半加到 5bb。換成 88 就很不一樣。一般賽幾乎全部平跟開池，從來沒加到 5bb。賞金賽卻有 77% 加到這裡。',
        '一般賽的跟注全下表上看不到 88，因為它沒走過前面那次加注。不能說它遇到全下會棄，再拿賞金賽的 100% 跟做比較。',
        '66 和 77 也可以提早分流。賞金賽裡，兩手各有超過 99% 一開始就跟到 2bb。就算後面偶爾加到 5bb 時每次都肯跟注全下，真正能出現在這裡的牌也已經很少。',
      ],chart:chart('CO 開池，小盲拿 AJo 和 88 加到 5bb 的頻率',()=>['AJo','88'].flatMap(h=>
        comparePrize('CO-SB',' '+h,id=>rate(id,'R5',h))),
        '十二組 AJo 有將近六組會加注。88 原本只有六組，即使加得更頻繁，到了等 CO 回應時也只有約 4.63 組。','raise')},
      {title:'賞金賽的 AJo 有沒有比較容易贏？',paragraphs:[
        '固定小盲拿 A♠️J❤️。它擋掉三種不同花 AK、三種不同花 AQ，也擋掉三種 JJ。可是 CO 還能拿著九種不同花 AK 和九種不同花 AQ，兩桌都幾乎每次都推。',
        '依 CO 各手牌的開池和全下比例計算，扣掉小盲的兩張牌，一般賽剩約 104 組全下，賞金賽只有約 83 組。加入同花 AK、AQ 一起看，這兩類大 A 占全下的比重反而從約 22% 升到 29%。',
        'AJo 的單挑權益因此承受更大壓力。換成 66，對手拿兩張高牌時，A 比 6 大，K 也比 6 大，卻沒有踢腳被壓制的問題。66 在兩桌對全下的攤牌權益都在 43% 附近。',
      ],chart:chart('小盲的牌對 CO 全下範圍，攤牌權益約多少？',()=>['AJo','66'].flatMap(h=>
        comparePrize('CO-back',' '+h,id=>equity(shove(id,h)))),
        '每對手牌模擬 25 萬次，按合法組合與到達比例加權，未還原其他人的棄牌。AJo 在賞金賽少了約 5% 的權益，願意跟注的頻率卻上升。')},
      {title:'AJo 接近打平，66 和 88 各有多少餘裕？',paragraphs:[
        '一般決賽桌，AJo 跟注全下比棄牌少 0.08112 個原解獎金單位，全部棄牌。換成賞金賽，有約 38% 跟注全下，跟注比棄牌少 0.00017，接近到可能受解算收斂精度影響。',
        '同一份賞金解裡，66 跟注全下多 0.04227，88 則多 0.35121。兩手都很常跟，卻不表示離棄牌線一樣遠。更不能拿一般賽和賞金賽的行動 EV 直接相減，當成淘汰一個人的價值。',
        '還有一個有趣的參照。AJs 和 AJo 的點數一樣，前者面對 CO 全下的單挑權益約 43.6%，而且小盲的四組 AJs 都先加到 5bb，再每次都跟注。從 CO 的角度看，這四組很難忽略。',
      ],chart:chart('已經加到 5bb，CO 推回來時小盲願意跟多少？',()=>['AJo','66','77','88'].map(h=>[h,rate(callFive,'C',h)]),
        '這張圖站在已經拿到那手牌的小盲一側。如果要估自己推下去會撞到幾組 66，還少算了前面那次加注。','call')},
      {title:'把兩次選擇乘起來，AJo 反而比 66 常見得多',paragraphs:[
        'AJo 先有十二種組合，47.58% 加到 5bb，剩下 5.71 組。當 CO 推回來，37.81% 願意跟，乘起來還有約 2.16 組。',
        '66 原本六組，只有 0.93% 加到這裡，就只剩約 0.056 組。再乘上接近百分之百的跟注全下頻率，仍然只有這麼多。反觀 88，前面加得多，後面又願意跟，兩個條件一起滿足才成為常見的口袋對。',
        '假如 CO 自己拿 A♠️K🔷，還要再排除含 A♠️ 的三種不同花 AJ。其他比例不變的試算下，AJo 從約 2.16 組降到 1.62 組，66 和 88 則完全沒被這兩張牌擋到。',
      ],chart:chart('賞金賽小盲先加注、再跟注全下，各剩幾組？',()=>['AJo','66','77','88'].map(h=>{
        const n=nodes[callFive],i=n.actions.findIndex(a=>a.code==='C');
        return [h,+comboWeight(h,n.hands[h],i).toFixed(3)];
      }),'圖中先不指定 CO 的牌。跟注全下那一刻的組合數已經包含先前加到 5bb 的比例，再乘一次會讓低頻加注的牌看起來更少。','call','組')},
      {title:'坐回 CO，自己拿 77 跟 88，差的只有一點嗎？',paragraphs:[
        '同樣是 CO 開到 2bb、小盲加到 5bb、大盲棄牌。一般賽拿 77、88，推回去的比例都在八成附近。換成賞金賽，77 只剩 8% 推，88 卻幾乎每次都直接推。剛才算出小盲約有 4.63 組 88 願意跟注全下，這個數字現在就派得上用場。',
        'CO 拿 77，這 4.63 組小盲的 88 全都留在跟注全下範圍裡，遇上去是小對子撞上大對子。換成 88，四張 8 只剩兩張，小盲原本六組 88 只能湊出一組。按加到 5bb 再跟注的比例算，剩約 0.77 組，就算撞到，兩家還是同一對。',
        '把小盲所有跟注加回來，77 被跟注時約有 36% 單挑權益，88 有 37.3%。這裡 CO 打贏也拿不到小盲的賞金，因為對方還剩 12bb。最後比的是推和補 3bb 看翻牌，77 推少約 0.0022，88 推多約 0.0239 個原解獎金單位。77 的比例更容易隨解算精度變動。',
      ],chart:chart('大盲已棄牌，這次看 CO 推回 24bb 的頻率',()=>['77','88'].flatMap(h=>
        comparePrize('CO-back',' '+h,id=>rate(id,'R24',h))),
        '這裡的 88 是開池方的牌。小盲拿 88 會先加到 5bb、又願意跟注全下，兩次都選了這條路，CO 手上的 8 才擋得到這麼多組。','jam')},
    ],
    transfer:'如果實戰對手喜歡用 66、77 加到 5bb，你推回去時要怎麼調整預期？',
    resolution:'先估他把多少小對子從平跟搬到加注，再看被推後會留下多少。假設他願意跟注全下，新增的口袋對才會改變你被跟注以後的勝算。若他準備加了就棄牌，改變的主要是直接拿下底池的機會。',
    rule:'自己拿牌時看跟注頻率，推回去估對手範圍時看加權組數。評估賞金前，先確認誰真的能淘汰誰。',
  },
];
