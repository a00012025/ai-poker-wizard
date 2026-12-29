import {enableDecisionRanges} from './course/range-view.js';
import {enableGrowth} from './growth-display.js';
import {enableStageRange} from './opening-stages.js';
import {decodeAliases} from './lesson-aliases.js';
import {enablePots} from './pot-display.js';
import {enableRivers} from './river-display.js';
import {enableOpeningPairs} from './opening-pair-display.js';
import {enableJamShifts} from './jam-shift-display.js';
import {enableOpeningOverlaps} from './opening-overlap-display.js';
import {enableBlindWalk} from './blind-walk.js';
import {table} from './table.js';
import {preloadCode,currentTool,preloadModules,loadModule} from './tool-assets.js';
import {enableOpening,openingState,exampleRows} from './opening.js';
import {enableTrends} from './figures.js';
import {enableBoardLesson} from './board-lens.js';
import {experiment} from './experiments.js';
import {enableNavigation,readerSection,frame,toolIndex,titles} from './navigation.js';
import {search} from './search.js';
import {enableCopy} from './share.js';

const page=JSON.parse(document.getElementById('reader-data').textContent);
const opening=page.lesson&&openingState(page.lesson,page.opening);
const view=document.getElementById('view');
const root=document.getElementById('app');
const session=new AbortController();

// Share one request across panels. A failed module URL may be cached by the
// browser, so a deliberate retry needs a fresh URL.
let pending,retries=0;
async function research(panel){
  const kind=panel?.dataset.material;
  const name=kind==='report'?(page.lesson.matchup?'matchups':'flops'):kind||currentTool();
  if(!pending){
    // Start the menu alongside the module, only after a tool is requested.
    // A versioned preload is consumed by fetch(), including on a slow link.
    const {panels}=page.preload;
    const first=[...(panel?panels[kind]:STUDY_MENU.defaults[name])??[]];
    if(kind==='hands'&&opening){
      const id=opening.ids()[0];
      const match=panels.openings?.find(([,ids])=>ids.includes(id));
      if(match)first.push(match[0]);
    }
    preloadModules(preloadCode(STUDY_PROGRAMS,name));
    if(!retries)for(const path of first){
      const link=document.createElement('link');
      link.rel='preload';
      link.as='fetch';
      link.crossOrigin='anonymous';
      link.href=path;
      document.head.append(link);
    }
    pending=loadModule('/study.js',retries,()=>{
      pending=null;
      retries++;
    });
  }
  const app=await pending;
  await app.prepare(name,page.preload.panels[kind]);
  return app;
}

const directories=new Map();
function directory(name){
  if(!directories.has(name)){
    const index=name==='map';
    const request=fetch(index?'/study.md':'/study/'+name+'.json').then(response=>{
      if(!response.ok)throw new Error(response.statusText);
      return index?response.text():response.json();
    }).catch(error=>{
      directories.delete(name);
      throw error;
    });
    directories.set(name,request);
  }
  return directories.get(name);
}

async function load(target,ready,name,retrying=false){
  const current=location.href;
  // A detached article stays alive for Back, including any open panels.
  // Directory responses and handoffs belong only to the route that asked.
  const panel=target.closest('[data-material]');
  const stale=()=>!panel&&(!target.isConnected||current!==location.href);
  const label=name?'課程資料':'研究工具';
  target.innerHTML='<p role="status">正在載入'+label+'…</p>';
  let data;
  try{
    data=await (name?directory(name):research(panel));
  }catch(error){
    if(stale())return;
    if(retrying&&error?.moduleRetry&&target.isConnected&&current===location.href){
      if(panel)history.replaceState({...history.state,reopen:panel.dataset.material},'');
      location.reload();
      return;
    }
    target.innerHTML='<p role="alert">'+label+'載入失敗。</p><button class="secondary">重試</button>';
    target.querySelector('button').onclick=()=>load(target,ready,name,true);
    return;
  }
  if(stale())return;
  target.replaceChildren();
  ready(data);
}

function attachLesson({lesson,rows,lead,boards,blind,pots,rivers,growth,openingPairs,openingOverlaps,jamShifts,stageRange,ranges},state){
  if(ranges)enableDecisionRanges(view,ranges);
  if(stageRange)enableStageRange(view.querySelector('.stage-range'),stageRange);
  if(stageRange?.reply)enableStageRange(view.querySelector('.reply-range'),stageRange.reply);
  if(growth)enableGrowth(view,growth);
  if(pots)enablePots(view,pots);
  if(rivers)enableRivers(view,rivers);
  if(openingPairs)enableOpeningPairs(view,openingPairs);
  if(jamShifts)enableJamShifts(view,jamShifts);
  if(openingOverlaps)enableOpeningOverlaps(view,openingOverlaps);
  if(blind)enableBlindWalk(view.querySelector('.blind-walk'),blind);
  enableTrends(view);
  if(boards)enableBoardLesson(view,boards);
  const lab=view.querySelector('.lab');
  if(lab)experiment(lab,lesson.sourceId??lesson.id);
  const example=state?.seats?state:undefined;
  let refreshHands;
  if(rows?.length){
    const show=table(view.querySelector('.example-table'),exampleRows(rows,state,lead,lesson.holding),example);
    if(state)enableOpening(view,lesson,state,show,()=>refreshHands?.());
  }
  for(const panel of view.querySelectorAll('[data-material]')){
    const target=panel.querySelector('div');
    const type=panel.dataset.material;
    let render,deferredHand=false;
    if(history.state?.reopen===type){
      history.replaceState({...history.state,reopen:null},'');
      panel.open=true;
    }
    if(type==='equity'){
      // Back restores the selected wager and cards without changing the
      // article's public URL or the article copied by the page header.
      const remember=path=>history.replaceState({...history.state,graph:path},'');
      panel.addEventListener('study-price',({detail:{before,after}})=>{
        remember(before);
        history.pushState({...history.state,graph:after},'');
      });
      panel.addEventListener('click',e=>{
        const link=e.target.closest('[data-open-price]');
        if(link)remember(link.pathname);
      });
      const restore=()=>{
        if(!panel.isConnected||!history.state?.graph)return;
        panel.open=true;
        render?.();
      };
      window.addEventListener('popstate',restore,{signal:session.signal});
      restore();
    }
    panel.ontoggle=()=>{
      if(!panel.open)return;
      if(deferredHand)return refreshHands();
      if(target.childElementCount)return;
      load(target,app=>{
        if(!panel.open)return;
        render=()=>app.renderReference(target,type,lesson,state,history.state?.graph);
        if(type==='hands'&&state)refreshHands=()=>{
          // The replay has already changed. Reserve the panel's height,
          // but don't show the prior stack's EV while fetching or retrying.
          const previous=target.querySelector('.ev-lab');
          if(previous)previous.style.visibility='hidden';
          deferredHand=!panel.open;
          if(!deferredHand)render();
        };
        render();
      });
    };
  }
}

function chapter(hash){
  const [,key,unit,start]=hash.split('/');
  const chapters=[...view.querySelectorAll('[data-chapter]')];
  const current=Math.max(0,chapters.findIndex(el=>el.dataset.chapter===key));
  const list=document.getElementById('syllabus');
  if(!chapters[current].hasAttribute('aria-current')){
    view.querySelector('[data-chapter][aria-current]').removeAttribute('aria-current');
    chapters[current].setAttribute('aria-current','step');
    list.innerHTML=page.chapters[current];
  }
  const old=page.bookmarks?.[hash];
  if(start&&old){
    location.replace('/study/lesson/'+old);
    return;
  }
  let selected;
  for(const group of list.querySelectorAll('[data-unit]')){
    const a=group.querySelector('[data-read]');
    if(group.dataset.unit===unit){
      a.setAttribute('aria-current','location');
      selected=group;
    }else a.removeAttribute('aria-current');
  }
  if(hash==='path'||hash.startsWith('chapter/')){
    const target=matchMedia('(max-width:760px)').matches?list:document.getElementById('path');
    target.scrollIntoView();
    if(selected)selected.scrollIntoView({block:'nearest'});
  }else if(hash)window.scrollTo(0,0);
}

let lastURL,home;
function documentLinks(path){
  const canonical=document.querySelector('link[rel=canonical]');
  canonical.href=new URL(path,canonical.href);
  document.querySelector('link[rel=alternate]').setAttribute('href',path+'.md');
}

function hub(section,key,anchor){
  const from=root.querySelector('[data-return-track]')?.dataset.returnTrack;
  if(!home){
    home={title:document.title,content:[...root.childNodes]};
    if(page.lesson)documentLinks('/study');
  }
  if(location.pathname!=='/study'){
    history.replaceState(history.state,'','/study'+location.hash);
    lastURL=location.href;
  }
  root.innerHTML=frame(section);
  document.title=titles[section]+' · MTT 學堂';
  const el=document.getElementById('view');
  el.focus({preventScroll:true});
  window.scrollTo(0,0);
  if(section==='tools'){
    el.innerHTML=toolIndex();
    return;
  }
  const copy=root.querySelector('[data-copy-article]');
  copy.disabled=true;
  load(el,data=>{
    if(section==='search')search(el,data);
    else{
      if(section==='advanced'&&Object.hasOwn(data.aliases??{},key))key=data.aliases[key];
      el.innerHTML=section==='advanced'&&Object.hasOwn(data.topics,key)?data.topics[key]:data[section];
    }
    if(section==='advanced'){
      const active=el.querySelector('.path-menu [aria-current] b');
      if(active){
        const style=document.createElement('style');
        style.textContent=data.pathStyle;
        el.prepend(style);
        document.title=active.textContent+' · '+document.title;
        const row=from&&key&&el.querySelector('.topic-rows [href="#advanced/'+from+'"]');
        const slug=anchor?.startsWith('series-')&&anchor.slice(7);
        const target=anchor&&document.getElementById(slug&&data.aliases?.[slug]?'series-'+data.aliases[slug]:anchor);
        if(target&&el.contains(target)&&target.matches('.hub-heading,.hub-jump')){
          const menu=target.matches('.hub-jump');
          if(menu)target.open=true;
          (menu?target.querySelector('summary'):target).focus({preventScroll:true});
          target.scrollIntoView({block:'start'});
        }else if(row){
          row.focus({preventScroll:true});
          row.scrollIntoView({block:'nearest'});
        }
      }else if(key)document.title=el.querySelector('h1').textContent+' · '+document.title;
    }
    copy.disabled=false;
  },section==='search'?'search':'topics');
}

const aliases=decodeAliases(STUDY_MENU.aliases);

function navigate(){
  if(lastURL===location.href)return;
  lastURL=location.href;
  document.getElementById('reader-wait')?.remove();
  const hash=location.hash.slice(1);
  const path=location.pathname.replace(/\/$/,'');
  if(aliases.includes(hash)){
    location.replace('/study/lesson/'+hash);
    return;
  }
  const section=readerSection(hash);
  const map=section==='map'&&(hash||path==='/study');
  if(page.lesson&&map){
    if(path==='/study')location.reload();
    else location.replace('/study'+location.hash);
    return;
  }
  if(section&&section!=='map'){
    hub(...hash.split('/'));
    return;
  }
  const passage=/^part-[1-9]\d*$/.test(hash);
  if(map||page.lesson&&(!hash||passage)&&path==='/study/lesson/'+page.lesson.id){
    if(home){
      document.title=home.title;
      root.replaceChildren(...home.content);
      if(page.lesson)documentLinks(path);
      home=null;
    }
    if(map)chapter(hash);
    if(passage)document.getElementById(hash)?.scrollIntoView({block:'start'});
    return;
  }
  const status=document.createElement('div');
  status.id='reader-wait';
  document.getElementById('view').prepend(status);
  load(status,app=>{
    session.abort();
    app.start(aliases);
  });
}

if(page.lesson)attachLesson(page,opening);
enableCopy(path=>path==='/study'?directory('map'):page.doc,session.signal);
enableNavigation(navigate,session.signal);
// The fallback directory and source text are for script-free browsers.
// Leave them in place if a reader has already started reading there.
view.querySelector('.policy:not([open])')?.remove();
document.getElementById('paper').remove();
for(const control of document.querySelectorAll('[data-pending]')){
  control.inert=false;
  control.removeAttribute('data-pending');
}
navigate();
