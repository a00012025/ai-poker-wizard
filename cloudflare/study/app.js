import {jamLab} from './jam-lab.js';
import {bountyLab} from './knockout-lab.js';
import {solutions} from './solutions.js';
import {familyExplorer} from './family-explorer.js';
import {reportPreset} from './links.js';
import {pressurePreset,explore} from './pressure.js';
import {strategyPreset,featuredStrategy} from './strategy-panel.js';
import {spectrum,renderSpectrum} from './spectrum.js';
import {renderEvidence} from './evidence.js';
import {studyText} from './documents.js';
import {enableCopy} from './share.js';
import {ladder} from './ladder.js';
import {payoutLab} from './payout-lab.js';
import {journey} from "./journey.js";
import {matchups} from "./matchups.js";
import {ranges} from "./ranges.js";
import nodes from './data.js';
import {renderFlops} from './flops.js';

import {lessonEquity} from './equity-lines.js';
import {lessonExample} from './learning.js';
import {table} from './table.js';
import {css} from './style.js';
import {familyIndex} from './families.js';
import {library,chapters} from './catalog.js';
import {tools,frame,toolIndex,icon,enableNavigation,titles} from './navigation.js';
import {courseMap} from './course-map.js';
import {advanced,searchData,about} from './browse.js';
import {search} from './search.js';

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
document.getElementById('paper')?.remove();
document.getElementById('reader-style')?.remove();
const pages={jam:'jam','compare-flops':'compare-flops',bounty:'bounty',solutions:'solutions',pair:'ranges',extra:'ranges',tree:'line',board:'families',spot:'line',flop:'flops',ladder:'depth',equity:'equity',payout:'payout'};
function route(){
  const parts=location.hash?[]:location.pathname.replace(/\/$/,'').split('/').slice(2);
  const [kind,key,hand,cut]=parts;
  const pressureView=kind==='strategy'?strategyPreset(parts):kind==='pressure'?pressurePreset(parts):null;
  let hash=location.hash.slice(1)||pages[kind]||'';
  if(kind==='lesson')hash=key;
  if(kind==='report')hash=['matchups',...parts.slice(1)].join('/');
  if(pressureView)hash=pressureView.final?'final':'icm';
  const preset=reportPreset(hash);
  const id=preset?'matchups':hash;
  const start=id.startsWith('line/')?id.slice(5):'';
  const isLine=id==='line'||Object.hasOwn(nodes,start);
  const lesson=library.find(l=>l.id===id);
  if(lesson){
    if(location.hash)location.replace('/study/lesson/'+lesson.id);
    else location.reload();
    return;
  }
  if(location.hash&&location.pathname!=='/study')history.replaceState(null,'','/study'+location.hash);

  const [section,sub]=id.split('/');
  const tool=tools.find(t=>t[0]===(isLine?'line':id));
  const active=tool?'tools':Object.hasOwn(titles,section)?section:'map';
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
  else if(section==='advanced')el.innerHTML=advanced(sub);
  else if(id==='search')search(el,searchData());
  else if(id==='about')el.innerHTML=about();
  else if(id==='tools')el.innerHTML=toolIndex();
  else if(id==='compare-flops')familyExplorer(el,kind?parts:undefined);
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
      <a class="secondary" aria-pressed="${id==='payout'}" href="#payout">ChipEV ／ ICM ／ PKO</a>
    </div><div id="depth-lab"></div>`;
    if(id==='payout')document.title='獎金與賞金 · MTT 學堂';
    (id==='depth'?ladder:payoutLab)(el.querySelector('#depth-lab'),kind?parts:undefined);
  }
  else if (id==='equity') spectrum(el);
  else if (id==='matchups') matchups(el,preset);
  else if (isLine) journey(el,start);
  else el.innerHTML=courseMap(section==='chapter'&&chapters[Number(sub)-1]?Number(sub)-1:0);
  view.focus({preventScroll:true});
  if(section==='chapter'||id==='path'){
    const target=matchMedia('(max-width:760px)').matches?'syllabus':'path';
    document.getElementById(target)?.scrollIntoView();
  }else window.scrollTo(0,rendered?0:initialY);
}
// History traversal across article paths need not emit hashchange.
let rendered;
function navigate(){
  if(rendered===location.href)return;
  route();
  rendered=location.href;
}
// Keep article URLs stable while interacting with their embedded tools.
function syncAddress(event){
  if(root.querySelector('.reader')||event.target.closest('a,[data-copy-article]'))return;
  const fromStrategy=event.composedPath().some(el=>el.classList?.contains('risk-strategy'));
  const link=root.querySelector(fromStrategy?'[data-link^="/study/strategy/"]':'[data-link]');
  if(!link||link.dataset.link===location.pathname)return;
  history.replaceState(null,'',link.dataset.link);
  rendered=location.href;
}

export function start(){
  enableCopy(studyText);
  enableNavigation(navigate);
  for(const type of ['change','input','click','study-hand'])root.addEventListener(type,syncAddress);
  navigate();
}

if(!fromReader)start();

export function renderReference(el,type,id,opening){
  const l=library.find(lesson=>lesson.id===id);
  if(type==='hands'&&opening)return renderEvidence(el,opening.ids(),opening.key);
  if(type==='hands')renderEvidence(el,l.nodeIds,lessonExample(l,l.nodeIds.map(id=>nodes[id])));
  if(type==='equity')renderSpectrum(el,...lessonEquity(l));
  if(type==='pressure'){
    if(!l.rotation)return explore(el,false,l.pressurePreset);
    explore(el,true,featuredStrategy(l));
  }
  if(type==='jam')jamLab(el,l.jamStudy.split('/'),true);
  if(type==='report'){
    if(l.matchup)matchups(el,l.matchup);
    else renderFlops(el,l.family);
  }
}
