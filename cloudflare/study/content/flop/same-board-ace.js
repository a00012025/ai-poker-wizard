import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {showdownRates} from '../../runout.js';
import {gain,range,round} from '../turn/seated-evidence.js';
import {suitDecision} from '../../suit-decisions.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,left} from './ring-four-spot.js';
import {eq} from './priced-four-study.js';
import {spot} from './same-board-study.js';

const co='srp60-co-btn-AhJd8c',sb='srp60-co-sb-AhJd8c',btn=co+'-X',after=sb+'-X';
const flats=['d60-CO-BTN-2','d60-CO-SB-2'],pair=['AsKh','AdKh'];
const aceJack=r=>r.key==='AJs'||r.key==='AJo';
const byAce=read=>pair.map((h,i)=>[i?'方塊 A':'黑桃 A',read(h)]);
const facing=(id,read)=>byAce(h=>read(id,h)).map(([name,n])=>[(id===co?'對 BTN ':'對小盲 ')+name,n]);
export const whichAce=spot('which-ace',co,pair[0],[after,sb,...flats],{
  title:'AJ8 上頂對頂踢腳，擋住 AJ 反而少贏一點？',
  tags:['SRP','CO','SB','BTN','AKo','AJs','AJo','阻擋','後門花'],
  focusByNode:{[flats[0]]:'AJo',[flats[1]]:'AJo',[sb]:'AJs'},
  intro:'60bb，你在 CO 拿 A♠️K❤️ 開到 2.3bb，BTN 跟注，兩盲棄牌。翻牌 A❤️J🔷8☘️，底池 7.1bb，各剩 57.7bb。你中了頂對頂踢腳。你手裡有黑桃 A，他就不會有 A♠️J♠️。',
  question:'把黑桃 A 換成方塊 A，BTN 可以多拿一組同花 AJ。這兩手自己都湊不出同花，哪一手對他的平跟範圍稍微強一點？',
  feedback:'方塊 A 的攤牌權益略高約 0.12%。你雖然多放回一種同花 AJ，卻也拿走他許多能補到後門花的方塊 Ax。再把跟注的人從 BTN 換成小盲，兩手的順序又會顛倒。',
  transfer:'你拿 A♠️K❤️，BTN 是 A🔷9🔷，轉牌 2🔷。河牌來 K🔷，你中頂兩對。換成 K☘️ 呢？哪一張 K 能贏？',
  resolution:'河牌出方塊 K，對方湊到五張方塊，你的兩對還是輸。梅花 K 沒有幫他補花，你靠兩對贏。兩張都讓你進步，卻只有一張能把底池留下來。',
  rule:'比較同一種牌的兩個花色，先把最怕的牌分成同花和不同花，各自扣掉你拿走的組合。再問其他牌有沒有因為這張底牌多出一條追牌的路。',
  sections:[
    {title:'既然各拿走一張 A，為什麼剩下的 AJ 不一樣多？',paragraphs:[
      '先只看翻牌。桌上用了 A❤️ 和 J🔷，兩張都和同花 AJ 有關。BTN 只剩黑桃和梅花兩種 AJs，另有七種 AJo。這兩手翻前平跟分別約 83% 和 54%。',
      '你拿 A♠️，擋住 A♠️J♠️，另擋兩種不同花。對手還有一種同花和五種不同花。算出來是 0.83 加上五份 0.54，合計 3.53 組。',
      '你拿 A🔷，本來就沒有 J🔷 能搭配。這次你擋掉三種不同花，剩兩種同花和四種不同花，合計 3.82 組。同樣都是六種牌，相差的 0.29 組就是同花和不同花平跟率的差。'
    ],chart:mass('BTN 還能拿幾組同花和不同花 AJ？',()=>['AJs','AJo'].flatMap(k=>
      byAce(h=>left(co,h,r=>r.key===k)).map(([name,n])=>[name+' 對 '+k,n])),
      '你手上的另一張都固定為 K❤️。單看每一種花色可以配出的手牌數，不會看到這個差別。')},
    {title:'換成小盲跟，這一次能擋掉一半',paragraphs:[
      '你還是在 CO 開到 2.3bb。這次 BTN 棄牌，小盲跟注，大盲棄牌。底池變成 6.6bb，雙方還是剩 57.7bb。發出同樣的翻牌，小盲過牌。',
      '小盲拿 AJo，翻前全都加到 9.8bb。AJs 才有約 87.5% 平跟。這次你拿黑桃 A，對手的 AJ 就只剩 A☘️J☘️。你拿方塊 A，他還能多拿 A♠️J♠️。',
      '小盲在這張翻牌約有 0.02% 會主動打 2.2bb。下面用的是他過牌之後剩下的組合。兩種 AJs 仍各有約 0.875 組，所以在這個位置，拿 A♠️ 約能擋掉 0.875 組 A♠️J♠️。'
    ],chart:mass('你拿 AK，對手全部的 AJ 還有幾組？',()=>[co,after].flatMap(id=>facing(id,(k,h)=>left(k,h,aceJack))),
      '前兩列 CO 先動，後兩列小盲已經過牌。四列都是 A❤️J🔷8☘️ 這一張翻牌。')},
    {title:'把對手暫時換成同花 A9',paragraphs:[
      '你拿 A♠️K❤️，留給對手 A🔷9🔷。轉牌來 2🔷。你還有較好的踢腳，對手能追三張 9 反超。此外還有九張方塊，這些牌裡沒有 9，因為方塊 9 就在他手裡。你贏 44 張裡的 32 張。',
      '你改拿 A🔷K❤️，原本那手方塊 A9 不能再發給對手。改成他拿 A♠️9♠️。桌上沒有黑桃，從翻牌開始就不可能補到黑桃同花。相同的轉牌 2🔷，他只剩三張 9。',
      '退回翻牌，全部轉河一共 990 種。固定這兩組 A9，你拿方塊 A 的那一桌多分到相當於 44 個底池。你自己沒有後門花，卻能讓對手少了後門花。'
    ],chart:chart('同一張轉牌，固定兩家都中頂對，AK 還能分多少？',()=>['','2d'].flatMap(t=>
      pair.map((h,i)=>[(i?'對黑桃 A9':'對方塊 A9')+(t?' 轉牌':' 翻牌'),share('AhJd8c'+t,h,i?'As9s':'Ad9d')])),
      '下方先固定你拿黑桃 A，對手拿方塊 A9。分別發 K🔷、K☘️ 和 9❤️，看看兩對什麼時候會輸。'),
      riverStudy:{board:'AhJd8c2d',seats:['CO','BTN'],hands:[[pair[0]],['Ad9d']],initial:'Kd'}},
    {title:'先抽掉 AJ，哪一種花色比較好？',paragraphs:[
      '把兩桌對手的 AJ 都先拿掉，其他牌的相對分量不動。你拿方塊 A，對 BTN 的權益從黑桃 A 的 82.72% 升到 82.97%，對小盲也從 83.54% 升到 83.78%。',
      '把 AJ 放回來。對 BTN，方塊 A 雖然讓他多帶了 0.29 組 AJ，原來的優勢還剩一點。對小盲，多出來的約 0.875 組 AJ 足以改變結果。這時黑桃 A 的權益反而高約 0.16%。',
      '這個算式把 AJ 的影響分開了。去掉 AJ 後那約四百分之一個底池的差距，還包含不同花色的 A8、各種後門花和兩家可能平分的情形。剛才的 A9 是其中一個例子。'
    ],chart:chart('各桌拿掉 AJ 再放回去，兩組 AK 各有多少攤牌權益？',()=>[co,after].flatMap(id=>[
      ...byAce(h=>against(id,h,r=>!aceJack(r))).map(([name,n])=>[(id===co?'BTN ':'小盲 ')+name+' 去掉 AJ',n]),
      ...byAce(h=>eq(id,h)).map(([name,n])=>[(id===co?'BTN ':'小盲 ')+name+' 對全部',n])]),
      '前四列對 BTN，後四列對已經過牌的小盲。每組都先去掉 AJ，再放回原本實際能到達的所有 AJ。')},
    {title:'實戰先抓哪一個差距？',paragraphs:[
      '你坐 CO 面對 BTN，這組黑桃 A 有 47% 打 8.9bb，方塊 A 有約 60% 打 8.9bb。不過和過牌相比，兩手這樣打都只多不到 0.01bb，可能落在收斂誤差裡。',
      '換成小盲已經過牌，黑桃 A 打 5.5bb 比過牌多約 0.48bb，方塊 A 多約 0.45bb。改打 8.25bb，兩手也都比過牌多超過 0.4bb。',
      '這時候更重要的是記得對方已經過牌，你也過就會直接看轉牌。在第一桌，你過牌還可能遇到 BTN 下注。雖然這兩桌你都在 CO，過牌保留下來的選擇不一樣。'
    ],chart:chips('同一組頂對，打約八成或一倍多底池，比過牌多多少 EV？',()=>[co,after].flatMap(id=>
      (id===co?['R5.9','R8.9']:['R5.5','R8.25']).flatMap(code=>byAce(h=>gain(id,h,code,'X',3)).map(([name,n])=>[name+' 打 '+code.slice(1),n]))),
      '前四列由 CO 先動，底池 7.1bb。後四列小盲已經過牌，底池 6.6bb。','raise')},
  ],
});

const eights='8s8d',raiser=[co,after];
const aces=['AdJs','Ad8h','As9s'],aceNames=['AJ','A8','A9'];
// For this specific 88 the small blind always checks. Use the CO's own
// response to that check, then expose the ace and remove colliding hands.
function checkedBack(keep,turn){
  const rows=range(sb,eights).filter(keep).filter(r=>!turn||!r.combo.includes(turn));
  const col=nodes[after].actions.findIndex(a=>a.code==='X');
  return round(rows.reduce((total,row)=>total+row.reach*suitDecision(after,row.combo).freq[col],0),3);
}
export const oneLastEight=spot('one-last-eight',sb,eights,[btn,...raiser,...flats,'c60-CO'],{
  title:'AJ8 翻出暗三條，再來一張 A，最後那張 8 在哪裡？',
  tags:['SRP','CO','SB','BTN','88','A8o','AJo','暗三條','葫蘆'],
  focusByNode:{'c60-CO':'A8o',[co]:'AJo',[after]:'AJo'},
  intro:'60bb，CO 開到 2.3bb，你在小盲拿 8♠️8🔷 跟注，大盲棄牌。翻牌 A❤️J🔷8☘️，底池 6.6bb，後手 57.7bb。你有暗三條，先過牌。假設 CO 也過，轉牌發 A☘️，你的三張 8 配上一對 A，補成葫蘆。',
  question:'如果 CO 拿 A🔷J♠️，你已經落後。換成 A🔷8❤️，對手原本的兩對比較小，你還有機會反超嗎？',
  feedback:'這次連一張都沒有。對 AJ 還能靠 8❤️ 補四條。對 A8，偏偏最後一張 8 就在對手手裡。想知道這一手要防誰，先得確認 CO 過牌後，還拿不拿得到這幾種牌。',
  transfer:'轉牌同樣是 A☘️，對手改拿 A♠️9♠️。你還領先。河牌發 J☘️ 或 9❤️，哪一張能讓他反超？',
  resolution:'兩張都可以。他有三張 A，配桌上的一對 J，或拿手上的 9 配一對 9，都大過你的三張 8 帶一對 A。別漏掉牌面自己再出一對的情形。',
  rule:'有葫蘆時先比三條。落後再找能補四條的牌，確認它還在牌堆裡。最後回到對手走過的路，看讓你一張都追不到的那手到底有多少。',
  sections:[
    {title:'先把 CO 會開池的 AJ 和 A8 都發給他',paragraphs:[
      '你拿走黑桃 8 和方塊 8，桌上有梅花 8，最後只剩紅心 8。巧的是 A❤️ 也在桌上，所以 CO 根本組不出同花 A8。',
      '他卻能拿 A♠️8❤️、A🔷8❤️ 或 A☘️8❤️。這三種不同花 A8 都能從 CO 開到 2.3bb。翻牌輪你先動時，對手還有整整三組 A8。',
      '再數 AJ。桌上各用掉一張 A 和 J，剩三乘三，一共九種。這兩群牌現在都輸你的三條。假如下一張是 A，兩群都會反超，你能追回來的機會卻不同。'
    ],chart:mass('你在小盲，翻牌剛發出來，CO 還有多少兩對？',()=>['AJs','AJo','A8s','A8o'].map(k=>
      [k,left(sb,eights,r=>r.key===k)]),
      '只算翻牌 A❤️J🔷8☘️。尚未扣掉轉牌的梅花 A，也還沒要求 CO 在翻牌過牌。')},
    {title:'梅花 A 出來，先比葫蘆，再比最後一張 8',paragraphs:[
      '對手拿 A🔷J♠️，他有三張 A 帶一對 J。你的三張 8 比三張 A 小。河牌剩 44 張，只有 8❤️ 能讓你贏，權益是 2.27%。',
      '對手改拿 A🔷8❤️，三張 A 只帶一對 8，仍然領先。這次沒有剩下的 8。河牌來 J，桌上有一對 J，他改成三張 A 帶一對 J。河牌再發 A，他就有四條。',
      '對手拿 A♠️9♠️，現在只有三條 A，你有葫蘆，仍然領先。三張 J、三張 9 和最後一張 A 能讓他反超，其他 37 張都歸你。'
    ],chart:chart('同一手 88，轉牌 A☘️ 前後能分多少？',()=>['','Ac'].flatMap(t=>
      aces.map((v,i)=>['對 '+aceNames[i]+(t?' 轉牌':' 翻牌'),share('AhJd8c'+t,eights,v)])),
      '先讓對手拿 AJ，試發最後一張 8。改成他拿 A8，注意牌堆裡少了哪張牌。'),
      riverStudy:{board:'AhJd8cAc',seats:['SB','CO'],hands:[[eights],aces],initial:'8h'}},
    {title:'兩家過牌看轉牌，還能照原來的九組和三組算嗎？',paragraphs:[
      '小盲拿這組 88 都會過牌。整個小盲範圍也有約 99.98% 過牌。輪到 CO 時，他可以 check back，也可以用 AJ 或 A8 下注。',
      '逐組看就知道，剛才的 AJ 極少見。九種 AJ 裡，只有 A🔷J♠️ 留了 0.1% 過牌，其餘全都下注。這一點頻率接近顯示精度，別把它當成對手特意藏牌。拿黑桃、方塊或梅花 A 配紅心 8，他分別有 13.6%、5.1% 和 11.3% 過牌，加起來還有 0.30 組。',
      '轉牌真的發 A☘️，就得再扣掉 A☘️8❤️ 原本那 0.113 組。還有 0.187 組 A8，AJ 卻只剩 0.001 組。翻牌看來較少的 A8，這時反而更值得注意。'
    ],chart:mass('CO check back，再發梅花 A，兩對各剩多少？',()=>['','Ac'].flatMap(t=>[
      [(t?'轉牌':'雙過')+' AJ',checkedBack(aceJack,t)],[(t?'轉牌':'雙過')+' A8',checkedBack(r=>r.key.startsWith('A8'),t)]]),
      '按每種花色自己的過牌率計算。後兩列再移除含梅花 A 的組合。只計到發出這張牌，沒有假設轉牌接著怎麼打。')},
    {title:'把 88 從小盲搬到 BTN',paragraphs:[
      '你改在 BTN 平跟，兩盲棄牌。底池是 7.1bb，你拿的還是黑桃 8 配方塊 8。輪 CO 先行動。他不知道你拿 88，卻知道這次就算過牌，你還是可以下注。',
      '現在 CO 過牌輪到你，AJ 還有約 2.16 組，A8 還有約 1.48 組。和他坐在小盲後面、過牌就能看到轉牌時比，兩種兩對都多了。這次他有更多兩對可以在你下注後跟注或加注。',
      '如果你也過牌，轉牌又來 A☘️，只要從剛才的牌裡移掉梅花 A，就能算出剩下約 1.39 組 AJ 和 0.95 組 A8。這次還是 AJ 比較常見。'
    ],chart:mass('你坐 BTN，CO 先過牌，發出梅花 A 後還有幾組？',()=>['','Ac'].flatMap(t=>[
      [(t?'轉牌':'先過牌')+' AJ',left(btn,eights,r=>aceJack(r)&&(!t||!r.combo.includes(t)))],
      [(t?'轉牌':'先過牌')+' A8',left(btn,eights,r=>r.key.startsWith('A8')&&(!t||!r.combo.includes(t)))]]),
      '同一張翻牌，這次是 CO 先過牌。後兩列假設你也過牌。只比較當下還剩多少組，沒有把底池和對手位置分開估算。')},
    {title:'如果 88 發到開池的人手裡呢？',paragraphs:[
      '這次你坐 CO。先讓 BTN 跟，輪你先動。你拿 8♠️8🔷，對手不能有同花 A8。不同花 A8 面對你的開池，他會棄牌或加到 7.5bb，沒有平跟。讓你一張都追不到的 A8，翻牌就已經沒有了。',
      '你拿這組 88 有約 77% 先過牌。直接打 5.9bb 比過牌少約 0.33bb。剛才換你坐 BTN，CO 過牌後，你拿這組 88 卻約 84% 打 5.9bb，比 check back 多約 0.03bb，這個小差距可能受收斂誤差影響。',
      '最後再讓小盲跟。你坐 CO 等到小盲過牌，他的 A8o 還有約 0.29 組。你拿這組 88 打 5.5bb 比過牌多約 0.11bb。牌面和手上的暗三條沒換，過牌能不能直接看轉牌、對手還拿得到哪幾手，必須重新想一次。'
    ],chart:chips('四次拿黑桃 8 和方塊 8，這一注比過牌多多少 EV？',()=>[
      ['小盲打 2.2',gain(sb,eights,'R2.2','X',3)],['BTN 打 5.9',gain(btn,eights,'R5.9','X',3)],
      ['CO 先打 5.9',gain(co,eights,'R5.9','X',3)],['CO 後打 5.5',gain(after,eights,'R5.5','X',3)]],
      '前兩列拿 88 的人翻前跟注，後兩列拿 88 的人翻前開池。小盲自己先打只有 2.2bb 或全下，其他三列都選約八成底池來比較。','raise')},
  ],
});
