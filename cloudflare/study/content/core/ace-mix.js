import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {chart} from '../../lesson-chart.js';
import {rangeSwap} from '../../range-swap.js';
import {rate,percent} from './board-measures.js';

const pair=board=>['lj','btn'].map(p=>'srp80-'+p+'-bb-'+board+'-X');
const [lj,btn]=pair('Ah6d3c'),seven=pair('As7d2c'),nine=pair('Ah9d6c');
const swap=ids=>rangeSwap(...ids.map(k=>nodes[k]));
const ladder=(label,ids)=>{
  const {from,borrowedPct,to}=swap(ids);
  return [[label+' LJ',from.pct],[label+' 換打法',borrowedPct],[label+' BTN',to.pct]].map(([s,v])=>[s,+v.toFixed(2)]);
};

function extraBets(){
  const {rows}=swap([lj,btn]);
  return ['A9o','KQs','KQo','K7s','QJo'].map(hand=>{
    const {fromMass,fromPct,toPct}=rows.find(r=>r.hand===hand);
    return [hand,+(fromMass*(toPct-fromPct)/100).toFixed(2)];
  });
}

export const aceMix=dealLesson(lj,'KdQd',[btn,lj+'-vs-R2',btn+'-vs-R2',...seven,...nine],{
  id:'core-ace-mix',topic:'ip_blinds',
  focusByNode:{[lj+'-vs-R2']:'KTo',[btn+'-vs-R2']:'KTo'},
  title:'A63 上下注率相差 15%，BTN 多打的都是後位多開的牌嗎？',
  aim:'固定每一格有幾組，只換下注頻率，找出差距來自哪些手牌',
  tags:['翻牌','Chip EV','SRP','LJ','BTN','BB','80bb','單 A 彩虹','KQs','範圍組成'],
  matchup:{depth:80,pot:'SRP',opener:'LJ',defender:'BB',role:'ip',family:'aceDry'},
  holding:'KdQd',
  intro:'你在 LJ 拿 K🔷Q🔷，80bb 開到 2.3bb，只有大盲跟。翻牌 A❤️6🔷3☘️，底池 6.1bb。大盲過牌。固定底牌和翻牌，只把位置換到 BTN，手上的 K high 會更想下注嗎？',
  question:'BTN 多開了三百多組 LJ 沒在玩的牌。如果拿掉這些牌，多出來的下注還剩多少？',
  feedback:'把原來 LJ 每一格有幾組也保留下來，光是照 BTN 在同一格的打法，下注頻率就從約 71% 上升到 86%。可以從兩邊都有四組的 KQs 看出端倪。',
  sections:[
    {
      title:'先把範圍縮到同一張翻牌',
      paragraphs:[
        '80bb 的單 A 彩虹面，LJ 對大盲的平均 equity 比 BTN 高，卻比 BTN 常過牌。這個差別到了 A❤️6🔷3☘️ 還在嗎？固定 8 人桌、對稱碼量，LJ 和 BTN 輪流開到 2.3bb，只有大盲跟注。翻牌大盲兩次都幾乎全過牌。',
        '先看攤牌權益。現在就把轉牌、河牌發完，贏的拿走底池，平手各分一半，LJ 平均可以拿到約六成。換成 BTN，少了將近 6%。',
        '換個問題。現在誰比較常下注？LJ 下注 71.40%，BTN 下注 86.67%。假如 BTN 多出來的牌有很大一部分過牌很難贏，得靠下注讓對手棄牌才有機會贏下底池，那把它們拿走，兩邊應該就很接近了。'
      ],
      chart:chart('大盲過牌後，開池方的整體權益',()=>[lj,btn].map(k=>{
        const n=nodes[k];
        return [n.actor,percent(n.equity[n.actor])];
      }),'先看整體。固定成手上的 K🔷Q🔷，面對兩個位置各自遇到的大盲，這手牌的權益順序反而會倒過來。')
    },
    {
      title:'保留 LJ 的牌，只換每一格怎麼打',
      paragraphs:[
        '先看 KQs。兩邊翻前都全開，這三張公共牌又碰不到 K 或 Q，所以兩邊各有四組。LJ 拿 KQs 約三成下注，平均打 1.21 組。換成 BTN 的 95.33%，就會打 3.81 組。手牌一組也沒加，已經多出 2.60 組下注。',
        '再把 LJ 有開的 56 種手牌，每一種都這樣換一次。假如 LJ 只有半組，就只給那半組套用 BTN 的下注頻率。尺寸從 2bb 到超過底池都算下注，過牌留在另一邊。',
        '保留 LJ 的 266.62 組，下注率已經到 86.22%。再看 BTN 自己的牌。兩邊都開的 56 種牌，BTN 有 298 組，下注率 86.57%。只有 BTN 開的 58 種牌共 354.85 組，下注率 86.74%。兩批牌下得一樣勤，所以即使後一批超過一半，加起來的 86.67% 和剛才只換打法的結果仍差不到 0.5%。',
        '這個算法在找哪裡發生了變化。它沒有讓大盲重選範圍，也沒有讓雙方針對這張新表重新求解。BTN 願意拿什麼下注，本來就跟自己能帶哪些牌過來、對手會拿哪些牌跟進來有關。'
      ],rangeSwap:{from:lj,to:btn,hand:'KQs'}
    },
    {
      title:'A9o 的下注頻率變化最大，怎麼還比不上 KQo？',
      paragraphs:[
        'A9o 從下注 6.22% 變成 85.69%，差了將近 80%。翻牌已經有一張 A，三張 A 各配三張不同花色的 9，原本還能湊九組。但 LJ 翻前只有 6.4% 會開 A9o。九組乘下來，只帶了 0.576 組到翻牌。',
        '因此就算從全過換到全打，也多不出一組。換成 BTN 的頻率，實際只多了約 0.46 組。KQo 看起來變化小得多，從約 59% 變 84%，可是十二組全在，多打四分之一就有三組。',
        '最後看圖的另一側。K7s 和 QJo 兩手加起來反而少打約 3.4 組，抵掉一整手 KQo 的變化。只盯著多下的牌，最後會把整體增加的幅度估得太高。'
      ],
      chart:chart('用 LJ 的組數計算，改用 BTN 的頻率多下了幾組？',extraBets,
        '往左是更常過牌，往右是更常下注。每手牌一開始能帶幾組到翻牌，影響比格子顏色變多少更大。',null,' 組')
    },
    {
      title:'都是同花 K high，為什麼還有一手往回走？',
      paragraphs:[
        'KQs 和 K7s 在這兩個位置都是翻前全開。翻出 A❤️6🔷3☘️，兩手都還沒有成對，哪一手比較需要靠下注直接拿走底池？',
        '換回手上的 K🔷Q🔷。大盲過牌以後，假設直接攤牌，對上兩個位置各自遇到的大盲範圍，LJ 約有 52.1% 權益，BTN 約有 55%。LJ 拿它下注 24.2%，BTN 下注 96.7%。對面留了哪些強 A，會影響一手 K high 在被跟以後還剩多少機會。',
        '這裡還有一個踢腳的差別。對方有 KJ 或 KT，KQ 現在領先，K7 卻落後。若能用小注讓 KT 棄牌，K7 也多了一層好處。反過來，若對手願意用 KT 跟注，KQ 就能讓踢腳較差的牌留下來。同樣是下一注，這兩手希望看到的回應不同。',
        '先把兩手分開，再看大盲實際拿哪些牌跟注、哪些牌棄牌。大盲如果連一部分 K high 都願意跟，不能把所有 K high 都記成能讓更好的牌棄掉的詐唬。'
      ],
      chart:chart('換位置以後，兩手同花 K high 各有多常下注？',()=>['KQs','K7s'].flatMap(h=>[lj,btn].map(k=>[nodes[k].actor+' '+h,rate(k,'bet',h)])),
        '這次把同一格的四種花色都算回來。LJ 常下 K7s、常過 KQs，到了 BTN 兩手的排序對調。','raise')
    },
    {
      title:'大盲的 KT 到底會不會棄牌？',
      paragraphs:[
        '只看下 2bb 的時候。大盲拿 KTo，面對 LJ 約 99% 棄牌。開池方換成 BTN，KTo 幾乎每次都跟，連 K9o 都跟了 99.65%。K7s 在 LJ 下注能打掉的兩手更好的 K，到了 BTN 兩手都留下來了。',
        '這件事對 KQ 就反過來了。大盲拿 KT 在翻牌跟注，現在領先的是我們。尤其是轉牌同時讓兩人配到 K，對方更有理由再跟一街。原本是 K7 希望打掉的牌，卻是 KQ 希望跟進來的牌。',
        '換成 KTs，對 LJ 也會跟超過九成。後面兩張公共牌可能補出同花，花色也會擋到對手不同的牌，不能把同花跟不同花的 KT 加在一起，就說小注打得掉 KT。'
      ],
      chart:chart('大盲面對 2bb，原本領先 K7 的兩手牌有多常棄牌？',()=>['KTo','K9o'].flatMap(h=>[lj,btn].map(k=>[
        h+' 對 '+nodes[k].actor,rate(k+'-vs-R2','F',h)
      ])),'大盲只看到對手在哪裡開池、怎麼下注。圖上是大盲拿到這一格的決定，還沒有指定開池方的兩張底牌。','fold')
    },
    {
      title:'把 63 換成 72 或 96，哪一段還成立？',
      paragraphs:[
        '保持相同的開池價，翻牌一樣是單 A 彩虹。每次都走三步，先看 LJ 怎麼打，接著保留 LJ 的組數、換成 BTN 的頻率，最後才看完整的 BTN。',
        '在 A♠️7🔷2☘️，換打法之後已經很接近 BTN。A❤️9🔷6☘️ 則還差約 3%。把原來的 6 和 3 換成 9 和 6，會多出一批 BTN 本來就能開、現在又有一對或順子聽牌的牌。像 97o 現在有一對 9，約九成下注。87o 只要來 5 或 T 就有順子，約有九成五下注。',
        '這一步也揭露了拆法的限制。不同牌型的增減可能互相抵銷，最後只差一點，不代表換進來的每一手都無關。尤其是 LJ 翻前不會開的牌，這個比較只能用 BTN 的實際打法，不能替 LJ 捏造一個頻率。'
      ],
      chart:chart('兩張新翻牌，先換打法，再換範圍組成',()=>[
        ...ladder('A72',seven),...ladder('A96',nine)
      ],'每三列看一次。中間一列是試算，頭尾兩列才是兩個位置各自的結果。','raise')
    }
  ],
  transfer:'回到 A❤️6🔷3☘️。想知道 BTN 多打的那些牌從哪裡來，先查變動最大的 A9o，還是 KQo？',
  resolution:'先查 KQo。LJ 翻前帶過來十二組，頻率只要多四分之一，就會多出三組下注。A9o 的頻率變化雖然很大，能帶來的量連半組都不到。',
  rule:'比較兩個位置的下注頻率，先保留共同手牌原來的組數，只換每一格的打法。找出影響大的那幾手，再回去查另一邊會拿什麼牌跟。'
});
