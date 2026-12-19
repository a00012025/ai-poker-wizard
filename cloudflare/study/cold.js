import nodes from './data.js';

const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const key=(depth,line)=>'x-MTTMRonlyGeneral-'+depth+'.0-'+line;
const btn=[key(10,'F-F-F-F-F-RAI-C'),key(10,'F-F-F-F-F-R2-RAI')];
const vsSB=(idx,size)=>{
  const line=Array(6).fill('F');
  line[idx]='R2';
  return key(20,[...line,size].join('-'));
};
const jams=seats.map((_,i)=>vsSB(i,'RAI'));
const small=seats.slice(0,4).map((_,i)=>vsSB(i,'R5.5'));
const early=[small[0],jams[0]];
function comparison(ids,labels,hand,label){
  const rows=ids.map((id,i)=>{
    const n=nodes[id];
    const ev=code=>n.hands[hand].ev[n.actions.findIndex(a=>a.code===code)];
    return [labels[i],+(ev(n.line[0].endsWith('R5.5')?'RAI':'C')-ev('F')).toFixed(3)];
  });
  return {label:hand+' · '+label,unit:'bb',rows};
}
const overcall=hand=>comparison(btn,['推、跟','小開、推'],hand,'大盲跟注相對蓋牌');
const tens=hand=>comparison(early,['BB 反推','BB 接全下'],hand,'大盲打光相對蓋牌');

export const cold=[
  {
    id:'three-jack',title:'JTs 面對兩家全下能跟，只有一家推卻要蓋？',
    tags:['翻前','10bb','ChipEV','BTN','SB','BB','Overcall','3bet jam'],
    nodeIds:[...btn,...btn.map(k=>nodes[k].parent),'c10-BTN'],
    intro:'八人桌等碼 10bb，前面都蓋到 BTN，BB 拿 JTs。兩家都打光，BB 得同時對付兩手牌，但多一家付錢，跟注需要的勝率也跟著下降。哪個效果比較大？',
    question:'BTN 直接推、SB 跟，和 BTN 開 2bb、SB 推。哪種情況下 BB 跟注的 EV 比較高？',
    options:['BTN 推、SB 跟','BTN 小開、SB 推','兩種都要蓋'],answer:0,
    feedback:'前面兩家打光，JTs 跟比蓋多 0.974bb。BTN 只開 2bb，SB 推，BB 跟反而少 0.661bb。一樣是再補 9bb，怎麼差了 1.635bb？',
    sections:[
      {title:'先把 BTN 還沒放進來的 8bb 拿掉',paragraphs:[
        'BTN 推、SB 跟，底池已經 22bb。BB 補完 9bb 就能攤牌，打平要 9 ÷ 31 ≈ 29.0%。從 EV 算回去，JTs 在這裡平均分到 (9 + 0.974) ÷ 31 ≈ 32.2% 的底池，連三分之一都沒有，跟卻有賺。',
        'BTN 小開、SB 推，眼前只有 14bb。如果 BB 跟、BTN 蓋，底池只有 23bb，打平要 39.1%。如果 BTN 也接，底池才回到 31bb。差別在於 BTN 已經看到兩家都願意打光，還能挑哪些牌值得再付 8bb。',
        '即使最後都是 31bb，也不能沿用第一條線的 32.2%。BTN 小開後願意接兩家全下的範圍，跟直接推的範圍不同。SB 的動作也換了。第一手只能決定要不要接，第二手可以 3bet jam，還有機會打蓋兩家。',
      ],chart:overcall('JTs')},
      {title:'如果只是底池多 8bb，那 A4s 呢？',paragraphs:[
        '換成 A4s，兩家打光時跟少 0.016bb，小開再推卻多 0.309bb。SB 對 BTN 推跟 26.4%，對小開推 26.6%，數字很接近。可是 22 在前者蓋，後者也沒推，44 在前者純跟，後者會留一部分平跟。兩條線上的牌不會剛好相同。',
        '例如 BTN 拿 AK、SB 拿 AQ，BB 的 A4s 光中 A 還是輸。換成 JTs，中一張 J 或 T 就可能領先。至於這類對抗佔多少，還得看兩家保留幾組 Ax，不能從行動 EV 直接倒推出來。',
      ],chart:overcall('A4s')},
    ],
    rule:'先算保證拿得到的底池，再把還能決定要不要跟的人列出來。兩家都已經全下，跟一個人先推、另一家還能挑牌，分開學。',
    transfer:'如果拿 44，兩種情況都能接嗎？',
    resolution:'兩家打光，接比蓋多 0.547bb。小開再推，接少 0.219bb。這次多看一格 55，後者已經變成多 0.115bb。',
  },
  {
    id:'cold-tens',title:'20bb 拿 TT，SB 只加到 5.5bb 為什麼反而更難打？',
    tags:['翻前','20bb','ChipEV','UTG','SB','BB','Cold 4bet','3bet jam'],
    nodeIds:[...early,'d20-UTG-SB-2','c20-UTG'],
    intro:'UTG 開 2bb，其他人蓋到 SB 加注，BB 拿 TT。假如 SB 只加到 5.5bb，BB 還可以再推。前面已經有 open 和 3bet，第三家第一次自願入池就再加注，這個動作叫 cold 4bet。換成 SB 直接推，BB 只剩跟或蓋。',
    question:'同樣要再放 19bb，哪一條線拿 TT 打光比蓋牌多超過 3bb？',
    options:['SB 加到 5.5bb，BB 推','SB 推 20bb，BB 跟','兩條都有'],answer:1,
    feedback:'面對小 3bet 推回去只多 0.037bb，直接接他全下多 3.466bb。兩種情況 TT 卻都有至少 99.5% 打光。只背行動根本看不出差這麼多。',
    sections:[
      {title:'能打蓋 SB，為什麼推回去反而賺得少？',paragraphs:[
        'SB 加到 5.5bb，BB 推，只要兩家都蓋就能收下 9.5bb。SB 先推時，BB 跟注一定得攤牌。要解釋這個反差，得先看 SB 拿哪些牌選這兩個尺寸。',
        '回到 SB 的位置看，他對 UTG 只有 1.29% 加到 5.5bb，直接推有 8.07%。拿 AA 有 88% 走小加注，另外 12% 平跟，完全沒有直接推。拿 TT 和 AQo 卻都是直接推。最不想撞到的 AA 集中在小加注這條線，直接推那條線反而保留了 AQo 這類 TT 還稍微領先的牌。',
        '光是 AA 按六組乘上 88%，就有 5.28 組的量。拿 TT 一張 A 都沒擋到。遇到一個把 AA 拿來直接推的對手，兩條線的價值都有可能改變。',
      ],chart:tens('TT')},
      {title:'兩條線的防守頻率卻都在 5.3% 左右',paragraphs:[
        'BB 對 5.5bb 有 5.33% 推，對全下有 5.31% 跟。把 AQo 拉出來，面對全下純跟，多 0.144bb。面對小加注卻只有 24.5% 推，解裡推比蓋還少 0.014bb。',
        '理論上，混合使用的行動應該接近等值。這裡仍有小幅差距，單憑這份資料無法判定原因。還要注意，這棵樹裡 BB 面對 5.5bb 只能推或蓋，無法據此判斷平跟會不會更好。',
      ],chart:tens('AQo')},
    ],
    rule:'遇到罕見的小 3bet，先看哪些強牌被分配到這個尺寸。相同的打光頻率，對手一換範圍，犯錯空間可以差很多。',
    transfer:'SB 推、BB 拿 TT 接。能不能直接用 (19 + 3.466) ÷ 43 算出 TT 對 SB 的單挑勝率？',
    resolution:'只有 UTG 蓋掉，最後才是 43bb。UTG 也可以再補 18bb，把底池變成 61bb。3.466bb 混合了這些結果，不能反推單挑勝率。',
  },
  {
    id:'cold-sixes',title:'SB 推 20bb，BB 拿 66 要先看是誰開池',
    tags:['翻前','20bb','ChipEV','LJ','HJ','CO','BB','SB','Cold 4bet','3bet jam'],
    nodeIds:[...jams,...small,'d20-LJ-SB-2','d20-HJ-SB-2','d20-CO-SB-2'],
    intro:'八人等碼，有人開 2bb，其他人蓋到 SB 推 20bb，BB 拿 66。固定開池尺寸，把開池者從 UTG 一路往後移到 BTN，找出跟注 EV 從負轉正的位置。',
    question:'這六個位置裡，從哪一家開池開始，BB 拿 66 跟注比蓋牌賺？',
    options:['LJ','HJ','CO'],answer:1,
    feedback:'LJ 開，接少 0.331bb。HJ 開，多 0.789bb。只差一個位子，底池一樣大，跟注的價值卻差 1.120bb。',
    sections:[
      {title:'跟注價格沒變，為什麼兩家的範圍都要重看？',paragraphs:[
        'LJ 開池，SB 直接推約 11.2%。換成 HJ，SB 推到 13.5%。假如多出來的是兩張高牌，66 比起遇到更大的口袋對，至少常常還能靠一對 6 撐到攤牌。要是多了比 66 小的對子，差距就更大。',
        '另一邊，開池的人還沒關門。要看他原本開了多少，現在願意接兩個全下的剩幾組。SB 多推了兩個百分點，光靠這個數字，還沒辦法分出是哪一家的改變對 66 幫助最大。',
        'CO 開池時，SB 推的比例已經升到 17.1%，66 接卻只比蓋多 0.777bb，比 HJ 還少 0.012bb。兩格跟注都明顯有賺，實戰上可以放在一起記，不必為這個小落差多背一個例外。',
      ],chart:comparison(jams,seats,'66','各位置開池後，BB 接 SB 全下相對蓋牌')},
      {title:'把同一條分界帶去小 3bet 試一次',paragraphs:[
        '改成 SB 加到 5.5bb。LJ 開，BB 推回去比蓋少 0.022bb。換成 HJ，多 0.103bb，平跟卻少 0.065bb。分界一樣落在中間，但兩格的距離縮到 0.125bb。',
        '還要看小加注出現的頻率。SB 對 LJ 只有約 0.81% 會加到 5.5bb，對 HJ 更只剩約 0.13%。換成 CO 開，在這棵樹 SB 連這個尺寸都沒有。遇到一個常常這樣小加的對手，先查他有沒有把原本會推的牌也放進來，再決定 66 能不能沿用這條分界。',
      ],chart:comparison(small,seats,'66','各位置開池後，BB 對 5.5bb 推回去相對蓋牌')},
    ],
    rule:'第三家面對全下，沿著開池者的位置找臨界點。再確認換成非全下 3bet 後，這個尺寸到底多常出現。',
    transfer:'如果改成等碼 10bb，LJ 仍然開 2bb，SB 推，BB 拿 66 還要蓋嗎？',
    resolution:'接比蓋牌多 0.016bb，剛好跨過去一點。這次要付的只剩 9bb，同時 LJ 小開和 SB 推的範圍也都換了。把它當邊界牌，比背成 LJ 一律不能接更實用。',
  },
];
