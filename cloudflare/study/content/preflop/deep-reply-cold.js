import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {paired,raise} from './moved-big-evidence.js';

const sb=['contrast-80-HJ-BTN-SB','contrast-100-HJ-BTN-SB'];
const bb=['contrast-80-HJ-BTN-BB','contrast-100-HJ-BTN-BB'];
const blinds=[sb[0],bb[0],sb[1],bb[1]];
const btn=['d80-HJ-BTN-2','d100-HJ-BTN-2'];
const hj=['c80-HJ','c100-HJ'];
const back=['d80-HJ-BTN-3','br-d100-HJ-BTN-2-R8-F-F'];
const tags=['翻前','Chip EV','HJ','BTN','SB','BB','80bb','100bb','冷 4b'];
const depth=['80bb','100bb'];
const label=id=>nodes[id].depth+'bb '+nodes[id].actor;
const take=(id,h)=>rate(id,raise(id),h);
const edge=(id,h)=>gap(id,h,raise(id),'F');
const againstButton=(id,h)=>percent(versus(id,h,'R8').eq);

// Condition on the two voluntary actions, not on any response to the cold 4bet.
// The complement excludes the target from both seats, counting overlap only once.
function either(i,hole,target){
  const weight=(id,code)=>{
    const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
    return h=>comboWeight(h,n.hands[h],index);
  };
  const a=weight(hj[i],'R2.3'),b=weight(btn[i],'R8');
  const omit=w=>h=>target.includes(h)?0:w(h);
  return percent(1-pairedMass(hole,omit(a),omit(b))/pairedMass(hole,a,b));
}

const pairs=['TT','99','88'];
const tens={
  id:'deep-reply-cold-tens',title:'大盲碰上兩家加注，怎麼越深越少用 TT，卻多了 99？',
  tags:[...tags,...pairs],focus:'TT',holding:'TsTd',
  nodeIds:[...bb,...sb,...btn,...hj,...back],
  intro:'八人桌，每人 80bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌，BTN 加到 8bb。小盲也棄，你在大盲拿 T♠️T🔷，底池有 12.8bb。你還沒自願入池，現在加回去就是冷 4b。',
  question:'大盲拿 TT 有六成會加到 20.8bb。把全桌換成 100bb，前面照樣打，這次可以棄牌、加到 21bb 或推到底。要是連 99 都能加到 21bb，TT 會加得更多嗎？',
  feedback:'100bb 多了 0.84 組 99，TT 反而只剩 36% 會加。把兩手放在一起數，還比 80bb 少了 0.6 組。先看看籌碼變深以後，哪些牌加注的損失真的少了一大截。',
  sections:[
    {title:'大盲的六成，換到小盲還剩多少？',paragraphs:[
      '先把 12.8bb 拆開。HJ 和 BTN 已經放了 10.3bb，兩盲 1.5bb，還有全桌前注 1bb。兩桌輪到任何一個盲位，選項都是棄牌、加到二十幾盲或直接全下。這些解沒有讓你跟到 8bb，沒辦法比較平跟能賺多少。',
      '80bb，大盲用 TT 加到 20.8bb，要再放 19.8bb，只等 HJ 和 BTN 回應。要是你坐在小盲，加到 20.9bb 得再放 20.4bb，連大盲也還能推。小盲拿 TT 只加了 27.5%。',
      '100bb 兩盲都加到 21bb。大盲用 TT 加 36%，用 99 加 14%，各有六組底牌，合計 3 組。小盲這兩手剛好都只有大盲一半的頻率。兩邊的 88 都沒進來。',
    ],chart:chart('手上拿 TT 或 99，有多常冷 4b 到二十幾盲？',
      paired([...bb,...sb],[...bb,...sb].map(label),['TT','99'],take),
      '80bb 大盲的 TT 有 3.6 組加注，拿 99 每次都棄牌。100bb 大盲的 TT 剩 2.16 組，99 多了 0.84 組。這幾手都沒有直接推。','raise')},
    {title:'99 值得多看，TT 不需要重背',paragraphs:[
      '在 80bb 的大盲，偶爾把 TT 加到 20.8bb 改成棄牌，兩個動作每次只差 0.004bb。要是連 99 也一起加，每加一次卻比棄牌少賺 0.36bb。兩手差一級，代價差得很遠。',
      '100bb 的 99 加到 21bb 只比棄牌少 0.002bb。TT 也在打平附近。混合的牌裡，原解有時會選紙面上稍差的動作，幾個千分之一盲可能有收斂或取整誤差。拿這個差距替兩手排名，精度不夠。',
      '反過來看 88。加注的損失也明顯縮小，卻還要少賺 0.063bb。實戰先守住這個分界，不必為了湊足 14% 的 99，連 88 都輪流加一次。',
      '往上比到 JJ，100bb 大盲每次加到 21bb，比棄牌多賺約 0.81bb。推也能多賺約 0.37bb，卻比加到 21bb 少賺約 0.44bb。80bb 這兩個尺寸只差約 0.008bb，加深後才需要特別分開。',
    ],chart:chart('大盲冷 4b 到 20.8 或 21bb，比棄牌多賺多少？',
      paired(bb,depth,pairs,edge),'從輪到大盲這一刻比較 EV，已放的 1bb 兩種打法都算過了。負值表示加注比棄牌差。',null,'bb')},
    {title:'加到 8bb 的人，少了幾組大對子？',paragraphs:[
      'HJ 從 80bb 換到 100bb，開到 2.3bb 的比例由 27.07% 升到 27.86%。從 AA 到 TT，這五手在兩桌都每次開池。你拿 99，這三十組一組都沒擋住。',
      'BTN 的 3bet 卻由 9.93% 減至 9.41%。逐手看，AA、KK 都還是六組。QQ 少了 1.02 組，JJ 少了 1.98 組。你拿 TT，光這兩手比你大的牌就少了整整三組。',
      '改拿 99，BTN 可以拿完整六組 TT 來決定。六組乘上加注比例，80bb 有 2.46 組加到 8bb，100bb 剩 2.19 組。這也是 99 得額外擔心的牌。',
    ],chart:chart('BTN 面對 HJ 開池，有幾組加到 8bb？',
      paired(btn,depth,['QQ','JJ','TT'],(id,h)=>handCombos(id,h,'R8')),
      '按 BTN 自己的 3bet 頻率加權，這一步還沒扣大盲的牌。若大盲拿 TT，BTN 自己的 TT 只剩一種花色搭配。','raise',' 組')},
    {title:'兩個人裡，至少一個拿更大的對子有多常見？',paragraphs:[
      '你拿 T♠️T🔷，只要 HJ 或 BTN 有一家拿 JJ 以上，你就落後。不能把兩邊各自拿到大對子的機率直接相加。HJ 拿 AA、BTN 拿 KK 只算一次。兩家同時想用到 A♠️ 的配法則要刪掉。',
      '試算時先扣掉你的兩張牌，列出兩家能同時拿到的底牌。每種配法乘上 HJ 的開池頻率和 BTN 的 3bet 頻率，再看有多少比例至少一家拿更大的對子。你拿 99 時，兩家的 TT 也要算進去。',
      'TT 碰上更大對子的機會從約 24% 降到 23%，99 從約 27% 降到 25%。連 88 也一樣往下降。只看這幾個比例，還猜不出哪手加注會變多。',
    ],chart:chart('你在大盲，估計 HJ 和 BTN 至少一家有更大對子的機率',()=>pairs.flatMap((h,j)=>
      depth.map((d,i)=>[d+' '+h,either(i,['TsTd','9s9d','8s8d'][j],['AA','KK','QQ','JJ','TT','99'].slice(0,4+j))])),
      '分母是按開池和 3bet 頻率加權後、底牌不重複的所有配法。沒推估其他人棄了什麼牌，也還沒要求對手跟注。')},
    {title:'只跟 BTN 攤牌，三手都有一半以上',paragraphs:[
      '做個比較簡單的練習。暫時拿掉 HJ，固定 BTN 凡是加到 8bb 的牌都跟你攤牌。100bb 的 88 也能分到約 50.67%，TT 還有約 56.76%。',
      '那大盲能不能直接推？100bb 拿 TT 推比棄牌少賺 2.024bb，拿 99 推更少賺 3.447bb。你推下去時，BTN 可以放掉一大批你本來領先的牌，還要先過 HJ 這一關。',
      '所以「碰上更大對子的機會下降」跟「對 BTN 更有權益」兩件事都成立，仍然推不出你該多常加到 21bb。對手能棄、能跟，也能再加，這些選擇都會影響這一手的 EV。',
    ],chart:chart('只對 BTN 加到 8bb 的範圍，估計能分回多少底池？',
      paired(btn,depth,pairs,againstButton),'扣掉大盲底牌後按 BTN 的 3bet 比例加權，平手平分。對手若只拿部分牌跟注全下，就得另算。')},
    {title:'同樣面對 8bb，HJ 可以少放很多籌碼',paragraphs:[
      '回到原本的行動，這次讓兩盲都棄。你改坐 HJ，已經開到 2.3bb。再放 5.7bb 就能跟到 8bb，底池 18.5bb，直接去看翻牌。這條路是剛才大盲的選單裡沒有的。',
      '100bb 的 HJ 拿 TT 有 58% 跟、42% 加到 21bb。拿 99 只剩 18.5% 加，其他也全都跟。所以聽到「99 很少加回去」，得先問他把剩下的牌放在哪裡。',
    ],chart:chart('兩盲都棄後，HJ 的 TT 和 99 怎麼防守？',()=>['TT','99'].flatMap(h=>
      back.flatMap((id,i)=>[['跟','C'],['加',raise(id)]].map(([verb,code])=>[depth[i]+' '+h+' '+verb,rate(id,code,h)]))),
      '80bb 的 HJ 加到 20.7bb，100bb 加到 21bb。兩手在這兩桌都不棄牌，也不直接推。',Array(4).fill(['call','raise']).flat())},
  ],
  rule:'先找原解裡不加注的那批牌去了哪裡。再把相鄰的對子換進來，看少一次加注和多一次加注各損失多少。',
  transfer:'大盲升到 JJ，100bb 也該偶爾把牌棄掉嗎？',
  resolution:'JJ 每次加到 21bb，比棄牌多賺 0.809bb。直接推也多賺 0.365bb，卻會比加到 21bb 少 0.444bb。80bb 的 JJ 還有 9.5% 推，兩個加注尺寸只差 0.008bb。',
};

const aceHands=['A5s','AQo','AJs'];
const wheel={
  id:'deep-reply-cold-wheel',title:'小盲的 A5s 比 AQo 更常加到 21bb，真的是擋牌比較好嗎？',
  tags:[...tags,...aceHands,'阻擋牌'],focus:'A5s',holding:'As5s',
  nodeIds:[sb[1],sb[0],...bb,...btn,...hj],
  intro:'八人桌，每人 100bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌，BTN 加到 8bb。你在小盲拿 A♠️5♠️，想加到 21bb。這會讓大盲先做決定，再輪回 HJ 和 BTN，三家都能跟你打。',
  question:'換成 A♠️Q🔷，照樣擋住一張 A，還能少碰到三組 QQ。小盲會更常拿 AQo 冷 4b 嗎？',
  feedback:'AQo 只有 19.5% 加到 21bb，A5s 卻有 57.5%。不過兩手在這個尺寸加注的組數幾乎一樣。先算組數，再看看兩張牌分別改變了對手範圍的哪一部分。',
  sections:[
    {title:'退回 80bb，兩手的順序剛好相反',paragraphs:[
      '一樣是 HJ 開 2.3bb、BTN 加到 8bb，桌上 12.8bb，兩桌小盲都沒有平跟的選項。80bb 的小盲可以加到 20.9bb 或直接推。A5s 每次都棄，AQo 卻有接近一半會加到 20.9bb。',
      '換回 100bb，加到 21bb 只比剛才多放 0.1bb。A5s 變成加比棄還多，AQo 剛好相反。拿同花的 AJs 當對照，從大約六成加到幾乎每次加。',
      '這三手在兩桌都不直接推。100bb 把 A5s 的加注全改成推，每推一次會比加到 21bb 少賺 3.753bb。選哪個尺寸，比記住 A5s 剛好有幾成加注重要。',
    ],chart:chart('小盲拿這一手，會多常加到 20.9 或 21bb？',
      paired(sb,depth,aceHands,take),'每一列只看小盲已經拿到這一手牌的情況。剩下的比例都棄牌。','raise')},
    {title:'加注率差了快三倍，怎麼組數卻一樣多？',paragraphs:[
      'A5s 四種花色，四乘上 57.5%，有 2.30 組拿去加。AQo 十二組，十二乘上 19.5%，還有 2.34 組。假如你是 BTN，手裡拿兩張 K，這兩手一組都沒擋住。',
      '換成 BTN 拿 Q♠️Q❤️。小盲原本的十二組 AQo 只剩六組，加到 21bb 的約 1.17 組。A5s 還是 2.30 組。你這次遇上 A5s 的機會才接近 AQo 的兩倍。這裡先只扣你的兩張牌，還沒估 HJ、大盲或棄牌者的底牌。',
      '再看 AJs，從 2.34 組增到 3.86 組。就算只追蹤拿 A 的牌，也要把其他同花 A 一起找出來，才知道少掉的 AQo 有多少組合能補上。',
    ],chart:chart('還沒扣掉對手的底牌，小盲有幾組用這個尺寸加注？',
      paired(sb,depth,aceHands,(id,h)=>handCombos(id,h,raise(id))),
      '80bb 到 100bb，AQo 少 3.54 組。A5s 和 AJs 合起來多 3.82 組。這只算三手，整段加注範圍還有別的變化。','raise',' 組')},
    {title:'同樣剩三組 AA，碰上大對子的機率還是會變',paragraphs:[
      '回到 100bb 的小盲。拿 A♠️5♠️ 或 A♠️Q🔷，兩家各自能拿到的 AA 都剩三組，KK 都還有六組。先估 HJ 和 BTN 至少一家有 AA 或 KK 的機會。拿 A5s 是 10.25%，拿 AQo 卻有 10.88%。',
      '看分母。你擋住 Q🔷，也少碰到 AQ、KQ、QJ。光看 BTN 加到 8bb 的牌，扣 A5s 後還有約 109.44 組，扣 AQo 剩 101.96 組。把 HJ 的牌也放進來，還得確定兩家的牌能同時發到。能出現的配法變少，AA、KK 在裡面的比重就可能升高。',
      '只要再把 QQ 算進去，順序就換了。你手上的 Q 這次擋到了要防的牌，至少一家拿 QQ 以上的機會從 16.19% 降到 14.06%。說一手牌擋得好，先講清楚想擋掉哪一批。',
    ],chart:chart('100bb，估計 HJ 和 BTN 至少一家拿到指定對子的機率',()=>aceHands.flatMap((h,j)=>
      [['KK+',['KK','AA']],['QQ+',['QQ','KK','AA']]].map(([name,target])=>
        [h+' 對 '+name,either(1,['As5s','AsQd','AsJs'][j],target)])),
      '按 HJ 開到 2.3bb、BTN 加到 8bb 的比例，逐組排除撞牌。兩家都有也只算一次。沒推估其他人的牌，也還沒問他們會不會繼續。')},
    {title:'如果只比對 BTN 的勝算，A5s 排最後',paragraphs:[
      '只保留 BTN 一家，讓他把加到 8bb 的牌全都拿來攤牌。A5s 估計只有 45.51% 權益，另外兩手都超過 53%。例如對手拿 AJ，你跟他一起中 A，AQo 通常能贏踢腳，A5s 就怕他的 J。',
      '把全桌放回來看加到 21bb 的 EV。A5s 比棄牌多 0.001bb，AQo 少 0.002bb，AJs 多 0.007bb。三個數字都很小，還可能有取整或收斂誤差。頻率差得遠，沒有足夠證據說 A5s 加注賺得特別多。',
      '假設大盲和 HJ 都棄牌，BTN 平跟。加到 21bb 後，底池有 46.3bb，你和 BTN 各剩 79bb。拿 A♠️5♠️，翻出兩張黑桃就有機會聽最大同花。拿 A♠️Q🔷 想在翻牌直接聽最大同花，得翻出三張黑桃。能走到轉牌、河牌，兩手的價值又要看 BTN 願意留哪些牌。',
    ],chart:chart('100bb，只跟 BTN 加到 8bb 的範圍攤牌，小盲約分到多少？',
      ()=>aceHands.map(h=>[h,againstButton(btn[1],h)]),
      '按花色阻擋和加注頻率估計，平手各分一半。這個試算沒算棄牌、再加注或翻後打法。')},
    {title:'把 5 換成 4 或 6，可以照樣加嗎？',paragraphs:[
      'A♠️4♠️ 也能拿兩張底牌做小順子，翻出兩張黑桃也能聽最大同花。100bb 小盲卻只拿 A4s 加了 7.5%。加和棄差 0.008bb，拿來偶爾替換，代價仍小。',
      'A6s 連用上兩張底牌的順子都做不到，加注要少賺 0.131bb。換成能做小順子的 A3s，也還少賺 0.095bb。能不能做順子只解釋了牌型上的差別，單靠這一點仍選不出小盲的範圍。',
      '同樣 100bb，小盲拿 AQs 加到 21bb，比棄牌多賺約 1.07bb，直接推卻少賺約 2.54bb。即使想避免翻後沒位置，為此放棄加到 21bb 的選擇，一次就損失約 3.62bb。',
    ],chart:chart('100bb 小盲拿同花 A，加到 21bb 比棄牌多賺多少？',
      ()=>['A3s','A4s','A5s','A6s'].map(h=>[h,edge(sb[1],h)]),
      '每手都能擋掉三組 AA，加注的代價仍有差別。原解只有中間兩手會加到 21bb。',null,'bb')},
    {title:'換到大盲，哪一手反而要少加？',paragraphs:[
      '小盲棄牌，你在大盲還是加到 21bb。底池和剛才相同，自己少放半盲，還少一家能反擊。AQo、AJs、ATs 都加得更多，A5s 卻從 57.5% 降到 36.5%，現在比 AQo 還少。',
      '再看一次 EV。大盲 A5s 加比棄少 0.001bb，AQo 加比棄多 0.001bb。這裡寧可先把每次都應該加的 AQs 挑出來，再用邊緣的同花 A 和 offsuit broadway 調整組數。',
    ],chart:chart('100bb 面對相同的 3bet，哪個盲位更常加到 21bb？',
      paired([sb[1],bb[1]],['SB','BB'],[...aceHands,'ATs'],take),
      '小盲還有三家能回應，大盲只剩兩家。每手牌的加注率各自變動，沒有固定多加幾成的規則。','raise')},
  ],
  rule:'先把同花四組、不同花十二組換成實際加注組數。討論阻擋牌時，把想避開的牌列出來，再看自己也擋掉了多少其他牌。',
  transfer:'小盲拿 AQs，有沒有必要為了避開翻後沒位置，直接推 100bb？',
  resolution:'AQs 每次加到 21bb，比棄牌多賺 1.074bb。推比棄牌少賺 2.543bb，直接推和加到 21bb 差了 3.617bb。這比 A5s 多加幾次或少加幾次要緊得多。',
};

const big=['AKo','AKs'];
function calledByButton(){
  const id=sb[0],n=nodes[id],extra=n.depth-0.5,final=n.pot+extra+(n.depth-8);
  return ['KK','QQ','AKo'].flatMap(other=>big.map(h=>{
    const {eq}=versus(btn[0],h,'R8').kept.find(row=>row.name===other);
    return [h+' 對 '+other,+(final*eq-extra).toFixed(2)];
  }));
}

const king={
  id:'deep-reply-cold-king',title:'小盲拿 AKo 一半以上直接推，換成 AKs 怎麼每次都只加到 20.9bb？',
  tags:[...tags,...big,'QQ','全下'],focus:'AKo',holding:'AsKd',
  nodeIds:[...blinds,btn[0]],
  intro:'八人桌，每人 80bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌，BTN 加到 8bb。你在小盲拿 A♠️K🔷，大盲還沒行動。你可以棄牌、加到 20.9bb 或全下。',
  question:'前面已經兩家加注，小盲對上他們，平均一百次還推不到一次。你手裡的 AKo 會是其中一手嗎？',
  feedback:'小盲拿 AKo 有 55.5% 直接推，換成 AKs 一次也不推。即使 AKs 被跟注時能分到更多底池，也要看放棄另一個尺寸有多可惜。',
  sections:[
    {title:'一百次裡面，分母有沒有先挑過牌？',paragraphs:[
      '你只要知道 HJ 和 BTN 已經加注，還沒看小盲的牌，這桌小盲整體推牌率約 0.73%。改成 100bb，仍有約 0.71%。兩次前面的尺寸一樣，小盲較小的加注則從 20.9bb 變成 21bb。',
      '換到大盲，先讓小盲棄牌，兩桌的推牌率反而更低。80bb 大盲約有 4.40% 加到 20.8bb，比小盲加到 20.9bb 的 3.81% 還多。少推跟少打是兩件事。',
      '這四次都沒有平跟選項。要查誰用全下這個尺寸，先把一千多組可能拿到的底牌縮小到真正推的那幾組。',
    ],chart:chart('HJ 開池、BTN 加到 8bb，兩個盲位各有多常直接推？',
      ()=>blinds.map(id=>[label(id),rate(id,'RAI')]),
      '每列都以輪到該位置時的整段範圍為分母。大盲這兩列還多知道了小盲已經棄牌。','jam')},
    {title:'大盲少推了 QQ，卻多了一點 JJ',paragraphs:[
      '80bb 小盲只有兩手會推。十二組 AKo 乘 55.5%，有 6.66 組。六組 QQ 乘 50.5%，有 3.03 組。合計 9.69 組裡，約 69% 是 AKo。這跟「拿到 AKo 時有 55.5% 推」用了不同分母。',
      '大盲的 AKo 和 QQ 都推得更少，卻多了 0.57 組 JJ。原來 JJ 直接推比加到 20.8bb 只少賺 0.008bb。小盲這兩個尺寸差 0.186bb，六組 JJ 都加到 20.9bb。',
      '換成 100bb，兩個盲位都只拿 AKo、QQ 推，JJ 都只加到 21bb。小盲多推了 0.18 組 AKo，卻少推了 0.39 組 QQ，整體推牌率才會往下走。',
    ],chart:chart('80bb，分別有幾組牌在小盲和大盲直接推？',
      paired([sb[0],bb[0]],['SB','BB'],['AKo','QQ','JJ'],(id,h)=>handCombos(id,h,'RAI')),
      '由兩個盲位各手牌的組數乘上推牌頻率，還沒扣掉別人的底牌。兩個位置各算一次，不能把兩列加在一起。','jam',' 組')},
    {title:'兩張牌換成同花，擋住的 AA、KK 沒變',paragraphs:[
      '把小盲的 A♠️K🔷 換成 A♠️K♠️。兩手都讓 AA 從六組減到三組，KK 也一樣。光靠「擋掉最強的兩個對子」，解釋不了這麼大的頻率差。',
      '換的是對手自己能拿到的 AK。你拿不同花，對手能有兩組 AKs 和七組 AKo。你拿同花，他能有三組 AKs 和六組 AKo。假設對手是剛才加到 8bb 的 BTN，他的 AKs 每次加，AKo 只有 91% 加。扣掉你的牌後，一邊剩約 8.37 組 AK，另一邊約 8.46 組。',
      '更值得比的是兩種加注各能留下多少 EV。畢竟兩種 AK 只要不棄牌，都至少加到二十幾盲。',
    ],chart:chart('先指定手裡是哪一種 AK，兩盲會多常全下？',
      paired(blinds,blinds.map(label),big,(id,h)=>rate(id,'RAI',h)),
      '每列只算拿到該手牌時推 80bb 或 100bb 的比例。剩下的部分都用較小的尺寸再加注。','jam')},
    {title:'AKs 推出去明明更賺，為什麼還是不用它推？',paragraphs:[
      '回到 80bb 小盲。你拿 AKo 直接推，比棄牌多賺 3.808bb。拿 AKs 同樣推，多賺 5.444bb。這兩筆帳都已包括前面兩家和大盲可以怎麼回應。',
      '現在把加到 20.9bb 也拿來比。AKo 再多 0.001bb，和直接推幾乎打平，最高頻的動作和略高的 EV 沒對上，可能有取整或收斂誤差。AKs 再多 0.133bb，差距就比較明顯。',
      '假設小盲加到 20.9bb，大盲和 HJ 都棄牌，只有 BTN 跟。底池 46.1bb，你還有 59.1bb 可以打。拿 A♠️K♠️，翻出兩張黑桃就能聽最大同花。翻前直接推同樣有機會成花，卻不能再靠翻後下注讓對手棄牌。',
    ],chart:chart('80bb 小盲，兩個加注尺寸各比棄牌多賺幾個大盲？',
      ()=>big.flatMap(h=>[[h+' 加到 20.9',edge(sb[0],h)],[h+' 推',gap(sb[0],h,'RAI','F')]]),
      '比較 AKo 的兩個選項，再比較 AKs 的兩個選項。用另一手牌全下更賺，無法單獨決定哪手該推。',['raise','jam','raise','jam'],'bb')},
    {title:'只剩 BTN 跟注全下，碰到 QQ 還想讓他跟嗎？',paragraphs:[
      '先做一筆試算。小盲推 80bb，大盲和 HJ 都棄牌。假設 BTN 拿 QQ 跟注。兩家各出 80bb，還有 HJ 的 2.3bb、大盲的 1bb 和前注 1bb，最後分 164.3bb。從你還沒推的那一刻算，得再放 79.5bb。',
      '對 QQ，AKo 約分到 43.11%，乘上 164.3bb 再扣 79.5bb，平均少 8.67bb。AKs 約有 46.09%，仍少 3.77bb。要是三家都棄，你能直接拿下原本的 12.8bb，兩種 AK 都更喜歡 QQ 棄牌。',
      '換成 BTN 拿 AKo 跟。你自己也是 AKo，平均分到一半，算起來多贏 2.65bb。就算你拿 AKs，對 AKo 約有 52.48%，也只多贏 6.72bb。被這手跟注有賺，仍比他棄牌少賺。',
    ],chart:chart('試算 80bb 小盲全下，只有 BTN 拿指定牌跟注時的籌碼 EV',
      calledByButton,'從小盲決定是否推的當下起算，只看這一種結果。按不撞牌的花色估計權益，平手平分，沒有乘上這種跟注出現的機率。',null,'bb')},
    {title:'同樣一次都不推，AA 和 KK 差得有多遠？',paragraphs:[
      '回頭看沒有出現在推牌範圍的 AA。80bb 小盲加到 20.9bb，比推多賺 1.842bb。100bb 加到 21bb 也多賺 1.666bb。手上有 AA，不必急著讓能被你壓住的牌現在就棄掉。',
      'KK 在 80bb 也多賺 0.537bb，到了 100bb 只多賺 0.003bb。兩桌都每次用小一點的尺寸，簡化錯了的代價卻差很遠。至於常常推的 QQ，兩桌的兩個尺寸都幾乎打平。',
    ],chart:chart('小盲從加到 20.9bb 或 21bb 改成全下，EV 怎麼變？',
      paired(sb,depth,['AA','KK','QQ'],(id,h)=>gap(id,h,'RAI',raise(id))),
      '負值表示直接推比較差。兩桌的小盲都拿全部 AA 和 KK 用較小的尺寸做冷 4b。',null,'bb')},
  ],
  rule:'先問手裡這一手能不能推，再問它有沒有更好的加注尺寸。要判斷對手跟注是不是好消息，記得和他棄牌、你直接贏池相比。',
  transfer:'剛才換成 BTN 只拿 AQs 跟你推的 80bb。你手上是 AKo，這次希望他怎麼做？',
  resolution:'希望他跟。AKo 對 AQs 約有 70.18% 權益，乘上 164.3bb 再扣 79.5bb，約多賺 35.81bb，比直接贏下 12.8bb 好得多。這是指定他會跟的試算，不能用 BTN 的 3bet 頻率代替跟注全下的頻率。',
};

export const deepReplyCold=[tens,wheel,king];
