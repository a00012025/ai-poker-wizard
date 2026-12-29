import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {jamScenario,selectJam} from '../../jam-pressure.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';

// Closed Chip EV all-ins only. At either level the caller's previous raise
// supplies the amount already in the pot. Fold need not be quoted as zero.
export function allInEquity(id,hand,digits=1){
  const n=nodes[id];
  const raises=n.line[0].split('-').filter(code=>code.startsWith('R'));
  const invested=Number(raises.at(-2).slice(1));
  const call=n.depth-invested;
  const profit=hand?gap(id,hand,'C','F'):0;
  return +(100*(call+profit)/(n.pot+call)).toFixed(digits);
}

export const squeezeChoices=seats=>({
  title:'88 跟、99 加，在三個位置都一樣重要嗎？',
  paragraphs:[
    '拿 99 改成平跟，BTN 比加到 7.4bb 少賺 0.002bb，BB 比加到 8.9bb 少賺 0.02bb。換成 88，BTN 加到 7.4bb 也只比平跟少賺 0.002bb。BTN 拿 88 和 99 的平跟頻率差了將近 90%，兩手牌選擇平跟或加注的 EV 卻都很接近。',
    '現在坐到 SB。拿 99 補到 2.1bb，EV 有 1.655bb。加到 8.1bb 有 1.812bb，直接推也有 1.811bb。兩個加注尺寸幾乎打平，跟注卻差了 0.157bb。BTN 平跟後還有兩盲沒行動，但翻後有位置。BB 平跟就能看翻牌。SB 兩項優勢都沒有，平跟後 BB 還能加注，就算看到翻牌也得先行動。',
    '小盲拿 88，平跟比加到 8.1bb 多賺 0.018bb。若想把這兩手簡化成同一種打法，都加到 8.1bb 只會在 88 損失這 0.018bb。都平跟，拿到 99 時就要少賺 0.157bb。'
  ],
  chart:chart('UTG 開池、CO 平跟，後面各位置 squeeze 比平跟多賺多少？',()=>['99','88'].flatMap(h=>seats.map(id=>{
    const n=nodes[id],raise=n.actions.find(a=>!a.jam&&a.code.startsWith('R'));
    return [n.actor+' '+h,gap(id,h,raise.code,'C')];
  })),'加到 BTN 的 7.4bb、SB 的 8.1bb 或 BB 的 8.9bb。正值代表加注較好。接近零的差距可能落在收斂誤差內。',null,'bb')
});

export const jackPrices=['d30-LJ-BTN-4jam','d30-LJ-SB-4jam'];
export const jackResponse={
  title:'換成 AJo，明明比較難贏，為什麼小盲反而能跟注全下？',
  paragraphs:[
    '先回到 AQo。BTN 拿 AQo 只有 4% 加到 6.3bb，換成小盲只有 5.2% 加到 7.5bb。假設兩次都選非全下 3bet，其他人棄牌，LJ 反推 30bb。BTN 拿 AQo 跟注全下比棄牌多 2.502bb，SB 多 4.237bb。要找出跟注全下的分界，把 Q 換成 J。拿 AJo，兩桌都有約四分之一會先用上述尺寸加注，輪到你面對全下的機會多了。',
    'BTN 加到 6.3bb 後，要再補 23.7bb 去爭 62.5bb。小盲加到 7.5bb，只差 22.5bb 就能跟完。小盲已經放的 0.5bb 就算在自己的 30bb 裡，額外的籌碼只有大盲和前注各 1bb，跟完是 62bb。兩桌打平所需的權益相差 1.63%。',
    '跟完就攤牌。把跟注比棄牌多賺的 EV 加回跟注額，再除以最後底池，可以估計平均能拿回的比例。BTN 拿 AJo 跟注少賺 0.195bb，約拿回 37.61%。小盲跟注多賺 0.149bb，卻只拿回 36.53%。小盲的權益雖然少了約 1.08%，跟注門檻卻降得更多。',
    '這也解釋了為什麼要先看前面已經投入多少。到了最後一個決定，兩人都能依照眼前要補的籌碼決定跟不跟。退回 3bet 以前，還得把加到 7.5bb 時多投入的籌碼算進去。'
  ],
  chart:chart('LJ 反推，拿 AJo 要贏多少，實際能拿回多少？',()=>jackPrices.flatMap(id=>{
    const seat=nodes[id].actor;
    return [[seat+' 門檻',allInEquity(id,null,2)],[seat+' AJo',allInEquity(id,'AJo',2)]];
  }),'兩個位置都要用自己那張桌的門檻。拿小盲的勝率去比 BTN 的門檻，會錯過原本能跟注全下的機會。')
};

export const tenFolds={
  title:'把 CO 會棄牌的兩手牌攤開來看',
  paragraphs:[
    '把籌碼固定在 30bb，兩盲都棄牌。CO 拿 KQo 面對 6.3bb 全部跟注，碰到 30bb 就全部棄牌。換成 44，遇到 6.3bb 有 87% 平跟，剩下推回去，碰到 30bb 也全部棄牌。',
    'BTN 拿 TT 或 JTs 都沒有擋到 KQo、44。能讓對手棄牌的同樣是十二組 KQo 和六組 44。差別在於，假如把牌一路發完，這十八組原本能從你手上拿走多少底池？',
    'KQo 對 JTs 有兩張高牌，約有六成勝率。對 TT 仍有兩張高牌，卻只剩四成多，因為就算兩邊都沒中，TT 也贏。差得更多的是 44。它打 JTs 還接近一半，打 TT 卻只剩約兩成。BTN 拿 TT 加到 6.3bb，還能讓這些勝率只剩兩成的 44 跟進來。',
    '把 CO 所有面對全下會棄牌的牌都算進來，先扣掉跟 BTN 底牌衝突的組合，再依開池、棄牌的頻率加權。這段牌對 JTs 約有 51.6% 權益，對 TT 卻只有 30.4%。這是模擬單挑發完五張牌的平均份額，平手各分一半。沒算兩盲還會不會跟注，也沒算翻後能拿到多少價值。'
  ],
  chart:chart('如果 CO 沒棄牌，這兩手牌各有多少攤牌勝率？',()=>['KQo','44'].flatMap(hand=>
    ['TT','JTs'].map(hero=>{
      const fold=versus('d30-CO-BTN-3jam',hero,'F').kept.find(k=>k.name===hand);
      return [hand+' 對 '+hero,percent(1-fold.eq)];
    })
  ),'同一手牌棄牌，對手放棄的勝率可以差上一大截。把這一段和被跟注時的收益放在一起，才有辦法比較尺寸。')
};

function trial(opener,seat,hands,removed){
  const spot=selectJam(30,opener,seat);
  const compare=h=>jamScenario(spot,h,'omit',[removed]);
  return {
    path:compare(hands[0]).path,
    rows:()=>hands.flatMap(h=>{
      const s=compare(h);
      return [[h+' 原範圍',percent(s.base.eq)],[h+' 移除後',percent(s.after.eq)]];
    })
  };
}

export const hijackTrial=trial('HJ','BTN',['ATo','66'],'AKo');
export const hijackExample={
  title:'如果 BTN 拿 AKo 都加到 6.3bb，哪些牌最適合跟注全下？',
  jamExample:'已移除 AKo。還原這一手，再換成 66 試一次',
  paragraphs:[
    '實戰中如果這位對手很少直接推 AKo，遇到他全下，ATo 和 66 都要多跟注一些嗎？先做一個簡化。只把 AKo 從 BTN 的全下範圍拿掉，其餘的牌照原比例推。兩盲都棄牌，跟注所需的勝率維持 44.64%。',
    'HJ 拿 ATo，少碰到剛才那 7.72 組 AKo，原本約 31.79 組的全下範圍就少了近四分之一。ATo 對 AKo 勝率只有約 26%，這批最不想看到的牌走了，平均勝率升到約 47.6%。',
    '換成 66，沒擋到 A 或 K，拿掉的是十二組乘 85.8%，一共約 10.3 組。66 打 AKo 有約 55% 勝率，正想遇到它。移走以後，原本難打的 88、99、TT 一組都沒少，平均勝率反而降到約 42.7%。',
    '這裡按剩餘組合數加權單挑的模擬勝率，平分各算一半。沒還原其他人棄掉的牌，也沒讓雙方重新調整。用 66 原先的估計勝率 45.85% 乘 62.5bb，再扣 27.9bb，會算出跟注多賺約 0.76bb。原解卻只多 0.118bb，差了超過半個盲。這種試算適合看哪幾手影響最大。遇到接近打平的決定，還是要回去看原解。'
  ],
  chart:chart('HJ 跟注全下的估計勝率，只改 BTN 的 AKo',hijackTrial.rows,
    '同一批 AKo 消失，ATo 從門檻下方移到上方，66 往反方向走。兩手遇到的口袋對占比都變高，原本想不想碰到 AKo 卻剛好相反。')
};

export const buttonTrial=trial('BTN','SB',['A9o','QJs'],'KQo');
export const buttonExample={
  title:'如果小盲少推 KQo，能不能多拿同花牌跟注全下？',
  jamExample:'已移除 KQo。試著放回去，再換成 QJs 比較',
  paragraphs:[
    '30bb 時，SB 拿 KQo 有 77.5% 直接推，剩下加到 7.5bb，兩者 EV 只差 0.003bb。假設對手拿 KQo 每次都加到 7.5bb，其他手牌的全下頻率不變。BTN 拿 A9o 跟注全下，比原本難了還是容易了？改拿 QJs，少了 KQo 對跟注有什麼影響？',
    'A9o 沒擋到 K 或 Q。十二組 KQo 乘上 77.5%，少了 9.3 組。A9o 打 KQo 約有 58% 勝率，一旦小盲不再拿 KQo 推，BTN 拿 A9o 跟注全下就比較難贏。QJs 拿掉一張 Q，剩九組 KQo，約少遇到七組。QJs 怕一起中 Q 還輸踢腳，對 KQo 只有約三成勝率，少碰到它反而比較好。',
    '這次拿 45% 當分界，A9o 的估計勝率從高於門檻變成低於門檻，QJs 則從接近打平變成略有優勢。這也能拿來想剛才的 A5s。它一樣沒擋到 KQo，試算從 44.30% 降到 43.10%，更沒有理由跟注全下。',
    '圖裡固定其他牌的頻率，扣掉跟手牌衝突的組合，用單挑模擬的攤牌勝率加權，平分各算一半。試算沒有計入其他人棄牌透露的資訊。這跟前面用 EV 反推的數字有些差距，尤其 QJs 原解跟注多 0.007bb，試算起點則略低於門檻。這一點差距不足以區分跟、棄牌的好壞。'
  ],
  chart:chart('BTN 跟注全下的估計勝率，只改小盲的 KQo',buttonTrial.rows,
    '實戰先想少了哪幾組。對 A9o 和 A5s，少的是 A high 有機會贏的牌。對 QJs，少的是中一對 Q 還常常會輸的牌。')
};

export const missingAceTen={
  title:'對手不拿 ATo 加注，A5s 還推得動嗎？',
  paragraphs:[
    '先算 UTG 拿 A5s 要讓多少牌棄牌。前面開的 2.1bb 已經放進去了，現在再推 27.9bb。全下被跟注就爭 62.5bb。扣掉 A5s，再按 CO 拿各手牌加到 6.3bb 又願意跟注全下的組合數加權，模擬到攤牌，A5s 平均能分到約 31.09%。',
    '這表示被跟注一次，平均少拿 27.9 減去 62.5 × 31.09%，約 8.47bb。反過來，CO 棄牌能拿 10.9bb。兩邊打平需要約 8.47 ÷（8.47 加 10.9），也就是 43.72% 的棄牌率。',
    '回頭數牌。大約 50.34 組加到 6.3bb，其中約 22.77 組遇到推就棄牌，占 45.23%。假設 CO 不再拿 ATo 加注，這 4.59 組從加注和棄牌兩邊一起消失。現在只剩 18.18 組會棄牌，除以新的 45.75 組，約 39.74%。',
    '就算只少一半 ATo，棄牌率也已經掉到試算的門檻下面。所以實戰問這裡能不能拿 A5s 推，先問 CO 會不會拿一手怕被推的 A 做 3bet。若把那批 A 全換成願意打光的牌，手上有阻擋也救不回同樣多的棄牌。'
  ],
  chart:chart('UTG 拿 A5s 推，CO 加到 6.3bb 的範圍有幾成會棄牌？',()=>{
    const id='d30-UTG-CO-4jam';
    const calls=versus(id,'A5s','C'),folds=versus(id,'A5s','F');
    const aceTen=folds.kept.find(x=>x.name==='ATo').w;
    const loss=27.9-62.5*calls.eq;
    return [['打平門檻',percent(loss/(loss+nodes['d30-UTG-CO-3'].pot))],
      ...[0,.5,1].map((removed,i)=>{
        const left=folds.weight-removed*aceTen;
        return [['原本','少一半 ATo','拿掉 ATo'][i],percent(left/(left+calls.weight))];
      })];
  },'試算只拿掉會加又會棄牌的牌，跟注全下的對手不變。沒還原其他人的棄牌，平手各分一半。原解推只比跟多 0.037bb，對手改變後也得重新比較跟注。',[null,'fold','fold','fold'],'%',2)
};

export const blindSqueeze={
  title:'如果 HJ 已經棄牌了，BTN 跟得起大盲的全下嗎？',
  paragraphs:[
    '先只算平跟的代價。BTN 拿 JTs 跟了 2.1bb，小盲棄牌，大盲推，HJ 放棄。輪到 BTN 補 27.9bb，爭的是兩家各 30bb，加上 HJ 的 2.1bb、小盲 0.5bb 和前注 1bb。底池 63.6bb，打平要約 43.87%。',
    '大盲那些會推的 AJo，扣掉手上一張 J 還有約 8.86 組。對上 AJo，JTs 單挑只有約 32.6%。把其他會推的牌也放回去，按剩下的組合數加權模擬，平手各算一半，平均能分到約 40.78%，還不到需要的 43.87%。',
    '換成小盲推，大盲和 HJ 棄牌，多留下半個大盲，價格好一點。小盲推的牌裡卻有完整四組 KQs、大約 2.6 組 JJ。大盲推的牌裡這兩手各只有約一組半。JTs 這次的估計勝率反而再低一些。',
    '這就是平跟要承受的另一種代價。有位置、牌漂亮，先得看得到翻牌才用得上。假如身後兩家拿這些兩高張都只跟，原來擔心看不到翻牌的那部分就變小了。至於多打幾次多人池能拿到多少價值，得再看翻牌之後。'
  ],
  chart:chart('BTN 跟進後遇到其中一盲全下，JTs 的估計勝率夠嗎？',()=>
    [['SB',64.1],['BB',63.6]].flatMap(([seat,pot])=>[
      [seat+' 推 · 門檻',percent(27.9/pot)],
      [seat+' 推 · 勝率',percent(versus('sq30-HJ-BTN-'+seat,'JTs','RAI').eq)]
    ]),
    '兩次都假設 HJ 和另一盲已經棄牌。只用出手那家的全下範圍試算，沒估計其他人放棄哪些牌，也沒有把試算當成 BTN 的跟注 EV。',null,'%',2)
};

export const overpairOrOvercards={
  title:'同樣多投入 34bb，哪一手會希望 77 跟注？',
  paragraphs:[
    '先固定 HJ 真的拿 77。六組裡約有 1.02 組加到 16bb，BTN 拿 AA 或 AKo 都沒有擋到。現在假設 BTN 推，想知道 HJ 棄牌和跟到底，哪個結果對自己比較好。',
    'HJ 如果棄牌，BTN 相對現在棄牌可以拿到 25.4bb。如果 HJ 跟，最後底池 102.5bb，BTN 自己還要放 43.1bb。想讓對方的跟注更划算，要分到超過（25.4 加 43.1）除以 102.5，約 66.83%。',
    'AA 對 77 約有 80.42% 勝率，打光比直接收池多賺約 13.93bb。AKo 對 77 卻只有約 45.03%，雖然打光平均還有賺，仍比讓他棄牌少賺約 22.34bb。兩張高牌都還得靠公共牌幫忙，現在能讓一個對子放棄，對 AKo 就特別有價值。',
    '換成 KJo，拿 AKo 的 BTN 就希望對方跟注全下。HJ 拿 KJo 有 16.5% 加到 16bb，未必願意跟到底。這時可以回頭想，假如 BTN 平跟，翻牌兩家同中一對 K，還有沒有機會向踢腳較小的 KJo 拿價值？'
  ],
  chart:chart('假設 BTN 推，指定 HJ 跟注全下，相較於 HJ 棄牌會多賺多少？',()=>
    ['77','KJo','QQ'].flatMap(hj=>['AA','AKo'].map(h=>{
      const {eq}=versus('d50-HJ-BTN-3',h,'R16').kept.find(x=>x.name===hj);
      return [h+' 對 '+hj,+(102.5*eq-43.1-nodes['d50-HJ-BTN-4'].pot).toFixed(3)];
    })),
    '三手都會加到 16bb。圖裡只比較假設他跟到底或棄牌，沒有假定他真的都會跟注。每列固定兩手模擬發完公共牌，平手各算一半。',null,'bb',2)
};

export const lighterShoves={
  title:'小盲多推的牌裡，究竟哪一批最有幫助？',
  jamExample:'先扣掉小盲的 AJo、JTs，再試著只扣 AQo',
  paragraphs:[
    '把 LJ 手上的 AQo 扣掉。BTN 推約 21.89 組，裡面的 AKo 約 7.54 組，占三分之一。小盲換成約 47.47 組推，AKo 仍有 7.56 組，卻只占約 16%。分母變大，確實比較少碰上 AK。',
    '可是多出來的 AQo 自己能貢獻多少？先把小盲約 6.64 組 AQo 抽掉，其他牌照原比例推。按剩下的組合數加權，LJ 拿 AQo 的估計勝率從 50.90% 變成 51.05%，居然還高一點。兩手 AQo 平均各分一半，本來就很接近整段的平均值。',
    '換個實驗。把 AQo 放回去，只拿掉小盲的 AJo 和 JTs。第一手因為我們握有一張 A，剩九組，其中約 44.8% 推。第二手四組全部直接推。這八組多，換成 BTN 一組也沒推。拿掉這批對手，LJ 的 AQo 才真的掉了 3% 以上。',
    '這兩手的作用又不一樣。小盲拿 AJo，跟 AQo 一起中 A 容易被壓制。拿 JTs 兩張都活著，也有順子和同花的機會，卻仍需要翻出公共牌追過 A high。問 AQo 要不要多跟注全下，可以先找出對手會主動推哪些踢腳較差的 A，再找他拿去推的同花連張。',
    '三家若都保留翻後的籌碼，UTG 的 AQo 面對 CO 加到 6.3bb 全部平跟。LJ 面對 BTN 加到 6.3bb 約六成平跟、四成推。LJ 面對小盲加到 7.5bb 則全部推，但推只比平跟多 0.05bb。3bet 尺寸和對手的範圍一變，第一桌的 AQo 就不必棄牌了。'
  ],
  chart:chart('LJ 拿 AQo，換一批對手推，單挑估計勝率怎麼變？',()=>{
    const sb=versus('d30-LJ-SB-2','AQo','RAI');
    return [['BTN 推',percent(versus('d30-LJ-BTN-2','AQo','RAI').eq)],
      ['SB 推',percent(sb.eq)],['SB 去掉 AQo',equityWithout(sb,['AQo'])],
      ['SB 去掉兩手',equityWithout(sb,['AJo','JTs'])]];
  },'最後一列拿掉 AJo、JTs。各列都假設只打推進來的一家，沒有還原其他人的棄牌，平手各分一半。小盲那三列跟注全下門檻都是 45%。',null,'%',2)
};

export const strongestShoves={
  title:'拿 AQo 最怕的那幾手，真的少了很多嗎？',
  paragraphs:[
    '先把 88 放旁邊。AQo 對 AA、KK、QQ，最多只有一張比對方大對子更高的牌，對 AK 則常遇到兩家一起中 A，還輸給踢腳。把這幾手放一起看，先數它們在兩家的全下範圍裡各有幾組。',
    '扣掉自己手上的 A 和 Q，兩家都剩九組 AKo、三組 AKs、六組 KK 和三組 QQ，全部推。到這裡都是二十一組。AA 則不全部直接推，UTG 留下約 0.78 組推，HJ 約 0.43 組。兩家的差距連半組都不到。',
    '接著把整個分母算回來。UTG 的反推約有 37.52 組，剛才的強牌占 58%。HJ 的反推卻有 58.86 組，強牌只占 36%。HJ 除了加進 77 到 99，還多了接近八組 AQ。遇到後面這批，AQo 就能分回接近一半。',
    '再試著把 HJ 的 77、88、99 暫時拿掉。依剩下的組合數加權單挑模擬，平手各算一半，AQo 的勝率只從約 42.59% 降到 42.16%。中對雖然多了不少，對它們的勝率和整段平均值卻差不多。想解釋那 3.3bb 的差距，還得把其他牌放回來一起看。'
  ],
  chart:chart('拿 AQo 被推，每一百次有幾次對上 QQ 以上或 AK？',()=>
    ['UTG-CO','HJ-BTN'].map(pair=>[
      pair.split('-')[0]+' 推',shareOf(versus('d30-'+pair+'-3','AQo','RAI'),['AA','KK','QQ','AKs','AKo'])
    ]),
    '分母只用各家真正會推的牌，扣去 AQo 擋住的組合，不含平跟，也不含其他玩家棄牌可能造成的影響。',null,'%',2)
};
