import {tracks,collections,library,core,familyTrack} from './catalog.js';
import {census,coverage} from './coverage.js';
import {bookDepths} from './opening-book.js';
import {articleLink,icon} from './navigation.js';
import nodes from './data.js';
import {approachPath,stepName,stageLabel} from './approach-model.js';
import {pathStyle} from './path-style.js';
import {pad} from './curriculum.js';

const trackKey=t=>t.list[0].id;
const publicTracks=tracks.filter(t=>!t.list[0].source);
export const topicURL=t=>t===familyTrack?'#families':'#advanced/'+trackKey(t);

// Keep the catalogue's teaching order and its stable first-lesson anchors.
// Course names are editorial copy and often mention more than one street.
const routes=[
  ['preflop','翻前','開池、跟注與反擊','tree','從開池一路打到 5bet','先看碼量怎麼改變開池範圍，再換到對手的位置，找出平跟、加注和全下的分界。'],
  ['flop','翻牌','牌面、權益與尺寸','cards','同一張翻牌，誰更想下注？','先辨認牌面家族，再固定三張牌，換位置和底池，比較兩家帶到翻牌的範圍。'],
  ['turn','轉牌','前一街留下了哪些牌','layers','換一張轉牌，還能打第二槍嗎？','從翻牌的過牌、下注和跟注回推兩家的牌，再看哪些轉牌讓原本的強弱對調。'],
  ['icm','ICM','從 ChipEV 到泡沫前','time','越接近泡沫，誰先收緊？','全桌 30bb。點選千人賽的剩餘比例，對照 UTG 拿 A9o 的開池策略。'],
  ['final','決賽桌','座位與淘汰風險','chips','誰能讓誰冒出局風險？','從全桌等碼開始，再移動大碼與短碼，找出哪些加注能讓對手放棄原本會跟的牌。'],
  ['pko','PKO','賞金與接推門檻','target','多一份賞金，哪些牌能接推？','先分清楚誰有機會拿賞金。固定籌碼與座位，再比較一般賽和賞金賽。'],
  ['edges','反例','混合策略的邊界','wave','看似矛盾的數字，怎麼讀？','挑一手反直覺的牌，分開看行動頻率、到達的組合數和 EV 差距。']
].map(([key,label,hint,art,title,intro])=>({key,label,hint,art,title,intro,topics:[]}));

function routeKey(track,base){
  const id=trackKey(track);
  if(base==='flop'&&/(^|-)turn-/.test(id))return 'turn';
  if(base==='icm'&&!track.list[0].approachStudy){
    if(/(^|-)(pko|bounty|ko)-/.test(id))return 'pko';
    if(/(^|-)(ft|final|rotation|coverage)-/.test(id))return 'final';
  }
  return base;
}
const routeOf=new Map();
for(const [i,group] of collections.entries()){
  const base=['preflop','flop','icm','edges'][i];
  for(const track of group.topics){
    const route=routes.find(r=>r.key===routeKey(track,base));
    route.topics.push(track);
    routeOf.set(track,route);
  }
}

const milestones={
  'utg-flat':'有人開池之後','blind-entry':'盲注戰與多人底池',
  'post-position':'範圍與權益','reply-faces':'下注後的回應','deal-total':'從組合讀懂報表',
  'branch-turn-wheel-lead':'按翻牌家族讀轉牌','branch-turn-movement-flush':'比較整體與逐手策略',
  'turn-depth-price':'換碼量與位置','turn-price-depth-wheel':'面對第二槍','approach-back-connectors':'從 3bet 追到 5bet',
  'bubble-clock':'泡沫前後與三家攻防','coverage-seats':'換座位與碼量'
};

// A first response in position or from SB belongs between blind play
// and the original raiser's 3bet decisions. BB-BTN and BTN-BB3 do not.
function facingOpen(t){
  const study=t.list[0].approachStudy;
  if(!study)return false;
  const [actor,opener,price]=study.split('/')[2].split('-');
  if(price)return false;
  return actor!=='BB'&&opener&&!opener.startsWith('BB');
}

function stageLinks(first){
  const [,track,spot,,hand,metric]=first.approachStudy.split('/');
  const sequence=['chip','250','180','160','152'];
  const links=sequence.map((step,i)=>{
    const ref=sequence[i?i-1:1];
    const path=approachPath({track,spot,step,hand,metric,ref});
    return `<a href="/study/${path}" aria-label="${stageLabel(step)}，比較 ${stageLabel(ref)}">${stepName(step)}</a>`;
  });
  return `<div class="path-clock">${links.join('')}</div>`;
}

function routePage(current){
  const first=current.topics[0].list[0];
  const menu=routes.map(r=>
    `<a href="#advanced/${r.key}" ${current===r?'aria-current="page"':''}>${icon(r.art,21)}
      <span><b>${r.label}</b><small>${r.hint}</small></span></a>`).join('');
  const list=current.topics.map((t,i)=>{
    const marker=i&&facingOpen(t)&&!facingOpen(current.topics[i-1])?'面對 2bb 開池':milestones[trackKey(t)];
    return `${marker?'<h3>'+marker+'</h3>':''}
      <a href="${topicURL(t)}"><span class="lesson-no">${pad(i+1)}</span>
        <b>${t.name}</b><small>${t.list.length} 篇</small>${icon('next',16)}</a>`;
  }).join('');
  return `<section class="course-layout study-paths">
    <aside><h1>進階專題</h1>
      <div role="navigation" aria-label="專題分類" class="path-menu">${menu}</div>
    </aside>
    <div>
      <div class="path-start"><h2>${current.title}</h2><p>${current.intro}</p>
        ${current.key==='icm'?stageLinks(first):''}
        ${articleLink(first,'<span>第一篇</span><b>'+first.title+'</b>'+icon('forward',20),'path-first')}
      </div>
      <div class="topic-rows"><h3>${current.label} · ${current.key==='icm'?'開池與盲位':'學習順序'}</h3>${list}</div>
    </div>
  </section>`;
}

export function advanced(key){
  const track=publicTracks.find(t=>trackKey(t)===key);
  if(!track)return routePage(routes.find(r=>r.key===key)||routes[0]);
  const parent=routeOf.get(track);
  return `<section class="hub small-hub" data-return-track="${key}">
    <a class="back" href="#advanced/${parent.key}">← 回到 ${parent.label} 專題</a>
    <h1>${track.name}</h1><p>${track.summary}</p>
    ${track.list.map((lesson,i)=>articleLink(lesson,
      `<span class="lesson-no">${pad(i+1)}</span><b>${lesson.title}</b>${icon('next',16)}`)).join('')}
  </section>`;
}

// Search covers the same visible courses and filters as the full program.
// A node must keep actor, depth and mode together to support joint filters.
export function searchData(){
  const lessons=library.filter(l=>!l.source).map(l=>({
    id:l.id,title:l.title,aim:l.aim,intro:l.intro,question:l.question,rule:l.rule,
    tags:l.tags,nodeIds:l.nodeIds,core:core.includes(l),
    matchup:l.matchup&&{opener:l.matchup.opener,defender:l.matchup.defender},
    family:!!l.family,pressurePreset:!!l.pressurePreset
  }));
  const ids=new Set(lessons.flatMap(l=>l.nodeIds||[]));
  const all=Object.values(nodes);
  return {
    lessons,positions:all[0].positions,depths:[...new Set(all.map(n=>n.depth))].sort((a,b)=>a-b),
    nodes:Object.fromEntries([...ids].map(id=>{
      const {actor,board,depth,mode}=nodes[id];
      return [id,{actor,board,depth,mode}];
    }))
  };
}

export function topicData(report){
  const topics=[...routes.map(r=>r.key),...publicTracks.map(trackKey)];
  return {pathStyle,advanced:advanced(),topics:Object.fromEntries(topics.map(key=>[key,advanced(key)])),about:about(report)};
}

export function about(report=census(Object.values(nodes))){
  return `<section class="hub small-hub"><h1>資料說明</h1>
    <h2>解庫設定</h2>
    <p>非盲位未開池時採 no limp，先學棄牌、加注與全下。小盲對大盲保留補盲。有人開池後，仍會討論平跟和再加注。</p>
    <p>翻前涵蓋 ChipEV、ICM 與 PKO，翻後只分析 ChipEV 單挑。每個解都限定位置、碼量和可用尺寸。教學用的例子取自 GTO Wizard，對決策原因的解釋是依據數據做的推論。</p>
    ${coverage(report,bookDepths)}
    <h2>怎麼讀圖表</h2><p>內文的圖表經過四捨五入。打開各課的解庫資料，可以對照行動頻率和期望值（EV）。混合策略中，最高頻行動偶爾會比最高 EV 略低，可能來自求解收斂誤差。</p>
    <h2>把圖表帶給 AI</h2>
    <p>把文章網址貼給 AI，就能接著討論。若 AI 讀不到網頁，按頁首的「複製文章」，再貼上含圖表數值與來源的全文。網站不會自行傳送內容。</p>
    <a class="back" href="/llms.txt">AI 閱讀索引</a>　<a class="back" href="/study.md">課程文字目錄</a></section>`;
}
