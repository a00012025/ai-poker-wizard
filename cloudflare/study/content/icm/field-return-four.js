import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {decisions,reply,across,reach,call,equity,frequency,portion,count} from './field-return-evidence.js';

const stages=decisions(['fu-9765-cold-BTN-R12','fu-10246-cold-BTN-R9','fu-11623-cold-BTN-R9','fu-11617-cold-BTN-R9']);
const switchSeats=decisions(['fu-10246-cold-BTN-R9','fu-9524-cold-BTN-R9']).map(x=>({...x,label:'BTN '+x.n.stacks[x.n.positions.indexOf('BTN')]+'bb'}));

export const aceSeven=reply('ace-seven','As7s',stages,['BTN','CO','24bb','AA','JJ'],{
  title:'CO 4bet 的尺寸變小，為什麼 BTN 的 A7s 更常推，AA 卻更常跟？',
  intro:'千人賽剩 250 人。前面棄到 CO，他有 24bb，開到 2bb。你在 BTN 有 32bb，拿 A♠️7♠️ 加到 6bb，兩盲棄牌，CO 再加到 12bb。你還能跟 6bb 或推到 24bb。',
  question:'後面三個比賽階段，籌碼不變，改成你加到 4.5bb，CO 再加到 9bb。跟注變便宜，為什麼 A7s 反而不想只跟？',
  feedback:'先看 A7s 有多少走到第二次決定，再看 CO 用哪些牌加。面對 12bb，你能遇到一些 66、77。面對 9bb，對方的 AA 和同花 A 占了很大一部分。你拿 A7s 常推，換 AA 卻通常只跟。',
  sections:[
    {title:'先訂正「我在第一桌都會跟」這句話',paragraphs:[
      '你在 BTN 第一次遇到開池，A7s 四組裡只有約 0.27 組會加到 6bb。這是按頻率換算，不代表只拿黑桃加注。再看剩 180、160 和 152 人。碼量沒變，BTN 的 3bet 改成 4.5bb，CO 的 4bet 也從 12bb 降到 9bb。這三個階段，A7s 都有將近四組加到 4.5bb。',
      '所以第一桌即使你每次都跟 CO 的 4bet，能這樣看到翻牌的 A7s 仍然很少。這個差別發生在你加到多少、CO 還沒回應的時候。'
    ],chart:chart('CO 開到 2bb，BTN 拿 A7s 先加到 6bb 或 4.5bb 的加權組數',()=>across(stages,x=>reach(x,'A7s')),
      '第一列要先乘回 0.2748 組，後面才接近用四組來算。',null,count)},
    {title:'同樣被加到兩倍，跟注後還剩多少？',paragraphs:[
      '兩盲和前注一共 2.5bb。第一桌跟 6bb，翻牌爭 26.5bb，CO 還有 12bb。後三桌跟 4.5bb，底池 20.5bb，CO 還有 15bb。兩種局面輸光有效籌碼，BTN 都還有 8bb。',
      '假設之後不用再投入，門檻從 22.64% 降到 21.95%。價格差不到 1%，實際上 A7s 的平跟卻從九成六降到不到一成。'
    ],chart:chart('兩盲都棄，BTN 拿 A7s 只跟 CO 的 12bb 或 9bb 的比例',()=>across(stages,x=>call(x,'A7s')),
      'CO 若直接全下，這些平跟後的翻牌決定就不存在。這裡只看他仍留籌碼的情況。','call')},
    {title:'手上擋掉三組 AA，還會多常碰到另外三組？',paragraphs:[
      '第一桌 CO 約 3.35 組 66、3.14 組 77 會加到 12bb。你拿 7♠️，77 可用的組數減半。後面三桌這兩手都不加到 9bb，AA 卻仍然每次加。',
      '先忽略棄牌資訊，扣掉你手上的牌，再把 CO 每手怎麼開池、怎麼再加注乘回去。剩 250 人時 AA 占約 15%，剩 152 人時卻占到約三分之一。你手上那張 A 一直都在。'
    ],chart:chart('BTN 拿 A7s，CO 選這個 4bet 尺寸的牌裡有多少是 AA？',()=>across(stages,x=>portion(x,'A7s',['AA'])),
      '剩 180 人，CO 還會拿約 3.52 組 A9s 加到 9bb。若都中一對 A，你的踢腳也常有麻煩。')},
    {title:'若跟注後不再下注，哪桌拿到的底池份額多？',paragraphs:[
      '依 CO 這次 4bet 的組合計算，第一桌 A7s 約有 37% 權益，之後三桌都只在 32% 上下。翻到一張 7，面對 66 你常能反超，面對 AA 仍然落後。',
      '這裡的權益包含一路發完五張公共牌。跟注後若 CO 繼續下注，A 高或一對 7 能不能看到河牌，還得再做決定。不能拿這個數字替代平跟的獎金 EV。'
    ],chart:chart('A7s 對 CO 加到 12bb 或 9bb 範圍的單挑攤牌權益',()=>across(stages,x=>equity(x,'A7s')),
      '若你直接推，CO 又能挑一次牌。CO 跟注全下時，不能沿用這幾列的權益。')},
    {title:'自己推回去，CO 還得再跟多少？',paragraphs:[
      '第一桌你再投入 18bb，CO 只要跟 12bb。後三桌你再投入 19.5bb，CO 要跟 15bb。最後都爭 50.5bb，對方跟注的籌碼門檻從 23.76% 升到 29.70%。',
      '第一桌推比棄少 0.88495，平跟多 0.06401。剩 180 人，推比棄多 0.05907，平跟只多 0.03876。價格顯示對方跟注要多冒多少風險，沒有告訴你他真的會多棄多少。'
    ],chart:chart('BTN 拿 A7s 面對 CO 再加注，推到 24bb 的比例',()=>across(stages,x=>rate(x.id,'R24','A7s')),
      '剩 152 人雖然也推九成多，推比平跟只多 0.00301。不能把高頻率讀成平跟損失很大。','jam')},
    {title:'把 7♠️ 換成 A🔷，同一個價格有另一面',paragraphs:[
      '剩 250 人時，BTN 拿 AA 每次都推，後三個階段卻幾乎都跟。你拿 A♠️A🔷，CO 的 AA 只剩 A❤️A☘️ 一組。對手若拿較弱的同花 A，你平跟能讓他保留整個 4bet 範圍進翻牌。',
      '剩 152 人，AA 平跟比推多 0.13352。A7s 和 AA 一起面對 9bb，兩手都能擋住 AA，但 AA 更不怕讓對方看翻牌。'
    ],chart:chart('同一條行動線，改拿 AA 的 BTN 只跟 4bet 的比例',()=>across(stages,x=>call(x,'AA')),
      '第一桌 AA 直接推反而比跟多 0.33539。價格、雙方範圍和比賽階段都要一起看。','call')}
  ],
  transfer:'換成 JJ，剩 180 人和 152 人，都遇到 9bb。跟注比例會像 AA 一樣接近百分之百嗎？',
  resolution:'不會。JJ 從 0.06% 平跟增加到 42%，剩 152 人仍有 58% 推到 24bb。推比跟只多 0.00428。它不像 AA 那樣拿走對手的 A。',
  rule:'先看自己的手牌有幾組會先加，再看對手再加注的牌怎麼組成。兩人都還沒打光，記得換邊算對手遇到全下要跟多少。'
});

export const twoNines=reply('two-nines','AsJs',switchSeats,['BTN','CO','24bb','20bb','A6s'],{
  title:'CO 同樣加到 9bb，BTN 從 32bb 換成 20bb，AJs 要不要推？',
  intro:'千人賽剩 180 人，CO 有 24bb，開到 2bb。你在 BTN 有 32bb，拿 A♠️J♠️ 加到 4.5bb。兩盲棄牌，CO 加到 9bb。另一桌 CO 有 40bb，你只有 20bb，前面每次加注都一樣。',
  question:'兩桌都要再跟 4.5bb，哪桌你想把有效籌碼推進去？如果你認為有出局風險就一定少推，先看看 AJs 和 A6s 各怎麼打。',
  feedback:'第一桌 BTN 拿 AJs 每次都跟，第二桌大多推。換成 A6s，反而從多半推變成幾乎每次都棄。價格沒動，換了誰能讓誰出局，也換了 CO 願意加到 9bb 的牌。',
  sections:[
    {title:'先把相同的部分圈出來',paragraphs:[
      '兩桌跟 4.5bb 都爭 20.5bb。第一桌你跟完有 23bb，CO 還有 15bb。第二桌你跟完只剩 11bb，CO 還有 31bb。你的位置不變，有效後手從 15bb 變 11bb。',
      '兩桌都是大約一組 AJs 先加到 4.5bb。接下來比較的都是這部分 AJs。不能把第一次拿到 AJs 時所有的打法都算進來。'
    ],chart:chart('兩盲棄牌之前，BTN 拿 AJs 加到 4.5bb 的加權組數',()=>across(switchSeats,x=>reach(x,'AJs')),
      '圖例用 BTN 這手牌開始時的籌碼辨認。兩桌都剩 180 人。',null,count)},
    {title:'對手有哪一手新出現的 J？',paragraphs:[
      'CO 加到 9bb 的總比例，第一桌 5.23%，第二桌 7.25%。第一桌沒有 KJo 這樣加，第二桌卻有約 4.42 組。你拿 J♠️，這十二組 KJo 有九組不撞牌。',
      '九組乘 36.81%，約有 3.31 組能這麼加。若翻牌是 J❤️8🔷2☘️，你和 KJo 都中頂對，你的 A 踢腳能贏。這是可能留下的對手，還不知道他是否願意跟你全下。'
    ],chart:chart('CO 開池後遇到 BTN 加到 4.5bb，拿 KJo 再加到 9bb 的比例',()=>across(switchSeats,x=>frequency(x,'KJo')),
      '若直接推讓 KJo 棄掉，你現在就拿走底池，但也不再有兩人同中一對 J 的機會。','raise')},
    {title:'大牌也得按現在的範圍重新算',paragraphs:[
      '你拿 A♠️，兩桌都剩三組 AA 不撞牌。CO 在第一桌把 AA 全加到 9bb，第二桌用 90.33%。更大的差別是第二桌還有 KJo、KQo、QQ 等其他牌一起加。',
      '按 CO 開池和 4bet 的頻率加權，忽略其他人棄牌。第一桌每四組約有一組 AA，第二桌每十組約一組。第二桌的 AQs 也從約 0.80 組增到 3.48 組，這是還沒扣你手上的 A 之前。'
    ],chart:chart('扣掉 BTN 的 AJs，CO 加到 9bb 的牌裡有多少是 AA？',()=>across(switchSeats,x=>portion(x,'AJs',['AA'])),
      'AA 占得少，不代表所有 Ax 都更弱。AJs 能贏 KJo 的踢腳，也會輸給 AQs。')},
    {title:'把範圍全部放回去，AJs 的權益有變好嗎？',paragraphs:[
      '假設雙方跟到 9bb 後一路過牌。第一桌 AJs 有 47.21% 權益，第二桌反而少了約 1%。若單獨從兩桌拿掉 AA，重新加權會是 58.11% 和 50.04%。',
      '第一桌還有約 3.52 組 A9s 加到 9bb，第二桌這手幾乎不這樣加。只追蹤 AA 的比例，會漏掉那些能被你贏踢腳的 Ax 也在變。'
    ],chart:chart('保留 CO 全部 4bet 到 9bb 的牌，AJs 的單挑攤牌權益',()=>across(switchSeats,x=>equity(x,'AJs')),
      '文中拿掉 AA 是固定其他手牌不動的試算，圖裡兩桌都保留原先的 AA。')},
    {title:'如果你全下，CO 還要跟多少？',paragraphs:[
      '第一桌推到 24bb，CO 再跟 15bb 爭 50.5bb，輸掉會出局。第二桌你只能推到 20bb，CO 跟 11bb 爭 42.5bb，輸了仍有 20bb。你自己則從最少能留下 8bb，變成可能被淘汰。',
      '即使如此，AJs 第一桌推比平跟少 0.05165，第二桌卻多 0.03861。這是各桌原解綜合對方回應和後續行動的結果，不能靠「誰怕出局」一個理由猜。'
    ],chart:chart('BTN 拿 AJs 遇到 9bb，分別推到 24bb、20bb 的比例',()=>across(switchSeats,x=>rate(x.id,x.n.actions.at(-1).code,'AJs')),
      '第二桌雖然 CO 跟注只需約 25.88% 的籌碼權益，AJs 仍多半主動推。','jam')},
    {title:'A6s 的權益多了 9%，卻不再推',paragraphs:[
      'A6s 兩桌先加到 4.5bb 的分別約四組和 3.66 組。對 9bb 的單挑攤牌權益從 31.13% 升到 40.34%。你和 KJo 同時中一對 J、靠踢腳拿價值的情況，現在也不會發生了。',
      '第一桌 A6s 推比棄多 0.04066。第二桌推比棄少 0.06603，跟也少 0.02422。就算你在第二桌看見較高的攤牌權益，這手牌仍然幾乎全棄。'
    ],chart:chart('改拿 A6s，BTN 面對 9bb 的全下比例',()=>across(switchSeats,x=>rate(x.id,x.n.actions.at(-1).code,'A6s')),
      '第二桌只剩 0.08% 平跟。這手的變化也提醒你，兩桌差別不只是哪個座位籌碼多。','jam')}
  ],
  transfer:'若換成 AKo，第二桌也會因為有出局風險而少推嗎？',
  resolution:'BTN 在兩桌拿 AKo 遇到 9bb 都每次推回去，但先加到 4.5bb 的 AKo 從十二組減到約 3.85 組。遇到 9bb 後推的比例一樣，前面走這條路的牌量仍差很多。',
  rule:'遇到同價的 4bet，先算雙方的有效後手。再檢查哪些強牌和弱牌一起換了，最後比較當下推與跟的 EV。'
});
