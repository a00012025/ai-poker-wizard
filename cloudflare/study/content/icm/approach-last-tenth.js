import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {pair} from '../../pressure-pair.js';
import {rate} from '../../third-weights.js';

const front=['UTG','UTG+1','LJ','HJ'],late=['CO','BTN'];
const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const five=spot=>['s17636','t9572','t9524','t11588','t11601'].map(t=>t+'-'+spot);
const byStage=(ids,read)=>ids.map((id,i)=>[stages[i],read(id)]);
const full=[8026,9572,9524,11588,11601].map(t=>'cold-'+t+'-UTG-BB');
const atTen=(seat,role='back')=>'cold-11588-'+seat+'-'+role;
const first=seat=>'t11588-'+seat;
const blind=seat=>'t11588-BB-'+seat;
const small=seat=>(['UTG',...late].includes(seat)?'cold-':'od-')+'11588-'+seat+'-SB';
const big=seat=>'fu-11588-'+seat+'-R9.9-BB';
const back=seat=>'fu-11588-'+seat+'-R9.9-back';
const later=[9524,11588,11601].map(t=>'cold-'+t+'-BTN-back');
const tags=['翻前','ICM','Chip EV','泡沫','盲位短碼','SB','BB','9.9bb'];
const ev=' GTOW EV';
const round=v=>+v.toFixed(2);
const pct=v=>round(100*v);
const continuePct=(id,h)=>round(100-rate(id,'F',h));
const jam=(id,h)=>rate(id,nodes[id].actions.find(a=>a.jam).code,h);

// Compare one opponent at a time after removing the hero's actual ranks
// and suit relationship. Never treat this as the equity of a three-way pot.
function facing(seat,h,code='R9.9'){
  const id=code==='R2'?first(seat):small(seat);
  return opposition(nodes[id],h).find(group=>group.code===code);
}
function aces(seat){
  const {kept}=facing(seat,'AQo');
  const weight=rx=>round(kept.reduce((sum,{name,w})=>sum+(rx.test(name)?w:0),0));
  return [[seat+' 弱 A',weight(/^A[JT2-9]/)],[seat+' AA、AK',weight(/^A[AK]/)]];
}

export const approachLastTenth=[
  {
    id:'approach-last-tenth-aq',title:'小盲加到 9.9bb，大盲的 AQo 怎麼只差一個位置就能推了？',
    tags:[...tags,'UTG','UTG+1','LJ','HJ','AQo','99'],focus:'AQo',
    thirdStudy:'third/11588/UTG-9.9-BB/AQo/opener',
    approachStudy:'approach/far/BB-UTG/160/AQo/jam/250',
    pressurePreset:{track:'far',remaining:160,hero:7,villain:0},
    nodeIds:[...front.map(big),...front.map(small),first('UTG'),first('UTG+1'),
      blind('UTG+1'),...five('BB-UTG'),...full],
    holding:'AsQd',
    intro:'千人賽剩 160 人。UTG 有 45bb，開到 2bb，一路蓋到 10bb 的小盲。他加到 9.9bb。你在大盲有 15bb，手上 A♠️Q🔷。你決定以後，UTG 還能回應。',
    question:'把開池方往後移一席，換成 50bb 的 UTG+1 開到 2bb。小盲一樣加到 9.9bb。兩家長碼都能把你打出局，這手牌還會差多少？',
    feedback:'UTG 開池，你有 99.8% 蓋牌。UTG+1 開池，換成有 79.11% 推到 15bb。先把小盲那一注拿掉，看原本你的 AQo 是怎麼打的。',
    sections:[
      {title:'大盲怕的是哪一注？',paragraphs:[
        '這桌從 UTG 到大盲依序是 45、50、35、25、40、20、10、15bb。小盲如果蓋，輪到你面對 2bb，這兩個位置開池，你的 AQo 都直接推。你把手上的 15bb 全推進去，還有機會讓開池方棄牌。',
        '小盲先加到 9.9bb，底池就從 4.5bb 變成 13.9bb。他已經放過小盲，只再放了 9.4bb，還留著 0.1bb。你手上還有 14bb 可以推。即使把開池方趕走，也很難期待小盲把這筆錢一起讓給你。',
        '這份解裡大盲只能棄牌或全下。下面的範圍圖先還原小盲棄牌、你直接面對 UTG 的 2bb。要逐手核對 9.9bb，文末的第一個決策就從那裡開始。',
      ],chart:chart('剩 160 人，BB 拿 AQo 推到 15bb 的頻率',()=>front.slice(0,2).flatMap(p=>[
        [p+' 只對 2',jam(blind(p),'AQo')],[p+' 遇 9.9',jam(big(p),'AQo')],
      ]),'小盲加到 9.9bb 時，對 UTG 全下的 EV 比棄牌少 0.06891 GTOW EV。對 UTG+1 推卻多 0.04205。這裡的 EV 衡量獎金 EV，單位和籌碼不同。','jam')},
      {title:'兩個開池範圍都能藏著 AA，比例卻不同',paragraphs:[
        '大盲拿走一張 A、另一張 Q，對方的 AA 剩三組，KK 六組，QQ 三組，AK 十二組。這二十四組牌，UTG 和 UTG+1 都會拿來開 2bb。',
        '把所有能開 2bb 的牌都算進來，扣掉你的底牌，UTG 約有 253.46 組，UTG+1 約有 328.71 組。原來的二十四組，從開池範圍的 9.5% 變成 7.3%。就算大牌一張都沒少，遇到這批牌的比率也不一樣。',
        '為了看清楚另外一家的影響，把你和兩個對手分開，各做一次單挑攤牌估算。每對手牌以 25 萬次模擬的權益，乘上扣掉你手牌後還能走到這個尺寸的組數，再除以總組數。',
      ],chart:chart('假設分別攤牌，AQo 對開到 2bb 或加到 9.9bb 的範圍',()=>front.slice(0,2).flatMap(p=>[
        [p+' 開池',pct(facing(p,'AQo','R2').eq)],[p+' 後小盲',pct(facing(p,'AQo').eq)],
      ]),'開池往後移，AQo 對兩家都變好。每列只放一個對手，沒把另一家的牌也扣掉，不能把兩列相乘當成三家攤牌的勝率。')},
      {title:'小盲多拿了哪些你想碰到的 A？',paragraphs:[
        '對 UTG，小盲用 4.19% 加到 9.9bb。對 UTG+1 用到 6.26%。你拿 A♠️Q🔷，面對的這一注約從 44.14 組變成 65.57 組。單看組數還不夠，增加的是大對子還是小踢腳的 A？',
        '拿 A9o 試算。你擋了一張 A，原本十二組剩九組。面對 UTG，小盲沒有拿它加到 9.9bb。換成 UTG+1，九組裡用約 45.08%，就多了 4.06 組。假設最後五張公共牌是 A、8、6、4、2，沒有同花，兩家都只有一對 A，你那張 Q 就贏了他的 9。',
        '把 AJ 以下的 A 全加起來，這批牌從小盲加注範圍的四分之一多，變成約三分之一。反過來，AA 和 AK 的絕對組數也增加了，卻沒長得這麼快。',
      ],chart:chart('BB 拿 AQo，SB 加到 9.9bb 的兩群 A',()=>front.slice(0,2).flatMap(aces),
        '若實戰小盲面對這兩個位置的開池都只會拿很強的 A 加這一注，第二桌多出來的好處就少了一截。先觀察他會不會拿 A9o 這種牌出手。',null,' 組')},
      {title:'再往後移到 LJ，99 反而縮回去',paragraphs:[
        '只看位置，很容易把後面幾席一路放寬。大盲的 99 卻從對 UTG+1 推約 68%，到 LJ 只推約 57%。同一段 AQo 從約 79% 推到幾乎全部直接推。',
        '換你拿 99，最怕的是 TT 以上。這些大對子在小盲的 9.9bb 裡，對 UTG+1 約有 12.53 組，占 77.26 組的 16%。對 LJ 剩 9.50 組，分母卻只剩 51.38 組，比率回升到約 18.5%。',
        '拿 AQo 時，AA 和 AK 加起來從約 8.14 組降到 2.96 組。口袋對跟大 A 最不想遇到的對象不同，看到的方向也就不一定一樣。',
      ],chart:chart('小盲加到 9.9bb，BB 推 15bb 比蓋牌多多少獎金 EV？',()=>['UTG+1','LJ'].flatMap(p=>
        ['99','AQo'].map(h=>[p+' '+h,gap(big(p),h,'R15','F')])),
        'LJ 開池時 99 只多 0.00368，精確分頻可能受收斂影響。再往後換 HJ 開，99 又接近全部直接推。這些都是各自決策內的 EV 差。',null,ev,2)},
      {title:'把小盲最後 0.1bb 也推進去，才能一路比到泡沫',paragraphs:[
        '固定 UTG 開到 2bb。五份解都能查到小盲全下 10bb、大盲拿 AQo 的決策。只算籌碼的 Chip EV 和千人賽剩 250 人時都推。剩 180 人開始常蓋，剩 160 人對全下只剩 0.11% 再推。',
        '剩 160 人時，你對 45bb 的 UTG 單挑全下，風險溢價約 16.42%。這裡用 ICM 估算出局的代價，看你比純算籌碼多需要多少勝率才打平。換成 UTG+1，四捨五入後仍是 16.42%。光靠誰能 cover 你，解釋不了前面的跳動。',
      ],chart:chart('UTG 開 2bb，SB 全下 10bb，BB 拿 AQo 再推的頻率',()=>byStage(full,id=>jam(id,'AQo')),
        '五個階段只有剩 160 人時小盲能另選 9.9bb。這張圖每一站都只取全下 10bb 的回應。單挑風險溢價也不能直接加在三人池的賠率上。','jam')},
    ],
    rule:'遇到第二家加注，分別問開池範圍裡有多少強牌、小盲加注裡多了哪些會被你壓住的牌。自己的底牌一換，兩個分母都要重算。',
    transfer:'小盲加到 9.9bb，大盲能不能照剛才的 15bb 直接算單挑勝率？',
    resolution:'開池方還能跟注。假設小盲補完最後 0.1bb，開池方棄牌，大盲多出的 5bb 會退回。開池方若跟到 15bb，兩人才會各拿這 5bb 另爭邊池。',
  },
  {
    id:'approach-last-tenth-suited',title:'BTN 開 2bb，大盲的 ATs 多半只跟，多一個人怎麼反而全部直接推？',
    tags:[...tags,'BTN','CO','ATs','ATo','88','邊池'],focus:'ATs',
    thirdStudy:'third/11588/BTN-9.9-BB/ATs/opener',
    approachStudy:'approach/far/BB-BTN/160/ATs/call/chip',
    pressurePreset:{track:'far',remaining:160,hero:7,villain:5},
    nodeIds:[big('BTN'),big('CO'),...five('BB-BTN'),blind('CO'),
      ...late.map(small),...late.map(p=>atTen(p,'BB')),first('BTN'),first('CO')],
    holding:'AsTs',
    intro:'千人賽剩 160 人，20bb 的 BTN 開到 2bb。你在大盲有 15bb，拿 A♠️T♠️。小盲只有 10bb，他把其中 9.9bb 推到桌上，留著 0.1bb。',
    question:'如果小盲棄牌，ATs 有八成只跟。現在多一個人，BTN 還能 cover 你，怎麼反而每一次都把 15bb 推進去？',
    feedback:'兩次的「不推」差很多。第一次還能補 1bb 看翻牌，第二次這份解裡只剩棄牌。先算一算放棄推牌時，自己手上還有什麼選擇。',
    sections:[
      {title:'把小盲拿掉，看看 1bb 買得到什麼',paragraphs:[
        'BTN 開到 2bb，小盲蓋，桌上有 4.5bb。大盲補 1bb 就能結束翻前行動。A♠️T♠️ 有機會中頂對，也能聽到最大的黑桃花。就算 BTN 打得比較緊，你也有一條便宜的路可以走。',
        '同樣是 20bb BTN、10bb 小盲、15bb 大盲。只算籌碼 EV 時，大盲 ATs 幾乎都推。千人賽剩 250 人和 180 人，跟注還是不多，但有九成多改成非全下 3bet。剩 250 人加到 5bb，剩 180 人加到 4.5bb。',
        '到剩 160 人，跟注從約 8% 跳到約 82%。下方的五階段對照只看小盲棄牌的情況。開池價格一樣，BTN 選擇用 2bb 開哪些牌，以及大盲的加注尺寸，都會隨賽程改變。',
      ],chart:chart('小盲棄牌，BB 拿 ATs 跟 BTN 的 2bb',()=>byStage(five('BB-BTN'),id=>rate(id,'C','ATs')),
        '剩 160 人，BTN 開到 2bb 的牌只占全部手牌約 28%。另有約 27% 直接推到兩盲最多能跟注全下的 15bb，已經不在這次對抗裡。','call')},
      {title:'把小盲放回來，重新找推牌最需要贏過的動作',paragraphs:[
        '剩 160 人，小盲棄牌後，大盲拿 ATs 推 15bb，比棄牌多 0.48348 GTOW EV。可是平跟比棄牌多 0.50676，加到 4.5bb 也多 0.50527。推雖然能賺，平跟和加到 4.5bb 卻都更好。',
        '接著小盲加到 9.9bb。你已經放了 1bb，再放 14bb 就全下。這份解在這裡沒有給大盲平跟的選項。全下比棄牌多 0.35359 GTOW EV，於是大盲拿 ATs 每次都推。',
        '如果實戰有玩家會平跟 9.9bb 留 5.1bb，我們不能拿這兩欄去回答平跟值多少。開池的 BTN 還能再加，這也和剛才只補 1bb 就能看到翻牌完全不同。',
      ],chart:chart('各自和棄牌比較，BB 拿 ATs 能多賺多少？',()=>[
        ['只跟 2',gap(blind('BTN'),'ATs','C','F')],['加到 4.5',gap(blind('BTN'),'ATs','R4.5','F')],
        ['對 2 推',gap(blind('BTN'),'ATs','R15','F')],['對 9.9 推',gap(big('BTN'),'ATs','R15','F')],
      ],'前三列是同一個決定，最後一列已換一個底池。先各自在自己的選項裡排順序，就知道推得更勤的原因可以是少了更好的選擇。',['call','raise','jam','jam'],ev)},
      {title:'如果只有小盲把最後 0.1bb 補進去',paragraphs:[
        '試一個 BTN 會蓋牌的情況。小盲補完最後 0.1bb，你放的 15bb 有 5bb 退回。兩盲各出 10bb，加上 BTN 已經放的 2bb 和全桌前注 1bb，最後底池 23bb。相對於現在棄牌，只多冒 9bb 的風險。',
        '先把小盲加到 9.9bb 的牌全留著，扣掉大盲手裡的兩張，讓兩家攤牌。對 BTN 開池後的這一注，ATs 大約有 56% 權益。小盲範圍裡，光是踢腳不到 T 的 A 就約有 38 組，遇到這批平均能拿到七成以上。',
        '另一頭，BTN 開池時小盲的 AA 和 KK 都有 99.97% 加到 4bb，兩手都沒拿去加 9.9bb。看到這麼大的加注，會擔心他拿著 AA 或 KK。偏偏這兩手大對子都去了較小的尺寸。若實戰小盲用同一個大尺寸打所有強牌，這個好處就少了。',
        '這裡每對手牌用 25 萬次模擬估算，只扣了自己的牌，假設小盲每次都跟注，沒有再扣 BTN 棄牌的牌。若確實只打這個單挑，籌碼上打平只需要 9 除以 23，約 39%。',
      ],chart:chart('若只對 SB 的 9.9bb 範圍攤牌，大盲能拿多少？',()=>late.flatMap(p=>['ATs','ATo'].map(h=>[
        p+' 開 '+h,pct(facing(p,h).eq),
      ])),'即使把黑桃 T 換成方塊 T，四種情況都高過 39%。這個算法只處理了 BTN 或 CO 棄牌的情形。要找真正的邊界，得把他放回來。',null,'%',3)},
      {title:'BTN 也跟 15bb，哪一家能贏走邊池？',paragraphs:[
        '假設 BTN 跟到 15bb，小盲也跟滿。三家各放 10bb，外加前注，主池有 31bb。BTN 和大盲各多放的 5bb 另成一個 10bb 的邊池，小盲就算拿 AA 也分不到它。',
        '若小盲最大，你是第二大，輸了主池還能帶走 10bb。若 BTN 最大，他獨拿兩個池，你就被淘汰。BTN 跟注全下後輸掉了至少還剩 5bb。把開池方換成 40bb 的 CO，他跟注全下後輸掉了還有 25bb。',
        '用獨立籌碼模型衡量，CO 對大盲單挑的風險溢價約 2.11%，BTN 卻要 9.44。這表示 BTN 為了保住獎金權益，通常需要更多勝率才願意打這一仗。不能把兩個數字當成這手三人池的實際跟注率。',
      ],chart:chart('SB 加到 9.9bb，BB 推相對棄牌的獎金 EV 差',()=>late.flatMap(p=>['ATs','ATo'].map(h=>[
        p+' 開 '+h,gap(big(p),h,'R15','F'),
      ])),'ATs 兩次都推。ATo 在 CO 開池時全部棄牌，BTN 開池卻約 88% 推。小盲的牌、開池方手裡的牌和承受出局風險的能力都在變。',null,ev,2)},
      {title:'真的是多了那 0.1bb 才敢推嗎？',paragraphs:[
        '回到 BTN 開池的情況。小盲把 10bb 全下，大盲的 ATs 還是全部直接推，ATo 也有約 88% 推。兩次都已經沒有便宜看翻牌的選項。用 88 和 77 再測一次，會看見更明顯的分界。',
        '小盲棄牌，88 和 77 幾乎都只跟 2bb。換成小盲先加到 9.9bb，88 推有正值，77 推卻比棄牌低約 0.148 GTOW EV。遇到小盲全下 10bb，這條線也還在兩手之間。',
      ],chart:chart('BTN 開到 2bb，BB 拿口袋對再推 15bb 的頻率',()=>[
        ['88 對 2',jam(blind('BTN'),'88')],...['88','77'].flatMap(h=>[
          [h+' 對 9.9',jam(big('BTN'),h)],[h+' 對 10',jam(atTen('BTN','BB'),h)],
        ]),
      ],'只在剩 160 人時能這樣比。若 BTN 實戰連小對子都愛跟注，先重估你拿 ATs 能贏到多少邊池，別直接套用他棄牌時的 39%。','jam')},
    ],
    rule:'先看平跟能不能結束翻前行動。考慮再推時，把只有短碼跟注和長碼也跟注分開算，才知道自己實際在冒多少風險。',
    transfer:'大盲最後蓋了，原本開到 2bb 的那家，能不能直接把 9.9bb 當成全下 10bb？',
    resolution:'他可以補 7.9bb 跟注，也可以一次補 8bb 加到 10bb，讓小盲決定要不要打光。要判斷這個差別有多重要，先比較兩個動作各自的 EV。',
  },
  {
    id:'approach-last-tenth-king',title:'小盲加到 9.9bb，LJ 拿 KTs 常跟，換成 HJ 勝率更高卻幾乎全部棄牌？',
    tags:[...tags,...front,'KTs','KJs','風險溢價'],focus:'KTs',
    thirdStudy:'third/11588/LJ-9.9-back/KTs/opener',
    approachStudy:'approach/far/LJ/160/KTs/raise/180',
    pressurePreset:{track:'far',remaining:160,hero:2,villain:6},
    replayFrom:back('LJ'),
    nodeIds:[...front.map(back),...front.map(small),...five('LJ'),first('UTG'),first('UTG+1'),first('HJ'),'fu-11588-HJ-back'],
    holding:'KsTs',
    intro:'千人賽剩 160 人。你坐 LJ 有 35bb，拿 K♠️T♠️ 開到 2bb。小盲 10bb，加到 9.9bb，大盲棄牌。輪回你，桌上已經有 13.9bb。',
    question:'換你坐 25bb 的 HJ，小盲加到 9.9bb 的牌更多了。你的 KTs 對他更有勝算，為什麼反而有 99.81% 棄牌？',
    feedback:'先看值不值得再投將近 8bb。確定要玩，才需要比較跟到 9.9bb 和加到 10bb。這兩個決定的代價差得很遠。',
    sections:[
      {title:'兩個位置都要開，為什麼要先看開池範圍？',paragraphs:[
        '8 人桌，前四家分別是 UTG 45bb、UTG+1 50bb、LJ 35bb 和 HJ 25bb。後面依序有 40、20、10、15bb。前面一路蓋到你，這四席的 KTs 在五份解裡都開到 2bb。',
        '拿 LJ 來說，從只算籌碼 EV 到剩 152 人，整體開到 2bb 的範圍從約 21% 多到約 31%。同一手 KTs 留在裡面，身邊卻多了一大批其他手牌。小盲加注時，對付的正是這整群牌。',
        '用下面的範圍圖，能追到五個階段的第一個決定。往後這個 9.9bb，五個階段裡只有剩 160 人這份解讓小盲選，不能拿其他四站面對 10bb 全下的打法補進來。',
      ],chart:chart('35bb 的 LJ，輪到他第一個入池時開到 2bb 的比例',()=>byStage(five('LJ'),id=>rate(id,'R2')),
        '能不能開 KTs，不代表遇到加注就一定要防守。到第二次決定時，原先放的 2bb 已經在池裡。','raise')},
      {title:'大盲棄牌以後，這個全下究竟要再放多少？',paragraphs:[
        '小盲加到 9.9bb，還有 0.1bb。你補 7.9bb，底池變 21.8bb，兩個人都有籌碼看到翻牌。你改成多放 8bb 加到 10bb，對手只剩下最後 0.1bb 要決定。這個動作在解裡叫全下，因為兩人最多只能各打 10bb。',
        '拿 35bb 的 LJ 來說，打滿後自己還有 25bb。KTs 平跟約 42.64%，加到 10bb 約 49.91%，只剩 7.45% 蓋牌。兩種繼續方式相加，再拿同一個動作順序回頭比另三席。',
        '最前面 UTG 幾乎全部棄牌，下一席 UTG+1 全部繼續，到了 HJ 又只剩 0.19%。位置往後，反抗比例沒有一路升高。',
      ],chart:chart('開到 2bb 後遇上 9.9bb，大盲棄牌，KTs 繼續的比例',()=>front.map(p=>[p,continuePct(back(p),'KTs')]),
        '這裡以 100% 扣掉棄牌率。平跟和加到 10bb 都算繼續，但一個還有翻牌，另一個只等對手把最後 0.1bb 放進來。')},
      {title:'對方拿到比較多弱牌，先驗算勝率有沒有真的增加',paragraphs:[
        '你拿 K♠️T♠️，先去掉小盲所有會用到 K♠️ 或 T♠️ 的牌。面對 LJ，小盲加到 9.9bb 的範圍剩約 50.85 組。換成 HJ 開，他能拿到約 81.03 組。每手按這個尺寸的下注比例計入。',
        '例如小盲拿 QTs，對 LJ 每次蓋，對 HJ 有 21.11% 加到 9.9bb。四組 QTs 扣掉 Q♠️T♠️，剩下三組乘上這個比例，約多了 0.63 組。兩人都中 T 時，對手可能會拿這手牌跟注。',
        '把每對手牌 25 萬次模擬的攤牌權益，乘上小盲該手牌的剩餘組數，整體從 38.56% 升到約 40%。這裡只問若能直接看完五張公共牌會分到多少，還沒算獎金，也沒讓雙方操作最後那一點籌碼。',
      ],chart:chart('固定開池方拿 KTs，對小盲 9.9bb 範圍的單挑權益',()=>front.map(p=>[p,pct(facing(p,'KTs').eq)]),
        '全部都是同一個價格，四個位置裡 HJ 對小盲的權益最高。只按攤牌勝率由高排到低，會把最常蓋的兩個位置排在頭尾。')},
      {title:'兩家都能 cover 小盲，承受的壓力還差在哪裡？',paragraphs:[
        '假設雙方都打到 10bb，底池是 22bb，包含大盲留下的 1bb 和全桌前注 1bb。你要再花 8bb，純算籌碼的所需勝率是 36.36%。沿用剛才的兩個加注範圍，只按攤牌分到的籌碼看，兩個位置都過了這個門檻。',
        '可是 35bb 的 LJ 棄牌剩 33bb，打滿輸掉還有 25bb。25bb 的 HJ 棄牌剩 23bb，輸了只剩 15bb。相對於棄牌後手裡的籌碼，這次多冒的 8bb 分別占約 24% 和 35%。',
        '獨立籌碼模型會把這些損失換成預期獎金。風險溢價用兩家單挑打光有效籌碼的情境，衡量按獎金計算時，打平所需的勝率比只算籌碼時多多少。',
      ],chart:chart('剩 160 人，開池方對小盲的風險溢價',()=>{
        const table=tables.find(t=>t.id==='t11588');
        return front.map((p,i)=>[p,pct(pair(table,i,6).rp)]);
      },'從 LJ 換 HJ，多約 1.58%，已接近剛才多出來的 1.44% 權益。這是桌上兩人間的壓力比較。現在已投 2bb、有死錢，不能直接把這一列加到 36.36%。',null,' 個百分點',2)},
      {title:'不要把 42.64% 平跟背成一條翻牌計畫',paragraphs:[
        '看 LJ 的原解。KTs 跟到 9.9bb 比棄牌多 0.00428 GTOW EV，加到 10bb 多 0.00435。兩個動作只差 0.00007。這個差距很小，求解的收斂程度可能影響混合比例。光看 LJ 有接近一半平跟，還不能斷定是哪些翻牌讓他想跟。',
        '換 HJ，兩個動作各自比蓋牌少約 0.036。把 T 換成 J，對小盲這一注的單挑權益升到約 41.74%，加到 10bb 已經能賺，KJs 也真的有約 94% 這樣打。',
        '實戰先確認他有沒有拿 QTs、QJs 這一類牌加那麼大。只拿大 A、口袋對和能壓住你踢腳的 K 加注，剛才微賺的 KTs 就很容易先失去繼續的理由。',
      ],chart:chart('讓小盲面對最後 0.1bb，加到 10bb 相對蓋牌的 EV 差',()=>['LJ','HJ'].flatMap(p=>['KTs','KJs'].map(h=>[
        p+' '+h,gap(back(p),h,'R10','F'),
      ])),'HJ 加到 10bb，拿 KTs 比棄牌少賺，換成 KJs 就多賺。先分清哪一手值得繼續，再比較跟到 9.9bb 和加到 10bb。',null,ev)},
    ],
    rule:'先看同一個尺寸裡，對方多出了哪些你能贏的手，再看這一注會削掉自己多少後手。能 cover 對手，仍然會有獎金壓力。',
    transfer:'小盲直接推到 10bb，能用這張表判斷 HJ 的 KTs 要不要跟嗎？',
    resolution:'要另外看小盲推 10bb 的範圍。大盲棄牌，HJ 再補 8bb 就能爭 22bb。KTs 這次全部棄牌，跟注比棄牌少 0.06693 GTOW EV。換成 KJs，HJ 有 99.99% 跟注全下。這兩手的跟棄分界沒變，但小盲已經打光，HJ 也就沒有再加注的選項了。',
  },
  {
    id:'approach-last-tenth-button',title:'小盲少推 0.1bb，BTN 的 A7o 為什麼有一半只跟？',
    tags:[...tags,'BTN','UTG','CO','A7o','A6s','QTo'],focus:'A7o',
    thirdStudy:'third/11588/BTN-9.9-back/A7o/opener',
    approachStudy:'approach/far/BTN/160/A7o/raise/152',
    pressurePreset:{track:'far',remaining:160,hero:5,villain:6},
    nodeIds:[back('BTN'),...later,...five('BTN'),small('BTN'),back('UTG'),atTen('UTG'),back('CO'),atTen('CO')],
    holding:'As7d',
    intro:'千人賽剩 160 人。你在 BTN 有 20bb，拿 A♠️7🔷 開到 2bb，10bb 的小盲加到 9.9bb，15bb 的大盲棄牌。你可以蓋牌、補到 9.9bb，或讓小盲決定要不要跟完最後的 0.1bb。',
    question:'直接面對小盲的 10bb 全下，A7o 每次都跟。現在對手還有一點籌碼，跟注卻只剩約 48%。其餘的 A7o 都去哪了？',
    feedback:'真正棄牌的只有 0.02%。要讀懂那四成多跟注，先從這手牌有幾組會開到 2bb 開始。',
    sections:[
      {title:'A7o 十二組，哪些先從這條路消失了？',paragraphs:[
        'BTN 雖然有 20bb，身後只有 10bb 和 15bb。開到 15bb 就能讓兩家都面對全下，自己最差還剩 5bb。坐到 BTN 的十二組 A7o 裡，剩 160 人這份解有 39.56% 已經選了這個動作。',
        '另有 60.44% 開到 2bb，約 7.25 組。接下來要比較的是這 7.25 組 A7o 在小盲加到 9.9bb、大盲棄牌後，有多常跟注。',
        '拿同一桌一路比下去，純籌碼和剩 250 人時，A7o 都推到 15bb，連一組都沒開 2bb。剩 180 人全開 2bb，再往泡沫走，全下的部分又逐漸增加。',
      ],chart:chart('BTN 拿 A7o，第一個動作就選 2bb 的頻率',()=>byStage(five('BTN'),id=>rate(id,'R2','A7o')),
        '前兩站的 0% 是確實沒開到 2bb。下一步小盲若反擊，BTN 用這手牌怎麼回應就無從觀察，不能記成棄牌率 100%。','raise')},
      {title:'小盲還有籌碼，跟注就還沒打完',paragraphs:[
        '面對小盲推 10bb，大盲棄牌，現在你再放 8bb，最終底池 22bb，雙方把五張公共牌看完。小盲只加到 9.9bb，你補 7.9bb 跟注，翻牌有 21.8bb，對手還能決定怎麼用那 0.1bb。',
        '另一個選擇是你直接加到 10bb。桌上只剩一個 10bb 對手，解裡把這個加注算成全下。你還留著自己的 10bb，小盲則要決定要不要把最後一點也放進來。',
        'A7o 選跟注有 47.62%，加到 10bb 有 52.37%。兩個動作分別比蓋牌多 0.13829 和 0.13827 GTOW EV。差距小到求解收斂都可能影響分配，最值得記得的是幾乎不蓋。',
      ],chart:chart('剩 160 人，大盲棄牌後 BTN 的 A7o',()=>[
        ['對 9.9 跟',rate(back('BTN'),'C','A7o')],['加到 10',rate(back('BTN'),'R10','A7o')],
        ['對 9.9 蓋',rate(back('BTN'),'F','A7o')],['對 10 跟',rate(atTen('BTN'),'C','A7o')],
      ],'前三列是同一次決定，最後一列另算。小盲一開始就打光時，你的跟注已經把牌打到底。留下 0.1bb 時，加注也能達到接近的效果。',['call','jam','fold','call'])},
      {title:'最常平跟的 A6s，翻牌其實很難看見',paragraphs:[
        '換成 A♠️6♠️，對 9.9bb 的平跟率升到 70.23%。照這個數字想像底池，容易以為你平跟以後，手裡應該有很多小同花 A。',
        '問題在更早的地方。四組 A6s 裡有 98.74% 開到 15bb。選 2bb 只剩 0.0504 組，再乘上平跟率，大約 0.035 組能用這個方式進翻牌。A7o 平跟率比較低，卻能留下約 3.45 組。',
        '這個算法先只看 BTN 自己的選擇。小盲選 9.9bb 和大盲願不願意蓋，也會受你的底牌影響。要算這手在牌桌上實際發生幾次，還得把那兩家的動作一道算進來。',
      ],chart:chart('只算 BTN 自己的兩個動作，各剩多少組？',()=>['A7o','A6s'].flatMap(h=>[
        [h+' 到這裡',round(nodes[back('BTN')].hands[h].reach)],[h+' 再跟',handCombos(back('BTN'),h,'C')],
      ]),'圖上把組數四捨五入到小數兩位。比起背 A6s 究竟跟七成還是五成，先把常用的 A7o 從開池一路追完。',null,' 組')},
      {title:'少 0.1bb，難道永遠都可以當成同一手？',paragraphs:[
        '先換開池方。45bb 的 UTG 拿 A8s，小盲加到 9.9bb，大盲棄牌。UTG 平跟 43.04%，加到 10bb 有 52.48%，兩個加起來 95.52%。小盲直接全下時，UTG 跟注 95.50%。',
        '再換成 40bb 的 CO 拿 QTo，同樣先開 2bb。這次兩種繼續方式加起來約 39%，小盲直接推時只有約 34% 會跟注全下。接近 5% 的差距，真的是那 0.1bb 值這麼多嗎？',
        '小盲自己就會把不同的牌分給兩種尺寸。對 CO，AQs 有約 92% 加到 9.9bb，AA 卻只有 13% 這樣打。QTo 遇到兩種價格的繼續 EV 都非常接近棄牌，這個例子不適合用來推算便宜 0.1bb 就該多跟幾手。',
      ],chart:chart('大盲棄牌，開池方對小盲兩種尺寸各有多常繼續？',()=>[['UTG','A8s'],['CO','QTo']].flatMap(([p,h])=>[
        [p+' '+h+' 對 9.9',continuePct(back(p),h)],[p+' '+h+' 對 10',rate(atTen(p),'C',h)],
      ]),'同一桌上改變的不只價格。QTo 對 9.9bb 平跟的 EV 比棄牌低 0.00211，加到 10bb 少 0.00206。對直接推跟注少 0.00484。這些微小差距都要留意收斂影響。')},
      {title:'如果小盲沒有留零頭，A7o 到泡沫還能一直跟嗎？',paragraphs:[
        '回到 BTN，這次三站都只看小盲全下 10bb、大盲蓋的情況。剩 180 人和 160 人，A7o 走到這一步每次都跟注全下。剩 152 人還有約 17% 先開到 2bb，但面對這一推全部棄牌。',
        '把小盲全下的每手牌按組數和推牌率加權，扣掉 A♠️7🔷，用每對手牌 25 萬次模擬的權益估算。對剩 160 人那一群約有 43%，剩 152 人只有約 39%。兩次籌碼上都高於 8 除以 22 的 36.36%，獎金上卻是一賺一虧。',
        'BTN 對小盲的單挑風險溢價，在這兩桌甚至從約 5.33% 降到 3.12%。只看誰 cover 誰，或認定越靠近泡沫就越不能跟注全下，都會漏掉對方正在改變的全下範圍。',
      ],chart:chart('BTN 用 A7o 開 2bb，SB 全下、BB 蓋，BTN 的跟注率',()=>later.map((id,i)=>[stages[i+2],rate(id,'C','A7o')]),
        '剩 152 人是有這個決策，選擇蓋。前面兩站沒有走到這裡。五個階段中，另外能對照小盲留 0.1bb 的，只有剩 160 人這一站。','call')},
    ],
    rule:'先分清這次跟注會不會結束整手牌。比較願不願意繼續時，把加到全下有效籌碼也算進來。要知道對方翻牌真的有哪些牌，再回頭乘上第一個動作的比例。',
    transfer:'若對手拿所有願意打光的牌都只加到 9.9bb，這份解裡的哪個數字最不該照搬？',
    resolution:'用這裡的 9.9bb 那一群牌去估勝率，會漏掉原本直接推的牌。先依他實戰怎麼分配兩種尺寸，重算你面對的範圍。',
  },
];
