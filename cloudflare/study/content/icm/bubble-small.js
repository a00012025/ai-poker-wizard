import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {against,opponentGroup} from '../core/bubble-charts.js';
import {shortBlind} from './short-bb-tree.js';
import {equityWithout} from '../core/defence-ranges.js';

const positions=['UTG+1','LJ','HJ'];
const all=positions.flatMap(shortBlind);
const lojack=shortBlind('LJ');
const [,early,late]=lojack;
const matched=[early,late];
const suited=['A5s','A8s','A9s'];
const strategy=(t,h)=>opponentGroup(t.blind,h,'R'+t.price);
const minRate=(hand,code)=>Math.min(...all.map(t=>rate(t.small,code,hand)));
const tags=['ICM','非對稱','泡沫','LJ','BB','15bb','3bet','4bet'];

function smallWeight(t,hand,include){
  const rows=strategy(t,hand).kept.filter(x=>include(x.name));
  return +rows.reduce((sum,x)=>sum+x.w,0).toFixed(2);
}

export const bubbleSmall=[
  {
    id:'bubble-middle-wheel',title:'大盲沒有直接推。為什麼 A5s 要推回去，A9s 平跟，KQo 反而得棄牌？',
    tags:[...tags,'UTG+1','HJ','阻擋'],focus:'A5s',
    approachStudy:'approach/far/LJ-reply-2-4.5/160/A5s/jam/180',
    pressurePreset:{track:'far',hero:2,villain:7,remaining:160},
    replayFrom:late.small,
    nodeIds:[...all.map(t=>t.small),...all.map(t=>t.shove),late.blind,late.open,early.blind],
    holding:'As5s',
    intro:'千人賽剩 160 人，LJ 有 35bb，拿 A♠️5♠️ 開到 2bb。其他人都棄牌到 BB。BB 剩 15bb，卻只加到 4.5bb。這裡 LJ 幾乎每次都加到 15bb。把 5 換成 9，LJ 偏好的加注尺寸就變了。',
    question:'同樣有一張 A，A9s 的踢腳更好，為什麼更少拿去推？',
    feedback:'先比較兩手牌擋掉多少 AA。接下來的差別，要從大盲另一邊那些很弱的牌找。',
    sections:[
      {title:'先找十二個情境都能用的判斷',paragraphs:[
        '八家從 UTG 到 BB 依序是 45、50、35、25、40、20、10、15bb。固定這八個碼量，分別讓 UTG+1、LJ 和 HJ 開到 2bb。每個位置再看四個階段，剩 25%、18%、16% 和 15.2%。',
        '先確認三手牌能不能走到這一步。A5s、A9s 和 KQo 在這十二個情境都是全開。其他人棄牌，BB 有時候加到 4.5bb，有時候加到 5bb。先把 BB 直接推 15bb 的部分放到旁邊。',
        '十二個情境分別算一次，再把每個打法出現最少的那一次挑出來。連最低的頻率都接近 100%，這時候才有把握，這三手牌的分工在這張桌子上相當穩定。'
      ],chart:chart('面對 BB 非全下 3bet，十二個情境裡各自最低的頻率',()=>[
        ['A5s · 推回去',minRate('A5s','R15')],
        ['A9s · 平跟',minRate('A9s','C')],
        ['KQo · 棄牌',minRate('KQo','F')]
      ],'每一列是一手不同的牌，最低點也可能在不同階段。三個百分比不用加總。',['jam','call','fold'])},
      {title:'如果有 A 就要加，怎麼解釋 A9s？',paragraphs:[
        '先回到 LJ 這一手。BB 加到 4.5bb，放進去的 AA 有六組。假設拿 A♠️5♠️，還沒發出去的三張 A 可以兩兩搭配，AA 剩三組。換成 A♠️9♠️，AA 也一樣剩三組。',
        '再拿 KQo 比較。手上的 K 和 Q 各能擋掉三組 KK 和 QQ。問題是去看大盲的策略，KK、QQ 這時都不走 4.5bb，AA 卻六組都在。KQo 看起來能擋住大對子，剛好沒擋到這個尺寸裡的 AA。',
        'A5s 和 A9s 都有機會把最難對付的牌減半，這只能解釋它們和 KQo 的部分差別。剩下那張小牌，有沒有機會讓大盲拿一手更差的牌繼續玩？'
      ],chart:chart('剩 160 人，BB 對 LJ 加到 4.5bb，手上還可能有幾組 AA？',()=>
        ['A5s','A9s','KQo'].map(h=>[h,smallWeight(late,h,x=>x==='AA')]),
        '想用阻擋牌選 4bet，先確認那一段強牌真的會用眼前這個尺寸。',null,' 組')},
      {title:'大盲拿更小的 A，誰比較想留他看翻牌？',paragraphs:[
        '拿 A9s 平跟，碰到 BB 的 A8o、A7o 或 A5o，兩邊如果都只中一對 A，九踢腳就有機會讓大盲再跟注。把這一類更小的 A 加起來，約有 4.30 組。',
        '換成 A5s，可以用踢腳贏的只剩 A2、A3、A4，合計約 1.22 組。反過來大盲拿 A6 到 A9 的牌，還有約 3.45 組。兩邊都只中一對 A，這次要小心再跟注的人換成 LJ。',
        '再拿 A8s 放到中間。原本 A9s 能贏的 A8o，現在可能要分底池。更重要的是 BB 的 A9o 從差不多打平，變成踢腳比自己好。'
      ],chart:chart('扣掉 LJ 的手牌，BB 加到 4.5bb 的牌裡有幾組踢腳更小的 A？',()=>
        suited.map(h=>[h,smallWeight(late,h,x=>x[0]==='A'&&+x[1]<+h[1])]),
        '同花和不同花都算。只有兩家都用到自己的踢腳，這個差別才會反映在攤牌結果裡。',null,' 組')},
      {title:'把推回去要放棄的平跟算進來',paragraphs:[
        '現在 LJ 再補 2.5bb，底池有 10.5bb，BB 剩下的 10.5bb 剛好一個底池。LJ 翻後在後面行動，還有機會用一個決定把剩下的籌碼打進去。',
        'A9s 對大盲加到 4.5bb 的範圍有 45.12% 攤牌勝率。把牌留著打，平跟相對於棄牌有 0.14404 個獎金解 EV 單位。推回去也有 0.08304，但比平跟少了 0.061。',
        'A5s 只有 35.11% 攤牌勝率，平跟還有 0.13417，能中同花、小順子的機會都留著。可是推回去有 0.14272，這次加注略勝。A8s 則落在兩者之間，推比平跟多 0.00491，兩種打法都會出現。'
      ],chart:chart('LJ 加到 15bb，相對於跟 4.5bb 的 EV 差',()=>
        suited.map(h=>[h,gap(late.small,h,'R15','C')]),
        '正值代表推回去較好。換一張踢腳，兩個選項的順序就可能對調。',null,' GTOW EV')},
      {title:'同樣擋不住 AA，KQs 怎麼還能跟？',paragraphs:[
        'LJ 拿 KQo，只看補 2.5bb 之後的底池，2.5 除以 10.5 約是 23.81%。KQo 對 BB 這段範圍，攤牌權益明明有 31.94%，為什麼還得棄牌？',
        '23.81% 的前提，是補完就能攤牌，只用籌碼計算。現在 BB 後面還有整個底池能下。碰到 A 高的翻牌，KQo 落後BB 用來加到 4.5bb 的許多弱 A。沒有一對，也沒聽到順子的時候，還願意再放多少籌碼？',
        '換成 KQs，兩張同花多了聽花、成花的機會，翻牌只出一張同花也還有後門。兩手牌都沒擋住 AA，但 KQo 平跟的 EV 比棄牌低 0.01925，KQs 平跟卻多 0.09846，跟注率有 99.77%。'
      ],chart:chart('KQo 和 KQs 對 BB 加到 4.5bb 的範圍，各有多少攤牌勝率？',()=>
        ['KQo','KQs'].map(h=>[h,against(late.blind,h,'R4.5')]),
        '攤牌勝率能先看出同花的價值。真正要選平跟，還要看翻後能不能把這些勝率兌現。')},
      {title:'如果大盲直接推 15bb 呢？',paragraphs:[
        'LJ 拿 A5s，剛才幾乎都願意打到 15bb。現在換成 BB 先推，LJ 在四個階段都蓋。再查 UTG+1 和 HJ，另外八次也都蓋。',
        '同樣要再拿出 13bb，自己推還有機會讓對方棄牌。對方先推，只能靠攤牌分到底池。剩 160 人，A5s 對這批推牌的攤牌勝率約 41.52%，只比單算籌碼的 41.27% 門檻高一點，考慮獎金以後已經不夠。',
        'A9s 更能看出差別。面對 BB 加到 4.5bb 或 5bb，LJ 四個階段都幾乎每次平跟。換成 BB 直接推 15bb，剩 250 人時 LJ 有 98.59% 跟注，剩 180 人只跟七成多，從剩 160 人開始就全部棄牌。'
      ],chart:chart('BB 直接推 15bb，LJ 拿 A9s 還會跟嗎？',()=>
        lojack.map(t=>[t.label,rate(t.shove,'C','A9s')]),
        '同一手牌面對兩種尺寸，有一條路線很穩定，另一條卻從幾乎全部跟注變成全部棄牌。','call')},
    ],
    rule:'看阻擋牌，先確認對手把強牌放在哪個尺寸。自己有兩手都能擋 AA 的牌，再比較哪一手平跟更能留下會跟注的弱牌。',
    transfer:'同樣是同花 A，想找一手對賽程更敏感的牌，可以從哪裡開始？',
    resolution:'試著看 A8s。LJ 面對 BB 同樣加到 4.5bb，剩 180 人只推回去 4.57%，剩 160 人卻推了 85.37%。下一步可以先找 BB 的 A9o 在這兩個階段去了哪裡。'
  },
  {
    id:'bubble-middle-eight',title:'都是加到 4.5bb，LJ 的 A8s 怎麼從跟九成變成推八成？',
    tags:[...tags,'踢腳','A8s'],focus:'A8s',
    approachStudy:'approach/far/LJ-reply-2-4.5/160/A8s/jam/180',
    pressurePreset:{track:'far',hero:2,villain:7,remaining:160},
    replayFrom:late.small,
    nodeIds:matched.flatMap(t=>[t.small,t.blind,t.open,t.shove]),
    intro:'LJ 有 35bb，開到 2bb，後面都棄牌，輪到 15bb 的 BB 加到 4.5bb。拿 A8s，千人賽剩 180 人時，LJ 有 95.43% 平跟。剩 160 人，手上的牌和對方的加注尺寸都沒變，平跟只剩 14.62%。',
    question:'把 8 換成 9，這兩個階段卻都幾乎全部跟注。是什麼東西剛好落在 8 和 9 中間？',
    feedback:'先看大盲加到 4.5bb 的範圍。哪幾手會壓制 A8s，換成 A9s 就沒那麼難打？',
    sections:[
      {title:'同一個價格，先確認兩家還可以做什麼',paragraphs:[
        '從 UTG 到 BB 的籌碼分別是 45、50、35、25、40、20、10、15bb。剩 180 和 160 人，兩次 LJ 的 A8s 和 A9s 都四組全開。輪到 BB，兩次都有平跟、加到 4.5bb 和全下三種防守方式。',
        'BB 加到 4.5bb，輪回 LJ 的時候，底池有 8bb。你再跟 2.5bb，翻牌底池是 10.5bb，正好等於 BB 的後手。推回去加到 15bb，現在多放 13bb，換對手決定要不要打光。',
        'A8s 增加的全下，幾乎全都來自原本的平跟。可是 A9s 和 A8s 每次都能擋掉三組 AA，兩手牌都沒有因為泡沫接近就多了一張阻擋牌。'
      ],chart:chart('LJ 面對 4.5bb，兩手牌加到 15bb 的比例',()=>
        ['A8s','A9s'].flatMap(h=>matched.map(t=>[h+' · '+t.label,rate(t.small,'R15',h)])),
        '先固定這一張桌子和加注尺寸，才看得出 A8s 和 A9s 哪一手先換打法。','jam')},
      {title:'去大盲那邊找一張 9',paragraphs:[
        '大盲面對 LJ，剩 180 人有 1.44% 加到 4.5bb，剩 160 人還有 1.26%。光看整個範圍只少了 0.18%。',
        '單獨把 A9o 拿出來。剩 180 人，BB 拿 A9o 幾乎都跟，只有 0.17% 加到 4.5bb。剩 160 人，這個加注增加到 19.59%。同時原本有 13.25% 會加的 A3o，現在只剩 0.31%。',
        'LJ 的 A8s 如果選擇平跟，原本很希望對手拿 A3o，兩邊都中 A 的時候對方可能繼續跟注。換成對手拿 A9o，中 A 就沒有那麼開心了。'
      ],chart:chart('BB 拿同一手牌，加到 4.5bb 的比例怎麼變？',()=>
        ['A9o','A3o'].flatMap(h=>matched.map(t=>[h+' · '+t.label,rate(t.blind,'R4.5',h)])),
        '每一列先固定大盲拿到圖上的牌，還沒扣掉 LJ 的兩張底牌。','raise')},
      {title:'19.59% 的 A9o，到底還有幾組？',paragraphs:[
        '先拿 A♠️8♠️。牌堆裡剩下三張 A，每張 A 都可以搭配三張不同花的 9，大盲還能拿到九組 A9o。九組乘上 19.59%，實際走到 4.5bb 的就有 1.76 組。',
        '換成 A♠️9♠️。大盲只剩三張 A 和三張 9 能配，九種裡面有三種是同花，所以 A9o 只剩六組。六組乘回去約 1.18 組。',
        '兩手牌差了大約 0.59 組。更大的差別在攤牌。A8s 對 A9o 只有約 34.8% 勝率。A9s 對 A9o，踢腳打平，還多了做成同花的機會，約有 52.5%。'
      ],chart:chart('先固定 LJ 的兩張底牌，BB 還有幾組 A9o 加到 4.5bb？',()=>
        ['A8s','A9s'].flatMap(h=>matched.map(t=>[h+' · '+t.label,smallWeight(t,h,x=>x==='A9o')])),
        '剩 180 人時，兩手牌差的還不到 0.01 組。要先有足夠多的 A9o 真的拿來加注，擋掉一張 9 才明顯。',null,' 組')},
      {title:'只拿掉這一手，A8s 的勝率回得去嗎？',paragraphs:[
        '既然找到 A9o，可以做一個簡單的驗算。先保留剩 160 人時 BB 的整段加注範圍，接著只拿掉 A9o，其他牌各自加多少都不變。再把剩下的對手組合重新加權。',
        'A8s 的攤牌勝率從 40.41% 回到 41.50%，離剩 180 人時的 45.68% 還差約 4.2%。所以 A9o 確實有影響，單看它卻解釋不了整段變化。',
        '再看最強的 AA。扣掉 A8s，兩次都剩三組，但 BB 加到 4.5bb 的牌從 13.11 組縮到 10.85 組。AA 佔比就從 22.88% 升到 27.65%。同一手牌的數量沒變，在縮小的範圍裡卻更容易碰到。'
      ],chart:chart('A8s 對 BB 加到 4.5bb 的範圍的攤牌勝率',()=>[
        ['180 人',against(early.blind,'A8s','R4.5')],
        ['160 人',against(late.blind,'A8s','R4.5')],
        ['160 人 · 扣 A9o',equityWithout(strategy(late,'A8s'),['A9o'])]
      ],'只移除大盲的 A9o，沒有讓兩家重新調整策略。這個比較只能估出一手牌對攤牌勝率的影響。')},
      {title:'能推回去，還值得平跟嗎？',paragraphs:[
        '剩 180 人，LJ 拿 A8s 平跟比推回去多 0.01304 個獎金解 EV 單位。剩 160 人，換成推回去略好，多了 0.00491。雖然兩階段的平跟率相差超過 80%，平跟和推的 EV 仍然很接近。小差距也可能受收斂誤差影響。',
        'A9s 就不一樣了。剩 160 人，A9s 平跟的 EV 比全下高了 0.061。面對多出來的 A9o，A9s 可以擋掉一部分，剩下的也比較好打。至於 A8s，平跟牌力被壓制，才更值得考慮把底池當場拿走。',
        '接著要把牌桌轉過來。LJ 拿 A8s 推回去，BB 的 A9o 真的有那麼容易蓋嗎？先看價格。大盲要再放 10.5bb，最後底池 31.5bb，單算籌碼需要三分之一勝率。考慮獎金，輸掉就出局的那一方還要多想一層。'
      ],chart:chart('LJ 平跟比加到 15bb 多多少 EV？',()=>
        ['A8s','A9s'].flatMap(h=>matched.map(t=>[h+' · '+t.label,gap(t.small,h,'C','R15')])),
        '每一列只比較同一個決策的兩個行動。正值代表平跟更有利。',null,' GTOW EV')},
    ],
    rule:'找出一手能解釋變化的對手牌，先扣掉自己的底牌算它還有幾組。再試著把這幾組拿掉，看看原來的差距還剩多少。',
    transfer:'如果 BB 把原本會加到 4.5bb 的牌改成直接推 15bb，LJ 還能用 A8s 延續剛剛的打法嗎？',
    resolution:'這裡大盲先推，LJ 的 A8s 在剩 180 和 160 人全部棄牌。要小心這個結論只適用於目前的直接推範圍。對手若把更多原本加到 4.5bb 的牌改成直接全下，還得把那批牌放進去重算。'
  },
];
