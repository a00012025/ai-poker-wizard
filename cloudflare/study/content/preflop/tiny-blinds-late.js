import {equityWithout,percent} from '../core/defence-ranges.js';
import {calls,compare,implied,jamWeight,range,step} from './jam-small-evidence.js';
import {duels,grid,late,start} from './tiny-blinds-evidence.js';

const depths=[7,8,9];
const small=grid(depths,late,'SB'),big=grid(depths,late,'BB');
const buttons=small.filter(s=>s.pusher==='BTN');
const nine=small.slice(-2),[co,btn]=nine;
const kings=['K4o','K5o','K6o','K7o','K8o'],nines=['Q9o','J9o','T9o'];

const kingNine={
  ...start('king-nine','Ks9d',btn,[...small,...big],['K9s','KTo','K8o']),
  title:'BTN 推 9bb，小盲的 K9o 只跟 24%，每次棄牌會少賺多少？',
  intro:'每人 9bb，前五家棄到 BTN，他推。你在小盲拿 K♠️9🔷，大盲還沒行動。同樣面對 BTN 全下，8bb 時 K9o 每次都跟，9bb 卻只跟約四分之一。',
  question:'BTN 少推哪些牌，讓你越來越難跟？如果拿到 K9o 都棄牌，會少賺很多嗎？',
  feedback:'先比較跟注和棄牌相差幾個盲注，再找 BTN 願意推、又會跟你一起中對的牌。',
  sections:[
    step('跟注率從 100% 降到 24%',[
      '這裡比三張八人桌，桌上每個人都一樣深。CO 推時，還要等 BTN 棄牌才輪到你。BTN 推時，則是 CO 已經先棄牌。你跟了，兩次都還有大盲在後面。',
      '小盲拿 K9o，7bb 到 9bb 面對 CO 推都棄牌。換成 BTN 推，7bb 和 8bb 全跟，9bb 才把大部分改成棄牌。',
    ],'CO 或 BTN 直接全下，小盲的 K9o 有多常跟注？',
    ()=>compare(small,['K9o'],calls),
    '每次都是全桌一起變深。7bb 和 8bb 的開池設定也不同，這三桌 CO 和 BTN 開到 2bb 都不到 0.1%。','%','call'),
    step('這個 24% 值得背嗎？',[
      '面對 BTN 推 7bb，跟比棄多 0.440bb。8bb 時還多 0.222bb。9bb 時，原解的跟注 EV 反而比棄牌低約 0.001bb，兩個選擇幾乎打平。每次棄牌，看不出有什麼損失。',
      '同樣是 9bb，若把 BTN 的打法照搬到 CO 推的時候，每跟一次就少約 0.593bb。你更值得記住的是誰推，以及兩個位置的差距。',
    ],'小盲拿 K9o 跟注相對棄牌的 EV',
    ()=>compare(small,['K9o']),
    '有時兩種行動極接近，原解會混著打。不要用頻率代替 EV 的差距。','bb','call'),
    step('能靠踢腳贏的不同花牌，從 72 組縮到約 40 組',[
      '你拿 K♠️9🔷。先看 K4o 到 K8o，對方每一手只剩九組。再看 Q9o、J9o、T9o，這三手也各剩九組。7bb 的 BTN 八手全推，合計 72 組。換成 CO，這八手一組都不推。',
      '8bb，BTN 不再推 K4o 和 K5o，T9o 則推 97%。9bb，連 K6o 都不推，K7o 只推 46.5%，九組乘上 46.5% 約 4.19 組。這時 T9o 反而幾乎全推。合計約 40.14 組，還占 BTN 推的 468.90 組約 8.56%。',
    ],'扣掉小盲的 K9o，BTN 各有幾組較小踢腳的 K 或 9 全下？',
    ()=>buttons.flatMap(s=>[['K4o 到 K8o',kings],['Q9o、J9o、T9o',nines]].map(([label,list])=>
      [s.depth+' '+label,+list.reduce((sum,h)=>sum+jamWeight(s,'K9o',h),0).toFixed(3)])),
    '兩列只列出這八種不同花牌。已扣掉你確定拿到的兩張牌，先不管其他幾家的棄牌。',' 組','jam'),
    step('看到一張 9，你想對上哪一手？',[
      '翻牌 9❤️5♠️2☘️。你和 Q♠️9☘️ 都中頂對，K 踢腳領先。換成 A♠️9☘️，你輸踢腳。對方若是 9♠️9☘️，你更是對上暗三條。',
      '算進所有公牌，K9o 遇到 Q9o 約有 74% 權益，對 A9o 卻只有約 26%。即使 K9s 多了成同花的機會，遇到 A9o 也只有約 30%。',
    ],'單挑 BTN 推的這四手，K9o 和 K9s 平均能分回多少？',
    duels(btn,['K9o','K9s'],['K8o','Q9o','A9o','99']),
    '每手對戰都按合法花色與公牌抽樣 25 萬次，平手各半。圖中每一對都重新配花色。','%'),
    step('假設 BTN 不再推這八手',[
      '只拿掉上面兩組不同花牌，其他牌的全下頻率都不變。7bb 的 K9o 從約 47.85% 降到 44.22%。9bb 少掉的組數比較少，權益從約 45.76% 降到 43.37%。',
      '9bb 要補 8.5bb，若大盲棄牌，爭 20bb 只要 42.5%。連拿掉這八手都還超過門檻，怎麼原解幾乎打平？這裡先忽略了五家的棄牌，也沒算跟完後大盲還能跟。若大盲跟，爭的是 28bb，得用三人攤牌的權益。',
    ],'只看兩家，K9o 面對 BTN 原本的牌和拿掉八手之後的估計權益',
    ()=>buttons.flatMap(s=>{
      const g=range(s,'K9o');
      return [[s.depth+' 原本',percent(g.eq)],[s.depth+' 少八手',equityWithout(g,[...kings,...nines])]];
    }),
    '少八手指這八種都不推。原本就沒推的組合不會再扣一次。這是試算，沒有重算其他玩家的打法。','%'),
    step('留在 9bb，小盲改拿 K9s 還要猶豫嗎？',[
      'K9s 跟 BTN 推多約 0.690bb，跟 CO 推也還有 0.110bb。KTo 兩次都能跟，對 CO 約多 0.114bb，和 K9s 很接近。',
      '少一級踢腳的 K8o，對 BTN 已經少賺 0.588bb。K9o 介於兩者之間。別把 24% 的跟注率套用到旁邊的牌。',
    ],'9bb 小盲改一張牌，跟注全下比棄牌多賺多少？',
    ()=>compare(nine,['K8o','K9s','KTo']),
    '同樣是 K 高，踢腳小一級或兩張花色不同，可能比對手多推 1bb 影響更大。','bb','call'),
    step('換到大盲，盯住 CO 的 8bb 和 9bb',[
      '現在小盲已棄。CO 推 8bb，你補 7bb 爭 17.5bb，要 40%。推 9bb，你補 8bb 爭 19.5bb，約要 41.03%。K9o 的權益只從約 40.57% 降到 40.42%，大半差距出在價格。',
      '原解從跟一次多 0.100bb，變成跟一次少 0.119bb。如果這次是 BTN 推 9bb，你還有約 44.19%，跟一次多 0.617bb。',
    ],'只有大盲還沒行動，按 K9o 跟注 EV 倒推權益',
    ()=>compare(big,['K9o'],implied),
    '大盲跟完一定單挑。面對 BTN 推，K9o 從 7bb 到 9bb 都能跟，不會像小盲那樣拿來混合。','%'),
  ],
  transfer:'BTN 推 9bb，小盲棄牌。你在大盲，這次把 K♠️9🔷 換成 K♠️8🔷，還能跟嗎？',
  resolution:'能，跟一次還多約 0.044bb。相同的 K8o 在小盲少賺約 0.588bb。坐在哪一盲，比你記不記得 24% 重要得多。',
  rule:'小盲拿容易被壓住踢腳的牌，先找推的人還有多少更差的同點數牌，再比較兩個行動的 EV。接近打平的混合比例留到最後。',
};

const low=['A2o','22'];
const COs=small.filter(s=>s.pusher==='CO');

function opponents(build){
  return ()=>nine.flatMap(s=>low.flatMap(h=>{
    const groups=[['對子',[]],['有 A',[]],['其他',[]]];
    for(const row of range(s,h).kept){
      const key=row.name.length===2?0:row.name[0]==='A'?1:2;
      groups[key][1].push(row);
    }
    return groups.map(([name,rows])=>{
      const weight=rows.reduce((sum,r)=>sum+r.w,0);
      return [s.pusher+' '+h+' ／ '+name,build(rows,weight)];
    });
  }));
}

const deuces={
  ...start('deuces','As2d',COs[1],[...small,...big],['A3o','A5o','33']),
  title:'CO 推 8bb，小盲拿 22 跟、A2o 棄，換成 BTN 推怎麼反過來更想跟 A2o？',
  intro:'每人 8bb，CO 全下，BTN 棄牌。你在小盲拿 A♠️2🔷，這手該棄，換成 2♠️2🔷 就能跟。若是 CO 先棄牌、BTN 推，兩手都跟，A2o 卻比 22 多賺約 0.23bb。',
  question:'你拿 22，對方多半有兩張高牌。你改拿 A2o，手裡一張 A 又會擋到別人的 A。哪一種牌變多，會讓 A2o 開始追過 22？',
  feedback:'把對手推的牌分成口袋對、沒成對的 A 高，以及剩下的牌。先看哪一類多了，再算碰上它時兩手各分回多少。',
  sections:[
    step('CO 推 7bb 兩手都跟，9bb 兩手都棄',[
      '八人桌，CO 推，BTN 棄牌。小盲面對 7bb 全下，A2o 跟一次多 0.095bb，22 多 0.183bb。每人多一個盲注，A2o 先變成棄牌，22 跟注仍多 0.071bb。',
      '9bb 時，連 22 都少賺 0.047bb。要跟，口袋對換成 33 能多 0.332bb。不同花 A 則要從 A2o 一路換到 A5o，才多約 0.156bb。A4o 還差約 0.051bb。',
    ],'小盲跟 CO 全下，A2o 和 22 各比棄牌多賺多少？',
    ()=>compare(COs,low),
    '7bb 和 8bb 的開池設定不同。三桌 CO 都極少開到 2bb，這裡比較直接全下，其他玩家的碼量也跟著變。','bb','call'),
    step('BTN 推，A2o 三次都比 22 賺得多',[
      '面對 BTN 全下，這兩手在三桌都每次跟。8bb 時 A2o 跟一次多 0.407bb，22 多 0.179bb。換成 9bb，A2o 多 0.230bb，22 多 0.062bb。',
      '留在 9bb。小盲要補 8.5bb，若大盲棄牌，單挑爭 20bb。CO 或 BTN 推，這個價格都一樣。現在先比較兩個位置各拿什麼推。',
    ],'小盲改跟 BTN 全下，A2o 和 22 相對棄牌的 EV',
    ()=>compare(buttons,low),
    '兩手的跟注頻率都已經到 100%，用頻率就看不出誰棄錯損失更大了。','bb','call'),
    step('你拿 A2o，BTN 比 CO 多推約 105 組沒成對又沒 A 的牌',[
      '先扣你手上的 A 和 2。CO 從 22 到 AA 都推，只有 AA 留 2% 開到 2bb。原本 78 組口袋對，扣掉擋住的三組 AA 和三組 22，再把剩下三組 AA 各扣掉 2%，約 71.94 組。',
      '對 CO，A2o 會碰到 141 組沒成對的 A 高，和 152 組其他沒成對的牌。對 BTN，沒成對的 A 高幾乎沒變，其他沒成對的牌卻多到約 256.52 組，占他推的 469.33 組約 55%。',
      '換成 22，對手的 AA 都在，22 只剩一組，手上的兩張 2 卻擋不住 AK、AQ。面對 CO 推，沒成對的 A 高從 141 組多到 184 組。',
    ],'9bb，扣掉你拿的牌，對手用哪三類牌推？',
    opponents((rows,weight)=>+weight.toFixed(2)),
    '對子包含 AA，「有 A」只算沒成對的 A 高，「其他」是沒 A 又沒成對。每三列合起來才是那次的全下範圍。',' 組','jam'),
    step('三類裡，22 只在一類占優勢',[
      '只看你和推的人。遇到口袋對，22 大多對上更大的對子。A2o 碰上 KK 到 33，至少還有一張 A 能反超。再看對手沒成對也沒 A 的時候，A2o 平均也比 22 好。',
      '剩下沒成對的 A 高，正是 22 占優勢的地方。對 CO 或 BTN 的這一類，22 平均拿回約 52%，A2o 只有約 36%。BTN 多推的上百組，卻幾乎都在 A2o 比較喜歡的那一類。',
    ],'固定對手全下的牌是哪一類，A2o 和 22 單挑的估計權益',
    opponents((rows,weight)=>percent(rows.reduce((sum,r)=>sum+r.w*r.eq,0)/weight)),
    '只在該類裡按合法組數和全下頻率加權，沒有把前面幾家的棄牌算進去。','%'),
    step('22 明明領先 T9o，怎麼平均分不到一半？',[
      '對手是 T❤️9☘️。公牌 J🔷J☘️5♠️5❤️3♠️，桌上兩對都比你的 22 大。你拿 2♠️2🔷，最後只能用桌上的 3 當踢腳，對方用 T 贏。換成 A♠️2🔷，你就靠 A 踢腳贏。',
      '算進所有贏法，22 對 T9o 約有 48.61%，A2o 約有 54.77%。換成 AKo，22 還有約 52.6%，A2o 卻只剩約 26%。這兩種對手多推幾組，意義完全不同。',
    ],'9bb BTN 全下，拿 A2o 或 22 遇到這五手，單挑約有多少權益？',
    duels(btn,low,['AKo','K8o','Q9o','T9o','99']),
    '每種對戰按合法花色和公牌抽樣 25 萬次，平手各半。一副公牌只用來說明其中一種輸法。','%'),
    step('只看兩家，算不出 A2o 反超',[
      '把三類按各自組數加權。9bb 面對 CO 推，A2o 約有 42.50%，22 約有 45.20%。換成 BTN 推，兩手約 45.72% 和 46.27%。差距縮小，還是 22 略高。',
      '這次改到大盲，讓小盲先棄。大盲補 8bb 爭 19.5bb，按原解跟注 EV 倒推，A2o 面對 BTN 推約有 46.32%，22 只有約 44.58%。這時已經沒人會再跟進來，兩手的順序仍然倒過來了。',
    ],'9bb，先忽略其他人的棄牌算兩家，再對照大盲原解倒推的權益',
    ()=>big.slice(-2).flatMap(s=>low.flatMap(h=>[
      [s.pusher+' '+h+' 兩家',percent(range(s,h).eq)],[s.pusher+' '+h+' 大盲',implied(s,h)],
    ])),
    '小盲跟了，還可能三人爭 28bb。原解和兩家試算的落差，不能全算在大盲是否跟進來。','%'),
    step('坐到大盲，7bb 面對 CO 推也有例外',[
      '面對 BTN，三種深度的大盲都是 A2o 跟注更賺。面對 CO，9bb 是 22 較好，8bb 跟一次只差約 0.006bb，到了 7bb 卻又換成 A2o 多約 0.037bb。',
      '你不需要為了這三次的順序改動跟注範圍。大盲這六種情況，兩手都能跟。真正會棄錯的是回到 8bb 小盲，忘了分辨推的人是 CO 還是 BTN。',
    ],'大盲跟注全下相對棄牌的 EV，直接比兩手各多賺多少',
    ()=>compare(big,low),
    '這裡按原解直接比較每次跟注。分清楚誰跟注賺得更多，再看排在後面的牌是否仍值得跟。','bb','call'),
  ],
  transfer:'回到 8bb，CO 推，BTN 棄。小盲拿 A♠️2🔷 要棄。換成 A♠️3🔷 能跟了嗎？',
  resolution:'可以，跟一次多約 0.044bb。A2o 則少約 0.072bb。若換成兩張黑桃的 A2s，跟一次多約 0.588bb。',
  rule:'小對子和小踢腳 A 高誰更好跟，先分開看對方會推多少 A 高和其他沒成對的牌。單挑試算接近時，再查實際輪到你決定的那一手。',
};

export function lateBlindLessons(){
  return [kingNine,deuces];
}
