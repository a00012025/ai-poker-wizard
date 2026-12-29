import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handEV} from '../../frequency.js';
import {classes} from '../../hand-classes.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {count} from '../flop/deep-family.js';
import {caller,firstBets,opening,round} from '../flop/short-report-study.js';
import {leading,middleLesson,versusBlind} from '../flop/middle-short-study.js';

const seats=['UTG+1','LJ'].map(p=>versusBlind(10,p,'king'));
const table=[...seats,leading];
const blind=caller(leading),reply='br-'+blind+'-RAI';
const kings=['KQo','KQs'];
const series=(label,read)=>table.map(m=>[m.opener+' '+label,read(m)]);

function allIn(){
  const groups=kings.map(h=>opposition(nodes[reply],h).find(r=>r.code==='C'));
  return [
    ...groups.map((g,i)=>[kings[i]+' 對跟注全下',round(g.eq*100)]),
    ...groups.map((g,i)=>[kings[i]+' 對 AA',round(g.kept.find(x=>x.name==='AA').eq*100)])
  ];
}

export const middleBlind=middleLesson('kings',leading,'KQo',{
  topic:'blinds_ip',also:seats,extra:[reply],
  title:'10bb，HJ 入池 27%，看到他開 2bb 還能用這個範圍嗎？',
  aim:'先把直接推的手牌移走，再看大盲的 KQs 和 KQo 各自怎麼走到翻牌',
  tags:['KQo','KQs','AA','開池範圍','全下','領打','K85','Q85'],
  focusByNode:{[reply]:'A3o',[opening(leading)]:'AA'},
  holding:'KsQd',
  intro:'8 人桌，每人 10bb。前面三家棄牌到 HJ，HJ 開到 2bb，CO、BTN 和小盲都棄牌。你在大盲拿 K♠️Q🔷。直覺上，HJ 都能玩四分之一以上的牌了，KQ 不是很適合直接推嗎？',
  question:'把對手換成 UTG+1、LJ、HJ，開池都只加到 2bb，大盲能平跟的牌會越來越多嗎？',
  feedback:'先回到 HJ 還沒行動的時候，看看那四分之一的牌裡，有幾手只開到 2bb，又有幾手直接全下。',
  sections:[
    {title:'HJ 願意玩的牌，九成以上直接推了',paragraphs:[
      '輪到 UTG+1，前面還沒人入池，他有 19% 左右的牌會玩。再往後兩個位置，輪到 HJ 才開池，入池率增加到 27%。這裡只看加到 2bb 和直接推兩個選擇。',
      '把全下的牌移開，原本 HJ 的 27% 只剩 0.94%。換算一下，假設看他玩了一百手，有九十六、七手在翻前就推了。能讓你決定補 1bb 看翻牌的，大概只有三、四手。',
      '現在已經看到他選 2bb，就只能從這一小部分牌開始想。假如把剛才整個入池範圍放進來，會多算一大批其實用另一個價格在打的牌。'
    ],chart:chart('每次棄牌到這個位置，願意玩多少？其中有多少開 2bb？',()=>[
      ...series('入池',m=>round(100*(1-nodes[opening(m)].actions[0].freq))),
      ...series('開 2bb',m=>rate(opening(m),'R2'))
    ],'上下兩組都用該位置拿到的全部手牌當分母。下面那組已經算在上面。',[null,null,null,'raise','raise','raise'],'%',2)},
    {title:'AA 放進來的比例減半，怎麼反而更容易碰到？',paragraphs:[
      'UTG+1 拿到 AA，六組都會開到 2bb。HJ 拿到 AA，只有 52.5% 這樣開，換算約 3.15 組。如果只看 AA 本身的打法，很容易以為後面遇到它的機會變小了。',
      '把 169 格手牌依組合數和開到 2bb 的頻率加總。UTG+1 約有 34 組，HJ 只有 12 組多。AA 減少，其他牌減少得更快。結果 HJ 開池之後，單看他自己的範圍，差不多四手就有一手 AA。',
      '這一步還沒扣掉大盲的底牌。拿到一張 A，六組 AA 先剩三組。拿到 KQ，一組 AA 都沒擋到。先看清楚這個差異，等等才知道反推的時候要擔心哪一段。'
    ],chart:chart('只看開到 2bb 的牌，AA 佔多少？',()=>table.map(m=>{
      const id=opening(m);
      return [m.opener,round(100*count(id,'R2','AA')/count(id,'R2',...classes))];
    }),'每格有混合頻率，按格子加總和整體頻率換算會有些微尾差。',null,'%',2)},
    {title:'大盲加回去的牌變多，留下來看翻牌的牌變少',paragraphs:[
      '三個位置都開 2bb，大盲都只要再補 1bb。假如開池越後面，大盲就越能便宜看翻牌，平跟率應該一路上升。結果剛好相反，從 47% 降到 34%。',
      '其中一部分去了全下。像 KQs 對 UTG+1 都跟，對 LJ 和 HJ 都推。KJs 對 LJ 還有 98% 平跟，對 HJ 也全部直接推了。不過也有一些牌直接放棄。拿 Q9o 對 UTG+1 和 LJ 都跟，對 HJ 只跟一半左右。',
      '把平跟和推加起來，整體防守從約 56% 降到 51%。原本多出來的反推，還補不回平跟減少的部分。'
    ],chart:chart('大盲面對開到 2bb，各有多少平跟、多少全下？',()=>[
      ...series('平跟',m=>rate(caller(m),'C')),...series('全下',m=>rate(caller(m),'RAI'))
    ],'大盲少拿一手牌平跟，可能是改成直接推，也可能是棄牌。兩種情況都會讓平跟看翻牌的範圍少掉這手牌。',['call','call','call','jam','jam','jam'],'%',2)},
    {title:'大盲會推 KQs，那 KQo 呢？',paragraphs:[
      '回到對手是 HJ 的這一手。拿 KQo 推，從輪到大盲決定的地方算，還有 0.433bb 的 EV。比蓋牌好。問題是，平跟能賺到 0.454bb。兩個選項都能賺，推卻會少賺一點。',
      '換成 KQs，平跟多賺 0.398bb，推卻多賺 0.457bb。差別只要大過原本平跟領先的 0.021bb，兩個選項就會交換位置。結果 KQo 全部跟注，KQs 全部直接推。',
      '這裡看起來一個全部跟注、一個全部直接推，兩個決定的 EV 差其實都不到 0.04bb。實戰對手開池的組成不一樣，邊界也可能跟著變。'
    ],chart:chart('大盲同樣拿 KQ，兩種選擇各賺多少？',()=>kings.flatMap(h=>[
      [h+' 平跟',handEV(blind,h,'C')],[h+' 全下',handEV(blind,h,'RAI')]
    ]),'看同一手牌時，先跟它自己的下一個選項比。',['call','jam','call','jam'],'bb',2)},
    {title:'多了同花，反推多賺在哪裡？',paragraphs:[
      '大盲全下，HJ 拿 A3o 會放棄，拿 AA 當然跟注，連一部分 QTo 都願意跟。先開到 2bb 的 QTo 只有 0.84 組，約 37% 願意跟注，到攤牌只剩約 0.31 組。分別拿 KQs 和 KQo，把被手牌擋到的組合扣掉，在這張跟注全下表裡，兩次都還剩約 7.84 組。雖然這兩手同樣沒有擋到 AA，真的遇到 AA，能贏到的底池份額卻不一樣。',
      '用每種手牌對打的攤牌權益，按照剩下多少組願意跟注全下來加權。KQs 對 HJ 跟注範圍的權益高出約 3%。大盲推 10bb，HJ 跟注，底池共 21.5bb。同樣被跟注一次，這 3% 就值約 0.65bb。',
      '這個試算只移除大盲的兩張底牌，沒有還原前面六家蓋牌對剩餘牌張的影響。也還沒乘上被跟注的機會。拿它來看哪一段讓同花多賺，再用上一張圖的原解比較整手 EV。'
    ],chart:chart('大盲推了被跟注，KQ 可以分到多少底池？',allIn,
      '兩種 KQ 對 AA 都落後，但同花那手多了一條能追過去的路。',null,'%',2)},
    {title:'所以翻牌出 K，還能把所有 KQ 放回去嗎？',paragraphs:[
      '最後真的拿 K♠️Q🔷 平跟。底池 5.5bb，兩家各剩 8bb。翻牌 K❤️8🔷5☘️，你有頂對。把 K❤️ 換成 Q❤️，變成 Q❤️8🔷5☘️，還是頂對。',
      '先別急著幫這一手安排下注。看大盲整個範圍，第一張牌面會先打約 37%，第二張卻幾乎全部過牌。兩張都留有 KQo，也都少了翻前反推的 KQs。接下來要比的，就是兩邊還剩下哪些別的 K 和 Q。',
      '圖裡把一百次發到這張翻牌當成起點。大盲先打的那部分，HJ 就沒機會做延續下注了。只有輪到他行動的那幾次，才乘上他面對過牌的下注頻率。'
    ],chart:chart('每一百次看到這張翻牌，誰會先下第一注？',()=>firstBets(leading),
      '第一注換人了。兩張牌面各是整個範圍的分配，還不能指定 KQo 本身一定下注或過牌。','raise',' 次',2)}
  ],
  transfer:'如果對手拿 KQs 翻前也很喜歡只跟，分析翻牌時應該先改哪裡？',
  resolution:'大盲的平跟範圍先放回四組同花 KQ。再翻出 K❤️，其中 K❤️Q❤️ 不能用了，這次只多三組頂對。若翻前只有一半會跟，就只多 1.5 組。接下來還要確認他少推的牌是不是都改跟了。',
  rule:'短碼先分開看直接推、開池、反推和平跟。到了翻牌，按前面實際選的價格重算兩家的組合。'
});
