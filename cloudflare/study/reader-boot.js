import {table} from './table.js';
import {enableOpening,openingState,exampleRows} from './opening.js';
import {enableTrends} from './figures.js';
import {enableBoardLesson} from './board-lens.js';
import {experiment} from './experiments.js';
import {enableNavigation,frame,toolIndex} from './navigation.js';
import {enableCopy} from './share.js';

const page=JSON.parse(document.getElementById('reader-data').textContent);
const view=document.getElementById('view');
const root=document.getElementById('app');
const session=new AbortController();

// Share one request across panels. A failed module URL may be cached by the
// browser, so a deliberate retry needs a fresh URL.
let pending,retries=0;
function research(){
  if(!pending){
    const url='/study.js'+(retries?'?retry='+retries:'');
    pending=import(url).catch(error=>{
      pending=null;
      retries++;
      throw error;
    });
  }
  return pending;
}

async function load(target,ready){
  target.innerHTML='<p role="status">正在載入研究工具…</p>';
  let app;
  try{
    app=await research();
  }catch{
    target.innerHTML='<p role="alert">研究工具載入失敗，仍可閱讀課文。</p><button class="secondary">重試</button>';
    target.querySelector('button').onclick=()=>load(target,ready);
    return;
  }
  if(!target.isConnected)return;
  target.replaceChildren();
  ready(app);
}

function attachLesson({lesson,rows,boards,opening}){
  enableTrends(view);
  if(boards)enableBoardLesson(view,boards);
  const lab=view.querySelector('.lab');
  if(lab)experiment(lab,lesson.id);
  // All opening snapshots use the same ordered keys. Reuse the regular
  // hands[key].freq interface so the grid and ladder share one set of rules.
  if(opening)for(const node of Object.values(opening.nodes)){
    node.hands=Object.fromEntries(opening.keys.map((key,i)=>[key,{freq:node.frequencies[i]}]));
  }
  const state=openingState(lesson,opening);
  const example=state?.seats?state:undefined;
  let refreshHands;
  if(rows?.length){
    const show=table(view.querySelector('.example-table'),exampleRows(rows,state),example);
    if(state)enableOpening(view,lesson,state,show,()=>refreshHands?.());
  }
  for(const panel of view.querySelectorAll('[data-material]')){
    const target=panel.querySelector('div');
    panel.ontoggle=()=>{
      if(!panel.open||target.childElementCount)return;
      load(target,app=>{
        if(!panel.open)return;
        const type=panel.dataset.material;
        const render=()=>app.renderReference(target,type,lesson.id,state);
        if(type==='hands')refreshHands=render;
        render();
      });
    };
  }
}

function chapter(hash){
  const index=Number(hash.split('/')[1])-1;
  const current=page.chapters[index]?index:0;
  const list=document.getElementById('syllabus');
  if(!view.querySelector('[data-chapter="'+(current+1)+'"][aria-current]')){
    view.querySelector('[data-chapter][aria-current]').removeAttribute('aria-current');
    view.querySelector('[data-chapter="'+(current+1)+'"]').setAttribute('aria-current','step');
    list.innerHTML=page.chapters[current];
  }
  if(hash==='path'||hash.startsWith('chapter/')){
    const target=matchMedia('(max-width:760px)').matches?list:document.getElementById('path');
    target.scrollIntoView();
  }else if(hash)window.scrollTo(0,0);
}

let lastURL,home;
function navigate(){
  if(lastURL===location.href)return;
  lastURL=location.href;
  document.getElementById('reader-wait')?.remove();
  const hash=location.hash.slice(1);
  const path=location.pathname.replace(/\/$/,'');
  if(page.lesson&&!hash&&path==='/study/lesson/'+page.lesson.id)return;
  if(page.aliases.includes(hash)){
    location.replace('/study/lesson/'+hash);
    return;
  }
  const map=(!hash&&path==='/study')||hash==='map'||hash==='path'||hash.startsWith('chapter/');
  if(page.lesson&&(map||hash==='tools')){
    location.replace('/study'+location.hash);
    return;
  }
  if(hash==='tools'){
    if(!home)home={title:document.title,content:[...root.childNodes]};
    root.innerHTML=frame('tools',toolIndex());
    document.title='研究工具 · MTT 學堂';
    document.getElementById('view').focus({preventScroll:true});
    window.scrollTo(0,0);
    return;
  }
  if(map){
    if(home){
      document.title=home.title;
      root.replaceChildren(...home.content);
      home=null;
    }
    chapter(hash);
    return;
  }
  const status=document.createElement('div');
  status.id='reader-wait';
  document.getElementById('view').prepend(status);
  load(status,app=>{
    session.abort();
    app.start();
  });
}

if(page.lesson)attachLesson(page);
enableCopy(()=>page.doc,session.signal);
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
