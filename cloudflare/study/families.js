import {boardPicker} from './board.js';
import reports from './flops-data.json' with {type:'json'};
import equity from './equity.json' with {type:'json'};
import {families} from './flops.js';

const suit={s:'♠',h:'♥',c:'♣',d:'♦'};
const face=b=>b.match(/../g).map(([r,s])=>r+suit[s]).join('');
const groups=reports['30-BTN-ip'].groups;
const guide={
  trips:[
    '三張都是 K，誰比較怕再掉一張高牌？','全桌只剩一張 K 在外面。那麼我拿著 22 跟拿著 AQ，誰比較想看到下一張牌？',
    'all','bet','先把最後一張 K 拿掉想想看',
    '先假設能帶 22 進來。在 KKK 上拿 22 已經是葫蘆，聽起來很強。假設對方是 AQ，Turn 掉 8，River 又掉一張 8，兩家就都打公牌了。換成 Turn 掉 A，對方甚至直接超過我。Flop 已經有葫蘆，還是會有想保護的理由',
    '有趣的是，回去查這條線，我連一組 22 都找不到。30bb BTN 的 22 純蓋，小開比蓋牌少 0.004bb。就算 BTN 換一手牌開，BB 的 22 也是直接 3bet jam。下方權益圖我改挑真的走得到的 55，再看 22 這格為什麼是灰的。如果對方只拿 QJ，我拿 AQ，兩家都是三條，現在是我的 A 踢腳領先。這時連一手沒對子的 A 高都可能在找更差的高張拿價值。要判斷誰有更多這種牌，我會先回去看 BB 翻前把多少強 A 拿去 3b',
    '把公共的三條遮起來，重新排一次口袋對和高張踢腳的強弱。','換成 222，口袋 33 會怕什麼？','Turn River 再出同一個大點數，公共葫蘆就會蓋過 33。任何更高的口袋對也都還在前面。'],
  pairHigh:[
    'QQ6 只剩兩張 Q，拿 77 還有價值嗎？','我拿 77 打一個小注，對方有一張 6 會不會跟？如果他是兩張高牌蓋掉，我又拿到了什麼？',
    'pairLow','small','被跟注跟讓他蓋掉，兩件事都可能有利',
    'Q♠Q♦6♣ 我拿 77，對方拿 A6。現在兩家都有兩對，但我的第二對比較大。反過來如果他是 KJ，單看掉 K 或 J 就有六張可能反超我。小注有機會同時讓 6x 付錢，讓部分高張放棄自己的 equity',
    '再把 6 換成 K。KQ、KJ、KT 這些牌只要 Flop 看到 K 就跟原本不一樣，原先想收費的對象可能已經領先。這也是我會把最慢下注的那幾張高疊對另外打開看的原因',
    '看疊牌時再看旁邊那一張，列出小注還有誰付錢。','77 看到 KQQ，還能找 K6 拿薄價值嗎？','K6 現在是 KKQQ，77 只有 QQ77。想下注得重新交代有哪些更差的牌願意繼續。'],
  pairLow:[
    '同樣低疊對，992 跟 K55 可以一起記嗎？','我本來會直接看 BB 有多少 5。可是 99 也被分在同一組，如果第三張是 2 呢？',
    'pairHigh','bet','先分辨哪個點數大',
    'K55 拿 99，對方有一張 K 就領先我。992 我拿 88，對方單拿一張 2 還是落後。就算先不管 trips 的差別，這兩個面能打薄價值的門檻就不太一樣',
    '另一個容易漏掉的點是 5x 從哪來。假設 BB 用 65o 跟進來，K55 他有三條，992 卻幾乎沒中。只數剩下幾張 5 會把兩家翻前跟注與加注的差異全部抹掉',
    '比較疊牌點數、旁牌和自己口袋對三者的順序。','K55 把 99 換成 AA 呢？','現在單張 K 變成可以拿價值的目標了。對方還是有 5x，所以這個改變本身沒告訴我們該打多大。'],
  mono:[
    '都是三同花，為什麼 764 和 AJT 差這麼多？','假設 BTN 拿 A♥K♣，Flop 三張紅心。我會先想自己有多少 outs，但對方少了哪些成花也很重要',
    'rainbow','bet','第三張紅心已經在桌上',
    '7♥6♥4♥ 拿 A♥K♣ 目前只有 A 高，還沒成花。不過對手所有 A♥ 搭另一張紅心的組合都沒有了。換成 A♣K♣，同樣是 AK，對手能拿來反擊的牌跟我被跟之後能改善的牌就差很多',
    '再看 A♥J♥T♥，剛才想拿的 A♥ 根本已經在桌上。高張有沒有擊中，和能不能阻擋對手的堅果同花，會同時改變。把頻率差全歸給花色就很難說通',
    '先看哪張大花在公牌，再數自己擋掉哪些成花。','7♥6♥4♥ 拿 K♥Q♥ 是不是 nuts？','還有 A♥ 搭紅心的更大花，以及 8♥5♥ 這樣的同花順。要再對照 BB 的跟注範圍。'],
  run:[
    '543 和 A32 都是三連，誰的天順更多？','三連面我會先擔心對方已經中順。仔細想想，牌面在牌堆邊緣時，能組順子的方式差了幾種？',
    'all','bet','把兩張底牌真的寫出來',
    '543 上 A2、62、76 都能成順。A32 則只有 54。這還沒把翻前範圍放進去，光是點數就從三種變一種，而且 A32 同時讓不少 Ax 中了頂對',
    '換到 T98 又有 76、J7、QJ。QJ 跟 62 都能做出順子，但進到 BTN open、BB call 這條線的比重可能很不一樣。這也是為什麼我會再翻回去看雙方的起手牌分布',
    '三連面先列順子的點數，再扣掉走不到這裡的組合。','QJT 最好的順是什麼？底端還有誰？','AK 是天順，K9 和 98 也有順。還要檢查 BB 有多少 AK 在翻前就加注了。'],
  gap1:[
    'T87 缺一張 9，拿 9x 都想加注嗎？','兩張底牌都沒看完之前，我很容易把有 9 的牌直接歸到同一類',
    'gap2','bet','同一張 9 有三種用途',
    'T87 上 J9 跟 96 都已經中順。換成 A9，6 或 J 來了都能成順，拿 99 還另外有一個對子。假設我在 BB 拿 99，BTN 的 J9 跟 96 可用的 9 都減半了',
    '不過我也同時擋到對手會拿來半詐唬的 A9、K9。要拿阻擋效應支持加注，我會再去看他被加之後，哪些牌願意跟，哪些牌本來就會蓋',
    '同一張 blocker，同時列出它擋到的價值和詐唬。','T87 拿 95，掉 6 能放心打光嗎？','我能用 9 成順，但 J9 原本就有更大的順，還得看花色和深度。'],
  gap2:[
    '同樣隔五個點數，632 和 J97 的高張有什麼用？','我拿 AK 看到 632，雖然還有兩高張，但 Turn 掉一張 A 就一定是好消息嗎？',
    'run','small','一張 A 可以同時幫到兩邊',
    '632 上只有 54 能直接中順。掉 A 我拿 AK 有頂對，對方拿 A6、A3、A2 卻升級成兩對，拿 54 也依然領先。要把六張高牌全部算成乾淨 outs 會太樂觀',
    'J97 上同樣只有一組點數能成順，這次是 T8。假設 BB 跟進來的是 JT，Turn 的 A 讓我的 AK 反超他，他還可以再靠 8 中順。接下來敢下注多少，跟對手剩下的 equity 也有關',
    '看到兩高張先列有污染的 outs，再估算有多少牌能打到攤牌。','632 拿 54，Turn 掉 4 有差嗎？','現在對方只要一張 5 就能跟我共用六高順，75 還能做更大的順。'],
  broad:[
    '有兩張高牌，頂對該找誰拿價值？','K♥T♦5♥ 我拿 KJ。下注時希望對手是 Tx，可是他的 QJ、AQ 和紅心聽牌呢？',
    'king','bet','同樣沒中對子，能跟的理由差很多',
    'KT5 上 QJ 掉 A 或 9 就有順，AQ 只有 J 能補順，但 A 也可能反超 KJ。要是我拿著 J，還會減少對方 QJ 的組合。這時只看頂對踢腳，會漏掉自己到底能找幾組聽牌收費',
    '對照 K73，QJ 已經沒辦法一張補順。把 T 換掉，對手的繼續範圍會少一些跟 Kx 完全沒有關係的牌。同樣的下注尺寸就不一定還有一樣的價值',
    '把能付錢的次對和高 equity 聽牌分開算。','KT5 拿 KQ，對方 QJ 從幾組變幾組？','先不算翻前頻率，QJ 從 16 組變 12 組。若只算 QJs 就只少一組。'],
  aceDry:[
    'A84 彩虹，我拿 KK 也跟著整個範圍打嗎？','看到整體下注頻率很高，我還想知道 KK 和 65 在賺的是不是同一筆錢',
    'aceWet','bet','先問更差的牌願意跟多少',
    'A84 上 KK 領先 8x，也幾乎不用擔心免費掉一張比 K 更大的新點數。65 還落後 K 高，卻有 7 可以補順。如果打小注剛好能讓 QJ 蓋掉，兩手牌得到的好處就不太一樣',
    '回到自己在 BB 的角度，如果對手把很寬的範圍都打出來，光說他有 Ax 還不夠。我會看他有多少沒中 A 但有攤牌價值的牌也這樣打，才知道自己的 8x 能抓到誰',
    '整體下注接近滿頻時，再問各手牌要用多大尺寸。','A84 彩虹是不是代表沒有聽牌？','65、76、75 都有一張能補順的點數。彩虹只排除了正門同花聽牌。'],
  aceWet:[
    'A64 多了同花聽牌，c-bet 會少很多嗎？','先把 A 高彩虹和兩同花分開來。如果加了聽牌就要多過牌，這兩組應該看得出來',
    'aceDry','small','拿同一手 A 換花色看看',
    'A♥6♦4♥ 上，A♠K♥ 可以擋到 K♥Q♥、K♥J♥。換成 A♠K♣，這些願意繼續的聽牌又回來了。拿著 K♥ 還需要 Turn River 連掉兩張紅心才會成花',
    '另一邊 75 已經有 3 和 8 可以補順，拿 7♥5♥ 還多了同花聽牌。對方多了能反擊的組合，可能先影響的是我怎麼分配尺寸。就算整體小注比例接近，還是不能從平均看出 AK 的花色怎麼分',
    '先分一張花和兩張花，再判斷自己擋到對方哪些跟注。','如果 A 在桌上但不是紅心，哪裡會變？','A♥ 回到雙方的可用手牌。A♥X♥ 可能同時有頂對與最大同花聽牌，原本 K♥ 的影響得重算。'],
  king:[
    'Q73 的 Q，跟 A73 的 A 差在哪？','同一個 BTN 開池範圍，假設我拿 Q9 中了頂對，對方還能靠哪些高張反超我？',
    'aceDry','bet','先看有幾張牌能把頂對變成第二對',
    'Q73 拿 Q9，Turn 的 A、K 都比 Q 大。對手如果跟進來的是 AK 還有兩張高牌可追，反過來 A73 拿 A9，任何一張單獨的高牌都沒辦法讓我失去頂對的位置',
    '但 BB 翻前真的有那麼多 AK 嗎？這就是我用來檢查剛才解釋的反例。就算 AK 幾乎都加注了，KJ、A8 還各有一張高牌，兩者的總數得重新加一次。這組還混了 K 高與兩同花，平均也不能直接拿來估 Q73',
    '把可能的高張放回翻前跟注範圍，再看自己需要多少保護。','Q73 拿 AQ，對手拿 A8，Turn A 誰比較開心？','我升級成兩對。A 能讓對方進步，卻沒讓他領先。'],
  jack:[
    'J53 我拿 88，到底怕幾張高牌？','我原本會把 A、K、Q 都列成不好的 Turn，但如果對方拿的是 76 呢？',
    'king','bet','我怕的牌，跟他真的能中的牌',
    'J53 拿 88 對 KQ，我會希望他把六張高牌的 equity 蓋掉。換成 76，Turn 的 4 就很麻煩，可是掉 K 他還是落後。把所有可能碰到的手牌都合在一起，很容易覺得每張牌都不能看',
    '再看 BTN 和 UTG 的差距。UTG 自己有多少 88 以下的牌，BB 面對前位還會不會帶一樣多 76o 進來？兩方的範圍一起變了，不能把 UTG 的打法直接搬來按',
    '先鎖定一手對方可能跟的牌，再說哪張 Turn 是壞牌。','J53 我拿 J8，掉 8 就一定是安全的嗎？','我雖然有頂兩對，對方的 76 還差 4 或 9 補順。若原本就有 set，我也還落後。'],
  small:[
    '973 沒有高張，我的兩張 overcard 值多少？','假設我拿 AQ，大盲過牌回來，什麼牌我真的想讓他蓋掉？',
    'jack','small','先把比我好的牌圈出來',
    '973 拿 AQ，打蓋 KJ 可以讓他放棄反超我的機會。但對方是 22 就不同了，他現在領先，棄牌讓我直接拿走原本在後面的池。很難用一句「低牌面要保護」把這兩件事講完',
    '再看對方的 86。Turn 來 5 或 T 都能補順，這些牌有理由留在底池。假設我打完被跟，不能繼續拿他 Flop 過牌前的整個範圍，去估我 Turn 第二槍能打蓋多少',
    '區分打掉領先牌和打掉落後但有 equity 的牌，被跟後重新縮範圍。','973 上拿 AK 跟 AQ，若對方是 KJ，掉 K 對誰有利？','AK 跟著中更大的頂對，AQ 卻被反超。兩手都是兩高張，需要保護的程度不同。']
};

const names={all:'全部翻牌',rainbow:'所有彩虹面',...families};
const focusHands={trips:'55',pairHigh:'77',pairLow:'99',mono:'QQ',run:'88',gap1:'99',
  gap2:'T8s',broad:'KJo',aceDry:'A6o',aceWet:'A5s',king:'QQ',jack:'76s',small:'TT'};
export const familyLessons=Object.keys(families).map(family=>{
  const [title,story,other,metric,subtitle,first,second,rule,transfer,resolution]=guide[family];
  const g=groups[family],ref=groups[other];
  const a=g[metric], b=ref[metric];
  const target=metric==='small'?'用四成池以內的小注':'c-bet';
  const rows=[[names[family],a],[names[other],b]];
  const bb=reports['30-BTN-bb'].groups[family];
  const bounds=g.max.bet-g.min.bet < .05 ?
    '這組裡最高跟最低的下注率連 0.05 個百分點都差不到。下一步我會比較尺寸，這裡還看不出單手牌的 EV。':
    `同組最少下注的 ${face(g.min.board)} 只有 ${g.min.bet}%，另一端 ${face(g.max.board)} 則是 ${g.max.bet}%。先對照這兩個面，哪一邊的強牌和聽牌改變了？`;
  return {
    spectrum:Object.keys(equity).find(id=>id.startsWith('c30-BTN-')&&equity[id].board.length===6&&equity[id].family===family),
    focus:focusHands[family],
    family,id:'family-'+family,title,tags:['ChipEV','30bb','BTN vs BB',names[family]],
    intro:`8 人等碼，BTN open 2.1bb，BB call。這組先看 ${face(g.board)}。大盲 check 回來，${story}`,
    question:`先不限定底牌。把翻牌按花色組合數加權，BTN 在下面哪一組更常${target}？`,
    options:[names[family],names[other],'差不到 1 個百分點'],
    answer:Math.abs(a-b)<1 ? 2 : +(a<b),
    feedback:`${names[family]}有 ${g.n} 類，平均 ${a}%。${names[other]}有 ${ref.n} 類，平均 ${b}%。差 ${Math.abs(a-b).toFixed(2)} 個百分點。${metric==='small'?'這裡的分母含 check 和所有下注尺寸。':''}這是全組的統計，下面用具體組合拆解幾種可能的原因。`,
    sections:[
      {title:subtitle,paragraphs:[first,second],chart:{label:'BTN '+target+'的範圍佔比',unit:'%',rows}},
      {title:'把大盲剛才那個 check 放回來',paragraphs:[
        `這組大盲一開始領打 ${bb.bet}%，過牌後 BTN 才有機會下注。這時 BTN 的 equity 是 ${g.eq}%，下注 ${g.bet}%，其中小注佔整個範圍 ${g.small}%。兩個決策點面對的範圍不同，這些頻率不能直接加起來`,
        bounds,'再把位置固定，深度從 20bb 換到 50bb。開池也從 2bb 變成 2.3bb，連翻前跟進來的牌都可能換掉。下方點 BB 領打，再看最右邊 BTN 那欄，能不能用剛才的解釋推回去？'
      ],chart:{label:'BB 過牌後，BTN 各深度 c-bet（同組）',unit:'%',rows:[20,30,50].map(d=>[d+'bb',reports[d+'-BTN-ip'].groups[family].bet])}},
    ],rule,transfer,resolution,
  };
});

export function preview(board){
  return (board.match(/../g)||[]).map(([r,s],i)=>`<span style="--tilt:${i-1};color:${{s:'#152039',h:'#c64141',c:'#087763',d:'#2163b1'}[s]}">${r}${suit[s]}</span>`).join('');
}

export function familyIndex(el,initialBoard){
  const colors=['#65e6bc','#a1b7ff','#ffb577','#ff97b1'];
  const tiles=familyLessons.map(({family,id,title},i)=>{
    const g=groups[family], color=colors[i<3?0:i<7?1:i<10?2:3];
    return `<a href="#${id}" style="--tint:${color}"><div class="line"><small>F${String(i+1).padStart(2,'0')} / ${families[family]}</small><small>${g.n} 類 ↗</small></div>
      <div class="mini">${preview(g.board)}</div><strong>${title}</strong></a>`;
  });
  el.innerHTML=`<section class="atlas"><div class="eyebrow">FLOP ATLAS　 /　 1,755 FLOPS</div>
    <h1>先認出這是哪一種翻牌</h1>
    <p>以 30bb BTN 對 BB 為起點。先選一組，拿組內最極端的兩個面考驗自己的直覺，再換開池位置與深度。</p>
    <div id="board-picker"></div>
    <details><summary>這 13 組怎麼分？</summary>
      <p>由左到右依序歸類，一張面只進一組。先看三條、疊對（T 以上算高）、三同花。接著看三張牌能不能用兩張底牌組成順子，A 也能當 1，按最短跨度分成三連、缺一或缺兩個點數。</p>
      <p>其餘翻牌先挑出至少兩張 T 以上的面，再把只有一張高牌的 A 高分花色、K 和 Q 一組、J 和 T 一組，最後才是低張散面。每張卡片用組內最接近平均 c-bet 的牌面作例子。</p>
    </details>
    <div class="tiles">${tiles.join('')}<a class="more" href="#flops">交叉比較 36 份完整報表　→</a></div></section>`;
  boardPicker(el.querySelector("#board-picker"),families,groups,initialBoard);
}
