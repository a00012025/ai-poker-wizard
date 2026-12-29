import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opening,versus,ev,combos} from './seat-evidence.js';
import {openingChanges} from './field-evidence.js';

const short='t17468-CO',middle='t17257-CO',deep='t17574-CO';
const big='t17257-BB-CO',before='t17468-BB-CO-jam',after=big+'-jam';
const chip='f8048-CO',other='ft-18776-CO';
const chipLadder=[chip,'ft-7927-CO','ft-7930-CO'];
const otherLadder=[other,'ft-18914-CO','ft-19083-CO'];
const ladder=[short,middle,deep];
const kings=['K5s','K6s','K7s','K8s'];

// Count the overlap of hands leaving on the first step and joining on the second.
// Only changes in fold weight count. A different opening size is not a return.
function recovered(){
  const a=actionOverlap(nodes[short],nodes[middle],'fold').rows;
  const b=actionOverlap(nodes[middle],nodes[deep],'fold').rows;
  const amounts=a.map(({hand,before,after},i)=>[
    hand,Math.max(0,Math.min(after-before,b[i].before-b[i].after))
  ]);
  const total=amounts.reduce((s,[,n])=>s+n,0);
  const show=amounts.filter(([h])=>['66','K7s','77'].includes(h)).sort((a,b)=>b[1]-a[1]);
  return [...show,['所有手牌',total]].map(([h,n])=>[h,+n.toFixed(2)]);
}

const cutoff={
  id:'ft-depth-cutoff',title:'CO 從 15bb 到 25bb，中間少開的五十六組，後來回來了幾組？',
  ...opening(17468,4,7,'K7s','raise',['千人賽','200 人賽','BB','對稱碼量','15bb','20bb','25bb','K5s','44','66','JTo'],
    [short,...chipLadder,...otherLadder,middle,deep,big,before,after],{[big]:'A5o',[before]:'AJo',[after]:'AJo'}),
  holding:'Kd7d',
  intro:'千人賽剩八人，每家 15bb，前面四家棄牌到 CO。拿 K🔷7🔷，大約九成會開 2bb。換成全桌 20bb，幾乎整手消失。加深到 25bb，它又回來了，這次每次都開。',
  question:'兩端的 CO 都開約 28%，中間那桌只開約 24%。可以先記 20bb，再把棄牌的那幾手加回去嗎？',
  feedback:'先拿兩手牌檢查。15bb 的 44 全部直接推，20bb 蓋，25bb 也蓋。JTo 剛好從另一邊進來，15bb、20bb 都很少開，到了 25bb 全開。這種加回去的記法會同時漏掉兩件事。',
  sections:[
    {
      title:'先把 28% 拆成開池和全下',
      paragraphs:[
        '三桌剩下的八家都一樣深，獎金結構相同，兩家打光的風險溢價都是約 13.13%。盲注和前注也都一樣，沒人跟就收 2.5bb。',
        '15bb 的 CO 直接推和開 2bb 各占一半左右。到了 20bb，全下少了 12%，開池只多 8%。剩下的 4%，就落在原本會玩、現在直接棄牌的牌。'
      ],
      chart:chart('三桌都是 CO 第一個入池，開到 2bb 和直接推各占多少？',()=>ladder.flatMap(k=>{
        const d=nodes[k].depth;
        return [[d+'bb 開池',rate(k,'R2')],[d+'bb 推',rate(k,'R'+d)]];
      }),'到 25bb，直接推已經不用了。總共開池從 27.89% 降到 23.79%，又回到 27.92%。',['raise','jam','raise','jam','raise','jam'])
    },
    {
      title:'少開 4%，桌上少掉的是哪些牌？',
      paragraphs:[
        '15bb 到 20bb，光是 A2o、A3o 就合計少掉約二十組。33、44 一起退出，又少掉十二組。先不管用什麼尺寸，只要還願意入池就留下來。',
        '20bb 到 25bb，A2o 還是全部棄牌，33、44 也還沒回來。這次最明顯的是 JTo，一手就多開約十一組，另外 Q8s、T9s 各多了四組。'
      ],
      chart:chart('把每次換深度，多開和少開的組數分開算',()=>[
        ...openingChanges(short,middle).map(([,v],i)=>[i?'到 20bb 多開':'到 20bb 少開',v]),
        ...openingChanges(middle,deep).map(([,v],i)=>[i?'到 25bb 多開':'到 25bb 少開',v])
      ],'第一步大約退出五十六組，第二步加入五十九組。下一步才問，裡面有多少是同一批牌。',['fold','raise','fold','raise'],combos)
    },
    {
      title:'只有同一格先減少又增加，才算回來',
      paragraphs:[
        '先算 66。原本六組都推，20bb 時開池加上推只剩約 1.59 組，25bb 又開滿六組。中間少下去的 4.41 組，後來全部回來。',
        '再算 K7s。15bb 開約 3.56 組，20bb 幾乎沒開，25bb 開滿四組。能算回來的，最多只有第一步少掉的約 3.55 組。剩下不到半組是新加進來的。'
      ],
      chart:chart('各手牌原先退出，後來又進入開池範圍的組數',recovered,
        '最後一列是全部 169 格加總，已包含上面三手。原本少掉的五十六組，後來回來約二十一組，連四成都不到。','raise',combos)
    },
    {
      title:'44 不能推了，改開 2bb 就好嗎？',
      paragraphs:[
        '拿 44 推，最想逼走的是有兩張高牌可以追你的牌。15bb 時，大盲拿 KTo 面對 2bb 每次都平跟。直接推，大盲卻每次都棄牌，連 55、66、77 這些領先你的對子也都放掉。',
        '到 20bb，為了同樣的 2.5bb 要多推 5bb。大盲蓋牌的比例確實提高了，這手牌推的 EV 還是掉到棄牌以下。那開池呢？兩桌都一樣，開池也過不了棄牌這一關。',
        '同桌的 A5o 也不想直接推 20bb，全下比棄牌少約 0.017。差別在於，改開到 2bb，A5o 比棄牌多約 0.009。從 15bb 加深到 20bb，44 整手棄掉，A5o 只換了開池尺寸。'
      ],
      chart:chart('千人賽 CO 拿 44，各種開法的 EV 減掉棄牌 EV',()=>[short,middle].flatMap(k=>{
        const d=nodes[k].depth;
        return [[d+'bb 推',gap(k,'44','R'+d,'F')],[d+'bb 開池',gap(k,'44','R2','F')]];
      }),'15bb 主要靠直接推。到了 20bb，兩種開法都虧。這時先刪掉 44，再去看 55 和 66 的邊界。',['jam','raise','jam','raise'],ev)
    },
    {
      title:'大盲棄牌更多，跟注全下時剩下的牌會怎樣？',
      paragraphs:[
        '看大盲的 AJo。15bb 面對 CO 推，幾乎每次都跟注。到了 20bb 每次都棄牌。用 44 來看，少遇到一手自己還領先的兩張高牌。另一方面，88 也從跟七成多變成全部棄牌，這次少遇到的是大對子。',
        '把所有跟注全下的牌放回去，扣掉手上的兩張 4，估計被大盲跟注全下時的勝率從 37.4% 降到 35.7%。你更常直接收下底池，同時也得多投入籌碼去對抗剩下那批牌。'
      ],
      chart:chart('BTN、小盲已經棄牌，大盲拿 AJo 和 88 各有多常跟注 CO 全下？',()=>['AJo','88'].flatMap(h=>[
        [h+'・15bb',rate(before,'C',h)],[h+'・20bb',rate(after,'C',h)]
      ]),'20bb 用 44 推是假設，對手的策略固定用他面對 CO 整段全下時的打法。兩個位置都棄牌到大盲只是其中一條路。','call')
    },
    {
      title:'回來看 K7s。20bb 不開，K5s 怎麼還開超過一半？',
      paragraphs:[
        '這次先固定千人賽 20bb，四手都是同花 K。K5s 開約 68%，往上移到 K6s 和 K7s 幾乎都棄牌，K8s 才開始又常看到開池。',
        '假設只有大盲平跟，K5s 對他的範圍估計約 50% 勝率，K7s 還多一點，約 51%。所以要找 5 的好處，可以換去看大盲會拿什麼反推。'
      ],
      chart:chart('20bb 的 CO 拿到同花 K，開到 2bb 的比例',()=>kings.map(h=>[h,rate(middle,'R2',h)]),
        'K5s 開池比蓋牌只多 0.00020，K7s 少 0.00254。兩格顏色看起來差很多，EV 的差距卻很小。','raise')
    },
    {
      title:'大盲會拿 A5o 反推，A7o 卻不會',
      paragraphs:[
        '大盲拿 A5o 面對 CO 的 2bb，約 95% 推。你有一張 5，A5o 從十二組剩九組，這裡就少了約 2.84 組反推。大盲的 55 又有約 39% 推，你手上的 5 再擋掉約 1.18 組。',
        '拿 K7s 就沒有這兩筆。大盲的 A7o 和 77 都不推。把其餘手牌也算進去，K5s 比 K7s 少碰到約四組反推。'
      ],
      chart:chart('扣掉 CO 底牌後，大盲用來反推 20bb 的組數',()=>kings.map(h=>[h,versus(big,h,'R20','weight')]),
        '四組除以 1,225，只差約 0.34%。這是可以驗證的好處之一，還沒算 BTN、小盲，以及被跟後的翻牌。','jam',combos)
    },
    {
      title:'25bb 回來的 K7s，和第一次開滿的 JTo',
      paragraphs:[
        '到了 25bb，CO 只開 2bb。大盲反推從約 11% 降到 6%，平跟反而從約 31% 升到 47%。K7s 和 JTo 都更常有機會帶著位置看翻牌。',
        '兩手到了這裡都開滿。回到 15bb，JTo 開池本來就有點吃力，K7s 則貼著打平的位置。要用實戰好記的方法，先把 K7s 當成要看後面對手的邊界，把 44 當成短碼用全下爭底池的牌。'
      ],
      chart:chart('三桌都只看開 2bb，相對蓋牌多多少 EV？',()=>['K7s','JTo'].flatMap(h=>ladder.map(k=>[
        h+' '+nodes[k].depth+'bb',gap(k,h,'R2','F')
      ])),'JTo 到 25bb 才明顯站到正的一邊。K7s 在 15bb 和 20bb 的數字都很小，頻率不需要記到小數點。','raise',ev)
    },
    {
      title:'換一場比賽，20bb 還是少開那一桌嗎？',
      paragraphs:[
        '200 人賽最後八人，獎金結構跟千人賽不同。這次 CO 的總開池頻率從 15bb 的約 29% 降到 20bb 的約 23%，再回到 25bb 的約 29%。中間仍然少開一大截。',
        '切到只算籌碼的 Chip EV，三個深度卻一路多開。拿 44 來看，15bb 推，20bb 和 25bb 改開 2bb，根本沒有把這一對放掉。'
      ],
      chart:chart('把開池、開大和直接推都算進來，CO 總共開多少？',()=>chipLadder.flatMap((k,i)=>[
        ['籌碼',k],['200 人',otherLadder[i]]
      ].map(([label,key])=>[nodes[key].depth+'bb '+label,+(100-rate(key,'F')).toFixed(2)])),
      '200 人賽在 15bb 和 20bb 還能分別開到 10bb 和 15bb，CO 幾乎沒選。先把所有入池方式算在一起，再比較兩條曲線。','raise')
    },
    {
      title:'20bb 更常開 K5s，會不會只是這一場剛好如此？',
      paragraphs:[
        '只算籌碼，20bb 的 K5s 和 K7s 都會每次開到 2bb。換到 200 人賽的決賽桌，K5s 約五成半開，K7s 不到 4%。兩手跟千人賽的順序相同。',
        '再回到 15bb 和 25bb，200 人賽的 K7s 都開到九成八以上。所以這次可以把要特別留意的地方縮到 20bb，拿 K7s 開池前，多看一次身後有哪些人願意反推。'
      ],
      chart:chart('同樣 20bb，CO 拿這兩手開到 2bb 的比例',()=>['K5s','K7s'].flatMap(h=>[
        ['籌碼 '+h,rate(chipLadder[1],'R2',h)],['千人 '+h,rate(middle,'R2',h)],['200 人 '+h,rate(otherLadder[1],'R2',h)]
      ]),'兩場的開池結果可以互相檢查。剛才大盲用 A5o、55 反推的組數只適用於千人賽，200 人賽的防守需要另外確認。','raise')
    }
  ],
  transfer:'拿到 A5o，15bb 常常推。加深到 20bb，也要像 44 一樣整手刪掉嗎？',
  resolution:'這手改開到 2bb 就好。20bb 的 A5o，推比棄牌少約 0.017，開池卻多約 0.009。把 44、A5o、JTo 並排，分別能看到退出、改尺寸和後來才大量加入的牌。',
  rule:'從短碼往上學，先把原本推的牌分成兩邊。開池仍能賺的留下，連開池也虧的放掉。等到範圍再擴大，另找會受惠於大盲多平跟、少反推的牌。'
};

export const lateFields=[cutoff];
