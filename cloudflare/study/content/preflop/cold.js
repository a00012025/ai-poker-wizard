import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';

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
const afterColdJam='after20-UTG-SB-BB-UTG';
const smallDecides=['d20-UTG-SB-4jam','after20-UTG-SB-BB-F-SB','after20-UTG-SB-BB-C-SB'];
const middle=seats.slice(2,5);
const openerReply=middle.map(s=>'d20-'+s+'-SB-3jam');
function comparison(ids,labels,hand,label){
  const rows=ids.map((id,i)=>{
    const n=nodes[id];
    const ev=code=>n.hands[hand].ev[n.actions.findIndex(a=>a.code===code)];
    return [labels[i],+(ev(n.line[0].endsWith('R5.5')?'RAI':'C')-ev('F')).toFixed(3)];
  });
  return {label:hand+' · '+label,unit:'bb',rows};
}
const overcall=hand=>comparison(btn,['推、跟','開池、推'],hand,'大盲跟注相對棄牌');
const tens=hand=>comparison(early,['BB 反推','BB 跟注全下'],hand,'大盲打光相對棄牌');

export const cold=[
  {
    id:'three-jack',title:'JTs 面對兩家全下能跟注，只有一家推卻要棄牌？',
    tags:['翻前','10bb','Chip EV','BTN','SB','BB','Overcall','3bet jam'],
    nodeIds:[...btn,...btn.map(k=>nodes[k].parent),'c10-BTN',btn[1]+'-F'],
    intro:'8 人桌對稱碼量 10bb，棄牌到 BTN，BB 拿 JTs。兩家都打光，BB 得同時對付兩手牌，但多一家跟注，跟注需要的勝率也跟著下降。哪個效果比較大？',
    question:'BTN 直接推、SB 跟，和 BTN 開 2bb、SB 推。哪種情況下 BB 跟注的 EV 比較高？',
    feedback:'前面兩家打光，JTs 跟注比棄牌多 0.974bb。BTN 只開 2bb，SB 推，BB 跟注反而少 0.661bb。一樣是再補 9bb，怎麼差了 1.635bb？',
    sections:[
      {title:'先把 BTN 還沒放進來的 8bb 拿掉',paragraphs:[
        'BTN 推、SB 跟，底池已經 22bb。BB 補完 9bb 就能攤牌，打平要 9 ÷ 31 ≈ 29.0%。從 EV 算回去，JTs 在這裡平均分到 (9 + 0.974) ÷ 31 ≈ 32.2% 的底池，連三分之一都沒有，跟卻有賺。',
        'BTN 開池、SB 推，眼前只有 14bb。如果 BB 跟注、BTN 棄牌，底池只有 23bb，打平要 39.1%。如果 BTN 也跟注，底池才回到 31bb。差別在於 BTN 已經看到兩家都願意打光，還能挑哪些牌值得再跟 8bb。',
        '即使最後都是 31bb，也不能沿用第一條線的 32.2%。BTN 開池後願意跟注兩家全下的範圍，跟直接推的範圍不同。SB 的動作也換了。第一手只能決定要不要跟注，第二手可以 3bet jam，還有機會讓兩家都棄牌。',
      ],chart:overcall('JTs')},
      {title:'如果只是底池多 8bb，那 A4s 呢？',paragraphs:[
        '換成 A4s，兩家打光時跟少 0.016bb，開池再推卻多 0.309bb。SB 對 BTN 推跟 26.4%，對開池推 26.6%，數字很接近。可是 22 在前者棄牌，後者也沒推，44 在前者純跟，後者會留一部分平跟。兩條線上的牌不會剛好相同。',
        '例如 BTN 拿 AK、SB 拿 AQ，BB 的 A4s 光中 A 還是輸。換成 JTs，中一張 J 或 T 就可能領先。至於這類對抗佔多少，還得看兩家保留幾組 Ax，不能從行動 EV 直接倒推出來。',
      ],chart:overcall('A4s')},
      {title:'大盲棄牌以後，換成 BTN 拿 JTs 呢？',paragraphs:[
        '這裡有個很容易混在一起的決定。同樣是 BTN 開到 2bb，小盲推 10bb。先站在大盲拿 JTs 的位置，再換到 BTN 拿 JTs，讓大盲棄牌。兩次眼前都看得到 14bb，輪到誰做決定卻差很多。',
        '大盲要補 9bb，而且不知道 BTN 會不會跟注。輪回 BTN 時，自己已經放進去 2bb，只要再補 8bb，底池最後是 22bb。這時單挑需要約 36.4% 勝率。JTs 跟注全下比棄牌多賺 1.069bb，換回攤牌勝率約 41.2%。',
        '再把 BTN 換成 T9s 和 Q9o。兩手都有一張 9，T9s 還能靠同花，以及更多兩張底牌一起用到的順子贏。Q9o 雖然有一張 Q，遇到小盲願意推的 AQ、KQ，中了 Q 仍可能落後。這兩手只是在同一個價格下做比較，換成其他不同花 Q 還要看踢腳。',
        '把 BTN 這整段開到 2bb 的牌一起看，大盲棄牌後約有 52.4% 會跟注全下。要估大盲自己拿 JTs 跟下去會遇到幾個對手，不能把這個比例直接代回去。'
      ],chart:{
        label:'BTN 開 2bb、小盲推 10bb，各位置跟注全下比棄牌多賺多少',unit:'bb',colors:'call',
        rows:[['BB','JTs'],['BTN','JTs'],['BTN','T9s'],['BTN','Q9o']].map(([seat,h])=>
          [seat+' · '+h,gap(btn[1]+(seat==='BTN'?'-F':''),h,'C','F')]),
        insight:'大盲拿 JTs 要棄牌，BTN 拿同一手卻能跟注全下。BTN 要補的籌碼少了 1bb，也確定只需要贏過小盲。'
      }},
      {title:'大盲真的要把同花連張整段放掉嗎？',paragraphs:[
        '固定 BTN 開 2bb、小盲推。把大盲的 JTs 升到 QJs，還是不夠跟注全下。再換 KJs 就能跟注全下。試想小盲拿 KJo 或 KTs，這兩手遇到開池都會推。QJs 和 KJo 一起中 J，JTs 和 KTs 一起中 T，都輸踢腳。',
        '換 KJs，碰上 KJo 點數相同還有同花機會，碰上 KTs 一起中 K 又能贏踢腳。這就是為什麼要具體列出對手的高牌。實戰若小盲很少推 KTs 這類牌，光看底池裡已經有兩個人的錢，很容易高估 KJs 跟注全下的好處。'
      ],chart:{
        label:'BTN 開到 2bb，SB 推 10bb，BB 跟注比棄牌多賺多少？',unit:'bb',colors:null,
        rows:['JTs','QJs','KJs','KQs'].map(h=>[h,gap(btn[1],h,'C','F')]),
        insight:'還有開池方沒表態，QJs 和 KJs 落在跟注邊界的兩邊。兩家一開始都已經打光時，這四手卻全都能跟。'
      }},
      {title:'如果 BTN 一開到 2bb 就保證會棄牌呢？',paragraphs:[
        '保留小盲原本推 10bb 的牌。假設大盲一跟，BTN 就一定退出，桌上那 2bb 還是留下來。這時大盲跟注再補 9bb，最後有 23bb 可以分，打平需要 39.1%。',
        '按小盲各手牌全下的比例，扣掉我們的兩張牌，JTs 單挑估計有 41.3% 權益，A4s 有 45.4%。拿 JTs 來算，23bb 乘上 41.3% 再扣 9bb，還有約半個大盲。'
      ],chart:chart('BTN 開池、小盲推，大盲跟注比棄牌多賺多少？',()=>{
        const hands=['JTs','A4s'];
        return [
          ...hands.map(h=>[h+' 假設單挑',+(23*versus('d10-BTN-SB-2',h,'RAI').eq-9).toFixed(3)]),
          ...hands.map(h=>[h+' 原解',gap(btn[1],h,'C','F')])
        ];
      },'兩手都超過單挑門檻，原解卻只剩 A4s 能跟注全下。假設單挑的試算沒有還原其他人的棄牌，不能用兩列相減去估 BTN 會跟幾次。它能提醒你，跟注離打平線只有半個大盲時，身後還有誰能跟很重要。','call','bb')},
    ],
    rule:'先算保證拿得到的底池，再把還能決定要不要跟的人列出來。兩家都已經全下，跟一個人先推、另一家還能挑牌，分開學。',
    transfer:'如果拿 44，兩種情況都能跟注全下嗎？',
    resolution:'兩家打光，跟注比棄牌多 0.547bb。開池再推，跟注少 0.219bb。這次多看一格 55，後者已經變成多 0.115bb。',
  },
  {
    id:'cold-tens',title:'20bb 拿 TT，SB 只加到 5.5bb 為什麼反而更難打？',
    tags:['翻前','20bb','Chip EV','UTG','SB','BB','Cold 4b','3bet jam'],
    nodeIds:[...early,'d20-UTG-SB-2','c20-UTG','d20-UTG-SB-3',smallDecides[0],afterColdJam,...smallDecides.slice(1)],
    focus:'TT',focusByNode:Object.fromEntries(smallDecides.map(id=>[id,'AJo'])),
    intro:'UTG 開 2bb，其他人棄牌到 SB 加注，BB 拿 TT。假如 SB 只加到 5.5bb，BB 還可以再推。前面已經有人開池、有人 3bet，第三家第一次自願入池就再加注，這個動作叫 Cold 4b。換成 SB 直接推，BB 只剩跟注全下或棄牌。再換你坐回小盲拿 AJo，面對 UTG 推和大盲推，都值得跟嗎？',
    question:'大盲拿 TT，同樣要再放 19bb。跟注全下和推回去，哪一邊賺得多？',
    feedback:'跟現在棄牌比，面對非全下 3bet 推回去只多 0.037bb，直接跟注他的全下卻多了 3.466bb。兩種情況 TT 卻都有至少 99.5% 打光。只背行動根本看不出差這麼多。',
    sections:[
      {title:'能讓 SB 棄牌，為什麼推回去反而賺得少？',paragraphs:[
        'SB 加到 5.5bb，BB 推，只要兩家都棄牌就能收下 9.5bb。SB 先推時，BB 跟注一定得攤牌。要解釋這個反差，得先看 SB 拿哪些牌選這兩個尺寸。',
        '回到 SB 的位置看，他對 UTG 只有 1.29% 加到 5.5bb，直接推有 8.07%。拿 AA 有 88% 加到 5.5bb，另外 12% 平跟，完全沒有直接推。拿 TT 和 AQo 卻都是直接推。最不想撞到的 AA 集中在5.5bb 這個尺寸，直接推那條線反而保留了 AQo 這類 TT 還稍微領先的牌。',
        '光是 AA 按六組乘上 88%，就有 5.28 組的量。拿 TT 一張 A 都沒擋到。遇到一個把 AA 拿來直接推的對手，兩條線的價值都有可能改變。',
      ],chart:tens('TT')},
      {title:'兩條線的防守頻率卻都在 5.3% 左右',paragraphs:[
        'BB 對 5.5bb 有 5.33% 推，對全下有 5.31% 跟。把 AQo 拉出來，面對全下純跟，多 0.144bb。面對 5.5bb 卻只有 24.5% 推，解裡推比棄牌還少 0.014bb。',
        '理論上，混合使用的行動應該接近等值。這裡仍有小幅差距，單憑這份資料無法判定原因。還要注意，這棵樹裡 BB 面對 5.5bb 只能推或棄牌，無法據此判斷平跟會不會更好。',
      ],chart:tens('AQo')},
      {title:'小盲加到 5.5bb，拿 AA 的次數真的比 KK 多嗎？',paragraphs:[
        '拿到 AA，約有八成八會用小尺寸。反過來問，看到小尺寸，小盲是不是有八成八拿 AA？兩個問題要除的數字不一樣。先把每一手願意加到 5.5bb 的牌，換成實際組合數。',
        '這裡小盲所有牌加到 5.5bb 的比例約 1.29%。先忽略其他位置的底牌，拿全部 1,326 組估算，約有 17 組會這樣打。AA 占了 5.28 組，約三成。這個比例已經很高，仍然和八成八相差一大截。',
        '大盲自己拿 TT，圖裡四手都沒被擋到。改成 AQo，AA 和 QQ 都剩一半，KK 和 66 一組也沒少。這時不能只把 5.28 組除以二，分母卻沿用原本的 17 組。小盲拿 AJo 加到 5.5bb 的組合也會跟著減少。',
        '最後記得，大盲推回去還要先過 UTG 這一關。低估小盲慢打或加到 5.5bb 的強牌會讓人高估自己推的價值，直接假設 UTG 已經棄牌也會漏算一條路。'
      ],chart:{
        label:'20bb，UTG 開 2bb，小盲加到 5.5bb 的口袋對舉例',unit:' 組',colors:'raise',
        rows:['AA','KK','QQ','66'].map(h=>[h,handCombos('d20-UTG-SB-2',h,'R5.5')]),
        insight:'四手原本各有六組，AA 留在小尺寸的量卻是 KK 的六倍多。若把所有大對子加到 5.5bb 的比例都當成一樣，連哪張底牌最能移除強牌都會估錯。'
      }},
      {title:'小盲用 5.5bb，真的有牌準備加了再棄牌嗎？',paragraphs:[
        '先讓 BB 棄牌，UTG 拿 TT 有約 18.5% 推，其餘跟進去，兩個動作只差 0.001bb。換回小盲，他再跟 14.5bb 就能爭 42bb。拿 66 和 AJo 都跟注全下，換 ATo 或 KQo 卻都棄牌。',
        '小盲拿 ATo 加到 5.5bb 的頻率是 14.5%，用十二組乘回去是 1.74 組。同樣估算 AJo，約有 0.66 組。輪回小盲面對 UTG 全下時，原解列出 1.752 組 ATo 和 0.672 組 AJo。前後兩步的數字略有差異，以下算跟棄都用後一步的組數。',
        '較少出現的 AJo 反而跟了。等一下換成大盲推，UTG 要先決定跟不跟，才輪回小盲。'
      ],chart:{
        label:'大盲棄牌、UTG 推回 20bb，小盲跟注全下比棄牌多賺多少',unit:'bb',colors:null,
        rows:['66','AJo','ATo','KQo'].map(h=>[h,gap(smallDecides[0],h,'C','F')]),
        insight:'小盲已經加到 5.5bb，拿著兩張高牌仍可能棄牌。看到對手常用這個尺寸，先分清楚多的是會跟注的 AJo，還是會棄牌的 ATo。'
      }},
      {title:'只拿掉 AA，兩個尺寸的順序就換了',paragraphs:[
        '坐回大盲。你拿 TT，小盲加到 5.5bb 的牌扣掉兩張 T 以後，還有約 15.92 組。剛才那 5.28 組 AA 全部都在，差不多每三次就有一次是 AA。遇到這手牌，TT 跑完五張公共牌只分得到約 19%。',
        '先不考慮 UTG，也先不管小盲會不會跟注你全下。把小盲拿去加到 5.5bb 和直接推的牌分開，假設各自跑到攤牌。再把 5.5bb 裡的 AA 抽掉，其他牌的比例不變。'
      ],chart:chart('TT 只對小盲當下加注的牌，兩種尺寸各有多少權益？',()=>{
        const small=versus('d20-UTG-SB-2','TT','R5.5');
        return [['加到 5.5bb',percent(small.eq)],['直接推',percent(versus('d20-UTG-SB-2','TT','RAI').eq)],
          ['5.5bb 去掉 AA',equityWithout(small,['AA'])]];
      },'以 TT 面對直接推的 55.59% 為準。對上 5.5bb 的牌，TT 的權益低了 8.41%。直接推的牌裡沒有 AA，試著也從 5.5bb 拿掉 AA，TT 的權益反而比 55.59% 高了 5.46%。這裡看得出小盲兩種加注的牌力差在哪，還不能拿來決定大盲推回去會賺多少。')},
      {title:'換成 UTG 拿 99，怎麼比 TT 更常推回去？',paragraphs:[
        '現在大盲棄牌，小盲加到 5.5bb 之後，輪回 UTG。UTG 的 99 有 82.5% 直接推，TT 卻只有 18.5%。小盲除了 ATo，還會拿 A9o 加到 5.5bb 再棄牌，這次一起數。',
        'UTG 拿 TT，小盲的 ATo 只剩約 0.88 組。拿 99，就留下約 1.75 組。反方向擋到的 A9o 比較少。再想一件事，對上 ATo，TT 本來就領先很多，99 卻還得躲 A 跟 T。'
      ],chart:chart('UTG 推回 20bb，哪一手更常讓小盲棄牌？',()=>{
        const hands=['99','TT'],id=smallDecides[0];
        return [...hands.map(h=>[h+' 小盲棄牌',percent(versus(id,h,'F').share)]),
          ...hands.map(h=>[h+' 被跟權益',percent(versus(id,h,'C').eq)])];
      },'扣掉 UTG 的底牌估算，拿 99 時小盲的棄牌率高 1.75%，被跟注時的權益卻比 TT 低。回到原解，99 推只比跟多 0.005bb，TT 少 0.001bb，差距也可能有收斂誤差。',['fold','fold',null,null])},
      {title:'換成大盲推，為什麼小盲拿 AJo 反而棄牌？',paragraphs:[
        '回到開頭。你在小盲加到 5.5bb，大盲推 20bb。UTG 拿 TT 會棄牌，拿 JJ 才跟。開池的 AKo 也會棄，跟注比棄牌少賺 0.172bb。',
        'UTG 棄牌，你再補 14.5bb 就能爭 43bb。剛才對 UTG 推只能爭 42bb，價格明明變好，AJo 跟注卻從多賺 0.130bb 變成少賺 0.269bb。小盲看不到大盲手上的 TT，得考慮他會推哪些牌。',
        '先只扣掉你拿的 AJo。大盲棄牌時，UTG 拿 AA 都平跟，拿 KK 有 44% 推，這兩手合計只有 6 × 44% = 2.64 組推。換大盲先推，AA 和 KK 每次都推。你拿走一張 A，還剩三組 AA、六組 KK，共 9 組。光數這兩手就差了六組多，還得把兩家會推的其他牌一起算，才知道 AJo 夠不夠跟。',
        '再看 66。UTG 棄牌時，跟大盲的全下還多賺 0.229bb。要是 UTG 跟了，補一樣的 14.5bb 可以爭 61bb，打平只要分到約 23.8%。可是新加入的對手只肯拿 JJ 以上和 AKs 跟，66 跟進去反而少賺約 3bb。'
      ],chart:chart('小盲再補 14.5bb，跟注全下比棄牌多賺多少？',()=>['66','AJo'].flatMap(h=>
        smallDecides.map((id,i)=>[h+' · '+['UTG 推','BB 推，UTG 棄','BB 推，UTG 跟'][i],gap(id,h,'C','F')])),
        '每手第一列是大盲棄牌、UTG 反推。後兩列都是大盲推，分開看 UTG 先棄或先跟。只比較小盲已經加到 5.5bb 的那部分牌。','call','bb')},
    ],
    rule:'遇到罕見的非全下 3bet，先看哪些強牌被分配到這個尺寸。相同的打光頻率，對手一換範圍，犯錯空間可以差很多。',
    transfer:'SB 推、BB 拿 TT 跟注全下。能不能直接用 (19 + 3.466) ÷ 43 算出 TT 對 SB 的單挑勝率？',
    resolution:'只有 UTG 棄牌，最後才是 43bb。UTG 也可以再補 18bb，把底池變成 61bb。3.466bb 混合了這些結果，不能反推單挑勝率。',
  },
  {
    id:'cold-sixes',title:'SB 推 20bb，BB 拿 66 要先看是誰開池',
    tags:['翻前','20bb','Chip EV','LJ','HJ','CO','BB','SB','Cold 4b','3bet jam'],
    nodeIds:[...jams,...small,'d20-LJ-SB-2','d20-HJ-SB-2','d20-CO-SB-2',...openerReply],
    intro:'8 人桌對稱碼量，有人開 2bb，其他人棄牌到 SB 推 20bb，BB 拿 66。固定開池尺寸，把開池方從 UTG 一路往後移到 BTN，找出跟注 EV 從負轉正的位置。',
    question:'這六個位置裡，從哪一家開池開始，BB 拿 66 跟注全下比棄牌賺？',
    feedback:'LJ 開，跟注少 0.331bb。HJ 開，多 0.789bb。只差一個位子，底池一樣大，跟注的價值卻差 1.120bb。',
    sections:[
      {title:'跟注成本沒變，為什麼兩家的範圍都要重看？',paragraphs:[
        'LJ 開池，SB 直接推約 11.2%。換成 HJ，SB 推到 13.5%。假如多出來的是兩張高牌，66 比起遇到更大的口袋對，至少常常還能靠一對 6 撐到攤牌。要是多了比 66 小的對子，差距就更大。',
        '另一邊，開池的人還沒關門。要看他原本開了多少，現在面對兩家全下還願意跟注的有幾組。SB 多推了 2%，光靠這個數字，還沒辦法分出是哪一家的改變對 66 幫助最大。',
        'CO 開池時，SB 推的比例已經升到 17.1%，66 跟注卻只比棄牌多 0.777bb，比 HJ 還少 0.012bb。兩格跟注都明顯有賺，實戰上可以放在一起記，不必為這個小落差多背一個例外。',
      ],chart:comparison(jams,seats,'66','各位置開池後，BB 跟注 SB 的全下相對棄牌')},
      {title:'把同一條分界帶去非全下 3bet 試一次',paragraphs:[
        '改成 SB 加到 5.5bb。LJ 開，BB 推回去比棄牌少 0.022bb。換成 HJ，多 0.103bb，平跟卻少 0.065bb。分界一樣落在中間，但兩格的距離縮到 0.125bb。',
        '還要看小盲有多常加到 5.5bb。SB 對 LJ 只有約 0.81% 會加到 5.5bb，對 HJ 更只剩約 0.13%。換成 CO 開，在這棵樹 SB 連這個尺寸都沒有。遇到一個常用 5.5bb 的對手，先查他有沒有把原本會推的牌也放進來，再決定 66 能不能沿用這條分界。',
      ],chart:comparison(small,seats,'66','各位置開池後，BB 對 5.5bb 推回去相對棄牌')},
      {title:'從 LJ 到 HJ，小盲多推了多少比 66 小的對子？',paragraphs:[
        '先把 22、33、44、55 這四手抽出來，每手最多六組，加起來二十四組。大盲自己拿 66，沒有移除其中任何一張。現在只看小盲在三個不同位置開池後，各會拿幾組直接推。',
        'LJ 開池，小盲的 22 全部平跟，55 也只推約 1.71 組。換到 HJ 開，22 六組全部直接推，55 也幾乎六組都推。四手合計多了接近十四組。想像翻牌是 K、9、3。55 仍然落後 66，換成 KQ 已經超前。小對子和兩高張同樣可能是小盲多推的牌，對大盲卻有不同價值。',
        '再往後移到 CO，小盲的這四手合計頂多再多約三分之一組。另一頭，原本對 HJ 完全不直接推的 AA，對 CO 卻有 46% 直接推。這時大盲拿 66 既沒有擋掉小對子，也擋不到新進來的 AA。只看小盲整體推得更寬，會漏掉兩端的變化。',
        '這個拆法找出了對 66 特別有利的那批牌，也說明為什麼越過 HJ 後，跟注的價值未必跟著上升。要量出每一類手牌貢獻多少，還得看開池者下一步怎麼回應。'
      ],chart:{
        label:'開池位置改變後，小盲拿 22 到 55 直接推的組合',unit:' 組',colors:'jam',
        rows:['LJ','HJ','CO'].map(p=>[p+' 開池',+['22','33','44','55'].reduce(
          (sum,h)=>sum+handCombos('d20-'+p+'-SB-2',h,'RAI'),0).toFixed(2)]),
        insight:'從 LJ 到 HJ，這四手從不到十組增加到接近二十四組。往後即使小盲再擴大全下範圍，也沒有多少更小的口袋對可以加進來了。'
      }},
      {title:'66 回到開池方手上，分界還在 LJ 和 HJ 之間嗎？',paragraphs:[
        '同樣先看到 LJ 開 2bb、小盲推 20bb。第一手讓 BB 拿 66，第二手讓 BB 棄牌，66 改在 LJ。兩人眼前都有 24bb。大盲要補 19bb，LJ 卻只要補 18bb，還能關門。',
        '這次 LJ 跟注能多賺 0.707bb。換算單挑能分到 (18 + 0.707) ÷ 42，約 44.5%。如果直接把這個比例拿去算 BB，就漏掉 LJ 也可能跟這件事。實戰複習 66，先分清楚自己原本是不是開池方，再用位置決定要從哪裡收緊。'
      ],chart:{
        label:'小盲推 20bb，大盲和開池方拿 66 跟注各比棄牌多賺多少？',unit:'bb',colors:null,
        rows:middle.flatMap((seat,i)=>[
          [seat+' 開 · BB 跟注全下',gap(jams[i+2],'66','C','F')],
          [seat+' 自己跟注全下',gap(openerReply[i],'66','C','F')]
        ]),
        insight:'同樣是 LJ 開池，換到 LJ 自己跟注全下就已經有賺。這欄有先等到大盲棄牌，跟注成本也少了一個盲。'
      }},
      {title:'只把比 66 小的對子拿掉，還過得了打平線嗎？',paragraphs:[
        '還是大盲拿 66。現在先假設開池方一定棄牌。你補 19bb，最後分兩份 20bb、開池的 2bb 跟 1bb 前注，打平要 19 除以 43，約 44.2%。',
        '扣掉兩張 6，小盲對 LJ 推的牌約有 144 組，其中 22 到 55 約占 7%。對 HJ 推的牌有約 174 組，這四手占到接近 14%。如果實戰遇到一個習慣拿小對平跟的小盲，哪一格得特別小心？'
      ],chart:chart('假設開池方退出，66 只對小盲的推牌，移除 22 到 55 前後的權益',()=>
        middle.flatMap(seat=>{
          const jam=versus('d20-'+seat+'-SB-2','66','RAI');
          return [[seat+' 原本',percent(jam.eq)],[seat+' 少四對',equityWithout(jam,['22','33','44','55'])]];
        }),
        'HJ 那格掉了 5%，從高過門檻變成略低。CO 那格拿掉同樣四手，單挑還有約 46%。再看 LJ，原本單挑也超過 44.2%，原解卻要棄牌。後面還有人能跟，這條線只能當單挑的參考。')},
    ],
    rule:'第三家面對全下，沿著開池方的位置找臨界點。再確認換成非全下 3bet 後，這個尺寸到底多常出現。',
    transfer:'如果改成對稱碼量 10bb，LJ 仍然開 2bb，SB 推，BB 拿 66 還要棄牌嗎？',
    resolution:'跟注全下比棄牌多 0.016bb，剛好跨過去一點。這次跟注只要補 9bb，同時 LJ 開池和 SB 推的範圍也都換了。把它當邊緣牌，比背成 LJ 一律不能跟注更實用。',
  },
];
