import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {opposition} from '../../opposition.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {ranks} from '../../hand-classes.js';
import {comboWeight,rate} from '../../third-weights.js';

const ft=17658,bubble=11564,chip=7979;
const at=(key,slot)=>'cold-'+key+'-'+slot;
const tags=['翻前','ICM','決賽桌','對稱碼量','30bb','SB','BB'];
const opening=['f7979-UTG','i15-UTG','ift-UTG'];
const sbEarly=at(ft,'UTG-SB'),earlyBack=at(ft,'UTG-back');
const sb=at(ft,'CO-SB'),bb=at(ft,'CO-BB'),back=at(ft,'CO-back');
const bbChip=at(chip,'CO-BB'),backChip=at(chip,'CO-back');
const ev=' GTOW EV';
const two=x=>+x.toFixed(2);
const pct=x=>two(100*x);
const strong=row=>/^(AA|KK|QQ|AKs|AKo)$/.test(row.name);
const weight=rows=>rows.reduce((s,row)=>s+row.w,0);
const equity=rows=>pct(rows.reduce((s,row)=>s+row.w*row.eq,0)/weight(rows));
const pairs=['99','TT','JJ','QQ'];

function premiums(){
  return [['剩 152 人',bubble],['決賽桌',ft]].map(([label,key])=>{
    const table=tables.find(t=>t.id==='t'+key);
    return [label,pct(pair(table,6,0).rp)];
  });
}

function portions(id,code,first,second){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  const parts={[first]:0,[second]:0,'其他手牌':0};
  for(const [h,v] of Object.entries(n.hands)){
    parts[h===first||h===second?h:'其他手牌']+=comboWeight(h,v,i);
  }
  return Object.entries(parts).map(([h,w])=>[h,two(w)]);
}

function range(id,h,code){
  return opposition(nodes[id],h).find(g=>g.code===code).kept;
}

function facingSix(h){
  return range(sb,h,'R6');
}

// Count flops without a higher card after both players' hole cards are
// known, then average over the SB's 3-bet mix. Folded cards stay unknown.
function higherFlop(h){
  const rows=facingSix(h),rank=ranks.indexOf(h[0]);
  const under=rows.reduce((sum,{name,w})=>{
    const high=r=>Number(ranks.indexOf(r)<rank);
    const low=48-4*rank+high(name[0])+high(name[1]);
    return sum+w*low*(low-1)*(low-2)/(48*47*46);
  },0);
  return pct(1-under/weight(rows));
}

export const thirdFinalEven=[
  {
    id:'third-final-even-king',title:'決賽桌八家 30bb，小盲對 UTG 幾乎只推 AK？',
    focus:'AKo',tags:[...tags,'UTG','泡沫期','3bet','AKo'],
    nodeIds:[sbEarly,at(bubble,'UTG-SB'),at(chip,'UTG-SB'),...opening,at(ft,'UTG-BB'),earlyBack,
      at(ft,'UTG-jam-BB'),at(ft,'UTG-jam-back')],
    thirdStudy:'third/17658/UTG-SB/AKo/model/11564',
    intro:'決賽桌還有八個人，剛好每家都拿 30bb。UTG 開到 2bb，後面都棄牌，輪到你在小盲行動。看完整張表，你推 30bb 的頻率還不到 1%。如果要猜這一小塊是哪些牌，會先想到 AA、KK 嗎？',
    question:'AA、KK 都只加到 6bb。全下這一格，光 AK 就佔了約 96%。這裡挑牌的標準到底是什麼？',
    feedback:'先比較假如只拿到這個 4.5bb 的底池，每一手放棄了多少後續價值。再倒過來看，只有對手願意拿很強的牌打光時，哪一手最怕被跟？',
    sections:[
      {title:'從泡沫打到決賽桌，輸一手的代價一定越來越高？',paragraphs:[
        '兩桌都從千人賽挑八家對稱碼量的情況。第一桌剩 152 人，第二桌剩八人。ICM 會把每一疊籌碼換成預期獎金。假設兩家單挑，輸了整疊少掉的預期獎金，除以贏下一整疊增加的預期獎金，這個比值叫泡泡係數。',
        '在決賽桌，這個比值約 1.71。你贏一次能增加一份預期獎金，輸一次卻少掉 1.71 份。先不算底池裡別人的錢，要打平，需要的勝率就是 1.71 除以 2.71，約 63%。相對於只算籌碼時的 50%，多出來的部分叫風險溢價。',
        '從剩 152 人打到決賽桌，風險溢價從 13.91% 降到 13.13%，兩階段相差約 0.78%。兩桌都怕出局，但這個數字只回答兩個人直接打光的問題。現在輪到小盲，還可以再補 1.5bb 平跟，大盲也還沒行動。',
      ],chart:chart('小盲和 UTG 各拿 30bb 打光，比只算籌碼多需要多少勝率？',premiums,
        '八家一樣深，反過來從 UTG 看小盲也是這兩個數字。回到實戰，先檢查兩人輸了之後是不是都會出局。',null,' 個百分點',2)},
      {title:'壓力低一點，UTG 卻開得更緊',paragraphs:[
        '把開池金額都固定在 2bb。只算籌碼時，UTG 約開 19%。剩 152 人約 18%，決賽桌只剩約 16%。如果把風險溢價當成開池範圍的鬆緊指標，後兩桌的方向就會猜反。',
        '挑四手同花牌，Q9s、J9s、T9s 和 98s。每手四組，單看籌碼時十六組都開。剩 152 人還有約 10.64 組，到了決賽桌只剩 0.04 組。換看同花 A，從 A2s 到 A9s，兩種獎金階段的三十二組都還在。',
        '所以小盲看到的 UTG，少了不少靠兩張中段牌做順子、同花的組合，卻沒有少掉那些小踢腳的 A。這時自己拿 AK，會希望 A9s 一看到加注就棄牌，還是希望翻出 A、8、2 時，他也在底池裡？',
      ],chart:chart('每家 30bb，UTG 開到 2bb 的頻率',()=>opening.map((id,i)=>
        [['Chip EV','剩 152 人','決賽桌'][i],rate(id,'R2')]),
        '從 152 人到決賽桌，UTG 少開約十六組。上面四手同花牌就少了十組以上。總量只差略高於 1%，特定牌類可能接近消失。','raise','%',2)},
      {title:'不到 1% 的全下範圍，怎麼塞進十組 AK？',paragraphs:[
        '小盲這次有 9.78% 平跟，5% 加到 6bb，另外 0.79% 直接推。把一千三百二十六種手牌組合乘上每一手的全下頻率，總共約 10.44 組。這麼少的量，其實連十二組不同花 AK 都放不完。',
        'AKo 拿十二組乘上 68.99%，約 8.28 組。AKs 只有四組，推 43.40%，還有約 1.74 組。剩下不到半組分散在幾手口袋對和同花小 A。AA、KK 都放進 6bb，QQ 更有將近六成直接平跟。',
        '換成剩 152 人，小盲拿 AKo 只有 0.03% 推，過半平跟。兩桌面對的都是 UTG 開 2bb，可是剩 152 人時，小盲的 3bet 尺寸是 7bb，決賽桌只要 6bb，Chip EV 則是 6.5bb。開池範圍和可選尺寸都在變，不能把 AKo 的轉向只歸給獎金。',
      ],chart:chart('決賽桌小盲全下的組合，分別來自哪些牌？',()=>portions(sbEarly,'R30','AKo','AKs'),
        '0.79% 是拿全部手牌當分母。改用推的那十組多當分母，幾乎都是 AK。這和拿到 AK 就一律全部直接推是兩回事。','jam',' 組',2)},
      {title:'拿 AKo 和拿 KK，對手都剩二十一組強牌',paragraphs:[
        '先從 UTG 的開池範圍挑出 QQ 以上和 AK，單獨比較這些強牌。這幾手他全都會開，原本有十八組口袋對、十六組 AK。你拿 AKo，對手剩三組 AA、三組 KK、六組 QQ 和九組 AK，一共二十一組。',
        '你拿 KK，對手變成六組 AA、一組 KK、六組 QQ 和八組 AK，還是二十一組。兩手擋掉的數量相同，但面對 QQ，KK 很希望他把剩下的 28bb 推進來，AKo 就只剩兩張高牌追一對。',
        '這也解釋了為什麼不能光挑擋最多強牌的手推。KK 有本錢讓比較弱的牌留下，也承受得起對手再加注。AKo 要是能讓一對 8 或一對 9 放棄，就少了一次得靠翻牌反超的局面。',
        '把小盲的 K 換成 Q。拿 AQo 一樣擋到三組 AA，卻會讓 UTG 的 KK 從三組回到六組，AK 從九組回到十二組。原解裡 AQo 有 65% 平跟，其餘加到 6bb，沒有一組直接推。',
      ],chart:chart('假設只跟 UTG 的 QQ 以上和 AK 打光，估計單挑勝率',()=>['AA','KK','AKo','QQ']
        .map(h=>[h,equity(range('ift-UTG',h,'R2').filter(strong))]),
        '先扣掉小盲的兩張牌再算。這裡指定一組假想跟注全下牌，目的是讓擋牌效果和攤牌勝率分開比較，沒有假設大盲一定會棄牌。',null,'%',2)},
      {title:'只加到 6bb，UTG 真的會留下被 AK 壓住的牌嗎？',paragraphs:[
        '小盲加到 6bb，大盲棄牌，UTG 再補 4bb 就能爭最後 14bb 的翻牌底池。AQs 全部跟注，KQs 有約四分之三平跟，剩下回推。連 AQo 也接近一半跟注、一半棄牌。',
        '這正是 AKo 直接推的機會成本。對手拿 AQ，雙方一起中 A，你原本可以靠踢腳多拿一些價值。反過來，對手拿 QQ 幾乎都跟到 6bb，翻出 8、5、2，AKo 在位置外還要決定要不要再花錢。',
        '改成小盲直接推，大盲只有約 2% 跟注全下。沿著大盲棄牌這條線，UTG 的 88、99 如預期全部棄牌，連 QQ 也只有 6.88% 跟注全下。剛才假設他六組 QQ 都跟注全下，等於多算了五組半。代價是 AQo、AQs、KQs 也都走了，少掉不少被 AK 壓住的牌。',
        '小盲整體推不到 1%，這條路很少走到。UTG 拿 QQ 跟注全下比棄牌少約 0.50 GTOW EV，解裡仍有少量跟注，可能受收斂程度影響。實戰值得記的是 QQ 面對 6bb 約 96% 平跟，面對 30bb 卻大多棄牌。',
      ],chart:chart('小盲加到 6bb，大盲棄牌，UTG 的平跟頻率',()=>['AQs','KQs','AQo','QQ']
        .map(h=>[h,rate(earlyBack,'C',h)]),
        'AQs 和 QQ 都常跟，對 AKo 的意義卻不同。前者容易中到第二好的頂對，後者目前就領先你。','call','%',2)},
      {title:'如果只肯學一個加注尺寸，哪一手最怕選錯？',paragraphs:[
        '先限定要再加注。把推 30bb 的 EV 減去加到 6bb 的 EV，AA 直接推損失最多，KK 也明顯少賺。AKo 反而是推比較高。到了 AKs，兩個選擇只差 0.00297。',
        '再把平跟放回來。QQ 加到 6bb 比推好，但平跟的 EV 比加到 6bb 又高出 0.02673。這一列如果只學到「QQ 不推就加到 6bb」，仍然會漏掉解裡最常選的打法。',
        '獎金 EV 沿用原解的 GTOW EV，數字只在同一個決策中相減。混合行動不一定完全等值，可能受求解收斂程度影響。練習時先檢查自己是否太常拿 AA、KK 直接全下，再回頭處理兩種 AK 要怎麼分配。',
      ],chart:chart('決賽桌小盲推 30bb 的 EV 減去加到 6bb 的 EV',()=>['AKo','AKs','QQ','KK','AA']
        .map(h=>[h,gap(sbEarly,h,'R30','R6')]),
        '負值代表推少賺。AA 讓對手有機會拿較弱的牌繼續加注，價值很高。AKo 則更能接受現在就收走底池。',null,ev,2)},
    ],
    rule:'看到很窄的全下範圍，先把每一手推的比例換算成組合數。再問哪些牌想結束這手，哪些牌希望對手再加注一次。',
    transfer:'把小盲的 K 換成 Q，AQo 也有一張 A 能擋 AA，會接著拿去推嗎？',
    resolution:'AQo 約 65% 平跟，其餘加到 6bb，沒有直接推。你少擋了三組 KK，對手的 AK 也從九組回到十二組。兩張都能中高對，碰上同一批強牌的處境卻差很多。',
  },
  {
    id:'third-final-even-queen',title:'大盲冷 4b，AQo 加到 12bb，AQs 卻想推 30bb？',
    focus:'AQo',tags:[...tags,'CO','Chip EV','4bet','AQo','AQs'],
    nodeIds:[bb,bbChip,sb,at(chip,'CO-SB'),'ift-CO','f7979-CO'],
    thirdStudy:'third/17658/CO-BB/AQo/model/7979',
    intro:'八人決賽桌，每家 30bb。CO 開到 2bb，BTN 棄牌，小盲加到 6bb。你坐大盲拿 AQo。換成只算籌碼的 Chip EV，這手幾乎全部直接推。回到決賽桌，十二組 AQo 沒有一組推。',
    question:'手上這張 A 和這張 Q 已經擋掉一半的 AA 和 QQ。換成同花 AQ，擋掉的數量不變，為什麼又有將近八成推？',
    feedback:'先看小盲是拿什麼加到 6bb。你想擋掉的強牌，和你希望他加完就棄掉的牌，可能都帶著一張 A。',
    sections:[
      {title:'同樣面對 10bb 的底池，先把兩種加注分開',paragraphs:[
        'CO 已經開池，小盲又做了一次加注。大盲還沒主動投錢，現在再加就叫冷 4b。這兩套解都提供棄牌、加到 12bb 和推 30bb，原本就沒有平跟選項。所以這份表看不到跟到 6bb 的 EV。',
        '先對照只看籌碼的打法。大盲繼續的牌幾乎都推，加到 12bb 不到 0.2%。改成決賽桌，直接推的頻率掉了一半以上，加到 12bb 卻增加了。小尺寸開始有自己的用途。',
        '兩桌都已經有人放了 2bb 和 6bb，價格相同，前面兩家走到這裡的牌卻不同。CO 開到 2bb 從 36.31% 縮到 32.04%。小盲加到 6bb 看起來只從 8.21% 變成 8.51%，仍得確認這 8% 以上是哪些牌。',
      ],chart:chart('CO 開 2bb、小盲加到 6bb，大盲兩種冷 4b 的頻率',()=>[
        ['推 · Chip EV',rate(bbChip,'RAI')],['推 · 決賽桌',rate(bb,'R30')],
        ['12bb · Chip EV',rate(bbChip,'R12')],['12bb · 決賽桌',rate(bb,'R12')],
      ],'決賽桌大盲合計約 5.9% 再加注，其中超過四分之一選了 12bb。如果只練全下和棄牌，就會漏掉這批加到 12bb 的牌。',['jam','jam','raise','raise'],'%',2)},
      {title:'先從兩位玩家各自手上的 AQ 看起',paragraphs:[
        '小盲自己拿 AQo，面對 CO 時直接推 30bb。換成 AQs，約 78% 加到 6bb，其他平跟。於是輪到大盲面對 6bb 的時候，小盲可能有同花 AQ，卻已經沒有不同花 AQ。',
        '再換回大盲。只看籌碼時，AQo、AQs 都超過 99% 推。到了決賽桌，AQo 有 71.26% 加到 12bb，其餘棄牌。AQs 有 77.89% 推，其他加到 12bb。現在是大盲把同花的那手拿去推。',
        '兩個位置差在哪裡？小盲面對的是 CO 整個開池範圍，大盲除了 CO，還得處理一個已經加到 6bb 的小盲。前面多了一次選牌，你拿 AQ 能贏的那些弱 A，不見得還在。',
      ],chart:chart('輪到大盲，AQ 直接推 30bb 的頻率',()=>['AQo','AQs'].flatMap(h=>[
        [h+' Chip EV',rate(bbChip,'RAI',h)],[h+' 決賽桌',rate(bb,'R30',h)],
      ]),'同花與不同花在 Chip EV 只差不到 1%。到了決賽桌，十六組 AQ 都照同一種方式打，就會漏掉 AQo 加到 12bb 的用法。','jam','%',2)},
      {title:'只留下小盲的強牌，同花多出的勝率有多少？',paragraphs:[
        '假設你拿大盲 AQ，把小盲選擇加到 6bb 的牌按頻率攤開。AA、KK、QQ 都會加到這裡，扣掉你的牌之後剩三組 AA、六組 KK、三組 QQ。AKs 剩三組全在，AKo 剩九組，只有約一半加到 6bb。',
        '把它們加起來，無論你拿 AQo 或 AQs，小盲這幾手強牌都剩約 19.52 組。假設只跟這一段打光，AQo 約有 24% 勝率，AQs 約 28%。對手拿 AK、兩人都中 A，靠踢腳翻回來很難，同花卻多了一條贏整個底池的路。',
        '把小盲所有加到 6bb 的牌放回去，兩手只差約 2%。對手越常用大牌跟到底，同花多出的機會就越值得注意。這個試算排除了 CO。大盲推完還得先等 CO 行動，這條線缺小盲的回應，不能拿大盲棄牌、CO 反推的解代替。',
      ],chart:chart('大盲對小盲全部 6bb 加注牌，和只對 QQ 以上、AK 的估計勝率',()=>['AQo','AQs'].flatMap(h=>{
        const rows=facingSix(h);
        return [[h+' 全部',equity(rows)],[h+' 強牌',equity(rows.filter(strong))]];
      }),'短列用的是同一份 6bb 範圍，留下指定強牌後重新加權。不能把第一列的勝率當成推完被跟注時還能拿到的勝率。',null,'%',2)},
      {title:'KQs 對那群強牌也只有 24%，怎麼反而全部直接推？',paragraphs:[
        '把 AQo 換成 KQs，小盲的 QQ 以上和 AK 照樣剩約 19.52 組，你對它們的勝率約 24.09%，跟 AQo 的 24.06% 幾乎一樣。只看被強牌跟到的下場，兩手很難分出來。',
        '再找一群可能加注後遇到再加注就棄牌的牌。小盲拿 A2o 到 A9o，每一手都有一部分加到 6bb，按加注頻率合計約 37.63 組。你拿 AQo，擋了一張 A，馬上少四分之一。換成 KQs，這些組合全都在。',
        '還有第二個差別。AQo 對這群小 A 約有 73% 勝率，KQs 只有約 46%。BB 推到 30bb，等 CO 棄牌後，小盲這一段不同花的小 A 全棄。KQs 打掉了現在領先自己的牌，AQo 卻少了一批能靠踢腳拿價值的對手。',
        '固定 BB 拿 K♠️Q♠️ 推到 30bb，兩家都棄牌的機率估計約 76.1%。換成 A♠️Q🔷 加到 12bb，約有 60.5%。把 CO 開池和小盲加到 6bb 的組合逐一配對，扣掉和大盲或彼此衝突的牌，只算有回應明細的組合，略過其他位置棄掉的牌。',
      ],chart:chart('扣掉大盲底牌，小盲加到 6bb 還剩多少組？',()=>[
        ...['AQo','KQs'].map(h=>[h+' 全部',two(weight(facingSix(h)))]),
        ...['AQo','KQs'].map(h=>[h+' 弱 A',two(weight(facingSix(h).filter(row=>/^A[2-9]o$/.test(row.name))))]),
      ],'後兩列只數 A2o 到 A9o。KQs 比 AQo 多留約九組這類牌。這是潛在的棄牌來源，不能直接算成小盲一定多棄九組。',null,' 組',2)},
      {title:'同樣很常推，KQs 和 AQs 全下分別比加到 12bb 好多少？',paragraphs:[
        '回來核對決賽桌這一格。KQs 推比加到 12bb 多 0.11794，全下比棄牌也多 0.09232。AQs 雖然同樣有很高的全下率，推比加到 12bb 卻只多 0.00081。兩手都值得入池，對尺寸的要求差很多。',
        'AQo 推比加到 12bb 少 0.05370。再和棄牌比較，加到 12bb 還少了 0.00130。兩者接近打平，求解的收斂誤差可能影響混合比例。可以有把握說直接推的代價較大，至於加到 12bb 一定優於蓋牌，數據沒有這麼說。',
        '最後看 KQo。它也沒有擋到小盲不同花的小 A，但同花的機會消失，全下和加到 12bb 都不如棄牌，最後有將近 95% 棄牌。剛才那群小 A 能解釋一個好處，沒有辦法單獨決定一手牌該不該推。',
      ],chart:chart('大盲推 30bb 的 EV 減去加到 12bb 的 EV',()=>['AQo','AQs','KQo','KQs']
        .map(h=>[h,gap(bb,h,'R30','R12')]),
        '這是同一個決賽桌決策的獎金 EV 差。KQo 和 AQo 都是負值，還得把加到 12bb 和棄牌的 EV 放在一起比，才能知道哪一手適合留下。',null,ev,2)},
      {title:'加到 12bb 的 AQo 居然比 AA 還多',paragraphs:[
        'AA 六組都加到 12bb，AQo 則拿十二組乘上 71.26%，合計約 8.55 組。光這兩手就占了大盲加到 12bb 的範圍約七成。一邊是希望對手再推的 AA，另一邊有一大塊是推 30bb 會虧的 AQo。',
        '換到 CO 拿 QQ。大盲推滿時有 42.4% 跟注，面對 12bb 反而幾乎全棄。原因之一是手上的 QQ 會讓 AQo 減少一半，六組 AA 卻都還在，反過來看大盲推 30bb 的範圍，沒有 AA。',
        '如果 CO 棄牌，小盲拿 A5o 會有 37.1% 推回來。輪到大盲要補 18bb，爭 63bb 的底池。原本加到 12bb 的 AQo 有 99.3% 棄牌，AA 每次跟。這就是小盲拿 A5o 推能打掉的強 A，也是大盲要把 AA 留在這個尺寸的理由。',
        '大盲加到 12bb 的這段範圍就有極化的特徵。最強的牌和不想直接打光的牌，都選了同一個尺寸。中間像 KQs、AKo 則大量直接推。不過裡面還有部分 JJ、QQ 和 suited broadway，看到大盲加到 12bb，還得把這幾手一起考慮進去。',
        '如果你坐 CO 拿 AJs，再看大盲這兩手。拿走一張 A，AA 從六組減到三組，AQo 則從十二組減到九組。按 71.26% 加權，還有約 6.41 組 AQo 會加到 12bb。這一步只扣掉你看得到的 A，還沒估小盲拿走了哪些牌。',
      ],chart:chart('大盲加到 12bb 的加權組數',()=>portions(bb,'R12','AQo','AA'),
        '這裡按大盲自己的行動頻率折算組數。若你坐 CO，手上剛好有一張 A，還要把 AA 和 AQo 各自重算，兩手不會照同一個比率減少。','raise',' 組',2)},
    ],
    rule:'想拿一手牌冷 4b，先看它擋掉哪些會跟你打光的牌，再看有沒有擋到對手 3bet 之後會棄掉的牌。最後把全下、加到 12bb 和棄牌的 EV 放在一起比較。',
    transfer:'你坐 CO 拿 AJs。只看手上的牌，大盲加到 12bb 的 AA 和 AQo，各自會少多少？',
    resolution:'AA 從六組變三組，少一半。AQo 從十二種花色配法變九種，按原本加注比例從 8.55 組降到約 6.41 組，少四分之一。這一步先修正你看得到的牌，還沒把小盲的牌算進來。',
  },
  {
    id:'third-final-even-jacks',title:'TT 和 QQ 都推，為什麼夾在中間的 JJ 幾乎都跟注？',
    focus:'JJ',tags:[...tags,'CO','Chip EV','4bet','口袋對','TT','JJ','QQ'],
    nodeIds:[back,backChip,sb,bb,'ift-CO',at(chip,'CO-SB'),bbChip,'f7979-CO',at(ft,'CO-catch')],
    thirdStudy:'third/17658/CO-back/JJ/model/7979',
    intro:'八人決賽桌，大家都是 30bb。你在 CO 拿 JJ 開到 2bb，BTN 棄牌，小盲加到 6bb。大盲也棄牌了。現在你有位置，補 4bb 就能看翻牌，也可以加到 12bb，或把剩下的 28bb 全推出去。',
    question:'如果認為 TT 都值得推，JJ 當然也可以，這個推論漏掉了什麼？',
    feedback:'換成 JJ，你推了比較有本錢，平跟的本錢也變多了。到底該不該推，要看哪一邊多賺得比較快。',
    sections:[
      {title:'小盲選了 6bb，大盲也棄牌了，這次只剩兩個人',paragraphs:[
        '大盲蓋牌前，小盲加到 6bb 還可能遇到冷 4b。現在大盲已經退出，他的 1bb 留在底池，加上前注、你投的 2bb 和小盲的 6bb，一共有 10bb。跟注之後是 14bb，雙方身後各剩 24bb。小盲得先行動。',
        '先看只算籌碼的 Chip EV。走到這裡，CO 有超過一半平跟。換成決賽桌，平跟只剩約 17%。直接推從 13% 增加到 22% 左右，棄牌也從約 33% 變成 56%。看起來像是很多原本想平跟的牌，現在改成全下或棄牌。',
        '不過兩桌的 CO 一開始就不是拿完全相同的牌開池，小盲選擇加到 6bb 的牌也不同。要找一手能直接比較的例子，先確認前一步在兩桌都會開到 2bb。99、TT、JJ、QQ 正好符合。',
      ],chart:chart('小盲加到 6bb、大盲棄牌，CO 如何繼續？',()=>[
        ['跟 · Chip EV',rate(backChip,'C')],['跟 · 決賽桌',rate(back,'C')],
        ['推 · Chip EV',rate(backChip,'RAI')],['推 · 決賽桌',rate(back,'R30')],
      ],'底池和身後籌碼一樣，平跟的比例卻少了 37%。接下來要查的是，哪幾手反而更想留到翻後。',['call','call','jam','jam'],'%',2)},
      {title:'先把四個相鄰的口袋對排在一起',paragraphs:[
        '決賽桌拿 99，約兩成推，其他平跟。換成 TT，幾乎都推。下一手 JJ 卻幾乎都跟注，再往上到 QQ 又幾乎都推。這四手沒有一手需要棄牌，連加到 12bb 都沒有用到。',
        '只算籌碼時，JJ 有 95.11% 推，QQ 卻有 98.72% 平跟。原來換到決賽桌，CO 平跟的總量雖然少很多，單獨一手 JJ 卻往反方向跑。把「少跟一些」套在每一格，這一手會改反。',
        '先從 TT 和 JJ 猜原因。跟到 6bb 之後，翻牌如果是 J、7、2，TT 已經遇到一張比自己大的牌，JJ 卻中了暗三條。即使不去期待中暗三條，兩手光是能不能保有超對，差距有多大？',
      ],chart:chart('決賽桌 CO 拿這四手牌回推 30bb 的頻率',()=>pairs.map(h=>[h,rate(back,'R30',h)]),
        '從 TT 換到 JJ，全下率掉了將近 100%。這兩手都還是六組完整的口袋對，差別出在這一次決定。','jam','%',2)},
      {title:'平跟一次，有多常在翻牌遇到高牌？',paragraphs:[
        '拿 TT，A、K、Q、J 都比你大，原本有十六張。假設小盲拿 AJo 加到 6bb，扣掉雙方四張底牌，剩下四十八張裡有十四張比 T 大。要讓三張翻牌都不超過 T，第一張有 34/48，第二張有 33/47，第三張有 32/46。三個比例相乘，再用一減掉它，就得到至少一張高牌的機率。',
        '換成 JJ，同樣碰到小盲的 AJo，只有 A、K、Q 比你大。扣掉對手的 A，剩十一張。把小盲所有會加到 6bb 的組合逐一算完，按他選這個尺寸的頻率加權，TT 約有 67% 看到高牌，JJ 約 54%。',
        '這裡只移除兩家的底牌，未估計其他人棄牌透露的資訊。牌面有高牌不代表口袋對就輸了。它衡量的是，你決定留到翻後，有多少次得在已經不再是超對的牌面上繼續做判斷。',
      ],chart:chart('CO 平跟後，估計翻牌至少一張點數高於口袋對的機率',()=>pairs.map(h=>[h,higherFlop(h)]),
        'TT 比 JJ 更常遇到高牌，因此用全下打掉兩張有機會反超的高牌很有價值。但 99 遇到高牌的機率更高，卻沒有更常推，還得看對手到底拿了什麼。',null,'%',2)},
      {title:'小盲拿 QJo，遇到 TT 和遇到 JJ 差在哪？',paragraphs:[
        '小盲面對 CO 開池，QJo 有將近六成加到 6bb。碰到你的 TT，Q 和 J 都可能讓他反超。碰到你的 JJ，翻出一張 J 配兩張小牌，對手以為自己中了頂對，你卻是暗三條。現在再讓他看翻牌，代價小了很多。',
        '把 AJo、KJo 和 QJo 一起算。拿 TT，這三手在小盲的加注範圍裡約有 13.50 組。拿 JJ，每種不同花 J 都從十二組變成六組，加權後合計剩 6.75 組。TT 對這群牌攤牌約有 56% 勝率，JJ 約有 68%。',
        '反方向再看 ATo 和 KTo。CO 拿 JJ，小盲約有 8.80 組 ATo、KTo 加到 6bb，CO 拿 TT 時只剩一半。CO 直接推會把這些牌都打掉。拿 JJ 平跟，一張 T 卻有機會讓小盲拿較弱的一對繼續跟注。',
        '換到小盲拿 QJo。CO 平跟以後，翻牌 J、7、2。手上一張 J，牌面又一張 J，剩下兩張 J 只能組出一組 JJ。要評估頂對碰到暗三條的機會，先保留 CO 願意平跟的 JJ，再把自己的底牌和翻牌拿走的組合扣掉。',
      ],chart:chart('扣掉 CO 的口袋對，小盲加到 6bb 剩下的組合數',()=>[
        ['不同花 J',/^[AKQ]Jo$/],['不同花 T',/^[AK]To$/],
      ].flatMap(([label,re])=>['TT','JJ'].map(h=>[h+' '+label,two(weight(facingSix(h).filter(row=>re.test(row.name))))])),
        '前兩列數 AJo、KJo、QJo，後兩列數 ATo、KTo。小盲加到 6bb 後遇到 CO 推 30bb，這五手確實全部棄牌。TT 能讓更多握有兩張高牌的組合放棄。',null,' 組',2)},
      {title:'QQ 比 JJ 更不怕高牌，怎麼又推了？',paragraphs:[
        '試著把小盲的範圍縮到 QQ 以上和 AK，保留各手加到 6bb 的權重。拿 TT 或 JJ，對手都剩約 28 組，你對這些強牌的單挑勝率也都在 32% 左右。改拿 QQ，對手的 QQ 從六組變一組，總量少五組，你的勝率則升到約 36%。',
        '再打開小盲跟注全下的範圍，TT、JJ 也每次都跟注全下。QQ 能向較小的口袋對拿價值，TT 卻要擔心被更大的口袋對跟注。不過，兩手原本各有六組，真的都有六組加到 6bb 嗎？',
        '能直接確認的是，拿 JJ 平跟比推多 0.02352。TT 和 QQ 則是推略勝平跟。QQ 雖然有 99.86% 推，但把它改成平跟，損失還不到把 JJ 改成全部直接推的三分之一。',
      ],chart:chart('決賽桌 CO 推 30bb 的 EV 減去平跟的 EV',()=>pairs.map(h=>[h,gap(back,h,'R30','C')]),
        '單位是同一桌的獎金 EV。正值代表推較好，負值代表平跟較好。要決定先練哪一格，還得看把常用打法換掉會少賺多少。',null,ev,2)},
      {title:'另一手有 99.95% 平跟的牌，實際上連一組都不到',paragraphs:[
        '回到一開始的問題。決賽桌 CO 整體只跟約 17%，這麼窄的平跟範圍裡，JJ 到底佔多少份量？六組 JJ 都開到 2bb，後面又有 99.84% 跟注，等於差不多六組一路走到翻牌。',
        '點開 65s 和 76s，兩手面對 6bb 竟然都有 99.95% 平跟，看起來比 JJ 還常跟。但 CO 只用了 2.71% 的 65s 和 1.43% 的 76s 開池。每種四組，乘完兩次頻率，合計只剩約 0.17 組。',
        '再看 87s，雖然碰到再加注只跟 8.25%，前面卻有超過九成開池，所以最後留下來的量比 65s、76s 相加還多。要從對手的位置估計 CO 跟注後會帶什麼去看翻牌，得回頭補上第一次的選擇。',
      ],chart:chart('把開池和後續平跟都算進去，CO 各手留下的組合數',()=>['JJ','65s','76s','87s','98s']
        .map(h=>[h,handCombos(back,h,'C')]),
        '65s 那一格幾乎都跟注，仍然很難在這條線上遇到它。這裡只折算 CO 自己兩次行動的權重，沒有把小盲實際加注的機率乘進來。','call',' 組',2)},
      {title:'小盲拿 TT、JJ 都跟注全下，QQ 真能從十二組牌拿到價值嗎？',paragraphs:[
        '同樣的算法換到小盲這邊。六組 TT 只有約 2.65 組加到 6bb，JJ 更少，只剩約 0.67 組。就算 CO 每次都跟注全下，也只多遇到三組多的小對子。換成 CO 拿 JJ，還會把小盲的 JJ 從六組減到只剩一組。',
        '把小盲願意跟注全下的牌全放進來，CO 拿 QQ，對面還有約 28 組。跟剛才只算 QQ 和 AK 的試算相比，攤牌勝率從約 36% 提到 43%。換成 TT，對面那批願意跟注全下的口袋對裡，已經找不到一手比自己小的。',
        '現在換你拿 QQ，要再推 28bb。小盲跟到底，最後有 62bb。只看被跟注的結果，連單算籌碼要的 45% 勝率都不到。可是推還能讓對手蓋牌，平跟也有打翻牌的價值。最後要比較這兩條路，得回去看 CO 做決定時的獎金 EV。',
      ],chart:chart('CO 推 30bb，被小盲跟注全下時的估計單挑勝率',()=>pairs.map(h=>
        [h,equity(range(at(ft,'CO-catch'),h,'C'))]),
        '每列都假設 CO 把這手牌推出去。扣掉兩張底牌後，按小盲加到 6bb 再跟注全下的組數加權。JJ 實際幾乎都平跟，這一列用來檢查改推會撞到什麼。',null,'%',2)},
    ],
    rule:'比較兩手都能繼續的口袋對，先問推能讓哪幾手有勝率的牌放棄，再比較自己平跟能留下多少更差的牌。最後用推與跟的 EV 差檢查猜想。',
    transfer:'你坐小盲拿 QJo，加到 6bb 被 CO 跟。翻牌 J、7、2。剛才算出的六組 JJ 全都還在嗎？',
    resolution:'你手上一張 J，桌上又有一張 J，剩兩張只能組出一組 JJ。要從翻前推到翻後，先依行動保留各手的權重，再扣掉自己和牌面實際佔用的牌。',
  },
];
