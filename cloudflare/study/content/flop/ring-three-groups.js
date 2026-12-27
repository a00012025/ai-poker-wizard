import {forty} from './ring-three-forty.js';
import {thirtyFive} from './ring-three-thirty-five.js';
import {sixty} from './ring-three-sixty.js';
import {hundred} from './ring-three-hundred.js';
import {seventeen} from './ring-three-seventeen.js';
import {queenTenCheck} from './ring-three-checked.js';
import {connected} from './ring-three-connected.js';
import {earlyQuarter} from './ring-three-quarter.js';
import {firstDeep} from './ring-three-first-deep.js';
import {firstMiddle} from './ring-three-first-middle.js';
import {firstShort} from './ring-three-first-short.js';
import {secondDeep} from './ring-three-second-deep.js';
import {secondMiddle} from './ring-three-second-middle.js';
import {secondShort} from './ring-three-second-short.js';
import {lojack} from './ring-three-lojack.js';
import {ljBlinds} from './ring-three-lj-blinds.js';
import {hijack} from './ring-three-hijack.js';
import {cutoff} from './ring-three-cutoff.js';
import {button} from './ring-three-button.js';
import {blinds} from './ring-three-blinds.js';
import {gaps} from './ring-three-gaps.js';

export const ringThreeGroups=[
  {key:gaps.id,heading:'3bet 池，從盲戰到 LJ',list:[gaps,...blinds],name:'兩盲 3bet 後，哪些牌能打到河牌？',
    summary:'先從小盲過牌的次數算起。沿著大盲的順子和超對，看看下一張牌如何改變兩家願意投入的籌碼。'},
  {key:button[0].id,list:button,name:'BTN 跟完 3bet，輪到你決定底池打多大',summary:'從 30bb 的超對一路看到 80bb 的葫蘆。換一張花色，數一數哪些牌原本能反超，現在只夠平分。'},
  {key:cutoff[0].id,list:cutoff,name:'面對 CO 開池，3bet 以後誰有大牌？',summary:'從 KT9 的 AA 到 KQJ 的最大順。固定翻前跟注方，找出願意跟兩次的牌，換一張紅心再算一次。'},
  {key:hijack[0].id,list:hijack,name:'HJ 跟注以後，手上的 J 到底擋了誰？',summary:'先換 CO 和 BTN 來打 JT9，再從兩個盲位用一對 J 和兩張高牌追到河牌，找出看似能贏卻只拿回一半的牌。'},
  {key:lojack[0].id,list:lojack,name:'LJ 開池，先固定翻牌再換對手',summary:'同樣是三張 K，從 30bb 到 50bb 看一手 AA 和 AQ。再到 852，換 CO 和 BTN 估一次下注能打掉多少權益。'},
  {key:ljBlinds[0].id,list:ljBlinds,name:'兩盲面對 LJ，下一張紅心改變了什麼？',summary:'小盲拿著 K 高同花怕碰到公共牌平分。換到大盲，先看 932 的超對，再追到深碼的同花順。'},
  {key:secondShort[0].id,heading:'3bet 池，UTG 與 UTG+1',list:secondShort,name:'30bb，UTG+1 跟注後的順子',summary:'從 432 上拿 AA，到 A54 的頂對和 KK。再把順子移到高牌，找出能讓最大暗三條輸掉整個底池的 Q❤️。'},
  {key:secondMiddle[0].id,list:secondMiddle,name:'50bb，UTG+1 跟注後的 A high 牌面',summary:'從 LJ 到 BTN，拿四手牌打 A32，看到底牌花色怎麼改變下一街。再換兩盲，算 AKK 和 AAK 看到 Q 時還能贏誰。'},
  {key:secondDeep[0].id,list:secondDeep,name:'80bb，UTG+1 跟注後的頂對和超對',summary:'在 Q high 比較 AQ、KQ、AA 的價值來源。再用兩個盲位的 J63 同花面，看同樣面對 QQ，誰最希望他棄牌。'},
  {key:firstShort[0].id,list:firstShort,name:'30bb，UTG 跟注以後還有哪些小對子？',summary:'比較高牌和超對遇到一樣的河牌。從 942 中 K，到 T62 的卡順，最後固定 Q32 重算小對子反超的機會。'},
  {key:firstMiddle[0].id,list:firstMiddle,name:'50bb，UTG 跟注後的兩張 A 和一張 A',summary:'三個位置輪流在 AAJ 比較 KK、AK 和 KQ。再看 A64 轉 5，為什麼 77 最想對上 AQ，66 卻希望對手拿到順子。'},
  {key:firstDeep[0].id,list:firstDeep,name:'80bb，UTG 跟注後，誰能拿走整個底池？',summary:'先比較兩手 KQ 都有最大順時，誰還可能獨贏。再到兩盲的 973，找出讓暗三條反超同花的那一張紅心。'},
  {key:earlyQuarter[0].id,heading:'3bet 池，固定碼量換位置',list:earlyQuarter,name:'25bb，盲位打完一注，誰會跟到轉牌？',summary:'用 AK、A9、66 和 Q8s 打四張低牌面。先假設對手拿一對以上跟注，再放進同花聽牌，看哪些轉牌會讓權益朝相反方向變化。'},
  {key:connected[0].id,list:connected,name:'25bb，跟注大盲的 3bet，三連牌面怎麼打？',summary:'拿 98s、TT 和 A5o 從 HJ 走到 BTN。先看大盲過牌的機會，再看你補到順子後，誰能追平、誰能獨贏。'},
  {key:seventeen[0].id,list:[...seventeen,queenTenCheck],name:'17bb 和 25bb，盲位先打以後，還跟得起嗎？',summary:'先固定兩家的底牌，再改翻前的尺寸和後手。看看同樣先打三分之一底池，為什麼頂對遇到全下時，兩個深度的答案不一樣。'},
  {key:hundred[0].id,list:hundred,name:'100bb，大盲想向誰拿第二次價值？',summary:'從大盲翻前加注的範圍出發，拆開看對手棄牌和跟注各能多賺多少。再換一張轉牌，找出還能陪你打到河牌的對手。'},
  {key:sixty[0].id,list:sixty,name:'60bb，跟完大盲的 3bet，再看他讓你打幾次',summary:'開池後跟注，先看大盲過牌的機會。再從同一手牌在不同轉牌的表現，估計對方打大注時，你還剩幾種能贏的對手。'},
  {key:thirtyFive[0].id,list:thirtyFive,name:'35bb，打小注以後，還剩多少要跟？',summary:'大盲翻前加注，翻牌遇到全下。從兩手花色不同的 AA 開始，一次換掉對手一種牌，找出跟注價格真正能影響決定的地方。'},
  {key:forty[0].id,list:forty,name:'35bb 到 40bb，多出 5bb，改變了哪些手牌？',summary:'同一張翻牌從兩個深度重看。先追蹤開池方的棄牌、跟注和全下，再比較兩家留下的底牌，看看轉牌會讓誰追上。'}
];
