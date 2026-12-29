import nodes from '../../data.js';
import {gap,handCombos,pct} from '../../frequency.js';
import {handFrequency} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';

const icm=['i25','t10237','t11594','i15'];
const labels=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const at=seat=>['ap-7979-'+seat+'-BB-R'+(seat==='SB'?3:2),...icm.map(p=>p+'-BB-'+seat)];
const hj=at('HJ'),co=at('CO'),sb=at('SB');
const call=a=>a.code==='C';
const open=a=>a.code==='R2';
const raise=a=>a.code.startsWith('R')&&!a.jam;
const shove=a=>a.code.startsWith('R')&&a.jam;
function timeline(ids,read){
  return ids.map((id,i)=>{
    const n=nodes[id],price=n.line[0].split('-').find(c=>c.startsWith('R')).slice(1);
    const size=n.actions.find(raise).code.slice(1);
    return [labels[i]+' · '+price+'→'+size+'bb',read(id)];
  });
}
const middle=[['180 人','t10237'],['160 人','t11594']];
const late=[middle[1],['152 人','i15']];

function compare(stops,names,read){
  return names.flatMap(name=>stops.map(([label,p])=>[name+' · '+label,read(p,name)]));
}

// Keep small actions such as the 0.03% shove distinct from a genuine zero.
function frequency(id,action,hand){
  const n=nodes[id],index=n.actions.findIndex(action);
  return hand?handFrequency(hand,n.hands[hand])[index]:n.actions[index].freq;
}
const precise=(id,action,hand)=>+(100*frequency(id,action,hand)).toFixed(2);

export const approachBlind=[
  {
    approachStudy:'approach/equal/BB-HJ/152/96o/call/160',
    id:'approach-blind-nine',title:'HJ 開到 2bb，BB 的 96o 到了泡沫期反而能跟？',
    tags:['ICM','泡沫','對稱碼量','30bb','BB','HJ','LJ'],focus:'96o',
    pressurePreset:{track:'equal',remaining:152,hero:7,villain:3},
    replayFrom:hj[3],nodeIds:[hj[4],hj[3],'i15-BB-LJ',...hj.slice(0,3),'c30-BB-HJ','i15-HJ','t11594-HJ','i15-LJ'],
    intro:'千人賽剩 160 人，八家都是 30bb。HJ 開 2bb，其他人都棄牌到 BB。拿到 96o，這裡大多可以放掉。再淘汰八個人，假設桌上碼量沒變，同一手牌卻幾乎都會防守。',
    question:'是 HJ 趁大家怕出局，開始拿更多牌偷盲嗎？',
    feedback:'這兩組解，HJ 開到 2bb 的比例從 29.0% 變成 28.8%，還略低一點。要看懂 BB 在調整什麼，可以先算補這 1bb 買到什麼，再回頭看雙方入池的牌。',
    sections:[
      {
        title:'最後行動，補完就能看翻牌',
        paragraphs:[
          'BB 前面有 4.5bb，補 1bb 就能看 5.5bb 的底池。假設接下來一路過牌，用籌碼算，拿回底池的 18.2% 就打平。實戰還得在沒位置的情況下，決定哪幾手有辦法看到攤牌。',
          '先拿只算籌碼的解（Chip EV）跟剩 25% 比。HJ 都開 2bb，BB 都能加到 7.5bb。原本 96o 和 65o 全部跟注，換到剩 25%，96o 全部棄牌，65o 仍然全部跟注。跟注都只需補 1bb，值得跟的卻只剩 65o。',
          '如果把開池加大一點呢？另一組 Chip EV 是 HJ 開 2.1bb，BB 可以加到 8.2bb，整體跟注率降到 64.8%。這次 96o 仍全部跟注，先撐不住的是 Q2o，跟注從賺約 0.012bb 變成虧 0.005bb。開池範圍和再加注尺寸也換了，不能說跟注成本每增加 0.1bb 就該少跟哪些牌。',
          '再看千人賽。剩 18% 時 BB 改成能加到 8bb，96o 還是全部棄牌。最後兩站都能加到 10bb，這時才看得到同一個價格下，跟注或棄牌的分界怎麼移動。'
        ],
        chart:chart('BB 的跟注率（HJ 開池 → BB 的 3bet 尺寸）',()=>timeline(hj,id=>pct(id,call)),
          '第一列和最後一列都跟了將近 69%。只算籌碼時，大盲拿 Q2o 幾乎都跟，拿 QQ 則每次都加到 7.5bb。剩 15.2% 卻是 Q2o 全部棄牌，QQ 全部跟注。只看總跟注率，連範圍兩端換了什麼牌都看不出來。','call','%',2)
      },
      {
        title:'96o 過了哪一道門檻？',
        paragraphs:[
          '以蓋牌的 EV 為基準。拿 96o 跟注，剩 160 人時還略虧，剩 152 人才剛好轉正。對手若常在有位置時連打幾條街，自己又容易把一對棄掉，這點優勢就很難保住。',
          '再加到 10bb 卻也跟著轉正。這次多了另一種機會，HJ 只要棄牌，BB 連翻牌都不必看就能收下底池。代價是得再放 9bb，若遇到反推就棄牌，比起只跟 1bb、翻後不再投入就棄牌，會多損失 8bb。',
          '剩 152 人，原解有 77% 跟注、22.7% 再加。兩者的 EV 只差 0.00005，這個精度還可能受求解收斂影響。可以確定的是，直接推的 EV 低到 −0.88492，拿整個後手去搶同一池錢，代價大得多。'
        ],
        chart:chart('BB 拿 96o，各行動相對蓋牌的 EV',()=>late.flatMap(([label,p])=>[
          [label+' 跟注',gap(p+'-BB-HJ','96o','C','F')],
          [label+' 加到 10bb',gap(p+'-BB-HJ','96o','R10','F')]
        ]),
          '把同一局面的兩個選項擺在一起，剩 152 人時，跟注和再加都略好於蓋牌，彼此的差距反而更小。單位是該局面的獎金 EV，不能當成 bb。',null,' GTOW EV')
      },
      {
        title:'開池頻率沒動多少，撞到哪一種 9 卻變了',
        paragraphs:[
          '假設翻牌是 9♠️4🔷2❤️。BB 中頂對，碰到 K9o 會輸踢腳，遇上 97s 也一樣。HJ 少開一些 K9o，先別急著把頂對的價值往上調，還得看有沒有別的 9 補進來。',
          '先回到翻牌前，不指定 BB 的底牌。K9o 有 12 組，97s 只有 4 組。剩 160 人時，這兩手合計約有 9.26 組開池，剩 152 人約 8.85 組。圖上兩個百分比變動很大，換成組合數只差不到半組。',
          '回到剛才那張翻牌，公共牌和 BB 手牌又各占了一張 9，能發給 HJ 的 K9o 只剩 6 組，97s 剩 2 組。還得留意 A9o，HJ 兩次都全開。挑兩手來算能看懂組合怎麼變，還不足以解釋 96o 整手牌的 EV 為什麼轉正。'
        ],
        chart:chart('HJ 拿到這手牌，開到 2bb 的比例',()=>compare(late,['K9o','97s'],(p,h)=>precise(p+'-HJ',open,h)),
          'K9o 有十二組。兩桌的開池率假如相差 10%，少開的那桌就會少 1.2 組。97s 只有四組，開池率得比另一桌高 30% 才能補回來。看範圍變化，先把格子的大小算進去。','raise')
      },
      {
        title:'往前移一位，先拿哪手牌試？',
        paragraphs:[
          '剩 152 人，換成 LJ 開 2bb，BB 照樣能加到 10bb。LJ 只開約 23.4%，連 87s 都放掉。這次 96o 全部棄牌，換成點數更小的 65o 卻全部跟注。',
          '假設翻牌是 Q❤️7🔷4♠️。65o 只要來 3 或 8 就能成順，96o 還得連中兩張。把兩張底牌都用上，65o 能排出四種五張連號，96o 只有兩種。這是小連張有機會把牌打下去的一個理由。',
          '換到 9 高的翻牌，當然又是 96o 比較常有現成的對子。這兩個例子是拿來拆牌型，沒有假設泡沫期 HJ 在這些翻牌會下多少。'
        ],
        chart:chart('剩 152 人，BB 對兩個位置的跟注率',()=>['96o','65o'].flatMap(h=>
          ['LJ','HJ'].map(s=>[h+' 對 '+s,pct('i15-BB-'+s,call,h)])),
          '對 LJ 的 96o 先退出，65o 換了位置仍跟得住。桌上開池範圍若比 HJ 緊，優先重新檢查有大間隔、又不同花的邊緣牌。','call')
      },
      {
        title:'大盲平跟以後，他還會拿哪些強牌把底池造大？',
        paragraphs:[
          '回到 HJ。假如只把 96o 這類牌加進來，BB 多跟的那段確實偏弱。再從另一端看，剩 152 人，QQ 全部平跟，AKo 也有約 53.5% 只補 1bb 看翻牌。',
          '例如 HJ 的 QJo 會開，兩家一起看 Q☘️7🔷2❤️，BB 的平跟範圍裡仍然有暗三條 Q。看到 BB 平跟就認定他不可能有大對，拿頂對一路打大，會漏算這一段。再往上看 KK、AA，這裡兩手照樣都加到 10bb。'
        ],
        chart:chart('面對 HJ，BB 把多少強牌留在跟注？',()=>compare(late,['QQ','AKo'],(p,h)=>pct(p+'-BB-HJ',call,h)),
          '跟注變寬有兩個來源。下端多了一些原本會蓋的牌，上端又收回一部分原本會加的牌。評估翻後能施加多少壓力，兩頭都得看。','call')
      }
    ],
    rule:'先找跟注和蓋牌最接近的牌，再確認哪些強牌也跟著進來。遇上更緊的位置，先檢查 96o，別把 65o 一起刪掉。',
    transfer:'剩 152 人，BB 對 LJ 和 HJ 打光的風險溢價一樣。能不能直接用同一張跟注表？',
    resolution:'假設兩人各拿 30bb 打光，風險溢價衡量的是打平所需的勝率比只算籌碼時高多少。補 1bb 之後還有 28bb 能決定怎麼用，不能把這個數字直接加在 18.2% 上。換位置時，會和你一起看翻牌的手牌也換了。'
  },
  {
    approachStudy:'approach/equal/BB-CO/160/AKo/jam/180',
    id:'approach-blind-shove',title:'BB 對 CO 多推了一點，換成 BTN 怎麼反而少推？',
    tags:['ICM','泡沫','對稱碼量','30bb','BB','CO','BTN','3bet'],focus:'AKo',
    pressurePreset:{track:'equal',remaining:160,hero:7,villain:4},
    nodeIds:[co[3],co[2],'t11594-BB-BTN','t10237-BB-BTN',co[4],co[1],co[0],'c30-BB-CO',
      't11594-CO','t10237-CO','t11594-BTN','t10237-BTN','t11594-BTN-BB3-jam','t10237-BTN-BB3-jam',
      'fu-10237-CO-BB-R8','fu-11594-CO-BB-R8','fu-10237-CO-BB-R30','fu-11594-CO-BB-R30'],
    focusByNode:{'fu-10237-CO-BB-R8':'KQo','fu-11594-CO-BB-R8':'KQo',
      'fu-10237-CO-BB-R30':'AQo','fu-11594-CO-BB-R30':'AQo'},
    intro:'8 人桌各有 30bb。CO 開到 2bb，BTN、SB 都蓋。BB 拿 AKo，可以加到 8bb，也可以直接全下。假設換成開得更寬的 BTN，其他條件不變，這手牌會更想推嗎？',
    question:'千人賽剩 160 人，BB 拿 AKo，哪個位置開池時比較常直接推？',
    feedback:'面對 CO 開池時有三成半直接全下，對 BTN 卻全加到 8bb。回到剩 180 人，把所有手牌加起來，BB 卻是對 BTN 推得多。這裡要分開看一手牌想做什麼，以及整段範圍裡有哪些牌在推。',
    sections:[
      {
        title:'整段牌幾乎不推，怎麼拿到 JTs 還會推四成？',
        paragraphs:[
          '先固定 CO 開 2bb、BB 能加到 7.5bb。從只算籌碼的 Chip EV 換到剩 25%，整體推牌率少了九成左右。偏偏 JTs 原本只會平跟或加到 7.5bb，現在卻有四成直接推。怎麼算才對？',
          '先不指定 CO 的底牌。JTs 只有四組，乘上 40.82% 約有 1.63 組全下。把 BB 所有手牌的全下加起來，也才約 6.05 組。所以 BB 在這裡很少全下，但一旦他全下，光是 JTs 就占約 27%。全下的 EV 只比跟注高 0.00227 GTOW EV，實戰不必硬抓這個比例。',
          '再看 AKo。圖上的 Chip EV 全部加到 7.5bb。若拿另一組 Chip EV，CO 開 2.1bb，BB 可加到 8.2bb，整體推牌率是 7.64%，AKo 也有四成多直接推。這一格裡兩個動作只差約 0.001bb，連開池範圍都不同，光靠那 0.1bb 解釋不了混合比例。',
          '最值得並排的是剩 180、160 人。這兩次 BB 都補 1bb 就能看翻牌，非全下 3bet 都加到 8bb，直接推都要再放 29bb。到剩 152 人，可選的 3bet 已換成 10bb。'
        ],
        chart:chart('BB 的全下率（CO 開池 → BB 可選的非全下 3bet 尺寸）',()=>timeline(co,id=>precise(id,shove)),
          '圖上每列都算 BB 拿到的全部牌。剩 25% 到 16%，全下率增加一倍多，每一百次面對 CO 開池卻只多推約 0.7 次。要看哪些手牌改了打法，得把範圍再拆開。','jam')
      },
      {
        title:'同樣是 2bb，換個開池位置就反過來了',
        paragraphs:[
          '剩 180 人到 160 人，CO 開池頻率從 35.1% 略降到 34.7%，BTN 從 43.4% 增加到 46.3%。照「開得愈寬愈值得推」的想法，BB 對 BTN 應該能找到更多機會，實際方向剛好相反。',
          '以 AKo 為例。推可以讓有機會反超的牌現在就棄牌。加到 8bb 則能留住一些被你壓制的牌。看看 CO 拿 KQo 開池以後的選擇。剩 180 人時有 37.98% 會補 6bb，剩 160 人時只剩 11.65%。翻牌兩家都中一對 K，你靠 A 踢腳拿價值的機會也跟著少了。',
          'BB 對 BTN 的 AKo 兩站都選 8bb。換成 CO，直接推從 16.5% 增加到 35.6%。光是這一手，就已經和兩個位置的整體推牌率差很遠。'
        ],
        chart:chart('同樣開到 2bb，BB 對誰直接推？',()=>compare(middle,['CO','BTN'],(p,s)=>precise(p+'-BB-'+s,shove)),
          '同一個時間點，BB 對這兩家的風險溢價一樣，推牌率的高低順序卻會對調。牌桌上的問題是推能逼掉誰、留下誰，還有不推能賺到多少。','jam')
      },
      {
        title:'CO 那邊多出的全下，光是 AKo 有幾組？',
        paragraphs:[
          'AKo 有 12 種組合。把它乘上直接推的比例，就得到這手牌放進全下範圍的組合數。QQ 只有 6 組，即使兩手混相同的比例，放進去的量也差一倍。',
          '拿 AKo，對方的 AA、KK 各從 6 組減到 3 組。代價是也擋住部分 AQ、KQ。剛才還肯補 6bb 的 KQo，面對 30bb 兩桌都棄牌。AQo 遇到全下的跟注率也從剩 180 人的 59.67% 降到剩 160 人的 9.68%。',
          '把這兩種影響放回 CO 的整段開池範圍。還沒指定大盲底牌，CO 遇到全下的棄牌率分別是 85.42% 和 87.48%。只扣掉大盲手上的 AKo，按剩下的組合重算，約為 86.77% 和 88.71%。兩次都擋到一些原本會棄的牌，最後棄牌的比例仍然上升。這裡還沒估算其他六家棄了哪些牌。',
          '剩 160 人，AKo 加到 8bb 的 EV 還比推多 0.00488。K6s 更值得留意，雖然混了 7.85% 推，跟注卻比推多 0.08606。單位都是同一局面的 GTOW EV。低頻分支可能還有收斂誤差，尤其別拿 K6s 當成可以擴大詐唬的證據。'
        ],
        chart:chart('BB 對 CO，兩手牌各有幾組直接推？',()=>compare(middle,['AKo','QQ'],(p,h)=>
          handCombos(p+'-BB-CO',h,'R30')),
          'AKo 多了約 2.3 組，QQ 多了約半組。這是從 BB 範圍圖算出的權重，還沒有指定 CO 手上的兩張牌。這兩手也只占全部推牌的一部分。','jam',' 組')
      },
      {
        title:'換成 BTN，原本在推的 TT 和 JTs 去哪了？',
        paragraphs:[
          '剩 180 人，TT 和 JTs 都有一大段直接推。TT 可以讓 KQo 這種兩張高牌放棄反超的機會。JTs 面對 KQo 連高牌都落後，能直接讓對方棄牌，當然也有價值。翻回 BTN 的跟注全下表，剩 180 人和 160 人，KQo 都是開池後遇到全下就棄牌。',
          '但兩手只補 1bb 也有好處。TT 在低牌面常是超對，JTs 碰到 J♠️9🔷8❤️ 就有頂對加雙頭順聽牌。剩 160 人，TT 約 99% 跟注，JTs 全部跟注。兩手的跟注 EV 都高於直接推。',
          '如果只算推能贏下幾次底池，會漏掉這段差距。就算某一手推比直接蓋牌賺，只要跟注更好，仍然有充分理由把它留下來看翻牌。'
        ],
        chart:chart('BB 面對 BTN，兩手牌各自直接推的比例',()=>compare(middle,['TT','JTs'],(p,h)=>
          precise(p+'-BB-BTN',shove,h)),
          '這一段減少的全下很難從 AKo 看出來。把平常靠保護牌力或逼走高牌獲利的手牌挑出來，才看得見哪些牌改走跟注。','jam')
      },
      {
        title:'BTN 跟注全下的頻率更低，哪一對卻開始多跟？',
        paragraphs:[
          '最後換到 BTN。已經開了 2bb，現在面對 BB 直接推，還要補 28bb。從剩 180 人到 160 人，BTN 整體跟注全下從 14.8% 降到 12.9%。把 AJo 和 77 分開看，方向卻相反。',
          '把 BB 推的牌拆開。還沒扣掉 BTN 底牌前，TT 從約 2.85 組降到幾乎沒有，AQo 也從約 10.52 組降到 3.20 組。可是整段全下從約 49.3 組縮到 10.6 組，AQo 占比反而從約 21% 升到 30%。',
          '同樣撞上 AQo，77 有一對在前，攤牌約有 54.5% 權益。AJo 中了 A 仍然輸踢腳，只剩約 26.1%。這只是全下範圍中的一手牌，不能拿這兩個數字直接決定跟不跟。要看總勝率，還要扣掉自己擋住的組合，再把剩下每一手的勝率按權重平均。',
          '剩 160 人，77 跟注的 EV 比棄牌高 0.28302，原解卻只跟了不到一半。BB 在這裡整體只有 0.8% 會直接全下，這個回應很少走到，頻率和 EV 也有落差。值得記的是兩種牌怎麼受對手範圍影響，精確比例留在這組解裡看就好。'
        ],
        chart:chart('已經開池的 BTN 面對 BB 推，跟注多少？',()=>compare(middle,['AJo','77'],(p,h)=>
          precise(p+'-BTN-BB3-jam',call,h)),
          '分母已經換成 BTN 拿這手牌開池又遇到全下。跟注全下表能檢查 BB 想逼掉的牌會不會走，不能拿來替 CO 回答同一個問題。','call')
      }
    ],
    rule:'比較全下範圍時，先固定位置和開池尺寸。分清楚哪些牌希望對手跟注、哪些牌想打掉兩張高牌，再比較同一手牌改成平跟或非全下 3bet 的 EV。',
    transfer:'實戰遇到很愛偷盲的 BTN，拿 AKo 能不能直接省掉加到 8bb 這個選項？',
    resolution:'先看他遇到 3bet 願不願意拿較差的 A 或 K 繼續。這些牌如果願意再跟注一次，直接推就可能趕走能讓你拿價值的牌。只知道開得寬，還不夠決定要把底池打到多大。'
  },
  {
    approachStudy:'approach/equal/BB-SB/160/QQ/raise/180',
    id:'approach-blind-queens',title:'SB 開到 4.5bb，為什麼 BB 的 QQ 改跟，K8o 還會再加？',
    tags:['ICM','泡沫','對稱碼量','30bb','BvB','SB','BB','3bet'],focus:'QQ',
    pressurePreset:{track:'equal',remaining:160,hero:7,villain:6},
    nodeIds:[sb[3],sb[2],'t11594-SB','t10237-SB',sb[4],sb[1],sb[0],'c30-BB-SB','i15-SB','c30-SB',
      'fu-10237-SB-R4.5-R9','fu-11594-SB-R4.5-R9','fu-10237-SB-R4.5-R30','fu-11594-SB-R4.5-R30'],
    focusByNode:{'fu-10237-SB-R4.5-R9':'65o','fu-11594-SB-R4.5-R9':'65o',
      'fu-10237-SB-R4.5-R30':'KQo','fu-11594-SB-R4.5-R30':'KQo'},
    intro:'千人賽剩 160 人，八家各 30bb，前面棄牌到 SB。他沒 limp，直接開到 4.5bb。BB 拿 QQ，看起來好像很適合加到 9bb，讓對手拿一手比較小的口袋對跟注。',
    question:'如果期待的是 JJ 跟注，得先確認哪一件事？',
    feedback:'先看 SB 的 JJ 有沒有開到 4.5bb。這組解幾乎把 JJ 全留在 limp 裡。BB 手上還是那對 Q，想找的能讓你拿價值的牌卻已經走了另一條路。',
    sections:[
      {
        title:'先把大盲有位置的好處算進來',
        paragraphs:[
          '和 SB 單挑，BB 在翻後每一街都有位置。面對 4.5bb，補 3.5bb 形成 10bb 底池，後手 25.5bb。改加到 9bb，假設 SB 跟，底池變成 19bb，後手只剩 21bb。',
          '兩條路都有位置，差別是跟進去還有兩倍半底池的後手，能多看一兩張牌再決定要不要打大。再加被跟，翻牌只剩一倍池多一點，下一注就可能要決定打不打光。願意把底池做這麼大，得先想清楚對方哪些牌會進來。',
          '先比同一個價格。只算籌碼的 Single Size 解（Chip EV Single）和剩 25% 都是 SB 開 3bb，BB 可以加到 7.5bb。兩次大盲拿 QQ 都會加到 7.5bb。換成 AJo 就不同了，Chip EV 有約四分之三直接推，剩 25% 卻全加到 7.5bb。只看 QQ 會以為策略沒變，翻到 AJo 才看得出哪些牌開始改用這個尺寸。',
          '剩 18% 跟 16% 的兩列同樣能配成一組。SB 都開到 4.5bb，BB 都能加到 9bb，這次大盲拿 QQ 從每次都加到 9bb 變成幾乎都跟。要找原因，先回頭看 SB 會拿哪些牌開這麼大。'
        ],
        chart:chart('BB 拿 QQ 非全下 3bet 頻率（SB 開池 → BB 再加）',()=>timeline(sb,id=>precise(id,raise,'QQ')),
          '再找另一組 Chip EV，SB 開 3.5bb，BB 的 QQ 有 71% 加到 9bb。最後一列也開 3.5bb，QQ 卻幾乎全部跟注。這兩次 BB 可加到的金額差了 1bb，SB 拿 JJ 也從全開變成只開一成。','raise','%',3)
      },
      {
        title:'開池範圍縮了一半，KK 卻多了',
        paragraphs:[
          '剩 180 人時，SB 有 18% 開到 4.5bb，剩 160 人只有 8.2%。這個位置還可以 limp，整體開池變少，原本的牌不一定都去了棄牌區。',
          '先不看 BB 底牌，SB 拿 JJ 和 KK 都各有六組。剩 180 人，JJ 有九成多會開，甚至比 KK 更常開。剩 160 人，JJ 幾乎都 limp，KK 卻有九成六直接開。對 QQ 來說，最希望留下的那一手少了五組以上。',
          '還有另一端。剩 160 人，SB 連 65o 都有約三成二開到 4.5bb。看到加注範圍縮小，很容易以為只剩一排強牌。像 65o 這樣，開池有機會直接收下盲注，卻未必願意繼續跟注的牌，也要一起算。'
        ],
        chart:chart('SB 開到 4.5bb，兩種口袋對各剩幾組？',()=>compare(middle,['KK','JJ'],(p,h)=>{
          const id=p+'-SB';
          return +(frequency(id,a=>a.code==='R4.5',h)*nodes[id].hands[h].reach).toFixed(4);
        }),
        '只挑 KK、JJ 看，原本兩邊差不多，後來幾乎全是 KK。這是 SB 開池當下的組合數，還沒算他面對 9bb 會怎麼選。','raise',' 組')
      },
      {
        title:'QQ 和 KK 只差一級，為什麼做法差這麼多？',
        paragraphs:[
          '現在只看小盲已經拿 65o 開到 4.5bb，遇到大盲再加到 9bb 的那一步。剩 180 人時全部棄牌，剩 160 人時也有 99.57% 棄牌，只有 0.43% 跟注。那三成多的開池率，到了這一步就不能再用。',
          'QQ 再加，幾乎每次都能讓 65o 放棄翻到兩對或順子的機會。大盲如果平跟，翻牌發 6❤️4🔷2☘️，就有機會向小盲的頂對拿價值。即使小盲沒中，也可能主動詐唬。這兩種收益要跟大盲碰上更大的口袋對的損失一起算。',
          'QQ 完全沒擋到對方的 KK。換成自己拿 KK，對面最多只剩一組 KK，原本可能壓著自己打的大對現在只剩 AA。剩 160 人，SB 的 AA 只有約 2.8% 直接開，絕大部分都先 limp。',
          '用同一格裡加到 9bb 的 EV 減去跟注，QQ 已經從正轉負，KK 還是正的。原解也把 KK、AA 都加到 9bb。'
        ],
        chart:chart('BB 加到 9bb 的 EV 減去跟注',()=>compare(middle,['QQ','KK'],(p,h)=>
          gap(p+'-BB-SB',h,'R9','C')),
          '負值代表跟注比較好。剩 160 人，QQ 同樣拿得到位置，又能避開把底池先做大的代價。KK 還值得加注拿價值，兩手之間正好有一道界線。',null,' GTOW EV')
      },
      {
        title:'拿 AJo 推，還能逼走多少有機會反超的牌？',
        paragraphs:[
          'AJo 有一張 A，能擋掉部分 AA、AK。大盲推到 30bb，兩桌小盲的 KQo 都棄牌，放棄了翻牌反超的機會。問題是對方還有多少 KQo 可以被逼走？',
          'AJo 沒擋到任何一組 KQo。小盲拿 KQo 開到 4.5bb 的頻率從約 47% 降到 19.2%，能被推走的就從約 5.64 組降到 2.30 組。剛才看到的 KK 卻更常開了，而且兩桌都會跟注全下。少了幾組 KQo，不能推論換成其他手牌也會少棄。',
          '剩 180 人，AJo 全下的 EV 只比跟注高 0.00369 個獎金解 EV 單位。剩 160 人，光跟注就比推多 0.17272。這次連 EV 都已經拉開，實戰可以把注意力從要不要推，移到有位置時如何打好這個底池。'
        ],
        chart:chart('面對 4.5bb，BB 拿 AJo 怎麼選？',()=>compare(middle,['全下','跟注'],(p,action)=>
          precise(p+'-BB-SB',action==='跟注'?call:shove,'AJo')),
          'AJo 原本直接推的那一大段，後來幾乎都改跟。大盲願意少打一些全下，仍然能把對上較差 Ax 的優勢留到翻牌。',['jam','jam','call','call'])
      },
      {
        title:'連 QQ 都跟了，K8o 加注想逼走誰？',
        paragraphs:[
          '拿 K♠️8❤️，SB 的 KK 從六組剩三組，AKo 從十二組剩九組。換成 Q♠️9❤️，這兩手都擋不到。剩 160 人，K8o 還有約三成半加到 9bb，Q9o 卻幾乎不再加。',
          '如果想靠 9bb 逼走踢腳更大的 KJo，先看他怎麼回應。剩 160 人，小盲拿 KJo 約一成會開到 4.5bb。這批牌遇到 9bb，有 98.56% 反推到 30bb，其餘跟注。大盲一開始就推到 30bb，KJo 才全部棄牌。',
          '加到 9bb 真能逼走哪些牌？Q4o、K2o 和 K3o 都棄牌。雖然它們現在落後 K8o，棄牌就放棄了反超的機會。按小盲每手開池的組數和面對 9bb 的打法，只扣大盲兩張底牌，拿 K8o 估計能讓小盲棄牌 61.52%，拿 Q9o 約 59.55%。這個比較沒推估前六家棄掉的牌。',
          '剩 160 人，K8o 跟注和再加的 EV 只差 0.00031，Q9o 再加的 EV 卻比蓋牌低 0.0637。碰上很少拿弱牌開大尺寸、又很少對 3bet 蓋牌的玩家，優先刪掉 K8o 這種邊界加注，連補 3.5bb 能不能賺都得重估。'
        ],
        chart:chart('BB 的兩手不同花牌，加到 9bb 的比例',()=>compare(middle,['K8o','Q9o'],(p,h)=>
          precise(p+'-BB-SB',raise,h)),
          '上一站 Q9o 加得比 K8o 多，下一站幾乎退出。把 K8o 放進再加注區，並不代表它比平跟的 QQ 更願意遇到對手推回來。','raise')
      }
    ],
    rule:'盲位內戰，先分開 SB 的 limp 和直接開池。想拿價值就找會拿更差的牌跟注的對手，想逼牌就檢查能逼走誰，以及手中擋到的是哪一段。',
    transfer:'剩 152 人，SB 改開 3.5bb，還要用 K8o 混同樣比例的再加注嗎？',
    resolution:'這次補 2.5bb 就能看 8bb 底池，BB 能加到 8bb。K8o 全部跟注，連 Q9o 也幾乎全部跟注。便宜一點能多保留幾手牌，對手用這個價格開了哪些牌也得重新看。'
  }
];
