import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';
import {versus,percent,equityWithout} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tables=[
  ['UTG 32bb','ft-8003-UTG-LJ-R2','f8003-UTG','RAI'],
  ['UTG 17bb','ft-7992-UTG-LJ-R2','f7992-UTG','RAI'],
  ['UTG+1 14bb','ft-8003-UTG+1-LJ-R2','f8003-UTG+1','R26']
];
const [deep,short,adjacent]=tables.map(t=>t[1]);
const byTable=read=>tables.map(([label,...ids])=>[label,read(...ids)]);
const facingShove=(id,open)=>{
  const n=nodes[id],o=nodes[open];
  const effective=Math.min(o.stacks[o.positions.indexOf(o.actor)],n.stacks[n.positions.indexOf(n.actor)]);
  return percent((effective-2)/(n.pot-2+2*effective));
};

export const aceKing={
  id:'moved-field-ace-king',title:'LJ 都有 29bb，拿 AKo 對 UTG，哪一桌會直接推？',
  focus:'AKo',holding:'AsKd',tags:['非對稱碼量','Chip EV','LJ','UTG','UTG+1','29bb','AKo','AKs','3bet'],
  nodeIds:[short,deep,adjacent,...tables.map(t=>t[2])],
  intro:'UTG 有 17bb，開到 2bb，UTG+1 棄牌。你在 LJ 拿 A♠️K🔷，手上 29bb。後面從 HJ 到大盲依序還有 26、32、14、23、11bb。CO 一家就夠和你打光。',
  question:'你可以加到 5bb。假如換成 UTG 有 32bb，仍然開到 2bb，你還會考慮跳過 5bb 直接推嗎？',
  feedback:'對 17bb 的 UTG，原解拿 AKo 每次都推 29bb。對 32bb 的 UTG，直接推卻不到 1%。先不要把 29bb 當成兩桌都在冒同一個風險。',
  sections:[
    {title:'先找桌上有誰能贏走你全部的籌碼',paragraphs:[
      '第一桌你推，後面五家都棄牌，就算 UTG 跟注，你最多輸給他 17bb。多出來的 12bb 會退回。假如 CO 也跟，才真的有可能一次輸掉 29bb。',
      '第二桌把相同的八份籌碼換座位。你仍在 LJ 有 29bb，這次 UTG 32bb，後面剩下的最大籌碼是大盲 26bb。你推完只和 UTG 單挑，就已經要賭上全部 29bb。',
      '再讓第二桌 UTG 棄牌，換 UTG+1 以 14bb 開到 2bb。這回誰都不夠跟你打 29bb，原解能推到 26bb，剛好是大盲的籌碼。'
    ],chart:chart('LJ 拿 AKo，面對這三家的 2bb 有多常直接推？',()=>
      byTable((id,open,code)=>rate(id,code,'AKo')),
      '前兩列推到 29bb，第三列推到 26bb。都按對手能跟足的最高金額算。','jam')},
    {title:'為什麼較短的開池者反而拿到較好的跟注價格？',paragraphs:[
      '先假定你推以後，其他人都棄到開池者。UTG 32bb，原本的 2bb 已經在裡面，要再補 27bb 爭 60.5bb。換成 17bb 那桌，只補 15bb 爭 36.5bb。',
      'UTG+1 只有 14bb 時，甚至只需 12bb 爭 30.5bb。同樣的前注、兩盲和開池那 2bb，在這個較小的底池裡占比更大。'
    ],chart:chart('假設只剩 LJ 和開池者，開池者跟注全下要多少底池權益？',()=>
      byTable(facingShove),
      '只和開池者單挑時，推超過他的部分會退回。三列都已扣掉他開池放的 2bb。')},
    {title:'這兩個 UTG，是不是其中一個開得特別鬆？',paragraphs:[
      '32bb 的 UTG 約有 16.34% 開到 2bb，17bb 的 UTG 約 15.78%。你拿 A♠️K🔷，兩人各剩三組 AA、三組 KK，這兩手幾乎都用 2bb 開池。其他牌不是每種都一樣，不過整體看，差距並不大。',
      '先只拿 AKo 和對方開到 2bb 的全部手牌單挑。兩個 UTG 都讓你分到約六成。就連另一手 UTG+1 只用約 11.49% 開到 2bb，你也分得到接近六成。',
      '能分到六成的前提是所有開池的牌都留下來。你推以後，打光的對手可以重新挑牌，還可能是後面另外一家。'
    ],chart:chart('只對開到 2bb 的範圍，AKo 的單挑權益有多大？',()=>
      byTable((id,open)=>percent(versus(open,'AKo','R2').eq)),
      '扣掉 LJ 的 AKo，沒有再指定誰跟注全下，也沒有算已棄牌的暗牌。')},
    {title:'把 5bb 和直接推放在一起看',paragraphs:[
      '對 32bb 的 UTG，平跟和加到 5bb 各賺約 2.008bb。推也賺約 1.98bb。剛才只有 0.31% 推，推錯一次的差距卻只有約 0.027bb。平跟和加到 5bb 只差不到 0.001bb，別忽略收斂誤差。',
      '對 17bb 的 UTG，推比加到 5bb 多賺約 0.063bb，和平跟相比卻多賺約 0.48bb。要先處理的錯誤就變了。只看自己的籌碼有多深，忽略了 UTG 只剩 17bb，反而可能選到代價最大的平跟。'
    ],chart:chart('同樣拿 AKo，三個動作分別比棄牌多賺多少？',()=>
      [[deep,32],[short,17]].flatMap(([id,d])=>[['跟','C'],['加到 5','R5'],['推','RAI']].map(([a,c])=>['對 '+d+'bb '+a,gap(id,'AKo',c,'F')])),
      '每三列看同一桌。對 17bb 那一組，差距較大的是跟注和兩種 3bet 之間。',['call','raise','jam','call','raise','jam'],'bb')},
    {title:'K 換成黑桃，擋到的 AA 和 KK 會更多嗎？',paragraphs:[
      '你拿 A♠️K♠️，兩種大對子仍各剩三組。換掉的是幾組 AK 的花色。原來 A♠️K🔷 讓對手只剩兩組 AKs，現在有三組。對手能拿到的 AK 加起來都還有九組。',
      '再看真的攤牌。遇到 QQ，AKo 約有 43% 權益，AKs 約有 46%。遇到 AQs 兩手都約有七成。這些分別只拿兩手直接發完公共牌，不保證對方會跟你打光。'
    ],chart:chart('固定其中一手是 QQ 或 AQs，LJ 拿同花與不同花 AK 各分到多少？',()=>
      ['QQ','AQs'].flatMap(v=>['AKo','AKs'].map(h=>[h+' 對 '+v,
        percent(versus(tables[1][2],h,'R2').kept.find(r=>r.name===v).eq)])),
      '每列用能同時拿到的底牌花色抽樣，平手照實際份額算。')},
    {title:'明明同花更強，卻只剩約 1% 推',paragraphs:[
      '回到 17bb 的 UTG。LJ 拿 AKs，推比棄牌賺約 3.008bb，比剛才的 AKo 還高。可是加到 5bb 更賺，約 3.015bb。兩個動作的差距不到 0.01bb，原解幾乎全選 5bb。',
      '拿 AQs 又有約 86% 推，平跟卻只少賺約 0.003bb。再往上看到 AA，推比加到 5bb 少賺約 0.67bb。牌越強，推本身賺得多，保留後手有時還能賺更多。'
    ],chart:chart('只看 UTG 17bb 開到 2bb，LJ 拿這四手牌各有多常推？',()=>
      ['AKo','AKs','AQs','AA'].map(h=>[h,rate(short,'RAI',h)]),
      'AKs 和 AA 都很少推。兩手改推的代價卻差了將近 0.66bb。','jam')},
    {title:'換成 UTG+1 開，剛才的分法還能用嗎？',paragraphs:[
      '第二桌 UTG+1 開到 2bb，你仍然有 29bb。拿 AKo，推到 26bb 比加到 5bb 多約 0.044bb。拿 AKs，兩個動作只差約 0.0003bb。',
      '這兩手還是 AKo 常推，AKs 常加到 5bb。到這一步，你已經能分清楚，少推是因為另一個尺寸明顯更好，還是兩個尺寸都很好。'
    ],chart:chart('UTG+1 有 14bb，LJ 加到 5bb 或 26bb 相對棄牌的 EV',()=>
      ['AKo','AKs'].flatMap(h=>[[h+' 加到 5',gap(adjacent,h,'R5','F')],[h+' 推到 26',gap(adjacent,h,'R26','F')]]),
      'UTG 的 32bb 已退出這一手，開池者最多能跟到 14bb，身後的大盲能跟到 26bb。',['raise','jam','raise','jam'],'bb')}
  ],
  transfer:'第一桌 UTG 有 17bb，LJ 推了 29bb，只有 HJ 26bb 跟，最後 UTG 棄牌。LJ 最多輸多少？',
  resolution:'26bb。退回 3bb，UTG 放進來的 2bb 留在底池。加上前注和兩盲的 2.5bb，兩人爭 56.5bb。原本用 17bb 算的單挑價格只適用於 UTG 跟、別人都棄。',
  rule:'先找開池者能跟到多少，再看身後誰還能讓你多輸一截。比較 3bet 尺寸時，把平跟也放回來看一次。'
};

const open='f8003-UTG+1';
const seats=['LJ','HJ','CO','BTN'];
const [lj,hj,co,btn]=seats.map(pos=>'ft-8003-UTG+1-'+pos+'-RAI');
const after=[lj,hj,co,btn];
const group=h=>versus(open,h,'RAI');
const near=['66','77','88'];

export const sixes={
  id:'moved-field-sixes',title:'UTG+1 推 14bb，66 在 LJ 棄牌，後三家都願意跟嗎？',
  focus:'66',holding:'6h6c',tags:['非對稱碼量','Chip EV','14bb','UTG+1','LJ','HJ','CO','BTN','66','77','88'],
  nodeIds:[lj,hj,co,btn,open],focusByNode:{[open]:'77'},
  intro:'UTG 32bb 棄牌，UTG+1 這次沒有開到 2bb，直接推 14bb。你在 LJ 拿 6❤️6☘️，有 29bb。後面五人分別有 8、17、23、11、26bb。',
  question:'只和 UTG+1 比，66 有接近 49% 的底池權益。先跟 14bb，剩下 15bb 再看情況，不是很好嗎？',
  feedback:'LJ 拿 66 每次都棄。換成 HJ、CO 或 BTN 都願意繼續，卻只有 HJ 跟完就不用再做決定。先看各家最多還能投入多少。',
  sections:[
    {title:'都聽到全下，你能加，下一家只能跟',paragraphs:[
      '你有 29bb，能跟 14bb，也能加到 26bb。後面最大的是大盲 26bb。就算把籌碼全推過去，也至少會退回 3bb。',
      '假設你棄牌，輪到 HJ，他連 14bb 都跟不滿。剩下 8bb，只能棄牌或跟注全下。再後面的 CO 和 BTN 則都能比 14bb 多放一些。'
    ],chart:chart('前面一路棄到這個位置，這一家最多能投入多少？',()=>
      after.map(id=>{
        const n=nodes[id],a=n.actions.find(x=>x.jam);
        return [n.actor,['RAI','C'].includes(a.code)?n.stacks[n.positions.indexOf(n.actor)]:Number(a.code.slice(1))];
      }),
      'LJ、CO、BTN 可以把價格抬高，HJ 的 8bb 則是跟注全下。',['jam','call','jam','jam'],'bb')},
    {title:'同樣拿 66，只比跟注和棄牌',paragraphs:[
      '先看 LJ、CO 和 BTN。三家都要跟 14bb，假設其他人棄光，各爭 30.5bb。14 除以 30.5，打平要約 45.90%。只有 HJ 補 8bb 打 18.5bb，門檻是約 43.24%。',
      '原解裡 HJ 跟注賺約 0.41bb。照座位再往後，CO 和 BTN 都沒有這麼多，卻也值得繼續。你在 LJ 如果跟，反而比棄牌少了約 0.30bb。',
      '你和 CO 明明同價，差在哪裡？你跟完，後面 HJ 可以拿 8bb 加進來，CO、BTN 和大盲還有能力再加注。輪到 CO 那手，LJ 和 HJ 都已經棄牌了。'
    ],chart:chart('各拿一次 66，面對 UTG+1 的全下，跟注比棄牌多賺多少？',()=>
      after.map(id=>[nodes[id].actor,gap(id,'66','C','F')]),
      '每列都只看輪到這一家時的原解，沒有假設其他位置也拿到 66。','call','bb')},
    {title:'先有多少單挑的空間，再看能不能留住',paragraphs:[
      '拿 66 對 UTG+1 全部推牌單挑，約有 48.97%。先不管其他六家的底牌，照 30.5bb 算，平均能多賺約 0.94bb。',
      '你現在已經看出這個數字的限制。再把 66 換成 77，單挑提高約 3%。從 77 到 88，提高幅度更大。這次連你在 LJ 的決定也會改變。'
    ],chart:chart('只對 UTG+1 的 14bb 推牌，四手對子的單挑權益',()=>
      ['55',...near].map(h=>[h,percent(group(h).eq)]),
      '每換一手牌，會重新移除衝突的組合。價格相同時，55 和 88 能承受的後續風險相差很大。')},
    {title:'從對方最常推的兩種對子找原因',paragraphs:[
      'UTG+1 拿 77 約 96% 直接推，88 每次都推。你拿 66，對面加權後共有 11.78 組 77 和 88，每一組都是更大的對子。',
      '換你拿 77。剩兩張 7，只能配成一組 77。對方的 88 仍有六組。輪到你拿 88，情況翻過來。原本讓 66 很頭痛的那批 77，現在反而是你最希望遇到的牌之一。'
    ],chart:chart('你拿不同對子，UTG+1 還能有幾組 77 和 88 推 14bb？',()=>
      near.map(h=>[h,round(combinations(open,'RAI',['77','88'],h),2)]),
      '拿 77 或 88 都讓總數接近七組，留下的牌讓你領先還是落後，才是兩手差別最大的地方。',null,' 組')},
    {title:'把 77 和 88 暫時拿掉',paragraphs:[
      '假設 UTG+1 決定這兩手都改開到 2bb，其他推牌不變。現在你拿 66，單挑約有 54%。換成 88，約有 55%。差距從超過 8% 縮到不到 2%。',
      '這次改動連你拿 88 時的權益都拉低了。少碰到 77 的代價，大過少遇到同點數對子的好處。要是對手本來就很少把中對子直接推進去，這個例子的差距就不能照搬。'
    ],chart:chart('對方不再直接推 77、88，三手牌分別還有多少單挑權益？',()=>
      near.map(h=>[h,equityWithout(group(h),['77','88'])]),
      '試算先固定 UTG+1 其餘牌的頻率。身後幾家還會怎麼調整，這裡沒有重算。')},
    {title:'有資格繼續時，跟和推還差多少？',paragraphs:[
      '回到實際範圍。CO 有 17bb，BTN 有 23bb。兩人都能拿 66 推，原解一個約八成推，另一個約六成推。如果只跟，CO 留 3bb，BTN 則留 9bb。',
      '對後面的人而言，加到 17bb 和 23bb 的價格不同。對你而言，這兩桌各自比較，跟和推卻都只差不到 0.001bb。這種混合還得留意收斂誤差。不必為了多推兩成去放棄其他更重要的分界。'
    ],chart:chart('拿 66，各自跟 14bb 或推到底，比棄牌多賺多少？',()=>
      [co,btn].flatMap(id=>[['跟','C'],['推','RAI']].map(([a,c])=>[nodes[id].actor+' '+a,gap(id,'66',c,'F')])),
      '同一家的兩個動作很接近。跨位置比較時，已經行動的人與後手都變了。',['call','jam','call','jam'],'bb')},
    {title:'回到 LJ，從 66 換成 77 就能跟嗎？',paragraphs:[
      '拿 66 時，你想跟注會少賺 0.299bb，想直接加到 26bb 也會少賺 0.298bb。換成 77，跟和推都能多賺約 0.45bb。',
      '所以你要先確認的，是自己手上的對子能不能比對方一些常推的對子大，或至少擋掉幾組。再來看跟注和全下怎麼分。'
    ],chart:chart('只看能跟滿 14bb 的三家，拿 77 跟注相對棄牌的 EV',()=>
      [lj,co,btn].map(id=>[nodes[id].actor,gap(id,'77','C','F')]),
      '這三家都是補 14bb。換成 77，連最早做決定的 LJ 都有空間跟。','call','bb')}
  ],
  transfer:'CO 拿 66 推到 17bb，其他人都棄牌，能從 UTG+1 多贏 3bb 嗎？',
  resolution:'那 3bb 退回給 CO。UTG+1 最多輸給你 14bb，只有後面的 BTN 或大盲跟進來，才有機會另外爭取邊池。',
  rule:'先算自己能爭多少，再比手上的對子和對手直接推的對子。想提高價格時，先找出後面到底有誰能跟足。'
};
