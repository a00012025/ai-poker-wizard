import {studyStore} from './study-store.mjs';
import {files} from './study/tool-files.js';
import {installDemand} from './study/on-demand.js';
import {currentTool,toolAssets,toolGroup,preloadModules,loadModule} from './study/tool-assets.js';
import {activate,start,renderReference} from './study/app.js';

export {start,renderReference};

const app={};
const store=studyStore(STUDY_PATHS,fetch,unpackStudy,applySlice,files,DECISION_FILES);
installDemand(store.decisions);
const loaded=new Set();
const pending=new Map();
const retries=new Map();

// Fetch the complete module graph alongside the data. Module evaluation
// must wait for its catalogue because some menu indexes are built on import.
function program(key,urls,ready){
  if(pending.has(key))return pending.get(key);
  preloadModules(urls);
  const n=retries.get(key)||0;
  const work=Promise.resolve(ready).then(()=>loadModule(urls[0],n,()=>retries.set(key,n+1))).then(exports=>{
    Object.assign(app,exports);
    loaded.add(key);
  }).finally(()=>pending.delete(key));
  pending.set(key,work);
  return work;
}

const directPath=location.pathname;
const preloaded=Array.from(document.querySelectorAll('link[rel=preload][as=fetch]'),link=>link.getAttribute('href'));

export function prepare(name,hints=preloaded){
  const key=toolGroup(name);
  if(!key)return null;
  // The server knows which streets a spot or an article visits, including
  // comparisons across streets. Fall back to both if the page has no hint.
  const menus=toolAssets(name);
  // A history entry can point to a different street than this document.
  // Reuse an existing catalogue for a known spot. For a new one, discard
  // the old document's hints and let the store fetch the missing menu.
  if(name==='spot'&&location.pathname!==directPath){
    if(loaded.has(key)&&Object.hasOwn(files.$nodes,location.pathname.split('/')[3]))return null;
    hints=[];
  }
  // A cached document can name a previous digest. Use its directory only
  // to identify the street, and always fetch from the current manifest.
  const selected=key==='hands'?menus.filter(k=>hints.some(path=>path.startsWith('/study/assets/'+k+'/'))):[];
  const assets=store.assets(selected.length?selected:menus);
  if(loaded.has(key))return assets;
  return Promise.all([assets,program(key,STUDY_PROGRAMS[key],assets)]);
}

activate(app,prepare);
if(!document.getElementById('reader-data')){
  try{
    await prepare(currentTool());
    start();
  }catch{
    const banner=document.createElement('p');
    banner.setAttribute('role','alert');
    banner.innerHTML='研究工具載入失敗，仍可閱讀下方資料。 <button type="button">重試</button>';
    banner.querySelector('button').onclick=()=>location.reload();
    document.getElementById('view').prepend(banner);
  }
}
