import nodes from '../../data.js';
import {madeCategory} from '../../runout.js';
import {rate} from '../core/board-measures.js';
import {gain,mass,pct,range,round} from '../turn/seated-evidence.js';
import {step,points} from './blind-price-evidence.js';
import {checked,faced,first,offered,penalty,raiseChance,runout,subjects} from './deep-first-evidence.js';

const co=[50,80].flatMap(d=>['Ks7d2h','As7d2c'].map(b=>'srp'+d+'-co-bb-'+b));
const shallow=co.slice(0,2);
const kings=[co[0],co[2]];
const board=id=>nodes[id].board.replace(/[shcd]/g,'');
const depth=id=>nodes[id].depth+'bb';
const full=id=>depth(id)+' '+board(id);
const sets=['7s7c','2s2d'];
const seven=sets[0];

function oneSeven(id,h){
  const rows=range(faced(id),h);
  return round(mass(rows.filter(r=>r.key.includes('7')&&madeCategory(nodes[id].board,r.combo)===1)));
}

const setLesson=first('sevens',co,seven,[...kings.map(checked),...co.map(id=>faced(id))],['暗三條','過牌加注'],{
  title:'K72 翻到暗三條，77 為什麼多半只跟，22 卻幾乎都加注？',
  intro:'50bb，CO 開到 2.3bb，你在大盲拿 7♠️7☘️ 跟。翻牌 K♠️7🔷2❤️，底池 6.1bb，兩人各剩 47.7bb。你先行，怕 CO 拿兩張沒中的牌跟著過，想先打 2bb。',
  question:'改成過牌，CO 正好也打 2bb。有機會把底池打大了，你要加到多少？把底牌改成 2♠️2🔷，答案會變嗎？',
  feedback:'拿 77，原解有八成多只跟。換成比它小的暗三條 2，光是加到 5.35bb 就超過九成。先看兩手為什麼都願意等，再看你手裡兩張 7 讓哪些跟注的對象變少。',
  focusByNode:Object.fromEntries(kings.map(id=>[checked(id),'KQs'])),
  sections:[
    step('先打和等對方打，開價都能是 2bb',[
      '這一桌大盲有過牌、打 2bb 和全下三個選擇，整體卻全部過牌。拿 7♠️7☘️ 過牌的 EV 約 19.58bb，直接打 2bb 約 19.42bb。暗三條可以在後面繼續贏籌碼，兩個數字都超過現在的底池。',
      '把翻牌換成 A♠️7🔷2☘️，再把兩種翻牌各做一次 80bb 的比較。大盲整體領打 2bb 最高也不到 0.04%。即使挑出 50bb 的 A72，這手 77 有 0.5% 領打，EV 還是過牌高。這種極小比例可能受收斂誤差影響。'
    ],'面對 CO，翻牌大盲整個範圍有多常先打 2bb？',()=>co.map(id=>[
      full(id),round(100*nodes[id].actions.find(a=>a.code==='R2').freq,4)
    ]),'兩種翻牌都能領打。第一列的 0% 是有這個選項，原解沒有使用。','raise'),
    step('願意等，不表示晚一點再打都差不多',[
      '回到 K72。拿 22 改成自己先打，比過牌少賺約 0.29bb，代價還比 77 高。兩手對 CO 整個開池範圍都有將近 95% 權益，很少需要靠打掉高牌來保護。',
      '到了 80bb，翻前還是開到 2.3bb，底池沒變，領打的代價卻都增加了。特別是 22，先打小注就少賺約 0.47bb。這裡算進兩家之後怎麼打，不能只把眼前的 2bb 當成收入。'
    ],'K72，大盲過牌比領打 2bb 多賺幾 bb？',()=>subjects(kings,sets,depth,penalty),
    '每桌都從大盲還沒決定時起算。下一張圖才指定 CO 打了 2bb。',null,'bb'),
    step('CO 下注以後，77 還會慢打嗎？',[
      '大盲過牌，CO 打 2bb。50bb 的 K72，77 有 82.2% 跟注，另外約 17% 加到 5.35bb。換成 A72，跟注只剩 0.2%，加到 5.35bb 有 94.4%。',
      '這兩張翻牌上，你遇到這一注都還有約 96% 權益。A72 加注多，光看自己的牌力找不到答案。先看牌桌另一邊，哪一類牌可能跟得起加注。'
    ],'拿 7♠️7☘️ 遇到 CO 打 2bb，大盲只跟的頻率',()=>co.map(id=>[full(id),rate(faced(id),'C',seven)]),
    '80bb 在 A72 也幾乎不跟，但最常加到 10.4bb。加注的頻率接近，開價可以不同。','call'),
    step('最容易忽略的是一對 7',[
      '先只看 50bb，保留 CO 會打 2bb 的每一種花色。你拿 77，在 K72 能碰到約 30 組剛好一對 K。換到 A72，有約 37 組剛好一對 A。能向頂對拿價值的對象多了，但這還沒說明同一張 K72 上 22 和 77 的差別。',
      '你若拿 22，K72 上 CO 拿一對 7 下注的還有約 12.88 組。改拿 77，牌堆裡只剩紅心 7，這一批只剩約 4.33 組。一對 K 仍是同樣的 30 組。對手若肯拿中對跟一次小加注，22 有更多機會從這批牌再贏一注。'
    ],'50bb，CO 打 2bb 的牌裡還有幾組剛好一對 7？',()=>subjects(shallow,sets,board,oneSeven),
    '先扣掉大盲的兩張牌，再按 CO 翻前開池和翻牌下注的比例加權。還沒假設他拿哪些牌跟加注。',null,' 組'),
    step('真的把加注改成跟注，哪一手最傷？',[
      '你加到 5.35bb，對方再補 3.35bb 就能看轉牌。跟完底池 16.8bb，單看價格要約 20% 權益。拿 K🔷Q🔷 的 CO 在 K72 有 49.4% 打 2bb，對你這手 77 卻只有約 5% 權益。想讓對手願意跟，還要有他目前打得過的牌也用這個尺寸加注。',
      '換回他只知道你的打法、不知道你拿什麼的原解。K72 拿 77，加到 5.35bb 反而比跟注少約 0.006bb。換成 22，加注多賺約 0.39bb。在 A72，22 的差距更大。複盤時先看自己有沒有把這手也一律拿去慢打。'
    ],'50bb，面對 2bb，加到 5.35bb 比跟注多幾 bb？',()=>subjects(shallow,sets,board,(id,h)=>gain(faced(id),h,'R5.35','C',3)),
    '這裡固定一種加注尺寸。接近零的差距不需要硬背，特別是兩個動作都有用的時候。',null,'bb'),
    step('最後再算一次，一百次過牌能等到幾次？',[
      '50bb 的 K72，大盲拿 77 過牌一百次，CO 幾乎每次都打。但其中約六十次只打 1.2bb，打 2bb 的約三十七次。這三十七次再乘上 17.8%，只有約七次會走到剛才那條過牌加注。',
      '80bb 沒有 1.2bb 這個尺寸。CO 改成約九十二次打 2bb，輪到大盲有約 53% 加注。現在一百次過牌裡約四十九次走這條路。看到大盲很少領打，還不能推斷這手牌會不會打大底池。'
    ],'大盲拿 7♠️7☘️ 在 K72 過牌，先等到 2bb，再加注的機會',()=>kings.flatMap(id=>{
      const chance=offered(id,seven,'R2');
      return [[depth(id)+' 遇到 2bb',pct(chance)],[depth(id)+' 再加注',pct(chance*raiseChance(id,seven))]];
    }),'每兩列都從一百次過牌起算。第二列包含所有加注尺寸，只算 CO 打 2bb 這條路。','raise'),
  ],
  transfer:'改成 50bb 的 A72，還是拿這手 77。你面對 2bb 約 99.8% 會加注，一百次過牌會有九十九次走到這裡嗎？',
  resolution:'只有約三十八次。扣掉你手上的牌，CO 約 37.63% 打 2bb，再乘 99.8%，約 37.55%。另外有一半左右先遇到的是 1.2bb。',
  rule:'暗三條過牌，先分清楚哪個尺寸最常等到。再比較加注和跟注的 EV，尤其留意自己擋掉了哪些願意再跟一注的中對。',
});

const front=['srp80-utg-bb-As7d2c','srp80-utg-bb-Ks7d2h'];
const back=[co[3],co[2]];
const nines=['9c4c','9h4h'];
const bluffLesson=first('nine-four',[...front,...back],nines[0],[...front.map(checked),...back.map(id=>faced(id))],['後門花','詐唬','94s'],{
  title:'94s 想偷一次底池，從 A72 換到 K72，還拿同一個花色嗎？',
  intro:'80bb，UTG 開到 2.3bb，你在大盲拿 9☘️4☘️ 跟注。翻牌 A♠️7🔷2☘️，底池 6.1bb。9 high 很難贏，假如願意花 2bb 試著讓他棄牌，需要成功幾次？',
  question:'換成 9❤️4❤️，還要一樣多的棄牌嗎？如果翻出來的是 K♠️7🔷2❤️ 呢？',
  feedback:'先假設被留下來就一定輸掉 2bb，答案都是約四分之一。實際打下去，你卻有機會在轉牌多聽同花。哪個花色有這個機會，要看桌上的 2。',
  focusByNode:Object.fromEntries(front.map(id=>[checked(id),'AKs'])),
  sections:[
    step('兩張小牌只有一張換了花色',[
      '桌上是 A♠️7🔷2☘️。你拿兩張梅花，還要連來兩張梅花才成花。拿兩張紅心，桌上卻沒有紅心，轉河再順利也只能湊到四張。',
      '換成 K♠️7🔷2❤️，現在能成花的是紅心。對同一位置的開池範圍，兩種 94s 的攤牌權益各差約 4%。這次同時換了最大的公牌和 2 的花色。要看後門花的好處，就在同一張翻牌比較兩種 94s。'
    ],'大盲還沒行動，兩手 94s 對 UTG 的攤牌權益',()=>subjects(front,nines,board,points),
    '兩桌都是 UTG 開到 2.3bb。攤牌權益把轉河都發完，打牌時不一定能免費看到兩張。'),
    step('如果先領打，這個差別值幾個大盲？',[
      '先做最簡單的詐唬試算。對手棄牌就贏 6.1bb，跟注或加注就損失 2bb。打平需要 2 除以 8.1，約 24.69%。這個算法還把過牌能賺的錢當成零，也沒算你被跟以後的機會。',
      '回到 A72。拿梅花，過牌值約 0.015bb，領打 2bb 是負 0.177bb。換成紅心，光領打就虧約 0.38bb。就算你覺得後門花很適合拿來詐唬，兩手仍然都該過牌。',
      'K72 上換成紅心那手先打比較少虧。兩手過牌的 EV 都在零附近，差距不到 0.001bb，這一點可能有收斂誤差。'
    ],'面對 UTG，大盲改成領打 2bb 會比過牌少賺幾 bb？',()=>subjects(front,nines,board,penalty),
    '圖上列的是放棄過牌的代價。兩個動作都已考慮後續下注，沒有用剛才那個詐唬假設代替。',null,'bb'),
    step('過牌以後，能不能花 2bb 看轉牌？',[
      '留著 9☘️4☘️。A72 上你過牌，約 88% 會遇到 UTG 打 2bb。你跟完底池 10.1bb，假設後面都過牌，需要約 19.8% 權益。',
      '到了 K72，先遇到 4.05bb 的機會增加到約 26%。跟完底池 14.2bb，直接攤牌的門檻提高到約 28.5%。拿剛才約 12% 或 15% 的權益和門檻相比，還少做了一件事。'
    ],'固定大盲的 9☘️4☘️，過牌後 UTG 多常打這兩個尺寸？',()=>front.flatMap(id=>
      ['R2','R4.05'].map(code=>[board(id)+' 打 '+code.slice(1),pct(offered(id,nines[0],code))])),
    '要先把 UTG 會過牌、會選別的尺寸的手牌分開。第一張圖的權益是對他下注前的全部牌。','raise'),
    step('換成 CO，這一次可以查到跟注的決定',[
      '改成 CO 開到 2.3bb。你過牌以後，他在兩張翻牌都最常打 2bb。要是想用 94s 跟注，先看兩手各自在這一注裡還有多少機會。',
      'A72 拿梅花，對 CO 整個開池範圍有約 19.22%，改看他打 2bb 的牌，剩約 19.14%。原解有 97.9% 棄牌，沒棄的那一點也都拿去加注。K72 上有後門花的紅心 94 也有 99% 棄牌。',
      '再回到大盲第一個動作。這兩手有後門花的牌如果搶先打，各少賺約 0.11bb 和 0.19bb。知道自己過牌後很可能得棄牌，還不足以讓先打變得划算。'
    ],'改成 CO 開池，大盲領打 2bb 比過牌少賺多少？',()=>subjects(back,nines,board,penalty),
    '這裡仍是 80bb。用 CO 的回應練習判斷花色，不把這兩個棄牌率套給 UTG 那桌。',null,'bb'),
    runout(front[0],'5c',nines,['AdKd','AcKc'],'3c','如果免費看到 5☘️，追到聽花就有九張嗎？',[
      '回到 A72。假設翻牌雙方過牌，轉牌 5☘️。你拿 9☘️4☘️，對方是 A🔷K🔷。九張梅花都有用，另外三張非梅花的 3 能讓你用 A、2、3、4、5 做順子。3☘️ 已經算在梅花裡，只能算一次。',
      '把對方換成 A☘️K☘️，現在 3☘️ 也補順，卻讓兩個人都成花。你的同花比他小，只剩另外三張 3 有用。換成 9❤️4❤️，對這手同花 AK 居然也有一樣的三張。'
    ],'A72 轉 5☘️，固定 UTG 拿 AK，大盲能分多少底池？',
    '這裡把底牌固定，逐一試完 44 張河牌。這兩手 AK 在 UTG 都不到 1% 會跟著過牌，這是一個少見的例子。'),
  ],
  transfer:'同樣發 5☘️，大盲拿 9❤️4❤️。若 UTG 改成 A🔷K🔷，哪一張贏牌回來了？',
  resolution:'3☘️。現在兩家都做不出同花，四張 3 都能用。即使自己沒有梅花，對手手上的梅花也足以讓你少算一張。',
  rule:'沒中牌想領打，先算過牌的價值。再把後門花能幫忙的轉牌列出來，檢查對手也有兩張同花色時，還有哪些牌能贏。',
});

export const deepFirstRainbow=[setLesson,bluffLesson];
