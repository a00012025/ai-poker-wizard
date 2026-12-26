import {withResource} from './on-demand.js';
import {currentTool} from './tool-assets.js';
import {files} from './tool-files.js';
import {enableCopy} from './share.js';
import {css} from './style.js';
import {tools,frame,toolIndex,icon,enableNavigation,titles,readerSection} from './navigation.js';

let program,prepare;
export function activate(exports,load){
  program=exports;
  prepare=load;
}

const root=document.getElementById('app');
const fromReader=!!document.getElementById('reader-data');
const initialIndex=location.pathname.startsWith('/study/index/')?document.getElementById('view').innerHTML:null;
const initialIndexTitle=document.title;
// Preserve scroll only when hydrating a direct URL. An article can load this
// module at its footer long before the user chooses a different destination.
const initialY=fromReader||location.hash?0:window.scrollY;
const style=document.createElement('style');
style.textContent=css;
document.head.append(style);
document.getElementById('reader-style')?.remove();
const pages={turns:'turns',approach:'approach',third:'third',jam:'jam','compare-flops':'compare-flops',bounty:'bounty',solutions:'solutions',pair:'ranges',extra:'ranges',tree:'line',board:'families',spot:'line',flop:'flops',ladder:'depth',equity:'equity',payout:'payout'};
function route(){
  const nodes=files.$nodes;
  const {turnExplorer,approach,third,jamLab,bountyLab,solutions,familyExplorer,reportPreset,pressurePreset,explore,
    strategyPreset,spectrum,renderEvidence,ladder,payoutLab,journey,matchups,ranges,
    renderFlops,table,familyIndex}=program;
  const parts=location.hash?[]:location.pathname.replace(/\/$/,'').split('/').slice(2);
  const [kind,key,hand,cut]=parts;
  const pressureView=kind==='strategy'?strategyPreset(parts):kind==='pressure'?pressurePreset(parts):null;
  let hash=location.hash.slice(1)||pages[kind]||'';
  if(kind==='lesson')hash=key;
  if(kind==='report')hash=['matchups',...parts.slice(1)].join('/');
  if(pressureView)hash=pressureView.final?'final':'icm';
  const preset=reportPreset?.(hash);
  const id=preset?'matchups':hash;
  const start=id.startsWith('line/')?id.slice(5):'';
  const isLine=id==='line'||Object.hasOwn(nodes,start);
  const tool=tools.find(t=>t[0]===(isLine?'line':id));
  // Readers, course maps, text search and old lesson aliases are owned by
  // the light reader. Do not rebuild the complete course from solver data.
  if(!tool&&id!=='tools'&&kind!=='index'){
    if(location.hash&&location.pathname!=='/study')location.replace('/study'+location.hash);
    else if(location.hash&&lessonIDs.includes(hash))location.replace('/study/lesson/'+hash);
    else {
      if(location.hash&&!readerSection(hash))history.replaceState(null,'','/study');
      location.reload();
    }
    return;
  }
  if(location.hash&&location.pathname!=='/study')history.replaceState(null,'','/study'+location.hash);

  const active='tools';
  const title=tool?.[1]||titles[active];
  document.title=title+' · MTT 學堂';
  root.innerHTML=frame(active);
  const view=document.getElementById('view');
  const el=tool?document.createElement('div'):view;
  if(tool){
    view.innerHTML='<a class="tool-crumb" href="#tools">'+icon('order')+' 研究工具</a>';
    view.append(el);
  }
  if(kind==='index'&&initialIndex){
    document.title=initialIndexTitle;
    el.innerHTML=initialIndex;
  }
  else if(kind==='flop') renderFlops(el,null,parts);
  else if(pressureView) explore(el,pressureView.final,pressureView);
  else if(kind==='tree') journey(el,key,parts);
  else if(kind==='spot'){
    el.className='single-spot';
    el.innerHTML='<details class="table-toggle"><summary>看牌桌和行動過程</summary><div></div></details><div class="spot-data"></div>';
    table(el.querySelector('.table-toggle div'),[nodes[key]]);
    renderEvidence(el.querySelector('.spot-data'),[key],hand);
  }
  else if(kind==='equity') spectrum(el,key,hand,cut,...parts.slice(4));
  else if(kind==='board') familyIndex(el,key);
  else if(id==='tools')el.innerHTML=toolIndex();
  else if(id==='turns')turnExplorer(el,kind?parts:undefined);
  else if(id==='compare-flops')familyExplorer(el,kind?parts:undefined);
  else if(id==='approach')approach(el,kind?parts:undefined);
  else if(id==='third')third(el,kind?parts:undefined);
  else if(id==='jam')jamLab(el,kind?parts:undefined);
  else if(id==='solutions')solutions(el,parts);
  else if(id==='bounty')bountyLab(el,parts);
  else if (id==='flops') renderFlops(el);
  else if (id==='families') familyIndex(el);
  else if (id==='ranges') ranges(el,kind?parts:undefined);
  else if (id==='icm'||id==='final') explore(el,id==='final');
  else if (id==='depth'||id==='payout') {
    el.innerHTML=`<div class="choose">
      <a class="secondary" aria-pressed="${id==='depth'}" href="#depth">碼量變化</a>
      <a class="secondary" aria-pressed="${id==='payout'}" href="#payout">Chip EV ／ ICM ／ PKO</a>
    </div><div id="depth-lab"></div>`;
    if(id==='payout')document.title='獎金與賞金 · MTT 學堂';
    (id==='depth'?ladder:payoutLab)(el.querySelector('#depth-lab'),kind?parts:undefined);
  }
  else if (id==='equity') spectrum(el);
  else if (id==='matchups') matchups(el,preset);
  else if (isLine) journey(el,start);
  view.focus({preventScroll:true});
  if(!rendered&&initialY&&view.querySelector('[aria-busy=true]')){
    view.style.minHeight=(initialY+window.innerHeight)+'px';
    view.addEventListener('study-ready',()=>{
      view.style.minHeight='';
    },{once:true});
  }
  window.scrollTo(0,rendered?0:initialY);
}
// History traversal across article paths need not emit hashchange.
let rendered,lessonIDs;
function graphLinks(){
  const path=location.pathname;
  if(!/^\/study\/(equity|turns|report|flop)\//.test(path))return;
  document.querySelector('link[rel=canonical]')?.setAttribute('href',location.origin+path);
  document.querySelector('link[rel=alternate]')?.setAttribute('href',path+'.md');
}
function navigate(){
  const href=location.href;
  interaction=null;
  withResource(document.getElementById('view'),()=>prepare(currentTool()),()=>{
    if(rendered===href||location.href!==href)return;
    route();
    graphLinks();
    rendered=location.href;
  });
}
// Keep article URLs stable while interacting with their embedded tools.
let interaction;
function syncAddress(event){
  if(root.querySelector('.reader')||event.target.closest('a,[data-copy-article]'))return;
  const strategy=event.composedPath().some(el=>el.classList?.contains('risk-strategy'));
  if(event.type!=='study-ready')interaction={href:location.href,strategy};
  if(!interaction||interaction.href!==location.href)return;
  // The equity chart stays usable while the next board is on its way.
  // Its own share link describes the displayed hand even if that load fails.
  const busy=root.querySelector('[aria-busy=true]');
  if(busy&&(location.href!==rendered||!busy.querySelector(':scope > .spectrum')))return;
  const link=root.querySelector(interaction.strategy?'[data-link^="/study/strategy/"]':'[data-link]');
  if(!busy)interaction=null;
  if(!link||link.dataset.link===location.pathname)return;
  if(event.composedPath().some(el=>el.dataset?.replyPrice))history.pushState(null,'',link.dataset.link);
  else history.replaceState(null,'',link.dataset.link);
  graphLinks();
  rendered=location.href;
  if(busy)interaction.href=rendered;
}

async function toolText(path){
  const response=await fetch(path+'.md');
  if(response.ok)return response.text();
  throw new Error('Study text unavailable');
}

export function start(aliases=[]){
  document.getElementById('paper')?.remove();
  lessonIDs=aliases;
  enableCopy(toolText);
  enableNavigation(navigate);
  for(const type of ['change','input','click','study-hand','study-ready'])root.addEventListener(type,syncAddress);
  navigate();
}

export function renderReference(el,type,l,opening,graph){
  const {renderEvidence,approach,third,jamLab,renderSpectrum,explore,matchups,renderFlops}=program;
  if(type==='hands'){
    if(!opening)return renderEvidence(el,l.nodeIds,(_,i)=>l.examples[i]);
    const ids=opening.ids();
    if(!l.openingStudy)return renderEvidence(el,ids,opening.key);
    // Replay moves the active decision to the front and can add a new depth.
    // Preserve an explicit choice without changing the lesson's depth chart.
    const examples=new Map(l.nodeIds.map((id,i)=>[id,l.examples[i]]));
    const hand=opening.pickedHand??((_,i)=>examples.get(ids[i])??opening.key);
    return renderEvidence(el,ids,hand,false,key=>{opening.pickedHand=key;});
  }
  if(type==='jam')jamLab(el,l.jamStudy.split('/'),true);
  if(type==='approach')approach(el,l.approachStudy.split('/'),true);
  if(type==='third')third(el,l.thirdStudy.split('/'),true);
  if(type==='equity')renderSpectrum(el,...(graph?.startsWith('/study/equity/')?graph.split('/').slice(3):l.spectrum));
  if(type==='pressure')explore(el,l.final,l.pressure);
  if(type==='report'){
    if(l.matchup)matchups(el,l.matchup);
    else renderFlops(el,l.family);
  }
}
