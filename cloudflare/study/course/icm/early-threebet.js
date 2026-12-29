import {versus} from '../../content/core/defence-ranges.js';
import {combinations} from '../../content/preflop/field-squeeze-evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {callGroups,lesson,range,share} from './comparison.js';

const first=['ap-7979-UTG-BB-R2','i25-BB-UTG'];
const firstReply=['fu-7979-UTG-BB-R7.5','fu-9648-UTG-BB-R7.5'];
const begin=['Chip EV','剩 25%'];
const seats=['UTG','UTG+1','LJ','HJ'];
const blind=seats.map(seat=>'i25-BB-'+seat);
const replies=seats.map(seat=>'fu-9648-'+seat+'-BB-R7.5');
const prices=['fu-10237-UTG-BB-R7','fu-11594-UTG-BB-R10','fu-11564-UTG-BB-R7'];
const back=[replies[0],replies[3]].map(id=>id+'-R30');
const shortFour=[prices[0],prices[2]].map(id=>id+'-R14');

export const earlyThree=lesson('core-icm-threebet','icm-early-threebet',[],firstReply[1],'QsQd',{
  additional:true,
  evidence:[prices[1]+'-R30'],
  tags:['ICM','千人賽','泡沫期','對稱碼量','30bb','UTG','UTG+1','LJ','HJ','BB','3bet','4bet','QQ','JJ','TT','AQo','極化'],
  exploreStages:{path:'approach/equal/UTG-reply-2-7.5/250/QQ/call/chip',label:'UTG 拿 QQ 遇到 7.5bb，對照 Chip EV 與剩 25%'},
  title:'全桌 30bb，BB 的 3bet 變少，為什麼 QQ 的勝率下降，TT 卻提高了？',
  intro:'UTG 開到 2bb，一路棄牌到 BB，BB 加到 7.5bb。從 Chip EV 換到千人賽剩 250 人，BB 加到這個尺寸的頻率從 6.6% 降到 5.3%。如果對手只把最弱的一些牌拿掉，UTG 拿 QQ 和 TT 都會變得比較難打。這次少掉的牌裡面，卻有一手剛好比 QQ 小、比 TT 大的 JJ。',
  sections:[
    {title:'BB 的 JJ 跑去哪裡了？',paragraphs:[
      '打 Chip EV，BB 拿 JJ 每次加到 7.5bb，TT 也有約 87% 會加注。到了剩 25%，JJ 有約 77% 改成平跟，TT 則每次都平跟。先算看看，UTG 拿 QQ，少遇到幾組自己原本大幅領先的牌？',
      'JJ 原本六組，現在只有約 1.4 組會加注。TT 從約 5.2 組變成一組都沒有，合計少了將近十組。換成 UTG 拿 TT，原本 BB 的 QQ 和 JJ 都會加注，現在從十二組減到五組左右。',
      '這時 BB 還是會拿 AA、KK 加注，另一頭的 A2o 到 A5o 反而多了約五組。少用 JJ、TT 這種平跟也很有價值的牌加注，保留最強的牌和一批能擋住 AA、AK 的小 Axo，3bet 範圍就變得更極化。',
    ],range:range('UTG 開到 2bb，先比較 BB 的 JJ，再往兩邊看 QQ 和 TT',first,begin,'JJ'),
      comparison:comparison('BB 加到 7.5bb，哪一段變少了？',['手牌',...begin],()=>[
        ['AA、KK',['AA','KK']],['QQ、JJ、TT',['QQ','JJ','TT']],['A2o 到 A5o',['A2o','A3o','A4o','A5o']],
      ].map(([label,hands])=>[label,first.map(id=>combinations(id,'R7.5',hands))]),
        '按 BB 加到 7.5bb 的頻率加權。先看整個範圍，還沒扣掉 UTG 的底牌。',{unit:'組',after:1})},
    {title:'TT 有接近 55% 的勝率，值得直接推 30bb 嗎？',paragraphs:[
      '現在把 UTG 自己的底牌扣掉。QQ 對 BB 加到 7.5bb 的範圍，估計勝率從 62.7% 降到 59.7%，TT 從 49.7% 提高到 54.9%。夾在中間的 JJ，兩次都在 56.5% 左右。',
      '舉例來說，TT 對 A5o 有約 71% 勝率。選擇平跟，補 5.5bb 看 16.5bb 的底池，雙方各剩 22.5bb。UTG 翻後有位置，BB 拿 A5o 在小牌面繼續詐唬，或是中一對 5 願意跟注，TT 都有機會再拿價值。',
      '剩 250 人，UTG 拿 TT 約 85% 平跟，10% 直接推。推 30bb，估計 BB 有約 57% 棄牌，A5o、A4o 這些 TT 原本大幅領先的牌都會棄。願意跟注的約 29 組裡，光 JJ 以上就有約十七組。TT 對整段 3bet 有約 55% 勝率，被跟注後卻只剩約 34%。',
      'TT 推的主要好處是讓對方放棄反超的機會，現在就贏下底池。推比跟少約 0.001 獎金 EV，兩個行動其實非常接近。',
    ],comparison:comparison('UTG 拿不同口袋對，對 BB 加到 7.5bb 的範圍有多少勝率？',['UTG',...begin],
      ()=>['QQ','JJ','TT'].map(h=>[h,first.map(id=>versus(id,h,'R7.5').eq),'call']),
      '用兩家手牌估計發到河牌的 equity，沒再推估其他六家棄了什麼。'),
      range:range('UTG 拿 TT，面對同樣的 7.5bb，對照平跟和再加注',firstReply,begin,'TT',1)},
    {title:'把開池位置往後移，BB 的 JJ 能向誰拿價值？',paragraphs:[
      '固定剩 250 人。從 UTG、UTG+1、LJ 一路換到 HJ，每個人都先開到 2bb。BB 拿 JJ 加到 7.5bb 的頻率，從約 23%、55%、85%，提高到 100%。面對 HJ，連 TT 都有約 96% 加注。',
      '面對 UTG，BB 拿 JJ 加注，對方會平跟到 7.5bb 的 66 到 TT 約有十四組，QQ 以上約八組。換成 HJ，雖然 TT 更常再加注，99 卻每次都跟，66 到 88 也更常跟。比 JJ 小的這五種對子合計增加到二十一組，QQ 以上仍然只有七組左右。',
      'BB 的 JJ 對 UTG 平跟進來的範圍約有 60% 勝率，換成 HJ 約有 66%。再比較加注和平跟的 EV。面對 UTG，兩個打法只差約 0.002 獎金 EV。面對 HJ，加到 7.5bb 比平跟多賺約 0.075。這次光是想拿價值，就已經有很好的加注理由。',
    ],range:range('剩 25%，BB 拿 JJ 面對不同位置開到 2bb',blind,seats,'JJ'),
      comparison:callGroups('BB 拿 JJ，哪些口袋對會平跟到 7.5bb？','JJ','開池者',seats.map((p,i)=>[p,replies[i]]),
        [['66 到 TT',['66','77','88','99','TT']],['QQ 以上',['QQ','KK','AA']]],
        '扣掉 BB 的兩張 J，再按各手開池及跟注的頻率加權。最後一欄包含所有平跟的牌。',1)},
    {title:'開池者都棄掉一半，輪到 AQo 卻差很多',paragraphs:[
      'UTG 開到 2bb 遇到 BB 加到 7.5bb，約 53% 棄牌。換成 HJ，棄牌率也只有約 54%。但 UTG 原本只開約 17%，HJ 卻開約 27%。同樣留下將近一半的牌，HJ 能繼續的範圍大得多。',
      '最明顯的差別是 AQo。UTG 拿 AQo 約 69% 棄牌，31% 平跟。跟注和棄牌只差約 0.0005 獎金 EV，兩者幾乎打平。可是直接推比跟注少約 0.114。到了 HJ，AQo 有約 92% 直接推，推卻只比平跟多約 0.002。實戰最該注意的是別把 HJ 的推拿去套在 UTG。',
      '為什麼移了三個位置，AQo 就能繼續？扣掉手上的 A 和 Q，BB 對 UTG 加到 7.5bb 大約有 56 組，光 AA、KK、AK 就占了約 31%。面對 HJ，同樣這三種牌雖然從約十八組增加到二十一組，整個 3bet 範圍卻擴大到約 105 組。這次最讓 AQo 頭痛的牌只占兩成。',
    ],comparison:comparison('每個位置都已經開到 2bb，面對 7.5bb 怎麼打？',['手牌',...seats],()=>[
      ['整體棄牌',replies.map(id=>share(id,'fold')),'fold'],
      ['AQo 棄牌',replies.map(id=>share(id,'fold','AQo')),'fold'],
      ['AQo 全下',replies.map(id=>share(id,'jam','AQo')),'jam']],
      '第一列看整個開池範圍。後兩列固定 AQo，還可以平跟或再加到 15bb。'),
      range:range('從 UTG 到 HJ，對照 AQo、AJo 和 JTs 的防守',replies,seats,'AQo',1)},
    {title:'BB 的 JJ 每次都跟，為什麼 HJ 更常遇到這手牌？',paragraphs:[
      '剩 250 人，UTG 拿 TT 推到 30bb，BB 的 JJ 每次都跟。換成 HJ 拿 AQo 推，BB 的 JJ 也都跟。但前面加到 7.5bb 時，BB 對 UTG 只用了約 1.4 組 JJ，對 HJ 卻是六組全加。估計 UTG 的 TT 被跟注時，約 5% 會遇到 JJ。HJ 的 AQo 被跟注時，約 15% 會遇到 JJ。',
      '換到 BB 拿 JJ，要再補 22.5bb 爭 61.5bb。JJ 對 UTG 整段全下範圍約有 53% 勝率，對 HJ 有約 61%。其中一個差別就在上一段的 AQo。UTG 一組都沒推，HJ 卻推了約十一組。',
    ],range:range('剩 25%，BB 加到 7.5bb，遇到 30bb 後哪些牌會跟？',back,['UTG 全下','HJ 全下'],'JJ')},
    {title:'再往泡沫走，先看大盲這次加到多少',paragraphs:[
      '回到 UTG 拿 TT。剩 180、160、152 人，BB 加到 7bb、10bb、7bb 的頻率都在 4% 左右，TT 對這三段牌的估計勝率也都在 57% 到 58% 之間。',
      '先比較兩次 7bb。UTG 只要補 5bb，翻牌底池是 15.5bb，兩人各剩 23bb。剩 180 人時，TT 約 72% 平跟，跟和棄幾乎打平。剩 152 人時，TT 每次都平跟。這兩次拿 TT 推到 30bb，都比平跟差。',
      '剩 160 人時，BB 加到 10bb。UTG 再跟 8bb，翻牌底池是 21.5bb，後手只剩 20bb。翻牌遇到一張高牌，BB 不用下注滿一個底池就能讓 TT 決定要不要打光。',
      '這次 TT 約 83% 直接推。扣掉 TT 之後，BB 約 65% 會棄牌。被跟注時 TT 的估計勝率只剩約 30%，但 BB 棄牌時，UTG 比面對 7bb 時多贏 3bb。推和平跟只差不到 0.001 獎金 EV，兩者都只比棄牌多約 0.003。83% 並不表示一定得推。',
    ],range:range('全桌 30bb，UTG 拿 TT，對照兩次 7bb 和一次 10bb',prices,['180 人 · 7bb','160 人 · 10bb','152 人 · 7bb'],'TT',1)},
    {title:'如果拿的是 AA，反而希望大盲再推',paragraphs:[
      '固定 BB 加到 7bb，換成 UTG 拿 AA。剩 180 人時，AA 約 57% 再加到 14bb。剩 152 人時，這個比例提高到 81%。其餘幾乎都是平跟，兩次都不直接推。',
      'UTG 加到 14bb 還有 16bb。BB 拿 KK 有九成多會再推，連前面提過的 A5o 也有機會這樣打。扣掉 AA，兩次各有約半組 A5o 先加到 7bb，再推到 30bb。AA 想留在底池的弱牌，有些反而會主動打光。',
      '剩 152 人，AA 加到 14bb 比平跟多約 0.007 獎金 EV，兩個打法都能留下弱牌。比較值得記的是直接推的代價，少了約 0.42 獎金 EV。',
    ],range:range('UTG 加到 14bb，BB 除了 KK，還會拿哪些牌推到 30bb？',shortFour,['剩 180 人','剩 152 人'],'A5o',1)},
  ],
  rule:'看到大盲少 3bet，先找少掉的是哪些牌。JJ 改平跟，拿 QQ 少遇到一手可以拿價值的牌，拿 TT 卻少遇到一手更大的對子。再看這個尺寸留下多少後手。能平跟實現勝率、能加注向弱牌拿價值、推了以後有人願意跟，三件事要各自確認。',
});
