import {unit,grid,figure} from './evidence.js';

export const blindConnections=unit('core-bb',[
  {
    id:'single-level-nines',sources:'single-level-sevens single-level-connectors',
    focus:'99',holding:'9s9d',replayFrom:'ft-7927-UTG-BB-R2',
    title:'20 到 60bb，BB 怎麼把 77、99 和 76s 分給平跟、3bet 和全下？',
    intro:'這組解固定 UTG 開到 2bb，20、50、60bb 的開池頻率都在 17% 左右。BB 拿 99 都只要補 1bb。20bb 卻幾乎每次全下，50 和 60bb 都不直接推。從這手牌開始，看看加深以後，哪些牌先回到平跟，哪些開始更想 3bet。',
    sections:[
      {title:'面對 UTG 開池，99 加注比平跟多賺多少？',
        paragraphs:[
          '20bb，99 加到 6bb 比跟多賺 0.52bb，直接推比跟多賺 0.54bb。兩種加注的差距很小。UTG 如果拿兩張高牌，直接推有機會讓他放棄看翻牌，先加到 6bb 則能讓他再決定是否推回來。',
          '到了 50bb，推比跟少賺約 2.13bb。加到 9bb 也比跟少賺約 0.03bb。60bb 再看，推比跟少約 2.56bb，加到 9.5bb 少約 0.06bb。UTG 原先投入的 2bb 沒變，BB 要直接推卻多冒了三、四十個大盲的風險。',
          '再看 30bb 的 LJ 開池。LJ 開到 2bb 有約 24.5%，比 UTG 寬。99 加到 7.5bb 和推都比平跟多約 0.16bb，原解約一半推。這一桌同時改了開池位置，不能從中推論所有 30bb 的 99 都要一半全下。'
        ],range:grid('BB 拿 99，前三桌固定 UTG，最後一桌改成 LJ','99',{'20 UTG':'ft-7927-UTG-BB-R2','50 UTG':'ft-8033-UTG-BB-R2','60 UTG':'ft-8000-UTG-BB-R2','30 LJ':'ap-7979-LJ-BB-R2'})},
      {title:'把深度固定在 35bb，換 77 對 CO 和 BTN',
        paragraphs:[
          '這兩桌都開到 2bb，BB 都能加到 8bb。CO 開約 37%，BTN 約 51%。拿 77 對 CO 推比跟多賺 0.04bb，卻比加到 8bb 少賺 0.01bb。對 BTN 推比跟多賺 0.65bb，也比加到 8bb 多約 0.05bb。',
          '77 對 CO 只有約 3% 推，對 BTN 卻每次推。兩個位置最明顯的差別在於，對 BTN 漏掉 3bet、只平跟的代價高得多。只要選擇加注，兩個尺寸的 EV 其實很接近。',
          '再看相鄰的 88 和 99。88 對兩家都偏好推。99 對 CO 約 53% 推，對 BTN 約 32% 推，但兩桌推和加到 8bb 的差距都不到 0.001bb。這些混合比例也可能受收斂誤差影響。'
        ],range:grid('同一個 35bb，BB 拿 77、88、99 會不會改尺寸？','77',{'對 CO':'ft-7798-CO-BB-R2','對 BTN':'ft-7798-BTN-BB-R2'})},
      {title:'沿著 77 往短和往深各看一桌',
        paragraphs:[
          '25bb 對 CO 和 BTN，77 都直接推。比平跟分別多賺約 0.72 和 1.05bb。到了 40bb，對 CO 推比跟少賺約 0.15bb，對 BTN 推仍比跟多賺約 0.38bb。',
          '後位開池越寬，還有兩張高牌能反超 77 的組合也越多。直接打掉它們，或跟其中一部分翻前打光，都有價值。不過 40bb 的 BTN 已改開 2.1bb，BB 也能用不同的 3bet 尺寸，不能把全部差距都算在位置上。'
        ],chart:figure('single-level-sevens',2,'回到兩家尺寸相同的 35bb，看 77 對兩種開池相對平跟的差距。')},
      {title:'深到 60bb，BB 對 BTN 更常 3bet，76s 卻少加很多',
        paragraphs:[
          'CO 開到 2.1bb，BB 約 11% 加到 9.97bb。BTN 開到 2.2bb，BB 約 15% 加到 11bb。76s 反而從約七成 3bet 降到約 6%，65s 和 54s 也都下降。',
          '在 BB 拿 76s，CO 的開池範圍裡約有 1.85 組 A6o，沒有 K6o。換 BTN，兩手各有九組。A6o 和 K6o 都在 BTN 開池範圍的下緣，但雙方都中一對 6 時，兩手的踢腳都比 76s 大。76s 對它們的攤牌勝率都只有約 35%。光知道自己擋到一張 6，還不足以決定要不要 3bet。這手本來平跟就好打，原解裡對兩家 3bet 和跟注的差距都不到 0.02bb。',
          '真正有理由增加 3bet 的是 99、TT 這一帶。99 對 CO 加注和平跟幾乎打平，對 BTN 加注卻多賺 0.27bb。TT 對 CO 加注多賺約 0.10bb，對 BTN 增加到約 0.89bb。'
        ],range:grid('60bb，看兩家的 A6o、K6o，再換到大盲比較 76s 和 99','76s',{'CO 開池':'ft-8000-CO','BTN 開池':'ft-8000-BTN','BB 對 CO':'ft-8000-CO-BB-R2p1','BB 對 BTN':'ft-8000-BTN-BB-R2p2'})}
    ],
    rule:'大盲先用平跟當基準，再比較 3bet 和推。對手開得寬，先比較拿中對子加注能比平跟多賺多少。整體 3bet 變多時，小同花連張仍可能回到平跟，不用每一類牌都一起擴大。'
  }
]);
