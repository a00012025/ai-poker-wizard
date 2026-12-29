import {eightOrSeven,lowerTwo,quadsWait,rareJackTen} from './ring-single-button-blind.js';
import {tinyAces,onlyTwoHearts,fourAcesJack} from './ring-single-rare-raise.js';
import {twoTripEights,nineteenStraights,heartOrClub} from './ring-single-blind-eight.js';
import {freeRiver,jackAgain,oneMorePair} from './ring-single-probe.js';
import {setToTen,priceOfJackTen,missingNine} from './ring-single-middle-pairs.js';
import {jackToJam,exchangeNine,sameThirtyEight,weakerDraw} from './ring-single-blind-check.js';
import {redSwitcher,littleHearts,thirdHeart,twoChecks} from './ring-single-button-flush.js';
import {smallestKing,weakestAce,pairOrNuts,fiveOfDiamonds} from './ring-single-cutoff-kicker.js';
import {tenGoodTurns,redBroadway,nineChecks,oneFewerChop} from './ring-single-high-connectors.js';
import {kingIntoAce,nineHearts,lowDrawBet,redSevenPush} from './ring-single-flat-bet.js';
import {leadSeven,smallFlush,extraJack,sixClub} from './ring-single-blind-lead.js';
import {raiseFold,equalRaises,priceOfGutshots,twoBaselines} from './ring-single-raise-price.js';
import {nineTurns,lostRunouts,quadTrap,aceCatch} from './ring-single-two-streets.js';
import {aceTenMix,queenBoat,wheelSize,missingHeart} from './ring-single-long-call.js';
import {kingDeuce,redOverpair,heartsRaise,littleSix} from './ring-single-nearby.js';
import {sameStraights,changeEight} from './ring-single-twenty-small.js';
import {kingTurn,kingAlone} from './ring-single-twenty-kings.js';
import {buttonTrap,nineCut} from './ring-single-cutoff-check.js';
import {fourInside,splitSix,sevenPrice} from './ring-single-hijack-gap.js';
import {noBigAce,pairedSix,kickSeven} from './ring-single-button-sevens.js';
import {bigTen,twoLowDraws} from './ring-single-middle-ten.js';
import {tenBelow,loneQueen} from './ring-single-middle-straight.js';
import {offJack,lowerNine} from './ring-single-button-queen.js';
import {gutshotFour,twoPairJam,jackFold} from './ring-single-cutoff-broad.js';
import {kingShove,queenRedraw,aceOrKings} from './ring-single-hijack-flush.js';
import {ninesOverAces,lastEight,lastSpades} from './ring-single-under-gun-trips.js';
import {bareSeven,highGap,jackBoth} from './ring-single-nine-gap.js';
import {beatsFive,queenDraw,aceProbe} from './ring-single-hijack.js';
import {smallBluff,heartNine} from './ring-single-cutoff.js';
import {closeAces,lowerSet} from './ring-single-neighbors.js';
import {oneQueen,tenSpade,spadeBlock} from './ring-single-lojack.js';
import {topSet,aceDiamond,doubleDraw} from './ring-single-jacks.js';
import {acesJam,broadwayPoint} from './ring-single-thirty-early.js';
import {aceNine,sixFive} from './ring-single-thirty-late.js';
import {twoNines,queenJackDraw} from './ring-single-forty.js';
import {secondKing,aceMissing} from './ring-single-deep-hearts.js';
import {lowKicker} from './ring-single-ace-king.js';
import {royalNine,bottomTwo} from './ring-single-queen-high.js';
import {fourSeven,eightTurn} from './ring-single-low-leads.js';
import {upperEnd,sevenHearts} from './ring-single-seventeen.js';
import {pocketAces,jackRed} from './ring-single-ten.js';
import {att,kingEights} from './ring-single-twelve.js';
import {twoAces,underSeven,queenBackdoor} from './ring-single-prices.js';
import {lowFive,topEight} from './ring-single-small-deep.js';
import {redFive,leadQueen} from './ring-single-small-hearts.js';
import {valueAce,rareEight} from './ring-single-small-early.js';
import {topKing,queenBluff} from './ring-single-small-middle.js';
import {kingHeart,threeKings} from './ring-single-small-late.js';
import {wheel,fives} from './ring-single-wheel.js';
import {tenDraw,threeRed,leadThree} from './ring-single-small-thirty.js';
import {buttonAces,sixHeart,jackBoats} from './ring-single-aces.js';
import {redQueen} from './ring-single-red.js';
import {highStraight,lowStraight,lowFlush} from './ring-single-blinds.js';

export const ringSingleGroups=[
  {key:'ring-single-deep',heading:'單加注池，從大盲開始',list:[buttonAces,sixHeart,jackBoats,redQueen],
    name:'80bb，從哪裡開池，對大盲有什麼差？',
    summary:'固定 2.3bb 的價格，從單 A 聽花面的頂對，追到大盲會帶進來的中對和強聽牌。再拿 KJJ 的三條和 AT8 的頂對檢查阻擋效應。'},
  {key:'ring-single-blinds',list:[highStraight,lowStraight,lowFlush],name:'盲戰，兩家都想把底池造大',
    summary:'拿到最大順，兩家卻只有一方能獨贏。加深到 50 和 80bb，拿小順和小同花找出反超的機會。'},
  {key:'ring-single-small-thirty',list:[wheel,fives,tenDraw,threeRed,leadThree],
    name:'30bb，小盲拿什麼牌跟進來？',
    summary:'從前位的 A32 和 432 開始，換到 LJ 的雙頭順、HJ 的頂對和 CO 的兩張高牌，看看哪些牌能讓小盲先打。'},
  {key:'ring-single-small-price',list:[valueAce,rareEight,topKing,queenBluff,kingHeart,threeKings],
    name:'50bb，哪一手最希望小盲多跟一注？',
    summary:'從 UTG 拿 A6 到 BTN 拿小葫蘆，固定下注尺寸，改變小盲願意跟注的牌。分清楚被跟注多賺的籌碼，和對手棄牌放棄的權益。'},
  {key:'ring-single-small-hearts',list:[lowFive,topEight,redFive,leadQueen],
    name:'80bb，小盲看見的那張紅心',
    summary:'同花順碰到更大的同花順，頂兩對放回兩組小兩對。最後用紅心 5 和紅心 Q 找出你希望對手拿到哪一張牌。'},
  {key:'ring-single-prices',list:[twoAces,underSeven,queenBackdoor],
    name:'大盲真的會跟嗎？',
    summary:'從 KT5 上的兩手 AQ 到 A72 的小對子，看完大盲面對實際下注的選擇，再追到 K72 上 CO 拿 QJ 面對過牌加注。'},
  {key:'ring-single-short-pairs',list:[pocketAces,jackRed,att,kingEights],
    name:'10 到 12bb，哪些牌能走到翻牌？',summary:'先把翻前直接全下的手牌移開。回頭看 A99 上的葫蘆、同花面上的頂對，再拿 AK 和 K8 分別算大盲用哪些牌能跟注。'},
  {key:'ring-single-short-draws',list:[fourSeven,eightTurn,upperEnd,sevenHearts],
    name:'14 到 17bb，從頂對、雙頭順到同花順',summary:'同樣有十六組最大順，大盲從幾乎都過牌變成主動打四成。雙方剩下的籌碼不夠連打兩街滿池。換一張公牌，看原本的聽牌還值不值得繼續打。'},
  {key:'ring-single-broad',list:[lowKicker,royalNine,bottomTwo],
    name:'25bb，翻出兩張高牌，該打很大嗎？',summary:'從前位的小 A、CO 的紅心 JT 到 BTN 的兩對。先分清楚哪些大牌翻前沒有平跟，再推敲大盲遇到不同尺寸願意跟到哪裡。'},
  {key:'ring-single-deep-outs',list:[twoNines,queenJackDraw,secondKing,aceMissing],
    name:'40 到 100bb，哪些聽牌值得繼續？',summary:'用兩張 9 和一張大紅心，找出對手還能有哪些聽牌。再算自己需要多少張河牌，才有機會贏過對方的順子或同花。'},
  {key:'ring-single-low-thirty',list:[acesJam,broadwayPoint,aceNine,sixFive],
    name:'30bb，低張翻牌打了小注，大盲推了',summary:'從拿 AA 的 UTG 到拿紅心 65 的 CO。假設大盲拿不同的成牌和聽牌過牌全下，找出你的跟注靠的是價格，還是對方半詐唬的選擇。'},
  {key:'ring-single-jack-hearts',list:[topSet,aceDiamond,doubleDraw],
    name:'50bb，碰到 J 或 T 高的翻牌',summary:'從 UTG 的三副暗三條到 UTG+1 的後門花，最後用 HJ 的紅心連張，檢查你希望哪一手牌跟注，哪一手牌棄牌。'},
  {key:'ring-single-early',heading:'單加注池，中後位的攻防',list:[closeAces,lowerSet,oneQueen,tenSpade,spadeBlock],
    name:'UTG 開池，隔壁就跟了',summary:'UTG+1 在 A84 留下多少 AK？換成 LJ 平跟，QJJ 的葫蘆、TTT 的後門同花順和 AAA 的四條各能出現幾組？把翻前的加注先扣掉，再看有誰還跟得下去。'},
  {key:'ring-single-hijack',list:[beatsFive,queenDraw,aceProbe,smallBluff,heartNine],
    name:'過到 HJ 和 CO，該不該先打一注？',summary:'前位開池後過牌，可以是有意留下強牌，也可以是沒中的高牌都已經先打。從三種深度的單 A 聽花面到兩張低張散面，試算不同過牌範圍的影響。'},
  {key:'ring-single-nine-gap',list:[bareSeven,highGap,jackBoth],
    name:'UTG 開池對 BTN，中間缺一張，兩家究竟有幾組順子？',summary:'986 兩家都沒順子，換成 T87 兩家都只有最大順。試試把 QJ9 換成 QT9，看看自己手上多出八組最大順，下注頻率為什麼還會下降。'},
  {key:'ring-single-nine-aces',list:[ninesOverAces,lastEight,lastSpades],
    name:'UTG+1 對 LJ，三張公牌一樣大',summary:'從拿 AA 的價值注，到四條想讓哪些牌跟，再到 A8 能不能打掉更好的 A。留意最後一張 9 的花色，還有對手慢打大對子的機會。'},
  {key:'ring-single-hijack-flush',list:[kingShove,queenRedraw,aceOrKings],
    name:'三張紅心，HJ 平跟了哪些同花？',summary:'UTG+1 拿到一張大紅心，先猜 HJ 會拿哪些牌全下，再看對方可能做出同花順時，為什麼 Q 有機會比 K 更有用。'},
  {key:'ring-single-cutoff-broad',list:[gutshotFour,twoPairJam,jackFold],
    name:'UTG+1 過牌，CO 在多高張面怎麼挑大注？',summary:'用 AJ4 的後門花、AQ7 的暗三條和 AJ2 的同花聽牌，想清楚對手哪些牌可能跟、哪些牌能加注，還有尺寸變大後能不能多打掉一對 J。'},
  {key:'ring-single-button-queen',list:[offJack,lowerNine],
    name:'QQ9，BTN 的三條和葫蘆各想看見什麼？',summary:'30bb 先看翻前只留下不同花 QJ 的原因，再換成 50bb，挑出一手能把對方更大葫蘆全擋掉的 99。'},
  {key:'ring-single-middle-straight',list:[tenBelow,loneQueen],
    name:'LJ 對 HJ，拿第二大順，誰更常碰到最大順？',summary:'KQJ 的 T9 和 JT9 的 Q8 都怕對手做出最大的順子。比較兩家 offsuit broadway 留下的比例，花色能不能幫你把原本平分的機會變成獨贏。'},
  {key:'ring-single-middle-ten',list:[bigTen,twoLowDraws],
    name:'LJ 對 CO，T 高聽花面該打多大？',summary:'拿暗三條，先把對方頂對兼聽花的組合扣回來。拿雙頭順加聽花，則要看對方會不會把 AT 一起推進來。'},
  {key:'ring-single-button-sevens',list:[noBigAce,pairedSix,kickSeven],
    name:'LJ 對 BTN，低張配對以後',summary:'從 A77 的 AQ 到 K77 的 87，看看哪些較差的牌還肯跟。再用 662 和 T66，看你拿 TT 時想讓對手怎麼回應。'},
  {key:'ring-single-hijack-gap',list:[fourInside,splitSix,sevenPrice],
    name:'HJ 在 763、875 和 865，先看誰也在等那張牌',summary:'CO 的 98、JT 可以讓兩對和剛做好的順子反而落後。換成 BTN 平跟，連最大順也得留意那一手只有部分會進來的 T7。'},
  {key:'ring-single-cutoff-check',list:[buttonTrap,nineCut],
    name:'CO 對 BTN，J 和 T 高的翻牌怎麼了？',summary:'30bb 看 BTN 的 AA 和小對子怎麼壓住你手上的兩張 K。50bb 換成 J93 和 J32，比較不同花 J9、暗三條 9 和紅心 QT 的去處。'},
  {key:'ring-single-twenty-kings',list:[kingTurn,kingAlone],
    name:'20bb，公牌上的 A 拿走了什麼？',summary:'AKK 和 KK7 交換一張高牌，UTG+1 反而在權益低的一張下注更多。再到同花面，LJ 拿紅心 K 看大盲還有多少順子和同花。'},
  {key:'ring-single-twenty-small',list:[sameStraights,changeEight],
    name:'20bb，大盲領打改變了什麼？',summary:'HJ 開池，大盲兩次各有三十二組順子。CO 開池，大盲卻因為一張 7 多了十六組雙頭順。看看雙方的下注機會怎麼跟著換邊。'},
  {key:'ring-single-nearby',heading:'單加注池，非盲位平跟',list:[kingDeuce,redOverpair,heartsRaise,littleSix],
    name:'UTG 和 UTG+1，隔壁的平跟藏著哪些麻煩？',summary:'K22 拿 KQ，想把 JJ 留在底池。987 全紅心，對手的 JJ 卻比 QQ 更能反超。再比較兩種 AA 遇到的大加注，最後到 100bb，用 54s 看中對和最大順各能多拿多少。'},
  {key:'ring-single-long-call',list:[aceTenMix,queenBoat,wheelSize,missingHeart],
    name:'UTG 對 LJ，哪些牌能跟這一注？',summary:'在 AJT 和 AKT 比 AT 被跟時的權益，拿 KQ 遇到過牌全下先找 AA。A32 翻到最大順，改問 AT 願不願意跟 5bb。最後只看同花加注，算算 AQ 哪次夠跟。'},
  {key:'ring-single-two-streets',list:[nineTurns,lostRunouts,quadTrap,aceCatch],
    name:'UTG 對 HJ，下一注會不會來？',summary:'KT4 的 J9 能靠後門花多跟兩張轉牌。T54 的 66 等到雙頭順卻還是得棄。翻到四條 K 想辦法讓 HJ 多打一注，拿 AA 遇到第二槍則得先數你擋掉幾組聽花。'},
  {key:'ring-single-raise-price',list:[raiseFold,equalRaises,priceOfGutshots,twoBaselines],
    name:'UTG 對 CO，加注以後怎麼辦？',summary:'KT9 拿 99 加注，先看多少頂對會跟。983 兩手聽花的加注賺得一樣多，遇到全下卻有不同決定。再到 AK9 和 654，各找一手最想讓對手棄掉的牌。'},
  {key:'ring-single-flat-bet',list:[kingIntoAce,nineHearts,lowDrawBet,redSevenPush],
    name:'UTG+1 對 LJ，什麼時候值得多跟一注？',summary:'876 全紅心上，沒紅心的 AJ 能不能跟？997 比較兩種 T9 加注後被推的決定。再看 65 聽雙頭順時，對手願不願意棄掉 JT。最後拿紅心 KQ，算一算補完翻牌 20bb 還有幾張轉牌跟得起。'},
  {key:'ring-single-high-connectors',list:[tenGoodTurns,redBroadway,nineChecks,oneFewerChop],
    name:'UTG+1 對 HJ，高牌接在一起，哪些牌還能贏？',summary:'拿 JJ 或 QQ 聽雙頭順，先看對方哪種大順能進來。手裡換成同花順，竟可能比 A 高同花更容易輸。再試算 AQT 面對極少見的過牌，最後看看拿到最大順也能棄牌的極端例子。'},
  {key:'ring-single-cutoff-kicker',list:[smallestKing,weakestAce,pairOrNuts,fiveOfDiamonds],
    name:'UTG+1 對 CO，小踢腳和小順能打幾注？',summary:'先拿 KKJ 的 K6 加注，再用 A92 的 A3 算第二槍。到了低張連在一起的翻牌，76 有時想留一注等轉牌，A5 遇到大加注卻要先看自己的花色。'},
  {key:'ring-single-button-flush',list:[redSwitcher,littleHearts,thirdHeart,twoChecks],
    name:'UTG+1 對 BTN，手上的兩張紅心',summary:'先把 T 和 6 對調，看看誰能補成更大的同花順。995 上的 76 該不該跟過牌加注？AK8 自己最小的同花能再加嗎？最後用紅心 96，比較下注時想打掉還是留下 88。'},
  {key:'ring-single-middle-pairs',list:[setToTen,priceOfJackTen,missingNine],
    name:'LJ 對 HJ，口袋對翻到三條或葫蘆',summary:'最小暗三條加注後遇到全下，要算從哪個尺寸開始能跟。再拿 QQ 看 HJ 的 JT 願不願意跟一池，最後拿 TT9 的葫蘆，算算九成轉牌跟得起，翻牌為什麼還會棄。'},
  {key:'ring-single-probe',list:[freeRiver,jackAgain,oneMorePair],
    name:'LJ 對 CO，下一注會改變你的選擇嗎？',summary:'982 的 AK check back，未必能免費看河牌。J94 的 TT 有時值得跟翻牌，卻不能跟第二張 J。最後在 642 再加注，算一算對手只多跟一組 33 的差別。'},
  {key:'ring-single-rare-raise',list:[tinyAces,onlyTwoHearts,fourAcesJack],
    name:'HJ 對 CO，一手牌怎麼改變整段加注？',summary:'A88 只剩 0.005 組 AA，算算跟錯一次和平常能差多少。652 拿最小同花，希望對手多加注一組暗三條。最後在 A76 用頂對過牌加注，試算對方如果連 AJ 都跟還值不值。'},
  {key:'ring-single-blind-lead',heading:'單加注池，小盲平跟',list:[leadSeven,smallFlush,extraJack,sixClub],
    name:'小盲平跟 UTG，哪些牌想自己先打？',summary:'35bb 拿 97 比較領打讓對手棄牌和跟注的收益。40bb 換到 UTG，拿 K 高同花遇到小盲領打後全下。60bb 拿葫蘆等對方打，100bb 的暗三條 6 則差一組梅花就要棄牌。'},
  {key:'ring-single-blind-check',list:[jackToJam,exchangeNine,sameThirtyEight,weakerDraw],
    name:'小盲平跟 UTG+1，哪些少見的牌能跟下一注？',summary:'QJJ 的 KJ 要看翻前哪種花色留得下來。KJT 拿 KT，對手改四組牌就能改變你的決定。再到 874 比較兩種超對，最後看 766 上最怕加注的聽花為什麼還想先打。'},
  {key:'ring-single-blind-eight',list:[twoTripEights,nineteenStraights,heartOrClub],
    name:'小盲平跟 LJ，差一張牌能不能跟？',summary:'882 的兩手三條領打收益一樣，遇到加注得看踢腳。JT9 拿 87 先看哪一種花色沒有後門花。A73 換掉 3 的花色，整體領打幾乎不變，紅心 54 卻可能得棄。'},
  {key:'ring-single-button-blind',list:[eightOrSeven,lowerTwo,quadsWait,rareJackTen],
    name:'小盲平跟 BTN，哪一手肯跟？',summary:'Q96 的 88 擋住更多半詐唬，卻比 77 更能跟注全下。換小盲拿 QJ 領打，追查較小的兩對會不會加注。再用四條 K 算小對子能等幾街，最後試一次 14bb 極少見的平跟。'}
];
