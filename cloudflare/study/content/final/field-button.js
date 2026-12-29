import nodes from '../../data.js';
import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {opening,versus,ev,combos} from './seat-evidence.js';

const small='ft-18776-BTN',chip='f8048-BTN',large='t17468-BTN';
const depths=[17311,17468,17257,17574].map(id=>({
  hero:'t'+id+'-BTN-BB3',response:'t'+id+'-BB-BTN4-jam'
}));
const {hero,response}=depths[0];
const direct=hero+'-jam',blind='t17311-BB-BTN';
const byDepth=read=>depths.map(({hero:k,response:r})=>[nodes[k].depth+'bb',read(k,r)]);
const round=number=>+number.toFixed(2);

// Compare a jam with folding after the button has already put 2bb in.
// This toy threshold ignores both prizes and any equity when called.
function foldThreshold(id){
  const {depth,pot}=nodes[id];
  const risk=depth-2;
  return round(100*risk/(risk+pot));
}

export const buttonFields=[
  {
    id:'ft-depth-six',title:'拿 A6o 推回去，對方約七成會棄牌，為什麼還要放棄？',
    ...opening(18776,5,7,'A6o','raise',['千人賽','200 人賽','對稱碼量','10bb','15bb','20bb','25bb','BB','4bet','反推'],
      [small,chip,large,'t17311-BTN',blind,direct,...depths.flatMap(x=>[x.hero,x.response])],
      {[blind]:'K6o',...Object.fromEntries(depths.map(x=>[x.response,'AKs']))}),
    holding:'As6d',
    intro:'決賽桌剩八人，你在 BTN 拿 A♠️6🔷，前面五家都棄牌。每人 15bb 時，這手牌只算籌碼會直接推。換成 200 人賽決賽桌，約七成三開到 2bb。換成千人賽，開池的比例超過九成。',
    question:'你開到 2bb，小盲棄牌，大盲只加到 4bb。你敢把剩下的籌碼都推進去嗎？',
    feedback:'千人賽 15bb 的 A6o 約八成會推。縮短到 10bb，對方一樣加到 4bb，這次全部直接推。等到雙方都有 25bb，就算大盲會放掉更多牌，這手也不推了。先看 10bb 為什麼推得動，再看多了哪些風險。',
    sections:[
      {
        title:'想練哪一步，要先知道有幾組能走到那裡',
        paragraphs:[
          'A6o 一共有十二組。只算籌碼 EV（Chip EV），15bb 的 BTN 十二組都直接推。200 人賽同樣 15bb，開到 2bb 的有約 8.8 組。千人賽則有約 10.9 組。',
          '兩場獎金結構不同，200 人賽另外還有開到 10bb 的選項。後面大盲怎麼回應，接下來都用有完整回應的千人賽。'
        ],
        chart:chart('同樣八人各 15bb，BTN 的 A6o 有多常直接推？',()=>[
          ['Chip EV',rate(chip,'RAI','A6o')],['200 人',rate(small,'R15','A6o')],['千人',rate(large,'R15','A6o')]
        ],'一開始就 open jam 的組合，不會再面對大盲 3bet。','jam')
      },
      {
        title:'先縮到 10bb，只改大盲的價格',
        paragraphs:[
          '千人賽每人各 10bb。BTN 用 A6o 開到 2bb，小盲棄牌。大盲推 10bb，底池有 13.5bb，你再補 8bb 就能攤牌。這手每次都棄牌。',
          '換成大盲加到 4bb。你可以補 2bb 看翻牌，也可以加到 10bb。結果 A6o 每次都選後者。兩次都能再放 8bb 進去打光，差別是這次打光之前，大盲還有一次棄牌的機會。'
        ],
        chart:chart('10bb 的 BTN 拿 A6o 開池，遇到兩種 3bet 怎麼做？',()=>[
          ['遇 4bb 推',rate(hero,'R10','A6o')],['遇 4bb 棄牌',rate(hero,'F','A6o')],
          ['遇全下跟',rate(direct,'C','A6o')],['遇全下棄牌',rate(direct,'F','A6o')]
        ],'大盲選擇的牌也不同。要估他加到 4bb 以後有多少牌會棄牌，先看他是拿什麼加的。',['jam','fold','call','fold'])
      },
      {
        title:'大盲已經放了四成籌碼，剩下的六成還能省嗎？',
        paragraphs:[
          '大盲拿 AA 每次都加到 4bb。KK 有約 88% 這樣加，剩下的會平跟。拿 AKo，約一半加到 4bb，另一半起手就推。AKs 四組都加到 4bb。',
          'BTN 接著推，大盲只拿這四手跟注全下。AA 六組全在，AKo 卻只剩約 6.07 組。先按第一次加注的比例把牌留下來，才知道第二次決定願意跟注全下的牌有多少。'
        ],
        chart:chart('大盲先加到 4bb，還會跟到 10bb 的組數',()=>['AA','KK','AKs','AKo'].map(h=>[
          h,handCombos(response,h,'C')
        ]),'加起來約 21.36 組。還沒看到 BTN 底牌，大盲另有約 29.29 組加到 4bb 再遇到全下會棄牌，像 K6o、T9o、J9o。','call',combos)
      },
      {
        title:'拿到 A6o，先扣 A，再扣 6',
        paragraphs:[
          '手上的 A 擋掉三組 AA、一組 AKs，還有三組 AKo。那三組 AKo 只有約一半原本會加到 4bb，所以實際少掉約 1.52 組。把這幾筆扣完，願意跟的強牌只剩約 15.85 組。',
          '手上的 6 卻擋到 K6o。這手原本約六組會加到 4bb，碰到反推時全部棄牌。你拿著 6，這些想打掉的牌先少了約一組半。',
          '扣掉 A6o 後，大盲還有約 4.52 組 K6o 和 5.21 組 T9o 會加到 4bb，合計 9.73 組，遇到全下全部棄牌。光這兩手就占大盲 27.75 組棄牌的三分之一以上。實戰想判斷 A6o 能不能推，除了看自己擋住哪些強牌，還得看對手會不會拿這些不同花牌做 3bet。'
        ],
        chart:chart('大盲加到 4bb，遇到全下會跟注和棄牌的各有幾組？',()=>{
          const groups=opposition(nodes[response],'A6o');
          const count=(code,key)=>round(groups.find(g=>g.code===code)[key]);
          return [['原本會棄牌',count('F','raw')],['原本會跟',count('C','raw')],
            ['扣牌後棄牌',count('F','weight')],['扣牌後跟',count('C','weight')]];
        },'扣完牌，約 27.75 組棄牌、15.85 組跟。兩邊相加才是分母，大盲棄牌率約 64%。',['fold','call','fold','call'],combos)
      },
      {
        title:'願意推，因為被跟以後還打得贏嗎？',
        paragraphs:[
          '把手上的 A6o 分別拿去打兩段牌。第一段是大盲面對 2bb 就推的牌，裡面有更小的 A 和同花連張。第二段是先加到 4bb，願意再補 6bb 的 AA、KK、AK。',
          'A6o 對第一段還有四成五左右，卻全部棄牌。對第二段只剩兩成三，卻能主動推到 10bb。差別就在剛才那 27.75 組能被你打掉的牌。'
        ],
        chart:chart('10bb，A6o 對這兩段牌的估計攤牌勝率',()=>[
          ['BB 直接推',versus(blind,'A6o','R10','eq')],['BB 加到 4bb 再跟',versus(response,'A6o','C','eq')]
        ],'兩段都扣掉自己的底牌，照行動頻率加權，平手各半。對第一段只算籌碼，補 8bb 打 21.5bb 約要 37% 勝率，但這裡輸了會直接拿第八名。')
      },
      {
        title:'既然想讓對手棄牌，拿 K5o 或 T4s 有差嗎？',
        paragraphs:[
          '拿 K5o 也能擋到 KK 和 AK，大盲的棄牌率只比 A6o 低一點。但大盲真的跟注全下時，K5o 的勝率約 17%，還比 A6o 少 6%。',
          '換成 T4s，碰到 AA、KK、AK 反而有約 26% 勝率。可惜這兩張底牌一組跟注全下的牌都擋不到，還擋到原本會棄牌的 T9o。現在連大盲棄牌的次數也變少了。'
        ],
        chart:chart('大盲已加到 4bb，假設 BTN 推，估計大盲有多常棄牌？',()=>['A6o','K5o','T4s'].map(h=>[
          h,versus(response,h,'F','share')
        ]),'實際上 K5o 約 14% 推，T4s 約 20% 推。這兩手推的 EV 都略低於棄牌，可能有收斂誤差。A6o 全下比棄牌多約 0.69，差距明顯得多。','fold')
      },
      {
        title:'大盲加注的幅度，跟不上你要冒的風險',
        paragraphs:[
          '把兩個人都加深。10bb 和 15bb 的大盲都加到 4bb，留給你爭的是同樣的 7.5bb。你推回去還要投入的籌碼，卻從 8bb 增加到 13bb。',
          '到了 20bb，大盲加到 5bb，你還有 18bb。25bb 加到 6bb，你還有 23bb。小尺寸的 4bet 也出現了。A6o 在 20bb 約一成會加到 10bb，直接推只剩不到 1%。'
        ],
        chart:chart('BTN 拿 A6o 開 2bb，碰到大盲非全下 3bet，直接推回去的比例',()=>byDepth(k=>
          rate(k,'R'+nodes[k].depth,'A6o')),'每一列都先限定 A6o 有開到 2bb，再看碰到這個尺寸的 3bet 以後怎麼選。','jam')
      },
      {
        title:'先做個簡化，假設被跟注就一定輸',
        paragraphs:[
          '先只算籌碼。假設推了被跟注，連一張能翻身的牌都沒有。對手要棄牌幾次才打平？把你全下還要投入的籌碼，除以這筆籌碼加上桌上原本的底池。',
          '10bb 時，8 除以 15.5，大盲要棄牌約 52%。25bb 時，23 除以 32.5，門檻已經超過七成。已經開出去的 2bb 算在底池裡，不用再扣一次。'
        ],
        chart:chart('假設被跟注必輸，只算籌碼時大盲需要多常棄牌？',()=>byDepth(foldThreshold),
          '這是在問一次反推要怎麼靠棄牌賺回本金。下一張圖再放回對手實際選擇的牌。')
      },
      {
        title:'只看籌碼，四桌大盲的棄牌率都超過門檻',
        paragraphs:[
          '固定千人賽大盲原本 3bet 後會跟注全下的牌，逐桌扣掉 A6o。10bb 時大盲約有 64% 會棄牌，25bb 時更高，約 72%。四桌都高過剛才只算籌碼的門檻。',
          '拿 25bb 來算，71.57% 的時候贏 9.5bb，28.43% 的時候輸 23bb。兩筆相抵，甚至還多約 0.26bb。真的被跟也還有約 24% 的勝率。'
        ],
        chart:chart('大盲 3bet，BTN 拿 A6o 反推，估計對手有多常棄牌？',()=>byDepth((k,r)=>
          versus(r,'A6o','F','share')),'這個估算沒有推測其他六家棄掉什麼牌。沿用獎金解的對手範圍做籌碼試算，也還沒把對手換成 Chip EV 策略。','fold')
      },
      {
        title:'那 25bb 的推，究竟虧在哪裡？',
        paragraphs:[
          '在 25bb 那一桌，棄牌還有 23bb，推了讓對方棄牌會有 32.5bb。兩個結果都還留在桌上。推了被跟又輸掉，連等別人先出局、往上多拿一階獎金的機會都沒有了。',
          '用同一桌的獎金 EV 重看一次。10bb 的全下比棄牌好，15bb 仍然好。20bb 開始，棄牌反而比較好。不能直接拿獎金解最後這個差額，跟剛才多出來的 0.26bb 相減。'
        ],
        chart:chart('各自在同一桌比較，A6o 推回去的 EV 減掉棄牌 EV',()=>byDepth(k=>
          gap(k,'A6o','R'+nodes[k].depth,'F')),'25bb 時，平跟和加到 12bb 的 EV 也都比棄牌低。原解還有少量小 4bet，實戰先確定主要打法已經改成棄牌。','jam',ev)
      }
    ],
    transfer:'如果 10bb 的大盲從來不用 K6o 和 T9o 加到 4bb，還能期待他面對推回來時有六成多會棄牌嗎？',
    resolution:'拿著 A6o，這兩手原本合計約 9.73 組，面對全下都會棄牌。假設他只刪這兩手，棄牌率就從約 64% 降到 53%。再看他會不會拿別的弱牌填回來，才知道這個 4bet 還能賺到多少次棄牌。',
    rule:'拿一手牌去反推，先分清楚對方加注後會棄牌和會跟注全下的牌。扣掉自己擋住的組合，再拿可能贏的底池和還要冒的風險比。到了決賽桌，還要算進輸光時放棄的獎金機會。'
  }
];
