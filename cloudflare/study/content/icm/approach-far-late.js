import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';

const button=['cold-8026-CO-BTN','od-9572-CO-BTN','od-9524-CO-BTN','od-11588-CO-BTN','cold-11601-CO-BTN'];
const cutoff=['cold-8026-CO-SB','cold-9572-CO-SB','od-9524-CO-SB','cold-11588-CO-SB','cold-11601-CO-SB'];
const blind=['cold-8026-BTN-SB','cold-9572-BTN-SB','od-9524-BTN-SB','cold-11588-BTN-SB','cold-11601-BTN-SB'];
const labels=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
const sweep=(ids,read)=>ids.map((id,i)=>[labels[i],read(id,i)]);
const pct=v=>+(100*v).toFixed(2);
const ev=' GTOW EV';
const tags=['翻前','非對稱','Chip EV','ICM','泡沫','盲位短碼'];
const opens=seat=>['s17636','t9572','t9524','t11588','t11601'].map(k=>k+'-'+seat);
const ends=slot=>['cold-8026-'+slot,'cold-11601-'+slot];
const [chipSqueeze,lastSqueeze]=ends('sq-SB');
const [chipCold,lastCold]=ends('cold-SB');
const lastOpener='cold-11601-cold-CO';
const lateCall='cold-11588-BTN-back';
const fourBB='response-9524-R4-BB',fourButton='response-9524-R4-BTN';
const tenBB='cold-9524-BTN-BB',tenButton='cold-9524-BTN-back';
const fourLast='response-9524-four-last';
const weakKings=['K4o','K5o','K6o','K7o','K8o'];
const against=(id,h,code)=>opposition(nodes[id],h).find(g=>g.code===code);
const jacks=(read)=>['KJo','QJo'].map(h=>[h,read(h)]);

// Hold the observed ten-blind response fixed. Removing opening hands
// changes both the fold mass and the denominator after card removal.
function withoutKings(h){
  const [fold,call]=opposition(nodes[lateCall],h);
  const removed=fold.kept.filter(r=>weakKings.includes(r.name));
  const weight=removed.reduce((s,r)=>s+r.w,0);
  return {
    equity:pct(removed.reduce((s,r)=>s+r.w*r.eq,0)/weight),
    remaining:pct((fold.weight-weight)/(fold.weight+call.weight-weight)),
  };
}

export const approachFarLate=[
  {
    id:'approach-far-late-flat',title:'BTN 平跟又回來了，77 和 A9s 都準備跟注小盲全下嗎？',
    approachStudy:'approach/far/BTN-CO/152/77/call/160',focus:'77',
    tags:[...tags,'CO','BTN','SB','20bb','平跟','擠壓','77','A9s'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:4},
    nodeIds:[button[4],button[3],...button.slice(0,3),...opens('CO'),
      chipSqueeze,lastSqueeze,...ends('sq-BB'),...ends('sq-CO'),...ends('sq-BTN')],
    intro:'千人賽剩 152 人。CO 有 40bb，開到 2bb，你在 BTN 有 20bb。身後是 10bb 的小盲和 15bb 的大盲。只要投入 2bb，翻後就有位置，拿 77 跟 A9s 看起來都滿適合平跟。',
    question:'假設你跟了，小盲推到 10bb，大盲和 CO 都棄牌。想到還有這一步，你會想把哪一手改成翻前直接推？',
    feedback:'原解會拿這兩手平跟。走到剛才的情況，77 每次都跟注，A9s 全部棄牌。第一次跟得好不好，還得看小盲多常推、其他兩家會不會一起留下來。',
    sections:[
      {title:'同樣兩個短碼在身後，平跟能差到多少？',paragraphs:[
        '固定八家，從 UTG 到 BB 是 45、50、35、25、40、20、10、15bb。遇到 CO 開 2bb，只比籌碼 EV 的 Chip EV 解，BTN 約有 117 組牌會平跟。換成剩 250 人的獎金解，整個範圍只剩一組多。',
        '兩次 CO 整體開池都在三成左右，裡面願意只開 2bb 的牌卻不同。純籌碼解有 10.5% 手牌直接打滿有效的 20bb，剩 250 人時幾乎全改成開池。例如 77 從幾乎全部直接推變成全開 2bb。BTN 面對的牌已經換了。',
        '越靠近泡沫，CO 開到 2bb 的比例繼續擴大，最後達到約 47%。BTN 卻等到剩 152 人，才又放回二十幾組平跟。圖裡的分母是輪到 BTN 時的全部手牌。',
      ],chart:chart('CO 開到 2bb，BTN 整體平跟率',()=>sweep(button,id=>rate(id,'C')),
        '剩 18% 幾乎沒有平跟，剩 15.2% 又有約 23 組。這些牌的後續要一手一手看，光看 1.74% 分不出哪些在等人推。','call')},
      {title:'把六組 77 從整個範圍裡挑出來',paragraphs:[
        '剩 250 人和 180 人，77 都幾乎直接推到 20bb。兩盲就算都棄牌，CO 仍有足夠的籌碼跟注全下。剩 160 人，BTN 拿 77 約有 95% 直接棄牌。只差八個名次，棄牌率卻降到約 18%。',
        '這時約 45% 選平跟，換算約 2.70 組。另有三成直接推，少量加到 4.5bb。四個動作的 EV 最大差距只有 0.001 GTOW EV，也就是這份獎金解的 EV 單位。微小排序可能受求解收斂影響。',
        '上下各看一手就比較清楚。66 仍有近九成棄牌，88 卻約 97% 直接推。77 夾在兩者中間，最需要先想好跟完會碰到哪些決定。',
      ],chart:chart('BTN 確定拿到 77，有多少先平跟？',()=>sweep(button,id=>rate(id,'C','77')),
        '第一張圖從所有牌算，這裡從六組 77 算。純籌碼解和剩 152 人時，兩邊平跟率都接近一半。這些牌還得過兩個盲位這一關。','call')},
      {title:'小盲推了，先看 CO 願不願意離開',paragraphs:[
        '你跟注後底池有 6.5bb。小盲再投入 9.5bb 推上去，底池變成 16bb。開池後已經有人跟注，後面的人再加注，這個動作就叫擠壓（squeeze）。',
        '小盲這樣推的比例從純籌碼解的約 15% 降到 10%。輪到大盲，他可以再推到 15bb。我們沿著大盲棄牌的分支走，這時 CO 可以跟、再推，也可以放棄先前的 2bb。',
        'CO 拿 A9o，純籌碼解只帶進約 1.79 組，到了這裡全都繼續。剩 152 人時，十二組 A9o 都會先開池，這時卻全部棄牌。所以小盲推、大盲棄牌之後，BTN 現在比較常能單獨對付小盲。',
      ],chart:chart('BTN 已平跟，兩次決定分別有多常發生？',()=>[
        ['純籌碼 SB 推',rate(chipSqueeze,'RAI')],['152 人 SB 推',rate(lastSqueeze,'R10')],
        ['純籌碼 CO 棄',rate('cold-8026-sq-CO','F')],['152 人 CO 棄',rate('cold-11601-sq-CO','F')],
      ],'前兩列從小盲行動時算，後兩列已經看到小盲推、大盲棄牌。若 CO 也跟或再加，接下來的跟注成本就要重算。',['jam','jam','fold','fold'])},
      {title:'還要補 8bb，A9s 的同花夠用嗎？',paragraphs:[
        '現在大盲和 CO 都棄牌了。你補 8bb，最後有 24bb，單算籌碼需要三分之一的攤牌權益。跟輸剩 10bb，棄牌有 18bb。這次輸了能繼續打，跟直接對 CO 推 20bb 的風險不同。',
        '小盲的 ATo 有十二組會推。你拿 77，這十二組都留著，你對它約有 55% 權益。換成 A9s，還有九組 ATo，兩邊都中 A 就被踢腳壓住，你對它只剩約 32%。',
        '再把小盲其他推牌加回來，逐手扣掉和你相撞的組合，按實際推牌量加權。四手牌都高過三分之一。估算採每對手牌 25 萬次單挑配牌與公共牌，平分各算一半，沒有還原棄牌者的暗牌。',
      ],chart:chart('剩 152 人，BTN 對小盲擠壓範圍的估計攤牌權益',()=>['77','A9s','ATo','KJs'].map(h=>
        [h,pct(against(lastSqueeze,h,'R10').eq)]),
        '自己拿 ATo，對手的不同花 AT 還剩七組，遇上時各分一半。這手反而比同花 A9 多一點權益。',null,'%',2)},
      {title:'先平跟再棄牌，原本跟的 2bb 就浪費了嗎？',paragraphs:[
        'ICM把籌碼換成預期獎金。回到原解，77 跟注明顯優於棄牌，A9s 則想保住剩下的 18bb。KJs 的試算權益還比 ATo 高一點，原解的跟注 EV 卻略低於蓋牌。',
        '用兩家權益去畫一條精確的跟注線，這裡就會判錯。除了獎金壓力，兩家試算也沒用上大盲和 CO 剛才棄牌的資訊，光靠這幾手無法分離各自造成多少差額。',
        '回頭看 A9s 最初面對 2bb 的決定。平跟比直接放棄多約 0.054 GTOW EV，跟加到 4.5bb 只差 0.00015。它可以靠別的分支獲利。實戰若身後很愛推，最值得先檢查的就是這批原本打算平跟、遇到全下再棄的牌。',
      ],chart:chart('大盲、CO 都棄牌後，BTN 跟注全下比棄牌多多少？',()=>['77','A9s','ATo','KJs'].map(h=>
        [h,gap('cold-11601-sq-BTN',h,'C','F')]),
        '原先平跟的約 2.70 組 77 每次都跟注，約 2.44 組 A9s 全部棄牌。兩個數量都還沒乘上小盲真的會推、大盲和 CO 真的會棄牌的機會。',null,ev)},
    ],
    rule:'短碼在身後，先把平跟分成能跟注全下擠壓和準備放棄的兩群。再問有沒有人能把你打到出局，別把對小盲的跟注計畫直接套到 CO。',
    transfer:'假如小盲一樣推 10bb，大盲棄牌，CO 也跟了，原本的 8 除以 24 還適用嗎？',
    resolution:'CO 多補 8bb，你也補 8bb，底池變 32bb。多了對手，還有兩家能在翻後爭邊池，單挑估計和這張跟注或棄牌圖都不能照搬。',
  },
  {
    id:'approach-far-late-nine',title:'CO 開 2bb，BTN 為什麼幾乎都拿 A9o 加到 4.5bb，A8o 卻很少加？',
    approachStudy:'approach/far/BTN-CO/152/A9o/raise/160',focus:'A9o',
    tags:[...tags,'BTN','CO','20bb','3bet','A9o','A8o','阻擋效應'],
    pressurePreset:{track:'far',remaining:152,hero:5,villain:4},
    nodeIds:[button[4],button[3],...button.slice(0,3),...opens('CO'),chipCold,lastCold,...ends('cold-BB'),lastOpener,
      'fu-11601-cold-BTN-R20'],
    intro:'千人賽，棄牌到 40bb 的 CO，他開到 2bb。你在 BTN 有 20bb，後面還有 10bb 和 15bb 的兩個盲位。剩 160 人時，A9o 有將近 97% 直接放棄。剩 152 人，同樣的價格卻幾乎整手加到 4.5bb。',
    question:'如果這次加注主要是想讓 CO 蓋牌，拿 A♠️9🔷 和 A♠️8🔷，你覺得哪一手能打掉比較多牌？',
    feedback:'兩手遇到的棄牌率很接近。差別要看另一半。對手拿一張 9，會有幾手真的跟進來？對手也拿一張 A，哪幾手會反過來推你？',
    sections:[
      {title:'CO 把哪批牌放進了 2bb？',paragraphs:[
        '這五份解都固定八家籌碼。CO 有 40bb，身後最深的人只有 20bb。他可以開池，也可以把有效籌碼全下。圖上只看他選 2bb 以後，你多常拿 A9o 加到 4.5bb。',
        '純算籌碼時，CO 的 Q9o、T9o 都棄牌，BTN 的 A9o 有四分之三先跟。剩 250 人，Q9o 約一半開池，T9o 仍然棄牌，BTN 的 A9o 卻已經幾乎放棄。對方多開幾手，自己的跟注也不一定變好。',
        '剩 160 人和 152 人，Q9o、T9o 都是全開 2bb。真正改變的還有其他牌，CO 用這個尺寸從約 40% 擴大到 47%。光看這兩手中 9 會被你壓住的牌，解釋不了 BTN 最後一次的跳升。',
      ],chart:chart('BTN 拿 A9o，面對 CO 開池加到 4.5bb 的比例',()=>sweep(button,id=>rate(id,'R4.5','A9o')),
        '前面四次的 4.5bb 都沒有被拿掉。剩 152 人，BTN 整體也只用約一成手牌這樣加。A9o 進入這一成，A8o 卻仍有約 87% 棄牌。','raise')},
      {title:'加到 4.5bb，兩個短碼還能讓你付多少？',paragraphs:[
        '你的加注把底池從 4.5bb 做到 9bb，自己還留 15.5bb。小盲全下 10bb，你若要繼續，至少得再拿 5.5bb。小盲放棄、換大盲全下 15bb，差額是 10.5bb。兩種情況 CO 都比你先回應。',
        '先看盲位各自怎麼打。純籌碼解裡，小盲有將近一成推回來。剩 152 人，即使 BTN 的 4.5bb 比以前常見，小盲也只剩約 3% 會推。大盲在小盲棄牌以後，反擊的比例也下降。',
        '這和誰能淘汰誰有關。小盲和大盲各自都可能出局，你單獨輸給他們卻還能繼續比賽。真正能跟你打完 20bb 的 CO 看見兩家都棄牌了，仍能再加一次。',
      ],chart:chart('BTN 加到 4.5bb，身後各自有多常全下？',()=>[
        ['純籌碼 SB',rate(chipCold,'RAI')],['152 人 SB',rate(lastCold,'R10')],
        ['純籌碼 BB',rate('cold-8026-cold-BB','RAI')],['152 人 BB',rate('cold-11601-cold-BB','R15')],
      ],'這是兩個位置各自的整體推牌率。大盲這一列已經選過小盲棄牌的情況，不能直接相加當成遇到推的機會。','jam')},
      {title:'A9o 讓 CO 更常棄牌嗎？',paragraphs:[
        '先做一個簡單試算。假設加到 4.5bb 沒有立刻獲勝就一定放棄，冒 4.5bb 的險去贏原有的 4.5bb，純算籌碼要有一半直接成功。這還要求兩個盲位和 CO 都讓路。',
        '剩 152 人，固定兩盲都棄牌。把 CO 每手開到 2bb 的組數乘上回應頻率，再移除和你撞牌的組合。拿 A9o，CO 約 49.27% 棄牌。拿 A8o，反而有約 49.45%。',
        'CO 推到 20bb 的比例也是你拿 A9o 時稍高。只想找更容易偷到這一池的牌，反而會挑到 A8o。原解對 4.5bb 的評價還算進跟注、再加到 9bb 和全下以後的結果。',
      ],chart:chart('兩盲棄牌後，扣掉 BTN 底牌的 CO 回應估計',()=>[
        ...['A9o','A8o'].map(h=>[h+' 對手棄',pct(against(lastOpener,h,'F').share)]),
        ...['A9o','A8o'].map(h=>[h+' 遇推',pct(against(lastOpener,h,'R20').share)]),
      ],'分母都是 CO 已經開池、再扣掉 BTN 兩張牌的組數。沒有還原盲位的棄牌，也沒把 CO 加到 9bb 算進全下。',['fold','fold','jam','jam'], '%',2)},
      {title:'補 2.5bb 看翻牌，CO 卡在哪幾手？',paragraphs:[
        '輪回 CO，桌上已有 9bb。他補 2.5bb 可以打 11.5bb 的底池，翻後先行動。拿 T9o，他的跟注和棄牌的 EV 只差 0.00001 GTOW EV，兩邊大約各半。換成 Q9o，大約八成跟。',
        '這就帶出 BTN 拿 9 的代價。CO 的 Q9o 原有十二組。你拿 A8o，乘上對手的跟注率，約 9.54 組會跟進來。你改拿 A9o，對手少了三組 Q9o，會跟進來的約剩 7.15 組。',
        '假設你拿 A♠️9🔷，翻牌發出 9♠️6❤️2☘️。公共牌又拿掉一張 9，對手剩兩張 9，每張能配三張不同花的 Q。六組乘上 79.48% 的跟注率，約有 4.77 組 Q9o 會在這裡拿到頂對，踢腳輸給你。換成 A8o 雖然讓更多 Q9o 留下，自己卻只有 A high。',
      ],chart:chart('剩 152 人，CO 拿到兩種不同花 9 的回應',()=>['T9o','Q9o'].flatMap(h=>[
        [h+' 棄',rate(lastOpener,'F',h)],[h+' 跟',rate(lastOpener,'C',h)],
      ]),'T9o 幾乎只選跟注或棄牌，Q9o 還有約 7% 直接推。翻牌的例子只是在比較兩手牌中對後的大小。',['fold','call','fold','call'])},
      {title:'不只打得過弱 9，還少輸給哪些 A？',paragraphs:[
        '對手拿 A9o 會有九成跟。你拿 A8o，對上這批 A9o 的估計攤牌權益只有約 31%。自己也有 A9o，就變成各半。另一邊，CO 的 A8o 卻約八成直接打到 20bb。這次你拿 A9o，反而有約 69% 權益。',
        '把 CO 所有平跟和所有推牌分開，各按扣掉撞牌後的組數加權。A9o 對兩群的權益都比 A8o 高三個百分點以上。CO 平跟後能實現多少權益，還得看翻後。',
        '兩盲棄牌，CO 推到 20bb，輪回你時池裡有 27bb，跟注還要補 15.5bb。對上 A8o 有近七成權益，對上整段推牌卻不足以冒出局的風險。BTN 拿 A9o、A8o 都棄牌，跟注比棄牌分別少 0.65203 和 1.06342 GTOW EV。',
        '回到第一次行動。A9o 加到 4.5bb 比棄牌高約 0.011 GTOW EV，A8o 只多 0.00008。實戰如果對手常用 Q9o、T9o 跟進來，復盤時多看幾次兩家一起中對的情況。若對手改成很少跟，這部分價值也會跟著變。',
      ],chart:chart('BTN 對 CO 不同回應範圍的估計單挑權益',()=>[
        ...['A9o','A8o'].map(h=>[h+' 對跟',pct(against(lastOpener,h,'C').eq)]),
        ...['A9o','A8o'].map(h=>[h+' 對推',pct(against(lastOpener,h,'R20').eq)]),
      ],'每對手牌用 25 萬次合法配牌與公共牌估算，平分各算一半。這是一路發完五張公共牌的權益，沒扣掉未來跟注的成本。')},
    ],
    rule:'挑一手非全下 3bet，先看能打掉哪些牌，再看哪幾手比較差的牌還願意跟注。多擋到幾組對手會跟的牌，和被跟以後打得好不好，是兩個問題。',
    transfer:'那 A9s 也要幾乎全加到 4.5bb 嗎？',
    resolution:'剩 152 人，A9s 有約 61% 先跟，39% 加注。它可以帶著做成最大同花的機會看翻牌，原解兩條路只差 0.00015 GTOW EV。A9o 平跟的 EV 比棄牌低約 0.033，少了一個有競爭力的選項。',
  },
  {
    id:'approach-far-late-pairs',title:'小盲 10bb 拿 22 每次都推，為什麼更靠近錢圈時連 33 都幾乎不打？',
    approachStudy:'approach/far/SB-CO/250/22/jam/chip',focus:'22',
    tags:[...tags,'CO','SB','BB','10bb','口袋對','22','33','44'],
    pressurePreset:{track:'far',remaining:250,hero:6,villain:4},
    nodeIds:[cutoff[1],cutoff[0],...cutoff.slice(2),...opens('CO'),
      ...[8026,9572,11588,11601].flatMap(k=>['cold-'+k+'-CO-BB','cold-'+k+'-CO-back'])],
    intro:'CO 有 40bb，開 2bb，20bb 的 BTN 棄牌。你在小盲只有 10bb，後手還有 15bb 的大盲。純籌碼解拿 22 幾乎都補 1.5bb 看翻牌，千人賽剩 250 人卻六組都全下 10bb。',
    question:'如果離錢圈越近，大家越不想跟注全下，這六組 22 應該能一路推到泡沫吧？',
    feedback:'小盲全下，兩家都能淘汰你。對手確實越來越常棄牌，但輪到你冒出局風險時，留住手上的籌碼也越來越有價值。',
    sections:[
      {title:'22 花 1.5bb 看翻牌，划算嗎？',paragraphs:[
        '桌上已有 4.5bb，你投過 0.5bb。平跟只補 1.5bb，還剩 8bb。大盲可以只補 1bb 進來，也可以加注。三家一起看翻牌時，22 有機會中暗三條，但翻牌沒中、桌上都是高張，先行動的你很難知道這手還能不能贏。',
        '純算籌碼，22 跟比推還多約 0.021bb。剩 250 人則換成直接全下的 EV 比跟注高約 0.065 GTOW EV，這是解庫的獎金 EV 單位。小盲整體平跟從約 11% 掉到不到 1%，22 是其中改推的一手。',
        '剩 160 人有兩個很接近的尺寸。拿 22，14.84% 全下，另有 10.52% 加到 9.9bb，留著 0.1bb。兩個加起來也只有約四分之一，到剩 152 人就全部棄牌了。',
      ],chart:chart('CO 開 2bb，BTN 棄牌，小盲拿 22 直接全下的比例',()=>sweep(cutoff,(id,i)=>
        rate(id,i?'R10':'RAI','22')),
        '圖上只算真的推到 10bb。剩 160 人加到 9.9bb 還能在遇到再加注時做決定，不能拿 10bb 的回應替它填上。','jam')},
      {title:'22 還領先 A6o，為什麼還想打掉它？',paragraphs:[
        '小盲全下時要再補 9.5bb。大盲如果棄牌，CO 再補 8bb 就能打 22bb 的底池，單看籌碼需要約 36.4% 權益。純籌碼解 CO 的 A6o 十二組都跟注全下，剩 250 人同樣十二組先開池，卻只有約 47% 會跟注全下。',
        '拿 22 對這批對手，先把兩張 2 扣掉。CO 跟注全下的比例從九成左右降到七成不到。被留下來的那一批反而比較難打，22 的單挑攤牌權益少了約 1.5 個百分點。',
        '以 A6o 為例，22 約有 53% 攤牌權益。CO 一跟，平均分回 22 × 53% 約 11.7bb。CO 一棄牌，小盲連同自己推出去的錢拿回 14bb。即使領先，單算籌碼仍然更想讓對手放棄那四成多的贏面。',
      ],chart:chart('大盲已棄牌，固定小盲是 22，CO 有多常跟注全下？跟注後誰占優？',()=>[
        ...['cold-8026-CO-back','cold-9572-CO-back'].map((id,i)=>[(i?'250':'籌碼')+' CO 跟注',pct(against(id,'22','C').share)]),
        ...['cold-8026-CO-back','cold-9572-CO-back'].map((id,i)=>[(i?'250':'籌碼')+' 22 勝率',pct(against(id,'22','C').eq)]),
      ],'前兩列看 CO 已經開到 2bb 的牌有多少跟，後兩列只保留跟的牌，估 22 的攤牌權益，平分各算一半。',['call','call',null,null], '%',2)},
      {title:'對方繼續少跟注，自己卻開始推不動',paragraphs:[
        '固定這八家的籌碼，剩 250、180、160、152 人時，小盲對 CO 的風險溢價從約 4、10、16 增加到將近 20%。這是用 ICM 把籌碼折成獎金後，估計兩家開局打光時，為了承擔損失額外需要的勝率。',
        '反過來，CO 對小盲從約 2.34 降到 1.25%。CO 輸給你還有 30bb，你輸就出局。開局的風險溢價適合看誰比較怕輸，不能直接加到剛才補 8bb 的門檻，更不能拿它當小盲主動推的門檻。',
        '剩 152 人，CO 整體只跟約 31%。原先卡在跟注或棄牌之間的 A6o，剩 160 人會每次都跟注，剩 152 人又全部棄牌。能趕走的牌很多，22 推的 EV 卻已經低於放棄。其他桌的籌碼分布、這桌的開池和跟注全下的範圍都一起在變。',
      ],chart:chart('同一手 22，全下 10bb 的 EV 減去棄牌 EV',()=>cutoff.slice(1).map((id,i)=>
        [labels[i+1],gap(id,'22','R10','F')]),
        '剩 180 人仍約 99% 推，EV 只比蓋牌多 0.0053。剩 160 人，兩種大尺寸都接近打平，微小排序可能受收斂誤差影響。',null,ev,2)},
      {title:'33 和 44，哪一手比較能擋掉跟注？',paragraphs:[
        '剩 152 人，CO 自己的 22 到 55 都用 20bb 開池。現在他只開 2bb，你全下，大盲棄牌，CO 跟注全下的口袋對從 66 才開始。就算拿 44，也沒有機會在這裡撞到 CO 的 33。',
        '把 CO 每一手開池的組數乘上跟注率，再分別移除兩張 3 或兩張 4。兩邊都剩約 191.63 組跟注。換去後面的大盲，同樣的兩手也都讓他留下約 87.71 組推到 15bb 的牌。',
        '對手拿 AKo，假設五張公共牌是 5、6、7、8、A，沒有人做成同花。33 輸給一對 A，44 卻湊成 4 到 8 的順子。兩手都沒中三條，還是有辦法拉開。對 AKo 的估計權益從 53.4% 到 53.9%，整批對手也只差一點。',
      ],chart:chart('剩 152 人，兩手小對分別和哪一家單挑？',()=>[
        ...['33','44'].map(h=>[h+' 對 CO',pct(against('cold-11601-CO-back',h,'C').eq)]),
        ...['33','44'].map(h=>[h+' 對大盲',pct(against('cold-11601-CO-BB',h,'R15').eq)]),
      ],'對 CO 看大盲棄牌後的跟注，對大盲只取他再推的牌做單挑試算。這條線 CO 還沒回應，不能把兩列平均當成實戰勝率。',null,'%',2)},
      {title:'同樣大小的口袋對，實戰分界要放在哪？',paragraphs:[
        '剛才按手牌加權的權益，來自每對手牌 25 萬次配牌與公共牌，沒有估棄牌者的暗牌。0.5% 的差異不適合單獨拿來解釋原解的全部 EV。尤其大盲若推到 15bb，CO 還可能加入，主池和邊池要另外算。',
        '真正輪到小盲時，33 全下的 EV 比棄牌低約 0.007 個獎金 EV 單位，44 高約 0.024。這批解剛好在兩手之間換邊，33 幾乎都棄牌，44 全部直接推。再往上到 55，全下的優勢又多了一點。',
        '換桌以後，如果看到 CO 會拿 22、33 開池，這時候才值得查他願不願意跟注全下。假如願意，44 多了能以大約八成勝率打光的對象。假如他開池後棄牌，受益的還包括剛才最弱的 22。',
      ],chart:chart('剩 152 人，小盲全下相對於棄牌的 EV',()=>['22','33','44','55'].map(h=>
        [h,gap(cutoff[4],h,'R10','F')]),
        '這次 44 的優勢並非來自打到更小的口袋對。四手牌遭遇的跟注組數近乎相同，接近打平時，細小的牌力差異就值得查。',null,ev)},
    ],
    rule:'小對子想推，先看對方拿兩張高牌會不會放棄，再找能壓住的更小對子。碰到能淘汰自己的兩家，還要分清哪一家先決定、哪一家能再加。',
    transfer:'大盲推到 15bb，CO 棄牌，小盲的 10bb 全下可以爭多少？',
    resolution:'大盲多出來的 5bb 退回。兩個盲位各 10bb，加 CO 留下的 2bb 和前注 1bb，小盲最多爭 23bb。這跟大盲棄牌、CO 跟注全下的 22bb 不一樣。',
  },
  {
    id:'approach-far-late-jack',title:'面對 BTN 開池，小盲的 QJo 怎麼比 KJo 更想推？',
    approachStudy:'approach/far/SB-BTN/160/QJo/jam/152',focus:'QJo',
    tags:[...tags,'BTN','SB','BB','10bb','阻擋效應','QJo','KJo'],
    pressurePreset:{track:'far',remaining:160,hero:6,villain:5},
    nodeIds:[blind[3],blind[4],...blind.slice(0,3),...opens('BTN'),'cold-9572-BTN-back',
      'cold-11588-BTN-BB',lateCall,'cold-11601-BTN-BB','cold-11601-BTN-back'],
    intro:'千人賽還有 160 人，前面都棄牌，20bb 的 BTN 開到 2bb。你在小盲有 10bb，大盲有 15bb。KJo 和 QJo 都能拿來搶這個底池，但如果只能選一手推，你會怎麼選？',
    question:'KJo 能擋住 KK、AK，還有更好的高牌。推下去的時候，有沒有哪一批牌是你反而不希望拿走一張 K 的？',
    feedback:'這桌 BTN 會拿五手踢腳很小的不同花 K 開到 2bb。這些牌面對小盲的 10bb 剛好都會棄牌。先把它們找出來，再看 KJo 擋到強牌和弱牌各會發生什麼事。',
    sections:[
      {title:'先分清 BTN 的 15bb 和小盲的 10bb',paragraphs:[
        'BTN 有 20bb，但兩個盲位最多只能跟注 15bb 全下。他拿 KJo、QJo 自己開池時，兩手都直接加到 15bb。現在他只開 2bb，這兩手就不在裡面。接下來的 KJo、QJo，都是小盲的牌。',
        '純籌碼解和剩 250 人，小盲兩手都幾乎全下 10bb。剩 180 人，QJo 還有約 99.7% 推，KJo 已經降到約 74%。剩 160 人，解裡多了加到 9.9bb 的選項。先分開看，才知道少推的牌跑去哪裡。',
        '把兩個大尺寸合計，QJo 約 99%，KJo 只有約 22%。KJo 另外有約 28% 加到 4bb，約一半棄牌。研究面板的「全下」只顯示全下 10bb，加到 9.9bb 仍然屬於非全下加注。',
      ],chart:chart('剩 160 人，小盲拿到這手牌，多常加到 9.9bb 或 10bb？',()=>['KJo','QJo'].flatMap(h=>[
        [h+' 到 9.9',rate(blind[3],'R9.9',h)],[h+' 推 10',rate(blind[3],'R10',h)],
      ]),'9.9bb 留著 0.1bb。下面有實際對手回應的都是小盲全下 10bb，不能用來斷定 BTN 面對 9.9bb 也照樣打。',['raise','jam','raise','jam'])},
      {title:'對你來說，讓 K8o 棄牌值多少？',paragraphs:[
        '小盲全下，大盲棄牌，BTN 補 8bb 爭 22bb。去看 BTN 的牌，K4o、K5o、K6o、K7o、K8o 全部都是先開 2bb、再遇到全下就棄牌。單拿 K8o 來說，跟注全下比棄牌少約 0.44 GTOW EV。',
        '你拿 KJo，五手各從十二組變成九組，總共還有 45 組。這批 K 被你的 J 壓住踢腳，即使看到攤牌，你也有七成多權益。你拿 QJo，六十組都留在對方手上，裡面每一手都是現在領先你的 K high。',
        '兩手都樂見對方把底池直接送出來。差別在 QJo 讓一批領先自己的牌放棄，KJo 則很少有機會靠更大的踢腳贏到對手放進去的另外 8bb。',
      ],chart:chart('假設只和這五手弱 K 攤牌，小盲有多少權益？',()=>jacks(h=>withoutKings(h).equity),
        '這是用對手實際棄牌的牌做假設。每對手牌用 25 萬次配牌和公共牌估算，平分各算一半。拿這五手牌的對手都沒有再跟最後的 8bb。',null,'%',2)},
      {title:'少擋十五組棄牌，真的能讓對手更常棄牌嗎？',paragraphs:[
        'BTN 還有很多願意棄掉的 Q high。你改拿 QJo，也擋掉一部分 Q8o、Q7o。要知道最後差多少，得把他所有開到 2bb 的牌都放回來，依實際跟注或棄牌頻率計算。',
        '每手先扣掉和小盲手牌衝突的組合，再用棄牌組數除以剩餘開池組數。拿 KJo 時約有 212 組會棄牌，拿 QJo 約有 217 組。總組數也變了，最後棄牌率只差約 0.3%。',
        '做個對照。假設 BTN 完全不開剛才那五手弱 K，其他牌的打法維持原樣。KJo 的分子、分母一起扣 45 組，QJo 一起扣 60 組。這次輪到 KJo 能遇到較多棄牌。',
      ],chart:chart('大盲已棄牌，BTN 面對小盲全下的估計棄牌率',()=>[
        ...jacks(h=>pct(against(lateCall,h,'F').share)),
        ...['KJo','QJo'].map(h=>[h+' 去弱 K',withoutKings(h).remaining]),
      ],'前兩列沿用解裡的開池，後兩列只拿掉 K4o 到 K8o。這個試算看得出對手怎麼開會改變阻擋效應，沒有重算最佳策略。','fold', '%',2)},
      {title:'被跟注的時候，K 和 Q 各怕哪一手？',paragraphs:[
        '還有另一面。BTN 的 AK 不論同花或不同花都開池再跟注。你拿 KJo，雖然從十六組擋掉四組，碰上剩下十二組時，估計權益約 25%。換成 QJo，十六組 AK 都留著，碰上時卻有約 35%。',
        '換對手拿 AQ，角色對調。你的 QJo 被壓踢腳，KJo 反而比較好打。可是這桌只有一部分 AQo 會先開池，兩邊的分量不同。把全部跟注全下組合加回去，QJo 的攤牌權益反而略高一點。',
        '這個差距很小。回到大盲還沒決定的時候，他也有約 8% 會推到 15bb。光看單挑權益差了不到 1%，還漏掉大盲進來的情況和小盲其他尺寸的價值。',
      ],chart:chart('大盲已棄牌，兩手牌對 BTN 跟注全下的範圍的估計權益',()=>['cold-9572-BTN-back',lateCall].flatMap((id,i)=>
        ['KJo','QJo'].map(h=>[h+(i?' · 160 人':' · 250 人'),pct(against(id,h,'C').eq)])),
        '剩 250 人時，KJo 還有 3% 以上優勢。到剩 160 人，兩手只差不到 0.5%。這裡沒有重建其他人的棄牌。')},
      {title:'再往前八個名次，這個例外還在嗎？',paragraphs:[
        '剩 160 人，KJo 全下和棄牌的 EV 只差約 0.002 個獎金 EV 單位，QJo 全下則比棄牌多約 0.009。兩手全下頻率差很遠，實際 EV 都不算離打平很遠。接近零的排序還可能受收斂誤差影響。',
        '剩 152 人，BTN 拿 K6o 開到 2bb 只剩 0.15%，十二組加起來還不到 0.02 組。K4o 開池也只剩約 1.18 組。能讓小盲推走的弱 K 變少了。QJo 全下的 EV 比棄牌低約 0.05，全部棄牌。KJo 反而還有約 17% 推，兩手的順序又換了。',
        '同時小盲對 BTN 的開局風險溢價也從約 16 增到 20%。這反映全下輸掉而出局，相較於贏下籌碼承受的獎金壓力，不能直接拿來調整這一手的底池賠率。兩桌籌碼相同，桌外分布和對方策略都有變，沒有辦法把差異全算在 K6o 頭上。',
      ],chart:chart('小盲全下 10bb 的 EV 減去棄牌 EV',()=>blind.slice(3).flatMap((id,i)=>
        ['KJo','QJo'].map(h=>[h+(i?' · 152 人':' · 160 人'),gap(id,h,'R10','F')])),
        '剩 152 人已經沒有 9.9bb 這個選項。兩次都用全下 10bb 和棄牌比較，不能把另一個尺寸的 EV 也加進來。',null,ev)},
    ],
    rule:'高張當阻擋牌時，兩邊一起數。擋住 AK，可能也擋掉一批會開池後棄牌的弱 K。被跟注時踢腳有沒有被壓制，還要另外算一次。',
    transfer:'如果對手平常很少拿弱 K 開池，能不能直接把 QJo 的全下都換成 KJo？',
    resolution:'把這五手去掉，只確認 QJo 少了比較多原本能打掉的牌。拿 KJo 時，對方的棄牌率也一起降了。兩手的推牌價值都可能受損，還得看對手剩下的牌怎麼回應。',
  },
  {
    id:'approach-far-late-ace',title:'小盲只剩 10bb，為什麼拿 A2o 加到 4bb，A3o 卻直接推？',
    approachStudy:'approach/far/SB-BTN/180/A2o/raise/250',focus:'A2o',
    tags:[...tags,'SB','BTN','10bb','3bet','A2o','A3o','A5o'],
    pressurePreset:{track:'far',remaining:180,hero:6,villain:5},
    nodeIds:[blind[2],blind[1],blind[0],blind[3],blind[4],...opens('BTN'),fourBB,fourButton,fourLast,tenBB,tenButton,'cold-11588-BTN-BB',lateCall],
    intro:'千人一般賽剩 180 人。BTN 有 20bb，棄牌到他，開到 2bb。小盲有 10bb，大盲 15bb。小盲拿 A2o，約 86% 加到 4bb。只把 2 換成 3，這個比例變成不到 1%。',
    question:'兩手都擋一張 A，都有機會做成最小的順子。為什麼拿比較小的踢腳，反而常常給對手便宜看翻牌的機會？',
    feedback:'先想一下，如果小盲全下 10bb，A2o 和 A3o 真的一樣想被跟嗎？再站到 BTN 看，碰到 4bb，除了這些弱 A，還有幾組牌是你最不希望看到的？',
    sections:[
      {title:'哪個階段才開始有這個小尺寸？',paragraphs:[
        '純籌碼解也能加到 4bb，但小盲的 A2o 全部直接推。剩 250 人，加到 4bb 只占約 4%，其他仍推。到了剩 180 人，整個範圍也才 2.46% 用這個尺寸，A2o 卻一次搬了十組進去。',
        '固定八個位置和籌碼，BTN 開到 2bb 的範圍已經從純籌碼解的約 13% 變成約 22%。他還可以一次加到 14.9bb 或 15bb。像 QJo，這個階段都拿去用那兩個大尺寸，小盲看到 2bb 就不用把它算進來。',
        '小盲後面還有能打滿你 10bb 的大盲。加到 4bb 比直接推少先放 6bb，遇到再加注時還有得選。但要是大盲棄牌，BTN 只要再拿 2bb 就能打 10bb 的底池，翻後又有位置。這是小尺寸付出的代價。',
      ],chart:chart('小盲拿 A2o，面對 BTN 開池加到 4bb 的比例',()=>sweep(blind,id=>rate(id,'R4','A2o')),
        '剩 160 人另有加到 9.9bb 的選項，所以圖裡只取 4bb。越往泡沫走，A2o 也沒有一路增加小加注。','raise')},
      {title:'兩手都能賺，為什麼會分開走？',paragraphs:[
        '剩 180 人，A2o 加到 4bb 比棄牌高約 0.047 GTOW EV，直接推也多約 0.040。A3o 對應的兩個數字是 0.052 和 0.056。換成 A3o，兩條路都變好，直接推多出來的價值更大。',
        '這個差別會藏在頻率裡。看到 A3o 幾乎不加到 4bb，很容易以為小加注已經不划算。實際上，A3o 小加注比 A2o 小加注還多賺一點，只是同一手有更好的去處。',
        '兩手拿走一張 A，對手的 AA 都只剩三組，AK 都剩十二組。這個阻擋效應一樣。小踢腳能不能配對反超、被跟注時還能分回多少，以及留著 6bb 有多大用處，才值得往下拆。',
      ],chart:chart('剩 180 人，小盲加到 4bb 的 EV 減去直接推的 EV',()=>['A2o','A3o','A5o','A6o'].map(h=>
        [h,gap(blind[2],h,'R4','R10')]),
        '正值表示小加注比較好。A3o 只差約 0.004 個獎金 EV 單位，和 A2o 的頻率落差很大，換打法的成本卻小得多。',null,ev)},
      {title:'遇到 4bb，會有八成都是 A2o 嗎？',paragraphs:[
        '把小盲的牌蓋起來，現在你坐 BTN。要猜這次加注有幾成是 A2o，先數十二組不同花 A2，每組有 86.38% 走這裡，約 10.37 組。A3o 同樣十二組，卻只留下約 0.05 組。',
        '另外兩手很重要。AA 和 KK 各有六組，幾乎整手加到 4bb。它們樂見對手把一些原本看到 10bb 就會離開的牌留在底池。光看 A2o 最多，就把這個尺寸當成弱牌，很容易撞上這十二組。',
        '把 169 種牌全部加起來，小盲約有 32.61 組加到 4bb。還沒扣掉 BTN 的兩張牌，A2o 約占 32%，AA 和 KK 合計約占 37%。還有 KJo、AKs、66 等混進來，所以也不能只分成大對子和最小的 A。',
      ],chart:chart('剩 180 人，小盲有幾組這樣的牌加到 4bb？',()=>['A2o','A3o','AA','KK'].map(h=>
        [h,handCombos(blind[2],h,'R4')]),
        '十二組的 A2o 就算只拿一部分來加，也比六組 AA 全拿來加還多。圖上這四手約占整批小加注的七成。','raise',' 組',2)},
      {title:'自己拿了 A，還拿不拿 K 也有差',paragraphs:[
        '剩 180 人，BTN 的 AJo 全開 2bb，AKo 約四分之三會這樣開。先假設大盲棄牌。BTN 拿 A♠️J🔷，小盲的 AA 只剩三組，KK 仍有六組。把 J🔷 換成 K🔷，KK 就只剩三組。',
        '不管是哪一手，都只擋住 A2o 裡的三組。按小盲的加注率算，兩次都還有約 7.77 組 A2o。只是拿 AKo，扣完牌剩約 21.84 組小加注，拿 AJo 卻還有約 25.18 組。分母一換，看到 A2o 的機會就不同。',
        '這裡只扣掉 BTN 的兩張牌，沒有推估大盲棄了什麼。拿 AJo 對上 A2o，踢腳占優，對上 AKs 就換對手主導你。兩種底牌遇到的範圍有差，最後會不會因此換打法？',
      ],chart:chart('扣掉 BTN 底牌後，AA、KK 或 A2o 占小盲加注的多少？',()=>[
        [['AA','KK'],'大對'],[['A2o'],'A2o'],
      ].flatMap(([names,label])=>['AKo','AJo'].map(h=>{
        const g=against(blind[2],h,'R4');
        const weight=g.kept.reduce((s,r)=>s+(names.includes(r.name)?r.w:0),0);
        return [h+' 看'+label,pct(weight/g.weight)];
      })),'前兩列的大對只算 AA、KK。拿 AKo 時，兩手大對合計比 A2o 少。拿 AJo 時，兩者順序反過來。',null,'%',2)},
      {title:'大盲棄牌，輪到 BTN 決定',paragraphs:[
        'BTN 拿 AJo，面對小盲加到 4bb，全部加到 10bb。換成 AKo 也是全部加到 10bb。兩手擋到的強牌不一樣，加注比跟注多出來的 EV 卻很接近。',
        '再把 AJo 的 A 換成 K。這次小盲的 A2o 暫時領先 KJo，如果加到 10bb 能把它打掉，BTN 馬上拿走底池。KJo 和 AJo 都會打掉 A2o，可是對 KJo 來說，讓對手把一手領先自己的牌棄掉，特別有價值。',
        '66 則還有約 82% 跟注。它本來就領先 A2o，換成加注還可能被更大的口袋對子跟注。能不能打掉 A2o 只是其中一個考量，最後仍要比較對整個範圍的結果。',
      ],chart:chart('剩 180 人，BTN 加到 10bb 比跟到 4bb 多多少 EV？',()=>['AJo','AKo','KJo','66'].map(h=>
        [h,gap(fourButton,h,'R10','C')]),
        'AJo 和 AKo 加注都多約 0.04 GTOW EV。KJo 加注的優勢更大，66 則是平跟略好。',null,ev)},
      {title:'把最後 6bb 留著，對手怎麼回應？',paragraphs:[
        '先看大盲。小盲加到 4bb，大盲約有 9.2% 推 15bb。小盲直接推 10bb，大盲也有約 8.7% 會推。只先放 4bb，沒有讓後面這一家明顯少推。',
        '接下來固定大盲棄牌。小盲推 10bb，BTN 約有 55% 會棄牌。小盲只加到 4bb，BTN 約有 49% 棄牌，留下的牌裡，大部分直接加回 10bb，讓小盲決定最後 6bb 要不要跟。',
        '回頭看 66。看到 4bb，BTN 可以選擇先跟注看翻牌。如果小盲直接推 10bb，原先開到 2bb 的 66 仍然全部跟注。兩種跟注投入的金額差很多，還得考慮對手選不同尺寸時各有哪些牌。'
      ],chart:chart('小盲加到 4bb 或推 10bb，後面兩家各怎麼回應？',()=>[
        ['對 4，大盲推',rate(fourBB,'R15')],['對 10，大盲推',rate(tenBB,'R15')],
        ['對 4，BTN 棄',rate(fourButton,'F')],['對 10，BTN 棄',rate(tenButton,'F')],
        ['對 4，BTN 跟',rate(fourButton,'C')],['對 4，BTN 加到 10',rate(fourButton,'R10')]
      ],'前兩列是大盲的決定，後四列都先假設大盲棄牌。每次看到 4bb、10bb，起點都是 BTN 開到 2bb。',['jam','jam','fold','fold','call','raise'])},
      {title:'BTN 加回 10bb，哪一手真的省下了 6bb？',paragraphs:[
        '現在桌上有 16bb，小盲只要再補 6bb。看得到的 17 種起手牌裡，AA、KK 當然跟。66 和 KJo 也會跟。只有 A2o 每次都棄牌。',
        '剛才算出來，小盲的 4bb 裡，A2o 占約 32%。現在輪回小盲，原解的棄牌率也接近 32%。兩個數字會這麼接近，就是因為 A2o 幾乎負責了這整段棄牌。',
        '這也解釋了加到 4bb 的好處。拿 A2o，對手棄牌就贏下底池，對手加回來還能留下 6bb。拿 AA、KK，卻希望他加回來。A3o 在 4bb 這一段只剩約 0.05 組，最後的回應裡沒有這手的明細，不能說它加到 4bb 後也一定棄牌。'
      ],chart:chart('剩 180 人，大盲棄牌、BTN 加到 10bb，小盲跟注比棄牌多賺多少？',
        ()=>['A2o','KJo','66','KK','AA'].map(h=>[h,gap(fourLast,h,'C','F')]),
        '這次比較的是補最後 6bb。A2o 加到 4bb 當下的 EV 仍然是正的，輪回來跟注卻會比棄牌少賺約 0.061 GTOW EV。',null,ev)},
      {title:'踢腳再大一點，為什麼 A6o 也不想推？',paragraphs:[
        '換到剩 160 人，看有完整回應的小盲全下 10bb、大盲棄牌這條線。BTN 的 A7o、A8o 都會跟注。至於 A6o，原先就只有約 0.07 組開到 2bb，大多數早已經加到 15bb。',
        '這時候你拿 A6o，碰到對方的 A7o 還是被壓踢腳。拿 A5o 雖然踢腳再小一級，卻多了用兩張底牌一起做成最小順子的機會。面對這桌 BTN 願意跟注的全部手牌，A5o 估計有約 30.1% 權益，A6o 約 28.6%。',
        '這是各自排卡、每對手牌用 25 萬次合法配牌和公共牌估算的單挑結果，沒重建其他人的棄牌。回頭看小盲原解，A5o 近乎全部加到 9.9bb 或全下，A6o 卻約八成會棄牌。這一段看的是剩 160 人、直接推的選擇。判斷整手牌要怎麼打，還得把加到 4bb 以後能跟、能棄的價值一起比較。',
      ],chart:chart('剩 160 人，小盲全下 10bb 的 EV 比棄牌多多少？',()=>['A2o','A3o','A5o','A6o'].map(h=>
        [h,gap(blind[3],h,'R10','F')]),
        'A2o 全下已經比棄牌低，A3o 仍略高，A5o 的優勢更大。A6o 又掉回去。不能用踢腳從小到大畫一條全下線。',null,ev)},
    ],
    rule:'看到弱 A 常拿來小加注，先比較同一手直接推的機會成本。換到另一邊，再把自己擋掉的大對子和弱 A 一起扣掉。',
    transfer:'剩 152 人，還能把小盲加到 4bb 當成很常有 A2o 嗎？',
    resolution:'A2o 只剩約 1.21 組，AA、KK 加起來仍接近十二組。小盲整體加到 4bb 的比例還有約 2.2%，和剩 180 人接近，裡面的牌卻已經不同。',
  },
];
