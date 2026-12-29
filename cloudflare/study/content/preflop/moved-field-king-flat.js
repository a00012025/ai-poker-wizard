import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const [first,second]=[8011,8026].map(t=>['HJ','BTN'].map(s=>'od-'+t+'-UTG+1-'+s));
const all=[...first,...second],open=[first,second].map(ids=>nodes[ids[0]].parent);
const cutoff='pair-od-8011-UTG+1-HJ-CO-C';
const holding='AKs',hands=[holding,'AKo'];
const seat=id=>nodes[id].actor+' '+nodes[id].depth+'bb';
const raise=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const jam=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.jam).code;
const actions=(ids,read)=>ids.flatMap(id=>[['C','跟'],[raise(id),'加到 '+raise(id).slice(1)],[jam(id),'推']].map(
  ([c,label])=>[nodes[id].actor+' '+label,read(id,c)]));
const strategies=['call','raise','jam','call','raise','jam'];

export const kingFlat={
  id:'moved-field-king-flat',title:'HJ 拿 AKs 跟 2bb，真有人會拿踢腳小的牌推 24bb 嗎？',
  focus:holding,holding:'AsKs',tags:['非對稱碼量','Chip EV','30bb','UTG+1','HJ','CO','BTN','AKs','AKo','擠壓'],
  nodeIds:[first[0],cutoff,first[1],...second,...open],
  focusByNode:{[cutoff]:'AQo'},
  intro:'每人平均 30bb。UTG 棄牌，UTG+1 有 26bb，開到 2bb。LJ 棄牌，你在 HJ 拿 A♠️K♠️，有 38bb。後面 CO、BTN、小盲、大盲各有 24、32、36、34bb。',
  question:'你拿這手有約四分之三會平跟。你若想留下 AQ，希望後面的 CO 只跟，還是乾脆推？',
  feedback:'先別替 CO 排除全下。面對一家開池、你平跟，他拿 AQo 會推 24bb 超過九成。但這只說明平跟後會遇到什麼。要知道平跟值不值得，還得回來跟加到 5.5bb 比。',
  sections:[
    {title:'HJ 多半只跟，BTN 卻多半加注',paragraphs:[
      '先看沒有其他人加注的時候。你平跟 2bb，如果後面也都棄，兩人爭 6.5bb，開池者還能跟你打 24bb。你若先加到 5.5bb，只有 UTG+1 跟，兩人爭 13.5bb，他還剩 20.5bb。',
      '再讓 HJ、CO 都棄牌，換你拿 AKs 坐到 BTN。這次有 32bb，兩盲都比你多。你拿同一手牌，卻多半加到 6bb，只剩約 13% 會平跟。'
    ],chart:chart('UTG+1 有 26bb，開到 2bb，HJ 或 BTN 的 AKs 各怎麼打？',()=>
      actions(first,(id,c)=>rate(id,c,holding)),
      '兩個位置都沒有直接推。HJ 後面有人能跟 36bb，BTN 最多推自己手上的 32bb。',strategies)},
    {title:'兩個位置各改一次，會少賺多少？',paragraphs:[
      'HJ 原本約 76% 跟，但平跟比加到 5.5bb 只多賺約 0.002bb。BTN 有約 87% 加到 6bb，加注比平跟也只多約 0.002bb。這種差距可能有收斂誤差。',
      '改成直接推才有明顯差別。HJ 比加到 5.5bb 少賺約 0.24bb，BTN 比加到 6bb 也少賺約 0.24bb。要是直接推，會打掉哪些原本願意跟注的弱牌？'
    ],chart:chart('固定開池者，HJ 和 BTN 拿 AKs 的三個動作比棄牌多多少 EV？',()=>
      actions(first,(id,c)=>gap(id,holding,c,'F')),
      'HJ 若平跟，還有四家可以加注。接著只看其中最先輪到的 CO。',strategies,'bb')},
    {title:'你只跟 2bb，CO 拿 AQ 反而會主動推',paragraphs:[
      '回到 HJ。你跟完，輪到有 24bb 的 CO，底池 6.5bb。他能平跟，也能擠壓到 5.5bb 或直接推。AQo 約 92% 推，KQs 甚至約 99% 推。',
      'CO 拿 AA 每次都加到 5.5bb，拿 KK 也幾乎都加到這個尺寸。看到 CO 加到 5.5bb，反而比看到他直接推更需要擔心碰上大對子。'
    ],chart:chart('UTG+1 開、HJ 跟，CO 四種手牌加到 5.5bb 或推 24bb 的頻率',()=>
      ['AQo','AA','KK','KQs'].flatMap(h=>[['R5.5','5.5bb'],['RAI','推']].map(([c,label])=>[h+' '+label,rate(cutoff,c,h)])),
      'KQs 除了推，還有約 0.9% 直接跟。這張圖只列 CO 兩個加注尺寸。',['raise','jam','raise','jam','raise','jam','raise','jam'])},
    {title:'拿 A♠️K♠️，CO 的 AA 和 KK 還剩多少？',paragraphs:[
      '你的 A 和 K 各擋三組大對。剩三組 AA 和三組 KK，乘上剛才的比例，約 5.97 組加到 5.5bb，只有約 0.03 組直接推。',
      'AQo 原有十二組，扣掉 A♠️ 後剩九組。約 8.29 組推，0.71 組加到 5.5bb。假設 CO 拿 A❤️Q☘️，翻出 A🔷8☘️3♠️，你希望對手拿這種踢腳較小的頂對繼續跟注。'
    ],chart:chart('只扣掉 HJ 的 AKs，CO 兩種加注裡的大對和不同花 AQ 各剩幾組？',()=>
      [[['AA','KK'],'AA、KK'],[['AQo'],'AQo']].flatMap(([list,name])=>
        [['R5.5','加'],['RAI','推']].map(([c,label])=>[name+' '+label,round(combinations(cutoff,c,list,holding),2)])),
      'UTG+1 也佔了兩張牌。這一步先不推測他拿哪兩張，因此還不能拿這個組數當作實際撞牌機率。',null,' 組')},
    {title:'遇到 CO 推，誰還沒做完決定？',paragraphs:[
      '先假設只有你和 CO。把他所有會推的牌拿來發到河牌，AKs 估計有 57.66% 權益。換成加到 5.5bb 的牌，AKs 只分到 53.47%。兩種加注裡的大對和 AQ 差異，確實值得你留意。',
      '如果 CO 推，接下來是 BTN、兩盲，再輪回 UTG+1，最後才是你。若他們四家都棄，跟 CO 要補 22bb，爭兩份 24bb、開池者的 2bb 和盲注前注 2.5bb，合計 52.5bb，門檻約 41.90%。',
      '這裡是假設四家都棄的價格。那些人做完決定，CO 能拿什麼牌的機率也會變。只有 CO 這一家的權益試算，沒把其他人的跟棄算進去。'
    ],chart:chart('只看 CO 一人，兩種 AK 對他加到 5.5bb 或推的範圍各有多少權益？',()=>
      hands.flatMap(h=>[['R5.5','5.5bb'],['RAI','24bb']].map(([c,label])=>[h+' 對 '+label,percent(versus(cutoff,h,c).eq)])),
      '加到 5.5bb 後兩家還有後手。圖中假設直接攤牌，不能拿它當成翻前只跟就能實現的收益。')},
    {title:'換到第二桌，開池者變成 50bb',paragraphs:[
      '仍是平均 30bb。UTG 棄牌，UTG+1 有 50bb，開到 2bb。LJ 棄牌，你在 HJ 只有 25bb。後面 CO 有 40bb，BTN 20bb，兩盲 10、15bb。',
      '兩桌 UTG+1 的籌碼快差一倍，但開到 2bb 的比例只從 20.94% 變成 18.19%。先不考慮其他玩家，兩種 AK 對開池範圍的單挑權益分別都只變動約 0.25%。'
    ],chart:chart('第一桌和第二桌只留 UTG+1 開池的牌，兩種 AK 平均能分幾成？',()=>
      open.flatMap(id=>hands.map(h=>['對 '+nodes[id].depth+'bb '+h,percent(versus(id,h,'R2').eq)])),
      '這是你剛輪到、還沒決定要不要 3bet 時的估計。不能預先扣掉 UTG+1 以後也許會棄的牌。')},
    {title:'權益差不多，平跟卻全沒了',paragraphs:[
      'HJ 這次拿 AKs 每次加到 5bb。若後面全棄，UTG+1 只跟，兩家爭 12.5bb，你還有 20bb。直接推 25bb，這位 UTG+1 現在也跟得滿。',
      '讓 HJ、CO 都棄，BTN 這次只有 20bb。AKs 約 84% 推，其餘加到 4.5bb。第一桌的 BTN 拿四組 AKs 約有半組平跟，在這一桌完全消失。'
    ],chart:chart('第二桌 UTG+1 有 50bb，後面的 HJ 和 BTN 拿 AKs 各怎麼打？',()=>
      actions(second,(id,c)=>rate(id,c,holding)),
      'HJ 和 BTN 都不平跟，前者每次加到 5bb，後者以直接推為主。',strategies)},
    {title:'BTN 只有 20bb，一定要直接推嗎？',paragraphs:[
      '第二桌的 HJ 推比加到 5bb 少賺約 0.17bb。BTN 推卻只比加到 4.5bb 多約 0.002bb，沒有必要為了當時只加到 4.5bb 就覺得少賺很多。',
      '若你坐在這桌的 BTN，仍跟第一桌一樣只跟 2bb，那就差得多。只跟比棄牌多約 3.17bb，推卻多約 3.82bb。這次平跟會放掉約 0.65bb。'
    ],chart:chart('拿 AKs 從非全下 3bet 改成直接推，四個位置的 EV 各差多少？',()=>
      all.map(id=>[seat(id),gap(id,holding,jam(id),raise(id))]),
      '前兩列是開池者 26bb 的桌子，後兩列是 50bb。座位旁是拿 AKs 的玩家有多少籌碼。',null,'bb')},
    {title:'把 K♠️ 換成 K☘️，第一桌還有那麼多平跟嗎？',paragraphs:[
      '兩種 AK 都擋掉三組 AA、三組 KK，也都讓 CO 的 AQo 剩九組。要是只為了等身後有人拿更小的 A 推，第一桌 HJ 拿 AKo 也該想平跟。',
      '但原解 AKo 只有 0.03% 跟，幾乎都加到 5.5bb。加注比平跟多約 0.034bb。看見 CO 真的會拿 AQo 推，是平跟後可能發生的好事。換掉花色，連擋到的 AQo 都一樣多，卻仍然不夠讓兩手選相同動作。'
    ],chart:chart('同一桌同一座位換掉一張花色，AKs 和 AKo 的平跟頻率',()=>
      all.flatMap(id=>hands.map(h=>[seat(id)+' '+h,rate(id,'C',h)])),
      '最後四列雖然都是零，25bb 的 HJ 拿 AKo 有約 65% 直接推，拿 AKs 則每次加到 5bb。','call')}
  ],
  transfer:'第二桌 HJ 拿 AKs，誤跟 2bb 或誤推 25bb，哪個錯誤比較嚴重？',
  resolution:'加到 5bb 比棄牌多約 3.34bb，推多約 3.17bb，只跟多約 3.04bb。如果放棄加到 5bb，改平跟少賺約 0.30bb，直接推則少賺約 0.17bb。',
  rule:'有人在你平跟後會拿較弱的牌加注，先看是哪一家，再看身後還有誰。要不要讓這件事發生，最後仍得比較自己平跟與加注的 EV。'
};
