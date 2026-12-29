import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {priceToContinue} from '../../approach-returns.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

const sixty='br-d60-UTG+1-SB-2-R9.7-F',eighty='d80-UTG+1-SB-3',hundred='br-d100-UTG+1-SB-2-R11-F';
const raisers=[sixty,eighty,hundred];
const blinds=[60,80,100].map(d=>'d'+d+'-UTG+1-SB-2');
const small=[sixty+'-R19.4','d80-UTG+1-SB-4',hundred+'-R23'];
const shoved=[sixty+'-RAI','d80-UTG+1-SB-4jam',hundred+'-RAI'];
const aceHands=['ATs','AJs','AQs'],pairs=['TT','JJ','QQ'];
const tags=['翻前','Chip EV','SB','UTG+1','60bb','80bb','100bb','3bet','4bet'];
const each=(hands,fn)=>()=>hands.map(h=>[h,fn(h)]);
const perStack=(ids,fn)=>()=>ids.map(id=>[nodes[id].depth+'bb',fn(id)]);
const call=(id,h)=>gap(id,h,'C','F');
const range=(id,h)=>versus(nodes[id].parent,h,nodes[id].line[0].split('-').findLast(a=>a!=='F'));
const part=(group,include)=>+group.kept.reduce((s,r)=>s+(include(r.name)?r.w:0),0).toFixed(3);
const high=['AKo','KK','AA'];
const weight=(id,h,other)=>+(range(id,h).kept.find(r=>r.name===other)?.w??0).toFixed(3);
const odds=(id,h,other)=>percent(range(id,h).kept.find(r=>r.name===other).eq);
const atDepth=i=>[small[i],shoved[i],raisers[i],blinds[i]];

const queen={
  id:'deep-reply-blind-queen',title:'小盲的 AQs 跟到 23bb 能多贏 2.7bb，碰上 100bb 全下呢？',
  tags:[...tags,'AQs','AQo','AKo','AJs','KQs','5bet'],focus:'AQs',holding:'AsQs',
  nodeIds:[...atDepth(2),...atDepth(1),...atDepth(0)],
  intro:'八人桌，每人 100bb，只算籌碼。UTG 棄牌，UTG+1 開到 2.3bb，後面一路棄到你。你在小盲拿 A♠️Q♠️ 加到 11bb，大盲棄牌，UTG+1 再加到 23bb。底池 36bb。',
  question:'你可以補 12bb，也可以再加到 40bb。要是擔心翻後沒位置，現在直接推 100bb 能不能省點麻煩？',
  feedback:'原解每次跟到 23bb。加到 40bb 也比棄牌好，直接推反而虧了約 1.46bb。假如剛才是 UTG+1 先推 100bb，你連跟注都不想跟，代價一次就超過 27bb。',
  sections:[
    {title:'小盲越深，連拿到 AQs 的第一個決定也會變',paragraphs:[
      '把八家一起調成 60bb。UTG+1 還是開到 2.3bb，你的 AQs 有 67.5% 平跟，32.5% 加到 9.7bb。這兩個動作在原解都比棄牌多 1.688bb，顯示到小數第三位還看不出差別。',
      '換成 80bb，你加到 10bb 的比例升到 77%。到了 100bb，加到 11bb 已經有 91%。有意思的是，小盲整個範圍用這個尺寸 3bet 的比例反而從 7.94% 降到 7.36%，再降到 6.67%。',
      '所以先別把四組 AQs 全放進小盲的 3bet。100bb 時，四組乘上 91%，約有 3.64 組。無論 UTG+1 接下來加到 23bb 還是推到底，你走到這一步的 AQs 都是這 3.64 組。',
    ],chart:chart('小盲拿 AQs，遇到 2.3bb 開池有多常 3bet 到這個尺寸？',perStack(blinds,id=>{
      const size=nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R'));
      return rate(id,size.code,'AQs');
    }),'依序是加到 9.7bb、10bb 和 11bb。三個深度拿 AQs 都沒有直接推。','raise')},
    {title:'同一手牌，一個加注賺、一個加注虧',paragraphs:[
      '他加到 23bb，你只要補 12bb，跟完是 48bb。兩家都還有 77bb，翻牌你要先行動。12 除以 48 是 25%，要是跟了就能攤牌，拿回四分之一的底池就打平。',
      '換成加到 40bb，你從現在要再放 29bb。他可以棄牌，或是補 17bb 看翻牌，還有籌碼再加回來。如果直接全下，只要他決定繼續，就得再放 77bb。',
      '原解把後面這些可能都算進去。加到 40bb 比棄牌多 1.672bb，仍比平跟少 1.045bb。直接推比平跟少 4.178bb。翻後沒有位置，並不表示現在用最大的加注就能提高 EV。',
    ],chart:chart('100bb 小盲拿 AQs，面對 23bb 時比棄牌多贏幾個大盲？',()=>[
      ['跟到 23bb','C'],['加到 40bb','R40'],['推 100bb','RAI'],
    ].map(([label,code])=>[label,gap(small[2],'AQs',code,'F')]),
    '先前的 11bb 已經在底池裡。加到 40bb 和直接全下是兩種不同的 5bet。',null,'bb')},
    {title:'UTG+1 拿 AKo，有多常只加到 23bb？',paragraphs:[
      '先別管你想怎麼反擊，回到對手剛看到 11bb 那一刻。UTG+1 拿 AKo 有 51% 平跟、1.5% 加到 23bb、47.5% 推到底。你手上的 A♠️ 擋掉三組 AKo，還有九組。',
      '九組乘上 1.5%，只有 0.135 組加到 23bb。換成乘上 47.5%，有 4.275 組直接推。反過來看 AA，你的 A 擋掉三組，剩下三組有 30% 加到 23bb，只有 6% 直接推。',
      '把 AKo、KK、AA 加起來，剛好就是他推 100bb 的全部 6.675 組。加到 23bb 那邊一共有 5.54 組，其中只有 1.515 組是這三手。其餘 4.025 組裡，還有約 0.81 組 AKs，兩家都中 A 你可能輸踢腳。也有 0.24 組 AJs、0.285 組 ATs 和 0.225 組 A4s，反而是你的踢腳比較大。',
    ],chart:chart('小盲拿 AQs，UTG+1 有幾組牌走這兩條路？',()=>[...high,'其他牌'].flatMap(h=>
      [small[2],shoved[2]].map((id,i)=>[h+(i?' 推 100':' 加到 23'),
        h==='其他牌'?part(range(id,'AQs'),k=>!high.includes(k)):weight(id,'AQs',h)])),
    '先扣小盲的兩張牌，再乘上各手的加注比例。加到 23bb 的有十七種起手牌，推 100bb 的只有三種。',['raise','jam','raise','jam','raise','jam','raise','jam'],' 組')},
    {title:'要是他連 AA 都不推，還能跟注全下嗎？',paragraphs:[
      '換個走法。你加到 11bb，大盲棄牌，UTG+1 直接推 100bb。底池是他的 100bb、你的 11bb、大盲和 ante 各 1bb。你要補 89bb 爭 202bb，打平需要 44.06%。小盲的 0.5bb 早已算在 11bb 裡。',
      '把剛才那三手分開看。你拿 AQs，對上其中最有希望的 KK 也只分得到約 32%。即使 AA 全部改成只加到 23bb，剩下的牌怎麼調整比例，平均還是過不了 44%。',
      '這和剛才由你先推不同。那時候他還能棄牌。現在你跟到底，他一定可以攤牌。除非他還推了夠多其他牌，光是覺得他不會拿 AA 推，遠遠不夠。',
    ],chart:chart('指定 UTG+1 的手牌，小盲拿 AQs 的單挑攤牌權益',each(high,h=>odds(shoved[2],'AQs',h)),
    '各自按合法花色搭配估算，平手平分。這裡只用最好的一種對局來驗算上限，實際跟注 EV 看原解。')},
    {title:'把 Q 換成方塊，那 12bb 還跟不跟？',paragraphs:[
      '回到對手只加到 23bb。換成 A♠️Q🔷，你擋住的 AA、KK 和 AKo 組數完全相同。差別之一是他原本剩六組 AQo，現在剩七組。只拿走一張 A 和一張 Q，還有九種 AQ 配法，其中同花從三種降到兩種。',
      '再試一個翻牌，K♠️8♠️3🔷。拿 A♠️Q♠️，你有最大同花聽牌。拿 A♠️Q🔷，得轉牌河牌都來黑桃才能成花。兩手現在都是 A 高，面對對手下注，可以繼續打的理由卻不一樣。',
      '原解 AQo 約 73% 棄牌，平跟只比棄牌少 0.004bb，KQs 的平跟也幾乎打平。反而 AJs 跟注比棄牌多 0.675bb，還有約 29% 加到 40bb。想省去接近打平的混合打法，先確認你手上是哪一種 AQ。',
    ],chart:chart('同樣要補 12bb，平跟能多贏幾個大盲？',each(['AQs','AQo','AJs','KQs'],h=>call(small[2],h)),
    '比較各手跟到 23bb 和現在棄牌的差距。AQo、KQs 只差幾千分之一個大盲，頻率可能受收斂誤差影響。',null,'bb')},
    {title:'換到 60bb，補得少了，差多少才跟得起？',paragraphs:[
      '60bb 這次你先加到 9.7bb，他直接推。你再跟 50.3bb，最後是 122bb。原解 AQs 跟注比棄牌少 10.219bb，所以平均分回 50.3 減 10.219，約 40.08bb。除以 122bb，大約拿回底池的 32.85%。',
      '到 80bb，你先放了 10bb，還要補 70bb。再到 100bb，要補 89bb。打平需要的權益一路上升，原解這手實際分回來的比例卻從約 33% 降到約 30%。',
      '三次對直接全下都棄。換成對手只加到 19.4bb、21.2bb、23bb，AQs 卻又全部平跟，分別比棄牌多約 2.48bb、2.56bb 和 2.72bb。',
    ],chart:chart('小盲拿 AQs 面對全下，打平需要幾成、實際能分回幾成？',()=>shoved.flatMap(id=>{
      const n=nodes[id],{cost,final}=priceToContinue(n);
      return [[n.depth+'bb 打平',percent(cost/final)],[n.depth+'bb 分回',percent((cost+call(id,'AQs'))/final)]];
    }),'用補跟金額加上跟注相對棄牌的 EV，再除以最後底池。只適用於跟完就能攤牌的這三次全下。')},
    {title:'你拿 A♠️Q♠️ 加到 11bb，希望他拿什麼牌只跟？',paragraphs:[
      '回頭看 100bb。UTG+1 拿 A8s 有 41% 跟到 11bb，A7s 有 18%，A6s 每次都棄牌。你手上有一張 A，各剩三組。乘回去，A8s 約有 1.23 組平跟，A7s 還有 0.54 組。把 AJ 到 A2 都算進來，約有 14.4 組平跟。要是兩家都只中一對 A，你贏踢腳。',
      '換成翻牌 Q❤️7🔷2☘️。小盲的 A♠️Q♠️ 能贏 KQ、QJ、QT。對手的 QTo 雖然有少數會開池，遇到 11bb 卻都棄了。QTs 有 80% 跟，扣掉 Q♠️ 後仍有 2.4 組。再加 2.88 組 KQs、三組 QJs，合計 8.28 組。',
      '加到 23bb 那邊，這兩類加起來只剩 1.065 組。到了推 100bb 那邊，一組也沒了。下次輪到你拿 AQs 加注，先想兩手你希望對方跟的牌。等他反過來推，再看這些牌還在不在。',
    ],chart:chart('小盲拿 AQs，UTG+1 的哪些牌也有 A 或 Q，踢腳卻比較小？',()=>{
      const groups=[['跟到 11','C'],['加到 23','R23'],['推 100','RAI']];
      return [['AJ 到 A2',/^A[JT2-9][so]$/],['KQ、QJ 到 Q2',/^(KQ|Q[JT2-9])[so]$/]].flatMap(([label,re])=>
        groups.map(([action,code])=>[label+' '+action,part(versus(hundred,'AQs',code),h=>re.test(h))]));
    },'只扣掉你的 A♠️Q♠️，還沒發翻牌。兩類都不含 AQ、AA、QQ。',['call','raise','jam','call','raise','jam'],' 組')},
  ],
  rule:'遇到 4bet，先看自己留下多少籌碼，再看對手把哪些牌分給非全下 4bet、哪些牌直接推。要是全下那一端連最想遇到的手牌都不夠你打平，調整強牌之間的比例也救不了這次跟注。',
  transfer:'100bb 的小盲剛才拿 AQs 跟到 23bb，現在如果是對手直接推，能不能把那 12bb 當成已經決定要跟，只多算另外 77bb？',
  resolution:'不能。兩種 4bet 都發生在你剛放完 11bb 的時候。你還沒補那 12bb，也沒有先看到一次 23bb 的加注。現在得整筆比較，跟 89bb 爭 202bb，或直接棄牌。',
};

const ten={
  id:'deep-reply-blind-ten',title:'小盲拿 AQs 只跟 19.4bb，拿 ATs 卻有六成多推到底？',
  tags:[...tags,'ATs','AQs','AJs','AJo','5bet'],focus:'ATs',holding:'AhTh',
  nodeIds:[...atDepth(0),...atDepth(1),...atDepth(2)],
  intro:'八人桌，每人 60bb，只算籌碼。UTG 棄牌，UTG+1 開到 2.3bb，後面一路棄到小盲。你拿 A❤️T❤️ 加到 9.7bb，大盲棄牌，UTG+1 再加到 19.4bb。',
  question:'跟完會有 40.8bb 的底池，你還有 40.6bb。AQs 在這裡都跟，換成 ATs，該跟進去等好翻牌，還是乾脆棄牌？',
  feedback:'原解最常做的是推 60bb，約占 65.5%。可是推比棄牌只多 0.015bb。先看看 ATs 剩下的選擇，再想為什麼換成 AQs，反而捨不得推。',
  sections:[
    {title:'先分清楚誰拿 ATs 推',paragraphs:[
      '從開池那一邊看，UTG+1 拿 ATs 面對 9.7bb，每次都平跟。到了 19.4bb 這個決定，拿 ATs 的人是你。你先前每次都用這手 3bet 到 9.7bb，四組全在。',
      '你從現在推到底，要再放 50.3bb。如果對手棄牌，你拿走現在的 31.1bb。如果他跟，他還得補 40.6bb，兩個人攤牌爭 122bb。',
      '原解 ATs 有 65.5% 推，25% 棄，剩下 9.5% 跟。換成 AJs、AQs，兩手都只跟。你如果把推牌的順序排成 AQ、AJ、AT，第一步就猜反了。',
    ],chart:chart('60bb 小盲遇到 19.4bb，有多常推回去？',each(aceHands,h=>rate(small[0],'RAI',h)),
    '先前有用這手 3bet 到 9.7bb，現在才有機會推。三手走到這裡的組數不同。','jam')},
    {title:'為什麼拿 AQs 會捨不得推？',paragraphs:[
      '拿 ATs，平跟和棄牌的 EV 顯示到小數第三位都相同。推略高一點，一百次這樣的決定加起來平均也只差約 1.5bb。假如對手原本會棄掉一些比你好的牌，現在卻拿來跟注，這一點優勢就容易消失。',
      '換成 AQs，推比棄牌少 0.029bb。光看這個差距，可能覺得推也還好。可是同一手牌只跟 9.7bb，比棄牌多 2.484bb。每次都推，真正少拿的是 2.513bb。',
      'AJs 是中間那手。平跟多 0.374bb，推少 0.265bb。要比較兩個動作，就把各自相對棄牌的差距相減。這裡推比跟少了 0.639bb。',
    ],chart:chart('小盲遇到 19.4bb，平跟和推各能多贏幾個大盲？',()=>aceHands.flatMap(h=>[
      [h+' 跟',call(small[0],h)],[h+' 推',gap(small[0],h,'RAI','F')],
    ]),'同一手牌的兩個動作都和現在棄牌比。ATs 三種打法很接近，頻率可能受收斂誤差影響。',null,'bb')},
    {title:'跟注留下哪些自己想遇到的牌？',paragraphs:[
      '拿 A❤️T❤️，發出 A♠️8🔷3☘️，你中了頂對。UTG+1 要是拿 A☘️J♠️，雖然他只是偶爾用這手加到 19.4bb，現在你連踢腳都比不過他。換成 A❤️Q❤️，卻是你想讓他繼續拿 AJ 打。',
      '對手拿 AJo 約有 3.48% 用這個尺寸，拿 AQo 有 4%。另一端還有 KK、AKs 和 AA。扣掉你自己的兩張牌，放進他所有加到 19.4bb 的牌來看，ATs 估計能分到約 33%，AQs 約 41%。',
      '這些權益是假設兩人從此都過牌。你每一街都要先行動，對方還有約一個底池可以下注。即使兩手預估都高過 9.7 除以 40.8 算出的 23.77%，原解 ATs 的平跟也只和棄牌打平。',
    ],chart:chart('對 UTG+1 加到 19.4bb 的範圍，小盲的估計攤牌權益',each(aceHands,h=>percent(range(small[0],h).eq)),
    '依兩家牌型和加注頻率估算，平手平分。未調整其他人的棄牌，也沒有算進雙方翻後怎麼打。')},
    {title:'ATs 多擋了哪些牌，才能拿來推？',paragraphs:[
      '你拿 A❤️T❤️ 或 A❤️Q❤️ 都擋掉一張 A，讓 AA 剩三組、AKs 剩三組。要是把推牌的原因全歸在擋住 AA 和 AKs，還是解釋不了為什麼只有 ATs 常推。',
      '再算另一張牌。拿 T❤️ 仍然留著六組 QQ。拿 Q❤️，QQ 剩三組，AQo 也從九組減成六組。乘上各手加到 19.4bb 的比例，AQs 擋住的 QQ 和 AQo 反而比較多。',
      '能確定的差別在平跟。AJo 留下的組數相同，對 ATs 是更好的踢腳，對 AQs 卻是比較差的踢腳。單看他加到 19.4bb 的範圍，還不能推斷他會拿哪些牌跟注 60bb。',
    ],chart:chart('小盲換一張牌，UTG+1 加到 19.4bb 的組數怎麼變？',()=>['AJo','AQo','QQ'].flatMap(h=>
      ['ATs','AQs'].map(hero=>[hero+' 對 '+h,weight(small[0],hero,h)])),
    '從開池的組數扣掉小盲的兩張牌，再乘上對手加到 19.4bb 的比例。小數表示只有一部分這樣打。','raise',' 組')},
    {title:'再多 20bb，ATs 還剩多少全下？',paragraphs:[
      '80bb 時小盲先加到 10bb，UTG+1 加到 21.2bb。平跟要補 11.2bb，跟完 44.4bb，兩人都還有 58.8bb。ATs 推只剩 1.8%，跟和棄約各一半。',
      '到了 100bb，你先加到 11bb，他加到 23bb。這次還可以再加到 40bb。ATs 有 80% 平跟、11% 加到 40bb、9% 棄牌，直接推的比例降到零。',
      '如果翻牌兩家都只中一對 A，你靠 T 踢腳能贏誰？60bb 加到 19.4bb 的牌裡，沒有一手 A 配 9 或更小的牌。80bb 加到 21.2bb 時多了 A8s、A7s、A5s、A4s。扣掉你的 A，合計約 0.204 組。到了 100bb，這四手裡只剩 A5s、A4s 會加到 23bb，合計卻有 0.42 組。只數牌名，會把兩次的多寡看反。',
      '兩次平跟都只比棄牌多 0.007bb。真正拉開的是推到底，100bb 那次推比平跟少約 1.20bb。要是只記得 ATs 適合拿來推，換了籌碼很容易推得太多。',
    ],chart:chart('面對小 4bet，ATs 推到底和平跟的 EV 差多少？',perStack(small,id=>gap(id,'ATs','RAI','C')),
    '依序面對 19.4bb、21.2bb、23bb。這次以平跟當基準，負數表示推不如跟。',null,'bb')},
    {title:'要是他先推，兩手都該棄',paragraphs:[
      '回到 60bb。現在 UTG+1 省去 19.4bb 這一步，直接推。你已經放了 9.7bb，一樣要多放 50.3bb。差別是這次沒有人還能被你打到棄牌。',
      'ATs 跟注比棄牌少 11.665bb，AQs 少 10.219bb。到 80bb，UTG+1 的直接全下集中在 AKo 和 KK。遇到這兩手，ATs 都略比 AQs 多一點攤牌權益，跟注反而虧得稍微少些。',
      '把兩手放在一起，不只要比較輸贏。60bb 時你先推還有機會直接拿下底池，對手已經推了，你就只能靠攤牌拿回籌碼。',
    ],chart:chart('改成 UTG+1 直接推，小盲跟注會損失幾個大盲？',()=>shoved.flatMap(id=>
      ['ATs','AQs'].map(h=>[nodes[id].depth+'bb '+h,call(id,h)])),
    '三個深度的兩手牌原解都棄。這裡算的是選擇跟注全下會損失多少。',null,'bb')},
    {title:'讓 80bb 的對手多推一些 AJ，誰先能改跟？',paragraphs:[
      '你在小盲先放了 10bb，跟到底還要補 70bb 爭 162bb，打平需要 43.21%。原解 UTG+1 拿 AJo 幾乎都棄牌，拿 AJs 每次平跟，兩手都不直接推。',
      '先試一個極端假設，讓他拿 AJs 每次都推。你拿 AQs，估計能分到 41.23%，還不夠。換成 AJo，把比例拉到一半，其他手牌照原解。這回 AQs 升到 46.11%，AJs 只有 36.64%，ATs 仍只有 31.27%。',
      '為什麼只推一半的 AJo 比推全部 AJs 更有用？你拿 AQs，還給他留下九組 AJo，一半就是 4.5 組。AJs 全推也只有三組。再看踢腳，同樣多了 AJ，你的 AT 仍然比不過他。',
    ],jamShift:{id:eighty,code:'RAI',hero:['AQs','AJs','ATs'],hands:['AJo','AJs','AKo','KK']}},
  ],
  rule:'拿到弱一點的同花 A，先看平跟值多少，再問自己推了能多拿什麼。要是現在已經面對全下，就重新算一遍靠攤牌能拿回多少。',
  transfer:'60bb 時把 AQs 跟 ATs 的打法互換，AQs 改成每次推，ATs 改成每次平跟。哪一手的代價大？',
  resolution:'AQs。推比平跟少 2.513bb。ATs 平跟比推只少 0.015bb，而且原解本來就偶爾平跟。兩手推牌頻率差得很遠，真正需要避免的是把有價值的平跟換成推。',
};

const pocket={
  id:'deep-reply-blind-pairs',title:'100bb 面對全下，小盲拿 TT、JJ 都跟，為什麼 QQ 反而棄近四成？',
  tags:[...tags,'QQ','JJ','TT','AKo','KK','跟注全下'],focus:'QQ',holding:'QsQd',
  nodeIds:[shoved[2],raisers[2],blinds[2],shoved[0],raisers[0],blinds[0],shoved[1],raisers[1],blinds[1],small[2]],
  intro:'八人桌，每人 100bb，只算籌碼。UTG 棄牌，UTG+1 開到 2.3bb，接下來四家都棄。你在小盲拿 Q♠️Q🔷 加到 11bb，大盲棄牌，UTG+1 直接推 100bb。',
  question:'你要再跟 89bb 爭 202bb。假如看到小盲拿 TT 跟注全下，你能不能推斷 QQ 也一定要跟？',
  feedback:'原解 TT 和 JJ 每次跟，QQ 卻只有 62.47% 跟注。不過，拿 QQ 把剩下的也跟完，跟注相對棄牌的 EV 只差 0.003bb。先看你原本指望 QQ 贏的那些牌，現在還剩多少。',
  sections:[
    {title:'能拿來跟注的 QQ，先前有幾組加到 11bb？',paragraphs:[
      'UTG+1 開池後，你拿 QQ 約 97% 加到 11bb。六組乘上 97%，約 5.82 組。JJ 先前加到 11bb 的只有約 3.57 組，TT 更少，約 2.67 組。',
      '現在 UTG+1 推到底。你拿 TT 和 JJ 都跟，QQ 約有 37.53% 棄掉。把先前的組數乘回去，QQ 仍有約 3.64 組會跟，稍微多於 JJ。',
      '看到原解拿 TT 每次跟，指的是已經用 TT 加到 11bb 的這些牌。不能把原本只跟 2.3bb 的 TT 也一起算進去。',
    ],chart:chart('先加到 11bb，碰上 100bb 全下後有多常跟注？',each(pairs,h=>rate(shoved[2],'C',h)),
    '每一列都只算這手牌已經 3bet 的部分。QQ 的跟注比例最低，跟注的組數卻最多。','call')},
    {title:'光看 37.53% 的棄牌率，能知道選錯會少賺多少嗎？',paragraphs:[
      '拿 TT，跟注比棄牌多 0.116bb。拿 JJ，多 0.161bb。拿 QQ，少 0.003bb。看得出原解三手怎麼選，不代表能把三手的差距估到千分之一個大盲那麼準。',
      '用 QQ 算一次。跟 89bb，平均分回約 88.997bb。除以 202bb，約 44.06%。把 89 直接除以 202，打平門檻也是 44.06%。顯示到小數點後兩位，就看不出差別。',
      '這麼接近時，收斂和數字精度都可能影響跟注比例。要拿去實戰，先想對手會不會比這裡多推某一手牌，遠比記住 QQ 必須棄幾成有用。',
      '同樣 100bb，換成對方只加到 23bb，QQ 約 98% 平跟，其餘加到 40bb。小盲只需再補 12bb，對手也會拿部分 JJ 和 TT 用這個尺寸，平跟比棄牌多賺約 5.87bb。',
    ],chart:chart('三手都要補 89bb，跟注全下能比棄牌多贏幾個大盲？',each(pairs,h=>call(shoved[2],h)),
    '正數表示跟注較好。這是每次輪到這一手牌決定的平均差距，不必再乘跟注比例。',null,'bb')},
    {title:'原本最想碰到的 JJ 到哪裡去了？',paragraphs:[
      '先把籌碼調回 60bb。小盲加到 9.7bb，UTG+1 拿 JJ 有 22.39% 直接推，拿 QQ 更有 79.5% 推。小盲拿 QQ 不怕遇到另一手 QQ，碰到 JJ 還有約 82% 攤牌權益。',
      '換成 100bb，UTG+1 的 JJ 有 93.5% 跟到 11bb，另外 6.5% 加到 23bb。QQ 則是 96% 跟、4% 加到 23bb。兩手都沒有直接推。KK 直接推的比例卻從約 3.5% 提高到 37%。',
      '這時候你拿 TT，不會再遇到他推 JJ 或 QQ。你拿 QQ，也少了原本能贏的 JJ。對手換了幾手牌，原本最讓三個口袋對拉開差距的對局就消失了。',
    ],chart:chart('先不看小盲的底牌，UTG+1 拿哪些牌直接推？',()=>['AKo','QQ','JJ','KK','AA'].flatMap(h=>
      [sixty,hundred].map(id=>[h+' '+nodes[id].depth+'bb',handCombos(id,h,'RAI')])),
    '開池者先開到 2.3bb，再碰到小盲的 9.7bb 或 11bb。圖中還沒扣掉小盲的兩張牌。','jam',' 組')},
    {title:'對手如果拿 KK，QQ 有比 TT 好打嗎？',paragraphs:[
      '100bb 直接推的只有 AKo、KK、AA。拿 TT、JJ 或 QQ 都沒有擋到這三手。不管你拿哪一對，對手都剩約 5.70 組 AKo、2.22 組 KK 和 0.36 組 AA。',
      '對 AKo，三個口袋對都能分回約 57%。對 KK，三個都落後。這時候對子大一點，並沒有多出一張可以直接反超的高牌。',
      '發一次 9♠️8☘️7🔷6❤️2♠️。小盲拿 T♠️T🔷 有 T 高順，能贏 K❤️K🔷。換成 Q♠️Q🔷，同一個牌面就只剩一對。這是一種 TT 能贏、QQ 卻輸的情況。把所有牌面算完，對 KK 的單挑權益也是 TT 略高。',
    ],chart:chart('指定 UTG+1 拿 KK，三個口袋對各能分回幾成？',each(pairs,h=>odds(shoved[2],h,'KK')),
    '按合法花色搭配和公共牌估算，平手平分。這是單獨對 KK 的結果，差距約 1%，不能拿來代替整個範圍。')},
    {title:'同樣拿 QQ，為什麼 60bb 的跟注多贏十九個大盲？',paragraphs:[
      '回到 60bb，你的兩張 Q 會把對手六組 QQ 擋到只剩一組。再乘上他推的比例，約 0.795 組。JJ 沒被擋住，仍有約 1.35 組。KK 這時候只有約 0.21 組，最多的是約 11.22 組 AKo。',
      '這次只需要補 50.3bb 爭 122bb。原解跟注比棄牌多 19.144bb，平均拿回約 56.92% 的底池，打平只要 41.23%。這手要是因為怕碰到 KK 而棄，代價很大。',
      '到 80bb，對手直接推的已經集中在 AKo 和 KK。你要補 70bb 爭 162bb。拿 QQ 跟注比棄牌只多 0.009bb。還沒到 100bb，原本一定要跟的牌就已經接近打平。',
    ],chart:chart('只看 QQ，小盲跟注全下和棄牌的 EV 差多少？',perStack(shoved,id=>call(id,'QQ')),
    '小盲 3bet 分別到 9.7bb、10bb、11bb，UTG+1 都直接推。每列都跟自己這次棄牌比。',null,'bb')},
    {title:'只讓 80bb 的對手多推一點 JJ',paragraphs:[
      '先看原來的 80bb。用兩家牌型和推牌比例估算，QQ 有約 43.99% 權益。從原解的跟注 EV 反推，卻只有約 43.22%。試算沒調整其他人棄掉的牌，這麼小的差距足以影響臨界手，跟不跟仍以原解 EV 為準。',
      '現在只把 UTG+1 拿 JJ 的推牌比例調到 25%。你拿 QQ，估計權益升到 48.92%。換成 TT 卻降到 40.91%。同一個人多推同一手牌，給你的訊息完全相反。',
      '把 JJ 還原，改成 KK 都不推。三手都升到約 57% 權益，因為這個假設裡對手每次推都拿 AKo。拿 TT 時，你希望對手少推 KK，卻不希望他多推 JJ。',
    ],jamShift:{id:eighty,code:'RAI',hero:pairs,hands:['JJ','QQ','KK','AKo']}},
  ],
  rule:'比較兩個口袋對能不能跟注全下，先找對手有沒有推剛好夾在中間的對子。高一級的對子能贏它、低一級的對子卻被壓制，這種對局差得最多。',
  transfer:'100bb 如果對手只加到 23bb，還能照著剛才 QQ 的比例，棄掉四成嗎？',
  resolution:'原解一次都不棄。QQ 約 98% 平跟，少數加到 40bb。這次只要補 12bb，而且你剛才找不到的 JJ、TT，都有一部分會用 23bb。平跟比棄牌多 5.867bb。',
};

const connectors=['K9s','65s','97s'];
const opener='c100-UTG+1';
const six={
  id:'deep-reply-blind-six',title:'小盲加到 11bb，UTG+1 拿 65s 每次都跟，K9s 卻跟不起？',
  tags:[...tags,'65s','97s','K9s','87s','同花連張','攤牌權益'],focus:'65s',holding:'6s5s',
  nodeIds:[hundred,opener,blinds[2],sixty,blinds[0],eighty,blinds[1]],
  focusByNode:{[sixty]:'K9s',[blinds[0]]:'K9s',[eighty]:'K9s',[blinds[1]]:'K9s'},
  intro:'八人桌，每人 100bb，只算籌碼。UTG 棄牌，你在 UTG+1 拿 6♠️5♠️ 開到 2.3bb。後面四家都棄，小盲加到 11bb，大盲也棄牌。現在底池 15.3bb。',
  question:'你還要補 8.7bb。要是覺得 6 高太小，打算把這些跟注留給 K♠️9♠️，結果會差多少？',
  feedback:'原解拿 65s 每次都跟，跟注比棄牌多 0.093bb。拿 K9s 卻每次都棄，跟注少 0.141bb。兩手要是能直接攤牌，倒是 K9s 比較值得跟。先看是哪幾組 65s 走到這一步。',
  sections:[
    {title:'從發到 65s 開始算，四組裡有幾組會跟到 11bb？',paragraphs:[
      '回到 UTG 剛棄牌的時候。你拿 K9s 每次都開到 2.3bb，拿 65s 卻只有 34% 開池。其餘 66% 在小盲還沒行動之前，你就已經棄牌了。',
      '四組 65s 乘上 34%，約有 1.36 組開池。現在看到小盲加到 11bb，輪到你再做決定，「全部跟注」指的是這 1.36 組。原本四組 K9s 雖然全都開池，遇到同樣的加注卻一組也不留。再看 98s。四組全部開池，面對小盲加注只跟約 41%，卻還有 1.64 組能看翻牌，比每次都跟的 65s 多。',
      '再記一手 97s。它有 7% 開池，約 0.28 組能走到這裡。待會拿這手跟 65s 比，就知道同樣很少開池，碰上大加注未必都要跟。',
    ],chart:chart('UTG 棄牌後，UTG+1 有多常開到 2.3bb？',each(connectors,h=>rate(opener,'R2.3',h)),
    '先算開池的比例。這時候還不知道後面是誰要跟、誰要加注。','raise')},
    {title:'假如小盲答應一路過牌，你也一路過牌',paragraphs:[
      '底池裡有你開池的 2.3bb、小盲的 11bb、大盲和前注各 1bb。補完 8.7bb，底池正好 24bb。假設接下來誰都不下注，拿回 36.25% 就打平。',
      '用小盲加到 11bb 的各手牌來算，扣掉你的兩張牌，再按每手加注的比例加權。你拿 K9s 約能分到 37.13%，超過剛才的門檻。65s 和 97s 都不到 34%。',
      '可是你跟完，兩家都還有 89bb。那是將近四個底池。翻牌小盲先行動，他可以下注。他要是過牌，你也可以自己下注。',
    ],chart:chart('兩家都過牌到攤牌，哪一手分得到 36.25%？',()=>{
      const {cost,final}=priceToContinue(nodes[hundred]);
      return [['打平',percent(cost/final)],...connectors.map(h=>[h,percent(range(hundred,h).eq)])];
    },'按兩家的合法花色搭配估算，平手平分。沒把其他人棄掉的牌算進去。')},
    {title:'同樣補 8.7bb，算進翻後的 EV，65s 還值得跟嗎？',paragraphs:[
      '你拿 65s，照剛才的假設，用 24bb 乘上未四捨五入的攤牌權益，分回約 8.145bb。扣掉 8.7bb，還差約 0.555bb。換成 K9s，扣掉 8.7bb 還有約 0.21bb。',
      '看原解的跟注 EV。拿 65s 跟進去，比現在棄牌多 0.093bb。拿 K9s 跟，反而少 0.141bb。兩手如果都照著剛才的 36.25% 做決定，就都選錯了。',
      '前一筆試算不管拿什麼牌都看得到河牌。實際打起來，你有時被迫棄掉還有機會贏的牌，有時也能讓對手棄牌，或拿強牌再多贏幾次下注。試算也沒調整其他人棄掉的牌，不能把兩筆數字的差額全算成你有位置的好處。',
    ],chart:chart('跟到 11bb 比棄牌多贏幾個大盲？',()=>{
      const {cost,final}=priceToContinue(nodes[hundred]);
      return connectors.flatMap(h=>[[h+' 過牌到底',+(final*range(hundred,h).eq-cost).toFixed(3)],[h+' 原解跟注',call(hundred,h)]]);
    },'第一列用未四捨五入的攤牌權益試算，第二列用原解的跟注 EV 減棄牌 EV。每一手都這樣比。',null,'bb')},
    {title:'K♠️9♠️ 中了頂對，還能贏小盲的哪些 K？',paragraphs:[
      '先扣掉你手上的 K♠️9♠️。小盲剩下九組 AKo，其中 68% 加到 11bb，約有 6.12 組。再加上三組 AKs，光是 AK 就有 9.12 組。',
      '把 KQ、KJ、KT 也算進去，踢腳比你大的 K 合計約 17.39 組。比你小的只有 K8s、K7s、K6s，合計約 1.46 組。你還沒看到翻牌，就知道將來一起中 K 得小心。',
      '試發 K❤️4🔷2☘️，小盲拿 K☘️Q☘️。你拿 K♠️9♠️ 中了頂對，轉牌來 3❤️ 仍然落後。換成 6♠️5♠️，翻牌有卡順，四張 3 都能幫你反超。這張 3❤️ 一來，你就有 6 高順，已經是當下最大的牌。先比較兩手怎麼贏，這裡沒假設小盲一定會下注。',
    ],chart:chart('你拿 K9s，小盲加到 11bb 的範圍裡還有幾組 K？',()=>{
      const group=range(hundred,'K9s');
      return [['AK'],['KQ'],['KJ'],['KT'],['K8','K7','K6']].map(hands=>
        [hands.join('、'),part(group,h=>hands.includes(h.slice(0,2)))]);
    },'只看翻牌前的組數。KK 另算，K9 和你踢腳相同，兩者都沒列入。','raise',' 組')},
    {title:'97s 和 65s 的攤牌權益這麼像，跟注也差不多嗎？',paragraphs:[
      '假設過牌到底，97s 和 65s 只差約 0.2%。可是原解拿 97s 跟注比棄牌少 0.137bb。先前開池的 0.28 組，現在全部棄牌。',
      '發 8❤️6🔷5☘️，你拿 9♠️7♠️ 已經有最大的 9 高順。還有幾種順子能同時用到 9 和 7？只剩 T 高和 J 高。換成 6♠️5♠️，從 6 高到 9 高一共有四種。這是兩張牌連在一起的好處。至於每次補到順子能贏多少，還得看對手有什麼牌。',
      '再看同花連張。65s 和 76s 都願意跟，87s 跟注只多 0.01bb，98s 跟注已經和棄牌幾乎打平。到了這種差距，收斂誤差就可能改變跟注比例。',
    ],chart:chart('UTG+1 已經開池，遇到 11bb，跟注和棄牌差多少？',each(['98s','97s','87s','76s','65s'],h=>call(hundred,h)),
    '圖中每手都確實有開到 2.3bb 的組合。比較每次輪到這手牌決定的 EV，沒有再乘開池頻率。',null,'bb')},
    {title:'回到 60bb，小盲只加到 9.7bb，K9s 還要棄嗎？',paragraphs:[
      '這次你只要再補 7.4bb，原解有 67.5% 跟注。不過跟注只比棄牌多 0.002bb。直接推 60bb 卻比棄牌少 2.058bb。擔心中 K 時踢腳太小，還是可以棄，沒必要為了避開翻後的難題就推到底。',
      '80bb 小盲加到 10bb。K9s 有 45% 跟，還有 2.6% 加到 21.2bb。這兩個動作都在棄牌的 0.02bb 以內。到了 100bb，跟注和加到 23bb 各少 0.141bb、0.232bb，原解才每次都棄。',
      '從 60bb 換到 100bb，小盲加注的範圍也在變。用同一手 K9s 試算，攤牌權益其實從約 35.57% 升到 37.13%。看到權益升高，還要重算這一次跟注的價格和跟完能怎麼打。',
    ],chart:chart('K9s 遇到小盲 3bet，各種打法和棄牌的 EV 差多少？',()=>raisers.flatMap(id=>
      nodes[id].actions.slice(1).map(a=>[nodes[id].depth+'bb '+(a.jam?'推':a.code==='C'?'跟':'加到 '+a.code.slice(1)),gap(id,'K9s',a.code,'F')])),
    '三次都由 UTG+1 開到 2.3bb，小盲分別加到 9.7bb、10bb 和 11bb。',null,'bb')},
  ],
  rule:'有人加注，先看你當初拿這手牌有多常開池。現在跟完還有籌碼，就挑幾個兩家都能中牌的翻牌，看看你的牌能不能再贏一筆下注，還是經常輸給更好的踢腳。',
  transfer:'100bb 小盲加到 11bb，UTG+1 拿 65s 每次都跟，98s 只跟 41%。哪一手跟進翻牌的組數比較多？',
  resolution:'98s。開池時四組全在，跟 41% 就有約 1.64 組。65s 開池只有 1.36 組，即使每次都跟，還是少了 0.28 組。',
};

export const deepBlindSizes=[queen,ten,pocket,six];
