import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {familyBoards} from '../../family-compare.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision} from '../../suit-decisions.js';

// The preflop route changes, but HJ is always first and BTN always acts after a check.
function table(board){
  const srp='hj-'+board,call='hj3-'+board;
  return {srp,flat:srp+'-X',call,raised:call+'-X'};
}
const ace=table('Ad6s2h'),wet=table('Ah6d4h');
const king=table('Ks7d2h'),spades=table('Ks7s2s'),broad=table('KhTd5h');
const jack=table('Jd5h3h'),nine=table('9h7h3d');
const queens=table('QhQd6h'),eights=table('Jh8h8d'),kings=table('KhKdKc');
const ten=table('Th8d7c'),gap=table('Jh9d7c'),low=table('7d6c5c');

const round=(value,d=2)=>+value.toFixed(d);
const pct=value=>round(100*value);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
function rate(id,combo,code){
  const i=index(id,code);
  return combo?suitDecision(id,combo).freq[i]:nodes[id].actions[i].freq;
}
const bet=(id,combo)=>pct(1-rate(id,combo,'X'));
const shove=(id,combo)=>pct(rate(id,combo,'RAI'));
const equity=(id,combo)=>pct(suitDecision(id,combo).equity);
function gain(id,combo,code){
  const {ev}=suitDecision(id,combo);
  return round(ev[index(id,code)]-ev[index(id,'X')],4);
}

const holds=rank=>r=>r.combo.includes(rank);
const both=suit=>r=>r.combo[1]===suit&&r.combo[3]===suit;
const classes=(...keys)=>r=>keys.includes(r.key);
const pair=r=>r.combo[0]===r.combo[2];
const range=(id,pos)=>jointDeal(id).find(p=>p.pos===pos).rows;
// Before either hand is known, p accounts for the other seat's legal deals.
// With BTN known, condition HJ's original checked reach on those exact cards.
function share(id,pos,match){
  return pct(range(id,pos).reduce((sum,r)=>sum+(match(r)?r.p:0),0));
}
function groups(id,pos,match){
  return round(range(id,pos).reduce((sum,r)=>sum+(match(r)?r.reach:0),0));
}
function checked(id,combo,match,percentage=false){
  let weight=0,total=0;
  for(const r of range(id,'HJ')){
    if(combo.includes(r.combo.slice(0,2))||combo.includes(r.combo.slice(2)))continue;
    total+=r.reach;
    if(match(r))weight+=r.reach;
  }
  return percentage?pct(weight/total):round(weight);
}

const btn=(scene,combo,label)=>[[label+' 平跟',bet(scene.flat,combo)],[label+' 3bet',bet(scene.raised,combo)]];
const bothSeats=scene=>[['SRP HJ',bet(scene.srp)],['平跟 BTN',bet(scene.flat)],['跟 3bet 的 HJ',bet(scene.call)],['3bet 的 BTN',bet(scene.raised)]];

function lesson(combo,id,scenes,{sections,replies=[],...text}){
  const [spot,board,check]=id.split('-'),hand=handClass(combo);
  const nodeIds=[...new Set([id,...scenes.flatMap(scene=>Object.values(scene)),...replies])];
  const family=familyBoards.find(item=>item.board===board).id;
  const flopStudy={axis:'board',spot,family,role:check?'ip':'oop',hand,combo};
  const [first,...rest]=sections;
  return {...text,spectrum:id,focus:hand,nodeIds,flopStudy,sections:[{...first,followCombo:combo},...rest]};
}

export const flopHjLessons=[
  lesson('ThTc',ace.raised,[ace,wet],{
    id:'hj-ace',title:'A high 牌面拿 TT，BTN 翻前平跟或 3bet 差在哪裡？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','A high'],
    holding:'ThTc',
    intro:'8 人桌每家 30bb，HJ 開到 2.1bb，CO 棄牌，BTN 拿到 T❤️T☘️。先把直接全下的那部分放一旁。假設這手牌平跟，或加到 6.3bb 讓 HJ 跟進，兩個盲位都棄牌。翻牌 A🔷6♠️2❤️，HJ 過牌。',
    question:'兩次都坐在有位置的一方，兩次都只有一對 T。為什麼前一次只有 4% 會下注，後一次卻幾乎每次都打？',
    feedback:'先倒回去看 HJ 最後一次有機會加注是什麼時候。哪些會贏 TT 的牌，那時候就已經打光了？',
    sections:[
      {title:'先把兩個過牌拆開來看',paragraphs:[
        'BTN 平跟形成單次加注底池，底池 6.7bb，後手各 27.9bb。後手除以底池叫 SPR，這裡是 4.16。HJ 是翻前最後加注的人，可以先打延續下注。如果他過牌，BTN 才有機會決定要不要把底池拿下來。',
        'BTN 做 3bet，HJ 跟注，底池變成 15.1bb，後手各 23.7bb，SPR 降到 1.57。現在有主動權的是 BTN。HJ 幾乎整個範圍都過牌，能從這個過牌排除的牌很少。拿單次加注底池那個過牌來解讀，第一步就會出錯。',
        '圖裡 HJ 用所有走到翻牌的牌當分母，BTN 只看 HJ 過牌以後。這四個數字只適用於相同位置、翻前尺寸和這張翻牌  A🔷6♠️2❤️。',
      ],chart:chart('A🔷6♠️2❤️，輪到各自決策時的下注頻率',()=>bothSeats(ace),
        '單次加注底池的 HJ 先打掉約三分之一。跟了 3bet 的 HJ 只先打不到 2%，接下來 BTN 面對的幾乎就是翻前跟注的整段範圍。','raise')},
      {title:'HJ 過牌，TT 上面還隔著幾層牌？',paragraphs:[
        '先看單次加注底池。JJ、QQ、KK 各六組，有些會自己打，有些會過牌。拿掉 T❤️ 和 T☘️ 以後，把每組牌走到這裡的比重乘上過牌頻率，這三對加起來還有約 14.3 組。再除以 HJ 過牌的約 196 組，占了 7.3%。',
        '換到另一條線。BTN 加到 6.3bb，兩個盲位都棄牌，輪回 HJ，這三對跟 AK 在這套解裡都直接反推。TT 省下了一整層會贏自己的口袋對。HJ 帶 A 的比例也有下降，但只從四分之一降到約兩成二。',
        '還要防一個例外。HJ 拿 AA 有約 86% 只跟，所以這裡過牌的暗三條 A 還有約 2.45 組，比單次加注底池的 1.87 組更多。少掉中間那一層，跟最強的牌有沒有留下來，是兩件事。',
      ],chart:chart('BTN 拿 T❤️T☘️ 時，HJ 過牌範圍的組成',()=>[
        ['SRP JJ–KK',checked(ace.flat,'ThTc',classes('JJ','QQ','KK'),true)],
        ['3bet pot JJ–KK',checked(ace.raised,'ThTc',classes('JJ','QQ','KK'),true)],
        ['SRP 帶 A',checked(ace.flat,'ThTc',holds('A'),true)],
        ['3bet pot 帶 A',checked(ace.raised,'ThTc',holds('A'),true)]],
        '如果只數頂對，很難解釋 TT 為什麼敢多打這麼多。翻前會不會拿比 TT 大的口袋對反推，直接改變了這手牌拿價值的空間。')},
      {title:'下注 1.5bb，希望哪一手牌留下來？',paragraphs:[
        '3bet pot裡，T❤️T☘️ 對 HJ 過牌範圍的攤牌勝率有 65.1%。拿 1.5bb 打進 15.1bb，HJ 拿 9❤️9☘️ 或 8🔷8☘️，跟進還能贏不少 BTN 沒中 A 的高牌。這些比 TT 差的牌，正是小注想收的錢。',
        '再換成 K☘️Q🔷。現在落後 TT，轉牌卻有六張 K 或 Q 能超前。對手如果棄牌，就放棄了這些機會。如果願意跟，TT 也能趁自己還領先時下注拿價值。這幾手都在 HJ 過牌裡，至於面對小注怎麼分配，這裡只推演誘因。',
        '把翻牌改成 A❤️6🔷4❤️，下注頻率依然差很大。這時 T❤️ 多了一條連發兩張紅心做成同花的路，還擋到 K❤️T❤️ 這類已經同花聽牌的牌。在前一張彩虹面，單靠一張紅心辦不到。',
      ],chart:chart('HJ 過牌後，BTN 拿 T❤️T☘️ 的下注頻率',()=>[
        ...btn(ace,'ThTc','A62'),...btn(wet,'ThTc','A64')],
        '兩張 A high 牌面都看得到相同的方向。平跟以後保留這手攤牌，翻前加注以後，它在小注裡已經能向比自己弱的牌拿價值。','raise')},
      {title:'兩次都打到接近百分之百，過牌的代價呢？',paragraphs:[
        '用 3bet pot 的小注 EV 減掉過牌。A62 打 1.5bb 多約 0.12bb，改打 7.55bb 卻比過牌少 0.10bb。注碼拉大，比 TT 弱的口袋對更難繼續，能留下來的 A 反而更麻煩。',
        '到了 A64，即使手上有 T❤️，打 1.5bb 也只多約 0.017bb。換成 T🔷T☘️，攤牌勝率從 61.8% 降到 58.6%，同尺寸還比過牌少約 0.014bb。這手仍有近 87% 下注，細小差距可能有求解收斂誤差。',
        '最後把翻前的分母放回來。BTN 面對這個開池，約 19.6% 平跟，約 3.1% 加到 6.3bb。單看 TT 則有 62.4% 直接推，只剩 15.6% 跟、22% 再加注。這兩條翻後路線解釋的是 TT 分到這裡以後怎麼打。',
        '回到 BTN 平跟那桌，A🔷6♠️2❤️ 上的 T❤️T☘️ 只有約 4% 打 1.35bb，但小注跟過牌的 EV 只差約 0.003bb。打到 5.55bb 才比過牌少約 0.64bb。要修正這手 TT，先檢查自己是不是把尺寸放得太大。',
      ],chart:chart('3bet pot拿 T❤️T☘️，下注比過牌多賺多少？',()=>[
        ['A62 打 1.5',gain(ace.raised,'ThTc','R1.5')],['A62 打 3.8',gain(ace.raised,'ThTc','R3.8')],
        ['A64 打 1.5',gain(wet.raised,'ThTc','R1.5')],['A64 打 3.8',gain(wet.raised,'ThTc','R3.8')]],
        '如果只看有沒有下注，兩張牌面幾乎分不出來。複盤更值得先看 A62 有沒有錯過小注，或把薄價值打得太大。',null,'bb')},
    ],
    rule:'面對過牌，先從對手上一輪的反推範圍扣掉不會來到翻牌的牌，再問小注能留下哪些比自己差的牌。拿中對時，這一步往往比單看有幾組頂對更有用。',
    transfer:'單次加注底池 A🔷6♠️2❤️，拿 T❤️T☘️ 打了 1.35bb，看到下注頻率只有 4% 就該判錯嗎？',
    resolution:'這筆小注和過牌的 EV 只差約 0.003bb。把下注改成 5.55bb，EV 才會比過牌少約 0.64bb。先確認這個尺寸能讓哪些牌棄牌，再看要不要調整頻率。',
  }),
  lesson('AsQs',spades.raised,[king,spades,broad],{
    id:'hj-spades',title:'K72 從彩虹變成三張黑桃，最大的同花反而少打？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','同花面','阻擋'],
    holding:'AsQs',
    intro:'HJ 開到 2.1bb，BTN 拿 A♠️Q♠️ 加到 6.3bb，HJ 跟。翻牌 K♠️7🔷2❤️，HJ 過牌，BTN 有約 97% 直接打 3.8bb。如果把 7 和 2 也改成黑桃，同一個尺寸只剩 1%。',
    question:'從 A high 變成當下最大的同花，還有兩條街能向較弱的牌拿價值。現在要多打、打小一點，還是乾脆先過？',
    feedback:'把「有多少牌會打」和「打的時候用多大」分開。再把對手願意出錢的牌列出來，看看自己手上這兩張黑桃剛好拿走了哪些。',
    sections:[
      {title:'點數都沒動，先換掉的是下注尺寸',paragraphs:[
        '固定 8 人桌對稱碼量 30bb，兩個盲位都棄牌。先看翻前加到 6.3bb 的 BTN。K♠️7🔷2❤️ 上，HJ 幾乎整段過牌。BTN 面對這個過牌，整體打到 99.65%，其中 84.28% 直接選 3.8bb，約 25% 底池。',
        '到了 K♠️7♠️2♠️，BTN 仍有接近八成會打，卻只剩約 9% 打 3.8bb。最常用的改成 1.5bb，只占底池一成。一張黑桃就有同花聽牌，兩張已經成花。原本能靠頂對大踢腳連打的牌，面對能繼續的範圍，領先幅度變薄了。',
        '翻前改成 BTN 平跟，HJ 過牌後 BTN 的下注頻率只從 56% 降到 49%。HJ 在彩虹面先打走三分之一，到了同花面只先打約 9%。因此這兩次過牌，留下來的 K 和口袋對也不一樣。',
      ],chart:chart('HJ 過牌後，BTN 在兩張 K72 上的整體下注頻率',()=>[
        ...btn(king,null,'彩虹'),...btn(spades,null,'黑桃')],
        '同樣把兩張公共牌換成黑桃，3bet pot減少約 21%。更多原本打 25% 底池的牌改打更小，光看總下注頻率會漏掉這一層。','raise')},
      {title:'拿 A♠️Q♠️，想從誰身上獲利？',paragraphs:[
        '彩虹面這手牌只有 51.2% 攤牌勝率。下注 3.8bb 可以給 9❤️9☘️ 這種目前領先自己的牌施加壓力，也能讓 J❤️T❤️ 這類還有機會超車的牌跟注。即使對手跟注，轉牌來黑桃可以聽最大的花，來 A 有機會直接超前。這一注比過牌多約 0.265bb。',
        '三張黑桃時攤牌勝率升到 97.9%，原本希望對手放掉的牌，現在卻希望它留下來。9❤️9☘️ 幾乎沒有理由為了保護自己的權益跟大注，過牌反而有機會等它轉牌打，或讓一張黑桃的牌追到第二好的同花。',
        '再看 K❤️T🔷5❤️。A♠️Q♠️ 已經沒有後門花，但一張 J 可以做成 A high 順。3bet pot仍打 94%，單次加注底池卻只打約 26%。同樣是 K high 牌面，得先認清這手牌爭的是現在的棄牌率，還是之後能收的價值。',
      ],chart:chart('BTN 拿 A♠️Q♠️，面對過牌的下注頻率',()=>[
        ...btn(king,'AsQs','彩虹'),...btn(spades,'AsQs','黑桃'),['KT5 3bet',bet(broad.raised,'AsQs')]],
        '從彩虹到同花面，整個 3bet 範圍只少打兩成左右，這手牌卻少打超過一半。做成最強牌的同時，也改變了對手有什麼牌能跟注。','raise')},
      {title:'兩張最大的黑桃擋掉多少同花？',paragraphs:[
        '先假設 BTN 拿 A❤️Q❤️，兩張都沒有擋到黑桃。把 HJ 在 K♠️7♠️2♠️ 過牌的同花逐組加起來，3bet pot約有 14.57 組。換回 A♠️Q♠️，剩下約 6.3 組。這裡每一組都按翻前進來和翻牌過牌的比重計算。',
        'A♠️J♠️、Q♠️J♠️ 原本都可能出現，現在全部消失。J♠️T♠️、T♠️9♠️ 還在，K☘️Q☘️ 這類沒有黑桃的頂對也還在。這兩組成花有機會跟注大錢，最後一手現在就得顧慮第四張黑桃，想收它一筆，小注比較有空間。',
        '慢打的代價也在這裡。第四張黑桃能讓單張黑桃追上來，也可能讓 K☘️Q☘️ 從此不跟注。資料到 BTN 選尺寸為止，這是兩種後續可能性，不能當成 HJ 實際跟注的比例。',
      ],chart:chart('三張黑桃，HJ 過牌後還有幾組同花？',()=>[
        ['平跟 紅心 AQ',checked(spades.flat,'AhQh',both('s'))],['平跟 黑桃 AQ',checked(spades.flat,'AsQs',both('s'))],
        ['3bet 紅心 AQ',checked(spades.raised,'AhQh',both('s'))],['3bet 黑桃 AQ',checked(spades.raised,'AsQs',both('s'))]],
        '紅心 AQ 用來保留所有黑桃組合。兩條路線中，改拿黑桃 AQ 都會拿掉過半的成花，尤其是有機會積極加注的高花。',null,' 組')},
      {title:'換成一張黑桃的 TT，方向剛好反過來',paragraphs:[
        '在單次加注底池拿 T🔷T☘️，HJ 過牌後 BTN 全過。換成 T♠️T☘️，現在打到 66%。原先連一張黑桃也沒有，碰上 K 就只剩很少的改善機會。換進 T♠️ 以後，轉牌再來一張黑桃也可能贏。',
        '3bet pot 的攤牌勝率也從 51.7% 拉到 69.1%。注意 T♠️ 同時拿掉了 J♠️T♠️、T♠️9♠️。對已經有 A high 同花的牌，拿掉小同花，等於少了願意跟注大注的牌。對還只有一對 T 的牌，少碰到同花反而有利。',
        '回到 A♠️Q♠️，3bet pot 打 1.5bb 比過牌少約 0.025bb，打 3.8bb 少約 0.13bb。小尺寸和過牌差得不遠，細部混合會受收斂影響。最該避免的是沿用彩虹面的 25% 底池，完全沒重估對手能留下的牌。',
        '回到 K♠️7🔷2❤️，BTN 翻前只平跟。T♠️T☘️ 和 T🔷T☘️ 的權益都約 64.4%，面對過牌分別打約 26% 和 28%。桌上只有一張黑桃，手裡也只有一張，即使轉河都發黑桃也湊不成花。',
      ],chart:chart('K♠️7♠️2♠️ 上，BTN 拿兩組 TT 的下注頻率',()=>[
        ['平跟 有黑桃',bet(spades.flat,'TsTc')],['平跟 無黑桃',bet(spades.flat,'TdTc')],
        ['3bet 有黑桃',bet(spades.raised,'TsTc')],['3bet 無黑桃',bet(spades.raised,'TdTc')]],
        '一張黑桃讓 TT 多了改善的機會，也少遇到一些已成的花。判斷阻擋有沒有利，要先看被拿掉的那手牌原本贏誰。','raise')},
    ],
    rule:'遇到同花面，先列出還能跟注大注的牌，再看自己的花色拿掉了哪些。拿最大花和拿一對加同花聽牌，擋到對手的成花有完全不同的意義。',
    transfer:'回到 K♠️7🔷2❤️，BTN 平跟以後拿 T♠️T☘️，還會比 T🔷T☘️ 積極很多嗎？',
    resolution:'兩組的攤牌勝率都是 64.4%，下注約 26% 和 28%。公共牌只有一張黑桃，自己也只有一張，轉河再連發兩張還是湊不到五張。這次連後門花都沒有。',
  }),
  lesson('Kh8h',jack.raised,[jack,nine],{
    id:'hj-hearts',title:'K❤️8❤️ 都有 55% 勝率，為什麼 J53 常過，973 卻常打？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','同花聽牌'],
    holding:'Kh8h',
    intro:'8 人桌 30bb，HJ 開到 2.1bb，BTN 拿 K❤️8❤️ 加到 6.3bb，盲位棄牌，HJ 跟注。翻牌 J🔷5❤️3❤️，HJ 過牌。這手牌能聽到 K high 同花，還有一張高於 J 的 K，BTN 約七成也過牌。',
    question:'換成 9❤️7❤️3🔷，K 還是一張高牌，紅心還是四張。對 HJ 的攤牌勝率只從 54.7% 變成 54.9%，怎麼變成 97% 會打？',
    feedback:'先找幾手現在贏 K high、又可能被一筆小注打走的牌。把原本有頂對的 AJ 放到第二張牌面，就能看到一個差異。',
    sections:[
      {title:'翻前少走的路，翻牌也要分開看',paragraphs:[
        '先看這手牌怎麼進來。BTN 拿同花 K8，約 90.2% 平跟，只有 9.8% 加到 6.3bb。走平跟，HJ 過牌後，K❤️8❤️ 在這兩張翻牌都有八成以上會打。差異大的其實是比較少出現的那條路。',
        '走 3bet，HJ 跟進，底池已經有 15.1bb，後手剩 23.7bb。如果打 3.8bb 被跟，轉牌底池會有 22.7bb，後手只剩 19.9bb。現在拿同花聽牌下注，要連同接下來面對加注、或轉牌沒中時剩下多少空間一起想。',
        'J53 上整個 BTN 還是有約 75% 下注，973 則有約 84%。整體只差一成左右，這一組紅心 K8 卻差了六成多。下面分開看，這張聽牌在兩個範圍裡各少了什麼、又多了什麼。',
      ],chart:chart('HJ 過牌，BTN 拿 K❤️8❤️ 的下注頻率',()=>[
        ...btn(jack,'Kh8h','J53'),...btn(nine,'Kh8h','973')],
        '如果只用「拿同花聽牌要主動打」解釋，會漏掉 3bet pot 的 J53。換回較常走的平跟路線，兩張牌面的差距就縮小了。','raise')},
      {title:'先把兩張紅心抽掉，過牌會失去多少？',paragraphs:[
        '固定 3bet pot，改拿 K☘️8☘️。兩張翻牌都沒有梅花，後面發完也湊不成同花。J53 上這手對 HJ 的攤牌勝率只剩 27.2%。如果兩邊都過牌，轉牌是一張 2♠️，面對對手下注，往往連 K high 最後能不能贏都看不到。',
        '換回 K❤️8❤️，過牌可以確定看見轉牌。紅心能成花，K 能超過一對 J，遇上 A❤️T❤️ 這種更高的同花聽牌則要打折。免費看一張有相當的價值，所以當下注不容易把更好的牌趕走，保留這手過牌很合理。',
        '到了 973，手上 8 跟 7、9 接在一起。注意只有三張，轉牌補 6 或 T 才會變成雙頭順聽牌，還得等河牌才可能成順。多了幾種適合在轉牌繼續施壓的牌，跟翻牌已經順子聽牌要分開算。',
      ],chart:chart('3bet pot兩組同花 K8 對 HJ 過牌範圍的攤牌勝率',()=>[
        ['J53 紅心',equity(jack.raised,'Kh8h')],['J53 梅花',equity(jack.raised,'Kc8c')],
        ['973 紅心',equity(nine.raised,'Kh8h')],['973 梅花',equity(nine.raised,'Kc8c')]],
        '同一張牌面，換花色能差 20% 以上。固定花色再換牌面，勝率卻很接近。要解釋這一注，還得看對面哪些牌承受得住。')},
      {title:'能讓 A high 難打，和能讓頂對難打差很多',paragraphs:[
        '看 HJ 過牌後還剩多少沒成對的 A high。先扣掉 BTN 的 K❤️8❤️，排除 AA 和碰到公共牌的 Ax。J53 上約 33.1 組，占 21.6%。到了 973，約 45 組，占 26.7%。兩張牌的平均勝率差不多，但可以嘗試打掉的牌換了。',
        '例如 A♠️J♠️ 在 J53 是頂對，3.8bb 很難逼它棄牌。在 973 上只剩兩張高牌，還要顧慮跟進以後會被打第二次。即使它願意先跟，K❤️8❤️ 在不少轉牌仍有得打。這是對手可能遇到的難題，沒有假設這手一定棄。',
        '再看 8❤️ 擋住誰。T❤️8❤️ 和 8❤️6❤️ 在 973 都同時順子聽牌、同花聽牌，原本很有條件跟注或反加。自己拿走 8❤️，這兩組就不在了。J53 也擋得到同樣兩手，但當時它們都還沒有雙頭順聽牌。',
      ],chart:chart('3bet pot HJ 過牌後，兩張紅心占多少？',()=>[
        ['J53 拿紅心',checked(jack.raised,'Kh8h',both('h'),true)],['J53 拿梅花',checked(jack.raised,'Kc8c',both('h'),true)],
        ['973 拿紅心',checked(nine.raised,'Kh8h',both('h'),true)],['973 拿梅花',checked(nine.raised,'Kc8c',both('h'),true)]],
        '兩張翻牌拿紅心都會讓對手的同花聽牌少掉近半。973 額外少掉一些能扛大注的順花複合聽牌，光數紅心看不出這個差異。')},
      {title:'更怕錯過這一注的，反而是梅花 K8',paragraphs:[
        '973 上，K❤️8❤️ 約 85% 用 3.8bb。這筆下注比過牌只多約 0.006bb。改成沒有花可追的 K☘️8☘️，一樣有約 84% 打這個尺寸，卻比過牌多約 0.148bb。後者免費看一張的價值低得多，現在讓 A high 放掉特別有幫助。',
        '回頭看 J53，K☘️8☘️ 仍有約 85% 會打，但 1.5bb、3.8bb 的 EV 都略低於過牌。這裡 K8 的翻前權重很低，頻率和 EV 排序有落差，可能受求解收斂影響，不能由此推成拿空氣就一定要打。',
        '實戰遇到兩手很難選的半詐唬，可以先試著把它們都放進過牌。哪一手能舒服地接著打很多轉牌？哪一手一旦過牌，就很難再拿到這筆底池？拿這個代價去衡量，比只看聽幾張更接近下注的目的。',
        '同一張 9❤️7❤️3🔷，BTN 翻前只平跟，這手 K☘️8☘️ 打 2.2bb 卻只比過牌多約 0.012bb。對手過牌的範圍和底池大小都變了，沒打這一注的代價也就跟著變。',
      ],chart:chart('3bet pot 打 3.8bb 相對於過牌的 EV',()=>[
        ['J53 紅心',gain(jack.raised,'Kh8h','R3.8')],['J53 梅花',gain(jack.raised,'Kc8c','R3.8')],
        ['973 紅心',gain(nine.raised,'Kh8h','R3.8')],['973 梅花',gain(nine.raised,'Kc8c','R3.8')]],
        '最值得修正的是 973 缺少紅心時錯過下注。紅心那組雖然也常打，偶爾選擇先把勝率實現出來，代價小得多。',null,'bb')},
    ],
    rule:'選半詐唬先看對手有多少領先自己、又可能棄掉的牌。再看手裡的花色拿掉哪些強聽牌，以及自己如果過牌，還能靠哪些轉牌繼續。',
    transfer:'同樣是 9❤️7❤️3🔷，看到 K☘️8☘️ 在 3bet pot很適合打，翻前平跟也要優先修正這手嗎？',
    resolution:'單次加注底池拿 K☘️8☘️，打 2.2bb 比過牌多約 0.012bb。底池大小、對手的過牌組成都換了，沒有剛才那麼明顯的差距。',
  }),
  lesson('Jc8c',eights.raised,[queens,eights],{
    id:'hj-pair',title:'J☘️8☘️ 在 QQ6 是空氣，在 J88 是葫蘆，哪一手更需要下注？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','疊牌面','葫蘆'],
    holding:'Jc8c',
    intro:'8 人桌 30bb，HJ 開到 2.1bb，BTN 拿 J☘️8☘️。平跟、加到 6.3bb 被 HJ 跟進，這兩條路都有機會走到。先看翻牌 Q❤️Q🔷6❤️，再看 J❤️8❤️8🔷，兩次都讓 HJ 先過牌。',
    question:'Q high 面只有 24% 左右的勝率，J high 面卻有 98%。哪一張翻牌如果過牌，會錯過比較多 EV？',
    feedback:'先試著替 HJ 填幾手可以跟小注的牌。J 跟 8 在第一張翻牌都沒擋到公共牌上的點數，第二張卻把最想跟注的牌拿掉了一大截。',
    sections:[
      {title:'兩張公共牌成對，先看剩下那張是什麼',paragraphs:[
        'Q❤️Q🔷6❤️ 上有一對 Q。想靠剩下那張公共牌做成兩對，HJ 要拿到一張 6。改成 J❤️8❤️8🔷，拿到一張 J 就可以。回想翻前跟 3bet 的牌，AJ、KJ、QJ、JT 裡都有碰到 J 的組合。',
        '先從 HJ 的決策看。單次加注底池 QQ6 先打超過一半，J88 約四成。跟完 3bet，兩張翻牌都傾向讓 BTN 先打，但 QQ6 仍有約 16% 會領打，J88 只剩約 3%。換到 BTN 時，兩個過牌本來就篩掉了不同的牌。',
        '現在固定 BTN 拿 J☘️8☘️。3bet pot HJ 過牌以後，扣掉撞牌，沒碰到公共牌又沒拿 AA 的 A high，在 QQ6 占約 29.6%，J88 只有約 21.3%。A♠️J♠️ 就是從前者的 A high 變成後者兩對的一個例子。',
      ],chart:chart('兩張疊牌面上，HJ 第一個行動時的下注頻率',()=>[
        ['QQ6 SRP',bet(queens.srp)],['QQ6 跟 3bet',bet(queens.call)],
        ['J88 SRP',bet(eights.srp)],['J88 跟 3bet',bet(eights.call)]],
        'J88 看到 HJ 過牌很正常，尤其在 3bet pot。BTN 還得對付幾乎完整的翻前跟注範圍，包括大量帶 J 的牌。','raise')},
      {title:'只有一對公共牌的時候，過牌能贏誰？',paragraphs:[
        '在 QQ6，J☘️8☘️ 沒有梅花後門，現在連 K high 都輸。A♠️T☘️、K♠️T♠️ 這些牌只靠踢腳就在前面。打小注如果逼掉一部分，直接拿下這個底池，比免費看轉牌後希望剛好中 J 或 8 實際得多。',
        '3bet pot BTN 整體有 99% 會打。這手 J☘️8☘️ 翻前也只有約 16% 會做 3bet。J☘️8☘️ 拿去打 3.8bb，比過牌多約 0.249bb。這一注裡也有很多比 A high 好的牌，所以 HJ 拿沒有紅心的高牌，就得先想好這次跟注以後，轉牌再遇到下注還跟不跟得下去。',
        '換到 J88，自己手上跟公共牌合起來是三張 8 加兩張 J。J☘️8☘️ 在單次加注底池反而有過半先過牌。讓對手的高牌免費看一張，很多時候是給他一個機會做成兩對，之後才有牌願意出錢。',
      ],chart:chart('HJ 過牌，BTN 拿 J☘️8☘️ 的下注頻率',()=>[
        ...btn(queens,'Jc8c','QQ6'),...btn(eights,'Jc8c','J88')],
        '從幾乎沒攤牌價值變成葫蘆，兩條路線都減少下注。尤其在單次加注底池，原本需要把更好的高牌打掉，現在可以等它改善。','raise')},
      {title:'對手還有幾種牌，會很想跟這筆錢？',paragraphs:[
        'J❤️8❤️8🔷 發下來，剩下的 8 是 8♠️ 和 8☘️。先讓 BTN 拿 A☘️K🔷，不擋這兩張 8。3bet pot HJ 過牌以後，含 8 的牌按到達比重合計約 11.22 組。換成 J☘️8☘️，只剩約 6 組。',
        '8♠️7♠️、9♠️8♠️ 還在，梅花的對應組合都被擋掉。兩張 8 的口袋對也不可能再出現。J♠️8♠️ 則是跟自己一樣的葫蘆。再往上看，能用 J🔷J♠️ 做成更大葫蘆的 HJ，早在面對 6.3bb 時就反推了。',
        '單次加注底池沒有這一步，J🔷J♠️ 還會出現在過牌裡。這也是同樣在 J88 做成葫蘆，要分開兩條翻前路線的原因。至於哪幾手會跟注或加注，這裡先看有哪些可能，沒有把過牌後的組數當成跟注組數。',
      ],chart:chart('3bet pot HJ 過牌後，含 Q 或含 8 的加權組數',()=>[
        ['QQ6 拿 AK',checked(queens.raised,'AcKd',holds('Q'))],['QQ6 拿 J8',checked(queens.raised,'Jc8c',holds('Q'))],
        ['J88 拿 AK',checked(eights.raised,'AcKd',holds('8'))],['J88 拿 J8',checked(eights.raised,'Jc8c',holds('8'))]],
        'QQ6 數含 Q 的牌，J88 數含 8 的牌。從 A☘️K🔷 換成 J☘️8☘️，前者幾乎沒動，後者接近減半。',null,' 組')},
      {title:'手上沒有 8，也可能因為花色而改變打法',paragraphs:[
        '拿另一組牌驗證。A☘️K🔷 在 QQ6 幾乎每次都下注，到了 J88 卻有 92% 過牌。這手領先沒成對的高牌，卻沒擋到任何一張 8；下注可能讓比自己差的牌棄牌，留下有 J 或有 8 的牌跟注，未必划算。',
        '換成 A❤️K♠️，公共牌已經有兩張紅心。自己還需要轉河連發紅心才能做成同花，但現在就能擋掉 A❤️T❤️、A❤️9❤️ 這種很有條件繼續的聽牌。J88 上這一組打到 79%，攤牌勝率也多了約 3.7%。',
        '這兩組 AK 打 3.8bb 的 EV 都離過牌不到 0.02bb，細部排序可能受收斂影響。更明顯的差別在最開始的 J☘️8☘️。J88 拿它打 3.8bb 只比過牌多約 0.003bb，QQ6 那個 0.249bb 才是比較需要注意的代價。',
      ],chart:chart('固定 3bet pot，兩組不同花 AK 的下注頻率',()=>[
        ['QQ6 無紅心',bet(queens.raised,'AcKd')],['QQ6 紅心 A',bet(queens.raised,'AhKs')],
        ['J88 無紅心',bet(eights.raised,'AcKd')],['J88 紅心 A',bet(eights.raised,'AhKs')]],
        'QQ6 幾乎整個範圍都打，花色很難再拉開距離。J88 需要安排過牌時，有沒有最高的紅心才看得出分工。','raise')},
    ],
    rule:'疊牌面先找出哪些牌能碰到另一張公共牌。自己拿到葫蘆時，再把剩餘的三條、能分池或贏自己的牌一組一組扣掉，才知道現在有多少價值能收。',
    transfer:'J❤️8❤️8🔷 上，能沿用 3bet pot 的結論，去調整 BTN 翻前平跟以後的 A☘️K🔷 嗎？',
    resolution:'這套翻前解，BTN 拿不同花 AK 做非全下 3bet 或直接全下，沒有平跟。這組牌在 3bet pot也只有約 14% 的翻前權重。比較兩條路之前，要先確認兩邊都拿得到。',
  }),
  lesson('Ks7s',kings.call,[kings],{
    replies:['hj3-KhKdKc-X-vs-R3p8'],focusByNode:{'hj3-KhKdKc-X-vs-R3p8':'44'},
    id:'hj-kings',title:'K❤️K🔷K☘️，兩家四條占比相近，為什麼 BTN 可以整段打？',
    tags:['Chip EV','30bb','HJ','BTN','SRP','3bet','三條面','葫蘆'],
    intro:'8 人桌對稱碼量 30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，盲位棄牌，HJ 跟。翻牌 K❤️K🔷K☘️。如果只比誰更常拿到最後一張 K♠️，兩邊的差距連 1% 都不到。',
    question:'既然兩家都有四條，怎麼 HJ 先打不到兩成，過牌以後卻輪到 BTN 打將近百分之百？',
    feedback:'把 K♠️ 先收起來，另外排一次牌力。誰有比較多的葫蘆？如果兩家都拿到葫蘆，誰手上的那一對往往比較大？',
    sections:[
      {title:'從一張最沒有聽牌的翻牌開始',paragraphs:[
        '這張翻牌很適合練習把範圍分層。拿一張 K 就是四條，拿任何一對就是葫蘆，其餘的牌只能先拿公共牌的三條，比兩張踢腳。轉河就算連發兩張黑桃，手上也不可能湊到同花。',
        '先看翻前 BTN 平跟的版本。HJ 約一半先打，過牌以後 BTN 約六成下注。改成 BTN 做 3bet、HJ 跟，前者面對過牌時幾乎照單全打，後者則把八成以上的牌放在過牌裡。',
        '兩個位置都沒有換。換掉的是翻前哪一方有機會把大對子再加一次。HJ 開池後如果只遇到平跟，所有自己開進來的 QQ 都還在。遇到 6.3bb 卻只跟注，在這套解裡一組 QQ 都不剩。',
      ],chart:chart('K❤️K🔷K☘️，兩家輪到自己時的下注頻率',()=>bothSeats(kings),
        '3bet 底池的 BTN 看到過牌後幾乎都打。先把 HJ 翻前反推的牌扣掉，才能看出這個過牌範圍在哪一段特別缺牌。','raise')},
      {title:'四條下面還有一整排葫蘆',paragraphs:[
        '固定 3bet pot，先不指定任何一手牌。把 HJ 每一組牌跟 BTN 不撞牌的組合配起來，照雙方走到翻牌的權重算。翻牌剛發下來，HJ 拿到 K♠️ 的機會約 7.5%，BTN 約 8.2%。兩家都沒拿到 K 的情況遠多得多。',
        '改看口袋對，HJ 約 26%，BTN 約 37%。而且把最上面的 AA、QQ、JJ 單獨拿出來，HJ 只有 AA 還在，合計只占約 2.7%。BTN 三種都有，合計約 25.6%。同樣叫做葫蘆，打到很大的底池時，能贏的對象完全不一樣。',
        '拿 8♠️8🔷 做檢查。HJ 跟完 3bet，這手葫蘆的攤牌勝率只有 42.1%。換成 BTN 持有，面對 HJ 的過牌卻有 70.1%。後者可以向 4❤️4🔷 拿價值，前者卻得面對不少更大的口袋對。',
      ],chart:chart('3bet 底池，翻牌剛發下來，兩家各有多少強牌？',()=>[
        ['HJ 四條',share(kings.call,'HJ',holds('K'))],['BTN 四條',share(kings.call,'BTN',holds('K'))],
        ['HJ 葫蘆',share(kings.call,'HJ',pair)],['BTN 葫蘆',share(kings.call,'BTN',pair)]],
        '最強的四條分布接近，差距出在下一層。口袋對越多，BTN 就越能讓其他只有踢腳的牌也下注小注。')},
      {title:'兩邊都換成 K♠️7♠️，誰比較有理由等？',paragraphs:[
        '現在讓 HJ 拿 K♠️7♠️。四張 K 全看見，BTN 當下最多只有葫蘆。若先過牌，BTN 幾乎會用整個範圍下注，連 A♠️J☘️ 這種只靠踢腳的牌也常打。HJ 先過牌，很少會錯過這一街的價值。',
        '換成 BTN 持有，HJ 已經過牌。若 BTN 也過牌，翻牌就沒有下注拿價值的機會。拿 K♠️7♠️，約 65% 打 1.5bb，約 33% 打 3.8bb。先看較大的 3.8bb。',
        'HJ 拿 4❤️4🔷 已經是葫蘆，面對這一注卻棄 79.2%。換成 A♠️J☘️，現在只有三條和兩張踢腳，反而有 98% 加到 11.3bb。這手能擋住 AA 和 JJ，跟注和加注的 EV 也只差約 0.015bb。改打 1.5bb，4❤️4🔷 仍有 69.1% 跟，A♠️J☘️ 則有 53.2% 加到 7.45bb、7.5% 加到 11.45bb。這組 AJ 反而是跟注的 EV 比兩個加注高約 0.05bb。最高頻率和最高 EV 有些出入，可能有收斂誤差。',
        '連 7♠️ 也有影響。HJ 已經過牌，BTN 拿 K♠️7♠️ 時，扣掉撞牌，對面約有 27.8 組葫蘆。如果改拿 K♠️Q❤️，HJ 的 QQ 早就反推了，Q❤️ 一組葫蘆都擋不到，反而還有約 29.5 組。選不同花是有原因的。BTN 拿同花 KQ 並不走這條 3bet 路線，不同花 KQ 還有 9.2% 會加到 6.3bb。',
      ],chart:chart('拿 K♠️7♠️ 的下注頻率，再跟 BTN 的 K♠️Q❤️ 比一次',()=>[
        ['SRP HJ',bet(kings.srp,'Ks7s')],['平跟 BTN',bet(kings.flat,'Ks7s')],
        ['跟 3bet 的 HJ',bet(kings.call,'Ks7s')],['3bet BTN K7',bet(kings.raised,'Ks7s')],['3bet BTN KQ',bet(kings.raised,'KsQh')]],
        '拿到同一手四條，先過可以等對手打，後過卻會直接發轉牌。即使把擋住 77 的 7♠️ 換成 Q❤️，BTN 仍幾乎都自己收這一注。','raise')},
      {title:'最大的牌也要替跟注方算一次',paragraphs:[
        '3bet pot，BTN 拿 K♠️7♠️ 打 3.8bb，比過牌多約 0.23bb。若直接把後手 23.7bb 推進去，反而比過牌少約 0.69bb。能跟注 10% 底池或 25% 底池的高牌、小葫蘆，未必能承受超過一個半底池。',
        '回到 HJ 這邊，先打 1.5bb 或 3.8bb 的 EV 都低於過牌約 0.07bb。解裡仍然有四成多先打，這類頻率跟 EV 不完全一致的情形，可能有求解收斂誤差，沒必要把 44% 當成必須維持的比例。',
        '這裡只看 K❤️K🔷K☘️ 這張翻牌。換成三張同點數的小牌，就得重算兩件事。哪些口袋對在翻前已經反推，不可能再中葫蘆？留下來的同花牌裡，還有幾組能中四條？這手 BTN 的 K7 同花本來也只有約 12% 會翻前加到 6.3bb。',
        'HJ 拿 A♠️A☘️ 的情況不同。3bet 底池剛翻出 KKK，這手最大的葫蘆有約 92% equity。可是它沒有拿走 K♠️，BTN 還能有四條。即使兩手都很常過牌，面對大注時仍得把這個差別算進去。',
      ],chart:chart('3bet pot拿 K♠️7♠️，兩種小注相對過牌的 EV',()=>[
        ['HJ 打 1.5',gain(kings.call,'Ks7s','R1.5')],['HJ 打 3.8',gain(kings.call,'Ks7s','R3.8')],
        ['BTN 打 1.5',gain(kings.raised,'Ks7s','R1.5')],['BTN 打 3.8',gain(kings.raised,'Ks7s','R3.8')]],
        '持有最後一張 K 可以排除對手也有四條。下一個問題是，自己過牌以後，這一街還有沒有人會下注？',null,'bb')},
    ],
    rule:'最強牌密度接近時，往下看下一層有多厚，還要分清楚誰的葫蘆比較大。最後才決定自己這組強牌適合先收，還是有條件等對手打。',
    transfer:'如果 HJ 拿的是 A♠️A☘️，能不能也當作對手只剩葫蘆來慢打？',
    resolution:'AA 沒有擋住 K♠️，對手仍可能拿到四條。這手在 3bet pot剛發下翻牌的勝率約 92%，雖然也常過牌，後面面對大注的考量跟自己拿著 K♠️ 不同。',
  }),
  lesson('KsTs',ten.call,[ten,gap],{
    id:'hj-lead',title:'T87 上 HJ 拿最大順先過，為什麼頂對卻直接推？',
    tags:['Chip EV','30bb','HJ','BTN','3bet','領打','全下'],
    holding:'KsTs',
    intro:'8 人桌 30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，盲位棄牌，HJ 跟注。翻牌 T❤️8🔷7☘️，底池 15.1bb，後手 23.7bb。HJ 拿 J♠️9♠️ 是最大順，全部過牌。拿 K♠️T♠️ 卻有六成多直接推。',
    question:'如果理由是這張翻牌有利於跟注方，最能代表這個優勢的順子，為什麼偏偏不拿 J♠️9♠️ 推？',
    feedback:'先列出哪些牌最怕對手 check back。再把對方會拿去免費看轉牌的高牌，跟願意跟注全下的強牌分開想。',
    sections:[
      {title:'先手下注只有一小段，而且一打就很大',paragraphs:[
        'HJ 是翻前跟 3bet 的人，現在搶在最後加注者前面下注，叫領打。T❤️8🔷7☘️ 上 HJ 整體只打約 17%。其中約 11% 直接推、5% 打整池，剩下一點打 75% 底池。這些比例的分母都是 HJ 到達翻牌的所有牌。',
        '如果打滿池 15.1bb 被跟，轉牌底池是 45.3bb，雙方只剩 8.6bb。直接推，BTN 現在就得決定要不要用全部後手跟。單看下注頻率差不多的兩組牌，還要問它們願不願意留下這一點後手。',
        '再拿 J❤️9🔷7☘️ 比。HJ 領打不到 14%，全下還是占了大半。若翻前 BTN 只是平跟，HJ 在這兩張翻牌先打約 41% 和 32%，但都沒直接推。那時 HJ 自己有主動權，SPR 也還有 4.16。',
      ],chart:chart('3bet pot HJ 先打多少？其中有多少直接推？',()=>[
        ['T87 全部領打',bet(ten.call)],['T87 直接推',shove(ten.call)],
        ['J97 全部領打',bet(gap.call)],['J97 直接推',shove(gap.call)]],
        '全下已經包含在領打裡。兩張翻牌都以過牌為主，真正需要找出來的是哪一小段願意冒超過一個底池的風險。',['raise','jam','raise','jam'])},
      {title:'先數已經成順的牌，再看它們怎麼打',paragraphs:[
        'T87 可以用 J9、96 成順。按兩邊翻前走到這裡的比重相加，HJ 有四組同花 J9，96 已經沒了。BTN 在這條加到 6.3bb 的路線連一組成順都沒有。換成 J97 只有 T8 能成順，HJ 約 2.83 組，BTN 只有約 0.06 組。',
        '這些是加權組數。兩邊翻前進來的範圍大小不同，換成兩家都拿得到的合法發牌去算，T87 上 HJ 約 2.3% 成順，BTN 是零。大部分時候，HJ 仍然只有一對、聽牌或高牌。',
        '現在回頭看個別組合。T87 的 J♠️9♠️、8♠️8☘️，J97 的 T♠️8♠️、9♠️9☘️ 都先過。這些牌很有條件讓 BTN 自己下注。即使 BTN 過牌，對手補到一對的很多轉牌，仍然是自己領先，之後反而有機會拿價值。',
      ],chart:chart('翻牌發下來，兩家已經成順的加權組數',()=>[
        ['T87 HJ',groups(ten.call,'HJ',classes('J9s','J9o','96s','96o'))],
        ['T87 BTN',groups(ten.call,'BTN',classes('J9s','J9o','96s','96o'))],
        ['J97 HJ',groups(gap.call,'HJ',classes('T8s','T8o'))],
        ['J97 BTN',groups(gap.call,'BTN',classes('T8s','T8o'))]],
        '有較多最大順，代表 HJ 能用強牌保護過牌。要找直接推的牌，還得往下看那些現在領先、但難打轉牌的組合。',null,' 組')},
      {title:'拿 K♠️T♠️，哪些牌最希望它現在放掉？',paragraphs:[
        'T87 上，BTN 的 A🔷K🔷、A♠️Q♠️ 都還在。前者補 A 能超前，後者補 A 或 Q 都行。如果 HJ 過牌，這些牌可能免費看一張。若 HJ 推 23.7bb，BTN 得拿出 23.7bb 爭最後的 62.5bb，至少需要約 37.9% 的攤牌勝率。',
        '對手算的是對整個全下範圍的勝率。HJ 的 K♠️T♠️ 對 BTN 所有牌有 51.4%，被跟注以後面對的卻可能是 QQ、JJ、AT 等更強的牌。T♠️ 擋到部分 AT、TT，K♠️ 也擋掉一些原本希望逼走的 AK。這筆全下要把棄牌收益跟被跟注時的代價一起算。',
        '再看 J97。K♠️J♠️ 是頂對，也常推。K♠️T♠️ 沒有對，但補 8 能用 7 到 J 成順，補 Q 能用 9 到 K 成順。反過來，T87 上 K♠️J♠️ 只有補 9 才能直接成順，少了一個點數的機會。',
      ],chart:chart('3bet pot HJ 拿兩組黑桃高牌直接全下的頻率',()=>[
        ['T87 拿 KT',shove(ten.call,'KsTs')],['T87 拿 KJ',shove(ten.call,'KsJs')],
        ['J97 拿 KT',shove(gap.call,'KsTs')],['J97 拿 KJ',shove(gap.call,'KsJs')]],
        '同一手 KJ 從卡順換成頂對，直接推從零升到六成。KT 雖然失去頂對，卻多出兩種一張成順的機會，還能分到不少全下。','jam')},
      {title:'再換一個花色，頂對也可以回去過牌',paragraphs:[
        'J❤️9🔷7☘️，K♠️J♠️ 約 63% 推，K☘️J☘️ 卻只有 0.2% 推，99% 過牌。公共牌有 7☘️，轉河連出梅花，後者可以做成同花。黑桃那組少了這條路，過牌後能舒服繼續的轉牌也少一些。',
        '再對照 EV。梅花 KJ 推比過牌少約 0.055bb，黑桃 KJ 推多約 0.049bb。兩個方向都不大，更不能拿這手去推論所有帶後門花的頂對。黑桃 KT 在 J97 常推，EV 還略低於過牌，可能包含收斂誤差。',
        '真正差得遠的是把 T87 上的黑桃 KJ 也拿去推。這手只有約 30% 勝率，沒有黑桃後門，推比過牌少約 2.31bb。只看到自己擋一張 J，就把它當成跟頂對或雙卡順一樣好的候選，代價很高。',
        '就算拿 K♠️T♠️，實戰也不必為了沒推而懊惱。打 15.1bb 比過牌多約 0.13bb，推 23.7bb 多約 0.14bb。真正拉開差距的是打 3.8bb，反而比過牌少約 0.20bb，讓對方用便宜的價格留下太多能反超的牌。',
      ],chart:chart('同樣推 23.7bb，跟 HJ 過牌比差多少？',()=>[
        ['T87 拿 KT',gain(ten.call,'KsTs','RAI')],['T87 拿 KJ',gain(ten.call,'KsJs','RAI')],
        ['J97 拿 KT',gain(gap.call,'KsTs','RAI')],['J97 拿 KJ',gain(gap.call,'KsJs','RAI')]],
        '兩組黑桃牌都擋了一些高牌，差別在被跟注時還能怎麼贏。先排除代價特別大的組合，再處理推或過都接近的牌。',null,'bb')},
    ],
    rule:'短 SPR 遇到連接面，先找哪些牌最怕雙方過牌，再看它們被跟注時還能怎麼贏。最強的牌有時可以等對方出手，急著結束牌局的反而是容易被反超的頂對。',
    transfer:'T❤️8🔷7☘️，HJ 拿 K♠️T♠️ 如果只打整池，會不會少賺很多？',
    resolution:'打 15.1bb 比過牌多約 0.130bb，推多約 0.140bb。兩個大尺寸只差約 0.011bb。改打 3.8bb 卻比過牌少約 0.204bb，讓高牌便宜地保留勝率，才是更值得先修正的地方。',
  }),
  lesson('Kh7h',low.raised,[ten,low],{
    id:'hj-straight',title:'K❤️7❤️ 的底對和頂對都只有 58%，為什麼一手幾乎全過、一手全打？',
    tags:['Chip EV','30bb','HJ','BTN','3bet','連接面','頂對'],
    holding:'Kh7h',
    intro:'回到 BTN。8 人桌對稱碼量 30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，盲位棄牌，HJ 跟。翻牌 T❤️8🔷7☘️，HJ 過牌。BTN 拿 K❤️7❤️ 只有 2.2% 下注。換成 7🔷6☘️5☘️，這手牌卻每次都打。',
    question:'底對升級成頂對，對過牌範圍的攤牌勝率只從 57.9% 變成 58.2%。如果差別只有這麼一點，為什麼連下注尺寸都要換？',
    feedback:'把對手的同一手牌放到兩張翻牌上。原本已經贏自己的 AT，現在變成需要追的兩張高牌。再找出其他能被自己逼著跟注的牌。',
    sections:[
      {title:'先把位置換回來，對手已經做過一次決定',paragraphs:[
        '在 T87，HJ 跟 3bet 以後會拿一部分頂對先打很大。輪到 BTN 時，這些牌的比重已經下降，J♠️9♠️ 這類先過的順子卻都還在。底對面對過牌有接近六成的勝率，跟底對主動下注會遇到什麼牌，是不同的問題。',
        '翻前如果平跟，底池 6.7bb。K❤️7❤️ 在 T87 上也只有 4% 會打。換到 765，平跟那條路打到約 44%，3bet pot更是直接打滿。兩條路都傾向增加下注，增加的幅度卻跟後手能剩多少有關。',
        '這個例子有兩層限制。BTN 面對 HJ 開池本來就很少加到 6.3bb，同花 K7 又只有約 12.2% 分到這個尺寸。另外，兩張翻牌的點數跟花色都變了。接下來得在同一張 765 上再換一次手牌，才能把同花聽牌的影響看清楚。',
      ],chart:chart('HJ 過牌後，BTN 拿 K❤️7❤️ 的下注頻率',()=>[
        ...btn(ten,'Kh7h','T87'),...btn(low,'Kh7h','765')],
        '同樣一對 7，換成頂對後下注增加。3bet pot整個 BTN 在 765 其實只打 57%，比 T87 的 76% 還少，這組牌卻往相反方向走。','raise')},
      {title:'兩個接近六成，分別靠什麼贏？',paragraphs:[
        'T87 上，HJ 的 A🔷T☘️、9♠️8♠️、J♠️9♠️ 都贏 K❤️7❤️。第一手是頂對，第二手是一對 8 帶雙頭順聽牌，第三手已經成順。底對打大，這些牌不容易放掉。反而是原本就落後的兩張高牌，最有可能離開。',
        '到了 765，A🔷T☘️ 只剩兩張高牌，免費補一張 A 或 T 都能超前。9♠️8♠️ 剛好相反，現在已經是最大順。對面仍然有很強的牌，卻也多了許多暫時落後、下一張就有機會贏頂對的牌。',
        '扣掉自己的 K❤️7❤️，3bet pot HJ 過牌範圍裡，帶 A 的牌從 T87 的約 26.6% 升到 765 的約 35.2%。其中當然還有 AA 和已經成對的 A。實戰要再挑出像 AT 這種從領先變成落後、卻還保有不少機會的牌。',
      ],chart:chart('3bet pot，BTN 對 HJ 過牌範圍的攤牌勝率',()=>[
        ['T87 紅心 K7',equity(ten.raised,'Kh7h')],['765 紅心 K7',equity(low.raised,'Kh7h')],['765 梅花 K7',equity(low.raised,'Kc7c')]],
        '紅心 K7 在兩張翻牌的平均勝率近乎一樣。把 765 的兩張手牌改成梅花，頂對多了同花聽牌，才明顯拉開距離。')},
      {title:'頂對加同花聽牌，反而不必急著推',paragraphs:[
        '固定 7🔷6☘️5☘️。K❤️7❤️ 沒有紅心後門，轉牌再來一張梅花，對面的兩張梅花已經成花。K☘️7☘️ 卻在同一張轉牌做成 K high 同花。即使現在不把高牌打掉，自己也有更多機會在後面拿價值。',
        '手上兩張梅花還拿掉 K☘️Q☘️、8☘️7☘️、A☘️7☘️。HJ 過牌範圍裡有兩張梅花的牌，從約 19.2 組降到 12.5 組。但 A☘️8☘️ 還在，9☘️8☘️ 也還在。如果下注被跟注，剩下的同花聽牌有些能壓制自己，有些甚至已經是順子。',
        '再讓 HJ 也分別拿這兩手牌。沒有梅花的頂對約 56% 先打，帶同花聽牌只剩約 5%。這次兩個位置的方向一致，不過 HJ 過牌還能等 BTN 下注，BTN 過牌就一定會看見轉牌，兩個過牌的價值來源不同。',
      ],chart:chart('7🔷6☘️5☘️ 的 3bet pot，各自拿到 K7 時的下注頻率',()=>[
        ['HJ 紅心',bet(low.call,'Kh7h')],['HJ 梅花',bet(low.call,'Kc7c')],
        ['BTN 紅心',bet(low.raised,'Kh7h')],['BTN 梅花',bet(low.raised,'Kc7c')]],
        '兩個位置拿到同花聽牌都少打。對 BTN 還要多問一步，剩下那三分之二的下注，究竟用多大？','raise')},
      {title:'看得出兩手差異的地方，是還願不願意打大',paragraphs:[
        '3bet pot BTN 拿 K❤️7❤️，約 27% 打半池、41% 打整池、31% 全下。三個尺寸相對過牌都多約 0.14 到 0.15bb。實戰不確定要打多大，先記得這一手很有理由讓兩張高牌和聽牌跟注並承擔代價。',
        'K☘️7☘️ 卻只打 1.5bb 或 3.8bb，剩下約三分之一過牌。打小能保留較弱的對子和較差的同花聽牌。直接推，對方最強的順子、暗三條、高花聽牌都還可能跟注，比先過少約 1bb。這裡只知道各尺寸的 EV，實際跟注全下組合仍要看下一個決策。',
        '兩個小尺寸在這一組的 EV 也都略低於過牌，可能有求解收斂誤差。可以肯定的是，大注的代價高出許多。複盤看到「頂對有打」之前，最好翻回去看一下，當時拿的 7 是哪一張。',
      ],chart:chart('765 上 BTN 打半池或全下，相對過牌的 EV',()=>[
        ['紅心 半池',gain(low.raised,'Kh7h','R7.55')],['紅心 全下',gain(low.raised,'Kh7h','RAI')],
        ['梅花 半池',gain(low.raised,'Kc7c','R7.55')],['梅花 全下',gain(low.raised,'Kc7c','RAI')]],
        '沒同花聽牌的頂對可以靠大注爭取現在的底池。多了同花聽牌，過牌的價值升高，照樣推反而比過牌少賺一個大盲左右。',null,'bb')},
    ],
    rule:'先還原兩家翻前怎麼進來，再扣掉已經先打的牌。拿一對時，分清楚哪些更好的牌打不走、哪些落後的牌最怕被拿價值，最後用花色檢查自己願意把底池做多大。',
    transfer:'把同樣的 K☘️7☘️ 放回 T❤️8🔷7☘️，能不能跟紅心那組做相同的比較？',
    resolution:'7☘️ 已經在公共牌上，這手牌沒有機會出現。要比較花色，先選兩邊都拿得到的組合。若要單看同花聽牌的作用，固定 7🔷6☘️5☘️ 再換手牌會清楚得多。',
  }),
];
