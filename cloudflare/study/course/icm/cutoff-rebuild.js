import nodes from '../../data.js';
import {classes} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {actionsTable,handsTable,range,share,stages} from './comparison.js';
import {defence,defend,depthGuide,opening} from './native-depth.js';

const co=opening(25,'CO');
const btn=opening(25,'BTN');
const blind=defence(25,'CO');
const moved=(ids,h)=>share(ids[4],'play',h)-share(ids[0],'play',h);

function composition(){
  const changes=[co,btn].map(ids=>classes.map(h=>moved(ids,h)*nodes[ids[0]].hands[h].reach));
  const total=direction=>changes.map(row=>row.reduce((s,n)=>s+Math.max(0,n*direction),0));
  return [['多開的牌',total(1),'raise'],['少開的牌',total(-1),'fold']];
}

export const cutoffRebuild=depthGuide('icm-cutoff-rebuild',co[4],'Ah4d',{
  title:'全桌 25bb，CO 開池率同樣約 34%，接近泡沫時換掉哪些牌？',
  intro:'Chip EV，棄牌到 CO，有 34% 會開池。換成千人賽剩 152 人，開池率是 34.2%。如果沿用原本那張範圍圖，最容易多開哪些牌？又會漏掉哪些本來值得開的牌？先算一次這兩個 34% 裡，有多少組手牌不一樣。',
  tags:['CO','BTN','BB','25bb','RFI','A4o','K2s','86s','J9o','組合數','阻擋效應'],
  sections:[
    {title:'一格 A4o 多開的組合，接近三格同花牌',paragraphs:[
      '同一手牌在兩個階段各有多常入池，先把這兩個頻率相減。A4o 在 Chip EV 只開 3.4%，剩 15.2% 時每次都開。A4o 有 12 組，所以這一格就多開了約 11.6 組。',
      '往相反方向看。86s 從幾乎每次都開變成幾乎每次都棄，整格刪掉也只有 4 組。65s 有約 18% 還會開，少了約 3.3 組。把這兩格加起來，都還抵不過 A4o 一格。',
      '對 169 種手牌都算過一次。CO 多開了約 20 組，同時少開了約 17 組。兩邊抵銷，最後只多 3 組。把 3 除以 1,326，正好解釋為什麼整體只差了 0.2%。',
    ],comparison:comparison('全桌 25bb，從 Chip EV 換到剩 15.2%，哪些牌進出範圍？',
      ['組合數','CO','BTN'],composition,
      '每一格口袋對有 6 組，同花有 4 組，不同花有 12 組。按各類入池頻率的增減換算組合數，包含混合策略。最右邊的 BTN 留到最後再看。',{unit:'組',after:1})},
    {title:'先找帶 A 或 K 的牌，再沿著對角線往下看',paragraphs:[
      '把變動超過一半的牌標出來。CO 新增的 A4o 和 K2s 都在範圍圖邊緣。一手沒有同花，一手的踢腳只有 2。光看翻後能拿什麼牌向對方收費，這兩手其實都有明顯缺點。',
      '先看 K2s 能在翻前做到什麼。拿掉一張 K，後面任一家的 KK 少 3 組，AK 少 4 組。再加上同花，沒中對還有機會用聽花繼續。這讓它有理由比 86s 更早回到開池範圍。中了一對 K 以後則要放慢，兩盲還有不少踢腳比 2 大的 Kx 可以平跟。',
      '至於 A4o，除了擋到 AA、AK，也會擋到一些對手用來 3bet 詐唬的 Axo。換成 A3o 仍有這些好處，開池卻只剩 19% 左右，A2o 乾脆不開。阻擋效應能幫你找出值得比較的區域，最後一兩格還要看被跟注以後的牌力。A3o 開池和棄牌的 EV 幾乎打平。',
    ],range:{...range('CO 的開池範圍，同一手牌沿著賽程比較',co,stages,'A4o'),
      mark:{label:'標出相較 Chip EV，剩 15.2% 時入池率相差至少 50% 的牌',choose:h=>Math.abs(moved(co,h))>=.5}}},
    {title:'BB 改用哪些牌平跟？',paragraphs:[
      'CO 開到 2bb，BTN、SB 棄牌。從剩 16% 到 15.2%，BB 的平跟從 58.2% 增加到 68%。直接推從 4.4% 降到不到 1%，但加到 8bb 的範圍裡仍然有很多 AA、KK 和 AK，也有 A2o、A3o。',
      '看同花 A 和不同花 A 的差別。A2s 在剩 16% 時約 98% 會推，剩 15.2% 時約 93% 改成平跟。A3o 原本也接近九成直接推，現在卻有七成會加到 8bb。被同一張 A 擋到的牌，碰到你開池時會用哪個動作，還會隨賽程改變。',
      '再看 J9o。BB 平跟裡有 KJo、QJo、A9o 和 K9o。翻牌中 J 或 9，對手有不少同一對、踢腳更大的牌。J9o 在 Chip EV 七成會開，到剩 15.2% 只開約 28%。同樣都是不同花，拿 J9o 跟拿 A4o 想打掉的牌不一樣，擋到的強牌也不同。',
    ],range:range('BB 面對 CO 的最小加注，對照 A2s 和 A3o',blind,stages,'A2s'),
      comparison:actionsTable('BB 的防守，平跟增加時，哪些加注也跟著變？',blind,stages,defend,
        '最後一欄的非全下 3bet 是 8bb，其餘各欄都是 7bb。比較最後兩個階段要一起看尺寸。',1)},
    {title:'同花連張並沒有一路減少',paragraphs:[
      '從 98s、87s、76s 一路看到 65s。最上面的 98s 幾乎不受影響。87s 則是先從範圍裡消失，到剩 16% 幾乎全部加回來。再往下一格，76s 要等到最後一欄才有一半會開，65s 連兩成都不到。',
      '這些牌比較不怕 BB 拿兩張高牌平跟，尤其 CO 還有位置。原本怕的是連翻牌都看不到，或是 BTN 跟進來，翻後得先行動。現在 BB 少推一些，有助於理解為什麼部分同花連張又開始開池。86s 卻還是幾乎都棄牌。用 8 和 6 兩張底牌能做出 4 到 8、5 到 9、6 到 T 三種順子。換成 87s，還能做出 7 到 J 的順子。少了這個可能性，86s 翻後比較難打，這裡開池的 EV 已經略低於棄牌。',
    ],comparison:handsTable('CO 的同花連張和同花隔張，各有多常入池？',co,stages,
      ['98s','87s','76s','65s','97s','86s'],'play',
      '從 Chip EV 直接跳到剩 15.2%，會漏看 87s 在剩 18% 時幾乎都棄牌的變化。')},
    {title:'移到 BTN，這次真的少打了不少牌',paragraphs:[
      '看回第一張表的右欄。從 Chip EV 到剩 15.2%，BTN 少開約 43 組，只多開約 2 組。CO 最明顯的兩個變化，A4o、K2s，到了 BTN 原本就都在範圍裡。',
      '剩 15.2%，BTN 幾乎每次都會開 65s 和 86s。同花隔張再往下看一格，75s 就幾乎都棄牌。這一格就算全部拿掉，也只能解釋少開的 43 組裡面約 4 組。',
      '再看左下角的 J8o。原本開約 96%，現在只開約 21%，12 組裡就少了約 9 組。T8o 和 Q8o 再各少約 7 組和 5 組。光是這三手不同花 8，合計就少開約 21.4 組，占 BTN 少開組合的將近一半。',
      '如果想記住 BTN 跟 Chip EV 的差別，先從不同花 8 往上看。這三手都還有一部分能開，開池跟棄牌的 EV 也很接近。實戰不需要把它們全棄，重點是避免像打 Chip EV 那樣幾乎每次都開。',
    ],range:range('固定 25bb，把位置換到 BTN',btn,stages,'J8o'),
      comparison:handsTable('BTN 三手不同花 8，各有多常開池？',[btn[0],btn[4]],['Chip EV','15.2%'],['J8o','T8o','Q8o'],'play',
        '每一格有 12 組。把這三手牌的開池頻率差分別乘以 12，就能和第一張表的組合數比較。',1)},
  ],
  rule:'開池率差不多，先拿不同花邊界和同花邊界各比一次。CO 同樣開約 34%，可以多開帶 A 或 K 的牌，少開一部分不同花中張和低同花連張。到了 BTN，原本就會開的 Ax、Kxs 很難再增加，這時要重新看 J8o、T8o 這類一格有 12 組的牌。',
});
