import nodes from '../../data.js';
import {handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {caller,equity,flopLead,group,round} from './short-report-study.js';
import {has,mass} from './ring-four-table.js';

const matchup={depth:60,pot:'3bet',opener:'HJ',defender:'BB',role:'oop',family:'all'};
const hj=caller(matchup),blind=nodes[hj].parent;
const jam='br-'+hj+'-RAI';
const lj='br-c60-BB-LJ-R10.3',co='br-c60-BB-CO-R10.3';
const vsLJ=lj+'-R20.1',vsCO=co+'-R20';
const rate=(id,action)=>round(100*nodes[id].actions.find(a=>a.code===action).freq);
const board=group(matchup,60).board;
const kings=['KsKc','KsKh'];

export const missingHijack={
  id:'ring-four-missing-hijack',matchup,focus:'KK',holding:kings[0],
  nodeIds:[hj,blind,jam,lj,co,vsLJ,vsCO],
  focusByNode:{[blind]:'AKs',[jam]:'88',[vsLJ]:'AQo',[vsCO]:'AQo'},
  tags:['Chip EV','60bb','HJ','LJ','CO','BB','3bet','4bet','KK','全下'],
  flopLead:flopLead(matchup,{hero:'HJ'}),
  title:'60bb，怎麼少了 HJ？從 KK 找出還能打翻牌的 4bet 底池',
  intro:'60bb，你在 HJ 拿 K♠️K☘️ 開到 2.3bb，棄牌到大盲。他加到 10.3bb。換到 LJ，這裡還能加到 20.1bb。在 HJ 卻只剩跟注、棄牌和全下。你選了跟注，翻出 A❤️9🔷5❤️。雖然拿的是 KK，這手牌現在打的仍然是 3bet pot。',
  question:'你找得到 LJ 和 CO 對大盲的 4bet 翻牌報表。中間少了 HJ，表示你在這個位置不會 4bet 嗎？',
  feedback:'你還可以 4bet 全下。大盲跟注就發完五張牌，兩家都不再做決定。剛才那手 KK 是跟了 10.3bb，大盲要在 22.1bb 的 3bet 底池先行動。這篇的翻牌報表就是這一手。',
  transfer:'換到 CO，同樣開到 2.3bb，遇到大盲的 10.3bb。解裡拿 AA 加到 20bb 的比例是零。可以推論 CO 也沒有小一點的 4bet 嗎？',
  resolution:'不能。CO 拿 AA 每次都跟 10.3bb，拿 KK 卻有 2% 加到 20bb。這次有尺寸可以選，只是 AA 沒有用。要分辨這兩件事，先看整個位置有哪些選項，再選一手牌看頻率。',
  rule:'找翻牌報表，先從翻前最後一次加注往回查。兩家都還有後手，才有翻牌決策。看到某手牌某個尺寸是零，先確認其他牌能不能用這個尺寸。',
  sections:[
    {title:'HJ 有 7% 會 4bet，全是同一個尺寸',paragraphs:[
      '你把 2.3bb 補到 10.3bb，多跟 8bb。兩家各放了 10.3bb，加上小盲和前注，翻牌底池 22.1bb，兩家後手各 49.7bb。',
      '如果你要再加注，這份解只能一次加到 60bb。大盲棄牌，到此結束。大盲跟，底池 121.5bb，翻牌仍然會發，卻沒有人能再下注。',
      '實戰中你可以選其他合法尺寸。單靠這裡的資料，無法比較 HJ 加到 20bb 和直接全下的 EV。'
    ],chart:chart('HJ 面對大盲加到 10.3bb，每一百次各怎麼選',()=>[
      ['棄牌',rate(hj,'F')],['跟注',rate(hj,'C')],['全下',rate(hj,'RAI')]],
      '這裡從你已經開池、已經遇到 3bet 才開始數。只有跟注那一列，兩家還要打翻牌。',['fold','call','jam'])},
    {title:'KK 先跟 10.3bb，還留下多少組？',paragraphs:[
      'HJ 的 KK 六組都會開到 2.3bb。大盲加到 10.3bb，KK 有 76% 跟注，剩 4.56 組。另 1.44 組全下。跟注 EV 比全下高 0.001bb，這個差距可能來自收斂誤差。',
      '你如果改拿 AA，跟注就比全下多約 2.15bb。六組都跟，全部可以打翻牌。大盲不能看到你跟注就把 AA 刪掉。',
      '再拿 AK 試試。同花的四組有 59.8% 跟注，剩約 2.39 組。不同花的十二組卻全下了。這就是為什麼在 HJ 跟注之後，你還能翻出最大踢腳頂對，卻少了大部分 AK。'
    ],chart:mass('同樣在 HJ，六組 KK 和六組 AA 去了哪裡',()=>['KK','AA'].flatMap(h=>[
      [h+' 跟注',handCombos(hj,h,'C')],[h+' 全下',handCombos(hj,h,'RAI')]]),
      '看見 AA 全下是零，仍可在這個位置選到全下。至於加到 20bb，這裡連選項都沒有。',['call','jam','call','jam'])},
    {title:'往前坐一位、往後坐一位，又有了較小的 4bet',paragraphs:[
      '坐到 LJ，KK 有 50.5% 會 4bet 到 20.1bb，留下 3.03 組。假設你在大盲拿 A7s 跟注，翻到 A97，這三組 KK 都是可能向你跟注的較弱成牌。',
      '到了 CO，KK 有 98% 跟注，只剩 2% 加到 20bb，合計 0.12 組。這兩個行動的 EV 只差 0.008bb，不能把 2% 當成需要精確記住的比例。',
      '再把所有牌都看一遍。LJ 面對 10.3bb，約 3.23% 加到 20.1bb。CO 加到 20bb 的比例只有約 0.11%。CO 還是有這個底池，只是很少出現。'
    ],chart:mass('大盲加到 10.3bb，開池者拿多少組 KK 和 AA 再加到約 20bb',()=>['KK','AA'].flatMap(h=>[
      ['LJ '+h,handCombos(lj,h,'R20.1')],['CO '+h,handCombos(co,h,'R20')]]),
      'CO 的 AA 是有 20bb 這個選項，卻全都跟注。HJ 沒有對應選項，所以這張圖沒有 HJ 這一列。','raise')},
    {title:'同樣寫著大盲跟注，哪一次還要打翻牌？',paragraphs:[
      '你在 LJ 加到 20.1bb，大盲多跟 9.8bb，後手 39.9bb。你在 CO 加到 20bb，大盲多跟 9.7bb，後手 40bb。這兩次才會有大盲先做決定的 4bet 翻牌。',
      '你在 HJ 全下，大盲得再跟 49.7bb。他還有約 41% 跟注，看起來比前兩次都多。可是前兩次他都還能再加注，大盲自己全下的部分沒有算成跟注。',
      '例如大盲拿 KK，遇到 20.1bb 和 20bb 都會推，遇到 HJ 的 60bb 就只能用跟注把籌碼放完。三次都沒有棄牌，卻只有一次叫做跟注。'
    ],chart:chart('大盲面對三種 4bet，有多少比例選擇跟注',()=>[
      ['對 LJ 20.1bb',rate(vsLJ,'C')],['對 CO 20bb',rate(vsCO,'C')],['對 HJ 全下',rate(jam,'C')]],
      '這三列各從大盲已經面對該次加注開始算。不能把最高的一列解讀成大盲最常防守。','call')},
    {title:'把能跟注的手牌翻開來',paragraphs:[
      '大盲拿 AQo 對你在 HJ 的全下，10.248 組都棄牌。可是在 LJ 和 CO 的 4bet 底池，他卻能分別拿約 5.62 和 9.17 組 AQo 打翻牌。',
      '大盲拿 AA 也有差別。對你在 LJ 的 20.1bb，他跟 36.5%。對你在 CO 的 20bb，他跟 68.5%。兩邊的其他 AA 都推了。所以在 CO 加到 20bb、大盲跟注的翻牌，大盲可以有 AA，你自己卻沒有。',
      '反過來，大盲面對 HJ 全下，甚至會拿 88 跟注。但他先拿 88 加到 10.3bb 的只有 9.6%，六組只剩 0.576 組。走到這裡的 88 全部跟注，之後都不用再下注。'
    ],chart:mass('大盲跟了 4bet 還有後手，AQo 和 AA 各有幾組',()=>['AQo','AA'].flatMap(h=>[
      ['對 LJ '+h,handCombos(vsLJ,h,'C')],['對 CO '+h,handCombos(vsCO,h,'C')]]),
      '每列先看大盲加到 10.3bb 的組數，再乘他跟注 4bet 的比例。這裡還沒扣掉你的底牌。','call')},
    {title:'回到 HJ 真正要打的 A❤️9🔷5❤️',paragraphs:[
      '你拿黑桃和梅花 K 跟了 10.3bb。大盲先行動，在這張翻牌下注 69.67%。他原本的 3bet 裡面還有全部 AK。扣掉紅心 A 和你手上的兩張 K，剩下三張 A 乘兩張 K，共六組。',
      '如果把 K☘️ 換成 K❤️，對手的 AK 還是六組。這次你對這批牌的權益卻從約 4% 增到約 9%。下面把對手固定成 A🔷K🔷，先發一張 7❤️。',
      '你拿兩張黑色 K，只剩 K❤️ 能贏。拿 K♠️K❤️，除了最後一張 K☘️，還多九張紅心。河牌 9❤️ 也能贏 AK，但若大盲拿 A🔷A☘️，他就用三張 A 和一對 9 擊敗你的同花。'
    ],chart:chart('HJ 跟了 10.3bb，兩種 KK 在 A95 對上大盲的權益',()=>[has('AKs','AKo'),undefined].flatMap((keep,i)=>
      kings.map((hero,j)=>[(j?'有紅心':'無紅心')+(i?' 對全部':' 對 AK'),equity(matchup,'BB',board,hero,keep)])),
      '這次算的是大盲加到 10.3bb 的牌，還沒限定他翻牌下注。你在 HJ 跟注後，手裡還有 49.7bb。'),
      riverStudy:{board:board+'7h',seats:['HJ','BB'],hands:[kings,['AdKd','AdAc']],initial:'9h'}},
  ],
};
