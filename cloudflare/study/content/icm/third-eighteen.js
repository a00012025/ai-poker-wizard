import nodes from '../../data.js';
import panels from '../../third.json' with {type:'json'};
import {gap,handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';

const equal=[9648,10237,11594],near=[9765,10246,11623],short=[9572,9524,11588,11601];
const openers=['UTG','CO','BTN'];
const coverStages=[...near,11617];
const stage=(tables,read)=>tables.map((t,i)=>[['剩 25%','剩 18%','剩 16%','剩 15.2%'][i],read(t)]);
const at=(t,slot)=>panels[t][slot]??'cold-'+t+'-'+slot;
const points=(tables,...slots)=>tables.flatMap(t=>slots.map(s=>at(t,s)));
const two=x=>+x.toFixed(2);
const pct=x=>two(100*x);
const unit=' GTOW EV';
const tags=['翻前','ICM','泡沫','SB','BB','3bet'];

function against(t,slot,h,move){
  return opposition(nodes[at(t,slot)],h).find(g=>g.code===move);
}

// With two offsuit AKs the ranks match. Only a board with at least
// four cards from an occupied suit could break the tie. Excluding all
// of these boards is conservative even if a board plays for both hands.
function splitFloor(){
  const four=n=>n*(n-1)*(n-2)*(n-3)/24;
  const five=n=>four(n)*(n-4)/5;
  const possibleFlush=n=>four(n)*(48-n)+five(n);
  const floors=[0,1,2].map(shared=>{
    const excluded=(4-2*shared)*possibleFlush(12)+shared*possibleFlush(11);
    return 1-excluded/five(48);
  });
  const mirror=(2*floors[0]+4*floors[1]+floors[2])/7;
  const shoves=against(10237,'UTG-SB','AKo','R30');
  const fraction=shoves.kept.find(x=>x.name==='AKo').w/shoves.weight;
  return [
    ['四種花色',pct(floors[0])],['共用一種',pct(floors[1])],['共用兩種',pct(floors[2])],
    ['七組 AKo 合計',pct(mirror)],['全部推牌',pct(mirror*fraction)],
  ];
}

function study(t,slot,focus,axis,peer,...more){
  const compare=axis==='opener'?at(t,slot.replace(/^[A-Z]+/,peer)):at(peer,slot);
  return {
    focus,thirdStudy:['third',t,slot,focus,axis,peer].join('/'),
    nodeIds:[...new Set([at(t,slot),compare,...more.flat()])],
  };
}

export const thirdEighteen=[
  {
    id:'third-eighteen-split',title:'小盲推 30bb，為什麼 UTG 拿 QQ 少跟注，AKo 卻每次都跟注？',
    tags:[...tags,'對稱碼量','30bb','UTG','CO','BTN','QQ','AKo','AQs','平分底池'],
    ...study(10237,'UTG-jam-back','QQ','opener','CO',
      points(equal,'UTG-SB'),points([10237],'UTG','UTG-back','UTG-jam-BB','CO','CO-SB','CO-jam-BB','BTN-SB','BTN-jam-back')),
    intro:'千人賽剩 180 人，八家都是 30bb。你在 UTG 開到 2bb，後面棄牌到小盲，他直接推，大盲棄牌。你拿 QQ，在這份解裡只跟了三成多。換成 AKo 卻全部跟注。',
    question:'如果把小盲願意推的牌攤開，QQ 確實比 AKo 更有勝算，怎麼還是比較常蓋？',
    feedback:'有一種攤牌結果，算勝率時很容易略過。你和對手各拿回一半，跟一半機會贏走整池、另一半機會出局，對籌碼的平均值一樣，對預期獎金卻有差。',
    sections:[
      {title:'先找出小盲最常拿什麼推',paragraphs:[
        '同樣的八家籌碼，先退回剩 250 人。UTG 開到 2bb，小盲拿 AKo 有約 99% 加到 6.5bb。剩 180 人，3bet 尺寸改成 6bb，卻有八組多 AKo 改推 30bb。到了剩 160 人，能加到 7bb，AKo 又幾乎不推了。',
        '剩 180 人時，輪到小盲的全部手牌裡，只有 0.68% 會推。把各手的組合數乘上推牌率再加總，約 9.07 組。光是十二組 AKo 乘上 67.37%，就占了 8.08 組。',
        '所以「拿到 AKo 多常推」和「看到他推，有多常是 AKo」用的是不同分母。後者在還沒扣自己的牌以前，已經接近九成。'
      ],chart:chart('UTG 開 2bb，小盲拿 AKo 全下 30bb 的頻率',()=>
        stage(equal,t=>rate(at(t,'UTG-SB'),'R30','AKo')),
        '剩 25% 和 16% 時，把小盲所有會推的牌加起來，各自連半組都不到。以下專看剩 18% 的分配，別把這個形狀當成平常的全下範圍。','jam')},
      {title:'大盲和 UTG 跟注各要補多少？',paragraphs:[
        '小盲推完，池裡有 34bb。大盲已經放了 1bb，還要拿出 29bb。就算他跟了，UTG 也能跟，不能先假設大盲跟注後只要打贏小盲。',
        '這手大盲棄牌了，輪到 UTG。你開池放過 2bb，補 28bb 就能分 62bb，純看籌碼的門檻約 45.16%。這裡的 62bb 包含大盲留下的 1bb 和合計 1bb 的前注。',
        '原解中，付得比較少、又確定單挑的 UTG，拿 QQ 反而比大盲少跟。除了價格，兩個位置的對手也不同。大盲得考慮 UTG 還握著牌，UTG 做決定時則已知道大盲不跟。'
      ],chart:chart('剩 180 人，兩家各拿到這手時的跟注全下率',()=>['QQ','AKo'].flatMap(h=>[
        ['BB · '+h,rate(at(10237,'UTG-jam-BB'),'C',h)],
        ['UTG · '+h,rate(at(10237,'UTG-jam-back'),'C',h)],
      ]),'兩家都更常跟注 AKo。圖中 UTG 的跟注全下率只適用於大盲已經棄牌的情況。若大盲也跟了，UTG 就要重新評估三家攤牌的勝算。','call','%',2)},
      {title:'如果只按攤牌勝率排，會選到哪一手？',paragraphs:[
        '先從小盲的推牌裡移除跟自己相撞的組合，按每手實際推的量加權。每對手牌的攤牌勝率用 25 萬次模擬估計，平手各算一半。這是單挑試算，沒有猜其他人剛才棄牌的牌。',
        '對 UTG 這一段推牌，QQ 約有 58%，AKo 只有 51% 多，兩手都過了剛才的籌碼門檻。換成 CO 開到 2bb，再棄牌到小盲推，兩手的差距卻縮到 1% 左右。',
        'CO 開池時，小盲有將近十二組 AQo 願意推。你拿 AKo，對方還有約九組 AQo，兩邊同中一張 A，通常是你贏踢腳。UTG 開池時，小盲的 AQo 一組都沒推。'
      ],chart:chart('大盲棄牌，開池方對小盲推牌的估計單挑勝率',()=>['UTG','CO'].flatMap(o=>
        ['QQ','AKo'].map(h=>[o+' · '+h,pct(against(10237,o+'-SB',h,'R30').eq)])),
        '後兩列只換開池位置，兩人還是打 30bb。QQ 和 AKo 都有改善，受惠更多的是原本很少碰到較弱 A 的 AKo。')},
      {title:'同樣拿 AKo，能分回半池的機會有多大？',paragraphs:[
        '回到 UTG。你拿 A♠️K🔷，小盲剩三張 A、三張 K，九種配法裡有兩組同花，另外七組是 AKo。七組乘上他的推牌率，約有 4.72 組。其餘所有推牌只剩約 0.81 組。',
        '舉一組來看。小盲拿 A❤️K☘️，四種花色各用掉一張。公共牌若沒有同一個花色至少出現四張，兩家最後一定一樣大。只固定這四張底牌，從剩下 48 張均勻發五張，約 95.65% 的牌面光靠這個條件就能確定平分。',
        '平分能拿回 31bb，比現在蓋牌留下的 28bb 還多。拿 QQ 遇到 AKo 雖然領先，卻常是一邊拿走整池、另一邊出局。用 ICM 把籌碼換成預期獎金，這兩種結果的代價就分開了。'
      ],chart:chart('扣掉 UTG 底牌後，小盲還能推幾組？',()=>['QQ','AKo'].flatMap(h=>{
        const g=against(10237,'UTG-SB',h,'R30'),ak=g.kept.find(x=>x.name==='AKo').w;
        return [[h+' 對 AKo',two(ak)],[h+' 對其他',two(g.weight-ak)]];
      }),'你拿 AKo 時，對方大約 85% 也拿 AKo。這是碰到同牌型的比例。剛才只算四種花色各一張的例子，稍後再把其餘配色放回去。','jam',' 組')},
      {title:'哪些牌值得重新估一次跟注全下的範圍？',paragraphs:[
        '回到原解，在各自的決定裡用跟注的獎金 EV 減去棄牌，單位沿用解庫的 GTOW EV。UTG 的 QQ 是負值，AKo 是正值。換成 CO，兩手每次都跟注。',
        'QQ 還混了三成多跟注，帳面上跟卻比棄牌低了 0.13484。若兩個行動都值得混，通常會期待兩邊的 EV 更接近。這條全下很少發生，求解收斂可能有影響。平分能解釋兩手值得分開看，不能從這裡倒推出精確混合比例。'
      ],chart:chart('開池方跟注小盲全下，比蓋牌多多少 EV？',()=>['UTG','CO'].flatMap(o=>
        ['QQ','AKo'].map(h=>[o+' · '+h,gap(at(10237,o+'-jam-back'),h,'C','F')])),
        '若實戰小盲也拿 QQ、KK、AA 推，AKo 能平分的比重就要重算。先查他有多少組大對子只會加到 6bb。',null,unit)},
      {title:'把 K 換成同花的 Q，平分的機會還在嗎？',paragraphs:[
        '剩 180 人，開池方換拿 A♠️Q♠️。UTG 開，小盲的 AKo 還有約六組能推。AQs 有機會做成同花，卻常在一對 A 上輸給對手的 K 踢腳。單獨對上 AKo，AQs 的估計攤牌勝率連三成都不到。',
        '換成 CO 開，扣掉你的牌，小盲推牌裡約剩兩組多 AKo，另有將近六組 AQo 和四組 KJs。這次你有機會和 AQo 平分，也可能在 Q 高的牌面靠頂對領先 KJs。'
      ],chart:chart('小盲推 30bb，開池方拿 AQs 對他的估計攤牌勝率',()=>
        openers.map(o=>[o+' 開',pct(against(10237,o+'-SB','AQs','R30').eq)]),
        '大盲蓋了以後，UTG 的 AQs 全部棄牌，CO 和 BTN 全部跟注。若對手不分位置都只肯推很強的 A，坐到 BTN 也別預期能拿到最後一列的勝率。')},
      {title:'把七組 AKo 全放回去，至少有多常能平分？',paragraphs:[
        '你還是拿 A♠️K🔷。對方的七組 AKo 裡，兩組像 A❤️K☘️，四張牌花色全不同。四組像 A❤️K♠️，兩人共用一種花色。最後一組 A🔷K♠️，兩種花色都重疊。',
        '要讓兩手分出高下，公共牌必須至少有四張同一花色，而且有人手上得有那個花色。以黑桃為例，若兩人各拿一張黑桃，剩十一張能發。把公共牌正好四張黑桃和五張全黑桃的情況都扣掉。每個用過的花色都這樣做，剩下的牌面一定平分。',
        '先按兩組、四組、一組的比例加權。再乘上小盲推牌中約 85.32% 是 AKo。就算其餘手牌都不平分，也能估出整段推牌的平分下限。'
      ],chart:chart('UTG 拿 AKo，保守估計有多少牌面平分？',splitFloor,
        '照這組推牌頻率，光是兩家都拿 AKo 就有約 82.66% 的機會平分。這裡假設七種配色同頻，沒推測其他人的棄牌。若實戰小盲也常推高對子，最後一列會先下降，前面四列不變。',null,'%',2)},
    ],
    rule:'跟注全下時除了估自己能分到多少底池，還要拆開常常平分和常常打到出局的牌。對手的推牌越集中在一手，這個差別越值得查。',
    transfer:'UTG 拿 QQ，小盲改加到 6bb，大盲蓋了。還能拿小盲原本那九組多全下來分析這手嗎？',
    resolution:'這桌小盲加到 6bb 的範圍約有 80 組，包含 AA、KK 各六組。UTG 的 QQ 約 69% 平跟，其餘推回去。對手換了尺寸，連自己能選的行動也一起換了。',
  },
  {
    id:'third-eighteen-jacks',title:'小盲加到 6bb，KJs 在 CO 和大盲都推，後來怎麼分成跟注和棄牌？',
    tags:[...tags,'對稱碼量','30bb','CO','KJs','AJs','AJo','4bet'],
    ...study(10237,'CO-back','KJs','model',11594,
      points(equal,'CO','CO-SB','CO-BB','CO-back','CO-catch'),
      points([10237],'UTG-back','UTG-catch','BTN-back','BTN-catch'),
      points([11564],'CO-SB','CO-BB','CO-back')),
    holding:'KsJs',
    intro:'千人賽剩 180 人，8 人桌各有 30bb。CO 開到 2bb，BTN 棄牌，小盲加到 6bb。如果你在大盲拿 K♠️J♠️，約 97% 推。換到 CO 拿這手，等大盲棄牌，也有將近 99% 推。',
    question:'再淘汰二十人，兩家都很少推 KJs，這手接下來該放在哪裡？',
    feedback:'CO 約 96% 改成平跟，大盲約 93% 棄牌。兩個位置遇到同一個加注，一家能花 4bb 買到翻牌，另一家連這個選項都沒有。',
    sections:[
      {title:'先沿著 CO 的行動走一遍',paragraphs:[
        '固定八家碼量和三個人的位置。從剩 250 人、180 人到 160 人，CO 都開到 2bb，小盲都加到 6bb。這次可以把小盲的價格固定下來。',
        '假設大盲棄牌。輪回 CO，池裡有 10bb。平跟補 4bb，底池到 14bb，翻後還有 24bb，而且小盲先行動。若你全下，得一次再放 28bb。小盲要補 24bb 才能看到攤牌。',
        '前兩個階段，KJs 幾乎都用第二種打法。可是在同一個位置拿 AJs，三個階段都是平跟。兩手都有同花潛力，為什麼先挑 KJs 推？'
      ],chart:chart('CO 拿 KJs，面對小盲 6bb 直接推回去的頻率',()=>
        stage(equal,t=>rate(at(t,'CO-back'),'R30','KJs')),
        '剩 16% 時，KJs 少推的部分幾乎都拿去跟了。小盲的加注尺寸沒變，但願意加到 6bb 的牌，未必願意跟注全下打滿 30bb。','jam','%',2)},
      {title:'推下去，原本能贏的牌還剩多少？',paragraphs:[
        '先看剩 180 人。對小盲加到 6bb 的所有牌，AJs 有約 57% 攤牌勝率，KJs 只有約 44%。如果兩手都改推，對手只留下願意再補 24bb 的牌，這 13% 的領先還剩多少？',
        '各自拿掉跟手牌相撞的組合。第一批按小盲加到 6bb 的量加權，第二批再乘上遇到回推會跟的比例。每對手牌用 25 萬次模擬估算單挑勝率，平手各半，沒有推測其他人棄掉的牌。',
        '原本 AJs 領先很多，碰到跟注全下的牌卻只多 1% 以上。換句話說，那些讓 AJs 好打的牌，有許多會在你推的時候離開。'
      ],chart:chart('剩 18%，CO 對小盲兩段範圍的估計攤牌勝率',()=>['AJs','KJs'].flatMap(h=>[
        [h+' 對 6bb',pct(against(10237,'CO-SB',h,'R6').eq)],
        [h+' 被跟注',pct(against(10237,'CO-catch',h,'C').eq)],
      ]),'AJs 實際上全部跟注。這裡假設也拿它推，沿用小盲原本的跟注或棄牌策略，才有辦法比較兩手面對同一群對手時的差異。')},
      {title:'同一手 A5o，你想留還是想趕？',paragraphs:[
        '小盲拿 A5o，有約 11.71 組加到 6bb，碰到 CO 回推就全部棄牌。你拿 KJs，一張都沒擋到。光看兩手攤牌，KJs 對它約有 46%，把一手還領先你的牌趕走，當然很有吸引力。',
        '換成 AJs，擋掉一張 A 後，還有約 8.78 組 A5o 能一起看翻牌。想像翻出 A🔷8☘️3❤️，兩邊同中頂對，你贏踢腳。對 A5o 的估計勝率有 72% 多，這次你會希望對方再跟注幾次。',
        '反過來，拿 KJs 在 J 高牌面可能輸給 AJo，在 K 高牌面可能輸給 KQo。這兩手碰到全下都蓋。若小盲只是跟著放棄 QJo，就也少了一手你在 J high 牌面上能拿價值的牌。'
      ],chart:chart('CO 拿 KJs，小盲先加到 6bb 再棄牌的組數',()=>{
        const {kept}=against(10237,'CO-catch','KJs','F');
        return ['AJo','KQo','A5o','QJo'].map(h=>[h,two(kept.find(x=>x.name===h).w)]);
      },'這四手是翻牌發出前的組數。只看能逼走幾組，會把樂見對方棄牌的 AJo 和有機會靠踢腳拿價值的 QJo 算成同一種好處。','fold',' 組')},
      {title:'小盲的 AJo 一定會蓋嗎？',paragraphs:[
        '換你坐小盲，已經加到 6bb。大盲棄牌，開池方推 30bb，你要再補 24bb。剩 180 人，無論是 UTG、CO 還是 BTN 推，小盲整體都有約 32% 會跟注全下。但剛才會被 CO 趕走的 AJo，遇到 BTN 卻有約 79% 會跟注全下。',
        '想想兩邊都中一對 J 的時候。扣掉手上的 AJo，CO 願意推的 KJo 只有 0.26 組，BTN 卻有 4.05 組。同時，會壓住你的 AKo 從九組降到 5.63 組。這兩手一增一減，都讓 AJo 更適合跟注。'
      ],chart:chart('小盲加到 6bb，拿 AJo 跟注全下比蓋牌多多少 EV？',()=>
        openers.map(o=>[o+' 推',gap(at(10237,o+'-catch'),'AJo','C','F')]),
        '對 BTN 跟注和棄牌很接近。約 79% 是已經加到 6bb 的 AJo 裡有多少會跟注。面對 BTN 開池時，小盲其實就有約 52% 拿 AJo 直接推了。',null,unit)},
      {title:'移到大盲，AJs 怎麼也推了？',paragraphs:[
        '把行動倒回小盲剛加完。大盲已經放了 1bb，這份解提供棄牌、加到 12bb、推到 30bb 三個選項。大盲即使覺得 AJs 很適合看翻牌，也不能直接補 5bb 跟進去。',
        '現在推要再放 29bb，而且先由 CO 決定，才回到小盲。前面那張小盲面對全下的策略表，走的是大盲棄牌、CO 推。大盲自己推的時候，不能把同一張表拿來估被跟注的機率。'
      ],chart:chart('剩 180 人，面對同一個 6bb，各自推 30bb 的頻率',()=>['KJs','AJs'].flatMap(h=>[
        ['BB · '+h,rate(at(10237,'CO-BB'),'R30',h)],
        ['CO · '+h,rate(at(10237,'CO-back'),'R30',h)],
      ]),'KJs 看起來兩家都會推，換成 AJs 就知道兩家的取捨差得多遠。實戰若考慮讓大盲平跟，那條路的收益要另外評估。','jam')},
      {title:'同樣少推，少賺的是哪一條路？',paragraphs:[
        '到剩 160 人，拿 KJs 反推，就算移除撞牌，估計小盲會棄牌的比例還從約 71% 升到 73%。對手更常棄牌，CO 卻更想平跟。直接贏下 10bb 的機會，只能解釋全下 EV 的一部分。',
        '可以用同一決定裡的獎金 EV 來檢查。CO 有平跟，拿全下減平跟。大盲沒有平跟，改拿全下減蓋牌。兩次大盲加到 12bb 的 EV 都比蓋牌低。圖裡沿用各份解的 GTOW EV，先看每列的正負。',
        '剩 160 人時，CO 的 KJs 推仍比直接蓋牌好，只是跟更賺。大盲的 KJs 卻連蓋牌都贏不了。看到一手牌不再推，得先確認它是還有更好的去處，還是連繼續打都不值得。'
      ],chart:chart('KJs 全下，多賺還是少賺？大盲比蓋，CO 比跟',()=>equal.slice(1).flatMap((t,i)=>[
        [(i?'16%':'18%')+' BB',gap(at(t,'CO-BB'),'KJs','R30','F')],
        [(i?'16%':'18%')+' CO',gap(at(t,'CO-back'),'KJs','R30','C')],
      ]),'這張圖留住了每個位置真正能選的替代動作。剩 16% 時，CO 平跟比棄牌仍多 0.17179，遠沒有到要放棄 KJs 的程度。',null,unit,2)},
      {title:'再過八人，小盲多加 1bb，大盲又開始推了',paragraphs:[
        '剩 152 人，小盲的價格從 6bb 換成 7bb。大盲拿 KJs 直接推的比例又回到七成，CO 卻還是九成多平跟。這時大盲全下的 EV 比棄牌只多 0.00540。推得很頻繁，偶爾棄牌的代價卻很小。',
        '遇到 7bb，底池有 11bb。讓兩家都棄牌，就比剛才多贏 1bb。小盲的牌也變了。你拿 KJs，扣掉手上的 J，小盲加注的 AJo 從約 5.86 組變成 1.31 組。這手原本能在兩家一起中 J 時壓住你。'
      ],chart:chart('小盲從 6bb 改加到 7bb，KJs 推到 30bb 的比例',()=>['BB','back'].flatMap(slot=>
        [11594,11564].map((t,i)=>[(slot==='BB'?'BB':'CO')+' 對 '+(i+6)+'bb',rate(at(t,'CO-'+slot),'R30','KJs')])),
        'CO 平跟要多補 1bb，仍能關門看翻牌。大盲只能在加注和棄牌之間選。這次價格、範圍和離錢圈的距離同時變動，不能解讀成對手多加 1bb 就該多推六成。','jam')},
    ],
    rule:'看到對手 3bet 到 6bb，先列出自己有哪些走法。想靠全下打掉一手牌，也要想想平跟把它留下來，有沒有機會贏得更多。',
    transfer:'剩 180 人，大盲拿 QJs 還能照 KJs 推嗎？',
    resolution:'QJs 全部棄牌，全下的 EV 比棄牌少 0.08410 GTOW EV。換成 CO 拿 QJs，約三分之一跟、三分之二推，兩條路只差約 0.001，混合比例可能受收斂誤差影響。',
  },
  {
    id:'third-eighteen-cover',title:'小盲 cover 兩家，KQs 怎麼從 3bet 再跟注全下，改成直接推，最後多半平跟？',
    tags:[...tags,'非對稱碼量','CO','KQs','AJs','24bb','36bb','4bet'],
    ...study(10246,'CO-SB','KQs','model',11623,
      points(near,'CO-back','CO-catch'),points([10246],'CO-BB','CO-jam-BB'),
      points(coverStages,'CO','CO-SB','CO-jam-back')),
    focusByNode:Object.fromEntries(coverStages.map(t=>[at(t,'CO-jam-back'),'AJo'])),
    holding:'KsQs',
    intro:'千人賽剩 180 人。CO 有 24bb，開到 2bb，BTN 棄牌。你在小盲有 36bb，後面的大盲有 34bb。拿到 K♠️Q♠️，解裡幾乎都直接推到 34bb。換成 A♠️J♠️，卻幾乎都只加到 5bb。',
    question:'兩手都是 suited broadway。如果是想少冒一點風險，為什麼 AJs 做非全下 3bet 以後，遇到 CO 推回來又每次都跟注？',
    feedback:'先決定想讓哪一手牌繼續，再看對手會用什麼方式繼續。拿 AJs，有些你很樂意跟注的推，得先給對方一次讓你棄牌的機會才會出現。',
    sections:[
      {title:'小盲換了三種打法，手上的 36bb 都沒變',paragraphs:[
        '固定八家籌碼，從 UTG 到大盲依序是 22、26、28、38、24、32、36、34bb。剩 250 人，小盲拿 KQs 約 94% 加到 6.5bb。大盲蓋，CO 推回 24bb，這批先加的 KQs 每次都跟注。',
        '剩 180 人，能加的尺寸降到 5bb，KQs 一次都沒用這個尺寸，四組裡幾乎全部直接推。剩 160 人，同樣能加到 5bb，現在卻有約 89% 只補到 2bb。',
        '後兩次 CO 都開到 2bb，小盲都能加到 5bb 或 34bb，CO 的開池範圍卻從 26.79% 縮到 22.63%。要看清楚 KQs 怎麼選，先換成另一手會加到 5bb 的 AJs，看看後續怎麼打。'
      ],chart:chart('CO 開到 2bb，小盲的 KQs 多常直接推到 34bb？',()=>
        stage(near,t=>rate(at(t,'CO-SB'),'R34','KQs')),
        '第一列和最後一列都少推，前者保留再跟注全下的機會，後者多半想花 1.5bb 跟進去。大盲還能再加，跟注也有看不到翻牌的風險。','jam')},
      {title:'一樣每次都跟注，手裡還剩幾組？',paragraphs:[
        '小盲先加到 5bb，大盲蓋牌，CO 把 24bb 都推進去。桌上有 31bb，你要補 19bb，跟完底池 50bb。剩 250 人時，你已經加到 6.5bb，最後分的也是 50bb，卻只要再補 17.5bb。',
        '這兩次加完，AJs 都願意跟注全下。再走到剩 160 人，還是每次都跟注。差別在第一次。剩 180 人，四組 AJs 有 99.64% 加到 5bb。剩 160 人只剩 14.15% 加到這裡，其餘幾乎都先跟了。',
        'KQs 在剩 180 人沒有加到 5bb 的組合。小盲面對回推那張圖裡找不到它，不能照 AJs 填上每次都跟注，也不能填成全部棄牌。'
      ],chart:chart('小盲拿 AJs 做非全下 3bet，留下幾組跟注 CO 的全下？',()=>
        stage(near,t=>handCombos(at(t,'CO-catch'),'AJs','C')),
        '約 3.99 組縮成 0.57 組，兩次的跟注全下率卻都是 100%。這裡只乘小盲自己兩次的行動比例，沒有再乘大盲蓋、CO 推的機會。','call',' 組')},
      {title:'CO 會把哪一手原本準備蓋的牌推進來？',paragraphs:[
        '回到剩 180 人，先讓大盲棄牌。小盲如果直接推到 34bb，CO 只能跟到 24bb，多出來的 10bb 退回小盲。CO 得再補 22bb。要是輸了，CO 出局，小盲輸卻還有 12bb。',
        '換成小盲只加到 5bb。CO 拿 KJs，面對直接推是全部棄牌，現在卻會把 24bb 全推回來。這次他有機會讓小盲先放棄已經付的 5bb，兩條路上的風險和可能賺到的錢都不同。',
        '你拿 A♠️J♠️，還有三組 KJs 可以碰上。一旦兩家都中一對 J，對手靠踢腳贏不了你。按兩手單挑跑到底，AJs 對 KJs 約有 71% 勝率。'
      ],chart:chart('剩 18%，CO 面對 34bb 選跟，或面對 5bb 選推',()=>['AJo','KJs'].flatMap(h=>[
        [h+' 跟注全下',rate(at(10246,'CO-jam-back'),'C',h)],
        [h+' 回推',rate(at(10246,'CO-back'),'R24',h)],
      ]),'這兩個比例都從 CO 已經開到 2bb 的那手牌算。AJo 的差別也很大。遇到 5bb 時，剩下的 AJo 幾乎都補 3bb 跟進去。',['call','jam','call','jam'],'%',2)},
      {title:'自己推和等人推，碰上的牌差多少？',paragraphs:[
        '把 CO 的其他牌放回去。拿 AJs 時，CO 用來回推的牌裡有約四組 KQs、三組 KJs，另外還有約 3.17 組 AJo。也得算進九組 AQo，這次換成自己的 J 踢腳吃虧。',
        '對手跟注全下的範圍和主動回推的範圍要分開算。各自從 CO 的開池組數扣掉撞牌，乘上每手跟注全下或回推的頻率，再用每對手牌 25 萬次模擬的單挑權益加權，平手各半。',
        '對回推的牌，KQs 的估計勝率也有 45%。這只回答「如果遇到這群牌，可以分到多少底池」。它沒算先加到 5bb 以後對方只跟的結果，也沒有解出 KQs 遇到回推應該怎麼選。'
      ],chart:chart('剩 180 人，小盲對 CO 兩段全下範圍的估計勝率',()=>['KQs','AJs'].flatMap(h=>[
        [h+' 被跟注',pct(against(10246,'CO-jam-back',h,'C').eq)],
        [h+' 遇回推',pct(against(10246,'CO-back',h,'R24').eq)],
      ]),'兩手的第二列都高出約 10%。假設 CO 沿用原來的打法，沒推測大盲蓋了哪兩張牌。KQs 遇回推和 AJs 先推，都是拿來比較的假設。',null,'%',2)},
      {title:'還沒輪到 CO，大盲會怎麼選？',paragraphs:[
        '小盲如果加到 5bb，大盲拿 AQo 約 64% 再加到 10bb。如果直接全下，大盲約 16% 跟。能和你打滿 34bb 的人坐在這裡，他一跟，CO 的決定也會改變。剛才那兩張圖都只沿著他蓋牌的情況算。',
        '最後回到小盲第一次的選擇。剩 180 人，KQs 直接全下的 EV 比跟注高 0.01816，比加到 5bb 多 0.06988。到剩 160 人，推卻輸給平跟。同樣比較 KJs，方向也翻過來。',
        '碰到 CO 很少回推 KJs、AJo 的桌子，AJs 留給對手主動全下的好處就少了一塊。還要觀察他把這些牌改成平跟還是棄牌。若只是跟，AJs 在 J high 翻牌還有機會向 KJs 拿價值。'
      ],chart:chart('小盲推 34bb 的 EV 減去平跟 EV',()=>['KQs','KJs'].flatMap(h=>
        near.slice(1).map((t,i)=>[h+(i?' 16%':' 18%'),gap(at(t,'CO-SB'),h,'R34','C')])),
        '正值偏向推，負值偏向跟。兩次各自用原解的獎金 EV 判斷，不能把兩次的差額全歸因於 CO 少開了幾手牌。',null,unit,2)},
      {title:'CO 比較常跟注，為什麼願意跟注的牌反而更少？',paragraphs:[
        '繼續打到剩 152 人，還是 CO 開 2bb、小盲推到 34bb、大盲蓋。看 CO 已經開池的牌，跟注全下率從剩 160 人的 21.96% 回升到 23.74%。乍看之下，你推 KQs 好像能多等到一些比較弱的牌。',
        '先把分母放回去。CO 願意開到 2bb 的牌從 22.63% 縮到 19.92%。你拿 KQs，扣掉一張 K 和一張 Q，再把每手開池的組數乘上跟注全下頻率，最後反而少了將近三組。'
      ],chart:chart('小盲拿 KQs，CO 先開 2bb 再跟注全下的組數',()=>
        stage(coverStages,t=>two(against(t,'CO-jam-back','KQs','C').weight)),
        '上面的兩個跟注全下率是 CO 原解的整體比例，這張圖才扣除小盲的底牌。這裡只數 CO 自己兩步走完留下幾組，還沒有乘上小盲推、大盲蓋的機會。','call',' 組')},
      {title:'少了哪些牌，讓 KQs 被跟注時更難贏？',paragraphs:[
        '你拿 KQs，剩 250 人時，對手拿 77、88 約有十二組會跟注。這兩手雖然暫時領先，你有兩張高牌可以反超。到剩 152 人，77 和 88 已經幾乎看不到。可是那九組 AKo 還在，一起中 K 就輪到你吃虧。',
        '一路把每個階段的跟注全下的範圍算完。最後一次，小盲的 KQs 約 86.56% 平跟，13.44% 推。平跟能留下 CO 那批只願意開 2bb 的牌，也得承擔大盲還可以再加的風險。'
      ],chart:chart('大盲蓋、CO 跟注 24bb 全下，KQs 的估計攤牌勝率',()=>
        stage(coverStages,t=>pct(against(t,'CO-jam-back','KQs','C').eq)),
        '被跟注時的勝率一路往下，推牌率卻先大增再下降。回到剩 180 人那一手，推牌還有讓 AJo 先蓋的好處。剩 152 人，CO 拿 AJo 已經全部棄牌，整個範圍卻仍有近四分之一會跟注。')},
    ],
    rule:'先加注再跟注全下，和自己直接推，最後投入的籌碼就算一樣，願意跟你打光的對手也可能完全不同。還要把能跟到更深的那家單獨算進去。',
    transfer:'剩 180 人，如果 CO 和大盲都跟到各自的上限，小盲還能拿回那 10bb 嗎？',
    resolution:'不能。三家各 24bb 加 1bb 前注，主池 73bb。兩盲各多投入 10bb，另有 20bb 邊池。小盲只留 2bb，跟大盲棄牌時的風險不同。',
  },
  {
    id:'third-eighteen-isolate',title:'小盲推 10bb，大盲的 ATo 對 UTG 全部棄牌，對 BTN 卻全部直接推？',
    tags:[...tags,'短碼','UTG','CO','BTN','ATo','10bb','15bb','4bet'],
    ...study(9524,'CO-BB','ATo','opener','BTN',points(short,'CO-BB','BTN-BB','CO-SB'),
      ...openers.map(o=>points([9524],o,o+'-SB',o+'-BB',o+'-back'))),
    holding:'AsTd',
    intro:'千人賽剩 180 人。CO 開到 2bb，BTN 棄牌，小盲把 10bb 全推出來。你在大盲有 15bb，拿 A♠️T🔷，要不要推到 15bb，試著讓 CO 棄牌，跟小盲單挑？',
    question:'同樣的價格，為什麼開池的人從 UTG 換到 BTN，大盲就從全部棄牌變成全部直接推？',
    feedback:'小盲已經沒有牌可以趕走。先估一次跟他單挑能贏多少，再回頭看還握著牌的那家。換了開池位置，連小盲願意推的牌也會變。',
    sections:[
      {title:'多推的 5bb，什麼時候真的會輸掉？',paragraphs:[
        '這桌 UTG 有 45bb，CO 有 40bb，BTN 有 20bb，三人都比你深。不管誰開到 2bb，輪到大盲，底池都一樣是 14bb。這份解裡大盲只能棄牌或推到 15bb。',
        '假設開池方棄牌，最後 5bb 會退回來。你已經放過 1bb，再補 9bb，跟小盲分 23bb。純看籌碼，單挑要有約 39.13% 勝率才划算。就算輸，也還有 5bb。',
        '開池方一跟，三家各出 10bb 加 1bb 前注，主池 31bb。你和開池方多出的各 5bb，另外分一個 10bb 邊池。要是開池方兩池都贏，你就和小盲一起出局。'
      ],chart:chart('剩 180 人，小盲推 10bb，大盲拿 ATo 再推的頻率',()=>
        openers.map(o=>[o+' 開',rate(at(9524,o+'-BB'),'R15','ATo')]),
        '三位開池方都能讓你出局。分別和他們單挑打光，考慮獎金後要比純算籌碼多約 11.8% 勝率才打平。這筆風險溢價很接近，分不出圖上的三種選擇。','jam','%',2)},
      {title:'只剩小盲的時候，你想跟哪一批牌打？',paragraphs:[
        'UTG 開，小盲拿到的牌約有 12% 會全下。CO 開增加到 20%，BTN 開又增加到 24% 左右。小盲願意推的牌越多，會不會剛好有一批很怕碰到你的 T 踢腳？',
        '先把開池方放一旁。各自從小盲的手牌扣掉 A♠️ 和 T🔷，按每手推 10bb 的組數加權。兩手之間的單挑勝率用 25 萬次模擬估算，平手各分一半，沒有假設其他人蓋了哪兩張牌。'
      ],chart:chart('只對小盲的全下範圍，ATo 的估計攤牌勝率',()=>
        openers.map(o=>[o+' 開',pct(against(9524,o+'-SB','ATo','R10').eq)]),
        '對 UTG 那一列，連假設後面一定蓋，勝率也只比純籌碼門檻高約 1.7%。要評估推的獎金 EV，還得算進三家攤牌的機會。')},
      {title:'把小盲的弱 A 拿掉，再算一次',paragraphs:[
        'UTG 開的時候，扣掉你的 A，光是小盲的 AJo、AQo、AKo 就各有九組會推。小盲如果也是不同花的 A，卻連一組 A9o 以下的牌都找不到。翻出一張 A，你常常還得靠 T 來救。',
        '換成 CO 開，A7o、A8o、A9o 各有九組會推。拿 A8o 來看，ATo 對它約有 72% 勝率。這些牌比多幾組小對子更值得留意。'
      ],chart:chart('大盲拿 ATo，小盲用 A2o 到 A9o 推了幾組？',()=>openers.map(o=>{
        const weak=against(9524,o+'-SB','ATo','R10').kept.filter(r=>/^A[2-9]o$/.test(r.name));
        return [o+' 開',two(weak.reduce((sum,r)=>sum+r.w,0))];
      }),'假設小盲把這些弱 A 全部棄牌，其餘組合照舊。CO 開的那一列，ATo 對小盲的勝率會從 50.17% 降到 45.62%。BTN 開也會從 54.34% 降到 49.00%。','jam',' 組')},
      {title:'同樣開到 2bb，CO 和 BTN 還剩幾組 AQo？',paragraphs:[
        'CO 拿 AQo 都開到 2bb。BTN 剩 20bb，後面最深的大盲只有 15bb。他拿 AQo 約三分之一開到 14.9bb，約一半直接推到 15bb。現在只看到他開到 2bb，已經能排除大部分 AQo。',
        '但 AJo 在這兩個位置都開到 2bb。假設你棄牌，這兩家拿 AJo 都會跟注小盲的 10bb。你如果推到 15bb，對方跟注要再多補 5bb，還得同時面對兩家。不能把剛才的每次都跟注拿來當成這裡的回應。'
      ],chart:chart('大盲拿 ATo，前面開到 2bb 的範圍還有幾組？',()=>['AQo','AJo'].flatMap(h=>
        ['CO','BTN'].map(o=>[o+' · '+h,two(against(9524,o,'ATo','R2').kept.find(r=>r.name===h).w)])),
        '拿到 ATo 原本就會擋掉三組 AQo，兩次都剩九組。兩列差的七組多，來自 BTN 先選了其他價格。','raise',' 組')},
      {title:'再接近一點錢圈，哪一桌還能推？',paragraphs:[
        '固定八家的籌碼，回到 CO 開 2bb、小盲推 10bb。剩 250 人時，ATo 全部直接推。剩 180 人，推約三成，但全下的 EV 比棄牌略少 0.00544。這種混合邊界可能受求解收斂影響，實戰不需要切得那麼細。',
        '剩 160 人，大盲對 CO 的 ATo 已經全部棄牌，對 BTN 卻還有約 88% 推。再到剩 152 人，兩邊都蓋。這幾次都只看小盲全下 10bb，剩 160 人他還能加到 9.9bb，那批牌要分開看。'
      ],chart:chart('CO 開，小盲推，大盲的 ATo 再全下的 EV 比棄牌多多少 EV？',()=>
        stage(short,t=>gap(at(t,'CO-BB'),'ATo','R15','F')),
        '正負號來自各階段自己的獎金 EV。如果桌上小盲連 A8o 都不願意推，先調低剛才的單挑勝率，再評估開池方願不願意跟到 15bb。',null,unit)},
      {title:'從剩 25% 到 16%，對小盲勝率提高，大盲卻越推越少',paragraphs:[
        '固定 CO 開 2bb。剩 250 人，ATo 對小盲全下 10bb 的牌大約有 49.67% 勝率。到剩 160 人，勝率繼續往上，剛才大盲推牌的 EV 卻從正轉負。若只用單挑勝率判斷，會把調整方向看反。',
        '一個差別在於還沒表態的 CO。把大盲和 CO 單獨拿出來看，大盲對 CO 的風險溢價從約 5.92 升到 16.41%。CO 有 40bb，跟輸還有 25bb。你只有 15bb，一旦連邊池都輸掉就出局。'
      ],chart:chart('CO 開池，ATo 只對小盲全下的估計攤牌勝率',()=>
        stage(short,t=>pct(against(t,'CO-SB','ATo','R10').eq)),
        '前三列越來越高，大盲卻從全部直接推變成全部棄牌。最後一列連單挑也稍微變差。風險溢價只描述大盲對 CO 這一對玩家，不能把它直接加到單挑小盲的 39.13%。')},
    ],
    rule:'大盲要推過短碼，先看短碼有沒有足夠多會輸你踢腳的牌。再看開池者有哪些強牌會直接全下，哪些會留在開池範圍裡。',
    transfer:'剩 180 人，改拿 A♠️9♠️，多了同花機會，對 CO 就可以輕鬆推嗎？',
    resolution:'這桌對 CO 全部棄牌，全下的 EV 比棄牌少 0.15362 GTOW EV。換 BTN 開仍全部直接推，多 0.06857。多一條同花的贏法，也少了靠踢腳贏 A9o 的優勢。',
  },
  {
    id:'third-eighteen-queen',title:'CO 跟注全下的範圍越縮越小，QJo 怎麼從幾乎全部棄牌變成全部跟注？',
    tags:[...tags,'短碼','CO','QJo','QJs','10bb','40bb','跟注全下'],
    ...study(9524,'CO-back','QJo','model',11588,points(short,'CO','CO-SB','CO-BB','CO-back'),
      'fu-11588-CO-R9.9-back'),
    holding:'QsJd',
    intro:'千人賽，CO 有 40bb，後面三家依序是 20、10、15bb。你拿 Q♠️J🔷 開到 2bb，BTN 棄牌，小盲推 10bb，大盲也蓋了。剩 250 人，QJo 幾乎都蓋。到剩 180 人約有一半會跟注全下，剩 160 人每次都跟注。',
    question:'離錢圈越近，連 QJo 都跟注全下了，CO 是不是可以多抓小盲幾手？',
    feedback:'先把自己開到 2bb 的每一組牌都放回去。如果只看 QJo，會錯過比跟注或棄牌更早的一次選擇。',
    sections:[
      {title:'要補的 8bb 都一樣，整體跟注全下率卻掉了一半',paragraphs:[
        '固定八個位置的籌碼，分別看千人賽剩 250、180、160、152 人。大盲棄牌以後，行動就停在你。池裡 14bb，你要補 8bb，跟完分 22bb，純籌碼門檻約 36.36%。',
        '小盲輸了會出局，CO 輸了還有 30bb。就算如此，CO 也要比較蓋牌保有 38bb 的價值。以下四次都只算小盲全下 10bb。剩 160 人，小盲另有約 9% 的牌加到 9.9bb，這些牌留了最後 0.1bb，沒有一起算。'
      ],chart:chart('CO 已開到 2bb，大盲棄牌後多常跟注小盲的 10bb？',()=>
        stage(short,t=>rate(at(t,'CO-back'),'C')),
        '第一列的 CO 約三成牌開到 2bb，最後一列已接近 47%。跟注全下率一路往下，分母卻越來越大，不能直接解讀成拿同一手牌就該越來越少跟注。','call')},
      {title:'全部跟注怎麼會比跟一半還少？',paragraphs:[
        '從十二組 QJo 開始。剩 250 人，每一組都開到 2bb，遇到推卻只跟 0.08%。十二乘上 0.08%，加起來只有 0.01 組左右。剩 180 人也全開到 2bb，但現在跟了 47.69%，約有 5.72 組。',
        '剩 160 人有個變化。你拿 QJo，約 57% 已經在開池時推到 20bb。身後的玩家最多只能跟到 20bb，這次輪不到小盲再推 10bb。留下來開到 2bb 的只有 43.05%，十二組就剩 5.17 組。'
      ],chart:chart('CO 的 QJo 先開到 2bb 再跟 10bb，共有幾組？',()=>
        stage(short.slice(0,3),t=>handCombos(at(t,'CO-back'),'QJo','C')),
        '最後一列 QJo 有多少就跟注全下多少，還是比上一列少。圖裡只乘 CO 自己兩次的行動比例。小盲推、大盲蓋的機會都還沒乘進來。','call',' 組')},
      {title:'剩 180 人，哪幾手牌讓 QJo 剛好卡在跟注或棄牌之間？',paragraphs:[
        '小盲有約 66% 拿 QTs 推。你拿 QJo，擋掉一張 Q，剩三組 QTs，乘完約 1.98 組。你改拿 JTo，擋掉一張 T，算出來還是 1.98 組。這兩手對 QTs 的攤牌勝率卻差很多，前者約 69%，後者只剩 26%。',
        '翻出 Q 高的頂對，QJo 有機會靠 J 踢腳贏 QTs。若翻出 T 高的頂對，換成 JTo 輸給 QTs 的 Q 踢腳。可是在同一批推牌裡，還有九組 KQo 和約 5.26 組 KJo。改拿 QJo 對上它們，都只剩 26% 左右。',
        '把小盲的其他牌放回去，看跟注的獎金 EV 比棄牌高多少。KJo 每次都跟注，JTo、QTo 全部棄牌，中間的 QJo 兩個行動只差 0.00005。差到這個程度，求解收斂就可能影響排序。'
      ],chart:chart('剩 18%，CO 跟注的 EV 減去棄牌 EV',()=>['KJo','QJo','JTo','QTo'].map(h=>
        [h,gap(at(9524,'CO-back'),h,'C','F')]),
        '小盲用來推的 QTs 確實讓 QJo 比 JTo 好跟注，但兩組牌解釋不了整張圖。改拿同花的 QJs，原本開到 2bb 的部分每次都跟注，跟注的 EV 比棄牌高 0.19033。',null,unit,2)},
      {title:'多跟注的理由，是小盲推得更弱了嗎？',paragraphs:[
        '把每一手對手牌都扣除和 QJo 相撞的組合，依全下 10bb 的組數加權。每對手牌用 25 萬次模擬估計單挑攤牌勝率，平手各半，沒有猜其他人蓋了什麼。從剩 180 人到 160 人，QJo 的勝率幾乎沒動。',
        '這時候可以換個角度。風險溢價描述的是，考慮獎金以後，兩家打到全下要比純籌碼多多少勝率才打平。按這桌原解，CO 對小盲的溢酬從約 2.08 降到 1.36%。反過來小盲對 CO，卻從 9.79 升到 16.21。'
      ],chart:chart('CO 拿 QJo，對小盲全下 10bb 的估計攤牌勝率',()=>
        stage(short.slice(0,3),t=>pct(against(t,'CO-SB','QJo','R10').eq)),
        '後兩列的差距比模擬精度還小。兩個方向的溢酬說明誰比較怕輸，不能直接加在 36.36% 上。這次決策的跟注 EV 相對棄牌從接近零變成多 0.03465。')},
      {title:'剩 152 人，面對全下的策略表裡怎麼連 QJs 都找不到？',paragraphs:[
        '再打掉八個人。CO 拿 QJs 全部推到 20bb。QJo 則有 99.71% 推到 20bb，開到 2bb 的 0.29% 只剩約 0.03 組。兩手都沒有收錄在這條跟注全下明細裡，原因卻有一點不同。',
        'QJs 根本不會以 2bb 走到這裡。QJo 仍有一點點機會，只是從這份資料已經讀不到它有多常跟注。看到圖上的空格，如果先算過開池組數，就不會誤以為這兩手又一起改成全部棄牌。'
      ],chart:chart('還沒輪到小盲，CO 開到 2bb 的組數',()=>[
        ...stage(short,t=>handCombos(at(t,'CO'),'QJo','R2')).map(([s,v])=>[s+' QJo',v]),
        ['剩 15.2% QJs',handCombos(at(11601,'CO'),'QJs','R2')],
      ],'假設你實戰都拿 QJo 開到 2bb，這裡就有十二組，不會只剩 0.03 組。先處理開池打法的差異，再拿這份面對全下的策略表調整。','raise',' 組')},
      {title:'同一手 QJo，小盲改成加到 9.9bb 呢？',paragraphs:[
        '退回剩 160 人。CO 開到 2bb 的 QJo 都是 5.17 組。小盲全下 10bb，你補 8bb 就結束。小盲如果留了 0.1bb，你能補 7.9bb 先看翻牌，也能加到他剩下的上限 10bb。',
        '兩條路都不想蓋，跟注率卻從 100% 換成 0%。遇到 9.9bb 的 QJo 都選擇補到 10bb。若資料只留跟注率，就會把同樣願意投入 10bb 的兩次決定讀成相反的策略。'
      ],chart:chart('剩 160 人，QJo 繼續打的 EV 比棄牌多多少？',()=>[
        ['對 9.9bb 跟',gap('fu-11588-CO-R9.9-back','QJo','C','F')],
        ['對 9.9bb 再加',gap('fu-11588-CO-R9.9-back','QJo','R10','F')],
        ['對 10bb 跟',gap(at(11588,'CO-back'),'QJo','C','F')],
      ],'前兩列只差 0.00005，求解精度足以影響排序。實戰真正有用的是這兩個價格都想繼續打。小盲拿來加到 9.9bb 的牌和全下的牌仍得分開看。',null,unit)},
    ],
    rule:'要把一手邊緣牌帶到另一個階段，先數它還剩幾組走同一條路，再估對方會推哪些牌。對手沒變得更好打，你輸掉這一池的代價仍可能改變。',
    transfer:'剩 160 人，CO 如果拿 JTo 或 QTo 開到 2bb，還能照剩 180 人時一起棄牌嗎？',
    resolution:'這時 JTo 約 96% 跟，QTo 只有約 34% 跟。在剩 160 人選擇開到 2bb 的比例卻是 JTo 約 65%、QTo 約 94%。跟注率較高的那手，早一步就已經少了更多組。',
  },
];
