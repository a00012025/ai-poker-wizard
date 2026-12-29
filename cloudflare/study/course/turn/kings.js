import {evidence} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {boardText} from '../../notation.js';
import {quadKickerCalls} from '../../content/turn/branch-turn-kings.js';

const flop='c30-BTN-KhKdKc-X-';
const turn=flop+'vs-R1p9-C-';
const quad=turn+'Ks-X';
const ace=turn+'Ah-X';
const facing=quad+'-vs-R5p2';

function calledByKicker(){
  return ['Ac8d','AcQd','AdAc'].map(h=>[boardText(h),quadKickerCalls(h)]);
}

export const kings=[{
  id:'branch-turn-kings-nuts',unit:'core-turn-bc',
  sources:['branch-turn-kings-pairs','@street-line-quads'],
  title:'翻牌三張 K，轉牌第四張 K，拿 A8 和 AQ 都是最大牌，為什麼一手打、一手過？',
  focus:'A8o',holding:'Ac8d',
  intro:'30bb，BTN 開到 2.1bb，大盲跟。翻牌 K❤️K🔷K☘️，BTN 打 1.9bb 被跟，轉 K♠️，大盲又過。桌上已經是四條 K，兩家有 A 就平分。兩手都拿著最大牌，為什麼下注頻率會差這麼多？把另一張底牌放回去看，哪一張會擋到對手原本願意跟注的牌？',
  sections:[
    {title:'BTN 想拿價值，最希望大盲拿 Q 跟注',paragraphs:[
      'BTN 拿 A☘️8🔷，大盲拿 A♠️6♠️。44 張河牌發哪一張都平分。BTN 打 5.2bb 被跟，底池從 9.5bb 變 19.9bb。分到 9.95bb，扣掉自己剛打的 5.2bb，還是拿回 4.75bb，跟雙方一路過牌到攤牌一樣。',
      '把大盲的牌換成 Q❤️J🔷。現在只有河牌再發一張 A，兩家才會平分。大盲真的願意跟 5.2bb 嗎？點開 QJo 就會看到，QJo 約 96% 會跟注，其中 Q❤️J🔷 每次都跟。',
      '同樣是 Q 踢腳，Q9o 卻只跟約 47%。差在哪裡？BTN 會拿 98o、96s、95s 這類牌詐唬。把大盲的 J🔷 換成 9🔷，也會擋到其中一些。雖然大盲拿 QJ 和 Q9 攤牌時都只看 Q，對手能拿哪些牌下注卻會變。'
    ],range:{label:'四條都在桌上，大盲面對 5.2bb，從 QJo 往下看到 Q9o',hand:'QJo',
      ids:[facing],labels:['BB 對 5.2bb'],after:1}},
    {title:'從大盲的過牌範圍，再挑出會拿 Q 跟注的牌',paragraphs:[
      '固定 BTN 拿 A☘️8🔷。大盲每過牌 100 次，大約有 52 次是 Q 踢腳。面對 5.2bb，這 52 次裡大約會跟 32 次、棄 20 次。剩下的牌裡，另有 29 次是拿 A 跟注，這部分只能平分。',
      '換成 A☘️Q🔷，大盲可用的 Q 少一張。同樣看大盲過牌 100 次，拿到 Q 踢腳的次數從 52 次降到約 44 次，拿 Q 跟注也從 32 次減到 27 次。兩手同樣是最大牌，拿 A8 下注比較容易被更弱的牌跟注。',
      '那 AA 應該更想打吧？它沒擋到 Q，又多擋了一張只能平分的 A。假如打 5.2bb，大盲會用 Q 跟注的比例提高到約 35%。但先別急著下結論，還得比較過牌的 EV。'
    ],comparison:comparison('大盲每過牌 100 次，有幾次會拿 Q 或 A 跟 5.2bb？',
      ['BTN 手牌','Q 踢腳跟注','A 踢腳跟注'],calledByKicker,
      '每一列先扣掉 BTN 兩張底牌，再以大盲整個過牌範圍為分母。AQ 用 A 當踢腳。',{after:1})},
    {title:'A8 幾乎每次都打，AQ 和 AA 卻幾乎每次都過',paragraphs:[
      '拿 A☘️8🔷，打 5.2bb 比過牌多賺約 0.03bb。換成 A☘️Q🔷，打比過少約 0.03bb。這兩手和剛才預期的方向一致。',
      '但拿 A🔷A☘️，下注反而比過少約 0.05bb。轉牌過牌，河牌還有一次向 Q 拿價值的機會，大盲也可能主動詐唬。光看當下有多少 Q 會跟，算不出過牌能賺多少。三手牌的 EV 差都不大，混合頻率也可能受收斂誤差影響。',
      '現在換成 BTN 拿 6🔷6☘️，在四條面只剩 6 踢腳，對大盲過牌的範圍還有約 8% equity，卻有 84% 也打 5.2bb。A8 打這個尺寸希望 Q 跟，66 卻希望把比 6 大的踢腳打掉。所以大盲拿 Q 踢腳要抓詐，可以從 BTN 會用幾組小對子打 5.2bb 開始算。',
    ],range:{label:'BTN 的第二槍，找出 A8o、AQo、AA 和 66',ids:[quad,ace],labels:['轉 K♠️','轉 A❤️'],hand:'A8o',after:0},
    chart:evidence('branch-turn-kings-nuts',3,'四條面三種最大牌，打 5.2bb 比過牌多賺多少？','大多數時候採用不同動作，兩個動作的差距其實很小。',1)},
    {title:'改轉 A❤️，66 怎麼比 QQ 更有勝算？',explains:['street-line-quads'],paragraphs:[
      '固定大盲是 Q❤️J🔷，6🔷6☘️ 現在是 K 帶 6 的葫蘆。河牌三張 Q、三張 J 會輸，另三張 A 和最後一張 K 平分。44 張裡拿回 36 份。換 Q🔷Q☘️，連對手中 J 都還贏，能拿回 41.5 份。',
      '碰到 A♠️6♠️，兩手卻都只剩 K♠️ 可以平分。換 QQ，沒有多贏這一批帶 A 的牌，卻拿走兩張 Q，讓大盲少了很多我們原本能贏的 Q high。',
      '對整個過牌範圍，66 遇到 A 或 K 的機率約 37%，QQ 卻增到約 54%。最後 66 約有 52% equity，QQ 只有 44%。這個反差需要大盲原本留下很多 Q high 才成立。遇到更常拿中對子跟注翻牌的人，QQ 能贏的那一段會比較多。',
      '再換到大盲。翻牌雙過，手上 Q♠️J❤️，對方拿 77。轉 A❤️，河牌得靠 Q 或 J 才能贏，另外三張 A 和一張 K 只能平分。轉 K♠️，四條都在桌上，77 的一對完全派不上用場。除了四張 A、三張 Q 讓兩家平分，另外 37 張都是 Q high 贏。這就是牌面同樣有三張 K，第四張 K 跟 A 卻讓口袋對價值差這麼多的原因。',
    ],chart:evidence('branch-turn-kings-pairs',2,'轉 A❤️，扣掉兩手底牌後，大盲還有哪些牌？','固定對手拿 QJ，QQ 比 66 好。把不同阻擋效果放回去，贏過整體範圍的機會反過來了。',1)},
    {title:'轉 9☘️，同一手 97 換個位置就改成自己打',paragraphs:[
      '翻牌下注被跟，轉 9☘️。大盲拿 9♠️7♠️ 是 K 帶 9 的葫蘆，前一街約一成跟注，到了轉牌幾乎每次都過。換成 BTN 拿同一手，大盲過到面前，BTN 卻幾乎每次都打。',
      '對 55，97 在 44 張河牌裡能拿到 42.5 份。對 QJ 也還有 36 份，但最後一張 K 讓對方改用 Q 踢腳反超。能向小對子和兩張高牌拿價值，還可以讓部分兩張高牌放棄反超的機會。',
      '如果翻牌雙過，轉牌再配一張 K，大盲的 Q♠️J❤️ 對 77 能分到 40.5 份，轉 A 卻只剩八份。雙方很少在翻牌都過牌，用這個例子可以對照公共牌怎麼決定誰領先。實戰仍然要先看翻牌打過、跟過之後，各家剩下多少 A 和 Q。',
    ],range:{label:'轉 9☘️，輪流讓 BB 和 BTN 拿 97s',ids:[turn+'9c',turn+'9c-X'],labels:['BB 先行動','BTN 面對過牌'],hand:'97s',after:0}},
  ],
  rule:'拿最大牌決定要不要下注，先把會平分的牌排開，再想對方次強的抓詐牌是哪一群。自己拿走越多這一群，直接打能拿到的價值就越少。小對子能不能詐唬，則從它在最佳五張裡還剩什麼作用看起。',
}];
