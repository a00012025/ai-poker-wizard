import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {step} from './jam-small-evidence.js';
import {lesson} from './short-price-evidence.js';

const kings=['d25-UTG+1-LJ-2','d25-UTG+1-BTN-2'];
const last=['br-d25-UTG+1-LJ-2-RAI-F-F-F-F-F','br-d25-UTG+1-BTN-2-RAI-F-F'];
const suited=['KQs','KJs'],pairs=['LJ','BTN'];
const flank=['d25-UTG-BTN-2','d25-HJ-BTN-2'];
const after=['br-d25-UTG-BTN-2-RAI-F-F','br-d25-HJ-BTN-2-RAI-F-F'];
const bySeat=(ids,seats,hands,read)=>ids.flatMap((id,i)=>hands.map(h=>[seats[i]+' '+h,read(id,h)]));

export const kingQueen=lesson('king-queen','KsQs',[...kings,...last,...flank,...after],
  ['UTG+1','LJ','BTN','25bb','KJs','KQs'],{
  title:'KQs 從 LJ 換到 BTN 不再推，KJs 怎麼剛好反過來？',
  intro:'每人 25bb，UTG+1 開到 2.1bb，你坐 LJ 拿 K♠️Q♠️。你有約 58.5% 直接推。換到 BTN，還是 UTG+1 開池，LJ、HJ 和 CO 都棄牌。現在你卻每次都平跟。',
  question:'把 Q♠️ 換成 J♠️。如果越晚輪到你，越該把 suited broadway 留下來看翻牌，KJs 也會少推嗎？',
  feedback:'KJs 在 LJ 幾乎不推，到了 BTN 卻有 76% 推。先看少推 KQs 是因為全下變差，還是平跟進步得更多。',
  focusByNode:{[last[0]]:'KQs',[last[1]]:'KQs',[after[0]]:'KJs',[after[1]]:'KJs'},
  sections:[
    step('兩手都能加到 6.3bb，兩手都沒選',[
      '面對同一個 UTG+1 開池，LJ 和 BTN 都能選棄牌、平跟、加到 6.3bb 或全下。輪到 LJ，後面還有五家。輪到 BTN，只剩兩盲還沒決定。',
      '兩個位置拿 KQs 或 KJs 都沒用 6.3bb，也都沒棄牌。這樣就能直接看全下取代了多少平跟。KQs 的全下從 58.5% 降到零，KJs 卻從 0.5% 增至 76%。',
    ],'UTG+1 開到 2.1bb，兩手同花 K 在 LJ 和 BTN 全下的頻率',()=>suited.flatMap(h=>
      kings.map((id,i)=>[pairs[i]+' '+h,rate(id,'RAI',h)])),
    '每一列剩下的比例都是平跟。兩桌可以選的再加注尺寸相同。','%','jam'),
    step('KQs 不再推，全下的 EV 其實更高了',[
      'KQs 在 LJ 平跟比棄牌多 0.481bb，全下多 0.482bb。到了 BTN 推能多賺 0.831bb，已經比剛才多很多。可是平跟多賺 0.958bb，這才是你放棄全下的理由。',
      '改看 KJs。在 BTN 平跟多 0.585bb，全下多 0.586bb。原來的 76% 推看似積極，但和剩下 24% 的平跟只差 0.001bb。要避免的是把旁邊的 KQs 也照樣推，少了 0.127bb。',
    ],'同一桌內比較，兩手同花 K 全下比平跟多賺多少？',()=>bySeat(kings,pairs,suited,(id,h)=>gap(id,h,'RAI','C')),
    'LJ 拿 KJs 推比跟少 0.009bb。面對這些接近的 EV，少量混合也可能受收斂精度影響。'),
    step('為什麼手裡有 Q 的時候對方少了三組 AQo？',[
      '如果你推，後面的人都棄牌，UTG+1 才有最後的跟棄決定。對 LJ 推，他拿 AQo 約有 72.5% 跟。你拿 KJs 一張 A 或 Q 都沒擋，十二種不同花搭配乘上 72.5%，約 8.7 組。',
      '換 K♠️Q♠️，正好擋掉三組含 Q♠️ 的 AQo。九組乘上 72.5%，約有 6.525 組會跟。對 BTN 推，對手的 AQo 全跟，兩手就在十二組和九組之間。',
      '擋掉一些 AQo 很有用，可是一旦真的遇上，雙方同中一對 Q，KQs 的 K 踢腳會輸給 A，單挑估計只能分到 29.52%。KJs 沒有這個問題，對 AQo 約 40.8%。少遇到和遇到時領先是兩件事。',
    ],'假設兩種同花 K 都推，扣牌後 UTG+1 有幾組 AQo 會跟？',()=>bySeat(last,pairs,suited,(id,h)=>
      +versus(id,h,'C').kept.find(k=>k.name==='AQo').w.toFixed(3)),
    'BTN 的 KQs 原解全跟。這列假設拿它推，讓 UTG+1 保持對 BTN 整段推牌的反應。',' 組','call'),
    step('把全部會跟的牌都算回來',[
      '在 LJ 拿 KQs 推，估計 UTG+1 約 73.28% 棄。改到 BTN，約 69.26% 棄。他原來拿 KQs 對 LJ 每次棄，對 BTN 卻有約 86.5% 跟。對手和你拿一樣點數，長期平均就各拿一半。',
      '看整段跟注牌，你拿 KQs 估計從 36.15% 到 36.75%，KJs 則從 36.74% 到 36.37%。這幾個單挑數字並沒有和全下比例一起大幅變動。你還得看平跟能賺多少，以及後面還有幾家能再加注。',
    ],'UTG+1 願意跟時，假設主角拿 KQs 或 KJs 推的單挑權益',()=>kings.flatMap((_,i)=>
      suited.map(h=>[pairs[i]+' '+h,percent(versus(last[i],h,'C').eq)])),
    '先讓後面玩家都棄，再依 UTG+1 的跟注組合加權。沒有估計後面的人全棄的機率。','%'),
    step('固定在 BTN，再比 UTG 和 HJ 的 2.1bb',[
      '最後換兩張桌，兩桌的非全下 3bet 都是 6.1bb。UTG 開，KQs 平跟比推多 0.189bb，KJs 則幾乎沒差。HJ 開，KQs 的跟和推相同，KJs 推反而比跟多 0.042bb。',
      '回頭看兩家面對 BTN 推的 KJs。UTG 每次棄，HJ 每次跟。若你拿 KQs，HJ 的三組 KJs 願意留下來，你單挑估計有約 70.78% 權益。但這手的平跟在 HJ 桌也比棄牌多 1.131bb，並不比推差。',
    ],'25bb，面對 UTG 或 HJ 開池，BTN 從平跟改成全下，EV 怎麼變？',()=>bySeat(flank,['UTG','HJ'],suited,(id,h)=>gap(id,h,'RAI','C')),
    '這兩桌內分別比較。和最初 UTG+1 那一桌相比，開池者和可用的非全下 3bet 尺寸都有變化。'),
  ],
  transfer:'回到 UTG+1 開 2.1bb 的第一桌。你在 LJ 拿 KQs，若改加到 6.3bb，比推差多少？',
  resolution:'加到 6.3bb 比棄牌多 0.291bb，全下多 0.482bb，差 0.191bb。平跟只少 0.001bb。兩種保留後手的做法，損失差很多。',
  rule:'全下變少，先看同一手的平跟有沒有變得更好。再分開量自己擋掉幾組牌，以及真的遇到那些牌時能分回多少。',
});

const seats=['CO','BTN','UTG+1'];
const open=seats.map(s=>'d25-UTG-'+s+'-2');
const raised=['br-d25-UTG-CO-2-R6.1-F-F-F','br-d25-UTG-BTN-2-R6.1-F-F','x-MTTMRonlyGeneral-25.0-R2.1-R6.1-F-F-F-F-F-F'];
const shoved=raised.map(id=>(id.startsWith('x-')?'br-':'')+id+'-RAI');
const ways=[['C','平跟'],['R6.1','加到 6.1bb'],['RAI','全下']];
export const aceQueen=lesson('ace-queen','AcQh',[...open,...raised,...shoved],
  ['25bb','UTG','CO','BTN','3bet','AJo','4bet'],{
  title:'AQo 平跟、加到 6.1bb、推 25bb 都差不多，遇到反推還有得選嗎？',
  intro:'每人 25bb，UTG 開到 2.1bb，其他人棄牌到你。你在 CO 拿 A☘️Q❤️，這手的三個入池動作都比棄牌多 0.855bb。你選擇加到 6.1bb。BTN 和兩盲棄牌，UTG 直接全下。',
  question:'既然一開始怎麼入池都差不多，現在棄掉 AQo 也只差一點嗎？假如先加到 6.1bb 的是 UTG+1 呢？',
  feedback:'選擇加注之後，前面 6.1bb 已經在底池裡。這次只問剩下 18.9bb 值不值得跟。UTG 碰到不同位置的加注，會拿來反推的牌也不相同。',
  focusByNode:Object.fromEntries(raised.map(id=>[id,'A5s'])),
  sections:[
    step('同一手牌，先看哪幾組會走到 6.1bb',[
      'CO 拿 AQo，平跟 44.2%，加到 6.1bb 約 23.4%，其餘 32.4% 直接推。換成 BTN 平跟 50.2%，加到 6.1bb 只剩 13.8%，直接推 36%。三個動作在 BTN 最多也只差 0.001bb。',
      'AQo 有十二組。CO 有十二乘 23.4%，約 2.808 組先加到 6.1bb。BTN 則是 1.656 組。接下來若 UTG 推，你在這兩桌的決策只會用到剛才這些 AQo，不能把直接推的牌也帶進來。',
    ],'UTG 開到 2.1bb，CO 和 BTN 拿 AQo 的三種回應',()=>open.slice(0,2).flatMap((id,i)=>
      ways.map(([c,label])=>[seats[i]+' '+label,rate(id,c,'AQo')])),
    '每個座位的三列合計 100%。換到 BTN，三個動作比棄牌各多 1.152、1.151、1.152bb。','%',['call','raise','jam','call','raise','jam']),
    step('移到 UTG+1，還是一樣的 6.1bb',[
      '最前面的 UTG+1 在這裡沒有平跟。拿 AQo 加到 6.1bb 比棄牌多 0.15bb，直接全下多 0.084bb。十二組 AQo 都選 6.1bb。其他人都棄，現在也由 UTG 考慮推回來。',
      '三桌開池尺寸相同，3bet 尺寸相同，UTG 全下以後，你都面對 33.6bb 的底池，補 18.9bb，最後 52.5bb。單挑需要 36% 權益。這個價格不隨你原來坐哪裡改變。',
      '但遇到這個價格的機會不同。只扣 A☘️Q❤️ 後，UTG 對這三家加注估計各有約 22% 到 24% 會推。還有些平跟和棄牌，不要把 6.1bb 當成你一定會打光 25bb 的承諾。',
    ],'假設三個位置分別拿 AQo 加到 6.1bb，輪回 UTG 時他有多常推？',()=>raised.map((id,i)=>
      [seats[i]+' 加注',percent(versus(id,'AQo','RAI').share)]),
    '每桌都讓中間其他人棄牌。分母是扣掉 AQo 後 UTG 用 2.1bb 開池的組合。','%','jam'),
    step('同一個價格，UTG 卻拿不同的 A 反推',[
      'UTG 對 CO 的 6.1bb，A5s 約 95.6% 推，A4s 約 43.8% 推。你拿 A☘️，這兩手各剩三種花色搭配，乘完分別約有 2.868 和 1.314 組。換成 BTN 加注，兩手合計約 4.92 組會推。',
      'UTG+1 加到 6.1bb 時，UTG 拿這兩手都不推。AQo 很喜歡對手用較小同花 A 反推，因為兩家同時中頂對，通常是你的 Q 踢腳領先。現在最前面那張桌子少掉了這些對局。',
      '還有反向的變化。UTG 對 UTG+1 的反推裡有約 1.914 組 ATs，也是你能贏踢腳的牌。不能只把 A5s 和 A4s 拿掉，就說已經重建另外一家的全下範圍。',
    ],'扣掉先加注者的 AQo，UTG 反推留下多少組 A5s、A4s 和 ATs？',()=>bySeat(raised,seats,['A5s','A4s','ATs'],(id,h)=>
      +(versus(id,'AQo','RAI').kept.find(k=>k.name===h)?.w??0).toFixed(3)),
    '每一列的座位是加到 6.1bb 的人，手牌是 UTG 全下的牌。沒有再扣一次原先的開池頻率。',' 組','jam'),
    step('跟注只需 36%，先拿單挑權益試算',[
      '把 UTG 反推的所有牌都加回來，對 CO、BTN、UTG+1 的 AQo，主角估計各有 37.65%、38.16% 和 35.77% 權益。前兩桌超過 36%，最後一桌低一些。',
      '例如 CO，最後會爭 52.5bb。拿估計權益乘 52.5，再減跟注要補的 18.9，跟比棄約多 0.87bb。按相同算法，UTG+1 約少 0.12bb。越接近打平，越要回去看最後一個決策。',
    ],'AQo 單挑 UTG 反推範圍，估計能分回多少底池？',()=>raised.map((id,i)=>
      [seats[i]+' 的 AQo',percent(versus(id,'AQo','RAI').eq)]),
    '按各手牌的組合與全下比例加權。平手算一半，只扣 AQo，未納入桌上其他人棄牌留下的資訊。','%'),
    step('現在才輪到那 2.808 組 AQo',[
      '在 CO，先加到 6.1bb 的 2.808 組都跟，跟比棄多 1.066bb。BTN 那 1.656 組也都跟，多 1.34bb。這是此刻棄錯的損失，和最初選擇平跟或加注的差距完全不同。',
      '到了 UTG+1，十二組中只有約 43.2% 會跟，跟比棄低 0.002bb，已經近乎打平。剛才的單挑估計和原解相差約 0.12bb，拿它來堅持這裡每次都棄，精度就不夠了。',
      '簡算只保留兩家、使用顯示的組合和估計權益。原解包含前面一路棄牌留下的資訊，也有求解和顯示精度的限制。僅靠這次比較還分不出每項各占多少。要做跟棄決定，以最後這一步的原解為準。',
    ],'同樣先加到 6.1bb，面對 UTG 反推，各位置跟注比棄牌多賺多少？',()=>shoved.map((id,i)=>
      [seats[i]+' 跟注',gap(id,'AQo','C','F')]),
    '即使最初的三種入池方式幾乎打平，CO 或 BTN 加到 6.1bb 以後都不該把 AQo 棄掉。'),
  ],
  transfer:'回到 CO，將 Q❤️ 換成 J❤️。拿 AJo 也可能加到 6.1bb，面對同一家的反推還跟嗎？',
  resolution:'AJo 有 26.8% 加到 6.1bb，十二組裡約 3.216 組。這些都棄牌，改跟少 1.046bb。前一步能選同一個尺寸，不能保證後一步也願意跟。',
  rule:'一開始的混合策略只回答當時怎麼入池。對手反推之後，重算要補的錢、對手的全下範圍，以及自己真的走到這裡的組數。',
});
