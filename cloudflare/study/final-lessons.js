import nodes from './data.js';
import pressure from './icm.json' with {type:'json'};
import {pct} from './frequency.js';

const btn='t17636-BTN',bb='t17636-BB-BTN',vsJam=bb+'-jam',four=btn+'-BB3';
const sb='t17636-SB',blind='t17636-BB-SB';
const chart=(label,rows,unit='%')=>({label,rows,unit});
const jam=a=>a.jam&&a.code.startsWith('R');
const call=a=>a.code==='C';
function premiums(pairs){
  const t=pressure.find(t=>t.id==='t17636');
  const index=seat=>nodes[btn].positions.indexOf(seat);
  return chart('左邊的人對右邊的風險溢酬 RP',pairs.map(([a,b])=>[
    a+' 對 '+b,+(100*t.rp[8*index(a)+index(b)]).toFixed(2)
  ]),' 個百分點');
}
function share(label,id,hands,action=jam){
  return chart(label,hands.map(h=>[h,pct(id,action,h)]));
}
const pairs=['22','55','66','TT'];
const reraises=['AQo','AKo','TT','QQ','AA'];
const tables=[['20 / 10 / 15','t17636'],['30 / 30 / 30','ift'],['32 / 36 / 34','t17657']];
const tags=['決賽桌','ICM','BTN','SB','BB'];

export const finalLessons=[
  {
    id:'ft-cover',title:'決賽桌 BTN 有 20bb，怎麼推的是 15bb？',
    tags:[...tags,'20bb','15bb','非等碼'],
    nodeIds:[btn,vsJam,sb],
    intro:'千人賽剩最後八人。從 UTG 開始往後排，大家各有 45、50、35、25、40、20、10、15bb。前面都蓋到我，剛好整桌唯一兩個比我短的人都在我後面',
    question:'我在 BTN 拿 22 開到 15bb，SB 蓋，BB 跟。我輸掉以後還有幾個盲？',
    options:['出局','5bb','10bb'],answer:1,
    feedback:'籌碼已經扣過 ante。後面最多只能跟到 15bb，這個 R15 就是有效全下。我輸了還有 5bb，如果只有 SB 接我，輸了還剩 10bb',
    sections:[
      {title:'我跟大盲冒的風險一樣嗎？',paragraphs:[
        'ICM 用各家的籌碼和獎金表估算每人能分到多少獎金。做一個等額輸贏的比較，輸掉這些籌碼少掉的獎金期望，除以贏到同額籌碼增加的獎金期望，叫 bubble factor，簡稱 BF',
        '這桌 BTN 對 BB 的 BF 約 1.34，反過來 BB 對 BTN 約 1.45。大盲如果接輸了，原本還有一個 10bb 的小盲排在後面，現在直接第八名。我輸了很傷，至少還有下一手',
        '用 1.45 來算，等額輸贏要 1.45 ÷ (1 + 1.45) ≈ 59.2% 才打平。比五成多出來的這段叫風險溢酬，risk premium，簡稱 RP。它有方向，也只是一個基準。實際這手還有死錢，SB 也可能參與，不能把 59.2% 當成 BB 的跟注門檻',
      ],chart:premiums([['BTN','SB'],['BTN','BB'],['BB','BTN']])},
      {title:'那我會挑哪些牌直接打光？',paragraphs:[
        'BTN 整體有 18.4% 開 2bb、24.6% 直接推。22 全推，回去看小開的 EV 比蓋還少 0.0024，推卻多 0.10156。這裡看的是同一節點的 GTOW EV 單位，不能當成 bb',
        '假設我推可以打掉 KJo，22 很開心收下 2.5bb。換成 AA，我會希望 KJo 進來中一張 K。看 BB 面對推真的會蓋 KJo，拿 AA 在 BTN 則是全開 2bb。再換 66，兩個尺寸 EV 差不到 0.001，已經沒那麼堅持要推',
      ],chart:share('BTN 各手牌直接開到 15bb',btn,['22','66','TT','AA'])},
    ],
    rule:'先把後面每個人的籌碼寫下來。最大能輸多少、輸了還能不能打下一手，兩個問題分開算。',
    transfer:'換到 40bb 的 CO，後面還有 BTN 20bb，這次有效全下會是多少？',
    resolution:'最大對手變成 20bb，所以解裡是 R20。CO 能覆蓋後面三家，但多了一個人要過，直接推只佔約 3.1%。',
  },
  {
    id:'ft-defend',title:'大盲 15bb，拿 22 幾乎全推，66 卻只想跟？',
    tags:[...tags,'15bb','3bet jam','Flat'],
    nodeIds:[bb,vsJam,btn,four+'-jam'],
    intro:'BTN 有 20bb，開 2bb，10bb 的 SB 蓋。我在 BB 已經放了 1bb，現在拿 22。這手牌如果直接推，剩下一個比我短的人還沒出局，會不會太冒險？',
    question:'照這個決賽桌的解，哪手牌面對小開最常推回去？',
    options:['22','55','66'],answer:0,
    feedback:'22 約 97% 推，55 還有三分之二推，66 卻幾乎全跟。拉到 TT 又變成 98% 推。先把平跟拿回來比',
    sections:[
      {title:'拿到比較好的對子，願意多看一張牌嗎？',paragraphs:[
        'BB 有 31.6% 跟、3.9% 加到 4bb、12.8% 直接推。跟只要補 1bb，底池就有 5.5bb。譬如翻牌 953，拿 66 我還贏一部分 5x、3x 跟小口袋對，換成 22，這些牌一手都贏不了',
        '把推減掉跟，22 的差距只有 0.00012，55 是負 0.00005，66 到了負 0.03449。解裡 22 雖然很常推，我不會把它記成非推不可。66 如果也跟著推，犧牲的平跟價值就大得多了',
        '那 TT 呢？我會想看 BTN 小開被推以後還有誰接。像 66 確實會接，TT 能拿到價值。但 BTN 的 66 大部分一開始就推，走到小開被推這裡只剩約 0.43 組。光拿這手舉例，還不夠解釋整個 TT 的策略',
      ],chart:share('BTN 小開，BB 直接推',bb,pairs)},
      {title:'如果他先推，那我接嗎？',paragraphs:[
        '對手小開遇到我推還有 69.7% 會蓋。對手自己先推，這個打蓋的機會就消失了。大盲跟注要再補 14bb，純籌碼打平要 14 ÷ 31.5 ≈ 44.4%。決賽桌輸掉會出局，光達到這個數字還不夠',
        '這次 55 跟比蓋少 0.17933，66 卻多 0.02426。眼前兩手牌只是差了一個點數，我能不能讓對方蓋牌，卻把原本最常推的 22 變成完全不能接',
      ],chart:share('BTN 直接推，BB 跟注',vsJam,pairs,call)},
    ],
    rule:'小對子推的時候，對手蓋牌能提供價值。接的時候，只剩攤牌跟被淘汰的代價。兩張表分開記。',
    transfer:'大盲面對小開拿 AA，會跟 66 一起平跟嗎？',
    resolution:'AA 走第三條路，全部加到 4bb。這樣可以先把底池打大，又把跟注和推回來的選擇留給 BTN。',
  },
  {
    id:'ft-four',title:'BB 只加到 4bb，BTN 的 AQo 全推，AA 卻全跟？',
    tags:[...tags,'20bb','15bb','4bet jam'],
    nodeIds:[four,bb,btn,'t17636-BB-BTN4-jam'],
    intro:'BTN 有 20bb，開到 2bb，SB 蓋，15bb 的大盲加到 4bb。這個尺寸蠻有趣的，我只要補 2bb 就能看翻牌。如果拿到強牌，還有必要直接推回去嗎？',
    question:'在這條已經小開、又碰到小 3bet 的線上，哪一手 4bet jam 的比例最高？',
    options:['AQo','QQ','AA'],answer:0,
    feedback:'走到這裡的 AQo 全推，QQ 只推 26.3%，AA 則是全跟。這個答案最容易漏讀前面那句「走到這裡」',
    sections:[
      {title:'我只跟，他還能怎麼把籌碼放進來？',paragraphs:[
        'BTN 補完 2bb，底池 9.5bb，BB 剩 11bb，有效後手除以底池只剩 1.16。拿 AA 就算翻前不再加，後面也不用打很大就能收完。拿 AQo 如果翻牌 852，遇到大盲打光就麻煩很多',
        '現在我推到 15bb，BB 在這個節點會蓋約 57%。AQo 推比跟多 0.08260，AA 反而是跟比推多 0.24248。我的猜想是 AA 更願意把對手可能拿來打下一槍的牌留著。57% 是整體棄牌率，指定我拿 AA 以後會擋到他的牌，不能直接照抄',
      ],chart:share('BTN 已小開，面對 R4 推到 15bb',four,reraises)},
      {title:'那是不是每次拿 AQo 都開小等他加？',paragraphs:[
        '回到最前面，AQo 已經有 97.6% 直接開到 15bb。原本 12 組，走小開的量只剩大約 0.29 組。AKo 在這裡也全推，卻還有約 10.60 組。兩個 100% 背後差了三十幾倍',
        '這裡用的是 BTN 自己的到達權重。真要算桌上多久會看到一次，還要加進 SB 蓋牌、BB 加到 4bb 和手牌移除。不能拿牌型剩幾組直接當整條線出現的機率',
      ],chart:chart('BTN 在這個節點的等效組數',reraises.map(h=>[h,+nodes[four].hands[h].reach.toFixed(3)]),' 組')},
    ],
    rule:'看到一手牌純推，先倒回去看它上一個決策剩幾組。少量走到這裡的打法，不能取代一開始的主線。',
    transfer:'如果 BB 拿 TT 面對 BTN 推回來，這裡純跟，是否代表常看到 TT 這樣打？',
    resolution:'BB 拿 TT 面對小開時大多直接推，先加到 4bb 的量只剩約 0.10 組。這次輪到大盲也有一樣的條件限制。',
  },
  {
    id:'ft-short',title:'小盲剩 10bb，他還活著對我有多重要？',
    tags:[...tags,'10bb','15bb','BvB'],
    nodeIds:[blind+'-jam',vsJam,sb,blind,'t17636-BB-limp'],
    intro:'同樣坐在 15bb 的大盲。前一手是 BTN 推 15bb，小盲蓋。下一手假設籌碼都沒變，換成前面蓋到小盲推 10bb。這兩手我拿 JTs 應該怎麼選？',
    question:'在哪一手我願意接 JTs？',
    options:['只接 BTN','只接 SB','兩手都接'],answer:1,
    feedback:'接 BTN 比蓋少 0.79702，接 SB 比蓋多 0.23368。先看最直觀的差別，這兩次如果輸掉，誰還坐在桌上？',
    sections:[
      {title:'被淘汰的人換了',paragraphs:[
        'BTN 推，小盲已經蓋了，接輸我第八名。SB 推，我接輸還剩 5bb。反過來如果我贏，短碼就出局，我跟另外六家都至少能領第七名的獎金。大盲對小盲的 BF 約 1.22，對 BTN 卻是 1.45',
        '連不看獎金，跟注的價格都不同。SB 推 10bb，我付 9bb 去分 21bb，籌碼打平要 42.9%。BTN 推，我付 14bb 去分 31.5bb，要 44.4%。SB 直接推約 50%，BTN 只推 24.6%，面對的牌也換了。這三個因素一起動，不能說光靠那個短碼就讓 JTs 從蓋變成跟',
      ],chart:premiums([['BB','SB'],['BB','BTN']])},
      {title:'那我在小盲只剩 10bb，乾脆全部推或蓋？',paragraphs:[
        '小盲有約 15.1% 只開到 2bb，補盲大概 0.1%。這次 AA 幾乎全開小，22 則全推。BB 遇到直接推有 32.5% 跟，遇到小開卻有 71.9% 繼續，裡面還有約 22.5% 推回來',
        '比方 BB 拿 87s，面對推純蓋，面對小開卻跟進來。SB 拿 AA 可以讓這些牌留著。但 BB 拿 AA 面對小開也是平跟，想設陷阱的人不只我一個。這桌的補盲分支很小，我不會拿裡面的頻率當一般決賽桌盲注戰的起點',
      ],chart:chart('SB 開 2bb，BB 各行動佔整個範圍',[
        ['平跟',pct(blind,call)],['加到 4',pct(blind,a=>a.code==='R4')],['推到 10',pct(blind,jam)]
      ])},
    ],
    rule:'桌上有短碼，先分清楚這一手他是已經蓋牌，還是正在跟我搶底池。誰有出局風險，跟著行動線一起換。',
    transfer:'如果 BB 拿 22 面對 SB 推，輸了不會出局，是否可以放心全接？',
    resolution:'解裡只接約 38%，接跟蓋的 EV 差約 0.0002。還有 5bb 能打，不代表輸掉這 10bb 沒有獎金代價。',
  },
  {
    id:'ft-tables',title:'三張決賽桌 BTN 都玩 43%，大盲卻從蓋一半變成只蓋兩成？',
    tags:[...tags,'ChipEV','20bb','30bb','32bb','等碼','非等碼'],
    nodeIds:[bb,'ift-BB-BTN','t17657-BB-BTN',btn,'ift-BTN','t17657-BTN','s17636-BTN','s17636-BB-BTN'],
    intro:'我把千人賽最後八人的三張桌子放在一起。最後三家 BTN、SB、BB 分別是 20、10、15bb，全部 30bb，跟 32、36、34bb。原本只是想看 BTN 會開多寬，結果第一眼看到的數字幾乎一樣',
    question:'固定 BTN 只開 2bb，小盲蓋。在這三張桌子，哪一張大盲蓋最多？',
    options:['20 / 10 / 15','30 / 30 / 30','32 / 36 / 34'],answer:0,
    feedback:'分別蓋 51.7%、27.5%、20.8%。如果只記住 BTN 玩 43%，面對同樣一個 2bb，光是蓋牌率就能抓錯三十幾個百分點',
    sections:[
      {title:'先把 43% 拆開來',paragraphs:[
        '20bb 的 BTN 玩的牌裡面，超過一半直接推，留給開到 2bb 的只有整個範圍的 18.4%。另外兩桌 BTN 全部走 2bb。大盲同樣只要補 1bb，面對的已經是三個不同範圍',
        '拿 66 來看，20bb BTN 有 92.8% 直接推。30bb 等碼就全部小開。只看這手有沒有入池，兩張表都會把 66 塗滿。等我在 BB 決定要怎麼打，這兩個答案差很多',
      ],chart:chart('BTN 首入池，合計小開和推',tables.map(([label,id])=>[label,pct(id+'-BTN',a=>a.code!=='F')]))},
      {title:'碼量越接近，大盲就越沒壓力嗎？',paragraphs:[
        '32 / 36 / 34 這桌，BB 對 BTN 的 RP 約 13.38 個百分點，還比 20 / 10 / 15 那桌的 9.18 高。但 BB 看到小開，反而有 67.5% 跟、只有 1.8% 推。面對一整段寬範圍，便宜看翻牌和馬上賭到剩 2bb 是兩個問題',
        '另外兩桌的 BB 拿 66 也都平跟。這種手牌可以先拿來當定位，再去找那些對手少開一批牌就得放棄的邊界。換桌時八家籌碼都可能改變，光比這三個例子還不能把差距當成 ICM 的效果',
      ],chart:chart('固定 BTN 開到 2bb，BB 蓋牌',tables.map(([label,id])=>[label,pct(id+'-BB-BTN',a=>a.code==='F')]))},
      {title:'把整桌八家的籌碼放回原位，只換計分方式看看',paragraphs:[
        '回到 45、50、35、25、40、20、10、15bb。拿相同籌碼的 ChipEV 解比較，BTN 直接推 24.7%，決賽桌 24.6%。多出來的入池幾乎都在小開，從 12.8% 變成 18.4%。這是我覺得最值得記的一段，能覆蓋兩家，增加的卻是只冒 2bb 的機會',
        'BB 面對 2bb，ChipEV 跟 48.9%，決賽桌只跟 31.6%。拿 66，ChipEV 平跟、加到 5bb、推三個選項只差 0.00035bb。決賽桌小加注換成 4bb，66 幾乎只跟。兩棵樹的可選尺寸不同，BTN 小開的牌也不同。這個對照固定了碼量跟開池價格，還沒把所有變因消掉',
      ],chart:chart('相同八家籌碼，ChipEV 和決賽桌逐項比較',[
        ['Chip · 小開',pct('s17636-BTN',a=>a.code==='R2')],['FT · 小開',pct(btn,a=>a.code==='R2')],
        ['Chip · 推',pct('s17636-BTN',jam)],['FT · 推',pct(btn,jam)],
        ['Chip · BB 跟',pct('s17636-BB-BTN',call)],['FT · BB 跟',pct(bb,call)]
      ])},
    ],
    rule:'比不同桌子先固定行動線，再比能不能用同一組籌碼重做一次。把能固定的條件列出來，剩下的差異才有辦法討論。',
    transfer:'如果只拿等碼 30bb 的 ChipEV 解當這張 20 / 10 / 15 桌的基準，最先會漏掉什麼？',
    resolution:'會把 BTN 可以用 15bb 讓兩盲都打光、自己卻保留 5bb 這件事一起拿掉。相同籌碼的 ChipEV 解本來就有約四分之一直接推，不能把看到的推全算在獎金壓力上。',
  },
];
