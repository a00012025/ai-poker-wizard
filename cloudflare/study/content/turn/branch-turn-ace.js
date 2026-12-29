import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';

const flop='c30-BTN-Ah6d4h-X',price=flop+'-vs-R3p15';
const [red,pair]=['2h','6c'].map(c=>price+'-C-'+c);
const onSix=pair+'-vs-R2p4',onTwo=red+'-vs-R2p4';
const flush=red+'-X',trips=pair+'-X';
const free=['2h','6c'].map(c=>flop+'-X-'+c);
const small='6h5h',mid='9h8h',draw='5c3c',wheel='5h3h';
const hearts=[small,'8h7h',mid,'KhQh'];
const leads=[draw,wheel,'8s7s','KsQh'];

function scene(combo,topic,...nodeIds){
  const focus=handClass(combo);
  return {nodeIds,spectrum:nodeIds[0],focus,tags:['Chip EV','30bb','BTN','BB','SRP','轉牌','A64',topic,focus]};
}
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,h,code)=>pct(suitDecision(id,h).freq[index(id,code)]);
const bet=(id,h)=>pct(1-suitDecision(id,h).freq[index(id,'X')]);
const lead=id=>pct(1-nodes[id].actions[index(id,'X')].freq);
const ev=(id,h,code)=>suitDecision(id,h).ev[index(id,code)];
const gain=(id,h,code)=>round(ev(id,h,code)-ev(id,h,'X'),3);
const byHand=(hands,read)=>hands.map(h=>[boardText(h),read(h)]);
const card=id=>boardText(nodes[id].board.slice(6));
const player=(id,seat)=>jointDeal(id).find(p=>p.pos===seat);
const equity=(id,h)=>pct(player(id,nodes[id].actor).rows.find(r=>r.combo===h).equity);
const marked=[null,'raise',null,'raise'];

// Count legal deals before either holding is known. Compare a made
// straight or better on the flush card to trips or better on the pair.
function strong(id,seat){
  const rows=player(id,seat).rows;
  const top=rows.filter(r=>madeCategory(nodes[id].board,r.combo)>=(id===red?4:3));
  return pct(top.reduce((sum,r)=>sum+r.p,0));
}

// Once BTN's two cards are known, count each compatible BB combo by
// its own reach. The check is already included in this weight.
const pool=(id,h)=>legalReplies(h,player(id,'BB').rows);
const count=(rows,test)=>round(rows.reduce((sum,r)=>sum+(test(r)?r.reach:0),0));
function lowerFlushes(h){
  const ranks='23456789TJQKA';
  const below=c=>ranks.indexOf(c)<ranks.indexOf(h[0]);
  return count(pool(flush,h),({combo:c})=>madeCategory(nodes[flush].board,c)===5&&below(c[0])&&below(c[2]));
}
function oneHeart(h){
  const rows=pool(flush,h).filter(r=>r.combo.includes('h')&&r.combo[1]!==r.combo[3]);
  const label=boardText(h)+' 對 ';
  return [[label+'一對 6',count(rows,r=>r.key.includes('6')&&madeCategory(nodes[flush].board,r.combo)===1)],
    [label+'順子',count(rows,r=>madeCategory(nodes[flush].board,r.combo)===4)]];
}
function checkedPairs(){
  const rows=pool(trips,small);
  const has=(r,k)=>r.key.includes(k);
  return [['有 A 無 6',count(rows,r=>has(r,'A')&&!has(r,'6'))],
    ['只有 4 配對',count(rows,r=>has(r,'4')&&!has(r,'6')&&!has(r,'A'))],
    ['手上有 6',count(rows,r=>has(r,'6'))],
    ['兩紅心未配對',count(rows,r=>r.combo[1]==='h'&&r.combo[3]==='h'&&madeCategory(nodes[trips].board,r.combo)===1)]];
}
function duel(id,h,others){
  const shares=showdownRates(nodes[id].board,h,others);
  return others.map((c,i)=>[boardText(c),pct(shares[i])]);
}

function versusChecked(id,hero,category,match=()=>true){
  const rows=pool(id,hero).filter(r=>madeCategory(nodes[id].board,r.combo)===category&&match(r));
  const rates=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  const points=rows.reduce((s,r,i)=>s+r.reach*rates[i],0);
  return pct(points/rows.reduce((s,r)=>s+r.reach,0));
}

export const branchTurnAce=[
  {
    id:'branch-turn-ace-lead',title:'轉牌沒中順，為什麼 5☘️3☘️ 更想先打？',
    aim:'從大盲留下來的 6 和聽牌，看懂什麼時候可以拿一整群牌小注。',
    ...scene(draw,'主動下注',pair,red,price,flop,onSix,onTwo),
    focusByNode:{[onSix]:'KQs',[onTwo]:'KQs',[flop]:'KQs'},
    holding:'5c3c',
    intro:'8 人桌 30bb，算 Chip EV。BTN 開到 2.1bb，你在 BB 拿 5☘️3☘️ 跟注。翻牌 A❤️6🔷4❤️，你過牌，他打 3.15bb，你跟。底池 12bb，後手還有 24.75bb。轉牌 6☘️，輪到你先行動。',
    question:'你等的 2 和 7 都沒來，反而公共牌配對。這種時候主動下注，靠什麼獲利？',
    feedback:'大盲這手有 91.2% 打 2.4bb。把 6☘️ 換成能做出順子的 2❤️，連其他尺寸加起來都不到一半。先比較兩家走到這裡的範圍。',
    sections:[
      {title:'兩張轉牌，大盲的平均勝率差不到 1%',followCombo:draw,paragraphs:[
        '翻牌被跟以後，BTN 還有 K high、Q high 和很多沒配對的牌。大盲在那一注已經棄牌約 52%，留下來的範圍比翻牌剛發出時強。算到轉牌，兩張牌上大盲的攤牌權益都接近 57%。',
        '如果只看誰平均領先，這兩張應該打得差不多。可是轉 6☘️，大盲連過牌的機會都不到六分之一。轉 2❤️，倒是有將近三分之二的時候過牌。',
        '多出來的下注集中在小尺寸。往 12bb 裡放 2.4bb，轉 2❤️ 約占全部決策的 35%，轉 6☘️ 則有 77%。',
      ],chart:chart('BB 先行動時的整體權益和下注頻率',()=>[red,pair].flatMap(id=>[
        [card(id)+' 權益',pct(player(id,'BB').equity)],[card(id)+' 下注',lead(id)],
      ]),'平均權益把領先一點和幾乎鎖定勝局的牌算在一起。要找能不能頻繁下注，得把很強的那一段拆出來。',marked)},
      {title:'能壓住對方多數牌的組合，兩家各有多少？',paragraphs:[
        '2❤️ 讓兩張紅心成花，也讓 53 成順。大盲的順子以上約有 14.5%，BTN 約 7.7%。其中 BTN 沒有 53，但 K❤️Q❤️、9❤️8❤️ 都會在翻牌打這一注。就算大盲有順子，對手若成花也很難再贏。',
        '6☘️ 讓原來的一對 6 變三條。光是三條，大盲就有約 20.4%，BTN 只有 4.5%。再把葫蘆和四條算進來，差距更清楚。不過只看葫蘆和四條，反倒是 BTN 較多。',
        '兩家都還沒亮牌，這裡按實際能同時發到兩人的底牌加權。公共牌已用掉兩張 6，任何人再拿一張，都在減少另一家拿 6 的機會。',
      ],chart:chart('2❤️ 算順子以上，6☘️ 算三條以上',()=>[red,pair].flatMap(id=>['BB','BTN'].map(seat=>[card(id)+' '+seat,strong(id,seat)])),
        '大盲有一大群三條撐得住小注，BTN 仍有更強的牌能回擊。前者支持打得勤，後者提醒你加大時會碰到誰。')},
      {title:'翻牌同樣是雙頭順，為何轉牌較常見到沒紅心那手？',paragraphs:[
        '5☘️3☘️ 和 5❤️3❤️ 都等 2 或 7。多了紅心同花聽牌的那一手，翻牌已經有 70.6% 過牌加到 7.1bb。走這條路，當然就不會出現在跟注的範圍裡。',
        '再看 8♠️7♠️ 和 K♠️Q❤️。翻牌遇到 3.15bb，兩手都幾乎每次都跟注。前者翻前只有約 0.64 組走到這裡，後者約 0.51 組。即使跟注率很像，帶到下一街的數量也有差。',
      ],chart:chart('拿到這手面對翻牌 3.15bb，BB 的跟注率',()=>byHand(leads,h=>rate(price,h,'C')),
        '一開始各有一組的兩手 53，跟完這注剩約 0.99 組和 0.29 組。找轉牌的半詐唬，先看哪些聽牌還留著。','call')},
      {title:'5☘️3☘️ 在 2❤️ 成順，為什麼可以過？',paragraphs:[
        '轉 2❤️，對上 BTN 的 A♠️K♠️，44 張河牌全贏。他拿 K❤️Q❤️，則 44 張全輸。碰到第一手可以晚一街收費，碰到第二手不想把池子打得太大。大盲有 53.1% 過牌，打 2.4bb 和過牌的 EV 只差約 0.011bb。',
        '轉 6☘️，對上 A♠️K♠️ 只剩四張 2 和四張 7 能贏。如果能先打掉 K 高一類目前領先你的牌，就多了一條贏法。即使 BTN 拿 A 繼續，仍有機會靠河牌收走底池。',
        '只做一次簡單估算。假設打 2.4bb 被跟就全輸，打平需要的棄牌率是 2.4 ÷（12 ＋ 2.4），也就是六分之一。手裡有聽牌，還要把被加注、河牌能否看完，以及過牌本身值多少一起算進去。',
      ],chart:chart('BB 拿 5☘️3☘️ 的權益和下注頻率',()=>[red,pair].flatMap(id=>[
        [card(id)+' 權益',equity(id,draw)],[card(id)+' 下注',bet(id,draw)],
      ]),'兩張轉牌都能讓 5☘️3☘️ 贏到錢。轉 2❤️ 時，BTN 跟注會讓底池變大。轉 6☘️ 時，光是讓一手更好的牌棄牌就很有價值。',marked),
        riverStudy:{board:nodes[pair].board,seats:['BB','BTN'],hands:[['5c3c','5h3h'],['AsKs','KhQh','6s4s']],initial:'2h'}},
      {title:'手裡已經有 K high，也該照著小注嗎？',paragraphs:[
        'K♠️Q❤️ 會贏沒中的 QJ、JT，打掉它們主要是剝奪河牌反超的機會。換成 5☘️3☘️，讓 QJ、JT 棄牌就能贏下原本落後的底池。這個差別，正好說明為什麼有些高牌更願意過。',
        '轉 6☘️，K♠️Q❤️ 有 73.4% 過牌。8♠️7♠️ 只過 9.3%，但小注比過牌多約 0.019bb。最值得優先練習的是 5❤️3❤️，這手翻牌偶爾跟進來，現在多了同花機會，小注領先約 0.16bb。',
        '若實戰遇到翻牌願意跟一對 A、卻常棄牌弱 6 的玩家，換你坐 BTN 時，先少算他一批三條。若他連沒中的高牌都愛跟，換你坐大盲時，就得下修靠他棄牌賺的那一部分。',
      ],chart:chart('轉 6☘️，BB 打 2.4bb 比過牌多多少 EV？',()=>byHand(leads,h=>gain(pair,h,'R2.4')),
        '正值代表這個尺寸比過牌好。兩者很接近時，頻率也可能受求解收斂影響。接下來換到 BTN，看他願意拿哪些牌再補 2.4bb。',null,'bb')},
      {title:'同樣拿著 K，旁邊的 2 是什麼花色？',paragraphs:[
        '固定轉牌 6☘️，大盲拿 5☘️3☘️ 打 2.4bb。你拿 K☘️2☘️，兩家都有桌上的一對 6，現在你的 K 踢腳還贏。可是面對大盲這一注的整段範圍，這手牌有 98.3% 棄牌。桌上只有一張梅花，河牌再來梅花也不夠。',
        '改拿 K❤️2❤️，下一張紅心就能做成同花。你有 99.8% 跟注，其餘加注。換成 K☘️Q☘️，雖然也補不到花，卻可以贏 KJ、KT，這手有 77% 跟注，其餘加到 7.95bb。',
        '回到大盲。手上兩張梅花 53 先扣掉，BTN 的整體棄牌率約 28.68%，加注率卻也有 32.47%。只看到他棄牌超過剛才算的六分之一，容易漏掉近三分之一的時候還得再做一次決定。'
      ],chart:chart('6☘️，BTN 面對 2.4bb，哪一手會放棄？',()=>byHand(['Kc2c','Kh2h','KcQc','JcTc'],h=>rate(onSix,h,'F')),
        '每列都從 BTN 翻牌打了 3.15bb、大盲跟注後領打開始算。跟完底池 16.8bb，單看價格要分到約 14.29%，河牌還能下注。','fold')},
      {title:'轉 2❤️，K☘️Q☘️ 比 A♠️K♠️ 更常加注',paragraphs:[
        '大盲仍打 2.4bb，牌面只換一張。6☘️ 上，BTN 拿 A♠️K♠️ 有 99.1% 加到 7.95bb。轉 2❤️，對手已經可能有順子或同花，這手頂對只剩約四分之一加到這個價。',
        'K☘️Q☘️ 卻反過來。轉 2❤️，手裡一張紅心都沒有，原解有 99.8% 加到 7.95bb。只跟比棄牌少賺約 0.055bb，加注反而多賺約 0.064bb。想把比自己好的牌打掉，這裡得靠加注。',
        '先別把這麼高的比例當成一大批詐唬。翻牌打完這一注，K☘️Q☘️ 只走來約 0.143 組。同樣是 KQ，K❤️Q❤️ 有 0.537 組，現在已經成花，只有 23.9% 加到 7.95bb。乘回組數，兩手各貢獻約 0.14 和 0.13 組。'
      ],chart:chart('面對 2.4bb，BTN 把哪一手加到 7.95bb？',()=>['AsKs','KcQc'].flatMap(h=>[onSix,onTwo].map(id=>
        [boardText(h)+' · '+card(id),rate(id,h,'R7.95')])),
        '只算加到 7.95bb 的部分。轉牌 2❤️ 時，K❤️Q❤️ 跟注與加到這裡的 EV 只差約 0.013bb。','raise')},
      {title:'大盲的兩組 53 都成順，遇到加注一樣高興嗎？',paragraphs:[
        '還是 2❤️。大盲拿 5☘️3☘️，打 2.4bb 遇到加注。只看剛才兩手 KQ，梅花那組已經沒有河牌能追過你，紅心那組卻讓你一張都追不回來。',
        '把 BTN 的其他牌放回來，扣掉 5☘️3☘️。對他的跟注範圍，你大約能分到 86%。遇到加注，仍有約 70%。有人會拿 K☘️Q☘️ 這樣的牌加注，看到第三張紅心就把每一次加注都當成花，會低估自己的順子。',
        '換成 5❤️3❤️，已經是 A 到 5 的同花順。K❤️Q❤️ 即使拿著很大的同花也贏不了。這手約六成會打 2.4bb，打出去以後，不管對方跟注或加注，所有河牌都是你獨贏。'
      ],chart:chart('2❤️ 上大盲打 2.4bb，對 BTN 的兩種回應各能分到多少？',()=>[draw,wheel].flatMap(h=>{
        const r=replyEquity(onTwo,h);
        return [[boardText(h)+' 遇到跟注',replyPercent(r.call.equity)],[boardText(h)+' 遇到加注',replyPercent(r.raise.equity)]];
      }),'加注合併所有尺寸，按實際到達的組數加權。這裡直接發河牌，還沒扣除跟加注要補的錢，也沒算河牌再下注。')},
      {title:'對手已經是葫蘆，還有一張牌值得等',paragraphs:[
        '回到 6☘️。5❤️3❤️ 比 5☘️3☘️ 多了同花機會，究竟多幾張能贏的牌？先讓 BTN 拿 A♠️K♠️。兩個人合計亮出四張底牌，剩九張紅心，其中三張是什麼點數，特別值得檢查。',
        '2❤️、7❤️ 同時能做成順子，前面八張 outs 已經算過。剩下七張裡，6❤️ 讓你成花，卻也讓對方做出 6 帶 A 的葫蘆。真正多出來的只有六張，能贏的河牌從八張增加到十四張。',
        '再讓 BTN 拿 6♠️4♠️。這次他已經是葫蘆，還能救你的只有 2❤️。它讓你做出 A 到 5 的同花順。7❤️ 同樣補到順子和同花，卻找不到 6❤️ 把兩者連起來。',
        '同時聽順子和同花時，不妨分兩次扣牌。先扣掉重複算的牌，再看對手最可能繼續的幾組成牌，找出自己補到卻還是輸的河牌。',
      ],chart:chart('固定轉 6☘️，兩組 53 對兩對和葫蘆各能贏多少？',()=>['AsKs','6s4s'].flatMap(other=>
        [draw,wheel].map(hero=>[boardText(hero)+' 對 '+boardText(other),pct(showdownRates(nodes[pair].board,hero,[other])[0])])
      ),'這兩組 BTN 底牌都走得到轉牌。圖裡只把底牌翻開比較，還沒有假設對方會跟或加注。')},
    ],
    rule:'判斷要不要先打，先看雙方有多少強牌。再問自己，打掉對手的高牌，贏到的是原本會輸的整個底池，還是省去被他在河牌反超的風險。',
    transfer:'換你坐 BTN，轉 2❤️ 遇到大盲過牌。6❤️5❤️ 做成同花，有沒有足夠多的牌能跟你下一注？',
    resolution:'先扣掉 6❤️ 和 5❤️。這時大盲只要有同花就贏你。想找願意跟注的弱牌，還得數一數剩下多少一對帶紅心的組合。',
  },
  {
    id:'branch-turn-ace-flush',title:'6❤️5❤️ 已經成花，為什麼還過牌？',
    aim:'固定手牌的花色，算出對方還有幾組小花、順子及一對帶同花聽牌。',
    ...scene(small,'小同花',flush,trips,red,pair,flop,price),
    holding:'6h5h',
    intro:'30bb，BTN 拿 6❤️5❤️ 開到 2.1bb，BB 跟注。翻牌 A❤️6🔷4❤️，大盲過牌，你打 3.15bb，他跟。底池 12bb。轉牌 2❤️，終於等到第三張紅心，大盲過牌。',
    question:'攤牌權益超過九成，現在打 33% 底池，會有多少比較差的牌想跟注？',
    feedback:'6❤️5❤️ 過牌 95.5%。換成 9❤️8❤️，攤牌權益多了 2% 以上，卻有 97.5% 直接打 3.95bb。先從兩手各自打得贏哪些同花看起。',
    sections:[
      {title:'拿 6❤️5❤️ 反而少了一批能收費的牌',followCombo:small,paragraphs:[
        '翻牌拿 6❤️5❤️，你有中對加同花聽牌。換成 9❤️8❤️，你也聽同花，還有後門順。這兩手打 3.15bb 的頻率分別是 26.6% 和 32%。假設大盲都跟注，轉牌 2❤️ 又過牌，兩手都成了同花，還能向哪些牌拿價值？',
        '如果 BTN 用整個範圍走到這裡，只有約 44% 權益。你拿到其中一手已經成花的牌，當然比平均好很多。不過，一個會把大多數底池讓給你的對手，還願不願意再放進 3.95bb？',
        '先想個極端的情況。假設大盲沒成花都棄牌，成花都繼續，6❤️5❤️ 打這一注能跟誰收費？',
      ],chart:chart('轉 2❤️，BB 過牌後 BTN 的權益和下注頻率',()=>[small,mid].flatMap(h=>[
        [boardText(h)+' 權益',equity(flush,h)],[boardText(h)+' 下注',bet(flush,h)],
      ]),'算權益時，對方所有過牌都在分母裡。算下注的價值時，會棄牌、會跟、會加注的牌各自帶來多少收益，差別就很大。',marked)},
      {title:'一張 3❤️，能讓你從完全沒機會變成還有一張',paragraphs:[
        '桌上已有 A❤️、4❤️、2❤️，你拿 6❤️ 和 5❤️。比 6❤️ 小、還沒出現的紅心只剩 3❤️。一張湊不成兩張，所以大盲現在只要有花，一定比你大。',
        '他若拿 K❤️Q❤️，河牌還有 3❤️ 能讓你湊成 2 到 6 的同花順。換成 Q❤️3❤️，這唯一的機會也被他拿走。這兩手都確實會在大盲的過牌範圍裡。',
        '如果他只有 K❤️Q♠️，剩下七張紅心，有六張會讓他超車。3❤️ 仍然幫你贏。若換成拿 5☘️3❤️ 的順子，他也有一張紅心，卻連一張能反超的河牌都找不到。',
      ],chart:chart('BTN 拿 6❤️5❤️，對上各手 BB 過牌的攤牌權益',()=>duel(flush,small,['KhQh','Qh3h','KhQs','5c3h']),
        '把雙方底牌攤開後，剩 44 張河牌。對方同樣只有一張紅心，讓他免費看河牌的代價可以從六張降到零。'),
        riverStudy:{board:nodes[flush].board,seats:['BTN','BB'],hands:[['6h5h','9h8h'],['KhQh','Qh3h','5c3h']],initial:'3h'}},
      {title:'9❤️8❤️ 能打，是因為下面突然多出一大堆花嗎？',paragraphs:[
        '大盲翻牌跟，轉牌也過，這兩個動作會把不少同花篩掉。例如 7❤️6❤️ 幾乎都跟進來，成花後有約 97% 自己先打。等到 BTN 做決定，過牌的部分只剩約 0.028 組。',
        '固定 9❤️8❤️，去掉對手拿到這兩張牌的可能，還有約 193.92 組大盲過牌。輸給這手的花只有 6❤️3❤️、6❤️5❤️、7❤️3❤️、7❤️5❤️ 和 7❤️6❤️。按抵達這裡的比例一加，五手合計才約 0.20 組。',
        '5❤️3❤️ 看起來更小，實際做成 A 到 5 的同花順，連 K❤️Q❤️ 都贏。這手得放到另一側。',
      ],chart:chart('固定 BTN 的花，BB 還剩幾組更小的花？',()=>byHand(hearts,lowerFlushes),
        '8❤️7❤️ 下面的小花連 0.10 組都不到，自己還是幾乎每次下注。只數小花，連最明顯的例外都解釋不了。',null,' 組')},
      {title:'多留下一張 6❤️，對方多了哪些牌？',paragraphs:[
        '大盲拿 7❤️6♠️，現在有一對，還能等第四張紅心。大盲也可能拿 K☘️6❤️ 這類牌，已經有一對，手上那張紅心雖小，卻有可能讓 BTN 少幾組花。遇到小注，這些牌有理由考慮繼續。',
        '你自己拿 6❤️，所有靠這張牌配對兼同花聽牌的組合都不見。再拿走 5❤️，連帶拿走 5❤️ 搭任何非紅心 3 的順子。換成 9❤️8❤️，就能把這些牌還給對方。',
        '還要看反面。拿 9❤️8❤️ 時，大盲過牌中所有成花的牌約 7.96 組。換成 6❤️5❤️，對方的花反而有 10.49 組，還全部領先你。小花在兩邊都吃虧。',
      ],chart:chart('拿左邊這手，BB 哪些牌剛好帶一張紅心？',()=>[small,mid].flatMap(oneHeart),
        '只算一對 6 帶一張紅心，就相差約 11 組。這是下注前可以遇到的組數。它能幫忙找跟注的對象，還不能直接算成已經跟注。',null,' 組')},
      {title:'到底漏掉多少價值，回到兩個動作的 EV',paragraphs:[
        '6❤️5❤️ 過牌約值 17.807bb，打 3.95bb 約值 17.796bb。兩個動作差得很小，頻率也可能受求解收斂影響。反過來，9❤️8❤️ 放棄這一注，少了約 0.34bb。',
        '實戰若對方習慣用一對帶紅心跟小注，可以優先拿沒擋住 6❤️ 和 5❤️ 的同花下注，向這些一對收費。若他成了小花也總愛過牌，那大盲留下的花會比圖裡更多。這時先看那批花是贏你還是輸你，再決定要不要加快。',
      ],chart:chart('BTN 打 3.95bb 相對過牌的 EV 差',()=>byHand(hearts,h=>gain(flush,h,'R3.95')),
        '6❤️5❤️ 被跟注時會遇到哪些牌，取決於對手怎麼守。這張圖比較的是兩個動作走完整手牌的 EV，不能當成被跟注時的勝率。',null,'bb')},
      {title:'9 高花比 6 高花大，有沒有哪一手反而更怕被追上？',paragraphs:[
        '把大盲換成 5☘️3❤️，這手牌轉牌已經成順。BTN 拿 6❤️5❤️，44 張河牌全贏。換成 9❤️8❤️，大盲突然有一張能贏了。可以回到河牌圖找找看。',
        '就是 5❤️。它讓大盲用手上的 3❤️ 湊出 A 到 5 的同花順。原本這張牌在哪裡？就在你拿的那手小花裡。',
        '把大盲所有先過的順子放回來看，這個例外只讓 9 高花少了不到 1%。換成一對 6 加一張紅心，差距就大得多。大盲拿 7❤️6♠️ 等到第四張紅心，有機會反超小花，卻追不上 9 高花。',
        '前面數過的這批一對 6，拿 9 高花能遇到大約 20 組，小花只有 9 組左右。換成大一點的花，多了一批可能跟注的對手，而且這批牌就算進步，還常常是你贏。',
      ],chart:chart('轉牌 BB 過牌，BTN 對這兩群牌的攤牌勝率',()=>[small,mid].flatMap(h=>[
        [boardText(h)+' 對 6',versusChecked(flush,h,1,r=>r.key.includes('6')&&r.combo.includes('h'))],
        [boardText(h)+' 對順子',versusChecked(flush,h,4)]
      ]),'「對 6」只挑一對 6 兼有一張紅心的牌。兩群各自加權，已成花或同花順的牌都不在裡面。')},
    ],
    rule:'拿到小花，先數比自己小的花，接著數被手上兩張牌擋掉的一對加同花聽牌。最後再看讓對方免費看牌的代價。',
    transfer:'翻牌還是打 3.15bb 被跟，轉牌改成 6☘️。同一手 6❤️5❤️ 變成三條小踢腳，還會想過牌嗎？',
    resolution:'大盲過牌的次數少得多，裡面卻還有不少 A 和 4。現在你有機會從兩對收費，也得重新估一次碰到另一張 6 的代價。',
  },
  {
    id:'branch-turn-ace-trips',title:'同一手 6❤️5❤️，轉牌成三條反而要打？',
    aim:'找出大盲過牌後的兩對，再用踢腳判斷三條該收多大。',
    ...scene(small,'三條踢腳',trips,flush,pair,red,flop,price),
    holding:'6h5h',
    intro:'30bb，BTN 拿 6❤️5❤️ 開到 2.1bb，BB 跟。翻牌 A❤️6🔷4❤️，大盲過牌，你打 3.15bb，他跟。這次轉 6☘️，底池 12bb，大盲又過給你。',
    question:'剛才成同花都常常過，現在三條的第二張踢腳只有 5，還想打第二注嗎？',
    feedback:'現在 BTN 有 98.2% 打 3.95bb。兩次都是大盲先過牌，但他在 6☘️ 上只過了約 15%。先重新認識這批牌。',
    sections:[
      {title:'攤牌權益只增加一點，下注卻從偶爾變成每次',followCombo:small,paragraphs:[
        '2❤️ 上，大盲過牌給你，6❤️5❤️ 有 90.8% 權益。換成 6☘️，還是他先過，權益升到約 92.6%。兩張轉牌的權益差不到 2%，下注頻率卻差很多。',
        '把兩次拿去打 3.95bb 和過牌比較。在 2❤️ 上打，少約 0.011bb。在 6☘️ 上打，從過牌的 18.1366bb 升到 18.4123bb，多約 0.276bb。現在更值得擔心的是錯過價值下注的機會。',
        '還有一個容易忽略的地方。大盲在 6☘️ 過牌後，範圍整體權益接近 58%，甚至略高於他還沒做決定的時候。看到他少過牌，不能直接當他過了就弱。',
      ],chart:chart('BTN 拿 6❤️5❤️，兩張轉牌各怎麼分配？',()=>[flush,trips].flatMap(id=>[
        [card(id)+' 過牌',rate(id,small,'X')],[card(id)+' 打 3.95',rate(id,small,'R3.95')],
      ]),'只列過牌和打 3.95bb，剩下是其他尺寸。同一手三條值得收費，和能不能拿整個範圍去壓對方，是兩個問題。',['call','raise','call','raise'])},
      {title:'比你差的牌裡，還有多少組拿著兩對？',paragraphs:[
        '先算大盲跟完翻牌、又在轉牌過牌的牌。排除你手裡的 6❤️ 和 5❤️，每手乘上實際走到這裡的權重，一共約 41.22 組。其中拿 A 沒拿 6 的有 7.41 組，拿 4 又沒有 A 和 6 的有 14.76 組。',
        'A♠️7☘️ 的最佳五張是兩對 A 和 6 帶 7。K☘️4☘️ 則是兩對 6 和 4 帶 K。這兩類加起來已經超過一半，都能贏你沒配對的高牌，也都輸給你的三條。',
        '桌上兩張 6，你手上又一張，大盲若有 6，只剩 6♠️。所有帶這張牌的過牌加起來約 2.92 組。兩對的數量是它的七倍多。',
      ],chart:chart('BTN 拿 6❤️5❤️，BB 過牌中幾類值得留意的牌',checkedPairs,
        '圖上另外挑出兩張紅心、沒配上 A、6、4 的聽牌。其餘未配對的牌沒有列入。這些是能拿到的組數，要不要跟還得看價格。',null,' 組')},
      {title:'如果過牌，哪一手最想免費看河牌？',paragraphs:[
        'K☘️4☘️ 對你沒有出路。連河牌再來一張 4，他做成 4 帶 6 的葫蘆，你也有更大的 6 帶 4。若能趁他現在還願意拿兩對抓詐時下注拿價值，就不用擔心河牌發紅心把他嚇走。',
        'A♠️7☘️ 還有兩張 A 可以翻盤。K❤️Q❤️ 看起來連一張都沒配到，卻比這兩手都需要防。你也有同花聽牌，但他每次成花都比你大。',
        '先把四張公共牌和四張底牌攤開。A❤️、4❤️、6❤️、5❤️、K❤️、Q❤️ 都看得見，剩下七張。發任何一張都不會讓你湊成葫蘆。假如這一注能打掉他，省下的就是這七張河牌。',
      ],chart:chart('BTN 拿 6❤️5❤️，對上 BB 各手能拿多少底池？',()=>duel(trips,small,['Kc4c','As7c','KhQh','Kd6s','6s4s']),
        '若對手換成 K🔷6♠️，現在是你要追踢腳。若他已經拿 6♠️4♠️ 做成葫蘆，再來一張紅心讓你成花也沒用。')},
      {title:'讓雙方都沒有同花聽牌，單看踢腳的影響',paragraphs:[
        '把 BTN 改成 6♠️5♠️，大盲固定拿 Q🔷6❤️。兩人都拿三條 6 配一張 A。你的 5 贏不了他的 Q，只能等三張 5 做葫蘆。河牌來 A、4 或 K 則平分，共十張。三張全贏加上十張各拿一半，44 張河牌折合只拿八份。',
        '同樣對上 Q🔷6❤️，BTN 換成 K♠️6♠️。現在只輸給三張 Q，遇到 A 和 4 平分，折合拿到 38 份。65 想向兩對拿價值，換成 K6，還希望對手拿 Q6 這類踢腳較差的三條跟注。',
        '所以 6♠️5♠️ 有 97.1% 打 3.95bb，K♠️6♠️ 則常加大到 6.6bb。兩個尺寸對 K♠️6♠️ 的 EV 相差約 0.054bb。這是整個範圍對抗後的結果，一手 Q6 可以說明差在哪裡，不能代表大盲會怎麼跟。',
      ],chart:chart('轉 6☘️，兩手三條各用哪個尺寸？',()=>['6s5s','Ks6s'].flatMap(h=>[
        [boardText(h)+' 打 3.95',rate(trips,h,'R3.95')],[boardText(h)+' 打 6.6',rate(trips,h,'R6.6')],
      ]),'先把一張確實會過牌的 Q🔷6❤️ 放進對方手裡。自己的踢腳越過那張 Q，才看得出下注對象多了誰。','raise'),
        riverStudy:{board:nodes[trips].board,seats:['BTN','BB'],hands:[['6s5s','Ks6s'],['Qd6h','6h2h','KhQh']],initial:'5d'}},
      {title:'那麼，葫蘆應該每手打更大嗎？',paragraphs:[
        '4♠️4☘️ 卻過了約 77%。公共牌已經有一張 4，手裡再拿走兩張，大盲那些拿 4、沒有 A 和 6 的牌，從剛才約 14.76 組剩不到五組。另一頭，過牌範圍能有的 6 從不到三組增到接近六組。',
        '拿 4♠️4☘️，打 3.95bb 比過牌只多約 0.010bb，分頻可能受收斂影響。換成 6♠️4♠️，同樣叫葫蘆，卻接近每次下注。實戰別把牌力愈強就打愈大的規則一路用到底。',
      ],chart:chart('同一個過牌，BTN 的三條和葫蘆各有多常下注？',()=>byHand([small,'As6h','4s4c','6s4s'],h=>bet(trips,h)),
        '44 擋掉很多原本能收小注的手，也留下更多可能在河牌主動下注的三條。兩種效果都在，單憑轉牌資料無法指定哪一手會在河牌打。','raise')},
      {title:'把那一手 Q6 換回大盲所有的三條',paragraphs:[
        '剛才固定大盲拿 Q🔷6❤️。現在把所有轉牌過牌的三條放回來，兩對另外算。這樣就能分清楚，加大下注最有機會多獲利的是哪一邊。',
        '面對兩對，兩手三條都能分到約 98% 的底池。面對其他三條，6♠️5♠️ 只能分到約 19%，K♠️6♠️ 卻能拿到 71%。原本你很怕他跟的那一批牌，現在有些反而是你最想收費的對象。',
        '也有例外。試著讓 6♠️5♠️ 對 6❤️2❤️。雖然你踢腳比較好，卻只有六張河牌能獨贏，還有 27 張平分。比方說河牌是 Q🔷，兩家都用三條 6 加 A、Q，自己的小踢腳都用不到。對手還能補花，你連一半底池都拿不到。',
        '所以拿三條要決定打多大，別只問對方有沒有更多三條。找出他的第二張牌，看看河牌會不會平分，還有誰能多靠一門花獨贏。',
      ],chart:chart('轉牌過牌後，BTN 的三條對上 BB 的哪一群？',()=>['6s5s','Ks6s'].flatMap(h=>[
        [boardText(h)+' 對兩對',versusChecked(trips,h,2)],[boardText(h)+' 對三條',versusChecked(trips,h,3)]
      ]),'這裡先按 BB 目前的牌力分組，再看各組能分到的底池。已經是葫蘆的 64、44 等牌不在兩組裡。')},
    ],
    rule:'公共牌配對時，先數對手能留下的兩對，再把三條按踢腳拆開。對兩對能收、對三條也能收，能承受的價格就有差。',
    transfer:'如果大盲實戰從不在 6☘️ 主動打那 2.4bb，他過牌後還是圖上的分布嗎？',
    resolution:'他原本先打的強 6、弱 4 和聽牌現在都留在過牌裡。先重新估一次哪些會跟小注，再決定要不要把三條加大。',
  },
  {
    id:'branch-turn-ace-check',title:'底池有 5.7bb，同花順過牌怎麼只值 5.03bb？',
    aim:'用一手不可能輸的牌，辨別極少發生的路線還能讀出哪些策略。',
    ...scene(wheel,'到達權重',...free,flop),
    focusByNode:{[flop]:'KJs'},
    holding:'5h3h',
    intro:'8 人桌 30bb，BTN 開到 2.1bb，你在 BB 拿 5❤️3❤️ 跟。翻牌 A❤️6🔷4❤️，你過牌，這次 BTN 也過。底池維持在 5.7bb，轉牌 2❤️，換你先動。',
    question:'手裡是 A 到 5 的同花順。逐手表顯示過牌約值 5.03bb，連原本的底池都不到。問題出在哪裡？',
    feedback:'先把對方還可能有的底牌攤開。確認每一張河牌都贏之後，再往回查 BTN 用多少牌走到這裡。',
    sections:[
      {title:'這次大盲還能做決定，BTN 的資料要分開看',followCombo:wheel,paragraphs:[
        '前面幾手都在翻牌放進過 3.15bb，現在這筆錢沒進去。大盲也沒被迫棄牌一半的牌。就算轉牌同樣是 2❤️，兩家手裡都可能拿著之前很少看到的牌。',
        '翻牌雙過後，轉 2❤️ 大盲整體約三成主動下注，轉 6☘️ 則接近四成。這兩筆都是大盲在轉牌第一個動作，輪到 BTN 前還隔著一次大盲的選擇。',
        '這時最容易有個誤會。既然大盲可以點開逐手，看完他過牌，應該也能指定 BTN 拿 6❤️5❤️ 怎麼補打吧？先查這手有沒有過翻牌。',
      ],chart:chart('翻牌雙過後，BB 的轉牌下注頻率',()=>free.map(id=>[card(id),lead(id)]),
        '圖上的分母只包括已經雙過的牌。想知道這條路在牌桌上多常出現，還要往前查翻牌。','raise')},
      {title:'把 BTN 的牌倒回翻牌，找最常過牌的一手',paragraphs:[
        '大盲過牌，BTN 在整個 A❤️6🔷4❤️ 翻牌只過了 0.0236%。假設從這個決定開始重來一萬次，平均才過兩次多。光是打 3.15bb 就有約 2,851 次。',
        'BTN 拿 6❤️5❤️ 時，翻牌過牌那一欄是零。換成 K☘️J☘️，翻前全頻開池，翻牌有 0.2% 過牌，已經跟 K♠️J♠️ 並列能把最多權重帶到雙過後的手牌。',
        '單看 K☘️J☘️，過牌 EV 和打 1.9bb 只差不到 0.01bb。對這種小差距不需要背分頻。現在重要的是它真的只留了千分之二給過牌這條路。',
      ],chart:chart('回到翻牌，BTN 拿 K☘️J☘️ 的行動 EV',()=>[
        ['過牌','X'],['打 1.15','R1.15'],['打 1.9','R1.9'],['打 3.15','R3.15'],
      ].map(([label,code])=>[label,round(ev(flop,'KcJc',code),3)]),
        '6❤️5❤️ 和 K☘️J☘️ 要分開。前者在這份翻牌解沒有選過牌，後者有走到這裡，只是非常少。',['call','raise','raise','raise'],'bb')},
      {title:'轉 2❤️ 還找得到 134 手，為何一手策略都看不到？',paragraphs:[
        '把一組特定花色的手牌算成 1。若它翻前每次都開，翻牌每千次過兩次，那麼一路走到轉牌的權重就是 0.002 組。逐手策略的顯示門檻是每組至少 0.005。',
        '轉 2❤️，BTN 還有 134 種實體組合帶著正權重，合計約 0.134 組。轉 6☘️ 剩 132 種，合計約 0.132 組。就算把最重的那一手挑出來，兩張牌上也都只到 0.002。',
        '門檻是逐手檢查。不能先把兩手 KJs 合併，再拿它們替某一種花色回答。更不能把看不到的轉牌下注頻率填成零，推論 BTN 拿任何牌都會再過一次。',
      ],chart:chart('BTN 單手最大到達權重，占原來一組的比例',()=>[
        ...free.map(id=>[card(id)+' 最大',pct(Math.max(...player(id,'BTN').rows.map(r=>r.reach)))]),['顯示門檻',.5],
      ],'這裡的 0.2% 是一手牌原來那一組還剩多少，和它占轉牌範圍多少是不同的分母。')},
      {title:'那 BTN 的五成多權益從哪裡來？',paragraphs:[
        '如果只問最後攤牌能分到多少底池，就不必知道 BTN 待會打多少。把還有正權重的每一手，和大盲所有不撞牌的手配在一起，按兩家走到這裡的機會加權，再把總和換算成百分比。',
        '例如 K☘️J☘️ 在 2❤️ 約占 BTN 目前範圍的 1.48%，本身攤牌權益約 43.7%。以剛才的 0.002 組來說，所有牌都只剩下一點點，這一手在其中占的比重反而不小。',
        '轉 6☘️，這手的權益升到約 57.1%。這兩個數字描述的都是大盲尚未行動時的對抗。如果大盲先過，還得換成他願意過牌的範圍，才能回答下一個問題。',
      ],chart:chart('已經雙過，BB 還沒行動時兩家各能分到多少？',()=>free.flatMap(id=>['BTN','BB'].map(pos=>[
        card(id)+' '+pos,pct(player(id,pos).equity),
      ])),'把每一手的到達權重都縮成原來一半，相對比例不變，平均權益也不變。所以一條路極少發生，仍然可以有完整的兩家權益。')},
      {title:'最後用同花順檢查 EV 能不能照著學',paragraphs:[
        '你拿 5❤️3❤️，轉 2❤️。剛才的 134 種手牌裡有七種會用到你的 5❤️ 或 3❤️，扣掉以後剩 127 種。對每手各跑完 44 張河牌，5,588 種結果全部由你獨拿。',
        '現在先過牌；之後對手每次下注，你都跟注。最差是對方一個籌碼都沒再放，仍然能收回桌上 5.7bb。這是你可以自己做到的下限。可是表上過牌只值約 5.03bb，全下列出 17.28bb，卻完全沒選。',
        '這個落差已經超過四捨五入能解釋的程度。翻牌幾乎走不到這裡，後續策略可能沒充分收斂。單從表格無法確定成因，也沒有理由挑最高的數字，得出實戰一定全下。',
        '用下圖試著把 5❤️3❤️ 換成 6❤️5❤️。對手若是 8❤️7❤️，這手小花只剩一張 3❤️ 能贏。拿同花順時，光是不可能輸就能看出 5.03bb 比下限少了約 0.67bb。換成小同花，對手有可能只拿更大的同花繼續，就不能沿用這個算法。',
      ],chart:chart('雙過轉 2❤️，5❤️3❤️ 的 EV 哪裡不合理？',()=>[
        ['過牌','X'],['打 1.15','R1.15'],['打 7.1','R7.1'],['全下','RAI'],
      ].map(([label,code])=>[label,round(ev(free[0],wheel,code),3)]),
        '先過再跟能保住 5.7bb。圖上連這個下限都有兩個動作達不到。實戰遇到常過翻牌的對手，先觀察他會過哪些 A 和同花聽牌，再估哪一群願意跟注。',['call','raise','raise','jam'],'bb'),
        riverStudy:{board:nodes[free[0]].board,seats:['BB','BTN'],hands:[['5h3h','6h5h'],['8h7h','9s9c','KcJc']],initial:'8d'}},
    ],
    rule:'先分清楚沒有走到、偶爾走到卻低於門檻、真的有逐手策略這三種情況。遇到不合理的 EV，先用一條自己能執行的打法驗算下限。',
    transfer:'同樣轉 2❤️，若翻牌是 BTN 打 3.15bb、大盲跟，現在可以回頭學 BTN 拿 6❤️5❤️ 的選擇嗎？',
    resolution:'可以。這手翻牌用了 26.6% 打該尺寸，大盲在轉牌過牌之後，能查到 BTN 如何在下注和過牌間分配。',
  },
];
