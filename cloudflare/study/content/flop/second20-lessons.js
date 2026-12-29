import {reportExample} from './short-report-study.js';
import nodes from '../../data.js';
import reports from '../../matchups.json' with {type:'json'};
import {lookup} from '../../matchups.js';
import {distribution} from '../../report-outliers.js';
import {classSize,classes} from '../../hand-classes.js';
import {comboWeight,rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';

const first='UTG',second='UTG+1',openers=[first,second];
const opening=o=>'c20-'+o;
const caller=(seat,o=second)=>'d20-'+o+'-'+seat+'-3';
const reraiser=(seat,o=second)=>nodes[caller(seat,o)].parent;
const spot=(defender,role,family)=>({depth:20,pot:'3bet',opener:second,defender,role,family,spread:'matched'});
const report=(seat,o=second)=>lookup(reports,20,'3bet',o,seat);
const sample=(m,o=second,mark=m.spread)=>distribution(report(m.defender,o),m.role,m.family,mark);
const larger=g=>round(g.bet-g.small);
const round=(n,d=2)=>+n.toFixed(d);
const aces=spot('LJ','oop','aceWet'),menu=spot('HJ','ip','broad'),fives=spot('CO','ip','jack');
const late=['CO','BTN'],straights=spot('BTN','oop','run'),hearts=spot('SB','oop','mono');
const kings=spot('BB','oop','gap2');
const suitedAces=['AQs','AJs','ATs'],bigPairs=['AA','KK','QQ'];

// Every selected class has raw detail. A suit-specific comparison keeps
// exactly the stated number of suits for each class, before the other hand.
function weight(id,code,hands,live){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return hands.reduce((sum,h)=>{
    const part=comboWeight(h,n.hands[h],i);
    return sum+(live===undefined?part:part*live/classSize(h));
  },0);
}
const kept=(seat,o,hands,live)=>round(weight(caller(seat,o),'C',hands,live),3);
function raised(seat,o,hands=classes){
  const id=reraiser(seat,o);
  const {code}=nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R'));
  return weight(id,code,hands);
}
const raiseShare=(seat,o,hands)=>round(100*raised(seat,o,hands)/raised(seat,o));
const both=(seat,o)=>[caller(seat,o),reraiser(seat,o)];

function lesson(slug,matchup,focus,{tags,extra,...body}){
  return {
    id:'second20-'+slug,matchup,focus,
    tags:['Chip EV','20bb','3bet',second,matchup.defender,...tags],
    nodeIds:[...both(matchup.defender,second),...extra],...reportExample(matchup,body)
  };
}

export const second20Lessons=[
  lesson('aces',aces,'AJs',{
    title:'換 UTG+1 開得更寬，怎麼反而少了頂對加同花聽牌？',
    tags:[first,'HJ','聽花面','領打','suited broadway'],
    extra:[...both('LJ',first),...both('HJ',first),...both('HJ',second),...openers.map(opening)],
    lead:{board:'Ad7h6h',hero:'UTG+1'},
    intro:'20bb，UTG 棄牌，UTG+1 開到 2bb，LJ 加到 5bb，其餘人棄牌，UTG+1 跟。翻牌 A🔷7❤️6❤️。換成 UTG 開到 2bb，UTG+1 棄牌，還是由 LJ 3bet 到 5bb，UTG 跟注。同一張翻牌，UTG 和 UTG+1 誰比較常領打？',
    question:'UTG+1 多開的 A，到了這個翻牌能多中幾組頂對？',
    feedback:'先挑不同花 A9 來看。UTG+1 確實比 UTG 更常開這手牌，碰到 5bb 卻一樣都棄牌。反倒是原本兩家都一定會開的 AJs 和 ATs，有不少組合在下一步分開走了。',
    sections:[
      {title:'先把走不到翻牌的部分拿掉',paragraphs:[
        'UTG 開 2bb 約 17.23%，UTG+1 是 18.77%。兩家差了 1% 以上，拆開看，有幾手牌的差別很大。比方說 QJo，從不到一半會開，變成幾乎全開。A9o 也從三成左右加到五成半。',
        '假設複盤時只叫出開池範圍，看到 UTG+1 能多拿將近三組 A9o，就把這些牌當作 A high 上的頂對。少看這一步，就會高估願意跟注的弱 Ax 組數。面對 LJ 加到 5bb，兩個位置拿 QJo 和 A9o 全部棄牌。',
        '這時還要留意另一個出口。拿到一手好牌，面對 5bb 可能選擇直接全下。這些牌雖然沒有棄牌，也不會走進眼前這個 12.5bb 的翻牌底池。'
      ],chart:chart('輪到第一家入池時，各自開到 2bb 的頻率',()=>['QJo','A9o'].flatMap(h=>openers.map(o=>[o+' '+h,rate(opening(o),'R2',h)])),
        '兩個位置開池差很多的牌，可能在對上 3bet 後一起消失。要研究翻牌，應該從最後一次跟注往回找。','raise')},
      {title:'拿同花 AJ，兩家分別有幾組全下？',paragraphs:[
        'AJs 兩個位置都從四組開始。UTG 面對 LJ 的 5bb 全部跟，UTG+1 卻把 73% 拿去全下，只跟 27%，也就是 1.08 組。ATs 也從約四組跟注，降到一組半。兩手都沒有因為位置變了就開始棄牌。',
        'UTG+1 拿 AJs 全下和跟注的 EV 只差 0.001bb，還可能受收斂精度影響。不需要照著 73% 一次次分配到一模一樣。不過，如果把所有 AJs 和 ATs 都留下來，翻牌後自己拿到好踢腳又能同花聽牌的機會，就會比這份解多。',
        '把 AQs 一起算進來，這三種同花 A 加起來少了四組多。換成不同花 AQ、AJ，跟進來的組數反而小幅增加。兩個位置的 AK 不論花色，遇到 LJ 的 5bb 都直接全下。'
      ],chart:chart('面對 LJ，開池方跟進來的兩群 A',()=>[
        ...openers.map(o=>[o+' 同花',kept('LJ',o,suitedAces)]),
        ...openers.map(o=>[o+' 不同花',kept('LJ',o,['AQo','AJo'])])],
        '同花這一組合計 AQ、AJ、AT。不同花 AT 兩家都沒跟，只剩 AQ 和 AJ。把花色混在一起，就看不到兩群牌在往相反方向移動。','call',' 組')},
      {title:'現在把兩張紅心發出來',paragraphs:[
        '在 A🔷7❤️6❤️ 上，A❤️J❤️ 和 A♠️J♠️ 都是頂對 J 踢腳。碰到 LJ 的 KK，兩手現在都領先。換成碰到 AA，前一手多了補到最大同花的機會。碰到 K❤️T❤️，前一手還能讓對方補到同花卻拿不到底池。',
        '只看 AQs、AJs、ATs，每手有四種花色，能在這張牌面同時拿頂對和最大同花聽牌的只有紅心那一種。用剛剛的組數除以四，UTG 有 2.11 組，UTG+1 只剩 0.95 組。這裡沒有把其他較低踢腳的 A 算進來。',
        '把 3bet 的人換成 HJ，一樣是 5bb。再算一次相同的三手，兩家卻只差 0.15 組。原來開池位置往後一格，不一定都會少掉同樣一群牌。'
      ],chart:chart('頂對加紅心同花聽牌，只看 AQ、AJ、AT',()=>['LJ','HJ'].flatMap(p=>openers.map(o=>[o+' 對 '+p,kept(p,o,suitedAces,1)])),
        '對 LJ，光是這三個踢腳就少了 1.16 組。對 HJ，UTG 自己原本就很少帶著 AJs 跟進來，換座後差距小得多。',null,' 組')},
      {title:'同一張 A76，領打真的少了嗎？',paragraphs:[
        '固定 A🔷7❤️6❤️。LJ 加注的兩局，UTG 領打約 74%，UTG+1 約 51%。改成 HJ 加注，領打率也下降，這次只差約 6.5%。兩組都是開池方先行，還沒有經過翻牌上的任何過牌。',
        '拿 A❤️J❤️ 想打小，可以找 KK、QQ 或較差的 A。自己若被加注，還有同花聽牌的機會。拿 A♠️J♠️，既沒有同樣的聽牌，也沒擋到對手的 A❤️9❤️。LJ 面對 UTG+1 時，確實會用全部 A9s 加到 5bb。',
        '這樣對照，是為了找出哪些組合值得再查。換開池方時 LJ 的選牌也會改，光是 AJo 加到 5bb 的組數，就從 3.78 增到 5.7。不能把領打率的差距全歸給那幾組紅心。'
      ],chart:chart('A🔷7❤️6❤️，開池方的領打率',()=>['LJ','HJ'].flatMap(p=>openers.map(o=>[o+' 對 '+p,sample({...aces,defender:p},o).peer.bet])),
        '固定翻牌和翻前加注尺寸，換成 UTG+1 開池，對 LJ 的改變比對 HJ 大。比較時要把 3bet 的人也固定住。','raise')},
      {title:'把 6❤️ 換成 9❤️，再驗一次',paragraphs:[
        'A🔷9❤️7❤️ 上，剛才那三手紅心牌都還在，兩組對局的領打率卻都降了不少。這次 UTG 和 UTG+1 的 66 失去暗三條，面對 LJ 時兩家拿 99 又都在翻前全下，沒有另一批暗三條補進來。',
        '另一方面，LJ 的 A9s 雖然不再可能拿到紅心，剩下黑桃和梅花卻都變成兩對。這就是為什麼同一批頂對加同花聽牌，換一張低牌後，前面能贏誰、後面要追誰都得重新想一次。'
      ],chart:chart('A🔷9❤️7❤️，仍由開池方先行',()=>['LJ','HJ'].flatMap(p=>openers.map(o=>[o+' 對 '+p,sample({...aces,defender:p},o).item.bet])),
        '對 LJ 的差距仍然超過 20%，對 HJ 只差四個多。兩次方向一致，整體願意領打多少卻要看旁邊兩張牌。','raise')}
    ],
    transfer:'若翻成 A❤️7🔷6❤️，剛才的 0.95 組還算數嗎？',
    resolution:'A❤️ 已經在桌上，不會再有 A❤️J❤️ 這種頂對加兩張紅心的組合。現在可以往 K❤️Q❤️ 這類高張同花聽牌找。兩張紅心都在桌上，A 是哪個花色仍然很重要。',
    rule:'比較開池位置，先扣掉面對 3bet 棄牌和全下的部分。再看剩下的頂對裡，有幾手被加注後還有機會繼續。'
  }),
  lesson('menu',menu,'KK',{
    title:'HJ 多了一個平跟選項，3bet 減半，翻牌怎麼還是打九成？',
    tags:[first,'平跟','大對子','多高張'],extra:both('HJ',first),replayFrom:reraiser('HJ'),
    intro:'20bb，固定坐在 HJ，前面有人開到 2bb。對 UTG，HJ 加到 5bb 的比例約 3.5%。改成 UTG+1 開，卻只剩 1.6%。如果後面都棄牌，開池方跟注，翻牌又過給 HJ，留下來的範圍應該更敢下注嗎？',
    question:'拿掉一半的 3bet，先拿掉的是哪一半？',
    feedback:'先挑兩手最強的牌。HJ 的 AA 有七成多改成只跟 2bb，KK 卻還有三分之二繼續加到 5bb。即使兩桌的大對子合計占比很接近，中間的分配也可能不一樣。',
    sections:[
      {title:'開池尺寸沒變，HJ 能選的動作一樣嗎？',paragraphs:[
        '兩局都只有一個人入池。UTG 開池那一局，UTG+1 和 LJ 都棄牌。換成 UTG+1 開的時候，UTG 先棄牌，LJ 一樣棄牌。輪到 HJ，身後都還有 CO、BTN、SB、BB 四家，價格也沒變。',
        '有個條件卻不同。這套解面對 UTG 開池，HJ 只能棄牌、加到 5bb 或全下。換成 UTG+1 開，才開放 HJ 直接跟。平跟出現 4.67% 的頻率，直接全下也從約 4.93% 增加到 5.3%。',
        '所以即使加到 5bb 變少，HJ 整體還是多玩了幾手。實戰遇到幾乎不平跟的對手，還得問原本拿來跟的牌是改成加注，還是乾脆棄牌。'
      ],chart:chart('HJ 面對 2bb，哪些行動有開放',()=>[
        ...openers.map(o=>['對 '+o+' 加注',rate(reraiser('HJ',o),'R5')]),['對 UTG+1 跟',rate(reraiser('HJ'),'C')]],
        '這裡的加注只算到 5bb。對 UTG 的平跟沒有畫出來，因為這條分支沒有提供平跟，無法知道開放後會選多少。',['raise','raise','call'])},
      {title:'加到 5bb 的大對少了一半，占比也少一半嗎？',paragraphs:[
        '把 HJ 的 169 種牌各自乘上翻前加到 5bb 的頻率，再把組數加起來。對 UTG，HJ 大約用 46.54 組做這件事。對 UTG+1 剩下 21.68 組。這裡只看 HJ 自己的選牌，還沒指定對手底牌或公共牌。',
        '只數 AA、KK、QQ，兩桌從 17.19 組降到 7.8 組。除以剛才各自的總數，分別約 37% 和 36%。如果你是開池方，已經看到 HJ 加到 5bb，不能因為他只在少數時候加注，就斷定這一筆特別常是大對。',
        '數完占比，還要再問裡面是哪一種大對。比方說自己拿 AQ，對方是 QQ 還是 AA，翻出一張 A 的意義完全不同。'
      ],chart:chart('HJ 加到 5bb，全部手牌和其中的 QQ 以上',()=>[
        ...openers.map(o=>['對 '+o+' 全部',round(raised('HJ',o))]),
        ...openers.map(o=>['對 '+o+' 大對',round(raised('HJ',o,bigPairs))])],
        '兩張桌的分母都含 AA、KK、QQ。第二桌大對占比只少約 1%，因為其他牌也有很多改走平跟或全下。','raise',' 組')},
      {title:'把 AA 跟 KK 分開，差異才跑出來',paragraphs:[
        '對 UTG，HJ 的 AA 和 KK 各六組全部加到 5bb。對 UTG+1，AA 留下 1.62 組，KK 還有 4.05 組。放回新的 3bet 範圍，KK 已經是 AA 的兩倍半。',
        '為什麼 AA 可以多跟一點？只跟 2bb，後面四家還能加注，自己有機會再加注。若後面只跟，也沒有任何一張比 A 大的牌會掉下來。換成 KK，讓幾家便宜入池，低踢腳的 A 多看一張就有可能超車。這是兩手牌面對多人風險時不同的考量。',
        '回頭看 HJ 對 UTG+1 的原表，AA 和 KK 各自跟注與加到 5bb 的 EV 都打平到小數第三位。這能解釋為什麼兩條路可以並存，卻不能單憑頻率證明 AA 平跟就是在等後面夾擊。'
      ],chart:chart('只看 HJ 的 5bb 範圍，兩種大對各占多少',()=>['AA','KK'].flatMap(h=>openers.map(o=>[h+' 對 '+o,raiseShare('HJ',o,[h])])),
        '每一列都除以當桌 HJ 加到 5bb 的總組數。判斷 K high 牌面還有多少暗三條時，KK 從 12.89% 增至 18.68% 比總加注率更有用。')},
      {title:'翻牌打得一樣勤，卻把部分小注打大了',paragraphs:[
        '接著只看兩家單挑，開池方跟到 5bb 並在翻牌過牌。底池 12.5bb，HJ 還有 15bb。兩桌各自把 1,755 類翻牌按實際組合數加權，得到 HJ 的整體下注頻率，幾乎都是 92%。',
        '但把超過 40% 底池的下注單獨拉出來，比例從 8.08% 增加到 11.06%。這兩個數字的分母都包含 HJ 的過牌。若再縮到多高張這一家族，差距就從約 3% 拉到 6%。',
        '這些都是輪到 HJ 時的牌面平均。開池方在什麼翻牌更常過牌，會影響你實際上比較常見到哪張牌面，這裡沒有再用那個機率替翻牌加權。'
      ],chart:chart('過牌給 HJ，全翻牌的總下注和大注',()=>[false,true].flatMap(big=>openers.map(o=>{
        const g=report('HJ',o).ip.groups.all;
        return [o+(big?' 大注':' 總下注'),big?larger(g):g.bet];
      })),'大注已經算在總下注裡。看總頻率覺得自己兩桌都會打，真正在牌桌上要多做的決定卻是哪些牌值得打大。','raise')},
      {title:'HJ 拿 KK，頂暗三條跟超對各想向誰拿價值？',paragraphs:[
        '固定 UTG+1 跟注。K❤️Q❤️6🔷 上，UTG+1 的 KQs 有三組，KQo 還有六種搭配乘上 35%，合計約 5.1 組頂兩對。但 HJ 如果拿 K♠️K☘️，就只剩 K🔷 能配 Q，合計縮成 1.7 組。這是只扣公共牌和底牌，還沒算 UTG+1 怎麼過牌。',
        '原本最想找來跟注的牌一下少了三分之二。好在 UTG+1 還會用接近四組 JTs 跟到這裡，補 A 或 9 都能成順。換成 Q❤️T❤️6🔷，JTs 只中一對 T，KQ 則從兩對退回頂對。KK 雖然也只剩超對，仍然可以從這些一對找價值。',
        '報表給的是所有 HJ 手牌。兩面勝率只差 0.65%，超過 40% 底池的下注頻率卻差了約 26%。拿 KK 想像對手能怎麼跟，有助於分辨兩個牌面的不同，並沒有給出 KK 這一手的下注頻率。'
      ],chart:chart('UTG+1 過牌後，HJ 在兩個多高張翻牌下注',()=>{
        const {peer:k,item:q}=sample(menu);
        return [['KQ6 下注',k.bet],['QT6 下注',q.bet],['KQ6 大注',larger(k)],['QT6 大注',larger(q)]];
      },'QT6 接近全範圍下注，分到小注和大注的部分卻各接近一半。頻率高，並不保證用一個小尺寸就很接近原解。','raise')}
    ],
    transfer:'如果對手一律把 AA 加到 5bb，其他牌都照舊呢？',
    resolution:'把原本平跟的 4.38 組 AA 加回去，新的分母變成 26.06 組。六組 AA 就會占約 23%。這是只改一手牌的試算，拿 AQ 面對這種對手時，就值得先重估頂對能向哪些較弱的牌拿價值。',
    rule:'比較兩個 3bet 範圍，先確認平跟是否可選。再看大對占比和裡面的 AA、KK，最後把翻牌下注拆成尺寸。'
  }),
  lesson('fives',fives,'55',{
    title:'55 只開一半，跟完 3bet 以後還有幾組暗三條？',
    tags:[first,'LJ','HJ','BTN','SB','BB','三連','小對子'],
    extra:[opening(first),opening(second),...both('LJ'),caller('BTN'),caller('SB'),caller('BB'),
      ...both('HJ',first),...both('HJ',second)],
    lead:{board:'Jh8d5c',hero:'UTG+1'},
    intro:'20bb，UTG+1 拿 55 開到 2bb，CO 加到 5bb，後面都棄牌。UTG+1 跟，翻牌 J❤️8🔷5☘️。如果中間那張改成 6🔷，UTG+1 多了一批暗三條。過牌給 CO，怎麼反而更常看到對方下注？',
    question:'想到口袋對翻出一張 5，腦中先放三組 55，會多算多少？',
    feedback:'剩下三種花色搭配沒錯。可是 55 只有約一半會開，後面那個 100% 跟注，是已經開池以後才做的決定。這個翻牌上 55 真正留下來的權重不到一組半。',
    sections:[
      {title:'開池和跟注要分兩步看',paragraphs:[
        'UTG 的 55 不開，UTG+1 則接近一半開到 2bb。想留下來看翻牌的理由很直覺，小對子有時候能直接拿下盲注，遇到平跟還有中暗三條的機會。',
        '另一邊的成本來自後面好幾家都可以全下。小對子不像 A5s 能擋掉部分 AA、AK，遇到大對時又常常只能靠兩張 5 追。UTG+1 的 55 在原表裡開池和棄牌的 EV 到小數第三位相同，直接全下則少 0.203bb。',
        '因此拿到 55 要不要入池，跟已經放了 2bb、再補 3bb 要不要跟，成本和對手範圍都不一樣。開池後遇到再加注每次都跟，不代表一開始也該每次開池。'
      ],chart:chart('面對全桌未入池，55 開到 2bb 的頻率',()=>openers.map(o=>[o,rate(opening(o),'R2','55')]),
        '往後移一席，55 才進入開池範圍。這個差異會一路跟到翻牌，除非它先在面對 3bet 時被棄牌。','raise')},
      {title:'面對 5bb 全部跟注，換成 6bb 卻全部棄牌',paragraphs:[
        'UTG+1 開完，LJ、HJ、CO 或 BTN 加到 5bb，其餘玩家棄牌。這四條線的 55 全部跟。到達這個決定的原始權重是 2.916 組。開池表的 48.5% 乘六約 2.91 組，顯示精度略有差別，後面直接用每條線的到達權重。',
        '小盲加到 5.5bb，55 跟約三分之一，剩下約一組。大盲加到 6bb，55 則全部棄牌。前一筆跟注比棄牌多 0.002bb，幾乎沒有差別，後一筆如果跟卻要少 0.156bb。',
        '兩盲加注被跟，UTG+1 翻後都有位置。後手行動可以選擇過牌多看一張，但每次跟注要投入多少籌碼、對手挑哪些大對加注也都不同。這份對照把多項因素一起改了，無法只歸因於多補半個盲注。'
      ],chart:chart('UTG+1 拿 55，翻前跟完的組數',()=>[
        ['LJ 到 5bb',kept('LJ',second,['55'])],['SB 到 5.5bb',kept('SB',second,['55'])],['BB 到 6bb',kept('BB',second,['55'])]],
        '圖裡的 LJ 可以換成 HJ、CO 或 BTN，55 都剩 2.916 組。這是四個分開的單挑情境，組數不能相加。','call',' 組')},
      {title:'J85 上的 55，跟 J65 上有什麼不同？',paragraphs:[
        '兩邊的 55 都剩 1.458 組，JJ 都是 0.24 組。改變的是中間那張。88 面對 CO 有 81% 直接全下，看到一張 8 的時候，只剩 0.57 組暗三條。66 則全部跟，能中暗三條的有整整三組。',
        '從 J❤️8🔷5☘️ 換到 J❤️6🔷5☘️，UTG+1 的暗三條因此從約 2.27 組增加到 4.70 組。可是 CO 自己也會用一小部分 66 加到 5bb，88 卻不會。更重要的是，這批暗三條接下來有多少會過牌給 CO？',
        'UTG+1 在 J65 比 J85 更常主動下注。報表看得出留給 CO 行動的次數變少，卻看不出這些領打裡有多少是暗三條。組數算到翻牌出來，只是第一步。'
      ],chart:chart('先看 UTG+1 領打，再看過牌給 CO 後的下注頻率',()=>{
        const {peer:a,item:b}=sample(fives);
        return [['J85 領打',round(a.other)],['J65 領打',round(b.other)],['J85 過給 CO',a.bet],['J65 過給 CO',b.bet]];
      },'後兩列只算 UTG+1 過牌後 CO 怎麼打。換成 6，UTG+1 能有的暗三條增加，CO 卻在輪到自己時更常下注。','raise')},
      {title:'換到 654，先數順子，再數暗三條',paragraphs:[
        '把加到 5bb 的人換成 LJ。6❤️5🔷4☘️ 已經能排出三種順子。拿 87 能做 8 高，73 是 7 高，32 是 6 高。不過，UTG+1 不會用這些牌開池，LJ 也沒有拿來加到 5bb。',
        '輪到暗三條。UTG+1 不開 44，66 留下接近六組，55 則不到三組。桌面各出現一張 6 和一張 5，兩手都只剩一半的實體搭配。UTG+1 因此約有三組 66、一組半 55，LJ 兩手都沒有。',
        '如果站在 LJ 的角度拿 AA，現在落後的還有 65、64、54 這些兩對嗎？回頭看開池表，這幾手也沒開。桌面看起來很容易被打中，真的能在翻牌領先 AA 的牌，反而集中在剛才那一小群。',
        '把三連張再往下移一格到 543，理論上 A2s 就能做成最小順。可是這桌 UTG+1 沒有開 A2s，LJ 也沒有用它加到 5bb。兩家在這條線上都拿不到這手順子。'
      ],chart:chart('6❤️5🔷4☘️，先不管翻牌怎麼行動',()=>[
        ['UTG+1 66',kept('LJ',second,['66'],3)],['UTG+1 55',kept('LJ',second,['55'],3)],
        ['LJ 66',raised('LJ',second,['66'])/2],['LJ 55',raised('LJ',second,['55'])/2]],
        '想像 UTG+1 每次都會開 55，就會把 1.458 組看成三組。這個誤差已經超過一組半，足以改變你對強牌數量的估計。',null,' 組')},
      {title:'先固定 HJ，看多了 55 以後怎麼打',paragraphs:[
        '要檢查「多一批暗三條就該少下注」，找同樣加到 5bb 的 HJ 來比較。UTG 和 UTG+1 跟完，在同一張 6❤️5🔷4☘️ 過牌給 HJ。兩次 HJ 都超過 99% 下注，改變的是押多少。',
        '對 UTG 幾乎看不到超過 40% 底池的下注，換成 UTG+1 卻超過 17%。這裡不能說因為多了 55 所以應該打大。除了 55，UTG 跟進來的 88 有六組，UTG+1 只剩 3.12 組。HJ 自己能不能先平跟開池也一起變了。',
        '想像 HJ 拿 KK，讓 88、77 或一張 A 加卡順的牌跟注，跟避免撞上 55，是同一筆下注要一起權衡的兩件事。只比較最強那四、五組，會漏掉很多目前領先、下一張卻可能追過來的牌。'
      ],chart:chart('6❤️5🔷4☘️ 過牌給 HJ，下注和其中的大注',()=>{
        const high=openers.map(o=>sample(spot('HJ','ip','run'),o,'high').item);
        return [['對 UTG 下注',high[0].bet],['對 UTG+1 下注',high[1].bet],
          ['對 UTG 大注',larger(high[0])],['對 UTG+1 大注',larger(high[1])]];
      },'只比較輪到 HJ 的時候。兩張牌桌上的過牌率不同，這裡沒有把 UTG 或 UTG+1 先領打的情況也算進來。','raise')},
      {title:'同一組 55 還在，把 6 換成 3 呢？',paragraphs:[
        '回到 LJ，改成 5🔷4☘️3❤️。UTG+1 的 55 仍有約一組半，66 卻從暗三條變成超對加雙頭順，補到 2 或 7 都能成順。77 原本在 654 上補 3 或 8 都可以，現在只剩一張 6 能接起來。',
        '換到這個翻牌，UTG+1 的 A5s 變成頂對，補 2 也能成順。LJ 拿 AA 想向較弱的頂對拿價值，自己兩張 A 會先擋掉一部分 A5s。拿 KK 則沒有這個問題，卻多了對手轉牌中 A 超車的風險。',
        '數據裡，LJ 在 654 幾乎只打小注。到 543，小注降到五成左右，有三成多打超過 40% 底池，還有將近兩成過牌。兩面都有 55，中等牌能不能邊跟邊追，差別卻很大。'
      ],chart:chart('UTG+1 過牌給 LJ，同樣三連、不同尺寸',()=>{
        const {peer:a,item:b}=sample(spot('LJ','ip','run'));
        return [['654 小注',a.small],['543 小注',b.small],['654 大注',larger(a)],['543 大注',larger(b)]];
      },'小注指不超過 40% 底池。每 100 次輪到 LJ，543 比 654 少約 47 次小注，多約 29 次大注和 18 次過牌。','raise')}
    ],
    transfer:'看到 543，對方會不會拿 A2s 翻到最小順子？',
    resolution:'這桌 UTG+1 沒有開 A2s，LJ 也沒有用它加到 5bb。換其他位置或更深的籌碼時，要從這兩個決策重新查起。',
    rule:'小對子先看開池權重，再看面對那筆 3bet 有多少真的跟。最後，把沒有中暗三條的口袋對也放上桌，看看哪些已經有順子聽牌。'
  }),
  lesson('straights',straights,'JTs',{
    title:'從 987 變 876，最大順子多了，領打反而少了？',
    tags:['CO','三連','順子','兩對','領打'],extra:[...both('CO'),opening(second)],
    lead:{board:'9h8h7d',hero:'UTG+1'},
    intro:'20bb，UTG+1 開到 2bb，BTN 加到 5bb，兩盲棄牌，UTG+1 跟。先看 9❤️8❤️7🔷，再把 9❤️ 換成 6❤️。哪邊比較適合由 UTG+1 先下注？如果同樣的加注來自 CO 呢？',
    question:'如果兩面都是 UTG+1 才有最大順子，直接選順子較多的那一面領打，會發生什麼事？',
    feedback:'剛好會選反。把幾手翻出兩對以上的牌都算進來，還是會選反。這時候很值得往下看一層，拿到一對的牌能不能一起支撐下注。',
    sections:[
      {title:'哪些人真的用這個尺寸打到翻牌？',paragraphs:[
        '同樣遇到 UTG+1 開到 2bb，CO 跟 BTN 都可以平跟、加到 5bb 或直接全下。兩家拿 TT 都直接全下，拿 T9s 都沒加到 5bb。換成 UTG+1 面對他們加到 5bb，TT 和 T9s 卻都有很多跟注。',
        '接下來把兩種情境並排。兩個底池都是 12.5bb，後手各 15bb，UTG+1 都先行。這裡尤其要留意 BTN 加小只有約 0.08%。它可以幫忙檢查換個對手後，兩張翻牌的策略差異還在不在，實戰卻不會常碰到這條線。'
      ],chart:chart('面對 UTG+1 的 2bb，後位如何再加注',()=>['R5','RAI'].flatMap(code=>late.map(p=>[p+(code==='R5'?' 到 5bb':' 全下'),rate(reraiser(p),code)])),
        '加到 5bb 和全下要分開。兩家直接全下的頻率很接近，加到 5bb 的頻率卻差了十倍以上。',['raise','raise','jam','jam'])},
      {title:'同樣補 3bb，JTs 和 T9s 留下幾組？',paragraphs:[
        '9❤️8❤️7🔷 上要拿 JT 才是最大順子。UTG+1 面對 CO 加到 5bb，JTs 跟 69%，四種花色乘進去，留下 2.76 組。拿到 J❤️T❤️ 還有機會補成同花順，但在翻前那一步，跟注只比棄牌多 0.003bb。',
        '改看 8❤️7🔷6❤️。這次最大順子換成 T9，UTG+1 面對 CO 的 T9s 全部跟注，整整四組。CO 自己既沒拿 JTs 或 T9s 加到 5bb，也沒拿不同花的 JT、T9 這麼做。改看 BTN 也是一樣。'
      ],chart:chart('UTG+1 在兩面能拿到的最大順子',()=>['JTs','T9s'].flatMap(h=>late.map(p=>[p+' '+h,kept(p,second,[h])])),
        '對 CO 多了 1.24 組，對 BTN 約多 0.66 組。這裡兩個位置都看得到差距，方向也一樣。',null,' 組')},
      {title:'加上暗三條跟兩對，會把差距抵銷嗎？',paragraphs:[
        '先算對 CO。987 上，99 翻前已經全下，88 跟得少，翻牌剩 0.57 組。77 有三組。兩張紅心剛好把 9❤️8❤️ 擋掉，98s 還有另外三種花色可以中頂兩對。',
        '換到 876，88 和 77 完全沒變。66 多出三組暗三條，但原本的三組 98s 只剩一對 8 加雙頭順。UTG+1 沒有開 87s、86s、76s，沒有新的一批兩對補上來。多三組、少三組，彼此剛好抵銷。',
        '把這些牌跟剛才的最大順子相加，876 仍然比較多。這裡算的是先扣掉公共牌的單家組數，還沒指定 CO 的手牌，也沒有除以 UTG+1 其他牌剩下的總數。'
      ],chart:chart('UTG+1 的最大順子、暗三條和兩對合計',()=>[true,false].flatMap(high=>late.map(p=>{
        const sets=kept(p,second,high?['99','88','77']:['88','77','66'],3);
        const pairs=high?kept(p,second,['98s'],3):0;
        return [p+(high?' 987':' 876'),round(sets+pairs+kept(p,second,[high?'JTs':'T9s']))];
      })),'兩張翻牌的差，算到最後剛好等於剛才最大順子的差。可是 66 和 98s 兩手現在能做的事已經不同了。',null,' 組')},
      {title:'還沒成順的牌，有多少可以邊打邊追？',paragraphs:[
        '拿 TT 放上 987，現在是超對，轉牌再來一張 6 或 J 都能成順。對上 KK，即使沒補到剩下的兩張 T，還有其他路能贏。換到 876，能一張成順的只剩 9。原本在 987 可以靠一張 T 成順的 JJ，到了 876 也沒這個機會了。',
        '再想像 CO 拿 K♠️K☘️。987 上，UTG+1 用 TT 打大，KK 目前能贏，卻要顧慮對手還有 JT、98 和暗三條。如果換成 A♠️J☘️，擋住部分 JT，有機會補 T，卻連一對都沒有。這兩手都在 CO 的 5bb 範圍，面對壓力的理由很不同。',
        '反過來看也有例外。98s 到了 876 從兩對降級，多了順子聽牌，仍有機會贏下一個大底池。因此要找能跟強牌搭配下注的牌，不能只看 TT 這一手。'
      ],chart:chart('UTG+1 還有幾組這樣的超對？',()=>['TT','JJ'].flatMap(h=>late.map(p=>[p+' '+h,kept(p,second,[h])])),
        '對 BTN 還有七組多 TT、JJ，對 CO 只剩四組出頭。這批牌在兩張翻牌都還是超對，能多追哪幾張卻會改變。',null,' 組')},
      {title:'固定開池方，再把兩張翻牌各驗兩次',paragraphs:[
        '在 987 上，UTG+1 對 CO 和 BTN 都領打接近四成，而且幾乎都超過 40% 底池。改成 876，對 CO 只剩約 2%，對 BTN 約 12%。兩邊的三連張家族平均其實都在 9% 左右。',
        '這組對照能排除一個很誘人的簡化。即使自己獨有最大順子，手上又多了幾組，還是可能大部分都先過牌。報表沒有逐手的領打率，TT 和 JJ 的聽牌變化，是複盤時可以往下驗的方向。'
      ],chart:chart('兩張翻牌都由 UTG+1 先行，領打多少？',()=>['peer','item'].flatMap(key=>late.map(p=>[
        p+(key==='peer'?' 987':' 876'),sample({...straights,defender:p})[key].bet])),
        '若只能記一個差異，先記得 987 比同樣兩張紅心的 876 常領打。至於少到什麼程度，還得區分 CO 和 BTN。','raise')}
    ],
    transfer:'把 9❤️8❤️7🔷 換成 9🔷8❤️7❤️，98s 還有三組頂兩對嗎？',
    resolution:'方塊和紅心各擋住一組，剩黑桃、梅花兩組。順子仍然是 JT，兩對卻少了一組。即便同樣三連、兩張紅心，也要留意同花的是哪兩張。',
    rule:'排完最強的一端，再挑兩手自己會拿來打的中等牌。換一張公共牌以後，重新看它們領先誰、能補什麼，最後才決定要不要沿用原來的領打策略。'
  }),
  lesson('hearts',hearts,'AA',{
    title:'SB 在兩面都有 55% 勝率，哪一面卻要過六成？',
    tags:[first,'同花面','高張阻擋','超對'],extra:both('SB',first),replayFrom:reraiser('SB'),
    lead:{board:'Ah7h6h',hero:'SB'},
    intro:'20bb，UTG+1 開到 2bb，SB 加到 5.5bb，BB 棄牌，UTG+1 跟。底池 13bb，兩家各剩 14.5bb。現在 SB 拿 AA，喜歡翻出 A❤️7❤️6❤️ 中暗三條，還是 7❤️6❤️4❤️ 只有超對？',
    question:'如果 SB 的平均勝率在兩張翻牌只差 0.11%，下注多少會很接近嗎？',
    feedback:'7❤️6❤️4❤️ 幾乎每一手都打，A❤️7❤️6❤️ 卻有六成多過牌。要看出兩張翻牌的差別，可以先把 A❤️ 從桌上拿起來，想想有多少手牌可以把它拿回手裡。',
    sections:[
      {title:'第一個容易看錯的數字是 55%',paragraphs:[
        '先別急著選 AA 要打多少。報表的勝率，是兩家各自從走到這裡的完整範圍拿牌，直接把轉牌和河牌發完，平分底池時各拿一半。這個數字把拿著同花、暗三條、一對，甚至沒紅心又沒中對的牌都算在一起。',
        'SB 在兩面都略占優勢，下注卻差了將近 61%。差別大多在要不要打一筆小的。兩張翻牌，超過 40% 底池的下注頻率都不到 0.2%。',
        '這兩個例子是從同花面特別挑出來的。把這一家族每張翻牌按組合數加權，SB 平均下注約 91%。只記平均，最容易錯過 A❤️7❤️6❤️ 這一端。'
      ],chart:chart('SB 先行，兩張同花面的勝率與下注頻率',()=>{
        const {peer:a,item:b}=sample(hearts);
        return [['A76 勝率',a.eq],['764 勝率',b.eq],['A76 下注',a.bet],['764 下注',b.bet]];
      },'這是在同一筆 5.5bb 加注被跟以後比較。均值告訴你整個範圍大概能分到多少，沒有指出哪些手牌適合主動要錢。',[null,null,'raise','raise'])},
      {title:'A❤️ 在桌上，誰有最大的同花？',paragraphs:[
        'A❤️7❤️6❤️ 上，K❤️Q❤️ 是能拿到的最大同花。UTG+1 拿 KQs 開池後全部跟到 5.5bb，四種花色裡有一種正好是這手。換成 SB，KQs 有 97.5% 直接全下，其餘跟 2bb，一組都沒加到 5.5bb。',
        '往下一手看 K❤️J❤️。UTG+1 同樣有完整一組。SB 則把 KJs 的兩成加到 5.5bb，其他直接全下。也就是說，當 SB 拿到第二大的同花，對方仍然能有一整組最大同花嗎？',
        '不行。SB 手上的 K❤️ 已經把 K❤️Q❤️ 擋掉了。這是把範圍拿出來比較，和輪到自己拿著一手特定牌做決定，最容易混在一起的地方。'
      ],chart:chart('A❤️7❤️6❤️，先只扣公共牌的高同花組數',()=>['KQs','KJs'].flatMap(h=>[
        [second+' '+h.slice(0,2),kept('SB',second,[h],1)],['SB '+h.slice(0,2),round(raised('SB',second,[h])/4,3)]]),
        '拿 K❤️J❤️ 面對對方的高同花，K❤️ 有兩個作用。它讓自己成花，也讓對方所有帶 K❤️ 的同花消失。',null,' 組')},
      {title:'回到 AA，哪一半能擋住對手的高同花？',paragraphs:[
        'A❤️ 在桌上時，SB 的 AA 還有三種組合。翻前有 94% 加到 5.5bb，所以現在約剩 2.82 組頂暗三條。遇到成花能靠公共牌成對追葫蘆或四條，卻完全沒擋住對手的兩張紅心。',
        '換到 7❤️6❤️4❤️，六種 AA 都回來了。三種帶 A❤️，三種不帶。拿 A❤️A♠️，對方不會有 A❤️T❤️、A❤️9❤️ 這些高同花，自己還有機會在第四張紅心出現時反超 K❤️Q❤️。換成 A🔷A♠️，上面兩個條件就都沒了。',
        'UTG+1 自己把 AA 全部跟進來，發到 764 時也有三組帶 A❤️。即使 SB 有翻前主動權，對方還是可以用同一種牌繼續。'
      ],chart:chart('7❤️6❤️4❤️，把雙方 AA 依照有沒有 A❤️ 拆開',()=>[true,false].flatMap(has=>{
        const label=has?' 有紅心':' 無紅心';
        return [['SB'+label,round(raised('SB',second,['AA'])/2)],['UTG+1'+label,kept('SB',second,['AA'],3)]];
      }),'每一列先各看一家。若自己拿 A❤️A♠️，就不能同時把對手的三組帶 A❤️ 的 AA 留在他的範圍裡。',null,' 組')},
      {title:'沒中對的 A，能不能也跟著打小？',paragraphs:[
        'SB 的 5.5bb 裡還有幾手不同花 A。比方說 A9o，在 764 上都沒有中對。拿 A❤️9☘️，碰到不帶紅心的 TT，除了補 A，還能靠多一張紅心成花。若對方拿 K❤️Q❤️，補 A 已經沒用，仍然能追同花。',
        '拿 A☘️9❤️ 也有一張紅心，情況就沒那麼好。對方如果拿 T❤️T🔷，下一張紅心會讓兩家都成花，自己仍然輸。想靠小注讓兩張沒紅心的高牌棄掉，和被口袋對跟注以後還能不能反超，是兩個要分開想的問題。',
        '不同花 A 有十二種搭配，其中三種帶 A❤️。光是下面四手，SB 就有約 1.34 組帶 A❤️ 的高牌。把 A❤️ 放回桌面，這一整群都拿不到了，剩下的 A 則已經中頂對。'
      ],chart:chart('7❤️6❤️4❤️，SB 帶 A❤️ 的不同花高牌',()=>['AJo','ATo','A9o','A8o'].map(h=>[
        h,round(raised('SB',second,[h])/4,3)]),
        '一張紅心有多大，會改變被跟以後還有多少希望。這裡算的是能走到翻牌的組數，原表沒有逐手的下注頻率。',null,' 組')},
      {title:'把點數固定，只換 A 的花色',paragraphs:[
        '換回 A76，這次把 A❤️ 換成 A🔷。要有兩張紅心才同花聽牌，還沒有人已經成花。SB 的 AA 又可以有 A❤️，然而拿 A❤️A♠️ 只有一張紅心，得連續兩張紅心才做得成同花。',
        '固定 UTG+1 跟注，SB 在 A🔷7❤️6❤️ 的下注頻率接近原來的兩倍。若是 UTG 開池，一樣跟到 5.5bb，兩張紅心也比三張紅心常打，只是差距小得多。A 的花色同時改變兩家能有的成牌和聽牌，這份對照不能把差距全歸給 AA。'
      ],chart:chart('同樣 A76，SB 面對不同開池方先行',()=>['aceWet','mono'].flatMap(family=>openers.map(o=>[
        o+(family==='mono'?' 三紅心':' 兩紅心'),sample({...hearts,family},o,'low').item.bet])),
        '同樣是 A high，兩張紅心和三張紅心可以分開準備。換了開池位置，別把其中一桌多打的 30% 以上原封不動搬過去。','raise')}
    ],
    transfer:'7❤️6❤️4❤️ 上，SB 拿 A❤️A♠️ 就能排除對手所有同花嗎？',
    resolution:'只能排除用到 A❤️ 的那些。K❤️Q❤️ 和 K❤️J❤️ 都還在。即使範圍很常打小，碰到反擊還是要分清楚目前落後的牌和能追過它的轉牌。',
    rule:'三張同花先找出最高那張花色牌在哪裡。再把口袋對和高牌各拆成有它、沒它兩群，看看哪些牌有機會被更差的跟，哪些牌被跟還能追。'
  }),
  lesson('kings',kings,'KK',{
    title:'BB 拿 KK，擋掉一半順子，為什麼整體只打 7%？',
    tags:[first,'雙缺口','大對子','阻擋牌'],extra:both('BB',first),replayFrom:reraiser('BB'),
    lead:{board:'AhJdTh',hero:'BB'},holding:'KsKc',
    intro:'20bb，UTG+1 開到 2bb，棄牌到 BB。BB 拿 K♠️K☘️ 加到 6bb，UTG+1 跟。現在底池 13.5bb，手上還有 14bb。翻出 A❤️J🔷T❤️，兩張 K 幫了什麼忙？',
    question:'對手要有 KQ 才有順子，那自己擋掉兩張 K，是不是就可以放心打小了？',
    feedback:'這兩張 K 的確讓對方的順子少了一半。把牌面換成 A❤️K🔷T❤️，KK 連一組順子都擋不住，BB 整體卻反而多打了將近 55%。先把一手牌的阻擋效應，跟整個範圍有什麼牌可以下注分開看。',
    sections:[
      {title:'整組雙缺口平均打八成，AJT 是例外',paragraphs:[
        'A、J、T 中間缺 K、Q，換成 A、K、T 則缺 Q、J。兩種翻牌都已經有人可能成順，也都有兩張紅心。這一桌，BB 在雙缺口家族平均下注約 79%。看到這個平均，可能會覺得很適合把兩面都簡化成常打小。',
        '真正打開這兩張牌面，BB 在 AJT 的平均勝率只剩 41.5%，第一個動作超過九成過牌。AKT 的勝率回到五成左右，也常打一筆小的。這裡看的是 BB 先行，還沒有用 UTG+1 之後怎麼回應篩過牌。'
      ],chart:chart('固定 A❤️ 和 T❤️，BB 的勝率與下注頻率',()=>{
        const {peer:a,item:b}=sample(kings);
        return [['AJT 勝率',a.eq],['AKT 勝率',b.eq],['AJT 下注',a.bet],['AKT 下注',b.bet]];
      },'AJT 的 6.98% 是 BB 所有底牌的平均，不代表拿 KK 就要在每十四次裡選一次打。',[null,null,'raise','raise'])},
      {title:'兩面都能成順，翻前有沒有帶進來？',paragraphs:[
        '先回到 UTG+1 要不要再補 4bb。KQs、QJs 全部跟注。換成不同花，KQo 還會跟 22.5%，QJo 則全部棄牌。KQo 跟注比棄牌只少 0.001bb，可能只是收斂誤差。QJo 如果也跟，卻要少 0.603bb。',
        '同樣兩張高牌，拿 QJo 碰到 BB 會加到 6bb 的 AQs，補到 Q 還得擔心踢腳。拿 KQo 補到 K，至少能領先這一群牌。KQo 還擋到 KK，QJo 擋到的 JJ 卻有 97% 在翻前直接全下，只有一點點加到 6bb。',
        '回到 BB 的角度，KQs 和 KQo 都是先跟 2bb，根本沒進這條 3bet 線。QJs 也只跟，QJo 則有 1% 加到 6bb。所以兩種順子都集中在開池這一方。'
      ],chart:chart('還沒看到雙方底牌，能在翻牌成順的組數',()=>[['KQs','KQo'],['QJs','QJo']].flatMap(hands=>[
        [second+' '+hands[0].slice(0,2),kept('BB',second,hands)],['BB '+hands[0].slice(0,2),round(raised('BB',second,hands))]]),
        'AJT 上 BB 沒有 KQ。AKT 上也只有約 0.12 組 QJ。單憑哪一方有最大順子，很難決定要不要下注。',null,' 組')},
      {title:'把中間那張牌配成暗三條',paragraphs:[
        '當兩家在最強那一手的關係很接近，接下來可以往下找一層。桌上是一張 J 的時候，BB 原本六組 JJ 只拿 3% 加到 6bb，再扣掉桌上的 J，剩 0.09 組。UTG+1 拿 JJ 卻全部跟注，剩三組。',
        '桌上是一張 K 的時候，情況反過來。BB 拿 KK 全部加到 6bb，能留下三組暗三條。UTG+1 的 KK 有 63% 全下，跟進來再扣掉一張 K，就只剩 1.11 組。',
        '兩張翻牌共同的 T 也值得一起看。BB 的 TT 全部全下，UTG+1 的 TT 則全部跟。AKT 上 BB 拿 KK 現在能贏這三組 TT，AJT 上這六種 KK 的搭配卻都落後。'
      ],chart:chart('中間那張方塊，幫誰補出暗三條？',()=>['JJ','KK'].flatMap(h=>[
        [second+' '+h,kept('BB',second,[h],3)],['BB '+h,round(raised('BB',second,[h])/2)]]),
        '同樣翻一張方塊，BB 從幾乎沒有中暗三條換成完整三組。即使大部分順子都在對手那邊，下一層強牌已經換邊。',null,' 組')},
      {title:'現在才把自己的兩張 K 翻開',paragraphs:[
        '固定 K♠️K☘️。AJT 上，對手的 KQs 剩兩組，KQo 還有六種花色搭配，各乘 22.5%，合計 3.35 組順子。這裡 KK 能擋掉一半順子，卻完全沒擋到 AA、JJ、TT，連不少 AJ、AT 都還在。',
        '如果自己想靠下注讓更好的牌棄牌，要先想是哪一種 A 願意放手。拿 A♠️Q☘️ 的人已經有頂對，又能補 K 成順。拿 A♠️J☘️ 的人更有兩對。兩手 UTG+1 翻前都會跟。要用一對 K 把這些牌趕走，不能只靠擋到 KQ 這個理由。',
        '到了 AKT，K♠️K☘️ 擋不住任何 QJ，卻能從 TT、AT 和一對 A 找價值。若剛好撞到 QJ，公共牌成對還有機會追成葫蘆。擋得比較少，想主動放錢的理由反而明確。'
      ],chart:chart('UTG+1 的順子，在看見 K♠️K☘️ 前後',()=>{
        const kq=kept('BB',second,['KQs','KQo']),qj=kept('BB',second,['QJs','QJo']);
        return [['AJT 原本',kq],['AJT 扣 KK',kq/2],['AKT 原本',qj],['AKT 扣 KK',qj]];
      },'這是移除衝突底牌以後剩下的權重，沒有把其他牌一起重新正規化。組數減半，不代表遇到順子的機率剛好減半。',null,' 組')},
      {title:'讓兩面都沒有順子，再看一次 K',paragraphs:[
        '把底下的兩張紅心固定成 A❤️ 和 9❤️，搭一張 T🔷 或 K🔷。這兩張翻牌都不可能已經成順。BB 在 AT9 只打兩成多，到了 AK9 卻打七成多。剛才 TT 和 KK 的翻前分配，在這裡一樣有用。',
        '再把開池方換成 UTG，一樣開到 2bb，對手再加到 6bb。兩張翻牌的差距縮小，仍然是 AK9 更常下注。這次連中間那張牌能接出什麼聽牌也變了。這組對照可以確認沒有現成順子時差距還在，無法單獨量出一組暗三條值多少下注頻率。'
      ],chart:chart('固定 BB 先行，換兩個開池位置核對',()=>['peer','item'].flatMap(key=>openers.map(o=>[
        o+(key==='peer'?' AT9':' AK9'),sample({...kings,family:'broad'},o)[key].bet])),
        '先看翻前把哪種大對拿去全下，再看哪一張高牌會把保留下來的大對變成暗三條。這個順序換開池方後仍然適用。','raise')}
    ],
    transfer:'在 A❤️J🔷T❤️，K♠️K☘️ 擋掉了 K❤️Q❤️ 嗎？',
    resolution:'沒有。這組最大順子還能補成同花。自己雖然有機會靠一張 Q 成順，也要看對手的花色。只數少了幾組，會忽略剩下來的是哪幾組。',
    rule:'想到阻擋牌時，接著問自己擋到哪些順子，又漏掉哪些能繼續的兩對和暗三條。要靠推測對手棄牌來獲利，至少得先找得到那群牌。'
  }),
];
