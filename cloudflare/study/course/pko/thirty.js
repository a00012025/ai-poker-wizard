import {evidence,rates} from './figures.js';

const unit='core-pko';
const events=['一般賽','PKO'];
const early=['UTG','UTG+1','LJ'];
const late=['HJ','CO','BTN'];
const open=position=>'k3185-'+position;
const blind=position=>'k3185-BB-'+position;
const callers=['t3316-BTN-BB3-jam','k3185-BTN-BB3-jam'];

export const middleOpen={
  nodeIds:['k3185-UTG'],focus:'A9o',holding:'As9d',
  id:'compact-field-two-early',unit,sources:['compact-field-threes'],
  title:'剩 33 人，30bb 的開池範圍從哪個位置開始比一般賽寬？',
  intro:'200 人比賽剩 33 人，八人桌，每人 30bb。一般賽和 PKO，UTG 開到 2bb 的頻率都是 17% 左右。到了 BTN，PKO 已經多開了將近 3%。想把這個變化帶到牌桌上，可以先找兩件事。前位的 17% 裡換了哪些手牌？多開的牌又是從哪個位置開始出現的？',
  sections:[
    {title:'UTG 少開了 A9o，卻多開了 QJo',paragraphs:[
      '一般賽 UTG 的 A9o 約八成開池，QJo 幾乎全部棄牌。換成 PKO，A9o 每次都棄牌，QJo 反而有將近一半開池。這兩手都是十二組，一進一出，整體開池率卻只從 17% 降到 16.6%。',
      '先在圖上找出兩手牌的上下界。PKO 依然每次都開 A5s、A2s，KJo 和 JTs 也都開。往口袋對看，55 只開約兩成，44 以下已經不開。拿同花連張，98s 也要棄牌。跟賽初 100bb 相比，現在已經不能為了中一次大牌，拿一整段小對子和同花連張入池。',
      '手上有 A，能把對手的 AA 從六組減到三組，AK 從十六組減到十二組。但是 A9o 被更好的 Ax 跟注，翻牌中 A 還可能多跟注一兩次。只記得 A 能擋掉強牌，會忘記踢腳帶來的反向隱含賠率。',
    ],range:{label:'200 人剩 33 人，UTG 開池',ids:['t3316-UTG',open('UTG')],labels:events,hand:'A9o',after:0}},
    {title:'先看 BB 會不會直接推 30bb',paragraphs:[
      'UTG 開到 2bb，一路棄到 BB。一般賽的 BB 約 2% 直接全下，AKo 幾乎都推，A4s 也推了八成多。PKO 裡這個尺寸幾乎消失，AKo 大多加到 7.5bb，A4s 則幾乎每次都跟。',
      '換成 PKO，BB 幾乎不拿 Ax 直接推，A9o 阻擋這些全下的價值也就降低了。再看 BB 平跟後，翻牌 T♠️9🔷3❤️。拿 A9o 已經有中對，遇到 AT 卻連轉牌中 A 都還輸。拿 QJo 雖然沒中對子，轉牌發 K 或 8 就能做成最大順。兩手面對 Tx，能靠哪些牌反超就很不一樣。',
      '這些是判斷牌力怎麼實現的線索。開池還得過另外六家，無法把 A9o 少開的比例都歸因於 BB。尤其一般賽 A9o 開池與棄牌的獎金 EV 只差約 0.00005，換成 PKO 開池才低了約 0.008。',
    ],range:{label:'30bb，BB 面對 UTG 最小加注',ids:['t3316-BB-UTG',blind('UTG')],labels:events,hand:'A4s',after:0}},
    {title:'從 UTG 移到 LJ，A9o 和 QJo 何時開始全開？',paragraphs:[
      '在 UTG+1，A9o 已經開一半，QJo 開七成。到 LJ，兩手都每次開。身後能拿到較好踢腳的人少了，原本在前位還得擔心被壓制的手牌，開始更常有機會和盲位單挑。',
      '這時 55 也已經每次開，但 44 仍幾乎都棄牌。98s 在一般賽的 LJ 有八成開池，PKO 只剩約四分之一。少過兩家，先把高牌和 55 加回來，比把全部同花連張往下多開一格更貼近這組解。',
      '再做一次整體比較。從 UTG、UTG+1 到 LJ，一般賽依序開 17%、19.5%、23.1%，PKO 分別是 16.6%、18.7%、22.4%。前三個位置都略緊，個別 QJo 反而開得更多。調整範圍時，兩個方向可以同時成立。',
    ],comparison:rates('PKO 開到 2bb 的頻率，固定一手牌換位置',early.map(open),early,
      ['A9o','QJo','55','44','98s'].map(h=>[h,'R2',h]),'先看每手牌從哪個位置開始穩定開池，再看前一個位置還開多少。')},
    {title:'過了 HJ，為什麼 Q9o 比 33 更值得看？',explains:['compact-field-threes'],paragraphs:[
      'HJ 的開池率還是比一般賽低。到了 CO 才第一次反過來，從 34.2% 增加到 35.1%。BTN 的差距更明顯，從 43.4% 到 46.4%。這時候能被你淘汰的人少了，你也更常有位置打翻後。',
      'CO 拿 33 從幾乎全部棄牌變成約一半開池。乘回六組，約多了三組。Q9o 看起來變化沒這麼大，從約 49% 開到 89%，但不同花有十二組，平均從 5.8 組增加到 10.7 組。光是這一手，比 33 還多出將近兩組。',
      '到 BTN，33 每次都開，22 只有約三分之一。33 在 CO 開池和棄牌的 EV 幾乎相同，在 BTN 開池才多約 0.029。複習時，先看能不能找到 BTN 那些確定該開的牌，再回頭看 CO 的 33 怎麼混。',
    ],comparison:rates('同樣開到 2bb，比較 HJ、CO、BTN',late.map(open),late,
      [['一般賽','R2',null,late.map(p=>'t3316-'+p)],['PKO','R2'],['PKO 33','R2','33'],['PKO Q9o','R2','Q9o']],'前兩列看全範圍，後兩列看拿到指定手牌時怎麼打。')},
  ],
  rule:'200 人賽剩 33 人、對稱碼量 30bb，先把 LJ 當成 A9o、QJo、55 都能開的位置。到了 CO 再看 33 和 Q9o 的開池頻率。想知道哪一類牌造成整體開池率改變，得把頻率乘回組數。',
};

const versus=['UTG+1','LJ','HJ','CO'];
export const middleDefend={
  nodeIds:['k3185-BB-UTG'],focus:'99',holding:'9s9d',
  id:'ko-equal-thirty',unit,sources:['@compact-field-queens','compact-field-jack-catch'],
  title:'大盲 30bb，從平跟到 3bet，再到全下的分界在哪裡？',
  intro:'200 人剩 33 人，對稱碼量 30bb。UTG 開到 2bb，一路棄到 BB，99 有將近 98% 平跟。改成 BTN 開到同樣的 2bb，99 一次也不平跟。先把中間的幾個位置放回來，看看是哪些牌先想加注，再看為什麼有些牌加到 7.5bb 就夠了。',
  sections:[
    {title:'對手開得越寬，大盲能拿哪些牌加注？',paragraphs:[
      'PKO 的 UTG 開 16.6%，BB 加到 7.5bb 的頻率是 5.6%。開池者從 UTG+1 一路換到 CO，BB 這個尺寸從 6.7% 增加到 11.4%。直接全下卻要等到 CO 開池才有接近 1%。',
      '把 JJ 和 AQs 放在一起看。對 UTG+1，JJ 約四成四加注，AQs 都跟。對 LJ，JJ 已經加到七成，AQs 還是很少加。對 HJ，兩手才幾乎都加到 7.5bb。',
      'JJ 對兩張高牌常常還領先，也能向較小的對子拿價值。AQs 的價值有很大一部分來自較弱的 Ax 和 Qx。前位開池有不少 AK、QQ 以上的牌，拿 AQs 平跟能讓較弱的 Ax 一起看翻牌。到 HJ，開池範圍已經接近 27%，加注也有更多機會遇到較弱的大牌。',
    ],range:{label:'對稱碼量 30bb，BB 面對不同位置開到 2bb',ids:versus.map(blind),labels:versus,hand:'AQs',after:0},
    comparison:rates('BB 拿到這手牌，加到 7.5bb 的頻率',versus.map(blind),versus,
      ['QQ','JJ','AQs','TT','99'].map(h=>[h,'R7.5',h]),'AQs 到 HJ 才明顯增加。99 面對 CO 仍有一半以上只跟。',1)},
    {title:'QQ 加注越來越有利，AKo 反而少了全下',explains:['compact-field-queens','compact-field-big-ace'],
      paragraphs:[
      '一般賽裡，BB 的 QQ 對 UTG+1 和 LJ 都只跟。在 PKO，對 UTG+1 已經超過九成加到 7.5bb。但先別急著把這個頻率當成最需要學的差別，這裡加注和平跟的獎金 EV 只差約 0.0006。',
      '換到 CO，QQ 加到 7.5bb 比跟注多約 0.29。對手跟注，底池會變 16.5bb，雙方還有 22.5bb。這時 SPR 只剩 1.36。即使沒有直接推，翻牌後還是很有機會讓較弱的對子跟注到打光。',
      'AKo 也是很好的對照。遇到 UTG+1，一般賽約九成推，PKO 卻幾乎每次加到 7.5bb，比直接推多約 0.094 獎金 EV。再看 A4s，原本八成推的牌也幾乎不推。連強牌和用來打掉更好牌的 Axs 都換了打法。兩場同樣剩 33 人，但一般賽扣前注前最短碼是 4.95bb，PKO 是 10.07bb。等待別人出局的價值也會變。',
    ],chart:evidence('compact-field-queens',3,'BB 拿 QQ，加到 7.5bb 比平跟多多少獎金 EV？','同一個決策內比較，負值表示平跟較好。別把不同賽制的 EV 相減來估算賞金價值。')},
    {title:'BTN 開池，88 和 99 開始想打掉高牌',paragraphs:[
      'BTN 的開池率來到 46.4%，BB 加到 7.5bb 約 13.6%，直接推約 4.5%。對上這麼寬的開池範圍，88 幾乎每次推，99 約六成推，剩下四成加到 7.5bb，TT 則都選 7.5bb。',
      '拿 88 面對 KQo，牌堆裡還有三張 K、三張 Q。只算翻牌三張，約三分之一會至少出現其中一張。對手在翻牌前棄牌，就放棄了這些反超機會。換成 TT，多了可以壓制的 88、99，更有理由留住這些牌。',
      '這裡最值得記住的差別是 99 對 UTG 大多只跟，對 BTN 要加注。對 BTN 推和加到 7.5bb 只差約 0.0006，最常用的打法略少一點 EV，可能有收斂誤差。兩種加注卻都比平跟高約 0.075。',
    ],range:{label:'開池位置從 UTG 移到 BTN，BB 的 99 怎麼打？',ids:['UTG','CO','BTN'].map(blind),labels:['UTG','CO','BTN'],hand:'99',after:0}},
    {title:'坐回 BTN，AJo 願意跟注這個全下嗎？',paragraphs:[
      'BTN 已經開到 2bb，SB 棄牌，BB 直接推 30bb。一般賽 BB 只推約 0.6%，PKO 接近 4.5%。後者不只多了 88、99，連 AJo 自己也有約四分之三直接推。',
      '兩邊 BTN 都要再跟 28bb。對上 88，AJo 還有兩張高牌。對上 AQ、AK，單中一張 A 往往還是輸。對手哪些牌改用這個尺寸，會直接影響 AJo 的勝率。再加上 PKO 贏了有一份 BB 的賞金，AJo 從幾乎都棄牌變成每次都跟。',
      'AJo 跟注相對棄牌的獎金 EV，在一般賽約低 2.23，在 PKO 約高 0.87。換成 KQs，PKO 約 95% 跟，EV 卻只高 0.034。再往下的 A9o，跟注仍低了約 0.70。看到全下範圍變寬，跟注範圍也要照牌力重新找界線。',
    ],range:{label:'BTN 開池遇到 BB 推 30bb，哪些牌跟注？',ids:callers,labels:events,hand:'AJo',after:0},
    comparison:rates('BTN 面對 BB 3bet jam，跟注頻率',callers,events,
      ['AJo','A9o','KQs','88','55'].map(h=>[h,'C',h]),'這些手牌已經開到 2bb。第一個決定是要不要開，這裡只看開池後願不願意補 28bb。',1)},
  ],
  rule:'先用 QQ、JJ、AQs 找出哪些牌能加到 7.5bb 拿價值。到 BTN 開池，才特別留意 88、99 和 AJo 直接推的頻率。坐在另一邊，跟注前要重新估算 BB 哪些高牌和對子真的會用到全下這個尺寸。',
};
