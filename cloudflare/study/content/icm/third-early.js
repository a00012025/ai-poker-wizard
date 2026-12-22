import nodes from '../../data.js';
import panels from '../../third.json' with {type:'json'};
import tables from '../../icm.json' with {type:'json'};
import {classes,classSize,handClass,ranks} from '../../hand-classes.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {pair} from '../../pressure-pair.js';
import {comboWeight,rate} from '../../third-weights.js';

const short=[9572,9524,11588,11601],near=[9765,10246,11623,11617],even=[11594,11564];
const seats=['UTG+1','LJ','HJ'],tags=['ICM','翻前','泡沫','SB','BB','3bet'];
const ev=' GTOW EV';
const two=x=>+x.toFixed(2),pct=x=>two(100*x);
const table=t=>tables.find(v=>v.id==='t'+t);
const stage=(rounds,read)=>rounds.map(t=>{
  const {remaining,field}=table(t);
  return ['剩 '+100*remaining/field+'%',read(t)];
});
const row=(keys,read)=>keys.map(k=>[k,read(k)]);
const sb=(t,p)=>'od-'+t+'-'+p+'-SB';
const bb=(t,p)=>'fu-'+t+'-'+p+'-BB';
const back=(t,p)=>'fu-'+t+'-'+p+'-back';
const both=(rounds,read)=>rounds.flatMap(t=>read(t,'剩 '+table(t).remaining));

function study(t,p,role,focus,peer,...more){
  const isPosition=typeof peer==='string';
  const at=role==='BB'?bb:back;
  return {
    focus,thirdStudy:['third',t,p+'-'+role,focus,isPosition?'opener':'model',peer].join('/'),
    nodeIds:[...new Set([at(t,p),isPosition?at(t,peer):at(peer,p),...more.flat()])],
  };
}

function risk(t,from,to){
  const seats=nodes[panels[t].LJ].positions;
  return pct(pair(table(t),seats.indexOf(from),seats.indexOf(to)).rp);
}

const smallAction=(t,p,code,h)=>opposition(nodes[sb(t,p)],h).find(g=>g.code===code);

function showdown(rows){
  const mass=rows.reduce((s,r)=>s+r.w,0);
  return {mass,equity:mass?pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/mass):null};
}

function facing(t,p,code,h,keep=()=>true){
  const group=smallAction(t,p,code,h);
  const {mass,equity}=showdown(group.kept.filter(r=>keep(r.name)));
  return {mass:two(mass),share:pct(mass/group.weight),equity};
}

const dominated=h=>['KTs','QJs','JTs'].includes(h);
function kingJackScenarios(){
  const shoves=t=>smallAction(t,'HJ','R10','KJs').kept;
  const at160=shoves(11588),at152=shoves(11601);
  // Replace only these weights. Keep card removal and the rest of the
  // 152-player range intact, including hands that never changed price.
  const restored=[
    ...at152.filter(r=>!dominated(r.name)),
    ...shoves(9524).filter(r=>dominated(r.name)),
  ];
  return [
    ['160 人原解',showdown(at160).equity],
    ['160 人去掉 AA',showdown(at160.filter(r=>r.name!=='AA')).equity],
    ['152 人原解',showdown(at152).equity],
    ['152 人補回三手',showdown(restored).equity],
  ];
}

// Conditional on BB's cards, the opener's 2bb and SB's exact response.
// Remove the two players' shared cards, including the identical pair
// that the two per-card exclusions otherwise subtract twice.
const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));
const strong=new Set(['AA','KK','QQ','AKs','AKo']);
function eitherStrong(t,p,price,hole){
  const open=nodes[panels[t][p]],small=nodes[sb(t,p)];
  const i=open.actions.findIndex(a=>a.code==='R2'),j=small.actions.findIndex(a=>a.code===price);
  const weights=new Map(classes.map(h=>[h,[
    comboWeight(h,open.hands[h],i)/classSize(h),
    comboWeight(h,small.hands[h],j)/classSize(h),
  ]]));
  const cards=deck.filter(c=>!hole.includes(c));
  function legal(skipStrong){
    const first=new Float64Array(50),second=new Float64Array(50);
    let a=0,b=0,identical=0;
    for(let x=1;x<50;x++)for(let y=0;y<x;y++){
      const h=handClass(cards[x]+cards[y]);
      if(skipStrong&&strong.has(h))continue;
      const [l,r]=weights.get(h);
      a+=l;b+=r;identical+=l*r;
      first[x]+=l;first[y]+=l;second[x]+=r;second[y]+=r;
    }
    return a*b+identical-first.reduce((s,w,k)=>s+w*second[k],0);
  }
  return pct(1-legal(true)/legal(false));
}

export const thirdEarly=[
  {
    id:'third-early-wheel',title:'小盲推 10bb，UTG+1 為什麼留下 A5s、放掉 A9o？',
    tags:[...tags,'UTG+1','50bb','短碼','A5s','A9o','接推'],
    ...study(11601,'UTG+1','back','A5s',9572,
      short.flatMap(t=>[panels[t]['UTG+1'],sb(t,'UTG+1'),back(t,'UTG+1')])),
    intro:'千人賽，UTG+1 有全桌最多的 50bb，開到 2bb。小盲把 10bb 全推進來，大盲棄牌。剩 250 人，你拿 A9o 比拿 A5s 常跟。剩 152 人，A9o 全蓋，A5s 卻全部跟下去。',
    question:'同樣是補 8bb，越靠近泡沫，怎麼還有原本多半要棄的牌變成全跟？',
    feedback:'先看你開了多少牌，再看小盲的哪一段推牌範圍能讓 9 這張踢腳派上用場。兩件事拆開來看，才知道整體少跟的時候，哪些手牌反而可以放寬。',
    sections:[
      {title:'接推率下降，有一部分得回到開池看',paragraphs:[
        '從剩 250 人到剩 152 人，固定這八家的籌碼。UTG+1 開到 2bb 的比例從 19.94% 變成 34.86%，多開了接近十五個百分點。小盲推完、大盲棄牌後，輪到你做決定的牌也跟著變多。',
        '把這批開池的牌當分母，能留下來接推的比例一路往下。假如原本開十手、接七手，後來開十八手、仍接七手，跟注率也會從七成掉到不到四成。光看下面這張圖，還不知道某一手牌有沒有改。'
      ],chart:chart('小盲全下、大盲棄牌，UTG+1 的接推率',()=>
        stage(short,t=>rate(back(t,'UTG+1'),'C')),
        '四個階段都只看小盲推滿 10bb。剩 160 人，小盲另有 6.26% 加到 9.9bb，手上還留 0.1bb，那批牌要分開。','call')},
      {title:'四組 A5s 跟十二組 A9o 都有開',paragraphs:[
        '選這兩手來看，因為四個階段都開足了。輪到你接推時，A5s 有四組可以分配，A9o 有十二組。兩手都沒有在開池前先篩掉一部分，跟注比例可以直接前後比。',
        '剩 180 人和 160 人，兩手都全跟。只看這兩次，會以為踢腳 9 和 5 沒差。真正把它們拉開的，是最後八個人出局這段期間，小盲願意推哪些 A。'
      ],chart:chart('固定拿到這手，補 8bb 的比例',()=>both([9572,11601],(t,label)=>
        ['A5s','A9o'].map(h=>[label+' '+h,rate(back(t,'UTG+1'),'C',h)])),
        '剩 250 人，A9o 跟了近八成，跟比蓋的 EV 只差 −0.00001。這種極小差距可能來自求解精度。這裡值得追的是到了剩 152 人，兩手往不同方向走。','call')},
      {title:'A9o 想碰到哪些 A？',paragraphs:[
        '拿 A♠️9🔷，對手如果推 A8、A7，兩人一起中 A 的時候你常靠 9 贏下來。碰到另一手 A9 也有不少機會平分。把小盲的 A5 到 A9 集中起來，同花和不同花都算，先扣掉你拿走的兩張，再按每手推牌比例加權。',
        'A9o 能靠踢腳領先的機會，有不少在這一段。剩 180 人，小盲推牌裡有二十多組，剩 152 人只剩四組半。你對這批牌單挑仍有約 59% 勝率，問題在於等到他真的推，碰到它們的機會只剩約 3.7%。'
      ],chart:chart('拿 A9o 時，小盲推牌中的 A5 到 A9',()=>
        stage(short,t=>facing(t,'UTG+1','R10','A9o',h=>h[0]==='A'&&'56789'.includes(h[1])).mass),
        '跟剩 160 人比，小盲整體推牌率從 7.62% 回升到 10.75%，弱 A 卻繼續減少。用「他推得更多」推論 A9o 更能接，方向剛好會看反。','jam',' 組')},
      {title:'遇到比你大的 A，5 和 6 有什麼差？',paragraphs:[
        '剩 152 人，把小盲的 AT、AJ、AQ、AK 放在一起。不管你拿下面哪一手，扣掉那張 A 以後都還有約 47.6 組。9 在這一段也被壓住了，A5s 卻多了同花和小順子的出路。',
        '例如你拿 A♠️5♠️ 碰到 A❤️T🔷，公牌跑出 2🔷3☘️4❤️Q♠️9🔷，你用兩張底牌湊成順子。換成 A♠️6♠️ 就少一張 5。這只是一種贏法，下面把所有牌面一起算，才知道差距有多大。'
      ],chart:chart('單挑小盲推的 AT 到 AK，估計攤牌勝率',()=>row(['A4s','A5s','A6s','A9o'],h=>
        facing(11601,'UTG+1','R10',h,k=>k[0]==='A'&&'KQJT'.includes(k[1])).equity),
        'A5s 對這段比 A6s 多約 1.3 個百分點。換成只碰到 55、66，A6s 約有 42%，A5s 卻只剩 35%。哪手更好接，仍要看各段占多少。')},
      {title:'回到整個範圍，哪幾手剛好跨過跟棄邊界？',paragraphs:[
        '底池 14bb，補 8bb 分 22bb，單看籌碼約需要 36.36%。對小盲整段推牌，A5s 估計有 37.49%，A6s 約 36.80%，A9o 約 36.30%。前兩手都過了籌碼門檻，原解卻只有 A5s 全跟。',
        '這裡的勝率用每對起手牌的單挑模擬估計，沒有猜其他玩家棄了哪兩張牌。差距小到只剩零點幾個百分點，先別急著切分界。把贏、輸、平分換成獎金價值，再看跟注能比蓋牌多賺多少。'
      ],chart:chart('剩 152 人，跟注 EV 減去棄牌 EV',()=>row(['A4s','A5s','A6s','A9o','A9s'],h=>
        gap(back(11601,'UTG+1'),h,'C','F')),
        'A4s 也有小順子的機會，卻只跟約一成。A9s 保留了 9 和同花，反而有更大的跟注空間。用單一牌力特徵畫一條線，兩端都容易漏掉。',null,ev)},
      {title:'越接近泡沫，兩家都更怕輸嗎？',paragraphs:[
        '拿 A5s 跟輸了，UTG+1 從 50bb 剩 40bb。小盲推輸了卻從 10bb 變成零。兩個人冒的風險不一樣，越靠近錢圈，這個差別可能越大。',
        '把兩家單獨拿出來，比較打到全下時，考慮獎金要比只看籌碼多多少勝率才打平。這個差距叫風險溢酬。固定 50bb 和 10bb，分別從兩家的座位看這筆輸贏。'
      ],chart:chart('兩人單挑的風險溢酬，從各自的座位看',()=>both([9572,11601],(t,label)=>[
        [label+' UTG+1',risk(t,'UTG+1','SB')],[label+' 小盲',risk(t,'SB','UTG+1')],
      ]),'小盲從約 4 增到接近 20 個百分點，大碼卻從 1.87 降到 0.98。這裡可以比較壓力方向。真正這一手已經開了 2bb，還有大盲和前注留在池裡，不能把圖上的數字直接加到 36.36%。',null,' 個百分點')},
    ],
    rule:'拿中小 A 接短碼全下，先估對方會推幾組更差的 A。若那一段很薄，再看你對大 A 有沒有其他贏法，最後用自己輸了還剩多少籌碼判斷能不能接邊界牌。',
    transfer:'剩 250 人，A5s 對小盲的估計勝率約 37.98%，比剩 152 人還高，為什麼當時反而少接？',
    resolution:'前一次的單挑勝率雖高一點，輸掉這筆籌碼的相對代價也較高。跟比棄的 EV 略低，差距只有 0.00117。後一次勝率稍降，跟注卻已經有正的優勢。兩次都拿 36.36% 當唯一標準，看不出這個差別。',
  },
  {
    id:'third-early-king',title:'小盲連 AA 都不推，HJ 的 KJs 怎麼反而接不住？',
    tags:[...tags,'HJ','25bb','10bb','KJs','KQs','支配','接推'],
    ...study(11601,'HJ','back','KJs',11588,
      short.flatMap(t=>[panels[t].HJ,sb(t,'HJ'),back(t,'HJ')]),'fu-11588-HJ-R9.9-back'),
    intro:'同一桌把開池位置換到 HJ。你有 25bb，拿 KJs 開到 2bb。小盲有 10bb，推了，大盲棄牌。剩 160 人還幾乎全跟的 KJs，剩 152 人卻全蓋。偏偏小盲這時會把 AA 留著小加注。',
    question:'如果已經排除小盲手上有 AA，還會有哪些牌讓 KJs 很難接？',
    feedback:'拿 KJs 常想看到的情況，是兩人一起中一對，對手的踢腳剛好比你小。先把這些對局找出來，再跟情況反過來、你被對方壓住的組數比一比。',
    sections:[
      {title:'同樣補 8bb，先確認分界在哪裡',paragraphs:[
        'HJ 拿 KJs，四個階段都有約四組開到 2bb。小盲全下後底池 14bb，你補 8bb 就能攤牌，輸了剩 15bb。離泡沫還遠的兩次，KJs 都全跟。剩 160 人，雖然仍跟了 99.99%，跟棄的差距已經很小。',
        '下圖每一列都在當下的同一手牌裡，把跟注的期望值減掉棄牌。正值代表這一手適合接。不同賽事階段的獎金價值會變，先看正負和哪一次已經很接近零。'
      ],chart:chart('HJ 拿 KJs 接小盲 10bb，跟注減棄牌',()=>
        stage(short,t=>gap(back(t,'HJ'),'KJs','C','F')),
        '到剩 152 人，先前的小幅正值轉負了。這段期間 HJ 對小盲的風險溢酬反而從約 3.26 降到 2.14 個百分點。要解釋這個變化，還得看小盲改推了哪些牌。',null,ev)},
      {title:'AA 去哪裡了？',paragraphs:[
        '剩 250 人，面對 HJ 開池，小盲幾乎把六組 AA 都推進去。剩 160 人，他可以加到 4bb、9.9bb 或推滿 10bb，真正直接全下的 AA 已不足兩組。剩 152 人，AA 約 99.99% 加到 4bb，推牌這一欄完全看不到它。',
        '這時拿 KJs 看見他推，的確可以少擔心一種很難打贏的牌。可是小盲同時也在減少其他全下，整體推牌率從剩 250 人的 17.05% 降到剩 152 人的 10.10%。消失的牌還有很多。'
      ],chart:chart('小盲拿 AA 直接推到 10bb 的組數',()=>
        stage(short,t=>handCombos(sb(t,'HJ'),'AA','R10')),
        '剩 160 人，小盲加到 9.9bb 和推滿 10bb 分別占 6.88% 和 7.07%。若把兩種都算全下，會多放進另一批 AA，還會把 HJ 的最後一個選項看漏。','jam',' 組')},
      {title:'少了哪些本來會付錢給 KJs 的牌？',paragraphs:[
        '先想像你拿 K♠️J♠️。對手拿 K❤️T❤️，兩個人都中 K，你的 J 領先他的 T。對方若拿 Q❤️J❤️ 或 J☘️T☘️，兩人一起中 J，你也有比較大的踢腳。這類兩手共用一個點數、另一個點數由你領先的對局，通常稱為支配。',
        '取小盲的同花 KTs、QJs、JTs 來算。你各擋掉一組黑桃，三手合計最多九組。用剩下每組實際推牌的比例加權，剩 180 人幾乎全在，剩 152 人連四分之一組都不到。'
      ],chart:chart('拿 KJs，小盲推的 KTs、QJs、JTs 合計',()=>
        stage(short,t=>facing(t,'HJ','R10','KJs',dominated).mass),
        '這三手若真的推，KJs 對它們單挑約有七成勝率。少掉近九組這樣的牌，會抵銷一部分少碰到 AA 的好處。','jam',' 組')},
      {title:'有些壓住 KJs 的牌仍然推滿',paragraphs:[
        '反過來看 AK、AJ 和 KQ。對 AK、KQ 一起中 K，你的 J 會輸給 A 或 Q。對 AJ 一起中 J，你的 K 還是輸給 A。',
        '把這三類的同花跟不同花都算進去，固定你拿 KJs。剩 250 人，小盲推了約 36 組。剩 152 人還有 35.32 組。這批牌幾乎原封不動，其他牌退出後，它們在全下範圍裡自然變得更常見。'
      ],chart:chart('小盲推牌中，AK、AJ、KQ 合計占比',()=>
        stage(short,t=>facing(t,'HJ','R10','KJs',h=>['AK','AJ','KQ'].includes(h.slice(0,2))).share),
        'KJs 對這三類只有約三成攤牌勝率。把其餘推牌一起加回來，KJs 的估計勝率從約 42.01% 降到 38.54%。光是移走 AA，推不出這個方向。')},
      {title:'踢腳從 J 換成 Q，KQ 這一段先翻過來',paragraphs:[
        '剩 152 人，HJ 拿 KQs 仍然全跟。把小盲的 KQ 單獨抽出來，拿 KJs 時還有三張 K 乘四張 Q，共十二組能推。自己改拿 KQs 後，只剩三乘三，九組。',
        '更重要的是，碰到這九組時雙方點數一樣，對手拿不同花，你還多了同花的機會。原本被壓制的對局，變成常常平分又略占優勢。這個改變和單純少撞三組是分開的。'
      ],chart:chart('剩 152 人，只對小盲推的 KQ 攤牌',()=>
        row(['KJs','KQs'],h=>facing(11601,'HJ','R10',h,k=>k.startsWith('KQ')).equity),
        '回到完整推牌範圍，KQs 約有 41.91%，接比棄多 0.19011 的原解 EV。若實戰對方不拿 KQo 推，這張圖對兩手差距的解釋力就會變小。')},
      {title:'少撞 AA 和少遇到弱踢腳，哪個影響比較大？',paragraphs:[
        '固定拿 KJs。先回到剩 160 人，假設小盲把還會推的 1.71 組 AA 全部改成小加，其餘牌照舊。把少掉的組數從分母扣掉，再算一次，攤牌勝率只多約半個百分點。',
        '接著換到剩 152 人。小盲本來就不推 AA，這次只把 KTs、QJs、JTs 改成剩 180 人時的推牌頻率。原本還有的那一點 QJs 要先拿掉，否則會重複算到。'
      ],chart:chart('只改小盲的推牌組成，KJs 的估計攤牌勝率',kingJackScenarios,
        '第二次增加約 2.2 個百分點。實戰遇到喜歡拿同花大牌推的短碼，先問他的範圍到 KTs 還是只到 KQs。這個試算固定其他手牌，沒有重算對手調整後的跟注 EV。')},
    ],
    rule:'看到短碼把大牌留著小加注，再多問一步。他還會不會用你支配的牌全下？如果弱 K、弱 J 先退掉，拿 KJs 看見全下時，不能因為少撞 AA 就跟得更寬。',
    transfer:'剩 160 人，小盲只加到 9.9bb，換你拿 KJs，直接跟就好嗎？',
    resolution:'這條線 HJ 約 94.3% 會補到 10bb，約 5% 平跟，兩者 EV 只差 0.00003。對手還有 0.1bb，你才有機會再加。若對方已經推滿，就只剩跟或蓋。這兩種牌局可以一起學，統計時得分開。',
  },
  {
    id:'third-early-queen',title:'小盲推 10bb，大盲拿 AQo，為什麼反而比較敢對前位推？',
    tags:[...tags,'UTG+1','LJ','HJ','15bb','AQo','隔離','邊池','阻擋'],
    ...study(11601,'HJ','BB','AQo','UTG+1',
      [9572,11601].flatMap(t=>seats.flatMap(p=>[panels[t][p],sb(t,p),bb(t,p)])),
      seats.map(p=>back(11601,p)),[9524,11588].flatMap(t=>[sb(t,'HJ'),bb(t,'HJ')]),
      'fu-11588-HJ-R9.9-BB'),
    intro:'千人賽剩 152 人。你在大盲有 15bb，前面一家開到 2bb，小盲直接推 10bb，輪到你拿 A♠️Q🔷。開池的是 UTG+1，原解八成多會推回去。往後移兩個位置才開池，遇到 HJ 卻只推一成多。',
    question:'平常越晚開池的範圍越寬，怎麼這次反而更難隔離小盲？',
    feedback:'先把兩家的碼量放回桌上。這裡的 UTG+1 有 50bb，LJ 有 35bb，HJ 剩 25bb。誰有本錢多開，和誰後面剩比較少人，這次指向不同方向。',
    sections:[
      {title:'大盲拿 15bb 推，什麼時候才會賠掉全部？',paragraphs:[
        '小盲推完，池裡有 14bb。這份解大盲只能棄牌或推到 15bb。開池者如果蓋掉，你多推的 5bb 會退回來。扣掉已經放的 1bb，等於再付 9bb 去分 23bb，輸了還有 5bb。',
        '開池者如果也跟，主池三家各放 10bb，加 1bb 前注共 31bb。你和開池者各多放的 5bb 另成 10bb 邊池，只有你們兩個能分。即使小盲贏走主池，只要你打贏開池者，還能拿回邊池。只有連邊池都輸掉，才會出局。'
      ],chart:chart('剩 152 人，面對不同開池者，大盲 AQo 推到 15bb',()=>
        row(seats,p=>rate(bb(11601,p),'R15','AQo')),
        '三個開池者都能讓大盲出局，小盲做不到。判斷要不要推，除了問 AQo 能不能贏小盲，還得看原開池者手裡可能剩什麼。','jam')},
      {title:'前位多開了十五個百分點，後位只多了五個',paragraphs:[
        '回到剩 250 人，保留每個座位原來的碼量。UTG+1 開到 2bb 的範圍最窄，LJ 居中，HJ 最寬。此時不管誰開，大盲面對小盲這個推牌，AQo 三次都推回去。',
        '到了剩 152 人，UTG+1 已經可以用超過三分之一的牌開到 2bb，LJ 開 31.49%，HJ 卻不到三成。大碼在前位也能施壓。HJ 雖然少了兩家需要通過，卻還要面對後面 40bb 的 CO。'
      ],chart:chart('同一桌，兩個位置開到 2bb 的比例',()=>
        both([9572,11601],(t,label)=>['UTG+1','HJ'].map(p=>[label+' '+p,rate(panels[t][p],'R2')])),
        '剩 152 人，小盲對這兩家的推牌率也分別是 10.75% 和 10.10%。後面才開池的 HJ，這一次小盲連對他回推的範圍也比較窄。','raise')},
      {title:'兩家一起算，至少一家有 QQ 以上或 AK 的機會多大？',paragraphs:[
        '手上有一張 A 和一張 Q，AA 跟 QQ 各剩三組，KK 還有六組，AK 剩十二組。合計二十四組。剩 152 人，三個位置都拿這些牌開到 2bb，但放進各自開池的牌裡，占比是 6.21%、6.94%、7.77%。範圍越窄，同樣二十四組越常出現。',
        '再加上小盲，不能把兩家的百分比直接相加。固定大盲拿 A♠️Q🔷，從另外五十張裡分別配給兩家，移除彼此撞牌的搭配。每種配法乘上開池率和小盲推牌率，再看至少一家有這批強牌的權重占多少。',
        '這個試算只還原兩個有進池動作的人，沒從中間玩家的棄牌反推暗牌。選 QQ 以上和 AK 是為了追蹤 AQo 最怕碰到的一批牌，並沒有假設拿到它們一定會接大盲的推。'
      ],chart:chart('大盲拿 AQo，至少一家有 QQ 以上或 AK 的估計比例',()=>
        both([9572,11601],(t,label)=>['UTG+1','HJ'].map(p=>[label+' '+p,eitherStrong(t,p,'R10','AsQd')])),
        '剩 250 人，遇到前位比較容易碰到這批強牌。剩 152 人順序反過來，中間的 LJ 約 23.78%。兩家的牌一起換，不能把差異全部歸給開池位置。',null,'%',2)},
      {title:'推牌率差了七十多個百分點，EV 也差很多嗎？',paragraphs:[
        '大盲拿 AQo 對這三個位置的全下頻率差了一大截。若改看推和棄各自的期望值，三次都非常接近。對 HJ 推只多 0.00010，幾乎無法靠這個數字分出好壞。',
        '換兩手相鄰的牌來定位。AQs 對三家推都比棄多約 0.20 的原解 EV。少一級踢腳拿 AJs，三次都低了 0.25 以上。AQo 卡在這兩手中間，對組成的微小差別也容易出現不同的混合比例。'
      ],chart:chart('剩 152 人，大盲 AQo 推牌 EV 減棄牌 EV',()=>
        row(seats,p=>gap(bb(11601,p),'AQo','R15','F')),
        '三次差距都不到 0.003，求解誤差也可能影響頻率。實戰較穩定的分界是 AQs 願意推、AJs 願意蓋，AQo 再看兩家範圍。',null,ev)},
      {title:'如果大盲棄牌，換開池者付錢呢？',paragraphs:[
        '大盲真的蓋掉後，三家原開池者都只需要補 8bb，打贏小盲就拿走 22bb。UTG+1 如果輸了還有 40bb，HJ 剩 15bb。換成 QJs 看他們各自能承受多大的接推範圍。',
        '這裡有一個看牌譜時容易犯的錯。原開池者拿 QJs 敢接小盲的 10bb，不能據此說他也會接大盲的 15bb。後者還要對付第二家，付的價錢和能分到的底池都變了。'
      ],chart:chart('大盲棄牌後，原開池者拿 QJs 接小盲',()=>
        row(seats,p=>rate(back(11601,p),'C','QJs')),
        'UTG+1 全跟，LJ 只跟一點，HJ 全棄。即使已經確定只要單挑，三家的跟棄分界也不相同。','call')},
      {title:'只看小盲，AQo 其實一直有五成以上',paragraphs:[
        '固定 HJ 開到 2bb，先假設他一定會棄牌。拿 AQo，對小盲整段推滿 10bb 的牌，四個階段都高過單挑所需的籌碼勝率。只算有對手能跟到的部分，你再付 9bb，底池最後是 23bb，門檻約 39.13%。',
        '可是 HJ 根本還沒蓋。假設他也跟，你推的 15bb 就都算數了。小盲贏主池、你贏邊池，能拿回 10bb。對照現在蓋牌能保留的 14bb，連這個結果都少了 4bb。'
      ],chart:chart('HJ 開池，AQo 只對小盲推滿 10bb 的估計勝率',()=>
        stage(short,t=>facing(t,'HJ','R10','AQo').equity),
        '從 55% 降到約 52%，單挑依然有利。現在回想剩 152 人只推 12.11%，就知道不能拿對小盲的勝率去回答有兩家對手的問題。')},
      {title:'同樣幾乎全推，為什麼連最後的 0.1bb 都要分開？',paragraphs:[
        '退回剩 160 人。面對 HJ 開池，小盲可以加到 9.9bb，也可以推滿 10bb。大盲拿 AQo 遇到兩個價格都約 99.7% 推到 15bb，推比蓋多的 EV 卻分別是 0.14182 和 0.03433。',
        '9.9bb 那一邊留了較多 ATo。兩家一起中 A，你的 Q 比 T 大。10bb 那一邊則有較多 AK，現在你的 Q 反而吃虧。扣掉自己手上的 A 和 Q，按小盲選各個價格的頻率算組數。'
      ],chart:chart('大盲拿 AQo，小盲用了幾組 AK 和 ATo？',()=>['AK','ATo'].flatMap(hand=>
        ['9.9','10'].map(price=>[hand+' · '+price+'bb',
          facing(11588,'HJ','R'+price,'AQo',h=>h.startsWith(hand)).mass])),
        '只看攤牌，AQo 對兩段分別約 54.66% 和 53.23%。小盲留 0.1bb 時也還能對你的全下做決定。這兩類牌能說明範圍組成的差別，解釋不了所有的 EV 差距。',['raise','jam','raise','jam'],' 組')},
    ],
    rule:'短碼推在中間，先把多推出去的部分分成可能退回的錢和真的要打的邊池。再檢查前位大碼是不是已經比後位開得更寬，最後才決定邊界牌值不值得隔離。',
    transfer:'回到剩 152 人，小盲推滿 10bb。把 AQo 換成口袋對，也需要記三套不同的推牌率嗎？',
    resolution:'這桌剩 152 人，TT 對三家都推，99 都蓋。先圈出這些穩定的牌，再把時間留給 AQo 這種一換開池者就有明顯差異的組合。',
  },
  {
    id:'third-early-double',title:'KQs 在兩個位置都少推了，為什麼大盲蓋、LJ 卻平跟？',
    tags:[...tags,'LJ','UTG+1','HJ','等碼','30bb','KQs','平跟','4bet'],
    ...study(11564,'LJ','back','KQs',11594,
      even.flatMap(t=>[panels[t].LJ,sb(t,'LJ'),bb(t,'LJ')]),[9648,10237].map(t=>back(t,'LJ')),
      ['UTG+1','HJ'].flatMap(p=>[sb(11564,p),bb(11564,p),back(11564,p)])),
    intro:'八家都是 30bb，LJ 開到 2bb，小盲再加到 7bb。千人賽從剩 160 人打到剩 152 人，籌碼分布先固定。這手有兩個地方可以拿 KQs 推，兩邊的頻率都從接近全推掉到只剩約 5%。',
    question:'兩個位置都少推了九成左右，哪個位置真的放棄這手牌？',
    feedback:'第一次把 KQs 發給大盲，LJ 還沒表態。第二次讓大盲蓋掉，改成 LJ 拿 KQs。拿的是同一種手牌，卻面對不同的對手和不同的選擇。',
    sections:[
      {title:'先把兩次全下放在同一張圖上',paragraphs:[
        '小盲加完，池裡有 11bb。你在大盲推到 30bb，要多放 29bb，同時讓兩家選擇要不要接。如果大盲已經棄牌，換 LJ 把籌碼推進去，只需多放 28bb，剩小盲一家能跟。',
        '兩個位置各自能拿到四組 KQs。以下只看小盲加到 7bb，直接推滿 30bb 的牌先分開。再往前回到剩 250 人或 180 人，這桌的非全下加注尺寸會換掉，這次只取同價的最後兩站。'
      ],chart:chart('拿 KQs 推到 30bb 的比例',()=>both(even,(t,label)=>[
        [label+' BB',rate(bb(t,'LJ'),'R30','KQs')],[label+' LJ',rate(back(t,'LJ'),'R30','KQs')],
      ]),'只看推牌率，會覺得兩人的調整幾乎一樣。要知道這手還能不能玩，接下來要找被挪走的那九成去了哪裡。','jam')},
      {title:'大盲少了一個選項，LJ 卻能跟完關門',paragraphs:[
        '這份解給大盲的選項有棄牌、加到 14bb 和全下。沒有平跟。這是這棵策略樹的設定，實戰規則仍然允許跟注。就算你想跟，還得考慮 LJ 可能再加，付一次錢未必看得到翻牌。',
        'LJ 面前的情況簡單一些。大盲棄牌以後，跟 5bb 就確定可以單挑，翻牌底池 16bb，雙方各剩 23bb，而且小盲要先行動。KQs 可以中頂對，也能用同花、順子聽牌繼續打。'
      ],chart:chart('剩 152 人，KQs 最常改採的打法',()=>[
        ['大盲棄牌',rate(bb(11564,'LJ'),'F','KQs')],['LJ 平跟',rate(back(11564,'LJ'),'C','KQs')],
      ],'大盲連加到 14bb 都沒選，LJ 一組也沒蓋。若你練的是大盲可以平跟的另一套解，這份 94.63% 棄牌率就不能照搬。',['fold','call'])},
      {title:'是不是因為兩家都多了大牌？',paragraphs:[
        '拿 K♠️Q♠️，兩家各自可能有的 KK、QQ 都從六組減到三組，AK 從十六組減到十二組。AA 完全沒擋住。現在要看這些牌實際拿來開 2bb、加 7bb 的比例有沒有增加。',
        '以小盲為例，扣掉大盲的 KQs，願意加到 7bb 的 QQ 從三組降到約 1.64 組，AKo 也從約 5.70 降到 4.65 組。反而是 AQo 從 3.06 增到 4.48 組。只數 QQ 以上和 AK 會漏掉能壓制 KQs 的 AQ。',
        '把 LJ 的開池也算進來，兩家每種實體底牌搭配都按各自採取這個行動的比例加權，刪掉跟 K♠️Q♠️ 或彼此撞牌的組合。先用 QQ 以上和 AK 檢查「大牌變多」這個猜測。'
      ],chart:chart('大盲拿 KQs，至少一家有 QQ 以上或 AK 的估計比例',()=>
        both(even,(t,label)=>[[label+' 人',eitherStrong(t,'LJ','R7','KsQs')]]),
        '這一段強牌的占比幾乎沒動，還略低一些。試算未重建其他人的棄牌，也沒有把這些牌都當成會接推。要解釋大盲少推，單看撞大牌的機會不夠。',null,'%',2)},
      {title:'同一個推牌，分別要跟什麼行動比較？',paragraphs:[
        '大盲拿 KQs，剩 152 人推比棄少 0.01086，加到 14bb 比棄少 0.03915。棄牌就能保住沒放進去的 29bb。原解還推了一點，這種接近分界的小比例容易受收斂精度影響。',
        'LJ 的推牌跟棄牌比，其實還多 0.12753。問題在於平跟比棄多 0.15693。把兩個能繼續玩的選項直接相減，才看到全下少了 0.02940。'
      ],chart:chart('KQs 全下的 EV，大盲扣棄牌、LJ 扣平跟',()=>both(even,(t,label)=>[
        [label+' BB',gap(bb(t,'LJ'),'KQs','R30','F')],[label+' LJ',gap(back(t,'LJ'),'KQs','R30','C')],
      ]),'只跟棄牌比，會以為 LJ 的推牌一直都夠好。實戰能花 5bb 看翻牌，又能在後面行動，這個選項本身就有價值。',null,ev)},
      {title:'再晚一位開池，結論還成立嗎？',paragraphs:[
        '剩 152 人，仍然是八家 30bb，仍然是開到 2bb、小盲加到 7bb、大盲蓋掉。開池者從 LJ 換成 HJ，KQs 對小盲這一段的單挑攤牌勝率，從約 43.44% 變成 46.31%。這裡估的是面對整段加注，推了被跟要另算。',
        '原解這次多半又推了。可是 HJ 推比平跟只多 0.00176。這種手牌就算把出現次數最多的動作抓出來，也容易高估選擇平跟的代價。'
      ],chart:chart('剩 152 人，大盲棄牌後，各家拿 KQs 推牌',()=>
        row(seats,p=>rate(back(11564,p),'R30','KQs')),
        '換成 HJ 開池，連大盲拿 KQs 推的比例也回到 99.82%。這桌的風險溢酬各位置一樣，換了對手範圍，邊界還是會移動。','jam')},
      {title:'同樣擋到 AK、AQ，KQo 也能拿去平跟嗎？',paragraphs:[
        '把小盲加注的價格放回來看。LJ 已經開到 2bb，剩 250 人要再補 4.5bb，剩 180 人補 4bb，最後兩次各補 5bb。KQs 平跟相對棄牌的 EV，四次都有明顯的正值。',
        '換成 K♠️Q🔷，對方的 AK、AQ 各剩十二組，跟拿 K♠️Q♠️ 一樣。可是翻牌若有兩張黑桃，前一手得轉牌、河牌都再發黑桃才湊得成同花。後一手只要再來一張。'
      ],chart:chart('大盲蓋，LJ 平跟比棄牌多多少 EV？',()=>both([9648,11564],(t,label)=>
        ['KQs','KQo'].map(h=>[label+' '+h,gap(back(t,'LJ'),h,'C','F')])),
        '拿 KQo，剩 250 人已經接近打平，剩 152 人甚至是負值。兩列的價格、小盲範圍和獎金壓力都有變。每次先在同一桌比較兩手，才看得出同花多留了多少空間。',null,ev)},
    ],
    rule:'遇到再加注，先找自己能保留多少籌碼看翻牌、還有誰能再加。能平跟關門的座位，全下要贏過平跟才值得優先考慮。',
    transfer:'剩 152 人，LJ 的 KQo 連平跟都不划算。還有沒有機會拿去推，逼走原本能贏你的牌？',
    resolution:'KQo 推比蓋少 0.09932，平跟比蓋少 0.01548。原解約 98.82% 棄牌，剩下加到 14bb。能讓對手先棄牌的好處，還不夠彌補被接時的代價。',
  },
  {
    id:'third-early-sixes',title:'LJ 開池、小盲加到 7bb，為什麼大盲會推 66 卻蓋 JJ？',
    tags:[...tags,'非等碼','LJ','34bb','66','JJ','QQ','冷四注','阻擋'],
    ...study(11617,'LJ','BB','66',9765,
      near.flatMap(t=>[panels[t].LJ,sb(t,'LJ'),bb(t,'LJ')])),
    intro:'這桌有三個人還握著牌。LJ 有 28bb，開到 2bb。小盲有 36bb，再加到 7bb。你在大盲有 34bb。千人賽剩 152 人，拿 66 的時候原解八成會推，JJ 反而九成蓋掉。',
    question:'如果 JJ 對小盲整段加注範圍比較有勝算，推回去怎麼還會輸給 66？',
    feedback:'全下希望哪些牌蓋掉，真的有人接的時候又可能遇到誰？有些牌留在小盲的加注範圍裡，對你推牌很有幫助。JJ 剛好會拿走其中一半。',
    sections:[
      {title:'同一桌往前看，原本是 JJ 在推',paragraphs:[
        '八家從 22bb 到 38bb，小盲是桌上第二大碼，大盲緊接在後。固定這個分布，四次都看 LJ 開到 2bb、小盲加到 7bb，輪到尚未自願投入籌碼的大盲。這份解能選棄牌、加到 14bb 或推到 34bb。',
        '剩 250 人，JJ 幾乎全推，66 幾乎不推。剩 180 人，兩手分別只剩約 9% 和 7% 推。到剩 160 人，JJ 已經不推，66 卻提高到約 26%。'
      ],chart:chart('大盲拿到這手，推到 34bb 的比例',()=>both([9765,11617],(t,label)=>
        ['66','JJ'].map(h=>[label+' '+h,rate(bb(t,'LJ'),'R34',h)])),
        '剩 152 人，大盲全部的牌合起來只推 2.77%。其中 66 的六組乘上八成，約有 4.81 組。不能把它的高頻率套給相鄰的小對子。','jam')},
      {title:'兩家都有可能接，只有一家能讓你出局',paragraphs:[
        '如果 LJ 棄牌、小盲接，兩家各放 34bb，加上 LJ 留下的 2bb 和 1bb 前注，底池 71bb。小盲贏了，你出局。反過來，若只有 LJ 跟，退回來的 6bb 你還留著，兩家各放 28bb，加小盲的 7bb 和前注，底池 64bb。',
        '這兩個情況還沒算兩家都接。用大盲對各家的風險溢酬看相對代價，愈靠近泡沫，對小盲輸掉一池的風險變重，對 LJ 卻往另一個方向走。'
      ],chart:chart('從大盲看，分別對上兩家的風險溢酬',()=>both([9765,11617],(t,label)=>
        ['SB','LJ'].map(p=>[label+' '+p,risk(t,'BB',p)])),
        '這是大盲對兩位不同對手的單挑參考值。不能加起來當三人底池門檻，也不能只用小盲那一列，替大盲所有手牌決定要縮多少。')},
      {title:'真把小盲的加注全部拿去攤牌，JJ 還是贏',paragraphs:[
        '剩 152 人，把小盲所有願意加到 7bb 的牌都保留，扣掉大盲手上的兩張，假設兩家直接攤牌。這裡 66 約有 53%，JJ 接近 59%。照你對牌力的直覺排，完全沒有問題。',
        '可是小盲加到 7bb 之後，還要再付 27bb 才能跟大盲打滿。當中有些牌只適合用來對 LJ 施壓。若一路把這些牌也帶去算被跟的勝率，會把 JJ 打得特別好的對局留太多。'
      ],chart:chart('只對小盲整段加注範圍，估計攤牌勝率',()=>
        row(['55','66','JJ','QQ'],h=>facing(11617,'LJ','R7',h).equity),
        '把範圍暫時縮到 QQ 以上和 AK，66 只剩約 35.89%，JJ 約 36.21%。這是挑一段強牌做比較，實際接推範圍還要看兩家接下來的選擇。')},
      {title:'兩張 J 把哪些願意先加、卻難接推的牌擋掉了？',paragraphs:[
        '小盲會用約 8.4 組 KJo 和 6.0 組 QJo 加到 7bb。大盲拿 66，這兩批都還在。換成 J♠️J🔷，小盲只能用 J❤️ 和 J☘️ 配不同花的 K 或 Q，兩批各少一半。',
        '這些牌遇到大盲推 34bb，很怕撞上 AK、AQ 或高對子。假如它們多數會蓋，大盲希望小盲多拿到它們，才能較常直接收走底池。JJ 先把這些機會刪掉一部分，同時一組 AA、KK、QQ、AK 都沒有擋住。'
      ],chart:chart('扣掉大盲手牌後，小盲加注的 KJo 與 QJo',()=>
        row(['66','JJ'],h=>facing(11617,'LJ','R7',h,k=>['KJo','QJo'].includes(k)).mass),
        '若實戰小盲連 KJo、QJo 都會接推，JJ 反而能保留對這段約 67.5% 的勝率。阻擋牌的好壞要連著對方下一個決定看。','raise',' 組')},
      {title:'把還沒回應的 LJ 算進來',paragraphs:[
        'LJ 還握著開池的牌。固定你的一組底牌，例如 6♠️6🔷，讓 LJ 和小盲從其餘五十張裡各拿兩張。只留彼此不撞牌的配法，乘上 LJ 開 2bb 和小盲加 7bb 的各自頻率。',
        '用其中至少一家有 QQ 以上或 AK 的占比，檢查大盲推牌時可能碰上多少強牌。這個估計沒重建其他人蓋掉的底牌，也沒有預設這些牌全接。'
      ],chart:chart('至少一家有 QQ 以上或 AK 的估計比例',()=>
        row(['55','66','JJ','QQ'],h=>eitherStrong(11617,'LJ','R7',h[0]+'s'+h[1]+'d')),
        'JJ 在四手裡最高。換成 QQ，光對手的 QQ 就從六種配法縮到一種。再看 55 和 66，撞強牌的比例很接近，還得回到原解分辨。')},
      {title:'把 55 放回來，檢查這條規律能用多遠',paragraphs:[
        '大盲拿 55 全蓋，66 雖然常推，推比蓋只多 0.00337。兩手都留住了對方的 KJo 和 QJo，單憑這一點，解釋不了為什麼分界剛好落在這裡。',
        'JJ 推比棄少 0.09016，還有約一成改加到 14bb。QQ 則推和小加注都明顯優於棄牌。比起背出 66 要推八成，這些方向更能拿來檢查自己的實戰決定。'
      ],chart:chart('剩 152 人，大盲全下 EV 減棄牌 EV',()=>
        row(['55','66','JJ','QQ'],h=>gap(bb(11617,'LJ'),h,'R34','F')),
        '66 的優勢很薄。如果小盲少拿不同花的大牌做小加注，或者兩家更願意接，這一點好處很可能就不見了。',null,ev)},
      {title:'66 從推四分之一變成推八成，值得大幅調整嗎？',paragraphs:[
        '把 66 單獨拉出來，從剩 250 人到剩 152 人，推牌率依序約 0.25%、7%、26%、80%。這手如果真的是越靠近泡沫越適合推，推比蓋多賺的 EV 有沒有一起拉開？',
        '比較四次，前兩次原解的推牌 EV 都低於棄牌。後兩次雖然高於棄牌，差距都不到 0.004。尤其最後八個人出局，比例多了五十多個百分點，兩次卻都還在推和蓋的分界附近。'
      ],chart:chart('大盲拿 66 推到 34bb，推牌 EV 減棄牌 EV',()=>
        stage(near,t=>gap(bb(t,'LJ'),'66','R34','F')),
        '這種混合比例可能受收斂影響。實戰如果小盲很少拿 KJo、QJo 加到 7bb，連你期待他棄掉的牌都少了，照抄八成的理由就更薄弱。',null,ev)},
    ],
    rule:'冷四注全下前，分開看誰能讓你出局、你的牌拿走了誰的棄牌，以及真碰到強牌時還剩幾成勝率。只看對整段加注範圍的勝率，最容易把這一手排錯。',
    transfer:'大盲自己手上有 JJ，至少也能擋掉對手的 JJ，這不算嗎？',
    resolution:'算。對方的 JJ 從六組縮成一組，這也是刻意把圖表的強牌定在 QQ 以上時，必須記住的限制。要知道所有影響合在一起怎麼選，仍要看同一節點推、加到 14bb 和棄牌的 EV。',
  },
  {
    id:'third-early-ten',title:'LJ 的 ATs 對小盲有 54% 勝率，為什麼從常推改成常蓋？',
    tags:[...tags,'LJ','非等碼','28bb','ATs','AJs','KQs','4bet','風險溢酬'],
    ...study(11623,'LJ','back','ATs',10246,
      near.flatMap(t=>[panels[t].LJ,sb(t,'LJ'),back(t,'LJ')])),
    intro:'LJ 有 28bb，拿 ATs 開到 2bb。小盲有 36bb，加到 7bb，34bb 的大盲這次棄牌。剩 180 人，LJ 幾乎九成都會推回去。打到剩 160 人，變成幾乎九成都棄牌。',
    question:'如果小盲加注的牌裡，自己能壓住的弱 A 還很多，為什麼現在反而要放掉 ATs？',
    feedback:'這手有三個容易混在一起的數字。第一個是你對小盲加注範圍的勝率。第二個是你推了以後，他有多少牌願意付錢。第三個才是他真的付了，你還剩多少勝率。',
    sections:[
      {title:'被移走的全下，有多少改成跟注？',paragraphs:[
        '先固定這桌的碼量。四次的價錢相同，LJ 都能蓋、補 5bb、加到 14bb 或推到 28bb，ATs 也都開了約四組。從剩 250 人到 180 人，推牌率先提高了五十多個百分點。',
        '剩 180 人，平跟約 6.59%。剩 160 人，平跟只升到 7.57%，加到 14bb 的比例還降到零。消失的全下幾乎都去了棄牌，連便宜看翻牌都很少選。'
      ],chart:chart('同一手 ATs，LJ 推到 28bb 的比例',()=>
        stage(near,t=>rate(back(t,'LJ'),'R28','ATs')),
        'LJ 整個範圍面對這次加注，剩 180 人和 160 人各推 30.97% 和 30.68%。只追總頻率，很難察覺 ATs 幾乎退出。','jam')},
      {title:'小盲加注的牌，反而更好打了',paragraphs:[
        '假設小盲所有加到 7bb 的牌都得和你攤牌。扣掉你手上的 A 和 T，把每組牌的單挑勝率按加注組數加權，ATs 從不到五成，升到超過五成四。',
        '實際打牌沒有免費看到五張公牌這個選項。平跟之後池裡 16bb，LJ 剩 21bb，還要面對後續下注。推到 28bb 則要把剩下的 26bb 一次放進去，小盲可以重新篩選要跟哪一段。'
      ],chart:chart('ATs 對小盲全部 7bb 加注牌的估計攤牌勝率',()=>
        stage(near,t=>facing(t,'LJ','R7','ATs').equity),
        '從剩 180 人到 160 人，這個數字又升了近兩個百分點。想知道為什麼會和推牌率走反方向，得先找出勝率是跟哪些牌賺來的。')},
      {title:'最想遇到的牌，推了未必留得住',paragraphs:[
        '取小盲的 A3o、A4o、A5o、A6o。你拿 A♠️T♠️，每手不同花 A 都少了三種配法。扣完再依頻率加權，從剩 250 人到 180 人，四手合計從不到四組增到約十六組。剩 160 人，這一段幾乎沒少。',
        '剩 160 人，ATs 對這批牌有約 72% 的攤牌勝率。可是你推到 28bb，小盲還要付 21bb。若他拿弱 A 加注主要想讓你當場蓋掉，遇到全下就棄，你可以直接收走 11bb，卻沒機會用大踢腳贏他的下一筆錢。'
      ],chart:chart('扣掉 ATs 後，小盲加到 7bb 的 A3o 至 A6o',()=>
        stage(near,t=>facing(t,'LJ','R7','ATs',h=>/^A[3456]o$/.test(h)).mass),
        '同樣在剩 160 人，對小盲的 QQ 以上和 AK，ATs 只有約 29% 勝率。這兩段只是展示留下哪種牌有多大影響。若要算被跟時的勝率，還得知道小盲拿每一手接多少。','raise',' 組')},
      {title:'同樣能逼走弱牌，冒的風險值不值得？',paragraphs:[
        'LJ 推了被跟，兩家各放 28bb，加大盲和前注，總共 58bb。小盲輸了還有 8bb，你輸了就出局。反過來，棄牌可以保住 26bb。這兩個選項對能不能撐過泡沫的影響很不同。',
        '看 LJ 對小盲的風險溢酬，剩 180 人到 160 人仍在往上走。它衡量一對玩家承擔的錦標賽風險。你主動全下還有可能直接贏池，不能把這個數字加到某個跟注賠率上，當成推牌需要的勝率。'
      ],chart:chart('LJ 對小盲的風險溢酬',()=>
        stage(near,t=>risk(t,'LJ','SB')),
        '剩 250 人到 180 人，風險溢酬也上升，ATs 卻一度推得更多。只知道自己被蓋過、離泡沫更近，仍然推不出這手會往哪裡移。')},
      {title:'混合比例變動很大，先看差距在哪裡',paragraphs:[
        '剩 180 人，ATs 推比蓋多 0.00867，跟比蓋也多 0.00746。兩個繼續玩的選項只差 0.00121。剩 160 人，推比蓋少 0.00621，平跟也只比蓋低 0.00031。',
        '這時平跟還有位置，碰到對手的弱 A 也有機會多收一街。代價是很多翻牌不中，你未必能在對手持續下注時把勝率用完。這裡用翻後情境理解取捨，原解的跟注 EV 已把後續機會一起評估。'
      ],chart:chart('LJ 的 ATs 推牌 EV 減棄牌 EV',()=>
        stage(near,t=>gap(back(t,'LJ'),'ATs','R28','F')),
        '從常推改成常蓋，前後其實都離分界不遠。貼近零的部分還可能有收斂誤差。到剩 152 人，推比棄的劣勢才又拉大。',null,ev)},
      {title:'換成 AJs 或 KQs，擋掉的牌不一樣',paragraphs:[
        '剩 160 人，小盲拿 JJ 六組都加到 7bb，TT 卻沒有這樣打。把 ATs 換成 AJs，拿走一張 J 就少三組 JJ。這時 AJs 平跟、加到 14bb、推到 28bb 的 EV 都比棄牌多約 0.06。',
        'KQs 更特別。對小盲整段加注只有約 45% 勝率，推牌卻有 99.76%。拿 KQs，先前那批 A3o 到 A6o 還有約 21.41 組，QQ 以上和 AK 則剩二十四組。拿 ATs，兩段各有約十六組和二十七組。'
      ],chart:chart('剩 160 人，三手推到 28bb 的 EV 減棄牌 EV',()=>
        row(['ATs','AJs','KQs'],h=>gap(back(11623,'LJ'),h,'R28','F')),
        '如果弱 A 多半棄牌，KQs 保留更多可以逼走的牌，同時少撞強牌。它對整段範圍的勝率雖低，推牌的優勢反而最明顯。',null,ev)},
      {title:'既然願意推，先加一半會比較有彈性嗎？',paragraphs:[
        '剩 160 人，LJ 有 28bb，已經開到 2bb。面對小盲的 7bb，平跟只補 5bb。你若改加到 14bb，小盲再跟，翻牌底池已經 30bb，你手上只剩 14bb。',
        '小盲如果直接推回來，你要再付 14bb 去分 58bb。純看籌碼只要約 24.14% 就能接，可是一旦接輸就出局。先只加一半，還是得想好另一半要怎麼處理。'
      ],chart:chart('以平跟為基準，LJ 加到 14bb 或推 28bb 的 EV 差',()=>['AJs','KQs'].flatMap(h=>
        ['14','28'].map(size=>[h+' · '+size+'bb',gap(back(11623,'LJ'),h,'R'+size,'C')])),
        'AJs 三條路相差不到 0.004。KQs 則是全下略贏平跟，加到 14bb 卻明顯落後。自己推能讓對方現在就交出一部分勝率，小加還會給他跟注和再推兩個機會。',null,ev)},
    ],
    rule:'面對大碼的非全下再加注，先找自己最想打哪一段，再想全下會不會剛好把它逼走。能逼走多少牌、被接有多難贏、輸了會不會出局，三件事要分開估。',
    transfer:'剩 160 人，換成 AQo，看到它有約 46% 推牌，就能把它歸到穩定的價值全下嗎？',
    resolution:'AQo 約 42% 加到 14bb，推比蓋只差 −0.00001，連平跟也只多 0.00035。能擋住好幾種強牌，仍然可能落在四個選項都很接近的位置。',
  },
];
