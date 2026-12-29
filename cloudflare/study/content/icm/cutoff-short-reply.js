import nodes from '../../data.js';
import {versus,percent as pct} from '../core/defence-ranges.js';
import {premium,points,ev,combos} from '../final/seat-evidence.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';

const keys=[8026,9572,9524,11588,11601];
const stages=['chip',250,180,160,152];
const label=i=>i?stages[i]+' 人':'Chip EV';
const size=i=>i===2||i===4?4.5:5;
const source=i=>i?'t'+keys[i]:'s17636';
const four=keys.map((k,i)=>'fu-'+k+'-CO-BB-R'+size(i));
const final=four.map(id=>id+'-R15');
const three=keys.map((_,i)=>source(i)+'-BB-CO');
const open=keys.map((_,i)=>source(i)+'-CO');
const round=x=>+x.toFixed(2);
const pairs=['66','77','88','JJ'];

// Keep each price on its own timeline. When the hand never takes this
// size in the third solution, replay ATs there instead of inventing a fold.
function replay(indices,focus,opener){
  const [at,ref]=indices;
  const nodeIds=indices.flatMap(i=>[final[i],four[i],three[i],open[i]]);
  const focusByNode=Object.fromEntries(indices.flatMap(i=>[[four[i],opener],[open[i],opener]]));
  if(indices.length===3)focusByNode[final[indices[2]]]='ATs';
  return {focus,nodeIds,focusByNode,
    pressurePreset:{track:'far',remaining:stages[at],hero:7,villain:4},
    approachStudy:['approach','far','BB-vs-CO-2-'+size(at)+'-15-jam',stages[at],focus,'call',stages[ref]].join('/')};
}

const tags=['翻前','非對稱碼量','CO','BB','15bb','40bb','3bet','4bet','ICM','泡沫'];
const byHand=(ids,hands,read)=>ids.flatMap(i=>hands.map(h=>[label(i)+' '+h,read(i,h)]));
const pressure=ids=>ids.flatMap(i=>[
  [label(i)+' BB 對 CO',premium(keys[i],7,4)],[label(i)+' CO 對 BB',premium(keys[i],4,7)]]);

function mass(id,code,keep=()=>true){
  const n=nodes[id],j=n.actions.findIndex(a=>a.code===code);
  return Object.entries(n.hands).reduce((s,[h,r])=>s+(keep(h)?comboWeight(h,r,j):0),0);
}

// Read conditional weights from the player now responding. The parent
// already contributed to reach. Never fill absent responses from the grid.
function range(id,hero,code,keep=()=>true){
  const node=nodes[id],group=versus(id,hero,code);
  let total=0,weight=0,won=0;
  for(const {name,w,eq} of group.kept){
    if(!node.hands[name])continue;
    total+=w;
    if(!keep(name))continue;
    weight+=w;
    won+=w*eq;
  }
  if(!total)throw new Error('No detailed replies for '+[id,hero,code]);
  return {weight,share:pct(weight/total),equity:weight?pct(won/weight):null,won};
}
const shove=(i,h,keep)=>range(four[i],h,'R15',keep);

export const cutoffShortReply=[
  {
    id:'cutoff-short-reply-five',title:'大盲已經放了 5bb，A7o 還有四成勝率，為什麼要棄牌？',
    ...replay([3,0,1],'A7o','A9o'),holding:'As7d',tags:[...tags,'Chip EV','A7o','ATs'],
    intro:'千人賽剩 160 人。CO 有 40bb，開到 2bb。BTN 和小盲都棄牌，你在大盲有 15bb，拿 A♠️7🔷 加到 5bb。CO 推到 15bb。你要不要跟完最後的 10bb？',
    question:'跟完底池是 31.5bb。只算籌碼，打平需要 31.75% 的權益。A7o 對 CO 的推牌估計有 41.54%，還能放棄嗎？',
    feedback:'剩 160 人時，大盲拿 A7o 全部棄牌。先找出 CO 願意用哪些踢腳比你小的 A 推回來，再看輸掉這手對兩人有什麼差別。',
    sections:[
      {title:'大盲有四分之三會跟注，算的是哪一批牌？',paragraphs:[
        '底池有 CO 的 15bb、你的 5bb、小盲的 0.5bb 和全桌前注 1bb。再跟 10bb 就攤牌，所以籌碼門檻是 10 ÷ 31.5。下面比較 Chip EV、剩 250 人和剩 160 人。三份解的籌碼都一樣，從 UTG 到大盲依序是 45、50、35、25、40、20、10、15bb。',
        '只算籌碼時，大盲面對 2bb 開池，只有約 0.22% 加到 5bb，合計約 2.91 組。光是 KK 和 AKs 就占約 1.36 組。難怪 CO 推回來，大盲有四分之三能跟。碰到常加到 5bb 的對手，就得重新估計他的跟注率。',
        '剩 250 人和 160 人時，大盲分別有約 48.49 和 34.10 組加到 5bb。兩次都把六組 AA 放進來，也多了不少加注後會棄牌的小 A。以你手上的 A7o 為例，剩 160 人時，大盲有 4.80% 加到 5bb，合計約 0.58 組。'
      ],chart:chart('大盲加到 5bb，遇到 CO 推到 15bb 的整體跟注率',()=>[0,1,3].map(i=>[label(i),rate(final[i],'C')]),
        '每列都用原解走到最後一步的整段範圍。只算籌碼時，有逐手明細的 14 種牌合計約 2.56 組，單靠它們會漏掉約 0.35 組。','call')},
      {title:'A7o 的勝率為什麼從 31% 增到 42%？',paragraphs:[
        '大盲拿 A♠️7🔷，先扣掉 CO 不可能拿到的組合。剩下每手牌，先看 CO 有幾組開到 2bb，再乘上他面對 5bb 時推到 15bb 的比例。只算籌碼，CO 有明細的推牌還剩約 51.34 組。剩 160 人時，增加到約 157.35 組。',
        '例如 CO 拿 A5o，兩次都開到 2bb。只算籌碼時，面對 5bb 只有 0.11% 會推。剩 160 人時幾乎每次都推。你手上有一張 A，對手仍能拿到九組 A5o。單挑發到底，A7o 對 A5o 約有 61.6% 的權益。',
        '純籌碼解的 A7o 只跟 0.02%。跟注比棄牌少 0.16170bb，等於跟 10bb 平均拿回約 9.84bb，占底池的 31.23%。圖中估到 31.45%，兩個數字都不夠跟。試算沒計入六家棄牌的資訊，也有抽樣和四捨五入的誤差，無法把差距全歸給其中一項。'
      ],chart:chart('大盲對 CO 推牌範圍的估計攤牌權益',()=>byHand([0,3],['A7o','ATs'],(i,h)=>shove(i,h).equity),
        '每種對戰抽樣 25 萬次合法花色和公共牌，平手各半，再按 CO 推牌的組數加權。兩桌各有不到 0.04 組開池牌沒有後續明細，先略過。')},
      {title:'換成 ATs，A8 和 A9 都成了想遇到的牌',paragraphs:[
        '剩 160 人，大盲拿 A7o 時，CO 推的牌裡，光是 A2 到 A6 已有約 29 組。較弱的 A 變多，卻還是比 A8 到 AK 少。後面這一群約 55 組，A7o 對它們合計只有約 28% 的攤牌權益。',
        '換成 A♠️T♠️，單挑遇到 A8 或 A9，你反過來靠踢腳領先。CO 拿來推的 A8 和 A9 合計約 16.77 組。只對這一群，A7o 約有 32% 權益，ATs 卻有約 72%。'
      ],chart:chart('大盲拿 A7o，CO 推牌裡兩群 Ax 各占多少？',()=>[0,3].flatMap(i=>
        [['A2 到 A6','23456'],['A8 到 AK','89TJQK']].map(([name,k])=>
          [label(i)+' '+name,shove(i,'A7o',h=>h[0]==='A'&&k.includes(h[1])).share])),
        '同花和不同花都算進去。分母是扣掉 A7o 之後 CO 所有已知的推牌，還有 A7、口袋對和沒有 A 的牌沒列出。','jam')},
      {title:'兩人打光 15bb，誰會出局？',paragraphs:[
        'CO 輸了還有 25bb。你棄牌能留下 10bb，跟輸卻直接出局。剩 160 人時，大盲對 CO 的泡泡係數（BF）約 1.98，意思是拿開打前的籌碼來比，輸掉 15bb 損失的獎金 EV，接近贏得 15bb 所增加的兩倍。反過來，CO 對你的 BF 只有約 1.09。',
        '假設輸贏同額、不計死錢也沒有平手，大盲打平約要贏 1.98 ÷ 2.98，也就是 66.4%。高出五成的那一段，叫風險溢價（RP）。眼前這手，棄牌能留 10bb。跟輸比棄牌少 10bb，跟贏卻多 21.5bb。輸贏不同額，不能把開打前的 RP 直接加到 31.75%。'
      ],chart:chart('大盲和 CO 打光 15bb，開打前各自的 RP',()=>pressure([1,3]),
        '剩 250 人到剩 160 人，大盲對 CO 的 RP 從約 6% 增至 16%，CO 對大盲卻從約 3.5% 降至 2.1%。',null,points)},
      {title:'先放了三分之一的籌碼，A7o 和 ATs 要一起跟嗎？',paragraphs:[
        '回到剩 160 人這一手。不管跟或棄，先前的 5bb 都已經在底池裡。只看最後 10bb，拿 A7o 跟會損失獎金 EV。換成 ATs，原解每次都跟。',
        '在上方的範圍圖點 ATs。Chip EV、剩 250 人和剩 160 人時，大盲分別有約 0.04、3.99 和 1.44 組加到 5bb，遇到 CO 推都跟。再點 A7o。剩 250 人時，大盲面對開池只會平跟或直接推，沒有加到 5bb，所以也不會走到最後這一步。'
      ],chart:chart('剩 160 人，大盲跟完 10bb 相對棄牌的獎金 EV',()=>['A7o','ATs'].map(h=>[h,gap(final[3],h,'C','F')]),
        '零代表現在棄牌。兩手都用這一桌的獎金單位衡量，不能和純籌碼解的 bb 相減。',null,ev)},
    ],
    rule:'大盲加注後還能棄牌。先確認對手用哪些較弱的 A 推回來，再問自己的踢腳能贏哪一群，以及跟輸會不會出局。',
    transfer:'假如剩 160 人時，CO 把推牌裡的兩組 A5o 換成兩組原本平跟的 A9o，哪一手的攤牌權益會下降，A7o 還是 ATs？',
    resolution:'A7o 對 A5o 約有 62% 權益，遇到 A9o 只剩約 31%。換成 ATs，對兩手都還有踢腳優勢，權益分別約 72% 和 73%。',
  },
  {
    id:'cutoff-short-reply-ace-two',title:'A2o 遇到全下就棄，為什麼大盲還有七成會加到 5bb？',
    ...replay([1,3,0],'A2o','AKo'),holding:'As2d',tags:[...tags,'A2o','K3o','阻擋牌'],
    intro:'千人賽剩 250 人。40bb 的 CO 開到 2bb，BTN 和小盲棄牌。你在大盲有 15bb，拿 A♠️2🔷 加到 5bb。CO 推到 15bb。你棄牌，留下 10bb。回頭看，剛才那次加注是不是白花了 4bb？',
    question:'如果拿 A2o 沒打算跟注全下，為什麼不直接平跟開池？',
    feedback:'回到 CO 還沒推的時候。你加到 5bb，CO 能棄牌、平跟或再推。手上的 A 擋住了他的強牌，有沒有也擋到他打算棄的牌？',
    sections:[
      {title:'大盲的 A2o 少加到 5bb，改成平跟還是直接推？',paragraphs:[
        '剩 250 人，大盲拿 A2o 平跟 27.24%，其餘都加到 5bb。12 組裡大約有 8.73 組走到這條線。CO 若推回來，大盲這 8.73 組全部放棄。',
        '固定八家籌碼，改成剩 160 人。A2o 這次只剩約 3.24 組加到 5bb，遇到 CO 全下仍然全棄。這次大盲不平跟，反而有將近四分之三會自己先推。',
        '大盲主動推，還能讓 CO 棄牌。等到 CO 已經推回來，大盲跟完就只能靠攤牌爭底池。'
      ],chart:chart('大盲拿 A2o 面對 2bb 開池，兩種 3bet 各占多少？',()=>[1,3].flatMap(i=>
        [[label(i)+' 加到 5bb',rate(three[i],'R5','A2o')],[label(i)+' 推 15bb',rate(three[i],'R15','A2o')]]),
        '分母是大盲第一次行動的所有 A2o。剩 250 人時另有平跟，剩 160 人時兩種加注才合計為 100%。',['raise','jam','raise','jam'])},
      {title:'擋掉三組 AA，CO 會少推幾組？',paragraphs:[
        '剩 250 人，CO 六組 AA 都開到 2bb，遇到大盲加到 5bb，每次都平跟。你拿一張 A，六組剩三組。光看 AA，少掉的三組都來自平跟範圍。',
        'AKo 就不同。CO 的 12 組 AKo 都會開到 2bb，面對 5bb 再推到 15bb。你手上的 A 把它減成九組，這才少了三組推牌。再看 A7o，CO 一樣開到 2bb，遇到加注卻全部棄牌。這一張 A 也讓 CO 少了三組棄牌。'
      ],chart:chart('剩 250 人，大盲拿 A2o 讓 CO 少了多少組帶 A 的牌？',()=>{
        const ace=h=>h[0]==='A';
        return ['F','C','R15'].map((code,j)=>[['棄牌','平跟 5bb','推到 15bb'][j],
          round(mass(four[1],code,ace)-range(four[1],'A2o',code,ace).weight)]);
      },'每手先乘上 CO 選這個行動的比例，再比較扣掉 A2o 前後的組數。AA 算在內，A2s 也同時受兩張底牌影響。',['fold','call','jam'],combos)},
      {title:'拿 A2o 或 K3o 加注，CO 有多常放棄？',paragraphs:[
        '換成 K♠️3🔷，這一桌大盲約 11.46% 會加到 5bb。想知道哪一手更容易讓 CO 棄牌，得把他的其他牌都算回來。拿 A2o，CO 開池後有約 167 組棄牌、46 組平跟、139 組推回來。棄牌約占這三群的 47.36%。',
        '換成 K3o，CO 棄牌也有約 166 組，跟剛才差不多。差別出在願意推的牌還有約 153 組。兩手遇到 CO 推都會棄牌，拿 K3o 加注就更常得放棄。',
        '先假設 CO 只要繼續，你就輸掉多放的 4bb。贏時拿現有底池 4.5bb，打平需要對方棄牌 4 ÷ 8.5，約 47.06%。兩手剛好落在這條線兩邊。這個簡算沒考慮六家棄牌的資訊，也忽略了 CO 平跟後你還能贏的機會，只適合用來衡量詐唬要多常成功。'
      ],chart:chart('剩 250 人，扣掉大盲底牌後，CO 遇到 5bb 的估計回應',()=>['A2o','K3o'].flatMap(h=>{
        const [f,c,j]=['F','C','R15'].map(code=>range(four[1],h,code).weight);
        return [[h+' 讓 CO 棄牌',pct(f/(f+c+j))],[h+' 遇到推牌',pct(j/(f+c+j))]];
      }),'每兩列固定一手大盲底牌。CO 平跟也算進分母。這裡按兩家的逐手資料試算，CO 未列後續的開池牌不到 0.001 組。',['fold','jam','fold','jam'])},
      {title:'你拿著一張 A，CO 還有多少組 Ax 會推？',paragraphs:[
        '回到最後一步。CO 用 AKo、AQo、AJo 推，A2o 都得從落後追起。就算換成他願意推的 A4s、A6s，你的踢腳也沒贏。剩 250 人，扣掉 A2o 之後，CO 約 139 組推牌裡，仍有將近 74 組帶 A。',
        '大盲跟 10bb 爭 31.5bb，籌碼打平需要約 31.75%。A2o 的估計權益略高，K3o 略低。但算獎金，跟注相對棄牌各少約 0.40、0.86 個單位，兩手都全棄。剩 160 人，A2o 勝率提高到約 37%，跟注依舊會損失獎金 EV。'
      ],chart:chart('大盲遇到 CO 推回來，對已知推牌的估計攤牌權益',()=>[
        ...byHand([1],['A2o','K3o'],(i,h)=>shove(i,h).equity),[label(3)+' A2o',shove(3,'A2o').equity]],
        '只保留 CO 真的會推回來的份量，平分算一半。剩 160 人時，大盲的 K3o 面對 2bb 開池都棄牌，不會走到這裡。')},
      {title:'要改掉的錯誤，發生在哪一次決定？',paragraphs:[
        '剩 250 人，A2o 加到 5bb 比平跟多 0.00046 個獎金單位。兩種打法都常見，這點差距可能受收斂誤差影響。更值得先改的是加到 5bb 後捨不得棄牌。最後這一步跟錯一次，就少了 0.39533 個獎金單位。',
        '把剩 250 人改成剩 160 人，CO 開到 2bb 的頻率從約 30% 增到 40%。大盲拿 A2o 直接推，就是在對付這一整批開池牌，EV 比加到 5bb 略高。若實戰對手只拿強牌開池，別照抄七成多的全下頻率。'
      ],chart:chart('大盲拿 A2o，加到 5bb 比平跟或直接推多賺多少？',()=>[1,3].flatMap(i=>
        [[label(i)+' 比平跟',gap(three[i],'A2o','R5','C')],[label(i)+' 比直接推',gap(three[i],'A2o','R5','R15')]]),
        '每列都在大盲第一次行動時比較。負值代表加到 5bb 較差。比較時要留在同一桌，直接看兩個選項的差額。',null,ev)},
    ],
    rule:'拿小 A 當阻擋牌，先查對手會拿哪些 A 平跟、哪些棄牌、哪些推回來。決定加注之前，也先想好對方推回來怎麼辦。',
    transfer:'沿用同一桌的碼量，只算籌碼，大盲拿 A2o 加到 5bb 再遇到 15bb，也會每次都棄嗎？',
    resolution:'純籌碼解的大盲拿 A2o 約 94% 直接推，其他都平跟開池，沒有加到 5bb。要比較三桌的大盲怎麼回應全下，可以換成 ATs。',
  },
  {
    id:'cutoff-short-reply-ace-nine',title:'大盲的跟注率下降，怎麼反而有更多組 A9s 跟到底？',
    ...replay([4,2],'A9s','T9o'),holding:'As9s',tags:[...tags,'A9s','A8s','A7o','風險溢價'],
    intro:'千人賽剩 152 人。CO 有 40bb，開到 2bb。BTN 和小盲棄牌，你在大盲有 15bb，拿 A♠️9♠️ 加到 4.5bb，CO 推到 15bb。你要再跟 10.5bb，輸了就出局。',
    question:'剩 180 人時，大盲在這一步整體跟注 48.43%。剩 152 人只跟 42.80%。既然兩次拿 A9s 都跟，跟注的組數怎麼會多出一倍以上？',
    feedback:'把兩次決定分開看。先數大盲有幾組 A9s 選了 4.5bb，再從 CO 推回來的牌裡找另一張 9。這張 9 有時候對你很有利。',
    sections:[
      {title:'四組 A9s，有幾組真的走到最後一步？',paragraphs:[
        '兩桌的碼量分布、位置和加注尺寸都沒變。CO 推回來，底池已有 21bb。你再補 10.5bb，跟完爭 31.5bb。只算籌碼打平需要三分之一的攤牌權益。算進獎金，大盲兩次拿 A9s 也都跟注。',
        '差別在面對 2bb 的那一刻。剩 180 人，A9s 約 93% 直接推，只有約 7% 加到 4.5bb。剩 152 人，直接推降到約 59%，平跟變成約 23%，加到 4.5bb 的比例卻增至約 17%。',
        '再看 A6o。大盲加到 4.5bb 的比例從 2.55% 升到 27.30%，兩次遇到 CO 推卻都棄。大盲拿 A9s 多跟約 0.41 組，光是 A6o 就多棄了 2.97 組。'
      ],chart:chart('大盲加到 4.5bb，面對 CO 推牌時手上還有幾組？',()=>byHand([2,4],['A9s','A6o'],(i,h)=>nodes[final[i]].hands[h].reach),
        '每手按大盲前一步的加注比例加權，尚未扣 CO 的底牌。A9s 有四組，A6o 有十二組，相同的加注頻率對應到的組數也不同。','raise',combos)},
      {title:'CO 推的比例下降，推牌卻多了將近四十組',paragraphs:[
        '剩 180 人，CO 約 35.24% 開到 2bb。遇到大盲加到 4.5bb，再從其中推 35.35%。剩 152 人，CO 開到 2bb 的頻率增加到 46.61%，遇到加注後雖然只推 33.10%，原本的開池範圍已經大得多。',
        '推牌的組數多了，有些口袋對卻不見了。剩 180 人時，CO 拿 55 每次都開到 2bb，遇到 4.5bb 約 94% 推回去。剩 152 人，CO 拿 55 都直接推到 20bb，足夠讓身後最深的 BTN 全下。你一看到他開到 2bb，就可以排除 55。',
        'A4o 更容易看錯。剩 152 人，CO 拿 A4o 開到 2bb 再遇到 4.5bb，的確每次都推。但他最初只有 2.76% 選擇開到 2bb，12 組 A4o 中只有約 0.33 組會這樣打。'
      ],chart:chart('CO 開到 2bb，遇到 4.5bb 再推到 15bb 的加權組數',()=>[2,4].map(i=>[label(i),round(mass(four[i],'R15'))]),
        '逐手把走到這一步的組數乘上推牌比例，尚未扣大盲底牌。兩桌各有不到 0.06 組開池牌沒有後續明細，圖中略過。','jam',combos)},
      {title:'大盲的 9 擋住了哪些想遇到的牌？',paragraphs:[
        '剩 180 人，CO 拿 98o 不開池。拿 T9o 有時開到 2bb，卻在遇到 4.5bb 時全部棄牌。剩 152 人，這兩手都開到 2bb，遇到大盲加注，98o 約 94% 推，T9o 約 84% 推。',
        '你拿 A♠️9♠️，T9o 和 98o 各從 12 組變成九組。按 CO 推牌的比例加權，合計還有約 16.02 組。假如翻牌是 9🔷5☘️2❤️，兩人都中頂對，你卻靠 A 踢腳領先。',
        '回到翻前，不指定公共牌，A9s 對這兩手估計約有 71% 的攤牌權益。手上的 9 反而讓你少碰到一些很想跟注的牌。'
      ],chart:chart('扣掉 A9s 後，兩群牌各占 CO 推牌範圍多少？',()=>[2,4].flatMap(i=>[
        [label(i)+' 口袋對',shove(i,'A9s',h=>h.length===2).share],
        [label(i)+' 其他 9x',shove(i,'A9s',h=>h.length===3&&h.includes('9')&&!h.includes('A')).share]]),
        '「其他 9x」排除 A9 和 99。分母是扣牌後所有已知的 CO 推牌，兩次約有 130 和 162 組。','jam')},
      {title:'A6o 也碰到更多 T9o，為什麼還是不能跟？',paragraphs:[
        '拿 A6o 對 T9o，翻前也是你靠 A high 領先。但翻牌同樣是 9🔷5☘️2❤️，這次只有對手中頂對。更麻煩的是 CO 拿 A7o。剩 152 人，他每次都開到 2bb，遇到 4.5bb 也每次都推到 15bb。扣掉大盲的一張 A，還有九組。',
        '面對這九組 A7o，大盲拿 A9s 靠踢腳領先，拿 A6o 卻得從後面追。對上 CO 整段推牌，A9s 約有 55% 權益，A6o 約 44%。'
      ],chart:chart('大盲拿 A9s 或 A6o，對 CO 推牌的估計攤牌權益',()=>byHand([2,4],['A9s','A6o'],(i,h)=>shove(i,h).equity),
        '從翻前開始，每種對戰抽樣 25 萬次合法花色和公共牌，平手各半，不計六家棄牌的資訊。四列都超過純籌碼門檻，這兩手卻只有 A9s 能跟。')},
      {title:'剩 180 人時，大盲願意跟注全下的 A8s 到了泡沫期怎麼打？',paragraphs:[
        '剩 180 人，大盲約有 0.16 組 A8s 加到 4.5bb。遇到 CO 推，估計約有 45.77% 的攤牌權益，全部跟注。剩 152 人，大盲拿 A8s 面對開池全部平跟。你在最後的跟注表找不到它，不能據此說它改成棄牌。',
        '剩 152 人，大盲另有約 0.30 組 A7o 走到最後這一步。它的估計權益有 47.41%，比剩 180 人時的 A8s 還高，卻每次都棄。剩 180 人時，A7o 面對開池只會平跟或直接推，沒有加到 4.5bb。',
        '要比較同一手，可以在上方的範圍圖點 A9s。兩次跟注的獎金 EV 都高於棄牌。再點 A6o，兩次跟注分別比棄牌少約 0.48、0.88 個獎金單位。'
      ],chart:chart('跟完最後 10.5bb，大盲的獎金 EV 比棄牌高嗎？',()=>[
        ...byHand([2],['A8s','A9s'],(i,h)=>gap(final[i],h,'C','F')),
        ...byHand([4],['A7o','A9s'],(i,h)=>gap(final[i],h,'C','F'))],
        '以各桌當下棄牌為零點，先看正負。A8s 和 A7o 各只出現在其中一桌，不能讀成同一手改變打法。',null,ev)},
      {title:'大盲跟輸就出局，CO 輸了還有 25bb',paragraphs:[
        '大盲現在棄牌還有 10.5bb，跟小盲開打前的 10bb 差不多。剩 180 人時，大盲對 CO 的泡泡係數約 1.62。剩 152 人升到 2.08。以開打前的碼量為準，輸掉 15bb 損失的獎金 EV，是贏得 15bb 所增加的 2.08 倍。',
        '反過來看，CO 對大盲的風險溢價（RP）卻變低。你遇到的推牌雖然變弱，跟輸出局的代價也變高。這就是為什麼就算 A7o 的勝率比剩 180 人時的 A8s 還高，還是得棄牌。'
      ],chart:chart('同樣打光 15bb，開打前的 RP 往哪一邊變？',()=>pressure([2,4]),
        'RP 衡量兩人投入相同籌碼、沒有死錢時，打平所需勝率比五成多多少。這裡跟 10.5bb 爭 31.5bb，不能直接把 RP 加到三分之一。',null,points)},
    ],
    rule:'先看一手牌有幾組加到這個尺寸，再看其中幾組願意跟完。比較兩桌的跟注邊界，要挑兩邊都走得到的牌。',
    transfer:'如果剩 152 人，CO 改成拿 T9o 和 98o 都只跟 4.5bb，大盲拿 A9s 面對全下會更容易跟嗎？',
    resolution:'這兩手在 CO 推牌裡占將近一成，A9s 對它們約有 71% 的權益，高於整段的約 55%。其他牌不變，少掉這些有利對局，A9s 對推牌的權益會下降。是否降到該棄，仍要重算跟與棄的獎金 EV。',
  },
  {
    id:'cutoff-short-reply-ten-eight',title:'CO 拿 77 推到 15bb，真能打掉大盲的 T8o 和 98o 嗎？',
    ...replay([4,2],'T8o','77'),holding:'Ts8d',tags:[...tags,'T8o','98o','77','88','口袋對'],
    intro:'千人賽剩 152 人。40bb 的 CO 開到 2bb，BTN 和小盲棄牌。你在大盲有 15bb，拿 T♠️8🔷 加到 4.5bb，CO 推到 15bb。假如他正好有 7♠️7🔷，你的兩張牌都比他的對子大。現在能跟嗎？',
    question:'坐在 CO，拿 77 推，希望能打掉兩張高牌。換你坐大盲，T8o 對 77 還有約 46% 的攤牌權益，為什麼會願意棄牌？',
    feedback:'你只看到 CO 推，沒看到他亮出 77。先查大盲的跟棄，再換回 CO 的位置，看看 77 被跟注時還有多少勝算。',
    sections:[
      {title:'大盲拿 T8o 或 98o，都會留下最後 10.5bb',paragraphs:[
        '剩 152 人，大盲拿 T8o 有 10.74% 加到 4.5bb，拿 98o 有 7.63%。乘上各自的 12 組，大約是 1.29 和 0.92 組。CO 推到 15bb，大盲拿這兩手確實都棄牌。',
        '大盲要跟 10.5bb 爭 31.5bb。先扣掉手上的兩張牌，再算 CO 哪些牌會推。T8o 對這批牌估計有 41.54% 的攤牌權益，98o 有 39.87%。兩手都超過 33.33% 的純籌碼門檻，算進出局的代價卻都不夠跟。',
        '剩 180 人時，大盲拿 T8o 只有 1.76% 加到 4.5bb，這一小部分遇到全下也都棄牌。98o 卻只有 0.02% 加到 4.5bb，合計約 0.0024 組，沒有逐手跟棄明細。這時也不能直接沿用另一桌的跟注率。'
      ],chart:chart('大盲面對 15bb，跟注相對棄牌的獎金 EV',()=>[
        ...byHand([2],['T8o'],(i,h)=>gap(final[i],h,'C','F')),
        ...byHand([4],['T8o','98o'],(i,h)=>gap(final[i],h,'C','F'))],
        '每列都和當下棄牌比較。三手的原解都棄牌，跟注會損失至少一個獎金單位。',null,ev)},
      {title:'大盲願意跟的約十組牌裡，光 AA 就有六組',paragraphs:[
        '剩 152 人，大盲約有 23.53 組加到 4.5bb。遇到全下，逐手明細裡只有六種牌願意跟。先算六組 AA、約 1.33 組 KK 和 1.05 組 QQ。剩下的 AKs、ATs、A9s 合計不到兩組。',
        '剩 180 人，大盲也只跟約 10.63 組，願意跟的牌卻不同。光是 ATs 就有約 1.31 組，另外還有 AQs、AJs、A8s。換成剩 152 人，AQs 在大盲第一次行動時就直接推，A8s 則是平跟。兩手都不在這次的跟注範圍裡。'
      ],chart:chart('大盲再跟 10.5bb 的牌，未扣 CO 底牌',()=>[2,4].flatMap(i=>[
        [label(i)+' 大對子',round(mass(final[i],'C',h=>h.length===2))],
        [label(i)+' 同花 A',round(mass(final[i],'C',h=>h[0]==='A'&&h[2]==='s'))]]),
        '兩桌願意跟的口袋對都只有 QQ、KK、AA。圖中只列有逐手明細的牌。剩 180 人和 152 人時，分別略過 0.0744、0.0124 組加注牌。','call',combos)},
      {title:'77 和 88 被跟注時，勝率怎麼幾乎一樣？',paragraphs:[
        '換你坐 CO，回到剩 152 人這一桌。推 77 能打掉 T8o 和 98o，讓大盲放棄約 46% 的攤牌權益。但如果他跟，你最常看到的是 AA，另外兩種口袋對 KK 和 QQ 也都比 88 大。',
        '把 77 換成 88，兩張 8 沒擋到大盲任何一組已知的跟注牌。連 66 和 JJ 算進來，四手對到的都是同樣的 10.07 組。大盲拿口袋對，這四手都得從後面追。換成大盲拿 ATs，77 和 88 又都要躲 A 和 T。'
      ],chart:chart('剩 152 人，CO 推到 15bb 被跟時的估計攤牌權益',()=>pairs.map(h=>[h,range(final[4],h,'C').equity]),
        '每種對戰用 25 萬次模擬估算，平手各半。77 對大盲整段 4.5bb 加注約有 48% 權益，推了被跟，卻只剩約 25%。')},
      {title:'你拿 88，反而擋到想打掉的牌',paragraphs:[
        '再看大盲會棄掉哪些牌。你拿 77，T8o、98o 加起來約有 2.20 組會加注再棄。你拿 88，這兩手剩一半。連大盲那一小部分 Q8o 也少了一半。',
        '換回 77，大盲原本會拿約 0.48 組 K7o、0.30 組 A7o 加注再棄牌，你各擋掉一半。合計少了約 0.39 組棄牌，比 88 擋掉的約 1.15 組少。66 光是擋掉一半的 A6o 就少了約 1.64 組。',
        '把所有已知的棄牌和跟注都算回來，面對 77，大盲估計約 56.45% 棄牌。面對 88 是 54.98%，面對 66 則是 53.97%。'
      ],chart:chart('扣掉 CO 的口袋對後，大盲有多少組會棄牌？',()=>pairs.map(h=>[h,round(range(final[4],h,'F').weight)]),
        '每次只換 CO 的兩張底牌。圖中組數再除以大盲已知的棄牌與跟注總組數，就能估計 CO 拿這手推，大盲有多常棄牌。','fold',combos)},
      {title:'打法不變，只算籌碼，推 77 比棄牌多拿多少？',paragraphs:[
        '沿用剩 152 人時的打法。CO 已經放了 2bb，現在推到 15bb 要再放 13bb。大盲棄牌，你就拿走現有底池 8bb。大盲跟注，你拿 77 平均分得 31.5bb 的約 25.1%，扣掉新放的 13bb，被跟一次平均虧約 5.09bb。',
        '合計兩種結果，56.45% × 8bb 減去 43.55% × 5.09bb，推 77 比棄牌多約 2.30bb。這裡沿用獎金賽的跟棄，只把結果換算成籌碼，沒有推測六家棄牌的內容。',
        '大盲還有 0.0124 組牌沒列跟棄明細，會不會改變結果？就算這些牌都跟，而且 77 每次都輸，推仍比棄多約 2.29bb。反過來，這些牌都跟且 77 每次都贏，估計多約 2.31bb。這個範圍只檢查漏掉的組合，不包含勝率估算的誤差。'
      ],chart:chart('固定剩 152 人的打法，CO 推到 15bb 比棄牌多拿的籌碼',()=>pairs.map(h=>{
        const f=range(final[4],h,'F'),c=range(final[4],h,'C');
        return [h,round((8*f.weight+31.5*c.won-13*c.weight)/(f.weight+c.weight))];
      }),'這個比較只有推和棄。JJ 推了平均也能多拿兩個大盲以上，還不能因此說 JJ 應該推。',null,'bb')},
      {title:'真正和推牌競爭的是平跟',paragraphs:[
        'CO 還可以只補 2.5bb 跟到 4.5bb，帶著位置優勢去看翻牌。你拿 JJ，大盲加注後原本會棄的 T8o、98o 即使配到一對，通常也還是落後。讓對手多看牌的代價，比拿 77 時小得多。',
        '回到原解，比較推牌和平跟的獎金 EV。77 有 77.61% 會推，但推的 EV 反而略低 0.00445。這種小差距可能受收斂誤差影響。看到七成多會推，不必因此把平跟當成錯誤。',
        '拿到 66 更怕兩張高牌，需要比 77 更常推嗎？66 已經擋掉不少會棄牌的 A6o，被跟時也沒比 77 好。原解拿 66 每次都平跟，改成推的損失比 77 明顯。'
      ],chart:chart('剩 152 人，CO 推到 15bb 相對平跟到 4.5bb 的獎金 EV',()=>pairs.map(h=>[h,gap(four[4],h,'R15','C')]),
        '這張圖的零點是平跟，單位也換回同一桌的獎金 EV。四手的平跟 EV 都較高，77 的兩個選項最接近。',null,ev)},
    ],
    rule:'想打掉兩張高牌，先確認對方願意棄，再檢查自己的對子擋住哪些棄牌。即使推比棄好，還要比較推牌和平跟的 EV。',
    transfer:'如果大盲加到 4.5bb 的 T8o 和 98o 都改成跟注全下，其他牌不變，CO 拿 77 推，能多賺籌碼嗎？',
    resolution:'反而少賺。被跟注時的平均權益從約 25% 升到 30%，但 T8o、98o 原本棄牌，CO 穩拿 8bb。換成這兩手跟注，CO 對它們平均只賺約 3.99bb。沿用上面的試算，推 77 相對棄牌的優勢就從約 2.30bb 降到 1.91bb。',
  },
];
