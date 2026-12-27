import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {comboWeight,rate} from '../../third-weights.js';
import {combos,ev,premium,versus} from './seat-evidence.js';

const bb='t17687-BB-CO',chip='s17687-BB-CO';
const co='t17687-CO',open='s17687-CO';
const tags=['千人賽','決賽桌','ICM','Chip EV','BB','CO','17bb','15bb','3bet jam'];
const decide=(hand,metric,more=[])=>({
  focus:hand,nodeIds:[bb,chip,co,open,...more],
  strategyStudy:'strategy/t17687/7/4/BB-CO/'+hand+'/'+metric,
  rotation:{id:'t17687',hero:7,villain:4,metric:'rp'}
});
const hands=(list,read)=>list.map(h=>[h,read(h)]);
const both=(label,read)=>[['Chip EV '+label,read(false)],['決賽桌 '+label,read(true)]];
const sample=['QJs','A9s','AQs'];

function openAces(id,pattern){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code==='R2');
  const rows=Object.entries(n.hands).filter(([h])=>pattern.test(h));
  return +rows.reduce((s,[h,x])=>s+comboWeight(h,x,i),0).toFixed(2);
}

const cover={
  id:'ft-two-left',title:'大盲多 2bb，為什麼 QJs 推、A9s 跟，AQs 卻只加到 5bb？',
  ...decide('QJs','jam'),holding:'QsJs',tags:[...tags,...sample,'風險溢價'],
  intro:'千人賽決賽桌，最後八人。你在大盲有 17bb，手上是 Q♠️J♠️。前面棄到全桌最短的 CO，他有 15bb，開到 2bb。BTN 和小盲都棄牌。你能讓他出局，自己就算打光輸了也還有 2bb。',
  question:'多這 2bb，是不是就能比 Chip EV 跟得更寬、推得更多？',
  feedback:'大盲明明能 cover CO，跟注和全下的比例卻都下降。可是只看 QJs，剛好從每次跟注變成每次都推。要找出多推了哪些牌，得先看看那個 2bb 裡面有什麼。',
  transfer:'如果 CO 一樣拿 15bb，卻照著 Chip EV 的範圍開到 2bb，你還會把這篇的全下範圍直接搬過去嗎？',
  resolution:'先檢查他改成直接推的牌。假如十二組 ATo 都拿去 open jam，你再推 QJs，就不會碰到這十二組。少了哪些跟注或棄牌，要看他本來會拿 ATo 怎麼回應。光知道對手開到 2bb 的比例變小，還不能決定自己要多推或少推。',
  rule:'你比 CO 多 2bb，這手只有他可能被你淘汰。要判斷哪些牌想全下，先拆開對手的開池和 open jam，再把自己跟注、非全下 3bet 和直接推的 EV 放在一起看。',
  sections:[
    {title:'先看這 2bb 幫你省了多少風險',paragraphs:[
      '從 UTG 開始，八個位置依序是 23、29、75、35、15、20、26、17bb。你的籌碼只比 CO 多。假設兩人打光，他輸了就拿第八名。你輸了只剩 2bb，會變成全桌唯一低於 20bb 的人。',
      '你對上最大碼 LJ，風險溢價約 13%。換成對 CO，降到約 8%。差了約 5 個百分點，確實少了一些壓力。但反過來看，CO 對你也只有約 8.7%，跟你差不到 1 個百分點。',
      '只看兩人打光時的獎金壓力，對 CO 比對 LJ 小。要不要爭這一池，還得看對手開了哪些牌。至於你跟 CO 誰比較怕打光，差距沒有想像中大。'
    ],chart:chart('同一桌，打光時各自要多承擔多少風險？',()=>[
      ['BB 對 LJ',premium(17687,7,2)],['BB 對 HJ',premium(17687,7,3)],
      ['BB 對 CO',premium(17687,7,4)],['CO 對 BB',premium(17687,4,7)]
    ],'每列從左邊那位玩家看風險溢價。這是兩人打光的參考值，不能直接加在補 1bb 看翻牌的底池賠率上。')},
    {title:'同一個 CO，進池變少，開到 2bb 反而變多',paragraphs:[
      '先用完全相同的座位和籌碼，只計算 Chip EV。CO 大約玩 30%，其中約 18% 開到 2bb，另外 12% 直接推。這兩個比例都是輪到 CO 還沒有人進池時，拿全部起手牌來算。',
      '把獎金算進來，CO 只玩約 23%，可是約 20% 都開到 2bb。原本直接推的那一大段只剩不到 3%。',
      '你如果只看總開池率，會以為大盲現在遇到的是一個更窄的範圍。可是真正輪到你決定要不要再加注時，前面的人已經選了 2bb。'
    ],chart:chart('CO 第一個進池，兩種尺寸各用多少？',()=>[
      ...both('開到 2bb',ft=>rate(ft?co:open,'R2')),
      ...both('全下 15bb',ft=>rate(ft?co:open,ft?'R15':'RAI'))
    ],'兩桌的 CO 後面都有三家，三家都能讓他出局。',['raise','raise','jam','jam'])},
    {title:'多出來的牌，先從 ATo 找',paragraphs:[
      '拿 ATo，兩種解的 CO 都會玩。只算籌碼時，他直接全下。到了決賽桌，十二組全部改成開到 2bb。KJo 也從大約一半直接推，變成全部開到 2bb。',
      '再把 CO 開到 2bb 的 Ax 拆成兩組。踢腳從 2 到 9 的，從約 51 組增加到 81 組。踢腳從 T 到 K 的，也從約 34 組增加到 55 組。前面那位 CO 並沒有只把弱 A 留給你。',
      '另一個方向也有例子。KQs 在 Chip EV 全部開到 2bb，決賽桌卻約 94% 用 open jam。不能把直接推的牌整段搬回 2bb 就算完了。'
    ],chart:chart('CO 開到 2bb 的範圍，哪些 Ax 變多？',()=>[
      ...both('A2 到 A9',ft=>openAces(ft?co:open,/^A[2-9]/)),
      ...both('AT 到 AK',ft=>openAces(ft?co:open,/^A[TJQK]/))
    ],'同花和不同花一起算，不含 AA。現在還沒扣掉你在大盲拿到的兩張牌。',null,combos)},
    {title:'大盲多了什麼動作？',paragraphs:[
      '底池已經有 4.5bb。大盲只要再放 1bb，跟完就有 5.5bb。兩桌的價格完全一樣，跟注的比例卻從約 61% 降到約 30%。',
      '這些少跟的牌有沒有改成推，去壓迫那位最短碼？看全下，它也從 16% 降到約 12%。唯一增加的進攻方式，是加到 5bb。',
      '打到有效 15bb，輸了剩 2bb。只加到 5bb，手上還有 12bb，對方推回來時你仍然能棄牌。這個選項讓一些不願拿 15bb 冒險的牌也能進攻。'
    ],chart:chart('CO 開到 2bb，大盲如何防守？',()=>[
      ...both('跟注',ft=>rate(ft?bb:chip,'C')),
      ...both('加到 5bb',ft=>rate(ft?bb:chip,'R5')),
      ...both('推到 15bb',ft=>rate(ft?bb:chip,'R15'))
    ],'同一桌三種方式相加就是總防守率。只算籌碼時約 78%，決賽桌約 46%。',['call','call','raise','raise','jam','jam'])},
    {title:'全下變少，QJs 卻從一次都不推變成每次都推',paragraphs:[
      '只看三手同花牌。Chip EV 裡，QJs 平跟，A9s 和 AQs 幾乎都推。考慮獎金以後，這三手牌的全下頻率幾乎整個反過來。',
      '再把全下以外的選項點開來看，A9s 全部改成跟注，AQs 全部改成加到 5bb。兩手都不推，但接下來想打的底池大小不同。'
    ],chart:chart('只看全下，三手同花牌各自走向哪一邊？',
      ()=>sample.flatMap(h=>both(h,ft=>rate(ft?bb:chip,'R15',h))),
      '每兩列是同一手牌。這裡的 100% 是拿到這手牌都推，沒有用整個範圍當分母。','jam')},
    {title:'如果攤牌勝率越高就越想推，順序應該剛好相反',paragraphs:[
      '你拿 QJs，對決賽桌 CO 開到 2bb 的範圍只有約 44% 權益。對方有不少 A 高，連 A6 都暫時領先你。推有機會打掉現在還領先的牌，但也得承擔被更強範圍跟注的代價。',
      '拿 A9s 時，情況剛好有一部分倒過來。只要手上有一張 A，對方拿到小 A 的機會也變少。就算他有，A9s 本來就領先 A2 到 A8。讓這些牌棄掉，跟你拿 QJs 時能得到的好處不一樣。',
      '最後看 AQs，面對原本的開池範圍有約 62% 權益。這時候值得多問一個問題，直接推會不會打掉一批原本願意跟你加到 5bb 的弱牌？'
    ],chart:chart('固定 CO 已經開到 2bb，大盲三手牌的攤牌權益',
      ()=>hands(sample,h=>versus(co,h,'R2','eq')),
      '先扣除大盲的兩張底牌，再用 CO 各組開到 2bb 的頻率估算。沒有假定對方會拿整個開池範圍跟注全下，也沒有還原其他六家的棄牌。')},
    {title:'先比較全下和跟注，還不能停在這裡',paragraphs:[
      'QJs 全下確實比平跟好，差約 0.016。A9s 卻是跟注比全下好，差約 0.067。三手裡，全下比平跟多賺最多的反而是 AQs。',
      '如果牌桌上只想得到推和跟，很可能就拿 AQs 推了。還有第三個選項沒有比較。'
    ],chart:chart('決賽桌，大盲全下比跟注多賺多少？',()=>hands(sample,h=>gap(bb,h,'R15','C')),
      '同一份決賽桌解的獎金 EV 差距。負值表示跟注比較好，不能把這些數字當成大盲數。',null,ev)},
    {title:'再把加到 5bb 放回去，順便比較 AQo',paragraphs:[
      'AQs 加到 5bb 又比全下多約 0.008。AKs 也往這個方向走。可是一樣拿 AQ，換成不同花，全下就比加到 5bb 好。',
      'AQs 被平跟後，還能在不少翻牌拿到最大同花聽牌。更重要的是，加到 5bb 能讓對手選擇跟注或再推，留下用不同牌力繼續的空間。到底是哪幾手會繼續，要回到 CO 的回應去看。',
      'AQs 兩種加注的差距很小，仍可能受到收斂誤差影響。實戰先記住最明顯的區別。這三手面對同一個開池，最不適合直接推的是中間那手 A9s。'
    ],chart:chart('決賽桌，加到 5bb 比推到 15bb 多賺多少？',
      ()=>hands(['AQs','AKs','AQo'],h=>gap(bb,h,'R5','R15')),
      '每一列都是同一手牌的兩個選擇。比較完最強的兩個行動，才知道不照最高頻打法時會少賺多少。',null,ev)}
  ]
};

const change=['A2s','A4s','A5s','A9s','AJs','AQs'];
const strong=['ATs','AJs','AQs','AKs'];
const wheel={
  id:'ft-two-wheel',title:'剩 15bb，為什麼大盲會把 A5s 推進去，卻留下 A6s 跟注？',
  ...decide('A5s','jam'),holding:'Ah5h',tags:[...tags,'A5s','A6s','A9s','AJs','AQs','同花 A'],
  intro:'決賽桌還剩八個人。CO 只剩 15bb，開到 2bb，其他人都棄牌。你在大盲有 17bb，拿到 A❤️5❤️。上一手如果是 A❤️6❤️，你會怎麼打？',
  question:'兩手都有一張 A，都能聽到最大同花。差一點踢腳，真的會讓你從幾乎每次都推，變成每次都只跟注嗎？',
  feedback:'這份解確實在 5 和 6 之間換了打法。先把兩手分開看，再沿著同花 A 往上找。你會發現還有兩個地方，踢腳愈大，全下的比例反而愈低。',
  transfer:'如果你只記住 A2s 到 A5s 可以推，下一桌換成相同的籌碼分布、只算 Chip EV，最容易在哪兩手多推？',
  resolution:'A4s 和 A5s。只算 Chip EV 時，前者九成以上跟注，後者幾乎每次都跟注。再看強一點的 A9s，反而從決賽桌的每次跟注變成幾乎每次都推。先確認對手會把哪些 A 拿去 open jam，才能判斷留下來跟注的價值。',
  rule:'先用 A5s、A9s 和 AQs 各想一次。小 A 推了，能不能打掉踢腳更大的 A？中間的 A 跟注，能留下多少自己領先的牌？最強的 A 加到 5bb，能不能讓對手用更多弱牌繼續？',
  sections:[
    {title:'先把 A2s 到 A7s 排成一列',paragraphs:[
      '這桌從 UTG 到 BB 依序有 23、29、75、35、15、20、26、17bb。CO 是全桌最短碼，你只比他多 2bb。跟注只要再放 1bb。要是推到有效 15bb 被跟注，輸了就只剩 2bb。',
      '先看最小的三手，幾乎每次都推。到 A5s 還有約 95% 全下，下一手 A6s 卻全部跟注。這裡有兩個問題可以分開來看。A5s 的勝率有比較高嗎？全下又比跟注好多少？'
    ],chart:chart('決賽桌，大盲拿到這手牌有多常全下？',()=>hands(['A2s','A3s','A4s','A5s','A6s','A7s'],h=>rate(bb,'R15',h)),
      '這六手都不棄牌，也幾乎不加到 5bb。其餘的比例都拿來跟注。','jam')},
    {title:'A5s 比 A6s 多了一條順子，差多少？',paragraphs:[
      '假設最後五張公共牌是 2、3、4、J、K，沒有人有同花。A5 可以用兩張底牌湊出順子，A6 只有 A 高。換成 A、8、4、J、K，兩手有一樣的頂對，這次 6 才有機會靠踢腳贏 5。',
      '把所有牌面都算進去，面對 CO 開到 2bb 的整個範圍，兩手的權益只差約 0.14 個百分點。光看這一列，很難想像兩手的全下頻率差了 95 個百分點。',
      '再往上看，A9s 的權益已經超過五成，ATs 更高。這兩手卻也每次都跟注。權益提高的同時，跟注的 EV 也在變。'
    ],chart:chart('面對 CO 開到 2bb 的範圍，大盲有多少權益？',
      ()=>hands(['A2s','A5s','A6s','A9s','ATs','AJs'],h=>versus(co,h,'R2','eq')),
      '扣掉自己兩張牌後，用 CO 的開池頻率加權。這裡還沒有篩掉面對全下會棄牌的手牌，也沒有模擬其他六家棄牌。')},
    {title:'全下比例差 95 個百分點，選錯的代價也差這麼多嗎？',paragraphs:[
      '拿 A5s 時，你只要補 1bb 就能看到翻牌。全下要把更多籌碼放進去，換來的是有機會直接贏下桌上的 4.5bb。拿 A6s 也一樣。我們可以逐手把全下的 EV 減掉跟注的 EV。',
      '結果 A5s 全下還略低了 0.00065。這種微小的差距可能來自求解的收斂誤差。雖然解裡大多數時候都推，實戰改成跟注，損失可能非常小。',
      'A6s 跟注的優勢開始變得明顯，到 A9s 差距又大了約四倍。比起把 A5s 推得不夠多，更值得檢查的是自己有沒有把 A9s 也一起推掉。'
    ],chart:chart('決賽桌，同一手牌全下比跟注多賺多少？',
      ()=>hands(['A2s','A3s','A4s','A5s','A6s','A9s'],h=>gap(bb,h,'R15','C')),
      '小於零代表跟注較好。數值使用這桌的獎金 EV 單位，不能直接當成 bb。',null,ev)},
    {title:'如果只算 Chip EV，先看看哪些 A 已經不在了',paragraphs:[
      '把獎金拿掉，桌上每個人的籌碼都不變。這時 CO 拿 A9o、ATo、AJo 全部直接推，A8o 也有約 94% 直接推。既然現在他只開到 2bb，你拿 A9s 就很少遇到這幾手。',
      '這個變化對不同的同花 A 有不同的影響。少了 A8o，A9s 跟注後少了一手同時中 A 能向它收費的牌。拿 A5s 卻剛好相反，少了一手中 A 會被它壓制的牌。',
      '下面先看只算 Chip EV 的結果。原本看到 A4s、A5s 會想推，這次兩手都大多跟注。往右找到 A9s，反而幾乎每次都推。'
    ],chart:chart('Chip EV，同一個 CO 開到 2bb，大盲有多常推？',()=>hands(change,h=>rate(chip,'R15',h)),
      '兩桌都只看 CO 開到 2bb 後輪到大盲的決策。','jam')},
    {title:'回到決賽桌，同時拿到頂對，誰比較容易多跟注一次？',paragraphs:[
      '現在 CO 拿 A8o、A9o 和 ATo 都開到 2bb。假設你用 A9s 跟注，翻牌是 A♠️7🔷3☘️，對手有 A8o。兩家都中頂對，如果雙方過牌，轉牌來了 2🔷，你就有機會下注向 A8o 拿價值。換成你拿 A5s，想跟注對手的下注，就得考慮反向隱含賠率。',
      '如果改成翻前全下，能打掉 A8o 對 A5s 特別有幫助。可是一樣打掉 A8o，A9s 就少了跟它一起看翻牌的機會。同一張 A 有阻擋效果，踢腳卻會改變你希望對手拿哪些牌繼續。',
      '這是拿一手牌做比較。CO 還有 ATo、AJo，也有口袋對和兩張高牌。要知道整體結果，就得把所有開池組合和各自的回應一起算進去。'
    ],chart:chart('決賽桌，再看一次同樣六手牌的全下頻率',()=>hands(change,h=>rate(bb,'R15',h)),
      '可以先對照 A5s 和 A9s，再往右看 AJs 和 AQs。','jam')},
    {title:'到 AJs 又推，AQs 為什麼突然不推了？',paragraphs:[
      '先只比較推和跟。ATs 還是跟注好，AJs 開始全下比較好。再往上兩手，全下贏過跟注的幅度甚至更大。',
      '如果停在這裡，你可能會把 AJs、AQs、AKs 都放在同一組。剛才的圖卻告訴我們，AQs 根本沒有全下。少算了哪一個選項？'
    ],chart:chart('決賽桌，全下比跟注多賺多少？',()=>hands(strong,h=>gap(bb,h,'R15','C')),
      '數字愈大，直接推相對於跟注愈有利。',null,ev)},
    {title:'最後把加到 5bb 放回來',paragraphs:[
      '加到 5bb，CO 還可以補 3bb 跟注，也可以再推剩下的籌碼。越有能力面對對手再推、被跟注後又能用好踢腳向較弱的 A 拿價值的牌，越值得比較這條路。',
      'AJs 加到 5bb 比直接推少約 0.017。AQs 加到 5bb 卻比直接推多約 0.008，AKs 的差距又更大一點。同樣都是全下頻率下降，A6s 改成跟注，AQs 改成另一個 3bet 尺寸。',
      '下次遇到相似的 15bb，先看對手有沒有把中等的 Axo 拿去 open jam。再看自己手上的同花 A，哪幾手值得花 1bb 留住對手的弱牌，哪幾手希望現在就讓對手棄牌。最後才比較最強的牌想加到多少。'
    ],chart:chart('決賽桌，加到 5bb 比直接推多賺多少？',()=>hands(strong,h=>gap(bb,h,'R5','R15')),
      'ATs 雖然加到 5bb 比推好，兩個選項仍都輸給跟注。接近零的差距要保留求解誤差。',null,ev)}
  ]
};

const reprice='contrast-'+bb+'-R5',shoved='contrast-'+bb+'-R15';
const four=['QJs','A5s','A9s','AQs'];
function removedAces(hero,eq=false){
  const group=opposition(nodes[shoved],hero).find(g=>g.code==='F');
  const aces=group.kept.filter(c=>c.name.startsWith('A'));
  const size=aces.reduce((s,c)=>s+c.w,0);
  const value=eq?100*aces.reduce((s,c)=>s+c.w*c.eq,0)/size:size;
  return +value.toFixed(2);
}

const targets={
  id:'ft-two-targets',title:'對手都棄 65%，為什麼 A5s 常推，A9s 卻每次跟注？',
  ...decide('A5s','jam',[reprice,shoved]),holding:'As5s',tags:[...tags,...four,'阻擋效應','拒絕權益'],
  intro:'千人賽剩八人。CO 15bb 開到 2bb，BTN、SB 都棄牌。你在大盲還有 17bb。假設你知道自己推到 15bb，對手大約會棄牌三分之二。現在發給你 A♠️5♠️，你想推嗎？',
  question:'如果把 5♠️ 換成 9♠️，對手幾乎一樣常棄牌，被跟注時你的勝率也差不多。這兩手要不要一起推？',
  feedback:'A5s 約 95% 全下，A9s 卻全部跟注。我們先從 CO 拿到哪一手牌會棄牌開始算。對手把差不多的牌丟掉，對這兩手的價值可以差很多。',
  rule:'看到一手想拿來全下的牌，先想對方會棄掉哪些現在還贏你的牌。再想如果只跟注，那些本來會棄的牌有多少會在翻牌跟你中一樣的對，卻輸給你的踢腳。',
  transfer:'對手把 KQo 從遇到全下必棄，改成一半跟注。你會先檢查自己的 QJs 還是 AQs？',
  resolution:'先看 QJs。KQo 是你很希望打掉的一手，兩家都中 Q 時還會被 K 踢腳壓制。AQs 則希望對手用 KQo 跟注。不過要判斷改變了多少 EV，還得知道他為此少跟了哪些牌，或整體跟注率也一起升高。',
  sections:[
    {title:'先把自己的兩張底牌扣掉',paragraphs:[
      '只看 CO 開到 2bb、遇到大盲全下的解，他約 64% 棄牌。換成你已經看見自己的底牌，這個比例會有一點不同。例如你拿 A♠️5♠️，他就不能拿 A♠️K♠️ 跟注，也不能拿 A♠️8🔷 棄牌。',
      '照這個方式，每次固定一手大盲的牌，重新把 CO 能拿到的組合算一遍。四手的棄牌率最多只差約 1 個百分點。如果只記得「有一張 A，能擋掉對手的強牌」，還很難決定要推哪一手。'
    ],chart:chart('大盲推到有效 15bb，CO 有多常棄牌？',
      ()=>hands(four,h=>versus(shoved,h,'F','share')),
      '從 CO 實際走到這裡的組合扣掉大盲的兩張牌，乘上各自的棄牌率。沒有模擬其他六家棄牌，以下按底牌重算的數字都是近似值。','fold')},
    {title:'只看對方會棄的 A 高',paragraphs:[
      '這桌有個很方便的例子。CO 的 A8o、A9o 都會開到 2bb，也都會面對全下棄牌。你拿 QJs，光是這兩手就能打掉 24 組比你強的 A 高。',
      '換成手上有一張 A，A8o 只剩九組。你拿 A9s，除了 A，還多擋住一張 9。再把其他同花 A、不同花 A 一起算進去。',
      '很巧的是，拿 A5s 和 A9s 都能打掉約 60 組 A 高。那這 60 組牌，兩手一樣想讓它們棄牌嗎？'
    ],chart:chart('CO 開到 2bb 又棄給全下的 Ax 有幾組？',()=>hands(four,h=>removedAces(h)),
      '每種起手牌都按開到 2bb 的比例和遇到全下的棄牌比例加權。只計算含一張 A 的手牌。',null,combos)},
    {title:'拿 A8o 來比，中頂對是誰想繼續收費？',paragraphs:[
      '假設大盲只跟，翻牌 A❤️7🔷3☘️。CO 拿 A8o。你拿 A5s，兩家都中頂對，你接著要是一路跟注，可能因為踢腳較小輸掉不少籌碼。換成 A9s，同一個翻牌，輪到他擔心踢腳不夠大。',
      '把 CO 面對全下會棄的 A 高都放進來。A5s 對上這一段只有約 44% 權益，A9s 卻有約 65%。所以即使都能打掉差不多 60 組，A5s 推了能讓很多現在領先自己的牌棄牌，A9s 推了卻常打掉自己壓制的牌。'
    ],chart:chart('只跟 CO 會棄的 Ax 攤牌，大盲的權益',()=>hands(four,h=>removedAces(h,true)),
      '這裡刻意讓一群原本會棄牌的手牌打到攤牌，看看留下它們對哪一手比較有利。')},
    {title:'還有 KQo、55 和 66',paragraphs:[
      'CO 不只會棄掉 A 高。KQo、55、66 遇到全下也都棄牌。你拿 QJs，能打掉比你踢腳大的 KQo，還能讓兩手目前領先你的口袋對直接放棄。',
      '面對 CO 全部會棄的牌，QJs 的權益還不到一半。換成 A9s 則有六成多。QJs 如果跟注，有位置的 CO 還可以拿其中一些牌在翻牌繼續下注，把你的兩張高牌打掉。'
    ],chart:chart('把所有棄牌都算回來，大盲對這一段有多少權益？',
      ()=>hands(four,h=>versus(shoved,h,'F','eq')),
      '這張圖和上一張的差別在分母。現在包含 CO 不帶 A 的棄牌。')},
    {title:'被跟注的時候，A9s 也沒比 A5s 好多少',paragraphs:[
      '能打掉強牌當然好，但如果遇到跟注幾乎沒勝算，推起來還是很辛苦。CO 的 77、AJo 都會跟。ATo 也有約 79% 跟注。',
      '這次 A5s 和 A9s 各有約 32% 權益。A9s 踢腳比較大，可是對方願意拿來跟注的 Ax 大多從 AT 往上。兩手同樣容易遇到比自己更大的 A。A5s 還能用兩張底牌湊出 A 到 5 的順子。',
      '再看 QJs。它面對整個開池範圍的權益比 A9s 低，真的被跟注時反而比較高。遇到 ATo，Q 和 J 都能幫你反超，A9s 中 A 卻還是落後。'
    ],chart:chart('固定 CO 已經選擇跟注全下，大盲的權益',
      ()=>hands(four,h=>versus(shoved,h,'C','eq')),
      '這是底池權益，還要考慮決賽桌的獎金結構，才能比較全下和跟注的價值。')},
    {title:'對方棄牌和跟注都看過了，自己還能只補 1bb',paragraphs:[
      '兩手同花 A 的棄牌率相近，被跟注時勝率也相近，真正拉開差距的地方在這裡。A9s 平跟可以保留很多更小的 A。推和跟相比，A9s 全下少了約 0.067，A5s 兩個選項卻幾乎平手。',
      'A5s 的全下頻率雖然很高，原解顯示的 EV 還略低於跟注，這點可能受到收斂誤差影響。要簡化打法，先把 A9s 留在跟注範圍裡。'
    ],chart:chart('原解裡，全下比跟注多賺多少？',
      ()=>hands(four,h=>gap(bb,h,'R15','C')),
      '前面按組合重算的權益只用來解釋原因。這裡直接比較同一桌解的兩個選擇。',null,ev)},
    {title:'AQs 又不一樣，考慮只加到 5bb',paragraphs:[
      'AQs 全下比跟注好很多。它願意把底池打大，問題變成要怎麼加注，才能讓對方用自己希望遇到的牌繼續。',
      '例如 KQo 面對全下會棄牌。你只加到 5bb，他反而有約 72% 再推，另有約 14% 會跟注。這時候拿 AQs，會希望 KQo 怎麼做？',
      '再看 55 和 66。面對 5bb，前者直接推，後者幾乎每次跟注。兩手面對你直接推卻都會棄牌。'
    ],chart:chart('CO 已經開到 2bb，遇到這兩個尺寸各棄多少？',
      ()=>['55','66','KQo','QJs'].flatMap(h=>[reprice,shoved].map((id,i)=>[h+' 對 '+(i?'全下':'5bb'),rate(id,'F',h)])),
      '只看有開到 2bb 的組合。55 原先僅約 0.89 組走到這裡，不能當成全部六組都會開池再推。','fold')},
    {title:'留下來的牌，讓 AQs 面對再全下有多少勝率？',paragraphs:[
      '如果大盲直接推，AQs 遇到跟注約有 48% 權益。改成 5bb，遇到對手再推，權益提高到約 53%。要是對手只跟，AQs 對他的平跟範圍有將近六成權益。',
      '這三個比例都只看指定的回應。要比較整個策略，還有對方直接棄牌多常發生、拿到平跟後能實現多少權益，以及再推後自己是否跟注。'
    ],chart:chart('大盲拿 AQs，CO 選擇繼續後的三種對手',
      ()=>[['5bb 後 CO 跟注',versus(reprice,'AQs','C','eq')],['5bb 後 CO 再推',versus(reprice,'AQs','R15','eq')],
        ['直接推，CO 跟注',versus(shoved,'AQs','C','eq')]],
      '三列的對手範圍各不相同。第一列還有翻後決策，不能把將近六成權益直接當成已拿到的底池。')},
    {title:'最後回到大盲的選擇',paragraphs:[
      '把所有後續算進去，AQs 加到 5bb 比直接推多約 0.008，這個差距仍小。QJs 要是也加到 5bb，卻比直接推少了約 0.20。',
      '你用 QJs 也能讓 KQo 再推，可是這次對方踢腳更大。AQs 願意留下來的牌，剛好是 QJs 想在翻前打掉的牌。'
    ],chart:chart('同樣拿一手牌，加到 5bb 比全下多賺多少？',
      ()=>hands(four,h=>gap(bb,h,'R5','R15')),
      'A9s 加到 5bb 優於全下，仍然不如跟注。三個選項都比過，才能知道這手牌最適合放在哪裡。',null,ev)}
  ]
};

const raiseFromChip='contrast-'+chip+'-R5';
const faceJam=reprice+'-R15',chipJam=raiseFromChip+'-RAI';
const weak=['A2o','A3o','A4o','A5o','A6o','A7o'];
const again=['A3o','A6o','A7o','ATo','AQs'];
function withoutPayJump(h){
  const reply=opposition(nodes[reprice],h).find(a=>a.code==='R15');
  const amount=nodes[bb].stacks[4]-5;
  return +(reply.eq*(nodes[faceJam].pot+amount)-amount).toFixed(3);
}

const reraise={
  id:'ft-two-reraise',title:'A3o 加到 5bb，CO 推回來。底池賠率夠了，為什麼還要棄？',
  ...decide('A3o','raise',[reprice,raiseFromChip,faceJam,chipJam]),holding:'As3d',
  tags:[...tags,'A3o','A5o','A6o','ATo','AQs','4bet jam','極化'],
  intro:'八人決賽桌，CO 15bb 開到 2bb，後面兩家棄牌。你在大盲有 17bb，拿到 A♠️3🔷。如果決定用這手牌加到 5bb，CO 想了一下，全下 15bb。現在再補 10bb，就能爭 31.5bb 的底池。',
  question:'先退回到 CO 剛開池的時候。你會拿 A3o、A5o 還是 A6o 加到 5bb？如果三手碰到全下都打算棄牌，哪一手最捨不得放進這個範圍？',
  feedback:'A3o 和 A6o 都有六成以上會加到 5bb，夾在中間的 A5o 反而幾乎全部跟注。原因要分兩次看。先看這一手跟注開池能賺多少，再看加到 5bb 遇到全下時的價格。',
  rule:'考慮用哪一手牌 3bet 後棄牌，先算放棄平跟的代價。被推回來時，再確認對手實際推的範圍，最後才把打光後的出局風險和籌碼價值算進去。',
  transfer:'如果是同一桌、同一條行動線，只算 Chip EV，A6o 對上全下有約 35% 權益，所以可以跟嗎？',
  resolution:'約 35% 是對決賽桌 CO 再推的範圍。換成只算 Chip EV 的 CO，面對 5bb 他平跟得多，再推得少。A6o 只剩約 31% 權益，連籌碼賠率也不夠。',
  sections:[
    {title:'哪幾手 Axo 想加到 5bb？',paragraphs:[
      '先把 A2o 到 A7o 排好，你會看到中間有一段幾乎是空的。A2o、A3o 和 A6o 都很常加到 5bb，A4o 和 A5o 卻幾乎沒有。',
      '這幾手牌裡都有一張 A，能擋掉 AA 和 AK。單看這個阻擋效果，實在很難把它們分成兩組。'
    ],chart:chart('決賽桌，大盲遇到 CO 開池，加到 5bb 的比例',
      ()=>hands(weak,h=>rate(bb,'R5',h)),
      '大盲 17bb，CO 15bb。這個尺寸讓 CO 能用平跟、再推或棄牌回應。','raise')},
    {title:'加注最大的代價，可能是放棄一手很適合跟注的牌',paragraphs:[
      '看 A5o。只跟注賺約 0.016，加到 5bb 反而略虧。跟 A3o 相比，它多贏過 A4，兩家都中一對時也比較容易靠踢腳贏。跟 A6o 相比，它能用兩張底牌湊出 A 到 5 的順子。',
      'A3o 和 A6o 只跟注都略虧，加到 5bb 的 EV 卻很接近棄牌。想找幾手能擋到強牌、遇到全下又願意棄的牌，從這邊找，犧牲的跟注價值比較少。',
      '兩手加到 5bb 的 EV 分別約為負 0.0003 和負 0.001。這麼小的差距可能來自收斂誤差，不需要為了達到六成多，硬把每一手都加進來。'
    ],chart:chart('加到 5bb 比補 1bb 跟注多賺多少？',()=>hands(weak,h=>gap(bb,h,'R5','C')),
      '獎金 EV 的差值。正值只代表比跟注好，還要和棄牌、全下比較。',null,ev)},
    {title:'拿 A3o 比 A5o 更容易讓對手棄牌嗎？',paragraphs:[
      '拿 A3o，把你的兩張牌從 CO 的範圍扣掉。光 AKo 就少了三組，AQo 約少了 1.7 組會再推的牌。換成 A5o，這兩項幾乎一樣。',
      '再把所有手牌的阻擋效果算進去。你拿 A3o，對方約 46.3% 棄牌。換成 A5o 約 46.0%。如果只看誰能讓 CO 多棄一點，根本看不出兩手的 3bet 頻率為什麼會差這麼多。'
    ],chart:chart('用這手牌加到 5bb，CO 會棄掉多少？',()=>hands(['A3o','A5o','A6o','ATo'],h=>versus(reprice,h,'F','share')),
      '扣掉大盲底牌後，按 CO 開到 2bb 和遇到 5bb 時棄牌的頻率估計。未模擬其他六家的棄牌。','fold')},
    {title:'還有哪些牌也用 5bb？',paragraphs:[
      '找到會加注又願意棄牌的那一段，接著看最強的牌。AA、KK、AQs 幾乎每次都加到 5bb，QQ 也大多用這個尺寸。往中間看，JJ、TT 和 AJo 反而直接全下。',
      '這裡就看得出 5bb 的範圍很極化。一端很樂意讓對方再推，另一端想用 4bb 的額外成本直接贏下底池。中間不少手牌很有價值，卻更常用別的方式進池。',
      'ATo 是個值得留意的例外。它只有約 7% 會加到 5bb，大多數時候只是跟注。可是一旦選了加注，碰到再推要怎麼做？'
    ],chart:chart('再看大盲加到 5bb 的頻率，這次從強牌往下找',
      ()=>hands(['AA','KK','AQs','QQ','ATo','AJo'],h=>rate(bb,'R5',h)),
      'AJo 和 ATo 雖然很少加到 5bb，主要去向完全不同。','raise')},
    {title:'CO 推到 15bb，大盲剩下哪幾手跟注？',paragraphs:[
      '大盲已經放了 5bb，CO 有 15bb，加上小盲和前注的 1.5bb，底池一共 21.5bb。現在大盲補 10bb 就能看到河牌，純籌碼需要約 31.75% 權益。',
      '剛才的 A3o、A6o 都棄牌。ATo 走到這裡卻全部跟注。雖然兩邊都有一張 A，選擇 5bb 的理由和面對再推的計畫大不相同。'
    ],chart:chart('限於大盲已經加到 5bb 的組合，面對再推的跟注率',
      ()=>hands(again,h=>rate(faceJam,'C',h)),
      'ATo 原本有十二組，約 0.81 組走到這裡。全部跟注指的是這 0.81 組。','call')},
    {title:'奇怪了，連 A3o 都有超過 31.75% 的權益',paragraphs:[
      'CO 再推的範圍不只有大口袋對和 AK。他加到 2bb 的 KQo 有約 72% 會再推，A2s 有約 89% 會再推。這讓手上有 A 的你，比面對清一色的強牌多了一些機會。',
      'A3o 有約 34.6% 權益。ATo 約有 42.3%。同樣對上 A6s，前者被壓制，後者卻能靠踢腳領先。這是 AT 跟 A3 之間很重要的差別。'
    ],chart:chart('對手用決賽桌的範圍全下，這幾手各有多少權益？',
      ()=>hands(again,h=>versus(reprice,h,'R15','eq')),
      '逐一排除重複的底牌，按 CO 走到這裡再推的組合加權，包含平手時分到的份額。')},
    {title:'先算如果只看拿回多少籌碼',paragraphs:[
      'A3o 拿 34.6% 乘上最後的 31.5bb，平均能分到約 10.9bb。現在只用再補 10bb。假設對方還是照這份決賽桌範圍推，跟注平均能多拿約 0.9bb。',
      'ATo 和 AQs 多拿的籌碼更多。可是我們還沒算這 10bb 對自己的獎金有多重要。'
    ],chart:chart('固定決賽桌的再推範圍，用籌碼計算跟注損益',
      ()=>hands(again,withoutPayJump),
      '把權益乘上跟注後的底池，再扣掉還要補的 10bb。這個試算保持對方的打法不變。',null,'bb')},
    {title:'棄牌還有 12bb，跟輸只剩 2bb',paragraphs:[
      '這桌其他六家分別有 23、29、75、35、20、26bb。你棄牌後剩 12bb，雖然最短，下一手推進去，還能對每一位對手造成威脅。跟輸剩 2bb，能讓對手棄牌的機會小了很多。',
      '贏了可以淘汰 CO，剩下的人也跟著往前一名。自己拿到的籌碼雖然增加，獎金 EV 增加的幅度卻未必補得回落到 2bb 的風險。',
      '把兩個結果放回原本的獎金結構，A3o 跟注比棄牌少了約 0.41。拿 ATo 多了約 0.42，這時候再推的那些較小的 A，對跟注就很有幫助。'
    ],chart:chart('決賽桌原解，跟注全下比棄牌多賺多少？',()=>hands(again,h=>gap(faceJam,h,'C','F')),
      '這張圖使用獎金 EV。上一張圖使用 bb，兩張圖可以比較正負方向，數字不能相減。',null,ev)},
    {title:'如果一開始就只算 Chip EV 呢？',paragraphs:[
      '到這裡很容易得出一個結論，既然 A3o 能多拿 0.9bb，如果打的是只算籌碼的比賽就可以跟。先看兩人還會不會用同樣的牌走到這裡。',
      '只算 Chip EV，大盲拿 A3o 遇到 2bb 就已經直接推了。就算換一手會加到 5bb 的牌，CO 也換了打法。平跟從約 13% 增加到 44%，再推從約 41% 降到 23%。'
    ],chart:chart('面對大盲加到 5bb，CO 怎麼回應？',()=>[
      ...both('棄牌',ft=>rate(ft?reprice:raiseFromChip,'F')),
      ...both('跟注',ft=>rate(ft?reprice:raiseFromChip,'C')),
      ...both('全下',ft=>rate(ft?reprice:raiseFromChip,ft?'R15':'RAI'))
    ],'底池和碼量完全相同，兩邊走到這個決策的起手牌分布都跟著變。',['fold','fold','call','call','jam','jam'])},
    {title:'最後用兩邊都真的走得到的 A6o 和 ATo 查一次',paragraphs:[
      '只算 Chip EV，大盲仍有約 1.2% 的 A6o 加到 5bb。對方再推時，A6o 只剩約 30.9% 權益，連 31.75% 都不到。原解跟注比棄牌少約 0.27bb。',
      'ATo 也很少先加到 5bb，但走到這裡還有約 36% 權益。跟注多賺約 1.51bb。回到決賽桌，兩手的決定一樣，理由卻有變化。',
      '下次想比較決賽桌和 Chip EV，先把對手固定住，看看獎金壓力能不能改變你的答案。再讓兩家都換回 Chip EV 的打法，確認原本那手牌還會不會出現在這個決策。'
    ],chart:chart('同一手牌，分別面對兩桌 CO 再推的範圍',
      ()=>['A6o','ATo'].flatMap(h=>both(h,ft=>versus(ft?reprice:raiseFromChip,h,ft?'R15':'RAI','eq'))),
      'A6o 在兩桌都棄牌，ATo 在兩桌都跟注。先確認牌局能走到這裡，才有辦法比較。')}
  ]
};

export const twoLeft=[cover,wheel,targets,reraise];
