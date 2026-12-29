import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {available,classSize} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';

function line(first,three,four){
  const id='br-'+first+'-'+three+'-'+four;
  return {id,first,prior:nodes[id].parent,three:three.split('-')[0],four};
}
const blinds=['UTG','LJ','HJ','CO','BTN'].map((seat,i)=>({
  seat,...line('d100-'+seat+'-SB-2',i<3?'R11-F':'R10.5-F',i<3?'R23':'R23.1')
}));
const [early,lojack,hijack,cutoff,button]=blinds;
const later=[cutoff,button];
const inPosition=[60,100].flatMap(depth=>['CO','BTN'].map(seat=>({
  seat:seat+' '+depth+'bb',
  ...line('d'+depth+'-UTG+1-'+seat+'-2',(depth===60?'R7.5':'R8')+(seat==='CO'?'-F-F-F':'-F-F'),
    depth===60?'R16.9':'R21')
})));
const [shortCO,shortBTN,deepCO,deepBTN]=inPosition;
const tags=['翻前','Chip EV','100bb','3bet','4bet','5bet'];
const blindTags=[...tags,'SB','HJ','CO','BTN'];
const laterTags=[...tags,'UTG+1','CO','BTN','60bb'];
const replay=(...lines)=>lines.flatMap(({id,prior,first})=>[id,prior,first]);
const versusFour=({prior,four},h)=>versus(prior,h,four);
const bySeat=(lines,read)=>lines.map(l=>[l.seat,read(l)]);
const each=(labels,read)=>labels.map(h=>[h,read(h)]);
const call=({id},h)=>gap(id,h,'C','F');
const edge=({id},h)=>gap(id,h,'RAI','C');
const mass=({id},h)=>nodes[id].hands[h].reach;
const mixed=(l,h)=>[['跟注','C'],['加到 40','R40'],['全下','RAI']]
  .map(([label,code])=>[label,gap(l.id,h,code,'F')]);
const rounded=w=>+w.toFixed(3);
function part(l,hero,hands){
  const group=versusFour(l,hero);
  return hands.map(h=>[h,rounded(group.kept.find(row=>row.name===h).w)]);
}
const prefix=(title,rows)=>rows.map(([h,w])=>[title+' '+h,w]);
const step=(title,paragraphs,label,build,insight,colors=null,unit='%')=>({
  title,paragraphs,chart:chart(label,build,insight,colors,unit)
});

const hjSmall='deep5-d100-HJ-SB-R40',hjAll='deep5-d100-HJ-SB-RAI';
const aces={
  id:'deep-five-aces',focus:'AA',holding:'AsAd',
  title:'小盲拿 KK 九成四直接推，為什麼拿 AA 反而留 60bb？',
  tags:[...blindTags,'AA','KK','UTG','LJ','J9s'],
  nodeIds:[...replay(hijack,early,lojack,cutoff,button),hjSmall,hjAll],
  focusByNode:{[hijack.prior]:'KK',[button.prior]:'AKo',[hjSmall]:'J9s',[hjAll]:'J9s'},
  intro:'八人桌，每人 100bb，只算籌碼。HJ 開到 2.3bb，CO 和 BTN 棄牌。你坐小盲，拿 A♠️A🔷 加到 11bb。大盲棄牌，HJ 把籌碼加到 23bb。底池裡有 36bb，輪到你做決定。',
  question:'你打算把剩下的 89bb 都推進去。這時再看一次底牌，假如拿的是 K♠️K🔷，你會更想推，還是更想留一點籌碼看翻牌？',
  feedback:'KK 有 94% 直接推。AA 每次都留後手，65.5% 加到 40bb，其餘只跟。兩手都能賺很多，但把平跟、加到 40bb 和推排在一起，最怕選錯的動作剛好相反。',
  sections:[
    step('先看看哪個選擇真的有代價',[
      '從現在算，棄牌拿不回先前的 11bb。跟注再補 12bb，加到 40bb 要多放 29bb，推則要多放 89bb。三種打法都用同一手牌的棄牌 EV 當起點。',
      'AA 跟注比棄牌多賺 55.521bb，加到 40bb 多賺 55.524bb。兩者只差 0.003bb，可能受求解精度影響。換成推，雖然還能賺 54.708bb，卻比加到 40bb 少了 0.816bb。',
      'KK 推比加到 40bb 只多 0.008bb。如果為了省事，兩手都只跟，KK 每次就比推少賺 0.315bb。下次再遇到這個尺寸，先練習拿 AA 留後手、拿 KK 再加一次。要不要把 KK 的每一次加注都推滿，影響小得多。'
    ],'HJ 加到 23bb，小盲比棄牌多賺多少？',
    ()=>['AA','KK'].flatMap(h=>prefix(h,mixed(hijack,h))),
    '前三列拿 AA，後三列拿 KK。每手都比較從眼前開始的三種打法。',null,'bb'),
    step('換成前位開池，KK 還有九成會推嗎？',[
      '先只改開池的位置。UTG、LJ 和 HJ 都開到 2.3bb，小盲一樣加到 11bb，大盲一樣棄牌，開池方再加到 23bb。小盲拿 KK 直接推的比例從 42.5% 到 69.5%，再到 94%。',
      'AA 加到 40bb 的比例卻在 LJ 這桌最高。想換算成組數，先看最初的 3bet。小盲拿 AA 六組全部加到 11bb，約八成二再加到 40bb，大約是 4.9 組。第二次決定顯示約 6.03 組 AA。這是計算用的近似權重，實際最多只有六種花色搭配。',
      '換 CO 或 BTN 開池，尺寸一起變了。小盲改加到 10.5bb，對方加到 23.1bb。對 BTN，KK 每次推，AA 只有 30.5% 加到 40bb。那剩下將近七成 AA 呢？全部平跟。'
    ],'100bb 小盲面對 4bet，AA 加到 40bb 和 KK 全下各有多常見？',
    ()=>[...prefix('AA',bySeat(blinds,l=>rate(l.id,'R40','AA'))),
      ...prefix('KK',bySeat(blinds,l=>rate(l.id,'RAI','KK')))],
    '先看 AA 的五列，再看 KK 的五列。標示的是開池位置，決策的人一直是小盲。',
    [...blinds.map(()=>'raise'),...blinds.map(()=>'jam')]),
    step('兩張 A 換成兩張 K，HJ 的 23bb 裡多了什麼？',[
      '回到第一手。HJ 拿 AA 有 86% 加到 23bb，拿 KK 是 51%。你拿 A♠️A🔷 時，HJ 能拿到的 AA 只剩 A❤️A☘️，乘上 86% 約 0.86 組。KK 還有六組，乘上 51% 約 3.06 組。',
      '你改拿 K♠️K🔷，HJ 的 AA 六組都回來，約 5.16 組加到 23bb。KK 剩一組，約 0.51 組會加到 23bb。原本較常碰到的是被你壓住的 KK，換過來卻很容易撞上你不想看到的 AA。',
      '再看 AKo。你不論拿哪一對，都擋掉六組。剩下六組乘上 HJ 加到 23bb 的 18.5%，兩次都是 1.11 組。對手拿這手牌遇到 AA 只中一對還是落後，遇到 KK 卻有機會靠一張 A 反超。'
    ],'扣掉小盲底牌，HJ 有幾組 AA、KK、AKo 加到 23bb？',
    ()=>['AA','KK'].flatMap(h=>prefix('你拿 '+h,part(hijack,h,['AA','KK','AKo']))),
    '這三手都會先開池。圖只算 HJ 已加到 23bb 的部分，不能當成他願意跟到 100bb 的組數。',null,' 組'),
    step('先站到 HJ 那邊，看看對手要補多少',[
      '你加到 40bb，HJ 要補 17bb。假設他跟注，底池有兩家的 40bb、大盲的 1bb 和全桌的 1bb 前注，合計 82bb。兩人都還有 60bb。翻牌只要一方推、另一方跟，不到滿池的一注就能打光。',
      '假設跟完就一路過牌到河牌，HJ 至少要分到 17 ÷ 82，約 20.73%。實戰還有翻後下注，他也能在翻前再加注。20.73% 只是先看價格，無法單靠這條線判斷他會跟哪幾手。',
      '換你直接推，HJ 要補 77bb 來爭 202bb，這次 38.12% 就是跟注全下的打平門檻。哪一手牌只願意補 17bb？試著從 HJ 拿 J9s 看。跟到 40bb 比棄牌多賺 0.302bb，跟完 100bb 卻要少賺 14.855bb。'
    ],'小盲加到 40bb 或推 100bb，開池方跟完若直接攤牌要多少權益？',
    ()=>[hijack,button].flatMap(l=>{
      const paid=Number(l.four.slice(1));
      return [40,100].map(to=>[l.seat+' 對 '+to+'bb',percent((to-paid)/(2*to+2))]);
    }),'第二組把 HJ 換成已加到 23.1bb 的 BTN。兩桌跟到同一尺寸時，最後底池一樣大。'),
    step('值不值得把「AA 不推」記成通則？',[
      '先回到 UTG 開池的情況。AA 有 17.5% 直接推，推比加到 40bb 只少 0.007bb。對 LJ 也只差 0.01bb。兩個差距都很小，別只看有多常放棄全下，就以為改成推會少賺很多。',
      '到了 CO 和 BTN，兩邊都沒拿 AA 直接推，推比加到 40bb 分別少 0.894bb 和 0.494bb。拿 AA 留住對手繼續行動的機會，在這兩桌都值得優先練。',
      '也別讓對手一看到 40bb 就只想到 AA。回到 HJ 那桌，先不扣 HJ 的底牌，小盲約有 3.93 組 AA 加到 40bb，還有約 1.16 組 AKs 和 0.94 組 ATs。你若是 HJ，判斷要不要補 17bb，得把這些對手一起考慮。'
    ],'小盲拿 AA，直接推比加到 40bb 多賺多少？',
    ()=>bySeat(blinds,l=>gap(l.id,'AA','RAI','R40')),
    '負值代表直接推少賺。從 LJ 換成 HJ，兩家的價格都沒變，差距卻從 0.01bb 放大到 0.816bb。',null,'bb')
  ],
  transfer:'下次又是 HJ 加到 23bb，你拿 KK 改加到 40bb。如果他接著推到 100bb，輪到你時還得補 89bb 嗎？',
  resolution:'你已經放了 40bb，只要再補 60bb，爭最後的 202bb，打平約需 29.70% 權益。前面算過的 J9s 會平跟，不能放進 HJ 再推的範圍。後面換你坐 HJ，試試 AKo 和 AKs 會怎麼打。',
  rule:'拿到大對子，先分開算平跟、小一點的 5bet 和全下各值多少。再換到開池方，看看你留下的價格讓他還有哪些選擇。'
};

const kingQueen={
  id:'deep-five-king-queen',focus:'KQs',holding:'KsQs',
  title:'補 12bb 就能看 48bb 底池的翻牌，為什麼小盲常棄 KQs，卻跟 76s？',
  tags:[...blindTags,'UTG','LJ','KQs','AQo','76s','權益實現'],
  nodeIds:replay(early,lojack,hijack),
  focusByNode:{[early.prior]:'AKs',[hijack.prior]:'KJo',[lojack.prior]:'KJs'},
  intro:'八人桌，各 100bb。UTG 開到 2.3bb，中間都棄牌。你在小盲拿 K♠️Q♠️ 加到 11bb，大盲棄牌，UTG 再加到 23bb。只要補 12bb 就能看翻牌，跟完還有 77bb。',
  question:'假如你願意拿 7♠️6♠️ 補這 12bb，換成兩張同花高牌，是不是更該跟？',
  feedback:'小盲拿 76s 每次跟，拿 KQs 約有八成八棄牌。這不代表 KQs 跟一次就會損失很多。要看出真正有代價的錯誤，等一下再讓小盲拿一次 AQo。',
  sections:[
    step('三桌都補 12bb，打平需要多少權益？',[
      '你放了 11bb，對手放了 23bb，加上大盲與前注共 2bb。補 12bb 後，底池 48bb。若能跟完直接攤牌，拿回四分之一就夠。實際還有三街，翻牌你先行動，兩家剩下的籌碼約是底池的 1.6 倍。',
      '先讓 UTG、LJ、HJ 輪流開池。三家都加到 23bb，你拿 KQs 跟注比棄牌分別少賺 0.011bb、少賺 0.007bb、多賺 0.389bb。',
      '只看跟注率卻是 11.5%、50.98%、100%。從 UTG 換成 LJ，頻率大幅改變，兩桌吃虧的金額都很小，可能受求解誤差影響。若只能先改一個習慣，先別把對 HJ 的 KQs 也一起棄掉。',
      '願意跟也不代表值得推。對 HJ 平跟比棄牌多賺約 0.39bb，直接推卻少賺約 4.08bb。平跟只要再補 12bb，直接推卻要再投入 89bb。兩個決定的 EV 差了 4.47bb。'
    ],'小盲拿 KQs，跟到 23bb 比棄牌多賺多少？',
    ()=>bySeat([early,lojack,hijack],l=>call(l,'KQs')),
    '標示的是開池方。對 LJ 時雖然有一半跟注，跟和棄的 EV 仍很接近。',null,'bb'),
    step('如果能直接看到河牌，哪一手最想跟？',[
      '先回到 UTG 開池那桌。假設你補完 12bb，雙方答應一路過牌。把你手上的牌扣掉，對手開池後每手剩下的組數乘上加到 23bb 的比例。只拿這一段來估計兩家攤牌權益，平手各算一半，沒有模擬其他人棄掉哪些牌。',
      '以 KQs 為例。你沒拿 A，UTG 六組 AA 都可能有，其中 31% 加到 23bb，約 1.86 組。KK 卻只剩三組，乘上 8% 約 0.24 組。換成 AQo，UTG 的 AA 少了一半，KK 卻回到六組，約 0.48 組會再加注。',
      '按這樣算出的權益，三手都超過 25%。AQo 大約能分到 38.53%。如果真的能免費攤牌，補 12bb 平均能多拿 48 × 38.53% − 12，約 6.49bb。'
    ],'只對 UTG 加到 23bb 的範圍，假設跟完不再下注的攤牌權益',
    ()=>each(['AQo','KQs','76s'],h=>percent(versusFour(early,h).eq)),
    '每換一手小盲的牌，都要重算一次 UTG 剩下哪些牌。三列都用同一個 25% 作為試算門檻。'),
    step('問題出在補完 12bb 之後',[
      '把後面三街的選擇放回來。AQo 跟注比棄牌少賺 0.740bb，剛才試算裡領先其他兩手的牌，實際跟注反而最差。原解這裡 AQo 全部棄牌。',
      '想像你拿 A♠️Q🔷，翻出 A❤️8☘️2🔷。拿 AK 的對手也中了頂對，你可能再跟注一次。換成對手拿 KJs，這次你領先得多，他卻連一對都沒有，未必願意跟你的下注。',
      '現在拿 7♠️6♠️，翻出 8♠️5🔷2♠️，4 或 9 可以補成順子，還有同花聽牌。這是較小的牌能利用後手的例子。這兩個翻牌例子能幫你想像後續打法。要知道兩手相差多少，還得把其他牌面和雙方的行動都算進去。'
    ],'UTG 加到 23bb，讓翻後繼續下注，三手跟注比棄牌多賺多少？',
    ()=>each(['AQo','KQs','76s'],h=>call(early,h)),
    '76s 比棄牌多 0.037bb。只適用於這手已經加到 11bb 的情況，不能倒推第一輪就該常拿它加注。',null,'bb'),
    step('KQs 最希望對手拿哪一手 K？',[
      '假設只看 UTG 會加到 23bb 的幾手高牌。KQs 對 KJs 約有七成權益，對 AKs、AKo 卻連三成都不到。翻出一張 K 可以讓你領先較小的踢腳，也可能讓你更難放下仍然落後的一對。',
      '組數也很要緊。你拿走 K♠️，UTG 的 KJs 剩三組，只有 10% 加到 23bb，約 0.3 組。AKs 和 AKo 在同一個尺寸合計約 0.96 組，超過這手 KJs 的三倍。',
      '換到 HJ 開池，這次 KJs 面對 11bb 全部跟注，沒加到 23bb。倒是原本 UTG 會棄掉的 KJo，HJ 有 3.5% 加到 23bb。扣掉你的 K 還有九組，九乘上 3.5% 約 0.315 組。KQs 對 HJ 的跟注變好，單看較弱的 KJ 只多了 0.015 組，還得把其他牌一起看。'
    ],'小盲拿 KQs，對上 UTG 的這三手牌，單挑發到河牌能分多少？',
    ()=>each(['KJs','AKo','AKs'],h=>percent(versusFour(early,'KQs').kept.find(r=>r.name===h).eq)),
    '各列固定一種對手底牌。判斷整段範圍前，要乘回前面每手真正加到 23bb 的組數。'),
    step('同花和高張，哪一個條件就夠了？',[
      '現在固定 HJ 開池。把 K♠️Q♠️ 換成 K♠️Q🔷，跟注從多賺 0.389bb 變成少賺 2.496bb。遇到 KJo，兩手都贏踢腳，卻少了能靠兩張底牌一起補成同花的機會。',
      '如果只看同花，又會把 QJs 一起跟進去。它跟注比棄牌少賺 0.264bb。再往下換成 54s，跟注卻又多賺 0.225bb。這裡 54s 只有約 0.76 組走到這一步，還不到最初四組的兩成。',
      '下次面對同樣大小的 4bet，把你想跟的同花牌旁邊放一手不同花的版本。再找一手較小的同花連張。這樣你才看得出來，補 12bb 的理由是不是只有同花或點數夠大。'
    ],'固定 HJ 加到 23bb，小盲改換底牌，跟注比棄牌多賺多少？',
    ()=>each(['KQs','KQo','QJs','54s'],h=>call(hijack,h)),
    '同樣的 2.3bb、11bb、23bb，兩家同樣剩 77bb 進翻牌。',null,'bb'),
    step('較弱的 K 多了，在 4bet 裡也占得更多嗎？',[
      '換成 LJ 和 HJ 輪流開池。你還是小盲，拿 K♠️Q♠️。兩家都會拿 K9s 加到 23bb。扣掉黑桃那一組，LJ 約有 3 × 12.5% ＝ 0.375 組，HJ 卻有 3 × 26% ＝ 0.78 組。如果翻出 K❤️7🔷2☘️，這就是能和你一起中頂對、踢腳卻比你小的牌。',
      '把踢腳比 Q 小的 K 全部算進來。LJ 還有 KTs、KJs、KJo 和 K6s，五手約 1.011 組。HJ 少了 KJs，其餘四手約 1.365 組。單看組數，你在 HJ 這桌能遇到的較弱 K 確實多了。',
      '但你已經看到對方加到 23bb。扣掉你的兩張牌，LJ 加到這裡的整段範圍約 17.30 組，HJ 約 24.09 組。較弱的 K 從 1.011 ÷ 17.30 到 1.365 ÷ 24.09，占比反而略低。跟注從接近打平變成多賺 0.389bb，光靠「對手多拿幾手小踢腳的 K 再加注」解釋不了。'
    ],'小盲拿 KQs，開池方加到 23bb 的牌裡，較弱的 K 占多少？',
    ()=>bySeat([lojack,hijack],l=>shareOf(versusFour(l,'KQs'),['KTs','K9s','KJs','KJo','K6s'])),
    '只扣小盲底牌，按開池方每手牌的加注頻率加權。這是看翻牌以前的占比，若翻牌出 K 還要再扣一次。')
  ],
  transfer:'對 HJ，既然 KQs 能跟又不想翻後先行動，改成直接推能多賺嗎？',
  resolution:'KQs 推比棄牌少賺 4.083bb，平跟比棄牌多賺 0.389bb。把跟注改成全下，一次就差 4.472bb。即使拿到同花高牌，也要看把 12bb 的決定改成再放 89bb 有沒有足夠的回報。',
  rule:'跟注後還有籌碼時，先算若直接攤牌需要多少權益。再把後手、位置和中了一對最容易輸給誰放回去，核對跟注相對棄牌的 EV。'
};

const btnAll='deep5-d100-BTN-SB-RAI';
const aceQueen={
  id:'deep-five-ace-queen',focus:'AQo',holding:'AhQd',
  title:'兩家加到 23.1bb 的頻率只差約 0.05%，小盲的 AQo 為什麼跟 BTN 更賺？',
  tags:[...blindTags,'AQo','KQo','QJo','AJo'],
  nodeIds:[...replay(button,cutoff,hijack,early),btnAll],
  focusByNode:{[button.prior]:'QJo',[cutoff.prior]:'QJo',[hijack.prior]:'AQo',[btnAll]:'A9o'},
  intro:'100bb，棄牌到 BTN 開池，他加到 2.3bb。你在小盲拿 A❤️Q🔷 加到 10.5bb。大盲棄牌，BTN 再加到 23.1bb。你數出 12.6bb 準備跟注。假如翻牌出一張 Q，還有誰會拿著較差的踢腳跟你打下去？',
  question:'假如上一手是 CO 開，BTN 棄牌，其餘動作和尺寸都一樣，這兩次跟注會差很多嗎？',
  feedback:'CO 和 BTN 面對 10.5bb 時，分別約有 7.20% 和 7.25% 加到 23.1bb。你跟 CO 只比棄牌多賺 0.115bb，跟 BTN 卻多賺 1.823bb。要找出這一手的不同，先找出你最希望在翻牌碰到的幾手牌。',
  sections:[
    step('先確認跟注比加注值多少',[
      '你還要補 12.6bb，跟完 48.2bb，兩人各剩 76.9bb。對 CO 和對 BTN 的價格完全一樣。假設能直接攤牌，兩次都需要約 26.14% 權益。',
      '原解裡，面對 CO，AQo 約 86.92% 跟注，其餘加到 40bb。跟和加只差 0.003bb，可能是求解誤差。直接推卻比棄牌少賺 2.238bb。',
      '換成 BTN，AQo 每次跟。你要是堅持加到 40bb，比跟注少賺 0.342bb。推 100bb 比棄牌多賺 0.634bb，看起來可以用，和跟注比卻少了 1.189bb。這次找到能賺錢的加注，還得看自己放掉的跟注有多好。'
    ],'同樣加到 23.1bb，小盲拿 AQo 的三個動作比棄牌多賺多少？',
    ()=>later.flatMap(l=>prefix(l.seat,mixed(l,'AQo'))),
    '前三列是 CO 開，後三列是 BTN 開。跟注和加到 40bb 都可能繼續打到翻後。',null,'bb'),
    step('被加回來時，小盲自己還剩幾組 AQo？',[
      '回到開池方剛放 2.3bb 的時候。先不指定底牌，小盲對 CO 有 11.65% 加到 10.5bb，對 BTN 升到 16.24%。直覺上，整段 3bet 擴大了，AQo 應該也會加得更多。',
      '打開 AQo 這一格，對 CO 約 53.5% 加到 10.5bb，對 BTN 只有 42%。兩次剩下的 AQo 都直接平跟開池，沒走到現在這一步。',
      '所以對 CO，十二組乘上 53.5%，約有 6.42 組 AQo 能遇到 4bet。對 BTN，十二組乘上 42%，約有 5.04 組。說 AQo 全部跟 BTN 的 23.1bb，指的是這 5.04 組，不能擴到最初的十二組。',
      '輪到算 BTN 的 A9o 時也一樣。小盲拿 A❤️Q🔷，BTN 還有九組 A9o，其中約 31% 加到 23.1bb，也就是 2.79 組。小盲推 100bb，這些 A9o 全部棄牌。能拿來 4bet 的組數，和會跟注全下的組數差了這整批。'
    ],'小盲先加到 10.5bb，遇到 4bet 時 AQo 還有幾組？',
    ()=>bySeat(later,l=>mass(l,'AQo')),
    '沿用小盲第二次決定時的組數，已含第一次加到 10.5bb 的頻率。先不指定開池方拿哪兩張。',null,' 組'),
    step('拿小踢腳的 A 少了，還能向誰拿價值？',[
      '先不發翻牌。你拿走 A❤️，兩家各剩九種 AJo 的花色搭配。CO 拿其中 25% 加到 23.1bb，約 2.25 組。BTN 只拿 5%，約 0.45 組。ATo 兩邊卻都在兩組左右。',
      '再看翻前的 QJo。扣掉你手上的 Q🔷，CO 的 QJo 在這個尺寸只剩約 0.225 組。BTN 卻有約 2.295 組，超過十倍。',
      '算 BTN 那列時，QJo 約有 11.94 組先開池。扣掉你的 Q🔷，乘上 9 ÷ 12，再乘以他加到 23.1bb 的 25.63%。只能算他選這個尺寸的部分，另外約 13.57% 直接推的 QJo 不在眼前。',
      '現在發出 A♠️7❤️2☘️。AJo 的九種搭配要再扣掉三種帶 A♠️ 的，剩六種。CO 約有 1.5 組、BTN 約有 0.3 組拿 AJo 和你一起中頂對。換成 Q♠️7❤️2☘️，QJo 也要再扣掉三種帶 Q♠️ 的。CO 約剩 0.15 組，BTN 還有約 1.53 組。能和你同中頂對的 QJo，BTN 留得更多。'
    ],'小盲拿 AQo，開池方加到 23.1bb 的較弱高牌有幾組？',
    ()=>later.flatMap(l=>prefix(l.seat,part(l,'AQo',['AJo','ATo','QJo']))),
    '每一手先用開池之後的組數，扣掉小盲底牌，再乘上開池方選這次 4bet 的頻率。',null,' 組'),
    step('翻到 Q 就能放心嗎？',[
      '還是 Q♠️7❤️2☘️。假如對方有 QQ，就輪到你的頂對撞上暗三條。回到翻牌發出以前，光是你手上的 Q🔷，就讓對手的 QQ 從六組變成三組。CO 會拿其中的 12% 加到 23.1bb，BTN 卻拿 52%。',
      '所以你還沒看到翻牌時，CO 約有 0.36 組 QQ，BTN 有 1.56 組。真看到 Q♠️，對方就只剩 Q❤️Q☘️ 這一種搭配。按加注頻率算，這時 CO 約剩 0.12 組暗三條 Q，BTN 約剩 0.52 組。',
      '再換成 A high 翻牌，你最怕的 AKo，同樣在 BTN 的 4bet 裡更多。光看 QJo 增加，還不能斷言那就是 AQo 跟注多賺的原因。圖裡挑的是有逐手資料的幾個對手，最後仍要用整段策略算出的 EV 排序。'
    ],'發翻牌以前，小盲拿 AQo，兩家有幾組 QQ 和 AKo 再加注到 23.1bb？',
    ()=>['QQ','AKo'].flatMap(h=>bySeat(later,l=>part(l,'AQo',[h])[0][1]).map(([s,v])=>[s+' '+h,v])),
    'AQo 擋住三組 QQ、三組 AKo。餘下的九組 AKo，CO 有 27.5% 加到這裡，BTN 有 52%。',null,' 組'),
    step('再把 Q 留住，只換第一張牌',[
      '你若把 A❤️ 換成 K❤️，既能壓住 QJo，也能在 K high 牌面贏 KJo。看起來跟 AQo 很像。對 BTN，KQo 跟注只比棄牌多 0.001bb，原解約一半棄牌。對 CO，跟注比棄牌少賺 1.479bb，每次棄牌。',
      '遇到 AKo，拿 KQo 翻出一張 K 比較容易輸踢腳。遇到 AJo、ATo，KQo 一開始就落後，連翻出一張 A 想壓住對手的機會都沒了。這兩手只換一張牌，遇到對方各類高牌時的處境卻不同。',
      '最後看回 AQo。面對前位開池，價格稍便宜也未必更值得跟。UTG 或 HJ 開到 2.3bb，你改加到 11bb，對方加到 23bb。對 HJ 跟注和棄牌只差 0.002bb，對 UTG 跟注卻少賺 0.740bb。'
    ],'固定 23.1bb，小盲拿 AQo 或 KQo，跟注比棄牌多賺多少？',
    ()=>later.flatMap(l=>prefix(l.seat,each(['AQo','KQo'],h=>call(l,h)))),
    '對 BTN，KQo 的跟與棄很接近，AQo 卻值得留下。兩手都拿著一張 Q，不能一起處理。',null,'bb'),
    step('如果把所有踢腳較弱的 Q 都算進來呢？',[
      '你換回 A❤️Q🔷。回到翻牌還沒發的時候，只知道對方加到了 23.1bb。拿 QTo 來看，CO 先開十二組，再加注 3%。扣掉和你衝突的三組，還有 9 × 3% ＝ 0.27 組。BTN 先開約 11.94 組，再加注 14.07%，扣掉你的 Q 後約有 1.26 組。',
      '連其他踢腳一起數。CO 有 KQo、QJo、QTo、Q9s 和 Q8s，合計約 2.235 組。BTN 的五手是 QJo、QTo、Q8s、Q6s 和 Q5s，合計約 5.07 組。注意 BTN 加到 23.1bb 的牌裡沒有 KQo，較弱的 Q 仍然多出一倍以上。',
      '最後要除以兩家各自加到這個尺寸的整段範圍。扣掉你手上的 A 和 Q，CO 約有 27.04 組，BTN 約有 42.85 組。換算成占比，較弱的 Q 從約 8.27% 升到 11.83%。兩家的再加注率幾乎一樣，卻讓你在見到同一筆加注時，碰上不同的對手底牌。'
    ],'小盲拿 AQo，對方加到 23.1bb 的牌裡，踢腳比 A 小的 Q 占多少？',
    ()=>bySeat(later,l=>shareOf(versusFour(l,'AQo'),['KQo','QJo','QTo','Q9s','Q8s','Q6s','Q5s'])),
    '分母只用已加到 23.1bb 的牌。先按兩家底牌估算，沒把其他人棄掉的牌或公共牌算進去。')
  ],
  transfer:'BTN 拿 A9o，面對小盲的 10.5bb，有 31% 加到 23.1bb。你拿 A❤️Q🔷 時，對手這一注還有幾組 A9o？能算成你推 100bb 會被跟的組數嗎？',
  resolution:'十二組扣掉三組帶 A❤️ 的，剩九組。九乘上 31% 約 2.79 組。若你改推，BTN 會依你整段全下範圍做決定。他的 A9o 跟注比棄牌少 9.364bb，約 2.79 組全都棄掉了。',
  rule:'看到差不多的 4bet 比例，先指定自己最想碰到的翻牌，再查有幾組較弱的踢腳能一起到這裡。也別漏算那些會在同一張翻牌壓住你的牌。'
};

// Both blinds folded in these four CO and BTN lines. The 2.5bb in dead
// money includes all antes, and the call is our alternative to shoving.
function foldToMatch(l,h,equity){
  const n=nodes[l.id];
  const paid=Number(l.three.slice(1));
  const called=equity*(2*n.depth+2.5)-(n.depth-paid);
  return percent((call(l,h)-called)/(n.pot-called));
}

const vsCO=['deep5-d60-UTG+1-CO-RAI','deep5-d100-UTG+1-CO-RAI'];
const jacks={
  id:'deep-five-jacks',focus:'JJ',holding:'JsJd',
  title:'60bb 的 JJ 有一半會推，換成 100bb 為什麼只想跟注？',
  tags:[...laterTags,'JJ','QQ','TT','AQo'],nodeIds:[...replay(shortCO,shortBTN,deepCO,deepBTN),...vsCO],
  focusByNode:{[shortCO.prior]:'TT',[deepCO.prior]:'TT',[vsCO[0]]:'AQo',[vsCO[1]]:'AQo'},
  intro:'八人桌，前注合計 1bb，每人還有 60bb。UTG 棄牌，UTG+1 開到 2.3bb，LJ 和 HJ 都棄牌。你在 CO 拿 J♠️J🔷 加到 7.5bb，身後三家棄牌。對方再加到 16.9bb。',
  question:'你現在會想加到 60bb 嗎？換一桌，每人都有 100bb。UTG+1 一樣開 2.3bb，你加到 8bb，他加到 21bb，還用同一個計畫嗎？',
  feedback:'60bb 的 CO 約有 54% 直接推。100bb 若照推，比平跟少賺 2.448bb。這次最值得先記住的，是你拿到一對 J 之後，到底有幾次需要做這個決定。',
  sections:[
    step('先拿掉第一輪根本沒加注的 JJ',[
      '回到 60bb，UTG+1 剛開到 2.3bb。你在 CO 拿 JJ，71% 直接平跟開池，只有 29% 加到 7.5bb。口袋對有六組，乘上 29%，還有 1.74 組走這條路。',
      '把你移到 BTN，前面棄牌到你，JJ 改用 34% 加到 7.5bb，約有 2.04 組。兩次都要等身後的人棄牌，還要等 UTG+1 選擇加到 16.9bb，才有接下來這個決定。',
      '到了 100bb，同樣先看 3bet。CO 拿 JJ 有 47.5% 加到 8bb，BTN 有 42.5%。所以兩桌帶到下一步的 JJ 都更多。到底還要不要再加一次，得另外算。'
    ],'UTG+1 再加注，CO 或 BTN 還有幾組 JJ 要決定？',
    ()=>bySeat(inPosition,l=>mass(l,'JJ')),
    '按你拿 JJ 時選擇 3bet 的比例加權。這裡不指定 UTG+1 的兩張底牌。',null,' 組'),
    step('一半會推，分母是哪一批 JJ？',[
      '60bb，CO 已經放了 7.5bb，面對 16.9bb，JJ 有 53.79% 直接推。拿 1.74 組乘上這個比例，約 0.936 組。若想成最初六組裡有一半以上會推，一下就多算了兩組多。',
      'BTN 的 JJ 到這裡有 64.12% 推，約 2.04 × 64.12% ＝ 1.31 組。這些組數是把兩次自己的動作接起來看。要算一百次拿到 JJ 實際會推幾次，還要加入其他人的行動機率。',
      '100bb，兩個位置的 JJ 都沒有直接推。這桌多了加到 37bb 的選項，兩個位置拿 JJ 加到 37bb 的比例都不到 0.5%，剩下的都平跟。'
    ],'只看已經 3bet 的 JJ，遇到 UTG+1 的 4bet 有多常直接推？',
    ()=>bySeat(inPosition,l=>rate(l.id,'RAI','JJ')),
    '兩個深度各有兩列。先看你坐在哪裡，再對照上一圖各自的組數。','jam'),
    step('先算平跟，再看全下有沒有更好',[
      '60bb 在 CO，只要補 9.4bb，跟完底池 36.3bb，還有 43.1bb。原解平跟比棄牌多賺 5.070bb，推則多賺 5.067bb。你選得比較多的推，顯示的 EV 反而低 0.003bb。換 BTN，推比平跟高 0.009bb。兩個差距都很小，要留意求解誤差。',
      '100bb 在 CO，補 13bb 後底池 44.5bb，兩人各剩 79bb。這次平跟比棄牌多賺 3.379bb，直接推仍能多賺 0.931bb。若拿後者去和零比，會漏掉平跟足足多賺 2.448bb。',
      '到了 BTN，平跟比棄牌多賺 3.904bb，推多賺 1.546bb。你坐 BTN 時，第一次加注只要顧慮身後兩盲。到了這一步，兩次都只剩你和 UTG+1。兩個位置都有同樣的理由把平跟先算清楚。'
    ],'面對 UTG+1 的 4bet，拿 JJ 反推比跟注多賺多少？',
    ()=>bySeat(inPosition,l=>edge(l,'JJ')),
    '前兩列接近零。後兩列都低了兩個大盲以上，不能只憑全下本身仍賺錢就照推。',null,'bb'),
    step('UTG+1 還有幾組你願意遇到的牌？',[
      '固定你在 CO，檢查開池方再加一次的牌。你拿兩張 J，沒有擋到 AA、KK、AQo 或 TT。60bb，這四手分別有 6、6、5.16 和 2.88 組加到 16.9bb。',
      '到了 100bb，AA 幾乎都留在 21bb。KK 卻只剩 4.11 組，另外 31.5% 直接推。你比較願意遇到的 TT，從 2.88 組降到 1.26 組。原來 TT 有將近一半加到 16.9bb，現在只用 21% 加到 21bb。',
      '再看 AQo，從 5.16 組降到 2.88 組。它遇到 JJ 有兩張高牌能反超。你若推回去，UTG+1 拿 AQo 跟注比棄牌少賺多少？60bb 少 7.032bb，100bb 少 27.27bb。兩桌他都會棄掉 AQo，可是 100bb 這桌能打掉的 AQo 少了約 2.28 組。'
    ],'CO 拿 JJ，UTG+1 哪幾手加到 16.9bb 或 21bb？',
    ()=>[shortCO,deepCO].flatMap(l=>prefix(l.seat,part(l,'JJ',['AA','KK','AQo','TT']))),
    '這四手只是開池方的部分 4bet 範圍。不能把四手加總，當成你推後會被跟的組數。',null,' 組'),
    step('如果是小一點的 TT 或大一點的 QQ 呢？',[
      '60bb，CO 拿 TT 比拿 JJ 還常先加到 7.5bb，分別約有 1.98 和 1.74 組。可是 TT 遇到 16.9bb 每次都跟注，推比跟少 1.208bb。對手拿 JJ 時，這次輪到你只剩比較小的口袋對。',
      '再往上看 QQ。60bb，在 CO 約三分之一推，推和跟只差 0.004bb。100bb，QQ 全部平跟。你拿著一對 Q，擋掉一半 AQo，卻擋不到 AA 或 KK。手上的對子大了一級，改成推要少賺的金額比 JJ 還多。',
      '兩桌除了承擔的籌碼不同，3bet 尺寸、開池方加回來的價格和牌、你能用的 5bet 尺寸都變了。把結論帶回自己的紀錄時，先核對走到眼前的路徑。'
    ],'CO 拿三手相鄰的口袋對，直接推比平跟多賺多少？',
    ()=>[shortCO,deepCO].flatMap(l=>prefix(l.seat,each(['TT','JJ','QQ'],h=>edge(l,h)))),
    '60bb 的 JJ 和 QQ 幾乎打平，TT 已經明顯偏向平跟。100bb，三手都以平跟為主。',null,'bb'),
    step('被跟時一樣有 35% 權益，哪一桌更需要對手棄牌？',[
      '先做一個假設，只拿 CO 的 JJ。兩個深度都假設你推、被跟時能分到 35% 的底池。60bb 推出去要多放 52.5bb，被跟後最後底池 122.5bb。這部分平均少賺 52.5 − 122.5 × 35% ＝ 9.625bb。',
      '對手若棄牌，你直接拿走眼前的 26.9bb。平跟值 5.070bb，得讓全下也賺這麼多才有得比。從虧 9.625bb 到賺 5.070bb，需要的棄牌率是（5.070 ＋ 9.625）÷（26.9 ＋ 9.625），約 40.23%。',
      '100bb 要多放 92bb，爭 202.5bb。被跟時平均虧 21.125bb，對手棄牌能贏 31.5bb。平跟值 3.379bb，算出來得讓對手棄牌約 46.56%。再把被跟時的權益調到 40%，看兩條門檻各自往下移多少。'
    ],'假設被跟時有指定權益，CO 推要讓 UTG+1 多常棄牌才能追平平跟？',
    ()=>[.35,.40].flatMap(eq=>prefix('權益 '+percent(eq)+'%',bySeat([shortCO,deepCO],l=>foldToMatch(l,'JJ',eq)))),
    '圖裡的 35% 和 40% 都是假設。所需棄牌率會跟著被跟時的權益改變，不能拿它當成對手實際棄牌的頻率。')
  ],
  transfer:'100bb 的 CO 看到 21bb，打算改加到 37bb，想避開推滿的風險。JJ 這次有比跟注更好嗎？',
  resolution:'加到 37bb 比棄牌多賺 3.231bb，平跟卻有 3.379bb。少賺 0.148bb，比直接推的代價小，仍然輸給平跟。',
  rule:'比較 5bet jam 時，把平跟的收益也算成要跨過的門檻。碼量加深，先核對要再放多少、被跟能贏多少，再看值得為了多打掉幾手牌放棄什麼。'
};

// Only these four classes enter the example. Keep their actual 4bet weights,
// then vary how often this stipulated mix is faced. No 5bet reply is inferred.
const examples=['JJ','AKo','AKs'];
const premiums=['AA','KK','QQ','AKs'];
function premiumEquity(hero){
  let mass=0,won=0;
  for(const row of versusFour(deepCO,hero).kept){
    if(!premiums.includes(row.name))continue;
    mass+=row.w;
    won+=row.w*row.eq;
  }
  return won/mass;
}
function modelFolds(hero){
  const group=versusFour(deepCO,hero);
  const callWeight=group.kept.reduce((s,r)=>s+(premiums.includes(r.name)?r.w:0),0);
  return percent(1-callWeight/group.weight);
}
const alreadyAllIn=deepCO.prior+'-RAI';

const aceKing={
  id:'deep-five-ace-king',focus:'AKo',holding:'AsKd',
  title:'AKo 很少推 100bb，是因為跟 JJ 一樣，推錯一次就會少賺很多嗎？',
  tags:[...laterTags,'AKo','AKs','JJ','阻擋牌'],
  nodeIds:[...replay(deepCO,deepBTN,shortCO,shortBTN),alreadyAllIn],
  focusByNode:{[deepCO.prior]:'AKs',[deepBTN.prior]:'AA'},
  intro:'八人桌，每家 100bb。UTG+1 開到 2.3bb，你在 CO 拿 A♠️K🔷 加到 8bb。BTN 和兩盲棄牌，UTG+1 再加到 21bb。在這個位置，JJ 直接推比平跟少賺 2.448bb。換成能擋掉 AA 和 KK 的 AKo，直接推的代價有多大？',
  question:'同樣很少推的 AKo，推一次也會少賺兩個大盲嗎？如果把 K🔷 換成 K♠️，還打算平跟嗎？',
  feedback:'AKo 約 96% 平跟，直接推只比平跟少 0.002bb。AKs 卻幾乎全部推。把這兩種 AK 分開，能看見一個容易忽略的地方。兩手擋住的 AA 和 KK 一樣多，留給對方的 AKs 卻不同。',
  sections:[
    step('先看兩手 AK 的全下頻率在哪裡分開',[
      '先退回 60bb。你在 CO 或 BTN 加到 7.5bb，其他人棄牌，UTG+1 加到 16.9bb。走到這裡的 AKo，在 CO 約 69% 直接推，BTN 也有約 63%。換成 AKs，分別有 83.5% 和 95.5% 直接推。',
      '回到 100bb，CO 和 BTN 都加到 8bb，開池方再加到 21bb。兩個位置的 AKs 都有 99.5% 推，AKo 卻連 5% 都不到。',
      '不妨先遮住頻率。要是有人問「100bb 只要有 AK，我就一律推，最嚴重的錯誤在哪一桌」，你會指著 BTN 那列最低的 2.59% 嗎？'
    ],'遇到 UTG+1 的非全下 4bet，兩手 AK 直接推的頻率',
    ()=>['AKo','AKs'].flatMap(h=>prefix(h,bySeat(inPosition,l=>rate(l.id,'RAI',h)))),
    '前四列是 AKo，後四列是 AKs。分母都是先做了 3bet，現在面對這次加注的該手牌。','jam'),
    step('看到 2.59%，先看跟注能多賺多少',[
      '100bb 的 BTN，AKo 推比棄牌多賺 6.175bb，平跟比棄牌多賺 6.188bb。改成推，只少賺 0.013bb。CO 那邊，推和跟更只差 0.002bb。這兩個差額都很小，別把頻率解讀成強烈的 EV 偏好。',
      '改成 AKs。CO 直接推比平跟多賺 0.111bb，BTN 多賺 0.133bb。真正值得先留意的錯誤，反而是把同花 AK 跟著不同花 AK 一起平跟。',
      '60bb 還有個反例。BTN 的 AKo 仍然很常推，可是推和平跟比棄牌都多賺 6.469bb。數字只顯示到小數第三位，拿來判斷兩者接近已經夠用。'
    ],'同一張表換成 EV，直接推比平跟多賺多少？',
    ()=>['AKo','AKs'].flatMap(h=>prefix(h,bySeat(inPosition,l=>edge(l,h)))),
    '同樣在 CO，100bb 的 JJ 改成推少 2.448bb，AKo 只少 0.002bb。先分清兩個錯誤的大小。',null,'bb'),
    step('把你兩張牌攤在桌上，還能發出幾組同花 AK？',[
      '固定 100bb 的 CO。你拿 A♠️K🔷，UTG+1 的 AKs 還有紅心和梅花兩組。把自己的 K🔷 換成 K♠️，方塊那組也回來了。你拿 AKs，反而讓對方多剩一組 AKs。',
      '兩次你都只拿走一張 A、一張 K。對手 AA 和 KK 各剩三組。他會把 AA 的 99.5%、KK 的 68.5% 加到 21bb，所以兩次分別都剩 2.985 組 AA、2.055 組 KK。',
      'UTG+1 這一桌的 AKs 全部加到 21bb，多出來的那一組完整保留。若你拿的是 AKo，對上對手的 AKs 即使大多平手，對方還能靠同花獨贏，估計你只分到約 47.52%。兩手都是 AKs，平均才各半。'
    ],'CO 換一張 K 的花色，UTG+1 剩下幾組牌加到 21bb？',
    ()=>['AKo','AKs'].flatMap(h=>prefix('你拿 '+h,part(deepCO,h,['AA','KK','AKs']))),
    '只看對手的 AA、KK 和 AKs。對方還有不同花 AK，它的花色搭配數會往另一個方向變。',null,' 組'),
    step('那 JJ 和 AKo 的差別呢？',[
      '你拿 J♠️J🔷，一組 AA、KK 都沒擋掉。UTG+1 加到 21bb 的 AA 和 KK 合計 5.97 ＋ 4.11 ＝ 10.08 組。換成 A♠️K🔷，這兩手合計只剩 5.04 組。',
      '還沒完。對手的 AQo 也從約 2.88 組減成 2.16 組。你拿 AKo，碰到 AQo 約能分到 74.49% 的底池，現在一起少了 0.72 組。擋到一張 A，也可能擋到自己想留住的牌。',
      '不過，對手拿 AQo 加到 21bb 以後，遇到你全下就棄。先做個小練習，假設他只拿最強的幾手跟注。後面換成他實際的跟注範圍，再看哪一手推起來差最多。'
    ],'你拿 JJ 或 AKo，UTG+1 加到 21bb 的大對子和 AKs 有幾組？',
    ()=>['JJ','AKo'].flatMap(h=>prefix('你拿 '+h,part(deepCO,h,['AA','KK','AKs']))),
    '同樣只看三手。拿 AKo，這三手剩下的組數恰好都是拿 JJ 時的一半。',null,' 組'),
    step('假設被跟時只碰到 QQ 以上和 AKs',[
      '只做試算。假設你推了，被跟時只遇到 AA、KK、QQ 和 AKs。先扣你的底牌，按這四手加到 21bb 的組數，替每手的單挑攤牌權益加權。平手各半，先不調整其他玩家的棄牌，也不指定這四手有多常跟注。',
      '你拿 JJ，除了剛才的 10.08 組 AA 和 KK，還有 1.83 組 QQ 和四組 AKs，合計 15.91 組。你拿 AKo，QQ 還是 1.83 組，另外三手都減半，合計 8.87 組。',
      '碰到 QQ，JJ 約有 18% 權益，AKo 有約 43%。換成 AA，JJ 卻有約 19%，AKo 不到 7%。兩種對局有來有往，加權以後，JJ 約 27.57%，AKo 約 28.89%。換成 AKs，才拉開到約 34.53%。'
    ],'假設 UTG+1 跟注的四種牌保留原有比例，CO 被跟能分到多少？',
    ()=>each(examples,h=>percent(premiumEquity(h))),
    '這裡只問碰到指定手牌時的攤牌權益。換一批跟注的牌，或是同一批牌改變比重，結果都會動。'),
    step('被跟時多一點權益，就能少靠對方棄牌嗎？',[
      '現在把剛才的權益代回全下。你已經放了 8bb，推要再放 92bb，對方棄牌能贏 31.5bb。拿 AKo，被跟時約分到 202.5 × 28.89%，扣掉 92bb，平均少約 33.5bb。',
      '因為平跟原本就能多賺 5.418bb，要讓推也賺這麼多，棄牌率就要到（5.418 ＋ 33.5）÷（31.5 ＋ 33.5），約 59.88%。這比 JJ 需要的 58.44% 還高。',
      'AKo 的被跟權益雖然比 JJ 稍高，平跟卻也比 JJ 多賺 2.039bb。換成 AKs，平跟可以賺得更多，但被跟的權益也從 AKo 的 28.89% 升到 34.53%，這次所需棄牌率才降到約 56.97%。這是把平跟 EV 固定在原解、只改全下後對手範圍的試算。'
    ],'只用上一圖假設的權益，CO 推要讓對手多常棄牌才能追平平跟？',
    ()=>each(examples,h=>foldToMatch(deepCO,h,premiumEquity(h))),
    '先定被跟後的牌組比例，倒推需要多少棄牌。這個比例無法告訴你，實際對手是不是會棄這麼多。'),
    step('如果真的只跟這四手，哪一手推了仍然吃虧？',[
      '假設 UTG+1 加到 21bb 後，只用 QQ 以上和 AKs 跟注全下，這四手每次都跟，其他牌都棄掉。從他加到 21bb 的二十七種牌裡，扣掉和你手上底牌衝突的組合。你拿 AKo 時，他加到這裡約有 24.982 組，其中 8.87 組會跟。',
      '例如 A8s 只拿 17.5% 加到 21bb。扣掉 A♠️，還有 3 × 17.5% ＝ 0.525 組。A7s 和 QTs 各約 0.135 組和 0.22 組。把這些零星的牌也算進去，他棄掉約 16.112 組，除以 24.982 組，棄牌率約 64.49%，高於 AKo 所需的 59.88%。',
      '現在換成 JJ。他加到 21bb 的牌增加到約 33.01 組，願意棄掉的也多了一點，約 17.10 組。但你沒擋到 AA、KK 和 AKs，跟注的牌增加到 15.91 組。棄牌率只剩 51.80%，低於 JJ 所需的 58.44%。即使對手連 AKo 都棄，拿 JJ 推還是輸給平跟。'
    ],'假設 UTG+1 只用 QQ 以上和 AKs 跟到底，CO 推能讓他多常棄牌？',
    ()=>each(examples,modelFolds),
    '用每手實際加到 21bb 的頻率，搭配假設的跟注範圍。其他玩家的棄牌影響先略過。只有 AKo 和 AKs 能超過前一圖各自的門檻。')
  ],
  transfer:'同樣是 A♠️K🔷，你加到 8bb 以後，若 UTG+1 先推 100bb，還需要他棄牌約六成嗎？',
  resolution:'他已經全下，沒有下一次棄牌的機會。你只需比較補 92bb 爭 202.5bb 的跟注和棄牌。翻回這條線，CO 拿 AKo 跟注只比棄牌少賺 0.006bb，和你主動推時面對的決定不同。',
  rule:'先指定對手哪些牌會加到眼前，再看哪些願意跟到最後。估算全下需要多少棄牌時，別把原本能賺錢的平跟當成零。'
};

const suited={
  id:'deep-five-suited',focus:'AQs',holding:'AsQs',
  title:'四桌的 AQs 都跟 4bet，為什麼一桌不到半組，另一桌卻有三組？',
  tags:[...laterTags,'AQs','AQo','AJs','A5s'],nodeIds:replay(shortCO,deepCO,shortBTN,deepBTN),
  focusByNode:{[shortCO.prior]:'AKo',[deepCO.prior]:'AKo'},
  intro:'每人 60bb，UTG+1 開到 2.3bb。你坐 CO，拿 A♠️Q♠️ 加到 7.5bb，後面三家棄牌。UTG+1 再加到 16.9bb。你跟到翻牌。賽後回看這個決定，範圍圖顯示 AQs 跟注 100%。',
  question:'下次輪到你面對 2.3bb 的開池，能不能照這手紀錄，每次拿到 AQs 都先加注？',
  feedback:'這手牌遇到 4bet 確實每次都跟。但面對最初的開池，將近九成的 AQs 只會平跟。換成 100bb，遇到 4bet 一樣每次都跟，第一輪的打法卻已經完全不同。',
  sections:[
    step('先把手牌記錄往前翻一次',[
      '60bb 的 CO，只有 10.5% 的 AQs 先加到 7.5bb，其餘直接平跟。若是 BTN，約 23% 加到 7.5bb。這批只跟 2.3bb 的 AQs 就算後面遇到擠壓，也會走上另一條路。',
      '換成 100bb，對手還是 UTG+1，還是開到 2.3bb。你在 CO 有 76% 加到 8bb，BTN 也有 67%。同花 AQ 從較常平跟開池，變成較常先做一次 3bet。',
      '再看第一輪的 EV。60bb 的 CO 平跟賺 1.615bb，加到 7.5bb 賺 1.613bb。100bb 的 CO 跟注和加到 8bb 都顯示 1.532bb。這兩桌選擇的比例差得很遠，但若只改你手上這一手，兩個選項在原解都很接近。'
    ],'UTG+1 開到 2.3bb，AQs 有多常先加到 7.5bb 或 8bb？',
    ()=>bySeat(inPosition,l=>rate(l.first,l.three,'AQs')),
    '這裡從最初四組 AQs 算起。60bb 看 7.5bb，100bb 看 8bb。','raise'),
    step('「全部跟注」有時只代表 0.424 組',[
      '60bb，四組乘上 CO 畫面顯示的 10.5%，約 0.42 組。再看 UTG+1 加到 16.9bb 之後的明細，CO 約有 0.424 組 AQs 走到這一步。前後顯示的精度略有差別，接下來用後一筆。',
      '換到 100bb，四組乘上 76%，約 3.04 組。兩桌遇到 4bet 都每次平跟，100bb 留到翻牌的 AQs 卻約是 60bb 的七倍。你坐在 UTG+1 時，不能只看對手有沒有拿 AQs 跟過。',
      '這裡先不指定 UTG+1 的兩張底牌。假設你剛好拿 A❤️K🔷，CO 的 A❤️Q❤️ 就不可能出現。其他條件不動，100bb 那桌約剩三組乘上 76%，也就是 2.28 組。',
      '手上第二張牌的花色也有影響。拿 A♠️Q🔷，兩組不同花色的 AQs 都被擋住，只剩兩組，乘上 76% 約有 1.52 組。拿 A♠️Q♠️，兩張牌擋到同一組，CO 反而還有約 2.28 組 AQs 可以跟。'
    ],'開池方再加注，CO 或 BTN 能拿幾組 AQs 跟進翻牌？',
    ()=>bySeat(inPosition,l=>mass(l,'AQs')),
    '四桌在這個決定都只跟，所以走到這裡的 AQs 組數，剛好也是用來跟注的組數。',null,' 組'),
    step('兩種 AQ 都常跟，改成棄牌會差多少？',[
      '60bb 在 CO，你補 9.4bb 爭 36.3bb。AQs 跟注比棄牌多賺 3.016bb，AQo 也能多賺 0.647bb。100bb 改補 13bb 爭 44.5bb。AQs 還能多賺 2.923bb，AQo 卻只多賺 0.002bb。',
      '試把兩手牌放到同一張翻牌 A🔷7♠️2♠️，對手拿 A☘️K❤️。你拿 A♠️Q🔷 中了頂對，踢腳落後，要轉牌、河牌都發黑桃才有同花。換成 A♠️Q♠️，現在只要再來一張黑桃就能補成最大同花。',
      '兩種 AQ 在翻前都擋住三組 AA，卻沒擋住 KK。100bb 在 CO，扣掉你那張 A，UTG+1 約有 2.985 組 AA 加到 21bb。對上 AA，AQo 單挑發到底約有 7.28% 權益，AQs 約有 12.57%。這個例子只能看出同花的幫助，還不能把全部 EV 差都算給這一手對局。'
    ],'兩種 AQ 跟注 4bet，相對於棄牌多賺多少？',
    ()=>['AQs','AQo'].flatMap(h=>prefix(h,bySeat(inPosition,l=>call(l,h)))),
    '100bb，CO 的 AQo 雖然也有 99.34% 跟注，EV 卻和棄牌幾乎一樣。若把 AQs 一起棄掉，代價就大了。',null,'bb'),
    step('既然同花比較好打，直接推有沒有問題？',[
      '60bb 在 CO，直接推比棄牌多賺 1.501bb，卻比跟注少賺 1.515bb。到了 BTN，直接推比棄牌多賺 1.362bb，比跟注少賺 1.842bb。兩次全下都能賺，兩次都留下更好的選擇沒用。',
      '100bb，AQs 直接推連棄牌都比不上。你要再放 92bb，對手若跟注，兩邊打光爭 202.5bb。CO 推比棄牌少賺 0.778bb，算上原本能從跟注賺到的 2.923bb，一共差 3.701bb。',
      '同一桌把 Q 換成 K，CO 的 AKs 就有 99.5% 推。遇到對手拿 AK，AQs 中 A 常要靠別的牌救，AKs 卻常能平分。你也從擋掉一半 AA，變成連 KK 都一起擋掉一半。'
    ],'AQs 把平跟改成直接推，EV 會改變多少？',
    ()=>bySeat(inPosition,l=>edge(l,'AQs')),
    '四列都要和跟注比。60bb 的負值仍可能代表推比棄牌好，100bb 的兩列連棄牌都沒有贏過。',null,'bb'),
    step('100bb 還有加到 37bb 的選項',[
      '回到 CO，UTG+1 加到 21bb。你若加到 37bb，要比平跟多放 16bb。他只跟的話，翻牌底池就有 76.5bb，每人還有 63bb。他也可以繼續加注。',
      'AQs 加到 37bb 比棄牌多賺 1.817bb，仍比平跟少 1.106bb。再往下看 AJs，這個加注值 1.400bb，平跟有 1.662bb。差距變小，還是跟注好。',
      '換成 A5s，加到 37bb 比棄牌多賺 0.345bb，平跟多賺 0.347bb，差得已經很小。它約 1% 加到 37bb，走到這裡約有 1.94 組，真正用這個尺寸的只有約 0.02 組。若要安排練習時間，先把常見的跟注和全下分清楚，再回頭研究這 0.02 組。'
    ],'100bb 的 CO，小一點的 5bet 比棄牌多賺多少？',
    ()=>each(['AQs','AJs','A5s'],h=>gap(deepCO.id,h,'R37','F')),
    '金額小的那一列，反而最接近平跟的 EV。判斷要不要加到 37bb，還得知道平跟能賺多少。',null,'bb')
  ],
  transfer:'如果你坐 UTG+1 拿一張 A 和一張 Q，對方本來有四組 AQs。你的兩張牌同花或不同花，會讓 CO 留下的 AQs 差多少？',
  resolution:'你拿 A♠️Q🔷，同時擋掉黑桃和方塊，CO 剩兩組 AQs。換成 A♠️Q♠️，只擋掉黑桃，還有三組。100bb 這桌 CO 用 76% 加到 8bb，遇到 21bb 都跟，估計分別會剩 1.52 組和 2.28 組。這裡先指定你加到 21bb，再算兩張牌的阻擋，沒有乘進你選這個尺寸的頻率。',
  rule:'看一手牌有多常跟注 4bet，先回去看它有多常做 3bet。兩次百分比都確認後，才去算對手可能帶進翻牌的組數。'
};

const tenKickers=['KTo','QTo'];
const sbReply=(h,code)=>versus(button.id,h,code);
const openers=(...lines)=>lines.flatMap(({prior,first,id})=>[prior,first,id]);
const tens={
  id:'deep-five-tens',focus:'KTo',holding:'KsTd',
  title:'BTN 拿 KTo 和 QTo 都有 14% 加到 23.1bb，哪一手更能擋住小盲全下？',
  tags:[...tags,'SB','CO','BTN','KTo','QTo','阻擋牌'],
  nodeIds:openers(button,cutoff),
  focusByNode:{[button.id]:'AKo',[cutoff.id]:'KK'},
  intro:'100bb，棄牌到 BTN，你拿 K♠️T🔷 開到 2.3bb。小盲加到 10.5bb，大盲棄牌。你想再加到 23.1bb，讓拿著更好踢腳的小盲為難。偏偏你最想逼他棄的 KJo，自己也擋掉了三組。',
  question:'換成 Q♠️T🔷，把 KJo 全留給他，會更容易讓他棄牌嗎？',
  feedback:'只算兩家底牌，換成 QTo，小盲能棄的組數多了一點，棄牌率卻略低。差得更明顯的是另一個動作。小盲直接推 100bb 的比例從約 16.30% 升到 18.62%。先把這些牌一組組找回來。',
  sections:[
    step('你都用 14% 再加注，剩下的牌呢？',[
      '同樣面對小盲的 10.5bb，你拿 KTo 和 QTo 都有 14.07% 加到 23.1bb，兩手都不推。它們先開池的組數也都約 11.94 組。分別乘上 14.07%，各約 1.68 組走到這個尺寸。',
      '差別在剩下那八成多。KTo 還有約 37% 願意補 8.2bb 跟注。換成 QTo，只有約 23% 跟。KTo 願意繼續玩的牌較多，增加的都在平跟裡。',
      '別急著記兩套比例。拿 KTo，跟注和棄牌的 EV 顯示相同，加到 23.1bb 只比棄牌少 0.001bb。QTo 跟注和加到 23.1bb 都只比棄牌少 0.001bb。這樣的差距可能來自求解精度，倒是兩手都別隨手推滿，分別會比棄牌少賺 0.411bb 和 0.543bb。'
    ],'BTN 已開到 2.3bb，對小盲的 10.5bb 怎麼分配這兩手牌？',
    ()=>tenKickers.flatMap(h=>prefix(h,[['棄牌','F'],['跟注','C'],['加到 23.1','R23.1']]
      .map(([s,code])=>[s,rate(button.prior,code,h)]))),
    '每手的三列合計約 100%。只看已經開池的這手牌，還沒有指定小盲的底牌。',
    ['fold','call','raise','fold','call','raise']),
    step('一張 K 會拿走多少組全下？',[
      '現在你已加到 23.1bb。先不發自己的牌，把小盲加到 10.5bb 又願意推的牌攤開。KK 六組全推，AKo 十二組也全推，AKs 四組有 82.5% 推。你的 K♠️ 一張就從這三手拿走 3 ＋ 3 ＋ 0.825 ＝ 6.825 組。',
      '換成 Q♠️，三組 QQ 有 63% 會推，只拿走 1.89 組。AQo 呢？小盲先加到 10.5bb 的 5.04 組 AQo，面對 23.1bb 全部跟注。你也擋掉其中四分之一，少掉的是跟注組合，小盲全下的組數不受影響。',
      '兩次都有 T🔷，再各擋掉約 0.786 組會推的 TT。反過來看棄牌，KTo 會擋掉約 1.695 組原本會棄的 KJo，QTo 卻擋掉約 1.05 組會棄的 QJo。兩手都有 T，也都擋到 ATo。把被你擋掉的棄牌全數加起來，兩次只差約 0.21 組。'
    ],'BTN 加到 23.1bb，兩手各擋掉小盲多少組全下和棄牌？',
    ()=>[['全下','RAI'],['棄牌','F']].flatMap(([s,code])=>prefix(s,each(tenKickers,h=>{
      const g=sbReply(h,code);return rounded(g.raw-g.weight);
    }))),
    '先按小盲兩次加注的頻率算出會推的組數，再扣和 BTN 衝突的牌。棄牌也要先算小盲加到 10.5bb 的部分。',
    ['jam','jam','fold','fold'],' 組'),
    step('為什麼多出幾組棄牌，卻更不容易讓他棄？',[
      '扣掉 K♠️T🔷 之後，小盲能加到 10.5bb 的牌約 185.43 組，其中約 46.42 組對 23.1bb 棄牌。換成 Q♠️T🔷，他能棄的牌多到約 46.62 組，整段範圍卻一起增加到約 188.80 組。',
      '分母增加得比較快。兩次棄牌率約 25.03% 和 24.70%，差得很少。剛才算出來的 4.935 組全下之差，換算成小盲的全下頻率，卻相差約 2.32%。',
      '回到現場，你加到 23.1bb 後，最常看見的仍然是小盲拿出 12.6bb 跟注。兩次跟注都超過一半，遇到全下的次數加上遇到 40bb 的次數都不到四分之一。下一個問題該問，他選擇跟注時最容易拿什麼牌？'
    ],'固定 BTN 拿這兩手牌，小盲遇到 23.1bb 的四個動作各占多少？',
    ()=>tenKickers.flatMap(h=>prefix(h,[['棄牌','F'],['跟注','C'],['加到 40','R40'],['全下','RAI']]
      .map(([s,code])=>[s,percent(sbReply(h,code).share)]))),
    '分母是扣掉 BTN 底牌後，小盲已經加到 10.5bb 的全部組合。只算這兩家，沒依其他玩家棄掉的牌調整。',
    ['fold','call','raise','jam','fold','call','raise','jam']),
    step('兩手都中頂對，誰容易被大踢腳壓住？',[
      '你拿 K♠️T🔷，小盲跟到 23.1bb。翻出 K❤️8🔷2☘️。這次小盲沒有拿 AKo，剛才他會用這手全下。KJo 也在翻前棄掉了。不過他還有 KQo，約 46% 會跟。你手上的 K 和桌上的 K 讓十二種花色搭配只剩六種，加權後約有 11.04 × 46% × 6 ÷ 12 ≈ 2.54 組。',
      '改拿 Q♠️T🔷，翻牌 Q❤️8🔷2☘️。除了 KQo，先加到 10.5bb 的 5.04 組 AQo 也全部跟到 23.1bb。扣掉兩張 Q 還有約 2.52 組 AQo 能在這裡和你一起中頂對。',
      '把牌收回去，改算發翻牌以前，假設小盲跟注後兩家一路過牌。KTo 對小盲的跟注範圍約有 44.63% 權益，QTo 約 41.86%。這已經把各種牌面和平分算進去，實戰兩家還各有 76.9bb，仍然要決定哪些一對能繼續把底池造大。',
      '拿 K9o 一樣擋到 KK 和 AK，踢腳又小了一張。回到 BTN 最初面對小盲 10.5bb 的決定，K9o 每次都棄，加到 23.1bb 比棄牌少賺 0.57bb。'
    ],'小盲已跟到 23.1bb，假設不再下注，BTN 能分到多少？',
    ()=>each(tenKickers,h=>percent(sbReply(h,'C').eq)),
    '每次只取小盲會跟注的牌。這一圖不含他棄牌或再加注的結果，無法直接當成 BTN 的 4bet EV。'),
    step('把同樣的打法往前搬一個位置',[
      '你改坐 CO 開到 2.3bb，BTN 棄牌，小盲還是加到 10.5bb，大盲棄牌。換到這裡，KTo 全部棄，QTo 卻還有 3% 會加到 23.1bb。',
      '對 CO，小盲只拿約 11.65% 加到 10.5bb，對 BTN 有約 16.24%。你同樣能擋住 KK 和 AK，擋完以後對手還有什麼牌，得換回正確的那張表重算。',
      '值得先改的習慣是跟注。CO 拿 KTo 平跟比棄牌少 0.106bb，QTo 少 0.151bb。至於再加注，這裡 KTo 和 QTo 各只少 0.007bb 和 0.001bb。實戰最需要避免的是直接沿用 BTN 的平跟範圍。'
    ],'改變開池位置，同樣加到 23.1bb 比棄牌多賺多少？',
    ()=>later.flatMap(l=>prefix(l.seat,each(tenKickers,h=>gap(l.prior,h,l.four,'F')))),
    '兩桌都是小盲加注，大盲棄牌。輪到開池方時，選擇加到 23.1bb 的代價普遍比直接全下小。',null,'bb')
  ],
  transfer:'回到 BTN 對小盲。把 K♠️T🔷 的 T 換成 9🔷，你還能擋那 6.825 組推牌。K9o 能一起拿去加到 23.1bb 嗎？',
  resolution:'這裡 K9o 面對 10.5bb 全部棄牌。加到 23.1bb 比棄牌少 0.571bb。保留那張 K，只保證會擋掉同樣多的 KK 和 AK。剩下一張牌能和哪些跟注的牌競爭，仍然要重新看。',
  rule:'擋掉幾組全下、逼出多少棄牌、被跟後對手有哪些牌，分開算。三個位置的再加注頻率相近，拿來再加注的手牌卻可能不同。'
};

const fives=['75s','A5o'];
// Force BTN to fold to either 5bet and both players to check down a call.
// SB's 3bet and subsequent actions are already reflected in the weights.
function checkedDownFourBet(h){
  const old=nodes[button.prior].pot,now=nodes[button.id].pot,added=now-old;
  const final=now+Number(button.four.slice(1))-Number(button.three.slice(1));
  const flat=sbReply(h,'C');
  return rounded(-added+sbReply(h,'F').share*now+flat.share*flat.eq*final);
}

const sevenFive={
  id:'deep-five-seven-five',focus:'75s',holding:'7s5s',
  title:'A5o 更常讓小盲棄牌，被跟時權益也更高，為什麼 BTN 反而拿 75s 再加注？',
  tags:[...tags,'SB','CO','BTN','75s','A5o','A9o','權益實現'],
  nodeIds:openers(button,cutoff),
  focusByNode:{[button.id]:'AQo',[cutoff.id]:'AKo'},
  intro:'每人 100bb。你在 BTN 拿 7♠️5♠️ 開到 2.3bb。小盲加到 10.5bb，大盲棄牌。你有位置，補 8.2bb 跟注不難想像。現在要從面前再拿 20.8bb，把總額加到 23.1bb，還想用這手牌嗎？',
  question:'如果要挑一手偶爾加到 23.1bb，留住 5♠️，把 7♠️ 換成 A❤️，能不能讓小盲更常棄牌？',
  feedback:'能。按兩家底牌估算，小盲面對 A5o 約有 27.90% 棄牌，面對 75s 是 26.74%。如果被跟之後能免費攤牌，A5o 也占優勢。可是 BTN 拿 A5o 每次都棄，75s 卻有約 22% 會加到 23.1bb。先試著把免費攤牌這個假設算到底。',
  sections:[
    step('同一個尺寸，先核對誰有機會用',[
      '你拿 75s，先開到 2.3bb，看到小盲的 10.5bb。原解約 75.60% 跟注、22.41% 加到 23.1bb，還有約 1.99% 棄牌。最多四種花色搭配，換算下來約 0.9 組再加注。',
      '換成 A5o，面對 10.5bb 每次都棄。等一下讓你拿 A5o 加到 23.1bb，是刻意改變打法，先讓小盲沿用原本的回應。這樣才有辦法比較兩手牌擋掉的組合。',
      '如果你坐 CO，BTN 棄牌，小盲也加到 10.5bb，大盲也棄牌，輪到你時這兩手都棄牌。這次練習固定在 BTN，別看到一手能再加注的 75s 就搬到其他位置。'
    ],'同樣面對小盲的 10.5bb，開池方有多常加到 23.1bb？',
    ()=>[button,cutoff].flatMap(l=>prefix(l.seat,each(fives,h=>rate(l.prior,l.four,h)))),
    '每一列只看該位置已經拿這手牌開池，又遇到小盲加到 10.5bb、大盲棄牌的情況。','raise'),
    step('假設對手不棄，你就輸掉這 20.8bb',[
      '底池有你先放的 2.3bb、小盲的 10.5bb、大盲的 1bb 和合計 1bb 前注，共 14.8bb。拿 20.8bb 去爭，若對手不棄就算你輸，打平需要他棄 20.8 ÷ 35.6，約 58.43%。',
      '你拿 A❤️5♠️，小盲加到 10.5bb 的牌扣掉衝突後約有 191.31 組，對 23.1bb 會棄掉約 53.38 組。換成 7♠️5♠️，會棄的牌增加到約 55.38 組，全部加到 10.5bb 的牌也增加到約 207.15 組。兩次都離 58.43% 很遠。',
      '還有件事值得留意。假設拿那些本來會棄的牌和你攤牌，平手各半，小盲對 75s 能分到約 61.48%，對 A5o 卻只有約 47.35%。你用 75s 讓他棄牌，常能打掉一手原本領先你的牌。但他手裡的牌再好，一旦棄牌，你都只贏眼前的 14.8bb。'
    ],'固定你在 BTN 加到 23.1bb，小盲估計有多常棄牌？',
    ()=>each(fives,h=>percent(sbReply(h,'F').share)),
    '用小盲每手牌先加到 10.5bb 的組數，再按遇到 23.1bb 的棄牌比例加權。只扣 BTN 底牌，沒考慮其他人棄掉哪些牌。','fold'),
    step('讓小盲跟注，接下來兩人都過牌',[
      '小盲平跟要再補 12.6bb，底池變成 48.2bb。你拿 75s，他約 53.12% 跟。換成 A5o，他約 53.57% 跟。兩手被跟的頻率接近，若直接攤牌，分到的錢卻差了快 4bb。',
      '75s 約分到 35.43%，也就是 17.08bb。從你決定再加注時算，扣掉剛才投進去的 20.8bb，這次被跟平均少了約 3.72bb。',
      'A5o 能分到約 43.41%，約 20.92bb，剛好能抵過 20.8bb。這是只挑小盲跟注的時候算，還要把他棄牌、加到 40bb 和直接推的時候各算一次。'
    ],'小盲已跟到 23.1bb，若不再下注，BTN 攤牌能分到多少？',
    ()=>each(fives,h=>percent(sbReply(h,'C').eq)),
    '兩手都只對小盲選擇跟注的牌算權益，平手分一半。擋到的底牌不同，分母跟著變。'),
    step('把四種回應合起來，哪一手能賺？',[
      '再加一項假設。遇到小盲加到 40bb 或直接全下，你都棄牌。每次從加注開始算，都損失 20.8bb。拿 75s 時，這兩種回應加起來約占 20.14%。',
      '現在三筆錢能相加了。75s 約有 26.74% 直接贏 14.8bb，53.12% 被跟後平均少 3.72bb，20.14% 遇到再加注就損失 20.8bb。用未四捨五入的數字算，加到 23.1bb 比棄牌少約 2.209bb。',
      '換成 A5o，小盲約 18.53% 會再加注。把前兩張圖的數字也換掉，算出加到 23.1bb 比棄牌多約 0.342bb。若這桌真的照我們訂的規則打，A5o 比 75s 更適合再加注。讓兩家保留後續下注的選項，A5o 還會比 75s 更適合再加注嗎？'
    ],'被跟就一路過牌、遇到任何 5bet 都棄牌，BTN 再加注比棄牌多賺多少？',
    ()=>each(fives,checkedDownFourBet),
    '這是固定小盲回應的兩家試算。小盲拿什麼牌棄牌不影響你直接贏下的金額。',null,'bb'),
    step('如果兩家都能繼續下注呢？',[
      '回到原解。75s 加到 23.1bb 比棄牌多 0.003bb，跟注多 0.006bb。這兩個選擇很接近，差距可能來自求解精度。A5o 加到 23.1bb 卻比棄牌少 0.179bb，改成平跟還少了 0.792bb。兩手再加注的排名對調了。',
      '想像被跟後翻出 A♠️8🔷2☘️。你拿 A❤️5♠️ 中頂對，小盲還有 AQo、AJs、ATs 這些願意跟到 23.1bb 的牌。小盲翻後繼續下注時，你得分辨他是拿這些牌向你拿價值，還是拿沒中的牌詐唬。假設一路過牌，就不用做這個決定了。',
      '你拿 7♠️5♠️，翻出 8♠️6🔷2♠️。你能等 4、9 或黑桃，也能在小盲過牌後下注，讓領先你的兩張高牌考慮棄牌。兩家都還有 76.9bb，免費攤牌的算法完全沒算進這個選擇。',
      '這兩張翻牌說明試算漏了哪些決定。原解也讓你在面對 5bet 時重新選擇，兩家估算還略過了旁人棄牌的影響。不能把差額全算成同花聽牌的價值。',
      '同一桌 BTN 拿 A9o，有約 31% 加到 23.1bb，其餘棄牌。加注和棄牌幾乎打平，平跟少賺約 0.09bb。A9o 讓小盲棄牌的機會約 27.4%，比 A5o 還低。只按對手棄牌率挑 4bet，反而會選到加注更吃虧的 A5o。'
    ],'回到實際決策，BTN 面對 10.5bb，跟注和再加注各比棄牌多賺多少？',
    ()=>fives.flatMap(h=>prefix(h,[['跟注','C'],['加到 23.1',button.four]]
      .map(([s,code])=>[s,gap(button.prior,h,code,'F')]))),
    '這一圖用原解的行動 EV。每一手都要先和平跟比較，才能決定值不值得放進再加注。',null,'bb')
  ],
  transfer:'把 A❤️5♠️ 換成 A❤️9♠️。它讓小盲棄牌的比例約 27.43%，比 A5o 更低。BTN 會一起棄掉嗎？',
  resolution:'A9o 約 31% 加到 23.1bb，其餘棄牌。加注只比棄牌少 0.001bb，平跟卻少 0.091bb。光按對手棄牌率挑選這兩手牌，反而會先選到加注損失更大的 A5o。',
  rule:'試算一個 4bet，先列對手所有回應，再寫清楚每種回應之後你打算怎麼做。若被跟後還有一個半底池能打，就別把攤牌權益當成最後能拿回的籌碼。'
};

function versusKingNine(l,h,code){
  const n=nodes[l.id],i=n.actions.findIndex(a=>a.code===code);
  return rounded(comboWeight(h,n.hands[h],i)*available('K9s',h)/classSize(h));
}

const kingNine={
  id:'deep-five-king-nine',focus:'K9s',holding:'Ks9s',
  title:'UTG+1 拿 K9s，60bb 還能再加注，100bb 對手更少推，怎麼反而不加了？',
  tags:[...laterTags,'K9s','AKo','KK','A8s','A7s'],
  nodeIds:openers(shortBTN,shortCO,deepBTN,deepCO),
  focusByNode:Object.fromEntries(inPosition.flatMap(l=>[[l.first,'AKo'],[l.id,'AKo']])),
  intro:'八人桌，各有 60bb。UTG 棄牌，你在 UTG+1 拿 K♠️9♠️ 開到 2.3bb。一路棄到 BTN，他加到 7.5bb，兩個盲位都棄牌。你再看一眼手上的黑桃 K。它讓 BTN 少了三組 KK，值得為此再加到 16.9bb 嗎？',
  question:'換成每人 100bb，BTN 加到 8bb。你若加到 21bb，他用 KK 推的次數還更少，照樣再加一次會不會更好？',
  feedback:'60bb 拿 K9s，對 BTN 約有三分之一會再加注。100bb 完全不加。先別把對手少推的 KK 都算成棄牌。假如你翻出頂對，他拿什麼牌跟到翻牌，反而更值得你關心。',
  sections:[
    step('先看 K9s 退回哪裡',[
      '先固定 60bb，開池以後輪流讓 CO 和 BTN 加到 7.5bb，其他人都棄牌。對 CO，K9s 有 24% 加到 16.9bb、56.5% 跟注，剩下 19.5% 棄牌。對 BTN，有 33.5% 再加注，其餘全部跟注。',
      '這兩桌 K9s 開池後都還有四組。對 CO 約有 0.96 組加到 16.9bb，對 BTN 約 1.34 組。換成 100bb，兩次加到 21bb 的組數都歸零，連平跟也只剩對 CO 約 12%、對 BTN 約 44%。',
      '100bb 對 CO，原解雖然有 88% 棄牌，平跟卻只比棄牌少 0.001bb。對 BTN，跟注和棄牌的 EV 顯示相同。跟或棄差得很小。如果沿用 60bb 的打法，偶爾拿 K9s 再加注，代價又是多少？'
    ],'UTG+1 已開池，拿 K9s 有多常加到 16.9bb 或 21bb？',
    ()=>bySeat(inPosition,l=>rate(l.prior,l.four,'K9s')),
    '標示的是做 3bet 的位置與碼量，做 4bet 的人一直是 UTG+1。60bb 加到 16.9bb，100bb 加到 21bb。','raise'),
    step('你要多放多少？被跟後還剩多少？',[
      '60bb，面對 7.5bb，平跟再補 5.2bb。要改加到 16.9bb，就得從現在再放 14.6bb，比跟注多投入 9.4bb。對 BTN，平跟比棄牌多 0.058bb，再加注多 0.056bb，兩者只差 0.002bb，可能受求解精度影響。',
      '100bb，平跟要再補 5.7bb，加到 21bb 要再放 18.7bb，兩者差了 13bb。對 BTN，加注比平跟少賺 0.03bb。換成 CO，加注比平跟少賺 0.095bb，差距更大。',
      '對手跟注以後，60bb 的底池是 16.9 × 2 ＋ 2.5 ＝ 36.3bb，兩人各剩 43.1bb，約 1.19 個底池。100bb 的底池有 44.5bb，兩人各剩 79bb，約 1.78 個底池。你在兩桌都得先行動。'
    ],'UTG+1 拿 K9s，選擇非全下 4bet 比平跟多賺多少？',
    ()=>bySeat(inPosition,l=>gap(l.prior,'K9s',l.four,'C')),
    '60bb 對 CO，兩個動作的 EV 顯示相同。100bb 對 CO，加注比平跟少 0.095bb，比棄牌少 0.096bb。',null,'bb'),
    step('如果你還是加了，BTN 的 AKo 去了哪裡？',[
      '兩桌都讓你拿 K♠️9♠️ 再加一次，100bb 是刻意試打原解沒選的動作。先只看 BTN 的 AKo。60bb，他先有 58% 加到 7.5bb，約 6.96 組。扣掉你的 K，乘上 9 ÷ 12，還有 5.22 組。遇到 16.9bb，再分成約 3.294 組全下和 1.926 組跟注。',
      '到了 100bb，BTN 只有 42.5% 的 AKo 加到 8bb。扣掉你的 K 後，約 3.825 組看到 21bb。他只拿其中約 2.59% 推，約 0.099 組。跟注卻有約 3.726 組，將近 60bb 的兩倍。',
      '你擋掉的始終是拿到 AKo 的四分之一。BTN 少用 AKo 推，一部分是因為第一輪改成平跟開池，一部分是遇到 4bet 後改成跟注。這兩桌，他一組 AKo 也沒拿去棄牌。'
    ],'扣掉 K9s，對手的 AKo 有幾組跟注 4bet，幾組推？',
    ()=>[['跟注','C'],['全下','RAI']].flatMap(([s,code])=>
      prefix(s,bySeat(inPosition,l=>versusKingNine(l,'AKo',code)))),
    '每次先按對手的 3bet 組數扣掉一張 K，再乘上跟注或推的頻率。只算兩家底牌，不依其他人棄牌調整。',
    [...inPosition.map(()=>'call'),...inPosition.map(()=>'jam')],' 組'),
    step('翻牌是 K❤️7🔷2☘️，能排除 KK 嗎？',[
      '還沒發翻牌時，扣掉 K♠️，BTN 剩下三組 KK。60bb，三組都推。看到他平跟 16.9bb，你可以把這三組都劃掉。100bb，這三組卻有 63.5% 跟到 21bb，約 1.905 組。',
      '現在發出 K❤️7🔷2☘️。KK 只剩 K🔷K☘️，乘上 63.5%，還有 0.635 組。剛才那約 3.726 組跟注的 AKo 也要再扣掉三分之一，約 2.484 組拿著比你更好的頂對。60bb 的 1.926 組也乘上三分之二，約 1.284 組。',
      '小心分母。這裡只算兩手壓住你的牌，不能據此推算你翻到頂對有多常落後，更不能說兩手牌就解釋了全部 EV 差。不過下次看到對方跟注，已經有理由先把少推的幾組大牌找回來。',
      '回到發翻牌以前，手裡的 K♠️ 讓 BTN 只剩三組 KK。若你拿 A♠️9♠️，六組 KK 都還在。乘上 BTN 跟到 21bb 的 63.5%，從約 1.91 組變成 3.81 組。'
    ],'還沒發翻牌，UTG+1 拿 K9s，對手會拿幾組 KK 平跟 4bet？',
    ()=>bySeat(inPosition,l=>versusKingNine(l,'KK','C')),
    '圖上只扣去你手上的一張 K。若翻牌又出一張 K，原本能湊成 KK 的三組只剩一組。','call',' 組'),
    step('那 100bb 的同花牌都不再加了嗎？',[
      '同一桌把 K♠️9♠️ 換成 A♠️8♠️。100bb 面對 CO，UTG+1 還有 17.5% 加到 21bb。面對 BTN 約 15.5%，相當於四組裡有 0.62 組。兩次剩下的 A8s 都選擇平跟。',
      '你有一張 A，這次能擋三組 AA，KK 卻又有六組。碰到對手平跟的 AKo，A8s 中一張 A 同樣有踢腳問題。不能只憑「能擋大對子」或「有機會輸踢腳」就決定這一格該加多少。',
      '把 8 再換成 7。100bb 面對 CO，A7s 只有約 4.48% 加到 21bb，面對 BTN 卻有約 11.94%。兩手都能擋同樣多的 AA。要找更值得練的差別，再看棄牌。面對 CO，A7s 約 42% 棄牌，A8s 從不棄牌。'
    ],'同樣由 UTG+1 決定，換成 A8s 或 A7s 有多常做非全下 4bet？',
    ()=>['A8s','A7s'].flatMap(h=>prefix(h,bySeat(inPosition,l=>rate(l.prior,l.four,h)))),
    '每個深度都先對 CO 再對 BTN。100bb，A8s 遇到兩個位置都比 A7s 更常加到 21bb。','raise')
  ],
  transfer:'回到 100bb，BTN 跟到 21bb 後還能有約 1.905 組 KK。你手上的 K♠️ 換成 A♠️，另一張仍是 9♠️。假設你一樣加到 21bb，翻牌還沒發，BTN 現在會跟幾組 KK？',
  resolution:'你不再擋 K。BTN 六組 KK 都先加到 8bb，拿其中 63.5% 跟到 21bb，約 3.81 組。你只換了一張牌，能和你一起看翻牌的 KK 就多一倍。這是在指定你已再加注後，單看對手會怎麼打 KK。',
  rule:'比較深度，先核對價格和剩餘籌碼。對手少推的強牌，逐手分清楚是第一輪就沒加、這次棄牌，還是留到翻牌繼續跟你打。'
};

export const deepFive=[aces,kingQueen,aceQueen,tens,sevenFive,jacks,aceKing,suited,kingNine];
