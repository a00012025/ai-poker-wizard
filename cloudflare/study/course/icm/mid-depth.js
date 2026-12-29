import {available,classes} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {handsTable,range,share,stages} from './comparison.js';
import {defence,depthGuide,opening,openingRates} from './native-depth.js';

const seats=['UTG','UTG+1','LJ','HJ'];
const atBubble=seats.map(s=>opening(50,s)[4]);
const lj=opening(50,'LJ');
const blind=defence(50,'LJ')[4];
const hj=opening(35,'HJ');
const vsHJ=defence(35,'HJ');
const depths=[25,35,40,50];
const later=depths.map(d=>opening(d,'HJ')[4]);
const count=(hero,action)=>classes.reduce((total,h)=>total+available(hero,h)*share(blind,action,h),0);

export const middleDepth=depthGuide('icm-mid-depth',atBubble[2],'9s8s',{
  title:'泡沫前從 UTG 開到 HJ，98s、87s 和小對子要從哪裡開始加進來？',
  tags:['UTG+1','LJ','HJ','BB','25bb','35bb','40bb','50bb','同花連張','RFI','98s','87s','65s','44','A9o','K5s'],
  intro:'千人賽剩 152 人，8 人桌，每家都有 50bb。從 UTG 到 HJ 都開到 2bb。你已經知道 UTG 的同花連張大致開到 T9s，接著到 UTG+1，就能多開 98s，到了 LJ 再多開 87s 嗎？先比開池範圍，再看大盲拿什麼牌抵抗。',
  evidence:[...seats.flatMap(s=>opening(50,s)),...later],
  sections:[
    {title:'位置只往後移一格，兩次增加的範圍差很多',paragraphs:[
      '先看最後一欄。UTG 開約 16.4%，UTG+1 約 17.4%，多不到 1%。到了 LJ 卻一下增加到 21.6%，再到 HJ 就有 26.9%。同樣是少一個人要過，不能每次都多開一樣多的牌。',
      '再對照 Chip EV。這四個位置原本的開池範圍都更寬。可是進入 ICM 後，並非所有接近邊界的牌都縮手。以 LJ 來說，原本只開六成的 A9o，現在每次都開，K5s 也從約一半增加到每次都開。',
    ],comparison:openingRates('全桌 50bb，從前位到中位的開池率',50,seats,
      '先沿同一欄往下看位置。再固定一列，從左往右看賽程。'),
    range:range('先固定 LJ，看 K5s 和 A9o 怎麼變',lj,stages,'K5s',1)},
    {title:'把範圍分成三塊看',paragraphs:[
      '先看範圍圖左下方的不同花牌。UTG+1 幾乎不開 KTo、QJo，也不開 A9o。到了 LJ，這三手都開九成五以上。光這三手就多出約 34 組牌。再往後到 HJ，A8o、QTo、JTo 也都加入。',
      '回到右上角，T9s 四個位置都開，98s 到 LJ 才幾乎每次都開。87s 在 LJ 卻幾乎每次棄牌，要到 HJ 才開將近八成。最後看對角線的對子。55 從前位就可以混合開池，44 到 LJ 才開始開一小部分，到 HJ 才每次都開。33 和 22 還是都棄。',
      '用這組牌記位置會比較簡單。50bb 剩 152 人，LJ 先加 A9o 和 98s，到了 HJ 再加 A8o、87s 和 44。接下來要確認，這幾手牌值得打的原因是不是一樣。',
    ],range:range('同一個賽段比較四個位置，先找 98s，再往右下移到 87s',atBubble,seats,'98s'),
    comparison:handsTable('剩 15.2%，從哪個位置開始開池？',atBubble,seats,['A9o','QJo','K5s','98s','87s','44'],'raise',
      '不同花的兩張大牌各有 12 組。同花連張只有 4 組。多開一手不同花牌，對整體頻率的影響可能更大。',1)},
    {title:'A9o 擋到大盲的強牌，98s 呢？',paragraphs:[
      '假設 LJ 開池，其他人都棄牌到 BB。BB 的 AKo 有約 93% 直接推 50bb。你手上有一張 A 或 K，對方能拿到的 AKo 就從 12 組降到 9 組。A9o 還會擋到 AA，K5s 也擋得到部分 AKs。',
      '把 BB 每一手會加到 12bb 和全下的牌都算進來。LJ 拿 A9o 時，大盲的 3bet 約有 39 組，拿 98s 則有約 50 組。這裡確實看得出手上那張 A 的好處。',
      '有趣的是，拿 87s 時，BB 能 3bet 的組數還比拿 98s 略少。兩手牌的開池頻率卻差了將近 100%。如果只看阻擋效果，反而會得到相反的結論。',
    ],range:range('BB 面對 LJ 開到 2bb，先看 AKo，再看平跟的 8x 和 9x',[blind],['50bb'],'AKo'),
    comparison:comparison('扣掉 LJ 手上的兩張牌，BB 還有幾組牌會 3bet？',['LJ 手牌','加到 12bb','全下','合計'],()=>
      ['A9o','K5s','98s','87s'].map(h=>{
        const small=count(h,'raise'),jam=count(h,'jam');
        return [h,[small,jam,small+jam]];
      }),'只扣掉已知的底牌，按大盲各手牌採取行動的頻率加權。沒有假設前面的人棄掉哪些牌，也沒有把其他位置的 3bet 算進來。',
      {unit:'組',after:1,columnColors:['raise','jam','raise']})},
    {title:'BB 平跟之後，翻到一對 8 能贏過誰？',paragraphs:[
      '把注意力移回大盲的平跟範圍。LJ 開到 2bb，BB 約 64% 平跟，遠多於 3bet。大盲的平跟裡有 K8o、Q8o、J8o、T8o、98o。你拿 87s，翻到一張 8，就算是頂對，對上這些牌還是落後。',
      '改拿 98s，你在 8 高的翻牌能贏過 87o、86o，也有機會在 9 高牌面向 97o 拿價值。看同花連張時，大多會想到能不能聽順。把中一對的情況加進來，才看得到兩手牌的差別。',
      '不過，別因此把 98s 和 87s 的價值想得差太遠。LJ 拿 98s 開池比棄牌多約 0.001 獎金 EV，87s 則少約 0.0008。這兩手都在邊界附近，微小的 EV 差可能受收斂誤差影響。再往下一格，76s 還開了約 37%，可見不能把這個順序套到所有連張。',
    ]},
    {title:'同樣在 HJ，為什麼 65s 從幾乎不開變成幾乎每次都開？',paragraphs:[
      '把全桌固定在 35bb。Chip EV 裡 HJ 的 98s 到 54s 幾乎都開。剩 25% 時，98s 還是每次開，87s 卻只開約 8%，65s 只剩約 1%。到了剩 152 人，87s 和 65s 又幾乎全部回來了，54s 仍然只有約 15%。',
      '是不是越接近泡沫，大盲越常棄牌，這幾手才有機會多開？先比較剩 25% 和 15.2%。兩次 HJ 都開到 2bb，BB 的 3bet 都能加到 8bb。結果大盲的棄牌率從約 37% 降到 28%，反而更常抵抗。',
      '差別在怎麼抵抗。BB 平跟從約 55% 增加到 65%，加到 8bb 則從約 7.8% 降到 6.4%。拿 65s，最不想看到的是被 3bet，連翻牌都看不到。換成 BB 平跟，你有位置，對手也多了 64o、53o 這些和你一起中對時踢腳比較小的牌。',
      '不過 BB 多跟的牌裡也有 96o，翻到一張 6 就能贏過你。剩 152 人時，65s 開池也只比棄牌多約 0.0015 獎金 EV。大盲的回應能解釋一部分，後面還有 CO、BTN 和 SB，不能把整個變化都算在 BB 身上。',
    ],comparison:handsTable('全桌 35bb，HJ 從哪一手開始少開？',hj,stages,['98s','87s','76s','65s','54s','44'],'raise',
      '先看 98s 和 44，兩手在 HJ 幾乎都會開。再看中間這幾手同花連張，最早恢復到八成以上的是 87s。'),
    range:range('面對 HJ 開到 2bb，BB 多用哪些牌平跟？先看 64o，再看 96o',vsHJ,stages,'64o',1)},
    {title:'再把 35bb 換成 25bb 或 50bb',paragraphs:[
      '都剩 152 人，HJ 的 65s 在 25bb 只開約 1%，35bb 和 40bb 幾乎全開，到了 50bb 又降到約 63%。多了 10bb，翻後能多贏一些籌碼，同樣也要承擔更多風險。換一桌還會換到不同的場外碼量分布。',
      '換成 A7o，25bb 每次都開，35bb 只開約四分之一，50bb 幾乎都棄。實戰記得把不同花 A 和同花連張分開調整。原本靠阻擋效果入池的牌，跟想在翻後靠位置實現 equity 的牌，會一起競爭開池範圍最後那一小段。',
    ],range:range('固定 HJ，從 25bb 往上比較 65s、A7o 和 44',later,depths.map(d=>d+'bb'),'65s')},
  ],
  rule:'從前位往後加牌，先找 offsuit broadway，再找同花連張和小對子各自的邊界。用大盲的 3bet 檢查阻擋效果，再用平跟範圍檢查中一對以後的價值。兩個理由指向不同方向時，回頭看賽程和碼量，別只憑一張範圍圖把牌型排成固定順序。',
});
