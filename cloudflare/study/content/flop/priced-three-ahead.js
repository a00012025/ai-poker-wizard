import {planReplay} from '../../replay-motion.js';
import {replyEquity} from '../../reply-equity.js';
import nodes from '../../data.js';
import {example,before,hj,frequency,arrivals,versus} from './priced-three-record.js';
import {duels,step} from './ring-single-study.js';
import {gain,equity,pct,round,rate,mass,range} from '../turn/seated-evidence.js';

const jack=hj('Jh9d7c','vs-RAI'),seven=hj('7d6c5c','vs-RAI'),lead=hj('7d6c5c','vs-R3p8');
const ak='AsKs',aceHearts='AhKh',eights='8s8c';
const leads=[['J97',jack],['765',seven]];
const held=(id,h)=>round(mass(range(id,ak).filter(r=>r.key===h)),3);

export const ahead=example('ahead',[seven,jack,lead],ak,['AKs','88','領打','跟注全下'],{
  title:'HJ 先推 23.7bb。AK 在 J97 和 765 都很勉強，88 卻差了三成勝率',
  intro:'30bb，HJ 開到 2.1bb，你在 BTN 拿 A♠️K♠️ 加到 6.3bb，兩盲棄牌，HJ 跟。翻牌 7🔷6☘️5☘️，底池 15.1bb。還沒輪到你決定要不要打，HJ 已經推了 23.7bb。',
  question:'你拿兩張高牌，沒聽花也沒聽順，跟得起這一注嗎？如果你拿的是 8♠️8☘️ 呢？',
  feedback:'先用一個你可能比 765 更怕的例子做對照。換成 J❤️9🔷7☘️，他也推。你拿 88 仍然能靠一張 T 成順，但對方現在有更多機會已經中了一對 J。',
  sections:[
    step('先問他會不會這樣打',[
      '兩次你都在等 HJ 過牌。他約有 87% 真會過，但偶爾會領打。J97 上他直接推將近 8%，765 連 3% 都不到。比較特別的是，765 打 3.8bb 和推 23.7bb 的次數幾乎一樣。',
      '先只考慮已經全下。你補 23.7bb，打完兩家各放 30bb，加上兩盲和前注，總共 62.5bb。兩次的跟注門檻都是 37.92%。'
    ],'HJ 先行，兩張翻牌直接推的機會，和 765 打四分之一底池比一比',
    ()=>[['J97 推',frequency(before(jack),'RAI')],['765 推',frequency(before(seven),'RAI')],
      ['765 打 3.8',frequency(before(lead),'R3.8')]],
    '三列都從翻牌剛發完算。你面前若是 3.8bb，就別照著 37.92% 判斷，因為還有下一注。','%',['jam','jam','raise']),
    step('88 能跟是因為多了雙頭順嗎？',[
      'J97 的 88 是一對加卡順，765 的 88 是超對加雙頭順。第一手等四張 T，第二手可以等四張 4、四張 9，直接成順的機會確實多了一倍。但你對全下的權益從約 43% 一下升到 75%，還得看看誰在推。',
      '反過來看 AK。你對這兩次全下的權益一樣都在 38% 左右。J97 跟注比棄牌多約 0.05bb，765 少約 0.02bb。都在邊界上，不必太在意原解各混合多少。'
    ],'BTN 拿雙黑桃 AK 或 8♠️8☘️，對上 HJ 全下的攤牌權益',
    ()=>[['AK',ak],['88',eights]].flatMap(([k,h])=>leads.map(([b,id])=>[k+' '+b,pct(equity(id,h))])),
    '兩次的 88 都能跟。要解釋差距，先數那些在 J97 能贏一對 8、換到 765 卻已經輸給它的牌。'),
    step('固定拿 AK，把 HJ 最常出現的牌攤開',[
      '你拿走一張 A 和一張 K。J97 上，HJ 全下的牌約有 10.55 組，其中不同花 AJ 和 KJ 加起來已經超過四組。你的 AK 落後，你把手牌換成 88 也還是落後，還會多放回一些 AJ、KJ。',
      '765 上他只推約 4.44 組。其中 44 和 33 加起來就有 2.26 組。這些小口袋對一樣能贏你現在的 A 高，卻輸給 88。',
      '再把 HJ 全下的牌按花色拆開。你拿 A♠️K♠️ 時，帶著 4☘️ 的全下組合，另一張全部是 4。對上 4♠️4☘️，AK 只剩約 22% 權益。如果把其他帶 4 的順子聽牌都算進去，對手的全下範圍就估得太寬了。'
    ],'BTN 有 A♠️K♠️，HJ 這四手牌在兩張翻牌各推多少組？',
    ()=>['AJo','KJo','44','33'].flatMap(h=>leads.map(([b,id])=>[h+' '+b,held(id,h)])),
    '組數已經乘上 HJ 翻前只跟的比例和翻牌全下的比例。765 的 33 有個特色，推的三組都帶 3☘️。',' 組'),
    step('轉牌來一張 4，誰拿到比較大的順？',[
      '假設 HJ 拿 3♠️3☘️。轉牌發 4，牌面有 4、5、6、7，他可以用一張 3 做成 7 高順。可惜你拿著 8，剛好比他高一截。',
      '如果他拿 4♠️4☘️，轉牌發 3❤️，他能先做成順子。這次河牌發 4 或 9，你才能湊出 8 高或 9 高的順子。先看懂他有哪些機會，再看權益差多少。'
    ],'765 從翻牌發完兩張，BTN 兩手牌各自對上 44 和 33',
    ()=>[['AK',ak],['88',eights]].flatMap(([k,h])=>duels('7d6c5c',h,'4s4c','3s3c').map(([label,p])=>[k+' 對 '+label,p])),
    '拿 88，連 HJ 本來想補成順的牌都可能讓你成更大的順。雙黑桃 AK 沒有這個好處。'),
    step('765 他只打 3.8bb，你反而會碰到兩對',[
      '現在先把全下的牌收起來。765 只打 3.8bb，對手的 6❤️5❤️ 和 7♠️6♠️ 就有機會出現。兩種同花兩對加起來約一組，碰到全下時卻一組都沒有。',
      '反過來，剛才那批 44、33 只剩約 0.08 組打小注。這時你的 88 對這批小注有約 66%，比面對全下時反而少了將近 9%。'
    ],'你拿雙黑桃 AK，765 的兩種兩對各有幾組打小注、幾組推？',
    ()=>['65s','76s'].flatMap(h=>[[h+' 小注',held(lead,h)],[h+' 全下',held(seven,h)]]),
    '手上換成 8♠️8☘️ 也不會擋掉這兩種兩對。它們各自選了哪些尺寸，比「打大代表強」這種猜法更有用。',' 組',['raise','jam','raise','jam']),
    step('最後試著把 AK 降成 AQ',[
      '你拿 A♠️Q♠️。對 3.8bb，有約八成會跟，跟注比棄牌多約 0.15bb。遇到全下的權益約 37.42%，差了 0.5%，跟一次就少約 0.31bb。原解這手全棄。',
      '把花色換成梅花。你現在多了最大同花聽牌，兩種尺寸都全部跟注。碰到全下連後面怎麼打都不必再想，約六成權益可以多賺將近 14bb。'
    ],'765，BTN 拿兩種 AQ 跟注，相對棄牌的 EV',
    ()=>[['黑桃','AsQs'],['梅花','AcQc']].flatMap(([k,c])=>[[k+' 跟小注',gain(lead,c,'C','F',3)],
      [k+' 跟注全下',gain(seven,c,'C','F',3)]]),
    '小注那一列已經算進轉河牌的決定。面對全下就直接用 62.5bb 乘權益，再扣 23.7bb。','bb')
  ],
  rule:'換了牌面，即使對手推的金額一樣，也不能只數自己多了幾張能成順的牌。先找出對手最常推的口袋對和頂對，看看你原本落後哪一批，現在已經領先哪一批。',
  transfer:'同樣在 765，如果你拿雙黑桃 AK，對手露出一張 4☘️，你能直接把他當成 44 再決定嗎？',
  resolution:'在這個解裡，還真能。你拿著雙黑桃 AK 時，所有帶 4☘️ 又推的牌，另一張都是 4。對 4♠️4☘️ 你只有約 22%，應該棄。換成實戰對手，還要先問他會不會拿一張 4 配其他牌推。'
});

const cbet=[['J97',hj('Jh9d7c','X-vs-R3p8')],['T87',hj('Th8d7c','X-vs-R3p8')]];
const [j,t]=cbet.map(([,id])=>id);
const byAce=f=>cbet.flatMap(([label,id])=>[['黑桃',ak],['紅心',aceHearts]].map(([k,h])=>[label+' '+k,f(id,h)]));

// A flop raise to the remaining stack is matched with only the balance
// left after the c-bet. Earlier chips do not enter the call price twice.
export function callAfterBet(id,h){
  const {pot,seats}=planReplay(nodes[id]).steps.at(-1);
  const {actions,hero,actor}=replyEquity(id,h);
  const left=pos=>seats.find(s=>s.name===pos).behind;
  const final=pot+left(hero)+left(actor);
  return round(final*actions.find(a=>a.code==='RAI').equity-left(hero),3);
}

export const alreadyIn=example('already-in',[before(j),j,before(t),t,jack],ak,['AKs','過牌全下','跟注門檻'],{
  title:'J97 打了 3.8bb 才被推，雙黑桃 AK 怎麼又是剛好在邊界？',
  intro:'30bb，HJ 開到 2.1bb，你在 BTN 拿 A♠️K♠️ 加到 6.3bb，HJ 跟。翻牌 J❤️9🔷7☘️，底池 15.1bb。HJ 過牌，你打 3.8bb，他把 23.7bb 全推了。',
  question:'前面遇到 HJ 先推，你有 38% 權益。這次跟注少花 3.8bb，如果還有 38%，應該很好跟才對。哪裡會出問題？',
  feedback:'先驗證那個「如果」。拿去領打全下的牌，有一部分根本不會過牌。過了牌的那些，還要再看你打多少，才決定哪幾手要推。',
  sections:[
    step('3.8bb 有多少機會換來全下？',[
      '先算價格。你身後只剩 19.9bb，最後底池 62.5bb。所需勝率 31.84%，比 HJ 一開始就推的門檻少了約 6%。換一張 T❤️8🔷7☘️，同樣過到你，打 3.8bb 遇到全下，價格一點也不變。',
      '兩張翻牌有個巧合。過到 BTN，他都有約三分之一打 3.8bb。看到這一注，HJ 約有 17% 到 18% 推。先記住這是兩個先後發生的決定。'
    ],'每次過到 BTN 有多少次打 3.8bb？每次見到這一注，HJ 有多少次推？',
    ()=>cbet.flatMap(([label,id])=>[[label+' BTN 打',frequency(before(id),'R3.8')],[label+' HJ 推',frequency(id,'RAI')]]),
    'HJ 推的比例只用真的打出 3.8bb 的情況當分母。你拿雙黑桃 AK，還要扣掉對方不可能拿的組合。','%',
    ['raise','jam','raise','jam']),
    step('先挑 HJ 的兩個候選人',[
      '拿 9♠️9☘️，J97 中了暗三條，這手幾乎都過牌跟注。T87 變成一對 9，加上雙頭順，反而過一半直接推，還有約四成加到 16.3bb。',
      '拿 J♠️T♠️，兩次都是頂對加卡順。J97 等 8，T87 等 9。兩次都很常推。不過它要先過牌才有機會加注，T87 的這一組走到這裡只有約 0.066 組，J97 則有 0.53 組。'
    ],'HJ 拿 99 或 JT，過牌遇到 3.8bb，跟注和全下各占多少？',
    ()=>cbet.flatMap(([k,id])=>[['99','9s9c'],['JT','JsTs']].flatMap(([name,h])=>[
      [k+' '+name+' 跟',rate(id,h,'C')],[k+' '+name+' 推',rate(id,h,'RAI')]])),
    '同樣是 JT，T87 的推牌率較高，實際推的組數反而少。低於百分之百的部分，還要留意 HJ 也能加小一點。','%',
    ['call','jam','call','jam','call','jam','call','jam']),
    step('最大順在哪裡？',[
      'J97 上 HJ 的 T8s 有多少組？他翻前拿這手開池並跟 3bet，每一種花色走到過牌都有約 0.708 組。四組加起來約 2.83 組，遇到小注全跟。',
      'T87 的最大順是 J9。四組同花 J9 也全跟。所以你拿 AK 真遇到全下，兩邊都不會撞上這些同花起手牌做成的最大順。但他拿 JT 推過來，還是已經贏你。'
    ],'BTN 拿雙黑桃 AK，HJ 用同花起手牌做的最大順有幾組跟、幾組推？',
    ()=>cbet.flatMap(([k,id])=>[['跟','C'],['推','RAI']].map(([label,code])=>[
      k+' '+label,arrivals(id,ak,code,h=>h===(id===j?'T8s':'J9s'),3)])),
    '這張圖只算同花起手牌。桌面本身是彩虹面，HJ 做成的仍是普通順子。',' 組',['call','jam','call','jam']),
    step('你手裡的 AK，黑桃和紅心各試一次',[
      '兩張翻牌都沒有黑桃。你拿 A♠️K♠️，最多只能湊到四張黑桃。J97 上你對全下只剩約 31.82%，剛才從價格省下的 6%，幾乎全部從勝率掉回去。',
      '換成 A❤️K❤️，轉河牌都來紅心有機會反超。你還會改變 HJ 拿得到哪些牌。T87 這次從約 31.54% 升到 34.08%，跟不跟的差別就比較明顯。'
    ],'BTN 打 3.8bb，被 HJ 過牌全下，兩手 AKs 對推牌範圍的權益',
    ()=>byAce((id,h)=>versus(id,h,'RAI')),
    '雙黑桃 AK 在 J97 遇到全下的機會約 19%，改成雙紅心是約 18%。花色也會改變對方出現哪些組合。'),
    step('這次算跟注多拿幾 bb',[
      '用每手牌的權益乘上 62.5bb，再扣掉 19.9bb。雙黑桃在 J97 算出來跟注比棄牌少約 0.01bb，已小到不該執著正負。換成雙紅心，多賺約 0.44bb。',
      '移到 T87，兩種花色跟注的收益卻相差將近 1.6bb。下次有人問你 AK 能不能跟，除了問他前面有沒有打過一注，再問是哪兩張 AK。',
      'T87 上，面對 HJ 加到 16.3bb，黑桃 AK 有約 31.6% equity，和面對全下很接近。可是這次只要補 12.5bb，跟完底池 47.7bb，跟注額占約 26.2%。兩家還有 7.4bb 沒放進去，轉牌再面對全下時可能得棄牌。這裡光比 31.6% 和 26.2%，還看不出跟注能不能賺。'
    ],'固定 HJ 原本的過牌全下範圍，跟注比現在棄牌多幾 bb？',
    ()=>byAce(callAfterBet),
    '這是用對手實際會推的組合試算。接近零的結果可能受原解收斂和資料四捨五入影響，不能拿來指定混合頻率。','bb')
  ],
  rule:'跟注門檻只算還要補多少，對手的牌卻要從翻前一路看到現在。已經打了小注，別把對方原本會直接推的牌全部搬到過牌全下。',
  transfer:'T87 你打 3.8bb，HJ 只加到 16.3bb。能繼續用 31.84% 決定要不要跟嗎？',
  resolution:'你現在只要補 12.5bb，跟完底池 47.7bb，單看價格約 26.21%。但兩邊都還有 7.4bb。你拿雙黑桃 AK 對這一注有約 31.60% 權益，還得看轉牌以後能實現多少權益，不能直接套用跟注全下的打平門檻。'
});
